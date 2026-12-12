package exchange

import (
	"errors"
	"math/rand"
	"testing"

	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger"
)

// fund 用充值分录给用户打钱（测试里绕过钱包服务）。
func fund(t *testing.T, led *ledger.Ledger, user, asset string, amt int64) {
	t.Helper()
	if err := led.Post("deposit:"+user+asset, ledger.Move(ledger.Avail(ledger.External, asset), ledger.Avail(user, asset), amt)...); err != nil {
		t.Fatal(err)
	}
}

// 算一算：bob 挂卖 0.05 BTC @ 60,000，alice 用 60,100 的限价买 0.02 BTC。
// 成交价是 maker 价 60,000；alice 多冻结的 2 USDT 立即退回；手续费 taker 0.1%、maker 0.08%。
func TestPartialFillWithFees(t *testing.T) {
	led := ledger.New()
	x := New(led)
	fund(t, led, "alice", Quote, 10_000_000_000) // 10,000 USDT
	fund(t, led, "bob", Base, 100_000_000)       // 1 BTC

	sell, err := x.Place(PlaceRequest{User: "bob", Side: "sell", Type: "limit", Price: 6_000_000, Qty: 500})
	if err != nil {
		t.Fatal(err)
	}
	buy, err := x.Place(PlaceRequest{User: "alice", Side: "buy", Type: "limit", Price: 6_010_000, Qty: 200})
	if err != nil {
		t.Fatal(err)
	}
	if buy.Status != StatusFilled || buy.Frozen != 0 {
		t.Fatalf("alice 订单 = %+v", buy)
	}
	sell, _ = x.Get(sell.ID)
	if sell.Status != StatusPartial || sell.Filled != 200 || sell.Frozen != 3_000_000 {
		t.Fatalf("bob 订单 = %+v", sell)
	}
	want := []struct {
		owner, asset  string
		avail, frozen int64
	}{
		{"alice", Quote, 8_800_000_000, 0}, // 10,000 − 1,202 冻结 + 2 退回 = 8,800 USDT
		{"alice", Base, 1_998_000, 0},      // 0.02 BTC − 0.00002 BTC 手续费
		{"bob", Base, 95_000_000, 3_000_000},
		{"bob", Quote, 1_199_040_000, 0}, // 1,200 USDT − 0.96 USDT 手续费
		{ledger.Fee, Base, 2_000, 0},     // 2,000 聪
		{ledger.Fee, Quote, 960_000, 0},  // 0.96 USDT
	}
	for _, w := range want {
		a, f := led.Balance(w.owner, w.asset)
		if a != w.avail || f != w.frozen {
			t.Errorf("%s %s = %d/%d，期望 %d/%d", w.owner, w.asset, a, f, w.avail, w.frozen)
		}
	}
	bids, asks := x.Depth(5)
	if len(bids) != 0 || len(asks) != 1 || asks[0].Qty != 300 {
		t.Fatalf("深度 bids=%v asks=%v", bids, asks)
	}
	if err := led.Verify(); err != nil {
		t.Fatal(err)
	}
}

func TestCancelReleasesFrozen(t *testing.T) {
	led := ledger.New()
	x := New(led)
	fund(t, led, "alice", Quote, 1_000_000)
	o, err := x.Place(PlaceRequest{User: "alice", Side: "buy", Type: "limit", Price: 1_000, Qty: 600})
	if err != nil {
		t.Fatal(err)
	}
	if a, f := led.Balance("alice", Quote); a != 400_000 || f != 600_000 {
		t.Fatalf("下单后 %d/%d", a, f)
	}
	if _, err := x.Cancel("bob", o.ID); !errors.Is(err, ErrNotFound) {
		t.Fatalf("别人不能撤我的单：%v", err)
	}
	if o, err = x.Cancel("alice", o.ID); err != nil || o.Status != StatusCanceled || o.Frozen != 0 {
		t.Fatalf("撤单 %+v %v", o, err)
	}
	if _, err := x.Cancel("alice", o.ID); !errors.Is(err, ErrNotOpen) {
		t.Fatalf("重复撤单：%v", err)
	}
	if a, f := led.Balance("alice", Quote); a != 1_000_000 || f != 0 {
		t.Fatalf("撤单后 %d/%d", a, f)
	}
}

