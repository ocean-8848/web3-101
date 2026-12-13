/* ---------- M19 中心化交易所（2/5）：M19.2 撮合与交易系统工程师 ---------- */
(() => {
CUR = 'm19-2';
roleGuide({ id: 'm19-2', role: '撮合与交易系统工程师', nav: '撮合与交易系统工程师', title: 'M19.2 撮合与交易系统工程师：面试指导', desc: '手写订单簿撮合、讲清确定性与主备切换、排查延迟抖动和行情错乱、算强平价；15 道高频题',
  jd: [
    ['精通 Java 或 C++（大交易所以这两种为主；Rust 多见于新交易所和链上交易系统），熟悉并发、内存管理', '问对象生命周期、内存序（memory order）、GC 停顿或分配器；常让你手写一个无锁队列', '一个带单元测试的 SPSC 环形队列，能讲清每个 <code>Acquire</code> / <code>Release</code> 为什么在那里'],
    ['低延迟：无锁、绑核、零拷贝，能量化 P99 / P999 延迟', '给一个“发布后延迟抖动”的现场，问你怎么定位：伪共享（false sharing）、缓存未命中、日志同步写、CPU 调度', '一份压测报告：同一负载下优化前后的 P50 / P99 / P999 对比，附火焰图'],
    ['有订单簿（Order Book）交易所核心系统经验：撮合、订单管理、行情、风控', '手写价格时间优先撮合循环；追问撤单复杂度、FOK、Post-only、自成交防护（STP）', '<a href="#m09-5">M09.5</a> 的订单簿 + <a href="#m15-2">M15.2</a> Demo 跑通，自己补上 FOK 和 STP'],
    ['多活与灾备、主备切换、RTO / RPO 指标', '问撮合为什么单线程、宕机后怎么恢复、怎么防脑裂（split brain）', '“快照 + 输入日志重放”的确定性回放测试：同一份输入跑两次，输出逐字节一致'],
    ['熟悉永续合约：保证金、标记价格、强平、ADL', '现场算逐仓强平价；问强平引擎怎么触发、保险基金不够怎么办', '<a href="#m11-9">M11.9</a> 的公式写成函数，用定点数实现并附算例'],
    ['行情推送：深度、成交、K 线，WebSocket 高并发', '问增量序列号、慢客户端、客户端订单簿对不上', '<a href="#m09-8">M09.8</a> 的“快照 + 增量”同步协议，能画出时序'],
    ['证券、期货或高频交易系统背景优先', '问 LMAX Disruptor、Aeron、FIX 这类业界方案的取舍', '没有金融背景：读懂 LMAX 架构，能说出它和你作品的对应关系'],
  ],
  titles: [
    { id: 'matching', n: '撮合引擎开发工程师', en: 'Matching Engine Engineer', alias: ['Software Engineer, Matching Engine', '交易系统核心开发（撮合引擎）', '后端开发工程师（交易系统 / 撮合方向）', 'C++ 交易引擎系统开发工程师', 'Software Engineer, Institutional Exchange'],
      who: '为交易所撮合组写和调优订单簿撮合核心，产出低延迟、可回放、能主备切换的撮合服务。',
      week: ['给撮合加一个新规则或订单类型（如新的 STP 策略、Post-only 改价），同时写单测和回放用例。', '看上周压测和线上延迟直方图：P99 / P999 有没有退化，用 <code>perf</code> 和火焰图找热点。', '评审发布单：交易时段不发布；发布前用前一天的生产输入日志回放，对比订单簿哈希。', '轮值处理撮合告警：输入队列积压、主备 seq 差距、单个交易对延迟抖动。'],
      not: '不管余额、仓位和保证金，那是交易柜台和合约系统；不做 K 线和推送网关，那是行情系统；不写量化策略。最容易和“做市系统后端（撮合 / 对冲）”混：做市团队说的撮合引擎是向外部交易所下单的执行系统，不维护自己的订单簿。',
      duties: [
        ['OKX：用 Java 或 C++ 构建和维护撮合引擎，要求低延迟、高吞吐、高可靠，必要时做汇编级调试', '维护按交易对分片的内存订单簿和撮合循环；改热路径时同步改单测和基准测试；必要时读 JIT 或编译器产物，确认没有多余分配', '手写价格时间优先的撮合循环，撤单要 O(1)；追问 FOK 和 STP 放在循环哪一步', '<a href="#m15-2">M15.2</a> 的撮合 Demo 补上 FOK 和 STP，附 10 个以上单测'],
        ['Davion Labs：负责订单簿管理、撮合规则和订单处理，完善数据回放与故障恢复', '维护快照和输入日志；每次发版前用生产日志回放并对比输出；宕机后加载快照，从对应 seq 继续重放', '问撮合为什么单线程、宕机后怎么恢复、主备怎么防脑裂；给一段回放结果不一致的现场让你排查', '确定性回放测试：同一份输入跑两次，输出逐字节一致，写进作品 README（见 <a href="#m09-10">M09.10</a>）'],
        ['Top5 交易所直招：新一代撮合引擎架构设计与落地，低延迟高吞吐；同一招聘方另一帖写“对微秒级延迟有追求”', '做延迟预算：网关、定序、撮合、输出各占多少微秒；换队列、换序列化、绑核，每项改动都用压测数字证明收益', '给“发布后 P99 抖动”的现场，问伪共享、热路径分配、GC、同步写日志各怎么查', '一份压测报告：同一负载下优化前后的 P50 / P99 / P999，附火焰图'],
        ['C++ 交易引擎岗：必须做过交易引擎项目，精通 C++11/14/17、Linux 多线程和网络编程', '和网关、柜台、行情约定事件格式和 seq；处理输入乱序、重复和缺口', '手写 SPSC 无锁环形队列，讲清 <code>Acquire</code> / <code>Release</code> 和缓存行对齐', '一个 Rust 或 C++ 写的 SPSC 队列，附基准测试和多线程单测'],
      ],
      lv: ['初中级：手写订单簿和撮合循环，讲清 TIF、按 Maker 价成交、单线程撮合；Davion Labs 要求 5 年以上 Java，Top5 交易所的撮合岗写 5 年以上。', '资深 / Staff：多考整条链路的延迟预算、事件溯源和确定性回放、主备与多机房切换、发布门禁；Coinbase 的资深岗要求 10 年以上，负责过机房托管和云上两种部署，并做过事故指挥。'],
      must: ['撮合引擎用 Java 写时，怎么不让 GC 停顿进入热路径？说出对象池、预分配、堆外内存各解决什么问题。', '主机宕机，备机接管前要核对哪两个 seq？差一条会造成什么事故？下游怎么去重？', '一个热门交易对的撮合线程打满了，其他线程空闲。能不能把这个交易对拆给两个线程？不能的话怎么扩容？'],
      study: ['m09-5', 'm09-10', 'm15-2', 'm09-12'],
      src: [['OKX · Staff / Senior Staff Software Engineer, Matching Engine', 'https://job-boards.greenhouse.io/okx/jobs/6543530003', '2026-11'], ['Davion Labs · 后端开发工程师（交易系统 / 撮合方向）', 'https://freehire.me/jobs/hou-duan-kai-fa-gong-cheng-shi-jiao-yi-xi-tong-cuo-he-fang-xiang-davion-labs-32b53he5', '2026-10'], ['Top5 交易所直招（名称面试时告知）· 交易系统核心开发（撮合引擎）', 'https://github.com/rebase-network/who-is-hiring/issues/1337', '2026-11'], ['V2EX 招聘帖（公司未具名）· C++ 交易引擎系统开发工程师', 'https://www.v2ex.com/t/1254890', '2026-11'], ['Coinbase · Senior Staff Software Engineer, Institutional Exchange', 'https://freehire.me/jobs/senior-staff-software-engineer-institutional-exchange-coinbase-uhglmrts', '2026-10']] },
    { id: 'trading-core', n: '交易系统开发工程师（合约 / 交易柜台）', en: 'Trading Systems Engineer (Derivatives)', alias: ['Software Engineer, Trading Services', 'Principal Backend Development Engineer (C++)（Bybit 衍生品交易核心）', 'Rust Developer, Exchange OS Trading Engine', 'Founding Exchange Engineer', '高级服务端开发工程师（保证金 / 清算方向）'],
      who: '为现货和衍生品交易写订单、仓位、保证金和实时账户风控（交易柜台），产出算得对、能回放的仓位和强平结果。',
      week: ['把产品的新规则写成代码：如新增一档维持保证金率、调整全仓保证金参数，附算例和单测。', '跑对账：订单、成交、仓位、余额四方核对，查清每笔差异的根因。', '压测下单链路，找锁竞争和热点账户；检查重试时事件顺序和幂等有没有出错。', '大行情日值班：盯强平队列积压、保险基金余额、ADL 触发次数。'],
      not: '不写订单簿撮合循环，那是撮合引擎组；不做 K 线和推送，那是行情系统；不定风险参数，那是风险管理岗，柜台只负责实现和执行。常和“风控与反洗钱工程师”混：这里的风控是下单前和账户层面的实时保证金风控，不做反洗钱和反欺诈。',
      duties: [
        ['Bybit：设计衍生品交易核心，覆盖订单处理、仓位管理、实时账户风控，支持永续、交割和期权', '维护下单前校验（可用保证金、仓位上限、价格保护）；成交后更新仓位、开仓均价和已实现盈亏', '给一个逐仓仓位现场算强平价；追问分档维持保证金和手续费怎么改变结果', '<a href="#m11-9">M11.9</a> 的强平价公式写成定点数函数，附 3 个算例'],
        ['Bybit：保证订单、成交、仓位、余额之间一致，处理事件顺序、幂等、状态一致和故障恢复', '每条事件带 seq 和业务号；重放时按业务号幂等；对不上时用对账脚本找到第一条出错的事件', '场景题：成交已结算但仓位没更新，或重试导致重复扣保证金，说排查顺序', '一个幂等记账函数和一个对账脚本（见 <a href="#m09-4">M09.4</a>、<a href="#m09-6">M09.6</a>）'],
        ['OKX ExchangeOS：统一账户与撮合，覆盖现货、永续、预测市场的全仓保证金校验、结算、强平与风险引擎（ADL、保险基金）', '写强平引擎：标记价格变动时只检查越线的仓位；强平单成交后算穿仓，先用保险基金，不足再按排序做 ADL', '系统设计：百万仓位、标记价格每秒多次变动，怎么及时找出该强平的仓位；保险基金不够怎么办', '一份强平引擎设计稿：按强平价建索引、分片、可幂等重放'],
        ['受监管衍生品交易所（Founding Exchange Engineer）：资金费率引擎、标记价格计算、保证金管理、强平流水线，对接清算所和 FCM', '写标记价格和资金费率的定时计算；处理指数成分交易所断连；每天和清算方核对结算结果', '问指数价、标记价、最新成交价的区别，资金费率怎么算、几点收', '<a href="#m11-8">M11.8</a> 的标记价格和资金费率算例，用代码复现一遍'],
      ],
      lv: ['初中级：讲清保证金、强平价、标记价格，写幂等记账，能画订单状态机；国内远程岗常写 3 年以上 Go 或 Java，Bybit 的 C++ 岗写 5 年以上 C++。', '资深 / 负责人：多考全仓和组合保证金、强平与 ADL 的整体设计、事件溯源和故障恢复、和清算所对接；Coinbase FCM 岗要求 8 年以上，并亲手负责过期货交易生命周期中的结算、清算或保证金。'],
      must: ['全仓账户同时持有 BTC 多仓和 ETH 空仓。ETH 暴涨时，系统怎么判断这个账户该不该强平？先平哪个仓？', '下单冻结保证金和成交后更新仓位分别由哪个服务做？撮合重放时，柜台怎么保证不重复扣保证金？', '大行情中强平队列积压了 3 分钟。你先看哪三项指标？积压会造成什么资金后果？'],
      study: ['m11-7', 'm11-8', 'm11-9', 'm09-4', 'm09-6'],
      src: [['Bybit · Principal Backend Development Engineer (C++)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5013054101', '2026-10'], ['OKX · Senior/Staff Software Engineer, Trading Services（C++ 交易柜台）', 'https://job-boards.greenhouse.io/okx/jobs/8004213003', '2026-09'], ['OKX · Rust Developer, Exchange OS Trading Engine', 'https://job-boards.greenhouse.io/okx/jobs/8014194003', '2026-10'], ['Jobgether 代招（受监管衍生品交易所）· Founding Exchange Engineer', 'https://freehire.me/jobs/founding-exchange-engineer-crypto-fintech-jobgether-exdgk4mx', '2026-11'], ['Coinbase · Staff Software Engineer (Institutional, FCM)', 'https://www.coinbase.com/careers/positions/8154342?gh_jid=8154342', '2026-09'], ['EVEDEX · 高级服务端开发工程师（订单撮合、保证金或清算优先）', 'https://github.com/rebase-network/who-is-hiring/issues/1403', '2026-12']] },
    { id: 'market-data', n: '行情系统开发工程师', en: 'Market Data Engineer', alias: ['行情开发工程师', 'Staff Data Engineer, Market Data', 'Senior/Staff Engineer - Market Analysis（OKX 实时行情网关）', '区块链行情开发工程师'],
      who: '为交易系统和外部用户提供实时行情，产出深度、成交、K 线和统一格式的行情流，以及能自检的推送协议。',
      week: ['接入或维护行情源：撮合输出的事件，或外部交易所的 REST、WebSocket、FIX、组播 feed。', '查一条客户工单：本地订单簿和交易所对不上，按 seq 和校验和找原因。', '看推送延迟和慢连接指标，调整每个连接的缓冲上限和合并推送间隔。', '断线或链重组后回补 K 线和成交，保证历史数据和实时数据一致。'],
      not: '不维护订单簿的权威状态，行情从撮合事件派生，只读不写；不做研究用的数据集和报表，那是交易数据工程岗（如 OKX Market & Trading Data Engineer，偏 Python、SQL、ClickHouse 管道）；不做 App 上的 K 线图前端。',
      duties: [
        ['Coinbase：构建 feed handler、归一化管道、分发系统和交易场所连接', '为每个外部交易所写 feed handler：鉴权、心跳、断线重连、序列号缺口检测；把各家格式转成统一结构', '问先拿快照还是先订阅增量、缺口怎么发现和恢复', '<a href="#m09-8">M09.8</a> 的“快照 + 增量”同步客户端，断线后能自动重同步'],
        ['Coinbase：熟练使用低延迟 Java（或 C++）和 Aeron、SBE 一类高吞吐消息框架，了解 FIX、ITCH/OUCH、组播', '把内部行情从 JSON 换成二进制编码，测序列化耗时；用组播或 Aeron 分发给交易和风控系统', '问内网行情为什么用组播或 UDP、丢包怎么补；JSON 和 SBE 怎么取舍', '一份序列化基准：同一条深度消息用 JSON 和二进制编码的大小与耗时对比'],
        ['OKX：为现货、交割、永续、期权搭建实时行情网关，要求低延迟、高可用', '维护对外 WebSocket 推送：订阅管理、按档位合并、慢连接隔离、限流', '系统设计：百万连接的行情推送，现场算带宽和机器数', '一份推送网关容量估算（见 <a href="#m09-8">M09.8</a> 的算例）'],
        ['区块链行情开发（远程）：用 Go 实时计算价格、成交量、流动性和 K 线，处理链重组、回补和异常数据', '写 K 线聚合任务：先按成交生成 1 分钟线，再合成更大周期；迟到数据和重组时重算', '问 K 线怎么从成交生成、迟到的成交怎么修正已经推送出去的 K 线', '一个从成交流生成多周期 K 线的小程序，附迟到数据的测试'],
      ],
      lv: ['初中级：讲清快照 + 增量协议、序列号缺口、慢客户端处理，能写 WebSocket 客户端和 K 线聚合；Coinbase 的 Senior 岗要求 3 年以上低延迟后端。', '资深 / Staff：多考多交易场所归一化、组播与二进制协议、跨机房分发、行情延迟的端到端测量；Coinbase 的 Staff 岗要求 5 年以上，并参与值班和事故处理。'],
      must: ['行情服务收到的撮合事件 seq 跳了一号。推送网关该怎么做？客户端会看到什么？', '对接的外部交易所 WebSocket 每天断线几次。你的 feed handler 怎么做到断线期间不丢数据、重连后不重复？', '为什么对外推送常做合并（如每 100 毫秒一次），而给内部风控和做市的行情要逐笔？各自付出什么代价？'],
      study: ['m09-8', 'm09-5', 'm09-10'],
      src: [['Coinbase · Senior Market Data Engineer', 'https://www.coinbase.com/careers/positions/8180833?gh_jid=8180833', '2026-09'], ['Coinbase · Staff Data Engineer, Market Data', 'https://www.coinbase.com/careers/positions/8144836?gh_jid=8144836', '2026-08'], ['OKX · Senior/Staff Engineer - Trading Exchange Middle Platform - Market Analysis', 'https://job-boards.greenhouse.io/okx/jobs/6543531003', '2026-08'], ['V2EX 招聘帖（公司未具名）· 区块链行情开发工程师', 'https://www.v2ex.com/t/1259236', '2026-11']] },
  ],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '动机、主语言、能否中英文沟通、工作签证或工作地、期望薪资', '说不清为什么想做撮合；海外岗位没有当地工作权（如新加坡岗位常写明优先已有工作权的人）'],
    ['技术一面：在线编码', '视频 + 共享编辑器 60 分钟', '1 道算法题 + 手写订单簿或撮合循环，边写边讲复杂度', '价格用浮点数；撤单线性扫描整个档位；成交价取 Taker 限价'],
    ['技术二面：系统设计与深挖', '60–90 分钟', '撮合单线程、快照重放、主备切换、行情推送、延迟优化', '主张“多线程撮合更快”；主备切换不提 seq 和租约'],
    ['技术三面 / 团队负责人', '45–60 分钟', '项目深挖：你做过的系统的吞吐、延迟、一次线上事故', '数字说不出来，或者数字和架构对不上（单机 Kafka 往返却说端到端 10 微秒）'],
    ['HR / 文化面', '30 分钟', '值班与发布节奏、远程协作、薪资结构（常见含代币或奖金）', '对 7×24 值班和“交易时段不能发布”毫无准备'],
  ],
  roundsNote: '<p>公开面经显示，OKX、Binance 的工程岗一般 3–5 轮、2–4 周走完，HR 面的位置不固定；海外公司（如 Coinbase）常在前面加一轮 CodeSignal 一类的在线测评。撮合组普遍比普通后端更重视手写代码和延迟数字。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '读懂订单类型、TIF、Maker / Taker；手算 3 个撮合例子（含部分成交、跨档、IOC 剩余撤销）', ['m09-2', 'm09-5']],
      ['第 3–5 天', '不看资料手写订单簿：价格档位 + FIFO + 撤单索引，补 FOK 预扫描和 STP；写 10 个单元测试', ['m09-5', 'm15-2']],
      ['第 6–7 天', '定序、快照、日志重放、主备租约；给自己的撮合加“同输入两次运行输出一致”的测试', ['m09-5', 'm09-10']],
      ['第 8–9 天', '双分录账本与结算：冻结、扣减、入账；写幂等记账函数', ['m09-4', 'm09-6']],
      ['第 10–11 天', '行情：快照 + 增量同步协议、慢客户端隔离；画一张撮合到推送的链路图', ['m09-8']],
      ['第 12–14 天', '永续：标记价格、强平价公式、ADL；最后一天按本页模拟面试自问自答，录音回听', ['m11-8', 'm11-9']],
    ],
    w4: [
      ['第 1 周', '业务与撮合：订单类型、订单簿数据结构、撮合循环，跑通迷你 CEX Demo', ['m09-2', 'm09-5', 'm15-2']],
      ['第 2 周', '账本、结算与整条交易链路：从下单冻结到成交入账；完成迷你 CEX 设计稿', ['m09-4', 'm09-6', 'm09-11', 'm09-12']],
      ['第 3 周', '高可用与低延迟：快照重放、主备、压测；用 Rust 或 C++ 写 SPSC 队列并测 P99 / P999', ['m09-10', 'm06-5', 'm01-6']],
      ['第 4 周（前半）', '行情推送与永续合约：增量协议、强平价、强平引擎、ADL', ['m09-8', 'm11-7', 'm11-8', 'm11-9']],
      ['第 4 周（后半）', '整理作品 README 与压测数据，按本页 15 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 订单与撮合 ---------- */
    { sub: '订单与撮合', q: '限价、市价、止损单有什么区别？GTC、IOC、FOK、Post-only 分别管什么？Maker 和 Taker 怎么区分？改单会不会丢掉时间优先？', lv: '初', type: '八股',
      pts: ['限价、市价、止损、止盈、OCO、冰山决定“怎么下单”；GTC、IOC、FOK、Post-only（TIF，Time in Force）决定“没成交的部分怎么办”。', 'GTC 剩余挂簿直到撤单；IOC 能成交多少算多少，剩余撤掉；FOK 必须全部立即成交，否则整单不成交；Post-only 会立即成交就拒绝。FOK 和 Post-only 要在成交前判断。', 'Maker 是挂在簿上被吃的一方，Taker 是主动吃单的一方。这是每笔成交里订单的角色：同一张限价单可以先作 Taker 吃一部分，剩余挂单后再作 Maker。', '改单：只减少数量通常保留队列位置；改价格或加数量等于撤单重下，排到新价格档的队尾。', '交易对 BASE/QUOTE：买单冻结计价币，卖单冻结基础币。'],
      fu: ['止损单触发后一定按触发价成交吗？', '市价买单只给了数量，下单时冻结多少计价币？（常见做法：按价格保护上限估算冻结，成交后退回多冻结的部分。）'],
      trap: '说“Maker 和 Taker 是两类用户”，或“改价格可以原地修改，保留时间优先”。后者等于让改单的人插队。', ref: ['m09-2', 'm09-5'] },
    { sub: '订单与撮合', q: '设计订单簿的数据结构，并写出限价单的撮合循环。', lv: '中', type: '手写代码',
      pts: ['买卖两侧各一个按价格排序的结构（红黑树、跳表，或按 tick 下标的数组）：买侧取最高价，卖侧取最低价。', '每个价格档内是 FIFO 队列（双向链表）；另建 orderId → 节点的哈希索引，撤单 O(1) 定位和删除。', '撮合循环：<code>while (剩余 > 0 && 对手最优价与限价交叉) { 取档首单; q = min(剩余, 档首剩余); 按 Maker 价输出成交; 更新或移除档首单; 档空则删档 }</code>，结束后剩余按 TIF 处理。', '价格用 tick、数量用 lot 的整数表示，不用浮点数。', '算一算（示例）：卖方 60,100 档依次有 #101 0.3、#105 0.4、#112 0.1。限价 60,100 买 0.5：#101 成交 0.3，#105 成交 0.2、剩 0.2 留在队首，#112 不动；两笔成交价都是 60,100。'],
      fu: ['自成交防护（STP）放在循环的哪一步？', '买单限价 61,300，以 Maker 价 61,234.56 成交，多冻结的钱什么时候退？', '按 tick 下标的数组适合哪些交易对，不适合哪些？'],
      trap: '成交价取 Taker 的限价，或撤单时线性扫描整个档位。规则是价格优先、时间优先、成交价取 Maker 价格。', ref: ['m09-5', 'm15-2'] },
    /* ---------- 撮合链路、确定性与恢复 ---------- */
    { sub: '撮合链路、确定性与恢复', q: '撮合引擎为什么通常是单线程的？宕机后怎么恢复？主备怎么切换？', lv: '中', type: '八股',
      pts: ['同一交易对必须按定序后的顺序串行处理，才能保证时间优先和结果确定。并行发生在不同交易对之间。', '全内存撮合 + 定序输入日志：同样的输入序列一定得到同样的输出。时间戳由定序器写进命令，撮合时不读系统时钟。', '恢复：定期做快照（订单簿 + 已处理的输入 seq + 输出 seq），重启时加载快照，再从快照之后重放日志。', '主备消费同一份日志；切换前确认备机处理到的 seq 不落后于主机最后输出的 seq，并用租约（如 etcd lease）保证同一时刻只有一个主，下游按 seq 去重。', '撮合不碰钱：余额在下单前由账本冻结，撮合只依赖订单本身，只输出事件。'],
      fu: ['为什么不能只用 Kafka 已提交的 offset 作为恢复点？', '撮合引擎要不要在成交前查用户余额？'],
      trap: '说“多线程撮合更快”，或“主机挂了备机直接接管”。不检查 seq、不防脑裂，会出现两个主同时输出成交。', ref: ['m09-5', 'm09-12'] },
    { sub: '撮合链路、确定性与恢复', q: '确定性回放测试报警：同一天的输入日志重放后，第 3,812,004 条命令开始，成交输出和生产不一致。你怎么查？', lv: '高', type: '场景排障',
      pts: ['先二分定位：从最近的快照开始重放，对比每条命令处理后的订单簿哈希，找到第一条结果不同的命令。', '按已知的不确定来源逐项排查：读系统时钟、遍历无序容器（Go 的 map、C++ 的 <code>unordered_map</code>）、随机数、浮点运算、未初始化内存、多线程竞争。', '再查版本差异：生产和回放是否同一个二进制、同一份配置（如价格精度、STP 策略、手续费档位）；配置变更本身也要作为一条命令进日志。', '再查输入是否完整：日志有没有缺口或重复，快照的 seq 是否和日志衔接。', '修复后把这段日志加进回归用例，CI 每次发布前都跑。'],
      fu: ['为什么配置热更新必须走输入日志，而不是直接改内存？', '快照本身怎么验证是对的？（加载快照后算哈希，和生成时记录的哈希比对。）'],
      trap: '只盯着撮合逻辑找 bug，忽略配置、二进制版本和日志缺口。很多“不确定”其实是输入不同。', ref: ['m09-5', 'm09-10'] },
    { sub: '撮合链路、确定性与恢复', q: '设计从“用户下单”到“成交回报”的交易链路：订单服务、定序、撮合、结算、回报。说清每一步失败了怎么办。', lv: '高', type: '系统设计',
      pts: ['同步路径只到“冻结 + 写入定序日志”：校验 → 账本冻结 → 分配 seq 写日志 → 返回已接受。撮合、结算、行情全部异步。', '撮合按交易对单线程，输出带连续 seq 的事件（成交、撤单、剩余撤销）；结算按 trade_id 幂等记账，用 outbox 发回报事件；下游按 seq 去重并检测缺口。', '失败处理：冻结成功但写日志失败 → 解冻并返回失败；撮合宕机 → 快照 + 重放；结算失败 → 按 trade_id 重试，不影响撮合；回报丢失 → 客户端按订单号查询兜底。', '不变量：终态订单不能有残留冻结；每笔成交两边的借贷平衡；撮合输出的成交数 = 结算记录数。', '容量：撮合以单交易对的峰值 TPS 规划，热门交易对独占线程或独占机器。'],
      fu: ['压测时瓶颈通常在哪？（账本热点账户、Kafka 往返、网关序列化。）', '目标可用性 99.95%，一年允许停机多少？（525,600 分钟 × 0.05% ≈ 263 分钟，约 4.4 小时。）'],
      trap: '在撮合引擎里直接改余额，或者让下单接口同步等待撮合结果。前者拖慢撮合，后者让撮合的抖动直接变成接口超时。', ref: ['m09-11', 'm09-12', 'm09-6'] },
    /* ---------- 低延迟 ---------- */
    { sub: '低延迟', q: '撮合发布新版本后，吞吐没变，但命令处理的 P99 从几十微秒抖到毫秒级。你怎么定位、怎么修？', lv: '高', type: '场景排障',
      pts: ['先确认测量本身：用 HdrHistogram 一类直方图统计，看抖动是周期性的还是随机的，和 GC、日志轮转、定时任务、快照时间是否对齐。', '对比两个版本：<code>perf record</code> 火焰图、<code>perf stat</code> 看缓存未命中和分支预测失败；查新代码有没有热路径上的内存分配、同步日志、锁。', '常见根因：热路径 <code>new</code> / 分配触发 GC 或分配器加锁；两个线程写的变量落在同一条缓存行（伪共享）；快照在撮合线程里同步执行；线程没绑核，被中断或其他进程抢占。', '修法：对象池和预分配；变量按 64 字节对齐隔开；快照用写时复制或交给备机做；撮合线程绑核（isolcpus）、忙等（busy-spin）代替睡眠唤醒。', '修完加门禁：发布前压测对比 P99 / P999，退化超过阈值就拦截。'],
      fu: ['忙等和睡眠唤醒各有什么代价？（忙等占满一个核换延迟，唤醒有微秒级调度延迟。）', '为什么只看平均延迟会漏掉问题？'],
      trap: '只看平均值或 P50 就说“性能没变”，或者一上来就加机器。延迟抖动加机器解决不了。', ref: ['m09-5', 'm09-10'] },
    { sub: '低延迟', q: '手写一个单生产者单消费者（SPSC）无锁环形队列，解释内存序和伪共享。', lv: '高', type: '手写代码',
      pts: ['两个下标：生产者只写 tail，消费者只写 head，各自只读对方的下标，所以不需要 CAS。容量取 2 的幂，用位与代替取模。', '内存序：生产者先写数据，再用 <code>Release</code> 发布 tail；消费者用 <code>Acquire</code> 读 tail 后再读数据。顺序反了，消费者可能读到没写完的槽位。', '伪共享：head 和 tail 分别对齐到 64 字节缓存行，否则两个核互相使对方缓存失效，吞吐大幅下降。', '满和空的判断：<code>tail - head == N</code> 为满，<code>head == tail</code> 为空；下标用不回绕的计数器，避免浪费一个槽位。', '业界对应：LMAX Disruptor 的环形缓冲、撮合输入和输出队列都是这种结构。'],
      fu: ['多生产者时为什么不能直接用这个结构？要改什么？', '消费者每次都读对方的下标，能不能缓存一份减少缓存行争用？'],
      trap: '两边都用 <code>Relaxed</code>，或者在 x86 上测试通过就说没问题。x86 内存模型较强会掩盖错误，换到 ARM 上就可能出错。', ref: 'm09-5' },
    /* ---------- 行情 ---------- */
    { sub: '行情', q: '线上有做市客户反馈：他们本地维护的订单簿和交易所页面对不上，偶尔还出现买一价高于卖一价。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先看客户的同步顺序。先拿 REST 快照再连 WebSocket，中间的变化会丢。正确做法：先订阅并缓存增量，再取快照，丢弃序列号不晚于快照的增量，从衔接处开始应用。', '检查增量序列号是否连续。断线重连、消费太慢都会产生缺口；发现缺口必须丢弃本地订单簿，重新同步。', '查服务端：推送网关对慢连接是否丢了中间帧却没让客户端感知；对外提供订单簿校验和（checksum），让客户端能自检。', '如果服务端自己的深度也出现买一 ≥ 卖一（交叉盘），说明撮合或行情构建有 bug，要告警并停推该交易对排查。', '修复后加监控：交叉盘检测、校验和比对、推送延迟。'],
      fu: ['为什么丢一条增量会让本地订单簿“永久”错误？'],
      trap: '认为“增量偶尔丢一条没关系”，或者让客户端定时拉快照了事，不检查序列号缺口。', ref: 'm09-8' },
    { sub: '行情', q: '设计行情推送系统：深度、成交、K 线，要支撑百万 WebSocket 连接。', lv: '中', type: '系统设计',
      pts: ['链路：撮合事件 → 行情服务构建深度、K 线、Ticker → 消息总线 → 无状态推送网关水平扩容。', '协议：深度 = 快照 + 带连续序列号的增量；客户端发现缺口就重新同步。', '慢客户端隔离：每个连接有界缓冲，满了丢中间帧并通知重同步，或者断开，不能拖住整个网关。', '算一算（示例）：100 万连接 × 5 个 topic × 每秒 10 条 = 每秒 5,000 万条；× 300 字节 = 15 GB/s ≈ 120 Gbps。单台 10 Gbps 至少 12 台，留 50% 余量约 24 台。降本：合并推送间隔、压缩、只推前 N 档。', '存储与运维：历史成交存 ClickHouse 等列式库；按 IP 和 UID 限流；监控推送延迟、交叉盘和校验和。'],
      fu: ['网关重启时大量客户端同时重连怎么办？（客户端随机退避重连，网关分批上线。）'],
      trap: '让网关等所有客户端都收到再发下一条。一个慢连接就能拖垮整台网关。', ref: 'm09-8' },
    /* ---------- 账本与结算 ---------- */
    { sub: '账本与结算', q: '写一个幂等的记账函数：一个业务号对应多条分录，重试不能重复记，余额不能扣成负数。', lv: '中', type: '手写代码',
      pts: ['幂等：业务表上建 <code>(biz_type, biz_id)</code> 唯一约束；插入冲突说明已处理过，直接返回原结果。', '一个数据库事务里完成：插入业务记录 → 每条分录做条件更新，例如 <code>UPDATE balance SET available = available - :amt WHERE account = :a AND asset = :c AND available >= :amt</code>，影响行数为 0 就整笔回滚 → 写流水 → 提交。', '提交前检查每种资产借贷平衡；任何一条失败，整笔都不生效。', '多个账户按固定顺序（如账户 id 升序）更新，避免死锁。金额用整数最小单位或精确小数。', '热点账户（如手续费账户）每笔成交都要入账，一行锁成为瓶颈：拆成 N 个桶随机入账，查询时汇总。'],
      fu: ['分桶账户如果需要扣减，某个桶不够扣怎么办？', '怎么用不变量查询在线上发现账本 bug？'],
      trap: '先 SELECT 查有没有记过、没有再 INSERT。并发下两个请求都会查到“没有”。幂等必须靠唯一约束或等价的原子操作。', ref: ['m09-4', 'm09-12'] },
    { sub: '账本与结算', q: '日终对账发现：撮合输出的成交笔数比结算记账多了 37 笔，另有一批已撤销的订单还留着冻结。你怎么查、怎么处理？', lv: '高', type: '场景排障',
      pts: ['先分清两类问题：成交没结算（少记账）和终态订单残留冻结（没解冻）；两者可能同源，也可能无关。', '对成交差异：按 trade_id 把撮合输出和结算记录做差集，看缺的 37 笔是否连续、是否集中在某个分区或某段时间，查结算消费者当时有没有重平衡、崩溃或跳过“毒消息”。', '对残留冻结：查这些订单的撤单或剩余撤销事件是否发出、是否被消费；常见原因是 IOC 剩余撤销没有单独发事件，或解冻时按“原始数量”而不是“剩余数量”算。', '处理：按 trade_id 幂等重放缺失的成交；残留冻结按订单终态重算后解冻。修数走工单和审批，不直接改余额表。', '加监控：成交数与结算数实时比对、终态订单冻结余额必须为 0 的不变量巡检。'],
      fu: ['结算消费者遇到一条解析失败的消息，应该跳过还是卡住？（卡住并告警，或进死信队列并阻断对账，不能静默跳过。）', '链上余额和账本对不上的对账归谁负责？（主要是钱包与充提团队，撮合组负责交易侧的不变量。）'],
      trap: '直接写 SQL 把差额补平。不找到原因，下一次还会发生，还可能掩盖真正的资金问题。', ref: ['m09-6', 'm09-9', 'm09-4'] },
    /* ---------- 永续合约 ---------- */
    { sub: '永续合约', q: '指数价格、标记价格、最新成交价有什么区别？为什么强平用标记价格？', lv: '初', type: '八股',
      pts: ['指数价格：来自多家现货交易所的价格，剔除异常后加权。', '标记价格 = 指数价格 + 平滑后的基差，常取中位数防异常。', '最新成交价是本平台订单簿上的价格，可以被单一市场的插针或大单拉动。', '强平和未实现盈亏用标记价格，防止单一市场被操纵触发冤枉强平；成交仍按订单簿价格。'],
      fu: ['某个成分交易所停机或报价异常，指数价格怎么处理？'],
      trap: '把标记价格当成最新成交价。', ref: 'm11-8' },
    { sub: '永续合约', q: '写一个函数算 U 本位逐仓仓位的强平价和破产价，并算一个例子。', lv: '初', type: '手写代码',
      pts: ['初始保证金 = 名义价值 ÷ 杠杆 L；维持保证金 = 名义价值 × 维持保证金率 m。权益低于维持保证金就强平。', '多头强平价 = E × (1 − 1/L) ÷ (1 − m)；空头强平价 = E × (1 + 1/L) ÷ (1 + m)。破产价（权益归零）多头 = E × (1 − 1/L)，空头 = E × (1 + 1/L)。', '算一算（示例）：E = 60,000，L = 10，m = 0.5%。多头强平价 = 54,000 ÷ 0.995 ≈ 54,271.36，破产价 54,000；空头强平价 = 66,000 ÷ 1.005 ≈ 65,671.64，破产价 66,000。', '强平距离 ≈ 1/L − m，这里约 9.5%。代码里用定点数或十进制库，不用浮点。'],
      fu: ['真实强平价为什么和公式算的不一样？（手续费、资金费、分档维持保证金。）', '全仓模式下强平价怎么变？'],
      trap: '说“强平价就是保证金归零的价格”。那是破产价，强平在破产价之前触发，中间差的维持保证金用来覆盖平仓成本。', ref: ['m11-7', 'm11-9'] },
    { sub: '永续合约', q: '强平引擎怎么工作？保险基金和自动减仓（ADL）在什么情况下起作用？工程上怎么实现？', lv: '高', type: '八股',
      pts: ['标记价格触及强平价，引擎接管仓位并平仓。成交优于破产价，剩余进保险基金；差于破产价（穿仓），保险基金补；基金不足触发 ADL。', 'ADL 减的是对手方的盈利仓位，常见排序：盈利率 × 有效杠杆。算一算（示例）：甲 +50% × 20x = 10，乙 +200% × 3x = 6，丙 +10% × 50x = 5，减仓顺序甲、乙、丙。', '分档维持保证金：仓位越大维持保证金率越高、最大杠杆越低，大仓位可能分批强平。', '工程：按强平价建索引并分片，标记价格变动时只检查越线的仓位，不每秒遍历全部；同一账户串行处理；定点精度；强平任务幂等、可重放。', '2025 年 10 月大清算中多家平台触发 ADL，暴露了 ADL 会打破对冲组合。'],
      fu: ['社会化分摊和 ADL 有什么区别？为什么主流平台改用 ADL？', '强平延迟会带来什么后果？'],
      trap: '说“ADL 减的是亏损仓位”，或“强平后用户还欠交易所钱”。ADL 减盈利仓位；主流平台用户亏损以保证金为限。', ref: 'm11-9' },
  ],
  en: [
    { q: 'Why is a matching engine usually single-threaded, and how do you recover it after a crash?', zh: '撮合引擎为什么通常是单线程的？宕机后怎么恢复？主备怎么切换？',
      pts: ['Each trading pair must process commands in sequenced order to keep price-time priority and deterministic results; parallelism is across pairs.', 'It matches in memory from a sequenced input log, and the sequencer stamps the time, so the same input always gives the same output.', 'To recover, load the latest snapshot of the order book and sequence numbers, then replay the log after it.', 'Primary and standby read the same log; before failover, check the standby isn’t behind, use a lease so only one primary exists, and dedupe downstream by seq.', 'The engine never touches balances; funds are frozen by the ledger before the order arrives.'],
      fu: 'Why can’t you use the committed Kafka offset as your recovery point?' },
    { q: 'After a release, throughput is the same but P99 command latency jumped from tens of microseconds to milliseconds. How do you find it?', zh: '撮合发布新版本后，吞吐没变，但命令处理的 P99 从几十微秒抖到毫秒级。你怎么定位、怎么修？',
      pts: ['First trust the measurement: use a histogram like HdrHistogram and check if spikes line up with GC, log rotation, cron jobs or snapshots.', 'Compare both versions with perf flame graphs and perf stat for cache misses, and look for new allocations, sync logging or locks on the hot path.', 'Common causes are allocations on the hot path, false sharing on a cache line, snapshots on the matching thread, or threads not pinned to cores.', 'Fix with object pools and preallocation, 64-byte padding, copy-on-write snapshots, core pinning and busy-spin.', 'Then add a release gate that compares P99 and P999 under load and blocks regressions.'],
      fu: 'What’s the cost of busy-spinning compared with sleeping and waking up?' },
    { q: 'Walk me through the order path from placing an order to getting a fill report, and how each step fails safely.', zh: '设计从“用户下单”到“成交回报”的交易链路：订单服务、定序、撮合、结算、回报。说清每一步失败了怎么办。',
      pts: ['The sync path only goes as far as validate, freeze funds, assign a seq and write the log, then return accepted; matching and settlement are async.', 'The engine runs one thread per pair and emits events with gapless seq numbers; settlement books each trade idempotently by trade_id and uses an outbox.', 'If the log write fails, unfreeze; if the engine crashes, snapshot and replay; if settlement fails, retry by trade_id; if a report is lost, the client can query.', 'Keep invariants: no leftover freezes on final orders, balanced debits and credits per trade, and engine fills equal settlement records.', 'Plan capacity by peak TPS of a single pair, and give hot pairs their own thread or machine.'],
      fu: 'In a load test, where does the bottleneck usually show up?' }
  ],
  hands: [
    { t: '手写：价格时间优先订单簿与撮合循环（支持 GTC / IOC / FOK / Post-only、撤单、STP）', time: '45 分钟',
      prompt: '<p>实现一个单交易对的内存订单簿。价格用 tick、数量用 lot 的整数。要求：</p><ul><li><code>Submit(order)</code> 返回成交列表；规则是价格优先、时间优先、成交价取 Maker 价格。</li><li>支持 GTC、IOC、FOK、Post-only 四种 TIF。</li><li><code>Cancel(id)</code> 必须 O(1) 定位订单。</li><li>同一用户的买卖单相遇时做自成交防护（STP），策略为“撤旧单”。</li><li>验收用例：卖方挂 60100×3、60105×4、60110×1，再提交 GTC 买单 60105×5，应输出 2 笔成交 (60100, 3)、(60105, 2)，卖方 60105 档剩 2。</li></ul><p>面试时用 C++ 或 Rust 写的居多，数据结构完全相同；下面用 Go 给参考解，和 <a href="#m09-5">M09.5</a>、<a href="#m15-2">M15.2</a> 保持一致。</p>',
      ans: () => `<p>思路：两侧各一个“价格 → 档位”的结构，档位内是 FIFO 双向链表，再加一个 orderId → 链表节点的哈希索引。撮合循环只看对手方最优档的队首。为了能在面试里 45 分钟写完，价格排序用一个有序切片 + 二分查找；生产环境换成红黑树、跳表或按 tick 下标的数组。哈希表只做查找，从不遍历，避免引入不确定的遍历顺序。</p>${code('go', `
package book

import (
	"container/list"
	"errors"
	"sort"
)

type Side int8

const (
	Buy Side = iota
	Sell
)

type TIF int8

const (
	GTC TIF = iota
	IOC
	FOK
	PostOnly
)

// 价格用 tick、数量用 lot 的整数；订单按定序后的 seq 顺序到达
type Order struct {
	ID, User uint64
	Side     Side
	Price    int64
	Qty      int64 // 剩余数量
	TIF      TIF
}

type Trade struct {
	MakerID, TakerID uint64
	Price, Qty       int64
	Seq              uint64
}

type level struct {
	price int64
	q     *list.List // FIFO，元素是 *Order
	total int64      // 档位总量，FOK 预扫描用
}

type sideBook struct {
	better func(a, b int64) bool // 买侧 a > b，卖侧 a < b
	prices []int64               // prices[0] 是最优价
	levels map[int64]*level      // 只查找，不遍历
}

type Book struct {
	bids, asks sideBook
	index      map[uint64]*list.Element // orderID -> 节点，撤单 O(1)
	tradeSeq   uint64
}

var ErrReject = errors.New("rejected")

func New() *Book {
	return &Book{
		bids:  sideBook{better: func(a, b int64) bool { return a > b }, levels: map[int64]*level{}},
		asks:  sideBook{better: func(a, b int64) bool { return a < b }, levels: map[int64]*level{}},
		index: map[uint64]*list.Element{},
	}
}

func (s *sideBook) pos(p int64) int { // 第一个“不优于 p”的位置
	return sort.Search(len(s.prices), func(i int) bool { return !s.better(s.prices[i], p) })
}

func (s *sideBook) best() *level {
	if len(s.prices) == 0 {
		return nil
	}
	return s.levels[s.prices[0]]
}

func (s *sideBook) add(o *Order) *list.Element {
	lv, ok := s.levels[o.Price]
	if !ok {
		lv = &level{price: o.Price, q: list.New()}
		s.levels[o.Price] = lv
		i := s.pos(o.Price)
		s.prices = append(s.prices, 0)
		copy(s.prices[i+1:], s.prices[i:])
		s.prices[i] = o.Price
	}
	lv.total += o.Qty
	return lv.q.PushBack(o) // 同价按到达顺序排在队尾：时间优先
}

func (s *sideBook) removeLevel(p int64) {
	delete(s.levels, p)
	i := s.pos(p)
	s.prices = append(s.prices[:i], s.prices[i+1:]...)
}

func (b *Book) sides(sd Side) (own, opp *sideBook) {
	if sd == Buy {
		return &b.bids, &b.asks
	}
	return &b.asks, &b.bids
}

// taker 的限价能否吃到对手价 p
func crosses(t *Order, p int64) bool {
	if t.Side == Buy {
		return p <= t.Price
	}
	return p >= t.Price
}

func (b *Book) Submit(t *Order) ([]Trade, error) {
	own, opp := b.sides(t.Side)
	if _, dup := b.index[t.ID]; dup || t.Qty <= 0 {
		return nil, ErrReject
	}
	switch t.TIF { // 成交前判断，不能边成交边回滚
	case PostOnly:
		if lv := opp.best(); lv != nil && crosses(t, lv.price) {
			return nil, ErrReject
		}
	case FOK:
		if b.fillable(opp, t) < t.Qty {
			return nil, ErrReject
		}
	}
	var trades []Trade
	for t.Qty > 0 {
		lv := opp.best()
		if lv == nil || !crosses(t, lv.price) {
			break
		}
		e := lv.q.Front()
		m := e.Value.(*Order)
		if m.User == t.User { // STP：撤旧单，继续撮合
			b.Cancel(m.ID)
			continue
		}
		q := min(t.Qty, m.Qty)
		b.tradeSeq++
		trades = append(trades, Trade{MakerID: m.ID, TakerID: t.ID, Price: m.Price, Qty: q, Seq: b.tradeSeq})
		t.Qty -= q
		m.Qty -= q
		lv.total -= q
		if m.Qty == 0 {
			lv.q.Remove(e)
			delete(b.index, m.ID)
			if lv.q.Len() == 0 {
				opp.removeLevel(lv.price)
			}
		}
	}
	if t.Qty > 0 && (t.TIF == GTC || t.TIF == PostOnly) {
		b.index[t.ID] = own.add(t)
	}
	// IOC 的剩余直接丢弃：调用方据此输出“剩余撤销”事件并解冻
	return trades, nil
}

func (b *Book) fillable(opp *sideBook, t *Order) int64 {
	var sum int64
	for _, p := range opp.prices { // 按价格从优到劣，提前退出
		if sum >= t.Qty || !crosses(t, p) {
			break
		}
		sum += opp.levels[p].total
	}
	return sum
}

func (b *Book) Cancel(id uint64) bool {
	e, ok := b.index[id]
	if !ok {
		return false
	}
	o := e.Value.(*Order)
	s, _ := b.sides(o.Side)
	lv := s.levels[o.Price]
	lv.q.Remove(e)
	lv.total -= o.Qty
	delete(b.index, id)
	if lv.q.Len() == 0 {
		s.removeLevel(o.Price)
	}
	return true
}
`)}<p>按验收用例走一遍：买单 60105×5 先看卖一 60100，交叉，队首 3 全部成交，档空删档；再看 60105，交叉，成交 2，Maker 剩 2 留在队首；买单剩 0，循环结束。60110 档不动。</p><p>复杂度：撮合每笔成交 O(1)，删档和新建档在有序切片里是 O(档位数)，换成红黑树是 O(log 档位数)，换成 tick 数组是 O(1)；撤单 O(1)（不计删档）；FOK 预扫描 O(交叉的档位数)。</p><p>已知简化：FOK 预扫描没有扣掉会被 STP 撤掉的同用户挂单，严格实现要在扫描时跳过同用户订单；市价单在这里表示为“极端限价 + IOC”，生产上还要加价格保护带。</p>`,
      rubric: ['正确性：价格优先、时间优先、成交价取 Maker 价；部分成交后 Maker 留在队首而不是排到队尾。', '数据结构：撤单 O(1)（哈希索引 + 双向链表），能说出有序切片、红黑树、tick 数组三者的取舍。', 'TIF：FOK 和 Post-only 在成交前判断；IOC 剩余不挂簿；能说出 FOK 预扫描和 STP 的交互。', '边界：数量为 0 或重复 ID 拒绝；档位变空要删档；价格和数量全程整数。', '能讲清确定性：不遍历哈希表、不读时钟、不用浮点，同样的输入得到同样的输出。'] },
    { t: '手写：SPSC 无锁环形队列（撮合输入 / 输出通道）', time: '30 分钟',
      prompt: '<p>用 Rust（或 C++）实现一个固定容量的单生产者单消费者队列：<code>push</code> 满了返回失败，<code>pop</code> 空了返回空。不准用锁和 CAS。写完回答：每个原子操作为什么用这个内存序？怎么避免伪共享？</p>',
      ans: () => `<p>思路：生产者只写 tail，消费者只写 head；双方只读对方的下标。写数据在前、发布下标在后（Release），读下标在前、读数据在后（Acquire）。两个下标各占一条缓存行。</p>${code('rust', `
use std::cell::UnsafeCell;
use std::mem::MaybeUninit;
use std::sync::atomic::{AtomicUsize, Ordering};

#[repr(align(64))] // 独占一条缓存行，避免伪共享
struct Pad(AtomicUsize);

pub struct Spsc<T, const N: usize> {
    buf: [UnsafeCell<MaybeUninit<T>>; N],
    head: Pad, // 只由消费者写
    tail: Pad, // 只由生产者写
}

// 调用方必须保证只有一个生产者线程、一个消费者线程
unsafe impl<T: Send, const N: usize> Sync for Spsc<T, N> {}

impl<T, const N: usize> Spsc<T, N> {
    pub fn new() -> Self {
        assert!(N.is_power_of_two());
        Self {
            buf: std::array::from_fn(|_| UnsafeCell::new(MaybeUninit::uninit())),
            head: Pad(AtomicUsize::new(0)),
            tail: Pad(AtomicUsize::new(0)),
        }
    }

    pub fn push(&self, v: T) -> Result<(), T> {
        let tail = self.tail.0.load(Ordering::Relaxed); // 自己的下标
        let head = self.head.0.load(Ordering::Acquire); // 看到消费者已读完的槽位
        if tail.wrapping_sub(head) == N {
            return Err(v); // 满
        }
        unsafe { (*self.buf[tail & (N - 1)].get()).write(v) };
        self.tail.0.store(tail.wrapping_add(1), Ordering::Release); // 先写数据，再发布
        Ok(())
    }

    pub fn pop(&self) -> Option<T> {
        let head = self.head.0.load(Ordering::Relaxed);
        let tail = self.tail.0.load(Ordering::Acquire); // 之后读到的数据一定已写完
        if head == tail {
            return None; // 空
        }
        let v = unsafe { (*self.buf[head & (N - 1)].get()).assume_init_read() };
        self.head.0.store(head.wrapping_add(1), Ordering::Release); // 归还槽位
        Some(v)
    }
}
`)}<p>为什么这样排内存序：生产者的 Release store 和消费者的 Acquire load 配对，保证消费者看到新 tail 时，槽位里的数据一定可见；反方向同理，保证生产者覆盖槽位前，消费者已经把旧值读走。读自己的下标用 Relaxed 即可，因为只有自己写它。</p><p>还缺什么（面试时主动说出来加分）：没有实现 Drop，队列销毁时残留元素会泄漏；单生产者单消费者的约束最好用类型系统保证，例如拆成 Producer 和 Consumer 两个句柄；可以各自缓存一份对方的下标，只在看起来满或空时才重新读，减少缓存行争用。</p>`,
      rubric: ['正确性：满和空判断正确，下标回绕不出错，容量是 2 的幂。', '内存序：说清 Release / Acquire 配对保护的是什么；不能全部 Relaxed，也不必全部 SeqCst。', '伪共享：head 和 tail 分开对齐到缓存行，并能解释原因。', '工程意识：提到 Drop、单生产者单消费者约束、对方下标缓存，以及在 ARM 上测试的必要性。'] },
  ],
  proj: {
    best: [
      ['价格时间优先撮合引擎 + 确定性回放测试', '你能写出正确的订单簿，并理解“同输入同输出”是撮合的生命线', ['m09-5', 'm15-2']],
      ['迷你 CEX 端到端：下单冻结 → 撮合 → 结算 → 行情推送', '你知道撮合在整条链路里的边界：不碰钱、只出事件、下游按 seq 去重', ['m09-11', 'm09-12']],
      ['低延迟压测报告：SPSC 队列、绑核、对象池前后的 P99 / P999 对比', '你会量化延迟，而不是只会说“很快”', ['m09-10']],
      ['强平价计算器 + ADL 排序模拟', '你懂永续合约的风险链路，能接合约组的活', ['m11-7', 'm11-9']],
    ],
    resume: '<ul><li>用 Rust 实现单交易对内存撮合引擎（价格时间优先，支持 GTC / IOC / FOK / Post-only 与 STP）；输入日志 + 每 100 万条快照恢复，200 万条命令回放两次输出逐字节一致；单核压测 50 万命令/秒，P99 18 微秒、P999 45 微秒（本机 8 核笔记本，数字以你自己的实测为准）。</li><li>为迷你 CEX 设计“冻结 → 撮合 → 结算”链路：结算按 trade_id 幂等、outbox 发回报；加入“终态订单冻结为 0”和“成交数 = 结算数”两条不变量巡检，在压测中发现并修复 IOC 剩余未解冻的 bug。</li></ul>',
    avoid: [
      '写“精通高并发、低延迟”却没有一个延迟数字，或只写平均延迟。',
      '把开源撮合项目原样放进作品集，面试一问细节答不上来。',
      '延迟数字不注明测量方法（端到端还是引擎内部、什么机器、什么负载），面试官会直接认为不可信。',
      '项目里价格和金额用 float / double，面试官看到代码就会扣分。',
      '堆砌技术名词（Disruptor、DPDK、FPGA），但项目里一个都没用过。',
    ]
  },
  mock: { scene: '技术一面 · 60 分钟 · 撮合组', turns: [
    ['面', '先说说你会怎么设计一个订单簿，不用写代码。'],
    ['差', '用一个数组存所有订单，来了新单就排序，然后从头找能成交的。', '没有区分买卖两侧和价格档位，每次排序 O(n log n)，撤单也要扫描。说明没想过撮合的热路径。'],
    ['好', '买卖各一棵按价格排序的树，买侧取最大、卖侧取最小；每个价格档内一个 FIFO 双向链表保证时间优先；再加一个订单号到链表节点的哈希表，撤单 O(1)。价格和数量用整数 tick 和 lot。', '先讲规则约束再选结构，主动覆盖撤单和精度两个常见追问。'],
    ['面', '撤单量是下单量的十倍以上，你这个结构哪里会成为瓶颈？'],
    ['好', '撤单本身 O(1)，但档位被撤空要从树里删档，是 O(log 档位数)，还会有分配和释放。热门交易对价格集中，可以换成按 tick 下标的数组，删档 O(1)；节点用对象池预分配，避免热路径分配内存。代价是数组要预留价格范围，tick 很细的交易对不适合。', '能指出真正的热点并给出取舍，而不是重复“已经 O(1) 了”。'],
    ['面', '好，那 FOK 怎么处理？'],
    ['差', '先照常撮合，最后发现没成交完就把成交都回滚。', '撮合输出的成交已经发给下游，回滚会让结算和行情都出错；而且被吃掉的 Maker 失去了队列位置。'],
    ['好', '成交前先预扫描：沿对手方从最优价往下累加能成交的数量，够了才真正撮合，不够直接拒绝。每个档位维护一个总量，预扫描只需要遍历交叉的档位。还要注意 STP：会被自成交防护撤掉的同用户挂单不能算进可成交量。', '知道“成交前判断”，还提到了档位总量和 STP 的交互，细节到位。'],
    ['面', '假设撮合进程挂了，重启后怎么恢复？恢复期间下单怎么办？'],
    ['差', '订单都在 Redis 里存着，重启后从 Redis 读回来就行。', '每次撮合都写 Redis 会拖慢热路径；而且读回的状态和下游已收到的成交是否一致，无法证明。'],
    ['好', '输入先定序写入持久日志，撮合只是消费者。定期做快照，记录截至的输入 seq。重启时加载快照，从 seq + 1 重放到最新，输出带 seq，下游按 seq 去重。恢复期间订单服务继续收单写日志，撮合追上后自然处理；如果要求不接单，就把交易对切到“只撤不下”状态。生产上一般有热备，备机消费同一份日志，切换前确认它的 seq 不落后，并用租约防止两个主同时输出。', '讲清确定性、去重、恢复期间的业务状态和脑裂，覆盖了二面会深挖的点。'],
    ['面', '你简历上写 P99 18 微秒，怎么测的？'],
    ['好', '在引擎线程里给每条命令打进出时间戳，用 HdrHistogram 统计；负载是回放一份 200 万条的真实形态日志，撤单比例 80%。这是引擎内部延迟，不含网络和网关。8 核笔记本，撮合线程绑核。', '说清测量位置、负载、机器和口径，面试官会信这个数字。'],
  ] },
  ask: [
    '撮合是自研还是基于开源改的？用什么语言？——判断你入职后是写核心还是做外围。',
    '一个热门交易对峰值多少命令每秒？当前 P99 是多少，瓶颈在哪？——看团队是否真的量化性能。',
    '主备切换上次演练是什么时候？有没有发生过脑裂或回放不一致？——看高可用是否真落地。',
    '发布流程是什么样的？交易时段能不能发布，有没有回放门禁？——看工程成熟度和你的值班压力。',
    '这个岗位要不要轮值 on-call？撮合出事时谁拍板暂停交易对？——了解职责边界。',
    '团队现在最想解决的技术问题是什么？——了解你入职后的第一个项目。',
  ],
  red: [
    '说“撮合引擎已经很成熟，主要做需求”，却答不出延迟和吞吐数字：可能是外包或白标系统，岗位技术含量低。',
    '无法说明公司主体、持牌情况和发薪主体，或者要求用个人钱包收 USDT 工资且无合同。',
    '“试用期先做个真实交易系统模块”当面试作业、要求几周工作量：可能在白嫖开发。',
    '面试中要求你在自己的设备上运行对方给的程序或“测试脚本”，或者让你连接钱包签名：典型求职诈骗手法，常用于植入木马或盗币。',
    '团队对暂停交易、回滚、事故复盘没有明确流程，“出了事大家一起顶”：意味着高压且风险由个人承担。',
  ],
  check: [
    '能在 30 分钟内不看资料写出订单簿和撮合循环，并通过“3 张卖单 + 1 张买单”的验收用例。',
    '能说出 GTC、IOC、FOK、Post-only 的区别，以及 FOK 为什么要预扫描。',
    '能讲清撮合单线程的原因，以及快照 + 日志重放的恢复流程。',
    '能说出主备切换前必须确认的两件事：备机 seq 不落后、旧主已失去租约。',
    '能列出至少 4 个破坏确定性的来源。',
    '能写出 SPSC 队列并解释 Release / Acquire 配对。',
    '能给出 3 个延迟抖动的根因和对应排查工具。',
    '能现场算出逐仓多头和空头的强平价、破产价。',
    '能画出“快照 + 增量”行情同步时序，说出序列号缺口怎么处理。',
    '能用一个带测量口径的数字介绍自己的作品。',
  ],
  sources: [
    ['OKX：Staff / Senior Staff Software Engineer, Matching Engine', 'https://job-boards.greenhouse.io/okx/jobs/6543530003'],
    ['Kraken：Senior Software Engineer - C++ - Trading Technologies（已关闭）', 'https://www.workingnomads.com/jobs/senior-software-engineer-c-trading-technologies-kraken-1698770'],
    ['V2EX：资深后端开发工程师（Rust 交易系统方向）', 'https://www.v2ex.com/t/1160883'],
    ['techinterview.org：The limit order book question every trading interview reaches', 'https://www.techinterview.org/post/3233477310/limit-order-book-matching-engine-interview/'],
    ['Glassdoor：OKX（OKG）面试评价', 'https://www.glassdoor.com/Interview/OKG-Interview-E2442097-RVW98566966.htm'],
    ['Glassdoor：Binance 后端面试评价', 'https://www.glassdoor.co.uk/Interview/Binance-Backend-Developer-Interview-Questions-EI_IE1816824.0,7_KO8,25.htm'],
    ['Coinbase：How Coinbase interviews for engineering roles', 'https://www.coinbase.com/blog/how-coinbase-interviews-for-engineering-roles'],
  ]
});
})();
