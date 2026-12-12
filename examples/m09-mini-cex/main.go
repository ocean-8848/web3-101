// mini-cex：一个可以在本机运行的迷你中心化交易所（撮合 + 账本 + 充提）。
//
// 环境变量：
//
//	ADDR           监听地址，默认 127.0.0.1:8080
//	CONFIRMATIONS  充值入账需要的确认数，默认 3
package main

import (
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/exchange"
	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/httpapi"
	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger"
	"github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/wallet"
)

func main() {
	addr := getenv("ADDR", "127.0.0.1:8080")
	confs, err := strconv.Atoi(getenv("CONFIRMATIONS", "3"))
	if err != nil || confs < 1 {
		log.Fatalf("CONFIRMATIONS must be a positive integer")
	}

	led := ledger.New() // 唯一能改余额的地方
	srv := &httpapi.Server{
		Ex:  exchange.New(led),
		Wal: wallet.New(led, confs),
		Led: led,
	}
	log.Printf("mini-cex listening on http://%s (BTC/USDT, deposits need %d confirmations)", addr, confs)
	hs := &http.Server{Addr: addr, Handler: srv.Handler(), ReadHeaderTimeout: 5 * time.Second}
	log.Fatal(hs.ListenAndServe())
}

func getenv(k, def string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return def
}
