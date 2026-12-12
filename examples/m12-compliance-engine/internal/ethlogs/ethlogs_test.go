package ethlogs

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

// 假的 JSON-RPC 节点：eth_blockNumber 返回 0x10，eth_getLogs 返回一条 ERC-20 和一条 ERC-721 Transfer
func fakeNode(t *testing.T, calls *int) *httptest.Server {
	return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var req rpcReq
		json.NewDecoder(r.Body).Decode(&req)
		*calls++
		var result any
		switch req.Method {
		case "eth_blockNumber":
			result = "0x10"
		case "eth_getLogs":
			result = []map[string]any{
				{"address": "0x000000000000000000000000000000000000c0de", "blockNumber": "0x5",
					"transactionHash": "0xaa", "data": "0x" + "00000000000000000000000000000000000000000000000029a2241af62c0000", // 3e18
					"topics": []string{TransferTopic,
						"0x00000000000000000000000000000000000000000000000000000000f00d0001",
						"0x0000000000000000000000000000000000000000000000000000000011110001"}},
				{"address": "0x000000000000000000000000000000000000c0de", "blockNumber": "0x6", "data": "0x",
					"topics": []string{TransferTopic, "0x01", "0x02", "0x03"}}, // ERC-721：4 个 topic，跳过
			}
		}
		json.NewEncoder(w).Encode(map[string]any{"jsonrpc": "2.0", "id": req.ID, "result": result})
	}))
}

func TestTransfers(t *testing.T) {
	calls := 0
	srv := fakeNode(t, &calls)
	defer srv.Close()
	c := New(srv.URL)
	n, err := c.BlockNumber(context.Background())
	if err != nil || n != 16 {
		t.Fatalf("BlockNumber = %d, %v", n, err)
	}
	ts, err := c.Transfers(context.Background(), "", 0, 0, 2000, 18)
	if err != nil {
		t.Fatal(err)
	}
	if len(ts) != 1 {
		t.Fatalf("len = %d, want 1", len(ts))
	}
	got := ts[0]
	if got.From != "0x00000000000000000000000000000000f00d0001" || got.To != "0x0000000000000000000000000000000011110001" ||
		got.Amount != 3 || got.Block != 5 {
		t.Fatalf("got %+v", got)
	}
	// 区块范围分段：0–4999，每段 2000 个区块 → 3 次 eth_getLogs
	calls = 0
	if _, err := c.Transfers(context.Background(), "", 0, 4999, 2000, 18); err != nil || calls != 3 {
		t.Fatalf("calls = %d, err = %v", calls, err)
	}
}
