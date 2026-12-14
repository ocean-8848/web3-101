# m09-mini-cex：迷你中心化交易所（撮合 + 账本 + 充提）

[工程目录、测试入口和验收边界](docs/acceptance.md)

配套手册 **M09 中心化交易所 CEX**：

- 设计：M09.11 实战·设计：迷你 CEX（站内 id `m04-10`）
- 实现：M09.12 实战·实现：迷你 CEX（站内 id `m04-50`）
- 代码导读：M09.13 动手：可运行 Demo——迷你 CEX（站内 id `m04-80`）

这是一个**单进程、纯内存、只用 Go 标准库**的教学版。它把设计篇里 7 个服务的核心逻辑压缩进 5 个包，
保留两条核心承诺：**撮合规则确定、账本永远平**。

## 实现了什么（对应设计篇章节）

| 功能 | 包 | 对应设计篇 |
|---|---|---|
| 价格优先、时间优先的限价订单簿；限价单、市价单、部分成交、撤单、自成交保护（EXPIRE_TAKER） | `internal/matching` | 第 4 节撮合服务、订单状态机 |
| 双分录账本：可用 / 冻结两个桶；每笔记账每种资产借方 = 贷方；业务号幂等；余额不为负；从流水重算校验 | `internal/ledger` | 第 6 节 `account_balance` / `ledger_txn` / `ledger_entry` |
| 下单冻结 → 撮合 → 逐笔结算（手续费进 `fee` 账户、价格改善退回）→ 剩余解冻 | `internal/exchange` | 第 4 节同步路径、订单状态机；实现篇 8.2 `SettleLegs` |
| 充值按确认数入账（只入账一次）；提币 申请 → 冻结 → 审批通过 / 拒绝 | `internal/wallet` | 第 4 节 wallet；第 6 节 `deposits` / `withdrawals` |
| 对账：每种资产 用户 + 平台 合计 = 累计充值 − 累计提币 | `internal/wallet` + `ledger.Verify` | 第 2 节“正确性”验收标准；实现篇第 9 节对账 SQL |
| HTTP JSON 接口 | `internal/httpapi` | 第 7 节 REST 接口（简化版） |

### 单位约定（全部是整数，没有浮点数）

| 量 | 单位 | 例子 |
|---|---|---|
| BTC 余额 | 1 = 1 聪 = 0.00000001 BTC | 1 BTC = `100000000` |
| USDT 余额 | 1 = 0.000001 USDT | 10,000 USDT = `10000000000` |
| 价格 `price` | 1 tick = 0.01 USDT/BTC | 60,000 USDT/BTC = `6000000` |
| 数量 `qty` | 1 lot = 0.0001 BTC = 10,000 聪 | 0.02 BTC = `200` |

1 tick × 1 lot = 0.01 × 0.0001 = 0.000001 USDT，正好是 1 个 USDT 最小单位，所以 **成交额 = price × qty**，不需要除法和舍入。
手续费：maker 0.08%（8 bps），taker 0.10%（10 bps），向上取整；买方从收到的 BTC 里扣，卖方从收到的 USDT 里扣。

## 目录

```
m09-mini-cex/
├── go.mod                       # 只用标准库，go 1.22
├── main.go                      # 组装组件，启动 HTTP 服务
└── internal/
    ├── matching/  book.go       # 订单簿与撮合（不碰余额）
    ├── ledger/    ledger.go     # 双分录账本（唯一能改余额的地方）
    ├── exchange/  exchange.go   # 冻结 → 撮合 → 结算 → 解冻
    ├── wallet/    wallet.go     # 充值确认、提币审批、对账
    └── httpapi/   server.go     # HTTP JSON 接口
    （每个包都有 *_test.go）
```

## 前置条件

- Go 1.22 或更新版本（`go version` 查看）。本 Demo 用 Go 1.22 的 `ServeMux` 路由（`"POST /orders"`、`{id}` 路径参数）。
- `curl`。不需要数据库、Kafka、Docker，也不需要节点或测试网。

## 快速开始

### 1. 测试

```bash
cd examples/m09-mini-cex
go vet ./...
go test ./...
```

实际输出：

```
?   	github.com/ocean-8848/web3-101/examples/m09-mini-cex	[no test files]
ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/exchange	0.654s
ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/httpapi	0.022s
ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger	0.337s
ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/matching	0.016s
ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/wallet	0.011s
```

