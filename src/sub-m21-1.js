/* ---------- M21 交易与量化（1/2）：M21.1 量化开发与做市工程师 ---------- */
(() => {
CUR = 'm21-1';
roleGuide({ id: 'm21-1', role: '量化开发与做市工程师', nav: '量化开发与做市工程师', title: 'M21.1 量化开发与做市工程师：面试指导', desc: '推导做市盈亏与逆向选择、拆穿回测陷阱、写本地订单簿和报价器、设计跨所做市与风控；15 道高频题',
  jd: [
    ['Rust 与 C++ 并列为主，机构执行台多用 Java；研究侧用 Python；有的团队面试和作业全程用 Rust', '在线编码或 take-home 写行情解析、本地订单簿、报价器；追问所有权、async（Tokio）、热路径上的内存分配', '一个 Rust 写的行情接入程序：WebSocket 订阅 + 本地订单簿 + 序列号断档重同步，带单元测试'],
    ['理解限价订单簿（LOB）、市场微观结构、maker / taker、队列位置、逆向选择', '概率与期望题；“做市赚的是什么”；回测里“碰价即成交”的问题', '能现场推导逆向选择的打平点，并说清怎么用成交后标记损益（markout）估计知情比例'],
    ['交易所连接：REST、WebSocket、FIX，订单生命周期与状态机', '场景题：429 限频、断线、重连后挂单状态不明；设计订单管理（OMS）状态机', '带客户端订单号幂等、断线自动全撤（Cancel-All-After）和重连对账的下单模块'],
    ['用数据验证想法：成交、盘口、费用的分析（Polars、SQL、ClickHouse 一类）', '给一段成交和中间价，现场拆 PnL：价差收益、库存损益、费用、markout', '本页实操 2 的 PnL 拆解脚本，跑在你自己录下来的真实行情上'],
    ['低延迟与稳定性：AWS 上的延迟敏感部署、可观测性、生产排障', '问端到端延迟怎么测、P99 多少、行情过期怎么办、出事时先做什么', '一份 tick-to-trade 时间戳拆解：行情到达、决策、发单、交易所确认，各段 P50 / P99'],
    ['风险意识：库存、净敞口、对冲、回撤限额', '设计做市风控；跨所对冲腿失败怎么办', '独立风控进程 + Kill Switch 的设计稿，以及一次演练记录'],
    ['加分：期权、DeFi 连接（RPC、链上 DEX）、做市或自营经验；不少公司写明“加密经验非必需”', '期权 Greeks 与 Delta 对冲、CEX–DEX 套利与 LVR', '期权组合 Greeks 计算器；或一个 CEX–DEX 价差监控脚本'],
  ],
  titles: [
    { id: 'quant-dev', n: '量化开发工程师', en: 'Quantitative Developer', alias: ['Quant Developer', '量化交易系统工程师', 'Algo Developer', 'OTC Quantitative Developer', '策略开发工程师'],
      who: '坐在交易员和研究员旁边，把验证过的策略写成实盘代码，维护回测和研究工具；实盘出问题时第一个上。',
      week: ['按研究员的规格改报价逻辑：加一个库存偏斜参数，写测试，过回测和仿真后小资金上线。', '查一笔“实盘和回测对不上”：对齐成交回报、行情时间戳和手续费档位。', '接一个新交易所或新品种：签名、限频、订单状态映射，先跑模拟盘。', '维护 PnL、仓位、延迟、连接状态看板，轮值处理线上告警。', '给研究侧补工具：数据回填、参数扫描脚本、markout 报表。'],
      not: '不负责想 alpha，那是量化研究员；不对策略 PnL 签字，那是交易员；不专做内核和网络栈调优，那是低延迟交易系统工程师。国内私募和香港团队的“量化交易系统工程师”多数就是这张卡：既写策略模块，也写交易所接入。交易所内部的撮合和行情开发见 <a href="#m19-2">M19.2</a>。',
      duties: [
        ['GSR、Galaxy：和交易员、研究员一起把做市、自营和 OTC 策略实现到实盘系统（GSR 用 Rust，Galaxy 用 Java）', '把一页策略说明翻成代码：报价公式、价差和库存上限、撤单条件；每次改动先回测、再仿真、再小资金上线', '现场写报价器：给中间价、库存、波动率，输出买卖价；追问行情过期和库存满时怎么办', '本篇实操里的报价器和订单簿代码；<a href="#m11-14">M11.14</a> 的库存偏斜推导'],
        ['Jump、Presto：建研究基础设施：行情数据、信号搜索、仿真和绩效评估平台', '维护逐笔行情落盘和回放；写批量回测和参数扫描任务；修研究流水线里失败的任务', '问回测怎么避免前视偏差；给一段 pandas 代码找性能和正确性问题；Presto 流程先考编程和数学', '一个能回放自己录的行情、输出 PnL 拆解的回测脚本（本篇实操 2）'],
        ['Jump：做监控系统的第一升级点，追到根因并自己修复，负责测试、发布和回滚流程', '看告警：断线、拒单、任务失败、仓位偏差；定位到代码后自己改，不转手', '场景题：重连后发现旧挂单被成交，先做什么；Jump 写明要 2 年以上生产工程或交易支持经验', '一份事故复盘：时间线、止血动作、根因、加了哪条监控'],
        ['香港加密衍生品团队（V2EX、Rebase 招聘帖）：开发报价、对冲、仓位管理和风控模块，维护 Binance、OKX、Bybit、Deribit 的 API 连接', '为每个交易所写适配层：下单、撤单、改单、成交回报统一成内部格式；处理资金费率和保证金字段', '问 429 限频和 WebSocket 断线的处理顺序；问资金费和保证金怎么进仓位计算', '带客户端订单号幂等和断线全撤的下单模块（<a href="#m09-5">M09.5</a> 订单状态机）'],
        ['Flowdesk：把量化团队设计的期权定价、风险和报价逻辑写成可靠的 Rust 生产代码，岗位定位“主要是工程，不是研究”', '改 Greeks 和波动率曲面插值的库，补测试，让交易员敢改参数；顺手写交易员用的 TypeScript 页面', '给一段 Black-Scholes 实现找数值问题；问 Delta 对冲频率怎么定', '期权组合 Greeks 计算器（<a href="#m11-13">M11.13</a>）'],
      ],
      lv: ['初级 / 中级：算法与数据结构、一门主语言写干净代码、订单簿和 maker / taker 概念。GSR 写明不会 Rust 也行，但要表现出想学。', '资深：Flowdesk 要 5 年以上，Rock Bund 要 3 年以上 C++ 交易系统经验；多考研究到实盘的一致性、发布与回滚、和交易员讲清取舍。'],
      must: ['研究员给你一个回测年化 80% 的做市策略说明，上线前你要补哪几项检查？上线第一周看哪些指标？', '同一套策略回测赚、实盘亏，你怎么一步步对齐成交、行情时间戳和手续费，找出差在哪？', '交易员凌晨说“仓位不对”：系统显示的仓位和交易所查询结果差 3 张，你先做什么，后做什么？'],
      study: ['m11-14', 'm09-5', 'm11-13', 'm15-2'],
      src: [['GSR · Quant Developer', 'https://job-boards.eu.greenhouse.io/gsrmarkets/jobs/4978886101', '2026-09'], ['Jump Trading · Quantitative Developer | Trading Team（新加坡 / 香港）', 'https://www.jumptrading.com/hr/job?gh_jid=8105914', '2026-08'], ['Galaxy · VP, Quantitative Developer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/5832113004', '2026-03'], ['Flowdesk · OTC Quantitative Developer', 'https://job-boards.eu.greenhouse.io/flowdesk/jobs/5007186101', '2026-10'], ['Rock Bund Capital（上海）· Quantitative Developer (C++)', 'https://job-boards.eu.greenhouse.io/rockbund/jobs/4701884101', '2026-12'], ['V2EX · 量化交易系统工程师（Rust/Kotlin/Java，香港）', 'https://www.v2ex.com/t/1254137', '2026-11'], ['Rebase who-is-hiring · Crypto 量化 Rust 工程师（香港）', 'https://github.com/rebase-network/who-is-hiring/issues/1325', '2026-10']] },
    { id: 'trading-systems', n: '低延迟交易系统工程师', en: 'Trading Systems Engineer', alias: ['Rust Engineer - Trading Systems', 'HFT C++ Core Systems Developer', 'Senior C++ Engineer (Low-latency Trading System)', 'Software Engineer - Trading Core', 'C++ 低延迟交易系统工程师'],
      who: '为做市和高频团队建交易平台本身：行情接入、订单网关、盘中风控和延迟优化，产出所有策略共用的底座。',
      week: ['给一个交易所网关接新接口版本或新订单类型，写回放测试。', '看延迟报表：tick-to-trade 的 P99 本周变高了，用 perf 和火焰图找原因。', '改行情归一化：新交易所的深度推送有序列号断档，补重同步逻辑。', '代码评审和轮值：断线、拒单、内存上涨的告警。', '和研究员对接口：策略框架要暴露哪些事件和字段。'],
      not: '不写具体策略和参数，那是量化开发和交易员；不管机房、网络设备和发布流水线，那是交易运维，见 <a href="#m19-4">M19.4</a> 的低延迟基础设施卡。和交易所内部的撮合、交易柜台开发（<a href="#m19-2">M19.2</a>）技术栈相近，但这里站在交易所外面，同时对接几十家交易所。',
      duties: [
        ['Wincent、Keyrock：从几十家加密交易所低延迟拉取行情并归一化；负责所有交易场所的下单、撤单、改单', '每家交易所一个连接器：WebSocket 或 FIX 会话、心跳、序列号检查、本地订单簿，输出统一的内部消息', '现场写本地订单簿：快照加增量，断档时重同步；追问用什么数据结构、价格为什么不用浮点', '本篇实操 1 的 Rust 行情接入程序，带断档测试（<a href="#m09-8">M09.8</a>）'],
        ['Selini、Rock Bund（上海）：用现代 C++（C++17/20）做低延迟交易和风控系统，优化 CPU、内存和多线程，熟悉 TCP/UDP', '去掉热路径上的内存分配和锁；绑核；把日志移出关键路径；每次改动跑基准对比', '问内存模型、无锁队列、cache line、false sharing；Rock Bund 把 ACM/NOI 列为加分项', '一份前后对比的延迟基准：改了什么，P50 / P99 各降多少'],
        ['Keyrock：负责交易栈组件从架构到生产运维，排查交易所连接、执行和行情的复杂故障；部署在 AWS', '选贴近交易所的 AWS 区域；判断“某交易所拒单率突然升高”是限频、签名时钟偏移还是对方故障', '系统设计：在 AWS 上给 80 家交易所做连接层，讲隔离、容量和故障切换', '一份 tick-to-trade 时间戳拆解：行情到达、决策、发单、交易所确认'],
        ['Kalshi 自营：建交易业务的后端，含订单管理；用 Go、Rust 或 C++ 写高并发事件驱动系统，Postgres、AWS', '写订单管理服务：订单状态机、持仓表、和交易所的对账任务', '设计 OMS 状态机；问服务重启后怎么从数据库和交易所恢复挂单', '一个带状态机和对账的 OMS 原型（<a href="#m09-5">M09.5</a>、<a href="#m15-2">M15.2</a>）'],
      ],
      lv: ['初级 / 中级：一门系统语言扎实（Rust 或 C++），网络编程、并发、Linux。Kalshi 要 3 年以上后端，Rebase 帖里的 C++ 岗要 2–5 年。', '资深：Wincent、Keyrock、Selini 要 5 年以上；多考内核与网络栈调优、kernel bypass、整体架构取舍，以及主持代码评审、定工程标准。'],
      must: ['交易所推来一条深度更新，到你的撤单请求发出，中间经过哪些环节？每段怎么打时间戳，各在哪里优化？', 'Rust 写的行情程序在行情剧烈时延迟飙升、内存上涨，你怎么定位是解析、内存分配、锁，还是下游消费太慢？', '交易所 WebSocket 推送出现序列号断档，你的本地订单簿怎么发现、怎么恢复？恢复期间策略该不该继续报价？'],
      study: ['m09-8', 'm09-5', 'm15-2', 'm04-15'],
      src: [['Keyrock · Rust Engineer - Trading Systems', 'https://jobs.ashbyhq.com/Keyrock/7329eacf-83d2-419c-b519-8288659bf71b', '2026-07'], ['Keyrock · Senior Rust Engineer - High Frequency Trading (HFT)', 'https://jobs.ashbyhq.com/Keyrock/e0cbd0a8-7acf-4513-9f0b-1536624babc6', '2026-08'], ['Wincent · Software Engineer - Trading Core Team', 'https://jobs.ashbyhq.com/wincent/a963556e-b974-4f86-8917-a2b96e128601', '2026-03'], ['Selini Capital · HFT C++ Core Systems Developer', 'https://job-boards.greenhouse.io/selinicapital/jobs/5263091008', '2026-06'], ['Rock Bund Capital（上海 / 新加坡）· Senior C++ Engineer (Low-latency Trading System)', 'https://job-boards.eu.greenhouse.io/rockbund/jobs/4823362101', '2026-03'], ['Kalshi · Trading Systems Engineer (Affiliated Trading)', 'https://jobs.ashbyhq.com/kalshi/2f849e14-a1b8-4fae-b983-67a29407dde0', '2026-09'], ['Rebase who-is-hiring · 香港加密期权团队 C++ 低延迟交易系统工程师', 'https://github.com/rebase-network/who-is-hiring/issues/1319', '2026-10'], ['V2EX · 量化交易系统工程师（杭州）', 'https://www.v2ex.com/t/1218871', '2026-06']] },
    { id: 'execution', n: '算法交易与执行系统开发工程师', en: 'Algo Trading / SOR Developer', alias: ['Execution Systems Engineer', 'Senior Trading Systems Developer (EMS)', 'Software Engineer, Options Execution', '智能路由开发工程师'],
      who: '为 OTC 和机构交易台建执行管理系统（EMS）和智能路由（SOR），把大单拆开，在多个交易所以低成本成交。',
      week: ['看上周的执行质量报告：滑点、成交率、相对到达价的偏差，按交易所和时段拆。', '改路由打分：某交易所手续费档位变了或深度变浅，调权重并用历史行情回放验证。', '接一个新交易场所：FIX 会话、订单类型映射、消息定义。', '支持交易台：客户大单执行异常，查日志还原每一笔子单。'],
      not: '不做做市报价，那是做市团队的量化开发；不研究 alpha。服务对象是客户订单和交易台，衡量标准是执行成本，不是策略 PnL。交易所内部撮合见 <a href="#m19-2">M19.2</a>。这类岗位集中在海外机构经纪和 OTC 公司，中文招聘帖很少。',
      duties: [
        ['Galaxy：设计开发低延迟、高吞吐的 EMS / 智能路由，按执行质量、流动性、延迟和成本选路（Java，8 年以上）', '写路由器：读各交易所实时深度和手续费，算每个场所的预期成交价，决定拆单比例；成交后回写统计', '现场设计 SOR：500 BTC 买单怎么拆、怎么少推高价格、部分成交后怎么重新路由', '一个在两三家交易所深度上拆单的模拟器，输出相对 VWAP 的滑点（参考 <a href="#m10-2">M10.2</a> 的拆单）'],
        ['FalconX：用 Rust / Java 在 Aeron 上建 OMS / EMS、行情管道和交易所网关；FIX、REST、WebSocket 接入；把订单生命周期建成状态机', '定义消息格式；写订单状态机；写自动对账，让每笔子单和交易所成交一一对上', '问订单状态机有哪些状态、乱序回报怎么处理；问 GC 停顿怎么避免', '一张订单状态机图，加乱序回报的测试用例（<a href="#m09-5">M09.5</a>）'],
        ['DRW（加密期权执行）：用 C++ 和 Java 开发维护加密期权交易系统，做低延迟执行和交易所连接，熟悉多场所实时数据', '为期权交易台接加密期权交易所；实现批量下单和批量撤单；和交易员一起改执行逻辑', '问多场所数据怎么对齐时间；场景题：期权行情断了，挂单怎么处理', '期权 Greeks 计算器加一个下单适配层（<a href="#m11-13">M11.13</a>）'],
        ['FalconX：支持做市、RFQ 和内部撮合三类成交流程，建成交数据管道和自动对账，服务监控和审计', '把客户 RFQ 成交、内部对冲成交和交易所成交写进同一张成交表；每天自动对账出差异单', '问 RFQ 报价被客户接受时价格已经变了怎么办；问对账差异怎么分类', '一个成交对账脚本：交易所成交 vs 内部成交，输出差异清单（<a href="#m09-6">M09.6</a>）'],
      ],
      lv: ['中级：订单生命周期、FIX 基础、一门 JVM 或系统语言，懂执行成本的口径（滑点、VWAP、到达价）。', '资深：Galaxy 要 8 年以上，FalconX 要 5 年以上并有设计主导经历；多考 EMS 架构、微秒级延迟、做市 / RFQ / 内部撮合流程、带团队排迭代。'],
      must: ['客户要在 30 分钟内买 1,000 ETH，你的执行算法怎么切片？怎么衡量这次执行做得好不好？', '你先收到交易所的撤单确认，又收到同一订单的成交回报，OMS 里这笔单该是什么状态？怎么避免重复下单？', '路由到某交易所的成交率连续下降，你怎么判断是对方深度变了、你的延迟变了，还是被别人抢先？'],
      study: ['m10-2', 'm09-5', 'm09-6', 'm11-13'],
      src: [['Galaxy · VP, Algo Trading / SOR Developer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6132329004', '2026-08'], ['Galaxy · VP, Algo/SOR Developer', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/5793291004', '2026-02'], ['FalconX · Senior Trading Systems Developer', 'https://job-boards.greenhouse.io/falconx/jobs/4734064005', '2026-09'], ['DRW · Senior Software Engineer - FICC Options Execution (Crypto)', 'https://job-boards.greenhouse.io/drweng/jobs/8359461', '2026-11']] },
    { id: 'quant-researcher', n: '量化研究员', en: 'Quantitative Researcher', alias: ['Quant Researcher', '量化策略研究员', 'DeFi Quant Researcher', 'Quantitative Analyst', '高频量化研究员'],
      who: '从逐笔行情、订单簿和链上数据里找可交易的信号，做回测和仿真，交给量化开发上线，并对信号的实盘表现负责。',
      week: ['从订单簿和逐笔成交里提新特征（订单流失衡、短期动量），算它和未来收益的关系。', '跑回测和仿真，检查成交假设、手续费档位和前视偏差。', '看上周实盘：哪个信号衰减了，哪个交易所的 markout 变差了。', '和交易员、量化开发开会，写下一个改动的规格说明。', '复现一篇论文或一个机器学习模型，看能不能提升预测。'],
      not: '不管日常报价参数和盘中风控，那是做市交易员；不写交易所连接和底层系统，那是交易系统工程师。“研究员”在行业研究里指写报告的人（<a href="#m22-3">M22.3</a>），这里是建模型、写回测的人。交易所内部的风控建模见 <a href="#m19-3">M19.3</a>。',
      duties: [
        ['Rock Bund、香港加密期权团队（Rebase 招聘帖）：研究高中频 alpha 和做市策略；分析订单簿、订单流和逐笔成交，开发预测信号和因子', '每个信号走一遍：定义、算 IC、分档收益、扣费回测、样本外检验；通过的再进组合', '给一段逐笔数据，现场设计 3 个短周期信号，说怎么验证；概率与统计题', '一份自己做的信号研究笔记：定义、样本内外结果、扣费后还剩多少'],
        ['Selini：改进特征和模型结构，提升预测和执行表现；在计算集群上做大规模策略仿真和优化', '写特征流水线；训练模型；用排队仿真器（不是简单回测）评估挂单成交', '问高噪声数据上怎么防过拟合；问预测准了为什么不一定赚钱', '一个考虑队列位置的成交仿真，和“碰价即成交”的回测结果对比'],
        ['Keyrock DeFi 方向：研究区块链机制、协议设计和链上市场结构怎样影响流动性、执行和风险，用回测和仿真检验假设', '拉链上 swap 和池子数据，研究 LP 收益和 LVR；比较 CEX 和 DEX 价差', '给一个 AMM 池，问在链上做市的风险；推导无常损失', '一个 CEX–DEX 价差监控和 LVR 估算脚本（<a href="#m10-5">M10.5</a>）'],
        ['Kalshi：建进入生产的量化模型，开发新指数；熟悉衍生品、风险与 VaR，会 Python、统计和机器学习', '给预测市场设计指数和定价模型，和工程、交易一起上线', '问预测市场价格和概率的关系、互斥结果之间的套利约束', '本篇预测市场套利题的作答；<a href="#m11-2">M11.2</a> 的套利约束推导'],
      ],
      lv: ['校招 / 初级：数学、统计、计算机背景，概率题和编程测试（Presto 流程是在线编程与数学测试加两轮面试）；Rock Bund 要求中英文流利，985 优先。', '资深：Selini 要 2–7 年并看重实盘 PnL 记录；多考信号衰减、组合构建、策略容量，以及把研究讲给交易员听。'],
      must: ['你找到一个订单流失衡信号，样本内夏普 5。扣费后还剩多少？你做哪几项检验才敢说它是真的？', '一个方向准确率 55% 的短周期信号，为什么实盘可能不赚钱？从手续费、成交概率和逆向选择各说一点。', '同一个信号在 Binance 有效、在小交易所无效，你怎么解释，怎么验证？'],
      study: ['m11-14', 'm10-5', 'm11-2', 'm11-3'],
      src: [['Rock Bund Capital（深圳）· Quantitative Researcher', 'https://job-boards.eu.greenhouse.io/rockbund/jobs/4609554101', '2026-12'], ['Rebase who-is-hiring · 香港加密期权团队 量化策略研究员（高频与做市）', 'https://github.com/rebase-network/who-is-hiring/issues/1319', '2026-10'], ['Presto Labs · Quantitative Researcher', 'https://jobs.lever.co/prestolabs/1f16393a-6963-4c65-925b-89c4cb915e92', '2026-10'], ['Selini Capital · Experienced Quantitative Researcher', 'https://job-boards.greenhouse.io/selinicapital/jobs/4805443008', '2026-12'], ['Keyrock · DeFi Quant Research Intern (Digital Assets Market Making)', 'https://jobs.ashbyhq.com/Keyrock/4cae20e0-f315-4ccb-aa8e-df0e87969313', '2026-12'], ['Kalshi · Quant Researcher', 'https://jobs.ashbyhq.com/kalshi/a0a953d6-3769-4254-8381-d98c647c078f', '2026-06']] },
    { id: 'quant-trader', n: '做市交易员 / 量化交易员', en: 'Quantitative Trader', alias: ['Quant Trader', 'Market Making Trader', 'Algorithmic Trader', 'Digital Assets Trader', 'DeFi Quant Trader', '算法交易员'],
      who: '管理一组自动化做市和套利策略的实盘运行：调参数，管库存和敞口，对策略 PnL 负责。',
      week: ['开盘前看隔夜 PnL 拆解：价差收益、库存损益、手续费和返佣。', '按波动和流动性调价差、挂单量、库存上限和偏斜。', '看 markout 和成交质量：哪个交易所的成交被知情交易者吃掉了。', '评估新机会：新上币、新交易所、手续费档位和做市商返佣计划。', '给量化开发提需求：加一条对冲腿，加一条风控规则。'],
      not: '不写底层交易系统；不给客户报大宗 OTC 价，那是 OTC 交易员和 Sales Trader。和量化研究员的界线各家不同：GSR、Wincent 的 Quant Trader 也做研究，B2C2 的做市交易员重盘中管理。项目方的“做市”实为拉盘控盘的，属于本篇红旗。',
      duties: [
        ['B2C2：在中心化交易所运行自动化做市策略，按波动、流动性和订单流调整价差、挂单量、偏斜和库存上限，对团队和单个策略的 PnL 负责', '盘中看仓位、库存、保证金；某币突然放量时减小挂单或拉宽价差；必要时在永续上对冲', '概率和心算；推导做市盈亏；给一个盘口场景，问你怎么调参数', '本篇逆向选择打平点推导；一份模拟盘的参数调整记录'],
        ['B2C2、Binance：分析成交质量、逆向选择、队列位置和 markout；评估各交易所费率档位、返佣计划和 API 限额', '按交易所、按币种画 markout 曲线；算每个场所扣费后的净收益，决定资金和精力投向哪里', '给一组成交和之后的中间价，现场算 1 秒、10 秒 markout 并解读', '本篇实操 2 的 PnL 和 markout 拆解'],
        ['OKX、Flow Traders：做现货、永续和交割合约的 Delta One 做市，运行 CEX / DEX 套利，研究 alpha 并回测', '管资金费套利和期现基差仓位，算净年化，盯两边保证金', '算资金费套利和期现套利年化；问资金费和基差的关系（B2C2 写明要懂资金费、基差和保证金）', '资金费套利计算函数（本篇题库，<a href="#m11-8">M11.8</a>）'],
        ['GSR DeFi、Galaxy 链上交易：在去中心化场所做流动性提供、自营和收益策略，建仓位和回撤控制，处理多链运营事故', '管理 AMM LP 区间和借贷仓位；和协议谈流动性激励条款；链上出事时撤出流动性', '问集中流动性区间怎么选、LVR 是什么；场景题：一个协议被攻击，你的仓位怎么处理', '一份 Uniswap V3 区间 LP 的回测（<a href="#m10-5">M10.5</a>）'],
      ],
      lv: ['初级：GSR DeFi 要 1 年以上交易经验，Jump、Flow Traders 有校招岗；考概率、心算、做市游戏和风险直觉。', '资深：B2C2、Flow Traders 要 3 年以上，Binance 要 5 年以上；要拿出自己建、自己管的策略的实盘 PnL，多考风险预算、跨所资金分配和事故中的决策。'],
      must: ['某币 5 分钟暴涨 15%，你的做市库存被打成大空头。接下来你调哪些参数，按什么顺序？', '某交易所给 maker 返佣 1 bp，但你在那里的 10 秒 markout 是 -2 bp，还做不做？怎么改？', '资金费年化 25%，你做“买现货 + 空永续”。哪三件事会让你实际亏钱？'],
      study: ['m11-14', 'm11-8', 'm10-5', 'm11-2'],
      src: [['B2C2 · Trader (Market Making)', 'https://job-boards.eu.greenhouse.io/b2c2/jobs/4997630101', '2026-10'], ['GSR · Quant Trader - Asia', 'https://job-boards.eu.greenhouse.io/gsrmarkets/jobs/4711059101', '2025-12'], ['GSR · Quant Trader (DeFi)', 'https://job-boards.eu.greenhouse.io/gsrmarkets/jobs/4873187101', '2026-05'], ['OKX（香港）· Quantitative Trader (D1 Liquidity)', 'https://job-boards.greenhouse.io/okx/jobs/7990868003', '2026-09'], ['Binance · Senior Algorithmic Trader / Liquidity Researcher', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002369101', '2026-10'], ['Flow Traders · Digital Assets Trader', 'https://job-boards.greenhouse.io/flowtraders/jobs/8278361', '2026-10'], ['Galaxy · Quantitative Trader - Onchain Trading', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6006145004', '2026-05'], ['Wincent · Quantitative Trader（香港）', 'https://jobs.ashbyhq.com/wincent/e807be94-fe85-47ed-b813-b9ceaae943c3', '2026-07'], ['CEX/DEX 公司（香港）· Quant Trader（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1028', '2026-01'], ['Quant/Web3 公司 · 资深量化交易专家（对冲策略）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1322', '2026-10']] },
  ],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 20–30 分钟', '动机、主语言（Rust / C++ / Python）、对交易的兴趣、时区与工作权', '说不出为什么做交易，或只说“我自己炒币”；海外岗位没有当地工作权'],
    ['在线测评', 'HackerRank 一类，60–90 分钟', '算法题；部分团队加概率、心算或逻辑题', '概率题只给直觉不列式；时间分配失衡，最后一题空白'],
    ['技术面 / 用人经理', '视频 45–60 分钟', '项目深挖 + 做市基础：价差、库存、逆向选择、回测陷阱、交易所 API', '把做市说成“挂单吃价差”，不提逆向选择和库存风险'],
    ['take-home 或现场编码', '作业几小时到两天，之后 60 分钟讲解和现场改需求', '行情解析、本地订单簿、报价器或简易回测；现场加需求（如加库存上限、加过期保护）', '没有测试；价格用浮点数；忽略序列号断档和行情过期'],
    ['终面：系统设计 + 团队负责人', '45–90 分钟，可能拆成两轮', '跨所做市系统、风控与故障路径；行为面：线上出事时怎么在信息不全时做决定', '只画正常路径，不讲对冲失败、断线和对账；没有 Kill Switch'],
  ],
  roundsNote: '<p>公开信息：Keyrock 2026 年做市方向实习岗写明的流程是“招聘方面试 → 用人经理面试 → 招聘挑战（Recruitment Challenge）”；Flowdesk 低延迟量化开发岗（已关闭）公开写过“HR 30 分钟 → 技术 30 分钟 → take-home + 60 分钟现场编码 → 部门负责人”，且全程用 Rust；Glassdoor 上 Wintermute 的候选人报告多为“在线编程测评 → take-home → 两轮技术面”。各公司的原题没有可靠公开来源，下面写的是 JD 和面经里反复出现的方向。量化研究员（Quant Researcher）更重概率统计和学历，量化开发（Quant Developer）更重代码和系统，本篇以量化开发为主，研究岗要另外加练概率题。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '做市基础：价差、库存、逆向选择、maker / taker 费率；手算逆向选择打平点和 Avellaneda–Stoikov 保留价', ['m11-14', 'm11-3']],
      ['第 3–4 天', '套利与收益计算：预测市场集合套利、资金费套利、期现套利、无常损失；每个写成一个小函数', ['m11-2', 'm11-8', 'm05-2']],
      ['第 5–7 天', '写实操 1：本地订单簿（快照 + 增量 + 断档重同步）+ 报价器（微价格、库存偏斜、post-only 保护、过期全撤）', ['m09-8', 'm09-5', 'm11-14']],
      ['第 8–9 天', '回测陷阱与实操 2：PnL 拆解和 markout；把“碰价即成交”改成“穿价成交”，对比结果', ['m11-14', 'm11-2']],
      ['第 10–12 天', '工程与风控：限频、断线保护、OMS 状态机、独立风控和跨所对冲系统设计；画一张架构图', ['m11-14', 'm09-8', 'm11-9']],
      ['第 13–14 天', '期权 Greeks、CEX–DEX 套利与 LVR；按本页模拟面试自问自答并录音回听', ['m11-13', 'm10-5']],
    ],
    w4: [
      ['第 1 周', '市场结构与做市：订单簿、撮合规则、四种 DEX 设计、做市报价模型、逆向选择', ['m09-5', 'm10-1', 'm11-3', 'm11-14']],
      ['第 2 周', '衍生品与套利：永续、资金费、强平、预测市场、期权 Greeks；把所有收益计算写成带测试的函数', ['m11-6', 'm11-8', 'm11-9', 'm11-2', 'm11-13']],
      ['第 3 周', '工程：用 Rust 写行情接入 + 本地订单簿 + 报价器，接一个交易所测试网或回放录下的行情', ['m06-5', 'm09-8', 'm15-2']],
      ['第 4 周（前半）', '回测与风控：事件驱动回测、PnL 拆解、markout、独立风控进程和 Kill Switch', ['m11-14', 'm10-5']],
      ['第 4 周（后半）', '整理作品 README 和数字，按本页 15 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 市场结构与做市报价 ---------- */
    { sub: '市场结构与做市报价', q: '站在做市商的角度，AMM、链上订单簿、RFQ、意图拍卖四种交易场所有什么区别？你在每一种里怎么提供流动性、主要风险是什么？', lv: '初', type: '八股',
      pts: ['四种场所的结算都在链上，差别在价格由谁决定：公式、挂单、做市商报价，还是求解器竞价。', 'AMM：做市商以 LP 身份按公式被动成交，随时可用、支持长尾代币；风险是被套利者按过时价格成交（LVR）和大单价格影响。', '链上订单簿：主网 Gas 太贵，主流做法是专用链，例如 Hyperliquid 把订单簿放在自己 L1 的状态里，dYdX v4 把短期订单放在验证者内存里；做市方式和 CEX 接近，要拼撤单速度。', 'RFQ：做市商对单笔询价签名报价，报价有效期很短；合约验签后在同一笔交易里互换，做市商签了就不能改价或拒绝交割。好处是没有价格影响，风险是报价被“挑着成交”。', '意图拍卖：用户签结果和底线，做市商或求解器竞价并代付 Gas；拼的是库存和对冲能力，订单可能没人接而过期。'],
      fu: ['小额交易为什么 AMM 反而可能比 RFQ 好？', '意图交易完全没有 MEV 吗？'],
      trap: '说“RFQ 报价在链下，所以要信任做市商交割”。结算在链上合约里：报价过期或做市商余额、授权不足时整笔回滚，用户资金不受损。', ref: ['m10-1', 'm10-4'] },
    { sub: '市场结构与做市报价', q: '做市商靠什么赚钱？主要风险是什么？库存偏斜和断线自动撤单（Dead Man Switch）各解决什么问题？', lv: '中', type: '八股',
      pts: ['双边报价，赚买卖价差和交易所的 maker 返佣；不少做市合同还要求报价在线率和最大价差，换取费率优惠或项目方报酬。', '两大风险：库存风险（被单边吃成满仓）和逆向选择（知情交易者专挑过时报价成交）。', '库存偏斜：货偏多时两边报价一起下移，少买多卖；配合跨所永续或现货对冲，把净敞口压回零附近。', 'Dead Man Switch：心跳超时后由交易所服务端撤掉全部挂单。客户端断网时自己发不出撤单，旧挂单会被扫光。', '项目方的 Loan + Option 做市协议，隐性成本是送出的看涨期权，币价上涨时可能远超月费。'],
      fu: ['为什么断线撤单必须由交易所服务端执行？', '项目方要求“把成交量做到每天 1,000 万”，你怎么回应？'],
      trap: '说“做市商的作用是帮项目方拉盘”，或“写好挂单脚本就能躺赚价差”。刷量（wash trading）在主流法域违法。', ref: 'm11-14' },
    { sub: '市场结构与做市报价', q: 'Avellaneda–Stoikov 模型里的“保留价”是什么？库存、风险厌恶和波动率分别怎样影响报价？算一个例子。', lv: '中', type: '八股',
      pts: ['保留价 r = s − q·γ·σ²·(T − t)：s 是中间价，q 是净库存（多头为正），γ 是风险厌恶系数，σ 是波动率，T − t 是剩余持仓时间。', '直觉：手里货越多，自己心里的“公允价”越低，所以买卖两边一起往下移，少接货、多卖货；空头库存则一起上移。', '报价围绕保留价展开，而不是围绕中间价；模型另给出最优价差公式，波动越大，价差越宽。', '算一算（示例）：s = 2,000，q = +10 ETH，γ = 0.001，σ = 20 USDT/√天，T − t = 1 天。偏移 = 10 × 0.001 × 400 × 1 = 4，r = 1,996。半价差 5 时，bid = 1,991，ask = 2,001。', '同一例子：库存翻倍，偏移翻倍到 8；波动率翻倍，偏移变成 4 倍（16），因为 σ 是平方项。加密市场 24 小时交易，实践中常把 T − t 换成一个固定的持仓时间窗口。'],
      fu: ['偏移大到 ask 低于市场买一价会发生什么？（你的卖单会直接吃单成交，变成主动减仓，要设偏移上限或 post-only。）', 'γ 和 σ 在实盘里怎么估计、多久更新一次？'],
      trap: '库存偏多时只降卖价、不动买价。正确做法是两边一起下移：既少接货，又加快卖出。另一个错误是忽略 σ 的平方：波动率上升时偏移增长得比库存快得多。', ref: ['m11-14', 'm11-3'] },
    { sub: '市场结构与做市报价', q: '概率题：做市商每笔成交按中间价算赚半个价差 h = 0.1%。一部分成交来自知情交易者，成交后价格朝不利方向走 0.5%；其余成交后价格不变。知情比例为 p 时，每笔期望收益是多少？p 多大时不赚钱？', lv: '初', type: '八股',
      pts: ['非知情成交：赚 h = 0.1%。知情成交：赚 h，再亏 0.5%，合计 −0.4%。', '期望 = (1 − p) × 0.1% + p × (−0.4%) = 0.1% − 0.5% × p。', '令期望 = 0，得 p = 20%：超过两成的成交来自知情者，这个价差就在亏钱。', '算一算（示例）：p = 30% 时期望 = −0.05%/笔。要打平，h 至少等于 p × 0.5% = 0.15%，完整价差 0.3%。', '结论：价差是对逆向选择的补偿。知情流量越多，价差越要宽；撤单越快，被知情者吃到的旧报价越少，等于降低 p。'],
      fu: ['怎么在实盘里估计 p？（看成交后 1 秒、10 秒、60 秒的中间价变化，即 markout。）', '再给 maker 返佣 0.005%，打平点 p 变成多少？（0.105% ÷ 0.5% = 21%。）'],
      trap: '只算“每笔赚半个价差”，忽略成交后价格往不利方向走的损失。做市毛利 = 价差收入 − 逆向选择损失，不是价差本身。', ref: ['m11-2', 'm11-14'] },
    { sub: '市场结构与做市报价', q: '“价格优先、时间优先”撮合下，做市商为什么在意自己在队列里的位置？maker 返佣和 taker 手续费怎样进入做市盈亏？', lv: '初', type: '八股',
      pts: ['同一价位先到先成交。排在队首，更可能被正常的小单成交；排在队尾，往往要等价格“穿过”这一档才成交，这时价格多半已经在往不利方向走。', '所以频繁撤单重挂会丢掉队列位置，改价要权衡“报价新鲜”和“排队优势”。', 'maker 是挂单被动成交，taker 是主动吃单。很多交易所给 maker 低费率甚至返佣，taker 费率更高；用 post-only 保证自己是 maker。', '算一算（示例）：名义 10,000 USDT 来回一次，价差 0.04% 赚 4 USDT；两边都是 maker、各返佣 0.005%，再得 1 USDT，共 5。若其中一边要按 taker 0.05% 去对冲，付 5 USDT，利润归零。', '结论：费率等级决定能报多窄的价差。做市商常按交易所的成交量分级争取更低费率。'],
      fu: ['post-only 单会被交易所拒绝或改价，什么情况下会发生？', '价位间距（tick size）很大时，队列位置为什么更值钱？'],
      trap: '以为挂在同一价位就有同样的成交机会。排队靠后的单子，成交时往往正是被逆向选择的时候。', ref: ['m09-5', 'm11-14'] },
    /* ---------- 套利与收益计算 ---------- */
    { sub: '套利与收益计算', q: '预测市场里 YES 卖一 0.57（深度 5,000 份），NO 卖一 0.42（深度 3,000 份），手续费按成交额 0.5%。有没有套利？能赚多少？手续费变成 1.5% 呢？', lv: '初', type: '八股',
      pts: ['依据：1 USDC 可以铸造成 1 YES + 1 NO，也能合并回 1 USDC，所以买齐一套再合并，成本低于 1 就有利润。', '每套成本 = (0.57 + 0.42) × 1.005 = 0.99495，利润 0.00505 USDC。', '可做数量受较小的深度限制：3,000 套，利润 = 3,000 × 0.00505 = 15.15 USDC。', '手续费 1.5%：成本 = 0.99 × 1.015 = 1.00485 > 1，套利消失。', '一般规律：手续费率为 f 时，卖一之和低于 1/(1+f) 才值得买齐合并，买一之和高于 1/(1−f) 才值得铸造后分别卖出，中间是无套利带。'],
      fu: ['跨平台的“同一事件”套利，为什么比这个风险大得多？（没有合并通道，要持有到结算，还要两边结算规则一致。）', '如果 YES 和 NO 的买一之和是 1.02，怎么套利？（铸造一套，再分别卖给两边的买一。）'],
      trap: '看到 YES + NO ≠ 1 就说有套利。要先扣手续费、Gas 和滑点，还要看深度：吃完第一档，边际成本可能已经超过 1。', ref: ['m11-2', 'm11-1'] },
    { sub: '套利与收益计算', q: '写一个函数，算资金费套利（买现货 + 做空永续）的净收益和年化。再算一个季度合约期现套利的年化。', lv: '中', type: '手写代码',
      pts: ['输入：空单名义价值、每期实际资金费率数组（可正可负）、手续费率、投入本金、持有天数。用每期的实际费率逐期累加，不要用“当前费率 × 期数”。', '代码骨架：<code>function carry(notional, rates, feeRate, capital, days) { const funding = rates.reduce((s, r) =&gt; s + notional * r, 0); const fees = 4 * notional * feeRate; const net = funding - fees; return { funding, fees, net, apr: net / capital * 365 / days }; }</code>。手续费乘 4：现货和永续各开一次、平一次。', '算一算（示例）：本金 100,000，现货 80,000 + 合约保证金 20,000，空单名义 80,000（约 4 倍）。费率稳定在 0.01%/8 小时，每期收 8，每天 24，30 天 720。手续费按 0.05% 算 4 × 80,000 × 0.05% = 160，净 560，年化 = 560 ÷ 100,000 × 365 ÷ 30 ≈ 6.81%。', '年化分母用全部本金（含保证金），不是空单名义。费率换算看结算周期：8 小时一期一年 1,095 期，1 小时一期 8,760 期。', '期现套利（示例）：现货 60,000，90 天后到期的期货 61,500。基差率 = 1,500 ÷ 60,000 = 2.5%，年化 = 2.5% × 365 ÷ 90 ≈ 10.14%。到期期货收敛到现货，不论涨跌都锁定这 1,500。'],
      fu: ['币价暴涨 25%，这个 4 倍空单会怎样？要怎么提前处理？（保证金接近归零，必须从现货侧及时调资金，否则空单被强平、对冲断裂。）', '资金费率变负时怎么办？'],
      trap: '拿当前资金费率直接乘 1,095 当收益。费率每期都在变，还会变号；手续费、滑点、提币时间和平台风险常常吃掉几天的资金费。', ref: ['m11-8', 'm11-6'] },
    { sub: '套利与收益计算', q: '写一个函数算 Uniswap V2 式全区间 LP 的无常损失，并用数字验证。', lv: '初', type: '手写代码',
      pts: ['公式：价格变为原来的 r 倍时，LP 价值相对单纯持有的差 = 2√r ÷ (1 + r) − 1。代码：<code>const il = r =&gt; 2 * Math.sqrt(r) / (1 + r) - 1;</code>', 'r = 2 时约 −5.72%，r = 4 时 −20%；r = 0.25 时同样 −20%，涨跌对称。', '算一算（示例）：价格 2,000 时存入 2.5 ETH + 5,000 USDC，k = 12,500。价格涨到 8,000（r = 4）：ETH = √(k ÷ p) = 1.25，USDC = √(k × p) = 10,000，LP 价值 20,000；单纯持有 2.5 × 8,000 + 5,000 = 25,000，少 20%，与公式一致。', 'LP 真实收益 = 手续费 − 价格变动损失 − Gas。价格变动损失用无常损失或 LVR 衡量，只扣一次，不要相加。', '集中流动性在区间内会把无常损失同比例放大。'],
      fu: ['价格回到起点，LP 还有损失吗？（无常损失消失，但相对按市价调仓的基准，LVR 已经发生。）', '加上 0.3% 手续费，交易量要多大才能打平？'],
      trap: '把无常损失当成“已经亏掉的钱”，或者以为只有下跌才有无常损失。它是相对单纯持有的差，涨跌都有，价格回到起点就消失。', ref: 'm05-2' },
    { sub: '套利与收益计算', q: 'CEX–DEX 套利是怎么赚钱的？它和 LP 的 LVR 是什么关系？做市商为什么也关心它？', lv: '中', type: '八股',
      pts: ['CEX 的价格先动，链上池子的价格还停在旧值。套利者在池子里按旧价格成交，同时在 CEX 反向对冲，把池子价格拉到新价格附近。', '套利者的利润来自 LP：LP 一直在以过时的价格和套利者成交。把 LP 和一个“按市价同步调仓”的策略对比，累积的差额就是 LVR（Loss-Versus-Rebalancing）。', '在论文模型下（全区间恒定乘积池、连续套利、不计手续费），LVR 速率约为 σ² ÷ 8 × 池子价值。算一算（示例）：池子 1,000 万 USDC、年化波动率 80%，LVR ≈ 8%/年 = 80 万/年，约 2,192/天；费率 0.3% 时，日交易量要超过约 73 万才盖得住。', '和无常损失不同：LVR 按价格路径累积，价格来回波动也在产生，不会因为价格回到原位而消失。', '做市商关心它，是因为同一套 CEX 报价和对冲能力既可以做 CEX–DEX 套利，也决定了自己作为 LP 或 RFQ 报价方会不会被别人套利。'],
      fu: ['LP 有哪些办法少被 LVR 吃掉？（提高或动态调整费率、把每个区块的首笔套利权拍卖出去、改用批量拍卖式 AMM。）', 'DEX–DEX 原子套利和它有什么区别？'],
      trap: '说“套利对 LP 有利，因为带来了交易量和手续费”。套利者的成交恰恰是 LP 最不利的成交；手续费必须超过 LVR，LP 才赚钱。', ref: ['m10-5', 'm05-2'] },
    /* ---------- 期权做市 ---------- */
    { sub: '期权做市', q: '你在期权交易所卖出 100 张 ETH 一周到期的平值看涨期权（S = K = 3,000，隐含波动率 60%），并做 Delta 对冲。夜里 ETH 跳涨 8%。组合盈亏怎么变？事前应该怎么控制？', lv: '高', type: '八股',
      pts: ['开仓：Black-Scholes 下每张 Delta ≈ 0.52，组合 Delta ≈ −52，所以买入约 52 ETH 对冲；每张 Gamma ≈ 0.0016，组合 Gamma ≈ −0.16（价格每涨 1 美元，Delta 再降 0.16）。', '跳涨 240 美元的损益：Gamma 近似 −½ × 0.16 × 240² ≈ −4,600；按定价公式精确重算约 −4,100（差在高阶项）。对冲不连续时，空 Gamma 一次跳空就亏这么多。', '对照收入：这个组合每天收时间价值（Theta）约 710 美元，打平所需的日波动 ≈ √(2 × 710 ÷ 0.16) ≈ 94 美元，正好是 60% 年化波动率折成一天（3,000 × 0.6 ÷ √365）。一次 8% 跳空约吃掉 6 天的 Theta。', '跳空后组合 Delta 变成约 −32，要再买约 32 ETH；隐含波动率同时上升 10 个点时，组合 Vega 约 −166 美元/点，再亏约 1,650。', '事前控制：按 Gamma 和 Vega 设限额而不只是 Delta；临近到期、周末和重大事件前缩小空 Gamma 或买入翼部期权保护；对冲按 Delta 阈值加时间触发；组合保证金按价格 ±15% 和波动率骤变做压力测试。'],
      fu: ['对冲频率越高越好吗？（频率越高，Gamma 损益越接近理论值，但手续费和滑点越多，要权衡。）', '交易所的组合保证金为什么让期权做市商能报更多深度？'],
      trap: '认为“Delta 中性就没有风险”。Delta 只管小幅变动；跳空是 Gamma 风险，恐慌时隐含波动率上升是 Vega 风险，两者常常同时发生。', ref: ['m11-13', 'm11-6'] },
    /* ---------- 回测与实盘 ---------- */
    { sub: '回测与实盘', q: '回测里最常见的陷阱有哪些？各举一个加密市场里的例子。', lv: '初', type: '八股',
      pts: ['前视偏差：用了决策时刻还拿不到的数据。例如用这根 K 线的收盘价在同一根 K 线内下单；用一期结束才公布的资金费率决定这一期是否开仓。', '幸存者偏差：只在“今天还在交易”的币上回测，下架、归零的币被排除，收益被高估。', '手续费和滑点：按中间价成交、不扣 taker 费和价格影响。高频和做市策略的毛利往往只比手续费多一点。', '成交假设：限价单“价格一碰到就成交”。实盘要排队，常常只有价格穿过这一档才成交，而且成交时多半正被逆向选择。', '过拟合：反复调参直到历史曲线好看。要留出样本外数据，用滚动窗口（walk-forward）验证，参数少而稳。'],
      fu: ['回测里怎么模拟队列位置？', '时间戳用交易所撮合时间还是本地接收时间？为什么？'],
      trap: '只想到手续费，忽略成交假设和前视偏差。做市回测里“碰价即成交”是最常见、也最致命的乐观假设。', ref: ['m11-2', 'm11-14'] },
    { sub: '回测与实盘', q: '一个做市策略回测年化很好，上线两周实盘亏钱。你怎么查、怎么修？', lv: '高', type: '场景排障',
      pts: ['先拆盈亏：价差收入、库存损益（持仓随价格变化）、手续费与返佣、资金费。看哪一项和回测差得最多。', '查成交：实盘成交率、成交后 1 秒、10 秒、60 秒的 markout。实盘成交后价格系统性地往不利方向走，说明回测的成交假设太乐观，或撤单太慢被逆向选择。', '查延迟：记录行情到达、决策、下单、交易所确认的时间戳，看端到端延迟和 P99。回测通常假设零延迟。', '查数据与代码：用实盘录下的行情重放进回测，逐笔对比决策是否一致；不一致多半是前视偏差、时间戳对齐、精度或仓位同步的 bug。', '修：成交模型改成排队加穿价成交，加入延迟和实际费率；用样本外和滚动窗口重新选参数；小资金上线、逐步放量，设亏损上限自动停。'],
      fu: ['怎么判断是市场状态变了，而不是策略有 bug？', '回测和实盘要共用哪些代码？'],
      trap: '一上来就调参数让近两周的回测也好看。先确认回测和实盘对同一段行情的决策是否一致，否则是在给 bug 调参。', ref: ['m11-14', 'm11-2'] },
    /* ---------- 工程与风控 ---------- */
    { sub: '工程与风控', q: '线上做市程序在行情剧烈时收到大量 429，接着 WebSocket 断开。重连后发现账户里还挂着旧价格的单，已经被吃掉一部分。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['查限频：看请求日志和响应头里的已用权重，找出耗权重的接口。常见原因是用 REST 轮询深度和挂单，或每次改价都“撤一个、下一个”。持续超限可能从 429 升级成 418，IP 被封一段时间。', '查断线：心跳是否按时回应、是否因为处理太慢被服务端踢掉；断线期间自己发不出撤单，旧挂单只能被扫。', '修限频：本地按交易所权重做令牌桶，给撤单预留配额，撤单优先于新单；用批量下单和批量撤单、交易所支持的改单接口；行情只走 WebSocket。', '修断线保护：接入交易所的 Cancel-All-After（断线自动全撤），定期续期倒计时；行情延迟超过阈值（如 500 毫秒，示例）也主动全撤。', '修重连流程：先用 REST 拉挂单和成交，对账库存；重新拉深度快照，用增量的序列号接上；对账完成前不报价。失败重连用指数退避加随机抖动。'],
      fu: ['为什么断线撤单必须由交易所服务端执行？', '撤单请求本身也被限频拒绝了怎么办？'],
      trap: '只加重试。429 后立刻重试会让权重更快耗尽，甚至被封；要退避，并且给撤单留配额。', ref: ['m11-14', 'm09-8'] },
    { sub: '工程与风控', q: '设计做市团队的实时风控模块：仓位限额、敞口、最大回撤怎么算、在哪里拦？写出最大回撤的计算。', lv: '中', type: '系统设计',
      pts: ['下单前检查（同步、要快）：单笔数量上限、报价偏离公允价的价格带（防胖手指）、单币种和单交易所的仓位上限、未完成订单数上限。', '成交后监控（异步）：按美元算各币种净敞口（现货 + 永续的 Delta 合计）和总敞口；保证金率和离强平的距离；单交易所资金占比（对手方风险，例如 2022 年 11 月 FTX 倒闭）。', '最大回撤：<code>function maxDD(eq) { let peak = eq[0], mdd = 0; for (const v of eq) { peak = Math.max(peak, v); mdd = Math.max(mdd, (peak - v) / peak); } return mdd; }</code>。算一算（示例）：净值 100、120、90、130、110，最大回撤 = (120 − 90) ÷ 120 = 25%。', '处置分级：接近限额时加宽价差、只挂减仓方向；超限时停止报价并对冲；日亏损或回撤超线触发 Kill Switch 全撤。风控进程独立于策略进程，有权直接撤单。', '一致性和监控：仓位以成交回报为准，定期与交易所余额对账；限额配置版本化、改动要第二人批准；告警指标包括敞口、回撤、未对冲时长、对账差异。'],
      fu: ['现货和永续分别在两个交易所，净敞口怎么算？', '风控进程自己挂了怎么办？（策略侧心跳检测风控，风控失联就停止报价；交易所侧再配 Cancel-All-After 兜底。）'],
      trap: '只在策略代码里写几个 if 做风控。策略出 bug 时风控也跟着失效；风控要独立部署、独立数据源，并能直接撤单。', ref: ['m11-14', 'm11-9'] },
    { sub: '工程与风控', q: '设计一个跨交易所做市系统：在 A 所做市，在 B 所或永续合约上对冲。讲清行情、报价、下单、风控和对冲。', lv: '高', type: '系统设计',
      pts: ['行情：每个交易所一个接入网关，WebSocket 订阅深度和成交，用快照加序列号维护本地订单簿，统一成内部格式并打上交易所时间和本地时间；数据过期就标记不可用。', '公允价与报价：聚合多所盘口算公允价，剔除异常源；报价引擎按库存偏斜和波动率决定价差，波动骤增或盘口严重失衡时加宽或暂停。', '下单（OMS）：每个订单用客户端订单号保证幂等，状态机覆盖新建、已确认、部分成交、已成交、已撤；按交易所做限频预算，撤单优先；断线后用 REST 对账再恢复报价。', '对冲：A 所成交后在流动性最深的地方反向成交；可以设阈值，小敞口靠偏斜消化，大敞口立刻对冲；计入对冲费用、资金费和跨所调币的在途时间。', '风控与故障：独立风控进程做下单前检查和敞口、回撤监控；接入 Cancel-All-After；某所宕机就撤该所挂单并在别处对冲；API Key 关闭提币、绑定 IP 白名单。监控端到端延迟 P99、成交率、markout、未对冲敞口和报价在线率。'],
      fu: ['A 所临时维护、停止交易，系统应该怎么自动处理？', '两个交易所之间库存不平衡（A 所币越来越多）怎么调？'],
      trap: '只画“行情 → 策略 → 下单”一条线，不讲对冲失败、断线和对账。做市系统的难点在故障路径：单腿裸奔几秒就能吞掉一周的价差利润。', ref: ['m11-14', 'm09-8', 'm11-8'] },
  ],
  en: [
    { q: 'How does a market maker actually make money, what are the main risks, and what problems do inventory skew and a dead man’s switch solve?', zh: '做市商靠什么赚钱？主要风险是什么？库存偏斜和断线自动撤单（Dead Man Switch）各解决什么问题？',
      pts: ['A market maker quotes both sides and earns the bid-ask spread plus maker rebates, sometimes with uptime and max-spread obligations in exchange for fee deals.', 'The two main risks are inventory risk, getting filled all on one side, and adverse selection, informed traders picking off stale quotes.', 'Inventory skew shifts both quotes down when we’re long so we buy less and sell more, combined with hedging on other venues to keep net exposure near zero.', 'A dead man’s switch lets the exchange cancel all our orders when our heartbeat times out, because a disconnected client can’t send cancels itself.'],
      fu: 'Why does the cancel-on-disconnect have to run on the exchange side?' },
    { q: 'A market-making strategy looked great in the backtest, but it’s been losing money for two weeks live. How do you figure out why and fix it?', zh: '一个做市策略回测年化很好，上线两周实盘亏钱。你怎么查、怎么修？',
      pts: ['I start by breaking PnL into spread capture, inventory PnL, fees and rebates, and funding, and see which one diverges most from the backtest.', 'Then I look at fill rate and markouts at 1, 10 and 60 seconds; if price keeps moving against us after fills, the fill model was too optimistic or we cancel too slowly.', 'I timestamp market data arrival, decision, order send and exchange ack to measure end-to-end latency and P99, since backtests usually assume zero latency.', 'I replay recorded live data through the backtest and diff decisions tick by tick to catch lookahead bias, timestamp alignment, precision or position sync bugs.', 'The fix is a queue-aware fill model with latency and real fees, out-of-sample and walk-forward parameter selection, and a small ramp-up with an automatic loss limit.'],
      fu: 'How do you tell whether the market regime changed versus the strategy having a bug?' },
    { q: 'Design a cross-exchange market-making system: you quote on exchange A and hedge on exchange B or on perps. Cover market data, quoting, order management, risk and hedging.', zh: '设计一个跨交易所做市系统：在 A 所做市，在 B 所或永续合约上对冲。讲清行情、报价、下单、风控和对冲。',
      pts: ['Market data comes through one gateway per venue, keeping local books from snapshot plus sequence numbers, normalized with exchange and local timestamps, and marked unusable when stale.', 'A fair price is aggregated across venues with outliers dropped, and the quoter sets spreads from inventory skew and volatility, widening or pausing when things get wild.', 'The OMS uses client order IDs for idempotency, a full order state machine, per-venue rate limit budgets with cancels first, and REST reconciliation after reconnects.', 'Fills on A are hedged where liquidity is deepest; small exposure is absorbed by skew, large exposure is hedged immediately, counting fees, funding and transfer time.', 'An independent risk process does pre-trade checks and exposure and drawdown limits, uses cancel-all-after, pulls quotes if a venue goes down, and API keys have withdrawals off and an IP allowlist.'],
      fu: 'What should the system do automatically if exchange A suddenly goes into maintenance?' },
  ],
  hands: [
    { t: '手写：本地订单簿同步 + 带库存偏斜的报价器', time: '45 分钟',
      prompt: '<p>这是做市团队 take-home 和现场编码里最常见的形态：先把行情接对，再在上面报价。价格用 tick、数量用 lot 的整数。要求：</p><ul><li><code>LocalBook</code>：快照到达前缓存增量；快照到达后丢弃序列号不晚于快照的增量，其余按序接上；发现序列号断档或买一 ≥ 卖一时抛出 <code>Resync</code>，由调用方重新拉快照。</li><li><code>quote(book, inv, now, p)</code>：以微价格（microprice）为公允价，按 Avellaneda–Stoikov 的思路用库存 inv 下移或上移保留价，偏移有上限；买价必须低于卖一、卖价必须高于买一（post-only 保护）；库存达到上限只挂减仓一侧；行情超过 <code>stale_ms</code> 没更新就返回 <code>None</code>，表示全撤。</li><li>验收用例：快照 seq = 101，买 10000×6、9998×3，卖 10001×2、10003×5；之后增量 seq = 102 删掉 10001、新增 10002×4。参数 γ = 0.1、σ² = 4、持仓窗口 1、半价差 2 tick、库存上限 10。库存 0 时应报 (9999, 10004)，库存 +5 时应报 (9997, 10002)，库存 +10 时只挂卖单 10001。</li></ul><p>团队里多用 Rust 写，结构完全一样；下面用 Python 给参考解，方便你先把逻辑跑通。</p>',
      ans: () => `<p>思路：订单簿只做三件事：按序应用增量、发现断档就要求重同步、给出最优买卖价。报价器是纯函数：输入盘口、库存、当前时间和参数，输出两侧价格，方便回测和实盘共用同一份代码。</p>${code('python', `
import math


class Resync(Exception):
    """序列号断档或交叉盘：丢弃本地订单簿，重新拉快照。"""


class LocalBook:
    # 价格用 tick、数量用 lot 的整数；数量为 0 表示删档
    def __init__(self):
        self.bids, self.asks = {}, {}
        self.seq = None           # 已应用到的最后一个序列号
        self.pending = []         # 快照到达前缓存的增量
        self.ts = 0               # 最后一次更新的交易所时间（毫秒）

    def on_delta(self, d):
        if self.seq is None:      # 还没有快照：先缓存
            self.pending.append(d)
            return
        if d['seq'] <= self.seq:  # 快照已包含，丢弃
            return
        if d['seq'] != self.seq + 1:
            raise Resync(f"gap: have {self.seq}, got {d['seq']}")
        self._apply(d)

    def on_snapshot(self, s):
        self.bids, self.asks = dict(s['bids']), dict(s['asks'])
        self.seq, self.ts = s['seq'], s['ts']
        buf, self.pending = self.pending, []
        for d in buf:             # 先订阅后拉快照，缓存的增量按序接上
            self.on_delta(d)

    def _apply(self, d):
        for side, book in (('bids', self.bids), ('asks', self.asks)):
            for px, qty in d.get(side, []):
                if qty == 0:
                    book.pop(px, None)
                else:
                    book[px] = qty
        self.seq, self.ts = d['seq'], d['ts']
        if self.bids and self.asks and max(self.bids) >= min(self.asks):
            raise Resync('crossed book')   # 本地状态不可信

    def top(self):
        b, a = max(self.bids), min(self.asks)
        return b, self.bids[b], a, self.asks[a]


def quote(book, inv, now, p):
    """返回 (bid, ask)，某一侧为 None 表示不挂；返回 None 表示全撤。"""
    if book.seq is None or now - book.ts > p['stale_ms']:
        return None                                    # 行情过期：全撤
    b, bq, a, aq = book.top()
    fair = (b * aq + a * bq) / (bq + aq)               # 微价格：买量大时偏向卖一
    r = fair - inv * p['gamma'] * p['sigma2'] * p['horizon']   # 保留价
    r = min(max(r, fair - p['max_skew']), fair + p['max_skew'])  # 偏移上限
    bid = math.floor(r - p['half'])                    # 买价向下取整，卖价向上取整
    ask = math.ceil(r + p['half'])
    bid = min(bid, a - 1)                              # post-only：不吃单
    ask = max(ask, b + 1)
    if inv >= p['max_inv']:
        bid = None                                     # 满仓只卖不买
    if inv <= -p['max_inv']:
        ask = None
    return bid, ask
`)}<p>按验收用例走一遍：增量 seq = 102 先于快照到达，被缓存；快照 seq = 101 到达后接上 102，盘口变成买一 10000×6、卖一 10002×4。微价格 = (10000 × 4 + 10002 × 6) ÷ 10 = 10001.2。库存 0：bid = ⌊9999.2⌋ = 9999，ask = ⌈10003.2⌉ = 10004。库存 +5：偏移 5 × 0.1 × 4 = 2，保留价 9999.2，报 (9997, 10002)。库存 +10：偏移 4，ask 算出来是 9999，低于买一，被 post-only 保护抬到 10001，同时不挂买单。</p><p>这份代码在 Python 3 上用上面的用例实际跑过，断言全部通过；再送一条 seq = 104 的增量会抛出 <code>Resync</code>。</p><p>已知简化（面试时主动说出来）：<code>max(self.bids)</code> 每次 O(档位数)，生产上用有序结构或只维护前 N 档；没有处理交易所增量用区间序列号（如首个 / 末个更新号）的格式；行情过期用的是交易所时间和本地时间的差，要先校准时钟偏差；真实报价还要按 lot 取整数量、按库存调整挂单量。</p>`,
      rubric: ['同步正确：先缓存增量、快照后丢弃旧增量、断档和交叉盘都要求重同步，而不是“跳过继续”。', '报价逻辑：围绕公允价和保留价报价，库存偏多时两边一起下移，偏移有上限。', '保护：post-only 不吃单、库存上限只挂一侧、行情过期全撤。', '工程：价格和数量用整数；报价器是纯函数，可被回测复用；有测试用例。', '能说出已知简化和生产上要补的东西（时钟偏差、区间序列号、数量取整）。'] },
    { t: '手写：做市 PnL 拆解与 markout', time: '30 分钟',
      prompt: '<p>给你一段中间价序列 <code>mids = [(t, mid)]</code> 和一串成交 <code>fills = [(t, side, px, qty, fee)]</code>（side 买为 +1、卖为 −1，fee 是付出的手续费，返佣记负数）。写 <code>attribute(fills, mids)</code>，输出：总盈亏（按最后一个中间价盯市）、价差收益、费用、库存损益、期末持仓，以及成交后 1 秒和 10 秒的 markout。验收数据：</p><ul><li>mids：(0, 100.0)、(500, 100.0)、(1500, 99.6)、(3000, 99.4)、(12000, 99.0)、(20000, 99.2)，时间单位毫秒。</li><li>fills：(400, 买, 99.95, 10, −0.005)、(1600, 买, 99.55, 10, −0.005)、(3100, 卖, 99.45, 5, −0.0025)。</li></ul><p>写完回答：这个策略的问题出在哪？</p>',
      ans: () => `<p>思路：价差收益 = 每笔成交相对当时中间价赚到的钱；费用单独算；总盈亏用现金加持仓盯市；库存损益 = 总盈亏 − 价差收益 − 费用，也就是持仓随价格变化的那部分。markout 是成交后 h 毫秒的中间价相对成交价的盈亏，衡量有没有被逆向选择。</p>${code('python', `
from bisect import bisect_right


def mid_at(mids, t):
    """mids 按时间排序，取 t 时刻（含）之前最后一个中间价。"""
    i = bisect_right(mids, (t, float('inf'))) - 1
    return mids[max(i, 0)][1]


def attribute(fills, mids, horizons=(1_000, 10_000)):
    pos = cash = spread = fees = 0.0
    marks = {h: 0.0 for h in horizons}
    for t, s, px, q, fee in fills:
        m = mid_at(mids, t)
        spread += s * (m - px) * q            # 相对成交时中间价的价差收益
        fees -= fee
        for h in horizons:                    # 成交后 h 毫秒的 markout
            marks[h] += s * (mid_at(mids, t + h) - px) * q
        pos += s * q
        cash -= s * px * q + fee
    total = cash + pos * mids[-1][1]          # 按最后中间价盯市
    inventory = total - spread - fees         # 持仓随价格变化的损益
    return dict(total=total, spread=spread, fees=fees,
                inventory=inventory, pos=pos, markout=marks)
`)}<p>验收结果（Python 3 实际运行）：价差收益 +1.25，费用 +0.0125（返佣），库存损益 −11.0，总盈亏约 −9.74，期末持仓 +15；1 秒 markout +1.25，10 秒 markout −4.75。三项相加等于总盈亏，可以作为断言。</p><p>问题在哪：每笔成交都按中间价赚到了价差，1 秒 markout 也是正的，但 10 秒 markout 转负，库存损益远大于价差收益。说明这是一段单边下跌：报价被持续买入，库存越积越多，却没有足够快地下移报价或对冲。修法是加大库存偏斜、设库存上限、对冲超过阈值的敞口；如果多个 horizon 的 markout 都显著为负，就要加宽价差或加快撤单。</p><p>面试追问常见方向：中间价用什么（中间价、微价格还是多所公允价）；成交时间用交易所时间还是本地时间；多个交易对、多个币种时要先换算成同一计价单位再汇总。</p>`,
      rubric: ['拆解完整：价差、费用、库存三项之和等于总盈亏，并写成断言。', 'markout 定义正确：买单看之后中间价减成交价，卖单反过来，乘数量。', '时间查找用二分，不用线性扫描；成交时刻取“之前最后一个”中间价，没有前视。', '能从结果读出结论：价差赚到了但库存在亏，问题是单边行情下的库存管理和逆向选择。'] },
  ],
  proj: {
    best: [
      ['Rust 行情接入 + 本地订单簿 + 报价器，接测试网或回放真实行情', '你能把行情接对（快照、序列号、断档重同步），并在上面做出带保护的报价', ['m09-8', 'm11-14', 'm06-5']],
      ['事件驱动做市回测：穿价成交模型、延迟、真实费率，输出 PnL 拆解和 markout', '你知道回测和实盘为什么对不上，会用数据说话', ['m11-14', 'm11-2']],
      ['跨所资金费 / 期现套利监控：实时算净年化，扣手续费和资金占用', '你能把收益计算写对，并理解对冲断裂和强平风险', ['m11-8', 'm11-9']],
      ['预测市场集合套利扫描器，或期权组合 Greeks 计算器', '你能在新市场里找到定价约束并算清风险，可对接预测市场和期权团队', ['m11-2', 'm15-4', 'm11-13']],
    ],
    resume: '<ul><li>用 Rust（Tokio）实现某交易所 BTC/USDT 永续的行情接入与本地订单簿：先订阅后拉快照，序列号断档自动重同步；连续运行 7 天，重同步 23 次、本地盘口与交易所校验和全部一致（数字以你自己的实测为准）。</li><li>写事件驱动做市回测，成交模型从“碰价即成交”改为“排队 + 穿价成交”并加入 30 毫秒延迟后，回测年化从 85% 降到 6%，与 2 周模拟盘的 markout 一致；据此加大库存偏斜、设库存上限，把 10 秒 markout 从 −1.8 bp 改善到 −0.6 bp。</li></ul>',
    avoid: [
      '贴一条漂亮的回测净值曲线，却说不出成交假设、手续费和延迟是怎么处理的。',
      '写“年化 300%”的实盘收益却拿不出可核对的记录，面试官会直接怀疑真实性。',
      '用网上现成的 Hummingbot 或 Freqtrade 策略原样跑一遍当作品，问到细节答不上来。',
      '价格和数量用浮点数，或把 API Key 和私钥提交进代码仓库。',
      '只做“预测涨跌”的机器学习模型，不涉及报价、执行和风控：这是另一个岗位的作品。',
    ]
  },
  mock: { scene: '技术面 · 60 分钟 · 做市团队量化开发', turns: [
    ['面', '先说说做市商靠什么赚钱，用一个数字例子。'],
    ['差', '挂买单和卖单，中间的价差就是利润。比如买 99、卖 101，每次赚 2。', '只讲了价差，没有库存风险和逆向选择；“每次赚 2”默认买卖都成交、价格不动，这正是面试官要挑的漏洞。'],
    ['好', '收入是价差加 maker 返佣，成本是逆向选择和库存风险。例如半价差 0.1%，如果两成成交来自知情交易者、成交后价格反向走 0.5%，期望就是 0.1% − 0.5% × 20% = 0，刚好打平。所以价差要按知情流量的比例定，实盘里用成交后的 markout 来估计这个比例。', '先给出完整的盈亏结构，再用数字证明“价差是对逆向选择的补偿”，并落到可测量的指标上。'],
    ['面', '你手上库存越来越多，怎么办？'],
    ['好', '两边报价一起下移，用保留价 r = s − q·γ·σ²·T 的思路，库存越多下移越多；偏移设上限，避免卖价低于买一变成吃单。库存到上限就只挂卖单；超过阈值的敞口去流动性最深的永续上对冲。', '知道两边一起移，还主动提了偏移上限和对冲阈值。'],
    ['面', '你的回测年化 80%，为什么上线后亏钱？假设代码没有 bug。'],
    ['差', '可能是最近行情变了，我再调一下参数。', '没有任何定位手段；调参会把问题藏起来。面试官要听的是拆 PnL 和查成交假设。'],
    ['好', '先把实盘盈亏拆成价差、库存、费用三项，和回测对比。做市回测最常见的问题是“碰价即成交”：实盘要排队，往往价格穿过这一档才成交，而那时价格多半在往不利方向走，所以实盘 markout 会比回测差很多。再看延迟：回测假设零延迟，实盘从行情到交易所确认可能几十毫秒，撤单慢就会被知情流量吃到。我会把实盘录下来的行情重放进回测，逐笔对比决策是否一致。', '先拆后查，指出最可能的根因并给出验证方法，而不是直接调参。'],
    ['面', '假如交易所 WebSocket 断了 20 秒，你的挂单会怎样？你的程序怎么处理？'],
    ['差', '程序会自动重连，重连之后继续报价。', '忽略了断线期间旧挂单还挂在簿上会被扫；也没有对账，重连后库存可能和本地记录不一致。'],
    ['好', '断线期间我发不出撤单，所以平时就接交易所的 Cancel-All-After，心跳一停交易所替我全撤。本地行情超过 500 毫秒（示例）没更新也主动全撤。重连后先用 REST 拉挂单和成交，对账库存，再拉深度快照接上增量序列号，对账完成前不报价。重连用指数退避加随机抖动，避免触发限频。', '覆盖了断线期间、重连流程和限频三个点，顺序也对：先保护，再对账，最后恢复报价。'],
    ['面', '你说端到端延迟 P99 是 8 毫秒，怎么测的？'],
    ['好', '在行情到达、策略决策、发单、收到交易所确认四个点打本地时间戳，用直方图统计各段 P50 和 P99。8 毫秒是从行情到达到交易所确认的往返，部署在离交易所撮合机房同区域的云主机上；交易所内部处理时间我没法单独测，只能用交易所返回的时间戳估计。', '说清测量点、口径、部署位置和测不到的部分，数字可信。'],
  ] },
  ask: [
    '团队主要做 CEX 做市、DeFi 还是期权？量化开发和交易员、研究员怎么分工？——判断你入职后写的是核心交易系统还是外围工具。',
    '交易系统用什么语言？研究和实盘是否共用同一份策略代码？——看回测和实盘对不上的风险有多大。',
    '一个策略从研究到上线要经过哪些步骤？谁来批准加大资金？——看风控和流程是否成熟。',
    '出过最大的一次线上事故是什么？Kill Switch 谁有权按？——了解故障处理文化和你的值班压力。',
    '量化开发的绩效和奖金怎么评？和策略盈亏挂钩吗？——了解激励是否合理。',
    '团队现在最想解决的技术问题是什么？——了解你入职后的第一个项目。',
  ],
  red: [
    '面试作业要求你连接自己的真实交易所账户、充值或用自己的钱跑策略：可能在白嫖策略或骗资金。',
    '“做市”业务实际是帮项目方刷量、拉盘、控盘：在主流法域涉嫌操纵市场，个人也可能承担责任。',
    '要求你在自己的电脑上运行对方给的“测试脚本”或安装特定软件，或让你连接钱包签名：典型求职诈骗手法，常用于植入木马或盗币。',
    '说不清公司主体、发薪主体和合同，只承诺“按策略收益分成”：收入和法律风险全落在你身上。',
    '面试官说不出任何风控限额和事故流程，“出了事交易员手动处理”：意味着高压且风险由个人承担。',
  ],
  check: [
    '能用数字讲清做市的盈亏结构：价差、返佣、逆向选择、库存风险。',
    '能现场推导逆向选择的打平点，并说出怎么用 markout 估计知情比例。',
    '能写出 Avellaneda–Stoikov 保留价公式，算一个例子，并说出库存和波动率各怎么影响报价。',
    '能算预测市场集合套利、资金费套利和期现套利的净收益与年化，扣手续费。',
    '能在 45 分钟内写出本地订单簿同步（含断档重同步）和带保护的报价器。',
    '能写出 PnL 拆解函数，并从结果读出“价差赚了、库存亏了”这类结论。',
    '能列出至少 4 个回测陷阱，并说出“碰价即成交”为什么最危险。',
    '能讲清 429、断线、重连后的处理顺序：先保护、再对账、后恢复报价。',
    '能画出跨所做市系统，并讲清对冲腿失败时怎么处理。',
    '能解释卖期权做 Delta 对冲后仍然面临的 Gamma 和 Vega 风险。',
  ],
  sources: [
    ['GSR：Quant Developer（London）', 'https://job-boards.eu.greenhouse.io/gsrmarkets/jobs/4978886101'],
    ['Keyrock：Rust Engineer - Trading Systems', 'https://jobs.ashbyhq.com/Keyrock/7329eacf-83d2-419c-b519-8288659bf71b'],
    ['Keyrock：Quantitative Analyst Intern（Digital Assets Market Making - HFT），含选拔流程', 'https://jobs.ashbyhq.com/Keyrock/2665c2ed-9131-46d9-9a05-564e7a719d33'],
    ['Flowdesk：Quantitative Developer (Low Latency)（已关闭，含面试流程）', 'https://careers.speedinvest.com/companies/flowdesk/jobs/65018432-quantitative-developer-low-latency-emea-f-m-d'],
    ['Kalshi：Trading Systems Engineer (Affiliated Trading)', 'https://jobs.ashbyhq.com/kalshi/2f849e14-a1b8-4fae-b983-67a29407dde0'],
    ['Glassdoor：Wintermute 面试评价', 'https://www.glassdoor.co.uk/Interview/Wintermute-Interview-E4841121-RVW94923654.htm'],
    ['Avellaneda & Stoikov（2008）：High-frequency trading in a limit order book', 'https://math.nyu.edu/~avellane/HighFrequencyTrading.pdf'],
  ]
});
})();
