package matching

import (
	"math/rand"
	"reflect"
	"testing"
)

// fill 是测试里期望的一笔成交：和谁成交、什么价、多少量。
type fill struct {
	Maker uint64
	Price int64
	Qty   int64
}

func TestMatchingTable(t *testing.T) {
	tests := []struct {
		name      string
		resting   []Order // 先按顺序挂进订单簿的订单
		taker     Order
		fills     []fill
		rested    bool
		remaining int64
		selfTrade bool
		bids      []PriceLevel
		asks      []PriceLevel
	}{
		{
			name:    "部分成交：taker 吃掉 maker 的一部分，maker 剩余继续挂着",
			resting: []Order{{ID: 1, User: "bob", Side: Sell, Price: 100, Qty: 5}},
			taker:   Order{ID: 2, User: "alice", Side: Buy, Price: 100, Qty: 2},
			fills:   []fill{{1, 100, 2}},
			asks:    []PriceLevel{{100, 3}},
			bids:    []PriceLevel{},
		},
		{
			name:      "部分成交：taker 吃完对手盘，剩余部分挂单",
			resting:   []Order{{ID: 1, User: "bob", Side: Sell, Price: 100, Qty: 2}},
			taker:     Order{ID: 2, User: "alice", Side: Buy, Price: 101, Qty: 5},
			fills:     []fill{{1, 100, 2}},
			rested:    true,
			remaining: 3,
			bids:      []PriceLevel{{101, 3}},
			asks:      []PriceLevel{},
		},
		{
			name: "价格优先：先吃更便宜的卖单，即使它后到",
			resting: []Order{
				{ID: 1, User: "bob", Side: Sell, Price: 102, Qty: 1},
				{ID: 2, User: "carol", Side: Sell, Price: 101, Qty: 1},
			},
			taker: Order{ID: 3, User: "alice", Side: Buy, Price: 102, Qty: 2},
			fills: []fill{{2, 101, 1}, {1, 102, 1}},
			bids:  []PriceLevel{},
			asks:  []PriceLevel{},
		},
		{
			name: "时间优先：同价先到先成交",
			resting: []Order{
				{ID: 1, User: "bob", Side: Buy, Price: 100, Qty: 1},
				{ID: 2, User: "carol", Side: Buy, Price: 100, Qty: 1},
			},
			taker: Order{ID: 3, User: "alice", Side: Sell, Price: 100, Qty: 1},
			fills: []fill{{1, 100, 1}},
			bids:  []PriceLevel{{100, 1}},
			asks:  []PriceLevel{},
		},
		{
			name:    "价格不交叉：不成交，直接挂单",
			resting: []Order{{ID: 1, User: "bob", Side: Sell, Price: 105, Qty: 1}},
			taker:   Order{ID: 2, User: "alice", Side: Buy, Price: 100, Qty: 1},
			rested:  true, remaining: 1,
			bids: []PriceLevel{{100, 1}},
			asks: []PriceLevel{{105, 1}},
		},
		{
			name: "自成交：撞到自己的挂单就停，taker 剩余取消，不挂单",
			resting: []Order{
				{ID: 1, User: "bob", Side: Sell, Price: 100, Qty: 1},
				{ID: 2, User: "alice", Side: Sell, Price: 101, Qty: 1},
			},
			taker:     Order{ID: 3, User: "alice", Side: Buy, Price: 101, Qty: 3},
			fills:     []fill{{1, 100, 1}},
			remaining: 2, selfTrade: true,
			bids: []PriceLevel{},
			asks: []PriceLevel{{101, 1}},
		},
		{
			name: "市价单：深度不够时吃完为止，剩余取消",
			resting: []Order{
				{ID: 1, User: "bob", Side: Sell, Price: 100, Qty: 1},
				{ID: 2, User: "bob", Side: Sell, Price: 200, Qty: 1},
			},
			taker:     Order{ID: 3, User: "alice", Side: Buy, Qty: 5, Market: true},
			fills:     []fill{{1, 100, 1}, {2, 200, 1}},
			remaining: 3,
			bids:      []PriceLevel{},
			asks:      []PriceLevel{},
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			b := NewBook()
			for i := range tc.resting {
				o := tc.resting[i]
				if r := b.Submit(&o); !r.Rested || len(r.Trades) > 0 {
					t.Fatalf("准备数据时订单 %d 没有挂上", o.ID)
				}
			}
			taker := tc.taker
			r := b.Submit(&taker)
			got := []fill{}
			for _, tr := range r.Trades {
				got = append(got, fill{tr.MakerID, tr.Price, tr.Qty})
			}
			want := tc.fills
			if want == nil {
				want = []fill{}
			}
			if !reflect.DeepEqual(got, want) {
				t.Errorf("成交 = %v，期望 %v", got, want)
			}
			if r.Rested != tc.rested || r.Remaining != tc.remaining || r.SelfTrade != tc.selfTrade {
				t.Errorf("rested/remaining/selfTrade = %v/%d/%v，期望 %v/%d/%v",
					r.Rested, r.Remaining, r.SelfTrade, tc.rested, tc.remaining, tc.selfTrade)
			}
			bids, asks := b.Depth(0)
			if !reflect.DeepEqual(bids, tc.bids) || !reflect.DeepEqual(asks, tc.asks) {
				t.Errorf("深度 bids=%v asks=%v，期望 bids=%v asks=%v", bids, asks, tc.bids, tc.asks)
			}
		})
	}
}

