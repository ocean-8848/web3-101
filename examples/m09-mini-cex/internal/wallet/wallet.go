// Package wallet 处理充值入账、提币审批和对账。
//
// 充值：链上看到一笔转账后先记为 confirming，确认数达到要求才入账，且同一笔只入账一次。
// 提币：申请时先冻结余额 → 人工审批 → 通过则扣减冻结（钱离开交易所），拒绝则解冻退回。
// 对账：每种资产 用户 + 平台 的余额合计，必须等于 累计充值 − 累计提币。
package wallet

import (
	"errors"
	"fmt"
	"sort"
	"sync"

	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger"
)

var (
	ErrBadRequest = errors.New("bad request")
	ErrMismatch   = errors.New("deposit fields differ from the first observation")
	ErrNotFound   = errors.New("withdrawal not found")
	ErrNotPending = errors.New("withdrawal is not pending review")
)

// 充值状态与提币状态。
const (
	Confirming = "confirming" // 已看到，确认数不够
	Credited   = "credited"   // 已入账

	PendingReview = "pending_review" // 已冻结，等人工审批
	Done          = "done"           // 已审批，真实系统里此时签名并广播
	Rejected      = "rejected"       // 已拒绝，冻结已退回
)

// Deposit 是一笔链上充值。TxID 在真实系统里是 链 + 交易哈希 + 日志序号。
type Deposit struct {
	TxID          string `json:"txId"`
	User          string `json:"user"`
	Asset         string `json:"asset"`
	Amount        int64  `json:"amount"`
	Confirmations int    `json:"confirmations"`
	Status        string `json:"status"`
}

// Withdrawal 是一笔提币申请。
type Withdrawal struct {
	ID      uint64 `json:"id"`
	User    string `json:"user"`
	Asset   string `json:"asset"`
	Amount  int64  `json:"amount"`
	Address string `json:"address"`
	Status  string `json:"status"`
}

// Wallet 保存充提记录。它只通过 ledger.Post 改余额。
type Wallet struct {
	mu          sync.Mutex
	led         *ledger.Ledger
	required    int // 入账需要的确认数
	deposits    map[string]*Deposit
	withdrawals map[uint64]*Withdrawal
	nextID      uint64
	deposited   map[string]int64 // 每种资产累计入账
	withdrawn   map[string]int64 // 每种资产累计提出
}

// New 创建钱包服务。required 是充值入账需要的确认数。
func New(led *ledger.Ledger, required int) *Wallet {
	return &Wallet{led: led, required: required,
		deposits: map[string]*Deposit{}, withdrawals: map[uint64]*Withdrawal{},
		deposited: map[string]int64{}, withdrawn: map[string]int64{}}
}

// ObserveDeposit 记录（或更新）一笔链上充值。可以对同一 txID 调用多次，确认数只增不减。
func (w *Wallet) ObserveDeposit(txID, user, asset string, amount int64, confs int) (Deposit, error) {
	if txID == "" || user == "" || asset == "" || amount <= 0 || confs < 0 {
		return Deposit{}, ErrBadRequest
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	d, ok := w.deposits[txID]
	if !ok {
		d = &Deposit{TxID: txID, User: user, Asset: asset, Amount: amount, Status: Confirming}
		w.deposits[txID] = d
	} else if d.User != user || d.Asset != asset || d.Amount != amount {
		return *d, ErrMismatch // 同一笔链上交易，内容不能变
	}
	if confs > d.Confirmations {
		d.Confirmations = confs
	}
	if d.Status == Confirming && d.Confirmations >= w.required {
		// 入账：借 External（链上托管资产增加），贷用户可用余额。biz 用 txID 保证只入账一次
		err := w.led.Post("deposit:"+txID, ledger.Move(ledger.Avail(ledger.External, asset), ledger.Avail(user, asset), amount)...)
		if err != nil {
			return *d, err
		}
		d.Status = Credited
		w.deposited[asset] += amount
	}
	return *d, nil
}

// RequestWithdrawal 申请提币：先冻结，再等审批。余额不足直接失败。
func (w *Wallet) RequestWithdrawal(user, asset string, amount int64, address string) (Withdrawal, error) {
	if user == "" || asset == "" || amount <= 0 || address == "" {
		return Withdrawal{}, ErrBadRequest
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	id := w.nextID + 1
	err := w.led.Post(fmt.Sprintf("withdraw-freeze:%d", id), ledger.Move(ledger.Avail(user, asset), ledger.Hold(user, asset), amount)...)
	if err != nil {
		return Withdrawal{}, err
	}
	w.nextID = id
	wd := &Withdrawal{ID: id, User: user, Asset: asset, Amount: amount, Address: address, Status: PendingReview}
	w.withdrawals[id] = wd
	return *wd, nil
}

// Approve 审批通过：扣减冻结，钱离开交易所（贷记 External）。真实系统在这里签名并广播交易。
func (w *Wallet) Approve(id uint64) (Withdrawal, error) {
	return w.decide(id, true)
}

// Reject 审批拒绝：解冻，钱回到用户可用余额。
func (w *Wallet) Reject(id uint64) (Withdrawal, error) {
	return w.decide(id, false)
}

func (w *Wallet) decide(id uint64, approve bool) (Withdrawal, error) {
	w.mu.Lock()
	defer w.mu.Unlock()
	wd, ok := w.withdrawals[id]
	if !ok {
		return Withdrawal{}, ErrNotFound
	}
	if wd.Status != PendingReview {
		return *wd, ErrNotPending // 状态机：只有待审批的单子能被决定一次
	}
	frozen := ledger.Hold(wd.User, wd.Asset)
	if approve {
		if err := w.led.Post(fmt.Sprintf("withdraw-done:%d", id), ledger.Move(frozen, ledger.Avail(ledger.External, wd.Asset), wd.Amount)...); err != nil {
			return *wd, err
		}
		wd.Status = Done
		w.withdrawn[wd.Asset] += wd.Amount
	} else {
		if err := w.led.Post(fmt.Sprintf("withdraw-refund:%d", id), ledger.Move(frozen, ledger.Avail(wd.User, wd.Asset), wd.Amount)...); err != nil {
			return *wd, err
		}
		wd.Status = Rejected
	}
	return *wd, nil
}

// Report 是一种资产的对账结果。
type Report struct {
	Asset       string `json:"asset"`
	LedgerTotal int64  `json:"ledgerTotal"` // 账本里 用户 + 平台 的余额合计
	Deposited   int64  `json:"deposited"`   // 钱包记录的累计入账
	Withdrawn   int64  `json:"withdrawn"`   // 钱包记录的累计提出
	Diff        int64  `json:"diff"`        // LedgerTotal − (Deposited − Withdrawn)，必须为 0
	OK          bool   `json:"ok"`
}

// Reconcile 用两份独立的记录互相核对：账本余额 vs 钱包的充提累计。
func (w *Wallet) Reconcile() []Report {
	w.mu.Lock() // 持锁期间没有充提能改变合计；撮合只在账户之间移动，不改变合计
	defer w.mu.Unlock()
	total, _ := w.led.Totals()
	assets := map[string]bool{}
	for a := range total {
		assets[a] = true
	}
	for a := range w.deposited {
		assets[a] = true
	}
	out := []Report{}
	for a := range assets {
		r := Report{Asset: a, LedgerTotal: total[a], Deposited: w.deposited[a], Withdrawn: w.withdrawn[a]}
		r.Diff = r.LedgerTotal - (r.Deposited - r.Withdrawn)
		r.OK = r.Diff == 0
		out = append(out, r)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Asset < out[j].Asset })
	return out
}
