package main

import "math/big"

// Pool 是路由器眼中的一个池子：只关心“卖出方向”的两侧储备
type Pool struct {
	Name string
	Addr string
	RIn  *big.Int // 卖出代币的储备
	ROut *big.Int // 买入代币的储备
}

// Plan 是一种分配方案：给 A 多少、给 B 多少，以及各自的输出
type Plan struct {
	Label string
	InA   *big.Int
	InB   *big.Int
	OutA  *big.Int
	OutB  *big.Int
	Gross *big.Int // 两个池子的输出之和
	Swaps int      // 实际发生的兑换次数（0、1 或 2）
	Net   *big.Int // Gross 减去 Swaps × 每次兑换的 gas（已折算成输出代币）
}

// Evaluate 计算“给 A inA、剩下给 B”这个方案的输出
func Evaluate(label string, a, b Pool, amountIn, inA, gasPerSwap *big.Int) Plan {
	inB := new(big.Int).Sub(amountIn, inA)
	p := Plan{Label: label, InA: new(big.Int).Set(inA), InB: inB}
	p.OutA = GetAmountOut(inA, a.RIn, a.ROut)
	p.OutB = GetAmountOut(inB, b.RIn, b.ROut)
	p.Gross = new(big.Int).Add(p.OutA, p.OutB)
	if inA.Sign() > 0 {
		p.Swaps++
	}
	if inB.Sign() > 0 {
		p.Swaps++
	}
	gas := new(big.Int).Mul(gasPerSwap, big.NewInt(int64(p.Swaps)))
	p.Net = new(big.Int).Sub(p.Gross, gas)
	return p
}

// BestSplit 返回三种方案：全给 A、全给 B、最优拆单，以及其中净输出最大的那个。
//
// 思路：总输出 f(x) = outA(x) + outB(amountIn−x) 是 x 的凹函数（两个凹函数相加），
// 只有一个山顶，所以可以用三分搜索：每轮比较两个三等分点，丢掉较差的那三分之一。
// 拆单固定多付一次 gas，所以先按 Gross 找山顶，再按 Net 和两个单池方案比较。
func BestSplit(a, b Pool, amountIn, gasPerSwap *big.Int) (allA, allB, split, best Plan) {
	zero := new(big.Int)
	allA = Evaluate("全给 "+a.Name, a, b, amountIn, amountIn, gasPerSwap)
	allB = Evaluate("全给 "+b.Name, a, b, amountIn, zero, gasPerSwap)

	gross := func(x *big.Int) *big.Int {
		rest := new(big.Int).Sub(amountIn, x)
		return new(big.Int).Add(GetAmountOut(x, a.RIn, a.ROut), GetAmountOut(rest, b.RIn, b.ROut))
	}
	lo, hi := new(big.Int), new(big.Int).Set(amountIn)
	three, two := big.NewInt(3), big.NewInt(2)
	for new(big.Int).Sub(hi, lo).Cmp(two) > 0 {
		third := new(big.Int).Quo(new(big.Int).Sub(hi, lo), three)
		m1 := new(big.Int).Add(lo, third)
		m2 := new(big.Int).Sub(hi, third)
		if gross(m1).Cmp(gross(m2)) < 0 {
			lo = m1 // 山顶在 m1 右边
		} else {
			hi = m2 // 山顶在 m2 左边（相等时也收缩右侧，不影响结果）
		}
	}
	// 剩下最多 3 个候选点，逐个比较
	bestX := new(big.Int).Set(lo)
	for x := new(big.Int).Set(lo); x.Cmp(hi) <= 0; x.Add(x, big.NewInt(1)) {
		if gross(x).Cmp(gross(bestX)) > 0 {
			bestX.Set(x)
		}
	}
	split = Evaluate("最优拆单", a, b, amountIn, bestX, gasPerSwap)

	best = allA
	for _, p := range []Plan{allB, split} {
		if p.Net.Cmp(best.Net) > 0 {
			best = p
		}
	}
	return allA, allB, split, best
}

// MinOut 按滑点容忍度（基点）算出写进交易的最少收到数量
func MinOut(out *big.Int, slippageBps int64) *big.Int {
	v := new(big.Int).Mul(out, big.NewInt(10_000-slippageBps))
	return v.Quo(v, bpsDenom)
}
