package main

import (
	"fmt"
	"math/big"
	"strings"
)

const decimals = 18 // 两种测试代币都是 18 位小数

var unit = new(big.Int).Exp(big.NewInt(10), big.NewInt(decimals), nil)

// ParseUnits 把 "100" 或 "12.5" 这样的十进制数转成最小单位（×10^18），不经过浮点数
func ParseUnits(s string) (*big.Int, error) {
	whole, frac, _ := strings.Cut(strings.TrimSpace(s), ".")
	if len(frac) > decimals {
		return nil, fmt.Errorf("小数位超过 %d 位: %s", decimals, s)
	}
	v, ok := new(big.Int).SetString(whole+frac+strings.Repeat("0", decimals-len(frac)), 10)
	if !ok || v.Sign() < 0 {
		return nil, fmt.Errorf("不是合法的非负数: %s", s)
	}
	return v, nil
}

// FormatUnits 把最小单位转回十进制，保留 places 位小数（向下截断），整数部分加千分位逗号
func FormatUnits(v *big.Int, places int) string {
	neg := v.Sign() < 0
	a := new(big.Int).Abs(v)
	q, r := new(big.Int).QuoRem(a, unit, new(big.Int))
	fs := fmt.Sprintf("%018s", r.String())[:places]
	s := commas(q.String())
	if places > 0 {
		s += "." + fs
	}
	if neg {
		s = "-" + s
	}
	return s
}

func commas(d string) string {
	var b strings.Builder
	for i, c := range d {
		if i > 0 && (len(d)-i)%3 == 0 {
			b.WriteByte(',')
		}
		b.WriteRune(c)
	}
	return b.String()
}

// Percent 返回 part / total 的百分比字符串，保留 2 位小数
func Percent(part, total *big.Int) string {
	if total.Sign() == 0 {
		return "0.00%"
	}
	v := new(big.Int).Mul(part, big.NewInt(10_000))
	v.Quo(v, total)
	return fmt.Sprintf("%d.%02d%%", v.Int64()/100, v.Int64()%100)
}
