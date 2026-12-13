/* ---------- M25 数据、风控与研究 · 链上数据：M25.1 链上数据分析师（分析工程师） ---------- */
(() => {
CUR = 'm25-1';
roleGuide({ id: 'm25-1', role: '链上数据分析师（分析工程师）', nav: '链上数据分析师（分析工程师）', title: 'M25.1 链上数据分析师（分析工程师）：面试指导', desc: '手写 DuneSQL 解码日志、首跳去重与周留存、协议收入口径与对账、刷量过滤、新协议并表、指标分层与口径变更；15 道高频题',
  alias: ['Onchain Data Analyst', 'Onchain Analytics Engineer', 'Blockchain Data Wizard', 'Trading &amp; Onchain Data Analyst', 'On-Chain Data Analytics Engineer', '链上分析工程师', 'Web3 数据分析师'],
  week: ['读一个新协议的合约和事件，写出“哪个事件代表钱从哪到哪”的映射。', '写或改 2–3 个 SQL / dbt 模型，补测试，提交评审。', '处理一张数据问题工单：客户说某协议收入和 DefiLlama 对不上，追到具体区块和交易。', '更新方法论文档，写清口径改了什么、从哪天起生效。', '帮销售或研究同事临时取数，顺手把高频问题做成看板。'],
  not: '不搭数据管道：实时摄取、重组回滚、ClickHouse 表设计和回填是 <a href="#m25-2">M25.2 链上数据工程师</a>；给钱包、DEX、浏览器写实时解析服务和数据 API 是 <a href="#m18-6">M18.6 链上数据开发工程师</a>；RPC 服务商对外卖的历史查询和流式 API 是 <a href="#m22-9">M22.9 链上数据平台后端工程师（索引与流式 API）</a>。本岗的产出是指标、模型和看板，用的是别人建好的原始表。不追踪被盗资金、不写调查报告，那是 <a href="#m25-10">M25.10 区块链调查分析师</a>；不写研报和投资观点，那是 <a href="#m25-14">M25.14 研究分析师（行业研究员）</a>（Allium 的 Research Analyst 属于那边）。和 <a href="#m25-3">M25.3 增长数据分析师（交易所）</a>最容易混：后者分析站内用户和营销漏斗，很少碰链上日志。',
  duties: [
    ['Token Terminal：读合约、写 SQL，把解码后的事件变成标准化财务指标', '给一个借贷协议列出利息相关事件和储备因子，算 Fees、Supply-side fees、Revenue，并和外部数据源对账', '带回家作业：分析一个真实协议的链上机制，做短讲解；面试官逐个数字追问来源', '一份协议收入拆解，每一项对应合约事件和表；本篇“借贷协议收入口径”题的作答'],
    ['Token Terminal：在四层管道里建 dbt 模型；建跨 100 多条链的标准化交易表、价格源和代币转账抽象', '写分层模型：原始 → 解码 → 标准化 → 指标；每个模型配唯一键、非空测试', '现场 SQL：解码日志、首跳去重、周留存；追问唯一键怎么选', '一个带测试的 dbt 小项目；本篇实操题 1 的作答'],
    ['Allium：逆向新 DeFi 协议，抽出关键数据，写成 <code>dex.trades</code>、<code>lending.liquidations</code> 这类统一模型', '对一个没被收录的 DEX，从 <code>logs</code> 按 topic0 手工解码，并到统一交易表里；抽几笔和区块浏览器核对', '给一个陌生合约地址，让你说出要解哪些事件、怎么和已有表对齐', '一个 Spellbook PR 或同类开源模型贡献（<a href="#m12-4">M12.4</a>）'],
    ['Allium：设计可用的指标（成交量、费用、TVL、活跃用户），过滤刷量、机器人和女巫', '给成交量加刷量过滤：自成交、同一出资人的地址簇、只活跃一天的地址；写出过滤前后的差值', '给一个“日活暴涨 3 倍”的现场，问你怎么判断是不是刷量', '本篇实操题 2 的作答；看板上的口径说明和修正记录'],
    ['Symbiotic：分析链上交易行为，建地址级 PnL、费用、无常损失模型；合并 DEX 与 CEX 数据看执行质量', '按地址算持仓成本和已实现 PnL；把 DEX 成交价和 CEX 中间价对齐，算滑点', '问 LP 的无常损失怎么从事件里算；JD 写明要求“Dune 重度用户”', '一个公开 Dune 看板：某池子 LP 的 PnL 分布（<a href="#m05-2">M05.2</a>）'],
  ],
  lv: ['初级 / 中级（Token Terminal 要 2 年以上生产 SQL）：现场 SQL 不出错，懂协议怎么赚钱，能读合约事件，带回家作业的每个数字讲得清来源。', '资深：多考方法论设计（一个指标跨 100 条链怎么统一）、数据质量体系、给客户解释口径差异，以及新链接入时先建哪几张表。'],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 20–30 分钟', '动机、做过的最难的数据问题、时区和语言；有的公司要求投递时附一段“最难数据问题”的说明', '只会说“熟悉 SQL”，讲不出一个具体的数据问题和它的影响'],
    ['带回家作业（take-home）', '3–7 天，常见要求 4–8 小时的工作量', '分析一个真实协议：自己选口径、写查询、做看板或短报告', '直接抄 Spellbook 数字不核对；没写口径；结论和数字对不上'],
    ['作业讲解', '视频 45–60 分钟', '讲你的方法和结论，面试官现场追问每个数字怎么来的', '被问“这个数为什么和 DefiLlama 不一样”时答不上来'],
    ['现场 SQL', '共享编辑器 45–60 分钟', '1–3 道 SQL：解码、去重、窗口函数、留存；有时加一道“这个数哪里错了”的排查题', '写完不验证；地址加引号；金额精度错；JOIN 键不唯一导致放大'],
    ['团队负责人 / 文化面', '30–45 分钟', '给非技术同事解释口径、处理口径争议、远程协作', '把口径争议说成“业务不懂数据”，没有沟通和文档的做法'],
  ],
  roundsNote: '<p>Token Terminal 在招聘页公开了流程：初筛 → 带回家分析一个真实协议并准备短讲解 → 讲解面 → 现场 SQL。Glassdoor 上 Nansen 的面经也多是“初筛 → 负责人面 → 带回家作业（约一周）→ 讲解与现场编码”。这个岗位的分水岭在作业讲解：面试官会挑一个数字一路追问到事件和表。各公司的具体题目没有可靠公开来源，下面写的是 JD 和面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '原始、解码、精选三层表；手工解码 USDC Transfer，随机挑 3 笔和区块浏览器核对', ['m04-10', 'm12-4']],
      ['第 3–4 天', '四类指标：日活、成交量（首跳去重）、周留存（全历史首见）、持有集中度；每个查询写口径注释', ['m12-4']],
      ['第 5–6 天', '协议收入口径：AMM 手续费、借贷利息、质押奖励；拆一个借贷协议的 Fees / Supply-side / Revenue，并和外部数据源对账', ['m05-2', 'm05-3', 'm05-4']],
      ['第 7–8 天', '刷量与女巫：资金来源聚类，写出本页实操题 2；想清规则会误伤谁', ['m05-10', 'm12-5']],
      ['第 9–11 天', '从 <code>logs</code> 手工解码一个未收录协议，按分层写成模型，加唯一键和条数对账测试', ['m12-4', 'm04-10', 'm02-11']],
      ['第 12–14 天', '做一份迷你 take-home：选一个协议写 5 个查询 + 一页结论；按本页 15 题和模拟面试自问自答', ['m05-8', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '链与交易基础：交易、日志、内部调用；ERC-20 事件；用 SQL 复现区块浏览器上的一笔交易', ['m01-4', 'm02-5', 'm04-10', 'm12-4']],
      ['第 2 周', 'DeFi 机制与收入口径：稳定币、AMM、借贷、LST；对每个协议列出“哪个事件代表钱从哪到哪”', ['m05-1', 'm05-2', 'm05-3', 'm05-4']],
      ['第 3 周', '口径与反作弊：首跳去重、左截断、TVL 重复计算、刷量和女巫；地址不等于用户', ['m05-10', 'm12-5', 'm05-8']],
      ['第 4 周（前半）', '模型与质量：分层、唯一键、测试；代理升级和新合约的并表；口径变更流程', ['m04-10', 'm02-11', 'm12-4']],
      ['第 4 周（后半）', '完成一个公开看板 + 研究短文作为作品，按本页 15 题和模拟面试各过两遍', ['m05-8', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 链上 SQL ---------- */
    { sub: '链上 SQL', q: 'Dune 上的原始表、解码表和精选表（Spellbook）有什么区别？各自什么时候用？', lv: '初', type: '八股',
      pts: ['原始表：<code>ethereum.transactions</code>、<code>ethereum.logs</code>、<code>ethereum.traces</code>，直接从节点数据整理，最接近事实，但字段是十六进制。', '解码表：按合约提交的 ABI 把日志解析成字段，例如 <code>erc20_ethereum.evt_Transfer</code>。合约没提交 ABI 就没有解码表。', '精选表：Spellbook 用 dbt 模型生成的跨协议统一口径表，例如 <code>dex.trades</code>、<code>tokens.transfers</code>、<code>prices.usd</code>。好用，但每一列都是模型算出来的。', '延迟：原始数据在出块后几分钟内到达，精选表按小时刷新。所以 Dune 适合研究和复盘，不适合充值入账和实时风控。'],
      fu: ['一个新 DEX 没被 Spellbook 收录、也没提交 ABI，怎么统计它的成交量？（见本篇“新 DEX 并表”题。）', '重要结论为什么要回原始表复核？'],
      trap: '把精选表当事实直接引用。精选表是模型计算结果，可能有口径差异或 bug，关键数字要用原始表或区块浏览器抽样核对。', ref: ['m12-4', 'm04-10'] },
    { sub: '链上 SQL', q: '一条 ERC-20 Transfer 日志里，topic0、topic1、topic2 和 data 分别装的是什么？', lv: '初', type: '八股',
      pts: ['topic0 是事件签名的 keccak256：<code>keccak256("Transfer(address,address,uint256)")</code> = <code>0xddf252ad…b3ef</code>，用来识别这是哪种事件。', 'from 和 to 带 <code>indexed</code>，分别放在 topic1、topic2；value 不带 indexed，放在 data 里。', '每个 topic 固定 32 字节，地址只有 20 字节，左边补了 12 字节的 0，所以要取后 20 字节。', 'value 是整数，要按代币的 decimals 换算：USDC 是 6 位，WETH 是 18 位。'],
      fu: ['为什么 indexed 参数适合做过滤？（节点和索引可以直接按 topic 过滤日志，不用解析 data。）', 'stETH 的 rebase 会发 Transfer 吗？查余额要看什么？（不会；要看 shares。）'],
      trap: '把日志当成余额的唯一来源。日志只是回执里的记录；rebase 代币的余额变化没有 Transfer 事件。', ref: ['m12-4', 'm02-5', 'm05-4'] },
    { sub: '链上 SQL', q: '手写 DuneSQL：从 <code>ethereum.logs</code> 解码 USDC 的 Transfer，统计最近 7 天每天的转账笔数、去重发送地址数和总金额。', lv: '中', type: '手写代码',
      pts: ['过滤：<code>contract_address = 0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48</code>，<code>topic0 = 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</code>，<code>block_time &gt; now() - interval &#39;7&#39; day</code>。', '解码：<code>varbinary_substring(topic1, 13, 20) AS sender</code>；金额 <code>CAST(varbinary_to_uint256(data) AS double) / 1e6</code>（USDC 是 6 位小数）。', '汇总：<code>SELECT date_trunc(&#39;day&#39;, block_time) AS day, count(*) AS n, count(DISTINCT varbinary_substring(topic1, 13, 20)) AS senders, sum(…) AS amount FROM … GROUP BY 1 ORDER BY 1</code>。', '三处和普通 SQL 不同：地址是 varbinary，写不带引号的 0x 字面量；<code>"from"</code>、<code>"to"</code> 作列名要加双引号；先按时间分区列过滤，否则扫全历史。', '写完随机挑 3 笔，复制 tx_hash 到 Etherscan 核对金额和地址；再用 <code>tokens.transfers</code> 算一遍对比。'],
      fu: ['为什么是从第 13 个字节开始取？（Trino 下标从 1 开始，前 12 字节是补的 0。）', '和 <code>tokens.transfers</code> 的结果不一致，可能是什么原因？'],
      trap: '把地址写成带引号的字符串 <code>&#39;0xa0b8…&#39;</code>。在 DuneSQL 里这是 varchar，和 varbinary 列匹配不到任何行；另一个常见错误是金额除以 1e18。', ref: 'm12-4' },
    { sub: '链上 SQL', q: '手写 SQL：按“首次交易所在周”算一个 DEX 的周留存（cohort）。这个查询最容易出什么口径问题？', lv: '中', type: '手写代码',
      pts: ['第一步 <code>weekly</code>：<code>SELECT DISTINCT tx_from AS trader, date_trunc(&#39;week&#39;, block_time) AS wk FROM dex.trades WHERE …</code>。', '第二步 <code>first_seen</code>：<code>SELECT trader, min(wk) AS cohort FROM weekly GROUP BY 1</code>。', '第三步：<code>first_seen</code> JOIN <code>weekly</code>，按 <code>cohort</code> 和 <code>date_diff(&#39;week&#39;, cohort, wk) AS week_n</code> 分组，<code>count(DISTINCT trader)</code>。再除以第 0 周人数得到留存率。', '左截断：只取最近 90 天时，第一周的“新用户”混着 90 天前就来过的老用户。严谨做法是在更长的历史里先算首次时间，再筛出首次落在窗口内的地址。'],
      fu: ['刷量地址的留存曲线通常长什么样？（大量地址只活跃一次，第 1 周后断崖。）', '用 tx_from 还是 taker 当用户？'],
      trap: '只在观察窗口里算首次时间，把老用户当新用户，留存被高估。', ref: 'm12-4' },
    { sub: '链上 SQL', q: '手写 SQL：算某代币前 10 大持有地址的占比。结果出来是 72%，能直接说“高度集中”吗？', lv: '中', type: '手写代码',
      pts: ['用转账净流入估算余额：<code>"to"</code> 记正、<code>"from"</code> 记负，<code>UNION ALL</code> 后按地址 <code>sum</code>，排除零地址，保留余额大于 0 的。', '用 <code>row_number() OVER (ORDER BY b DESC)</code> 排名，<code>sum(b) FILTER (WHERE rk &lt;= 10) / sum(b)</code> 得到占比。', '不能直接下结论：前 10 名里常有交易所热钱包、跨链桥托管合约、流动性池、团队锁仓合约，它们不是“巨鲸”。要用地址标签剔除或单独标注。', '算一算（示例）：72% 里交易所 30%、桥 15%、Uniswap 池 8%，剔除后剩 7 个地址合计 19%；剩余流通量 100% − 53% = 47%，19% ÷ 47% ≈ 40.4%。'],
      fu: ['交易所钱包背后也可能是少数大户，怎么处理？', '大持有地址如果是合约，怎么判断它是金库、锁仓还是多签？'],
      trap: '把“前 10 地址占比”当成“前 10 个人占比”。地址不等于实体，合约地址要先识别再算。', ref: ['m12-4', 'm05-8'] },
    /* ---------- 指标口径与刷量 ---------- */
    { sub: '指标口径与刷量', q: '“活跃地址数”能不能当“用户数”？DEX 日活用 tx_from 还是 taker？', lv: '初', type: '八股',
      pts: ['不能。一个人可以有很多地址，机器人和刷量者会批量制造地址；地址数最多是用户数的上限估计。', 'taker 常是路由合约或聚合器，按 taker 去重会把大量用户算成一个地址；常用发起交易的 EOA（<code>tx_from</code>）。', 'tx_from 也有盲区：ERC-4337 智能账户的交易由打包者（bundler）发起，tx_from 是 bundler，会低估日活，这类用户要另查 EntryPoint 的 <code>UserOperationEvent</code>。', '报指标时写清口径：按哪个字段去重、排除了哪些地址、数据截至何时。'],
      fu: ['怎样把多个地址合并成“实体”？（共同出资人、共同输入等聚类启发式，见 <a href="#m12-5">M12.5</a>。）'],
      trap: '只给一个数字不写口径。分析岗面试里，“这个数怎么算的”比数字本身更重要。', ref: ['m12-4', 'm08-8'] },
    { sub: '指标口径与刷量', q: '手写 SQL：<code>dex.trades</code> 里一笔多跳兑换有多行。怎么算“用户成交量”而不重复计数？', lv: '中', type: '手写代码',
      pts: ['<code>dex.trades</code> 一行是一个池子里的一跳；聚合器的整笔兑换在 <code>dex_aggregator.trades</code> 里再记一行。', '按交易只取首跳：<code>WITH t AS (SELECT block_date, amount_usd, row_number() OVER (PARTITION BY blockchain, tx_hash ORDER BY evt_index) AS rn FROM dex.trades WHERE …) SELECT block_date, sum(amount_usd) FROM t WHERE rn = 1 GROUP BY 1</code>。', '算一算（示例）：USDC → WETH → PEPE 两跳、100 万美元。<code>dex.trades</code> 直接求和得 200 万，再加聚合器表得 300 万，用户真实规模是 100 万。', '口径决定对错：“池子总成交量”算 200 万是对的，“用户需求量”算 100 万才对。先定口径，再写 SQL。'],
      fu: ['一笔交易里用户做了两次独立兑换，只取首跳会漏掉什么？', '为什么不能把 <code>dex.trades</code> 和 <code>dex_aggregator.trades</code> 的成交量相加？'],
      trap: '直接 <code>sum(amount_usd)</code> 当用户成交量，或者两张表相加，高估 2–3 倍。', ref: 'm12-4' },
    { sub: '指标口径与刷量', q: '你的看板显示某代币昨天转账额比区块浏览器和别家看板高出几个数量级，最近两小时的数字还在跳。怎么查、怎么修？', lv: '初', type: '场景排障',
      pts: ['先查精度：原始 value 没按 decimals 换算，或者按 18 位换算了 6 位的代币。同一代币不同链的 decimals 可能不同（以太坊 USDT 6 位，BSC 上的 USDT 18 位）。', '再查重复计数：多跳兑换、聚合器表重复、同一笔转账被两张表 JOIN 放大（JOIN 键不唯一）。', '数字在跳：最新区块数据还没到齐，精选表按小时刷新。看板排除最近 1–2 小时，或标注“数据截至”。', '修复后抽样复核 3 笔，和浏览器逐字段对比；在看板上写口径说明和修正记录。'],
      fu: ['JOIN 价格表时怎么避免一笔转账匹配到多条价格？（按分钟或小时截断时间后再 JOIN，保证价格表在该粒度上唯一。）'],
      trap: '先怀疑数据源出错。绝大多数差异是自己的口径、精度或 JOIN 写错了。', ref: ['m12-4', 'm03-4'] },
    { sub: '指标口径与刷量', q: '你给“活跃用户”加了一条刷量过滤规则：同一出资地址给 3 个以上新地址打第一笔 Gas、这些地址只活跃一天，就整簇剔除。这条规则会误伤谁？改了口径以后，历史数据和对外看板怎么处理？', lv: '中', type: '场景排障',
      pts: ['会误伤的出资方：交易所热钱包（大量散户从同一个提币地址收到第一笔 ETH）、跨链桥和法币入金服务、空投或工资分发合约、智能钱包的工厂和 Paymaster（替用户付 Gas）。这些要先用地址标签排除，否则会把真实新用户当成女巫。', '会误伤的行为：只来一次的真实散户本来就多，“只活跃一天”单独用误报很高，要和其他信号叠加：金额和 Gas 设置是否一致、交易时间是否成批、资金最后是否回流到同一地址。', '上线前评估：从命中的簇里随机抽 30–50 个人工复核，估计精确率；再看被剔除的量占多少，剔除比例异常高时先怀疑规则。', '口径变更：规则写进版本化的口径文档；新旧口径并行一段时间，算出差值；按新口径回填全部历史，不要只改“从今天起”，否则曲线在变更日出现断崖。', '对外：看板标注变更日期、原因和影响幅度；已经发出的报告注明“按旧口径”，必要时发更正。'],
      fu: ['业务方说“剔除后日活降了 40%，太难看了，能不能只对新数据生效”，你怎么回？', '没有真值标签时，怎么估计这条规则的漏报？'],
      trap: '不排除交易所和桥这类公共出资地址；或者口径一改只从今天生效，历史不回填，曲线断崖还被当成业务下滑。', ref: ['m05-10', 'm12-5'] },
    /* ---------- 协议指标 ---------- */
    { sub: '协议指标', q: '一个借贷协议的 Fees、Supply-side fees 和 Revenue 分别怎么算、从哪几个事件来？你算出的 Revenue 比 DefiLlama 高 30%，怎么一步步找原因？', lv: '高', type: '场景排障',
      pts: ['口径：Fees = 借款人付出的全部利息（再加闪电贷费等其他用户付费）；Supply-side fees = 付给存款人的部分；Revenue = 留给协议金库的部分，借贷协议里主要是利息 × 储备因子（reserve factor）。代币激励是协议的成本，不是收入。', '事件：利息不是逐笔转账。Compound V2 类的 cToken 每次计息发 <code>AccrueInterest</code>，里面直接带本次累计的利息；Aave V3 类要用 <code>ReserveDataUpdated</code> 里借款指数的变化乘以借款余额估算利息，协议份额可以和 <code>MintedToTreasury</code> 对账；闪电贷费看 <code>FlashLoan</code>。具体字段以协议当前版本的合约为准。', '找差异先对齐范围：同一时间段、同一时区（按 UTC 切天）、同一批链和合约版本；把差异按链、按市场、按天拆开，找出差得最多的那一格。', '常见原因：把清算罚金算进了收入（多数归清算人，只有一部分归协议）；储备因子用的是现在的值，没按历史变更分段；同一份利息用两种方法各算了一遍；价格时点不同；DefiLlama 的适配器口径不同（它的统计代码是开源的，直接读它的逻辑）。', '定位到具体市场和日期后，挑一天从原始事件手算，与两边各对一遍；结论写进方法论文档：差异多少、原因、谁的口径更合理。'],
      fu: ['储备因子在治理提案里改过三次，模型怎么写？', '存款人拿到的利息和借款人付出的利息之差，除了储备因子还有什么？（坏账、利率模型的利用率差异等，要说明你的口径如何处理。）'],
      trap: '直接拿 fees 表求和当 Revenue，或者把代币激励算成收入。面试官会一路追问到事件，答不上来就说明数字不是你自己算的。', ref: ['m05-3', 'm05-8', 'm12-4'] },
    { sub: '协议指标', q: 'TVL 怎么算？为什么同一个协议在不同数据源上的 TVL 能差出一倍？', lv: '中', type: '八股',
      pts: ['定义：协议合约里锁定的资产按市价折算的美元总值。实现上是枚举协议的所有资金合约，读余额（或从事件累加净流入），乘以价格。', '重复计算：用户把 ETH 质押成 stETH，再存进借贷协议、再借出循环（looping），同一份 ETH 会在多个协议的 TVL 里出现；聚合总 TVL 时要去掉“协议存在另一个协议里的资产”。DefiLlama 默认不计借出资金，并把流动性质押等重复部分做成可开关的选项。', '价格来源：长尾代币没有可靠价格，用 DEX 现价容易被操纵；协议自家代币是否计入（不少数据源单独列出）。', '范围差异：是否包含所有链、所有版本的合约；借出的资金算不算；金库里的协议自有资金算不算。', '口径要写在指标旁边，对外比较时用同一数据源。'],
      fu: ['一个协议的 TVL 一天涨了 50%，但净流入几乎为 0，可能是什么原因？（价格上涨或自家代币计价。）'],
      trap: '把各协议 TVL 直接相加得到“行业 TVL”。不去重，循环质押和再存入会被算两遍甚至多遍。', ref: ['m05-4', 'm05-8'] },
    /* ---------- 新协议与模型维护 ---------- */
    { sub: '新协议与模型维护', q: '一个新 DEX 没有解码表，也不在 <code>dex.trades</code> 里。你怎么在一天内把它并进统一的交易表，并证明没有漏算和重算？', lv: '高', type: '系统设计',
      pts: ['读合约：找到工厂合约和池子合约，确认兑换事件的签名（如 <code>Swap(...)</code>），算出 topic0；看它是不是某个已收录 DEX 的分叉，是的话直接复用现成的模型模板。', '找池子：按工厂的创建事件（如 <code>PoolCreated</code> / <code>PairCreated</code>）动态得到池子清单和两种代币，不要手写地址列表，否则新池子会漏。', '解码与映射：从 <code>logs</code> 按池子地址和 topic0 取兑换日志，按 ABI 切出金额字段；搞清符号约定（Uniswap V3 类的金额是有符号整数，正负代表进出池子），映射成统一表的买入代币、卖出代币、数量；按 decimals 换算，JOIN 分钟价格算美元金额。', '证明不漏：按天比较“原始日志里该 topic0 的条数”和“模型输出行数”，应该一一对应；再和协议自己前端或子图（subgraph）公布的成交量对比，差异写清原因。', '证明不重：模型对 <code>(blockchain, tx_hash, evt_index)</code> 加唯一性测试；确认这个 DEX 的成交没有同时被另一个模型（例如被当成聚合器）收录；抽 3–5 笔在区块浏览器逐字段核对。'],
      fu: ['这个 DEX 后来升级，事件签名变了怎么办？（见下一题。）', '池子里有一种代币没有价格，<code>amount_usd</code> 怎么处理？（另一边有价格就用另一边换算，两边都没有就留空，不要硬填。）'],
      trap: '手写几个池子地址就上线；或者只和前端对了总成交量，没做逐日条数对账和唯一性测试。', ref: ['m12-4', 'm05-2', 'm04-10'] },
    { sub: '新协议与模型维护', q: '某协议升级之后，你的看板上它的成交量从第二天起掉到 0，但链上明显还有人在交易。你怎么查、怎么修？', lv: '高', type: '场景排障',
      pts: ['先确认链上事实：在浏览器里找一笔升级后的交易，看日志的 <code>contract_address</code> 和 topic0。', '代理合约（proxy）升级：日志的地址仍是代理地址，但新实现可能改了事件签名或加了字段，topic0 变了；解码表是按旧 ABI 生成的，新事件就“消失”了。修法：提交新 ABI 或在模型里按新 topic0 手工解码，并保留旧版本的解码。', '新版本部署了新合约（新工厂、新池子、新路由）：模型的合约清单没有包含新地址。修法：按工厂的创建事件动态发现池子。', '模型过滤条件写死了版本号或项目名，新版本在精选表里换了 <code>version</code>。', '修复后回填升级以来的数据；加监控：协议级指标单日下降超过阈值就告警，并核对链上原始日志条数。'],
      fu: ['怎么在升级前就知道要改？（订阅协议的治理提案和部署公告，监控代理的 <code>Upgraded</code> 事件。）', '新旧两个事件签名并存的过渡期，模型怎么写才不会重复计数？'],
      trap: '以为代理升级后日志地址变成了新实现合约，去改地址过滤。delegatecall 下日志由代理地址发出，真正变的是事件签名或合约清单。', ref: ['m02-11', 'm12-4'] },
    { sub: '新协议与模型维护', q: '链上指标模型怎么分层（原始、解码、标准化、指标）？指标口径要改时怎么管理？', lv: '中', type: '八股',
      pts: ['原始层：区块、交易、日志、traces 原样保存，只追加，不做业务判断。任何下游结果都能从这一层重放出来。', '解码层：按 ABI 把日志解析成事件表（如 <code>evt_Transfer</code>），金额保留原始整数并带上 decimals。ABI 和合约清单要版本化。', '标准化层：跨协议统一结构的表，如 <code>dex.trades</code>、<code>lending.borrow</code>，每个模型写清一行代表什么、唯一键和排除名单。指标层在它上面算日活、成交量、收入。', '口径变更：口径文档和模型代码一起放进 git，改动走评审；新旧口径并行一段时间并算出差异，按新口径回填历史，在看板上注明变更日期和原因。', '质量检查：模型加唯一性、非空测试，关键数字用原始表或区块浏览器抽样复核，并和外部数据源交叉对账。'],
      fu: ['decimals 换算放在哪一层？为什么原始整数也要留着？', '已经对外公布的月报数字因为口径变更变了，怎么处理和沟通？'],
      trap: '在一个大 SQL 里从原始日志直接算到最终指标，口径散落在各个查询里。口径一改，不同看板上的同一个指标就对不上。', ref: ['m12-4', 'm04-10'] },
    { sub: '新协议与模型维护', q: '设计一套协议运营数据看板：日活、成交量、留存、收入，既给团队复盘，也要对外公开。', lv: '中', type: '系统设计',
      pts: ['先定口径文档：活跃用户按哪个字段去重、成交量算池子还是用户、排除哪些地址（机器人、协议自有合约）、收入和激励怎么分开。', '数据源：研究和公开看板用 Dune、Allium 这类数据平台（原始表 + 精选表，自己解码新合约）；分钟级以内的数据或要驱动业务时，交给数据工程团队的自建管道，分析师只定口径和验收。', '一致性：关键指标定期用原始表或区块浏览器抽样复核；和 DefiLlama、Token Terminal 等外部数据源交叉对账，差异超阈值就告警。', '延迟：看板排除最近 1–2 小时或标注“数据截至”；Spellbook 模型或口径变化时在看板上注明。', '监控：查询失败、刷新延迟、指标突变（例如日活单日翻倍）自动提醒人工检查是否刷量或口径出错。'],
      fu: ['为什么 Dune 不能用来做充值入账或实时风控？', '对外公开的数字后来发现算错了，怎么处理？'],
      trap: '先写 SQL 后定口径，或者不复核就发布。decimals 用错（6 位和 18 位搞混）就差 10<sup>12</sup> 倍。', ref: ['m12-4', 'm04-10'] },
  ],
  hands: [
    { t: 'Take-home 核心：成交量去重 + 周留存（SQL）', time: '40 分钟',
      prompt: '<p>给你一张 <code>dex_trades</code> 表，每行是一个池子里的一次兑换（一跳）：<code>tx_hash, evt_index, block_time, tx_from, amount_usd</code>。写两个查询：</p><ul><li>2026 年 11 月起每天的活跃交易地址数、<strong>用户成交量</strong>（一笔交易只算首跳）和池子成交量。</li><li>按“首次交易所在周”的周留存，只统计首次交易落在 11 月及以后的新用户；老用户不能混进新 cohort。</li><li>验收数据：<code>0xb1</code> 是两跳兑换（各记 1,000 美元），<code>0xold</code> 在 10 月 26 日就交易过、11 月 3 日又来。11 月 2 日应输出用户成交量 1,200、池子成交量 2,200；<code>0xold</code> 不出现在任何 11 月的 cohort 里。</li></ul><p>面试一般用 DuneSQL（Trino）或 BigQuery；下面的参考解用 SQLite 语法写并实际跑过，函数差异在讲解里列出。</p>',
      ans: () => `<p>思路：成交量先按 <code>tx_hash</code> 编号，只对首跳求和；留存先在<strong>全历史</strong>里算每个地址的首次周，再筛选窗口内的 cohort，避免左截断。</p>${code('sql', `
-- 1) 每日：活跃地址、用户成交量（首跳）、池子成交量（全部跳）
WITH first_hop AS (
  SELECT *, row_number() OVER (PARTITION BY tx_hash ORDER BY evt_index) AS rn
  FROM dex_trades
)
SELECT date(block_time) AS day,
       count(DISTINCT tx_from) AS traders,
       sum(amount_usd) FILTER (WHERE rn = 1) AS user_volume_usd,
       sum(amount_usd) AS pool_volume_usd
FROM first_hop
WHERE block_time >= '2026-11-01'
GROUP BY 1 ORDER BY 1;

-- 2) 周留存：首次周在全历史里算，再只看窗口内的新 cohort
WITH weekly AS (
  SELECT DISTINCT tx_from AS trader,
         date(block_time, 'weekday 0', '-6 days') AS wk   -- 所在周的周一
  FROM dex_trades
),
first_seen AS (SELECT trader, min(wk) AS cohort FROM weekly GROUP BY 1),
cohorts AS (SELECT * FROM first_seen WHERE cohort >= '2026-11-01'),
counts AS (
  SELECT c.cohort,
         CAST((julianday(w.wk) - julianday(c.cohort)) / 7 AS INT) AS week_n,
         count(DISTINCT w.trader) AS traders
  FROM cohorts c JOIN weekly w ON w.trader = c.trader
  GROUP BY 1, 2
)
SELECT cohort, week_n, traders,
       round(1.0 * traders / first_value(traders) OVER (PARTITION BY cohort ORDER BY week_n), 2) AS retention
FROM counts
ORDER BY cohort, week_n;
`)}<p>验收数据的输出（SQLite 3.45 实测）：11 月 2 日 traders 2、user_volume_usd 1,200、pool_volume_usd 2,200；11 月 3 日只有 <code>0xold</code>，成交量 300，但它不属于任何新 cohort。留存：11 月 2 日那周 2 人（alice、bob），第 1 周、第 2 周各留 1 人，留存 0.5；11 月 9 日那周 1 人（carol），第 1 周仍活跃，留存 1.0。</p><p>换到 DuneSQL：周一用 <code>date_trunc(&#39;week&#39;, block_time)</code>，周差用 <code>date_diff(&#39;week&#39;, cohort, wk)</code>，<code>dex.trades</code> 还要加 <code>blockchain</code> 和 <code>block_date</code> 过滤分区；分区键也要加进 <code>PARTITION BY blockchain, tx_hash</code>。</p><p>讲解时主动说出的局限：一笔交易里用户做了两次独立兑换，只取首跳会少算；聚合器的整笔记录在另一张表，不要相加；ERC-4337 用户的 <code>tx_from</code> 是打包者，要另行处理。</p>`,
      rubric: ['正确性：用户成交量按交易去重，池子成交量不去重，两者都给并说明各自用途。', '留存口径：首次时间在全历史里算，老用户不混进新 cohort；留存率的分母是第 0 周人数。', 'SQL 质量：用 CTE 分步，窗口函数用对；先过滤时间再聚合。', '验证：用给定数据手算预期结果并和输出核对，而不是只说“跑通了”。', '能说出至少两个口径局限，以及换到 DuneSQL 时要改的地方。'] },
    { t: '刷量识别：找出由同一地址出资的新地址簇（SQL）', time: '25 分钟',
      prompt: '<p>表：<code>eth_transfers(block_time, "from", "to", value_eth)</code>、<code>trades(block_time, tx_from, amount_usd)</code>、<code>labels(address, category)</code>。找出“同一个出资地址给 3 个及以上新地址打了第一笔 ETH，这些地址随后都去交易”的簇，并统计其中 24 小时内就交易的数量。交易所和跨链桥出资的地址要排除，否则会误伤散户。</p>',
      ans: () => `<p>思路：每个地址只看收到的<strong>第一笔</strong> ETH 来自谁（后来别人再给它转钱不改变出资人），关联它的首次交易时间，按出资人分组。</p>${code('sql', `
WITH first_fund AS (          -- 每个地址收到的第一笔 ETH 来自谁
  SELECT "to" AS addr, "from" AS funder, block_time AS funded_at
  FROM (SELECT *, row_number() OVER (PARTITION BY "to" ORDER BY block_time) AS rn
        FROM eth_transfers)
  WHERE rn = 1
),
first_trade AS (SELECT tx_from AS addr, min(block_time) AS traded_at FROM trades GROUP BY 1),
funded_traders AS (
  SELECT f.funder, f.addr,
         (julianday(t.traded_at) - julianday(f.funded_at)) * 24 AS hours_to_trade
  FROM first_fund f JOIN first_trade t ON t.addr = f.addr
  WHERE f.funder NOT IN (SELECT address FROM labels WHERE category IN ('cex', 'bridge'))
)
SELECT funder,
       count(*) AS funded_traders,
       sum(hours_to_trade <= 24) AS traded_within_24h,
       group_concat(addr) AS members
FROM funded_traders
GROUP BY funder
HAVING count(*) >= 3
ORDER BY funded_traders DESC;
`)}<p>用一组测试数据在 SQLite 3.45 里跑过：<code>0xboss</code> 给 4 个新地址各打 0.01 ETH，其中 3 个在 10 分钟内交易、1 个两天后交易，输出 <code>0xboss | 4 | 3</code>；交易所地址 <code>0xcex</code> 出资的 4 个散户被标签排除；另一个地址后来给 <code>0xu1</code> 转的钱不改变 <code>0xu1</code> 的出资人。</p><p>这只是一个信号，不是结论：还要叠加金额和 Gas 设置是否一致、交易时间是否成批、资金最后是否回流到同一地址。报告里写“疑似”，给出证据强弱。</p>`,
      rubric: ['只取第一笔入金作为出资人，并解释为什么。', '排除交易所和桥等公共出资地址，说清不排除的后果。', '阈值（3 个地址、24 小时）写成参数并说明怎么定，能讲误报和漏报。', '把结果当信号而不是定论，能补充至少两个佐证维度。'] },
  ],
  proj: {
    best: [
      ['一个协议的公开 Dune 看板：日活、用户成交量、留存、收入拆解', '你会定口径、会去重，数字能复现', ['m12-4', 'm05-8']],
      ['从 <code>logs</code> 手工解码一个未收录协议，写成 dbt 风格的模型并提交 Spellbook PR（或同等的开源模型）', '你能读合约、写可维护的模型，不只会查现成的表', ['m12-4', 'm04-10']],
      ['一份借贷协议收入拆解：Fees、Supply-side、Revenue 对应的事件和表，与外部数据源对账', '你懂协议怎么赚钱，能解释和别家数字的差异', ['m05-3', 'm05-8']],
      ['一篇研究短文：例如“某次空投的女巫比例”或“某 DEX 的真实用户成交量”', '你能把数据变成结论，并说清证据强弱', ['m05-10', 'm12-5']],
    ],
    resume: '<ul><li>为某 DEX 搭建公开 Dune 看板（12 个查询）：按交易首跳去重成交量，修正后比直接求和低 38%；留存按全历史首见计算，修正左截断带来的新用户高估；每个查询附口径说明，抽样 30 笔与区块浏览器核对一致（数字以你自己的实测为准）。</li><li>从原始日志解码一个未收录的借贷协议，拆出 Fees、Supply-side fees、Revenue 三项，与 DefiLlama 月度数字的差异控制在 5% 以内并写明原因（同上，以你自己的结果为准）。</li></ul>',
    avoid: [
      '只写“熟练使用 Dune、SQL”，没有一个看板链接或查询链接。',
      '看板数字不写口径，面试官一问“这个日活按什么去重”就答不上来。',
      'Fork 别人的看板改个标题当作品，讲解时说不出每一步为什么这么写。',
      '把 Spellbook 精选表的结果当事实写进研究结论，从没回原始表核对过。',
    ]
  },
  mock: { scene: 'Take-home 讲解 + 现场 SQL · 60 分钟 · 链上数据团队', turns: [
    ['面', '你的作业里写这个借贷协议上个月收入 420 万美元。这个数怎么算的？'],
    ['差', '我用了 Spellbook 里的 fees 表，按月求和得到的。', '没有自己的口径，也说不清 fees 和 revenue 的区别。面试官会接着问“这张表怎么算的”，答不上来就失分。'],
    ['好', '我把“收入”定义成进入协议金库的部分，也就是借款利息乘以储备因子。利息不是逐笔事件，我用每个市场的借款指数在每天首尾的变化，乘以当天借款余额算利息，再按当时的储备因子分出协议份额，按天折算美元。总利息约 3,100 万，留给协议的是 420 万。我和 Token Terminal 的数字对了一下，差 4%，主要是我没算清算罚金里归协议的部分。', '先给定义，再讲事件和计算方法，最后主动对账并解释差异。数据岗最看重这个顺序。'],
    ['面', '你的日活图在 3 月有一个尖峰，比平时高 5 倍，你在报告里没提。'],
    ['差', '那应该是有活动吧，市场比较热。', '没核查就归因。面试官要的是你发现异常后的排查动作。'],
    ['好', '我当时看到了，但没写进报告，这是我的疏漏。我会先看那天新增地址的第一笔 Gas 来自哪里，剔除交易所热钱包后，如果大量地址由少数几个地址出资、只交易一次、金额和 Gas 设置一致，就是刷量；再查那天是否有积分活动或空投快照。结论写进报告，看板上加标注。', '承认疏漏，马上给出具体的排查步骤和证据，比硬找理由好得多。'],
    ['面', '好，现场写一道：算这个协议每天的用户成交量，<code>dex.trades</code> 里多跳兑换有多行。'],
    ['好', '我先按 <code>blockchain, tx_hash</code> 分区、按 <code>evt_index</code> 排序编号，只对编号 1 的行求和；同时给出不去重的池子成交量，因为它们回答不同的问题。过滤条件先写 <code>block_date</code>，避免扫全表。写完我挑两笔多跳交易在浏览器里核对。', '边写边讲口径和性能，还主动提出验证方法。'],
    ['面', '假如这个协议下周上线 V2，新池子由新工厂部署，你的看板要做什么？'],
    ['差', '等 Spellbook 收录了再说。', '把模型维护完全交给别人，数字会在上线当天断崖，而你是最后一个知道的。'],
    ['好', '先读 V2 的工厂和池子合约，确认兑换事件签名有没有变；按新工厂的创建事件动态发现池子，V1、V2 用同一个唯一键并进一张表，加一列 version。上线当天对比原始日志条数和模型行数，再加一条“协议成交量单日下降超过 50% 就告警”的监控。', '提前准备、动态发现、条数对账和监控都说到了。'],
    ['面', '最后一个问题：如果业务方坚持要用“地址数”当“用户数”对外宣传，你怎么办？'],
    ['好', '我会把两个数都给出来：地址数和剔除机器人、合约后的估计用户数，写清口径和局限，让对方选择，并在对外文案里写“活跃地址”而不是“用户”。数据岗的责任是让数字的含义不被误读。', '既不硬顶，也不放弃原则，用口径说明解决分歧。'],
  ] },
  ask: [
    '团队的数据栈是什么？用 Dune、Allium 这类平台，还是有自建仓库？——判断你入职后主要写 SQL 还是也要维护模型。',
    '指标口径由谁定、写在哪里？口径变更怎么评审？——看数据治理是否成熟。',
    '最近一次对外数字出错是什么时候、怎么处理的？——看团队对数据质量的态度。',
    '这个岗位的产出主要给谁用：外部客户、研究员、协议团队，还是销售？——决定你的日常节奏和沟通对象。',
    '团队怎么用 LLM 写 SQL 或做分析？结果谁来复核？——了解工作方式和风险控制。',
  ],
  red: [
    '岗位实际是“给项目方刷数据、做漂亮看板”，要求你按指定结论凑口径。',
    '带回家作业要求分析对方正在做的真实业务并交付完整看板，工作量明显超过一周：可能在白嫖分析。',
    '说不清数据从哪来，也没有任何对账或复核流程：出错的责任会落在你身上。',
    '面试中要求你下载对方提供的“数据工具”在自己电脑上运行，或连接钱包签名：典型求职诈骗手法。',
  ],
  check: [
    '能说出原始表、解码表、精选表的区别，以及各自的延迟和风险。',
    '能不看资料从 <code>ethereum.logs</code> 手工解码一条 ERC-20 Transfer，并说出地址为什么从第 13 字节取。',
    '能写出按首跳去重的用户成交量和按全历史首见的周留存。',
    '能说出借贷协议 Fees、Supply-side fees、Revenue 的区别，以及各从哪些事件算。',
    '能列出至少 4 个让链上数字算错的原因：精度、重复计数、JOIN 放大、数据延迟、左截断、地址不等于用户。',
    '能讲清一条刷量过滤规则会误伤谁，以及口径变更后历史数据怎么回填。',
    '能说出把一个新 DEX 并进统一交易表的步骤，以及怎么证明不漏不重。',
    '能解释代理升级后指标“掉到 0”的两种常见原因。',
    '能用一个带口径的数字介绍自己的作品，并当场说出怎么复核。',
  ],
  sources: [
    ['Token Terminal：Onchain Analytics Engineer（含招聘流程）', 'https://tokenterminal.com/careers/onchain-analytics-engineer'],
    ['Allium：Blockchain Data Wizard, Analyst or Scientist', 'https://jobs.ashbyhq.com/allium/6ad02951-721e-48a6-8a95-95a9139393a9'],
    ['Symbiotic：Trading &amp; Onchain Data Analyst', 'https://web3.career/trading-onchain-data-analyst-symbiotic/145764'],
    ['Glassdoor：Nansen 面试评价', 'https://www.glassdoor.com/Interview/Nansen-ai-Interview-Questions-E5659934.htm'],
    ['Dune 文档：数据目录与 DuneSQL', 'https://docs.dune.com/data-catalog/overview'],
    ['SixdegreeLab：Mastering Onchain Analytics（中英文教程）', 'https://github.com/SixdegreeLab/MasteringChainAnalytics'],
  ]
});
})();