| 测试 | 证明什么 |
|---|---|
| `matching.TestMatchingTable` | 表格测试：部分成交（两种）、价格优先、时间优先、不交叉挂单、自成交保护、市价单深度不足 |
| `matching.TestCancel` / `TestMarketBuyCostMatchesSubmit` | 撤单删档；市价买单的冻结估算 = 实际花费 |
| `matching.TestRandomBookNeverCrossed` | 5,000 步随机下单撤单后，最优买价始终 < 最优卖价 |
| `ledger.TestPostRules` | 重复业务号、借贷不平、跨资产抵消、余额不足都被拒绝，失败的记账不留痕迹 |
| `ledger.TestRandomOpsKeepInvariants` / `FuzzLedger` | 随机充值、冻结、解冻、转账、提币后：每步 `Verify()` 通过，全部流水借方合计 = 贷方合计 |
| `exchange.TestPartialFillWithFees` | 下文“算一算”的例子，逐个账户断言余额 |
| `exchange.TestRandomTradingKeepsInvariants` | 随机交易 2 万步：总额不变；未结束订单的冻结额 = 账本冻结桶合计；结束的订单冻结额为 0 |
| `wallet.TestDepositNeedsConfirmations` | 确认数不够不入账；够了只入账一次 |
| `wallet.TestWithdrawalFlow` / `TestWithdrawalDecidedOnce` | 提币四种情况（待审批、通过、拒绝、余额不足）和“只能决定一次” |
| `httpapi.TestEndToEnd` | 全部走 HTTP：充值 → 成交 → 提币 → 对账 |

想让模糊测试持续跑一会儿：

```bash
go test -fuzz=FuzzLedger -fuzztime=30s ./internal/ledger
```

### 2. 启动服务

```bash
go run .
# 2026/12/12 17:55:39 mini-cex listening on http://127.0.0.1:8080 (BTC/USDT, deposits need 3 confirmations)
```

环境变量：`ADDR`（默认 `127.0.0.1:8080`）、`CONFIRMATIONS`（充值入账需要的确认数，默认 `3`）。

### 3. 用 curl 走一遍（以下都是真实输出）

另开一个终端：

```bash
B=http://127.0.0.1:8080

# 充值：1 个确认时只记录，不入账
curl -s -X POST $B/deposits -d '{"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":1}'
# {"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":1,"status":"confirming"}

# 同一笔充值，确认数到 3：入账 10,000 USDT
curl -s -X POST $B/deposits -d '{"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":3}'
# {"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":3,"status":"credited"}

curl -s -X POST $B/deposits -d '{"txId":"0xb1:0","user":"bob","asset":"BTC","amount":100000000,"confirmations":3}'
# {"txId":"0xb1:0","user":"bob","asset":"BTC","amount":100000000,"confirmations":3,"status":"credited"}

# bob 挂卖 0.05 BTC @ 60,000：冻结 5,000,000 聪
curl -s -X POST $B/orders -d '{"user":"bob","side":"sell","type":"limit","price":6000000,"qty":500}'
# {"id":1,"user":"bob","side":"sell","type":"limit","price":6000000,"qty":500,"filled":0,"frozenAsset":"BTC","frozen":5000000,"status":"new"}

# alice 限价 60,100 买 0.02 BTC：按 maker 价 60,000 成交
curl -s -X POST $B/orders -d '{"user":"alice","side":"buy","type":"limit","price":6010000,"qty":200}'
# {"id":2,"user":"alice","side":"buy","type":"limit","price":6010000,"qty":200,"filled":200,"frozenAsset":"USDT","frozen":0,"status":"filled"}

curl -s "$B/depth?levels=5"
# {"asks":[{"price":6000000,"qty":300}],"bids":[]}

curl -s $B/trades
# [{"seq":1,"price":6000000,"qty":200,"takerSide":"buy","buyFee":2000,"sellFee":960000}]

curl -s "$B/balances?user=alice"
# {"balances":[{"asset":"BTC","available":1998000,"frozen":0},{"asset":"USDT","available":8800000000,"frozen":0}],"user":"alice"}
curl -s "$B/balances?user=bob"
# {"balances":[{"asset":"BTC","available":95000000,"frozen":3000000},{"asset":"USDT","available":1199040000,"frozen":0}],"user":"bob"}
curl -s "$B/balances?user=fee"
# {"balances":[{"asset":"BTC","available":2000,"frozen":0},{"asset":"USDT","available":960000,"frozen":0}],"user":"fee"}

# bob 撤掉剩余 0.03 BTC，解冻 3,000,000 聪
curl -s -X DELETE "$B/orders/1?user=bob"
# {"id":1,"user":"bob","side":"sell","type":"limit","price":6000000,"qty":500,"filled":200,"frozenAsset":"BTC","frozen":0,"status":"canceled"}

# 提币：申请（冻结）→ 审批通过 → 再审批一次被拒绝
curl -s -X POST $B/withdrawals -d '{"user":"alice","asset":"BTC","amount":1000000,"address":"0x00000000000000000000000000000000000000aa"}'
# {"id":1,"user":"alice","asset":"BTC","amount":1000000,"address":"0x00000000000000000000000000000000000000aa","status":"pending_review"}
curl -s -X POST $B/withdrawals/1/approve
# {"id":1,"user":"alice","asset":"BTC","amount":1000000,"address":"0x00000000000000000000000000000000000000aa","status":"done"}
curl -s -X POST $B/withdrawals/1/approve
# {"error":"withdrawal is not pending review"}

# 对账
curl -s $B/reconcile
# {"assets":[{"asset":"BTC","ledgerTotal":99000000,"deposited":100000000,"withdrawn":1000000,"diff":0,"ok":true},{"asset":"USDT","ledgerTotal":10000000000,"deposited":10000000000,"withdrawn":0,"diff":0,"ok":true}],"ledgerVerify":"ok"}

# 卖盘已空，市价买单被拒绝
curl -s -X POST $B/orders -d '{"user":"alice","side":"buy","type":"market","qty":10}'
# {"error":"no liquidity for market buy"}
```

