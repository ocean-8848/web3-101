# M11 二元预测市场 Demo（Solidity + Foundry）

[工程目录、测试入口和验收边界](docs/acceptance.md)

配套手册文章：**M11.15 动手：可运行 Demo——二元预测市场合约**（站内 id `m08-70`）。
设计与完整实现思路见 **M11.11 实战·设计**（`m08-11`）和 **M11.12 实战·实现**（`m08-50`）；结算与预言机原理见 **M11.4**（`m08-4`）。

这是一个**能在本机跑通**的最小版本：只保留项目的链上核心，代码约 300 行，测试覆盖单元、负面、模糊和不变量。

## 实现了什么

| 功能 | 合约函数 | 对应设计文章里的 |
|---|---|---|
| 抵押品（测试币，6 位小数，任何人可 mint） | `TestUSDC.mint` | USDC |
| 拆分：1 抵押品 → 1 YES + 1 NO | `split(amount)` | `ConditionalTokens.split` |
| 合并：1 YES + 1 NO → 1 抵押品（任何时候都可以） | `merge(amount)` | `ConditionalTokens.merge` |
| 份额转让 | `transfer(outcome, to, amount)` | ERC-1155 `safeTransferFrom` |
| 极简链上撮合：YES 出价 p + NO 出价 ≥ 1−p → 铸造完整集合 | `placeBid` / `cancelBid` / `matchBids` | `Exchange.matchOrders`（生产是链下撮合 + EIP-712 签名订单） |
| 交易截止：截止后不能 split / 出价 / 撮合，但能撤单、merge | `whileTrading` 修饰器 | 市场 `closeTime` |
| 结算：resolver 提议 → 挑战期 → finalize；有人押保证金挑战 → arbiter 仲裁 | `propose` / `dispute` / `finalize` / `arbitrate` | `OptimisticResolver` |
| 赎回：赢方每份 1；INVALID 时 YES、NO 每份各 0.5 | `redeem()` | `ConditionalTokens.redeem` |

核心不变量（测试守护）：**结算前，合约持有的抵押品 = 未赎回完整集合数 + 挂单托管 + 挑战保证金**；YES 总量 = NO 总量。

## 目录

```
m11-prediction-market/
├── foundry.toml              # 编译器 0.8.24、模糊 1000 次、不变量 256×50
├── .env.example              # 测试网才需要填；本地 anvil 全部留空
├── demo.sh                   # 本地一键演示：部署 → 交易 → 快进时间 → 结算 → 赎回
├── src/
│   ├── BinaryMarket.sol      # 市场合约：份额、撮合、结算、赎回
│   ├── TestUSDC.sol          # 测试抵押品
│   └── IERC20.sol            # 最小 ERC-20 接口
├── test/
│   ├── BinaryMarket.t.sol            # 21 个单元/负面测试 + 3 个模糊测试
│   └── BinaryMarket.invariant.t.sol  # Handler + 3 个不变量
└── script/
    └── Demo.s.sol            # 三阶段脚本：run / resolve / settle
```

## 前置条件

