// Package exchange 把订单簿和账本串起来：下单先冻结 → 撮合 → 每笔成交结算 → 剩余解冻。
//
// 交易对 BTC/USDT。单位约定（全部是整数）：
//   - 账本金额用资产的最小单位：BTC 1 = 1 聪（0.00000001 BTC），USDT 1 = 0.000001 USDT。
//   - 撮合价格以 tick 计：1 tick = 0.01 USDT/BTC，所以 60,000 USDT/BTC = 6,000,000 tick。
//   - 撮合数量以 lot 计：1 lot = 0.0001 BTC = 10,000 聪。
//   - 1 tick × 1 lot = 0.01 × 0.0001 = 0.000001 USDT = 1 个 USDT 最小单位，所以 成交额 = 价格 × 数量，没有除法和舍入。
package exchange

import (
	"errors"
	"fmt"
	"sync"

	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger"
	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/matching"
)

const (
	Base        = "BTC"
	Quote       = "USDT"
	LotSize     = 10_000        // 1 lot = 10,000 聪
	MakerFeeBps = 8             // 挂单方手续费 0.08%
	TakerFeeBps = 10            // 吃单方手续费 0.10%
	MaxPrice    = 1_000_000_000 // 价格上限（tick），防止 价格 × 数量 溢出 int64
	MaxQty      = 100_000_000   // 数量上限（lot）
)

// 订单状态。
const (
	StatusNew      = "new"
	StatusPartial  = "partially_filled"
	StatusFilled   = "filled"
	StatusCanceled = "canceled"
)

var (
	ErrBadRequest  = errors.New("bad request")
	ErrNoLiquidity = errors.New("no liquidity for market buy")
	ErrNotFound    = errors.New("order not found")
	ErrNotOpen     = errors.New("order is not open")
)

// PlaceRequest 是下单请求。Price 对市价单无效。
type PlaceRequest struct {
	User  string `json:"user"`
	Side  string `json:"side"` // buy / sell
	Type  string `json:"type"` // limit / market
	Price int64  `json:"price"`
	Qty   int64  `json:"qty"`
}

// Order 是交易所视角的订单：比撮合里的订单多了冻结额和状态。
type Order struct {
	ID          uint64 `json:"id"`
	User        string `json:"user"`
	Side        string `json:"side"`
	Type        string `json:"type"`
	Price       int64  `json:"price"`
	Qty         int64  `json:"qty"`
	Filled      int64  `json:"filled"`
	FrozenAsset string `json:"frozenAsset"`
	Frozen      int64  `json:"frozen"` // 还冻结着的金额；终态时必须为 0
	Status      string `json:"status"`
}

// Fill 是一笔已结算的成交。
type Fill struct {
	Seq       uint64 `json:"seq"`
	Price     int64  `json:"price"`
	Qty       int64  `json:"qty"`
	TakerSide string `json:"takerSide"`
	BuyFee    int64  `json:"buyFee"`  // 买方手续费（BTC 聪）
	SellFee   int64  `json:"sellFee"` // 卖方手续费（USDT 最小单位）
}

// Exchange 用一把互斥锁让“冻结—撮合—结算”串行执行，相当于单线程撮合。
type Exchange struct {
	mu     sync.Mutex
	led    *ledger.Ledger
	book   *matching.Book
	orders map[uint64]*Order
	fills  []Fill
	nextID uint64
}

// New 创建交易所。
func New(led *ledger.Ledger) *Exchange {
	return &Exchange{led: led, book: matching.NewBook(), orders: map[uint64]*Order{}}
}

// fee 计算手续费，向上取整（平台不吃亏，舍入差额不会凭空消失）。
func fee(amount, bps int64) int64 { return (amount*bps + 9_999) / 10_000 }

// Place 下单。返回下单后的订单状态（可能已经部分或全部成交）。
func (x *Exchange) Place(r PlaceRequest) (Order, error) {
	side := map[string]matching.Side{"buy": matching.Buy, "sell": matching.Sell}[r.Side]
	market := r.Type == "market"
	if r.User == "" || side == 0 || (!market && r.Type != "limit") || r.Qty <= 0 || r.Qty > MaxQty || (!market && (r.Price <= 0 || r.Price > MaxPrice)) {
		return Order{}, ErrBadRequest
	}
	if market {
		r.Price = 0
	}
	x.mu.Lock()
	defer x.mu.Unlock()
	id := x.nextID + 1

	// ① 计算并冻结：卖单冻结 BTC；限价买单按限价冻结 USDT；市价买单按当前卖盘算出精确成本冻结 USDT
	asset, amt := Base, r.Qty*LotSize
	if side == matching.Buy {
		asset, amt = Quote, r.Price*r.Qty
		if market {
			amt, _ = x.book.MarketBuyCost(r.User, r.Qty)
			if amt == 0 {
				return Order{}, ErrNoLiquidity
			}
		}
	}
	if err := x.led.Post(fmt.Sprintf("order-freeze:%d", id), ledger.Move(ledger.Avail(r.User, asset), ledger.Hold(r.User, asset), amt)...); err != nil {
		return Order{}, err
	}
	x.nextID = id
	o := &Order{ID: id, User: r.User, Side: r.Side, Type: r.Type, Price: r.Price, Qty: r.Qty,
		FrozenAsset: asset, Frozen: amt, Status: StatusNew}
	x.orders[id] = o

	// ② 撮合
	res := x.book.Submit(&matching.Order{ID: id, User: r.User, Side: side, Price: r.Price, Qty: r.Qty, Market: market})

	// ③ 逐笔结算。账本拒绝结算说明代码有 bug：宁可停，不可错
	for _, t := range res.Trades {
		if err := x.settle(t); err != nil {
			panic(fmt.Sprintf("settle trade %d: %v", t.Seq, err))
		}
	}

	// ④ 剩余部分没有挂单（市价单、自成交保护）：订单结束，解冻剩余
	if !res.Rested && res.Remaining > 0 {
		if err := x.release(o, fmt.Sprintf("order-release:%d", id)); err != nil {
			panic(err)
		}
	}
	return *o, nil
}