### 算一算（就是上面的成交）

| 步骤 | 计算 | 结果 |
|---|---|---|
| alice 下单冻结 | 6,010,000 × 200 | 1,202,000,000（1,202 USDT） |
| 成交额（按 maker 价） | 6,000,000 × 200 | 1,200,000,000（1,200 USDT） |
| 价格改善退回 alice | (6,010,000 − 6,000,000) × 200 | 2,000,000（2 USDT） |
| alice 收到 BTC | 200 × 10,000 | 2,000,000 聪（0.02 BTC） |
| alice taker 手续费 | ⌈2,000,000 × 10 / 10,000⌉ | 2,000 聪 |
| bob maker 手续费 | ⌈1,200,000,000 × 8 / 10,000⌉ | 960,000（0.96 USDT） |
| alice USDT 可用 | 10,000,000,000 − 1,202,000,000 + 2,000,000 | 8,800,000,000 |
| bob USDT 可用 | 1,200,000,000 − 960,000 | 1,199,040,000 |

USDT 分录：借 alice 冻结 1,202,000,000 = 贷 alice 可用 2,000,000 + 贷 bob 1,199,040,000 + 贷 fee 960,000。BTC 分录：借 bob 冻结 2,000,000 = 贷 alice 1,998,000 + 贷 fee 2,000。两种资产都借贷平衡。

## 接口一览

| 方法与路径 | 请求体 / 参数 | 说明 |
|---|---|---|
| `POST /deposits` | `{txId,user,asset,amount,confirmations}` | 模拟充值监听器推送；同一 txId 可多次推送 |
| `POST /orders` | `{user,side:"buy"/"sell",type:"limit"/"market",price,qty}` | 下单（市价单不填 price） |
| `GET /orders/{id}` | | 查询订单 |
| `DELETE /orders/{id}?user=` | | 撤单（只能撤自己的） |
| `GET /depth?levels=` | | 深度 |
| `GET /trades` | | 最近 20 笔成交 |
| `GET /balances?user=` | | 余额（`user=fee` 看平台手续费） |
| `POST /withdrawals` | `{user,asset,amount,address}` | 申请提币（立即冻结） |
| `POST /withdrawals/{id}/approve`、`/reject` | | 审批通过 / 拒绝 |
| `GET /reconcile` | | 账本校验 + 充提对账 |

错误码：400 参数错误，404 不存在，409 状态冲突（重复撤单、重复审批、同一 txId 内容不一致），422 余额不足或没有流动性。

## 故意省略的部分（和生产系统的差距）

| 省略 | 生产系统怎么做（见 M09.11 / M09.12） |
|---|---|
| 鉴权：用户名直接写在请求里 | API Key + HMAC 签名 + recvWindow；管理接口独立部署、双人审批 |
| 持久化：全部在内存，重启即清空 | PostgreSQL 账本表 + 唯一约束；撮合快照 + 命令日志重放 |
| 单进程、一把锁串行 | 撮合单线程消费 Kafka；账本、订单、结算拆服务；outbox 与幂等消费 |
| 链上充值：`POST /deposits` 模拟 | 扫块或订阅日志，校验合约地址白名单、处理重组（M01 的充值监听服务） |
| 提币：审批通过即视为完成 | 风控评分、地址白名单、签名机（MPC / HSM）、广播、确认、失败退回 |
| 订单类型：只有 GTC 限价和市价 | IOC、FOK、Post-only、条件单；按金额下市价单 |
| 一个交易对、固定费率 | 多交易对、tick / lot 配置表、VIP 费率、返佣 |
| 没有行情推送 | WebSocket 深度（快照 + 增量 + seq）、K 线、逐笔成交 |
| 没有监控 | 不变量差额指标与告警，异常时自动暂停提币 |
| 金额上限只防住了 price × qty 溢出 | 用 NUMERIC / 大整数，或对每种资产设总量上限并做溢出检查 |

## 动手扩展

1. 给 `POST /orders` 加 `tif` 字段，实现 IOC（剩余不挂单）和 Post-only（会立即成交就拒绝）。
2. 写一个 `internal/chain` 包：用 `net/http` 调本地 anvil（默认 `http://127.0.0.1:8545`，读 `RPC_URL`）的 `eth_blockNumber`，用 `当前高度 − 交易所在高度 + 1` 计算确认数，再调用 `ObserveDeposit`。
3. 把账本改成追加写文件（JSON Lines），启动时重放流水恢复余额，并在重放后调用 `Verify()`。
