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
  titles: [
    { id: 'onchain-analyst', n: '链上数据分析师（分析工程师）', en: 'Onchain Data Analyst', alias: ['Onchain Analytics Engineer', 'Blockchain Data Wizard', 'Trading &amp; Onchain Data Analyst', 'On-Chain Data Analytics Engineer', '链上分析工程师'],
      who: '在数据公司或协议团队里，把原始日志变成有口径、可复查的指标表和看板，给客户、研究员和协议团队用。',
      week: ['读一个新协议的合约和事件，写出“哪个事件代表钱从哪到哪”的映射。', '写或改 2–3 个 SQL / dbt 模型，补测试，提交评审。', '处理一张数据问题工单：客户说某协议收入和 DefiLlama 对不上，追到具体区块和交易。', '更新方法论文档，写清口径改了什么、从哪天起生效。', '帮销售或研究同事临时取数，顺手把高频问题做成看板。'],
      not: '不追踪被盗资金、不写调查报告，那是 <a href="#m22-2">M22.2</a> 链上取证；不写研报和投资观点，那是 <a href="#m22-3">M22.3</a> 行业研究员（Allium 的 Research Analyst 就属于那边）。不搭实时管道和索引器，那是链上数据工程师。和交易所的增长数据分析师最容易混：后者分析站内用户和营销漏斗，很少碰链上日志。',
      duties: [
        ['Token Terminal：读合约、写 SQL，把解码后的事件变成标准化财务指标', '给一个借贷协议列出利息事件、储备金系数，算 Fees、Supply-side fees、Revenue，并和外部数据源对账', '带回家作业：分析一个真实协议的链上机制，做短讲解；面试官逐个数字追问来源', '一份协议收入拆解，每一项对应合约事件和表；本篇“协议收入口径”题的作答'],
        ['Token Terminal：在四层管道里建 dbt 模型；建跨 100 多条链的标准化交易表、价格源和代币转账抽象', '写分层模型：原始 → 解码 → 标准化 → 指标；每个模型配唯一键、非空测试和增量回看窗口', '现场 SQL：解码日志、首跳去重、周留存；追问唯一键怎么选', '一个带测试的 dbt 小项目；本篇实操题 1 的作答'],
        ['Allium：逆向新 DeFi 协议，抽出关键数据，写成 <code>dex.trades</code>、<code>lending.liquidations</code> 这类统一模型', '对一个没被收录的 DEX，从 <code>logs</code> 按 topic0 手工解码，并到统一交易表里；抽 3 笔和区块浏览器核对', '给一个陌生合约地址，让你说出要解哪些事件、怎么和已有表对齐', '一个 Spellbook PR 或同类开源模型贡献（<a href="#m12-4">M12.4</a>）'],
        ['Allium：设计可用的指标（成交量、费用、TVL、活跃用户），过滤刷量、机器人和女巫', '给成交量加刷量过滤：自成交、同一出资人的地址簇、只活跃一天的地址；写出过滤前后的差值', '给一个“日活暴涨 3 倍”的现场，问你怎么判断是不是刷量', '本篇实操题 2 的作答；看板上的口径说明和修正记录'],
        ['Symbiotic：分析链上交易行为，建地址级 PnL、费用、无常损失模型；合并 DEX 与 CEX 数据看执行质量', '按地址算持仓成本和已实现 PnL；把 DEX 成交价和 CEX 中间价对齐，算滑点', '问 LP 的无常损失怎么从事件里算；JD 写明要求“Dune 重度用户”', '一个公开 Dune 看板：某池子 LP 的 PnL 分布（<a href="#m05-2">M05.2</a>）'],
      ],
      lv: ['初级 / 中级（Token Terminal 要 2 年以上生产 SQL）：现场 SQL 不出错，懂协议怎么赚钱，能读合约事件，带回家作业的每个数字讲得清来源。', '资深：多考方法论设计（一个指标跨 100 条链怎么统一）、数据质量体系、和客户解释口径差异，以及新链接入时先建哪几张表。'],
      must: ['一个借贷协议的 Fees 和 Revenue 分别从哪几个事件算？你的数字比 DefiLlama 高 30%，怎么一步步找原因？', '一个新 DEX 没有解码表，你怎么在一天内把它并进统一的 <code>dex.trades</code>，并证明没有漏算和重算？', '你给“活跃用户”定的刷量过滤规则会误伤谁？改了口径后，历史数据和对外看板怎么处理？'],
      study: ['m12-4', 'm04-10', 'm05-2', 'm05-3', 'm05-10'],
      src: [['Token Terminal · Onchain Analytics Engineer', 'https://tokenterminal.com/careers/onchain-analytics-engineer', '2026-12'], ['Allium · Blockchain Data Wizard, Analyst or Scientist', 'https://jobs.ashbyhq.com/allium/6ad02951-721e-48a6-8a95-95a9139393a9', '2026-12'], ['Symbiotic · Trading &amp; Onchain Data Analyst', 'https://web3.career/trading-onchain-data-analyst-symbiotic/145764', '2026-02'], ['Mintlayer · On-Chain Data Analytics Engineer', 'https://freehire.me/jobs/on-chain-data-analytics-engineer-mintlayer-6w4b5umx', '2026-11'], ['未具名 Web3 + AI 团队 · 链上数据分析工程师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1056', '2026-02'], ['o1.exchange · Web3 数据分析师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1241', '2026-08']] },
    { id: 'onchain-de', n: '链上数据工程师', en: 'Data Engineer, Onchain Data', alias: ['Web3 Big Data Engineer', 'Software Engineer, Crypto Data Foundations', 'Backend Engineer (Data Platform)', '区块链数据工程师', 'Web3 大数据开发工程师'],
      who: '从节点把多条链的数据拉下来、解析、入库并对外提供服务，产出索引管道、数据仓库和低延迟查询接口。',
      week: ['接一条新链或一个新事件类型：写解析器，补回填任务，和已有表对账条数。', '处理一次管道告警：延迟升高、重组导致数据回滚、某个节点返回缺块。', '评审一个表设计：分区键、排序键、去重方式和存储成本。', '和钱包、DEX、风控团队对数据契约：字段、新鲜度、出错时谁先知道。', '把重复的回填、补数操作做成工具，或接入 AI 助手自动排查。'],
      not: '不定义业务指标、不做看板，那是链上数据分析师；不做站内交易和用户数仓，那是交易所的普通数仓 / 大数据岗（Bybit 的 Data Warehouse Engineer、Lead Big Data Engineer 属于那类，链上知识只是加分）。也不做钱包充提入账，那是 <a href="#m19-1">M19.1</a> 钱包与充提后端；风控数据和模型见 <a href="#m19-3">M19.3</a>。',
      duties: [
        ['OKX：多链数据接入、解析、计算和统一数据模型；服务钱包、DEX、浏览器、风控和 AI 产品', '为一条新链写区块和交易解析器，映射到统一的资产、交易、地址表；接口给浏览器和钱包调用', '系统设计：异构链（EVM、Solana、比特币）怎么进同一套模型，追问 UTXO 怎么算余额', '同一个指标在 EVM 和 Solana 上各算一遍，写出口径差异（<a href="#m06-6">M06.6</a>、<a href="#m06-1">M06.1</a>）'],
        ['Coinbase：建实时区块链数据的摄取、索引和查询系统；负责新链接入、迁移和回填；JD 点名最终性、重组、RPC 节点', '写游标推进和重组回滚：发现父哈希对不上就找共同祖先、删掉孤块数据、重放；回填走幂等写入', '问重组回滚怎么做、唯一键是什么、回填时怎么不和实时写入打架', '自建索引器 + 列式仓库，附一次重组演练记录（<a href="#m01-8">M01.8</a>）'],
        ['OKX：设计链上交易、合约事件、地址行为的实时与离线管道；熟悉 Flink、Kafka、ClickHouse、Doris', '用 Kafka 接区块流，Flink 解码和聚合，写 ClickHouse；离线用 Spark 做全量重算和对账', '问 ClickHouse 存百亿行转账怎么选排序键、怎么去重；本篇对应题', '一份 ClickHouse 表设计和压测记录：行数、查询延迟、存储大小'],
        ['Phantom：建流式区块链数据平台，提供代币、价格、垃圾币数据；每天百万级请求', '给钱包首页提供代币列表和价格；垃圾币和空投钓鱼代币打标签后过滤', '问价格源多路来源怎么合并、异常价怎么剔除；问缓存失效策略', '一个代币元数据和价格服务的小项目，附数据新鲜度监控'],
        ['Dune：建标准化链上数据的转换管道，带测试、CI、文档和成本控制；配数据质量检查、SLA 和血缘', '给每张精选表设新鲜度 SLA 和条数校验；上游 ABI 变了自动标出受影响的下游表', '问一张下游表数字突然错了，怎么靠血缘定位源头', '一份管道的数据质量检查清单和告警截图'],
      ],
      lv: ['初级 / 中级（Coinbase 要 2 年以上）：Go 或 Python 写服务，懂分区、一致性、流处理；能讲清重组、最终性、幂等。', '资深 / Staff（OKX 要 7 年以上大数据经验）：多考多链统一架构、全球多区域部署、成本优化，以及把大模型接进平台（Text2SQL、向量库、给 Agent 供数）。OKX 的岗位要求中英双语沟通。'],
      must: ['以太坊发生 2 个块的重组，你的管道已经把旧块数据写进了 ClickHouse 和下游 Kafka。怎么回滚，下游怎么知道？', '一条新链要在两周内接入并回填三年历史，你怎么排步骤，怎么证明回填完整？', '钱包要求代币余额延迟低于 2 秒，分析团队要全历史可查。你怎么拆成两条链路，各用什么存储？'],
      study: ['m01-8', 'm04-10', 'm12-4', 'm06-6', 'm06-1'],
      src: [['OKX · Senior/Staff Engineer - Web3 - Onchain Data', 'https://job-boards.greenhouse.io/okx/jobs/7990958003', '2026-09'], ['OKX · Staff/Senior Staff Web3 Big Data Engineer', 'https://job-boards.greenhouse.io/okx/jobs/7795773003', '2026-07'], ['Coinbase · Software Engineer - Crypto Data Foundations', 'https://www.coinbase.com/careers/positions/8304038?gh_jid=8304038', '2026-10'], ['Phantom · Senior Engineer, Backend (Data Platform)', 'https://jobs.ashbyhq.com/phantom/b7d0a7f7-c1d0-43c3-936f-c97ff46ee72e', '2026-11'], ['Dune · Data Engineer（已关闭）', 'https://unchaindata.xyz/job/dune-data-engineer-mkqjgors', '2026-01'], ['Gate · Web3 研发工程师（资深）— 行情 / 数据中台方向（Gate 招聘页）', 'https://jobs.lever.co/gate/a98691de-7f6e-47c4-be78-1ebe7fd504c1', '2026-09'], ['未具名 Web3 + AI 团队 · 高级数据工程师（区块链数据方向）（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1052', '2026-02']] },
    { id: 'growth-analyst', n: '增长数据分析师（交易所）', en: 'Growth Data Analyst', alias: ['Data Analyst (Growth/Marketing)', 'Senior Data Analyst', 'Business Intelligence Analyst', 'Growth BI Project Manager', '商业分析师', 'BI 分析师'],
      who: '给交易所的增长、营销和业务团队建指标和看板，评估活动和渠道，产出能直接拍板的结论。',
      week: ['看日报：注册、首充、首笔交易、留存；有异常当天查原因。', '复盘一场营销活动：转化率、获客成本、ROI、拉来的用户 30 天留存。', '做一次同期群或漏斗分析，回答业务方的一个具体问题。', '和数仓同事对一个口径，把反复被问的数做成自动报表。', '给中英文两边的同事各讲一遍结论。'],
      not: '不碰链上日志和协议收入，那是链上数据分析师；不做风控策略和反欺诈规则，那是 <a href="#m19-3">M19.3</a> 风控与反洗钱；不写因果模型和实验平台，那是数据科学家。和投放、运营的边界是：分析师给结论和建议，不管预算执行。',
      duties: [
        ['Binance：支撑增长和营销活动全流程：取数、校验、搭漏斗；衡量转化率、CAC、ROI、获客留存', '活动结束 3 天内出复盘：参与人数、首充转化、羊毛党占比、扣除奖励后的净收入', '现场 SQL：按注册周算首充转化和 4 周留存；追问奖励羊毛怎么剔除', '一份活动复盘样例：指标定义、SQL、结论和建议（<a href="#m05-10">M05.10</a>）'],
        ['Bybit：定义并监控品牌和内容指标（社媒曝光、声量份额、SEO、自然流量），校验口径和数据质量，排查异常', '把社媒、搜索、应用商店数据接到一张表，统一到“带来多少注册”；异常掉量先查埋点和数据源', '问“自然流量涨了 20%”怎么判断是真增长还是归因变了；JD 要求中英双语', '一张营销看板，附每个指标的口径说明'],
        ['Bybit：负责法币入金漏斗（P2P、一键买币、首次法币入金）；建收入模型，算清手续费、点差、对冲成本后的净收入', '按币种和支付通道拆转化和失败原因；把毛收入拆到净收入，给定价和通道谈判用', '给一组通道数据，让你判断该砍哪个通道；问点差收入怎么算', '一个收入拆解表：毛收入 → 渠道成本 → 对冲损益 → 净收入'],
        ['Crypto.com：用 Tableau 和 Databricks 做增长看板；建预测 LTV、线索评分、营销组合模型', '每周更新渠道 LTV / CAC；用前 7 天行为预测 90 天 LTV，给投放调预算', '问预测 LTV 怎么验证；问 LTV/CAC 小于 1 的渠道要不要停', '一个公开数据集上的 LTV 预测小项目，写清误差'],
        ['OKX：监控持牌市场的核心增长指标，做根因分析，把结论变成给管理层的优先级建议并推动执行', '某国注册掉 15%：按渠道、设备、KYC 环节拆，定位到一个 KYC 供应商超时', '给一个指标下跌现场，限时说出排查顺序', '一份根因分析报告：现象、拆解、原因、动作、复盘'],
      ],
      lv: ['初级 / 中级（Binance 合同岗要 1–3 年）：SQL 独立写复杂查询，漏斗、留存、同期群，能把结论讲给运营听。', '资深 / 负责人（Binance 增长负责人要 8 年以上，要求中英双语）：多考指标体系设计、A/B 实验、获客渠道组合、跨地区市场策略，以及推动业务改动的能力。'],
      must: ['一场“首充送 20 USDT”的活动，你怎么算真实 ROI？羊毛党和本来就会首充的用户怎么扣掉？', '交易所的“活跃用户”你会怎么定义？只登录、只划转、只持仓的人算不算？', '老板说上周注册涨了 40%，但交易量没动。你先查哪三件事？'],
      study: ['m12-4', 'm05-10', 'm15-2', 'm14-8'],
      src: [['Bybit · Data Analysis Analyst (Growth/Marketing)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5059629101', '2026-12'], ['Bybit · Senior Data Analyst - Growth/Marketing', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4909003101', '2026-06'], ['Bybit · Senior Data Analyst（Fiat）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4975178101', '2026-10'], ['Binance · Data Analyst (12 months contract)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5004445101', '2026-10'], ['Crypto.com · Growth Data Analyst（香港）', 'https://jobs.lever.co/crypto/c7f5a76d-d079-4e07-af06-290252d475f0', '2026-04'], ['OKX · Senior Business Intelligence Project Manager (User Growth)', 'https://job-boards.greenhouse.io/okx/jobs/7762034003', '2026-06'], ['Ju.com · 数据分析师（Rebase 社区招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/988', '2025-12'], ['Gate · 数据分析师（无障碍纯英文沟通）（Gate 招聘页）', 'https://jobs.lever.co/gate/f148fcd0-19c6-462a-ad5b-db65f9f62986', '2026-09']] },
    { id: 'data-scientist', n: '数据科学家（产品与实验）', en: 'Data Scientist, Product', alias: ['Senior Data Scientist', 'Staff Data Scientist', 'Data Scientist, Platform', '产品数据科学家'],
      who: '在交易所、钱包和支付公司里定义产品指标，设计和解读 A/B 实验，做因果分析和预测模型，决定产品往哪改。',
      week: ['和产品经理定一个新功能的成功指标和护栏指标。', '设计一个 A/B 实验：假设、样本量、实验时长；或者解读一个跑完的实验。', '做一次深度分析：某类用户为什么流失，用回归或匹配排除混杂因素。', '评审同事的 SQL 和 Python，维护分析用的 dbt 模型。', '把结论写成一页文档，讲给产品和管理层。'],
      not: '不建风控和反洗钱模型，那是 <a href="#m19-3">M19.3</a>；不做链上取证的聚类启发式，那是 <a href="#m22-2">M22.2</a>（TRM Labs 的 Data Scientist 就属于那边）；不训练大模型和 Agent，那是 <a href="#m23-1">M23.1</a> AI Agent 工程师（币安 Applied Data Scientist 实际是 LLM 岗）。和增长数据分析师的区别：数据科学家要讲清因果和不确定性，不只描述发生了什么。',
      duties: [
        ['Phantom：分析激活、参与、留存和变现；设计和评估 A/B 实验，区分观察到的关联和因果', '给“交易页加推荐代币”设计实验：主指标交易用户数，护栏指标被骗率和卸载率；算样本量', '现场设计实验，追问样本比例不均、新奇效应、多重检验', '一份实验设计文档和一次真实或模拟实验的复盘'],
        ['Phantom：用 SQL 写可复用的分析数据集和 dbt 模型，和数据工程一起提升数据质量；用 AI 编码工具并复核结果', '把常用的用户行为宽表写成 dbt 模型；发现埋点漏报就和工程师一起修', '问你用 Claude Code 或 Cursor 写的分析怎么复核', '一个带测试的分析模型仓库，附 AI 生成代码的复核记录'],
        ['Coinbase：给现货、高级交易、质押收益、会员、预测市场和股票交易定义指标，建度量和因果框架', '新功能没法做 A/B 时，用双重差分或合成对照估计效果', '给一个“上线后交易量涨了”的观察数据，问你怎么判断是不是功能带来的', '一个因果推断小项目：方法、假设、敏感性检验'],
        ['Ripple：建产品和网络健康指标、流动性与采用模型、预测方法；评估客户、通道和链上活动的增长驱动', '把稳定币链上转账量和客户付款通道对上，区分真实支付和内部划转', '问链上支付量怎么剔除做市和自转；本篇“真实支付量”题', '本篇“稳定币真实支付量”题的作答，写成一页分析（<a href="#m05-1">M05.1</a>）'],
      ],
      lv: ['中级 / 高级（Coinbase 要本科 5 年或博士 3 年以上）：统计推断、假设检验、回归、实验设计；SQL 和 Python 熟练，能独立做深度分析。', 'Staff 及以上（Phantom 要 7 年以上，Ripple 要 12 年以上）：多考定方法标准、跨团队影响路线图、带人，以及用大模型和 Agent 扩大分析产能。'],
      must: ['一个实验跑了 7 天，主指标显著提升，但第 3 天后效果在下降。你建议上线吗？还要看什么？', '交易所的交易量受行情影响极大，你怎么评估一个新功能对交易量的真实影响？', '链上地址不等于用户，你在钱包产品里定义“留存”时怎么处理多地址和换设备？'],
      study: ['m12-4', 'm05-1', 'm05-10', 'm14-6'],
      src: [['Phantom · Staff Data Scientist', 'https://jobs.ashbyhq.com/phantom/2152bd2d-cdf8-418e-9c03-eae970e630a2', '2026-10'], ['Coinbase · Senior Data Scientist, Product', 'https://www.coinbase.com/careers/positions/8206668?gh_jid=8206668', '2026-09'], ['Coinbase · Senior Data Scientist, Platform', 'https://www.coinbase.com/careers/positions/8338184?gh_jid=8338184', '2026-12'], ['Ripple · Senior Staff Data Scientist', 'https://ripple.com/careers/all-jobs/job/8430397?gh_jid=8430397', '2026-12']] },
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
  en: [
    { q: 'In an ERC-20 Transfer log, what goes into topic0, topic1, topic2 and data?', zh: '一条 ERC-20 Transfer 日志里，topic0、topic1、topic2 和 data 分别装的是什么？',
      pts: ['topic0 is the keccak256 hash of the event signature, Transfer(address,address,uint256), and tells you which event it is.', 'from and to are indexed, so they go into topic1 and topic2.', 'Each topic is 32 bytes, so the 20-byte address is left-padded with zeros and I take the last 20 bytes.', 'value is not indexed, so it sits in data, and I scale it by the token’s decimals, like 6 for USDC and 18 for WETH.'],
      fu: 'Why are indexed parameters better for filtering?' },
    { q: 'After a protocol upgrade, your dashboard shows its volume dropping to zero, but people are clearly still trading on-chain. What do you check?', zh: '某协议升级之后，你的看板上它的成交量从第二天起掉到 0，但链上明显还有人在交易。你怎么查、怎么修？',
      pts: ['First confirm the on-chain facts: pull one post-upgrade transaction and check the log’s contract address and topic0.', 'If it was a proxy upgrade, the event signature may have changed, so the decoded table built from the old ABI misses it; add the new ABI and keep the old one.', 'If new contracts were deployed, my address list is stale; discover pools from the factory’s creation events instead of hardcoding them.', 'Also check model filters that hardcode a version or project name in the curated table.', 'Then backfill since the upgrade and alert when a protocol metric drops sharply compared with raw log counts.'],
      fu: 'While old and new event signatures coexist, how do you avoid double counting?' },
    { q: 'Design a real-time on-chain data pipeline that feeds both an online database and an analytics warehouse. How do you handle reorgs, idempotency and backfills?', zh: '设计一个实时链上数据管道：从节点拉数据、解码、写入在线库和分析仓库，要处理重组回滚、幂等写入和历史回填。',
      pts: ['Pull blocks from several RPC sources, check parent hashes, decode by ABI, push events to Kafka, then write to Postgres for online use and ClickHouse for analytics.', 'For reorgs, store each block’s hash and parent hash; on a mismatch, walk back to the common ancestor, delete and rewind in one transaction, and send retractions downstream.', 'For idempotency, key events on chain_id, block_hash and log_index, not tx_hash, and dedupe on the consumer side as well.', 'Backfill with a separate cursor over finalized ranges only, so overlap with the live path is harmless.', 'Monitor head lag, reorg depth and Kafka lag, and reconcile counts daily against a second data source.'],
      fu: 'Why shouldn’t you fetch logs by block range near the chain head?' },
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
    ['OKX：Senior/Staff Engineer - Web3 - Onchain Data', 'https://job-boards.greenhouse.io/okx/jobs/7990958003'],
    ['Glassdoor：Nansen 面试评价', 'https://www.glassdoor.com/Interview/Nansen-ai-Interview-Questions-E5659934.htm'],
    ['Dune 文档：数据目录与 DuneSQL', 'https://docs.dune.com/data-catalog/overview'],
    ['SixdegreeLab：Mastering Onchain Analytics（中英文教程）', 'https://github.com/SixdegreeLab/MasteringChainAnalytics'],
  ]
});
})();
