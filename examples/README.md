# Web3-101 可运行代码（Examples）

本目录放与《Web3 101 学习站》配套的可运行工程。每个工程都能在本机离线运行（测试不依赖网络，链上部分默认连本地 anvil），也可以通过环境变量连测试网。

## 离线实验与统一入口

在仓库根目录运行 `make -C examples demo` 和 `make -C examples offline`，分别查看示例和断言。见 [workbench](workbench/README.md)。

完整验证需要 Node.js 22、Go 1.22+、Foundry。先运行 `make -C examples setup` 下载依赖，再运行 `make -C examples check`。可用 go、ts、solidity 目标分别检查各语言项目。

## 应用领域 Demo（M15 工程方法与应用 Demo）

每个 Demo 都有一篇配套文章，逐个文件讲解代码，集中在第三部分 · 工程实践的 M15 应用实现 Demo（M15.1–M15.7）。

| 目录 | 来源模块 · 讲解文章 | 技术栈 | 快速运行 |
|---|---|---|---|
| `m08-custody-wallet/` | M08 钱包 · M15.1 | TypeScript + viem | 见目录内 README |
| `m09-mini-cex/` | M09 中心化交易所 · M15.2 | Go（仅标准库） | `cd m09-mini-cex && go test ./...` |
| `m10-dex-router/` | M10 去中心化交易所 · M15.3 | Solidity + Foundry，Go | 见目录内 README |
| `m11-prediction-market/` | M11 预测市场与衍生品 · M15.4 | Solidity + Foundry | 见目录内 README |
| `m12-compliance-engine/` | M12 合规、风控与链上数据 · M15.5 | Go（仅标准库） | `cd m12-compliance-engine && go test ./...` |
| `m13-policy-agent/` | M13 Agent & Web3 · M15.6 | TypeScript + viem | 见目录内 README |
| `m14-credential-badge/` | M14 更多应用赛道 · M15.7 | Solidity + Foundry | 见目录内 README |

Foundry 工程第一次运行前先装依赖：`forge install foundry-rs/forge-std --no-git`（各目录 README 写了完整步骤）。

## 公共基础：起步脚手架

| 目录 | 对应模块 | 技术栈 | 快速运行 |
|---|---|---|---|
| `foundry-vault/` | M02 智能合约开发 · M05 DeFi 协议 · M16 综合毕业项目 | Solidity + Foundry | `cd foundry-vault && forge test -vv` |
| `go-deposit-indexer/` | M01 区块链基础 & Go 后端（M01.8–M01.10） | Go + `go-ethereum` | `cd go-deposit-indexer && go run main.go` |
| `circom-preimage/` | M07 零知识证明与隐私计算（M07.3） | Circom 2 + snarkjs | `cd circom-preimage && circom preimage.circom --r1cs --wasm` |

> 说明：代码只用于教学和起步。上主网前，请对照各模块“生产环境清单”完成审计、时间锁和风控加固。
