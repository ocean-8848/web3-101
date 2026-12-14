# M10 DEX 可运行 Demo：AMM 池与拆单路由（Solidity + Go）

[工程目录、测试入口和验收边界](docs/acceptance.md)

配套文章：手册 **M10.9 动手：可运行 Demo**（内部 id `m04-79`），设计与实现思路见 **M10.7 实战·设计**、**M10.8 实战·实现**（DEX 聚合器报价与路由后端）。

这是 M10.7/M10.8 那个聚合器后端的“最小可运行版本”：

- **链上**：一个最小的恒定乘积池合约 `MiniPair`（x·y=k，手续费 0.3%），部署两份：同一交易对、深度不同。
- **链下**：一个 Go 路由器，用 `eth_call` 读两个池子的储备，算出最优拆单，和“全给一个池子”对比，打印报价和每一腿的 `minAmountOut`。

## 它实现了设计篇的哪一部分

| 设计篇（M10.7 / M10.8）的组件 | 本 Demo 里的对应 | 简化了什么 |
|---|---|---|
| V2 池子（链上） | `contracts/src/MiniPair.sol` | 储备记在状态里；LP 份额是内部账本，不是 ERC-20 |
| 索引器：按区块跟 `Sync` 日志 | `router/rpc.go`：在**同一个区块号**上 `eth_call getReserves()` | 每次报价现读，不订阅日志，不处理重组 |
| `amm.GetAmountOut`（big.Int） | `router/amm.go` | 只有 V2 公式，没有 V3 |
| 路径搜索 + 贪心拆单 | `router/split.go`：两池之间三分搜索 | 只有一跳、两个池子 |
| 扣 Gas 选净输出 | `BestSplit` 按 `Net = 总输出 − 次数 × gas` 选方案 | gas 用命令行参数给出，不读链上 gas 价格 |
| `/swap-tx` 构造与模拟 | 打印每一腿的 `swap(...)` 参数，并用链上 `getAmountOut` 核对 | 没有 HTTP 接口、没有路由合约、不构造 calldata |

## 目录

```
m10-dex-router/
├── .env.example                 # RPC_URL、池子地址、测试网私钥（留空）
├── contracts/                   # Foundry 工程
│   ├── foundry.toml
│   ├── remappings.txt
│   ├── src/
│   │   ├── MiniPair.sol         # 恒定乘积池：add/remove 流动性、swap、getAmountOut、重入锁
│   │   └── TestToken.sol        # 测试用最小 ERC-20（只有部署者能增发）
│   ├── test/MiniPair.t.sol      # 单元测试 + 滑点/过期/重入回滚 + k 不减的模糊测试
│   ├── script/DeployPools.s.sol # 部署 tETH、tUSD 和两个池子并注入流动性
│   └── lib/forge-std/           # 需要自己安装（见下），已被 .gitignore 忽略
└── router/                      # Go 路由器，只用标准库
    ├── go.mod                   # go 1.22，无第三方依赖
    ├── main.go                  # 命令行：读池子 → 算方案 → 链上核对 → 打印
    ├── amm.go                   # GetAmountOut，与合约逐位相同
    ├── split.go                 # Evaluate / BestSplit / MinOut
    ├── rpc.go                   # JSON-RPC 客户端 + 手工 ABI 编解码
    ├── units.go                 # 18 位小数的解析与格式化
    └── router_test.go           # 离线测试：固定储备 + httptest 假 RPC
```

## 前置条件

