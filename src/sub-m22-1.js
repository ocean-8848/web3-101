/* ---------- M22 数据与研究（1/3）：M22.1 链上数据分析与数据工程 ---------- */
(() => {
CUR = 'm22-1';
roleGuide({ id: 'm22-1', role: '链上数据分析与数据工程', nav: '链上数据分析与数据工程', title: 'M22.1 链上数据分析与数据工程：面试指导', desc: '手写 DuneSQL 解码日志、定指标口径、识别刷量与重复计数、设计带重组处理的数据管道和 dbt 增量模型；18 道高频题',
  jd: [
    ['2 年以上生产级 SQL（DuneSQL / BigQuery / Snowflake），熟悉窗口函数', '现场 SQL：解码一条日志、算日活和成交量、写周留存；追问 JOIN 放大、左截断、按分区列过滤', '公开的 Dune 看板，每个查询顶部写清口径；能当场改出一个变体'],
    ['懂协议怎么赚钱：交易手续费、借款利息、质押奖励', '问 Fees、Revenue、Supply-side fees 的区别；给一个借贷协议，问它的收入从哪来、怎么从事件里算出来', '一份协议收入拆解：每一项对应哪个合约事件、哪张表，和 Token Terminal 或 DefiLlama 的数字对账'],
    ['能读合约，解释事件和资金流向', '给一笔交易哈希，让你在浏览器里讲清日志、内部调用和余额变化；问代理升级后事件为什么“消失”', '对一个没被 Spellbook 收录的协议，从 <code>logs</code> 手工解码并写成模型'],
    ['数据质量负责到底：口径、去重、精度、对账', '给一个“数字比别家高几个数量级”或“日活暴涨 3 倍”的现场，问你怎么查', '看板上的口径说明和修正记录；一次你发现并修好的数据 bug'],
    ['dbt、Airflow，数据建模（分层、增量、测试）', '问增量模型怎么处理晚到数据和重组；唯一键怎么选；模型测试写什么', '一个带 <code>unique</code> / <code>not_null</code> 测试和增量回看窗口的 dbt 项目'],
    ['数据工程岗：Kafka、Flink / Spark、ClickHouse，实时与离线管道', '系统设计：从节点到仓库的管道，重组回滚、幂等写入、回填；ClickHouse 表的排序键和去重', '自建索引器 + 列式仓库的小项目，附延迟、条数对账和一次重组演练的记录'],
    ['多链经验：EVM、Solana、比特币', '问 Solana 的代币账户、比特币的 UTXO 对“用户数”和“余额”口径的影响', '同一个指标在两条不同模型的链上各算一遍，写出口径差异'],
    ['加分：LLM 与 Text2SQL、RAG（2026 年大厂 JD 常见）', '问你怎么让模型写的 SQL 可信：表元数据、口径文档、结果抽样复核', '一个给 Agent 用的“口径文档 + 表说明”，以及你用它复核模型输出的例子'],
  ],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 20–30 分钟', '动机、做过的最难的数据问题、时区和语言；有的公司要求投递时附一段“最难数据问题”的说明', '只会说“熟悉 SQL”，讲不出一个具体的数据问题和它的影响'],
    ['带回家作业（take-home）', '3–7 天，常见要求 4–8 小时的工作量', '分析一个真实协议：自己选口径、写查询、做看板或短报告', '直接抄 Spellbook 数字不核对；没写口径；结论和数字对不上'],
    ['作业讲解', '视频 45–60 分钟', '讲你的方法和结论，面试官现场追问每个数字怎么来的', '被问“这个数为什么和 DefiLlama 不一样”时答不上来'],
    ['现场 SQL / 编码', '共享编辑器 45–60 分钟', '1–3 道 SQL：解码、去重、窗口函数；数据工程岗加 Python 或 Go 编码', '写完不验证；地址加引号；金额精度错；JOIN 键不唯一导致放大'],
    ['系统设计（数据工程岗）', '60 分钟', '实时管道、重组、幂等、回填、仓库表设计、成本', '只画组件图，不讲重组怎么回滚、唯一键是什么'],
    ['团队负责人 / 文化面', '30–45 分钟', '跨团队沟通、给非技术同事解释口径、远程协作', '把口径争议说成“业务不懂数据”，没有沟通和文档的做法'],
  ],
  roundsNote: '<p>Token Terminal 在招聘页公开了流程：初筛 → 带回家分析一个真实协议并准备短讲解 → 讲解面 → 现场 SQL。Glassdoor 上 Nansen 的面经也多是“初筛 → 负责人面 → 带回家作业（约一周）→ 讲解与现场编码”。交易所和大平台的数据工程岗（OKX、Coinbase）更接近普通后端：在线编码 + 系统设计 + 项目深挖。各公司的具体题目没有可靠公开来源，下面写的是 JD 和面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '原始、解码、精选三层表；手工解码 USDC Transfer，随机挑 3 笔和区块浏览器核对', ['m04-10', 'm12-4']],
      ['第 3–4 天', '四类指标：日活、成交量（首跳去重）、周留存（全历史首见）、持有集中度；每个查询写口径注释', ['m12-4']],
      ['第 5–6 天', '协议收入口径：AMM 手续费、借贷利息、质押奖励；Fees / Revenue / Supply-side 拆一个协议', ['m05-2', 'm05-3', 'm05-4']],
      ['第 7–8 天', '刷量、女巫与稳定币“真实支付量”：资金来源聚类、经济质量指标', ['m05-10', 'm12-5', 'm05-1']],
      ['第 9–11 天', '数据工程：分层、dbt 增量、重组与幂等、ClickHouse 表设计；画一张管道图', ['m01-8', 'm04-10']],
      ['第 12–14 天', '做一份迷你 take-home：选一个协议写 5 个查询 + 一页结论；按本页模拟面试自问自答', ['m05-8', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '链与交易基础：交易、日志、内部调用；ERC-20 事件；用 SQL 复现区块浏览器上的一笔交易', ['m01-4', 'm02-5', 'm04-10', 'm12-4']],
      ['第 2 周', 'DeFi 机制与收入口径：稳定币、AMM、借贷、LST；对每个协议列出“哪个事件代表钱从哪到哪”', ['m05-1', 'm05-2', 'm05-3', 'm05-4']],
      ['第 3 周', '口径与反作弊：刷量、女巫、地址聚类；多链差异（比特币 UTXO、Solana 账户模型）', ['m05-10', 'm12-5', 'm06-1', 'm06-6']],
      ['第 4 周（前半）', '数据工程：自建索引器、重组回滚、幂等；dbt 增量模型和测试', ['m01-8', 'm04-10']],
      ['第 4 周（后半）', '完成一个公开看板 + 研究短文作为作品，按本页 18 题和模拟面试各过两遍', ['m05-8', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 链上 SQL ---------- */
    { sub: '链上 SQL', q: 'Dune 上的原始表、解码表和精选表（Spellbook）有什么区别？各自什么时候用？', lv: '初', type: '八股',
      pts: ['原始表：<code>ethereum.transactions</code>、<code>ethereum.logs</code>、<code>ethereum.traces</code>，直接从节点数据整理，最接近事实，但字段是十六进制。', '解码表：按合约提交的 ABI 把日志解析成字段，例如 <code>erc20_ethereum.evt_Transfer</code>。合约没提交 ABI 就没有解码表。', '精选表：Spellbook 用 dbt 模型生成的跨协议统一口径表，例如 <code>dex.trades</code>、<code>tokens.transfers</code>、<code>prices.usd</code>。好用，但每一列都是模型算出来的。', '延迟：原始数据在链上最终确定后几分钟内到达，精选表按小时刷新。所以 Dune 适合研究和复盘，不适合充值入账和实时风控。'],
      fu: ['一个新 DEX 没被 Spellbook 收录、也没提交 ABI，怎么统计它的成交量？（回 <code>ethereum.logs</code> 按池子地址和兑换事件的 topic0 手工解码，再 JOIN 价格表。）', '重要结论为什么要回原始表复核？'],
      trap: '把精选表当事实直接引用。精选表是模型计算结果，可能有口径差异或 bug，关键数字要用原始表或区块浏览器抽样核对。', ref: ['m12-4', 'm04-10'] },
    { sub: '链上 SQL', q: '一条 ERC-20 Transfer 日志里，topic0、topic1、topic2 和 data 分别装的是什么？', lv: '初', type: '八股',
      pts: ['topic0 是事件签名的 keccak256：<code>keccak256("Transfer(address,address,uint256)")</code> = <code>0xddf252ad…b3ef</code>，用来识别这是哪种事件。', 'from 和 to 带 <code>indexed</code>，分别放在 topic1、topic2；value 不带 indexed，放在 data 里。', '每个 topic 固定 32 字节，地址只有 20 字节，左边补了 12 字节的 0，所以要取后 20 字节。', 'value 是整数，要按代币的 decimals 换算：USDC 是 6 位，WETH 是 18 位。'],
      fu: ['为什么 indexed 参数适合做过滤？（节点和索引可以直接按 topic 过滤日志，不用解析 data。）', 'stETH 的 rebase 会发 Transfer 吗？查余额要看什么？（不会；要看 shares。）'],
      trap: '以为日志会改变链上状态，或者把日志当成余额的唯一来源。日志只是回执里的记录；rebase 代币的余额变化没有 Transfer 事件。', ref: ['m12-4', 'm02-5', 'm05-4'] },
    { sub: '链上 SQL', q: '手写 DuneSQL：从 <code>ethereum.logs</code> 解码 USDC 的 Transfer，统计最近 7 天每天的转账笔数、去重发送地址数和总金额。', lv: '中', type: '手写代码',
      pts: ['过滤：<code>contract_address = 0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48</code>，<code>topic0 = 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</code>，<code>block_time &gt; now() - interval &#39;7&#39; day</code>。', '解码：<code>varbinary_substring(topic1, 13, 20) AS sender</code>；金额 <code>CAST(varbinary_to_uint256(data) AS double) / 1e6</code>（USDC 是 6 位小数）。', '汇总：<code>SELECT date_trunc(&#39;day&#39;, block_time) AS day, count(*) AS n, count(DISTINCT varbinary_substring(topic1, 13, 20)) AS senders, sum(…) AS amount FROM … GROUP BY 1 ORDER BY 1</code>。', '三处和普通 SQL 不同：地址是 varbinary，写不带引号的 0x 字面量；<code>"from"</code>、<code>"to"</code> 作列名要加双引号；先按时间分区列过滤，否则扫全历史。', '写完随机挑 3 笔，复制 tx_hash 到 Etherscan 核对金额和地址；再用 <code>tokens.transfers</code> 算一遍对比。'],
      fu: ['为什么是从第 13 个字节开始取？（Trino 下标从 1 开始，前 12 字节是补的 0。）', '和 <code>tokens.transfers</code> 的结果不一致，可能是什么原因？'],
      trap: '把地址写成带引号的字符串 <code>&#39;0xa0b8…&#39;</code>。在 DuneSQL 里这是 varchar，和 varbinary 列匹配不到任何行；另一个常见错误是金额除以 1e18。', ref: 'm12-4' },
    { sub: '链上 SQL', q: '只用 Dune 的 <code>ethereum.traces</code> 和 <code>ethereum.transactions</code>，算一个地址当前的 ETH 余额。为什么只看 <code>transactions.value</code> 会算错？', lv: '高', type: '手写代码',
      pts: ['ETH 没有 Transfer 事件。合约转出的 ETH 是内部调用（internal call），只在 traces 里；只看 <code>transactions.value</code> 会漏掉所有合约发出的 ETH，例如从 WETH 取回、DEX 换出、多签付款。', 'traces 要过滤：<code>success = true</code> 且 <code>tx_success = true</code>（外层交易回滚了，里面的调用也不算）；<code>call_type</code> 排除 <code>delegatecall</code>、<code>staticcall</code>、<code>callcode</code>，它们不转移 ETH；合约创建（<code>create</code>）和自毁（<code>suicide</code>）的 value 也要计入。', '流入 = 作为 <code>"to"</code> 的成功 traces 的 value 之和；流出 = 作为 <code>"from"</code> 的成功 traces 的 value 之和 + 作为发送方付的 Gas（<code>gas_used × gas_price</code>，失败交易也要付）。', '还有两类不在 traces 里的流入：合并后验证者提款（<code>ethereum.withdrawals</code>）和区块奖励 / 小费（作为出块者或 fee recipient）。', '最后用 <code>eth_getBalance</code> 在某个区块高度抽样核对，差额说明漏了某一类。'],
      fu: ['失败交易里的 value 会不会转出？Gas 呢？（value 不转，Gas 照扣。）', 'EIP-1559 之后 Gas 费的哪一部分被销毁，哪一部分给了出块者？'],
      trap: '只用 <code>transactions</code> 或只用 traces 不看 <code>success</code>，或者忘了扣 Gas。余额能对上一个普通 EOA，一碰合约或失败交易就错。', ref: ['m01-4', 'm12-4'] },
    { sub: '链上 SQL', q: '手写 SQL：按“首次交易所在周”算一个 DEX 的周留存（cohort）。这个查询最容易出什么口径问题？', lv: '中', type: '手写代码',
      pts: ['第一步 <code>weekly</code>：<code>SELECT DISTINCT tx_from AS trader, date_trunc(&#39;week&#39;, block_time) AS wk FROM dex.trades WHERE …</code>。', '第二步 <code>first_seen</code>：<code>SELECT trader, min(wk) AS cohort FROM weekly GROUP BY 1</code>。', '第三步：<code>first_seen</code> JOIN <code>weekly</code>，按 <code>cohort</code> 和 <code>date_diff(&#39;week&#39;, cohort, wk) AS week_n</code> 分组，<code>count(DISTINCT trader)</code>。再除以第 0 周人数得到留存率。', '左截断：只取最近 90 天时，第一周的“新用户”混着 90 天前就来过的老用户。严谨做法是在更长的历史里先算首次时间，再筛出首次落在窗口内的地址。'],
      fu: ['刷量地址的留存曲线通常长什么样？（大量地址只活跃一次，第 1 周后断崖。）', '用 tx_from 还是 taker 当用户？'],
      trap: '只在观察窗口里算首次时间，把老用户当新用户，留存被高估。', ref: 'm12-4' },
    { sub: '链上 SQL', q: '手写 SQL：算某代币前 10 大持有地址的占比。结果出来是 72%，能直接说“高度集中”吗？', lv: '中', type: '手写代码',
      pts: ['用转账净流入估算余额：<code>"to"</code> 记正、<code>"from"</code> 记负，<code>UNION ALL</code> 后按地址 <code>sum</code>，排除零地址，保留余额大于 0 的。', '用 <code>row_number() OVER (ORDER BY b DESC)</code> 排名，<code>sum(b) FILTER (WHERE rk &lt;= 10) / sum(b)</code> 得到占比。', '不能直接下结论：前 10 名里常有交易所热钱包、跨链桥托管合约、流动性池、团队锁仓合约，它们不是“巨鲸”。要用地址标签剔除或单独标注。', '算一算（示例）：72% 里交易所 30%、桥 15%、Uniswap 池 8%，剔除后剩 7 个地址合计 19%；剩余流通量 100% − 53% = 47%，19% ÷ 47% ≈ 40.4%。'],
      fu: ['交易所钱包背后也可能是少数大户，怎么处理？', '大持有地址如果是合约，怎么判断它是金库、锁仓还是多签？'],
      trap: '把“前 10 地址占比”当成“前 10 个人占比”。地址不等于实体，合约地址要先识别再算。', ref: ['m12-4', 'm05-8'] },
    /* ---------- 指标口径与刷量识别 ---------- */
    { sub: '指标口径与刷量识别', q: '“活跃地址数”能不能当“用户数”？DEX 日活用 tx_from 还是 taker？', lv: '初', type: '八股',
      pts: ['不能。一个人可以有很多地址，机器人和刷量者会批量制造地址；地址数最多是用户数的上限估计。', 'taker 常是路由合约或聚合器，按 taker 去重会把大量用户算成一个地址；常用发起交易的 EOA（<code>tx_from</code>）。', 'tx_from 也有盲区：ERC-4337 智能账户的交易由打包者（bundler）发起，tx_from 是 bundler，会低估日活，这类用户要另查 EntryPoint 的 <code>UserOperationEvent</code>。', '报指标时写清口径：按哪个字段去重、排除了哪些地址、数据截至何时。'],
      fu: ['怎样把多个地址合并成“实体”？（见资金追踪里的聚类启发式。）'],
      trap: '只给一个数字不写口径。研究岗面试里，“这个数怎么算的”比数字本身更重要。', ref: 'm12-4' },
    { sub: '指标口径与刷量识别', q: '手写 SQL：<code>dex.trades</code> 里一笔多跳兑换有多行。怎么算“用户成交量”而不重复计数？', lv: '中', type: '手写代码',
      pts: ['<code>dex.trades</code> 一行是一个池子里的一跳；聚合器的整笔兑换在 <code>dex_aggregator.trades</code> 里再记一行。', '按交易只取首跳：<code>WITH t AS (SELECT block_date, amount_usd, row_number() OVER (PARTITION BY blockchain, tx_hash ORDER BY evt_index) AS rn FROM dex.trades WHERE …) SELECT block_date, sum(amount_usd) FROM t WHERE rn = 1 GROUP BY 1</code>。', '算一算（示例）：USDC → WETH → PEPE 两跳、100 万美元。<code>dex.trades</code> 直接求和得 200 万，再加聚合器表得 300 万，用户真实规模是 100 万。', '口径决定对错：“池子总成交量”算 200 万是对的，“用户需求量”算 100 万才对。先定口径，再写 SQL。'],
      fu: ['一笔交易里用户做了两次独立兑换，只取首跳会漏掉什么？', '为什么不能把 <code>dex.trades</code> 和 <code>dex_aggregator.trades</code> 的成交量相加？'],
      trap: '直接 <code>sum(amount_usd)</code> 当用户成交量，或者两张表相加，高估 2–3 倍。', ref: 'm12-4' },
    { sub: '指标口径与刷量识别', q: '你的看板显示某代币昨天转账额比区块浏览器和别家看板高出几个数量级，最近两小时的数字还在跳。怎么查、怎么修？', lv: '初', type: '场景排障',
      pts: ['先查精度：原始 value 没按 decimals 换算，或者按 18 位换算了 6 位的代币。注意同一代币不同链的 decimals 可能不同（以太坊 USDT 6 位，BSC 上的 USDT 18 位）。', '再查重复计数：多跳兑换、聚合器表重复、同一笔转账被两张表 JOIN 放大（JOIN 键不唯一）。', '数字在跳：最新区块数据还没到齐，或还会因重组变化；精选表按小时刷新。看板排除最近 1–2 小时，或标注“数据截至”。', '修复后抽样复核 3 笔，和浏览器逐字段对比；在看板上写口径说明和修正记录。'],
      fu: ['JOIN 价格表时怎么避免一笔转账匹配到多条价格？（按分钟或小时截断时间后再 JOIN，保证价格表在该粒度上唯一。）'],
      trap: '先怀疑数据源出错。绝大多数差异是自己的口径、精度或 JOIN 写错了。', ref: ['m12-4', 'm05-1'] },
    { sub: '指标口径与刷量识别', q: '老板拿着一篇文章问：“USDC 一年链上转账几万亿美元，说明稳定币支付已经超过某个卡组织了吗？”你怎么算一个站得住的“真实支付量”？', lv: '中', type: '场景排障',
      pts: ['先说结论：链上转账量不等于支付量。要先定义“支付”：两个不同经济主体之间的价值转移。', '逐项剔除：铸造和销毁（发行方与零地址）；同一实体内部转账（交易所热冷钱包归集、做市商自己的地址之间）；DEX 和聚合器路由中转（一笔兑换里稳定币在池子之间流过多次）；MEV 与套利机器人的高频往返；跨链桥锁定与释放。', '方法：用地址标签识别交易所、桥、池子和发行方；按 tx_hash 只保留净转移；对单一发送方高频、小额且往返的模式做机器人过滤。', '公开参照：Visa 与 Allium 合作的稳定币看板就区分“全部转账量”和剔除机器人与无经济意义转账后的调整口径，两者能差一个数量级以上。', '报告里写清口径、剔除了哪些类别、各剔除多少，并给出敏感性：标签覆盖不全时结果的上下界。'],
      fu: ['标签库没覆盖的新交易所钱包，怎么发现？（看它是否与已知交易所地址有大额归集往来、充值地址模式。）', '链上一笔交易里 USDC 经过三个池子，应该算几笔支付？'],
      trap: '把 <code>tokens.transfers</code> 求和当成“支付规模”直接对比卡组织。不做实体内部和路由剔除，数字会被放大很多倍。', ref: ['m05-1', 'm14-4', 'm12-4'] },
    /* ---------- 协议指标与数据质量 ---------- */
    { sub: '协议指标与数据质量', q: 'TVL 怎么算？为什么同一个协议在不同数据源上的 TVL 能差出一倍？', lv: '中', type: '八股',
      pts: ['定义：协议合约里锁定的资产按市价折算的美元总值。实现上是枚举协议的所有资金合约，读余额（或从事件累加净流入），乘以价格。', '重复计算：用户把 ETH 质押成 stETH，再存进借贷协议、再借出循环（looping），同一份 ETH 会在多个协议的 TVL 里出现；聚合总 TVL 时要去掉“协议存在另一个协议里的资产”。DefiLlama 默认不计借出资金，并把流动性质押等重复部分做成可开关的选项。', '价格来源：长尾代币没有可靠价格，用 DEX 现价容易被操纵；自家代币是否计入（不少数据源单独列出）。', '范围差异：是否包含所有链、所有版本的合约；借出的资金算不算；金库里的协议自有资金（POL）算不算。', '口径要写在指标旁边，对外比较时用同一数据源。'],
      fu: ['一个协议的 TVL 一天涨了 50%，但净流入几乎为 0，可能是什么原因？（价格上涨或自家代币计价。）'],
      trap: '把各协议 TVL 直接相加得到“行业 TVL”。不去重，循环质押和再存入会被算两遍甚至多遍。', ref: ['m05-4', 'm05-8'] },
    { sub: '协议指标与数据质量', q: '某协议升级之后，你的看板上它的成交量从第二天起掉到 0，但链上明显还有人在交易。你怎么查、怎么修？', lv: '高', type: '场景排障',
      pts: ['先确认链上事实：在浏览器里找一笔升级后的交易，看日志的 <code>contract_address</code> 和 topic0。', '代理合约（proxy）升级：日志的地址仍是代理地址，但新实现可能改了事件签名或加了字段，topic0 变了；解码表是按旧 ABI 生成的，新事件就“消失”了。修法：提交新 ABI 或在模型里按新 topic0 手工解码，并保留旧版本的解码。', '新版本部署了新合约（新工厂、新池子、新路由）：解码表和模型的合约清单没有包含新地址。修法：按工厂的创建事件动态发现池子，而不是写死地址列表。', '模型过滤条件写死了版本号或项目名，新版本在精选表里换了 <code>version</code>。', '修复后回填升级以来的数据；加监控：协议级指标单日下降超过阈值就告警，并核对链上原始日志条数。'],
      fu: ['怎么在升级前就知道要改？（订阅协议的治理提案和部署公告，监控代理的 <code>Upgraded</code> 事件。）', '新旧两个事件签名并存的过渡期，模型怎么写才不会重复计数？'],
      trap: '以为代理升级后日志地址变成了新实现合约，去改地址过滤。delegatecall 下日志由代理地址发出，真正变的是事件签名或合约清单。', ref: ['m02-11', 'm12-4'] },
    /* ---------- 多链数据 ---------- */
    { sub: '多链数据', q: '把 EVM 上的“日活地址”和“持币地址数”口径搬到 Solana 和比特币，哪些地方会算错？', lv: '高', type: '八股',
      pts: ['比特币是 UTXO 模型：一笔交易多个输入多个输出，找零地址会让地址数虚高；“活跃地址”要先按共同输入（common input ownership）等启发式聚类，结果仍是估计。', '比特币余额 = 未花费输出之和，没有账户余额表；“持币地址数”受找零和地址复用习惯影响很大。', 'Solana 的代币余额在代币账户（token account，常见是关联代币账户 ATA）里，代币账户的 <code>owner</code> 才是钱包。按代币账户去重会把一个钱包算成多个。', 'Solana 交易里第一个签名者是手续费支付者（fee payer）；很多应用替用户付费，按 fee payer 算日活会严重低估。还要看内部指令（inner instructions），程序间调用产生的转账只在那里。', 'Solana 上机器人和失败交易比例高，日活口径要先过滤失败交易和已知机器人程序。'],
      fu: ['Solana 上一个代币的“持有人数”应该按什么去重？', '比特币的找零输出怎么识别？准确率有多高？'],
      trap: '直接用“出现过的地址数”跨链比较日活。不同链的账户模型不同，同一个口径在不同链上含义不一样。', ref: ['m06-1', 'm06-6', 'm12-5'] },
    /* ---------- 数据模型与数据管道 ---------- */
    { sub: '数据模型与数据管道', q: '链上数据模型怎么分层（原始、解码、业务指标）？指标口径要改时怎么管理？', lv: '中', type: '八股',
      pts: ['原始层：区块、交易、日志、traces 原样保存，只追加，不做业务判断。任何下游结果都能从这一层重放出来。', '解码层：按 ABI 把日志解析成事件表（如 <code>evt_Transfer</code>），金额保留原始整数并带上 decimals。ABI 和合约地址清单要版本化，新增合约或 ABI 变化时重跑解码。', '业务层：跨协议统一口径的模型，如 <code>dex.trades</code>、日活、收入。Dune 的 Spellbook 就是用 dbt 从解码表生成这一层。每个模型写清一行代表什么、去重键和排除名单。', '口径变更：口径文档和模型代码一起放进 git，改动走评审；新旧口径并行一段时间并算出差异，按新口径回填历史，在看板上注明变更日期和原因。', '质量检查：模型加唯一性、非空测试，关键数字用原始表或区块浏览器抽样复核，并和外部数据源交叉对账。'],
      fu: ['decimals 换算放在哪一层？为什么原始整数也要留着？', '已经对外公布的月报数字因为口径变更变了，怎么处理和沟通？'],
      trap: '在一个大 SQL 里从原始日志直接算到最终指标，口径散落在各个查询里。口径一改，不同看板上的同一个指标就对不上，也说不清“这个数为什么变了”。', ref: ['m12-4', 'm04-10'] },
    { sub: '数据模型与数据管道', q: '设计一套协议运营数据看板：日活、成交量、留存、收入，既给团队复盘，也要对外公开。', lv: '中', type: '系统设计',
      pts: ['先定口径文档：活跃用户按哪个字段去重、成交量算池子还是用户、排除哪些地址（机器人、协议自有合约）、收入和激励怎么分开。', '数据层：研究和公开看板用 Dune 等数据仓库（原始表 + 精选表，自己解码新合约）；需要分钟级以内的数据或要驱动业务时，用自建索引器，处理重组并保证幂等。', '一致性：关键指标定期用原始表或区块浏览器抽样复核；不同数据源交叉对账（例如和 DefiLlama 的 fees 对比），差异超阈值就告警。', '故障与延迟：看板排除最近 1–2 小时或标注“数据截至”；Spellbook 模型或口径变化时在看板上注明。', '监控：查询失败、刷新延迟、指标突变（例如日活单日翻倍）自动提醒人工检查是否刷量或口径出错。'],
      fu: ['为什么 Dune 不能用来做充值入账或实时风控？', '对外公开的数字后来发现算错了，怎么处理？'],
      trap: '先写 SQL 后定口径，或者不复核就发布。decimals 用错（6 位和 18 位搞混）就差 10<sup>12</sup> 倍。', ref: ['m12-4', 'm04-10'] },
    { sub: '数据模型与数据管道', q: '手写一个 dbt 增量模型：从解码后的 Swap 事件生成 <code>dex_trades</code>。晚到数据、重组和重复执行怎么处理？', lv: '高', type: '手写代码',
      pts: ['配置：<code>{{ config(materialized=&#39;incremental&#39;, incremental_strategy=&#39;merge&#39;, unique_key=[&#39;blockchain&#39;, &#39;tx_hash&#39;, &#39;evt_index&#39;], partition_by=[&#39;block_month&#39;]) }}</code>；唯一键用交易哈希 + 日志序号，不能只用 tx_hash。', '增量条件：<code>{% if is_incremental() %} WHERE block_time &gt;= (SELECT max(block_time) FROM {{ this }}) - interval &#39;3&#39; day {% endif %}</code>。回看一个窗口而不是只取“比上次新”的数据，晚到和被重组替换的行能在下次运行时被 merge 覆盖。', '重组：被回滚的块在上游消失后，merge 只会更新和插入，不会删除。要么只消费已最终确定的数据，要么在窗口内先删后插（<code>delete+insert</code> 策略），并定期全量对账。', '测试：<code>unique</code>（组合唯一键）、<code>not_null</code>、金额非负、和源表条数对账；价格 JOIN 后检查行数没有放大。', '重复执行幂等：同一窗口跑两次结果相同，这是增量模型最基本的验收。'],
      fu: ['回看窗口设多长？太长和太短各有什么代价？', '模型逻辑改了（例如修了一个口径 bug），历史数据怎么办？（全量重建或按分区回填。）'],
      trap: '增量条件写成 <code>block_time &gt; max(block_time)</code>。晚到的数据永远进不来，重组替换的块也不会被修正。', ref: ['m04-10', 'm01-8'] },
    { sub: '数据模型与数据管道', q: '要在 ClickHouse 里存全链 ERC-20 转账（百亿行级），支持“按代币查某段时间流水”和“按地址查历史”。表怎么设计？重组和重复写入怎么去重？', lv: '高', type: '系统设计',
      pts: ['引擎：<code>ReplacingMergeTree(version)</code>，排序键就是去重键，例如 <code>ORDER BY (token, block_number, log_index)</code>；按月分区 <code>PARTITION BY toYYYYMM(block_time)</code>，方便按分区重建和过期。', '两种查询路径排序需求不同：按代币查走主表；按地址查另建一张按 <code>(address, block_number)</code> 排序的表，由物化视图从主表写入，转账的 from 和 to 各写一行。', '去重是后台合并时异步做的，查询时可能还看到重复。需要精确结果时用 <code>FINAL</code> 或 <code>argMax</code> 按版本取最新，代价是更慢。', '重组：被回滚的事件写一条更高版本、带删除标记的行（<code>is_deleted</code>），或者只把已最终确定的块写进 ClickHouse，链头数据放在在线库里。', '列类型：地址和哈希用 <code>FixedString</code>，金额用 <code>UInt256</code> 或 <code>Decimal</code>，不用 Float64；对 address 加跳数索引（如 bloom filter）只是辅助。'],
      fu: ['为什么不在 ClickHouse 里直接 <code>UPDATE</code> / <code>DELETE</code>？（mutation 是重写数据分片的重操作，不适合高频小改动。）', '估一下：100 亿行、每行约 150 字节，压缩比 5 倍，占多少盘？（约 1.5 TB 原始，压缩后约 300 GB，两张表约 600 GB。）'],
      trap: '以为 ReplacingMergeTree 写入后立刻去重，或者用 Float64 存金额。前者让聚合结果偶尔偏大，后者让大额代币丢精度。', ref: ['m04-10', 'm01-8'] },
    { sub: '数据模型与数据管道', q: '设计一个实时链上数据管道：从节点拉数据、解码、写入在线库和分析仓库，要处理重组回滚、幂等写入和历史回填。', lv: '高', type: '系统设计',
      pts: ['架构：多个 RPC 源拉块，校验父哈希后按 ABI 解码（合约白名单）；解码后的事件写入 Kafka，在线业务落 PostgreSQL（强一致、可回滚），分析落 ClickHouse 或 BigQuery 这类列式仓库。两边职责不要混用。', '重组：每个块保存高度、哈希和父哈希。新块的父哈希对不上就逐块往回找共同祖先，在一个事务里删掉之后的区块和事件、游标退回，并向下游发撤销消息；回退深度超过上限就停止推进并告警。链头附近按 blockHash 拉日志。', '幂等：事件唯一键用 (chain_id, block_hash, log_index)，不能只用 tx_hash；区块、事件、游标在同一事务里写，写入用 <code>ON CONFLICT DO NOTHING</code>。Kafka 会重复投递，消费端同样按唯一键去重。', '回填：独立游标，只处理已 finalized 的区间，可以按高度范围并发拉日志，不用处理重组；和实时线重叠靠唯一键变得无害。列式仓库不擅长按行删改，常见做法是只写已 finalized 的数据，或带版本列在查询时去重。', '监控与对账：链头与游标的差距、重组次数与深度、确认后被回滚的事件数（大于 0 立即严重告警）、Kafka 消费延迟；每天用备用数据源重算条数和金额，和库里对账。'],
      fu: ['为什么链头附近不能用 fromBlock/toBlock 按高度范围拉日志？（负载均衡后的节点可能处在不同分叉，区块头和日志会对不上。）', '合约升级后事件格式变了，历史数据怎么重新解码？', '下游指标已经算进了一个后来被重组掉的块，怎么修正？'],
      trap: '只用 tx_hash 去重，或把链头数据直接写进分析仓库不处理重组。一笔交易可以有多条日志；被重组掉的块留在仓库里，指标会一直偏。', ref: ['m01-8', 'm04-10'] },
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
`)}<p>用一组测试数据在 SQLite 3.45 里跑过：<code>0xboss</code> 给 4 个新地址各打 0.01 ETH，其中 3 个在 10 分钟内交易、1 个两天后交易，输出 <code>0xboss | 4 | 3</code>；交易所地址 <code>0xcex</code> 出资的 4 个散户被标签排除；<code>0xboss</code> 后来给 <code>0xu1</code> 转的钱不改变 <code>0xu1</code> 的出资人。</p><p>这只是一个信号，不是结论：还要叠加金额和 Gas 设置是否一致、交易时间是否成批、资金最后是否回流到同一地址。报告里写“疑似”，给出证据强弱。</p>`,
      rubric: ['只取第一笔入金作为出资人，并解释为什么。', '排除交易所和桥等公共出资地址，说清不排除的后果。', '阈值（3 个地址、24 小时）写成参数并说明怎么定，能讲误报和漏报。', '把结果当信号而不是定论，能补充至少两个佐证维度。'] },
  ],
  proj: {
    best: [
      ['一个协议的公开 Dune 看板：日活、用户成交量、留存、收入拆解', '你会定口径、会去重，数字能复现', ['m12-4', 'm05-8']],
      ['从 <code>logs</code> 手工解码一个未收录协议，写成 dbt 风格的模型并提交 Spellbook PR（或同等的开源模型）', '你能读合约、写可维护的模型，不只会查现成的表', ['m12-4', 'm04-10']],
      ['自建索引器 + 列式仓库：处理重组、幂等写入、回填，附对账报告', '你能做数据工程岗的活：管道、正确性和监控', ['m01-8', 'm04-10']],
      ['一篇研究短文：例如“某链稳定币真实支付量”或“某次空投的女巫比例”', '你能把数据变成结论，并说清证据强弱', ['m05-10', 'm05-1']],
    ],
    resume: '<ul><li>为某 DEX 搭建公开 Dune 看板（12 个查询）：按交易首跳去重成交量，修正后比直接求和低 38%；留存按全历史首见计算，修正左截断带来的新用户高估；每个查询附口径说明，抽样 30 笔与区块浏览器核对一致（数字以你自己的实测为准）。</li><li>用 Go 写多链 ERC-20 转账索引器，按 <code>(chain_id, block_hash, log_index)</code> 幂等写入 PostgreSQL 与 ClickHouse，演练 3 块深度重组回滚无重复、无遗漏；每日与备用 RPC 对账条数和金额，差异为 0。</li></ul>',
    avoid: [
      '只写“熟练使用 Dune、SQL”，没有一个看板链接或查询链接。',
      '看板数字不写口径，面试官一问“这个日活按什么去重”就答不上来。',
      'Fork 别人的看板改个标题当作品，讲解时说不出每一步为什么这么写。',
      '把 Spellbook 精选表的结果当事实写进研究结论，从没回原始表核对过。',
      '写“处理过 PB 级数据”却说不出表设计、分区和一次查询的成本。',
    ]
  },
  mock: { scene: 'Take-home 讲解 + 现场 SQL · 60 分钟 · 链上数据团队', turns: [
    ['面', '你的作业里写这个借贷协议上个月收入 420 万美元。这个数怎么算的？'],
    ['差', '我用了 Spellbook 里的 fees 表，按月求和得到的。', '没有自己的口径，也说不清 fees 和 revenue 的区别。面试官会接着问“这张表怎么算的”，答不上来就失分。'],
    ['好', '我把“收入”定义成进入协议金库的部分，也就是借款利息乘以储备因子。利息不是逐笔事件，我用每个市场的借款指数在月初和月末的变化，乘以平均借款余额算出利息总额，再乘储备因子。按天折算美元。总利息约 3,100 万，其中付给存款人的是 supply-side，留给协议的是 420 万。我和 Token Terminal 的数字对了一下，差 4%，主要是我没算清算奖金里归协议的部分。', '先给定义，再讲事件和计算方法，最后主动对账并解释差异。数据岗最看重这个顺序。'],
    ['面', '你的日活图在 3 月有一个尖峰，比平时高 5 倍，你在报告里没提。'],
    ['差', '那应该是有活动吧，市场比较热。', '没核查就归因。面试官要的是你发现异常后的排查动作。'],
    ['好', '我当时看到了，但没写进报告，这是我的疏漏。我会先看那天新增地址的第一笔 Gas 来自哪里，剔除交易所热钱包后，如果大量地址由少数几个地址出资、只交易一次、金额和 Gas 设置一致，就是刷量；再查那天是否有积分活动或空投快照。结论写进报告，看板上加标注。', '承认疏漏，马上给出具体的排查步骤和证据，比硬找理由好得多。'],
    ['面', '好，现场写一道：算这个协议每天的用户成交量，<code>dex.trades</code> 里多跳兑换有多行。'],
    ['好', '我先按 <code>blockchain, tx_hash</code> 分区、按 <code>evt_index</code> 排序编号，只对编号 1 的行求和；同时给出不去重的池子成交量，因为它们回答不同的问题。过滤条件先写 <code>block_date</code>，避免扫全表。写完我挑两笔多跳交易在浏览器里核对。', '边写边讲口径和性能，还主动提出验证方法。'],
    ['面', '如果这个查询要每小时更新，放进你们的数据管道，你会怎么做？'],
    ['差', '写个定时任务每小时把全部历史重跑一遍。', '成本随历史线性增长，也没考虑晚到数据和重组。'],
    ['好', '做成增量模型，唯一键是链、交易哈希和日志序号，每次回看最近 3 天做 merge，晚到的数据和被重组替换的行都能覆盖。链头还没最终确定的块，要么不进模型，要么在窗口内先删后插。每天再全量对一次条数和金额。', '说出了唯一键、回看窗口和重组三件事，正是增量模型的核心。'],
    ['面', '最后一个问题：如果业务方坚持要用“地址数”当“用户数”对外宣传，你怎么办？'],
    ['好', '我会把两个数都给出来：地址数和剔除机器人、合约后的估计用户数，写清口径和局限，让对方选择，并在对外文案里写“活跃地址”而不是“用户”。数据岗的责任是让数字的含义不被误读。', '既不硬顶，也不放弃原则，用口径说明解决分歧。'],
  ] },
  ask: [
    '团队的数据栈是什么？自建索引还是用 Dune、Allium 这类供应商？——判断你入职后是写 SQL 还是写管道。',
    '指标口径由谁定、写在哪里？口径变更怎么评审？——看数据治理是否成熟。',
    '最近一次对外数字出错是什么时候、怎么处理的？——看团队对数据质量的态度。',
    '这个岗位的产出主要给谁用：投资团队、产品、风控，还是外部客户？——决定你的日常节奏和沟通对象。',
    '数据量和成本大概是什么量级？有没有查询成本的预算和监控？——看工程规模。',
    '团队怎么用 LLM 写 SQL 或做分析？结果谁来复核？——了解工作方式和风险控制。',
  ],
  red: [
    '岗位实际是“给项目方刷数据、做漂亮看板”，要求你按指定结论凑口径。',
    '带回家作业要求分析对方正在做的真实业务并交付完整看板，工作量明显超过一周：可能在白嫖分析。',
    '说不清数据从哪来，也没有任何对账或复核流程：出错的责任会落在你身上。',
    '面试中要求你下载对方提供的“数据工具”在自己电脑上运行，或连接钱包签名：典型求职诈骗手法。',
    '薪资只给代币、不签合同，或无法说明发薪主体。',
  ],
  check: [
    '能说出原始表、解码表、精选表的区别，以及各自的延迟和风险。',
    '能不看资料从 <code>ethereum.logs</code> 手工解码一条 ERC-20 Transfer，并说出地址为什么从第 13 字节取。',
    '能写出按首跳去重的用户成交量和按全历史首见的周留存。',
    '能说出 Fees、Supply-side fees、Revenue 的区别，并各举一个协议的例子。',
    '能列出至少 4 个让链上数字算错的原因：精度、重复计数、JOIN 放大、数据延迟、左截断、地址不等于用户。',
    '能讲清一个刷量或女巫识别的完整思路，并说出为什么要剔除交易所出资。',
    '能写出一个带唯一键和回看窗口的 dbt 增量模型，说清重组怎么处理。',
    '能设计一张 ClickHouse 转账表：排序键、分区、去重和查询时的代价。',
    '能说出 Solana 和比特币上“用户数”口径和 EVM 的差别。',
    '能用一个带口径的数字介绍自己的作品，并当场说出怎么复核。',
  ],
  sources: [
    ['Token Terminal：Onchain Analytics Engineer（含招聘流程）', 'https://tokenterminal.com/careers/onchain-analytics-engineer'],
    ['Allium：Blockchain Data Wizard, Analyst or Scientist', 'https://jobs.ashbyhq.com/allium/6ad02951-721e-48a6-8a95-95a9139393a9'],
    ['Kraken：Data Analyst - Onchain（已关闭）', 'https://jobs.dcg.co/companies/kraken/jobs/62503824-data-analyst-onchain'],
    ['Glassdoor：Nansen 面试评价', 'https://www.glassdoor.com/Interview/Nansen-ai-Interview-Questions-E5659934.htm'],
    ['Dune 文档：数据目录与 DuneSQL', 'https://docs.dune.com/data-catalog/overview'],
    ['SixdegreeLab：Mastering Onchain Analytics（中英文教程）', 'https://github.com/SixdegreeLab/MasteringChainAnalytics'],
  ]
});
})();
