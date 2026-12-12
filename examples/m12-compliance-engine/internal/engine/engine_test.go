package engine

import (
	"errors"
	"testing"
	"time"

	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/audit"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/kyt"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/policy"
)

func a(s string) string { return "0x00000000000000000000000000000000" + s }

// memLog 是测试用的审计日志：记在内存里，也可以模拟写失败。
type memLog struct {
	n    int
	fail bool
}

func (m *memLog) Append(v any) (audit.Record, error) {
	if m.fail {
		return audit.Record{}, errors.New("disk full")
	}
	m.n++
	return audit.Record{Seq: int64(m.n)}, nil
}

func newEngine(t *testing.T, log Auditor) *Engine {
	t.Helper()
	var ls []kyt.Label
	var ts []kyt.Transfer
	var cfg Config
	for p, v := range map[string]any{"labels": &ls, "transfers": &ts, "policy": &cfg} {
		if err := kyt.LoadJSON("../../fixtures/"+p+".json", v); err != nil {
			t.Fatal(err)
		}
	}
	e := New(cfg, kyt.NewGraph(ls, ts), log)
	e.Now = func() time.Time { return time.Date(2026, 12, 1, 0, 0, 0, 0, time.UTC) }
	return e
}

func TestDecisionPrecedence(t *testing.T) {
	full := &policy.Party{Name: "Demo", Account: "uid-1"}
	cases := []struct {
		name  string
		req   Request
		want  Action
		codes []string
	}{
		{"干净地址、小额、正常地区：放行",
			Request{Direction: "withdrawal", Address: a("a11ce001"), AmountUSD: 100, Country: "SG"},
			Allow, nil},
		{"2 跳混币器暴露 27 分：人工审核",
			Request{Direction: "withdrawal", Address: a("b0b00001"), AmountUSD: 100, Country: "SG"},
			Review, []string{"KYT_SCORE_REVIEW"}},
		{"1 跳诈骗暴露 81 分：拦截",
			Request{Direction: "deposit", Address: a("e7e70001"), AmountUSD: 100, Country: "SG"},
			Block, []string{"KYT_SCORE_BLOCK"}},
		{"目标就是制裁地址：拦截",
			Request{Direction: "withdrawal", Address: a("bad00001"), AmountUSD: 10, Country: "SG"},
			Block, []string{"KYT_DIRECT_HIT"}},
		{"地域拦截压过 KYT 审核",
			Request{Direction: "withdrawal", Address: a("b0b00001"), AmountUSD: 100, Country: "KP"},
			Block, []string{"GEO_BLOCKED", "KYT_SCORE_REVIEW"}},
		{"KYT 干净但旅行规则缺信息：拦截",
			Request{Direction: "withdrawal", Address: a("a11ce001"), AmountUSD: 1000, Country: "SG"},
			Block, []string{"TRAVEL_RULE_MISSING"}},
		{"旅行规则信息齐全：放行",
			Request{Direction: "withdrawal", Address: a("a11ce001"), AmountUSD: 1000, Country: "SG",
				Originator: full, Beneficiary: full},
			Allow, nil},
		{"居住国缺失：人工审核",
			Request{Direction: "deposit", Address: a("a11ce001"), AmountUSD: 10},
			Review, []string{"GEO_UNKNOWN"}},
		{"制裁来源在第 5 跳：追不到，只给提示，放行",
			Request{Direction: "deposit", Address: a("d0000005"), AmountUSD: 10, Country: "SG"},
			Allow, []string{"KYT_TRACE_CUTOFF"}},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			e := newEngine(t, &memLog{})
			d, _, err := e.Screen(c.req)
			if err != nil {
				t.Fatal(err)
			}
			if d.Action != c.want {
				t.Fatalf("action = %v, want %v, reasons = %+v", d.Action, c.want, d.Reasons)
			}
			if len(d.Reasons) != len(c.codes) {
				t.Fatalf("reasons = %+v, want codes %v", d.Reasons, c.codes)
			}
			for i, code := range c.codes {
				if d.Reasons[i].Code != code {
					t.Fatalf("reasons[%d] = %s, want %s", i, d.Reasons[i].Code, code)
				}
			}
		})
	}
}

func TestSanctionedExposureAlwaysReviewed(t *testing.T) {
	e := newEngine(t, &memLog{})
	e.cfg.KYT.MaxHops = 5 // 放宽到 5 跳：能追到制裁来源，分数只有 24，低于审核线 25
	d, _, err := e.Screen(Request{Direction: "deposit", Address: a("d0000005"), AmountUSD: 10, Country: "SG"})
	if err != nil {
		t.Fatal(err)
	}
	if d.KYT.Score != 24 || d.Action != Review || d.Reasons[0].Code != "KYT_SANCTIONED_EXPOSURE" {
		t.Fatalf("score=%d action=%v reasons=%+v", d.KYT.Score, d.Action, d.Reasons)
	}
}

func TestInvalidAndAuditFailure(t *testing.T) {
	e := newEngine(t, &memLog{})
	bad := []Request{
		{Direction: "swap", Address: a("a11ce001")},
		{Direction: "deposit", Address: "0x1234"},
		{Direction: "deposit", Address: a("a11ce001"), AmountUSD: -1},
	}
	for _, r := range bad {
		if _, _, err := e.Screen(r); !errors.Is(err, ErrInvalid) {
			t.Fatalf("%+v: err = %v, want ErrInvalid", r, err)
		}
	}
	// 审计日志写不进去：不能返回决定（fail closed）
	e = newEngine(t, &memLog{fail: true})
	if _, _, err := e.Screen(Request{Direction: "deposit", Address: a("a11ce001"), Country: "SG"}); err == nil {
		t.Fatal("审计失败时应返回错误")
	}
}