- [Foundry](https://book.getfoundry.sh/getting-started/installation)（`forge`、`anvil`、`cast`）
- Go 1.22 或更新版本

## 快速开始（本地 anvil）

```bash
# 0. 安装 forge-std（只需一次；装在 contracts/lib，不进 git）
cd examples/m10-dex-router/contracts
forge install foundry-rs/forge-std --no-git

# 1. 合约测试：10 个用例，其中模糊测试默认跑 512 轮
forge test -vv

# 2. 路由器测试：离线，不需要 anvil
cd ../router
go test ./... -v

# 3. 另开一个终端，启动本地链（默认 http://127.0.0.1:8545，chain id 31337）
anvil

# 4. 部署两种代币和两个池子
cd ../contracts
forge script script/DeployPools.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
#   == Logs ==
#     tETH   0x5FbDB2315678afecb367f032d93F642f64180aa3
#     tUSD   0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
#     POOL_A 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
#     POOL_B 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9

# 5. 让路由器给“卖 100 tETH”报价
cd ../router
go run . -pool-a 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0 \
         -pool-b 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9 \
         -sell tETH -amount 100
```

在全新的 anvil 上，第 5 步的输出是：

```
链 ID 31337 · 区块 #3 · RPC http://127.0.0.1:8545
池 A 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0  储备 1,000.00 tETH / 3,000,000.00 tUSD  现价 3000.00 tUSD/tETH
池 B 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9  储备 500.00 tETH / 1,500,000.00 tUSD  现价 3000.00 tUSD/tETH

卖出 100.0000 tETH，每次 swap 的 gas 折合 6.00 tUSD

方案               给 A (tETH)       给 B (tETH)           总输出 (tUSD)              扣 gas 后
全给 A               100.0000           0.0000         271,983.2681         271,977.2681
全给 B                 0.0000         100.0000         249,374.6873         249,368.6873
最优拆单                66.6666          33.3333         280,458.8360         280,446.8360

选中：最优拆单（A 占 66.66%）。比最好的单池（全给 A）多得 8,469.5678 tUSD
链上核对 池 A getAmountOut = 186972557354114114100461 wei，本地 = 186972557354114114100461 wei → 一致
链上核对 池 B getAmountOut = 93486278677641840140959 wei，本地 = 93486278677641840140959 wei → 一致

滑点 50 bps，交易参数：
  池 A swap(tokenIn=tETH, amountIn=66666666666518421103, minAmountOut=186037694567343543529958)
  池 B swap(tokenIn=tETH, amountIn=33333333333481578897, minAmountOut=93018847284253630940254)
```

### 可选：用 cast 真的执行这两笔兑换

```bash
R=http://127.0.0.1:8545
K=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80   # anvil 公开测试私钥，只能用于本地链
ME=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
ETH=0x5FbDB2315678afecb367f032d93F642f64180aa3
A=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
B=0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9
DL=$(( $(date +%s) + 600 ))   # deadline：10 分钟后

cast send $A "swap(address,uint256,uint256,address,uint256)" $ETH 66666666666518421103 186037694567343543529958 $ME $DL --private-key $K --rpc-url $R
cast send $B "swap(address,uint256,uint256,address,uint256)" $ETH 33333333333481578897 93018847284253630940254 $ME $DL --private-key $K --rpc-url $R
```

两笔都成功后，钱包收到的 tUSD 正好是 186,972.557… + 93,486.278… = 280,458.836… ，与报价逐位相同。再把第一条命令原样发一次，池 A 的价格已经变了，交易会以 `Slippage(165004904413275545572910, 186037694567343543529958)` 回滚。再跑一次第 5 步，会看到两个池子的现价都变成 2637.21：最优拆单让两个池子成交后的价格相等。

### 路由器参数

| 参数 | 默认值 | 说明 |
|---|---|---|
| `-rpc` | 环境变量 `RPC_URL`，否则 `http://127.0.0.1:8545` | JSON-RPC 地址 |
| `-pool-a` / `-pool-b` | 环境变量 `POOL_A` / `POOL_B` | 两个池子地址，必须是同一交易对 |
| `-sell` | `tETH` | 卖出代币的符号或地址 |
| `-amount` | `100` | 卖出数量（十进制） |
| `-gas` | `6` | 每次 swap 的 gas，已折算成买入代币（示例值） |
| `-slippage-bps` | `50` | 滑点容忍度（基点），用于计算 `minAmountOut` |

函数选择器是写死的常量（Go 标准库没有 Keccak-256），可以用 `cast sig "getReserves()"` 核对。

## 可选：部署到测试网

1. 准备一个**只放少量测试币**的新私钥，并领取该测试网的 gas 币。不要用存有真实资产的钱包。
2. `cp ../.env.example ../.env`，填好 `RPC_URL` 和 `PRIVATE_KEY`（`.env` 已被 .gitignore 忽略，不要提交）。
3. 部署：

```bash
cd contracts
set -a; . ../.env; set +a
forge script script/DeployPools.s.sol --rpc-url "$RPC_URL" --broadcast
```

链 ID 不是 31337 时，脚本只读 `PRIVATE_KEY`；没有设置就直接失败，不会退回到 anvil 的公开私钥。

4. 把打印出的池子地址写进 `.env` 的 `POOL_A` / `POOL_B`，再 `cd ../router && go run . -sell tETH -amount 100`。

## 刻意省略的内容（与生产系统的差距）

| 本 Demo | 生产系统需要 |
|---|---|
| 每次报价现读两个池子 | 索引器按区块跟 `Sync` 日志，维护内存快照，处理重组（M10.8 §8.1） |
| 只有两个同交易对的池子、一跳 | 代币图、多跳路径搜索、V3/V4 池子、Curve 等曲线 |
| 三分搜索拆两份 | 多条路线的贪心或凸优化拆单，路线不能共享池子 |
| gas 是命令行参数 | 读链上 gas 价格，按路线估算 gas，并换算成输出代币 |
| 用户自己分两笔交易执行 | 一个路由合约在一笔交易里执行所有腿，并检查总 `minOut` |
| 只读、不签名 | `/swap-tx` 构造 calldata，以用户身份 `eth_call` 模拟后再返回 |
| LP 份额是内部账本 | LP 代币（ERC-20）、价格累加器（TWAP）、协议费、闪电贷 |
| 只支持标准 ERC-20 | 处理转账扣费代币、返回值不规范的代币（SafeERC20） |
| 没有 HTTP 接口、监控 | REST 接口、缓存、限流、`head lag` 告警、RPC 故障切换 |

代码只用于学习，没有经过审计，不要部署到主网或放入真实资金。
