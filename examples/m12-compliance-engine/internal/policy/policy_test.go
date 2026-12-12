package policy

import (
	"reflect"
	"testing"
)

func TestTravelRuleThreshold(t *testing.T) {
	tr := TravelRule{ThresholdUSD: 1000}
	full := &Party{Name: "Demo Alice", Account: "uid-1"}
	cases := []struct {
		name     string
		amount   float64
		orig     *Party
		benef    *Party
		required bool
		missing  []string
	}{
		{"低于门槛 999.99：不需要", 999.99, nil, nil, false, []string{}},
		{"恰好等于门槛 1000：需要（>=）", 1000, nil, nil, true,
			[]string{"originator.name", "originator.account", "beneficiary.name", "beneficiary.account"}},
		{"超过门槛且信息齐全", 1000.01, full, full, true, []string{}},
		{"只缺受益人账户", 5000, full, &Party{Name: "Demo Bob"}, true, []string{"beneficiary.account"}},
		{"姓名只有空格也算缺失", 5000, &Party{Name: "  ", Account: "uid-1"}, full, true, []string{"originator.name"}},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			r := tr.Check(c.amount, c.orig, c.benef)
			if r.Required != c.required || !reflect.DeepEqual(r.Missing, c.missing) {
				t.Fatalf("got %+v, want required=%v missing=%v", r, c.required, c.missing)
			}
		})
	}
}

func TestGeo(t *testing.T) {
	g := NewGeo([]string{"KP", "ir"})
	cases := []struct {
		name, country, ip string
		blocked           []string
		unknown           bool
	}{
		{"居住国命中", "KP", "", []string{"country=KP"}, false},
		{"小写代码也命中", "ir", "", []string{"country=IR"}, false},
		{"居住国正常但 IP 所在国命中", "SG", "KP", []string{"ip_country=KP"}, false},
		{"都正常", "SG", "JP", []string{}, false},
		{"居住国缺失", "", "", []string{}, true},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			r := g.Check(c.country, c.ip)
			if !reflect.DeepEqual(r.Blocked, c.blocked) || r.Unknown != c.unknown {
				t.Fatalf("got %+v, want blocked=%v unknown=%v", r, c.blocked, c.unknown)
			}
		})
	}
}
