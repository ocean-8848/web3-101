# M12 合规引擎 Demo（Go，仅标准库）

[工程目录、测试入口和验收边界](docs/acceptance.md)

> **这是教学代码，不是法律意见，也不是真实的制裁名单。** `fixtures/` 里的地址和标签全部是虚构的（形如 `0x000…bad00001`），不对应任何真实的人、机构或地址。阈值、国家代码列表、评分参数都是示例，真实系统要由合规负责人和律师确定。

本目录是手册 **M12.8 ★ 实战：合规引擎（KYT 评分 + 旅行规则 + 地域限制）** 的可运行小版本，配套讲解见 **M12.9 动手：可运行 Demo——合规引擎（Go）**。

## 它实现了什么（对照 M12.8）

| M12.8 里的组件 | 本 Demo 的实现 | 文件 |
|---|---|---|
| KYT 地址风险分 | 在转账图上往回追 N 跳，按**比例稀释（haircut）**计算暴露，每多一跳乘衰减系数，输出 0–100 分和证据路径 | `internal/kyt/` |
| 名单 / 标签 | `fixtures/labels.json`：sanctioned、mixer、scam、gambling、exchange 五类虚构标签 | `fixtures/` |
| 旅行规则 | 金额 ≥ 门槛（示例 1000 美元）时，发起人和受益人的姓名、账户必须齐全，缺一项就 BLOCK | `internal/policy/` |
| 地域限制 | 客户居住国或 IP 所在国命中禁止列表就 BLOCK；居住国缺失就 REVIEW | `internal/policy/` |
| 规则引擎与决定 | 所有规则都跑一遍，**最严格者胜**：BLOCK > REVIEW > ALLOW，每条命中都写原因 | `internal/engine/` |
| 审计日志 | 只追加的 JSONL，每行带上一行的哈希（哈希链）；写日志失败就不返回决定 | `internal/audit/` |
| 评估 API | `POST /screen`、`GET /healthz`；另有命令行 `screen` / `serve` / `ingest` / `verify` | `internal/api/`、`cmd/compliance/` |
| 数据来源（可选） | 用 `eth_getLogs` 拉 ERC-20 `Transfer` 事件，转成转账图 | `internal/ethlogs/` |

M12.8 的四种决定（PASS / REVIEW / REJECT / FREEZE）在这里简化成三种：ALLOW / REVIEW / BLOCK。

### 评分口径（haircut + 跳数衰减）

- 地址 X 收到的每一笔钱，占 X 流入总额的比例，就是 X 从这笔钱的来源“继承”的比例。沿路径把比例连乘，得到**暴露（exposure）**。
- 一条证据路径的分数 = 类别严重度 × 暴露 × `hop_decay`^(跳数 − 1)。目标地址的分数 = 所有路径分数之和，截断到 0–100。
- 带标签的地址是终点：知道它是谁，就不再往上追。交易所等干净标签严重度为 0，不加分。
- 遇到环（地址已经在当前路径上）就跳过这条边，计入 `cycles_skipped`；到了 `max_hops` 上游还有钱，就标记 `cutoff`。
- 规则：目标自己带风险标签 → BLOCK；分数 ≥ 60 → BLOCK；分数 ≥ 25 → REVIEW；只要有任何间接制裁暴露 → 至少 REVIEW。

## 目录

```
m12-compliance-engine/
├── go.mod                      # go 1.22，无第三方依赖
├── cmd/compliance/main.go      # 命令行：screen / serve / ingest / verify
├── internal/
│   ├── kyt/                    # 转账图 + 污点追溯评分（graph.go、score.go）
│   ├── policy/                 # 旅行规则 + 地域限制
│   ├── engine/                 # 合成决定，最严格者胜，写审计
│   ├── audit/                  # 只追加 JSONL + 哈希链 + 校验
│   ├── api/                    # HTTP：POST /screen、GET /healthz
│   └── ethlogs/                # eth_getLogs 拉 ERC-20 Transfer（net/http）
├── fixtures/
│   ├── labels.json             # 虚构标签
│   ├── transfers.json          # 虚构转账（干净、2 跳、环、长链等场景）
│   ├── policy.json             # 策略参数（示例）
│   └── request-withdrawal.json # 示例请求
└── scripts/anvil-demo.sh       # 在本地 anvil 上制造 Transfer 事件
```

fixtures 里的场景：

| 地址后缀 | 场景 | 结果（默认策略） |
|---|---|---|
| `a11ce001` | 钱全部来自交易所 | 0 分，ALLOW |
| `b0b00001` | 混币器 → `11110001` → 它（2 跳） | 27 分，REVIEW |
| `e7e70001` | 90% 直接来自诈骗地址 | 81 分，BLOCK |
| `bad00001` | 自己就是制裁地址 | 100 分，BLOCK |
| `cafe0001` | 上游 `c1c10001` ↔ `c1c10002` 成环，诈骗在第 2 跳 | 25 分，REVIEW，跳过 1 条环边 |
| `d0000005` | 制裁来源在第 5 跳，超出 `max_hops=4` | 0 分，ALLOW + `KYT_TRACE_CUTOFF` 提示 |

