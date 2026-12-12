// compliance 是合规引擎的命令行入口。
//
//	compliance screen  -address 0x... -direction withdrawal -amount 1500 -country SG ...
//	compliance serve   -listen :8080
//	compliance ingest  -from 0 -to latest -out data/transfers.json   （读 RPC_URL）
//	compliance verify  -audit audit.jsonl
package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/api"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/audit"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/engine"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/ethlogs"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/kyt"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/policy"
)

func usage() {
	fmt.Fprintln(os.Stderr, `用法：compliance <screen|serve|ingest|verify> [参数]
  screen   筛查一次请求，打印 JSON 决定
  serve    启动 HTTP 服务：POST /screen，GET /healthz
  ingest   用 eth_getLogs 从 RPC_URL 拉 ERC-20 Transfer，写成 transfers JSON
  verify   校验审计日志的哈希链
每个子命令加 -h 查看参数。`)
	os.Exit(2)
}

func main() {
	if len(os.Args) < 2 {
		usage()
	}
	var err error
	switch os.Args[1] {
	case "screen":
		err = cmdScreen(os.Args[2:])
	case "serve":
		err = cmdServe(os.Args[2:])
	case "ingest":
		err = cmdIngest(os.Args[2:])
	case "verify":
		err = cmdVerify(os.Args[2:])
	default:
		usage()
	}
	if err != nil {
		fmt.Fprintln(os.Stderr, "错误：", err)
		os.Exit(1)
	}
}

// common 是 screen 和 serve 共用的参数：数据文件和审计日志路径。
type common struct{ labels, transfers, policy, audit string }

func (c *common) bind(fs *flag.FlagSet) {
	fs.StringVar(&c.labels, "labels", "fixtures/labels.json", "地址标签文件")
	fs.StringVar(&c.transfers, "transfers", "fixtures/transfers.json", "转账文件（可用 ingest 生成）")
	fs.StringVar(&c.policy, "policy", "fixtures/policy.json", "策略文件")
	fs.StringVar(&c.audit, "audit", "audit.jsonl", "审计日志（只追加）")
}

func (c *common) build() (*engine.Engine, *audit.Log, error) {
	var labels []kyt.Label
	var transfers []kyt.Transfer
	var cfg engine.Config
	for path, v := range map[string]any{c.labels: &labels, c.transfers: &transfers, c.policy: &cfg} {
		if err := kyt.LoadJSON(path, v); err != nil {
			return nil, nil, err
		}
	}
	lg, err := audit.Open(c.audit)
	if err != nil {
		return nil, nil, err
	}
	return engine.New(cfg, kyt.NewGraph(labels, transfers), lg), lg, nil
}

func cmdScreen(args []string) error {
	fs := flag.NewFlagSet("screen", flag.ExitOnError)
	var c common
	c.bind(fs)
	var req engine.Request
	reqFile := fs.String("req", "", "从 JSON 文件读请求（其他请求参数将被忽略）")
	fs.StringVar(&req.Direction, "direction", "withdrawal", "deposit 或 withdrawal")
	fs.StringVar(&req.Address, "address", "", "充值的来源地址或提币的目标地址")
	fs.Float64Var(&req.AmountUSD, "amount", 0, "金额（美元）")
	fs.StringVar(&req.Country, "country", "", "客户居住国（ISO 3166-1 alpha-2）")
	fs.StringVar(&req.IPCountry, "ip-country", "", "访问 IP 所在国")
	var on, oa, bn, ba string
	fs.StringVar(&on, "orig-name", "", "旅行规则：发起人姓名")
	fs.StringVar(&oa, "orig-account", "", "旅行规则：发起人账户")
	fs.StringVar(&bn, "benef-name", "", "旅行规则：受益人姓名")
	fs.StringVar(&ba, "benef-account", "", "旅行规则：受益人账户")
	_ = fs.Parse(args)

	if *reqFile != "" {
		req = engine.Request{}
		if err := kyt.LoadJSON(*reqFile, &req); err != nil {
			return err
		}
	} else {
		if on != "" || oa != "" {
			req.Originator = &policy.Party{Name: on, Account: oa}
		}
		if bn != "" || ba != "" {
			req.Beneficiary = &policy.Party{Name: bn, Account: ba}
		}
	}
	e, lg, err := c.build()
	if err != nil {
		return err
	}
	defer lg.Close()
	d, rec, err := e.Screen(req)
	if err != nil {
		return err
	}
	enc := json.NewEncoder(os.Stdout)
	enc.SetIndent("", "  ")
	enc.SetEscapeHTML(false) // 让 >= 等字符原样输出，便于阅读
	return enc.Encode(api.Response{Decision: d, AuditSeq: rec.Seq, AuditHash: rec.Hash})
}

func cmdServe(args []string) error {
	fs := flag.NewFlagSet("serve", flag.ExitOnError)
	var c common
	c.bind(fs)
	listen := fs.String("listen", "127.0.0.1:8080", "监听地址")
	_ = fs.Parse(args)
	e, lg, err := c.build()
	if err != nil {
		return err
	}
	defer lg.Close()
	srv := &http.Server{Addr: *listen, Handler: api.Handler(e), ReadHeaderTimeout: 5 * time.Second}
	log.Printf("合规引擎已启动：http://%s （POST /screen，GET /healthz），审计日志：%s", *listen, c.audit)
	return srv.ListenAndServe()
}

func cmdIngest(args []string) error {
	fs := flag.NewFlagSet("ingest", flag.ExitOnError)
	token := fs.String("token", "", "只拉这个 ERC-20 合约的事件；留空表示所有合约")
	from := fs.Uint64("from", 0, "起始区块")
	to := fs.String("to", "latest", "结束区块（数字或 latest）")
	step := fs.Uint64("step", 2000, "每次 eth_getLogs 查询的区块数")
	decimals := fs.Int("decimals", 18, "代币精度，用来把整数金额换算成个数")
	out := fs.String("out", "data/transfers.json", "输出文件")
	_ = fs.Parse(args)

	url := os.Getenv("RPC_URL")
	if url == "" {
		url = "http://127.0.0.1:8545" // 默认本地 anvil
	}
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()
	cl := ethlogs.New(url)
	end, err := resolveBlock(ctx, cl, *to)
	if err != nil {
		return err
	}
	ts, err := cl.Transfers(ctx, *token, *from, end, *step, *decimals)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(*out), 0o755); err != nil {
		return err
	}
	b, _ := json.MarshalIndent(ts, "", "  ")
	if err := os.WriteFile(*out, append(b, '\n'), 0o644); err != nil {
		return err
	}
	fmt.Printf("从 %s 拉取区块 %d–%d：%d 笔 Transfer，已写入 %s\n", url, *from, end, len(ts), *out)
	return nil
}

func resolveBlock(ctx context.Context, cl *ethlogs.Client, s string) (uint64, error) {
	if s == "latest" {
		return cl.BlockNumber(ctx)
	}
	n, err := strconv.ParseUint(s, 10, 64)
	if err != nil {
		return 0, errors.New("-to 必须是数字或 latest")
	}
	return n, nil
}

func cmdVerify(args []string) error {
	fs := flag.NewFlagSet("verify", flag.ExitOnError)
	path := fs.String("audit", "audit.jsonl", "审计日志")
	_ = fs.Parse(args)
	n, err := audit.Verify(*path)
	if err != nil {
		return fmt.Errorf("校验失败（已通过 %d 条）：%w", n, err)
	}
	fmt.Printf("审计日志完好：%d 条记录，哈希链一致\n", n)
	return nil
}
