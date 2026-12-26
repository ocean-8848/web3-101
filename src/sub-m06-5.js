/* ---------- M06 多链生态与跨链互操作（5/9）：M06.8 ---------- */
(() => {
CUR = 'm06-8';
addCh({ id: 'm06-8', nav: 'Solana 生产级工程', title: 'M06.8 Solana 生产级工程：CU、优先费、ALT、Token-2022 与 Jito MEV', desc: '计算单元与优先费策略、地址查找表 ALT、Token-2022 扩展、Jito Bundles、Yellowstone gRPC 索引与多语言后端对照', html: `
<h1>M06.8 Solana 生产级工程：CU、优先费、ALT、Token-2022 与 Jito MEV</h1>
${meta([
  '精确计算并设置 Solana 交易的 Compute Unit（CU）上限与微灯优先费，避免交易在拥堵期丢单或白交高费。',
  '用版本化交易与地址查找表（ALT）在单笔交易 1,232 字节内容纳更多账户（仍受每笔最多锁定 64 个账户的上限约束），并了解 v1 交易的变化。',
  '掌握 Token-2022 的核心扩展（转账费、转账钩子、保密转账）与接入风险。',
  '理解 Jito Bundles 原子捆绑、Yellowstone gRPC 流式索引，并在 Go / Rust / TypeScript 间做好 Web3 后端技术选型。'
], '前置：<a href="#m06-6">M06.6 Solana 概念</a>、<a href="#m06-7">M06.7 Solana 动手</a>、<a href="#m01-8">M01.8 索引器工程</a>')}
${beginner(`<p><strong>计算单元（Compute Unit，CU）</strong>：Solana 上的“计算量刻度”，类似以太坊的 Gas，但按固定单笔上限与局部热点费用市场计费。</p>
<p><strong>地址查找表（Address Lookup Table，ALT）</strong>：把常用的 32 字节公钥提前存进一张链上表里，发交易时只需写 1 字节的下标，大幅压缩交易体积。</p>
<p><strong>Jito Bundle</strong>：把最多 5 笔交易打包成一个原子组合，附带小费发给运行 Jito 客户端的验证者，要么全部按顺序上链，要么全部不上链。</p>`)}

<h2>1. 一句话理解</h2>
${one('学会写 Anchor 计数器只是 Solana 的起点；真正在主网跑高并发 DeFi、钱包或交易机器人，核心拼的是五件事：精准估算 CU 与优先费、用 ALT 压缩大交易、适配 Token-2022 扩展、通过 Jito 控制上链顺序，以及用 Yellowstone gRPC 替代慢速轮询。')}
${call('analogy', `<p>Solana 发交易像往一趟 400 毫秒发一班的高铁上塞行李：每件行李严格限重 1,232 字节（单交易 UDP 包上限）；如果你带了 40 个地址箱子根本塞不下，就得先把地址存进车站寄存柜（ALT），车票上只写柜号。高峰期想抢到头等舱座位，得先称重报准体积（SetComputeUnitLimit），再按体积付合理的加急费（SetComputeUnitPrice）。</p>
<p>比喻的局限：Solana 没有全局统一 Mempool，交易会直接转发给当前和即将出块的 Leader 验证者；如果交易引用的最近区块哈希（recentBlockhash）过期（约 60–90 秒，即 150 个区块，以 lastValidBlockHeight 为界）还没上链，交易会静默失效，必须重签重发。</p>`)}
${art('一图看懂：Solana 生产级交易上链与数据闭环', 660, 320, [
  S.zone(15, 18, 630, 140, { t: '写链：构造高效且能稳定落地的生产交易', k: 'info' }),
  S.box(28, 52, 140, 84, { k: 'info', icon: 'gear', t: '1. 模拟估 CU', s: 'simulateTransaction\n按实耗×1.15设上限' }),
  S.box(196, 52, 140, 84, { k: 'key', icon: 'bolt', t: '2. 优先费 + ALT', s: '按热点账户定单价\nALT 压缩 32B→1B' }),
  S.box(364, 52, 130, 84, { k: 'warn', icon: 'shield', t: '3. 路由发送', s: 'SWQOS 通道\n或 Jito Bundle' }),
  S.box(522, 52, 110, 84, { k: 'ok', icon: 'block', t: '4. Leader 出块', s: '400ms Slot\n并发执行' }),
  S.arrow(170, 94, 194, 94), S.arrow(338, 94, 362, 94), S.arrow(496, 94, 520, 94),
  S.zone(15, 174, 630, 102, { t: '读链：高吞吐流式索引（替代传统 RPC 轮询）', k: 'ok' }),
  S.box(40, 204, 170, 56, { k: 'ok', icon: 'server', t: '验证者 Geyser 插件', s: '内存级实时捕获账户变更' }),
  S.box(265, 204, 165, 56, { k: 'key', icon: 'bolt', t: 'Yellowstone gRPC', s: '低延迟推送流（ms 级）' }),
  S.box(485, 204, 140, 56, { k: 'info', icon: 'db', t: '业务索引库', s: '按 slot 确认与回滚' }),
  S.arrow(212, 232, 263, 232, { label: '推送' }), S.arrow(432, 232, 483, 232, { label: '入库' }),
  S.text(330, 302, 'Solana 工程关键：局部费用市场 + 无全局内存池 + 流式推送索引', { size: 13, anchor: 'middle', mw: 630 })
], [
  ['flow', '上半区是生产发交易四步闭环；下半区是用 Geyser + Yellowstone gRPC 取代低效的 JSON-RPC 轮询。'],
  ['key', '在 Solana 上，不模拟直接按默认 200,000 CU 发交易，既浪费优先费又容易因抢占过多区块配额被排到后面。'],
  ['risk', '忘记设置过期重发与确认级别（processed / confirmed / finalized），会导致重复下单或误把分叉槽当成已入账。']
], '上方展示 Solana 交易经由模拟估 CU、附加优先费与 ALT、通过 SWQOS 或 Jito Bundle 发给 Leader 出块；下方展示通过 Geyser 与 Yellowstone gRPC 实时推送至业务索引库', 'm06-8')}

<h2>2. CU 预算、优先费与局部费用市场</h2>
<p>Solana 每笔交易的基础签名为 5,000 lamports（0.000005 SOL），默认每条指令分配 200,000 CU（单笔交易上限 1,400,000 CU）。下面用 ComputeBudget 指令设 CU 上限与单价的做法适用于 legacy / v0 交易；v1 交易（2026-09-15 主网激活）改在交易头字段里设置，且 CU 上限默认为 0、必须显式填写。拥堵时是否能进块，取决于<strong>优先费（Priority Fee）</strong>：</p>
<p><code>优先费（lamports） = ceil(ComputeUnitLimit × ComputeUnitPrice_microLamports / 1,000,000)</code></p>
${call('deep', `<p><strong>算一算：为什么“紧设 CU 上限”能省一半以上优先费？（示例）</strong><br/>
假设某笔 DEX 兑换实际只需 80,000 CU，当前热门池子需要 <code>ComputeUnitPrice = 500,000 microLamports/CU</code> 才能进块。<br/>
• 偷懒用默认 200,000 CU：优先费 = 200,000 × 500,000 / 1,000,000 = <strong>100,000 lamports</strong>（0.0001 SOL），且调度器认为你很占地方。<br/>
• 先模拟实测 80,000 CU，加 15% 余量设为 92,000 CU：优先费 = 92,000 × 500,000 / 1,000,000 = <strong>46,000 lamports</strong>，费用直降 <strong>54%</strong>，打包优先级反而更高。</p>`)}
<p><strong>局部费用市场（Local Fee Market）</strong>：与以太坊全网共用一个 Base Fee 不同，Solana 的单个写锁账户有独立 CU 上限。某个 Memecoin 池子爆火时，只会推高读写该池子账户的优先费，普通 USDC 转账费用几乎不受影响。</p>

<h2>3. 版本化交易与地址查找表（ALT）</h2>
<p>Solana 单笔交易最大 <strong>1,232 字节</strong>（适配单帧 IPv6 MTU，减少分片丢包）。每个账户地址占 32 字节，传统 Legacy 交易最多只能塞约 30 个账户——但一笔 Jupiter 跨多池路由兑换轻松涉及 50–80 个账户。1,232 字节与 ComputeBudget 指令只适用于 legacy / v0 交易，v1 见本节末尾。</p>
<ul>
<li><strong>Versioned Transaction（v0）</strong>：引入 <strong>Address Lookup Table（ALT）</strong>。协议或聚合器提前把常用池子与程序地址写入链上 ALT 账户；v0 交易只需引用 ALT 地址 + 每个账户的 <strong>1 字节索引</strong>，大幅压缩体积（一张 ALT 最多存 256 个地址）；但账户数仍受每笔交易最多锁定 64 个账户的上限约束（legacy / v0 / v1 都一样）。</li>
<li><strong>工程注意</strong>：新建或扩展 ALT 后，需等至少 1 个 slot 激活才能在交易中引用；ALT 只能压缩非签名账户，交易签名者地址仍需占 32 字节。</li>
<li><strong>v1 交易</strong>：2026 年 9 月 15 日（epoch 1035）在主网激活（SIMD-0296 / SIMD-0385），单笔上限提高到 <strong>4,096 字节</strong>；不支持 ALT，账户直接写全 32 字节地址，每笔仍最多锁定 64 个账户；CU 上限与单价改由交易头字段设置，不再用 ComputeBudget 指令。解析原始字节的索引器要能识别新格式。${cite('Solana：Transaction v1 and the ALT trade-off（2026-08-17）', 'https://solana.com/news/transaction-v1-and-the-alt-trade-off')}</li>
</ul>

<h2>4. Token-2022 扩展与集成风险</h2>
<p>旧版 SPL Token 程序功能固定。新一代 <strong>Token-2022（Token Extensions）</strong>在同一标准内原生提供可插拔扩展，无需每个项目重造一套合约：</p>
${tbl(['扩展能力', '作用与业务场景', '钱包 / DEX / 交易所接入坑点'], [
  ['<strong>Transfer Fee</strong>（转账税）', '每笔转账自动扣留一定比例手续费，原生支持税收代币与 RWA 收费', '交易所充值必须按<strong>实际到账净额</strong>入账，绝不能按发送额记账'],
  ['<strong>Transfer Hook</strong>（转账钩子）', '每次转账自动 CPI 调用自定义合约（如白名单 KYC 检查、版税强制执行）', '钩子合约可能消耗大量 CU 甚至故意 revert，导致资产无法正常归集或被蜜罐卡死'],
  ['<strong>Permanent Delegate</strong>（永久委托）', '发行方可随时无视持有人签名转移或销毁任意地址余额（适合合规稳定币/RWA）', 'DeFi 借贷与 DEX 上架前必须检查该字段，否则抵押品可能被发行方直接划走'],
  ['<strong>Confidential Transfer</strong>（保密转账）', '用零知识证明隐藏转账金额（但仍保留地址可见，可配审计密钥）', '索引器无法直接从明文余额解析金额，需单独识别处理；2025 年 6 月曾因 ZK ElGamal 证明程序漏洞停用，据报道约一年后在主网恢复，集成前先确认当前状态' + cite('Solana Foundation：Post-mortem June 25, 2025', 'https://solana.com/news/post-mortem-june-25-2025')],
  ['<strong>Scaled UI Amount</strong>（显示倍数）', '链上原始余额不变，按发行方设定的倍数换算显示余额（股票拆分、分红等 RWA 场景）', '展示与入账要按倍数换算，前后端口径不一致会把余额显示错'],
  ['<strong>Pausable</strong>（可暂停）', '发行方可暂停该代币的全部转账、铸造与销毁', '暂停期间充提与清算都会失败，接入前要能识别并提示']
])}

<h2>5. Jito Bundles、SWQOS 与 Yellowstone gRPC 索引</h2>
<ul>
<li><strong>SWQOS（Stake-Weighted Quality of Service）</strong>：Solana 为防垃圾交易洪泛，按节点质押权重分配发往 Leader 的带宽配额。生产环境不要把交易发给无质押的免费公共 RPC，而应使用带 SWQOS 通道的专业 RPC 或自建质押节点。</li>
<li><strong>Jito Bundles 与 Solana MEV</strong>：Solana 绝大多数验证者运行 Jito 客户端。通过 Jito Block Engine 发送 Bundle（最多 5 笔交易 + 1 笔给 Jito Tip 账户的小费），可保证<strong>原子执行</strong>与<strong>防三明治夹击</strong>（例如把“套利 + 付小费”绑在一起，失败不扣小费）。</li>
<li><strong>客户端多样性：Agave、Jito-Solana 与 Firedancer</strong>：Agave 由 Anza 维护，Jito-Solana 是在它之上加了 MEV 通道的分支，两者共享大部分代码。Firedancer 是 Jump Crypto 用 C 语言独立重写的验证者客户端，2025 年 12 月宣布在主网运行。${cite('The Block：Firedancer 上线 Solana 主网（2025-12-12）', 'https://www.theblock.co/post/382411/jump-cryptos-firedancer-hits-solana-mainnet-as-the-network-aims-to-unlock-1-million-tps')}独立实现的意义是：同一个 bug 不容易让全网同时停机。运维节点前，先确认所选客户端支持当前主网升级；各客户端的质押占比随时变化，以实时统计为准。</li>
<li><strong>Yellowstone gRPC（Dragon’s Mouth）</strong>：Solana 每秒数千笔交易，传统 HTTP <code>getBlock</code> 轮询极易落后。生产索引器直接对接验证者 <strong>Geyser 插件</strong>暴露的 Yellowstone gRPC 流，按程序 ID 或账户过滤订阅毫秒级更新，并区分 <code>processed</code>（乐观预展示）、<code>confirmed</code>（约 2/3 质押投票，适合多数实时展示）与 <code>finalized</code>（不可逆，适合交易所充值入账；此前约 32 槽 / 12.8 秒，Alpenglow 于 2026-10-21 在主网上线后改为证书制最终确认，目标约 150 毫秒，以官方为准）。</li>
</ul>

${mm('Solana 生产交易上链与块高过期重发流程', `
flowchart LR
  A["1. 模拟交易<br/>测出实耗 CU"] --> B["2. 设 CU 上限与优先费<br/>附加 ALT 与 recentBlockhash"]
  B --> C["3. 经 SWQOS 或 Jito<br/>发给当前 Leader"]
  C --> D{"90 秒内是否<br/>confirmed?"}
  D -->|"是"| E["等 finalized 后入账"]
  D -->|"否（blockhash 过期）"| F["换新 blockhash 并提价重发"]
  F --> C
`, [
  ['flow', 'Solana 没有长期驻留的全局内存池，超过 lastValidBlockHeight 后旧交易自动作废，必须由发送端主动重签重发。'],
  ['key', '重发前务必确认旧 blockhash 确实过期，避免重复下单导致双倍扣款。'],
  ['risk', '资金入账必须以 finalized 为准，避免 processed 阶段被跳过造成假入账。']
])}

<h2>6. 多语言 Web3 后端生态对照（Go / Rust / TypeScript）</h2>
<p>本手册 M01 与 M09 的后端实战以 Go 为主，但在多链生产团队中，Go、Rust、TypeScript 各有明显主场，建议按团队场景选型：</p>
${tbl(['语言', '核心 Web3 生态库', '核心优势', '最适合的 Web3 后端场景'], [
  ['<strong>Go</strong>', '<code>go-ethereum</code>、<code>cosmos-sdk</code>、<code>solana-go</code>', '并发模型简单、部署单二进制、与交易所/托管/微服务体系天然契合', 'CEX 撮合与账本、多链托管钱包、EVM 索引器与充提监听、RPC 网关'],
  ['<strong>Rust</strong>', '<code>Alloy</code>（新一代 EVM 库）、<code>Reth</code>、<code>Anchor</code> / <code>solana-sdk</code>、<code>Sui</code>', '零 GC 抖动、内存安全、与 Solana/Reth/ZK 证明器同语言零跨界成本', '高频 MEV 搜索者、Solana/Move 链上程序与高性能索引器、ZK Prover 与自研客户端'],
  ['<strong>TypeScript</strong>', '<code>viem</code>、<code>wagmi</code>、<code>@solana/kit</code>（原 web3.js v2）、<code>@ton/ton</code>', '与前端共享 ABI/IDL 与类型定义，SDK 更新最快、开发迭代极快', 'DApp BFF 层、AI Agent 工具服务（MCP）、中小规模自动化 Keeper 与脚本']
])}

${exercises([
  ['一笔 Solana DEX 兑换交易在模拟时报错“Transaction too large: 1380 > 1232”，最标准的工程解法是什么？', '<p>将交易升级为 Versioned Transaction（v0），并把池子、代币 Mint、SPL Program 等非签名公共账户收入 Address Lookup Table（ALT），用 1 字节索引替换 32 字节完整公钥。</p>'],
  ['交易所计划上线一个基于 Token-2022 发行的 RWA 代币，安全评审必须额外检查哪三个扩展字段？', '<p>① <code>PermanentDelegate</code>（发行方能否强行划走交易所冷热钱包资产）；② <code>TransferFee</code>（充提与归集时是否会扣税导致对账差额）；③ <code>TransferHook</code>（是否包含自定义白名单/黑名单逻辑导致提币或归集失败）。</p>']
])}
${checklist([
  '发 Solana 交易前先模拟实测 CU，并按热点账户动态估算优先费。',
  '能使用 v0 交易与 ALT 处理多跳复杂指令，理解 1,232 字节限制来源。',
  '知道 Token-2022 的转账税、转账钩子与永久委托对钱包/交易所的工程影响。',
  '理解 Jito Bundle 原子性、SWQOS 与 Yellowstone gRPC 的确认级别区分。',
  '能结合业务特点在 Go、Rust、TypeScript Web3 后端栈中做出合理选型。'
])}
${mistakes([
  ['Solana 交易只要签完广播出去，放着不管早晚会打包', '每笔交易绑定一个 recentBlockhash，约 60–90 秒后过期作废；拥堵期需要监听状态并在过期前用新 blockhash 和更高优先费重发。'],
  ['Token-2022 只是 SPL Token 的小版本升级，可以复用旧代码直接入账', 'Token-2022 使用完全不同的 Program ID，且带 TransferFee 或 TransferHook 的代币会直接破坏按固定金额入账的旧逻辑。'],
  ['看到 processed 状态就可以给用户入账了', 'processed 仅代表单个节点执行过，极易被跳过或分叉；资金入账必须等 finalized（或按风控策略至少 confirmed + 延迟复核）。']
])}
${recap([
  '精准估算 CU 上限 + 动态优先费是 Solana 生产交易降低成本并提升上链率的核心。',
  'v0 版本化交易配合 ALT 地址查找表解决 1,232 字节与多账户瓶颈。',
  'Token-2022 引入原生扩展，集成前必须审计 TransferFee、TransferHook 与 PermanentDelegate。',
  'SWQOS 与 Jito Bundles 解决发交易的稳定性与原子性，Yellowstone gRPC 解决高吞吐实时索引。',
  'Web3 后端多语言选型：Go 主打交易所/钱包/微服务，Rust 主打高频 MEV/Solana/底层客户端，TS 主打 BFF/Agent/快速迭代。'
])}
${quiz([
  { q: '为什么在 Solana 上把 ComputeUnitLimit 设得比实际消耗大很多（例如实际用 5 万却留默认 20 万）反而有害？', o: ['上限超过实际消耗的两倍时，运行时会判定预算不符，交易必然执行失败', '优先费按上限计算会多付，调度器还会高估占用从而降低打包优先级', 'Solana 不允许手动设置 CU 上限，带有该指令的交易会被直接丢弃', '没用完的 CU 会从账户的租金里扣除'], a: 1, why: '优先费按 CU 上限乘以单价计算，虚高的 CU 上限会多花钱且降低单位 CU 收益排序。' },
  { q: 'Address Lookup Table（ALT）解决的核心工程问题是什么？', o: ['把签名人的公钥存进链上表，之后用下标代替私钥完成交易签名', '用 1 字节下标代替 32 字节公钥，让一笔交易能放下更多账户', '把多个账户的数据合并到一张表里，降低合约存储租金到零', '记录代币兑换路径，自动把 SOL 兑换为 USDC'], a: 1, why: 'ALT 将常用账户预先存储在链上表中，v0 交易通过 1 字节索引引用，大幅减少交易体积。' },
  { q: '接入 Token-2022 代币时，以下哪个扩展意味着发行方可以不经用户签名直接转移或销毁热钱包中的代币？', o: ['TransferFee', 'MetadataPointer', 'PermanentDelegate', 'ImmutableOwner'], a: 2, why: 'PermanentDelegate 赋予指定地址对所有代币账户的永久转移与销毁权限，常见于合规 RWA 或受监管稳定币，DeFi/CEX 需谨慎评估。' },
  { q: '交易所监听 Solana 充值入账时，最稳妥的做法是监听哪个确认级别？', o: ['processed', 'finalized', '只看广播成功回执', '只需检查本地签名通过'], a: 1, why: 'processed 甚至 confirmed 在极端网络分叉下仍有回退可能；交易所资金入账应以 finalized（已达超级多数不可逆确认）为准。Alpenglow 2026-10-21 主网上线后，finalized 改为证书制，目标约 150 毫秒（此前约 32 槽 / 12.8 秒），但入账仍应以 finalized 为准。' }
])}
${terms([
  ['计算单元', 'Compute Unit (CU)', 'Solana 衡量单笔交易计算消耗的单位，对应以太坊的 Gas 概念。'],
  ['局部费用市场', 'Local Fee Market', 'Solana 按具体写锁账户隔离拥堵与优先费竞价的机制，避免单一热点拖垮全网费用。'],
  ['地址查找表', 'Address Lookup Table (ALT)', '链上公钥索引表，允许 v0 版本化交易用 1 字节下标引用 32 字节账户地址。'],
  ['Token-2022', 'Token Extensions Program', 'Solana 新一代代币程序，原生支持转账税、转账钩子、永久委托与保密转账等扩展。'],
  ['Jito Bundle', 'Jito Atomic Bundle', '最多 5 笔交易的原子打包通道，支持按序执行与防抢跑小费拍卖。'],
  ['Yellowstone gRPC', 'Geyser gRPC Stream', '基于 Solana 验证者 Geyser 插件的高吞吐、毫秒级流式链上数据订阅协议。']
])}
` });
})();
