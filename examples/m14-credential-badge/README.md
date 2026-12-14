# m14-credential-badge：链上凭证 + 灵魂绑定徽章 + 声誉分（Solidity + Foundry）

[工程目录、测试入口和验收边界](docs/acceptance.md)

配套手册文章：

- 项目设计：**M14.7 ★ 实战：链上凭证与声誉 DApp（EAS + ENS + 灵魂绑定徽章）**（站内 id `m09-6`）
- 代码导读：**M14.9 动手：可运行 Demo——链上凭证与灵魂绑定徽章**（站内 id `m09-70`）

本目录把 M14.7 的**合约核心**做成一个能在本地跑通的小工程。它不依赖真正的 EAS 和 OpenZeppelin，
只用 forge-std 做测试，全部代码约 400 行，适合逐行读懂。

## 实现了什么

| 本 Demo | 对应 M14.7 里的 | 说明 |
|---|---|---|
| `AttestationRegistry.registerSchema` | EAS 的 SchemaRegistry | 登记凭证格式；schemaId = keccak256(格式, resolver, 可撤销, 登记人) |
| `AttestationRegistry.setIssuer` | `CredResolver.setIssuer` 签发方白名单 | 每个 schema 由登记人管理自己的签发方 |
| `AttestationRegistry.attest / revoke / isValid` | EAS 的 attest / revoke + `CredGate` 的撤销、过期检查 | 只有授权签发方能签；只有原签发方能撤销；有效 = 存在 + 未撤销 + 未过期 |
| `AttestationRegistry.attestBySig` | EAS 的链下凭证（EIP-712） | 签发方链下签名，任何人代为提交上链；nonce 防重放，deadline 限时 |
| `SoulboundBadge.claim / claimWithSig` | `CredBadge.mintFor` | 有效凭证才能换徽章；徽章只铸给凭证接收人；每人每种徽章最多一枚 |
| `SoulboundBadge.onRevoke` | `CredResolver.onRevoke` → `burnFor` | 撤销凭证时注册表回调徽章合约，徽章同步销毁（撤销级联） |
| `SoulboundBadge.burnInvalid` | — | 过期不会触发回调；任何人可以清理过期凭证对应的徽章 |
| `SoulboundBadge.reputationOf` | 第 12 节“声誉评分”扩展 | 声誉分 = 所有凭证仍有效的徽章权重之和 |
| `locked()` + 转让 / 授权全部回滚 | ERC-5192 灵魂绑定 | `supportsInterface` 声明 ERC-165、ERC-721、ERC-5192 |

## 目录结构

```text
m14-credential-badge/
├── foundry.toml               # solc 0.8.24，模糊测试 512 轮
├── remappings.txt             # forge-std/=lib/forge-std/src/
├── .env.example               # RPC_URL / PRIVATE_KEY / RECIPIENT 示例（复制为 .env，不要提交）
├── src/
│   ├── AttestationRegistry.sol   # 凭证登记处：schema、签发方、签发、撤销、EIP-712
│   └── SoulboundBadge.sol        # 灵魂绑定徽章（ERC-721 子集 + ERC-5192）+ 声誉分
├── test/
│   └── CredentialBadge.t.sol     # 25 个测试（含 3 个模糊测试和 EIP-712 签名测试）
└── script/
    └── Deploy.s.sol              # 部署 + 登记 schema + 签发两条凭证 + 领取徽章
```

`lib/`、`out/`、`cache/`、`broadcast/`、`.env` 已被仓库根目录的 `.gitignore` 忽略。

## 快速开始

