# M08 托管钱包 Demo（TypeScript + viem）

[工程目录、测试入口和验收边界](docs/acceptance.md)

《Web3 101》M08 钱包模块的配套代码。它把 M08.10 / M08.11「企业级多链托管钱包服务」的核心逻辑缩小成约 400 行 TypeScript 核心代码（`src/`），在本地 anvil 链上完整跑通。逐行讲解见手册文章 **M08.13 动手：可运行 Demo——托管钱包**。

## 实现了什么（对应设计篇 M08.10）

| Demo 里的文件 | 实现的内容 | 对应设计篇的位置 |
|---|---|---|
| `src/hd.ts` | 从 BIP-39 助记词按 `m/44'/60'/0'/0/i` 派生每个用户的充值地址；同一用户永远得到同一地址 | 第 2 节“功能：地址”、`deposit_address` 表 |
| `src/policy.ts` | 风控策略：单笔限额、每日（UTC）限额、收款地址白名单；每日额度按提币 id 幂等扣减，广播前失败退回 | 第 4 节状态机的 RISK 步骤、签名域的独立限额 |
| `src/withdrawal.ts` | 提币状态机 `requested → risk_checked → signed → broadcast → confirmed / failed`；requestId 幂等；先保存签好的交易再广播；加速时同一 nonce 的所有哈希都记下 | 第 4 节提币状态机、`withdrawal` / `chain_tx` 表 |
| `src/nonce.ts` | 本地 nonce 分配（同一地址串行）、归还与空洞、链上重新同步、卡单 / 丢单检测 | M08.6 Nonce 管理、M08.11 第 8.3 节 |
| `src/fees.ts` | EIP-1559 费用：`maxFee = 2 × baseFee + tip`、成交单价、最大手续费、加速时的费用上调 | M08.7 Gas 策略 |
| `src/config.ts` | 读取 `RPC_URL` / `MNEMONIC` / `PRIVATE_KEY`；anvil 的公开测试钥匙只允许在 chain id 31337 上使用 | 第 11 节安全清单（密钥管理） |
| `src/chain.ts` | 用 viem 实现链接口：读 baseFee、本地签名、广播原始交易、查回执 | 链适配器（只做 ETH 转账） |
| `scripts/e2e.ts` | 端到端脚本：派生地址 → 模拟充值 → 6 笔提币（正常、重复、超限、非白名单、卡单加速、丢单重发） | 第 9 节测试策略中的“集成 / 故障注入” |

## 目录

```
m08-custody-wallet/
├── README.md
├── package.json          依赖版本固定
├── package-lock.json
├── tsconfig.json
├── .env.example          测试网用的环境变量模板（本地不用填）
├── src/
│   ├── hd.ts             HD 派生充值地址
│   ├── policy.ts         风控策略与每日限额
│   ├── fees.ts           EIP-1559 费用计算
│   ├── nonce.ts          nonce 管理器
│   ├── withdrawal.ts     提币状态机与服务
│   ├── chain.ts          viem 链接口
│   └── config.ts         环境变量与钥匙安全检查
├── scripts/
│   └── e2e.ts            端到端演示（连 anvil 或测试网）
└── test/                 node:test 单元测试，全部离线运行
    ├── hd.test.ts  policy.test.ts  fees.test.ts
    ├── nonce.test.ts  withdrawal.test.ts  config.test.ts
```

## 前置条件

- Node.js ≥ 20（用 `node -v` 检查）
- Foundry 的 `anvil`（本地链，只有 e2e 需要）：`curl -L https://foundry.paradigm.xyz | bash && foundryup`

代码直接用 [tsx](https://github.com/privatenumber/tsx) 运行 TypeScript，不需要先编译。

## 快速开始

```bash
cd examples/m08-custody-wallet
npm ci                 # 按 package-lock.json 安装固定版本
npm test               # 25 个单元测试，离线运行，不需要 anvil
npm run typecheck      # 可选：tsc 类型检查

# 终端 1：启动本地链（chain id 31337，默认端口 8545）
anvil

# 终端 2：跑端到端演示
npm run e2e
```

端口 8545 被占用时，换一个端口并告诉脚本：

```bash
anvil --port 8555
RPC_URL=http://127.0.0.1:8555 npm run e2e
```

e2e 成功时最后一行是 `E2E OK`，中间会打印每一步，例如：

```
w-001 0.5 → 冷钱包：confirmed  nonce 0  maxFee 4 gwei  tip 2 gwei
w-002 5 → 冷钱包：failed（超过单笔限额）
w-004：confirmed，上链的是替换交易，原交易没有回执：true
w-005 0.9：failed（超过每日限额）
w-006 重发后：confirmed
```

本地运行时使用 anvil 公开的测试助记词 `test test … junk`：热钱包是 index 0（`0xf39F…2266`），冷钱包（白名单）是 index 1，用户充值地址从 index 10 开始（anvil 只给 index 0–9 预充了 ETH）。

## 可选：连测试网（例如 Sepolia）

1. 准备一个**只用于测试网、余额很小**的钱包，从水龙头领一点 Sepolia ETH。
2. 复制模板：`cp .env.example .env`，填 `RPC_URL` 和 `MNEMONIC` 或 `PRIVATE_KEY`。`.env` 已被 `.gitignore` 忽略，不要提交。
3. 导出变量后运行：

```bash
set -a; . ./.env; set +a
npm run e2e
```

测试网上的差异：

- 金额缩小 10000 倍（日志里的“0.5”实际是 0.00005 ETH），整个流程花费不到 0.001 ETH 加手续费。
- 不能控制出块，所以跳过“卡单加速”和“丢单重发”两段，只走正常路径；确认要等真实出块（最多 5 分钟）。
- 只填 `PRIVATE_KEY` 时，冷钱包默认就是热钱包自己（转给自己），充值地址用临时随机助记词派生，只用于展示，不要往这些地址转钱。
- chain id 不是 31337 时，程序**拒绝**不填钥匙，也拒绝 anvil 的公开助记词和私钥。

## 与生产系统的差距（故意省略的部分）

| 生产系统要有 | 本 Demo 的做法 | 去哪里看 |
|---|---|---|
| 服务器只持有 xpub，私钥在签名域（MPC / HSM），签名域独立校验 | 进程内用助记词 / 私钥直接签名 | M08.10 第 4 节、M08.11 第 8.4 节 |
| PostgreSQL 持久化，状态推进用条件更新防并发 | 全部在内存 `Map` 里，进程退出就丢失 | M08.10 第 6 节、M08.11 第 8.3 节 |
| 多级人工审批与审批凭证 | 只有自动风控（限额 + 白名单） | M08.10 第 4 节 |
| ERC-20、多链适配器 | 只做 ETH 原生转账（gas 固定 21000） | M08.11 第 8.1 节 |
| 充值扫描、确认数、重组回滚、归集 | 只派生地址并查余额 | M08.11 第 8.2、8.5 节 |
| nonce 空洞自动填补、取消交易、加速上限转人工 | 只检测空洞、手动触发加速 | M08.6、M08.7 |
| 费用来自 `eth_feeHistory` 分位数，带上限封顶 | 固定小费档位（示例值） | M08.7 |
| 对账、熔断、监控告警、审计日志 | 无 | M08.11 第 8.5、10、11 节 |

限额、小费档位、超时阈值都是示例值。不要把这段代码直接用于真实资金。