- [Foundry](https://book.getfoundry.sh/getting-started/installation)（`forge`、`anvil`、`cast`；本 Demo 用 forge 1.5 验证）
- 能访问 GitHub（安装 forge-std）

## 快速开始

```bash
cd examples/m11-prediction-market

# 1. 安装测试库（装到 lib/，已被 .gitignore 忽略）
forge install foundry-rs/forge-std --no-git

# 2. 编译 + 全部测试（单元、负面、模糊 1000 次、不变量 256 轮 × 50 次调用）
forge test

# 只看某一类
forge test --match-test test_RevertWhen -vv     # 负面测试
forge test --match-test testFuzz                # 模糊测试
forge test --match-contract Invariant           # 不变量测试

# 3. 本地链上演示：终端 A 启动 anvil
anvil

# 终端 B：一键跑完三阶段，参数是结果（0 YES，1 NO，2 INVALID）
./demo.sh 0
```

`demo.sh 0` 的关键输出（单位是 tUSDC 最小单位，1e6 = 1 tUSDC）：

```
after split/merge/match:
  alice tUSDC / YES / NO : 868000000 170000000 70000000
  bob   tUSDC / YES / NO : 962000000 0 100000000
  market collateral      : 170000000
  YES supply / NO supply : 170000000 170000000
...
final outcome: 0
after finalize/redeem:
  alice tUSDC / YES / NO : 1038000000 0 0
  bob   tUSDC / YES / NO : 962000000 0 0
  market collateral      : 0
```

剧本：alice 和 bob 各领 1000 tUSDC。alice split 100、merge 30（剩 70 组），再以 0.62 出价买 100 YES；bob 以 0.38 出价买 100 NO；撮合后铸出 100 组新集合。截止后 alice（兼任 resolver）提议 YES，挑战期满后 finalize，两人赎回。

anvil 默认端口被占用时：`anvil --port 8546`，然后 `RPC_URL=http://127.0.0.1:8546 ./demo.sh 0`。

### 手动分阶段运行（也是测试网的跑法）

```bash
forge script script/Demo.s.sol --rpc-url $RPC_URL --broadcast                    # 阶段 1，记下日志里的 MARKET=0x…
# 等到截止时间（anvil 可用：cast rpc evm_increaseTime 3600 && cast rpc evm_mine）
forge script script/Demo.s.sol --sig "resolve(address,uint8)" $MARKET 0 --rpc-url $RPC_URL --broadcast
# 等过挑战期
forge script script/Demo.s.sol --sig "settle(address)" $MARKET --rpc-url $RPC_URL --broadcast
cast call $MARKET "status()(uint8)" --rpc-url $RPC_URL   # 3 = Finalized
```

## 可选：部署到测试网

1. `cp .env.example .env`，填 `RPC_URL`（例如 Sepolia 或 Base Sepolia 的 RPC）和 `PRIVATE_KEY`（**只用存了少量测试币的新钱包**）。`BOB_PRIVATE_KEY` 可留空，此时同一个账户扮演两方。
2. 把 `DEADLINE_SECS`、`DISPUTE_WINDOW` 改小（例如 300），否则要等 1 小时。
3. `source .env`，然后按上面的“手动分阶段运行”执行三条 `forge script`，每两步之间真实等待。

安全约束：脚本只在 chain id 31337 时才会回退到 anvil 公开测试私钥；其他链上没有 `PRIVATE_KEY` 会直接报错。`.env` 已被仓库 `.gitignore` 忽略，**永远不要提交私钥**。`demo.sh` 拒绝在非 31337 的链上运行。

## 测试证明了什么

| 测试 | 证明 |
|---|---|
| `test_SplitMintsCompleteSet` / `test_MergeReturnsCollateral` | 1 抵押品 ⇄ 1 YES + 1 NO，双向都对 |
| `test_RevertWhen_MergeWithoutFullPair` | 卖掉部分 YES 后，只能 merge 成对的部分 |
| `test_MatchYesAt62WithNoAt38` / `test_MatchGivesNoSidePriceImprovement` | 0.62 + 0.38 正好凑出 1；NO 多出价的部分退回 |
| `test_RevertWhen_PricesDoNotCross` | 0.60 + 0.38 < 1，无法成交 |
| `test_ResolveYesAndRedeem` / `NoAndRedeem` / `test_InvalidRedeemsHalf` | 三种结果的赔付，赎回后合约余额归零 |
| `test_DisputeOverturnedRefundsBond` / `test_DisputeRejectedPaysResolver` | 挑战保证金的归属 |
| 其余 `test_RevertWhen_*`（9 个） | 截止后 split / 出价 / 撮合、截止前提议、非 resolver 提议、挑战期内 finalize、挑战期后挑战、非 arbiter 仲裁、结算前赎回、非法结果都会回滚 |
| `test_CancelBidRefunds` | 只有挂单人能撤单，撤单全额退回托管（截止后也能撤） |
| `testFuzz_*`（3 个，各 1000 次） | 任意金额的 split/merge、任意交叉价格的撮合、任意持仓与结果的赎回都保持偿付能力 |
| `invariant_*`（3 个，各 12,800 次调用） | 任意调用序列后：YES 总量 = NO 总量；抵押品 = 集合 + 托管 + 保证金；托管总额 = 未成交出价托管之和 |

## 故意省略了什么（与生产系统的差距）

| 生产系统需要 | 本 Demo |
|---|---|
| 链下 CLOB 撮合 + EIP-712 签名订单 + 链上原子结算（`Exchange.matchOrders`），部分成交、nonce、撤单签名 | 链上挂单、整单成交、数量必须相等；没有卖单（卖出 = 买对面） |
| ERC-1155 条件代币（或 Gnosis CTF），钱包和索引器原生识别 | 合约内余额表，没有 ERC-1155 回调和授权 |
| 一个合约管理多个市场（工厂 + marketId） | 一个合约 = 一个市场 |
| UMA 式乐观预言机：任何人押保证金提议、奖励、DVM 投票 | 固定 resolver 提议，挑战交给固定 arbiter |
| 真实 USDC（可冻结地址、需要处理 6 位小数和授权 UX） | 任何人都能 mint 的 tUSDC |
| 手续费、做市激励、暂停开关、事件索引器、前端（Next.js + wagmi）、监控告警 | 都没有 |
| 外部审计、形式化验证、时间锁与多签管理 | 都没有 |

> 仅供学习。不要把这份代码部署到主网接收真实资金。
