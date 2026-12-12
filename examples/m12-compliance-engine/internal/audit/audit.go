// Package audit 是只追加（append-only）的 JSONL 审计日志。
// 每行一条记录，记录里带上一行的哈希，串成哈希链：改动任何一行，后面的哈希都对不上。
package audit

import (
	"bufio"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"strconv"
	"strings"
	"sync"
)

// Genesis 是第一条记录的 prev_hash。
var Genesis = strings.Repeat("0", 64)

// Record 是日志里的一行。
type Record struct {
	Seq      int64           `json:"seq"`
	PrevHash string          `json:"prev_hash"`
	Hash     string          `json:"hash"`
	Body     json.RawMessage `json:"body"` // 决策内容（JSON）
}

// hashOf = sha256(prev_hash | seq | body)
func hashOf(prev string, seq int64, body []byte) string {
	h := sha256.New()
	h.Write([]byte(prev))
	h.Write([]byte("|" + strconv.FormatInt(seq, 10) + "|"))
	h.Write(body)
	return hex.EncodeToString(h.Sum(nil))
}

// Log 是一个打开的审计日志文件。并发安全。
type Log struct {
	mu   sync.Mutex
	f    *os.File
	seq  int64
	last string
}

// Open 打开（或创建）日志文件。已有内容会先完整校验一遍，再接着往后写。
func Open(path string) (*Log, error) {
	n, last, err := scan(path)
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return nil, err
	}
	// O_APPEND：操作系统保证每次写都追加到文件末尾，程序没有“改中间某行”的路径
	f, err := os.OpenFile(path, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o600)
	if err != nil {
		return nil, err
	}
	return &Log{f: f, seq: n, last: last}, nil
}

// Append 把 v 序列化后追加一行，并落盘（fsync）。返回写入的记录。
func (l *Log) Append(v any) (Record, error) {
	body, err := json.Marshal(v)
	if err != nil {
		return Record{}, err
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	r := Record{Seq: l.seq + 1, PrevHash: l.last, Body: body}
	r.Hash = hashOf(r.PrevHash, r.Seq, body)
	line, err := json.Marshal(r)
	if err != nil {
		return Record{}, err
	}
	if _, err := l.f.Write(append(line, '\n')); err != nil {
		return Record{}, err
	}
	if err := l.f.Sync(); err != nil {
		return Record{}, err
	}
	l.seq, l.last = r.Seq, r.Hash
	return r, nil
}

// Close 关闭文件。
func (l *Log) Close() error { return l.f.Close() }

// Verify 从头校验整个文件，返回记录条数；发现第一处不一致就返回错误。
func Verify(path string) (int64, error) {
	n, _, err := scan(path)
	return n, err
}

// scan 逐行校验：seq 连续、prev_hash 等于上一行的 hash、hash 能重新算出来。
func scan(path string) (int64, string, error) {
	f, err := os.Open(path)
	if err != nil {
		return 0, Genesis, err
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	sc.Buffer(make([]byte, 1<<20), 16<<20)
	var n int64
	last := Genesis
	for sc.Scan() {
		var r Record
		if err := json.Unmarshal(sc.Bytes(), &r); err != nil {
			return n, last, fmt.Errorf("第 %d 行无法解析：%w", n+1, err)
		}
		if r.Seq != n+1 || r.PrevHash != last || hashOf(r.PrevHash, r.Seq, r.Body) != r.Hash {
			return n, last, fmt.Errorf("第 %d 行哈希链不一致（seq=%d）", n+1, r.Seq)
		}
		n, last = r.Seq, r.Hash
	}
	return n, last, sc.Err()
}
