/* ---------- M06 多链生态与跨链互操作（8/9）：M06.12 ---------- */
(() => {
CUR = 'm06-12';
addCh({ id: 'm06-12', nav: '跨链桥', title: 'M06.12 跨链桥：验证模型、资产模型与重大事故', desc: '四种验证模型、三种资产模型、三大桥事故因果链与集成清单。', html: `
<h1>M06.12 跨链桥：验证模型、资产模型与重大事故</h1>
${meta(['说清“链 B 怎么知道链 A 上发生了什么”，并比较多签/MPC、乐观、轻客户端、ZK 四种验证模型。', '区分锁定-铸造、销毁-释放、流动性网络三种资产模型及各自风险。', '复盘 Ronin、Wormhole、Nomad 三起事故，并写出一份桥接集成的工程与风险清单。'], '<a href="#m04-4">M04.4 扩容路线</a>、<a href="#m04-5">M04.5 Rollup 深入</a>')}
${beginner(`<p><strong>跨链（Cross-chain）</strong>：把资产或消息从一条区块链转到另一条。两条链互相看不见对方的状态。</p>
<p><strong>包装资产（Wrapped Asset）</strong>：链 B 上发行的“欠条”代币，承诺 1:1 兑换链 A 上锁定的原生资产，例如以太坊上的 WBTC。</p>
<p><strong>轻客户端（Light Client）</strong>：只下载区块头、用密码学证明验证数据的节点，比全节点轻得多。</p>
<p><strong>多签（Multisig）/ MPC</strong>：需要 N 个签名者中至少 M 个同意才能执行操作。详见 <a href="#m08">M08 钱包</a>。</p>
<p><strong>中继者（Relayer）</strong>：在两条链之间搬运消息和证明的链下程序。</p>`)}

<h2>1. 一句话理解</h2>
${one('区块链之间不能直接通信。跨链桥的本质是一个“见证人”：它告诉链 B“链 A 上确实发生了某件事”。桥有多安全，取决于这个见证人有多可信。')}
${call('analogy', `<p>你在上海的银行存了 100 万，想在纽约用。银行不会把现金空运过去，而是让纽约分行“相信”上海分行的记账，给你开同等额度。跨链桥就是这条“分行之间的信任链路”：可以是几个经理签字（多签），可以是公示期内没人反对就生效（乐观），也可以是纽约分行自己核对上海的账本（轻客户端）。</p>
<p>类比的局限：银行有法律和央行兜底；跨链桥被攻破后，通常没有任何人兜底，包装资产可能直接归零。</p>`)}
${art('一图看懂：跨链桥 = 链 A 锁定资产，见证人作证，链 B 铸造包装资产', 660, 326, [
  S.zone(10, 14, 190, 210, { t: '链 A（源链）' }),
  S.zone(460, 14, 190, 210, { t: '链 B（目标链）' }),
  S.box(25, 56, 160, 56, { k: 'info', icon: 'person', t: '用户', s: '存入 100 ETH' }),
  S.box(25, 148, 160, 62, { k: 'warn', icon: 'lock', t: '锁仓合约', s: '100 ETH 被锁住' }),
  S.box(245, 70, 170, 100, { k: 'key', icon: 'eye', t: '见证人（验证层）', s: '告诉链 B：\n确实锁了 100 ETH', ss: 11.5 }),
  S.box(475, 56, 160, 56, { k: 'info', icon: 'code', t: '铸造合约', s: '收到证明才铸造' }),
  S.box(475, 148, 160, 62, { k: 'ok', icon: 'coin', t: '100 个 wETH', s: '包装资产' }),
  S.arrow(105, 114, 105, 146),
  S.arrow(187, 176, 243, 140, { label: '事件' }),
  S.arrow(417, 120, 473, 90, { k: 'key', label: '证明' }),
  S.arrow(555, 114, 555, 146),
  S.text(330, 192, '多签 · 乐观 · 轻客户端 · ZK', { size: 12, dim: 1, anchor: 'middle' }),
  S.route([[555, 212], [555, 252], [105, 252], [105, 212]], { k: 'risk', dash: 1, label: '1 : 1 兑付：锁仓被盗，wETH 就归零' }),
  S.text(330, 304, '桥有多安全，取决于见证人有多可信：它是最弱的一环', { size: 13.5, anchor: 'middle', mw: 620 })
], [
  ['flow', '链 A 锁资产，见证人把这件事告诉链 B，链 B 才铸造等量的包装资产；回程反过来销毁、释放。'],
  ['key', '四种验证模型只在中间一格不同：多签、乐观、轻客户端、ZK。'],
  ['risk', '锁仓合约里是大笔真金白银，包装资产的价值完全靠它兑付；被攻破时通常没有人兜底。'],
  ['limit', '示例数字只说明比例；真实桥还有链下组件和消息编码，环节比单链协议多。']
], '用户在链 A 的锁仓合约锁定 ETH，见证人向链 B 证明此事，链 B 的铸造合约铸造等量包装资产，包装资产靠锁仓兑付', 'm06-12')}

<h2>2. 为什么需要跨链，为什么它最危险</h2>
<p>多链格局下，用户资产分散在以太坊、各 L2、Solana、BNB Chain 等链上（见 <a href="#m04-1">M04.1 公链全景</a>）。用户需要把资产转到手续费低或机会多的链；协议需要跨链治理、跨链消息和统一流动性。</p>
<p>但桥合约里锁着大量资产，同时依赖链下组件、多条链的合约和复杂的消息编码。历史上加密行业单次损失最大的攻击中，桥占了很大比例。原因：<strong>桥的安全 = 最弱一环的安全</strong>，而它的环节比任何单链协议都多。</p>

<h2>3. 四种验证模型</h2>
${mm('四种验证模型：谁来证明“链 A 发生了这件事”', `
flowchart TB
  EV["链 A 事件<br/>用户锁定 100 ETH"] --> M1["外部验证：多签 / MPC<br/>M of N 签名者签字"]
  EV --> M2["乐观验证<br/>中继提交 + 挑战期"]
  EV --> M3["轻客户端验证<br/>链 B 合约校验链 A 区块头和共识签名"]
  EV --> M4["ZK 验证<br/>链下生成共识证明 链 B 合约验证"]
  M1 --> TB["链 B 执行<br/>铸造 / 释放 / 调用"]
  M2 --> TB
  M3 --> TB
  M4 --> TB
`, [
  ['flow', '四种模型的区别只在中间这一层：链 B 依据什么相信链 A 的事件。'],
  ['risk', '外部验证：拿到 M 把私钥就能伪造任意事件。Ronin 正是这样被攻破。'],
  ['key', '乐观验证只要求“至少一个诚实观察者”在挑战期内报警；轻客户端和 ZK 的信任降到“源链共识本身”。'],
  ['limit', '轻客户端在异构链上很贵（要在链 B 上验证链 A 的签名算法）；ZK 证明生成成本高、电路本身也可能有漏洞（SNARK 与 STARK 的原理与取舍见 <a href="#m07-2">M07.2 SNARK 与 STARK</a>）。']
])}
${tbl(['模型', '信任假设', '延迟', '成本', '代表'], [
  ['外部验证（多签/MPC/守护者）', 'M of N 签名者中多数诚实且私钥安全', '分钟级', '低', 'Wormhole（19 个守护者，13 个签名生效）、早期 Ronin、Multichain（2023 年 7 月出事后停摆）'],
  ['乐观验证', '挑战期内至少 1 个诚实观察者', '30 分钟到数天（挑战期）', '低', 'Nomad、Across（基于 UMA 乐观预言机）、Rollup 官方桥'],
  ['轻客户端', '源链共识诚实 + 实现无漏洞', '源链最终性时间', '同构链低，异构链高', 'IBC（Cosmos）'],
  ['ZK 证明', '源链共识诚实 + 电路与验证合约无漏洞', '证明生成时间（分钟级）', '证明生成高', 'ZK 轻客户端类桥、ZK Rollup 官方桥']
])}
${call('info', `<p>Rollup 的官方桥（L2 → L1 提款）和普通跨链桥不同：它由 L1 合约直接验证 L2 的状态根（欺诈证明或有效性证明），信任来源就是 L1 本身。所以官方桥最安全但最慢，见 <a href="#m04-5">M04.5 Rollup 深入</a>。比特币 L2 与各类 BTC 跨链资产“谁控制被锁的 BTC”的对比见 <a href="#m06-4">M06.4 铭文 Runes 与 L2</a> 第 5 节。</p>`)}

<h2>4. 三种资产模型与跨链消息</h2>
${tbl(['模型', '流程', '风险'], [
  ['锁定-铸造（Lock-Mint）', '链 A 锁定原生资产 → 链 B 铸造包装资产。回程：链 B 销毁 → 链 A 释放', '链 A 的锁仓合约是蜜罐；包装资产可能被无限增发'],
  ['销毁-铸造（Burn-Mint）', '资产发行方在每条链都有铸造权：源链销毁 → 目标链铸造原生版本（如 Circle CCTP 跨链 USDC）', '依赖发行方的签名服务；无包装资产碎片化'],
  ['流动性网络（Liquidity Network）', '目标链上已有做市商/流动性池，直接用原生资产付给用户，事后在源链结算（如 Across、Stargate、Hop）', '快且拿到原生资产；流动性不足时失败；做市商承担结算风险']
])}
<p>任务中的“销毁-释放”就是锁定-铸造的回程：用户在链 B 销毁包装资产，桥在链 A 释放原生资产。</p>
<p><strong>跨链消息协议</strong>把“资产转移”推广为“任意消息”：链 A 的合约可以调用链 B 的合约。</p>
${tbl(['协议', '验证方式（概述）', '特点'], [
  ['LayerZero', 'v2 中应用自选一组 DVN（去中心化验证网络）验证消息，执行器（Executor）在目标链投递', '安全配置由应用决定：选得弱，就弱'],
  ['Wormhole', '19 个守护者（Guardian）观察源链，签发 VAA（已验证动作批准），13/19 签名生效', '覆盖链多，含 Solana 等非 EVM 链'],
  ['Chainlink CCIP', 'Chainlink 预言机网络提交消息，另有独立的风险管理网络监控并可暂停', '内置速率限制，面向机构'],
  ['IBC', '两条链互相运行对方的轻客户端，中继者只搬运数据不被信任', 'Cosmos 生态标准，需要即时最终性的链（详见 <a href="#m06-10">M06.10 Cosmos 与 IBC</a>）']
])}
${mm('一次锁定-铸造跨链的生命周期', `
stateDiagram-v2
  state "源链已锁定" as Locked
  state "等待源链最终性" as Finalizing
  state "验证中" as Verifying
  state "目标链已铸造" as Minted
  state "失败待退款" as Refund
  [*] --> Locked: 用户调用 lock
  Locked --> Finalizing: 事件被观察到
  Finalizing --> Verifying: 达到确认数
  Verifying --> Minted: 签名或证明通过
  Verifying --> Refund: 超时或证明无效
  Finalizing --> Refund: 源链重组 交易消失
  Minted --> [*]
  Refund --> [*]
`, [
  ['flow', '每笔跨链转账都是一个状态机。后端要为每个状态持久化记录，并能从任意状态恢复。'],
  ['fail', '源链发生重组，锁定交易消失，但目标链已铸造，就产生“无锚定的包装资产”。所以必须等源链最终性。'],
  ['risk', '目标链合约若不记录“已处理的消息 ID”，同一消息可被重放，重复铸造。'],
  ['key', '状态机要有超时和退款分支，否则用户资金会永久卡在“验证中”。']
])}

<h3>4.1 接收端的三道检查</h3>
<p>跨链消息协议负责“把消息送到”，但<strong>消息该不该信，由你的接收合约决定</strong>。无论用 LayerZero、CCIP 还是别的协议，接收函数里都要做三道检查：</p>
${mm('接收跨链消息时的三道检查', `
flowchart TB
  IN["消息到达接收合约"] --> C1{"调用者是协议入口吗<br/>Endpoint 或 Router"}
  C1 -->|"否"| X["拒绝"]
  C1 -->|"是"| C2{"源链和源合约在白名单里吗"}
  C2 -->|"否"| X
  C2 -->|"是"| C3{"这条消息处理过吗"}
  C3 -->|"是"| X
  C3 -->|"否"| DO["先标记已处理，再执行业务逻辑"]
`, [
  ['flow', '第一道防“假调用者”，第二道防“假发送者”，第三道防“重放”。'],
  ['fail', '只检查第一道：任何人都可以在源链部署一个自己的合约，向你的接收合约发消息，伪造“已锁定”并让你铸币。'],
  ['risk', '接收函数里做复杂、可能 revert 的逻辑，会让消息卡在“待重试”状态。关键逻辑要简单，失败时要有可恢复的路径。'],
  ['key', '“白名单里的源合约”要由管理员（多签 + 时间锁）维护，修改它等同于改变信任根。']
])}
${tbl(['检查项', 'LayerZero v2（OApp）', 'Chainlink CCIP（CCIPReceiver）'], [
  ['谁能调用', '只有 Endpoint 能调用 <code>lzReceive</code>，内部转给 <code>_lzReceive</code>', '只有 Router 能调用 <code>ccipReceive</code>，内部转给 <code>_ccipReceive</code>'],
  ['源信息', '<code>Origin</code> 结构：源链 <code>srcEid</code>、发送者 <code>sender</code>、序号 <code>nonce</code>；用 <code>peers</code> 映射限制可信对端', '<code>Any2EVMMessage</code>：<code>sourceChainSelector</code>、<code>sender</code>（编码后的地址）；需要自己维护白名单'],
  ['消息标识', '<code>guid</code>，协议内带按路径的序号', '<code>messageId</code>']
])}
${code('SOLIDITY', `
// 框架无关的示意：真实协议的函数名和参数不同，三道检查的逻辑相同
abstract contract CrossChainReceiver {
    address public immutable endpoint;                       // 协议入口：Endpoint 或 Router
    mapping(uint32 => bytes32) public trustedPeer;           // 源链 ID 对应的可信源合约
    mapping(bytes32 => bool) public processed;               // 已处理的消息 ID

    error NotEndpoint(); error UntrustedSource(); error AlreadyProcessed();
    event Received(bytes32 indexed id, uint32 srcChain, address to, uint256 amount);

    constructor(address endpoint_) { endpoint = endpoint_; }

    function onMessage(uint32 srcChain, bytes32 srcSender, bytes32 msgId, bytes calldata payload) external {
        if (msg.sender != endpoint) revert NotEndpoint();                  // 1. 调用者
        if (trustedPeer[srcChain] != srcSender) revert UntrustedSource();  // 2. 来源
        if (processed[msgId]) revert AlreadyProcessed();                   // 3. 重放
        processed[msgId] = true;                                           // 先记账
        (address to, uint256 amount) = abi.decode(payload, (address, uint256));
        _mintTo(to, amount);                                               // 再执行业务
        emit Received(msgId, srcChain, to, amount);
    }

    function _mintTo(address to, uint256 amount) internal virtual;
}
`)}
${exq([
  ['为什么“调用者是 Endpoint”还不够，还要检查源合约？', '<p>Endpoint 会转发<strong>任何人</strong>从源链发来的消息。攻击者可以在源链部署自己的合约，发出看起来格式正确的消息。只有白名单里的源合约发来的消息，才代表“真正的锁仓合约确认过”。</p>'],
  ['已处理的消息 ID 为什么要“先标记、再执行”？', '<p>防止业务逻辑里发生重入或回调，让同一条消息被处理两次。先标记，再执行，同样遵循检查-生效-交互。</p>']
])}

<h2>5. 三大事故：因果链复盘</h2>
${mm('三起 2022 年桥事故的因果链', `
flowchart LR
  subgraph R["Ronin 2022 年 3 月 约 6.25 亿美元"]
    R1["9 个验证者 阈值 5"] --> R2["4 个由同一公司运营<br/>另有 1 个临时授权未撤销"]
    R2 --> R3["社会工程拿到 5 把私钥"] --> R4["伪造提款<br/>6 天后才发现"]
  end
  subgraph W["Wormhole 2022 年 2 月 约 3.2 亿美元"]
    W1["Solana 合约用已弃用函数<br/>未校验 sysvar（系统变量）<br/>指令账户地址"] --> W2["攻击者传入伪造账户<br/>绕过守护者签名验证"] --> W3["凭空铸造约 12 万 wETH"]
  end
  subgraph N["Nomad 2022 年 8 月 约 1.9 亿美元"]
    N1["升级时把可信根初始化为 0x00"] --> N2["任何未证明的消息<br/>都被视为已证明"] --> N3["复制攻击交易改地址<br/>数百人跟风提取"]
  end
`, [
  ['risk', 'Ronin：信任集中 + 权限未回收。门限签名的安全只等于 M 个签名者的独立性（Ronin 作为游戏应用链的背景见 <a href="#m14-5">M14.5 GameFi 与链上游戏</a>）。' + cite('The Block：Axie Infinity’s Ethereum sidechain Ronin hit by $600 million exploit（2022-03-29）', 'https://www.theblock.co/post/139761/axie-infinitys-ethereum-sidechain-ronin-hit-by-600-million-exploit')],
  ['fail', 'Wormhole：签名验证逻辑有一个输入未校验，整个守护者网络被绕过。密码学没被破，代码被破。' + cite('CertiK：Wormhole 跨链桥攻击分析', 'https://www.certik.com/blog/wormhole-bridge-exploit-incident-analysis')],
  ['fail', 'Nomad：一次例行升级的初始化参数错误，让“证明”失效。攻击交易公开后，任何人复制就能提款。' + cite('Nomad 官方：桥攻击根因分析', 'https://medium.com/nomad-xyz-blog/nomad-bridge-hack-root-cause-analysis-875ad2e5aacd')],
  ['key', '三起事故没有一起是“破解了加密算法”。全是密钥管理、输入校验、升级流程问题。'],
  ['limit', '事后 Jump Crypto 补足了 Wormhole 的缺口，Sky Mavis 也补偿了 Ronin 用户。这不是协议保证，不能指望。']
])}
${call('info', `<p><strong>算一算（示例）</strong>：一个多签桥 9 个签名者、阈值 5。假设每个签名者独立被攻破的概率是 2%，攻击者需要攻破至少 5 个，概率约为 C(9,5)×0.02⁵×0.98⁴ ≈ 126 × 3.2×10⁻⁹ × 0.922 ≈ <strong>3.7×10⁻⁷</strong>，看起来极小。但如果 4 个签名者由同一公司运营（共享运维、共享网络），攻破这家公司就等于一次拿到 4 把，只需再拿 1 把。假设攻破该公司的概率同样为 2%，概率变为 0.02 × (1 − 0.98⁵) ≈ 0.02 × 0.096 ≈ <strong>1.9×10⁻³</strong>，高了约 5,000 倍。<strong>签名者不独立时，门限数字没有意义。</strong></p>`)}

<h2>6. 工程实践：集成桥的后端与合约</h2>
<p>如果你的业务需要跨链（例如交易所跨链充提、DApp 多链部署），后端要把每笔跨链转账当作状态机管理。</p>
${code('BASH', `
-- 跨链转账记录表（PostgreSQL 示例）
CREATE TABLE bridge_transfers (
  id              BIGSERIAL PRIMARY KEY,
  message_id      TEXT UNIQUE NOT NULL,      -- 桥协议的消息 ID，用于幂等
  src_chain_id    INT NOT NULL,
  dst_chain_id    INT NOT NULL,
  src_tx_hash     TEXT NOT NULL,
  dst_tx_hash     TEXT,
  token           TEXT NOT NULL,
  amount          NUMERIC(78,0) NOT NULL,    -- 最小单位整数
  sender          TEXT NOT NULL,
  recipient       TEXT NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('LOCKED','FINALIZING','VERIFYING','MINTED','REFUND')),
  src_block       BIGINT NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_bridge_status ON bridge_transfers(status, updated_at);
`)}
${code('SOLIDITY', `
// 目标链接收端：防重放 + 每日限额 + 可暂停（简化示例，验证逻辑省略）
pragma solidity ^0.8.24;
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

interface IMintable { function mint(address to, uint256 amt) external; }

contract BridgeReceiver is Pausable, Ownable {
    IMintable public immutable token;
    mapping(bytes32 => bool) public processed;   // 已处理消息，防重放
    uint256 public dailyLimit;                   // 每日最大铸造量
    uint256 public mintedToday;
    uint256 public dayStart;

    constructor(IMintable t, uint256 limit) Ownable(msg.sender) { token = t; dailyLimit = limit; dayStart = block.timestamp; }

    function receiveMessage(bytes32 id, address to, uint256 amt, bytes calldata proof) external whenNotPaused {
        require(!processed[id], "replayed");
        require(_verify(id, to, amt, proof), "bad proof");   // 多签 / 轻客户端 / ZK 验证
        if (block.timestamp >= dayStart + 1 days) { dayStart = block.timestamp; mintedToday = 0; }
        require(mintedToday + amt <= dailyLimit, "rate limited");
        processed[id] = true;                                // 先改状态，再外部调用
        mintedToday += amt;
        token.mint(to, amt);
    }
    function pause() external onlyOwner { _pause(); }
    function _verify(bytes32, address, uint256, bytes calldata) internal view returns (bool) { return true; /* 占位 */ }
}
`)}
${tryit(`<p>① 打开 <a href="https://l2beat.com/bridges" target="_blank" rel="noopener">L2BEAT 的 Bridges 页面</a>，挑两座桥，记录它们的验证方式（Validated by）和可升级性。② 在 <a href="https://rekt.news/leaderboard" target="_blank" rel="noopener">rekt.news 排行榜</a> 中数一数前 10 名里有几起是桥事故。③ 用一个测试网桥（例如 Sepolia → 某 L2 测试网的官方桥）转 0.01 测试 ETH，分别记下源链交易哈希、目标链到账交易哈希和耗时。预期：官方存款几分钟到账；从乐观 Rollup 提款回 L1 需要等挑战期。</p>`)}

<h2>生产环境清单</h2>
${tbl(['检查项', '为什么', '怎么验证'], [
  ['弄清所用桥的验证模型和签名者集合', '安全上限由它决定', '阅读文档与 L2BEAT 评估，写进风险评审'],
  ['等待源链最终性后再入账', '防重组导致无锚定资产', '在测试网模拟重组，记录不应入账'],
  ['按 message_id 幂等处理', '防重放和重复入账', '同一消息重复投递两次，余额只增加一次'],
  ['单笔与每日限额 + 大额人工审核', '限制单次事故损失', '超限交易进入人工队列'],
  ['监控桥合约暂停、升级、签名者变更事件', '事故往往先有异常治理操作', '订阅事件，告警到值班'],
  ['包装资产风险敞口上限', '桥被攻破时包装资产可能归零', '每日报表：各包装资产占总资产比例 < 阈值（示例 10%）']
])}

${mistakes([
  ['包装资产和原生资产一样安全', '包装资产是桥的欠条。桥被攻破，欠条可能归零，例如被盗后脱锚的包装币。'],
  ['签名者越多越安全', '签名者不独立（同一公司、同一云）时，数量没有意义。看独立性和密钥管理。'],
  ['用了 ZK 就绝对安全', 'ZK 只保证“证明正确则结论正确”。电路、验证合约、升级权限都可能有漏洞。'],
  ['跨链消息到了就完成了', '还要处理目标链执行失败、Gas 不足、超时退款。跨链是异步的，没有原子性。']
])}
${recap([
  '跨链桥的核心问题：链 B 如何相信链 A 的事件。答案决定安全性。',
  '四种验证模型：外部多签/MPC（便宜、信任最强）、乐观（1 个诚实观察者）、轻客户端、ZK（信任源链共识）。',
  '三种资产模型：锁定-铸造（回程销毁-释放）、发行方销毁-铸造、流动性网络。',
  'Ronin、Wormhole、Nomad 的根因是密钥集中、输入未校验、升级初始化错误，不是密码学被破。',
  '集成时：等最终性、按消息 ID 幂等、限额、监控治理事件、控制包装资产敞口。'
])}
${quiz([
  { q: 'Nomad 桥 2022 年被攻击的直接原因是什么？', o: ['守护者私钥被盗', '升级时可信根被初始化为 0x00，任何消息都被视为已证明', 'Solana 合约未校验 sysvar 指令账户', '轻客户端被 51% 攻击'], a: 1, why: 'Nomad 的问题是升级初始化错误。A 是 Ronin；C 是 Wormhole；D 没有发生。' },
  { q: '乐观验证桥的安全假设是？', o: ['多数签名者诚实，超过门限的签名就代表消息有效', '源链永不重组，消息发出后就不会改变', '中继者不会宕机，消息总能按时送达', '挑战期内至少有一个诚实观察者提出挑战'], a: 3, why: '乐观模型默认消息有效，只要有一个诚实方在挑战期内证明欺诈即可阻止。代价是需要等待挑战期。' },
  { q: '用户希望在目标链拿到原生 USDC 而不是包装币，并且由发行方背书。最合适的模型是？', o: ['发行方的销毁-铸造（如 CCTP）', '锁定-铸造：源链锁住 USDC，目标链铸造等量代币', '多签桥：由一组签名者确认后放币', '流动性网络一定更好'], a: 0, why: '发行方在各链有铸造权，源链销毁、目标链铸造原生 USDC，不产生包装资产。' },
  { q: '目标链桥合约中 processed[id] 映射的作用是？', o: ['记录每条消息已付的手续费，避免重复收费', '统计每日已铸造的总量，超出限额就暂停', '防止同一消息被重放导致重复铸造', '保存签名者列表'], a: 2, why: '每条消息只能处理一次。缺少这项检查，攻击者可以重复提交同一个有效证明。' }
])}
${checklist([
  '能画出接收跨链消息时的三道检查，并说出每一道防的是什么攻击。',
  '能说出 LayerZero v2 与 CCIP 中“源信息”和“消息标识”分别对应哪个字段。'
])}
${terms([
  ['跨链桥', 'Bridge', '在两条区块链之间转移资产或传递消息的协议'],
  ['包装资产', 'Wrapped Asset', '在目标链上发行、承诺 1:1 兑换源链锁定资产的代币'],
  ['锁定-铸造', 'Lock-and-Mint', '源链锁定原生资产、目标链铸造包装资产的模型'],
  ['流动性网络', 'Liquidity Network', '目标链用已有流动性直接支付用户、事后结算的跨链模型'],
  ['乐观验证', 'Optimistic Verification', '默认消息有效、挑战期内可被欺诈证明推翻的验证方式'],
  ['守护者', 'Guardian', 'Wormhole 中观察源链并为消息签名的验证节点'],
  ['VAA', 'Verified Action Approval', 'Wormhole 中由足够多守护者签名的跨链消息'],
  ['DVN', 'Decentralized Verifier Network', 'LayerZero v2 中由应用选择的消息验证者'],
  ['IBC', 'Inter-Blockchain Communication', 'Cosmos 生态基于轻客户端的跨链通信标准']
])}
` });
})();