// settle 把一笔成交变成一笔记账：7 条分录，两种资产各自借贷平衡。
func (x *Exchange) settle(t matching.Trade) error {
	taker, maker := x.orders[t.TakerID], x.orders[t.MakerID]
	buy, sell := taker, maker
	if t.TakerSide == matching.Sell {
		buy, sell = maker, taker
	}
	buyBps, sellBps := int64(TakerFeeBps), int64(MakerFeeBps)
	if buy == maker {
		buyBps, sellBps = MakerFeeBps, TakerFeeBps
	}
	base := t.Qty * LotSize        // 成交的 BTC（聪）
	quote := t.Price * t.Qty       // 成交额 USDT（最小单位）
	buyFee := fee(base, buyBps)    // 买方收到 BTC，手续费从 BTC 里扣
	sellFee := fee(quote, sellBps) // 卖方收到 USDT，手续费从 USDT 里扣
	var refund int64               // 价格改善：限价买单按自己的限价冻结，成交价更低时差额退回
	if buy.Type == "limit" {
		refund = (buy.Price - t.Price) * t.Qty
	}
	lines := []ledger.Line{
		{Account: ledger.Hold(buy.User, Quote), Amount: -(quote + refund)}, // 借：买方冻结的 USDT
		{Account: ledger.Avail(buy.User, Quote), Amount: refund},           // 贷：价格改善退回买方
		{Account: ledger.Avail(sell.User, Quote), Amount: quote - sellFee}, // 贷：卖方收到 USDT
		{Account: ledger.Avail(ledger.Fee, Quote), Amount: sellFee},        // 贷：平台收 USDT 手续费
		{Account: ledger.Hold(sell.User, Base), Amount: -base},             // 借：卖方冻结的 BTC
		{Account: ledger.Avail(buy.User, Base), Amount: base - buyFee},     // 贷：买方收到 BTC
		{Account: ledger.Avail(ledger.Fee, Base), Amount: buyFee},          // 贷：平台收 BTC 手续费
	}
	if err := x.led.Post(fmt.Sprintf("trade:%d", t.Seq), lines...); err != nil {
		return err
	}
	buy.Frozen -= quote + refund
	sell.Frozen -= base
	for _, o := range []*Order{buy, sell} {
		o.Filled += t.Qty
		o.Status = StatusPartial
		if o.Filled == o.Qty {
			o.Status = StatusFilled
		}
	}
	x.fills = append(x.fills, Fill{Seq: t.Seq, Price: t.Price, Qty: t.Qty, TakerSide: t.TakerSide.String(), BuyFee: buyFee, SellFee: sellFee})
	return nil
}

// release 解冻订单剩余的冻结额，并把订单标为已撤销。
func (x *Exchange) release(o *Order, bizID string) error {
	if o.Frozen > 0 {
		err := x.led.Post(bizID, ledger.Move(ledger.Hold(o.User, o.FrozenAsset), ledger.Avail(o.User, o.FrozenAsset), o.Frozen)...)
		if err != nil {
			return err
		}
		o.Frozen = 0
	}
	o.Status = StatusCanceled
	return nil
}

// Cancel 撤单：从订单簿移除，解冻剩余。只能撤自己的、还挂着的订单。
func (x *Exchange) Cancel(user string, id uint64) (Order, error) {
	x.mu.Lock()
	defer x.mu.Unlock()
	o, ok := x.orders[id]
	if !ok || o.User != user {
		return Order{}, ErrNotFound
	}
	if _, ok := x.book.Cancel(id); !ok {
		return *o, ErrNotOpen
	}
	if err := x.release(o, fmt.Sprintf("order-cancel:%d", id)); err != nil {
		panic(err)
	}
	return *o, nil
}

// Get 查询订单。
func (x *Exchange) Get(id uint64) (Order, bool) {
	x.mu.Lock()
	defer x.mu.Unlock()
	o, ok := x.orders[id]
	if !ok {
		return Order{}, false
	}
	return *o, true
}

// Depth 返回前 n 档深度。
func (x *Exchange) Depth(n int) (bids, asks []matching.PriceLevel) {
	x.mu.Lock()
	defer x.mu.Unlock()
	return x.book.Depth(n)
}

// Fills 返回最近 n 笔成交。
func (x *Exchange) Fills(n int) []Fill {
	x.mu.Lock()
	defer x.mu.Unlock()
	if n <= 0 || n > len(x.fills) {
		n = len(x.fills)
	}
	return append([]Fill{}, x.fills[len(x.fills)-n:]...)
}

// OpenFrozen 返回所有未结束订单的冻结额合计（按资产）。对账用：它必须等于账本里订单占用的冻结额。
func (x *Exchange) OpenFrozen() map[string]int64 {
	x.mu.Lock()
	defer x.mu.Unlock()
	m := map[string]int64{}
	for _, o := range x.orders {
		m[o.FrozenAsset] += o.Frozen
	}
	return m
}
