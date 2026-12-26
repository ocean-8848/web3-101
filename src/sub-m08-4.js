/* ---------- M08 钱包（4/6）：M08.8 ---------- */
(() => {
CUR = 'm08-8';
addCh({ id: 'm08-8', nav: '账户抽象深入', title: 'M08.8 账户抽象深入：ERC-4337、模块化账户与 EIP-7702', desc: 'UserOperation 全字段、Bundler 到 EntryPoint 调用链、会话密钥、7702 与 Paymaster', html: `
<h1>M08.8 账户抽象深入：ERC-4337、模块化账户与 EIP-7702</h1>
${meta(['说出 EOA 的局限，以及 ERC-4337 六个组件（UserOperation、Bundler、EntryPoint、智能账户、Paymaster、Aggregator）各自的职责。', '画出一笔 UserOperation 从签名到执行的完整调用链，解释验证与执行为什么分离。', '解释会话密钥、ERC-7579 模块、EIP-7702 委托、Paymaster 代付和社交恢复，并列出安全注意事项。'], '前置：<a href="#m13-4">M13.4 Agent 写链与钱包</a>、<a href="#m02">M02 智能合约</a>')}
${beginner(`<p><strong>EOA（外部拥有账户，Externally Owned Account）</strong>：由一把私钥控制的普通账户，例如你在 MetaMask 里创建的地址。它没有代码。</p>
<p><strong>合约账户（Contract Account）</strong>：地址上部署了代码的账户。它不能自己发起交易，只能被调用。</p>
<p><strong>Gas</strong>：以太坊上执行操作的计价单位。发交易要付 Gas 费，传统上必须用 ETH 付。</p>
<p><strong>内存池（Mempool）</strong>：节点收到但还没打包进区块的交易的等候区。</p>
<p><strong>硬分叉（Hard Fork）</strong>：以太坊协议的升级，所有节点同时切换到新规则。2025 年 5 月的升级叫 Pectra。</p>`)}

<h2>1. 一句话理解</h2>
${one('账户抽象让“谁能动这个账户、怎么付 Gas”从协议写死的“一把私钥 + ETH 付费”，变成账户自己的合约代码说了算。')}
${call('analogy', `<p>EOA 像一把实体钥匙：谁拿到钥匙谁就能开门，丢了就永远进不去。智能账户像一套门禁系统：可以设置指纹、临时访客码（会话密钥）、每天只能进出几次（限额），钥匙丢了还能让三个家人一起帮你重置（社交恢复）。</p>
<p><strong>类比的局限</strong>：门禁系统本身是软件，软件有 bug 就可能被绕过。智能账户的合约漏洞就是这种风险。</p>`)}
${art('一图看懂：账户抽象 = 把“谁能签、谁付 Gas”交给账户自己的代码', 660, 330, [
  S.box(10, 44, 126, 64, { k: 'info', icon: 'person', t: '钱包 / Agent', s: '签好 UserOp' }),
  S.box(182, 44, 126, 64, { k: 'tint', icon: 'server', t: 'Bundler', s: '链下打包·垫付' }),
  S.box(354, 44, 126, 64, { k: 'key', icon: 'key', t: 'EntryPoint', s: '全链共用·入口' }),
  S.box(526, 44, 126, 64, { k: 'warn', icon: 'wallet', t: 'Paymaster', s: '代付 Gas' }),
  S.arrow(136, 76, 182, 76, { label: '发送' }),
  S.arrow(308, 76, 354, 76, { label: '打包' }),
  S.arrow(480, 76, 526, 76, { both: 1, label: '谁付' }),
  S.zone(344, 156, 308, 136, { t: '智能账户', k: 'ok' }),
  S.box(354, 192, 126, 88, { k: 'key', t: '① 验证', s: 'validateUserOp\n签名·权限' }),
  S.box(526, 192, 126, 88, { k: 'ok', icon: 'bolt', t: '② 执行', s: 'execute\n调用目标合约' }),
  S.arrow(450, 108, 450, 192, { label: '调用' }),
  S.arrow(480, 236, 526, 236, { label: '通过' }),
  S.box(10, 164, 308, 116, { k: 'risk', dash: 1, icon: 'key', t: '对比：普通 EOA', s: '一把私钥 = 全部权限\n只能用 ETH 付 Gas，无法限权', tag: '没有规则' }),
  S.text(330, 316, '规则（谁能签、花多少、谁付 Gas）写进账户合约，不再写死在协议里', { size: 13.5, anchor: 'middle', mw: 620 })
], [
  ['flow', 'UserOperation 不进普通内存池：钱包签名后交给 Bundler，Bundler 把一批操作交给 EntryPoint。'],
  ['key', '重点是右下的智能账户：先验证（validateUserOp）后执行（execute），验证逻辑由账户自己决定。'],
  ['risk', '验证这扇门如果写错，任何人都能动账户；账户合约漏洞就是智能账户的风险。'],
  ['limit', 'Aggregator（聚合签名）是可选组件，图中省略；Paymaster 只换人付 Gas，Gas 本身不会消失。']
], '左侧对比只有一把私钥的普通账户；右侧展示 ERC-4337：钱包把 UserOperation 发给 Bundler，Bundler 交给 EntryPoint，EntryPoint 先调用智能账户验证，再执行，Paymaster 可代付 Gas。', 'm08-8')}

<h2>2. EOA 的局限与 ERC-4337 的组件</h2>
${tbl(['EOA 的局限', '后果', '账户抽象的解法'], [
  ['一把私钥 = 全部权限', '私钥丢失或泄露，资产全丢', '多签、社交恢复、多种签名方式'],
  ['只支持 secp256k1 签名', '不能直接用手机安全芯片的 passkey（P-256）', '账户合约自定义验证逻辑'],
  ['必须持有 ETH 付 Gas', '新用户先要买 ETH；Agent 必须管理 ETH 余额', 'Paymaster 代付或用 ERC-20 付'],
  ['一笔交易只做一件事', 'approve + swap 要两笔交易、两次确认', '批量调用：一个操作包含多个调用'],
  ['无法限制权限', '不能给 Agent 一把“只能花 100 USDC”的钥匙', '会话密钥 + 权限模块']
])}
<p><strong>ERC-4337</strong> 是一个不需要修改以太坊共识层的账户抽象标准，主网 EntryPoint 合约于 2023 年 3 月部署。${cite('The Block：Ethereum developers deploy EntryPoint', 'https://www.theblock.co/post/216504/ethereum-developers-deploy-entrypoint-to-let-wallets-operate-as-smart-contracts')}它在协议之上搭了一套“平行的交易系统”：</p>
${tbl(['组件', '是什么', '职责'], [
  ['UserOperation（用户操作）', '一个类似交易的数据结构，描述“智能账户要做什么”', '由用户或 Agent 签名，发送给 Bundler，不进入普通内存池'],
  ['Bundler（打包者）', '一个链下服务', '收集 UserOperation，先本地模拟验证，再把多个打包成一笔普通交易调用 EntryPoint；它用自己的 EOA 先垫付 Gas'],
  ['EntryPoint（入口合约）', '全链共用的单例合约', '按顺序调用每个账户的验证函数，再执行；结算 Gas，向 Bundler 补偿费用'],
  ['智能账户（Smart Account）', '用户的钱包合约', '实现 validateUserOp：检查签名和权限；实现执行函数：真正调用目标合约'],
  ['Paymaster（代付者）', '一个合约', '同意为某些 UserOperation 付 Gas；可以收用户的 ERC-20 作为补偿'],
  ['Aggregator（聚合器）', '一个可选合约', '把多个 UserOperation 的签名聚合成一个（例如 BLS），节省验证 Gas']
])}
<h3>2.1 UserOperation 字段（EntryPoint v0.7 的 RPC 形式）</h3>
${tbl(['字段', '含义'], [
  ['sender', '智能账户地址'],
  ['nonce', '防重放序号。高 192 位是 key，低 64 位是序号：不同 key 可并行，同一 key 内顺序执行'],
  ['factory / factoryData', '账户还没部署时，用哪个工厂合约和什么参数创建它（v0.6 合并为 initCode）'],
  ['callData', '账户要执行的调用，例如 execute(to, value, data) 的编码'],
  ['callGasLimit', '执行阶段的 Gas 上限'],
  ['verificationGasLimit', '验证阶段的 Gas 上限'],
  ['preVerificationGas', '补偿 Bundler 的固定开销（calldata 费用、打包开销），L2 上还包含 L1 数据费'],
  ['maxFeePerGas / maxPriorityFeePerGas', '与 EIP-1559 相同的费用上限'],
  ['paymaster / paymasterVerificationGasLimit / paymasterPostOpGasLimit / paymasterData', '代付合约地址、它的验证与后处理 Gas 上限、附加数据（v0.6 合并为 paymasterAndData）'],
  ['signature', '账户自定义格式的签名，由 validateUserOp 解释']
])}
${call('info', '<p>EntryPoint 有多个版本：v0.6、v0.7（链上用 PackedUserOperation 把 Gas 字段压缩成 bytes32）、v0.8（增加对 EIP-7702 的支持）、v0.9（2025 年 11 月发布，与 v0.8、v0.7 ABI 兼容；新增 paymasterSignature 字段，让 Paymaster 可以在账户签名之后再补签，还支持用区块号表示有效期；截至 2026 年公开资料）。' + cite('eth-infinitism/account-abstraction v0.9.0 发布说明', 'https://github.com/eth-infinitism/account-abstraction/releases/tag/v0.9.0') + '不同版本地址不同，跨版本通常字段或打包格式不同，不能混用。SDK 和 Bundler 必须选同一个版本。v0.7 的 EntryPoint 地址是 <code>0x0000000071727De22E5E9d8BAf0edAc6f37da032</code>，部署前请以官方仓库为准再核对一次。</p>')}

<h2>3. 完整调用链：验证与执行分离</h2>
${mm('一笔 UserOperation 的完整生命周期', `
sequenceDiagram
  autonumber
  participant W as 钱包或 Agent
  participant B as Bundler
  participant EP as EntryPoint
  participant F as 账户工厂
  participant SA as 智能账户
  participant PM as Paymaster
  participant T as 目标合约
  W->>B: eth_estimateUserOperationGas
  B-->>W: 各项 Gas 估算
  W->>W: 计算 userOpHash 并签名
  W->>B: eth_sendUserOperation
  B->>B: 本地模拟验证，遵守 ERC-7562 规则
  B->>EP: handleOps 一批 UserOp，Bundler 付 Gas
  Note over EP: 验证循环 对每个 UserOp
  EP->>F: 账户未部署时 createAccount
  EP->>SA: validateUserOp 校验签名与权限
  SA-->>EP: validationData 含有效期
  EP->>PM: validatePaymasterUserOp
  PM-->>EP: 同意代付
  Note over EP: 执行循环 对每个 UserOp
  EP->>SA: 调用 callData
  SA->>T: 实际业务调用
  EP->>PM: postOp 结算，例如扣 USDC
  EP->>B: 补偿 Gas 费给 beneficiary
  W->>B: eth_getUserOperationReceipt
`, [
  ['flow', 'EntryPoint 先对整批 UserOp 做完所有验证，再统一执行。验证阶段决定“谁来付钱”，执行阶段做业务。'],
  ['key', '验证与执行分离的原因：Bundler 先垫付了 Gas。如果验证阶段可以做任意事情，攻击者可以构造“模拟时有效、上链时无效”的操作，让 Bundler 白付钱。'],
  ['fail', '执行阶段 revert 不影响付费：Gas 照扣，UserOperation 被标记为失败。'],
  ['risk', 'validateUserOp 是账户的“门锁”。这里的签名校验或权限检查有漏洞，任何人都能操作账户。'],
  ['limit', 'ERC-7562 限制验证阶段能访问的存储和操作码（例如不能读取会变化的全局状态），复杂权限逻辑要设计成符合这些规则。']
])}
${code('SOLIDITY', `
// 极简智能账户（示意，教学用，未审计）：单一 owner + 一个会话密钥，会话密钥只能调用白名单目标
pragma solidity ^0.8.24;

import {PackedUserOperation} from "account-abstraction/interfaces/PackedUserOperation.sol";
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {MessageHashUtils} from "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

contract MiniAccount {
    address public immutable entryPoint;
    address public owner;
    struct Session { uint48 validUntil; address target; uint128 maxValue; }
    mapping(address => Session) public sessions;           // 会话密钥地址 → 权限

    constructor(address ep, address _owner) { entryPoint = ep; owner = _owner; }

    function validateUserOp(PackedUserOperation calldata op, bytes32 opHash, uint256 missingFunds)
        external returns (uint256 validationData)
    {
        require(msg.sender == entryPoint, "only EntryPoint");
        // tryRecover：签名格式错误时不 revert，而是按“验证失败”返回
        (address signer, ECDSA.RecoverError err, ) =
            ECDSA.tryRecover(MessageHashUtils.toEthSignedMessageHash(opHash), op.signature);
        if (err != ECDSA.RecoverError.NoError) {
            validationData = 1;                              // 1 = 验证失败
        } else if (signer == owner) {
            validationData = 0;                              // 0 = 签名有效、无时间限制
        } else {
            Session memory s = sessions[signer];
            // 会话密钥只能调用 execute：先校验函数选择器，再解析 execute(address to, uint256 value, bytes data)
            if (op.callData.length < 4 || bytes4(op.callData[:4]) != this.execute.selector) {
                validationData = 1;
            } else {
                (address to, uint256 value, ) = abi.decode(op.callData[4:], (address, uint256, bytes));
                if (s.validUntil == 0 || to != s.target || value > s.maxValue) {
                    validationData = 1;                      // 不直接 return：下面的预付款仍要付
                } else {
                    // 打包有效期：validUntil 放在第 160–207 位，EntryPoint 会检查是否过期
                    validationData = uint256(s.validUntil) << 160;
                }
            }
        }
        // 无论验证成败都先付预付款，否则 EntryPoint 报的是“没付预付款”而不是“签名失败”
        if (missingFunds > 0) {                              // 向 EntryPoint 预存 Gas 费
            (bool ok, ) = payable(msg.sender).call{value: missingFunds}("");
            ok;
        }
    }

    function execute(address to, uint256 value, bytes calldata data) external {
        require(msg.sender == entryPoint || msg.sender == owner, "auth");
        (bool ok, bytes memory ret) = to.call{value: value}(data);
        if (!ok) assembly { revert(add(ret, 32), mload(ret)) }
    }

    function addSession(address key, uint48 validUntil, address target, uint128 maxValue) external {
        require(msg.sender == owner || msg.sender == address(this), "only owner");
        sessions[key] = Session(validUntil, target, maxValue);
    }
}
`)}
<h3>3.1 算一算：一笔 UserOperation 最多预付多少 Gas 费（示例）</h3>
${steps([
  'Gas 上限：verificationGasLimit = 150,000；callGasLimit = 200,000；preVerificationGas = 50,000；不用 Paymaster。',
  '最大 Gas 总量 = 150,000 + 200,000 + 50,000 = 400,000。',
  'maxFeePerGas = 0.05 gwei（L2 示例）。最大预付 = 400,000 × 0.05 gwei = 20,000 gwei = 0.00002 ETH。',
  'ETH 价格 3,100 美元（示例）时，最大预付约 0.062 美元。实际大体按用掉的 Gas 收费，多余部分留在账户在 EntryPoint 的存款里；但 EntryPoint v0.7 起，执行阶段（callGasLimit、postOp）没用完的 Gas 要按 10% 收罚金，v0.8 起没用完的不到 40,000 Gas 不罚，所以 Gas 上限别虚报太多（以官方为准）。',
  '在以太坊主网，如果 maxFeePerGas = 20 gwei，同样的上限需要 0.008 ETH（约 24.8 美元）。这就是 Agent 钱包大多部署在 L2 上的原因之一。'
])}

<h2>4. 会话密钥、模块化账户与 EIP-7702</h2>
<h3>4.1 会话密钥与 ERC-7579 模块</h3>
<p><strong>会话密钥（Session Key）</strong>：主人授权的一把临时密钥，附带权限：有效期、可调用的合约和函数、金额上限、调用次数。Agent 持有它；主人随时可撤销。同样的思路也用在链游（玩家不用每步弹钱包，见 <a href="#m14-5">M14.5 GameFi 与链上游戏</a>）和链上社交的应用密钥（见 <a href="#m14-2">M14.2 链上社交</a>）。</p>
<p><strong>ERC-7579</strong> 是“模块化智能账户”的接口标准：账户核心很小，功能通过可安装的模块扩展。不同钱包厂商的模块可以互相兼容。</p>
${mm('ERC-7579 模块化账户：四类模块', `
flowchart TB
  OP["UserOperation"] --> ACC["模块化智能账户<br/>核心：安装/卸载模块、路由调用"]
  ACC --> V["验证器 Validator 类型 1<br/>决定签名是否有效<br/>例：ECDSA 所有者、Passkey、会话密钥"]
  ACC --> H["钩子 Hook 类型 4<br/>执行前后检查<br/>例：每日限额、目标白名单"]
  ACC --> E["执行器 Executor 类型 2<br/>代表账户发起调用<br/>例：定投、自动复投"]
  ACC --> FB["回调处理 Fallback 类型 3<br/>扩展账户可响应的函数"]
  V --> X["执行业务调用"]
  H --> X
  E --> X
`, [
  ['flow', '验证器管“谁能签”，钩子管“这笔能不能做”，执行器管“谁能代表账户主动发起”，回调处理扩展接口。'],
  ['key', 'Agent 场景常用组合：会话密钥验证器（限定 Agent 的密钥）+ 限额钩子（链上每日额度）。'],
  ['risk', '安装一个恶意模块 = 把账户交出去。模块应来自经过审计的注册表，安装操作只允许所有者执行。'],
  ['limit', '不同厂商对会话密钥的权限表达方式不同；跨实现迁移需要重新授权。']
])}
<h3>4.2 EIP-7702：让 EOA 也能有代码</h3>
<p><strong>EIP-7702</strong> 随 2025 年 5 月 7 日以太坊主网 Pectra 升级上线。${cite('以太坊基金会博客：Pectra Mainnet Announcement', 'https://blog.ethereum.org/2025/04/23/pectra-mainnet')}它引入一种新交易类型（type 4），带一个授权列表（authorization list）。EOA 用私钥签署一条授权“把我的代码指向合约 X”，之后这个 EOA 被调用时会执行 X 的代码，但地址和资产不变。</p>
${steps([
  'EOA 签署授权元组：(chain_id, 委托合约地址, nonce)，得到签名。',
  '任何人（EOA 自己或 Bundler/中继者）把授权放进 type 4 交易的 authorization_list 发送。',
  '协议把 EOA 的代码设置为“委托指示符”：<code>0xef0100</code> + 委托合约地址（共 23 字节）。',
  '之后调用这个 EOA，就执行委托合约的代码，存储写在 EOA 自己的存储里。',
  '委托会一直保持，直到 EOA 签署新的授权改指向别的合约，或指向零地址清除。原私钥<strong>仍然</strong>有完全控制权。'
])}
${call('warn', '<p>常见误解：“7702 是临时委托”。早期草案曾讨论只在单笔交易内生效，但最终上线的版本中<strong>委托会持续</strong>到被替换或清除。签署一条 7702 授权等同于把账户的全部控制逻辑交给那个合约。钓鱼网站诱导用户签署指向恶意合约的授权，可以一次清空账户。钱包应只允许委托到经过审计的合约。</p>')}
${tbl(['对比', 'ERC-4337 智能账户', 'EIP-7702 委托的 EOA'], [
  ['地址', '新的合约地址，需要迁移资产', '原 EOA 地址不变，无需迁移'],
  ['原私钥', '没有“超级私钥”，规则即一切', '原私钥仍可绕过合约规则直接签普通交易'],
  ['协议层改动', '不需要', '需要硬分叉（Pectra）'],
  ['结合方式', '—', '7702 委托到一个兼容 4337 的账户实现，用 Bundler 和 Paymaster（EntryPoint v0.8 支持）'],
  ['对 Agent 的意义', '链上限额完全可信', '原私钥若泄露，限额形同虚设；适合用户自持、提升体验']
])}

<h2>5. Paymaster、社交恢复与安全注意事项</h2>
${mm('Paymaster 用 USDC 收取 Gas 费', `
flowchart LR
  U["智能账户<br/>只有 USDC，没有 ETH"] -->|"UserOp 中指定 Paymaster"| EP["EntryPoint"]
  EP -->|"validatePaymasterUserOp"| PM["ERC-20 Paymaster<br/>检查账户 USDC 余额和授权"]
  PM -->|"同意，从自己的 ETH 存款付 Gas"| EP
  EP -->|"执行业务"| SA["账户执行调用"]
  EP -->|"postOp 实际 Gas 已知"| PM
  PM -->|"按预言机价格扣 USDC + 加价"| U
  PM --> DEP[("Paymaster 在 EntryPoint 的 ETH 存款")]
`, [
  ['flow', 'Paymaster 先用自己存在 EntryPoint 的 ETH 付 Gas，执行完后在 postOp 里向用户收 USDC。'],
  ['key', '“赞助型”Paymaster 不收费，由项目方补贴，常用于新用户首单；通常配合链下签名，只为符合条件的操作付费。'],
  ['risk', 'Paymaster 需要防止“验证通过、执行时用户把 USDC 转走”导致收不到钱：预扣或要求授权，并控制每用户额度。'],
  ['fail', '价格预言机延迟或被操纵，Paymaster 可能少收费而亏损。'],
  ['limit', 'Paymaster 的 ETH 存款耗尽后，所有依赖它的 UserOp 都会失败，需要监控余额。']
])}
<h3>5.1 社交恢复（Social Recovery）</h3>
<p>账户设置若干“守护者”（家人的地址、硬件钱包、邮箱验证服务）。主密钥丢失时，超过阈值（例如 3 个中的 2 个）的守护者签名，在一段延迟期（例如 48 小时）后更换账户所有者。延迟期内原所有者可以取消，用来防止守护者合谋。</p>
${tbl(['安全注意事项', '说明'], [
  ['只用经过审计、广泛使用的账户实现', '账户合约漏洞等于所有用户资产暴露'],
  ['validateUserOp 必须校验 msg.sender 是 EntryPoint', '否则任何人都能直接调用'],
  ['签名必须绑定 chainId 和 EntryPoint 地址', 'userOpHash 已包含这两项；自定义签名方案不要漏掉，防止跨链重放'],
  ['会话密钥的权限要“最小 + 有期限”', '限定目标合约、函数选择器、金额、次数、过期时间'],
  ['升级与模块安装只允许所有者，并加延迟', '防止会话密钥或恶意模块改写账户'],
  ['7702 委托目标严格限制', '钱包 UI 必须清楚显示“你在把账户控制权委托给 X”'],
  ['tx.origin 假设失效', '7702 之后 <code>msg.sender == tx.origin</code> 不再能证明调用者是“没有代码的 EOA”，依赖它做防护的合约需要修改']
])}
<h2>6. Passkey 钱包：用手机生物识别签名</h2>
<p><strong>Passkey</strong> 是基于 WebAuthn 标准的无密码凭证：手机或电脑的安全硬件（Secure Enclave、TPM、Android Keystore）生成一对 <strong>secp256r1（也叫 P-256）</strong>密钥，私钥留在设备安全硬件或系统密码管理器里（同步型 Passkey 会经端到端加密在同一账号的设备间同步），每次签名都要用户用 Face ID 或指纹授权。${cite('W3C：Web Authentication Level 3', 'https://www.w3.org/TR/webauthn-3/')}以太坊 EOA 用的是 secp256k1，曲线不同，所以 passkey 不能直接当 EOA 私钥，只能做智能账户的“签名者”。ERC-4337 把 UserOperation 的 signature 字段交给账户自己解释，正是为此留的口子。${cite('ERC-4337 规范', 'https://eips.ethereum.org/EIPS/eip-4337')}本节讲合约侧怎样验签；嵌入式钱包（分片、TEE）与 Passkey 钱包的产品选型对比，见 <a href="#m08-12">M08.12 嵌入式钱包与 Passkey</a>（后面会讲）。</p>
${steps([
  '钱包把 <code>userOpHash</code> 作为 WebAuthn 的 challenge，请求设备签名。',
  '设备返回三样东西：authenticatorData（含域名哈希 rpIdHash 和“用户在场 / 已验证”标志）、clientDataJSON（含 challenge、origin、type）、签名 (r, s)。设备签的是 authenticatorData ‖ SHA-256(clientDataJSON)，<strong>不是</strong> userOpHash 本身。',
  '账户合约在 <code>validateUserOp</code> 里：检查 clientDataJSON 里的 challenge 等于 userOpHash 的 base64url 编码；检查 authenticatorData 的标志（至少要求用户在场，建议要求用户已验证）；算出 sha256(authenticatorData ‖ sha256(clientDataJSON))；用账户里存的公钥 (x, y) 验证 P-256 签名。',
  '验证通过返回 validationData = 0，之后和普通 UserOperation 一样执行。'
])}
<p>第 3 步的 P-256 验证有两条路。一是纯 Solidity 实现：任何链都能用，但 Gas 高，各实现差异大，要在目标链上实测。二是调用预编译：RIP-7212 在地址 <code>0x100</code> 提供 <code>P256VERIFY</code>，输入 160 字节（消息哈希、r、s、公钥 x、y），成功返回 1，提案按基准定价 3,450 Gas，很多 L2 早已支持。${cite('RIP-7212：secp256r1 预编译', 'https://github.com/ethereum/RIPs/blob/master/RIPS/rip-7212.md')}以太坊侧对应的 EIP-7951 沿用同一地址和接口，修复了 RIP-7212 的两处缺陷（缺少无穷远点检查、r 的比较应模 n），Gas 定为 6,900，规范已 Final，并已于 2025-12-03 随 Fusaka 升级上线以太坊主网。${cite('EIP-7951：secp256r1 预编译', 'https://eips.ethereum.org/EIPS/eip-7951')}常见做法是账户先调预编译，链上没有时回退到 Solidity 验证合约。上线前要确认目标链支持哪一个，地址和 Gas 以该链文档为准。</p>
<p>公钥 (x, y) 存在账户合约里，所以<strong>更换 passkey = 一笔链上的 owner 变更</strong>。丢失设备时怎么办，取决于你事先怎么设计恢复：</p>
${tbl(['做法', '设备丢失时', '代价或风险'], [
  ['passkey 云同步（iCloud 钥匙串、Google 密码管理器等）', '在新设备登录同一个云账号，取回 passkey', '安全上限取决于云账号；账号被盗或被封，等于钥匙一起出事'],
  ['只用设备绑定的 passkey（硬件安全密钥或不同步）', '设备丢了，私钥就没了', '必须事先有第二个 owner，否则资产无法恢复'],
  ['把多个 passkey 注册为多个 owner', '用另一台设备签名，把丢失的那个 owner 移除', '每多一个 owner 就多一个入口；增删 owner 要有延迟或二次确认'],
  ['passkey + 社交恢复或备用 ECDSA owner', '守护者在延迟期后更换 owner（见 5.1）', '设计更复杂，守护者和延迟期要事先定好'],
  ['passkey 绑定域名（rpId）', '浏览器只对该域名下的页面签名，天然防钓鱼', '钱包域名被劫持、丢失或更换后，旧 passkey 不能用，要提前设计迁移']
])}

<h2>7. EIP-7702 补充：授权细节、选型与安全</h2>
<p>4.2 讲了 7702 的效果，这里补上授权的细节、和 ERC-4337 的取舍，以及容易踩的安全坑。${cite('EIP-7702：Set Code for EOAs', 'https://eips.ethereum.org/EIPS/eip-7702')}</p>
${steps([
  '<strong>授权元组</strong>是 <code>[chain_id, address, nonce, y_parity, r, s]</code>，EOA 签名的消息是 <code>keccak(0x05 ‖ rlp([chain_id, address, nonce]))</code>。',
  '<strong>chain_id</strong> 写具体值，只在这条链生效；写 0 表示在所有链都有效，只适合各链上地址和代码完全一致的委托合约。',
  '<strong>nonce</strong> 必须等于 EOA 当前 nonce，应用后加 1。所以 EOA 在授权被提交前再发一笔交易，就能让这条授权作废。',
  '无效的元组会被跳过，不会让整笔交易失败；发送者为所有元组付费；委托也不会因为交易后面失败而回滚。',
  '委托不会被链式跟随；对委托账户调用 EXTCODESIZE 返回 23；委托到零地址即清除。'
])}
${tbl(['场景', '更合适', '原因'], [
  ['已有资产和链上历史的老 EOA 地址，想要批量调用、代付 Gas', 'EIP-7702', '地址不变，不用迁移资产，也不用重新授权所有合约'],
  ['新用户或新账户，要 passkey、社交恢复、链上限额', 'ERC-4337 模块化账户', '没有“超级私钥”，规则就是一切'],
  ['给 Agent 一把链上可验证限额的会话密钥', 'ERC-4337 + 会话密钥模块', '7702 下原私钥一旦泄露，可以绕过限额'],
  ['想用 Bundler 和 Paymaster 生态，又不想换地址', '7702 委托到兼容 4337 的账户实现', 'EntryPoint v0.8 起支持']
])}
${tbl(['安全注意', '说明'], [
  ['委托目标就是账户的“新大脑”', '委托合约应有重放保护（nonce），并对 value、gas、目标和 calldata 签名；钱包不应让网页直接请求授权签名，界面要写清委托给哪个合约'],
  ['初始化被抢跑', '委托时不会执行初始化代码，旁观者可能抢先初始化；委托合约应要求初始化数据由 EOA 私钥签名，并用 ecrecover 校验'],
  ['跨链重放', 'chain_id = 0 的授权在所有链有效；若某条链上同地址的合约行为不同，一次签名会同时影响多条链，默认用具体 chain_id'],
  ['更换委托时的存储冲突', '新旧委托合约的存储布局不同会读到旧数据；用命名空间存储（ERC-7201），必要时先清理'],
  ['赞助授权的中继者风险', '授权人可以在授权被提交前提高 nonce 或转走资产使其失效，中继者可能白付 Gas'],
  ['一个委托 EOA 同时只放一笔待处理交易', '一笔交易可能让同账户的其他待处理交易失效，规范建议节点对每个委托 EOA 只接受一笔待处理交易']
])}
${tryit(`<p>在区块浏览器上观察一笔真实的 UserOperation：</p>
${steps(['打开 jiffyscan.xyz 或 Etherscan 的 “User Operations” 页面（Base 或以太坊主网均可）。', '点开任意一笔 UserOperation，找到 sender、paymaster、bundler、entryPoint 四个地址。', '再点开它所在的那笔普通交易，查看 to 字段和调用的函数名。'])}
<p>预期：普通交易的 to 是 EntryPoint 合约，函数是 <code>handleOps</code>；交易的 from 是 Bundler 的 EOA，而不是智能账户；同一笔交易里可能打包了多个 UserOperation。</p>`)}
${mistakes([
  ['ERC-4337 修改了以太坊共识层。', 'ERC-4337 完全在合约和链下服务层实现，不需要硬分叉。需要硬分叉的是 EIP-7702。'],
  ['用了 Paymaster，Gas 就消失了。', 'Gas 照样消耗，只是换人付或换币种付。有人在为这笔 Gas 买单。'],
  ['EIP-7702 委托只在一笔交易内有效。', '委托会持续到被新授权替换或清除，签署授权要像交出钥匙一样谨慎。'],
  ['智能账户一定比 EOA 安全。', '它增加了能力也增加了攻击面：合约漏洞、恶意模块、错误的会话权限都可能导致损失。']
])}
${recap([
  'EOA 的局限：单一私钥、单一签名算法、必须用 ETH 付 Gas、无法限权。',
  'ERC-4337：UserOperation 由 Bundler 打包，EntryPoint 先统一验证再执行，Paymaster 代付，Aggregator 聚合签名。',
  '验证与执行分离是为了保护垫付 Gas 的 Bundler，验证阶段受 ERC-7562 规则约束。',
  'ERC-7579 把账户拆成验证器、执行器、回调、钩子四类模块；会话密钥是 Agent 最常用的权限工具。',
  'EIP-7702（Pectra）让 EOA 持续委托到合约代码，原私钥仍有完全控制权。',
  'Paymaster 支持赞助和 ERC-20 付 Gas；社交恢复用守护者 + 延迟期替代助记词备份。'
])}
${quiz([
  { q: '在 ERC-4337 中，把多个 UserOperation 打包成一笔普通交易并先垫付 Gas 的是：', o: ['EntryPoint', 'Paymaster', 'Bundler', 'Aggregator'], a: 2, why: 'Bundler 是链下服务，用自己的 EOA 调用 EntryPoint.handleOps 并垫付 Gas。EntryPoint 是执行与结算的合约；Paymaster 替用户付费；Aggregator 聚合签名。' },
  { q: '为什么 EntryPoint 要先完成所有验证、再执行？', o: ['为了让交易更快：验证和执行分开后，两部分可以在不同区块里并行打包，用户等待更短', '保护垫付 Gas 的 Bundler：确保验证结果在模拟和上链时一致，并先确定谁付费', '因为 Solidity 不支持在同一函数里验证和执行，必须拆成两次外部调用', '为了支持 NFT'], a: 1, why: 'Bundler 先付钱，必须确信验证通过的操作会付费。分离并限制验证阶段的行为，避免“模拟有效、上链无效”。其他选项不是原因。' },
  { q: '关于 EIP-7702，下列说法正确的是：', o: ['委托设置后原私钥失效，之后只能由委托合约里的规则控制账户', '7702 是一个不需要硬分叉的合约标准', '委托只在当前这笔交易内生效', '委托后 EOA 地址不变，代码指向委托合约，原私钥仍然有效'], a: 3, why: 'EOA 的代码被设为 0xef0100 + 合约地址，地址和资产不变，原私钥仍可签名。A 错；B 错，它随 Pectra 硬分叉上线；C 错，委托持续存在。' },
  { q: 'ERC-7579 模块中，用来实现“链上每日限额检查”最合适的是：', o: ['钩子（Hook）', '回调处理（Fallback）', 'Paymaster', 'Bundler'], a: 0, why: '钩子在执行前后运行检查，适合限额。Fallback 扩展接口；Paymaster 和 Bundler 不是账户模块。' }
])}
${exercises([["计算题（示例）：一笔 UserOperation 的 verificationGasLimit = 100,000，callGasLimit = 300,000，preVerificationGas = 60,000，不用 Paymaster。在 L2 上 maxFeePerGas = 0.1 gwei，ETH = 3,000 美元。最大预付是多少？在主网 15 gwei 时又是多少？", "<p>最大 Gas 总量 = 100,000 + 300,000 + 60,000 = 460,000。</p><p>L2：460,000 × 0.1 gwei = 46,000 gwei = 0.000046 ETH ≈ <strong>0.138 美元</strong>。</p><p>主网：460,000 × 15 gwei = 6,900,000 gwei = 0.0069 ETH ≈ <strong>20.7 美元</strong>。实际大体按用掉的 Gas 收费，多余部分留在账户在 EntryPoint 的存款里；但 EntryPoint v0.7 起，执行阶段（callGasLimit、postOp）没用完的 Gas 要按 10% 收罚金，v0.8 起没用完的不到 40,000 Gas 不罚，所以 Gas 上限别虚报太多（以官方为准）。</p>"], ["思考题：一个 Agent 想同时提交两笔互不相关的 UserOperation（例如一笔兑换、一笔转账）。nonce 应该怎样设置才能并行？", "<p>UserOperation 的 nonce 高 192 位是 key，低 64 位是序号。同一 key 内必须顺序执行，不同 key 可以并行。</p><p>所以给两笔操作使用不同的 key，各自从自己的序号开始。这样一笔卡住时，不会挡住另一笔。</p>"], ["设计题：为 Agent 设计一套 ERC-7579 会话权限。说出要用哪类模块、限制哪些参数，以及谁能安装模块。", "<p>用会话密钥验证器（Validator）限定 Agent 的密钥，再用钩子（Hook）在执行前检查链上每日额度。</p><p>会话权限要“最小 + 有期限”：限定目标合约、函数选择器、金额、调用次数和过期时间。模块安装和升级只允许所有者执行，最好加延迟，模块要来自经过审计的实现。</p>"]])}
${checklist(["能说出 UserOperation、Bundler、EntryPoint、智能账户、Paymaster、Aggregator 各自的职责。", "能画出一笔 UserOperation 从 Gas 估算到 handleOps 再到 postOp 的调用链，并解释验证与执行为什么分离。", "能用三项 Gas 上限和 maxFeePerGas 算出 UserOperation 的最大预付。", "能说出 ERC-7579 的四类模块，并为 Agent 选出会话密钥验证器和限额钩子。", "能解释 EIP-7702 委托会持续到被替换或清除，以及原私钥仍然有效带来的风险。"])}
${terms([
  ['外部拥有账户', 'EOA', '由单一私钥控制、没有代码的账户'],
  ['账户抽象', 'Account Abstraction', '让账户的验证与付费逻辑可编程'],
  ['用户操作', 'UserOperation', 'ERC-4337 中描述智能账户操作的数据结构'],
  ['打包者', 'Bundler', '收集 UserOperation 并提交给 EntryPoint 的链下服务'],
  ['入口合约', 'EntryPoint', '统一验证、执行、结算 UserOperation 的单例合约'],
  ['代付者', 'Paymaster', '为 UserOperation 支付 Gas 的合约'],
  ['模块化账户', 'ERC-7579', '通过验证器、执行器、钩子、回调模块扩展的智能账户标准'],
  ['EIP-7702', 'Set Code for EOAs', '让 EOA 把代码委托给合约的交易类型，Pectra 引入'],
  ['社交恢复', 'Social Recovery', '由守护者多数签名并经延迟期更换账户所有者的机制']
])}
` });
})();
