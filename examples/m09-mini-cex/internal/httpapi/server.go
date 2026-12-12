// Package httpapi 把交易所、钱包和账本暴露成 HTTP JSON 接口。
//
// 这是教学 Demo：用户名直接放在请求里，没有登录、API Key 和签名（生产必须有，见 README）。
package httpapi

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/exchange"
	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger"
	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/wallet"
)

// Server 持有三个核心组件。
type Server struct {
	Ex  *exchange.Exchange
	Wal *wallet.Wallet
	Led *ledger.Ledger
}

// Handler 注册全部路由（Go 1.22 的 ServeMux 支持“方法 + 路径参数”）。
func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /orders", s.placeOrder)
	mux.HandleFunc("GET /orders/{id}", s.getOrder)
	mux.HandleFunc("DELETE /orders/{id}", s.cancelOrder)
	mux.HandleFunc("GET /depth", s.depth)
	mux.HandleFunc("GET /trades", s.trades)
	mux.HandleFunc("GET /balances", s.balances)
	mux.HandleFunc("POST /deposits", s.deposit)
	mux.HandleFunc("POST /withdrawals", s.withdraw)
	mux.HandleFunc("POST /withdrawals/{id}/approve", s.decide(true))
	mux.HandleFunc("POST /withdrawals/{id}/reject", s.decide(false))
	mux.HandleFunc("GET /reconcile", s.reconcile)
	return mux
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}

// writeErr 把业务错误映射成 HTTP 状态码。
func writeErr(w http.ResponseWriter, err error) {
	code := http.StatusBadRequest
	switch {
	case errors.Is(err, exchange.ErrNotFound), errors.Is(err, wallet.ErrNotFound):
		code = http.StatusNotFound
	case errors.Is(err, exchange.ErrNotOpen), errors.Is(err, wallet.ErrNotPending), errors.Is(err, wallet.ErrMismatch):
		code = http.StatusConflict
	case errors.Is(err, ledger.ErrInsufficient), errors.Is(err, exchange.ErrNoLiquidity):
		code = http.StatusUnprocessableEntity
	}
	writeJSON(w, code, map[string]string{"error": err.Error()})
}

// decodeBody 读取 JSON 请求体；未知字段报错，避免拼错字段名被静默忽略。
func decodeBody(w http.ResponseWriter, r *http.Request, v any) error {
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<16)) // 请求体最多 64 KiB
	dec.DisallowUnknownFields()
	return dec.Decode(v)
}

func pathID(r *http.Request) (uint64, error) {
	return strconv.ParseUint(r.PathValue("id"), 10, 64)
}

func (s *Server) placeOrder(w http.ResponseWriter, r *http.Request) {
	var req exchange.PlaceRequest
	if err := decodeBody(w, r, &req); err != nil {
		writeErr(w, err)
		return
	}
	o, err := s.Ex.Place(req)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, o)
}

func (s *Server) getOrder(w http.ResponseWriter, r *http.Request) {
	id, err := pathID(r)
	if err != nil {
		writeErr(w, err)
		return
	}
	o, ok := s.Ex.Get(id)
	if !ok {
		writeErr(w, exchange.ErrNotFound)
		return
	}
	writeJSON(w, http.StatusOK, o)
}

func (s *Server) cancelOrder(w http.ResponseWriter, r *http.Request) {
	id, err := pathID(r)
	if err != nil {
		writeErr(w, err)
		return
	}
	o, err := s.Ex.Cancel(r.URL.Query().Get("user"), id)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, o)
}

func (s *Server) depth(w http.ResponseWriter, r *http.Request) {
	n, _ := strconv.Atoi(r.URL.Query().Get("levels"))
	if n <= 0 {
		n = 10
	}
	bids, asks := s.Ex.Depth(n)
	writeJSON(w, http.StatusOK, map[string]any{"bids": bids, "asks": asks})
}

func (s *Server) trades(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, s.Ex.Fills(20))
}

func (s *Server) balances(w http.ResponseWriter, r *http.Request) {
	user := r.URL.Query().Get("user")
	if user == "" {
		writeErr(w, errors.New("user is required"))
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"user": user, "balances": s.Led.Balances(user)})
}

// deposit 模拟“充值监听器看到一笔链上转账”。同一 txId 可以多次推送，确认数够了才入账。
func (s *Server) deposit(w http.ResponseWriter, r *http.Request) {
	var req wallet.Deposit
	if err := decodeBody(w, r, &req); err != nil {
		writeErr(w, err)
		return
	}
	d, err := s.Wal.ObserveDeposit(req.TxID, req.User, req.Asset, req.Amount, req.Confirmations)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, d)
}

func (s *Server) withdraw(w http.ResponseWriter, r *http.Request) {
	var req wallet.Withdrawal
	if err := decodeBody(w, r, &req); err != nil {
		writeErr(w, err)
		return
	}
	wd, err := s.Wal.RequestWithdrawal(req.User, req.Asset, req.Amount, req.Address)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, wd)
}

// decide 是审批接口。生产里它只对管理员开放，并要求双人复核。
func (s *Server) decide(approve bool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id, err := pathID(r)
		if err != nil {
			writeErr(w, err)
			return
		}
		f := s.Wal.Reject
		if approve {
			f = s.Wal.Approve
		}
		wd, err := f(id)
		if err != nil {
			writeErr(w, err)
			return
		}
		writeJSON(w, http.StatusOK, wd)
	}
}

// reconcile 返回两层检查：账本自身的不变量，以及账本合计 vs 充提累计。
func (s *Server) reconcile(w http.ResponseWriter, r *http.Request) {
	verify := "ok"
	if err := s.Led.Verify(); err != nil {
		verify = err.Error()
	}
	writeJSON(w, http.StatusOK, map[string]any{"ledgerVerify": verify, "assets": s.Wal.Reconcile()})
}
