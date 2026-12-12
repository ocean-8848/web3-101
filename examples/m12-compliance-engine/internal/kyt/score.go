package kyt

import (
	"math"
	"sort"
	"strings"
)

// Config 是评分参数（示例值见 fixtures/policy.json）。
type Config struct {
	MaxHops  int                `json:"max_hops"`  // 最多往回追几跳；1 表示只看直接对手方
	HopDecay float64            `json:"hop_decay"` // 每多一跳，证据可信度乘一次这个系数
	Severity map[string]float64 `json:"severity"`  // 类别 -> 严重度（0–100）；0 表示“干净的已知实体”
}

// maxVisits 限制一次评分最多展开的边数，防止巨大或恶意构造的图拖垮服务。
const maxVisits = 100000

// Evidence 是一条证据路径：某个风险来源的钱经过哪些地址到达目标。
type Evidence struct {
	Category string   `json:"category"`
	Source   string   `json:"source"`   // 风险来源的标签名
	Path     []string `json:"path"`     // 从风险来源到目标地址，依次排列
	Hops     int      `json:"hops"`     // 风险来源离目标几跳；0 表示目标自己就是风险地址
	Exposure float64  `json:"exposure"` // 目标收到的钱里，经这条路径来自该来源的比例（haircut）
	Points   float64  `json:"points"`   // 本路径贡献的分数 = 严重度 × 暴露 × 衰减^(跳数-1)
}

// Result 是一次 KYT 评分的结果。
type Result struct {
	Address       string             `json:"address"`
	Score         int                `json:"score"`          // 0–100
	DirectHit     bool               `json:"direct_hit"`     // 目标地址自己带风险标签
	Exposure      map[string]float64 `json:"exposure"`       // 按类别汇总的暴露比例（未衰减）
	Evidence      []Evidence         `json:"evidence"`       // 按贡献分数从高到低
	Cutoff        bool               `json:"cutoff"`         // 到达最大跳数时上游还有没追完的钱
	CyclesSkipped int                `json:"cycles_skipped"` // 遇到环、被跳过的边数
}

// Score 计算 addr 的风险分。
//
// 口径：按比例稀释（haircut）。地址 X 收到的每一笔钱，占 X 流入总额的比例，
// 就是 X 的“污点”从这笔钱的来源继承的比例。沿路径连乘这些比例，得到暴露。
// 带标签的地址是追溯的终点：已知是谁，就不再往上追。
func (g *Graph) Score(addr string, cfg Config) Result {
	target := Normalize(addr)
	res := Result{Address: target, Exposure: map[string]float64{}, Evidence: []Evidence{}}

	// 情况 1：目标地址自己就有标签（直接命中）
	if l, ok := g.labels[target]; ok {
		if sev := cfg.Severity[l.Category]; sev > 0 {
			res.DirectHit = true
			res.Exposure[l.Category] = 1
			res.Evidence = append(res.Evidence, Evidence{Category: l.Category, Source: l.Name,
				Path: []string{target}, Hops: 0, Exposure: 1, Points: sev})
			res.Score = clampScore(sev)
		}
		return res // 已知实体（包括交易所等干净标签）不再往上追
	}

	// 情况 2：深度优先往回追。onPath 记录当前路径上的地址，用来识别环。
	onPath := map[string]bool{target: true}
	visits := 0
	var total float64
	var walk func(node string, path []string, share float64, hop int)
	walk = func(node string, path []string, share float64, hop int) {
		inTotal := g.inTotal[node]
		for _, t := range g.in[node] {
			if visits++; visits > maxVisits {
				res.Cutoff = true
				return
			}
			s := share * t.Amount / inTotal // haircut：按金额比例继承
			src := t.From
			p := append([]string{src}, path...) // 新切片：路径从来源指向目标

			if l, ok := g.labels[src]; ok { // 来源有标签：记证据，停止追溯
				sev := cfg.Severity[l.Category]
				if sev <= 0 {
					continue // 干净的已知实体（如交易所），不加分
				}
				pts := sev * s * math.Pow(cfg.HopDecay, float64(hop-1))
				total += pts
				res.Exposure[l.Category] += s
				res.Evidence = append(res.Evidence, Evidence{Category: l.Category, Source: l.Name,
					Path: p, Hops: hop, Exposure: round(s, 4), Points: round(pts, 2)})
				continue
			}
			if onPath[src] { // 环：这条钱已经在当前路径上算过，跳过
				res.CyclesSkipped++
				continue
			}
			if hop >= cfg.MaxHops { // 到达跳数上限：记下“还有没追完的钱”
				if g.inTotal[src] > 0 {
					res.Cutoff = true
				}
				continue
			}
			onPath[src] = true
			walk(src, p, s, hop+1)
			delete(onPath, src)
		}
	}
	walk(target, []string{target}, 1, 1)

	for k, v := range res.Exposure {
		res.Exposure[k] = round(v, 4)
	}
	sort.SliceStable(res.Evidence, func(i, j int) bool {
		if res.Evidence[i].Points != res.Evidence[j].Points {
			return res.Evidence[i].Points > res.Evidence[j].Points
		}
		return strings.Join(res.Evidence[i].Path, ">") < strings.Join(res.Evidence[j].Path, ">")
	})
	res.Score = clampScore(total)
	return res
}

func clampScore(x float64) int {
	return int(math.Round(math.Max(0, math.Min(100, x))))
}

func round(x float64, n int) float64 {
	p := math.Pow(10, float64(n))
	return math.Round(x*p) / p
}
