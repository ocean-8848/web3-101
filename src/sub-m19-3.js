/* ---------- M19 中心化交易所（3/5）：M19.3 风控与反洗钱工程师 ---------- */
(() => {
CUR = 'm19-3';
roleGuide({ id: 'm19-3', role: '风控与反洗钱工程师', nav: '风控与反洗钱工程师', title: 'M19.3 风控与反洗钱工程师：面试指导', desc: '帮你准备交易所风控研发和反洗钱（AML）工程岗的面试：实时规则引擎、KYT 与制裁筛查、交易监控、案件流程和反欺诈；15 道高频题',
  jd: [
    ['负责交易所实时风控系统、决策引擎的设计与开发（规则引擎、决策树、策略编排）', '让你现场设计一个提币或登录风控决策引擎：特征从哪来、规则怎么热更新、同步决策的延迟预算多少、依赖挂了怎么降级', '<a href="#m09-9">M09.9</a> 的规则引擎流程 + 你自己实现的一个规则引擎（带版本号、影子模式、决策日志）'],
    ['熟悉 Flink、Kafka 等实时计算；有实时特征工程经验', '会问滑动窗口计数怎么实现、事件迟到乱序怎么办、线上和离线特征为什么对不上', '一个“近 24 小时提币额”滑动窗口的实现和压测数据；能讲清 watermark 和状态大小'],
    ['了解 KYC、KYT、制裁筛查、旅行规则（Travel Rule）', '会问直接暴露和间接暴露、名单模糊匹配、对方 VASP 不响应时提币怎么处理', '<a href="#m12-2">M12.2</a>、<a href="#m12-3">M12.3</a> 的概念 + <a href="#m15-5">M15.5</a> 合规引擎 Demo 跑通并能讲出“最严格者胜”'],
    ['交易监控（Transaction Monitoring）、案件管理、可疑报告', '会让你把一个洗钱模式（快进快出、拆分）写成规则，再问误报率太高、分析师积压怎么办', '一段识别快进快出的 SQL + 一份规则回测表（每天告警数、确认率）'],
    ['反欺诈：账户盗用、羊毛党、刷量与市场操纵', '场景题为主：活动被薅、被盗号提币、关联账户对敲，你怎么识别、怎么处置、怎么控制误伤', '一个用图做关联账户聚类的小项目，说清每条边的权重和误伤案例'],
    ['链上资金追踪；熟悉 Chainalysis、TRM、Elliptic 等工具者优先', '会给一个黑客事件，问被盗资金流进本所时你怎么发现、冻结、对外协作', '<a href="#m12-5">M12.5</a> 的追踪方法 + 一份自己写的链上追踪报告'],
    ['状态机、幂等、不可篡改审计日志；能向合规官和审计解释技术方案', '会追问：决策能不能复现？谁改过规则？日志能不能被内部人员改？', '审计日志的哈希链实现（<a href="#m15-5">M15.5</a>）+ 一段面向非技术人员的方案说明'],
    ['会用 AI 工具（2026 年 OKX、币安的合规岗已写成硬性要求）；把 LLM 用于筛查消歧、分析师辅助', '会问哪些决定可以交给模型、哪些必须是确定性规则，模型输出怎么评测和留痕', '说清“制裁命中、冻结这类决定必须走确定性规则 + 人工复核，模型只做排序和辅助”']
  ],
  titles: [
    { id: 'risk-dev', n: '风控研发工程师', en: 'Software Engineer, Risk', alias: ['风控开发工程师', 'Risk Control Development Engineer', 'Backend Engineer (Risk)', 'Java Engineer, Fraud Risk', '风控数据开发工程师（Data Engineer, Risk Control）'],
      who: '给风控策略和算法团队造“跑规则的系统”：实时决策引擎、特征计算、限额和名单服务，要求低延迟、能热更新、能复现每次决定。',
      week: ['按策略同学提的需求，把一条新规则需要的特征接进实时管道（Kafka → Flink → Redis），写单测和回放测试。', '排查一次线上告警：某个特征延迟升高，导致提币决策超时走了降级。', '评审一份设计文档：规则配置要不要支持灰度和影子模式，决策日志存多久。', '值班处理一次行情剧烈波动时的风控服务扩容；周末前写复盘。'],
      not: '不定规则和阈值，那是风控策略；不训练模型，那是风控算法；不看单个案件，那是反洗钱调查。也别和“保证金 / 市场风险工程”（Bullish、交易所 Risk Engineering 组算 SPAN、VaR、强平）混：那一类考量化和撮合，不考反欺诈。',
      duties: [
        ['设计实时风控决策系统，规则可配置，支持近实时上线新规则（OKX、Coinbase）', '维护一个规则引擎服务：接收登录、下单、提币事件，查特征，跑规则，返回放行、加验证或拦截；规则改动走版本号和影子模式', '现场设计提币风控引擎：同步决策延迟预算、规则热更新、依赖挂了 fail-closed 还是放行', '自己实现的规则引擎（带版本号、影子模式、决策日志），对照 <a href="#m09-9">M09.9</a> 讲清流程'],
        ['实时数据管道与风险数据基础设施（Flink、Kafka、Doris、ClickHouse）', '写和维护滑动窗口特征，例如“近 24 小时提币额”“同设备登录账户数”；处理乱序、迟到和重启后状态恢复', '问 watermark、状态大小、线上离线特征不一致的排查步骤', '一个滑动窗口特征的实现和压测数据'],
        ['高并发分布式系统：一致性、幂等、重试、超时、故障恢复（Bybit）', '限额扣减用 Redis Lua 或数据库行锁保证原子性；消息重复投递时决策结果不重复执行', '手写线程安全的限额检查；追问 Kafka 至少一次投递下怎么做幂等', '本页实操题 1 的代码和并发测试；<a href="#m09-4">M09.4</a> 的幂等设计'],
        ['负责线上稳定性：监控告警、事故排查、复盘（Bybit、Coinbase）', '给决策延迟、拦截率、降级次数配告警；出事故时先止血再定位，写复盘', '讲一次线上事故：怎么发现、怎么止血、根因是什么、后来加了什么防护', '一份自己写的复盘文档，带时间线和改进项'],
        ['构建 AI 原生的风控系统，用 Agent 自动化检测与处置流程（Coinbase）', '把案件摘要、证据检索这类重复工作接给 LLM；冻结、拦截仍由确定性规则决定', '问哪些决定能交给模型、模型输出怎么留痕和回滚', '一段说清“模型只做排序和辅助，处置走规则 + 人工复核”的设计说明']
      ],
      lv: ['初级 / 中级：后端基础（Java 或 Go、MySQL、Redis、Kafka）、一道窗口计数或限流的编码题、一个规则引擎项目讲透。', '资深 / 负责人：多考架构取舍（微服务拆分、多机房容灾、极端行情扩容）、规则平台化（策略同学自助上线）、团队规范和事故治理；Bybit 架构岗要求 7 年以上后端、3 年以上架构经验。'],
      must: ['风控决策服务的 P99 延迟预算只有 50 毫秒，但一条规则需要查三个外部特征。你怎么设计取数、缓存和超时降级？', '策略同学要上线一条新规则，你怎么保证它先在影子模式跑、和老规则对比命中差异、再一键切换和回滚？', '同一个提币请求因为重试被消费了两次，限额被扣了两次。你从哪几层防住这个问题？'],
      study: ['m09-9', 'm09-7', 'm09-4', 'm09-12', 'm15-5'],
      src: [['Bybit · Principal Backend Development Engineer (Risk)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4962938101', '2026-08'], ['Bybit · Principal Risk Control Development Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019024101', '2026-12'], ['OKX · Senior/Staff Java Engineer, Fraud Risk', 'https://job-boards.greenhouse.io/okx/jobs/7678342003', '2026-03'], ['OKX · Senior/Staff Data Engineer, Risk Control', 'https://job-boards.greenhouse.io/okx/jobs/7783020003', '2026-06'], ['Coinbase · Senior Software Engineer, Backend (Consumer - Risk)', 'https://www.coinbase.com/careers/positions/8351163', '2026-11'], ['Bitget · 平台风控系统架构师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/08a8f62b-3df2-4b1c-83aa-e9c9b28108d0', '2026-11'], ['RREX · 风控后端（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1098', '2026-04']] },
    { id: 'risk-strategy', n: '风控策略分析师', en: 'Risk Strategy Analyst', alias: ['反欺诈策略专家', 'Fraud Risk Strategy Expert', 'Risk Analyst (SQL), Fraud Prevention', '交易风控策略专家', '风控运营工程师（Risk Control Operation Engineer）'],
      who: '用 SQL 和 Python 找出盗号、诈骗、羊毛党和刷量的模式，写成规则和阈值交给系统执行，并对损失和误伤负责。',
      week: ['周一看上周看板：拦截率、误伤投诉、欺诈损失、各规则命中数。', '拉一批新出现的盗号案例，用 SQL 做特征对比，找出攻击者和正常用户不同的地方。', '写一条新规则（例如“改绑邮箱后 24 小时内新增地址提币要加验证”），先回测再灰度。', '和产品、客服对一次活动被薅的复盘，定下次活动的限领规则。'],
      not: '不写生产服务代码，规则由风控研发工程师的引擎执行；SQL 和 Python 是分析工具，不是交付物。不做反洗钱案件调查和监管报告，那是合规分析师（AML Investigator）。Bybit 的“风控运营工程师”名字带“工程师”，JD 实际是活动风控和 SQL 分析，属于这一类。',
      duties: [
        ['挖掘大规模交易和事件日志，发现新的欺诈手法、关联团伙和异常转账（Bybit、Binance）', '每周拉数据看新案例，用窗口函数算速度类特征（例如 1 小时内提币次数），用图找共用设备和收款地址的账户群', 'SQL 笔试：从交易表找快进快出或关联账户；常要求用窗口函数和时间区间 JOIN', '本页实操题 2 的 SQL + 一份关联账户分析笔记'],
        ['设计和迭代实时决策规则与风险策略：动态提币限额、加强验证、冷静期（Bybit、OKX）', '把分析结论写成规则：条件、阈值、动作（放行、加验证、延迟、拦截），并写清预期命中量', '场景题：被盗号提币、活动被薅，你的规则怎么写、阈值怎么定、误伤怎么控制', '一份规则说明：每条规则的目标、回测命中数、误伤估计'],
        ['做 A/B 实验，量化策略效果；建看板跟踪检出覆盖、误报、挽回损失（Bybit、Binance）', '新规则先对一半流量生效，比较两组的欺诈损失和用户流失', '问怎么评估一条规则：精确率、召回率、每拦一单的用户成本', '一张自己做的规则效果看板截图或表格'],
        ['对欺诈交易、拒付和盗号事件做根因复盘，堵住策略缺口（Bybit、Binance 卡业务）', '逐笔看漏过去的案件，找出哪条规则本该命中、为什么没命中，然后补规则', '给一个漏拦案例，让你说出补救规则和副作用', '一份漏拦复盘：时间线、漏点、补的规则、上线后效果'],
        ['交易风控：识别价格操纵、洗单、虚假挂单、关联账户刷量（Gate、Binance）', '用订单簿和成交数据做交易行为画像，配合图算法找协同操盘团伙', '问 spoofing 和 wash trading 的识别特征；问保证金和强平机制', '<a href="#m09-5">M09.5</a> 的撮合概念 + 一个对敲识别的 SQL']
      ],
      lv: ['初级 / 中级：SQL 熟练（窗口函数、CTE）、能讲清 2–3 种欺诈手法、一道“从数据里找异常账户”的笔试题。Bybit 要求 3 年以上，Binance 要求 5 年以上。', '资深 / 负责人：多考策略体系（事前、事中、事后分层）、损失和体验的取舍、怎么推动产品改流程；交易风控方向会考衍生品、保证金和强平机制。'],
      must: ['一条拦截规则上线后欺诈损失降了 30%，但客服投诉翻倍。你怎么判断要不要留这条规则？', '用户被钓鱼后自己把币转给了骗子（不是盗号）。风控能做什么？在哪个时刻加提醒或冷静期最有效？', '给你登录、改绑、提币三张表，写 SQL 找出“改绑邮箱后 1 小时内向新地址提走 80% 以上余额”的账户。'],
      study: ['m09-9', 'm09-3', 'm05-10', 'm12-4', 'm09-5'],
      src: [['Bybit · Senior Risk Strategy Analyst', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4856962101', '2026-05'], ['OKX · Fraud Risk Strategy Expert', 'https://job-boards.greenhouse.io/okx/jobs/8012601003', '2026-11'], ['Binance · Risk Analyst (SQL), Fraud Prevention', 'https://job-boards.eu.greenhouse.io/binance/jobs/5005422101', '2026-10'], ['Binance · Risk Analyst (SQL), KYC Fraud Prevention & Compliance Rule Analysis', 'https://job-boards.eu.greenhouse.io/binance/jobs/5039791101', '2026-11'], ['Gate · 交易风控策略专家', 'https://jobs.lever.co/gate/be2f5d6a-fd48-48db-89a9-1dd63cdfa3b8', '2026-06'], ['Bybit · Risk Control Operation Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019114101', '2026-12'], ['Bitget · 法币出入金风控策略分析师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/330af3a5-af9d-4c90-acc0-f4ab5412e7ac', '2026-09']] },
    { id: 'compliance-eng', n: '合规研发工程师', en: 'Compliance Engineer', alias: ['Software Engineer, Compliance', 'Java Backend Engineer, Travel Rule', 'Data Engineer, Compliance Data Platform', '合规系统开发', 'Compliance Automation Engineer'],
      who: '把 KYC、制裁筛查、交易监控、旅行规则和监管报告做成系统，要求结果确定、覆盖完整、每个决定都能向审计解释。',
      week: ['和合规官对一条新监管要求（例如某地旅行规则门槛下调），写成技术方案和改动清单。', '接一家新的 KYT 或名单供应商：对接 API、做字段映射、定超时和重试，供应商挂了走 fail-closed。', '查一批旅行规则发送失败的记录：对方 VASP 不响应、字段不匹配，补重试和人工兜底。', '给交易监控规则准备特征数据，跑数据质量检查和对账，确保监管报表数字对得上。'],
      not: '不处理具体告警和案件，那是合规分析师或反洗钱调查员；不定规则阈值，那是合规官和策略。和风控研发的区别：风控研发追求低延迟、可以“先放后查”；合规研发追求确定和可审计，命中制裁必须拦，宁慢勿错。',
      duties: [
        ['负责合规全栈：KYC 准入和复审、制裁 / PEP / 负面新闻筛查、交易监控、旅行规则、案件管理、监管报告（OKX）', '维护合规服务：充值入账和提币前调用筛查，输出放行、审核、拒绝或冻结；每次结果写不可篡改日志', '设计合规引擎：多个检查结果怎么合并（最严格者胜）、供应商超时怎么办', '<a href="#m15-5">M15.5</a> 合规引擎 Demo 跑通，并能改一条规则讲清审计日志怎么变'],
        ['旅行规则后端：对接链上数据、跨链归一化，把监管要求翻译成技术设计（Binance GTR，要求中英文）', '实现发送方和接收方信息交换、自托管钱包地址的处理、失败重试和人工补录', '问对方 VASP 不响应、或收款方是自托管钱包时提币怎么处理', '<a href="#m12-3">M12.3</a> 的概念 + 一个旅行规则状态机的设计图'],
        ['状态机、幂等键、恰好一次语义、对账任务、不可篡改审计日志（OKX、Coinbase）', '用状态机管理 KYC 和案件流转；用幂等键防止重复冻结；每天跑对账，发现漏筛的交易', '追问：决策能不能复现？谁改过规则？日志能不能被内部人员改？', '审计日志哈希链的实现 + 一段面向审计的说明'],
        ['合规数据平台：交易监控、KYC、案件系统的数据管道，内建数据质量检查（OKX）', '维护从原始库到监控规则特征的管道；字段缺失或数量突降时告警，避免监管报告出错', '问数据血缘、不可变性、报表数字对不上时怎么查', '一个带数据质量检查的小管道和对账脚本'],
        ['界定哪里能用概率模型、哪里必须用确定性逻辑；LLM 用于名单消歧、证件核验、分析员辅助，必须有评测和人工复核（OKX、Coinbase）', '给名单命中做 LLM 消歧排序；给模型输出建评测集和回归测试', '问模型误判怎么发现、怎么回滚、怎么留痕', '一份评测记录：样本、准确率、人工复核比例']
      ],
      lv: ['初级 / 中级：Java（Spring Boot）或 Go 后端基础、SQL 和数据建模、幂等和限流；能讲清 KYC、KYT、旅行规则是什么。Binance 旅行规则岗要求 3 年以上后端、中英文。', '资深 / 负责人：多考合规架构（控制层怎么做到每笔资金移动都过全部检查）、监管审计经历、AI 落地的边界和评测体系；OKX 明确把熟练使用 AI 编码工具列为必需项。'],
      must: ['制裁筛查供应商超时 3 秒，此时有一笔大额提币在等结果。你的系统怎么处理？为什么？', '监管要求你证明“去年 3 月 5 日这笔提币为什么被放行”。你需要哪些数据和日志才能回答？', '新规让旅行规则的门槛从 1000 美元降到 0。系统里要改哪些地方？存量待处理的提币怎么办？'],
      study: ['m12-2', 'm12-3', 'm12-8', 'm15-5', 'm12-6'],
      src: [['OKX · Principal / Staff Engineer - Compliance', 'https://job-boards.greenhouse.io/okx/jobs/7736920003', '2026-05'], ['Binance · Java Backend Engineer, Global Travel Rule (GTR)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002673101', '2026-10'], ['OKX · Senior Data Engineer, Compliance Data Platform', 'https://job-boards.greenhouse.io/okx/jobs/7765814003', '2026-06'], ['Coinbase · Staff Software Engineer, Backend - FinHub (Financial & Compliance Control)', 'https://www.coinbase.com/careers/positions/8302189', '2026-10'], ['Coinbase · Staff Machine Learning Engineer, Compliance Automation', 'https://www.coinbase.com/careers/positions/8333165', '2026-10'], ['Bitget · 高级开发工程师-合规交易监控方向（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/60037bda-1c4d-4945-9cce-6e4ed383e35f', '2026-11']] },
    { id: 'risk-ml', n: '风控算法工程师', en: 'Data Scientist, Risk', alias: ['风控数据科学家', 'Machine Learning Engineer, Risk & AI', 'Senior Fraud Data Scientist', 'AI Engineer, Identity Risk & Trust', 'Data Scientist, Risk AI'],
      who: '训练和上线欺诈识别模型：交易打分、团伙图挖掘、设备和身份可信度、人脸防伪，并把模型分数交给策略和引擎使用。',
      week: ['做一版盗号模型的特征：设备变化、登录地点跳变、会话行为序列，离线评估 AUC 和不同阈值下的召回。', '用图聚类跑一遍新注册账户，找出共用设备和收款地址的账户农场，交给策略同学核实。', '看线上模型监控：分数分布漂移、标签回流延迟，决定要不要重训。', '写一个调查辅助 Agent 的评测集：案件摘要是否遗漏关键证据。'],
      not: '不写规则引擎服务，那是风控研发；不直接决定拦不拦，阈值和动作由策略定。和通用推荐、广告算法的区别：标签少、延迟到、攻击者会主动绕过模型，所以更看重图方法、无监督和对抗。Gemini 的 Fraud Data Scientist 偏规则和 SQL，实际更接近风控策略。',
      duties: [
        ['用数据挖掘找出刻意规避检测的复杂欺诈手法（OKX）', '对漏拦案件做特征分析，找出可用的新信号，例如提币地址首次出现时间', '给一份脱敏数据，让你找欺诈模式并说出特征', '一个公开欺诈数据集上的分析笔记'],
        ['关联分析和图分析，发现深度关联的欺诈网络和新加入的账户（OKX、Gate）', '建账户、设备、IP、地址的关系图，用社区发现（Louvain、LPA）找团伙，算新账户与已知团伙的距离', '问图里每条边的权重怎么定、误伤怎么控制', '一个用图做关联账户聚类的小项目（结合 <a href="#m05-10">M05.10</a> 反女巫）'],
        ['开发 GBM、XGBoost、LightGBM 和深度学习模型，实时部署、监控、迭代（OKX）', '训练、评估、上线模型；和研发对齐线上特征，防止训练和服务不一致', '问样本不平衡、标签延迟、线上线下特征不一致怎么处理', '一个带离线评估和阈值曲线的模型项目'],
        ['身份和设备可信度建模；人脸活体、深度伪造、证件伪造检测（OKX、Binance）', '把设备、网络、行为、证件核验分数融合成信任等级，决定提币要不要加验证', '问 DeepFake 注入攻击怎么防，信任等级怎么分级', '一份说清“信任等级 → 验证强度”映射的设计说明'],
        ['用 LLM 和 Agent 做调查辅助、案件摘要、证据检索（OKX、Binance）', '搭检索加生成的调查助手，建评测集和人工抽检', '问模型输出怎么评测、哪些决定不能交给模型', '一份评测记录和失败案例清单']
      ],
      lv: ['初级 / 中级：机器学习基础（树模型、评估指标、不平衡样本）、SQL 和 Python、一个完整建模项目。OKX 风控数据科学家要求 4 年以上欺诈分析经验和硕士学历。', '资深 / 负责人：多考图方法和对抗、模型上线后的监控和回滚、怎么和策略、研发分工；部分岗位要求中文沟通（OKX 美国岗）。'],
      must: ['欺诈样本只占 0.1%，而且标签要 30 天后才确认（拒付、用户投诉）。你怎么构造训练集和评估？', '攻击者发现模型看“设备指纹”，开始批量换设备。你的模型和特征怎么应对？', '模型分数要交给策略定阈值。你给策略同学交付什么，才能让他们算出每个阈值的拦截量和误伤量？'],
      study: ['m05-10', 'm12-4', 'm12-5', 'm09-9', 'm09-3'],
      src: [['OKX · Sr Data Scientist, Risk Strategy', 'https://job-boards.greenhouse.io/okx/jobs/7552740003', '2025-12'], ['OKX · Staff Machine Learning Engineer, Risk & AI', 'https://job-boards.greenhouse.io/okx/jobs/8201140003', '2026-11'], ['OKX · Senior AI Engineer, Identity Risk & Trust', 'https://job-boards.greenhouse.io/okx/jobs/7675050003', '2026-03'], ['Gemini · Senior Fraud Data Scientist (Credit Card)', 'https://job-boards.greenhouse.io/gemini/jobs/7905301', '2026-05'], ['Binance · Data Scientist, Computer Vision / AI Manipulation Detection (Risk AI)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5032464101', '2026-11'], ['Bitget · 风控算法工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/54ea3f19-bb16-48d3-bea2-b8fef787b2e8', '2026-11'], ['BITBASE · 风控算法工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1410', '2026-12']] },
    { id: 'surveillance', n: '市场监察分析师', en: 'Market Surveillance Analyst', alias: ['Trade Surveillance Analyst', 'Market Surveillance Investigator', 'Market Surveillance Specialist', 'Compliance Analyst, Market Surveillance', '交易监察'],
      who: '在合规部门盯交易：处理对敲、虚假挂单、拉盘、内幕交易的告警，写调查结论，必要时上报监管。',
      week: ['每天处理监察系统的告警队列：看订单簿回放、成交明细、关联账户，给出结案或升级。', '写一份调查报告：证据、时间线、结论，保存成可供审计的记录。', '和产品、研发对一条监察规则的误报：例如做市商的正常撤单被当成 spoofing。', '跟踪监管变化（欧盟 MAR、美国 CFTC），评估监察覆盖有没有缺口。'],
      not: '这是合规岗，基本不写生产代码，主要用监察平台和 SQL。不做反欺诈（盗号、羊毛党），那是风控策略；不做反洗钱调查。真正写监察系统的人在交易所招“风控研发”或合规研发；“监察工程师”这个英文标题近 12 个月公开 JD 不到 3 份。',
      duties: [
        ['调查潜在市场滥用：对敲、循环交易、拉盘、内幕交易、spoofing、layering（OKX、Bybit）', '按告警逐个看账户的下单和撤单节奏、成交对手、资金来源，判断是否操纵', '给一段订单和成交记录，问你像不像 spoofing、还要什么证据', '<a href="#m09-5">M09.5</a> 订单簿概念 + 一个对敲识别的 SQL'],
        ['分析监察告警，产出证据充分、记录完整、可供审计的调查结论（OKX、Binance）', '每个告警写处理理由；可疑的升级给负责人和法务', '写作题或口述：把一个调查结论讲给法务听', '一份模拟调查报告：时间线、证据、结论'],
        ['参与设计监察模型和规则，提高覆盖（Binance 监察岗、Binance 交易风控策略岗）', '提出新规则需求：低流动性币种的拉盘、杠杆清算连锁、跨市场操纵', '问 wash trading 和正常做市怎么区分、阈值怎么定', '一张规则需求表：场景、特征、阈值、预期误报'],
        ['熟悉所在地的市场滥用监管，例如欧盟 MiFID II 和 MAR（Bybit）；跟踪监管和市场结构变化（Binance）', '跟进监管变化，更新监察流程和培训材料', '问持牌地对市场滥用的报告义务和时限', '<a href="#m12-6">M12.6</a> 法域对照 + 一页监管要点笔记']
      ],
      lv: ['初级 / 中级：2–3 年市场监察或交易经验，懂订单簿和衍生品机制，会 SQL 或 Excel 做分析，调查写作清楚。', '资深 / 负责人：多考监察体系搭建（从零选型监察平台、规则覆盖地图）、与监管沟通、带团队；负责人岗常要求持牌交易所经验。'],
      must: ['两个账户反复以同一价格互相成交，但它们没有共用设备和 IP。你还会看哪些数据来判断是不是对敲？', '某做市商撤单率超过 95%，触发了 spoofing 告警。你怎么区分正常做市和操纵？', '一个小币种在公告上币前 1 小时成交量暴涨。你的调查从哪里开始？'],
      study: ['m09-5', 'm09-8', 'm12-6', 'm12-1'],
      src: [['OKX · Compliance Analyst, Market Surveillance (San Francisco)', 'https://job-boards.greenhouse.io/okx/jobs/8231765003', '2026-12'], ['OKX · Compliance Analyst, Market Surveillance (New York)', 'https://job-boards.greenhouse.io/okx/jobs/8039601003', '2026-10'], ['Binance · Market Surveillance Investigator', 'https://job-boards.eu.greenhouse.io/binance/jobs/5032397101', '2026-11'], ['Bybit · Market Surveillance Specialist', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4908991101', '2026-06'], ['Binance · Senior Risk Strategist, Market Manipulation (Trading Risk)', 'https://job-boards.eu.greenhouse.io/binance/jobs/5011782101', '2026-10'], ['Bitget · 市场监察分析师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/c3da9a5c-a50a-4586-937b-6dc28e82aa26', '2026-10'], ['RREX · 风控分析（市场操纵调查）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1098', '2026-04']] }
  ],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '方向（研发还是策略）、过往风控或支付经验、语言能力、到岗时间与远程安排', '说不清自己做的是“风控研发”还是“风控策略”；简历上的数字讲不出来源'],
    ['技术一面', '视频 45–60 分钟', '项目深挖 + 后端基础（Java 或 Go、MySQL、Redis、Kafka）+ 一道编码题，常见是窗口计数、限流、去重这类和风控相关的题', '只会背规则引擎名词，写不出一个线程安全的滑动窗口；对 Redis 原子性和 Kafka 投递语义说不清'],
    ['笔试 / take-home（部分公司）', '在线 60–90 分钟或 1–3 天作业', '策略向岗位常考 SQL 和数据分析（从交易表里找异常账户）；研发向偶尔给一个小型规则引擎作业', 'SQL 不会用窗口函数和时间区间 JOIN；作业只交代码不交说明，没写误报怎么评估'],
    ['技术二面（系统设计 / 场景）', '视频 60 分钟', '设计提币风控或合规筛查系统；给一个羊毛党、盗号或洗钱场景让你处置', '一上来说“上机器学习”；不讲降级（fail-closed 还是放行）；只拦不管误伤'],
    ['主管面 / 交叉面', '30–60 分钟', '和合规、产品协作的经历；一次误拦或漏拦事故怎么复盘；对监管变化的理解', '把合规当成“业务的阻力”；说不出一次自己推动规则下线或调优的例子'],
    ['HR 终面 / 背景调查', '30 分钟 + 数天', '薪资、合规背景审查（部分持牌主体要求无犯罪记录、过往雇主核实）', '隐瞒过往离职原因；对持牌地的驻地要求没准备']
  ],
  roundsNote: '<p>这个岗位在招聘里分两种：<b>风控研发</b>（写决策引擎、实时特征、合规系统，考后端和系统设计）和<b>风控策略 / 分析</b>（写规则、调阈值、查案件，考 SQL 和业务）。投递前看清 JD。中资背景交易所多为 3–4 轮技术面 + HR；海外交易所（例如 Glassdoor 上 Coinbase 风险岗的面经）常见 recruiter 初筛 → SQL 或 take-home 评估 → 招聘经理 → 3–4 人 panel。持牌主体（香港、新加坡、欧盟）的 AML 岗更看重法规理解和审计留痕。轮次和时长是多份面经与 JD 归纳的常见做法，不代表某一家公司的固定流程。</p>',
  plan: {
    w2: [
      ['第 1–3 天', '读 KYC、KYT、旅行规则三篇，手画一张“充值入账前 / 提币签名前”的筛查时序图；背熟 CDD、EDD、PEP、SAR、tipping-off 的定义', ['m12-1', 'm12-2', 'm12-3']],
      ['第 4–6 天', '读交易所风控与规则引擎，自己写一个滑动窗口提币限额（见本页实操题 1），带并发测试', ['m09-9', 'm09-3', 'm09-7']],
      ['第 7–9 天', '跑通合规引擎 Demo，改一条规则、加一条硬规则，看审计日志哈希链怎么变；准备“合规引擎”系统设计的 5 分钟讲稿', ['m12-8', 'm15-5']],
      ['第 10–12 天', '读链上取证和反女巫；用 SQL 写出快进快出识别（实操题 2），把羊毛党、盗号两个场景各讲一遍“止血 → 识别 → 处置 → 复盘”', ['m12-5', 'm12-4', 'm05-10']],
      ['第 13–14 天', '按本页高频题自测，每题限时 3 分钟口述；对着模拟面试练一遍追问；准备 2 个带数字的项目故事', ['m16-5']]
    ],
    w4: [
      ['第 1 周', '合规基础：法域差异、KYC 流程、KYT 打分、旅行规则门槛；整理一张“哪个场景该 fail-closed”的表', ['m12-1', 'm12-2', 'm12-3', 'm12-6']],
      ['第 2 周', '交易所业务和风控：账户与资产、充值提币、三阶段风控、对账；补 Flink 窗口、watermark、状态后端的基础，写滑动窗口限额和 Redis Lua 版本', ['m09-2', 'm09-3', 'm09-7', 'm09-9']],
      ['第 3 周', '做作品：基于合规引擎 Demo 加一个实时规则引擎（影子模式 + 回测脚本），写 README 说明误报怎么评估', ['m12-8', 'm15-5', 'm09-12']],
      ['第 4 周（前半）', '反欺诈与追踪：链上聚类和追踪、反女巫、出入金风控；完成一份链上追踪报告和一段关联账户识别 SQL', ['m12-5', 'm12-4', 'm05-10', 'm14-8']],
      ['第 4 周（后半）', '模拟面试：系统设计两道（合规引擎、实时决策引擎）、场景题四道各讲一遍；整理简历数字', ['m16-5']]
    ]
  },
  list: [
    /* ---- 合规筛查与 KYT ---- */
    { sub: '合规筛查与 KYT', q: 'KYC、KYT、CDD、EDD、PEP 分别是什么？风险为本（risk-based）是什么意思？', lv: '初', type: '八股',
      pts: ['KYC（Know Your Customer，了解客户）：信息收集 → 证件 → 活体 → 制裁 / PEP / 负面新闻筛查 → 风险评级 → 持续监控。', 'KYT（Know Your Transaction，了解交易）：监控链上资金从哪来、到哪去，区分直接暴露和间接暴露。', 'CDD 是对所有客户的标准尽调；EDD 是对高风险客户的增强尽调：核实资金来源和财富来源、高级管理层审批、更频繁复查。', 'PEP（Politically Exposed Person）：担任或曾担任重要公职的人及其近亲属、密切关系人。本身不违法，但腐败风险高，要做 EDD。', '风险为本：按客户、地域、产品、渠道、链上行为分级，把审核资源投向高风险，而不是所有人一样严。'],
      fu: ['客户风险评级在系统里怎么存？评级变了要触发什么？（版本化存储；升级触发 EDD 和额度调整，记录原因和时间。）', '制裁名单更新了，存量客户要不要重新筛？（要，名单变更触发全量或增量重筛。）'],
      trap: '认为 KYC 做一次就够了。客户风险和制裁名单都会变，要持续监控和重新筛查。', ref: 'm12-2' },
    { sub: '合规筛查与 KYT', q: 'KYT 里的直接暴露和间接暴露有什么区别？为什么直接制裁暴露不能只算进总分？', lv: '初', type: '八股',
      pts: ['直接暴露（direct exposure）：资金一跳直接来自已知高风险地址；间接暴露（indirect exposure）：经过若干中间地址才到达。', '算一算（教学模型示例）：10 ETH 充值里 0.5 来自制裁地址（直接，权重 100、衰减 1.0）、3 来自混币器（两跳，权重 60、衰减 0.5）。5% × 100 × 1.0 = 5 分，30% × 60 × 0.5 = 9 分，合计 14 分。', '总分很低，但存在直接制裁暴露，仍要触发“冻结入账 + 人工审核”的硬规则。', '原因：制裁是“能不能交易”的二元问题。只看加权总分，攻击者把少量受制裁资金混进大量干净资金就能稀释到阈值以下。', '间接暴露要考虑跳数和比例，否则几乎所有地址都和坏地址“有关系”。'],
      fu: ['地址不在 OFAC SDN 名单上，就能放行吗？（不能：名单不完整，被制裁实体会换地址，例如 2025 年 8 月 OFAC 再次制裁 Garantex 及其后继平台 Grinex。）', '两家 KYT 供应商给同一地址的结论不一致，你怎么办？（取更严的结论进人工，同时记录两份原文，定期评估供应商。）'],
      trap: '“总分低于阈值就放行”。直接制裁暴露必须用硬规则单独处理。', ref: ['m12-2', 'm12-8'] },
    { sub: '合规筛查与 KYT', q: '提币放行前，合规检查要做什么？KYT 或合规服务挂了怎么办？', lv: '初', type: '八股',
      pts: ['检查时点在钱动之前：提币签名前调用；检查收款地址和用户自身风险（制裁、黑客、混币器关联，KYC 状态，法域限制）。', '分数只用来分级排序；直接制裁暴露是二元问题，用硬规则冻结，不能被大量干净资金稀释。', '资金流出方向默认 fail-closed：合规服务不可用时，大额提币暂停或转人工，不默认放行；可以按金额和用户风险分级，小额低风险放行并打标，事后补筛。', '每个决策可追溯：记录供应商原文、调用时间、规则版本；告警合并成案件，关闭理由同样留证。'],
      fu: ['发现可疑后，可以告诉用户“你被报了可疑”吗？（很多法域禁止透露，即 tipping-off；客服模板和前端文案也要检查。）', '充值方向挂了怎么办？（入账可以先记账但冻结可用余额，等补筛通过再解冻。）'],
      trap: '风险总分低就放行，或者为了用户体验让供应商故障时全部放行。', ref: ['m12-2', 'm09-9'] },
    { sub: '合规筛查与 KYT', q: '制裁和 PEP 名单筛查怎么做模糊匹配？阈值怎么定？名单更新后怎么处理存量客户？', lv: '中', type: '八股',
      pts: ['名字有拼写变体、音译、姓名顺序、中间名缩写：先做规范化（大小写、去变音符号、分词排序），再算相似度（如 Jaro-Winkler、编辑距离、音码）。', '单看名字误报会爆炸：用名字相似度 + 出生日期 + 国籍 + 证件号多字段联合打分，超阈值进人工复核；证件号精确命中直接升级。', '阈值靠回测定：用历史复核结果标注集，画出“召回率 vs 每天告警量”，在分析师产能内取召回率最高的点；阈值改动要版本化、可回滚。', '名单更新（OFAC、联合国、欧盟等）触发对存量客户的增量重筛：只对新增或修改的名单条目跑一遍全量客户索引，命中进案件；已复核为“非同一人”的配对要记下，避免重复告警。', '链上地址名单是精确匹配；名单里的地址同样要对历史充值和提币做回溯，看过去有没有和它交互过。'],
      fu: ['客户在名单更新前就已经充值过，现在命中了，怎么处理？（冻结、人工复核、按法域决定是否上报，不向客户透露原因。）', '复核员把一个命中标成误报，系统以后还提醒吗？（同一对客户和名单条目在条目未变更时不再提醒，条目变了要重新复核。）'],
      trap: '只做精确匹配，或者阈值调到“没人投诉误报”为止。前者漏掉音译变体，后者等于把漏报率交给运气。', ref: ['m12-2', 'm12-8'] },
    { sub: '合规筛查与 KYT', q: '用户要提币到另一家交易所，旅行规则（Travel Rule）在工程上怎么落地？对方 VASP 不响应、或者收款地址是自托管钱包，怎么办？', lv: '中', type: '八股',
      pts: ['旅行规则要求 VASP 之间转账时交换付款人和收款人信息（FATF 第 16 号建议）。门槛因法域而异：FATF 建议豁免门槛 1,000 美元或欧元；欧盟 TFR 无金额门槛；美国联邦规则 3,000 美元及以上。', '流程：先识别收款地址属于哪家 VASP（地址归属服务或用户声明）→ 通过协议网络（如 TRP、TRUST、Sygna 等）发送信息 → 等对方确认 → 再签名广播。信息交换在上链之前。', '状态机：PENDING → SENT → ACCEPTED / REJECTED / TIMEOUT；每个状态写审计日志，超时进人工队列，不直接放行。', '自托管地址：欧盟 TFR 对超过 1,000 欧元的转出要求核实地址归用户所有（如签名验证或小额测试转账），其他法域要求不同。', '收到的入账方向同样要检查：对方发来的信息缺失或不匹配，入账先冻结待补。'],
      fu: ['对方用的协议和我们不同怎么办？（接聚合服务商，或者维护多协议适配层。）', '旅行规则的数据要保存多久？（常见 5 年，例如欧盟 TFR；涉及个人数据，要加密存储、控制访问。）'],
      trap: '先广播再补发信息，或者对方不响应就默认放行。', ref: ['m12-3', 'm12-6'] },
    { sub: '合规筛查与 KYT', q: '设计一个交易所的合规引擎：充值入账和提币之前做筛查，输出放行、审核、拒绝或冻结。', lv: '高', type: '系统设计',
      pts: ['架构：合规网关隔离 KYT / 名单供应商；在钱动之前（充值入账前、提币签名前）调用；特征来自制裁名单和内部名单、KYT 风险分、用户法域、旅行规则状态，输出 PASS / REVIEW / REJECT / FREEZE。', '规则：版本化存储、第二人批准、可回测、可灰度、可回滚；跑完全部规则再取最严格的动作，不短路返回，reasons 列出全部命中。直接制裁暴露用硬规则。', '一致性与审计：先把决定写入只追加、哈希链的审计日志（外部锚定），落盘成功再返回；决策可追溯到供应商原文和时间。同一笔提币重复调用要幂等，返回同一个决定。', '故障处理：资金流出 fail-closed；供应商超时按金额和风险分级降级，小额放行并标记，大额转人工；旅行规则不响应进人工队列。', '监控：告警量、误报率、人工队列积压与 SLA（四眼原则）、供应商延迟和错误率、规则命中分布的突变。'],
      fu: ['名单更新后，怎样对存量客户和历史充值重新筛查？', '怎样防止内部人员篡改规则或审计日志？（规则变更双人审批；日志哈希链 + 定期把根哈希锚定到外部，例如写到另一个账户体系或公链。）'],
      trap: '把规则硬编码在代码里，或者“先返回结果、异步写审计日志”。前者改不动也查不清，后者在崩溃时丢证据。', ref: ['m12-8', 'm15-5', 'm12-2'] },

    /* ---- 交易监控与案件 ---- */
    { sub: '交易监控与案件', q: '把“快进快出”和“拆分规避（structuring）”这两种洗钱模式写成交易监控规则。告警之后的流程是什么？', lv: '中', type: '场景排障',
      pts: ['快进快出：充值后短时间（如 24 小时内）提走大部分（如 ≥ 90%），期间几乎不交易；常见于钱骡（money mule）账户和过桥账户。规则要同时看时间、比例和交易量，三者缺一误报很高。', '拆分规避：把大额拆成多笔刚好低于报告或审核门槛的金额，例如连续多笔略低于某个门槛值。规则看“一段时间内接近门槛的笔数”和“合计超过门槛”。', '规则输出的是告警（alert），不是处罚：同一账户的多条告警合并成案件（case），一级分析师初审，可疑的升级二级，认定可疑才提交 SAR / STR。', '时限要进系统：例如美国 MSB 在初次发现可疑事实后 30 个日历日内提交 SAR；案件有 SLA 倒计时和超时告警。', '处置和报告分开：是否冻结、是否退出客户关系是风险决定；全程不向客户透露（tipping-off）。'],
      fu: ['门槛值公开了，洗钱者会故意压在门槛下面，你怎么应对？（看分布：门槛下方附近的金额异常密集本身就是信号。）', '一个机构做市商天天快进快出，怎么避免它刷告警？（按客户类型分群设规则，或做经过审批的白名单并定期复查。）'],
      trap: '把规则命中直接等同于“洗钱”，自动冻结并通知用户原因。', ref: ['m12-2', 'm09-9'] },
    { sub: '交易监控与案件', q: '交易监控上线三个月，每天上千条告警，确认可疑的不到 1%，分析师积压严重。你怎么调优？', lv: '中', type: '场景排障',
      pts: ['先量化：按规则拆出每条规则的每日告警数、确认率、平均处理时长；通常少数几条规则贡献了大部分告警。', '回测而不是拍脑袋：用历史告警和复核结论做标注集，调整阈值、加条件（例如加上客户类型、账户年龄、交易量），看告警量和召回率怎么变。', '低于阈值抽样（below-the-line testing）：在阈值下方抽一批没报警的样本人工看，确认调高阈值没有漏掉真问题。监管检查时这是常被要求的证据。', '分层处理：告警按风险分排序，低风险规则合并成批量复核；同一客户的告警合并成一个案件，避免重复看。', '变更要留痕：规则改动有版本号、审批人、回测报告和生效时间；上线先走影子模式（shadow mode）只记录不报警，对比一周再切换。'],
      fu: ['可以直接把确认率低的规则下线吗？（不能只看确认率；有些规则针对的是低频高危场景，要看监管要求和覆盖的风险类型。）', '用机器学习模型给告警排序，监管会接受吗？（可以作为排序和辅助，但要可解释、可复现，并保留人工决定。）'],
      trap: '为了减积压直接把阈值调高到“告警少了”为止，不做回测和抽样。', ref: ['m12-2', 'm12-8'] },
    { sub: '交易监控与案件', q: '某天公开新闻说一家 DeFi 协议被盗，黑客地址已被标记。几小时后告警显示有资金经过几跳流进了我们的充值地址。你怎么处理？', lv: '中', type: '场景排障',
      pts: ['先止血：命中的充值冻结在“已到账未可用”状态；同一用户的其他资产和待处理提币暂停，避免资金被转走；不向用户透露原因。', '追溯范围：从黑客地址正向追踪，找出所有流入本所的充值（不止一个用户）；记录跳数、金额比例、经过的服务（跨链桥、混币器、其他交易所）。', '判断用户身份：是直接参与者、过桥账户，还是被动收到的下游用户；结合 KYC、注册时间、设备、历史行为。', '对外协作：按内部流程联系受害方和执法机构，参与行业应急渠道（如 SEAL 911 这类安全联盟）；冻结和返还需要法律依据，按法务意见执行。', '复盘：标签多久进到 KYT 供应商？内部能否自建紧急名单、几分钟内生效？2025 年 Bybit 被盗约 15 亿美元后，资金在短时间内经跨链桥和兑换分散，追踪速度决定能冻结多少。'],
      fu: ['资金经过了 Tornado Cash 一类混币器，还能追吗？（混币后确定性大幅下降，只能做概率推断，要标置信度。）', '用户申诉说自己是 OTC 正常买到的币，怎么办？（要求提供交易证据，进 EDD，按证据和法务意见决定。）'],
      trap: '只冻结命中的那一笔充值，不追溯其他用户、不暂停同一账户的其他资产；或者直接告诉用户“你的钱来自黑客”。', ref: ['m12-5', 'm12-2'] },

    /* ---- 实时风控引擎 ---- */
    { sub: '实时风控引擎', q: '手写：实现一个“单用户近 24 小时提币总额”的限额检查，超限转人工。要求线程安全、内存有界、不会被并发请求绕过。', lv: '中', type: '手写代码',
      pts: ['数据结构：按分钟分桶的环形数组（1,440 个桶）+ 维护窗口总额；时间前进时只清理经过的桶，均摊 O(1)。精确到秒可以用有序队列，但内存随请求数增长。', '原子性：检查和占用额度必须是一个原子操作（先 check 再 add 会被两个并发请求同时通过）；单机用分片锁，多实例用 Redis + Lua 脚本。', '金额用整数最小单位（如美分或 wei），不用浮点；多币种先换算成统一计价，汇率来源要记录。', '提币被拒、撤销或审核驳回时要退回额度；服务重启后从提币表重建窗口，否则重启等于清零限额。', '超限的动作是 REVIEW 不是 REJECT：给出命中的规则和当前窗口额，便于审核员判断。'],
      fu: ['分钟桶会有多大误差？（窗口边界最多差一个桶，限额场景通常可接受；要精确就用有序队列或更细的桶。）', '多实例部署时，Redis 挂了怎么办？（提币方向 fail-closed：转人工或暂停，不能退化成不检查。）'],
      trap: '先查总额、再在另一个请求里写入，或者用浮点数累计金额。', ref: ['m09-9', 'm09-7'] },
    { sub: '实时风控引擎', q: '设计一个实时风控决策引擎，覆盖登录、下单、提币等事件。要求同步决策延迟低、规则能热更新、出了问题能复现每一次决定。', lv: '高', type: '系统设计',
      pts: ['分层：事件接入 → 特征计算（实时特征来自 Flink 或 Redis 计数器，离线特征来自数仓每日计算）→ 规则 / 评分卡 / 模型 → 决策编排 → 动作（PASS、REVIEW、REJECT、FREEZE、加验证如二次认证）。', '同步与异步分开：提币、登录这类必须同步返回，延迟预算常见为几十毫秒量级，只读预计算好的特征；复杂图特征和模型批量打分走异步，结果回写特征存储供下次使用。', '规则热更新：规则存配置中心，带版本号和审批；新规则先跑影子模式（只记录不执行），对比命中率再灰度；规则执行和引擎隔离，单条规则异常或超时不能拖垮整个引擎。', '可复现：每次决策记录事件、特征快照、规则版本、命中明细和最终动作；用同样的输入和版本能重放出同样结果。', '降级：特征存储或模型超时时按场景决定，资金流出方向偏保守（转人工或加验证），登录类可放宽但打标；所有降级都要有指标和告警。'],
      fu: ['规则和模型冲突怎么办？（硬规则优先，模型分数作为一个输入，由决策编排统一映射动作。）', '线上特征和离线回测用的特征不一致，怎么发现、怎么解决？（同一份特征定义生成两边代码，定期对账采样比对。）'],
      trap: '把所有规则都做成同步调用外部服务，或者决策日志只记最终结果不记特征快照，事后无法解释为什么拦。', ref: ['m09-9', 'm12-8', 'm15-5'] },
    { sub: '实时风控引擎', q: '用 Flink 计算“近 10 分钟同一设备登录的不同账户数”这类实时特征，会遇到哪些问题？乱序、迟到、重启各怎么处理？', lv: '中', type: '八股',
      pts: ['窗口选择：滑动窗口（如 10 分钟窗口、1 分钟步长）适合频次类特征；“不同账户数”需要去重，用状态里的集合或 HyperLogLog 近似计数，后者省内存但有误差。', '乱序和迟到：按事件时间（event time）计算，用 watermark 容忍一定延迟（如几秒）；更晚到的数据走侧输出补算或丢弃，要统计迟到比例。', '状态与重启：状态放 RocksDB 状态后端，开启 checkpoint；重启从 checkpoint 恢复。端到端精确一次（exactly-once）需要 source 可重放、sink 支持事务或幂等写入。', '状态膨胀：给状态设 TTL；高基数的 key（如 IP）要评估内存；热点 key（某个公共 IP）会导致数据倾斜，需要预聚合或打散。', '线上同步决策一般不直接查 Flink，而是 Flink 把特征写到 Redis 等低延迟存储，决策引擎去读。'],
      fu: ['为什么用事件时间而不是处理时间？（处理时间受积压和重启影响，回放历史数据时结果会变。）', 'Kafka 积压 10 分钟，这段时间的特征还准吗？（不准，决策引擎要知道特征的新鲜度，超时的特征要降级处理。）'],
      trap: '用处理时间算窗口，或者认为开了 checkpoint 就自动端到端 exactly-once。', ref: 'm09-9' },

    /* ---- 账户与交易风控 ---- */
    { sub: '账户与交易风控', q: '一个“注册送体验金 + 邀请返佣”活动上线三天，新注册暴涨、返佣远超预算，很多新账户领完奖励就把钱转给少数几个账户提走。你怎么识别羊毛党和关联账户、怎么处置？', lv: '中', type: '场景排障',
      pts: ['先止血、不一刀切：可疑奖励先进待解锁状态，新账户提币加冷静期和额度；活动加门槛（如完成 KYC 才发奖励）。不要按单一信号批量封号。', '收集关联信号：设备指纹、IP 段与代理或机房 IP、KYC 证件或人脸复用、手机号和邮箱模式、注册时间间隔与操作序列是否雷同、邀请关系链、充值来源地址和提币地址。', '建图找团伙：账户是节点，共享设备、证件、提币地址、邀请关系是边，按信号强度加权（同一证件、同一提币地址强，同一公共 IP 弱）；用连通分量或社区发现（如 Louvain）圈出团伙，再看资金是否汇聚到少数账户。', '刷量同理：关联账户之间反复对敲、成交价偏离市场，处理方式是标记、冻结、剔除返佣。', '分级处置与误报：强证据取消奖励并冻结；弱证据只进人工复核；保留命中信号、规则版本和证据，允许申诉；把确认的团伙特征沉淀成规则，并跟踪误报率。'],
      fu: ['只用“同一 IP”判断关联，会误伤哪些人？（公司、学校、运营商 NAT、公共 Wi-Fi 下的正常用户。）', '设备指纹被改机工具伪造怎么办？（多信号组合，结合行为和资金流向，单一信号不定案。）'],
      trap: '靠单一信号直接封号，误伤共用网络的正常用户；或只在发奖励时检查，不看事后资金是否汇聚到同一批账户。', ref: ['m09-9', 'm05-10', 'm12-5'] },
    { sub: '账户与交易风控', q: '客服收到投诉：用户说自己没操作，但账户里的币被提走了。日志显示攻击者先换了绑定邮箱，再加了一个新提币地址，几分钟后全额提币。你的风控规则哪里该拦住它？', lv: '中', type: '场景排障',
      pts: ['先处置：冻结账户和待处理提币；如果提币还没签名广播，立刻撤回；已上链的追踪去向，目标是其他交易所就尽快发冻结协查。', '这是典型的账户盗用（ATO, Account Takeover）链条：新设备或异地登录 → 改安全设置（邮箱、手机、2FA）→ 加新地址 → 大额提币。单看每一步都合法，要看序列。', '规则设计：修改安全设置后 24–48 小时内禁止提币（常见做法）；新加地址有生效延迟或需邮件确认；新设备 + 新地址 + 接近全额提币组合命中，转人工或加验证。', '信号：设备指纹首次出现、IP 地理位置和历史差异大、登录到提币的时间间隔异常短、SIM 卡被换（号码运营商变更）、邮箱刚被改。', '复盘：这条攻击路径哪一步本该命中？阈值是否太松？把这次的事件序列加进回测集。'],
      fu: ['加了“改密码后 24 小时禁提”，用户投诉体验差，怎么平衡？（按风险分级：低风险设备和老地址可放宽；高风险必须保留。）', '攻击者先养号一周再动手，规则还能拦住吗？（看长期行为基线的偏离，不能只看短时间窗口。）'],
      trap: '只看单个事件（例如“这次登录密码对了”），不看事件序列；或者事后只给用户重置密码不追资金。', ref: ['m09-9', 'm09-3'] },
    { sub: '账户与交易风控', q: '设计市场监控（market surveillance）：怎么识别关联账户之间的对敲刷量（wash trading）和虚假挂单诱导（spoofing）？', lv: '高', type: '系统设计',
      pts: ['数据：逐笔委托和成交（含撤单）、账户关联图（KYC、设备、资金往来）、行情快照；按交易对和时间切分，存进列式库（如 ClickHouse）支持回溯查询。', '对敲：同一账户自成交由撮合的 STP（自成交防护）拦；不同账户之间对敲要靠关联图 + 成交特征：双方反复互为对手方、成交价偏离中间价、净头寸接近零、手续费返佣是主要收益。', 'Spoofing：大额挂单在对侧成交前后很快撤单、撤单率极高、挂单位置离盘口近；用“挂单 → 价格变动 → 对侧成交 → 撤单”的时间序列模式识别，Flink CEP 这类复杂事件处理适合实时检测。', '输出是告警进人工调查，不是自动处罚：需要证据包（时间线、订单明细、关联证据）；确认后的处理包括剔除返佣、限制交易、终止服务。', '评估：用已确认案例回测召回率，跟踪误报；做市商的高撤单率是正常行为，要按客户类型分群。'],
      fu: ['为什么撮合的 STP 解决不了对敲？（STP 只认同一账户或账户组，关联账户之间它不知道。）', '监控是实时还是 T+1？（spoofing 适合实时或准实时告警；复杂关联分析可以 T+1 批量跑。）'],
      trap: '把高撤单率直接当操纵，误伤正常做市商；或者只看单个账户，不看关联账户组。', ref: ['m09-9', 'm09-5'] }
  ],
  en: [
    { q: 'In KYT, what’s the difference between direct and indirect exposure, and why can’t direct sanctions exposure just be part of the risk score?', zh: 'KYT 里的直接暴露和间接暴露有什么区别？为什么直接制裁暴露不能只算进总分？',
      pts: ['Direct exposure means funds came in one hop from a known high-risk address; indirect means they passed through intermediate addresses.', 'A weighted score multiplies the share of funds by a category weight and a hop decay, so a small sanctioned share can give a low total score.', 'Sanctions are a yes or no question, so any direct sanctions exposure must trigger a hard rule: freeze the credit and send it to review.', 'Otherwise an attacker can dilute sanctioned funds with clean funds to stay under the threshold.', 'For indirect exposure, account for hop count and share, or almost every address looks connected to something bad.'],
      fu: 'If an address isn’t on the OFAC SDN list, is it safe to let it through?' },
    { q: 'Three months after launch, transaction monitoring fires over a thousand alerts a day and fewer than 1% are real. How would you tune it?', zh: '交易监控上线三个月，每天上千条告警，确认可疑的不到 1%，分析师积压严重。你怎么调优？',
      pts: ['Measure first: break down alerts per rule by volume, confirmation rate and handling time; usually a few rules create most of the noise.', 'Backtest on labeled history when you change thresholds or add conditions like customer type or account age, and watch recall as well as volume.', 'Do below-the-line testing: sample cases under the new threshold to prove you’re not missing real activity, since regulators ask for this evidence.', 'Prioritize alerts by risk score, batch low-risk ones, and merge alerts for the same customer into one case.', 'Version every rule change with an approver and backtest report, and run it in shadow mode for a week before switching.'],
      fu: 'Can you simply turn off the rules with the lowest confirmation rate?' },
    { q: 'Design a compliance engine that screens deposits and withdrawals and returns pass, review, reject or freeze.', zh: '设计一个交易所的合规引擎：充值入账和提币之前做筛查，输出放行、审核、拒绝或冻结。',
      pts: ['Put a compliance gateway in front of KYT and list vendors, and call it before money moves: before crediting deposits and before signing withdrawals.', 'Store rules with versions, second-person approval, backtesting and rollback; run all rules, take the strictest action and list every reason.', 'Write each decision to an append-only, hash-chained audit log before returning it, and make repeated calls for the same withdrawal idempotent.', 'Fail closed for outgoing funds; on vendor timeouts, let small amounts through with a flag and send large ones to manual review.', 'Monitor alert volume, false positive rate, review queue SLA, vendor latency and sudden changes in rule hit rates.'],
      fu: 'After a sanctions list update, how do you rescreen existing customers and past deposits?' }
  ],
  hands: [
    { t: '手写：近 24 小时提币限额（Go）', time: '40 分钟',
      prompt: '<p>实现 <code>TryReserve(user, amount, now)</code>：如果该用户近 24 小时已占用额度加上本次金额不超过上限，占用额度并返回 Allow，否则返回 Review。再实现 <code>Release</code> 在提币被拒或撤销时退回额度。要求：</p><ul><li>金额用整数最小单位（美分）；</li><li>并发调用不能让两笔请求同时“挤过”上限；</li><li>每个用户的内存有界，不随提币次数增长；</li><li>时钟回拨不能导致崩溃或负数额度。</li></ul>',
      ans: () => `<p>思路：每个用户一个 1,440 格的环形数组，每格存一分钟内占用的金额；维护窗口总额。时间前进时，只清理从上次时间到现在经过的那些格，均摊 O(1)。检查和占用放在同一把锁里完成，保证原子。锁按用户哈希分片，降低争用。</p>
${code('go', `
package velocity

import (
	"hash/fnv"
	"sync"
	"time"
)

const (
	bucketSec = 60      // 每格 1 分钟
	nBuckets  = 24 * 60 // 窗口 24 小时
	nShards   = 64
)

type Decision int

const (
	Allow Decision = iota
	Review
)

type window struct {
	sums  [nBuckets]int64 // 每格占用金额（美分）
	total int64           // 窗口内合计
	last  int64           // 最近一次推进到的分钟编号
}

// advance 把窗口推进到 minute，清掉滑出窗口的格子
func (w *window) advance(minute int64) {
	if w.last == 0 {
		w.last = minute
		return
	}
	steps := minute - w.last
	if steps <= 0 { // 同一分钟或时钟回拨：不清理
		return
	}
	if steps > nBuckets {
		steps = nBuckets
	}
	for i := int64(1); i <= steps; i++ {
		idx := (w.last + i) % nBuckets
		w.total -= w.sums[idx]
		w.sums[idx] = 0
	}
	w.last = minute
}

type shard struct {
	mu sync.Mutex
	m  map[string]*window
}

type Limiter struct {
	limit  int64
	shards [nShards]shard
}

func New(limit int64) *Limiter {
	l := &Limiter{limit: limit}
	for i := range l.shards {
		l.shards[i].m = make(map[string]*window)
	}
	return l
}

func (l *Limiter) shardOf(user string) *shard {
	h := fnv.New32a()
	h.Write([]byte(user))
	return &l.shards[h.Sum32()%nShards]
}

func (l *Limiter) TryReserve(user string, amount int64, now time.Time) Decision {
	if amount <= 0 {
		return Review // 非法金额不放行
	}
	s := l.shardOf(user)
	s.mu.Lock()
	defer s.mu.Unlock()
	w, ok := s.m[user]
	if !ok {
		w = &window{}
		s.m[user] = w
	}
	minute := now.Unix() / bucketSec
	w.advance(minute)
	if w.total+amount > l.limit {
		return Review
	}
	if minute < w.last { // 时钟回拨：记到当前格，避免写进已清理的旧格
		minute = w.last
	}
	w.sums[minute%nBuckets] += amount
	w.total += amount
	return Allow
}

// Release 退回额度；at 是当初占用的时间
func (l *Limiter) Release(user string, amount int64, at, now time.Time) {
	s := l.shardOf(user)
	s.mu.Lock()
	defer s.mu.Unlock()
	w, ok := s.m[user]
	if !ok {
		return
	}
	w.advance(now.Unix() / bucketSec)
	m := at.Unix() / bucketSec
	if w.last-m >= nBuckets { // 已滑出窗口，无需退回
		return
	}
	idx := m % nBuckets
	if amount > w.sums[idx] {
		amount = w.sums[idx] // 防止退成负数
	}
	w.sums[idx] -= amount
	w.total -= amount
}
`)}
<p>复杂度：TryReserve 均摊 O(1)，最坏一次清 1,440 格；每个用户固定约 11.5 KB（1,440 × 8 字节），长期不活跃的用户可以按 last 定期淘汰。</p>
<p>上生产还要说清三件事：多实例部署时用 Redis + Lua 脚本把“读总额、比较、写入”做成一个原子操作；服务重启后从提币表重建近 24 小时的数据；Redis 不可用时提币方向转人工，不能退化成不检查。</p>`,
      rubric: ['正确性：检查和占用在同一把锁内，并发测试下总额不超过上限', '边界：时钟回拨、跨越整个窗口的长时间空闲、非法金额、退回额度不为负', '金额用整数最小单位，不用浮点', '能说出内存占用和用户淘汰策略', '能讲出多实例方案（Redis + Lua）和依赖故障时的降级方向'] },
    { t: 'SQL：找出近 7 天的快进快出账户', time: '30 分钟',
      prompt: '<p>有三张表（PostgreSQL）：<code>deposits(id, user_id, usd_amount, credited_at)</code>、<code>withdrawals(id, user_id, usd_amount, created_at, status)</code>、<code>trades(id, user_id, usd_notional, ts)</code>。找出近 7 天内至少有 2 笔充值满足以下条件的用户：充值后 24 小时内提走的金额 ≥ 该笔充值的 90%，且同一时段成交额 &lt; 该笔充值的 10%。输出用户、命中次数、命中充值总额，按总额降序。</p>',
      ans: () => `<p>思路：以每笔充值为锚点，用时间区间 JOIN 分别汇总其后 24 小时的提币额和成交额，过滤后按用户聚合。提币和成交分两个子查询先聚合，避免两次 JOIN 造成行数相乘。</p>
${code('sql', `
WITH d AS (
  SELECT id AS dep_id, user_id, usd_amount, credited_at
  FROM deposits
  WHERE credited_at >= NOW() - INTERVAL '7 days'
),
wd AS (
  SELECT d.dep_id, COALESCE(SUM(w.usd_amount), 0) AS wd_usd
  FROM d
  LEFT JOIN withdrawals w
    ON w.user_id = d.user_id
   AND w.created_at >= d.credited_at
   AND w.created_at <  d.credited_at + INTERVAL '24 hours'
   AND w.status IN ('PENDING', 'SENT', 'CONFIRMED')
  GROUP BY d.dep_id
),
tr AS (
  SELECT d.dep_id, COALESCE(SUM(t.usd_notional), 0) AS trade_usd
  FROM d
  LEFT JOIN trades t
    ON t.user_id = d.user_id
   AND t.ts >= d.credited_at
   AND t.ts <  d.credited_at + INTERVAL '24 hours'
  GROUP BY d.dep_id
),
hit AS (
  SELECT d.user_id, d.dep_id, d.usd_amount
  FROM d
  JOIN wd ON wd.dep_id = d.dep_id
  JOIN tr ON tr.dep_id = d.dep_id
  WHERE wd.wd_usd    >= 0.9 * d.usd_amount
    AND tr.trade_usd <  0.1 * d.usd_amount
)
SELECT user_id,
       COUNT(*)        AS hit_cnt,
       SUM(usd_amount) AS hit_usd
FROM hit
GROUP BY user_id
HAVING COUNT(*) >= 2
ORDER BY hit_usd DESC;
`)}
<p>要主动说出的局限：同一笔提币可能落在两笔充值的 24 小时窗口内，被重复计算，会放大命中；严格的做法是按时间顺序把提币分配给充值（先进先出），或者改成按“用户 × 自然日”聚合。还要排除经过审批的机构账户和做市商，否则告警全是它们。索引：三张表都需要 <code>(user_id, 时间列)</code> 的联合索引。</p>
<p>结果是告警候选，不是结论：进入案件后由分析师结合 KYC、资金来源和链上去向判断。</p>`,
      rubric: ['时间区间 JOIN 写对（左闭右开），提币状态过滤掉已取消的', '先分别聚合再 JOIN，没有行数相乘的错误', '能指出重复计算的局限并给出修正思路', '想到排除机构和做市商账户、需要的索引', '说清输出是告警而不是处罚'] }
  ],
  proj: {
    best: [
      ['合规引擎扩展：在 M15.5 Demo 上加一条直接制裁暴露硬规则、一个规则版本管理和回测脚本', '你懂“最严格者胜”、硬规则和总分的区别，会做可审计的变更', ['m15-5', 'm12-8']],
      ['实时风控小引擎：滑动窗口特征 + 可热更新规则 + 影子模式 + 决策日志，附并发测试和延迟数据', '你能写出生产思路的风控代码，不只会讲概念', ['m09-9', 'm09-12']],
      ['一份链上追踪报告：选一个公开的黑客事件，画出资金路径、标出流入交易所的节点和置信度', '你会追资金、知道追踪的局限，能写给非技术人员看', ['m12-5', 'm12-4']],
      ['关联账户识别：用公开的空投女巫数据或模拟数据建图，做社区发现并分析误伤案例', '你能处理反欺诈的核心难点：信号加权和误报', ['m05-10']]
    ],
    resume: '<ul><li>负责提币风控决策引擎重构：把 40 多条硬编码规则迁移到配置化规则引擎（版本化 + 影子模式），规则上线周期从按周发版缩短到当天生效；同步决策 P99 延迟控制在几十毫秒内（附压测报告）。</li><li>主导交易监控规则调优：对 12 条规则做历史回测和阈值下方抽样，日均告警量下降约六成、已确认案件召回不变，分析师积压从两周降到三天内。</li></ul>',
    avoid: ['写“精通反洗钱”却说不出 SAR、tipping-off、EDD 是什么', '只写“拦截了 X 万笔风险交易”，不写误报率和误伤怎么处理', '把模型准确率当成果，不说上线后告警量、处理时长这些业务指标', '简历里出现前雇主的真实规则阈值、黑名单或客户数据，这本身就是合规红线', '策略岗和研发岗的经历混写，面试官分不清你到底写代码还是写规则']
  },
  mock: { scene: '技术二面 · 60 分钟 · 风控研发组', turns: [
    ['面', '我们最近有一批账户被盗后提币。你设计一下提币前的风控，先说整体。'],
    ['差', '我会上一个机器学习模型，用历史被盗数据训练，给每笔提币打分，高于阈值就拦。', '跳过了止血和规则，直接上模型：没有标注数据怎么训练、模型挂了怎么办、怎么解释给审核员，都没回答。'],
    ['好', '分三层。先是硬规则：改安全设置后 24 小时禁提、新地址有生效延迟。然后是组合规则：新设备、新地址、接近全额提币同时命中转人工。最后模型做排序，帮审核员先看高风险的。决策同步返回，所有命中都写决策日志。', '先给能马上上线的规则，再说模型的位置，结构清楚，而且提到了日志。'],
    ['面', '“新设备”你怎么判断？用户换手机算不算？'],
    ['好', '设备指纹首次出现在这个账户上就算新设备。换手机确实会命中，所以单独命中只加验证，比如二次认证或邮件确认，不直接拦；要和新地址、大额组合才转人工。我会跟踪这条规则的误报率。', '承认误伤，给出分级动作，而不是“新设备一律拦”。'],
    ['面', '你说同步返回，延迟要求多少？特征从哪来？'],
    ['差', '直接查 MySQL 里的提币记录算一下近 24 小时总额就行。', '在同步链路上做聚合查询，大促或大行情时数据库压力和延迟都不可控，也没考虑并发两笔同时通过。'],
    ['好', '同步决策我会按几十毫秒的预算设计，只读预计算好的特征：近 24 小时提币额在 Redis 里用 Lua 脚本原子地“检查并占用”，设备和地址历史来自特征存储。复杂的关联图特征异步算好写回。', '给出延迟量级、原子性和同步异步的划分。'],
    ['面', '好。现在 KYT 供应商接口超时了，提币怎么办？'],
    ['差', '超时就先放行，不然用户投诉太多。', '资金流出方向默认放行，等于把控制交给了供应商的可用性；出事时无法向监管解释。'],
    ['好', '提币是资金流出，默认 fail-closed。但可以分级：小额、老地址、低风险用户放行并打标，恢复后补筛；大额或新地址转人工。所有降级决定都记录原因，并对超时率告警。', '既守住底线又考虑了体验，降级有规则、有留痕。'],
    ['面', '最后一个：运营想把“改密后禁提”从 24 小时改成 2 小时，说影响转化。你怎么处理？'],
    ['好', '不直接拒绝也不直接改。先拿数据：历史被盗案例里，改密到提币的时间分布；如果大部分在 2 小时内，改了等于没有。可以按风险分级：低风险设备放宽，高风险保持。改动走规则变更流程，先影子模式看一周命中再上线。', '用数据和流程回答业务分歧，体现规则变更的纪律。']
  ] },
  ask: [
    '团队现在是风控研发和策略分开，还是一个人两头做？（决定你日常写代码还是写规则。）',
    '一条新规则从提出到上线要经过哪些步骤？有没有影子模式和回测？（看风控工程的成熟度。）',
    '决策引擎同步链路的延迟要求是多少？最近一次因为风控导致的线上事故是什么？（了解真实压力点。）',
    '合规团队在哪些持牌地？工程需要满足哪些审计要求？（判断工作是否会被合规流程主导。）',
    'KYT 和名单筛查用的是自建还是供应商？有几家？（关系到你会做多少集成和降级工作。）',
    '告警和案件的处理团队有多大？现在积压情况怎样？（积压严重意味着入职就要做调优。）'
  ],
  red: [
    '面试中有人暗示“合规只是走过场”、或要求你设计帮特定用户绕过筛查的机制：这是公司层面的合规风险，也可能牵连个人。',
    '公司在主要市场没有牌照、注册地频繁变更、高管曾涉执法案件：先查新闻和监管公告再决定。',
    '风控团队只有一两个人却要覆盖全部业务，且没有合规负责人（MLRO）：出事时责任会落到你头上。',
    '求职诈骗：要求先交“培训费”“保证金”、用 Telegram 私聊面试并要你下载陌生软件、要求用个人账户帮忙“测试收款”或转币。真实雇主不会这样做，帮人收转资金可能构成洗钱。',
    'offer 用 USDT 发放但不签正式劳动合同、不说明雇佣主体所在地。'
  ],
  check: [
    '能 3 分钟讲清 KYC、KYT、CDD、EDD、PEP、SAR、tipping-off',
    '能用一个算例解释为什么直接制裁暴露要用硬规则',
    '能说出旅行规则在 FATF、欧盟、美国的门槛差异，以及对方不响应时怎么办',
    '能在 30 分钟内写出线程安全的滑动窗口限额，并说出多实例方案',
    '能写出带时间区间 JOIN 的快进快出 SQL，并指出它的局限',
    '能画出实时决策引擎的分层图，说清同步和异步的边界、降级方向',
    '能讲一个羊毛党或盗号场景的完整处置：止血 → 识别 → 处置 → 复盘',
    '能说清告警、案件、可疑报告三者的关系和时限',
    '准备好两个带数字的项目故事，包含误报率或处理时长'
  ],
  sources: [
    ['OKX：Principal / Staff Engineer - Compliance', 'https://job-boards.greenhouse.io/okx/jobs/7736920003'],
    ['Bybit：Risk Control Product Lead', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5039570101'],
    ['Bybit：Risk Control Operation Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019114101'],
    ['Binance：Risk Specialist（台北）', 'https://jobs.lever.co/binance/0de37732-ab17-4b6d-8507-58039706abda'],
    ['Glassdoor：Coinbase Risk Analyst 面经', 'https://www.glassdoor.com/Interview/Coinbase-Risk-Analyst-Interview-Questions-EI_IE779622.0,8_KO9,21.htm'],
    ['阿里云：Flink 动态 CEP 入门（实时风控规则示例）', 'https://help.aliyun.com/zh/flink/getting-started/getting-started-with-dynamic-flink-cep'],
    ['eCFR：31 CFR 1022.320（MSB 可疑活动报告）', 'https://www.ecfr.gov/current/title-31/subtitle-B/chapter-X/part-1022/subpart-C/section-1022.320']
  ]
});
})();
