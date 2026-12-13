/* ---------- M25 数据、风控与研究 · 链上数据：M25.2 链上数据工程师 ---------- */
(() => {
CUR = 'm25-2';
roleGuide({ id: 'm25-2', role: '链上数据工程师', nav: '链上数据工程师', title: 'M25.2 链上数据工程师：面试指导', desc: '确认与最终性、幂等与至少一次投递、重组回滚到仓库和下游、新链接入与历史回填、冷热两条链路、ClickHouse 表设计、dbt 增量、多链统一模型；12 道高频题',
  alias: ['Data Engineer, Onchain Data', 'Senior/Staff Engineer - Web3 - Onchain Data', 'Web3 Big Data Engineer', 'Software Engineer, Crypto Data Foundations', 'Backend Engineer (Data Platform)', '区块链数据工程师', 'Web3 大数据开发工程师'],
  week: ['接一条新链或一个新事件类型：写解析器，补回填任务，和已有表对账条数。', '处理一次管道告警：延迟升高、重组导致数据回滚、某个节点返回缺块。', '评审一个表设计：分区键、排序键、去重方式和存储成本。', '和钱包、DEX、风控、分析团队对数据契约：字段、新鲜度、出错时谁先知道。', '把重复的回填、补数操作做成工具。'],
  not: '这三个岗位最容易混，区别在产出给谁用：本岗建的是公司内部的链上数据仓库和流水线（Kafka、Flink / Spark、ClickHouse、dbt），供分析、风控、钱包等多个团队取数，关心全历史、口径一致和成本；<a href="#m18-6">M18.6 链上数据开发工程师</a>用 Go、TS、Java 写面向业务的实时解析服务（代币、价格、交易解析、垃圾币标签），直接给钱包和 DEX 调用；<a href="#m22-9">M22.9 链上数据平台后端工程师（索引与流式 API）</a>在 RPC 服务商把节点数据做成对外售卖的历史查询、Streams、Webhooks 产品，关心外部客户的延迟和 SLA。JD 写“Kafka / Flink / 数仓”的多是本岗，写“API、QPS、对外客户”的多是另两个。不定义业务指标、不做看板，那是 <a href="#m25-1">M25.1 链上数据分析师（分析工程师）</a>；不做站内交易和用户数仓（Bybit 的 Data Warehouse Engineer 属于那类，链上知识只是加分）；不运维节点，那是 <a href="#m22-7">M22.7 区块链节点 SRE（节点平台运维）</a>。',
  duties: [
    ['OKX：多链数据接入、解析、计算和统一数据模型；服务钱包、DEX、浏览器、风控和 AI 产品', '为一条新链写区块和交易解析器，映射到统一的资产、交易、地址表', '系统设计：异构链（EVM、Solana、比特币）怎么进同一套模型，追问 UTXO 怎么算余额', '同一张转账表在 EVM 和 Solana 上各接一遍，写出模型差异（<a href="#m06-6">M06.6</a>、<a href="#m06-1">M06.1</a>）'],
    ['Coinbase：建实时区块链数据的摄取、索引和查询系统；负责新链接入、迁移和回填；JD 点名最终性、重组、RPC 节点', '写游标推进和重组回滚：父哈希对不上就找共同祖先、撤销孤块数据、重放；回填走幂等写入', '问重组回滚怎么做、唯一键是什么、回填时怎么不和实时写入打架', '自建索引器 + 列式仓库，附一次重组演练记录（<a href="#m01-8">M01.8</a>）；本篇实操题'],
    ['OKX：设计链上交易、合约事件、地址行为的实时与离线管道；熟悉 Flink、Kafka、ClickHouse、Doris', '用 Kafka 接区块流，Flink 解码和聚合，写 ClickHouse；离线用 Spark 做全量重算和对账', '问 ClickHouse 存百亿行转账怎么选排序键、怎么去重；本篇对应题', '一份 ClickHouse 表设计和压测记录：行数、查询延迟、存储大小'],
    ['Phantom：建流式区块链数据平台，提供代币、价格、垃圾币数据；每天百万级请求', '把同一份链上数据分成两条链路：低延迟的在线余额和全历史的分析仓库', '问钱包要 2 秒内的余额、分析要全历史，你怎么拆；本篇“冷热两条链路”题', '一张两条链路的架构图和延迟测量记录'],
    ['Dune：建标准化链上数据的转换管道，带测试、CI、文档和成本控制；配数据质量检查、SLA 和血缘', '给每张精选表设新鲜度 SLA 和条数校验；上游 ABI 变了自动标出受影响的下游表', '问一张下游表数字突然错了，怎么靠血缘定位源头', '一份管道的数据质量检查清单和告警截图'],
  ],
  lv: ['初级 / 中级（Coinbase 要 2 年以上）：Go、Python 或 Java 写服务，懂分区、一致性、流处理；能讲清重组、最终性、幂等，能写出带测试的增量模型。', '资深 / Staff（OKX 要 7 年以上大数据经验）：多考多链统一架构、全球多区域部署、成本优化，以及把大模型接进平台（Text2SQL、给 Agent 供数）。OKX 的岗位要求中英双语沟通。'],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 20–30 分钟', '做过的管道规模（每天多少行、多少条链）、主语言、工作地和语言', '说不清自己管道的数据量、延迟和成本'],
    ['在线编码', '共享编辑器 60 分钟', '1 道算法题，或用 Python / Go 写一段带状态的处理逻辑（去重、游标、重组回滚）；有的公司加一道 SQL', '只写快乐路径，不处理重复投递和乱序'],
    ['系统设计：数据管道', '60 分钟', '从节点到仓库的实时与离线管道：重组、幂等、回填、表设计、成本；现场估算数据量', '只画组件图，不讲唯一键是什么、重组了下游怎么知道'],
    ['数据建模 / SQL', '45–60 分钟', '统一模型设计、分区与排序键、增量模型、数据质量检查', '金额用浮点；增量条件写成“只取比上次新的”'],
    ['项目深挖 / 团队负责人', '45 分钟', '你处理过的一次数据事故：怎么发现、怎么回填、怎么防止再犯；跨团队的数据契约', '讲不出发现问题的监控，只说“用户反馈后修了”'],
  ],
  roundsNote: '<p>交易所和大平台的链上数据工程岗（OKX、Coinbase）流程接近普通后端：在线编码 + 系统设计 + 项目深挖，链上知识集中在系统设计和深挖里考；数据公司（Dune 这类）会多一轮建模或 SQL。和分析岗不同，一般没有带回家的分析作业。各公司的具体题目没有可靠公开来源，下面写的是 JD 和面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '链的数据结构：区块、交易、日志、traces；确认与最终性；用 JSON-RPC 拉块和日志', ['m01-4', 'm01-5', 'm01-7']],
      ['第 3–5 天', '索引器：游标推进、重组回滚、幂等写入、回填；写出本页实操题并跑通测试', ['m01-8']],
      ['第 6–7 天', '仓库与表设计：ClickHouse 排序键、分区、ReplacingMergeTree 去重；估算存储', ['m04-10']],
      ['第 8–9 天', '流处理与增量：Kafka 至少一次投递、Flink 窗口与迟到数据、dbt 增量模型', ['m04-10', 'm12-4']],
      ['第 10–11 天', '多链模型：比特币 UTXO、Solana 账户与代币账户，怎么进同一套表', ['m06-1', 'm06-6']],
      ['第 12–14 天', '按本页 12 题和模拟面试自问自答；把作品 README 写上延迟、行数和对账结果', ['m01-8', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '链与节点基础：交易全解、JSON-RPC、go-ethereum 读链；ERC-20 事件和原生 ETH 的区别', ['m01-4', 'm01-5', 'm01-7', 'm02-5']],
      ['第 2 周', '索引器工程：重组、幂等、回填、对账；接一条 EVM 链跑一周', ['m01-8', 'm04-10']],
      ['第 3 周', '仓库与流处理：Kafka、Flink、ClickHouse、dbt；冷热两条链路；数据质量与血缘', ['m04-10', 'm12-4']],
      ['第 4 周（前半）', '多链统一模型：比特币、Solana；把同一张转账表在两条链上接出来', ['m06-1', 'm06-6']],
      ['第 4 周（后半）', '整理作品与压测记录，按本页 12 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 链与幂等 ---------- */
    { sub: '链与幂等', q: '以太坊的 <code>latest</code>、<code>safe</code>、<code>finalized</code> 三个区块标签有什么区别？比特币和 Solana 对应的概念是什么？数据管道的哪一层该用哪个？', lv: '初', type: '八股',
      pts: ['以太坊（合并之后）：<code>latest</code> 是节点看到的最新块，可能被重组；<code>safe</code> 是被足够多验证者投票支持、正常情况下不会回滚的块；<code>finalized</code> 是经过两个检查点确认的块，回滚它需要大量质押被罚没，正常约 2 个 epoch（64 个 slot × 12 秒 ≈ 12.8 分钟）。', '比特币没有确定性最终性，只有概率性：确认数越多越难被推翻，行业常用 6 个确认作为大额入账的约定。', 'Solana 用承诺级别（commitment）：<code>processed</code>、<code>confirmed</code>、<code>finalized</code>，含义类似从“刚看到”到“已最终确定”。', '分层使用：给钱包、风控的实时链路从链头读，必须处理重组；进分析仓库的全量数据只写已最终确定的部分，或者带版本和删除标记写入；回填只处理最终确定的区间。'],
      fu: ['如果 <code>finalized</code> 长时间不推进（网络最终性停滞），你的管道会出什么现象？该怎么告警？'],
      trap: '认为“等 12 个块就绝对安全”或者把 latest 的数据直接当事实写进仓库。不同链的最终性规则不同，要按链配置。', ref: ['m04-3', 'm01-8'] },
    { sub: '链与幂等', q: '管道从 Kafka 消费解码后的事件写入仓库。为什么事件唯一键要用 <code>(chain_id, block_hash, log_index)</code> 而不是 <code>tx_hash</code>？消费者崩溃重启后怎么保证不重复？', lv: '初', type: '八股',
      pts: ['一笔交易可以发出多条日志，tx_hash 不唯一；同一笔交易还可能在重组后被打包进另一个块，带上 block_hash 才能区分“这条记录属于哪个分支”。chain_id 防止多链合表时撞键。', 'Kafka 默认是至少一次投递：消费者写完数据库、提交 offset 之前崩溃，重启后会再收一遍同样的消息。所以写入必须幂等。', '幂等的写法：PostgreSQL 用唯一约束 + <code>ON CONFLICT DO NOTHING</code>；ClickHouse 用 <code>ReplacingMergeTree</code> 按排序键去重（异步，查询时要 <code>FINAL</code> 或按版本取最新）。', 'Flink 的端到端 exactly-once 依赖 checkpoint 和支持事务的 sink（如 Kafka 事务写入）；写 ClickHouse 这类不支持事务的 sink 时，通常还是靠幂等键兜底。'],
      fu: ['如果唯一键里有 block_hash，回填的数据和实时写入的数据会不会重复？（同一个块哈希相同，键相同，不会。）'],
      trap: '只用 tx_hash 去重，或者相信“开了 exactly-once 就不会重复”而不设幂等键。', ref: ['m01-8', 'm04-10'] },
    /* ---------- 重组、回填与链路 ---------- */
    { sub: '重组、回填与链路', q: '以太坊发生了 2 个块的重组，你的管道已经把旧块的数据写进了 ClickHouse，也发到了下游的 Kafka。怎么回滚？下游怎么知道？', lv: '高', type: '场景排障',
      pts: ['发现：新块的父哈希和本地链头对不上，沿新分支往回找共同祖先，得到 2 个孤块。', 'ClickHouse 不适合高频 <code>DELETE</code>：给孤块里的每一行写一条同键、更高版本、<code>is_deleted = 1</code> 的墓碑行（<code>ReplacingMergeTree(version, is_deleted)</code>），查询用 <code>FINAL</code> 隐藏；然后按高度写入新分支的数据。墓碑行和原行要落在同一分区，因为合并去重不跨分区。', 'Kafka：按“先撤销、后新增”的顺序发消息，撤销消息带原来的 block_hash 和 log_index；同一条链的消息用同一个分区键保证顺序。下游按 block_hash 识别要撤销的记录。', '最难的是下游聚合：物化视图、SummingMergeTree 或 Flink 里已经累加进去的数不会自己退回。要么聚合层支持撤销（写负值行、CollapsingMergeTree、Flink 的撤回流），要么重算受影响的时间窗口。', '给不能处理撤销的消费者另开一个只含最终确定数据的 topic；监控重组次数和深度，“已最终确定后又被回滚”的事件数大于 0 立即严重告警。'],
      fu: ['某个下游团队说“我们只会 append，处理不了撤销消息”，你怎么给他们供数？', '回滚深度超过你保存的最近块数怎么办？（停止推进、告警、人工介入，不要自动猜。）'],
      trap: '只改了 ClickHouse 明细表，忘了下游的聚合和 Kafka 消费者；或者用 <code>ALTER TABLE … DELETE</code> 高频删除，把集群拖慢。', ref: ['m01-8', 'm04-10'] },
    { sub: '重组、回填与链路', q: '一条新链要在两周内接入，并回填三年历史。你怎么排步骤？怎么证明回填完整？', lv: '中', type: '系统设计',
      pts: ['第 1–2 天调研：账户模型（账户制还是 UTXO）、最终性规则、RPC 能力（有没有 traces、归档节点、批量接口）、限流和价格；估数据量。按 2 秒出块算，三年约 3 × 365 × 86,400 ÷ 2 ≈ 4,730 万个块。', '先做实时链路：从链头开始解析、处理重组、写入统一模型，让业务先用上新数据。', '回填和实时分开：回填按高度切成很多段并发跑，每段有自己的游标和检查点，只处理已最终确定的区间，失败的段可以单独重跑。吞吐估算：总共每秒 500 个块约 26 小时跑完，每秒 100 个块约 5.5 天，以此决定要多少节点和并发。', '衔接：回填的终点覆盖实时链路的起点，重叠部分靠唯一键幂等，不需要精确对齐。', '证明完整：每段内高度连续、每个块的父哈希等于前一个块的哈希；每块的交易数和节点返回的区块头一致；抽样地址在若干历史高度用 RPC 查余额，和从转账累加出的余额对账；再和另一家数据源比日级条数和金额。'],
      fu: ['这条链的 RPC 不提供 traces，原生币的内部转账怎么办？', '回填跑到一半发现解析器有 bug，已经回填的部分怎么处理？（修好后按段重跑，幂等键保证覆盖。）'],
      trap: '只做一条“从创世块顺序跑到链头”的任务，跑一周后才发现中间某段缺块；或者回填时也处理链头，和实时链路互相覆盖。', ref: ['m01-8', 'm01-5'] },
    { sub: '重组、回填与链路', q: '钱包要求代币余额延迟低于 2 秒，分析团队要全历史可查。你怎么拆成两条链路，各用什么存储？', lv: '中', type: '系统设计',
      pts: ['热链路：订阅新块（以太坊用 WebSocket 订阅新区块头，Solana 用 Geyser 插件或 WebSocket），解析后按 (地址, 代币) 更新在线库或缓存（如 PostgreSQL + Redis）里的余额，记录这次更新来自哪个块哈希，便于重组时回退。延迟预算：块到达、解析、写入、缓存失效合计 2 秒以内。', '冷链路：同一份解码事件进 Kafka，再写 ClickHouse 或数据湖，按时间分区，承担全历史查询和聚合；只写最终确定的数据，或者带版本写入。', '为什么不合并成一套：ClickHouse 擅长扫描聚合，不擅长高并发点查和逐行更新；在线库擅长点查，扫三年历史又慢又贵。', '对账：每天用仓库从转账累加出的余额，和热链路的余额、链上 <code>balanceOf</code> 抽样三方对比，差异告警。', '注意例外：rebase 代币（如 stETH）和带转账手续费的代币，余额不能只靠累加转账事件，热链路要定期或按事件调用 <code>balanceOf</code> 校正。'],
      fu: ['余额页要不要显示还没最终确定的余额？怎么标注？', '同一个地址每秒被更新上百次（交易所热钱包），热链路怎么扛？'],
      trap: '让钱包直接查分析仓库，或者让分析去扫在线库；两边互相拖垮。', ref: ['m01-8', 'm04-10', 'm05-4'] },
    { sub: '重组、回填与链路', q: '设计一个实时链上数据管道：从节点拉数据、解码、写入在线库和分析仓库，并支持历史回填。', lv: '高', type: '系统设计',
      pts: ['拉取：多个 RPC 源（自建节点 + 供应商）互为备份；每块先校验父哈希，再按块哈希拉日志和 traces。链头附近不要按高度范围拉日志，负载均衡后的节点可能处在不同分叉。', '解码：按合约白名单和版本化的 ABI 解码，解码失败的日志进死信队列，不能悄悄丢掉。', '分发：解码后的事件写 Kafka（按链分 topic，按块高度保持顺序）；在线业务落 PostgreSQL（强一致、可回滚），分析落 ClickHouse 或数据湖。两边职责不要混用。', '重组与幂等：块、事件、游标在同一事务里写；唯一键 (chain_id, block_hash, log_index)；撤销消息的处理见上一题。回填用独立游标，只处理最终确定的区间。', '监控与对账：链头与游标的差距、重组次数与深度、Kafka 消费延迟、解码失败率；每天用备用数据源重算条数和金额，和库里对账。'],
      fu: ['合约升级后事件格式变了，历史数据怎么重新解码？', '一个 RPC 供应商偶尔返回缺日志的块（日志数为 0 但区块里有交易），怎么发现？'],
      trap: '只画“节点 → Kafka → 仓库”的框图，说不出唯一键、重组怎么回滚、解码失败的数据去了哪里。', ref: ['m01-8', 'm04-10', 'm01-5'] },
    /* ---------- 仓库与建模 ---------- */
    { sub: '仓库与建模', q: '要在 ClickHouse 里存全链 ERC-20 转账（百亿行级），支持“按代币查某段时间流水”和“按地址查历史”。表怎么设计？重组和重复写入怎么去重？', lv: '高', type: '系统设计',
      pts: ['引擎：<code>ReplacingMergeTree(version, is_deleted)</code>，排序键就是去重键，例如 <code>ORDER BY (chain_id, token, block_number, log_index, block_hash)</code>；按月分区 <code>PARTITION BY toYYYYMM(block_time)</code>，方便按分区重建和过期。键里带 block_hash，新旧分支的行不会互相覆盖，墓碑行只命中被撤销的那一行。', '两种查询路径排序需求不同：按代币查走主表；按地址查另建一张按 <code>(address, block_number)</code> 排序的表，由物化视图从主表写入，转账的 from 和 to 各写一行。', '去重是后台合并时异步做的，查询时可能还看到重复。需要精确结果时用 <code>FINAL</code> 或 <code>argMax</code> 按版本取最新，代价是更慢。', '列类型：地址和哈希用 <code>FixedString</code>，金额用 <code>UInt256</code> 或 <code>Decimal</code>，不用 Float64；对 address 加跳数索引（如 bloom filter）只是辅助。', '估算：100 亿行、每行约 150 字节，原始约 1.5 TB；按 5 倍压缩约 300 GB，两张表约 600 GB。'],
      fu: ['为什么不在 ClickHouse 里直接 <code>UPDATE</code> / <code>DELETE</code>？（mutation 是重写数据分片的重操作，不适合高频小改动。）', '按地址的表由物化视图写入，主表写了墓碑行，按地址的表怎么同步撤销？'],
      trap: '以为 ReplacingMergeTree 写入后立刻去重，或者用 Float64 存金额。前者让聚合结果偶尔偏大，后者让大额代币丢精度。', ref: ['m04-10', 'm01-8'] },
    { sub: '仓库与建模', q: '手写一个 dbt 增量模型：从解码后的 Swap 事件生成 <code>dex_trades</code>。晚到数据、重组和重复执行怎么处理？', lv: '高', type: '手写代码',
      pts: ['配置：<code>{{ config(materialized=&#39;incremental&#39;, incremental_strategy=&#39;merge&#39;, unique_key=[&#39;blockchain&#39;, &#39;tx_hash&#39;, &#39;evt_index&#39;], partition_by=[&#39;block_month&#39;]) }}</code>；唯一键用交易哈希 + 日志序号，不能只用 tx_hash。', '增量条件：<code>{% if is_incremental() %} WHERE block_time &gt;= (SELECT max(block_time) FROM {{ this }}) - interval &#39;3&#39; day {% endif %}</code>。回看一个窗口而不是只取“比上次新”的数据，晚到的行能在下次运行时被 merge 覆盖。', '重组：被回滚的块在上游消失后，merge 只会更新和插入，不会删除。要么只消费已最终确定的数据，要么在窗口内先删后插（<code>delete+insert</code> 策略），并定期全量对账。', '测试：<code>unique</code>（组合唯一键）、<code>not_null</code>、金额非负、和源表条数对账；价格 JOIN 后检查行数没有放大。', '重复执行幂等：同一窗口跑两次结果相同，这是增量模型最基本的验收。'],
      fu: ['回看窗口设多长？太长和太短各有什么代价？', '模型逻辑改了（例如修了一个口径 bug），历史数据怎么办？（全量重建或按分区回填。）'],
      trap: '增量条件写成 <code>block_time &gt; max(block_time)</code>。晚到的数据永远进不来，重组替换的块也不会被修正。', ref: ['m04-10', 'm12-4'] },
    { sub: '仓库与建模', q: '要建一张统一的“转账表”，同时装 EVM 链、Solana 和比特币的数据。三种链的模型差在哪？表结构怎么设计才不丢信息？', lv: '高', type: '系统设计',
      pts: ['EVM：代币转账来自日志（如 ERC-20 <code>Transfer</code>），原生币转账来自交易和内部调用（traces）；一行 = 一条日志或一次调用，有明确的 from 和 to。', '比特币是 UTXO：一笔交易多个输入、多个输出，没有“从 A 转给 B”这一行；输入和输出之间不能一一配对。常见做法是存两张表（输入、输出），转账表只是视图；余额 = 未花费输出之和。', 'Solana：代币余额在代币账户（常见是关联代币账户 ATA）里，转账发生在代币账户之间，要通过代币账户的 owner 映射回钱包；程序间调用产生的转账在内部指令（inner instructions）里；第一个签名者是手续费支付者，常由应用代付，不一定是用户。', '统一表的设计：公共列（链、块、时间、交易哈希、序号、资产、数量、方向）加每条链的原始标识（EVM 的 log_index、Solana 的指令路径、比特币的 vout）；保留原始的代币账户或输出引用，不要在入库时就抹平成“钱包地址”。', '口径提醒写进表文档：同一个“活跃地址数”在三条链上含义不同，跨链比较要先说明。'],
      fu: ['Solana 上一个代币的“持有人数”应该按代币账户还是 owner 去重？', '比特币的找零输出能不能识别？准确率有多高？（只能靠启发式，结果是估计。）'],
      trap: '把比特币强行拆成“输入地址 → 输出地址”的配对行，或者把 Solana 的代币账户当钱包，下游所有用户数指标都会错。', ref: ['m06-1', 'm06-6', 'm12-5'] },
    { sub: '仓库与建模', q: '只用 <code>traces</code> 和 <code>transactions</code> 两张表，给仓库建一张“地址原生 ETH 余额变动表”。为什么只看 <code>transactions.value</code> 会算错？', lv: '高', type: '手写代码',
      pts: ['ETH 没有 Transfer 事件。合约转出的 ETH 是内部调用，只在 traces 里；只看 <code>transactions.value</code> 会漏掉所有合约发出的 ETH，例如从 WETH 取回、DEX 换出、多签付款。', 'traces 要过滤：调用自身成功且外层交易成功（外层交易回滚了，里面的调用也不算）；<code>call_type</code> 排除 <code>delegatecall</code>、<code>staticcall</code>、<code>callcode</code>，它们不转移 ETH；合约创建和自毁的 value 也要计入。', '变动表每行一个 (地址, 块, 金额正负)：作为接收方的成功 traces 记正，作为发送方的记负，再加一行发送方付的 Gas（<code>gas_used × 实际 Gas 价格</code>，失败交易也要付）。', '还有两类不在 traces 里的流入：合并后验证者提款（单独的提款数据）和作为出块者收到的小费。', '验收：按地址累加到某个高度，用 <code>eth_getBalance</code> 在该高度抽样核对，差额说明漏了某一类。'],
      fu: ['失败交易里的 value 会不会转出？Gas 呢？（value 不转，Gas 照扣。）', 'EIP-1559 之后 Gas 费的哪一部分被销毁，哪一部分给了出块者？'],
      trap: '只用 <code>transactions</code>，或用 traces 但不看成功标志、忘了扣 Gas。余额能对上一个普通 EOA，一碰合约或失败交易就错。', ref: ['m01-4', 'm12-4'] },
    /* ---------- 流处理与数据质量 ---------- */
    { sub: '流处理与数据质量', q: '用 Flink 按 1 分钟窗口统计每个代币的转账额，链上数据会迟到、会因重组被撤销。窗口、水位线和迟到数据怎么设置？哪些聚合应该放到仓库里算？', lv: '中', type: '八股',
      pts: ['按事件时间（区块时间）开窗，而不是处理时间；水位线（watermark）设成“最大区块时间减一个容忍延迟”，例如几秒到几十秒，取决于节点和管道的延迟。', '迟到数据：设 allowed lateness，窗口关闭后到达的数据更新结果并发修正；再晚的进旁路输出（side output），由离线任务补算。', '重组撤销：如果上游会发撤销消息，聚合要能处理撤回（撤回流或负值记录），否则实时数会偏大。', '分工：实时链路只算对新鲜度敏感、允许事后修正的指标（监控、告警、实时看板）；需要精确和可复算的指标（对外报表、收入）放在仓库里按最终确定的数据算，实时结果以它为准定期校正。'],
      fu: ['水位线设太短和太长各有什么后果？'],
      trap: '按处理时间开窗，管道一卡顿，转账额就挪到了错误的分钟；或者把实时窗口的结果直接当成对外报表。', ref: ['m04-10', 'm09-8'] },
    { sub: '流处理与数据质量', q: '分析团队报告：一张下游表（某协议每日成交量）从昨天起数字明显偏低。你负责上游管道，怎么定位？以后怎么让这类问题先被你发现？', lv: '中', type: '场景排障',
      pts: ['先看新鲜度：这张表和它所有上游表的最新数据时间，是不是某一层卡住了（任务失败、积压、节点落后）。', '沿血缘往上查：用 dbt 或数据目录的血缘图，找出这张表依赖的模型，逐层比较昨天和前天的行数，找出第一个变少的那层。', '常见源头：某条链的 RPC 返回缺日志的块；合约升级后事件签名变了，解码失败的日志进了死信队列；ABI 或合约白名单更新漏了新地址；上游表改了列名或类型。', '修复后按受影响的分区回填，并通知下游重跑依赖的模型。', '预防：每张关键表设新鲜度 SLA 和行数波动检查；解码失败率和死信队列长度告警；上游 schema 或 ABI 变更时自动列出受影响的下游表并通知负责人。'],
      fu: ['行数正常但金额偏低，可能是什么原因？（价格表缺数据、decimals 映射错。）'],
      trap: '先去改下游的 SQL，没有确认上游数据是不是完整。管道岗的第一责任是证明“数据到齐了”。', ref: ['m04-10', 'm02-11'] },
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
  ],
  proj: {
    best: [
      ['自建索引器 + 列式仓库：重组回滚、幂等写入、回填，附对账报告', '你能做管道的正确性和监控，不只会搭组件', ['m01-8', 'm04-10']],
      ['冷热两条链路的小平台：在线余额 API（延迟实测）+ ClickHouse 全历史查询', '你懂不同存储的取舍，并能量化延迟', ['m01-8', 'm04-10']],
      ['同一张转账表接两条不同模型的链（EVM + Solana 或比特币），写出模型差异文档', '你能处理多链统一模型', ['m06-1', 'm06-6']],
    ],
    resume: '<ul><li>用 Go 写多链 ERC-20 转账索引器，按 <code>(chain_id, block_hash, log_index)</code> 幂等写入 PostgreSQL 与 ClickHouse，演练 3 块深度重组回滚无重复、无遗漏；每日与备用 RPC 对账条数和金额，差异为 0（数字以你自己的实测为准）。</li><li>设计 ClickHouse 转账表（ReplacingMergeTree + 按地址物化视图），在 2 亿行测试数据上，按地址查最近 1,000 条转账 P95 在 100 毫秒以内（本机测量，以你自己的实测为准）。</li></ul>',
    avoid: [
      '写“处理过 PB 级数据”却说不出表设计、分区和一次查询的成本。',
      '只列 Kafka、Flink、ClickHouse 等组件名，没有一句话说明数据正确性怎么保证。',
      '作品只跑在链头，从没演练过重组和回填。',
      '金额字段用 float / double。',
    ]
  },
  mock: { scene: '系统设计面 · 60 分钟 · 链上数据平台组', turns: [
    ['面', '我们要给钱包、风控和分析三个团队供链上转账数据。先说说你会怎么分层。'],
    ['差', '节点数据进 Kafka，再进 ClickHouse，大家都从 ClickHouse 查。', '一套存储满足不了三种需求：钱包要低延迟点查，分析要全历史扫描，风控要实时流。'],
    ['好', '我先问三个团队各要什么：钱包要 2 秒内的余额点查，风控要实时事件流，分析要全历史。所以是一份解码后的事件流写 Kafka，三条出口：热链路写在线库给钱包，风控直接订阅 topic，冷链路写 ClickHouse 给分析。唯一键统一用链、块哈希、日志序号。', '先问需求再分层，并给出贯穿所有链路的唯一键。'],
    ['面', '以太坊重组了 2 个块，这三条出口分别怎么办？'],
    ['好', 'Kafka 上先发孤块的撤销消息、再发新块；在线库在一个事务里回退余额和游标；ClickHouse 写同键高版本的墓碑行。风控如果不会处理撤销，就让它订阅只含最终确定数据的 topic，代价是大约 13 分钟的延迟，这个取舍要风控自己选。', '三条出口各有处理，并把取舍交给业务方决定。'],
    ['面', 'ClickHouse 里按天聚合的物化视图呢？'],
    ['差', '墓碑写进去，聚合会自己更新。', '错误。物化视图只处理新插入的行，已经累加进聚合表的数不会自己减回去。'],
    ['好', '物化视图只对新插入的数据生效，墓碑行进去时要带负的金额，用能抵消的引擎（比如 CollapsingMergeTree 的 sign 列）；或者聚合表只从最终确定的数据生成，链头部分查询时现算。', '知道物化视图的局限，并给出两种可行办法。'],
    ['面', '现在要接一条新链，三年历史两周内回填，你怎么估算要多少资源？'],
    ['好', '先算块数：按 2 秒出块，三年约 4,730 万块。实测单节点每秒能拉多少块，比如 50 块，那要 500 块每秒就得约 10 个并发；一天跑完要每秒约 550 块。再看 RPC 限流和费用，决定自建归档节点还是买供应商的。回填按高度分段并发，只处理已最终确定的区间。', '从数据量推到并发和成本，数字算得清楚。'],
    ['面', '回填完了，你怎么向我证明数据是完整的？'],
    ['好', '三层证据：每段高度连续、父哈希逐块衔接；每块交易数和节点区块头一致；抽 100 个地址在 5 个历史高度用 RPC 查余额，和仓库累加的余额对账。再和另一家数据源比日级条数。结果写成报告附在工单里。', '从结构完整到数值正确，证据可复查。'],
  ] },
  ask: [
    '数据从哪来：自建节点、RPC 供应商，还是买 Dune、Allium 这类数据？——决定你是写摄取还是写转换。',
    '现在接了多少条链、每天多少数据？最大的成本在存储、计算还是 RPC？——看工程规模和优化方向。',
    '下游有哪些团队在用？数据契约和新鲜度 SLA 写在哪里？——了解你要对谁负责。',
    '最近一次数据事故是什么？怎么发现、怎么回填的？——看监控和工程成熟度。',
    '这个岗位要不要轮值 on-call？——了解值班压力。',
  ],
  red: [
    '说“链上数据都用第三方 API 拿就行”，却答不出重组和对账怎么处理：岗位可能只是调接口搬数据。',
    '要求你用个人设备运行对方给的“数据采集脚本”或连接钱包：典型求职诈骗手法。',
    '面试作业要求实现对方正在做的真实功能、工作量好几周：可能在白嫖开发。',
    '无法说明公司主体和发薪主体，或者只发代币不签合同。',
  ],
  check: [
    '能说出以太坊三个区块标签的区别，以及 Solana、比特币对应的概念。',
    '能解释为什么唯一键用 (chain_id, block_hash, log_index)，以及 Kafka 至少一次投递下怎么保证幂等。',
    '能讲清一次 2 块重组在 ClickHouse、Kafka 和下游聚合上分别怎么回滚。',
    '能估算一条新链三年回填的块数和时间，并说出三层完整性证据。',
    '能画出冷热两条链路，并说明为什么不合成一套。',
    '能设计 ClickHouse 转账表的排序键、分区和去重，并估算存储。',
    '能写出带回看窗口的 dbt 增量模型，说清重组怎么处理。',
    '能说出比特币、Solana 进统一转账表时各要保留什么原始信息。',
    '能在 45 分钟内写出本页实操题并通过验收用例。',
  ],
  sources: [
    ['OKX：Senior/Staff Engineer - Web3 - Onchain Data', 'https://job-boards.greenhouse.io/okx/jobs/7990958003'],
    ['OKX：Staff/Senior Staff Web3 Big Data Engineer', 'https://job-boards.greenhouse.io/okx/jobs/7795773003'],
    ['Coinbase：Software Engineer - Crypto Data Foundations', 'https://www.coinbase.com/careers/positions/8304038?gh_jid=8304038'],
    ['Phantom：Senior Engineer, Backend (Data Platform)', 'https://jobs.ashbyhq.com/phantom/b7d0a7f7-c1d0-43c3-936f-c97ff46ee72e'],
    ['ClickHouse 文档：ReplacingMergeTree（版本列与 is_deleted）', 'https://clickhouse.com/docs/engines/table-engines/mergetree-family/replacingmergetree'],
    ['Dune 文档：数据目录与 DuneSQL', 'https://docs.dune.com/data-catalog/overview'],
  ]
});
})();
