// Package matching 实现单交易对的限价订单簿和撮合引擎。
//
// 规则：价格优先、时间优先；成交价取挂单方（maker）的价格。
// 价格以 tick 计、数量以 lot 计，全部是 int64 整数，不用浮点数。
// 本包只管“谁和谁成交多少”，不碰余额；余额由 ledger 包负责。
package matching

import "sort"

// Side 是买卖方向。
type Side uint8

const (
	Buy  Side = 1
	Sell Side = 2
)

func (s Side) String() string {
	if s == Buy {
		return "buy"
	}
	return "sell"
}

// Order 是一张订单。Qty 是剩余未成交数量，成交时递减。
type Order struct {
	ID     uint64
	User   string
	Side   Side
	Price  int64 // 限价（tick）；市价单不使用
	Qty    int64 // 剩余数量（lot）
	Market bool  // 市价单：吃完能吃的部分，剩余不挂单
}

// Trade 是一笔成交。Seq 由订单簿按顺序分配，全局递增。
type Trade struct {
	Seq       uint64
	Price     int64 // 成交价 = maker 的挂单价
	Qty       int64
	TakerID   uint64
	MakerID   uint64
	TakerUser string
	MakerUser string
	TakerSide Side
}

// Result 是一次 Submit 的结果。
type Result struct {
	Trades    []Trade
	Rested    bool  // 剩余部分是否挂进了订单簿
	Remaining int64 // 剩余数量；Rested 为 false 时，这部分被取消
	SelfTrade bool  // 是否因为自成交保护而提前停止
}

// PriceLevel 是深度里的一档：价格和该价格上的总数量。
type PriceLevel struct {
	Price int64 `json:"price"`
	Qty   int64 `json:"qty"`
}

// level 是一个价格档位，orders 按到达顺序排队（时间优先）。
type level struct {
	price  int64
	orders []*Order
}

// Book 是订单簿。bids 价格从高到低，asks 价格从低到高；下标 0 是最优价。
type Book struct {
	bids  []*level
	asks  []*level
	index map[uint64]*Order // 订单 ID → 挂单，撤单时用
	seq   uint64
}

// NewBook 返回一个空订单簿。
func NewBook() *Book { return &Book{index: map[uint64]*Order{}} }

// crosses 判断 taker 能不能和价格 p 上的挂单成交。
func crosses(o *Order, p int64) bool {
	if o.Market {
		return true
	}
	if o.Side == Buy {
		return o.Price >= p // 买单：愿付价 ≥ 卖价
	}
	return o.Price <= p // 卖单：要价 ≤ 买价
}

// Submit 撮合一张新订单（taker），剩余部分按规则挂单或取消。
func (b *Book) Submit(o *Order) Result {
	var res Result
	opp := &b.asks // 买单去吃卖盘
	if o.Side == Sell {
		opp = &b.bids // 卖单去吃买盘
	}
	for o.Qty > 0 && len(*opp) > 0 {
		best := (*opp)[0] // 价格优先：永远先看最优档
		if !crosses(o, best.price) {
			break
		}
		maker := best.orders[0] // 时间优先：同价先到先成交
		if maker.User == o.User {
			// 自成交保护（EXPIRE_TAKER）：不和自己成交，taker 剩余部分取消
			res.SelfTrade = true
			break
		}
		q := min(o.Qty, maker.Qty)
		b.seq++
		res.Trades = append(res.Trades, Trade{
			Seq: b.seq, Price: best.price, Qty: q,
			TakerID: o.ID, MakerID: maker.ID,
			TakerUser: o.User, MakerUser: maker.User, TakerSide: o.Side,
		})
		o.Qty -= q
		maker.Qty -= q
		if maker.Qty == 0 { // maker 完全成交：出队；档位空了就删档
			best.orders = best.orders[1:]
			delete(b.index, maker.ID)
			if len(best.orders) == 0 {
				*opp = (*opp)[1:]
			}
		}
	}
	res.Remaining = o.Qty
	if o.Qty > 0 && !o.Market && !res.SelfTrade {
		b.rest(o)
		res.Rested = true
	}
	return res
}

// rest 把限价单剩余部分挂进订单簿。
func (b *Book) rest(o *Order) {
	side := &b.bids
	better := func(p int64) bool { return p > o.Price } // 买盘：价高者在前
	if o.Side == Sell {
		side = &b.asks
		better = func(p int64) bool { return p < o.Price } // 卖盘：价低者在前
	}
	levels := *side
	i := sort.Search(len(levels), func(i int) bool { return !better(levels[i].price) })
	if i < len(levels) && levels[i].price == o.Price {
		levels[i].orders = append(levels[i].orders, o) // 同价排到队尾
	} else {
		levels = append(levels, nil)
		copy(levels[i+1:], levels[i:])
		levels[i] = &level{price: o.Price, orders: []*Order{o}}
		*side = levels
	}
	b.index[o.ID] = o
}

// Cancel 撤掉一张挂单，返回它（含剩余数量）。不在簿上返回 false。
func (b *Book) Cancel(id uint64) (*Order, bool) {
	o, ok := b.index[id]
	if !ok {
		return nil, false
	}
	side := &b.bids
	if o.Side == Sell {
		side = &b.asks
	}
	for i, lv := range *side {
		if lv.price != o.Price {
			continue
		}
		for j, x := range lv.orders {
			if x.ID == id {
				lv.orders = append(lv.orders[:j], lv.orders[j+1:]...)
				break
			}
		}
		if len(lv.orders) == 0 {
			*side = append((*side)[:i], (*side)[i+1:]...)
		}
		break
	}
	delete(b.index, id)
	return o, true
}

// MarketBuyCost 只读地估算：用户 user 市价买入 qty，能成交多少、要花多少报价资产（Σ 价格×数量）。
// 交易所用它决定市价买单冻结多少 USDT。撞到自己的挂单就停止，和 Submit 的自成交保护一致。
func (b *Book) MarketBuyCost(user string, qty int64) (cost, fillable int64) {
	for _, lv := range b.asks {
		for _, m := range lv.orders {
			if qty == 0 || m.User == user {
				return
			}
			q := min(qty, m.Qty)
			cost += q * lv.price
			fillable += q
			qty -= q
		}
	}
	return
}

// Depth 返回买卖各前 n 档（n ≤ 0 表示全部）。
func (b *Book) Depth(n int) (bids, asks []PriceLevel) {
	return depth(b.bids, n), depth(b.asks, n)
}

func depth(levels []*level, n int) []PriceLevel {
	out := []PriceLevel{}
	for i, lv := range levels {
		if n > 0 && i >= n {
			break
		}
		var q int64
		for _, o := range lv.orders {
			q += o.Qty
		}
		out = append(out, PriceLevel{Price: lv.price, Qty: q})
	}
	return out
}

// BestBidAsk 返回最优买价和最优卖价；某一侧为空时对应的 ok 为 false。
func (b *Book) BestBidAsk() (bid int64, bidOK bool, ask int64, askOK bool) {
	if len(b.bids) > 0 {
		bid, bidOK = b.bids[0].price, true
	}
	if len(b.asks) > 0 {
		ask, askOK = b.asks[0].price, true
	}
	return
}
