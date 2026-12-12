package kyt

import (
	"math"
	"testing"
)

// a 生成一个明显虚构的地址：0x + 32 个 0 + 8 位后缀
func a(s string) string { return "0x00000000000000000000000000000000" + s }

var cfg = Config{MaxHops: 4, HopDecay: 0.7,
	Severity: map[string]float64{"sanctioned": 100, "scam": 90, "mixer": 80, "exchange": 0}}

var labels = []Label{
	{Address: a("bad00001"), Category: "sanctioned", Name: "SDN"},
	{Address: a("f00d0001"), Category: "mixer", Name: "MIX"},
	{Address: a("5ca00001"), Category: "scam", Name: "SCAM"},
	{Address: a("ec000001"), Category: "exchange", Name: "EX"},
}

func tr(from, to string, amt float64) Transfer {
	return Transfer{From: a(from), To: a(to), Amount: amt}
}

func TestScore(t *testing.T) {
	cases := []struct {
		name      string
		transfers []Transfer
		cfg       Config
		target    string
		score     int
		points    float64 // 第一条证据的分数（没有证据时填 0）
		hops      int
		direct    bool
		cutoff    bool
		cycles    int
	}{
		{name: "直接命中：目标自己是制裁地址", target: "bad00001", cfg: cfg,
			score: 100, points: 100, hops: 0, direct: true},
		{name: "1 跳：钱全部来自制裁地址", target: "aaaa0001", cfg: cfg,
			transfers: []Transfer{tr("bad00001", "aaaa0001", 50)},
			score:     100, points: 100, hops: 1},
		{name: "1 跳：一半来自诈骗，一半来自交易所", target: "aaaa0001", cfg: cfg,
			transfers: []Transfer{tr("5ca00001", "aaaa0001", 50), tr("ec000001", "aaaa0001", 50)},
			score:     45, points: 45, hops: 1},
		{name: "2 跳衰减：80 × 0.6 × 0.8 × 0.7 = 26.88", target: "b0b00001", cfg: cfg,
			transfers: []Transfer{
				tr("f00d0001", "11110001", 600), tr("ec000001", "11110001", 400),
				tr("11110001", "b0b00001", 800), tr("ec000001", "b0b00001", 200)},
			score: 27, points: 26.88, hops: 2},
		{name: "环：c1 <-> c2 不会死循环，环上的边被跳过", target: "cafe0001", cfg: cfg,
			transfers: []Transfer{
				tr("5ca00001", "c1c10001", 200), tr("c1c10002", "c1c10001", 300),
				tr("c1c10001", "c1c10002", 300), tr("ec000001", "c1c10002", 100),
				tr("c1c10001", "cafe0001", 500)},
			score: 25, points: 25.2, hops: 2, cycles: 1},
		{name: "跳数上限：制裁来源在第 5 跳，max_hops=4 追不到", target: "d0000005", cfg: cfg,
			transfers: chain(), score: 0, cutoff: true},
		{name: "跳数上限：max_hops=5 能追到，100 × 0.7^4 = 24.01", target: "d0000005",
			cfg:       Config{MaxHops: 5, HopDecay: 0.7, Severity: cfg.Severity},
			transfers: chain(), score: 24, points: 24.01, hops: 5},
		{name: "交易所是干净终点，不加分也不往上追", target: "aaaa0001", cfg: cfg,
			transfers: []Transfer{tr("bad00001", "ec000001", 999), tr("ec000001", "aaaa0001", 10)},
			score:     0},
		{name: "没有任何流入的新地址", target: "aaaa0009", cfg: cfg, score: 0},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			g := NewGraph(labels, c.transfers)
			r := g.Score(a(c.target), c.cfg)
			if r.Score != c.score || r.DirectHit != c.direct || r.Cutoff != c.cutoff || r.CyclesSkipped != c.cycles {
				t.Fatalf("got score=%d direct=%v cutoff=%v cycles=%d, want %d %v %v %d",
					r.Score, r.DirectHit, r.Cutoff, r.CyclesSkipped, c.score, c.direct, c.cutoff, c.cycles)
			}
			if c.points == 0 {
				if len(r.Evidence) != 0 {
					t.Fatalf("不该有证据：%+v", r.Evidence)
				}
				return
			}
			if len(r.Evidence) == 0 || math.Abs(r.Evidence[0].Points-c.points) > 1e-9 || r.Evidence[0].Hops != c.hops {
				t.Fatalf("evidence = %+v, want points=%v hops=%d", r.Evidence, c.points, c.hops)
			}
		})
	}
}

// chain：制裁 -> d1 -> d2 -> d3 -> d4 -> d5
func chain() []Transfer {
	return []Transfer{tr("bad00001", "d0000001", 1000), tr("d0000001", "d0000002", 1000),
		tr("d0000002", "d0000003", 1000), tr("d0000003", "d0000004", 1000), tr("d0000004", "d0000005", 1000)}
}

func TestEvidencePathAndCase(t *testing.T) {
	g := NewGraph(labels, []Transfer{tr("f00d0001", "11110001", 600), tr("11110001", "b0b00001", 800)})
	// 大写地址也能匹配（EIP-55 校验和地址是大小写混合的）
	r := g.Score("0x00000000000000000000000000000000B0B00001", cfg)
	want := []string{a("f00d0001"), a("11110001"), a("b0b00001")}
	if len(r.Evidence) != 1 || len(r.Evidence[0].Path) != 3 {
		t.Fatalf("evidence = %+v", r.Evidence)
	}
	for i, w := range want {
		if r.Evidence[0].Path[i] != w {
			t.Fatalf("path[%d] = %s, want %s", i, r.Evidence[0].Path[i], w)
		}
	}
	if r.Exposure["mixer"] != 1 {
		t.Fatalf("exposure = %v, want mixer=1", r.Exposure)
	}
}

func TestFixturesLoad(t *testing.T) {
	var ls []Label
	var ts []Transfer
	if err := LoadJSON("../../fixtures/labels.json", &ls); err != nil {
		t.Fatal(err)
	}
	if err := LoadJSON("../../fixtures/transfers.json", &ts); err != nil {
		t.Fatal(err)
	}
	r := NewGraph(ls, ts).Score(a("b0b00001"), cfg)
	if r.Score != 27 {
		t.Fatalf("fixtures 里 bob 的分数 = %d, want 27", r.Score)
	}
}
