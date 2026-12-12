// Package policy 放两类与地址无关的规则：旅行规则（Travel Rule）和地域限制。
// 阈值和国家列表都是示例配置，不是法律意见。
package policy

import "strings"

// Party 是旅行规则里的一方（发起人或受益人）。
type Party struct {
	Name    string `json:"name"`
	Account string `json:"account"`        // 钱包地址或在 VASP 的账户号
	VASP    string `json:"vasp,omitempty"` // 对方所在的 VASP（可选）
}

// TravelRule 的门槛：金额 >= ThresholdUSD 时必须带齐双方信息。
type TravelRule struct {
	ThresholdUSD float64
}

// TravelResult 是旅行规则检查结果。
type TravelResult struct {
	Required bool     `json:"required"`
	Missing  []string `json:"missing"` // 缺失的字段，例如 originator.name
}

// Check 判断是否需要旅行规则信息，以及缺了哪些字段。
// 边界：恰好等于门槛也算“需要”（>=）。
func (tr TravelRule) Check(amountUSD float64, orig, benef *Party) TravelResult {
	res := TravelResult{Missing: []string{}}
	if amountUSD < tr.ThresholdUSD {
		return res
	}
	res.Required = true
	need := func(prefix string, p *Party) {
		if p == nil || strings.TrimSpace(p.Name) == "" {
			res.Missing = append(res.Missing, prefix+".name")
		}
		if p == nil || strings.TrimSpace(p.Account) == "" {
			res.Missing = append(res.Missing, prefix+".account")
		}
	}
	need("originator", orig)
	need("beneficiary", benef)
	return res
}

// Geo 是地域限制：一组被禁止的国家或地区代码（ISO 3166-1 alpha-2）。
type Geo struct {
	blocked map[string]bool
}

// NewGeo 用代码列表建一个 Geo；代码大小写不敏感。
func NewGeo(codes []string) Geo {
	g := Geo{blocked: map[string]bool{}}
	for _, c := range codes {
		g.blocked[strings.ToUpper(strings.TrimSpace(c))] = true
	}
	return g
}

// GeoResult 是地域检查结果。
type GeoResult struct {
	Blocked []string `json:"blocked"` // 命中的代码，例如 ["country=KP"]
	Unknown bool     `json:"unknown"` // 客户居住国缺失
}

// Check 检查客户居住国和访问 IP 所在国。任何一个命中都算命中。
func (g Geo) Check(country, ipCountry string) GeoResult {
	res := GeoResult{Blocked: []string{}}
	c := strings.ToUpper(strings.TrimSpace(country))
	ip := strings.ToUpper(strings.TrimSpace(ipCountry))
	if c == "" {
		res.Unknown = true
	} else if g.blocked[c] {
		res.Blocked = append(res.Blocked, "country="+c)
	}
	if ip != "" && g.blocked[ip] {
		res.Blocked = append(res.Blocked, "ip_country="+ip)
	}
	return res
}
