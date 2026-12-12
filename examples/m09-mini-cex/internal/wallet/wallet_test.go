package wallet

import (
	"errors"
	"testing"

	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger"
)

func TestDepositNeedsConfirmations(t *testing.T) {
	led := ledger.New()
	w := New(led, 3)
	steps := []struct {
		confs      int
		wantStatus string
		wantAvail  int64
	}{
		{1, Confirming, 0},
		{2, Confirming, 0},
		{3, Credited, 500},
		{5, Credited, 500}, // 继续推送确认数，不会重复入账
		{1, Credited, 500}, // 确认数只增不减
	}
	for _, s := range steps {
		d, err := w.ObserveDeposit("0xabc:0", "alice", "USDT", 500, s.confs)
		if err != nil {
			t.Fatal(err)
		}
		if a, _ := led.Balance("alice", "USDT"); d.Status != s.wantStatus || a != s.wantAvail {
			t.Fatalf("confs=%d: status=%s avail=%d，期望 %s/%d", s.confs, d.Status, a, s.wantStatus, s.wantAvail)
		}
	}
	if _, err := w.ObserveDeposit("0xabc:0", "alice", "USDT", 9999, 9); !errors.Is(err, ErrMismatch) {
		t.Fatalf("同一 txId 改金额应被拒绝，得到 %v", err)
	}
}

func TestWithdrawalFlow(t *testing.T) {
	tests := []struct {
		name       string
		amount     int64
		decide     string // approve / reject / ""（不审批）
		wantErr    error
		wantStatus string
		wantAvail  int64
		wantFrozen int64
		wantOut    int64 // 累计提出
	}{
		{"申请后冻结，等待审批", 300, "", nil, PendingReview, 700, 300, 0},
		{"审批通过：冻结被扣减，钱离开交易所", 300, "approve", nil, Done, 700, 0, 300},
		{"审批拒绝：冻结退回可用", 300, "reject", nil, Rejected, 1000, 0, 0},
		{"余额不足：申请直接失败，余额不变", 1001, "", ledger.ErrInsufficient, "", 1000, 0, 0},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			led := ledger.New()
			w := New(led, 1)
			if _, err := w.ObserveDeposit("tx1", "alice", "BTC", 1000, 1); err != nil {
				t.Fatal(err)
			}
			wd, err := w.RequestWithdrawal("alice", "BTC", tc.amount, "0xdead")
			if !errors.Is(err, tc.wantErr) {
				t.Fatalf("申请 err = %v，期望 %v", err, tc.wantErr)
			}
			err = nil
			switch tc.decide {
			case "approve":
				wd, err = w.Approve(wd.ID)
			case "reject":
				wd, err = w.Reject(wd.ID)
			}
			if err != nil {
				t.Fatal(err)
			}
			a, f := led.Balance("alice", "BTC")
			if wd.Status != tc.wantStatus || a != tc.wantAvail || f != tc.wantFrozen {
				t.Fatalf("status=%s avail=%d frozen=%d，期望 %s/%d/%d", wd.Status, a, f, tc.wantStatus, tc.wantAvail, tc.wantFrozen)
			}
			for _, r := range w.Reconcile() {
				if !r.OK || r.Withdrawn != tc.wantOut {
					t.Fatalf("对账失败：%+v", r)
				}
			}
			if err := led.Verify(); err != nil {
				t.Fatal(err)
			}
		})
	}
}

func TestWithdrawalDecidedOnce(t *testing.T) {
	led := ledger.New()
	w := New(led, 1)
	w.ObserveDeposit("tx1", "alice", "BTC", 1000, 1)
	wd, _ := w.RequestWithdrawal("alice", "BTC", 400, "0xdead")
	if _, err := w.Approve(wd.ID); err != nil {
		t.Fatal(err)
	}
	if _, err := w.Approve(wd.ID); !errors.Is(err, ErrNotPending) {
		t.Fatalf("重复审批应被拒绝，得到 %v", err)
	}
	if _, err := w.Reject(wd.ID); !errors.Is(err, ErrNotPending) {
		t.Fatalf("通过后再拒绝应被拒绝，得到 %v", err)
	}
	if _, err := w.Approve(99); !errors.Is(err, ErrNotFound) {
		t.Fatalf("不存在的单号，得到 %v", err)
	}
	if a, f := led.Balance("alice", "BTC"); a != 600 || f != 0 {
		t.Fatalf("avail=%d frozen=%d，期望 600/0（只扣一次）", a, f)
	}
}