func TestCancel(t *testing.T) {
	b := NewBook()
	b.Submit(&Order{ID: 1, User: "bob", Side: Sell, Price: 100, Qty: 2})
	b.Submit(&Order{ID: 2, User: "carol", Side: Sell, Price: 100, Qty: 3})
	o, ok := b.Cancel(1)
	if !ok || o.Qty != 2 {
		t.Fatalf("撤单失败：%v %v", o, ok)
	}
	if _, ok := b.Cancel(1); ok {
		t.Fatal("同一订单撤两次应该失败")
	}
	_, asks := b.Depth(0)
	if !reflect.DeepEqual(asks, []PriceLevel{{100, 3}}) {
		t.Fatalf("撤单后深度 = %v", asks)
	}
	b.Cancel(2)
	if _, asks := b.Depth(0); len(asks) != 0 {
		t.Fatalf("档位空了应该删除，实际 %v", asks)
	}
}

func TestMarketBuyCostMatchesSubmit(t *testing.T) {
	b := NewBook()
	b.Submit(&Order{ID: 1, User: "bob", Side: Sell, Price: 100, Qty: 2})
	b.Submit(&Order{ID: 2, User: "bob", Side: Sell, Price: 110, Qty: 2})
	cost, fillable := b.MarketBuyCost("alice", 3)
	if cost != 2*100+1*110 || fillable != 3 {
		t.Fatalf("cost=%d fillable=%d", cost, fillable)
	}
	r := b.Submit(&Order{ID: 3, User: "alice", Side: Buy, Qty: 3, Market: true})
	var spent int64
	for _, tr := range r.Trades {
		spent += tr.Price * tr.Qty
	}
	if spent != cost {
		t.Fatalf("实际花费 %d ≠ 估算 %d", spent, cost)
	}
}

// 随机下单撤单，检查订单簿始终不交叉（最优买价 < 最优卖价），且深度总量等于挂单剩余量之和。
func TestRandomBookNeverCrossed(t *testing.T) {
	rng := rand.New(rand.NewSource(7))
	b := NewBook()
	users := []string{"a", "b", "c"}
	for id := uint64(1); id <= 5000; id++ {
		if rng.Intn(4) == 0 {
			b.Cancel(uint64(rng.Int63n(int64(id))) + 1)
			continue
		}
		o := &Order{ID: id, User: users[rng.Intn(3)], Side: Side(rng.Intn(2) + 1),
			Price: 95 + rng.Int63n(11), Qty: 1 + rng.Int63n(5), Market: rng.Intn(10) == 0}
		b.Submit(o)
		bid, okB, ask, okA := b.BestBidAsk()
		if okB && okA && bid >= ask {
			t.Fatalf("第 %d 步后订单簿交叉：bid=%d ask=%d", id, bid, ask)
		}
	}
	var inIndex int64
	for _, o := range b.index {
		inIndex += o.Qty
	}
	var inDepth int64
	bids, asks := b.Depth(0)
	for _, l := range append(bids, asks...) {
		inDepth += l.Qty
	}
	if inIndex != inDepth {
		t.Fatalf("索引里剩余量 %d ≠ 深度总量 %d", inIndex, inDepth)
	}
}
