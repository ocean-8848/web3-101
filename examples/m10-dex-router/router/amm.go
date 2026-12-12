package main

import "math/big"

// 手续费 0.3%：与 MiniPair.FEE_BPS 相同，以万分之一为单位
const feeBps = 30

var bpsDenom = big.NewInt(10_000)

// GetAmountOut 复刻合约 MiniPair._amountOut，结果与链上逐位相同：
//
//	out = in·9970·rOut / (rIn·10000 + in·9970)   （整数除法向下取整）
//
// 只用 math/big 的整数运算，不用浮点数：浮点数会在第 16 位左右丢精度。
func GetAmountOut(amountIn, rIn, rOut *big.Int) *big.Int {
	if amountIn.Sign() <= 0 || rIn.Sign() <= 0 || rOut.Sign() <= 0 {
		return new(big.Int)
	}
	inWithFee := new(big.Int).Mul(amountIn, big.NewInt(10_000-feeBps))
	num := new(big.Int).Mul(inWithFee, rOut)
	den := new(big.Int).Mul(rIn, bpsDenom)
	den.Add(den, inWithFee)
	return num.Quo(num, den)
}
