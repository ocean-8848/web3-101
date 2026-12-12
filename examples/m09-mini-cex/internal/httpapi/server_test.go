package httpapi

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/exchange"
	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger"
	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/wallet"
)

// 端到端：充值 → 下单成交 → 提币审批 → 对账，全部走 HTTP。
func TestEndToEnd(t *testing.T) {
	led := ledger.New()
	ts := httptest.NewServer((&Server{Ex: exchange.New(led), Wal: wallet.New(led, 3), Led: led}).Handler())
	defer ts.Close()

	call := func(method, path, body string, wantCode int) map[string]any {
		t.Helper()
		req, _ := http.NewRequest(method, ts.URL+path, strings.NewReader(body))
		resp, err := http.DefaultClient.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		defer resp.Body.Close()
		var out map[string]any
		_ = json.NewDecoder(resp.Body).Decode(&out)
		if resp.StatusCode != wantCode {
			t.Fatalf("%s %s = %d %v，期望 %d", method, path, resp.StatusCode, out, wantCode)
		}
		return out
	}

	if d := call("POST", "/deposits", `{"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":1}`, 200); d["status"] != "confirming" {
		t.Fatalf("1 个确认不应入账：%v", d)
	}
	call("POST", "/deposits", `{"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":3}`, 200)
	call("POST", "/deposits", `{"txId":"0xb1:0","user":"bob","asset":"BTC","amount":100000000,"confirmations":3}`, 200)

	call("POST", "/orders", `{"user":"bob","side":"sell","type":"limit","price":6000000,"qty":500}`, 200)
	if o := call("POST", "/orders", `{"user":"alice","side":"buy","type":"limit","price":6010000,"qty":200}`, 200); o["status"] != "filled" {
		t.Fatalf("alice 订单 %v", o)
	}
	call("POST", "/orders", `{"user":"alice","side":"buy","type":"limit","price":1000000,"qty":99999999}`, 422) // 余额不足
	call("DELETE", "/orders/1?user=alice", "", 404)                                                             // 不能撤别人的单

	wd := call("POST", "/withdrawals", `{"user":"alice","asset":"BTC","amount":1000000,"address":"0x00000000000000000000000000000000000000aa"}`, 200)
	call("POST", "/withdrawals/1/approve", "", 200)
	call("POST", "/withdrawals/1/approve", "", 409) // 不能审批两次
	if wd["status"] != "pending_review" {
		t.Fatalf("提币 %v", wd)
	}

	rec := call("GET", "/reconcile", "", 200)
	if rec["ledgerVerify"] != "ok" {
		t.Fatalf("账本校验 %v", rec)
	}
	for _, a := range rec["assets"].([]any) {
		if a.(map[string]any)["ok"] != true {
			t.Fatalf("对账不平 %v", a)
		}
	}
}
