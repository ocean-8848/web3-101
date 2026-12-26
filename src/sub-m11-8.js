/* ---------- M11 预测市场与衍生品（8/10）：M11.10 ---------- */
(() => {
CUR = 'm11-10';
addCh({ id: 'm11-10', nav: 'Perp DEX 架构对比', title: 'M11.10 Perp DEX 架构对比：订单簿链、预言机池、vAMM 与混合模式', desc: 'Hyperliquid、dYdX v4、GMX、Jupiter、vAMM 怎么撮合、谁做对手方、风险在哪', html: `
<h1>M11.10 Perp DEX 架构对比：订单簿链、预言机池、vAMM 与混合模式</h1>
${meta(['说清链上订单簿专用链、预言机定价资金池、vAMM、混合模式四种架构的工作方式。', '用一张表比较它们的撮合、价格来源、对手方、延迟、去中心化程度和主要风险。', '复盘 2025 年 Hyperliquid JELLY 事件的因果链，并为一个产品做架构选型。'], '<a href="#m11-7">M11.7 永续合约入门</a>、<a href="#m11-9">M11.9 强平与 ADL</a>、<a href="#m05-2">M05.2 AMM 深入</a>')}
${beginner(`<p><strong>Perp DEX</strong>：去中心化的永续合约交易所。用户用自己的钱包交易，资产由智能合约或链的规则托管，而不是交给公司。</p>
<p><strong>应用链（Appchain）</strong>：专门为一个应用建的区块链。它可以为这个应用定制共识和数据结构，例如把订单簿直接写进链里。</p>
<p><strong>预言机（Oracle）</strong>：把链外数据（例如 BTC 价格）送上链的服务，例如 Chainlink、Pyth。</p>
<p><strong>LP（Liquidity Provider，流动性提供者）</strong>：把资金存进资金池、为交易者提供对手盘并赚取费用的人。</p>
<p><strong>金库（Vault）</strong>：一个由合约或协议规则管理的资金池，按策略自动做市、强平或收费，存款人按份额分享盈亏。</p>`)}

<h2>1. 一句话理解</h2>
${one('Perp DEX 要回答三个问题：订单在哪里撮合？成交价从哪里来？谁做你的对手方？不同答案组合出四种架构，各自用不同的风险换取速度、深度或去中心化。')}
${call('analogy', `<p>把四种架构想成四种菜市场。订单簿专用链像一个自建的大型集市，买家卖家面对面讨价还价，市场管理方也开了一个摊位兜底。预言机池像一家“按批发市场报价成交”的店：店里一个合伙人资金池接下所有订单。vAMM 像一个用公式自动报价的售货机，背后没有真货。混合模式是集市和售货机并存。</p>
<p>类比的局限：菜市场卖的是真菜，Perp DEX 交易的是价格敞口；“菜价”出错（预言机错误、指数被操纵）会直接让资金池亏钱。</p>`)}
${art('一图看懂：四种 Perp DEX，回答同样三个问题——在哪撮合、价从哪来、谁是对手方', 660, 280, [
  S.text(85, 28, 'Hyperliquid · dYdX v4', { size: 11.5, dim: 1, anchor: 'middle', mw: 148 }),
  S.text(248, 28, 'GMX · Jupiter', { size: 11.5, dim: 1, anchor: 'middle', mw: 148 }),
  S.text(411, 28, 'Perpetual v1', { size: 11.5, dim: 1, anchor: 'middle', mw: 148 }),
  S.text(574, 28, 'Drift', { size: 11.5, dim: 1, anchor: 'middle', mw: 148 }),
  S.box(10, 38, 151, 100, { k: 'info', t: '订单簿专用链', s: '撮合 链上订单簿\n价格 订单成交价\n对手 交易者+金库' }),
  S.box(173, 38, 151, 100, { k: 'info', t: '预言机资金池', s: '撮合 无撮合\n价格 预言机报价\n对手 LP 资金池' }),
  S.box(336, 38, 151, 100, { k: 'info', t: 'vAMM', s: '撮合 x·y=k 曲线\n价格 虚拟曲线\n对手 金库+保险基金' }),
  S.box(499, 38, 151, 100, { k: 'info', t: '混合模式', s: '撮合 簿+拍卖+AMM\n价格 多来源\n对手 做市商+AMM' }),
  S.pill(45, 150, 80, 22, '主要风险', { k: 'risk' }), S.pill(208, 150, 80, 22, '主要风险', { k: 'risk' }),
  S.pill(371, 150, 80, 22, '主要风险', { k: 'risk' }), S.pill(534, 150, 80, 22, '主要风险', { k: 'risk' }),
  S.box(10, 182, 151, 52, { k: 'risk', t: '金库被操纵', s: '验证者集中' }),
  S.box(173, 182, 151, 52, { k: 'risk', t: '预言机被操纵', s: 'LP 承担交易者盈利' }),
  S.box(336, 182, 151, 52, { k: 'risk', t: '价格偏离指数', s: '金库不够' }),
  S.box(499, 182, 151, 52, { k: 'risk', t: '机制复杂', s: '多处攻击面' }),
  S.text(330, 266, '每种架构都用不同的风险，去换速度、深度或去中心化', { size: 13.5, anchor: 'middle', mw: 620 })
], [
  ['flow', '读每一列：撮合发生在哪，成交价从哪里来，谁站在你的对面。'],
  ['key', '“对手方”决定风险落在哪：订单簿是别的交易者，预言机池和 vAMM 是资金池或金库。'],
  ['risk', '预言机池里交易者赚的钱就是 LP 亏的钱，预言机被操纵会直接让池子亏损。'],
  ['limit', '没有哪种架构同时做到最快、最深、最去中心化。']
], '四种永续合约去中心化交易所架构对比：订单簿专用链、预言机定价资金池、虚拟 AMM、混合模式，分别列出撮合方式、价格来源、对手方和主要风险。', 'm11-10')}

<h2>2. 链上订单簿专用链：Hyperliquid 与 dYdX v4</h2>
<p>通用公链（例如以太坊主网）出块慢、每次改单都要付 Gas，很难承载高频挂撤单。专用链的思路是：自己做一条链，把订单簿和撮合放进链的状态机里。</p>
<h3>2.1 Hyperliquid</h3>
${steps([
  '<strong>HyperBFT</strong>：Hyperliquid 自研的共识算法，受 HotStuff 系列 BFT 共识启发，出块和最终确认在 1 秒以内。',
  '<strong>HyperCore</strong>：链上原生的执行层，包含永续和现货的订单簿、撮合、保证金、强平。每一笔下单、撤单、成交都是链上状态变化。',
  '<strong>HyperEVM</strong>：与 HyperCore 同一共识下的 EVM 执行环境，智能合约可以读取 HyperCore 状态。',
  '<strong>HLP（Hyperliquidity Provider）金库</strong>：社区可以存入 USDC 的协议金库，执行做市和后备强平策略，赚取做市收益、强平收益和部分手续费。HLP 会成为交易者的对手方，所以它可能亏损。',
  '<strong>HIP-3 第三方市场</strong>：2025 年 10 月起，第三方质押 HYPE 后可以自行部署永续市场（自选预言机、杠杆等参数）；原生市场仍由验证者投票上架 / 下架。截至 2026 年 11 月，质押要求等细节以官方为准。' + cite('Hyperliquid 文档：HIP-3 Builder-deployed perpetuals', 'https://hyperliquid.gitbook.io/hyperliquid-docs/hyperliquid-improvement-proposals-hips/hip-3-builder-deployed-perpetuals')
])}
<h3>2.2 dYdX v4</h3>
${steps([
  '<strong>Cosmos 应用链</strong>：dYdX v4 基于 Cosmos SDK 和 CometBFT 共识，2023 年 10 月主网上线（v3 曾并行运行一段时间），用来替代此前基于以太坊 L2（StarkEx）的 v3。' + cite('The Block：dYdX Chain 主网上线', 'https://www.theblock.co/post/259658/dydx-chain-officially-launches-on-mainnet-as-standalone-cosmos-layer-1'),
  '<strong>验证者内存订单簿</strong>：每个验证者在内存中维护订单簿，订单在验证者之间通过点对点网络传播，不逐笔上链；出块者把撮合结果（成交）写进区块，其他验证者校验。',
  '<strong>索引器（Indexer）</strong>：链下服务把链上数据整理成 REST 和 WebSocket 接口，供前端读取。',
  '<strong>MegaVault</strong>：协议级做市金库，用户存入 USDC，为多个市场提供流动性。'
])}
${mm('订单簿专用链：一笔订单的生命周期（以 dYdX v4 为例）', `
sequenceDiagram
  participant U as 交易者钱包
  participant V1 as 验证者 A
  participant V2 as 其他验证者
  participant P as 本轮出块者
  participant IX as 索引器
  U->>V1: 提交签名订单
  V1->>V1: 校验签名与保证金 写入内存订单簿
  V1->>V2: 点对点广播订单
  V2->>V2: 各自写入内存订单簿
  P->>P: 撮合 生成成交列表
  P->>V2: 提议区块 包含成交
  V2->>V2: 校验成交合法 投票
  V2-->>IX: 区块最终确认
  IX-->>U: 推送 成交与仓位更新
`, [
  ['flow', '订单先在验证者内存中传播，只有成交写进区块。这让挂单和撤单不用付 Gas，也不用等出块。'],
  ['key', 'Hyperliquid 则把订单本身也作为链上交易处理，由 HyperCore 在共识中直接撮合；两者都把撮合放进了链的规则里。'],
  ['risk', '出块者看得到订单，有能力调整撮合顺序（类似 MEV）。验证者数量有限，去中心化程度低于以太坊这类通用链。'],
  ['limit', '跨链入金需要桥：资产从以太坊或 Arbitrum 桥入，桥本身是风险点，见 <a href="#m06-12">M06.12 跨链桥</a>。入金还依赖外部通道：例如 2026 年 11 月 dYdX 链上投票通过 v9.9 升级，因 Circle 停止 Noble 上的 USDC，把链上 USDC 的来源逐步迁到 Injective，余额不变，但入金 / 提现路径改变（以官方公告为准）。']
])}

<h2>3. 预言机定价资金池：GMX 与 Jupiter Perps</h2>
<p>这一类没有订单簿。交易者直接以预言机价格开仓，对手方是一个 LP 资金池：交易者赚的钱就是 LP 亏的钱，反之亦然。</p>
${tbl(['项目', 'GMX v1（已停用）', 'GMX v2', 'Jupiter Perps'], [
  ['链', 'Arbitrum、Avalanche', 'Arbitrum、Avalanche 等', 'Solana'],
  ['资金池', 'GLP：一个多资产池（ETH、BTC、稳定币等）', 'GM 池：每个市场独立，由多头代币 + 空头代币组成（例如 ETH-USDC）；另有 GLV 金库组合多个 GM 池', 'JLP：多资产池（SOL、ETH、WBTC 与稳定币等，成分以官方为准）'],
  ['定价', 'Chainlink 等预言机，零价格影响', '预言机（Chainlink Data Streams）+ 价格影响', '预言机价格'],
  ['交易者付的费用', '开平仓费、借贷费', '开平仓费、借贷费、资金费、价格影响', '开平仓费、借贷费（按池子利用率）'],
  ['执行', 'keeper 执行请求', '两步执行：用户提交请求，keeper 带最新价格执行', 'keeper 执行请求']
])}
${mm('预言机定价资金池：资金与风险流向', `
flowchart LR
  T["交易者<br/>开多 / 开空"] -->|"保证金 + 手续费"| POOL["LP 资金池<br/>GLP / GM / JLP"]
  OR["预言机<br/>Chainlink / Pyth"] -->|"价格"| KP["Keeper<br/>执行订单"]
  T -->|"下单请求"| KP
  KP --> POOL
  LP["LP 存款人"] -->|"存入资产"| POOL
  POOL -->|"交易者盈利时<br/>池子支付"| T
  POOL -->|"手续费、借贷费<br/>交易者亏损"| LP
  POOL --> RK["风险：交易者整体盈利<br/>预言机延迟套利<br/>单边敞口过大"]
`, [
  ['flow', 'LP 是所有交易者的对手方：池子收入 = 手续费 + 借贷费 + 交易者亏损；支出 = 交易者盈利。'],
  ['key', '借贷费按资金占用收取，用来补偿 LP 承担的敞口；GMX v2 的价格影响和资金费惩罚加剧多空失衡的交易。'],
  ['risk', '零价格影响意味着大单也按预言机价成交。2022 年有人在 GMX v1 的 AVAX 市场先在外部推动价格，再在 GMX 以预言机价获利，获利约 56.5 万美元（2022 年 9 月）。' + cite('Cointelegraph：GMX AVAX 价格操纵', 'https://cointelegraph.com/news/decentralized-exchange-gmx-suffers-565k-price-manipulation-exploit')],
  ['fail', '预言机价格比真实市场慢几秒，交易者就能“看见未来”套利。两步执行（请求后再由 keeper 用之后的价格成交）缓解这个问题。'],
  ['limit', '没有订单簿，就没有限价挂单的价格发现；流动性上限等于池子规模。']
])}
${call('warn', `<p>2025 年 7 月，GMX v1 在 Arbitrum 上的合约被攻击，损失约 4,200 万美元，起因是重入相关的漏洞被用于操纵 GLP 价格计算。攻击者后来归还了大部分资金（GMX 支付了约 10% 赏金）。${cite('CertiK：GMX 事件分析', 'https://www.certik.com/blog/gmx-incident-analysis')}之后 v1 暂停并停用，交易都在 v2 进行（v2 未受影响）；GMX 用追回资金加金库补贴，以 GLV 代币补偿 GLP 持有人。GMX 已部署到 Solana 等多条链，现状以官方为准。${cite('The Block：GMX 补偿 GLP 持有人方案', 'https://www.theblock.co/post/366890/gmx-44-million-compensation-plan')}资金池类 Perp DEX 的合约逻辑复杂，审计和监控必须覆盖“池子净值计算”这类关键函数。重入漏洞见 <a href="#m02-8">M02.8 合约安全 I</a>。</p>`)}

<h2>4. vAMM 与混合模式</h2>
<h3>4.1 vAMM：Perpetual Protocol v1</h3>
<p>Perpetual Protocol v1（2020 年上线）用虚拟 AMM（vAMM）：池子里没有真实资产，只有两个虚拟数字 x、y，按 x·y = k 计算价格。交易者的保证金存在一个金库里，开仓只是改变虚拟储备、从而改变价格。</p>
${steps([
  '交易者存入 100 USDC 保证金，开 10x 多单，向 vAMM “买入”价值 1,000 的虚拟资产。',
  'vAMM 的虚拟储备变化，价格上涨，像在 Uniswap 上买币一样有滑点。',
  '平仓时按当前 vAMM 价格结算，盈亏从金库中支付。',
  '资金费率把 vAMM 价格拉向预言机指数价。'
])}
<p>vAMM 的问题：① k 是人为设定的，太小滑点大、太大容易被操纵；② 交易者的盈利由其他交易者的保证金和保险基金支付，当多空严重失衡且价格单边运动时，金库可能不够；③ vAMM 价格可能长时间偏离指数。后续的 Perpetual Protocol v2（Curie）改为在 Uniswap v3 上用真实集中流动性做虚拟代币交易。公开资料显示 v2 现已停用、协议很不活跃（以官方为准），这里只作为 vAMM 机制的例子。</p>
<h3>4.2 混合模式</h3>
<p>混合模式把多种流动性来源组合在一起。以 Solana 上的 Drift 为例：订单进入由 keeper 维护的去中心化限价订单簿（DLOB），新订单先经过短时的即时（JIT）拍卖让做市商报价，没有成交的部分由协议的 AMM 兜底。好处是兼顾深度和“永远有报价”；代价是机制复杂，攻击面更大。</p>
${call('warn', `<p><strong>现状（截至 2026 年 11 月，以官方为准）</strong>：上面是 Drift 的原设计。2026-04-01 Drift 遭攻击，公开报道损失约 2.85 亿美元；多家分析认为攻击者取得了特权管理 / 治理权限，而不是撮合代码漏洞。之后项目于 2026-07 更名 Velocity，2026 下半年重新开放。这也说明：管理员权限本身就是中心化环节，要和撮合机制一样纳入威胁模型。${cite('TRM Labs：Drift Protocol 2.85 亿美元被盗分析', 'https://www.trmlabs.com/resources/blog/north-korean-hackers-attack-drift-protocol-in-285-million-heist')}</p>`)}

<h2>5. 对比与案例</h2>
${tbl(['维度', '订单簿专用链', '预言机资金池', 'vAMM', '混合'], [
  ['撮合', '链上订单簿，价格时间优先', '无撮合，按预言机价成交', '虚拟 x·y=k 曲线', '订单簿 + 拍卖 + AMM'],
  ['价格来源', '订单簿成交；标记价参考外部指数', '预言机', 'vAMM 曲线 + 资金费锚定指数', '多来源'],
  ['对手方', '其他交易者 + 做市金库（HLP、MegaVault）', 'LP 资金池', '其他交易者 + 金库/保险基金', '做市商 + 协议 AMM'],
  ['延迟', '亚秒级确认', '受所在链和 keeper 影响，通常秒级', '所在链出块时间', '所在链出块时间'],
  ['去中心化程度', '中：验证者数量有限', '中高：依赖预言机和 keeper', '中高', '中'],
  ['主要风险', '金库被操纵、验证者集中、跨链桥', '预言机延迟/操纵、LP 承担交易者盈利、合约漏洞', '价格偏离、金库不足', '机制复杂、多处攻击面']
])}
<h3>5.1 案例：2025 年 3 月 Hyperliquid JELLY 事件</h3>
${mm('JELLY 事件因果链（2025 年 3 月）', `
flowchart TB
  A["交易者在 Hyperliquid 开大额 JELLY 空单<br/>JELLY 是市值很小的 Solana 代币"] --> B["同时在链上现货市场拉升 JELLY 价格<br/>外部现货盘子小，容易推动"]
  B --> C["Hyperliquid 标记价格跟随外部价格上涨<br/>空单亏损达到强平线"]
  C --> D["订单簿深度不足以平掉大额空单<br/>仓位由 HLP 的强平金库接管<br/>HLP 是社区存款的协议金库，亏损由存款人承担"]
  D --> E["HLP 被动持有巨额 JELLY 空头<br/>价格继续上涨，浮亏扩大"]
  E --> F["验证者投票下架 JELLY 永续<br/>以对 HLP 有利的价格结算"]
  F --> G["HLP 避免了巨额亏损<br/>但引发“链能否被少数验证者干预”的争议"]
  G --> H["Hyperliquid 调整金库风控<br/>例如限制金库接管仓位的规模"]
`, [
  ['flow', '攻击把三件事连起来：小市值标的 → 外部价格易被推动 → 标记价格跟随 → 强平仓位转给协议金库。'],
  ['key', '金库作为“最后对手方”时，攻击者可以故意把有毒仓位塞给它，再在外部拉盘让金库亏损。'],
  ['risk', '验证者投票改变结算价格保护了 HLP 存款人，但说明这条链在极端情况下可以被少数人干预，这是去中心化程度的代价。'],
  ['limit', '本图只写确定的因果。具体仓位金额、结算价格以 Hyperliquid 官方说明为准。同月更早还有一起 ETH 高杠杆大仓位让 HLP 亏损的事件，之后平台下调了 BTC、ETH 的最大杠杆，并提高了提取保证金时的最低保证金要求。' + cite('Cointelegraph：Hyperliquid 在 400 万美元亏损后提高保证金要求', 'https://cointelegraph.com/news/hyperliquid-ups-margin-rules-4m-liquidation-loss') + cite('CoinDesk：Hyperliquid 下架 JELLYJELLY', 'https://www.coindesk.com/markets/2025/03/26/hyperliquid-delists-jellyjelly-after-vault-squeezed-in-usd13m-tussle')]
])}
${call('info', `<p>JELLY 事件期间，Binance、OKX 很快上线了 JELLY 永续合约${cite('The Block：Hyperliquid 下架 JELLYJELLY', 'https://www.theblock.co/news/defi/2025-03-26-hyperliquid-delists-jellyjelly-memecoin-amid-whale-manipulation-fiasco-348314')}，市场上普遍将其解读为竞争。事件的工程教训是：给小市值标的上线永续时，要按外部现货深度设置未平仓量上限（OI Cap），并限制金库对单一标的的接管规模。</p>`)}

<h3>5.2 如何为产品选型</h3>
${mm('Perp DEX 架构选型决策', `
flowchart TB
  Q1{"目标用户是专业交易者<br/>需要限价单和低延迟？"} -->|"是"| Q2{"团队能运营一条链<br/>和验证者网络？"}
  Q2 -->|"能"| A1["订单簿专用链<br/>Cosmos SDK 或自研共识"]
  Q2 -->|"不能"| A2["链下撮合 + 链上结算<br/>或部署在高性能链上的订单簿"]
  Q1 -->|"否：长尾用户<br/>简单开平仓"| Q3{"有可靠的预言机<br/>且标的流动性好？"}
  Q3 -->|"是"| A3["预言机资金池<br/>GMX / Jupiter 模式"]
  Q3 -->|"否"| A4["暂不上线该标的<br/>或用严格 OI 上限的 vAMM"]
`, [
  ['flow', '先问用户是谁，再问团队能运维什么，最后问数据源是否可靠。'],
  ['key', '标的流动性决定一切：外部现货深度太浅的标的，任何架构都容易被操纵。'],
  ['risk', '链下撮合方案的撮合服务是中心化单点，需要用签名订单和链上结算保证资产不被挪用。'],
  ['limit', '这张图只覆盖技术维度；合规、做市资源、冷启动流动性同样关键。']
])}
${tryit(`<p>动手练习（只读，不需要入金）：</p>
<ol><li>打开 Hyperliquid 的公开 API 文档，用 curl 向 <code>https://api.hyperliquid.xyz/info</code> 发送 POST 请求，请求体 <code>{"type":"metaAndAssetCtxs"}</code>，找到 BTC 的 funding、markPx、oraclePx、openInterest 字段。</li>
<li>打开 GMX 或 Jupiter Perps 的前端统计页，记录 LP 池（GM / JLP）的总规模、多空未平仓量和当前借贷费率。</li>
<li>比较：Hyperliquid 的资金费是按小时报出的；资金池类产品的主要持仓成本是借贷费。</li></ol>
<p>预期结果：你能说出两类架构“持仓成本”的来源不同，以及各自的对手方是谁。</p>`)}
${mistakes([
  ['Perp DEX 都是完全去中心化的。', '多数 Perp DEX 有中心化环节：验证者集合较小、链下撮合、keeper、预言机、可升级合约或治理干预。JELLY 事件就展示了验证者干预。'],
  ['在资金池类 DEX 上，我的对手方是其他交易者。', '对手方是 LP 资金池。交易者整体盈利时 LP 亏钱。'],
  ['用预言机价格成交就不会被操纵。', '预言机价格可能延迟或来自浅薄的外部市场；零价格影响的设计还会放大操纵收益。'],
  ['vAMM 有真实流动性。', 'vAMM 只有虚拟储备，盈亏由金库里交易者的保证金和保险基金支付。'],
  ['做市金库（HLP 等）是稳赚的理财产品。', '金库是交易者的对手方和后备强平方，可能在极端行情或被操纵时大幅亏损。']
])}
${recap([
  '设计 Perp DEX 要回答三问：在哪撮合、价格从哪来、谁做对手方。',
  'Hyperliquid 用 HyperBFT + HyperCore 把订单簿放进链里，HLP 金库做市并做后备强平；dYdX v4 是 Cosmos 应用链，验证者维护内存订单簿。',
  'GMX、Jupiter Perps 按预言机价成交，LP 池做对手方，收借贷费；GMX v2 用独立 GM 池和价格影响控制风险。',
  'vAMM 用虚拟 x·y=k 定价，没有真实流动性；混合模式组合订单簿、拍卖和 AMM。',
  'JELLY 事件说明：小市值标的 + 协议金库做最后对手方 = 可被操纵的攻击面。'
])}
${quiz([
  { q: '在 GMX 这类预言机定价资金池中，交易者整体盈利时，钱从哪里来？', o: ['交易所公司利润', 'LP 资金池', '其他交易者的保证金直接转账', '预言机节点'], a: 1, why: 'LP 池是所有交易者的对手方，交易者盈利由池子支付。' },
  { q: 'dYdX v4 的订单簿保存在哪里？', o: ['以太坊主网合约的存储里，每次挂单都是一笔交易', 'dYdX 公司运营的中心化服务器', '每个验证者的内存中，成交写入区块', 'IPFS，验证者按哈希读取'], a: 2, why: 'v4 的订单在验证者之间传播并保存在内存，出块者把撮合结果写入区块。' },
  { q: 'JELLY 事件中，攻击者让 HLP 承担风险的关键一步是？', o: ['盗取 HLP 金库的管理私钥，直接转走资金', '利用前端漏洞，让用户误签大额多单并由金库接盘', '攻击跨链桥，伪造充值后在平台上开仓', '让大额空单被强平并由金库接管，同时在外部拉升价格'], a: 3, why: '大额空单因外部拉盘被强平，订单簿接不住，仓位转给 HLP 的强平金库，随后价格继续上涨使金库浮亏。' },
  { q: 'vAMM 最主要的结构性风险是？', o: ['没有真实流动性，多空失衡时金库可能不足以支付盈利', 'Gas 太低，机器人可以无限刷单', '必须使用订单簿，做市商离开后就无法成交', '无法设置资金费率，合约价格会永远偏离现货，无法收敛'], a: 0, why: 'vAMM 只有虚拟储备，交易者盈利来自金库中的保证金和保险基金。' }
])}
${exercises([["思考题：为什么预言机定价资金池的“零价格影响”会放大操纵收益？GMX v2 用哪些手段缓解？", "<p>零价格影响意味着大单也按预言机价格成交。攻击者可以先在外部市场推动价格，再在资金池按预言机价获利，亏损由 LP 承担。预言机比真实市场慢几秒时，交易者还能“看见未来”套利。GMX v2 加入价格影响和资金费，惩罚加剧多空失衡的交易。它还用两步执行：用户先提交请求，keeper 再用之后的最新价格执行。</p>"], ["设计题：你要为一个市值很小的代币上线永续，并由协议金库做后备强平方。参照 JELLY 事件，设计至少三条风控规则。", "<p>第一，按外部现货深度设置未平仓量上限（OI Cap）。第二，限制金库对单一标的的接管规模。第三，标记价格使用多来源指数，成分太少的标的暂不上线。JELLY 事件的因果链是：小市值标的外部价格易被推动，标记价格跟随，大额仓位被强平后转给金库，金库随后浮亏。这三条规则分别切断其中一环。</p>"], ["思考题：一个团队面向长尾用户，只需要简单开平仓，团队也无法运营一条链。按选型决策图，它应该怎样选？", "<p>第一问“是否需要限价单和低延迟”答否，进入数据源判断。如果有可靠的预言机且标的流动性好，选<strong>预言机资金池</strong>（GMX / Jupiter 模式），LP 池做对手方。如果数据源不可靠或标的太浅，就暂不上线该标的，或使用严格 OI 上限的 vAMM。合规、做市资源和冷启动也要另外评估。</p>"]])}
${checklist(["能用“在哪撮合、价格从哪来、谁做对手方”三个问题区分四种 Perp DEX 架构。", "能说出 dYdX v4 和 Hyperliquid 在订单处理上的不同，以及 HLP、MegaVault 的角色。", "能画出预言机定价资金池的资金流，并指出 LP 在什么情况下亏损。", "能复述 JELLY 事件的因果链，并给出 OI 上限和金库接管限额两条风控。", "能按选型决策图为一个产品选出架构，并说明理由。"])}
${terms([
  ['Perp DEX', 'Perpetual DEX', '去中心化的永续合约交易所'],
  ['应用链', 'Appchain', '为单一应用定制的区块链'],
  ['HyperBFT', 'HyperBFT', 'Hyperliquid 自研的 BFT 共识算法'],
  ['HLP', 'Hyperliquidity Provider', 'Hyperliquid 的协议做市与后备强平金库'],
  ['GM 池', 'GM Pool', 'GMX v2 中每个市场独立的流动性池'],
  ['借贷费', 'Borrowing Fee', '资金池类协议按持仓占用资金收取的费用'],
  ['Keeper', 'Keeper', '链下机器人，负责按条件触发并执行链上操作'],
  ['虚拟 AMM', 'vAMM', '只有虚拟储备、用恒定乘积公式定价的合约市场'],
  ['未平仓量上限', 'Open Interest Cap', '某市场允许的最大未平仓总量']
])}
` });
})();
