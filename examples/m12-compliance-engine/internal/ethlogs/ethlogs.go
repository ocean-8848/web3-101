// Package ethlogs 用 JSON-RPC 的 eth_getLogs 拉取 ERC-20 Transfer 事件，转成 kyt.Transfer。
// 只用标准库 net/http，不依赖 go-ethereum。
package ethlogs

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"math/big"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/kyt"
)

// TransferTopic = keccak256("Transfer(address,address,uint256)")
const TransferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"

// Client 是一个最小的 JSON-RPC 客户端。
type Client struct {
	URL  string
	HTTP *http.Client
}

// New 创建客户端，默认 10 秒超时。
func New(url string) *Client { return &Client{URL: url, HTTP: &http.Client{Timeout: 10 * time.Second}} }

type rpcReq struct {
	JSONRPC string `json:"jsonrpc"`
	ID      int    `json:"id"`
	Method  string `json:"method"`
	Params  []any  `json:"params"`
}

type rpcResp struct {
	Result json.RawMessage `json:"result"`
	Error  *struct {
		Code    int    `json:"code"`
		Message string `json:"message"`
	} `json:"error"`
}

func (c *Client) call(ctx context.Context, method string, params []any, out any) error {
	body, _ := json.Marshal(rpcReq{JSONRPC: "2.0", ID: 1, Method: method, Params: params})
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.URL, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	resp, err := c.HTTP.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	var r rpcResp
	if err := json.NewDecoder(resp.Body).Decode(&r); err != nil {
		return fmt.Errorf("%s: 响应解析失败：%w", method, err)
	}
	if r.Error != nil {
		return fmt.Errorf("%s: RPC 错误 %d：%s", method, r.Error.Code, r.Error.Message)
	}
	return json.Unmarshal(r.Result, out)
}

// BlockNumber 返回最新区块号。
func (c *Client) BlockNumber(ctx context.Context) (uint64, error) {
	var hex string
	if err := c.call(ctx, "eth_blockNumber", []any{}, &hex); err != nil {
		return 0, err
	}
	return strconv.ParseUint(strings.TrimPrefix(hex, "0x"), 16, 64)
}

type rpcLog struct {
	Address     string   `json:"address"`
	Topics      []string `json:"topics"`
	Data        string   `json:"data"`
	BlockNumber string   `json:"blockNumber"`
	TxHash      string   `json:"transactionHash"`
	Removed     bool     `json:"removed"`
}

// Transfers 拉取 [from, to] 区块范围内的 Transfer 事件。token 为空表示不限合约。
// 每次最多查 step 个区块，避免节点拒绝过大的范围。decimals 用来把整数金额换算成“个”。
func (c *Client) Transfers(ctx context.Context, token string, from, to, step uint64, decimals int) ([]kyt.Transfer, error) {
	if step == 0 {
		step = 2000
	}
	scale := new(big.Float).SetInt(new(big.Int).Exp(big.NewInt(10), big.NewInt(int64(decimals)), nil))
	out := []kyt.Transfer{}
	for start := from; start <= to; start += step {
		end := min(start+step-1, to)
		filter := map[string]any{
			"fromBlock": fmt.Sprintf("0x%x", start),
			"toBlock":   fmt.Sprintf("0x%x", end),
			"topics":    []any{TransferTopic},
		}
		if token != "" {
			filter["address"] = token
		}
		var logs []rpcLog
		if err := c.call(ctx, "eth_getLogs", []any{filter}, &logs); err != nil {
			return nil, err
		}
		for _, l := range logs {
			t, ok := parse(l, scale)
			if ok {
				out = append(out, t)
			}
		}
	}
	return out, nil
}

// parse 把一条日志转成转账。ERC-721 的 Transfer 有 4 个 topic（tokenId 也被索引），这里跳过。
func parse(l rpcLog, scale *big.Float) (kyt.Transfer, bool) {
	if l.Removed || len(l.Topics) != 3 || !strings.EqualFold(l.Topics[0], TransferTopic) {
		return kyt.Transfer{}, false
	}
	raw, ok := new(big.Int).SetString(strings.TrimPrefix(l.Data, "0x"), 16)
	if !ok {
		return kyt.Transfer{}, false
	}
	amt, _ := new(big.Float).Quo(new(big.Float).SetInt(raw), scale).Float64()
	blk, _ := strconv.ParseUint(strings.TrimPrefix(l.BlockNumber, "0x"), 16, 64)
	return kyt.Transfer{From: topicAddr(l.Topics[1]), To: topicAddr(l.Topics[2]), Amount: amt,
		TxHash: l.TxHash, Block: blk}, true
}

// topicAddr：地址在 topic 里左侧补零到 32 字节，取最后 20 字节（40 个十六进制字符）。
func topicAddr(t string) string {
	t = strings.TrimPrefix(strings.ToLower(t), "0x")
	if len(t) < 40 {
		return "0x" + t
	}
	return "0x" + t[len(t)-40:]
}