func TestRejects(t *testing.T) {
	led := ledger.New()
	x := New(led)
	fund(t, led, "alice", Quote, 100)
	tests := []struct {
		name string
		req  PlaceRequest
		want error
	}{
		{"余额不足", PlaceRequest{User: "alice", Side: "buy", Type: "limit", Price: 10, Qty: 11}, ledger.ErrInsufficient},
		{"数量为 0", PlaceRequest{User: "alice", Side: "buy", Type: "limit", Price: 10, Qty: 0}, ErrBadRequest},
		{"方向错误", PlaceRequest{User: "alice", Side: "long", Type: "limit", Price: 10, Qty: 1}, ErrBadRequest},
		{"市价买单但没有卖盘", PlaceRequest{User: "alice", Side: "buy", Type: "market", Qty: 1}, ErrNoLiquidity},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if _, err := x.Place(tc.req); !errors.Is(err, tc.want) {
				t.Fatalf("err = %v，期望 %v", err, tc.want)
			}
		})
	}
}

// 随机下单、撤单（含市价单和自成交），每一步后检查：
// ① 账本不变量；② 每种资产总额不变（只有充提能改变总额）；③ 未结束订单的冻结额 = 账本冻结桶合计；④ 已结束订单冻结额为 0。
func TestRandomTradingKeepsInvariants(t *testing.T) {
	for seed := int64(1); seed <= 10; seed++ {
		rng := rand.New(rand.NewSource(seed))
		led := ledger.New()
		x := New(led)
		users := []string{"alice", "bob", "carol"}
		for _, u := range users {
			fund(t, led, u, Quote, 50_000_000_000)
			fund(t, led, u, Base, 1_000_000_000)
		}
		start, _ := led.Totals()
		var ids []uint64
		for step := 0; step < 2000; step++ {
			if len(ids) > 0 && rng.Intn(4) == 0 {
				id := ids[rng.Intn(len(ids))]
				o, _ := x.Get(id)
				_, _ = x.Cancel(o.User, id) // 可能已成交，返回 ErrNotOpen 也正常
			} else {
				req := PlaceRequest{User: users[rng.Intn(3)], Side: []string{"buy", "sell"}[rng.Intn(2)], Type: "limit",
					Price: 5_990_000 + rng.Int63n(21)*1_000, Qty: 1 + rng.Int63n(300)}
				if rng.Intn(8) == 0 {
					req.Type = "market"
				}
				o, err := x.Place(req)
				if err != nil && !errors.Is(err, ledger.ErrInsufficient) && !errors.Is(err, ErrNoLiquidity) {
					t.Fatalf("seed %d step %d: %v", seed, step, err)
				}
				if err == nil {
					ids = append(ids, o.ID)
				}
			}
			if step%50 == 0 { // Verify 会重放全部流水，较慢，每 50 步做一次；结束时再做一次
				if err := led.Verify(); err != nil {
					t.Fatalf("seed %d step %d: %v", seed, step, err)
				}
			}
			total, frozen := led.Totals()
			open := x.OpenFrozen()
			for _, a := range []string{Base, Quote} {
				if total[a] != start[a] {
					t.Fatalf("seed %d step %d: %s 总额 %d ≠ 初始 %d", seed, step, a, total[a], start[a])
				}
				if open[a] != frozen[a] {
					t.Fatalf("seed %d step %d: %s 订单冻结 %d ≠ 账本冻结 %d", seed, step, a, open[a], frozen[a])
				}
			}
		}
		if err := led.Verify(); err != nil {
			t.Fatalf("seed %d: %v", seed, err)
		}
		for _, id := range ids {
			o, _ := x.Get(id)
			if (o.Status == StatusFilled || o.Status == StatusCanceled) && o.Frozen != 0 {
				t.Fatalf("seed %d: 已结束订单仍有冻结 %+v", seed, o)
			}
		}
	}
}
