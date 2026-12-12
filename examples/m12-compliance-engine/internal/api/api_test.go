package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"

	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/audit"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/engine"
	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/kyt"
)

func TestScreenHTTP(t *testing.T) {
	var ls []kyt.Label
	var ts []kyt.Transfer
	var cfg engine.Config
	for p, v := range map[string]any{"labels": &ls, "transfers": &ts, "policy": &cfg} {
		if err := kyt.LoadJSON("../../fixtures/"+p+".json", v); err != nil {
			t.Fatal(err)
		}
	}
	path := filepath.Join(t.TempDir(), "audit.jsonl")
	lg, err := audit.Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer lg.Close()
	srv := httptest.NewServer(Handler(engine.New(cfg, kyt.NewGraph(ls, ts), lg)))
	defer srv.Close()

	cases := []struct {
		body   string
		status int
		action string
	}{
		{`{"direction":"withdrawal","address":"0x00000000000000000000000000000000b0b00001","amount_usd":100,"country":"SG"}`, 200, "REVIEW"},
		{`{"direction":"withdrawal","address":"0x00000000000000000000000000000000a11ce001","amount_usd":100,"country":"SG"}`, 200, "ALLOW"},
		{`{"direction":"withdrawal","address":"not-an-address","country":"SG"}`, 400, ""},
		{`{"direction":"withdrawal","adress":"typo"}`, 400, ""}, // 未知字段
	}
	for _, c := range cases {
		resp, err := http.Post(srv.URL+"/screen", "application/json", strings.NewReader(c.body))
		if err != nil {
			t.Fatal(err)
		}
		var out map[string]any
		json.NewDecoder(resp.Body).Decode(&out)
		resp.Body.Close()
		if resp.StatusCode != c.status || (c.action != "" && out["action"] != c.action) {
			t.Fatalf("%s: status=%d action=%v, want %d %s", c.body, resp.StatusCode, out["action"], c.status, c.action)
		}
	}
	// GET /screen 不被允许
	resp, _ := http.Get(srv.URL + "/screen")
	if resp.StatusCode != http.StatusMethodNotAllowed {
		t.Fatalf("GET /screen = %d", resp.StatusCode)
	}
	// 两次成功的请求都写进了审计日志
	if n, err := audit.Verify(path); err != nil || n != 2 {
		t.Fatalf("audit n=%d err=%v", n, err)
	}
}