需要 [Foundry](https://book.getfoundry.sh/)（`forge`、`anvil`、`cast`）。

```bash
cd examples/m14-credential-badge

# 1. 安装依赖（只有 forge-std，不用 git 子模块）
forge install foundry-rs/forge-std --no-git

# 2. 跑测试
forge test            # 预期：25 tests passed
forge test -vvv --match-test test_RevokeBurnsBadge   # 看单个测试的调用栈
```

### 部署到本地 anvil 并签发示例徽章

```bash
# 终端 A：启动本地链（chain id 31337）
anvil

# 终端 B：部署并签发。不填 PRIVATE_KEY 时，脚本只在 31337 上使用 anvil 默认账户 #0
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
```

在全新的 anvil 上，合约地址是确定的（部署者 nonce 从 0 开始）：

```text
registry       0x5FbDB2315678afecb367f032d93F642f64180aa3
badge          0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
recipient      0x70997970C51812dc3A010C7d01b50e0d17dc79C8
token ids      1 2
reputation     15
```

脚本签发了两条凭证并领取了两枚徽章：课程徽章（权重 10，永不过期）和贡献徽章（权重 5，1 小时后过期）。
凭证 uid 会打印在日志里（`course uid`、`contrib uid`）。

### 用 cast 检查徽章

```bash
RPC=http://127.0.0.1:8545
REG=0x5FbDB2315678afecb367f032d93F642f64180aa3
BADGE=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
ALICE=0x70997970C51812dc3A010C7d01b50e0d17dc79C8
ALICE_KEY=0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d   # anvil 账户 #1
ISSUER_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80  # anvil 账户 #0
COURSE_UID=<日志里的 course uid>

cast call $BADGE "balanceOf(address)(uint256)" $ALICE --rpc-url $RPC        # 2
cast call $BADGE "ownerOf(uint256)(address)" 1 --rpc-url $RPC               # ALICE
cast call $BADGE "locked(uint256)(bool)" 1 --rpc-url $RPC                   # true
cast call $BADGE "supportsInterface(bytes4)(bool)" 0xb45a3c0e --rpc-url $RPC # true（ERC-5192）
cast call $BADGE "reputationOf(address)(uint256)" $ALICE --rpc-url $RPC     # 15

# 持有人自己转让：回滚，错误名 Soulbound
cast send $BADGE "transferFrom(address,address,uint256)" $ALICE 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC 1 \
  --private-key $ALICE_KEY --rpc-url $RPC

# 快进 1 小时：贡献凭证过期，声誉分 15 → 10
cast rpc evm_increaseTime 3601 --rpc-url $RPC && cast rpc evm_mine --rpc-url $RPC
cast call $BADGE "reputationOf(address)(uint256)" $ALICE --rpc-url $RPC     # 10

# 签发方撤销课程凭证：徽章 1 被同步销毁，声誉分 10 → 0
cast send $REG "revoke(bytes32)" $COURSE_UID --private-key $ISSUER_KEY --rpc-url $RPC
cast call $BADGE "reputationOf(address)(uint256)" $ALICE --rpc-url $RPC     # 0
cast call $BADGE "balanceOf(address)(uint256)" $ALICE --rpc-url $RPC        # 1（过期的贡献徽章还没清理）

# 任何人清理过期徽章 2
cast send $BADGE "burnInvalid(uint256)" 2 --private-key $ALICE_KEY --rpc-url $RPC
cast call $BADGE "balanceOf(address)(uint256)" $ALICE --rpc-url $RPC        # 0
```

## 可选：部署到测试网

1. 新建一个**只装测试币**的钱包，从水龙头领测试 ETH（例如 Sepolia 或 Base Sepolia）。
2. `cp .env.example .env`，填入 `PRIVATE_KEY` 和测试网 `RPC_URL`；`.env` 已被忽略，不要提交。
3. 运行：

```bash
source .env
forge script script/Deploy.s.sol --rpc-url $RPC_URL --broadcast
```

不在 31337 上且没有 `PRIVATE_KEY` 时，脚本会以 `PRIVATE_KEY is required outside anvil` 失败，防止误用公开的测试私钥。
也可以改用 `--account <keystore 名>`（`cast wallet import`）代替明文私钥。

## 刻意省略了什么（与生产系统的差距）

| 本 Demo | 生产系统（见 M14.7） |
|---|---|
| 自写的 `AttestationRegistry`，接口仿 EAS | 直接用已部署的 EAS + SchemaRegistry，写一个继承 `SchemaResolver` 的 Resolver |
| 授权签发方只在签发时检查；移除签发方不影响它签过的老凭证 | 需要区分“退役”和“吊销”，验证方按需检查签发方当前状态 |
| 声誉分在链上遍历持有人的徽章 | 徽章多时 Gas 不可控；生产里链下计算，定期把 Merkle 根上链 |
| 凭证数据明文 `abi.encode` 上链 | 只放最少字段和加盐哈希；敏感信息用链下凭证或 PrivateData |
| 单个 owner 地址管理权重和签发方 | Safe 多签 + 时间锁；签发私钥放 KMS |
| 没有 ENS、前端、签发服务、索引器 | ENS 档案、Next.js + viem 前端、幂等签发 Worker、GraphQL / 自建索引 |
| 没有 tokenURI（不声明 ERC721Metadata） | 徽章图片与元数据（IPFS / 链上 SVG） |
| 未审计 | 上线前做审计、slither 静态分析和不变量测试 |

> 仅供学习。不要把这里的合约直接部署到主网。
