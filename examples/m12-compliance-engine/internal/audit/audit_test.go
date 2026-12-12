package audit

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestAppendReopenVerify(t *testing.T) {
	path := filepath.Join(t.TempDir(), "audit.jsonl")
	l, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	r1, _ := l.Append(map[string]string{"action": "ALLOW"})
	r2, _ := l.Append(map[string]string{"action": "BLOCK"})
	l.Close()
	if r1.Seq != 1 || r1.PrevHash != Genesis || r2.PrevHash != r1.Hash {
		t.Fatalf("链没有接上：%+v %+v", r1, r2)
	}

	// 重新打开后接着写，seq 和 prev_hash 要接上
	l, err = Open(path)
	if err != nil {
		t.Fatal(err)
	}
	r3, _ := l.Append(map[string]string{"action": "REVIEW"})
	l.Close()
	if r3.Seq != 3 || r3.PrevHash != r2.Hash {
		t.Fatalf("重开后链断了：%+v", r3)
	}
	if n, err := Verify(path); err != nil || n != 3 {
		t.Fatalf("Verify = %d, %v", n, err)
	}
}

func TestTamperDetected(t *testing.T) {
	path := filepath.Join(t.TempDir(), "audit.jsonl")
	l, _ := Open(path)
	l.Append(map[string]string{"action": "BLOCK"})
	l.Append(map[string]string{"action": "BLOCK"})
	l.Close()

	// 把第 1 行的 BLOCK 偷偷改成 ALLOW
	b, _ := os.ReadFile(path)
	b = bytes.Replace(b, []byte("BLOCK"), []byte("ALLOW"), 1)
	os.WriteFile(path, b, 0o600)

	n, err := Verify(path)
	if err == nil || n != 0 {
		t.Fatalf("篡改没有被发现：n=%d err=%v", n, err)
	}
	// 被篡改的日志不能再接着写
	if _, err := Open(path); err == nil {
		t.Fatal("Open 应该拒绝哈希链不一致的文件")
	}
}
