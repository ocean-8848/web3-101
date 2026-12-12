// Package engine 把 KYT 评分、旅行规则、地域限制合成一个决定：ALLOW / REVIEW / BLOCK，
// 并在返回之前把决定写进审计日志。
package engine

import (
	"errors"
	"fmt"
	"regexp"
	"strings"
	"time"

	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/audit"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/kyt"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/policy"
)

// Action 是决定。数值越大越严格。
type Action int

const (
	Allow Action = iota
	Review
	Block
)

func (a Action) String() string { return [...]string{"ALLOW", "REVIEW", "BLOCK"}[a] }

// MarshalText 让 Action 在 JSON 里显示成字符串。
func (a Action) MarshalText() ([]byte, error) { return []byte(a.String()), nil }

// Config 是整套策略（示例值见 fixtures/policy.json）。
type Config struct {
	Version                string     `json:"version"`
	KYT                    kyt.Config `json:"kyt"`
	ReviewScore            int        `json:"review_score"` // 分数 >= 它就人工审核
	BlockScore             int        `json:"block_score"`  // 分数 >= 它就拦截
	TravelRuleThresholdUSD float64    `json:"travel_rule_threshold_usd"`
	BlockedCountries       []string   `json:"blocked_countries"`
}

// Request 是一次筛查请求。
type Request struct {
	ID          string        `json:"id,omitempty"` // 业务单号（充值或提币单号）
	Direction   string        `json:"direction"`    // deposit：Address 是资金来源；withdrawal：Address 是目标地址
	Address     string        `json:"address"`
	AmountUSD   float64       `json:"amount_usd"`
	Country     string        `json:"country"` // 客户居住国
	IPCountry   string        `json:"ip_country,omitempty"`
	Originator  *policy.Party `json:"originator,omitempty"`
	Beneficiary *policy.Party `json:"beneficiary,omitempty"`
}

// Reason 是一条命中的规则。
type Reason struct {
	Code   string `json:"code"`
	Action Action `json:"action"`
	Detail string `json:"detail"`
}

// Decision 是引擎的输出，也是审计日志里每一行的 body。
type Decision struct {
	Request       Request             `json:"request"`
	Action        Action              `json:"action"`
	Reasons       []Reason            `json:"reasons"`
	KYT           kyt.Result          `json:"kyt"`
	TravelRule    policy.TravelResult `json:"travel_rule"`
	Geo           policy.GeoResult    `json:"geo"`
	PolicyVersion string              `json:"policy_version"`
	DecidedAt     time.Time           `json:"decided_at"`
}

// Auditor 是审计日志的接口；audit.Log 实现了它，测试里可以换成假的。
type Auditor interface {
	Append(v any) (audit.Record, error)
}

// Engine 是合规引擎。
type Engine struct {
	cfg   Config
	graph *kyt.Graph
	tr    policy.TravelRule
	geo   policy.Geo
	log   Auditor
	Now   func() time.Time // 可替换的时钟，测试用
}

// New 创建引擎。
func New(cfg Config, g *kyt.Graph, log Auditor) *Engine {
	return &Engine{cfg: cfg, graph: g, tr: policy.TravelRule{ThresholdUSD: cfg.TravelRuleThresholdUSD},
		geo: policy.NewGeo(cfg.BlockedCountries), log: log, Now: time.Now}
}

// ErrInvalid 表示请求不合法（HTTP 400）。
var ErrInvalid = errors.New("invalid request")

var evmAddr = regexp.MustCompile(`^0x[0-9a-fA-F]{40}$`)

// Validate 检查请求格式。
func (r Request) Validate() error {
	if r.Direction != "deposit" && r.Direction != "withdrawal" {
		return fmt.Errorf("%w: direction 必须是 deposit 或 withdrawal", ErrInvalid)
	}
	if !evmAddr.MatchString(r.Address) {
		return fmt.Errorf("%w: address 不是 0x 开头的 40 位十六进制地址", ErrInvalid)
	}
	if r.AmountUSD < 0 {
		return fmt.Errorf("%w: amount_usd 不能为负", ErrInvalid)
	}
	return nil
}

// Screen 评估一次请求：所有规则都跑一遍，最严格者胜；写审计日志成功后才返回决定。
func (e *Engine) Screen(req Request) (Decision, audit.Record, error) {
	if err := req.Validate(); err != nil {
		return Decision{}, audit.Record{}, err
	}
	req.Address = kyt.Normalize(req.Address)
	d := Decision{Request: req, Reasons: []Reason{}, PolicyVersion: e.cfg.Version, DecidedAt: e.Now().UTC()}
	hit := func(code string, a Action, detail string) {
		d.Reasons = append(d.Reasons, Reason{Code: code, Action: a, Detail: detail})
		if a > d.Action {
			d.Action = a // 最严格者胜：BLOCK > REVIEW > ALLOW
		}
	}

	// 1) 地域限制
	d.Geo = e.geo.Check(req.Country, req.IPCountry)
	if len(d.Geo.Blocked) > 0 {
		hit("GEO_BLOCKED", Block, "命中受限地区："+strings.Join(d.Geo.Blocked, ", "))
	}
	if d.Geo.Unknown {
		hit("GEO_UNKNOWN", Review, "缺少客户居住国，无法判断地域限制")
	}

	// 2) KYT 评分
	d.KYT = e.graph.Score(req.Address, e.cfg.KYT)
	switch {
	case d.KYT.DirectHit:
		hit("KYT_DIRECT_HIT", Block, "地址本身带风险标签："+d.KYT.Evidence[0].Source)
	case d.KYT.Score >= e.cfg.BlockScore:
		hit("KYT_SCORE_BLOCK", Block, fmt.Sprintf("风险分 %d >= 拦截线 %d", d.KYT.Score, e.cfg.BlockScore))
	case d.KYT.Score >= e.cfg.ReviewScore:
		hit("KYT_SCORE_REVIEW", Review, fmt.Sprintf("风险分 %d >= 审核线 %d", d.KYT.Score, e.cfg.ReviewScore))
	}
	if x := d.KYT.Exposure["sanctioned"]; x > 0 && !d.KYT.DirectHit {
		// 制裁暴露不论多小都要人看：分数会被稀释，但“和制裁对象有资金往来”本身就是事实
		hit("KYT_SANCTIONED_EXPOSURE", Review, fmt.Sprintf("间接制裁暴露 %.2f%%", x*100))
	}
	if d.KYT.Cutoff {
		hit("KYT_TRACE_CUTOFF", Allow, fmt.Sprintf("追到 %d 跳上限，上游还有资金未追溯（仅提示）", e.cfg.KYT.MaxHops))
	}

	// 3) 旅行规则
	d.TravelRule = e.tr.Check(req.AmountUSD, req.Originator, req.Beneficiary)
	if len(d.TravelRule.Missing) > 0 {
		hit("TRAVEL_RULE_MISSING", Block, fmt.Sprintf("金额 %.2f >= 门槛 %.2f，缺少：%s",
			req.AmountUSD, e.cfg.TravelRuleThresholdUSD, strings.Join(d.TravelRule.Missing, ", ")))
	}

	// 4) 先落审计日志，再返回。写不进去就报错：没有记录的决定不能生效。
	rec, err := e.log.Append(d)
	if err != nil {
		return Decision{}, audit.Record{}, fmt.Errorf("写审计日志失败：%w", err)
	}
	return d, rec, nil
}