## 快速开始

需要 Go 1.22 或更高版本。以下命令都在本目录执行，输出是实际运行结果。

### 1. 测试

```bash
go vet ./...
go test ./...
```

```
?   	github.com/ocean-8848/web3-101/examples/m12-compliance-engine/cmd/compliance	[no test files]
ok  	github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/api	0.111s
ok  	github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/audit	0.110s
ok  	github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/engine	0.044s
ok  	github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/ethlogs	0.060s
ok  	github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/kyt	0.080s
ok  	github.com/ocean-8848/web3-101/examples/m12-compliance-engine/internal/policy	0.072s
```

测试覆盖：直接命中、1 跳比例、2 跳衰减（26.88）、环、跳数上限（4 跳追不到 / 5 跳追到 24.01）、交易所终点、大小写地址；旅行规则 999.99 / 1000 / 1000.01 边界和缺字段；地域命中、小写代码、IP 所在国、居住国缺失；决定优先级；非法请求；审计写失败时不返回决定；哈希链篡改检测；HTTP 状态码；`eth_getLogs` 解析与分段。全部离线。

### 2. 命令行筛查

```bash
go build -o compliance ./cmd/compliance
./compliance screen -direction withdrawal \
  -address 0x00000000000000000000000000000000b0b00001 -amount 500 -country SG
```

```json
{
  "request": {
    "direction": "withdrawal",
    "address": "0x00000000000000000000000000000000b0b00001",
    "amount_usd": 500,
    "country": "SG"
  },
  "action": "REVIEW",
  "reasons": [
    {
      "code": "KYT_SCORE_REVIEW",
      "action": "REVIEW",
      "detail": "风险分 27 >= 审核线 25"
    }
  ],
  "kyt": {
    "address": "0x00000000000000000000000000000000b0b00001",
    "score": 27,
    "direct_hit": false,
    "exposure": {
      "mixer": 0.48
    },
    "evidence": [
      {
        "category": "mixer",
        "source": "DemoMixer（虚构混币器）",
        "path": [
          "0x00000000000000000000000000000000f00d0001",
          "0x0000000000000000000000000000000011110001",
          "0x00000000000000000000000000000000b0b00001"
        ],
        "hops": 2,
        "exposure": 0.48,
        "points": 26.88
      }
    ],
    "cutoff": false,
    "cycles_skipped": 0
  },
  "travel_rule": {
    "required": false,
    "missing": []
  },
  "geo": {
    "blocked": [],
    "unknown": false
  },
  "policy_version": "demo-2026-12",
  "decided_at": "2026-12-12T13:55:05.817109Z",
  "audit_seq": 1,
  "audit_hash": "65396bfb7742d8c99be9a7c6ea7e65194e3c8352b790f37b261a155194dc86a1"
}
```

其他场景（只摘出 决定 / 分数 / 命中规则）：

```
a11ce001  200 美元  SG                    → ALLOW   0  []
e7e70001  500 美元  SG（deposit）         → BLOCK  81  [KYT_SCORE_BLOCK]
bad00001   50 美元  SG                    → BLOCK 100  [KYT_DIRECT_HIT]
cafe0001   50 美元  SG                    → REVIEW 25  [KYT_SCORE_REVIEW]
d0000005   50 美元  SG（deposit）         → ALLOW   0  [KYT_TRACE_CUTOFF]
a11ce001 1000 美元  SG  无旅行规则信息    → BLOCK   0  [TRAVEL_RULE_MISSING]
a11ce001 1000 美元  SG  带齐 4 个字段     → ALLOW   0  []
a11ce001  200 美元  KP                    → BLOCK   0  [GEO_BLOCKED]
```

旅行规则缺信息时的原因：

```
"detail": "金额 1000.00 >= 门槛 1000.00，缺少：originator.name, originator.account, beneficiary.name, beneficiary.account"
```

也可以从文件读请求：`./compliance screen -req fixtures/request-withdrawal.json`。

### 3. 校验审计日志

每次 `screen`（或每个成功的 `POST /screen`）都会往 `audit.jsonl` 追加一行。

```bash
./compliance verify -audit audit.jsonl
# 审计日志完好：10 条记录，哈希链一致
```

把第 3 行的 `"action":"BLOCK"` 改成 `"action":"ALLOW"` 后再校验：

```
错误： 校验失败（已通过 2 条）：第 3 行哈希链不一致（seq=3）
```

被篡改的日志 `audit.Open` 也会拒绝打开，服务启动不了，必须先处理。

### 4. HTTP 服务

```bash
./compliance serve -listen 127.0.0.1:8080
# 2026/12/12 17:55:23 合规引擎已启动：http://127.0.0.1:8080 （POST /screen，GET /healthz），审计日志：audit.jsonl
```

另开一个终端：

