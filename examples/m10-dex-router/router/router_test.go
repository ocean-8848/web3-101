package main

import (
	"encoding/json"
	"io"
	"math/big"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

// e 返回 n × 10^18
func e(n int64) *big.Int { return new(big.Int).Mul(big.NewInt(n), unit) }

// 与合约测试相同的两个池子：A 1,000 / 3,000,000，B 500 / 1,500,000（卖 tETH 换 tUSD）
var (
	poolA = Pool{Name: "A", RIn: e(1_000), ROut: e(3_000_000)}
	poolB = Pool{Name: "B", RIn: e(500), ROut: e(1_500_000)}
)

func TestGetAmountOutMatchesSolidity(t *testing.T) {
	// 这个数也出现在 Foundry 测试 test_SwapMatchesFormulaAndGetAmountOut 里
	got := GetAmountOut(e(100), poolA.RIn, poolA.ROut)
	want, _ := new(big.Int).SetString("271983268164044739474402", 10)
	if got.Cmp(want) != 0 {
		t.Fatalf("got %s, want %s", got, want)
	}
	// 小数字手算：1000·997·1e6 / (1e6·1000 + 1000·997) = 996.006… → 向下取整 996
	if v := GetAmountOut(big.NewInt(1000), big.NewInt(1_000_000), big.NewInt(1_000_000)); v.Int64() != 996 {
		t.Fatalf("got %s, want 996", v)
	}
	if v := GetAmountOut(new(big.Int), poolA.RIn, poolA.ROut); v.Sign() != 0 {
		t.Fatalf("输入 0 应输出 0")
	}
}

func TestBestSplitBeatsSinglePool(t *testing.T) {
	gas := e(6)
	allA, allB, split, best := BestSplit(poolA, poolB, e(100), gas)
	if best.Label != "最优拆单" {
		t.Fatalf("100 tETH 应该拆单，实际选了 %s", best.Label)
	}
	if split.Net.Cmp(allA.Net) <= 0 || split.Net.Cmp(allB.Net) <= 0 {
		t.Fatalf("拆单净输出应大于两个单池方案")
	}
	// 两池同价、深度 2:1 → 最优比例应接近 2/3（误差 < 0.1%）
	ratio := new(big.Int).Mul(split.InA, big.NewInt(1000))
	ratio.Quo(ratio, e(100))
	if r := ratio.Int64(); r < 666 || r > 667 {
		t.Fatalf("给 A 的比例 %d‰，期望约 666‰", r)
	}
	t.Logf("全给 A %s，全给 B %s，拆单 %s（A %s）", FormatUnits(allA.Net, 4), FormatUnits(allB.Net, 4),
		FormatUnits(split.Net, 4), FormatUnits(split.InA, 6))
}

func TestBestSplitNotWorseThanGrid(t *testing.T) {
	// 性质测试：三分搜索的结果不差于每 0.1% 一格的暴力网格
	for _, amt := range []int64{1, 10, 100, 400} {
		in := e(amt)
		_, _, split, _ := BestSplit(poolA, poolB, in, new(big.Int))
		for i := int64(0); i <= 1000; i++ {
			x := new(big.Int).Mul(in, big.NewInt(i))
			x.Quo(x, big.NewInt(1000))
			p := Evaluate("grid", poolA, poolB, in, x, new(big.Int))
			if p.Gross.Cmp(split.Gross) > 0 {
				t.Fatalf("amount=%d: 网格点 %d‰ 输出 %s 大于三分搜索 %s", amt, i, p.Gross, split.Gross)
			}
		}
	}
}

func TestSmallTradeDoesNotSplit(t *testing.T) {
	// 卖 1 tETH：拆单多得的输出不够付第二次 swap 的 6 tUSD gas
	_, _, _, best := BestSplit(poolA, poolB, e(1), e(6))
	if best.Swaps != 1 {
		t.Fatalf("小额交易应只走一个池子，实际 %s", best.Label)
	}
}

func TestMinOut(t *testing.T) {
	if v := MinOut(big.NewInt(1_000_000), 50); v.Int64() != 995_000 {
		t.Fatalf("got %s", v)
	}
}

func TestUnits(t *testing.T) {
	v, err := ParseUnits("12.5")
	if err != nil || v.String() != "12500000000000000000" {
		t.Fatalf("ParseUnits: %v %v", v, err)
	}
	if s := FormatUnits(e(3_000_000), 2); s != "3,000,000.00" {
		t.Fatalf("FormatUnits: %s", s)
	}
	if _, err := ParseUnits("abc"); err == nil {
		t.Fatalf("应拒绝非数字")
	}
}

// 假 RPC：用 httptest 在本机起一个 HTTP 服务，按选择器返回固定数据，不需要网络或 anvil
func TestReadPairOverFakeRPC(t *testing.T) {
	t0 := "0x" + strings.Repeat("11", 20)
	t1 := "0x" + strings.Repeat("22", 20)
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		body, _ := io.ReadAll(r.Body)
		var req rpcReq
		_ = json.Unmarshal(body, &req)
		var result string
		switch req.Method {
		case "eth_call":
			tx := req.Params[0].(map[string]any)
			if req.Params[1] != "0x2a" {
				t.Errorf("eth_call 应固定在区块 0x2a，实际 %v", req.Params[1])
			}
			switch strings.TrimPrefix(tx["data"].(string), "0x") {
			case selToken0:
				result = "0x" + encAddr(t0)
			case selToken1:
				result = "0x" + encAddr(t1)
			case selGetReserves:
				result = "0x" + encUint(e(1_000)) + encUint(e(3_000_000))
			}
		}
		_ = json.NewEncoder(w).Encode(map[string]any{"jsonrpc": "2.0", "id": req.ID, "result": result})
	}))
	defer srv.Close()

	s, err := ReadPair(NewRPC(srv.URL), "0xpool", "0x2a")
	if err != nil {
		t.Fatal(err)
	}
	if s.Token0 != t0 || s.Token1 != t1 || s.Reserve0.Cmp(e(1_000)) != 0 || s.Reserve1.Cmp(e(3_000_000)) != 0 {
		t.Fatalf("解码错误: %+v", s)
	}
}

func TestDecString(t *testing.T) {
	// abi.encode("tETH")：偏移 0x20，长度 4，内容右侧补 0
	b := make([]byte, 96)
	b[31] = 0x20
	b[63] = 4
	copy(b[64:], "tETH")
	if s, err := decString(b); err != nil || s != "tETH" {
		t.Fatalf("got %q %v", s, err)
	}
}
