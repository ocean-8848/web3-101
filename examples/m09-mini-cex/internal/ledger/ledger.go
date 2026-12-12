// Package ledger 是一个内存版双分录账本。
//
// 每个账户由（所有者, 资产, 桶）确定，桶分 available（可用）和 frozen（冻结）。
// 每笔记账（Txn）由多条分录（Line）组成，必须满足：每种资产 借方合计 = 贷方合计。
// 充值和提币也不例外：钱的另一边记在特殊账户 External（外部世界 / 链上托管）。
// 所以全账本每种资产的余额之和永远是 0，用户 + 平台的余额之和 = −External = 充值 − 提币。
package ledger

import (
	"errors"
	"fmt"
	"sort"
	"sync"
)

// Bucket 是账户里的一个桶。
type Bucket string

const (
	Available Bucket = "available"
	Frozen    Bucket = "frozen"
)

// 特殊所有者。
const (
	External = "external" // 外部世界：充值时借记它，提币时贷记它；只有它的余额可以为负
	Fee      = "fee"      // 平台手续费收入账户
)

// Account 是一个账户。
type Account struct {
	Owner  string
	Asset  string
	Bucket Bucket
}

// Avail 和 Hold 是构造账户的两个快捷函数。
func Avail(owner, asset string) Account { return Account{owner, asset, Available} }
func Hold(owner, asset string) Account  { return Account{owner, asset, Frozen} }

// Line 是一条分录。Amount > 0 表示贷记（credit，账户余额增加），< 0 表示借记（debit，余额减少）。
type Line struct {
	Account Account
	Amount  int64
}

// Move 生成“从 from 移 amt 到 to”的一对分录：借 from，贷 to。
func Move(from, to Account, amt int64) []Line {
	return []Line{{from, -amt}, {to, amt}}
}

// Txn 是一笔已经记入的账。BizID 是业务幂等键，例如 "trade:7"。
type Txn struct {
	BizID string
	Lines []Line
}

var (
	ErrDuplicate    = errors.New("duplicate biz id")     // 同一业务号已经记过账
	ErrUnbalanced   = errors.New("unbalanced entry")     // 借贷不平
	ErrInsufficient = errors.New("insufficient balance") // 余额不足
)

// Ledger 是账本。所有方法都并发安全。
type Ledger struct {
	mu      sync.Mutex
	bal     map[Account]int64
	journal []Txn
	seen    map[string]bool
}

// New 返回空账本。
func New() *Ledger {
	return &Ledger{bal: map[Account]int64{}, seen: map[string]bool{}}
}

// Post 原子地记一笔账：全部分录一起生效，或者一条都不生效。
func (l *Ledger) Post(bizID string, lines ...Line) error {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.seen[bizID] {
		return fmt.Errorf("%w: %s", ErrDuplicate, bizID) // 幂等：重复请求不重复记账
	}
	kept := make([]Line, 0, len(lines))
	for _, ln := range lines {
		if ln.Amount != 0 { // 0 元分录（例如手续费舍入为 0）不记
			kept = append(kept, ln)
		}
	}
	if err := checkBalanced(kept); err != nil {
		return fmt.Errorf("%s: %w", bizID, err)
	}
	// 先在副本上算出新余额并检查，全部通过后才写回：不会只记一半
	next := map[Account]int64{}
	for _, ln := range kept {
		cur, ok := next[ln.Account]
		if !ok {
			cur = l.bal[ln.Account]
		}
		next[ln.Account] = cur + ln.Amount
	}
	for a, v := range next {
		if v < 0 && a.Owner != External {
			return fmt.Errorf("%w: %s %s %s needs %d more", ErrInsufficient, a.Owner, a.Asset, a.Bucket, -v)
		}
	}
	for a, v := range next {
		l.bal[a] = v
	}
	l.seen[bizID] = true
	l.journal = append(l.journal, Txn{BizID: bizID, Lines: kept})
	return nil
}

// checkBalanced 检查每种资产：借方合计 = 贷方合计。
func checkBalanced(lines []Line) error {
	debit, credit := map[string]int64{}, map[string]int64{}
	for _, ln := range lines {
		if ln.Amount > 0 {
			credit[ln.Account.Asset] += ln.Amount
		} else {
			debit[ln.Account.Asset] += -ln.Amount
		}
	}
	for _, m := range []map[string]int64{debit, credit} {
		for asset := range m {
			if debit[asset] != credit[asset] {
				return fmt.Errorf("%w: %s debit %d != credit %d", ErrUnbalanced, asset, debit[asset], credit[asset])
			}
		}
	}
	return nil
}

// Balance 返回某个所有者某种资产的可用和冻结余额。
func (l *Ledger) Balance(owner, asset string) (available, frozen int64) {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.bal[Avail(owner, asset)], l.bal[Hold(owner, asset)]
}

// AssetBalance 是 API 返回的一种资产余额。
type AssetBalance struct {
	Asset     string `json:"asset"`
	Available int64  `json:"available"`
	Frozen    int64  `json:"frozen"`
}

// Balances 返回某个所有者全部资产的余额，按资产名排序。
func (l *Ledger) Balances(owner string) []AssetBalance {
	l.mu.Lock()
	defer l.mu.Unlock()
	m := map[string]*AssetBalance{}
	for a, v := range l.bal {
		if a.Owner != owner {
			continue
		}
		b := m[a.Asset]
		if b == nil {
			b = &AssetBalance{Asset: a.Asset}
			m[a.Asset] = b
		}
		if a.Bucket == Available {
			b.Available = v
		} else {
			b.Frozen = v
		}
	}
	out := []AssetBalance{}
	for _, b := range m {
		out = append(out, *b)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Asset < out[j].Asset })
	return out
}

// Totals 返回每种资产在“用户 + 平台”账户里的余额合计（不含 External），以及所有冻结桶的合计。
func (l *Ledger) Totals() (total, frozen map[string]int64) {
	l.mu.Lock()
	defer l.mu.Unlock()
	total, frozen = map[string]int64{}, map[string]int64{}
	for a, v := range l.bal {
		if a.Owner == External {
			continue
		}
		total[a.Asset] += v
		if a.Bucket == Frozen {
			frozen[a.Asset] += v
		}
	}
	return total, frozen
}

// Verify 从流水重新算一遍余额，检查三条不变量：
// ① 每笔记账借贷平衡；② 重算余额 = 当前余额；③ 每种资产全账本余额之和为 0，非 External 账户不为负。
func (l *Ledger) Verify() error {
	l.mu.Lock()
	defer l.mu.Unlock()
	replay := map[Account]int64{}
	for _, t := range l.journal {
		if err := checkBalanced(t.Lines); err != nil {
			return fmt.Errorf("txn %s: %w", t.BizID, err)
		}
		for _, ln := range t.Lines {
			replay[ln.Account] += ln.Amount
		}
	}
	sum := map[string]int64{}
	for a, v := range l.bal {
		if replay[a] != v {
			return fmt.Errorf("account %v: balance %d != replay %d", a, v, replay[a])
		}
		if v < 0 && a.Owner != External {
			return fmt.Errorf("account %v is negative: %d", a, v)
		}
		sum[a.Asset] += v
	}
	for asset, s := range sum {
		if s != 0 {
			return fmt.Errorf("asset %s: ledger sum %d != 0", asset, s)
		}
	}
	return nil
}

// Journal 返回流水的副本（只读用途，例如测试和对账）。
func (l *Ledger) Journal() []Txn {
	l.mu.Lock()
	defer l.mu.Unlock()
	return append([]Txn(nil), l.journal...)
}