```bash
curl -s localhost:8080/healthz
# { "status": "ok" }

curl -s -X POST localhost:8080/screen -H 'Content-Type: application/json' -d '{
  "id": "wd-1001", "direction": "withdrawal",
  "address": "0x00000000000000000000000000000000cafe0001",
  "amount_usd": 2500, "country": "SG",
  "originator": {"name": "Demo Alice", "account": "uid-10001"}
}'
```

返回（节选）：KYT 给 REVIEW，旅行规则缺受益人给 BLOCK，最严格者胜，最终 BLOCK：

```json
  "action": "BLOCK",
  "reasons": [
    { "code": "KYT_SCORE_REVIEW", "action": "REVIEW", "detail": "风险分 25 >= 审核线 25" },
    { "code": "TRAVEL_RULE_MISSING", "action": "BLOCK",
      "detail": "金额 2500.00 >= 门槛 1000.00，缺少：beneficiary.name, beneficiary.account" }
  ],
  "kyt": { "score": 25, "exposure": { "scam": 0.4 }, "cycles_skipped": 1, ... },
  "audit_seq": 1,
  "audit_hash": "4c01c6b2357addde5578904b50be8767eba5a2f1f9a75e1d5488f5dfa5e5cde2"
```

错误请求：

```bash
curl -s -i -X POST localhost:8080/screen -d '{"direction":"withdrawal","address":"0x1234","country":"SG"}'
# HTTP/1.1 400 Bad Request
# { "error": "invalid request: address 不是 0x 开头的 40 位十六进制地址" }

curl -s -o /dev/null -w '%{http_code}\n' localhost:8080/screen   # GET
# 405
```

## 可选：从链上拉转账（eth_getLogs）

`ingest` 读取环境变量 `RPC_URL`（默认 `http://127.0.0.1:8545`，即本地 anvil），用 `eth_getLogs` 按 `Transfer(address,address,uint256)` 的 topic 拉事件，每次查询最多 `-step` 个区块（默认 2000）。有 4 个 topic 的 ERC-721 `Transfer` 会被跳过。

下面在本地 anvil 上重现 fixtures 里的 2 跳场景。`scripts/anvil-demo.sh` 部署 4 段极短的字节码，每段只在构造函数里发出一条 `Transfer` 事件，不需要编译 Solidity：

```bash
anvil                                   # 终端 1
sh scripts/anvil-demo.sh                # 终端 2
./compliance ingest -from 0 -to latest -decimals 18 -out data/transfers.json
./compliance screen -transfers data/transfers.json -audit data/audit-rpc.jsonl \
  -address 0x00000000000000000000000000000000b0b00001 -amount 500 -country SG
```

实际输出（这次 anvil 跑在 18545 端口，所以设置了 `RPC_URL=http://127.0.0.1:18545`）：

```
Transfer f00d0001 -> 11110001 : 600
Transfer ec000001 -> 11110001 : 400
Transfer 11110001 -> b0b00001 : 800
Transfer ec000001 -> b0b00001 : 200
从 http://127.0.0.1:18545 拉取区块 0–4：4 笔 Transfer，已写入 data/transfers.json
```

`screen` 结果与 fixtures 相同：REVIEW，27 分，证据路径分数 26.88。`data/` 和 `audit*.jsonl` 已在 `.gitignore` 里。

接测试网时把 `RPC_URL` 设成你自己的节点地址，并用 `-token` 限定一个合约、用 `-from` 限定一个小的区块范围。**不要把带密钥的 RPC 地址写进代码或提交到仓库。** 注意：标签文件仍是虚构的，对真实链上数据打分没有意义，只用来演示数据通路。

## 故意省略的部分（与生产系统的差距）

| 本 Demo | 生产系统需要 |
|---|---|
| 标签是几条虚构 JSON | 商业 KYT 供应商的归属数据 + 官方名单（如 OFAC SDN）定时同步、版本化、原子切换 |
| 转账图全部放在内存，深度优先逐条展开 | 图数据库或预计算的暴露表；大地址（交易所热钱包）要剪枝；严格的时间和资源预算 |
| 只有 haircut 一种口径，且不看时间顺序 | 同时支持 poison / haircut / FIFO 等口径；只计入目标转出之前流入的钱 |
| 金额是 float64，只用来算比例 | 金额用整数或十进制类型；不同代币先换算成同一计价单位 |
| 旅行规则只检查 4 个字段是否为空 | IVMS101 报文、与对手方 VASP 的加密交换、地址归属判断（VASP / 自托管）、按法域的门槛 |
| 国家列表写在 policy.json | 名单来源可追溯、变更走审批；IP 地理定位、VPN 识别 |
| 三种决定，没有案件管理 | REVIEW 进入案件队列，四眼审批、SLA、可疑交易报告 |
| 审计日志是本地文件 + 哈希链 | 数据库只授予 INSERT；哈希定期锚定到 WORM 存储；个人数据加密或只存特征 |
| 策略文件启动时读一次 | 规则集版本化、回测、第二人批准、灰度、回滚 |
| 没有鉴权、限流、监控 | mTLS 或服务身份、限流、延迟与决策分布指标、告警 |
