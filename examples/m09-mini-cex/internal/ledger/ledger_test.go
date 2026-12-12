package ledger

import (
	"errors"
	"fmt"
	"math/rand"
	"testing"
)

func TestPostRules(t *testing.T) {
	l := New()
	if err := l.Post("deposit:1", Move(Avail(External, "USDT"), Avail("alice", "USDT"), 100)...); err != nil {
		t.Fatal(err)
	}
	tests := []struct {
		name  string
		biz   string
		lines []Line
		want  error
	}{
		{"重复业务号被拒绝（幂等）", "deposit:1", Move(Avail(External, "USDT"), Avail("alice", "USDT"), 100), ErrDuplicate},
		{"借贷不平被拒绝", "bad:1", []Line{{Avail("alice", "USDT"), -10}, {Hold("alice", "USDT"), 9}}, ErrUnbalanced},
		{"不同资产不能互相抵消", "bad:2", []Line{{Avail("alice", "USDT"), -10}, {Avail("alice", "BTC"), 10}}, ErrUnbalanced},
		{"余额不足被拒绝", "freeze:1", Move(Avail("alice", "USDT"), Hold("alice", "USDT"), 101), ErrInsufficient},
		{"正常冻结", "freeze:2", Move(Avail("alice", "USDT"), Hold("alice", "USDT"), 40), nil},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			err := l.Post(tc.biz, tc.lines...)
			if !errors.Is(err, tc.want) {
				t.Fatalf("err = %v，期望 %v", err, tc.want)
			}
		})
	}
	if a, f := l.Balance("alice", "USDT"); a != 60 || f != 40 {
		t.Fatalf("余额 available=%d frozen=%d，期望 60/40（失败的记账不能留下痕迹）", a, f)
	}
	if err := l.Verify(); err != nil {
		t.Fatal(err)
	}
}

// runOps 把一串随机数解释成记账操作：充值、冻结、解冻、转账、提币。很多操作会因为余额不足失败，这是故意的。
func runOps(t *testing.T, l *Ledger, ops []uint32) {
	users := []string{"alice", "bob", "carol", Fee}
	assets := []string{"BTC", "USDT"}
	for i, op := range ops {
		u := users[op%4]
		v := users[(op/4)%4]
		a := assets[(op/16)%2]
		amt := int64(op/32%1000) + 1
		biz := fmt.Sprintf("op:%d", i)
		var err error
		switch (op / 32000) % 5 {
		case 0: // 充值：借 External，贷用户可用
			err = l.Post(biz, Move(Avail(External, a), Avail(u, a), amt)...)
		case 1: // 冻结
			err = l.Post(biz, Move(Avail(u, a), Hold(u, a), amt)...)
		case 2: // 解冻
			err = l.Post(biz, Move(Hold(u, a), Avail(u, a), amt)...)
		case 3: // 冻结资金结算给另一个用户（类似成交）
			err = l.Post(biz, Move(Hold(u, a), Avail(v, a), amt)...)
		case 4: // 提币完成：借用户冻结，贷 External
			err = l.Post(biz, Move(Hold(u, a), Avail(External, a), amt)...)
		}
		if err != nil && !errors.Is(err, ErrInsufficient) {
			t.Fatalf("op %d: 意外错误 %v", i, err)
		}
		if err := l.Verify(); err != nil {
			t.Fatalf("op %d 之后不变量被破坏：%v", i, err)
		}
	}
	// 全部流水：借方合计 = 贷方合计
	var debit, credit int64
	for _, txn := range l.Journal() {
		for _, ln := range txn.Lines {
			if ln.Amount > 0 {
				credit += ln.Amount
			} else {
				debit -= ln.Amount
			}
		}
	}
	if debit != credit {
		t.Fatalf("全部流水 借方 %d ≠ 贷方 %d", debit, credit)
	}
}

func TestRandomOpsKeepInvariants(t *testing.T) {
	for seed := int64(1); seed <= 20; seed++ {
		rng := rand.New(rand.NewSource(seed))
		ops := make([]uint32, 500)
		for i := range ops {
			ops[i] = rng.Uint32()
		}
		runOps(t, New(), ops)
	}
}

// FuzzLedger：go test 时只跑种子；go test -fuzz=FuzzLedger ./internal/ledger 会持续生成随机输入。
func FuzzLedger(f *testing.F) {
	f.Add([]byte{1, 2, 3, 4, 5, 6, 7, 8})
	f.Add([]byte("deposit freeze settle withdraw"))
	f.Fuzz(func(t *testing.T, data []byte) {
		ops := make([]uint32, 0, len(data)/4)
		for i := 0; i+4 <= len(data); i += 4 {
			ops = append(ops, uint32(data[i])|uint32(data[i+1])<<8|uint32(data[i+2])<<16|uint32(data[i+3])<<24)
		}
		runOps(t, New(), ops)
	})
}
