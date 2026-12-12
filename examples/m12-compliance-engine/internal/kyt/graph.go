// Package kyt 是一个教学版 KYT（Know Your Transaction，了解你的交易）评分器。
//
// 它在“转账图”上从目标地址出发，沿着流入的转账往回追溯资金来源，
// 用“按比例稀释（haircut）”口径计算目标地址收到的钱里有多少比例来自带风险标签的地址，
// 再按跳数衰减，得到 0–100 的风险分和每一条证据路径。
package kyt

import (
	"encoding/json"
	"fmt"
	"os"
	"strings"
)

// Label 是一条地址标签：这个地址属于谁、属于哪一类。
// 本仓库 fixtures 里的标签全部是虚构的，不对应任何真实地址或实体。
type Label struct {
	Address  string `json:"address"`
	Category string `json:"category"` // sanctioned / mixer / scam / gambling / exchange ……
	Name     string `json:"name"`
}

// Transfer 是一笔转账（一条边）：From 把 Amount 转给 To。
// Amount 只用来算比例，所以单位不重要；fixtures 里用“美元（示例）”。
type Transfer struct {
	From   string  `json:"from"`
	To     string  `json:"to"`
	Amount float64 `json:"amount"`
	TxHash string  `json:"tx_hash,omitempty"`
	Block  uint64  `json:"block,omitempty"`
}

// Graph 是只读的转账图：按收款地址索引流入的转账。
type Graph struct {
	labels  map[string]Label
	in      map[string][]Transfer // 收款地址 -> 流入它的转账
	inTotal map[string]float64    // 收款地址 -> 流入总额
}

// Normalize 把 EVM 地址统一成小写，避免大小写校验和（EIP-55）导致漏匹配。
func Normalize(addr string) string { return strings.ToLower(strings.TrimSpace(addr)) }

// NewGraph 用标签和转账建图。金额 <= 0 或自转账的边被忽略。
func NewGraph(labels []Label, transfers []Transfer) *Graph {
	g := &Graph{labels: map[string]Label{}, in: map[string][]Transfer{}, inTotal: map[string]float64{}}
	for _, l := range labels {
		l.Address = Normalize(l.Address)
		g.labels[l.Address] = l
	}
	for _, t := range transfers {
		t.From, t.To = Normalize(t.From), Normalize(t.To)
		if t.Amount <= 0 || t.From == t.To {
			continue
		}
		g.in[t.To] = append(g.in[t.To], t)
		g.inTotal[t.To] += t.Amount
	}
	return g
}

// LabelOf 返回地址的标签（如果有）。
func (g *Graph) LabelOf(addr string) (Label, bool) {
	l, ok := g.labels[Normalize(addr)]
	return l, ok
}

// LoadJSON 读取一个 JSON 文件到 v。
func LoadJSON(path string, v any) error {
	b, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	if err := json.Unmarshal(b, v); err != nil {
		return fmt.Errorf("%s: %w", path, err)
	}
	return nil
}
