// 命令 dexrouter：读取同一交易对两个 MiniPair 池子的储备，计算最优拆单并打印报价。
//
// 用法：
//
//	go run . -pool-a 0x… -pool-b 0x… -sell tETH -amount 100
//
// 只读：不签名、不发交易。所有 eth_call 固定在同一个区块号上，保证两个池子的状态来自同一时刻。
package main

import (
	"flag"
	"fmt"
	"math/big"
	"os"
	"strings"
)

func main() {
	rpcURL := flag.String("rpc", envOr("RPC_URL", "http://127.0.0.1:8545"), "JSON-RPC 地址（默认读环境变量 RPC_URL）")
	poolA := flag.String("pool-a", os.Getenv("POOL_A"), "池 A 地址（默认读环境变量 POOL_A）")
	poolB := flag.String("pool-b", os.Getenv("POOL_B"), "池 B 地址（默认读环境变量 POOL_B）")
	sell := flag.String("sell", "tETH", "卖出的代币：符号（如 tETH）或地址")
	amountStr := flag.String("amount", "100", "卖出数量（十进制，18 位小数）")
	gasStr := flag.String("gas", "6", "每次 swap 的 gas 成本，已折算成买入代币的数量（示例）")
	slipBps := flag.Int64("slippage-bps", 50, "滑点容忍度，单位基点（50 = 0.5%）")
	flag.Parse()

	if *poolA == "" || *poolB == "" {
		fail("需要池子地址：-pool-a 和 -pool-b，或环境变量 POOL_A / POOL_B")
	}
	amountIn, err := ParseUnits(*amountStr)
	check(err)
	gas, err := ParseUnits(*gasStr)
	check(err)

	c := NewRPC(*rpcURL)
	chainID, err := c.ChainID()
	check(err)
	block, err := c.BlockNumber() // 固定区块：两个池子必须在同一个区块上读
	check(err)
	blockNum, _ := new(big.Int).SetString(strings.TrimPrefix(block, "0x"), 16)

	sa, err := ReadPair(c, *poolA, block)
	check(err)
	sb, err := ReadPair(c, *poolB, block)
	check(err)
	if sa.Token0 != sb.Token0 || sa.Token1 != sb.Token1 {
		fail("两个池子不是同一个交易对，不能拆单")
	}
	sym0, err := Symbol(c, sa.Token0, block)
	check(err)
	sym1, err := Symbol(c, sa.Token1, block)
	check(err)

	// 确定卖出方向：卖 token0 时 rIn = reserve0
	var tokenIn, symIn, symOut string
	switch strings.ToLower(*sell) {
	case strings.ToLower(sym0), sa.Token0:
		tokenIn, symIn, symOut = sa.Token0, sym0, sym1
	case strings.ToLower(sym1), sa.Token1:
		tokenIn, symIn, symOut = sa.Token1, sym1, sym0
	default:
		fail("-sell 必须是 " + sym0 + " 或 " + sym1)
	}
	a := toPool("A", sa, tokenIn)
	b := toPool("B", sb, tokenIn)

	fmt.Printf("链 ID %d · 区块 #%s · RPC %s\n", chainID, blockNum, *rpcURL)
	for _, p := range []Pool{a, b} {
		price := new(big.Int).Mul(p.ROut, big.NewInt(100))
		price.Quo(price, p.RIn) // 现价 ×100，保留 2 位小数
		fmt.Printf("池 %s %s  储备 %s %s / %s %s  现价 %d.%02d %s/%s\n", p.Name, p.Addr,
			FormatUnits(p.RIn, 2), symIn, FormatUnits(p.ROut, 2), symOut,
			price.Int64()/100, price.Int64()%100, symOut, symIn)
	}
	fmt.Printf("\n卖出 %s %s，每次 swap 的 gas 折合 %s %s\n\n", FormatUnits(amountIn, 4), symIn, FormatUnits(gas, 2), symOut)

	allA, allB, split, best := BestSplit(a, b, amountIn, gas)
	fmt.Printf("%-10s %16s %16s %20s %20s\n", "方案", "给 A ("+symIn+")", "给 B ("+symIn+")", "总输出 ("+symOut+")", "扣 gas 后")
	for _, p := range []Plan{allA, allB, split} {
		fmt.Printf("%-10s %16s %16s %20s %20s\n", p.Label, FormatUnits(p.InA, 4), FormatUnits(p.InB, 4),
			FormatUnits(p.Gross, 4), FormatUnits(p.Net, 4))
	}
	single := allA
	if allB.Net.Cmp(single.Net) > 0 {
		single = allB
	}
	gain := new(big.Int).Sub(best.Net, single.Net)
	fmt.Printf("\n选中：%s（A 占 %s）。比最好的单池（%s）多得 %s %s\n", best.Label, Percent(best.InA, amountIn),
		single.Label, FormatUnits(gain, 4), symOut)

	// 链上核对：让池子合约自己算同样的输入，必须与本地结果逐位相同
	for _, leg := range []struct {
		p   Pool
		in  *big.Int
		out *big.Int
	}{{a, best.InA, best.OutA}, {b, best.InB, best.OutB}} {
		if leg.in.Sign() == 0 {
			continue
		}
		onchain, err := ChainAmountOut(c, leg.p.Addr, tokenIn, leg.in, block)
		check(err)
		mark := "一致"
		if onchain.Cmp(leg.out) != 0 {
			mark = "不一致！"
		}
		fmt.Printf("链上核对 池 %s getAmountOut = %s wei，本地 = %s wei → %s\n", leg.p.Name, onchain, leg.out, mark)
	}

	// 每一腿都要写进交易的最少收到数量（滑点底线）
	fmt.Printf("\n滑点 %d bps，交易参数：\n", *slipBps)
	for _, leg := range []struct {
		name    string
		in, out *big.Int
	}{{"A", best.InA, best.OutA}, {"B", best.InB, best.OutB}} {
		if leg.in.Sign() == 0 {
			continue
		}
		fmt.Printf("  池 %s swap(tokenIn=%s, amountIn=%s, minAmountOut=%s)\n", leg.name, symIn, leg.in, MinOut(leg.out, *slipBps))
	}
}

// toPool 按卖出方向把池子状态转成 (RIn, ROut)
func toPool(name string, s *PairState, tokenIn string) Pool {
	if tokenIn == s.Token0 {
		return Pool{Name: name, Addr: s.Addr, RIn: s.Reserve0, ROut: s.Reserve1}
	}
	return Pool{Name: name, Addr: s.Addr, RIn: s.Reserve1, ROut: s.Reserve0}
}

func envOr(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}

func check(err error) {
	if err != nil {
		fail(err.Error())
	}
}

func fail(msg string) {
	fmt.Fprintln(os.Stderr, "错误:", msg)
	os.Exit(1)
}
