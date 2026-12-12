// Package api 提供 HTTP JSON 接口：POST /screen、GET /healthz。
package api

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/engine"
)

// Response 是 /screen 的返回：决定本身 + 它在审计日志里的位置。
type Response struct {
	engine.Decision
	AuditSeq  int64  `json:"audit_seq"`
	AuditHash string `json:"audit_hash"`
}

// Handler 返回路由。Go 1.22 起 ServeMux 支持在模式里写 HTTP 方法。
func Handler(e *engine.Engine) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("POST /screen", func(w http.ResponseWriter, r *http.Request) {
		r.Body = http.MaxBytesReader(w, r.Body, 64<<10) // 请求体最多 64 KB
		dec := json.NewDecoder(r.Body)
		dec.DisallowUnknownFields() // 拼错字段名直接报错，而不是被悄悄忽略
		var req engine.Request
		if err := dec.Decode(&req); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "JSON 解析失败：" + err.Error()})
			return
		}
		d, rec, err := e.Screen(req)
		switch {
		case errors.Is(err, engine.ErrInvalid):
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
		case err != nil:
			// 审计写失败等内部错误：调用方必须把它当成“未放行”
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		default:
			writeJSON(w, http.StatusOK, Response{Decision: d, AuditSeq: rec.Seq, AuditHash: rec.Hash})
		}
	})
	return mux
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	enc := json.NewEncoder(w)
	enc.SetIndent("", "  ")
	enc.SetEscapeHTML(false) // 让 >= 等字符原样输出，便于阅读
	_ = enc.Encode(v)
}
