/* ---------- M25 数据、风控与研究 · 链上数据：M25.2 链上数据工程师 / 链上数据开发工程师 ---------- */
(() => {
CUR = 'm25-2';
roleGuide({ id: 'm25-2', uid: 'job-data-pipeline', role: '链上数据工程师 / 链上数据开发工程师', nav: '链上数据工程师 / 链上数据开发工程师', title: 'M25.2 链上数据工程师 / 链上数据开发工程师：面试指导', desc: '区块标签与日志、唯一键与至少一次投递、漏日志与 trace 还原内部转账、重组撤回到仓库和下游、新链接入与历史回填、冷热两条链路、多链管道设计、流式聚合与 K 线、ClickHouse 表设计、dbt 增量、多链统一模型、DEX 成交与防操纵价格、V4 解析、子图与自建索引器；18 道高频题',
  alias: ['Data Engineer, Onchain Data', 'Onchain Data Engineer', 'Senior/Staff Engineer - Web3 - Onchain Data', 'Senior/Staff Engineer - Blockchain Parsing', 'Web3 Big Data Engineer', 'Software Engineer, Crypto Data Foundations', 'Senior Engineer, Backend (Data Platform)', 'Blockchain Indexer Engineer', 'Backend Engineer, Blockchain Indexing', 'Web3 研发工程师（资深）— 行情 / 数据中台方向', 'DEX 行情后端工程师', 'Web 钱包开发工程师（交易解析 / 链上数据）', '区块链数据工程师', 'Web3 大数据开发工程师', '链上数据开发工程师'],
  week: ['接一条新链或一个新协议：节点接入、取块、解码交易和日志、还原内部转账，写进统一数据模型，再补回填任务、和已有表对账条数。', '处理一次管道告警：延迟升高、重组导致数据回滚、节点缺块或落后、RPC 限流；切换供应商，补齐缺的区块。', '看数据质量面板：各链解析失败率、价格异常，以及和链上 <code>eth_call</code> 抽样对账的差异，挑最差的一项修。', '评审一个表设计：分区键、排序键、去重方式和存储成本。', '和钱包、DEX、风控、分析团队对数据契约：字段、口径、新鲜度、出错时谁先知道。', '碰到没有 ABI 的合约，用交易 trace、函数选择器和事件签名库搞清它的行为和成交归属。', '把重复的回填、补数操作做成工具。'],
  not: '这两个叫法在招聘里常混用，OKX、Phantom、Gate 同一类岗位两种名字都出现过，区别在 JD 偏哪一头：偏数仓的 JD 写 Kafka、Flink / Spark、ClickHouse、dbt、全历史回填和成本（OKX Web3 Big Data、Coinbase Crypto Data Foundations、Dune 这类），数据供分析、风控、钱包等多个团队取数，关心口径一致和成本；偏解析服务的 JD 写 Go、Java、TypeScript、交易解析、DEX 成交与价格、垃圾代币标签、K 线推送（OKX Blockchain Parsing、OKX DEX、Gate 数据中台、香港团队的“链上数据开发工程师”），直接给钱包和 DEX 调用，数据要逐条对得上链。看 JD 写的是“数仓、增量模型、成本”还是“解析、延迟、业务接口”，就知道面试偏哪边。在 RPC 服务商把节点数据做成对外售卖的历史查询、Streams、Webhooks 产品的，是 <a href="#m22-7">M22.7 链上数据平台后端工程师（索引与流式 API）</a>，关心外部客户的延迟和 SLA。不定义业务指标、不做看板和研究报告，那是 <a href="#m25-1">M25.1 链上数据分析师（分析工程师）</a>；不做站内交易和用户数仓（Bybit 的 Data Warehouse Engineer 属于那类，链上知识只是加分）；不运维节点，那是 <a href="#m22-5">M22.5 RPC 平台后端 / 节点 SRE 工程师</a>。钱包的交易构建和广播是 <a href="#m18-2">M18.2 钱包后端开发工程师（Web3 钱包）</a>，报价路由是 <a href="#m18-5">M18.5 DEX 聚合交易与路由后端工程师</a>。还容易和 <a href="#m24-3">M24.3 行情系统开发工程师</a>混：本岗的行情来自链上 DEX 池子，不来自撮合引擎。',
  duties: [
    ['OKX：多链数据接入、解析、计算和统一数据模型；Blockchain Parsing 岗解析 EVM、UTXO、Cosmos、Move 等数百条链的数据，管理每条链 PB 级的完整历史，服务钱包、DEX、浏览器、风控和 AI 产品', '按链的类型写解析框架：取块、结构化交易、解码事件、计算余额变化，映射到统一的资产、交易、地址表；历史数据分冷热存储', '系统设计：异构链（EVM、Solana、比特币）怎么进同一套模型，追问 UTXO 怎么算余额；现场设计一个能断点续跑的采集器', '同一张转账表在 EVM 和 Solana 上各接一遍，写出模型差异，再加一条 UTXO 链的解析笔记（<a href="#m06-6">M06.6</a>、<a href="#m06-1">M06.1</a>）'],
    ['Coinbase：建实时区块链数据的摄取、索引和查询系统；负责新链接入、迁移和回填；JD 点名最终性、重组、RPC 节点。香港某交易团队（V2EX）：接入新的 EVM 链和 Solana，处理重组、节点异常和限流', '写游标推进和重组回滚：父哈希对不上就找共同祖先、撤销孤块数据、重放；多个 RPC 轮换，限流时退避重试；回填走幂等写入', '问重组回滚怎么做、唯一键是什么、回填时怎么不和实时写入打架', '自建可重放索引器 + 列式仓库，附一次重组演练记录（<a href="#m01-8">M01.8</a>）；本篇实操题'],
    ['OKX：设计链上交易、合约事件、地址行为的实时与离线管道；熟悉 Flink、Kafka、ClickHouse、Doris', '用 Kafka 接区块流，Flink 解码和聚合，写 ClickHouse；离线用 Spark 做全量重算和对账', '问 ClickHouse 存百亿行转账怎么选排序键、怎么去重；本篇对应题', '一份 ClickHouse 表设计和压测记录：行数、查询延迟、存储大小'],
    ['Phantom：建流式区块链数据平台，负责代币、价格和垃圾代币数据的摄取、转换与交付，每天百万级请求；OKX Onchain Data：地址标签、风险检测、DEX 热榜、代币评分', '把同一份链上数据分成两条链路：低延迟的在线余额和全历史的分析仓库；从 DEX 池子算价格，剔除低流动性池子的假价格；给空投钓鱼代币打标签，处理误杀申诉', '问钱包要 2 秒内的余额、分析要全历史，你怎么拆；问新代币的价格从哪来、池子被操纵怎么办、垃圾代币误杀怎么处理', '一张两条链路的架构图和延迟测量记录；一份价格与垃圾代币规则说明，配样例数据和误判记录'],
    ['Gate 数据中台方向：日志解码、trace 解析、内部交易还原，抽象多链数据模型和通用解析框架；V2EX 香港团队：解析 AMM（V2、V3、V4）、bonding curve 和各种 fork，缺 ABI 时从字节码和交易反推合约行为', '用 ABI 解码事件，用 trace 还原合约内部的原生币转账；没有 ABI 的合约按函数选择器和事件签名库识别；每个 DEX 写一个解析器，把 Swap 事件变成“谁、哪个池、换了多少、价格多少”', '给一段回执日志，让你说出是哪种代币转账、金额多少；追问为什么只看 Transfer 事件会漏数据；给一笔经过聚合器、跨三个池的交易，问成交记给谁', '一个 DEX 成交解析器，带 20 笔真实交易和预期结果（<a href="#m05-2">M05.2</a>、<a href="#m10-3">M10.3</a>）'],
    ['Gate 行情方向、香港交易平台（rebase 招聘帖）：链上行情、DEX 池子数据、K 线的实时采集、聚合与推送（WebSocket、gRPC Streaming），要求懂状态管理、背压、Exactly-Once；OKX DEX：40 多条链、几十万交易对的 K 线、成交流和预警，扛住 meme 币流量突增', '把池子的 Swap 事件聚合成成交流和 K 线，推给 App 和交易模块；断线重连后不重不漏；新币上线流量放大几十倍时做限流、分片和降级', '问 Kafka 加流计算怎么做到 Exactly-Once；问 V3 池子价格怎么从 <code>sqrtPriceX96</code> 算出来；问突发流量下 K 线怎么不丢不重', '一个从 Swap 事件算 K 线的小服务，附压测和乱序事件测试（<a href="#m09-8">M09.8</a>）'],
    ['Dune：建标准化链上数据的转换管道，带测试、CI、文档和成本控制；配数据质量检查、SLA 和血缘', '给每张精选表设新鲜度 SLA 和条数校验；上游 ABI 变了自动标出受影响的下游表', '问一张下游表数字突然错了，怎么靠血缘定位源头', '一份管道的数据质量检查清单和告警截图'],
    ['NodeMeta（经 Lifelancer 发布）：用 The Graph 或自建索引器处理 NFT、质押、市场和支付事件，处理重组、重复事件和链上链下一致性；Lunar Labs（Moonwell）：升级核心索引架构，统一多链数据接入和标准化', '为每类事件建幂等表，唯一键用链 ID、交易哈希、<code>logIndex</code>；把每条链各写一套的采集代码合成一套，新市场上线只加配置；迁移时双写、对账、切流量', '问子图和自建索引器怎么选；同一个事件被处理两次会怎样；迁移索引架构时怎么不停服', '同一份数据用子图和自建索引器各做一遍，README 对比延迟、成本和重放时间（<a href="#m04-10">M04.10</a>）'],
  ],
  lv: ['初级 / 中级（Coinbase 要 2 年以上，V2EX 岗要 2 年 Go）：Go、Python、Java 或 TypeScript 写服务，Kafka、数据库索引和缓存的生产用法；能讲清最终性、重组、幂等，会事件和 ABI 解码、至少一个 DEX 的数据模型，能写出带测试的增量模型。能独立维护一两条链的解析就够。', '资深 / Staff（OKX 数据岗要 7 年以上大数据经验）：多考多链统一数据模型和解析框架、PB 级历史怎么存和回填、全球多区域部署、成本优化、数据准确性的度量和对账体系，以及怎么给钱包、DEX、风控几个业务方定数据接口和质量标准；偏数仓的岗位还会问把大模型接进平台（Text2SQL、给 Agent 供数）。OKX 的岗位要求中英双语沟通。'],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 15–30 分钟', '做过的管道规模（每天多少行、多少条链）、主语言（Go、Java、Python 或 TypeScript）、能否接受值班、工作地；海外团队看英文和时区', '说不清自己管道的数据量、延迟和成本；只做过 Dune 查询或报表，说成“链上数据开发”'],
    ['在线编码 / 技术一面', '共享编辑器 60 分钟', '1 道算法题，或写一段带状态的处理逻辑（去重、游标、重组回滚）；穿插 Kafka、数据库索引和读链基础：日志字段、区块标签、<code>eth_getLogs</code> 的限制；有的公司加一道 SQL', '只写快乐路径，不处理重复投递和乱序；去重只用区块号；金额存成 double'],
    ['带回家作业（部分团队）', '1–3 天，有的岗位写明付费', '写一个能跑的索引器或解析器：断点续跑、重组回滚、幂等写入、测试', '没处理重组和重复事件；README 跑不起来；没有一个和链上核对的测试'],
    ['系统设计与解析深挖', '60–90 分钟', '从节点到仓库的实时与离线管道、多链统一模型、重组撤回、回填与估算；偏解析的岗位加 DEX 成交解析、防操纵价格服务、K 线聚合，常拿一笔真实交易让你现场解析', '只画“节点 → Kafka → 数据库”，说不清唯一键是什么、重组了下游怎么知道、数据怎么对账和回填'],
    ['数据建模 / SQL（偏数仓的岗位）', '45–60 分钟', '统一模型设计、分区与排序键、增量模型、数据质量检查', '金额用浮点；增量条件写成“只取比上次新的”'],
    ['项目深挖 / 团队负责人', '45–60 分钟', '你处理过的一次数据事故：怎么发现、怎么回填、怎么防止再犯；支持多少条链、数据量和延迟多大；跨团队的数据契约', '讲不出具体数字；讲不出发现问题的监控，只说“用户反馈后修了”'],
  ],
  roundsNote: '<p>交易所和钱包公司（OKX、Coinbase、Gate、Phantom 等）的链上数据岗流程接近普通后端，一般 3–5 轮、2–4 周走完：在线编码 + 系统设计 + 项目深挖，链上知识集中在系统设计和深挖里考，海外团队常在前面加一轮在线测评；数据公司（Dune 这类）会多一轮建模或 SQL；协议方和数据创业团队更常用带回家作业代替一轮技术面，有的索引器岗位把“付费写一个能跑的索引器”作为主要考核。几乎每场都会问重组和去重，资深岗会拿一笔真实交易让你现场解析。和分析岗不同，一般没有带回家的分析作业。各公司的具体题目没有可靠公开来源，下面写的是 JD 和面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '交易、日志、traces、区块标签与最终性；用 JSON-RPC 拉块和日志；手画“游标 + 共同祖先回滚”的流程', ['m01-4', 'm01-5', 'm01-7']],
      ['第 3–4 天', '索引器：游标推进、重组回滚、幂等写入、回填；写出本页两道实操题并跑通验收用例', ['m01-8']],
      ['第 5–6 天', '解析：事件和 calldata 解码、trace 还原内部转账；DEX 的 Swap 事件和价格，<code>sqrtPriceX96</code> 换算，价格防操纵', ['m03-3', 'm02-5', 'm05-2', 'm10-3']],
      ['第 7–9 天', '仓库与流处理：ClickHouse 排序键、分区、ReplacingMergeTree 去重；Kafka 至少一次投递与 Exactly-Once、Flink 窗口与迟到数据、dbt 增量模型', ['m04-10', 'm12-4', 'm09-8']],
      ['第 10–11 天', '多链模型：比特币 UTXO、Solana 账户与代币账户，怎么进同一套表', ['m06-1', 'm06-6']],
      ['第 12–14 天', '按本页 18 题和模拟面试自问自答，录音回听；把作品 README 写上延迟、行数和对账结果', ['m01-8', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '读链基础：交易全解、节点与 JSON-RPC、go-ethereum 读链；ERC-20 事件和原生 ETH 的区别；写一个可重放索引器并加重组测试', ['m01-4', 'm01-5', 'm01-7', 'm01-8', 'm02-5']],
      ['第 2 周', '解析与 DEX：ABI 与事件解码、trace 与内部转账；V2、V3、V4 池子事件与价格；价格服务与垃圾代币规则', ['m03-3', 'm05-2', 'm10-3', 'm10-6']],
      ['第 3 周', '仓库与流处理：Kafka、Flink、ClickHouse、dbt；冷热两条链路；Swap 到 K 线的实时服务；数据质量与血缘', ['m04-10', 'm12-4', 'm09-8']],
      ['第 4 周（前半）', '多链统一模型与架构：比特币、Solana；同一张转账表在两条链上接出来；托管索引方案与自建的取舍、回填与迁移', ['m06-1', 'm06-6', 'm04-10']],
      ['第 4 周（后半）', '整理作品、压测和对账记录，按本页 18 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 读链与解析 ---------- */
    { sub: '读链与解析', q: '一个事件日志（log）里有哪些字段？<code>eth_getLogs</code> 有什么坑？以太坊的 <code>latest</code>、<code>safe</code>、<code>finalized</code> 三个区块标签有什么区别，比特币和 Solana 对应什么？数据管道的哪一层该用哪个？', lv: '初', type: '八股',
      pts: ['日志字段：合约地址、<code>topics</code>（topic0 是事件签名的 keccak256，最多再带 3 个 indexed 参数）、<code>data</code>（非 indexed 参数的 ABI 编码）、区块号、区块哈希、交易哈希、<code>logIndex</code>。', '<code>eth_getLogs</code> 的坑：多数 RPC 服务商限制区块范围或返回条数，超限要拆小区间重试；按区块号范围取，可能混进重组前的块。按区块哈希取（EIP-234 的 <code>blockHash</code> 参数）才能保证日志和块头对得上。', '以太坊（合并之后）：<code>latest</code> 是节点看到的最新块，可能被重组；<code>safe</code> 是被足够多验证者投票支持、正常情况下不会回滚的块；<code>finalized</code> 是经过两个检查点确认的块，回滚它需要大量质押被罚没，正常约 2 个 epoch（64 个 slot × 12 秒 ≈ 12.8 分钟）。', '比特币没有确定性最终性，只有概率性：确认数越多越难被推翻，行业常用 6 个确认作为大额入账的约定。Solana 用承诺级别（commitment）：<code>processed</code>、<code>confirmed</code>、<code>finalized</code>，含义类似从“刚看到”到“已最终确定”。L2 的排序器给的是软确认，真正不可逆要等批次在 L1 最终确定。', '分层使用：给钱包、风控的实时链路跟 <code>latest</code>，同时记录每块的哈希以便回滚；订阅时收到 <code>removed: true</code> 的日志，说明它所在的块被重组掉了。进分析仓库的全量数据和资金结算只认已最终确定的部分，或者带版本和删除标记写入；回填只处理最终确定的区间。'],
      fu: ['如果 <code>finalized</code> 长时间不推进（网络最终性停滞），你的管道会出什么现象？该怎么告警？', '同一个事件在不同链上 topic0 一样吗？怎么区分是哪个合约发的？'],
      trap: '认为“等 12 个块就绝对安全”，或者把 latest 的数据直接当事实写进仓库。确认数只是概率，不同链的最终性规则不同，要按链配置；不处理回滚的管道迟早会写进脏数据。', ref: ['m01-5', 'm04-3', 'm01-8'] },
    { sub: '读链与解析', q: '管道从 Kafka 消费解码后的事件写入存储。事件唯一键怎么选，为什么不能只用 <code>tx_hash</code>？什么时候要把 <code>block_hash</code> 放进键里？消费者崩溃重启后怎么保证不重复？', lv: '初', type: '八股',
      pts: ['一笔交易可以发出多条日志，tx_hash 不唯一；最少要用 <code>(chain_id, tx_hash, log_index)</code>，chain_id 防止多链合表时撞键。', '同一笔交易可能在重组后被打包进另一个块。能删能改的在线库（PostgreSQL 等）：键用 <code>(chain_id, tx_hash, log_index)</code>，每行带 <code>block_hash</code> 列，收到撤回按块哈希删、新块按键 upsert。只追加、用墓碑行撤销的仓库（ClickHouse）：键里要带 block_hash，例如 <code>(chain_id, block_hash, log_index)</code>，新旧分支的行才不会互相覆盖，墓碑只命中被撤销的那一行。', 'Kafka 默认是至少一次投递：消费者写完数据库、提交 offset 之前崩溃，重启后会再收一遍同样的消息。所以写入必须幂等。', '幂等的写法：PostgreSQL 用唯一约束 + <code>ON CONFLICT DO NOTHING</code> 或 upsert；ClickHouse 用 <code>ReplacingMergeTree</code> 按排序键去重（异步，查询时要 <code>FINAL</code> 或按版本取最新）。', 'Flink 的端到端 exactly-once 依赖 checkpoint 和支持事务的 sink（如 Kafka 事务写入）；写 ClickHouse 这类不支持事务的 sink 时，通常还是靠幂等键兜底。'],
      fu: ['如果唯一键里有 block_hash，回填的数据和实时写入的数据会不会重复？（同一个块哈希相同，键相同，不会。）', '同一个事件被处理两次会怎样？（没有幂等键时余额翻倍；有唯一键时第二次 upsert 不改变结果。）'],
      trap: '只用 tx_hash 或区块号去重，或者相信“开了 exactly-once 就不会重复”而不设幂等键。', ref: ['m01-8', 'm04-10'] },
    { sub: '读链与解析', q: '新接一条 EVM 链，RPC 的 <code>eth_getLogs</code> 偶尔少返回日志，而且不报错。你怎么发现？采集器怎么兜底？', lv: '中', type: '场景排障',
      pts: ['先想清楚“少返回”的常见原因：负载均衡把请求打到落后的节点，节点还没有这个块，按区块号范围查就返回空；部分服务商在超出范围或条数上限时截断而不是报错（以各家文档为准）；节点索引损坏或正在重建。', '发现手段一：按区块哈希取整块日志、不加地址过滤时，<code>logIndex</code> 在块内是从 0 开始连续编号的。出现空洞，或者最大序号和回执里的日志总数对不上，就说明少了。', '发现手段二：对同一个块用 <code>eth_getBlockReceipts</code>（多数客户端和服务商支持）或逐笔回执数日志条数，和 <code>eth_getLogs</code> 比；再按比例抽样，到第二家供应商取同一块做交叉核对。块头里的 <code>logsBloom</code> 显示可能含某个合约的日志、但结果为空，也值得重取（布隆过滤器有误报，只能当提示）。', '兜底：用 <code>blockHash</code> 参数取日志，节点不认识这个块会报错而不是返回空；取到的每条日志校验区块哈希；每块记录“已核对”的标记，落后链头 N 块时再扫一遍最近窗口，补齐差异。', '监控：每块日志条数和历史同时段比；某个高频合约连续多块零日志就告警；按供应商统计核对失败率，问题集中的供应商降权或摘除。'],
      fu: ['加了地址过滤以后，<code>logIndex</code> 不连续还能说明漏数据吗？（不能，过滤后本来就不连续，要用不加过滤的整块日志或回执来核对。）', '交叉核对会让 RPC 成本翻倍，怎么控制？（只对热门合约和资金相关的数据全量核对，其他按比例抽样。）'],
      trap: '只看“请求没报错”就当数据完整。读链数据错了往往不报错，必须有独立于这次请求的核对手段。', ref: ['m01-5', 'm04-6', 'm01-8'] },
    { sub: '读链与解析', q: '一笔交易里，一个合约先收了 1 ETH，又转给三个地址，回执里没有任何日志。怎么找出这三笔转账？再进一步：只用 <code>traces</code> 和 <code>transactions</code> 两张表，给仓库建一张“地址原生 ETH 余额变动表”，为什么只看 <code>transactions.value</code> 会算错？', lv: '中', type: '手写代码',
      pts: ['ETH 没有 Transfer 事件，合约内部转出不产生日志。要用 trace：geth 系客户端用 <code>debug_traceTransaction</code> 加 <code>callTracer</code>，Erigon、Nethermind 等支持 <code>trace_transaction</code> 或按块的 <code>trace_block</code>；在调用树里找 <code>value &gt; 0</code> 的 CALL。只看 <code>transactions.value</code> 会漏掉所有合约发出的 ETH，例如从 WETH 取回、DEX 换出、多签付款。', 'traces 要过滤：调用自身成功且外层交易成功（外层回滚了里面的调用也不算；外层成功、内层被 try/catch 吞掉后回滚的子调用和它下面的转账也不算）；<code>call_type</code> 排除 <code>delegatecall</code>、<code>staticcall</code>、<code>callcode</code>，它们不转移 ETH；CREATE 带的 value 和 SELFDESTRUCT 转出的余额也要计入。', '变动表每行一个 (地址, 块, 金额正负)：作为接收方的成功 traces 记正，作为发送方的记负，再加一行发送方付的 Gas（<code>gas_used × 实际 Gas 价格</code>，失败交易也要付）。还有两类不在 traces 里的流入：合并后验证者提款（单独的提款数据）和作为出块者收到的小费。', '只看 Transfer 会漏的不止原生币：WETH9 存入和取出发的是 <code>Deposit</code>、<code>Withdrawal</code> 事件，不发 Transfer；有的代币铸造或销毁不发标准事件；生息代币的余额随指数增长，没有任何事件。', '验收：<code>prestateTracer</code> 的 diff 模式能给出一笔交易前后各账户的余额差，用来核对 trace 解析；按地址累加到某个高度，用 <code>eth_getBalance</code> 在该高度抽样核对，差额说明漏了某一类。', '工程上 trace 很贵：要开 debug 或 trace 接口的节点，通常是自建或商业供应商的专门套餐；在线服务只对关注的地址、或有 value 的交易取 trace，结果按交易哈希缓存。'],
      fu: ['失败交易里的 value 会不会转出？Gas 呢？（value 不转，Gas 照扣。）', '怎么判断一笔交易“值得”取 trace？（交易本身 value 大于 0、目标地址是已知会转出原生币的合约、或者余额核对对不上。）', 'Solana 上对应的问题怎么解决？（看交易元数据里每个账户的 pre / post 余额和内部指令。）'],
      trap: '把交易的 <code>value</code> 字段当成全部的原生币流向，或者用了 traces 但不看成功标志、忘了扣 Gas。余额能对上一个普通 EOA，一碰合约或失败交易就错。', ref: ['m01-4', 'm03-3', 'm02-5', 'm01-7', 'm12-4'] },
    /* ---------- 重组、回填与管道 ---------- */
    { sub: '重组、回填与管道', q: '以太坊发生了几个块的重组（2 块，也可能 5 块）。你的管道已经把旧块的数据写进了 ClickHouse、发到了下游的 Kafka，钱包还给用户推了一条“收到 100 USDC”。怎么回滚和撤回？下游怎么知道、怎么做到幂等？', lv: '高', type: '场景排障',
      pts: ['发现：采集器按块哈希维护游标，新块的 <code>parentHash</code> 接不上本地链头，就沿新分支往回找共同祖先，得到被替换的孤块。超过配置的最大深度就停下告警，不自动处理。', 'Kafka：按从新到旧的顺序，为每个被替换的块发一条“块撤回”消息（带链 ID、块号、块哈希），再按顺序发新分叉的块；同一条链的消息放进同一个分区，保证撤回在新数据之前到达。按块撤回而不是按交易撤回，消息少、顺序清楚。', '下游幂等：每条数据都带 <code>block_hash</code>；收到撤回就按块哈希删掉或标记失效，新块的数据按 <code>(chain_id, tx_hash, log_index)</code> upsert。同一笔交易在新分叉里又出现，只是块哈希变了，结果仍然正确。不能按块号删：重组后同一块号是另一个块。', 'ClickHouse 不适合高频 <code>DELETE</code>：给孤块里的每一行写一条同键、更高版本、<code>is_deleted = 1</code> 的墓碑行（<code>ReplacingMergeTree(version, is_deleted)</code>），查询用 <code>FINAL</code> 隐藏；然后按高度写入新分支的数据。墓碑行和原行要落在同一分区，因为合并去重不跨分区。', '最难的是下游聚合：物化视图、SummingMergeTree 或 Flink 里已经累加进去的数不会自己退回。要么聚合层支持撤销（写负值行、CollapsingMergeTree、Flink 的撤回流），要么重算受影响的时间窗口。', '已经推送的通知：资金类通知在达到确认要求前标成“待确认”；撤回后补发更正，或把交易状态改成“已丢弃”。钱包首页余额以最新数据重算，不要累加增量。', '事后与监控：记录重组次数、深度和受影响的交易数；检查是否有下游没处理撤回消息；给不能处理撤销的消费者另开一个只含最终确定数据的 topic；“已最终确定后又被回滚”的事件数大于 0 立即严重告警。'],
      fu: ['某个下游团队说“我们只会 append，处理不了撤销消息”，你怎么给他们供数？（只含最终确定数据的 topic；或追加带负号、失效标记的记录，查询时按最新状态过滤。）', '回滚深度超过你保存的最近块数怎么办？（停止推进、告警、人工介入，不要自动猜。）'],
      trap: '只在自己的库里回滚、不通知下游；只改了 ClickHouse 明细表，忘了下游的聚合和 Kafka 消费者；下游按块号删除；或者用 <code>ALTER TABLE … DELETE</code> 高频删除，把集群拖慢。', ref: ['m01-8', 'm04-10', 'm09-8'] },
    { sub: '重组、回填与管道', q: '一条新链要在两周内接入，并回填三年历史。你怎么排步骤？怎么证明回填完整？', lv: '中', type: '系统设计',
      pts: ['第 1–2 天调研：账户模型（账户制还是 UTXO）、最终性规则、RPC 能力（有没有 traces、归档节点、批量接口）、限流和价格；估数据量。按 2 秒出块算，三年约 3 × 365 × 86,400 ÷ 2 ≈ 4,730 万个块。', '先做实时链路：从链头开始解析、处理重组、写入统一模型，让业务先用上新数据。', '回填和实时分开：回填按高度切成很多段并发跑，每段有自己的游标和检查点，只处理已最终确定的区间，失败的段可以单独重跑。吞吐估算：总共每秒 500 个块约 26 小时跑完，每秒 100 个块约 5.5 天，以此决定要多少节点和并发。', '衔接：回填的终点覆盖实时链路的起点，重叠部分靠唯一键幂等，不需要精确对齐。', '证明完整：每段内高度连续、每个块的父哈希等于前一个块的哈希；每块的交易数和节点返回的区块头一致；抽样地址在若干历史高度用 RPC 查余额，和从转账累加出的余额对账；再和另一家数据源比日级条数和金额。'],
      fu: ['这条链的 RPC 不提供 traces，原生币的内部转账怎么办？', '回填跑到一半发现解析器有 bug，已经回填的部分怎么处理？（修好后按段重跑，幂等键保证覆盖。）'],
      trap: '只做一条“从创世块顺序跑到链头”的任务，跑一周后才发现中间某段缺块；或者回填时也处理链头，和实时链路互相覆盖。', ref: ['m01-8', 'm01-5'] },
    { sub: '重组、回填与管道', q: '钱包要求代币余额延迟低于 2 秒，分析团队要全历史可查。你怎么拆成两条链路，各用什么存储？', lv: '中', type: '系统设计',
      pts: ['热链路：订阅新块（以太坊用 WebSocket 订阅新区块头，Solana 用 Geyser 插件或 WebSocket），解析后按 (地址, 代币) 更新在线库或缓存（如 PostgreSQL + Redis）里的余额，记录这次更新来自哪个块哈希，便于重组时回退。延迟预算：块到达、解析、写入、缓存失效合计 2 秒以内。', '冷链路：同一份解码事件进 Kafka，再写 ClickHouse 或数据湖，按时间分区，承担全历史查询和聚合；只写最终确定的数据，或者带版本写入。', '为什么不合并成一套：ClickHouse 擅长扫描聚合，不擅长高并发点查和逐行更新；在线库擅长点查，扫三年历史又慢又贵。', '对账：每天用仓库从转账累加出的余额，和热链路的余额、链上 <code>balanceOf</code> 抽样三方对比，差异告警。', '注意例外：rebase 代币（如 stETH）和带转账手续费的代币，余额不能只靠累加转账事件，热链路要定期或按事件调用 <code>balanceOf</code> 校正。'],
      fu: ['余额页要不要显示还没最终确定的余额？怎么标注？', '同一个地址每秒被更新上百次（交易所热钱包），热链路怎么扛？'],
      trap: '让钱包直接查分析仓库，或者让分析去扫在线库；两边互相拖垮。', ref: ['m01-8', 'm04-10', 'm05-4'] },
    { sub: '重组、回填与管道', q: '设计一个多链实时数据管道：支持 EVM 链、比特币这类 UTXO 链和 Solana，从节点拉数据、解码，写入在线库和分析仓库，给钱包、浏览器、风控和分析供数，还要能回填几年的历史。', lv: '高', type: '系统设计',
      pts: ['分层：每类链一个采集器（EVM、UTXO、Solana、Move 等），只负责取块、保证顺序、处理重组；解析层把原始数据变成统一模型；服务层按业务方需要出接口和消息。', '拉取：多个 RPC 源（自建节点 + 供应商）互为备份；每块先校验父哈希，再按块哈希拉日志和 traces。链头附近不要按高度范围拉日志，负载均衡后的节点可能处在不同分叉。', '解码：按合约白名单和版本化的 ABI 解码，解码失败的日志进死信队列，不能悄悄丢掉。', '分发：解码后的事件写 Kafka（按链分 topic，按块高度保持顺序）；在线业务落 PostgreSQL（强一致、可回滚），分析落 ClickHouse 或数据湖。两边职责不要混用。重组和幂等按上面那道重组题处理。', '原始层只追加、可重放：原始块和回执按链和块号存（冷热分层，近期在 SSD 或数据库，历史在对象存储）；派生层是原始层的纯函数，改了解析逻辑就写新版本表，后台重放。', '回填：用独立游标，按块号区间切片并行跑，只处理已最终确认的块，写入新版本表；追上链头后和实时链路对账，再切读流量。', '监控与对账：链头与游标的差距、重组次数与深度、Kafka 消费延迟、解码失败率；每天用备用数据源重算条数和金额，按地址抽样用节点的余额接口在固定块号上核对；接口返回带块号，业务方知道数据有多新。'],
      fu: ['合约升级后事件格式变了，历史数据怎么重新解码？', '几百条链，每条都写一个采集器维护不过来，怎么办？（按链的类型复用框架，同类链只改配置和少量适配代码。）'],
      trap: '只画“节点 → Kafka → 仓库”的框图，说不出唯一键、重组怎么回滚、解码失败的数据去了哪里；或者把每条链的原始结构直接暴露给业务方、为每个业务方各写一套解析，同一个数在不同页面对不上。', ref: ['m01-8', 'm04-10', 'm01-5', 'm06-1'] },
    { sub: '重组、回填与管道', q: '用 Kafka 加 Flink 把 Swap 事件聚合成 1 分钟 K 线，或者按分钟统计每个代币的转账额。Exactly-Once 能覆盖到哪里？乱序、迟到、重复和重组撤销怎么处理？哪些聚合应该放到仓库里算？', lv: '中', type: '八股',
      pts: ['Kafka 内部的 Exactly-Once：幂等生产者（按生产者 ID 和序号去重）加事务，把“消费位移提交”和“写出结果”放进同一个事务，下游用 <code>read_committed</code> 读取。Flink 用检查点加两阶段提交的 sink 实现端到端。', '写到外部数据库时，Kafka 事务管不到。常见做法是至少一次投递加幂等写入：用自然键 <code>(chain_id, tx_hash, log_index)</code> upsert，或把消费位移和结果写进同一个数据库事务。多数团队选这条，比维护全链路事务简单。', '按事件时间（区块时间）开窗，而不是处理时间；K 线按“池子 + 时间窗口”分组，同一块里多笔成交时间戳相同，要按 logIndex 排序决定开盘价和收盘价。水位线设成“最大区块时间减一个容忍延迟”，例如几秒到几十秒。', '迟到数据：设 allowed lateness，窗口关闭后到达的数据更新已发出的结果并发修正；再晚的进旁路输出（side output），由离线任务补算。重组撤销同样触发重算，聚合要能处理撤回（撤回流或负值记录），否则实时数会偏大。', '分工：实时链路只算对新鲜度敏感、允许事后修正的指标（监控、告警、实时看板、K 线）；需要精确和可复算的指标（对外报表、收入）放在仓库里按最终确定的数据算，实时结果以它为准定期校正。', '突发流量（新币上线）：按池子分区，热点池子单独分区或单独实例；推送端合并更新（同一窗口只推最新一版），客户端掉线重连后按序号补齐。'],
      fu: ['水位线设太短和太长各有什么后果？', '同一个池子的事件分到不同分区会怎样？（顺序丢失，开高低收会算错。）'],
      trap: '说“开了 Kafka 的 Exactly-Once 就不会重复写库”（Kafka 事务只覆盖 Kafka 内部）；或者按处理时间开窗，管道一卡顿，数就挪到了错误的分钟；或者把实时窗口的结果直接当成对外报表。', ref: ['m09-8', 'm04-10'] },
    /* ---------- 仓库、建模与数据质量 ---------- */
    { sub: '仓库、建模与数据质量', q: '要在 ClickHouse 里存全链 ERC-20 转账（百亿行级），支持“按代币查某段时间流水”和“按地址查历史”。表怎么设计？重组和重复写入怎么去重？', lv: '高', type: '系统设计',
      pts: ['引擎：<code>ReplacingMergeTree(version, is_deleted)</code>，排序键就是去重键，例如 <code>ORDER BY (chain_id, token, block_number, log_index, block_hash)</code>；按月分区 <code>PARTITION BY toYYYYMM(block_time)</code>，方便按分区重建和过期。键里带 block_hash，新旧分支的行不会互相覆盖，墓碑行只命中被撤销的那一行。', '两种查询路径排序需求不同：按代币查走主表；按地址查另建一张按 <code>(address, block_number)</code> 排序的表，由物化视图从主表写入，转账的 from 和 to 各写一行。', '去重是后台合并时异步做的，查询时可能还看到重复。需要精确结果时用 <code>FINAL</code> 或 <code>argMax</code> 按版本取最新，代价是更慢。', '列类型：地址和哈希用 <code>FixedString</code>，金额用 <code>UInt256</code> 或 <code>Decimal</code>，不用 Float64；对 address 加跳数索引（如 bloom filter）只是辅助。', '估算：100 亿行、每行约 150 字节，原始约 1.5 TB；按 5 倍压缩约 300 GB，两张表约 600 GB。'],
      fu: ['为什么不在 ClickHouse 里直接 <code>UPDATE</code> / <code>DELETE</code>？（mutation 是重写数据分片的重操作，不适合高频小改动。）', '按地址的表由物化视图写入，主表写了墓碑行，按地址的表怎么同步撤销？'],
      trap: '以为 ReplacingMergeTree 写入后立刻去重，或者用 Float64 存金额。前者让聚合结果偶尔偏大，后者让大额代币丢精度。', ref: ['m04-10', 'm01-8'] },
    { sub: '仓库、建模与数据质量', q: '手写一个 dbt 增量模型：从解码后的 Swap 事件生成 <code>dex_trades</code>。晚到数据、重组和重复执行怎么处理？', lv: '高', type: '手写代码',
      pts: ['配置：<code>{{ config(materialized=&#39;incremental&#39;, incremental_strategy=&#39;merge&#39;, unique_key=[&#39;blockchain&#39;, &#39;tx_hash&#39;, &#39;evt_index&#39;], partition_by=[&#39;block_month&#39;]) }}</code>；唯一键用交易哈希 + 日志序号，不能只用 tx_hash。', '增量条件：<code>{% if is_incremental() %} WHERE block_time &gt;= (SELECT max(block_time) FROM {{ this }}) - interval &#39;3&#39; day {% endif %}</code>。回看一个窗口而不是只取“比上次新”的数据，晚到的行能在下次运行时被 merge 覆盖。', '重组：被回滚的块在上游消失后，merge 只会更新和插入，不会删除。要么只消费已最终确定的数据，要么在窗口内先删后插（<code>delete+insert</code> 策略），并定期全量对账。', '测试：<code>unique</code>（组合唯一键）、<code>not_null</code>、金额非负、和源表条数对账；价格 JOIN 后检查行数没有放大。', '重复执行幂等：同一窗口跑两次结果相同，这是增量模型最基本的验收。'],
      fu: ['回看窗口设多长？太长和太短各有什么代价？', '模型逻辑改了（例如修了一个口径 bug），历史数据怎么办？（全量重建或按分区回填。）'],
      trap: '增量条件写成 <code>block_time &gt; max(block_time)</code>。晚到的数据永远进不来，重组替换的块也不会被修正。', ref: ['m04-10', 'm12-4'] },
    { sub: '仓库、建模与数据质量', q: '要建一张统一的“转账表”（或资产变动表），同时装 EVM 链、Solana 和比特币的数据。三种链的模型差在哪？表结构怎么设计才不丢信息？', lv: '高', type: '系统设计',
      pts: ['EVM：代币转账来自日志（如 ERC-20 <code>Transfer</code>），原生币转账来自交易和内部调用（traces）；一行 = 一条日志或一次调用，有明确的 from 和 to。', '比特币是 UTXO：一笔交易多个输入、多个输出，没有“从 A 转给 B”这一行；输入和输出之间不能一一配对。常见做法是存两张表（输入、输出），转账表只是视图；余额 = 未花费输出之和。', 'Solana：代币余额在代币账户（常见是关联代币账户 ATA）里，转账发生在代币账户之间，要通过代币账户的 owner 映射回钱包；程序间调用产生的转账在内部指令（inner instructions）里；第一个签名者是手续费支付者，常由应用代付，不一定是用户。', '统一表的设计：公共列（链、块、时间、交易哈希、序号、资产、数量、方向）加每条链的原始标识（EVM 的 log_index、Solana 的指令路径、比特币的 vout）；保留原始的代币账户或输出引用，不要在入库时就抹平成“钱包地址”。', '另一种常见的统一模型是“资产变动”：每条记录是（链、交易、地址、资产、变动数量、序号），正负表示进出。账户模型从事件和 trace 产生；UTXO 把输入记为负、输出记为正；Solana 用交易元数据里的前后余额和代币余额差；手续费单独一条。', '口径提醒写进表文档：同一个“活跃地址数”在三条链上含义不同，跨链比较要先说明。'],
      fu: ['Solana 上一个代币的“持有人数”应该按代币账户还是 owner 去重？', '比特币一个地址可以对应多种脚本类型，余额怎么算？找零输出能不能识别？（按脚本或描述符归集，地址只是展示格式；找零只能靠启发式，结果是估计。）'],
      trap: '把比特币强行拆成“输入地址 → 输出地址”的配对行，或者把 Solana 的代币账户当钱包，下游所有用户数指标都会错。', ref: ['m06-1', 'm06-6', 'm12-5'] },
    { sub: '仓库、建模与数据质量', q: '分析团队报告：一张下游表（某协议每日成交量）从昨天起数字明显偏低。你负责上游管道，怎么定位？以后怎么让这类问题先被你发现？', lv: '中', type: '场景排障',
      pts: ['先看新鲜度：这张表和它所有上游表的最新数据时间，是不是某一层卡住了（任务失败、积压、节点落后）。', '沿血缘往上查：用 dbt 或数据目录的血缘图，找出这张表依赖的模型，逐层比较昨天和前天的行数，找出第一个变少的那层。', '常见源头：某条链的 RPC 返回缺日志的块；合约升级后事件签名变了，解码失败的日志进了死信队列；ABI 或合约白名单更新漏了新地址；上游表改了列名或类型。', '修复后按受影响的分区回填，并通知下游重跑依赖的模型。', '预防：每张关键表设新鲜度 SLA 和行数波动检查；解码失败率和死信队列长度告警；上游 schema 或 ABI 变更时自动列出受影响的下游表并通知负责人。'],
      fu: ['行数正常但金额偏低，可能是什么原因？（价格表缺数据、decimals 映射错。）'],
      trap: '先去改下游的 SQL，没有确认上游数据是不是完整。管道岗的第一责任是证明“数据到齐了”。', ref: ['m04-10', 'm02-11'] },
    /* ---------- DEX 数据与价格 ---------- */
    { sub: 'DEX 数据与价格', q: 'Uniswap V3 池子的 <code>slot0</code> 返回 <code>sqrtPriceX96</code>。怎么换算成人能看的价格？举一个 USDC / WETH 池子的例子。', lv: '初', type: '手写代码',
      pts: ['定义：<code>sqrtPriceX96 = √(token1 原始数量 ÷ token0 原始数量) × 2^96</code>。所以原始价格 = (sqrtPriceX96 ÷ 2^96)²，单位是“每个 token0 最小单位值多少个 token1 最小单位”。', '再按精度换算：人读价格 = 原始价格 × 10^(token0 精度 − token1 精度)。token0、token1 按地址大小排序，不按你习惯的报价方向。', '算一算（示例）：主网 USDC / WETH 池，USDC 地址更小所以是 token0（6 位），WETH 是 token1（18 位）。若 sqrtPriceX96 = 20,000 × 2^96 ≈ 1.5846 × 10^33，原始价格 = 20,000² = 4 × 10^8；乘 10^(6 − 18) 得 4 × 10^-4 WETH / USDC，倒过来是 2,500 USDC / WETH。', '代码用大整数：<code>usdcPerWeth = 2n**192n * 10n**18n / (s * s * 10n**6n)</code>。s² 最大约 2^320，不能用 64 位浮点直接平方再除。', '也可以从 tick 算：价格 = 1.0001^tick；这个例子 tick 约为 198,079（向下取整）。tick 是离散的，精确价格以 <code>sqrtPriceX96</code> 为准。'],
      fu: ['池子的“当前价格”和一笔成交的成交均价有什么区别？（当前价格是边际价格，成交均价 = 输出数量 ÷ 输入数量，大单会偏离。）', 'V2 池子的价格怎么算？（两边储备相除，同样要按精度换算。）'],
      trap: '把 token0、token1 的顺序当成“基础币 / 计价币”，或者忘了精度差，算出来差 10^12 倍。', ref: ['m05-2', 'm10-3'] },
    { sub: 'DEX 数据与价格', q: '你们某个池子的 24 小时成交量是 DEX Screener 的两倍。你会怎么查？', lv: '中', type: '场景排障',
      pts: ['先对口径：成交量按单边计还是两边相加；用哪一边的金额折美元；对方是否过滤了刷量或异常交易。两边都按单边计、同一时间窗口，再比。', '再对条数：取同一个池子、同一个小时，把你的成交列表和链上 Swap 事件逐笔对。条数多一倍，多半是重复计数；条数一样、金额翻倍，多半是金额或价格算错。', '重复计数的常见原因：同一笔成交既从池子的 Swap 事件记了一次，又从路由合约的事件记了一次；多跳交易每一跳都算进了“这个池子”；重试或重组后没按 <code>(tx_hash, log_index)</code> 去重。', '金额错的常见原因：精度换算错；用了被操纵的小池子价格折美元；V3 的 <code>amount0</code>、<code>amount1</code> 一正一负，取了绝对值又两边相加。', '修完以后：把对账做成每日任务，抽样几个大池子和公开数据源比较，偏差超过阈值告警；口径写进接口文档。'],
      fu: ['聚合器一笔交易经过三个池子，成交量该怎么记？（每个池子各记自己那一跳；按交易汇总时只记用户的输入或输出，不要把三跳加起来。）', '怎么识别刷量？（同一地址或资金同源的地址反复对倒、成交前后余额几乎不变。）'],
      trap: '先怀疑对方数据错。公开数据源口径不一定和你一样，但条数和金额逐笔对一遍，问题通常在自己这边。', ref: ['m05-2', 'm12-4'] },
    { sub: 'DEX 数据与价格', q: '某代币昨天价格正常，今天在一个小池子里被拉高 100 倍，持有它的用户钱包首页总资产跟着暴涨。设计一个能防住这种情况的价格服务。', lv: '高', type: '系统设计',
      pts: ['候选池子：只收录已知工厂创建的池子；每个池子算流动性（计价一侧折美元的储备，V3 按当前价格附近的流动性），低于门槛（例如 1 万美元，示例值）不参与定价。', '定价路径：代币先对锚定资产（USDC、USDT、WETH 等）定价，锚定资产再折美元；多个池子取按流动性加权的中位数，不取最新一笔成交价。', '跳变检测：新价格相对过去一段时间的均价或 TWAP 偏离超过阈值（例如 50%，示例值），而成交量和流动性没有同步放大，就标记“可疑”，先沿用旧价格，等多个区块确认后再接受。', '资产估值：总资产按“能卖出的价值”封顶，例如按池子深度算出卖掉全部持仓能拿回多少，而不是数量 × 价格；没有可信价格或被标为垃圾代币的，不计入总资产，单独显示。', '可观测：每个价格带来源池、流动性、置信度和更新时间；价格异常和人工复核都有记录；对头部代币和公开价格源每天对账。'],
      fu: ['一个新代币只有一个池子、流动性 3 千美元，要不要显示价格？（可以显示，但标注低流动性，不计入总资产。）', '垃圾代币的判定规则有哪些？误杀了正常代币怎么办？（例如首尾相同的仿冒地址转入、无法卖出、合约在黑名单；误杀要有申诉和复核通道。）'],
      trap: '用最新一笔成交价当代币价格，或者只按池子数量平均。攻击者可以在一个小池子里用很少的钱把价格拉到任意高。', ref: ['m05-2', 'm10-6'] },
    { sub: 'DEX 数据与价格', q: '一个 Uniswap V4 池子挂了 hook，一笔交易里发出多个事件。你怎么把它解析成一笔成交？怎么验证解析对不对？', lv: '中', type: '八股',
      pts: ['V4 所有池子都在一个 PoolManager 合约里，事件里没有池子地址，只有 <code>PoolId</code>（PoolKey 的哈希）。先监听 <code>Initialize</code> 事件，建 PoolId 到币对、费率、tickSpacing、hook 地址的映射。', '<code>Swap</code> 事件的 <code>sender</code> 是调用 PoolManager 的合约（通常是路由），不是用户；用户要从交易的发起者或路由的事件里找。', 'V4 用闪电记账（flash accounting）：一笔交易里的多次兑换最后才结算，ERC-20 的 Transfer 是净额，不能拿它对应到单次兑换。原生 ETH 在 V4 里直接以 <code>address(0)</code> 表示，不经过 WETH。', 'hook 可以在兑换前后改变金额（返回 delta），也可以自己再发起兑换或收费，所以 Swap 事件里的数量不一定等于用户实际付出和收到的。解析时按交易汇总：用户实际付出 = 进入 PoolManager 的净额，收到 = 结算给用户的净额，再和 Swap 事件对照，差额归到 hook。', '验证：挑 20 笔有代表性的交易（普通兑换、多跳、带 hook 收费、原生 ETH），用 trace 或余额差算出用户的真实收支，和解析结果逐笔比对，写成回归测试。'],
      fu: ['同一笔交易里有两个 Swap 事件，一个是用户的，一个是 hook 自己做的，怎么区分？（看调用链：hook 发起的兑换出现在 hook 回调内部。）', '遇到一个没有 ABI 的 fork 合约，你怎么开始解析？（先比事件签名和函数选择器，再拿几笔交易的 trace 看资金流向。）'],
      trap: '按池子地址去找 V4 的事件，或者把每个 Swap 事件都直接当成一笔用户成交。', ref: ['m10-3', 'm05-2'] },
    /* ---------- 索引方案选型 ---------- */
    { sub: '索引方案选型', q: '同一份 NFT 市场和质押数据，用 The Graph 子图（或 Goldsky、Ponder 这类方案）和自建索引器各有什么好处？你怎么选？', lv: '初', type: '八股',
      pts: ['子图和托管方案：写映射函数和 schema 就能跑，重组处理、存储、GraphQL 接口都现成，上手快；代价是重放速度、复杂的跨合约或跨链关联、自定义存储和成本受平台限制。', '自建索引器：完全控制存储、延迟和重放，可以接 trace、做多链统一模型，可以和公司现有的 Kafka、数据库体系打通；代价是自己处理重组、回填、监控和值班。', '怎么选：数据只服务一个前端、合约少、团队小，用托管方案；需要多链统一视图、低延迟推送、和链上逐条对账、或数据量很大，自建。也常见两者并存：托管方案先上线，核心数据逐步迁到自建。', '不管哪种，都要做幂等键 <code>(chain_id, tx_hash, log_index)</code> 和链上抽样对账，接口带块号。', '迁移时双写一段时间，按区块区间对账，再切流量，保留回退。'],
      fu: ['托管方案出故障，你的服务怎么降级？', '数据从哪来更划算：自建节点、RPC 供应商，还是直接买 Dune、Allium 这类数据？'],
      trap: '只比较“开发快不快”，不谈重放时间、数据能否对账和平台故障时怎么办。', ref: ['m04-10', 'm01-8'] },
  ],
  hands: [
    { t: '实现：处理重组的仓库写入器（Python）', time: '45 分钟',
      prompt: '<p>你在写一个把 ERC-20 转账写进 ClickHouse 的写入器。表结构如下，用墓碑行处理重组：</p>' + code('sql', `CREATE TABLE erc20_transfers (
  chain_id UInt32, block_hash FixedString(32), log_index UInt32,
  block_number UInt64, block_time DateTime,
  token FixedString(20), from_addr FixedString(20), to_addr FixedString(20),
  amount UInt256, version UInt64, is_deleted UInt8
) ENGINE = ReplacingMergeTree(version, is_deleted)
PARTITION BY toYYYYMM(block_time)
ORDER BY (chain_id, token, block_number, log_index, block_hash);`) + '<p>实现 <code>Writer.on_block(block)</code>，返回要写入的行：</p><ul><li>父哈希等于本地链头：正常写入，<code>is_deleted = 0</code>。</li><li>同一个块重复投递：什么都不写。</li><li>父哈希对不上：用 <code>fetch(hash)</code> 沿新分支往回找共同祖先，先为每个孤块的行写一条更高版本、<code>is_deleted = 1</code> 的墓碑行，再按高度写入新分支。</li><li>回滚深度超过 <code>max_depth</code>：抛异常，停止推进。</li><li>验收：链 a1 → a2 → a3（a3 有两条转账）后，直接收到 c4（父 c3，c3 的父 a2）：应输出 a3 的两条墓碑行和 c3 的一条新行，链变成 a2、c3、c4。</li></ul>',
      ans: () => `<p>思路：本地只保留最近 <code>max_depth</code> 个块；用一个单调递增的版本号，保证墓碑行和新写入的行总比旧行版本高。</p>${code('python', `
from dataclasses import dataclass, field

@dataclass
class Block:
    number: int
    hash: str
    parent: str
    logs: list = field(default_factory=list)   # [(log_index, token, frm, to, amount)]

class ReorgError(Exception):
    pass

class Writer:
    def __init__(self, chain_id, fetch, max_depth=64):
        self.chain_id, self.fetch, self.max_depth = chain_id, fetch, max_depth
        self.chain = []          # 规范链上最近的块，按高度递增
        self.version = 0         # 单调递增：同一键后写的行版本更高

    def _rows(self, b, deleted):
        self.version += 1
        return [(self.chain_id, b.hash, li, b.number, tok, f, t, amt, self.version, int(deleted))
                for (li, tok, f, t, amt) in b.logs]

    def on_block(self, b):
        hashes = {x.hash for x in self.chain}
        if b.hash in hashes:
            return []                                    # 重复投递：幂等
        if not self.chain or b.parent == self.chain[-1].hash:
            self.chain.append(b)
            self.chain = self.chain[-self.max_depth:]
            return self._rows(b, False)
        branch = [b]                                     # 沿新分支往回找共同祖先
        while branch[-1].parent not in hashes:
            if len(branch) > self.max_depth:
                raise ReorgError('reorg deeper than max_depth: stop and page')
            branch.append(self.fetch(branch[-1].parent))
        anc = branch[-1].parent
        i = next(k for k, x in enumerate(self.chain) if x.hash == anc)
        out = []
        for old in reversed(self.chain[i + 1:]):         # 先撤销孤块（从高到低）
            out += self._rows(old, True)
        self.chain = self.chain[:i + 1]
        for nb in reversed(branch):                      # 再按高度写入新分支
            self.chain.append(nb)
            out += self._rows(nb, False)
        self.chain = self.chain[-self.max_depth:]
        return out
`)}<p>用验收数据在 Python 3 里跑过：输出 a3 的两条墓碑行（版本 4、<code>is_deleted = 1</code>）和 c3 的一条新行（版本 5），链变成 a2、c3、c4；重复投递 a3 返回空；一条 5 个块长、和本地链没有共同祖先的分支触发 <code>ReorgError</code>。</p><p>能继续讲的点：</p><ul><li>墓碑行和原行的 <code>block_time</code> 相同，落在同一分区；ClickHouse 的合并去重不跨分区，这一点不能破坏。</li><li>排序键里带 <code>block_hash</code>，新分支同一高度、同一序号的行不会覆盖旧行，墓碑只命中被撤销的那一行。</li><li>版本号要在重启后继续递增：从持久化的游标表恢复，或直接用“写入时间 + 序号”。</li><li>本地链状态和写入要原子：先写 ClickHouse 成功再更新游标，崩溃重放时靠排序键幂等。</li><li>查询时用 <code>FINAL</code> 隐藏墓碑和旧版本；按地址的物化视图也要收到墓碑行，否则那张表撤销不了。</li></ul>`,
      rubric: ['正常、重复、重组、超深四种情况都覆盖，并能用验收数据说明输出。', '先撤销孤块、再写新分支，版本号单调递增。', '能解释为什么排序键要带 block_hash、墓碑行要在同一分区。', '超过最大深度时停止并告警，而不是继续推进。', '能说出生产版的改进：版本号持久化、游标与写入的顺序、下游物化视图的撤销。'] },
    { t: '手写：可重放的事件索引器核心（游标、重组回滚、幂等写入）', time: '45 分钟',
      prompt: '<p>实现一个事件索引器的核心循环。链通过接口提供：<code>Head()</code>、<code>HeaderByNumber(n)</code>（当前规范链上的块头）、<code>LogsByBlockHash(hash)</code>。事件是已解码的存取款：<code>(user, delta)</code>。要求：</p><ul><li><code>Step()</code> 每次推进一个块；新块的 <code>parentHash</code> 和已处理的上一块哈希接不上时，回滚到共同祖先，再继续。</li><li>同一个块被重复处理不会重复记账。</li><li>重组深度超过上限时停下并返回错误，不自动删数据。</li><li>余额是原始事件的纯函数：新建一个索引器从头跑，结果必须和增量跑出来的一致。</li><li>验收用例：链上 1–5 块每块给 alice +10；随后 4、5 块被替换，新分叉 4′ 给 bob +7、5′ 给 alice −5、6′ 给 bob +1。最终 alice = 25、bob = 8，游标在 6。</li></ul><p>面试里用 Go 或 TypeScript 都常见，下面用 Go 给参考解，和 <a href="#m01-8">M01.8</a> 的设计一致。</p>',
      ans: () => `<p>思路：游标只前进一块；先比父哈希再取日志；日志按区块哈希取，并校验每条日志的 <code>BlockHash</code>；写入用“交易哈希 + 日志序号”做唯一键的 upsert；回滚时从游标往回逐块比对规范链的哈希，删掉对不上的块的事件。生产中“写事件 + 块头 + 游标”和“回滚”都各自在一个数据库事务里完成。</p>${code('go', `
package indexer

import (
	"errors"
	"fmt"
	"sort"
)

type Header struct {
	Number       uint64
	Hash, Parent string
}

// 一条已解码的事件：Deposit(user, amount) 为正，Withdraw 为负
type Log struct {
	BlockNumber   uint64
	BlockHash, Tx string
	Index         uint
	User          string
	Delta         int64
}

func (l Log) key() string { return fmt.Sprintf("%s:%d", l.Tx, l.Index) } // 唯一键：交易哈希 + 日志序号

type Chain interface {
	Head() (uint64, error)
	HeaderByNumber(n uint64) (Header, error) // 当前规范链上的块头
	LogsByBlockHash(h string) ([]Log, error) // 按区块哈希取日志（EIP-234），不按区块号
}

var ErrDeepReorg = errors.New("reorg deeper than limit, need manual check")

type Indexer struct {
	ch            Chain
	Confirmations uint64 // 只处理到 head - Confirmations
	MaxReorg      uint64
	cursor        uint64            // 已处理到的块号
	headers       map[uint64]Header // 已处理块的块头（生产中只留最近 MaxReorg 个）
	events        map[string]Log    // 原始事件层：唯一键去重
}

func New(ch Chain, conf, maxReorg uint64) *Indexer {
	return &Indexer{ch: ch, Confirmations: conf, MaxReorg: maxReorg,
		headers: map[uint64]Header{}, events: map[string]Log{}}
}

// Step 最多推进一个块；返回是否有进展。生产中每一步是一个数据库事务。
func (ix *Indexer) Step() (bool, error) {
	head, err := ix.ch.Head()
	if err != nil {
		return false, err
	}
	n := ix.cursor + 1
	if head < ix.Confirmations || n > head-ix.Confirmations {
		return false, nil
	}
	h, err := ix.ch.HeaderByNumber(n)
	if err != nil {
		return false, err
	}
	if prev, ok := ix.headers[ix.cursor]; ok && h.Parent != prev.Hash {
		return true, ix.rollback() // 父哈希接不上：发生重组
	}
	logs, err := ix.ch.LogsByBlockHash(h.Hash)
	if err != nil {
		return false, err
	}
	for _, l := range logs {
		if l.BlockHash != h.Hash { // 节点返回的数据和块头不一致：整块重试
			return false, fmt.Errorf("log from %s, want %s", l.BlockHash, h.Hash)
		}
	}
	// ---- 以下在同一个事务里提交：事件 + 块头 + 游标 ----
	for _, l := range logs {
		ix.events[l.key()] = l // upsert，重复处理同一块不会重复记
	}
	ix.headers[n] = h
	ix.cursor = n
	return true, nil
}

// 回退到和规范链的共同祖先，删除之后的事件和块头
func (ix *Indexer) rollback() error {
	start := ix.cursor
	for ix.cursor > 0 {
		canon, err := ix.ch.HeaderByNumber(ix.cursor)
		if err != nil {
			return err
		}
		if canon.Hash == ix.headers[ix.cursor].Hash {
			return nil // 找到共同祖先
		}
		if start-ix.cursor+1 > ix.MaxReorg {
			return ErrDeepReorg // 超过上限：停下告警，不自动删数据
		}
		for k, l := range ix.events {
			if l.BlockNumber == ix.cursor {
				delete(ix.events, k)
			}
		}
		delete(ix.headers, ix.cursor)
		ix.cursor--
	}
	return nil
}

// 派生状态是原始事件的纯函数：换代码版本后可以从事件层重算
func (ix *Indexer) Balances() map[string]int64 {
	keys := make([]string, 0, len(ix.events))
	for k := range ix.events {
		keys = append(keys, k)
	}
	sort.Strings(keys) // 固定顺序，结果与 map 遍历顺序无关
	b := map[string]int64{}
	for _, k := range keys {
		l := ix.events[k]
		b[l.User] += l.Delta
	}
	return b
}

func (ix *Indexer) Cursor() uint64 { return ix.cursor }
`)}<p>按验收用例走一遍：处理到 5 后，链上 4、5 被替换。游标在 5，下一块是 6′，它的父哈希是 5′，和本地记录的 5 对不上，于是回滚：5 的规范哈希变了，删；4 也变了，删；3 一致，停在 3。之后依次处理 4′、5′、6′。alice = 3 × 10 − 5 = 25，bob = 7 + 1 = 8。</p><p>本地已用 <code>go test</code> 跑过三个场景：重组后结果正确、从零重放结果一致、重复处理同一块不重复记账；另有一个用例验证重组超过上限时返回 <code>ErrDeepReorg</code>。</p><p>已知简化：派生余额每次全量重算，生产中按块存增量或定期做快照；回滚时遍历全部事件删除，生产中用 <code>DELETE ... WHERE block_number &gt; 祖先块号</code>；块头只需保留最近“最大重组深度”个。</p>`,
      rubric: ['正确性：父哈希接不上就回滚到共同祖先；日志按区块哈希取并校验，不按区块号范围取。', '幂等：唯一键是交易哈希 + 日志序号，重复处理同一块结果不变。', '安全边界：重组过深时停下告警，而不是一路删到创世块。', '可重放：派生状态只依赖原始事件，遍历顺序固定，从零重跑结果一致。', '能说出生产差异：事务边界、确认数策略、RPC 限流和多节点交叉校验。'] },
  ],
  proj: {
    best: [
      ['可重放索引器 + 列式仓库：按区块哈希取日志、父哈希校验与共同祖先回滚、幂等写入、回填、从零重放结果一致，附对账报告', '你能做管道的正确性和监控，数据能和链上逐条对上，不只会搭组件', ['m01-8', 'm04-10']],
      ['冷热两条链路的小平台：在线余额 API（延迟实测）+ ClickHouse 全历史查询', '你懂不同存储的取舍，并能量化延迟', ['m01-8', 'm04-10']],
      ['同一张转账表接两条不同模型的链（EVM + Solana 或比特币），写出模型差异文档', '你能处理多链统一模型', ['m06-1', 'm06-6']],
      ['DEX 成交解析器 + 价格服务：V2、V3、V4 各一种池子，流动性门槛和跳变检测，附 20 笔真实交易的预期结果', '你能把链上事件变成业务能用、算得对的数据，并且知道价格会被操纵', ['m05-2', 'm10-3', 'm10-6']],
      ['Swap 事件到 K 线的实时服务：Kafka 分区、乱序与迟到、重组撤回、压测报告', '你懂流式管道的顺序、幂等和背压，能扛住新币上线的流量', ['m09-8']],
    ],
    resume: '<ul><li>用 Go 写多链 ERC-20 转账索引器，按区块哈希取日志并校验 <code>logIndex</code> 连续性，父哈希校验与共同祖先回滚，幂等写入 PostgreSQL 与 ClickHouse；演练 3 块深度重组回滚无重复、无遗漏，从零重放 30 天数据与增量结果逐行一致，每日与备用 RPC 对账条数和金额差异为 0（数字以你自己的实测为准）。</li><li>设计 ClickHouse 转账表（ReplacingMergeTree + 按地址物化视图），在 2 亿行测试数据上，按地址查最近 1,000 条转账 P95 在 100 毫秒以内（本机测量，以你自己的实测为准）。</li><li>写 DEX 成交解析器和价格服务：覆盖 V2、V3、V4（含 hook）三类池子，20 笔真实交易的回归测试全部通过；加入流动性门槛和跳变检测后，回放一周数据，被操纵小池子导致的异常估值从 37 次降到 0（数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '写“处理过 PB 级数据”却说不出表设计、分区和一次查询的成本。',
      '只列 Kafka、Flink、ClickHouse 等组件名，没有一句话说明数据正确性怎么保证。',
      '写“熟悉链上数据”，作品却只有 Dune 查询和看板，没有一行采集或解析代码。',
      '作品只跑在链头，从没演练过重组、回填和链上对账，只演示“能把事件存进数据库”。',
      '金额存成 float / double 或 JS 的 Number，面试官打开代码第一眼就会看到。',
      '写“支持 N 条链”，说不出每条链的确认策略和数据延迟。',
    ]
  },
  mock: { scene: '系统设计面 · 60–75 分钟 · 交易所链上数据组', turns: [
    ['面', '我们要给钱包、风控和分析三个团队供链上转账数据。先说说你会怎么从节点取数据、怎么分层。'],
    ['差', '每隔几秒调一次 <code>eth_getLogs</code>，区块范围是上次的块号加 1 到 latest，结果进 Kafka，再进 ClickHouse，大家都从 ClickHouse 查。', '按块号范围取会混进重组前的块，没有块哈希游标和去重键；一套存储也满足不了三种需求：钱包要低延迟点查，分析要全历史扫描，风控要实时流。'],
    ['好', '我先问三个团队各要什么：钱包要 2 秒内的余额点查，风控要实时事件流，分析要全历史。采集一次推进一个块：先比父哈希，接得上再按区块哈希取日志并校验。解码后的事件流写 Kafka，三条出口：热链路写在线库给钱包，风控直接订阅 topic，冷链路写 ClickHouse 给分析。每条数据都带链、块哈希、交易哈希和日志序号，各层按这几个字段幂等。', '先问需求再分层，有游标、哈希校验和贯穿所有链路的幂等键。'],
    ['面', '以太坊重组了 2 个块，钱包已经给用户推了一条“收到 100 USDC”。三条出口分别怎么办？'],
    ['好', 'Kafka 上先按块发孤块的撤回消息、再发新块，同一条链同一个分区保证顺序；在线库在一个事务里按块哈希回退余额和游标；ClickHouse 写同键高版本的墓碑行。资金类推送在确认前本来就标“待确认”，被撤回的交易补发更正。风控如果不会处理撤销，就让它订阅只含最终确定数据的 topic，代价是大约 13 分钟的延迟，这个取舍要风控自己选。', '三条出口和用户侧都有处理，并把取舍交给业务方决定。'],
    ['面', 'ClickHouse 里按天聚合的物化视图呢？'],
    ['差', '墓碑写进去，聚合会自己更新。', '错误。物化视图只处理新插入的行，已经累加进聚合表的数不会自己减回去。'],
    ['好', '物化视图只对新插入的数据生效，墓碑行进去时要带负的金额，用能抵消的引擎（比如 CollapsingMergeTree 的 sign 列）；或者聚合表只从最终确定的数据生成，链头部分查询时现算。', '知道物化视图的局限，并给出两种可行办法。'],
    ['面', '如果节点偶尔少返回几条日志，而且不报错呢？'],
    ['好', '整块取、不加过滤时，块内 <code>logIndex</code> 应该从 0 连续，出现空洞就重取；再用 <code>eth_getBlockReceipts</code> 数日志条数核对。热门合约和资金相关的数据对第二家供应商抽样交叉核对。落后链头若干块时再扫一遍最近窗口。', '给出了独立于这次请求的核对手段，并控制了成本。'],
    ['面', '现在要接一条新链，三年历史两周内回填。回填完了，你怎么向我证明数据是完整的？'],
    ['好', '按 2 秒出块，三年约 4,730 万块，回填按高度分段并发，只处理已最终确定的区间。证据分三层：每段高度连续、父哈希逐块衔接；每块交易数和节点区块头一致；抽 100 个地址在 5 个历史高度用 RPC 查余额，和仓库累加的余额对账。再和另一家数据源比日级条数，结果写成报告附在工单里。', '从数据量推到做法，证据从结构完整到数值正确，可复查。'],
    ['面', '你简历写“从零重放结果一致”，怎么验证的？'],
    ['好', '派生表是原始事件的纯函数。我用同一份原始数据，一次增量跑、一次删库从零跑，导出按主键排序后逐行比对，差异为 0；中间故意注入了两次重组和一次重复处理同一块。早期出过一次不一致，是派生计算依赖了 map 遍历顺序，改成按键排序后消失。', '有方法、有注入的故障，还有一个真实的 bug，可信度高。'],
  ] },
  ask: [
    '数据从哪来：自建节点、RPC 供应商，还是买 Dune、Allium 这类数据？trace 和归档数据的成本谁来管？——决定你是写摄取还是写转换，也看基础设施条件。',
    '现在接了多少条链、每天多少数据？新链接入一般要多久，谁决定接不接？最大的成本在存储、计算还是 RPC？——看工程规模、技术债和优化方向。',
    '数据的主要消费方是谁：钱包、DEX、风控、分析还是对外 API？数据契约、延迟和新鲜度 SLA 写在哪里？——了解你要对谁负责、入职后的优先级。',
    '现在怎么衡量数据准确性？最近一次数据事故是什么，怎么发现、怎么回填的？——看团队是否有对账体系和监控。',
    '值班怎么排？新币上线、行情剧烈时有没有专门的预案？——了解压力来源。',
  ],
  red: [
    '说“链上数据都用第三方 API 拿就行”，却答不出重组和对账怎么处理：岗位可能只是调接口搬数据。',
    '面试中要求你在自己电脑上运行对方给的项目或“数据采集脚本”、或连接钱包签名：典型求职诈骗手法，常用于植入木马或盗币。',
    '带回家作业的工作量是几周，或者内容就是对方产品里的一个真实功能：可能在白嫖开发。',
    '说不清数据出错时谁负责、怎么修，修数靠直接改生产库：出了问题责任容易落到个人。',
    '无法说明公司主体和发薪主体，只用代币发薪、不签合同，或者要求用个人钱包收款：法律和收入都没有保障。',
  ],
  check: [
    '能说出一条日志的字段、<code>eth_getLogs</code> 的坑，以及以太坊三个区块标签和 Solana、比特币对应的概念。',
    '能解释唯一键为什么不能只用 tx_hash、什么时候要带 block_hash，以及 Kafka 至少一次投递下怎么保证幂等。',
    '能讲出两种发现 <code>eth_getLogs</code> 漏数据的方法。',
    '能用 trace 找出合约内部的原生币转账，说出只看 Transfer 或 <code>transactions.value</code> 会漏掉哪几类数据。',
    '能讲清一次重组在 Kafka 撤回消息、在线库、ClickHouse、下游聚合和用户推送上分别怎么处理。',
    '能估算一条新链三年回填的块数和时间，并说出三层完整性证据。',
    '能画出冷热两条链路，并说明为什么不合成一套。',
    '能设计 ClickHouse 转账表的排序键、分区和去重，并估算存储；能写出带回看窗口的 dbt 增量模型。',
    '能说出比特币、Solana 进统一转账表时各要保留什么原始信息。',
    '能说清 Kafka 的 Exactly-Once 覆盖到哪里，K 线聚合时乱序、迟到和重组撤销怎么处理。',
    '能把一个 <code>sqrtPriceX96</code> 换算成 USDC 计价的 ETH 价格，讲出价格服务防操纵的三层做法，说出 V4 事件和 V2、V3 的三点不同。',
    '能在 45 分钟内写出本页两道实操题中的任意一道，并用验收用例手算一遍。',
  ],
  sources: [
    ['OKX：Senior/Staff Engineer - Web3 - Onchain Data', 'https://job-boards.greenhouse.io/okx/jobs/7990958003'],
    ['OKX：Senior/Staff Engineer - Blockchain Parsing', 'https://job-boards.greenhouse.io/okx/jobs/8157974003'],
    ['Coinbase：Software Engineer - Crypto Data Foundations', 'https://www.coinbase.com/careers/positions/8304038?gh_jid=8304038'],
    ['Phantom：Senior Engineer, Backend (Data Platform)', 'https://jobs.ashbyhq.com/phantom/b7d0a7f7-c1d0-43c3-936f-c97ff46ee72e'],
    ['Gate：Web3 研发工程师（资深）— 行情 / 数据中台方向', 'https://jobs.lever.co/gate/a98691de-7f6e-47c4-be78-1ebe7fd504c1'],
    ['V2EX：香港团队招链上数据开发工程师（Onchain Data Engineer）', 'https://www.v2ex.com/t/1242471'],
    ['Swell Network：Blockchain Engineer, Indexers（已关闭，付费索引器作业）', 'https://jobs.framework.ventures/companies/swell-network/jobs/75607687-blockchain-engineer-indexers'],
    ['Glassdoor：OKX（OKG）面试评价', 'https://www.glassdoor.com/Interview/OKG-Interview-E2442097-RVW98566966.htm'],
    ['ClickHouse 文档：ReplacingMergeTree（版本列与 is_deleted）', 'https://clickhouse.com/docs/engines/table-engines/mergetree-family/replacingmergetree'],
    ['Dune 文档：数据目录与 DuneSQL', 'https://docs.dune.com/data-catalog/overview'],
  ]
});
})();
