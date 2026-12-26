/* ---------- M12 合规、风控与链上数据（2/3）：M12.4–5 ---------- */
(() => {
CUR = 'm12-4';
addCh({ id: 'm12-4', nav: 'Dune 与链上 SQL', title: 'M12.4 链上数据分析：Dune 与 SQL', desc: '从原始日志到解码表和 Spellbook，用 DuneSQL 算日活、成交量、留存与集中度', html: `
<h1>M12.4 链上数据分析：Dune 与 SQL</h1>
${meta(['区分原始表、解码表、精选表（Spellbook），并用 SQL 手工解码一条 ERC-20 Transfer 日志。', '用 DuneSQL 写出日活、成交量、周留存、前 10 大持有者占比四类查询。', '识别精度、刷量、重复计数、数据延迟四类常见错误，并做出一个可复现的仪表盘。'], '前置：<a href="#m04-10">M04.10 数据基础设施</a>、<a href="#m02-5">M02.5 ERC-20 与授权</a>')}
${beginner(`<p><strong>SQL</strong>：查询表格数据的语言。<code>SELECT</code> 选列、<code>FROM</code> 指表、<code>WHERE</code> 过滤、<code>GROUP BY</code> 分组汇总。</p>
<p><strong>日志（log）/ 事件（event）</strong>：合约执行时写进交易回执的记录，例如 ERC-20 的 <code>Transfer(from, to, value)</code>。它不改变状态，但最适合用来做分析。</p>
<p><strong>topic</strong>：日志的索引字段。<code>topic0</code> 是事件签名的哈希，后面的 topic 放带 <code>indexed</code> 的参数，其余参数放在 <code>data</code> 里。</p>
<p><strong>ABI</strong>：合约接口描述，告诉解析器每个事件有哪些字段、什么类型。</p>
<p><strong>仪表盘（dashboard）</strong>：把多个查询结果做成图表，放在一个页面里。</p>`)}

<h2>1. 一句话理解</h2>
${one('链上分析就是对公开账本做 SQL：节点数据先被整理成原始表，再按 ABI 解码成事件表，再由社区汇总成跨协议的精选表；分析师在上面算指标，但必须自己处理精度、刷量、重复计数和数据延迟。')}
${call('analogy', `<p>原始表像超市的收银小票原件：每一张都在，但写的是商品条码。解码表像把条码翻译成商品名。精选表像总部的销售日报：把所有分店的数据按统一口径汇总好。分析师大多看日报，但要知道日报的口径，必要时回去翻小票。</p>
<p>比喻的局限：链上“小票”谁都能打印。机器人和刷量者可以制造大量真实但没有经济意义的交易，日报不会自动替你剔除。</p>`)}
${art('一图看懂：同一笔转账的三种样子，越往下越好用', 660, 346, [
  S.box(10, 36, 400, 64, { k: 'info', icon: 'db', t: 'logs', tag: '原始表', s: 'topic0 + data：一串十六进制', mono: 1 }),
  S.arrow(210, 102, 210, 134, { label: 'ABI 解码' }),
  S.box(10, 136, 400, 64, { k: 'info', icon: 'doc', t: 'evt_Transfer', tag: '解码表', s: 'from · to · value = 1000000', mono: 1 }),
  S.arrow(210, 202, 210, 234, { label: 'Spellbook' }),
  S.box(10, 236, 400, 64, { k: 'key', icon: 'chart', t: 'tokens.transfers', tag: '精选表', s: 'amount = 1.00 USDC（除以 10^6）', mono: 1 }),
  S.box(440, 36, 210, 64, { k: 'idle', dash: 1, t: '最接近事实', s: '机器好读，人难读' }),
  S.box(440, 136, 210, 64, { k: 'idle', dash: 1, t: '要有 ABI', s: '合约没提交就没有' }),
  S.box(440, 236, 210, 64, { k: 'warn', t: '口径是模型算的', s: '重要结论回原始表复核' }),
  S.text(330, 330, '同一笔转账（示例：1 USDC，6 位小数）。延迟：原始表分钟级，精选表按小时刷新', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', '原始表按 ABI 解码成事件表，再由 Spellbook 汇总成跨协议的精选表。'],
  ['key', '分析师大多查精选表，但要知道它的口径，必要时回到原始表翻“小票”。'],
  ['fail', '合约没提交 ABI 就没有解码表；新协议没被收录，就不在 dex.trades 里。'],
  ['risk', '精度要自己除（1000000 才是 1 USDC）；刷量、重复计数和数据延迟也要自己处理。']
], '三层表从上到下：原始表 logs 是一串十六进制，解码表 evt_Transfer 有 from、to、value 字段，精选表 tokens.transfers 给出带精度的金额。右侧注明每层的特点和风险。', 'm12-4')}

<h2>2. 数据分三层：原始、解码、精选</h2>
${recall('<p>“链上数据三层”、The Graph 子图和自建索引器，以及“Dune 适合分析、不适合线上业务”的结论，已在 <a href="#m04-10">M04.10 数据基础设施</a> 讲过；那篇还给过两条入门查询（USDC 每日转账、WETH 日均价）。本篇在此基础上讲表的来源、查询方法和数据陷阱。</p>')}
${mm('从节点到仪表盘：Dune 的数据分层', `
flowchart LR
  N["全节点<br/>区块 交易 回执 trace"] --> RAW["原始表<br/>ethereum.transactions<br/>ethereum.logs<br/>ethereum.traces"]
  RAW -->|"按已提交的 ABI 解码"| DEC["解码表<br/>项目名_链.合约_evt_事件<br/>如 erc20_ethereum.evt_Transfer"]
  DEC -->|"Spellbook 社区模型<br/>统一口径 跨协议"| CUR["精选表<br/>dex.trades<br/>tokens.transfers<br/>prices.usd"]
  CUR --> Q["你的查询"]
  DEC --> Q
  RAW --> Q
  Q --> DB["仪表盘与 API"]
  class CUR key
`, [
  ['flow', '越往右越好用、越快，但离原始事实越远。精选表的每一列都是某个模型的计算结果。'],
  ['key', 'Dune 文档的说法：原始数据在链上最终确定后几分钟内到达；精选数据集按小时刷新。' + cite('Dune 文档：数据目录概览', 'https://docs.dune.com/data-catalog/overview')],
  ['fail', '合约没有提交 ABI，就没有解码表；新协议还没被 Spellbook 收录，就不在 dex.trades 里。这时只能回原始表自己解码。'],
  ['limit', '分钟到小时级的延迟意味着 Dune 不能用于实时风控或充值入账。'],
  ['risk', '精选表的建模逻辑可能有 bug 或口径变化。重要结论要用原始表抽样复核。']
])}
<p>精选表由开源项目 <strong>Spellbook</strong> 维护，用 dbt 模型从解码表生成。${cite('Spellbook（GitHub）', 'https://github.com/duneanalytics/spellbook')} 最常用的两张：</p>
${tbl(['表', '一行代表什么', '常用列'], [
  ['<code>dex.trades</code>', '某个 DEX 池子里的一次兑换（一跳）', '<code>blockchain</code>、<code>project</code>、<code>version</code>、<code>block_date</code>、<code>block_time</code>、<code>token_bought_symbol</code>、<code>token_sold_symbol</code>、<code>token_bought_amount</code>、<code>amount_usd</code>、<code>taker</code>、<code>tx_from</code>、<code>tx_hash</code>、<code>evt_index</code>' + cite('Dune 文档：dex.trades', 'https://docs.dune.com/data-catalog/curated/dex-trades/evm/dex-trades')],
  ['<code>tokens.transfers</code>', '一次代币转账，EVM 链上同时包含原生币转账和 ERC-20 Transfer', '<code>blockchain</code>、<code>block_date</code>、<code>block_time</code>、<code>contract_address</code>、<code>"from"</code>、<code>"to"</code>、<code>amount</code>、<code>amount_usd</code>、<code>symbol</code>' + cite('Dune 文档：Token Transfers', 'https://docs.dune.com/data-catalog/curated/token-transfers/overview')],
  ['<code>dex_aggregator.trades</code>', '经聚合器路由的一次完整兑换', '一行对应 <code>dex.trades</code> 里的一行或多行']
])}

<h2>3. DuneSQL 基础与手工解码</h2>
<p>Dune 的查询引擎 DuneSQL 是 Trino 的分支，函数和语法基本遵循 Trino。${cite('Dune 文档：Query Engine 概览', 'https://docs.dune.com/query-engine/overview')} 有三点和普通 SQL 不同：</p>
${steps([
  '地址和哈希是 <code>varbinary</code> 类型，直接写十六进制字面量 <code>0xa0b8…</code>，<strong>不加引号</strong>。加了引号就变成字符串，匹配不到任何行。',
  '<code>from</code>、<code>to</code> 是 SQL 关键字，作列名时要写成 <code>"from"</code>、<code>"to"</code>。',
  '先按分区列过滤：<code>blockchain</code>、<code>block_date</code> 或 <code>block_time</code>。不加时间条件会扫全历史，又慢又耗额度。'
])}
<p>下面直接从原始表 <code>ethereum.logs</code> 解码 USDC 的 Transfer。<code>topic0</code> 是 <code>keccak256("Transfer(address,address,uint256)")</code>；<code>from</code> 和 <code>to</code> 是 indexed 参数，各占一个 32 字节的 topic，地址在后 20 字节；<code>value</code> 在 <code>data</code> 里。${cite('Dune 文档：Varbinary 函数', 'https://docs.dune.com/query-engine/Functions-and-operators/varbinary')}</p>
${code('SQL', `
-- 手工解码：最近 1 小时 USDC 的 Transfer 日志
SELECT
  block_time,
  tx_hash,
  varbinary_substring(topic1, 13, 20)              AS sender,    -- 32 字节取后 20 字节
  varbinary_substring(topic2, 13, 20)              AS receiver,
  CAST(varbinary_to_uint256(data) AS double) / 1e6 AS amount_usdc -- USDC 是 6 位小数
FROM ethereum.logs
WHERE contract_address = 0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48
  AND topic0 = 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef
  AND block_time > now() - interval '1' hour
LIMIT 100;
`)}
${exq([['为什么取地址用 varbinary_substring(topic1, 13, 20)？', '<p>topic 固定 32 字节，地址只有 20 字节，ABI 编码时在左边补 12 字节的 0。所以从第 13 个字节（Trino 下标从 1 开始）开始取 20 字节，就是地址本身。</p>']])}

<h2>4. 四类常用指标</h2>
<h3>4.1 日活与成交量</h3>
${code('SQL', `
-- 某 DEX 过去 30 天：每日活跃交易地址数与美元成交量
SELECT
  block_date                AS day,
  count(DISTINCT tx_from)   AS active_traders,  -- 用发起交易的 EOA，而不是 taker（taker 常是路由合约）
  -- 局限：ERC-4337 智能账户的交易由打包者（bundler）发起，tx_from 是 bundler 而不是用户，日活会被低估；
  --       这类用户要另查 4337 相关表（如 EntryPoint 的 UserOperationEvent 事件）
  sum(amount_usd)           AS volume_usd
FROM dex.trades
WHERE blockchain = 'ethereum'
  AND project = 'uniswap'
  AND block_date >= current_date - interval '30' day
GROUP BY 1
ORDER BY 1;
`)}
<h3>4.2 周留存（cohort）</h3>
${code('SQL', `
-- 按“首次交易所在周”分组，看之后第 N 周还活跃的地址数
WITH weekly AS (
  SELECT DISTINCT tx_from AS trader, date_trunc('week', block_time) AS wk
  FROM dex.trades
  WHERE blockchain = 'base'
    AND block_time >= now() - interval '90' day
),
first_seen AS (
  SELECT trader, min(wk) AS cohort FROM weekly GROUP BY 1
)
SELECT
  f.cohort,
  date_diff('week', f.cohort, w.wk) AS week_n,
  count(DISTINCT w.trader)          AS traders
FROM first_seen f
JOIN weekly w ON w.trader = f.trader
GROUP BY 1, 2
ORDER BY 1, 2;
`)}
${call('info', '<p>这个查询只看最近 90 天，所以第一周的“新用户”里混着 90 天前就来过的老用户（左截断）。严谨做法是先在更长的历史里算出每个地址的首次时间，再筛选首次落在观察窗口内的地址。</p>')}
<h3>4.3 持有集中度</h3>
${code('SQL', `
-- 某代币前 10 大地址的持有占比（用全部转账的净流入估算余额）
WITH flows AS (
  SELECT "to" AS holder, CAST(value AS double) AS amt
  FROM erc20_ethereum.evt_Transfer WHERE contract_address = 0x你的代币地址
  UNION ALL
  SELECT "from" AS holder, -CAST(value AS double) AS amt
  FROM erc20_ethereum.evt_Transfer WHERE contract_address = 0x你的代币地址
),
bal AS (
  SELECT holder, sum(amt) AS b FROM flows
  WHERE holder <> 0x0000000000000000000000000000000000000000  -- 排除铸造/销毁用的零地址
  GROUP BY 1 HAVING sum(amt) > 0
),
ranked AS (
  SELECT holder, b, row_number() OVER (ORDER BY b DESC) AS rk FROM bal
)
SELECT sum(b) FILTER (WHERE rk <= 10) / sum(b) AS top10_share FROM ranked;
`)}
<p>结果出来后要逐个看前 10 名是谁：交易所热钱包、跨链桥托管合约、流动性池、团队锁仓合约都会排进前列，它们不是“巨鲸”。真实的集中度分析要用地址标签（Dune 有 labels 数据集）剔除或单独标注这些合约，然后再下结论。</p>

<h2>5. 四个陷阱</h2>
${tbl(['陷阱', '现象', '怎么防'], [
  ['精度（decimals）', '原始 <code>value</code> 是整数。USDC 除以 10<sup>6</sup>，WETH 除以 10<sup>18</sup>；除错位数，金额差 10<sup>12</sup> 倍', '用精选表的 <code>amount</code> 列，或 JOIN 代币元数据表取 decimals；结果和区块浏览器抽样对比'],
  ['刷量（wash trading）', '同一控制者在自己的地址之间反复买卖，抬高成交量和“活跃用户”', '按资金来源聚类：卖方和买方由同一地址出资就可疑；看成交是否净流入；对比手续费收入与成交量的比例'],
  ['重复计数', '多跳兑换在 <code>dex.trades</code> 里是多行；聚合器成交又在 <code>dex_aggregator.trades</code> 里再记一次', '算“用户成交量”时按 <code>tx_hash</code> 去重或只取首跳；不要把两张表的成交量相加'],
  ['延迟与重组', '最新区块的数据还没到或还会变；精选表按小时刷新', '仪表盘排除最近 1–2 小时，或标注“数据截至”；实时业务用自建索引器（见 <a href="#m01-8">M01.8 索引器工程</a>）']
])}
<p><strong>算一算（示例）</strong>：用户通过聚合器用 100 万 USDC 买 PEPE，路由是 USDC → WETH → PEPE 两跳。</p>
${steps([
  '<code>dex.trades</code> 记 2 行：USDC→WETH 约 100 万美元，WETH→PEPE 约 100 万美元（忽略手续费）。直接 <code>sum(amount_usd)</code> 得到 <strong>200 万</strong>。',
  '<code>dex_aggregator.trades</code> 再记 1 行 100 万。分析师把两张表的成交量相加，得到 <strong>300 万</strong>。',
  '用户真实的交易规模是 <strong>100 万</strong>。上面两种算法分别高估 2 倍和 3 倍。',
  '口径说明：“DEX 池子总成交量”算 200 万是对的，因为两个池子确实各成交了 100 万；“用户需求量”算 100 万才对。<strong>先定口径，再写 SQL。</strong>'
])}
<p>刷量的规模可以很大。Chainalysis 2022 年对 NFT 市场的研究，把“卖给由卖方自己出资的地址”视为刷量信号，发现 262 个用户（按地址聚类后的实体）各自把 NFT 卖给自己出资（由卖方或卖方的出资方出资）的地址超过 25 次。${cite('Blockworks：Chainalysis 关于 NFT 刷量的研究', 'https://blockworks.co/news/wash-trading-which-inflates-nft-prices-growing-area-of-concern-for-traders')} 它用的“资金来源”方法，就是下一篇讲的地址聚类；NFT 市场的刷量与版税规则见 <a href="#m14-6">M14.6 NFT 市场、版税与 Memecoin 发行</a>。</p>

<h2>6. 仪表盘与替代平台</h2>
${steps2('做一个可复现的仪表盘', [
  { t: '定问题与口径', d: '写清指标定义：成交量算池子还是算用户？活跃用户按 tx_from 还是 taker？排除哪些地址？' },
  { t: '写查询并抽样复核', d: '随机挑 3 笔交易，和区块浏览器逐字段核对金额与地址。', kind: 'key' },
  { t: '参数化', d: '把链、代币地址、时间窗口做成查询参数，方便复用。' },
  { t: '可视化并标注', d: '每张图写数据截至时间、口径说明和已知局限。', kind: 'warn' },
  { t: '定期刷新与监控', d: '设置刷新频率；口径变化（例如 Spellbook 模型更新）时在看板上注明。' }
], [
  ['key', '没有口径说明的链上数据图，读者无法判断它是否可信。'],
  ['fail', '最常见的错：不复核就发布。一位小数错就是 10<sup>12</sup> 倍。'],
  ['limit', '仪表盘适合研究和运营复盘，不适合需要秒级响应的业务。']
])}
${tbl(['平台', '形态', '适合'], [
  ['Dune', '浏览器里写 DuneSQL，社区查询与看板可复制；有 API', '研究、运营复盘、公开看板'],
  ['Flipside', '2025 年 7 月起关闭分析 Studio、看板和 API，核心数据继续通过 Snowflake 提供' + cite('Flipside：弃用 Studio、Dashboards、API 公告', 'https://docs.flipsidecrypto.xyz/support/product-special-releases/2025/2025-06-20-or-deprecating-studio-dashboards-api-sdk'), '已有 Snowflake 环境的团队'],
  ['Allium', '把数据直接共享到 Snowflake、BigQuery 等数据仓库，另有 SQL 浏览器和低延迟 API' + cite('Allium 文档', 'https://docs.allium.so/'), '企业把链上数据并入自己的数仓'],
  ['Goldsky', '托管子图（Subgraphs）与数据流水线（现名 Turbo，把实时链上数据流式写入你的数据库、数仓或队列），另有 Edge RPC 等产品；产品名以官方文档为准' + cite('Goldsky 文档', 'https://docs.goldsky.com/'), '应用后端需要较低延迟的数据'],
  ['Google BigQuery 公共数据集', '2018 年起提供以太坊社区公共数据集（后称 crypto_ethereum）；另有 Google Cloud 托管的 Blockchain Analytics 数据集（如 goog_blockchain_ethereum_mainnet_us），截至 2026 年 11 月官方列出 15 个数据集，覆盖以太坊、Arbitrum、Base、Optimism、Polygon、Solana、Tron 等多条链（目前为预览版），按 BigQuery 查询量计费；覆盖链、价格与更新频率以官方文档为准' + cite('Google Cloud：Blockchain Analytics 支持的数据集', 'https://docs.cloud.google.com/blockchain-analytics/docs/supported-datasets') + cite('Google Cloud：Ethereum in BigQuery', 'https://cloud.google.com/blog/products/data-analytics/ethereum-bigquery-public-dataset-smart-contract-analytics'), '已在 GCP 上、需要大规模批处理的团队']
])}

${tryit(`<p><strong>动手练习：</strong>在 Dune 上做一个“某代币过去 30 天”迷你看板。截至 2026 年 11 月，Dune 免费账号只能浏览看板和查询，运行查询需要开通试用或付费套餐（新用户试用为 7 天或 2,500 credits，先到为准），额度与价格以 Dune 官方为准。${cite('Dune：Pricing FAQs', 'https://docs.dune.com/learning/how-tos/pricing-faqs')}</p>
${steps([
  '新建查询，粘贴第 3 节的手工解码 SQL，把合约地址换成你选的代币（例如 USDT <code>0xdac17f958d2ee523a2206206994597c13d831ec7</code>，同样是 6 位小数），运行并抽查 3 笔：复制 tx_hash 到 Etherscan，核对金额和地址。',
  '改写成按天汇总：转账笔数、去重发送地址数、总金额。再用 <code>tokens.transfers</code> 写一遍同样的指标，比较两者是否一致；如不一致，找出原因（例如精选表的口径或刷新延迟）。',
  '运行 4.3 节的集中度查询，查出前 10 名地址，用 Etherscan 标签判断哪些是交易所、桥或合约。',
  '把三个结果做成图表，放进一个看板，在文字组件里写清口径和“数据截至时间”。'
])}
<p>预期结果：一个有 3 张图、带口径说明的看板；你能解释两种算法的差异，以及前 10 名里哪些不是“巨鲸”。</p>`)}

${mistakes([
  ['精选表就是事实，不用复核。', '精选表是 Spellbook 模型的计算结果，可能有口径差异或 bug。关键数字要用原始表或区块浏览器抽样复核。'],
  ['地址写成带引号的字符串 ‘0xabc’ 也能查。', 'DuneSQL 里地址是 varbinary，要写不带引号的 0x 字面量；带引号变成字符串，匹配不到。'],
  ['dex.trades 的 amount_usd 求和就是用户交易量。', '多跳兑换一笔交易会有多行；加上聚合器表还会重复。要先定口径，再按 tx_hash 去重或只取首跳。'],
  ['活跃地址数等于用户数。', '一个人可以有很多地址，机器人和刷量者会制造大量地址。地址数只是用户数的上限估计。'],
  ['Dune 数据是实时的，可以拿来做风控。', '原始数据在最终确定后几分钟才到，精选表按小时刷新。实时业务要用自建索引器。']
])}
${recap([
  'Dune 数据分三层：原始表、按 ABI 解码的事件表、Spellbook 维护的跨协议精选表。',
  'DuneSQL 基于 Trino：地址是不加引号的 varbinary 字面量，from/to 要加双引号，先按分区列过滤。',
  '手工解码 Transfer：topic0 是事件签名哈希，地址取 topic 的后 20 字节，金额在 data 里并按 decimals 换算。',
  '日活、成交量、留存、集中度是四类基础指标；集中度要剔除交易所、桥、池子等合约地址。',
  '四个陷阱：精度、刷量、重复计数、延迟与重组。先写口径，再写 SQL，最后抽样复核。'
])}
${quiz([
  { q: '在 DuneSQL 里按合约地址过滤，正确写法是？', o: ['WHERE contract_address = ‘0xa0b8...’（带引号）', 'WHERE contract_address = 0xa0b8...', 'WHERE contract_address LIKE ‘%a0b8%’', 'WHERE lower(contract_address) = ‘a0b8...’'], a: 1, why: '地址是 varbinary，用不带引号的 0x 十六进制字面量。带引号是字符串，类型不匹配。' },
  { q: '原始 Transfer 日志的 value 是 2500000000，代币是 USDC。实际金额是多少？', o: ['2,500,000,000 USDC', '2.5 USDC', '2,500 USDC', '0.0000000025 USDC'], a: 2, why: 'USDC 有 6 位小数：2,500,000,000 / 10^6 = 2,500。按 18 位小数换算会得到 0.0000000025。' },
  { q: '一笔 USDC → WETH → PEPE 的聚合器兑换，在 dex.trades 里通常有几行？', o: ['2 行，每一跳一行', '1 行', '3 行', '0 行，只在聚合器表里'], a: 0, why: 'dex.trades 一行代表一个池子里的一次兑换，两跳就是两行。聚合器表另记一行完整兑换。' },
  { q: '下面哪一条最能说明一组交易可能是刷量？', o: ['交易集中发生在周末和深夜', '买方地址的资金由卖方地址提供', '每笔交易金额都是整数', '交易通过聚合器完成，拆成了多笔'], a: 1, why: '“卖给自己出资的地址”是常用的刷量信号：资金在同一控制者内部循环。其他三项都不能单独说明问题。' },
  { q: '为什么 Dune 不适合交易所的充值入账？', o: ['Dune 只收录 L2，不收录以太坊主网的充值交易', 'SQL 不能处理大数字，18 位小数的代币金额一定会算错', '数据有分钟到小时级延迟，且不处理你的确认数与重组逻辑', 'Dune 的数据不公开，交易所无法查询'], a: 2, why: '入账需要实时、按确认数处理重组的数据管道，应使用自建索引器。Dune 适合分析与复盘。' }
])}
${exercises([
  ['运营同事说“上个月我们协议的日活涨了 3 倍”。你会用哪些查询来验证这个增长是否真实？', '<p>① 把日活按 tx_from 和 taker 两种口径各算一遍，看是否一致；② 看新地址的 Gas 资金来源，如果大量新地址由少数几个地址出资，可能是女巫或刷量；③ 看人均成交额和手续费收入，刷量常表现为成交量和地址数暴涨、手续费收入和净流入不涨；④ 看留存：真实用户第 2、3 周仍有一定比例活跃，刷量地址通常只活跃一次；⑤ 排查是否有空投或积分活动驱动。</p>'],
  ['某个新 DEX 没被 Spellbook 收录，也没有提交 ABI。你怎样统计它的每日成交量？', '<p>从 <code>ethereum.logs</code> 按它的池子合约地址过滤，找到兑换事件的 topic0（在 Etherscan 的事件页或源码里计算 keccak256 签名），用 varbinary 函数解码 data 里的数量字段，再 JOIN 价格表换算美元，按天汇总。也可以向 Dune 提交合约 ABI 让它生成解码表，或向 Spellbook 提 PR 把它加入 dex.trades。</p>'],
  ['（算一算）你算出某代币前 10 名地址占比 72%。其中第 1 名是交易所热钱包（30%），第 2 名是跨链桥托管合约（15%），第 3 名是 Uniswap 池子（8%）。剔除这三个后，剩余 7 个地址占剩余流通量的比例是多少？', '<p>前 10 名合计 72%，剔除 30% + 15% + 8% = 53%，剩余 7 个地址合计 19%。剩余流通量为 100% − 53% = 47%。19% / 47% ≈ <strong>40.4%</strong>。结论：真实的“巨鲸集中度”约 40%，而不是 72%；但交易所钱包背后也可能是少数大户，需要结合交易所披露判断。</p>']
])}
${checklist([
  '能说出原始表、解码表、精选表的区别和各自的延迟。',
  '能用 ethereum.logs 手工解码一条 ERC-20 Transfer。',
  '能写出日活、成交量、周留存、持有集中度四类查询。',
  '能说明多跳和聚合器造成的重复计数，并按口径修正。',
  '能做出一个带口径说明、经过抽样复核的 Dune 看板。'
])}
${terms([
  ['原始表', 'Raw tables', '直接从节点数据整理的区块、交易、日志、trace 表。'],
  ['解码表', 'Decoded tables', '按合约 ABI 把日志与调用解析成字段的表。'],
  ['精选表', 'Curated tables / Spellbook', '社区或平台维护的跨协议统一口径表，如 dex.trades、tokens.transfers。'],
  ['DuneSQL', 'DuneSQL', 'Dune 基于 Trino 的查询引擎方言。'],
  ['事件签名哈希', 'topic0', '事件签名字符串的 keccak256 哈希，用来识别日志属于哪种事件。'],
  ['刷量', 'Wash trading', '同一控制者在自有地址之间买卖，制造虚假成交量。'],
  ['留存分析', 'Cohort retention', '按首次使用时间分组，统计之后各期仍活跃的比例。'],
  ['重复计数', 'Double counting', '同一笔经济活动在多行或多张表里被重复累加。']
])}
` });

CUR = 'm12-5';
addCh({ id: 'm12-5', nav: '链上取证', title: 'M12.5 链上取证与资金追踪', desc: '地址聚类、穿越 DEX 与跨链桥、标签与工具、冻结窗口，以及取证的边界', html: `
<h1>M12.5 链上取证与资金追踪</h1>
${meta(['说出三条经典地址聚类启发式（共同输入、找零识别、充值地址复用），并为每一跳追踪给出置信度。', '按“DEX 兑换、跨链桥、混币器、交易所”四类节点，说明资金穿过它们时用什么证据继续追。', '列出资金仍可被冻结的位置（稳定币发行方、交易所、协议暂停、验证者），并用一个真实案例说明冻结窗口为什么以小时计。'], '前置：<a href="#m12-4">M12.4 链上数据分析</a>、<a href="#m06-12">M06.12 跨链桥</a>', ['trace'])}
${beginner(`<p><strong>资金追踪（fund tracing）</strong>：沿着链上转账一跳一跳找出被盗或可疑资金去了哪里。</p>
<p><strong>跳（hop）</strong>：资金从一个地址到下一个地址的一次移动。</p>
<p><strong>聚类（clustering）</strong>：根据行为规律，推断多个地址属于同一个控制者，把它们合成一个“簇”。</p>
<p><strong>标签（label）</strong>：把地址和现实实体对应起来，例如“某交易所热钱包”“某桥合约”“某次攻击的攻击者”。</p>
<p><strong>冻结（freeze）</strong>：由有权限的一方（稳定币发行方、交易所等）让某地址或账户里的资产不能再移动。</p>`)}

<h2>1. 一句话理解</h2>
${one('链上取证是用公开账本做侦查：转账本身是确定的事实，难的是判断“哪些地址属于同一个人”和“资金穿过 DEX、桥、混币器后变成了哪一笔”；每一跳的推断都有置信度，追踪的价值在于赶在资金离开可冻结的位置之前通知能冻结它的人。')}
${call('analogy', `<p>追踪资金像追踪一辆车：在高速公路上（普通转账），每个收费站都拍了照，路线清清楚楚；进了大型停车场（混币器），同型号的车一起开进开出，你只能猜哪一辆是它；车开到港口要上船（交易所），这时通知港口扣车最有效。</p>
<p>比喻的局限：链上的“照片”永久公开，任何人都能查，所以取证也可能被滥用来跟踪普通人。第 7 节讲边界。</p>`)}
${art('一图看懂：资金一跳一跳走，冻结要赶在离开之前', 660, 280, [
  S.text(10, 28, '资金路径与每一跳的置信度（示例）', { size: 13, b: 1 }),
  S.box(10, 44, 108, 62, { k: 'tint', icon: 'wallet', t: '受害地址', s: '被盗前' }),
  S.box(142, 44, 108, 62, { k: 'risk', icon: 'bot', t: '攻击者', s: '转账 1.00' }),
  S.box(274, 44, 108, 62, { k: 'tint', icon: 'chart', t: 'DEX 兑换', s: '事件 0.98' }),
  S.box(406, 44, 108, 62, { k: 'tint', icon: 'link', t: '跨链桥', s: '时间 0.75' }),
  S.box(538, 44, 108, 62, { k: 'tint', icon: 'bank', t: '交易所', s: '归集 0.95' }),
  S.arrow(120, 75, 140, 75),
  S.arrow(252, 75, 272, 75),
  S.arrow(384, 75, 404, 75),
  S.arrow(516, 75, 536, 75),
  S.box(10, 144, 108, 62, { k: 'key', icon: 'clock', t: '冻结窗口', s: '以小时计' }),
  S.box(142, 144, 108, 62, { k: 'ok', icon: 'shield', t: '币方冻结', s: 'USDT 等' }),
  S.box(274, 144, 240, 62, { k: 'risk', dash: 1, icon: 'warn', t: '混币器 / 无 KYC 兑换', s: '置信度 0.25，追踪中断' }),
  S.box(538, 144, 108, 62, { k: 'ok', icon: 'bank', t: '冻结账户', s: '交易哈希' }),
  S.arrow(196, 108, 196, 142, { k: 'ok' }),
  S.arrow(328, 108, 328, 142, { k: 'risk', dash: 1 }),
  S.arrow(592, 108, 592, 142, { k: 'ok' }),
  S.text(330, 238, '整体置信度 = 1.00 × 0.98 × 0.75 × 0.95 ≈ 0.70（示例）\n经混币器后约 0.17，不足以单独作为冻结依据', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', '上排是资金路径，每一跳都有证据强弱不同的置信度，连乘得到整体置信度。'],
  ['key', '追踪的价值是赶在资金离开可冻结的位置之前，通知能冻结它的人。'],
  ['risk', '攻击者通常先把稳定币换成 ETH，再换成 BTC，混币器会让链上追踪中断。'],
  ['limit', '冻结要对方愿意配合并有法律依据；去中心化协议通常无法针对单个用户冻结。']
], '上排是被盗资金依次经过受害地址、攻击者、DEX、跨链桥和交易所，每一跳标出置信度。下排是可以冻结的位置：稳定币发行方和交易所，红色虚线框是混币器，会让追踪中断。', 'm12-5')}

<h2>2. 聚类启发式：哪些地址属于同一个人</h2>
${recall('<p>比特币的 UTXO 模型（输入、输出、找零）见 <a href="#m06-1">M06.1 比特币：UTXO 与脚本</a>；以太坊的账户模型和交易结构见 <a href="#m01-4">M01.4 交易全解</a>。本节只讲从这两种模型里推断“同一控制者”的方法。</p>')}
${tbl(['启发式', '适用模型', '逻辑', '常见误判', '置信度（示例）'], [
  ['共同输入所有权（common-input-ownership）', 'UTXO', '一笔交易的多个输入需要各自签名，通常由同一个钱包一起签，所以这些输入地址属于同一控制者', 'CoinJoin 等协作交易故意把多人输入放进同一笔交易', '高；遇到 CoinJoin 特征时作废'],
  ['找零识别（change detection）', 'UTXO', '支付通常有一个“付给对方”和一个“找零给自己”的输出。新出现的、只用一次的地址、或金额不是整数的输出，更可能是找零', '钱包实现不同；用户故意制造整数找零', '中'],
  ['充值地址复用（deposit-address reuse）', '账户', '交易所给每个用户一个专属充值地址，再统一归集到热钱包。多个地址都往同一个充值地址转钱，它们大概率属于同一用户', '共享账户、代付、地址被别人当作收款地址使用', '中到高'],
  ['共同 Gas 资助者', '账户', '新地址的第一笔 ETH（用来付 Gas）来自同一个地址', '水龙头、交易所提币、批量转账服务', '中'],
  ['行为指纹', '两者', '固定的交易时间段、Gas 设置、调用同一套合约的顺序', '使用同一个钱包软件的人行为相似', '低，只做辅助']
])}
<p>前两条来自比特币早期研究：Meiklejohn 等人在 2013 年用“共同输入”和“找零地址”两条启发式，把大量比特币地址聚成实体簇，并通过与真实服务交互来打标签。${cite('Meiklejohn 等：A Fistful of Bitcoins（2013）', 'https://smeiklej.com/files/imc13.pdf')} 以太坊没有 UTXO，这两条用不上；Victor 在 2020 年提出基于充值地址、空投多次参与、代币授权的启发式，并发现充值地址启发式最有效。${cite('Victor：Address Clustering Heuristics for Ethereum（FC 2020）', 'https://link.springer.com/doi/10.1007/978-3-030-51280-4_33')}</p>
${mm('充值地址复用：从交易所归集行为反推同一用户', `
flowchart LR
  U1["地址 X"] -->|"转入"| D["充值地址 D<br/>交易所分配给某一个用户"]
  U2["地址 Y"] -->|"转入"| D
  U3["地址 Z"] -->|"转入"| D
  D -->|"归集"| HOT["交易所热钱包<br/>已有公开标签"]
  HOT --> CEX["交易所内部账户<br/>链上不可见"]
  class D key
  class CEX warn
`, [
  ['flow', '先从“归集”行为识别出 D 是充值地址：D 收到多笔转入后，会把余额整笔转给一个已标注的交易所热钱包。'],
  ['key', '充值地址只属于一个交易所用户，所以 X、Y、Z 大概率由同一人控制，并且交易所知道这个人是谁（KYC 资料）。'],
  ['fail', '如果有人把别人的充值地址当成收款地址（例如 OTC 交易对手直接打到对方充值地址），会把两个人误聚成一簇。'],
  ['risk', '一旦误聚，无辜者可能被列入风险名单。置信度不够时，标签要写“可能关联”，不能写“确认”。'],
  ['limit', '资金进入交易所之后，链上看不到内部流转；后续只能由交易所根据执法或受害方请求配合。']
])}

<h2>3. 资金穿过四类节点时怎么继续追</h2>
${tbl(['节点', '链上留下什么', '继续追的方法', '典型置信度'], [
  ['DEX 兑换', '同一笔交易里：代币 A 转入池子、Swap 事件、代币 B 转回（或转给指定接收者）', '解码 Swap 事件和同交易内的 Transfer，按 recipient 继续追。输入输出在同一笔交易里，几乎确定', '很高'],
  ['跨链桥', '源链锁定/销毁事件，目标链铸造/释放事件，通常带消息 ID 或 nonce', '用桥的消息 ID 匹配两条链上的事件；没有 ID 时用“金额 − 手续费 + 时间窗口”匹配', '有 ID 时高；只凭金额时间时中'],
  ['跨链兑换协议（如 THORChain）', '入金交易带 memo，格式为 <code>SWAP:资产:目标地址:…</code>，目标地址写在 memo 里' + cite('THORChain 开发文档：Memos', 'https://dev.thorchain.org/concepts/memos.html'), '解析 memo 得到目标链地址，再在目标链上找出金交易', '高'],
  ['混币器', '固定面额的存入和取出，存取之间没有链上联系', '只能做概率推断：时间相近、面额组合、取出地址的 Gas 来源、取出后又与旧地址汇合', '低'],
  ['交易所', '转入一个充值地址，随后被归集', '识别充值地址，联系交易所；链上追踪到此为止', '链上终点，链下继续']
])}
<p>把每一跳的置信度连乘，就得到“这笔资金最终在这里”的整体置信度。<strong>算一算（示例）</strong>：</p>
${steps([
  '受害地址 → 攻击者：直接转账，置信度 1.00。',
  '攻击者 → DEX 兑换 → 新地址：同一笔交易的 Swap 事件，0.98。',
  '新地址 → 跨链桥 → 目标链地址：只能按金额和时间匹配，0.75。',
  '目标链地址 → 交易所充值地址：充值地址归集识别，0.95。',
  '整体：1.00 × 0.98 × 0.75 × 0.95 ≈ <strong>0.70</strong>。如果中间再经过一次混币器（0.25），整体降到约 0.17，已经不足以单独作为冻结依据。',
  '工程结论：报告里每一跳都写明证据和置信度，弱的一跳要找额外证据（例如桥的消息 ID、交易所内部记录）来补强，而不是直接跳过。'
])}
${call('info', '<p>“污点”（taint）计算还有口径问题：资金和干净资金混在一个地址后，再转出的钱算多少是赃款？常见口径有“全部算污点”（poison）、“按比例”（haircut）、“先进先出”（FIFO）。不同口径得到的冻结金额不同，报告里要写明用了哪一种。</p>')}

<h2>4. 动手追一遍：交互实验</h2>
<p>先保持默认值，逐个点击每一跳，读证据，再选你认为正确的启发式，看置信度怎么变化。然后拖动“响应时间”，观察每个冻结点从“可冻结”变成“已错过”的时刻。</p>
${lab('trace')}
<p>做完后回答：响应时间从 0.4 小时拖到 1 小时，哪一笔 USDT 失去了冻结机会？为什么“忽略那笔 0.0001 ETH 入账”也是一步正确的追踪？</p>

<h2>5. 标签来源与工具</h2>
${tbl(['来源', '内容', '注意'], [
  ['区块浏览器（Etherscan 等）', '交易所热钱包、知名合约、钓鱼与攻击者地址的公开标签', '标签覆盖有限；攻击者标签多由安全团队或用户报告'],
  ['项目方与安全团队公告', '攻击者地址、被盗金额、事件时间线', '早期数字常被修正，以最新公告为准'],
  ['执法机构公告', '例如 FBI 公布的攻击者地址清单，并要求服务方拦截' + cite('FBI IC3：关于 Bybit 被盗的公告（2025-02-26）', 'https://www.ic3.gov/PSA/2025/PSA250226'), '具有法律与合规含义，交易所通常据此屏蔽'],
  ['自己交互', '向某服务充值或提币，记录它使用的地址', '研究者最早就是这样给交易所打标签的']
])}
${tbl(['工具', '定位'], [
  ['Etherscan / 各链浏览器', '查单笔交易、事件、内部交易和公开标签；免费'],
  ['Arkham', '实体标签与资金流可视化，面向公众的情报平台。截至 2026 年 11 月部分功能付费：2026-10-20 起免费用户每个地址只显示最近 100 条交易，Tracer 2.0、自定义标签等改为付费的 Enterprise 版，标签与 Visualizer 仍免费；以官方为准' + cite('Crypto Briefing：Arkham 限制免费用户交易历史（2026-10）', 'https://cryptobriefing.com/arkham-limits-transaction-history-free-users/')],
  ['Breadcrumbs', '可视化的资金流图与地址调查'],
  ['MetaSleuth（BlockSec）', '多链资金流追踪与调查图' + cite('MetaSleuth', 'https://metasleuth.io/')],
  ['Chainalysis Reactor（商业）', '面向执法与合规团队的调查平台，用图谱跨多链追踪 swap、桥和混币器，并关联现实实体' + cite('Chainalysis Reactor', 'https://www.chainalysis.com/product/reactor/')],
  ['Dune / 自建 SQL', '批量分析：例如找出所有由同一地址出资 Gas 的新地址（见 <a href="#m12-4">M12.4</a>）']
])}

<h2>6. 冻结：哪里还能拦住钱</h2>
${mm('被盗资金的去向与可冻结点', `
flowchart LR
  HK["攻击发生"] --> ATT["攻击者地址"]
  ATT --> STB["仍是 USDT 或 USDC"]
  ATT --> LST["质押衍生品<br/>如 cmETH"]
  ATT --> NAT["原生 ETH 或 BTC"]
  STB -->|"发行方黑名单"| F1["可冻结"]:::ok
  LST -->|"协议提款延迟期内暂停"| F2["可冻结"]:::ok
  NAT --> DEX["DEX 与跨链兑换"]
  DEX --> MIX["混币器 或 无 KYC 兑换服务"]:::risk
  DEX --> EX["合规交易所 OTC"]
  EX -->|"交易所冻结账户"| F3["可冻结"]:::ok
  MIX --> DARK["追踪中断"]:::risk
`, [
  ['flow', '攻击者的第一步几乎总是把可冻结资产换成不可冻结资产：稳定币换 ETH，再把 ETH 换成 BTC。'],
  ['key', '冻结机会集中在前几个小时：稳定币还没换掉、提款延迟期还没过、资金刚到交易所还没被提走。'],
  ['risk', '原生 ETH 和 BTC 没有中心化的冻结开关；混币器和无 KYC 兑换服务会让追踪中断。'],
  ['limit', '冻结需要对方愿意配合并有法律依据。去中心化协议通常无法、也不应该针对单个用户冻结。'],
  ['fail', '通知太慢或证据不足，交易所可能来不及处理或拒绝处理。']
])}
${tbl(['冻结方', '机制', '要点'], [
  ['USDT 发行方 Tether', '合约里的 <code>addBlackList</code> 让地址无法转出；<code>destroyBlackFunds</code> 销毁已列入黑名单地址的余额', '据 BlockSec 统计，2025 年在以太坊和 Tron 上共冻结约 12.6 亿美元 USDT，涉及 4,163 个地址' + cite('BlockSec：2025 年 USDT 黑名单统计', 'https://blocksec.com/blog/1-26-billion-frozen-usdt-blacklisting-on-ethereum-and-tron-in-2025') + '（Tron 上的冻结与 T3 联盟见 <a href="#m06-11">M06.11 Tron 与 TON</a>）'],
  ['USDC 发行方 Circle', '合约里的 <code>blacklist</code> / <code>unBlacklist</code>，由 blacklister 角色调用；转账函数带 <code>notBlacklisted</code> 检查' + cite('Circle stablecoin-evm：Blacklistable.sol', 'https://github.com/circlefin/stablecoin-evm/blob/master/contracts/v1/Blacklistable.sol'), '通常依据法律要求或执法请求'],
  ['中心化交易所', '冻结充值账户、拒绝提币', '需要尽快提供交易哈希、地址和追踪链路'],
  ['协议本身', '有提款延迟期或暂停开关的协议，可以在窗口内暂停', '例如 Bybit 事件中 mETH 协议利用 8 小时提款延迟追回 15,000 枚 cmETH' + cite('The Block：mETH 追回 4,300 万美元，Tether 冻结 18.1 万 USDT', 'https://www.theblock.co/post/342840/meth-protocol-announces-43-million-recovery-from-bybit-hack-while-tether-freezes-181000')],
  ['验证者', '验证者协调拒绝处理某些地址的交易', '极少发生且有中心化争议，例如 Sui 上的 Cetus 事件（见 <a href="#m06-9">M06.9</a>）']
])}

<h3>6.1 案例走读：Bybit 被盗资金的洗钱路径</h3>
<p>2025 年 2 月 21 日，交易所 Bybit 的以太坊冷钱包被盗，FBI 估计约 15 亿美元，并归因于朝鲜黑客（FBI 称其为 TraderTraitor）。${cite('FBI IC3：关于 Bybit 被盗的公告（2025-02-26）', 'https://www.ic3.gov/PSA/2025/PSA250226')} 事后调查指出，攻击者先入侵了 Safe{Wallet} 一名开发者的电脑，把恶意代码放进 Safe 的 AWS S3 存储，签名者浏览器加载后，代码在签名时篡改了交易内容。${cite('The Block：攻击者疑似入侵 Safe 开发者电脑', 'https://www.theblock.co/post/343530/lazarus-appears-to-compromise-safe-developer-machine-in-lead-up-to-1-5-billion-bybit-hack-report')} 资金路径按安全公司和 Bybit 的公开数据整理如下：</p>
${steps([
  '<strong>拆分</strong>：两小时内，资金被分到 50 个钱包，每个约 1 万 ETH；这些钱包在之后 9 天内被逐个清空。' + cite('Elliptic：Bybit 被盗资金追踪', 'https://www.elliptic.co/blog/bybit-hack-largest-in-history'),
  '<strong>换掉可冻结资产</strong>：被盗的 stETH、cmETH 等代币几分钟内就在 DEX 上换成 ETH。Tether 冻结了 18.1 万 USDT；mETH 协议利用提款延迟追回 15,000 枚 cmETH。',
  '<strong>跨链换成 BTC</strong>：大部分 ETH 通过基于 THORChain 的服务换成比特币；另有一部分经过不做 KYC 的兑换服务 eXch。' + cite('TRM Labs：Bybit 洗钱进入下一阶段', 'https://www.trmlabs.com/resources/blog/bybit-hack-update-north-korea-moves-to-next-stage-of-laundering') + 'eXch 于 2025 年 4 月 17 日宣布关闭，4 月 30 日其服务器与约 3,400 万欧元加密资产被德国法兰克福检察院（ZIT）与联邦刑事警察局（BKA）查封（以官方公告为准）。' + cite('The Record：德国查封 eXch', 'https://therecord.media/exch-cryptocurrency-mixer-germany-takedown'),
  '<strong>分散与混币</strong>：3 月 20 日 Bybit 披露，约 44 万 ETH 换成了 12,836 BTC，分散到 9,117 个钱包；部分 BTC 进入 Wasabi、CryptoMixer 等混币服务。' + cite('Cointelegraph：Bybit 称 88% 被盗资金仍可追踪', 'https://cointelegraph.com/news/bybit-1-4b-hack-88-percent-traceable-lazarus-group'),
  '<strong>追踪结果</strong>：截至 3 月 20 日的披露给出 88.87% 仍可追踪、7.59% 已“消失”、3.54% 已冻结。这组数字会变：4 月 21 日 Bybit 更新为 68.57% 可追踪、27.59% 已“消失”、3.84% 已冻结。' + cite('The Block：Bybit CEO 称近 28% 被盗资金已“消失”（2025-04-21）', 'https://www.theblock.co/news/business/2025-04-21-bybit-ceo-says-nearly-28-of-1-4-billion-hacked-crypto-gone-dark-351344') + '更早的 3 月 4 日披露称约 20% 已“消失”、77% 可追踪、3% 冻结，并称约 16%（79,655 ETH）经 eXch，暂时无法追踪。' + cite('The Block：Bybit CEO 称 20% 被盗资金已“消失”', 'https://www.theblock.co/post/344384/bybit-ceo-says-20-from-1-4-billion-theft-has-gone-dark-as-hackers-swap-to-bitcoin')
])}
<p><strong>算一算（示例）</strong>：按约 14 亿美元和 3 月 20 日的数字计，3.54% 冻结约 <strong>4,960 万美元</strong>；88.87% 可追踪约 12.4 亿美元（到 4 月 21 日，可追踪比例已降到 68.57%）。“可追踪”不等于“可追回”：钱分散在 9,000 多个 BTC 地址上，没有中心化冻结开关，只有当某一笔流入合规交易所或 OTC 时才有机会拦截。这个案例同时说明了三件事：前几小时是冻结窗口；跨链兑换的 memo 让追踪可以继续；无 KYC 兑换服务和混币器是追踪真正的断点。</p>

<h2>7. 局限、隐私与伦理</h2>
${steps([
  '<strong>启发式会出错。</strong>聚类是推断，不是证据。把概率写成事实，会让无辜地址被冻结或被公开指认。报告里要标置信度和反例。',
  '<strong>隐私是正当需求。</strong>大多数使用隐私工具的人不是罪犯：工资、捐款、商业付款都不想被公开。美国财政部 2022 年制裁 Tornado Cash，2025 年 3 月 21 日又将其移出制裁名单。' + cite('美国财政部：Tornado Cash 解除制裁', 'https://home.treasury.gov/news/press-releases/sb0057') + ' 隐私协议与合规的边界见 <a href="#m07-5">M07.5 隐私协议与合规边界</a>。',
  '<strong>不要人肉公开个人身份。</strong>把地址和真实个人对应起来，属于高敏感行为。研究者应只交给执法机构或受害方的法律顾问，不在社交媒体公开。',
  '<strong>遵守法律程序。</strong>冻结与追回通常需要法律依据。交易所的 KYC、制裁筛查与可疑交易报告见 <a href="#m12-2">M12.2 KYC、AML 与制裁筛查</a>。本篇不是法律建议。'
])}

${tryit(`<p><strong>动手练习：</strong>用 Etherscan 追一段真实的公开路径（只做阅读，不与任何地址交互）。</p>
${steps([
  '在 FBI 的 Bybit 公告或安全公司的报告里，任选一个公开的攻击者以太坊地址，在 Etherscan 打开它。',
  '在 Transactions 和 Token Transfers 标签里找出它最早收到的资金来自哪里，以及它最先把资金转给了谁；记录每一跳的交易哈希。',
  '找到一笔 DEX 兑换：打开交易详情的 Logs，指出 Swap 事件和换出代币的接收地址。',
  '找到一笔转往 THORChain 路由或桥合约的交易，查看 Input Data 或 memo，判断目标链和目标地址是否可见。',
  '把你追到的 4–6 跳画成一张表：每一跳的证据、你用的启发式、你给的置信度，以及“这一跳时资金是否仍可冻结”。'
])}
<p>预期结果：一张带置信度的追踪表；你能指出路径上哪一跳最弱、为什么，以及冻结窗口在哪一跳之后关闭。</p>`)}

${mistakes([
  ['链上所有转账都公开，所以资金一定能追到底。', '普通转账确定可查，但混币器、无 KYC 兑换和交易所内部账本会让链上追踪中断，只能做概率推断或依靠链下配合。'],
  ['聚类结果就是证据。', '聚类是启发式推断，有误判。报告要给每一跳标置信度和证据，弱的一跳要找额外证据补强。'],
  ['发现被盗后慢慢分析，最后再通知各方。', '攻击者通常几分钟内就把可冻结资产换掉。应先把攻击者地址同步给稳定币发行方、交易所和安全社区，再深入分析。'],
  ['“可追踪”就等于“能追回”。', 'Bybit 3 月 20 日披露约 89% 可追踪，但只有约 3.5% 被冻结；到 4 月 21 日，可追踪降到 68.57%，冻结 3.84%。追回要求资金停在能被冻结的地方。'],
  ['用过隐私工具的地址都是犯罪地址。', '隐私是正当需求，相关法律也在变化。风险评分可以把它作为一个信号，但不能单独据此定性。']
])}
${recap([
  '共同输入和找零识别适用于 UTXO；充值地址复用、共同 Gas 资助者适用于账户模型；它们都是带置信度的推断。',
  'DEX 兑换和带消息 ID 的跨链桥可以高置信度继续追；混币器只能做概率推断；交易所是链上追踪的终点。',
  '每一跳的置信度连乘得到整体置信度，报告要写明证据、口径和弱点。',
  '冻结点：稳定币发行方黑名单、交易所账户、协议的延迟期或暂停开关；窗口通常只有几个小时。',
  'Bybit 案例：拆分到 50 个钱包 → 换掉可冻结代币 → 经 THORChain 等换成 BTC → 分散与混币；截至 2025-03-20 约 89% 可追踪、约 3.5% 被冻结，4 月 21 日更新为 68.57% 可追踪、3.84% 冻结。',
  '取证有隐私和法律边界：不把推断当事实，不公开个人身份，通过法律程序处理冻结。'
])}
${quiz([
  { q: '以太坊上，地址 X、Y、Z 都向同一个地址 D 转账，D 随后把余额整笔转给某交易所的热钱包。最合理的推断是？', o: ['D 是攻击者，X、Y、Z 是三个受害者', 'X、Y、Z 很可能属于同一个交易所用户', 'X、Y、Z 都是交易所的热钱包，D 是冷钱包', '无法得出任何推断，因为地址都是匿名的'], a: 1, why: '这是充值地址复用启发式：D 是交易所分配给某个用户的充值地址，多个地址往里转钱，大概率是同一用户。但仍可能误判，需要标置信度。' },
  { q: '资金穿过哪一类节点时，链上追踪的置信度通常最低？', o: ['同一交易内的 DEX 兑换', '带消息 ID 的跨链桥', '固定面额的混币池', '向交易所充值地址转账'], a: 2, why: '混币池的存入和取出之间没有链上联系，只能用时间、面额、Gas 来源做概率推断。' },
  { q: '攻击发生后，哪一项最可能在几小时内冻结部分被盗资金？', o: ['向以太坊基金会申请回滚攻击所在的区块', '通知稳定币发行方和交易所拉黑攻击者地址', '在社交媒体上公布攻击者地址，资金就会被锁定', '发链上消息，等待攻击者主动归还'], a: 1, why: 'USDT、USDC 发行方可以拉黑地址，交易所可以冻结充值账户。以太坊不会为单次攻击回滚，公开地址本身不能冻结资金。' },
  { q: '四跳追踪的置信度分别是 1.00、0.98、0.75、0.95，整体置信度约为？', o: ['0.70', '0.92', '0.75', '3.68'], a: 0, why: '各跳置信度连乘：1.00 × 0.98 × 0.75 × 0.95 ≈ 0.70。最弱的一跳决定了整体上限。' },
  { q: '关于 Bybit 事件，下列哪项最能说明“可追踪不等于可追回”？', o: ['资金全部进入了混币器，链上完全看不到后续去向，所以交易所和发行方都无从冻结', '攻击者被追踪到之后，主动归还了大部分资金', '3 月 20 日的披露约 89% 仍可追踪，但只有约 3.5% 被冻结', 'Bybit 没有公布任何数据，外界无法判断资金的去向和冻结情况'], a: 2, why: '大部分资金换成 BTC 并分散到数千个地址，链上看得见但没有冻结开关，只有流入可配合的机构时才有机会拦截。' }
])}
${exercises([
  ['你是一家交易所的合规工程师。安全社区公布了一次攻击的攻击者地址，你的系统应自动做哪些事？', '<p>① 把攻击者地址及其高置信度关联地址加入风险名单；② 对过去和未来进入本所的资金做多跳回溯（例如回溯 3–5 跳），命中则暂停入账并人工复核；③ 冻结相关用户账户的提币，保留证据；④ 按法律要求向监管或执法机构报告；⑤ 对低置信度关联只做增强审查，不直接冻结，避免误伤。</p>'],
  ['某攻击者把 500 万 USDC 留在原地址 6 小时没动，同时把 ETH 换成 BTC。为什么 USDC 很可能能被冻结？你应该怎样提交冻结请求？', '<p>USDC 合约有 blacklist 功能，只要资金还在 USDC 形态，发行方就能让该地址无法转出。攻击者把它留着，可能是来不及兑换或在等待流动性。请求要尽快：附上攻击交易哈希、攻击者地址、从受害地址到该地址的完整追踪链路、受害方身份与联系人，最好由受害项目方、交易所或执法机构通过发行方公布的渠道提交。</p>'],
  ['（算一算）一笔资金被拆成 4 份，各 25 万美元：A 份留在 USDT；B 份经 DEX 换成 ETH 后进入交易所；C 份经桥到另一条链（只能按金额时间匹配，置信度 0.7）后进入交易所；D 份进入混币器。假设 A、B 份所在机构都配合，C 份所在交易所要求置信度至少 0.8 才冻结。最多能冻结多少？', '<p>A 份：发行方可冻结，25 万。B 份：DEX 兑换高置信度，到交易所后可冻结，25 万。C 份：整体置信度不超过 0.7，低于 0.8 的门槛，需要先补强证据（例如桥的消息 ID 或交易所内部记录），否则冻结不了。D 份：混币后追踪中断。最多冻结 <strong>50 万美元</strong>；补强 C 份证据后可达 75 万。</p>']
])}
${checklist([
  '能说出三条经典聚类启发式的逻辑、适用模型和常见误判。',
  '能解释资金穿过 DEX、跨链桥、跨链兑换、混币器、交易所时分别用什么证据继续追。',
  '能为一条多跳路径逐跳标置信度，并算出整体置信度。',
  '能列出至少四类冻结方及其机制，并说明为什么窗口以小时计。',
  '能用 Etherscan 独立追踪一段公开攻击路径，写出带证据的追踪表。',
  '能说出链上取证的隐私与法律边界。'
])}
${terms([
  ['资金追踪', 'Fund tracing', '沿链上转账逐跳确定资金去向的分析。'],
  ['地址聚类', 'Address clustering', '根据行为规律推断多个地址属于同一控制者。'],
  ['共同输入所有权启发式', 'Common-input-ownership heuristic', 'UTXO 交易的多个输入通常属于同一控制者的假设。'],
  ['找零识别', 'Change detection', '在 UTXO 交易的输出中识别出付给自己的找零输出。'],
  ['充值地址复用启发式', 'Deposit-address reuse heuristic', '多个地址向同一交易所充值地址转账时，推断它们属于同一用户。'],
  ['污点分析', 'Taint analysis', '计算混合后的资金中有多少来自可疑来源的方法，口径有 poison、haircut、FIFO 等。'],
  ['冻结', 'Freeze / Blacklist', '有权限的一方让地址或账户中的资产不能再移动。'],
  ['混币器', 'Mixer', '把多人的资金按固定面额混合后再取出，切断链上存取关联的服务。']
])}
` });
})();
