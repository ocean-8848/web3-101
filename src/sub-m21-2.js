/* ---------- M21 交易与量化（2/2）：M21.2 MEV 与区块构建工程师 ---------- */
(() => {
CUR = 'm21-2';
roleGuide({ id: 'm21-2', role: 'MEV 与区块构建工程师', nav: 'MEV 与区块构建工程师', title: 'M21.2 MEV 与区块构建工程师：面试指导', desc: '帮你准备搜索者（searcher）、区块构建者（builder）和 MEV 基础设施岗的面试：讲清 MEV 供应链与 slot 时序、现场算三明治和最优套利、设计构建者和套利机器人、排查 bundle 不上链；12 道高频题',
  jd: [
    ['生产级 Rust（部分团队 Go 或 C++），写过高性能、延迟敏感的网络服务', '问热路径分配、锁竞争、async 运行时调优、火焰图；常让你现场用 Rust 写一段 AMM 数学或状态处理代码', '一个 Rust 写的套利或模拟工具，附“收到区块 → 模拟 → 签名 → 发送”每一段的 P50 / P99 延迟'],
    ['深入理解 PBS、MEV-Boost、中继生态和时机博弈（timing games）', '让你画一个 12 秒 slot 的时序：构建者何时开始出价、提议者何时取报价、中继何时公开区块；追问 ePBS（EIP-7732）会改变什么', '一页自己画的 slot 时序图，能对着它讲清每一方的收益和信任假设（<a href="#m04-7">M04.7</a>）'],
    ['熟悉 EVM 执行、Gas 计量和状态访问模式', '问怎么在本地用 revm 一类的执行器模拟、怎么判断两个 bundle 冲突、为什么模拟成功上链却回滚', '“bundle 合并器”小作品：记录每个 bundle 的读写集合，冲突时重新模拟（本篇实操题 2）'],
    ['理解 MEV 策略：原子套利、清算、三明治、尾随（backrun）、JIT', '现场算三明治的毛利、两池套利的最优投入量；问清算机器人的利润要扣掉什么', '本篇实操题 1 的最优投入量计算，加一份“机会数、上链率、实际利润”的回测记录'],
    ['了解交易池行为、交易传播和私有订单流（orderflow）', '问私有 RPC、订单流拍卖（OFA）、回扣怎么分；构建者靠什么拿到独家订单流', '能讲清 Flashbots Protect、MEV-Share 和 MEV Blocker 的区别，并说出各自的信任假设'],
    ['运营安全敏感的生产服务：监控、测试、发布、on-call', '场景排障：bundle 本地有利润却连续几小时不上链；构建者赢块率突然下降', '一个监控看板：上链率、出价占利润比、模拟失败率、节点落后区块数'],
    ['Solana 方向：Jito、Yellowstone gRPC、优先费与计算单元（CU）', '问 Solana 和以太坊 MEV 的差别、Jito bundle 怎么发、为什么没有公开交易池', '在 Solana 上跑通一个 Jito bundle 的发送与状态查询（<a href="#m06-8">M06.8</a>）'],
    ['研究工程岗：用 SQL / ClickHouse 做 MEV 分类与归因', '给一批区块数据，让你识别三明治和尾随、算出谁赚走了多少', '一个 Dune 查询：识别某个池子一周内的三明治，统计受害者损失（<a href="#m12-4">M12.4</a>）'],
  ],
  titles: [
    { id: 'builder', n: '区块构建与 MEV 基础设施工程师', en: 'Block Builder Engineer', alias: ['MEV Infrastructure Engineer', 'Senior/Staff Backend Engineer – MEV Infra', 'Rust Engineer (MEV / Block Building)', '区块构建工程师', 'MEV 基础设施工程师'],
      who: '给构建者、中继或验证者侧 MEV 服务写和运维 Rust / C++ 后端，产出更快的出块管线、更高的赢块率和可信的监控数字。',
      week: ['看上周赢块率、出价占利润比和各中继提交延迟，找出掉点的 slot。', '改一处热路径：bundle 合并、状态模拟或区块提交，改前改后各测一次 P99。', '修一个线上问题：panic、丢消息或节点落后，补上能复现它的测试。', '设计或分析一组线上 A/B 实验，例如新的排序算法或出价策略。', '跟进 reth / revm 升级和硬分叉，确认构建者在新规则下照常出块。'],
      not: '不靠自己的策略赚钱，那是搜索者；这里收别人的 bundle 和订单流，拼成价值最高的区块。不维护公链客户端本身，那是 <a href="#m24-1">M24.1</a> 公链核心工程师，但常要读改 reth、geth 代码。不管普通 RPC 节点集群，那是 <a href="#m24-4">M24.4</a> 节点与 RPC 基础设施。招聘标题常写成泛泛的 “Rust Engineer” 或 “Backend Engineer”，要看职责里有没有 block building、relay、orderflow。',
      duties: [
        ['Adaptiq（为 Eureka Labs 招）：构建和维护以太坊主网区块构建系统，接收订单流和交易 bundle，管理向中继的提交路径', '维护订单流接入、bundle 去重与合并、区块封装、多中继提交这几段管线；每段打点，盯 slot 内各阶段耗时', '画一个 12 秒 slot 里构建者从收交易到中继提交的时序；问两个 bundle 冲突时怎么取舍', '本篇实操题 2 的 bundle 合并器；一张自己画的 slot 时序图（<a href="#m04-7">M04.7</a>）'],
        ['Sigma Prime：用 Rust 改进 MEV 系统、区块构建、交易流和延迟敏感服务；会用火焰图、调 async 运行时、分配器和锁竞争', '对热路径做火焰图，减少分配和锁；把模拟从串行改成按读写集合并行', '现场读一段 Rust 异步代码找性能问题；问 tokio 任务阻塞、Arc 与锁的取舍', '一份 Rust 性能优化记录：改了什么、P50 / P99 前后对比、用什么工具测的'],
        ['aPriori：在 Monad 上做贯穿交易生命周期的 MEV 基础设施，涵盖区块构建、交易排序、验证者客户端集成、中继通信和区块传播', '把构建者接到验证者客户端和中继；在对抗性网络条件下压延迟、保可用', '设计题：新链上从零做一套 MEV 基础设施，验证者、构建者、中继各放在哪；追问单点故障', '一份设计文档：模块图、信任假设、故障时的降级方案'],
        ['Sigma Prime、Adaptiq：熟悉 EVM 执行、Gas 计量、状态访问，懂 PBS、中继、私有订单流和构建者激励', '用 revm 在最新状态上模拟每个 bundle；记录读写集合；判断哪些订单流值得给回扣', '问为什么本地模拟成功、上链却回滚；问构建者市场为什么集中、独家订单流从哪来', '能对着 <a href="#m04-7">M04.7</a> 讲清 MEV-Boost 和 ePBS（EIP-7732）各方收益'],
        ['Adaptiq：做 Grafana、Prometheus、Loki、SQL 看板并保证指标准确；修 panic、丢消息和延迟回归，补自动化测试', '维护赢块率、出价、模拟失败率看板；每次延迟回归都写复盘和回归测试', '场景题：赢块率一夜从 8% 掉到 3%，你先看哪几个指标', '一个看板截图加一份排障复盘（参考 <a href="#m04-6">M04.6</a> 的监控写法）'],
      ],
      lv: ['初级 / 中级（Adaptiq 要 2–4 年工程经验，其中 2 年以上 EVM）：Rust 或愿意转 Rust，并发代码基本功，SQL 和 Python，能讲清 PBS 流程，能写带测试的修复。', '资深 / Staff（aPriori 要 4–10 年后端）：多考整套 MEV 基础设施设计、低延迟网络、对抗环境下的可用性、技术决策和带项目。实盘构建者或搜索者经验是硬门槛。'],
      must: ['从中继发来 getHeader 到提议者签名，构建者在这个 slot 里还能做哪几件事来提高出价？每一件的风险是什么？', '你的 bundle 合并器里两个 bundle 读写同一个池子，怎么判断冲突、怎么重新排序，代价各是多少？', '构建者的赢块率下降，但出价没变。你按什么顺序查：订单流、模拟、提交延迟还是中继？'],
      study: ['m04-7', 'm04-2', 'm04-14', 'm04-6'],
      src: [['Adaptiq（Eureka Labs）· Block-Builder Engineer', 'https://freehire.me/jobs/software-engineer-blockchain-adaptiq-xjtcgveu', '2026-08'], ['Sigma Prime · Rust Engineer（MEV 与区块构建）', 'https://builtin.com/job/rust-engineer/9244223', '2026-06'], ['aPriori · Senior/Staff Backend Engineer – MEV Infra', 'https://builtin.com/job/senior-staff-backend-engineer-mev-infra/7367973', '2026-10']] },
    { id: 'solver', n: 'Solver 工程师（意图与路由结算）', en: 'Software Engineer, Solvers', alias: ['Solver Engineer', 'Senior Software Engineer (Solvers)', 'Senior Software Engineer – Trading Solver', 'Smart Order Router Engineer', '路由引擎工程师'],
      who: '给意图协议或聚合器写报价、路由和结算引擎，产出能在 solver 竞赛里赢单并稳定成交的系统。',
      week: ['看各 solver 竞赛的胜率和亏损单，挑出报价偏高或成交失败的订单逐笔复盘。', '接入一个新流动性来源：DEX 池、RFQ 做市商或新链。', '改报价或路由算法，例如多跳拆单、Gas 估算、出价策略，先回放历史订单再上线。', '压测报价服务的尾延迟，查 p99 慢在路由计算还是取池子状态。', '跟研究或协议方讨论竞赛规则和激励变化，评估对自家利润的影响。'],
      not: '不做纯链上套利，那是搜索者：solver 先拿到用户订单，再去找最好的成交路径。不写协议合约本身，那是 <a href="#m20-1">M20.1</a> 合约工程师；不做跨链消息协议，那是 <a href="#m24-3">M24.3</a> 跨链工程师。和 <a href="#m20-4">M20.4</a> DeFi 后端最容易混：普通聚合器后端求“报价对”，solver 还要在拍卖里出价、承担成交失败和库存风险。和 <a href="#m21-1">M21.1</a> 做市的区别是：做市挂双边报价，solver 逐单竞价。',
      duties: [
        ['Defuse Labs（NEAR Intents）：设计和构建 solver 框架，包括竞赛逻辑、报价聚合和执行流程，保证跨链低延迟高吞吐', '写 solver 主循环：收意图、并行向多个来源询价、选最优、签名提交、跟踪成交；失败单自动回退或退款', '设计题：一个跨链 swap 意图从收到到成交，solver 怎么报价、怎么对冲、哪一步会亏钱', '在 <a href="#m10-4">M10.4</a> 和 <a href="#m06-13">M06.13</a> 的基础上，写一个能对 UniswapX 或 CoW 订单出价的小 solver，附胜率记录'],
        ['Space Executive 客户（交易 solver 团队）：构建竞争执行跨链交易的 solver 系统，开发执行策略、定价逻辑和报价聚合', '维护定价模型：池子价格、Gas、跨链成本、库存成本合成一个报价；按订单大小调整报价', '现场算一笔订单经两个池子拆单的最优比例；问报价时 Gas 和滑点怎么算进去', '<a href="#m15-3">M15.3</a> 拆单路由作业的扩展版：加上 Gas 成本后最优拆单变了多少'],
        ['deCircle（为 Dewiz 招）：研究 CowSwap、UniswapX、1inch、Across 等意图协议，接入流动性来源，做出价和 Gas 优化，制定让 solver 引擎赢下竞赛的策略', '读各协议的竞赛规则和结算合约；按规则调出价，统计每个协议的胜率和单笔利润', '问 CoW 批量拍卖和 UniswapX 荷兰拍卖对 solver 有什么不同；什么时候宁可不出价', '一页对比表：三个意图协议的拍卖方式、结算时机、solver 要承担的风险'],
        ['1inch：负责智能路由（Pathfinder）的架构和性能，用 Go 和 Rust 降尾延迟，用图搜索和混合整数规划改进路由', '优化路由图搜索；把池子状态做成增量更新的内存结构；盯 p99 和每笔报价的计算成本', '系统设计：每秒上千次报价、p50 低于 100 毫秒的路由服务怎么设计缓存、批处理、超时', '<a href="#m10-7">M10.7</a>、<a href="#m10-8">M10.8</a> 聚合器后端作业，附压测报告和 p99 数字'],
      ],
      lv: ['初级 / 中级：AMM 数学和多跳路由，TypeScript、Go 或 Rust 写后端，能把一个流动性来源完整接进来并写测试。Defuse 要求 TypeScript，Rust 是加分项。', '资深 / 负责人（Defuse 要 7 年以上，1inch 要 5 年以上）：多考 solver 激励和拍卖机制、跨链库存与对冲、低延迟高并发系统设计，以及做重大架构决策。'],
      must: ['UniswapX 的一笔荷兰拍卖订单，你的 solver 什么时候出手最划算？Gas、库存、对冲成本怎么算进去？', '你报价赢了单，结算时链上价格已经变了导致亏损。怎么在报价层面减少这种单？', '给你三个池子和一个 Gas 价格，写出一笔订单的最优拆单方法，并说明它在什么情况下不是全局最优。'],
      study: ['m10-4', 'm10-2', 'm06-13', 'm10-7'],
      src: [['Defuse Labs · Senior Software Engineer (Solvers)', 'https://freehire.me/jobs/senior-software-engineer-solvers-defuse-labs-yr7cfqwv', '2026-06'], ['Space Executive · Senior Software Engineer – Trading Solver', 'https://arc.dev/remote-jobs/j/space-executive-senior-software-engineer-200k-250k-base-blockchain-remote-mev-dexs-or-on-chain-execution-system-golang-or-rust-trading-solver-oh37smyao6', '2026-04'], ['deCircle（Dewiz）· Senior Web3 Backend Engineer', 'https://www.remoterocketship.com/company/decircle-io/jobs/senior-web3-backend-engineer-united-kingdom-remote/', '2026-05'], ['1inch · Senior Software Engineer, Smart Order Router', 'https://jobs.lever.co/1inch/6d94cd07-e9e6-4230-a107-25fe4f3a5c9b', '2026-11']] },
  ],
  rounds: [
    ['简历与 GitHub 初筛', '招聘方或技术负责人看材料，常附 20–30 分钟电话', '有没有真实跑过机器人或构建者；开源贡献（如 rbuilder、reth、mev-boost 相关项目）；Rust 代码质量', '简历只写“熟悉 MEV”，没有代码、链上地址或任何可以验证的数字'],
    ['技术面：在线编码', '视频 + 共享编辑器 60 分钟，多用 Rust', '一道算法或数据处理题 + 一段 AMM 数学（恒定乘积输出、三明治、最优投入量）', '用浮点算链上金额；忘了 0.3% 手续费；不会估算整数溢出范围'],
    ['带回家作业或付费试工（常见做法）', '几小时到几天不等：写一个小型套利模拟器、bundle 合并器，或分析一批区块数据', '代码能不能跑、有没有测试、结论是否用独立数据核对过', '只交代码不交说明；数字不核对就下结论（研究岗 JD 明确要求“数字看着不对就拿独立来源核对”）'],
    ['系统设计与领域深挖', '60–90 分钟', '设计构建者或原子套利机器人；slot 时序与出价策略；状态一致性与重组；Solana 发送路径', '只讲“找价差、发交易”，不讲模拟、出价、冲突、失败路径和监控'],
    ['创始人 / 团队负责人面', '30–60 分钟', '自主性、保密意识、利益冲突、on-call 意愿；对 MEV 伦理和监管风险的看法', '对“自营搜索者和构建者是同一家”这类利益冲突毫无概念；说不出自己项目里哪部分是自己做的'],
  ],
  roundsNote: '<p>这个岗位招人少、团队小（常见几人到几十人），公开面经很少。下面的流程是根据 JD 和相邻的加密做市公司面经整理的常见做法。例如 Glassdoor 上一位 Wintermute 候选人描述的流程是 HackerRank 在线测试、带回家编码、两轮技术面；第三方整理的 Wintermute 面试指南提到 DeFi 方向的领域面会问 MEV、Gas 和重组处理。小团队往往由技术负责人或创始人直接面，节奏快，也可能用付费试工代替多轮面试。门槛上有两种 JD：构建者和 MEV 基础设施岗多要求 3 年以上区块链或 MEV 经验；也有伦敦的 Rust 低延迟岗写明“不要求区块链或 MEV 经验”，看重低延迟和分布式系统功底。研究工程岗（如 Temporal）写明“不必当过搜索者”，但要能和从业者平等讨论排序、拍卖和提取。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '读懂 MEV 供应链：搜索者、构建者、中继、提议者；画出 12 秒 slot 时序图，能讲清盲签和中继的作用', ['m04-7', 'm04-3']],
      ['第 3–4 天', '恒定乘积数学：手算三明治、写最优套利投入量的二分和闭式解（本篇实操题 1），全部用整数', ['m05-2', 'm15-3', 'm06-5']],
      ['第 5–7 天', '套利机器人链路：订阅区块与池子事件、本地模拟、bundle 发送、合约里做利润检查；在测试网或分叉环境跑通一次', ['m10-2', 'm01-5', 'm04-6']],
      ['第 8–9 天', '构建者视角：bundle 合并、读写冲突、出价策略（本篇实操题 2）；私有订单流和 OFA', ['m04-7', 'm10-4']],
      ['第 10–11 天', '尾随、JIT、清算与 OEV：算清每种策略的利润要扣掉什么', ['m10-5', 'm05-3', 'm04-11']],
      ['第 12–14 天', 'Solana 与 Jito 的差异；按本页 12 题和模拟面试自问自答两遍，录音回听', ['m06-6', 'm06-8', 'm16-5']],
    ],
    w4: [
      ['第 1 周', 'EVM 与以太坊基础补齐：交易结构、Gas 与 EIP-1559、PoS 出块与 slot；MEV 供应链全貌', ['m02-1', 'm02-7', 'm08-7', 'm04-3', 'm04-7']],
      ['第 2 周', 'DEX 与借贷数学：AMM、集中流动性、路由、清算；完成实操题 1 和三明治模拟器', ['m05-2', 'm10-2', 'm10-5', 'm05-3', 'm15-3']],
      ['第 3 周', '工程：Rust 低延迟、自己节点的订阅、本地模拟；做一个能在分叉环境里跑的原子套利机器人，记录各段延迟', ['m06-5', 'm04-6', 'm01-5', 'm11-14']],
      ['第 4 周（前半）', '构建者与订单流：bundle 合并器（实操题 2）、私有 RPC、OFA、OEV；Solana 与 Jito', ['m04-7', 'm10-4', 'm04-11', 'm06-8']],
      ['第 4 周（后半）', '整理作品 README、延迟和上链率数据；用 Dune 写一个三明治识别查询；按本页模拟面试过两遍', ['m12-4', 'm16-5']],
    ]
  },
  list: [
    /* ---------- MEV 供应链与区块构建 ---------- */
    { sub: 'MEV 供应链与区块构建', q: '讲清 PBS 和 MEV-Boost 的流程：搜索者、构建者、中继、提议者各做什么？提议者签名时能看到什么？', lv: '初', type: '八股',
      pts: ['搜索者：找 MEV 机会，把交易打成 bundle（必须按顺序原子执行的一组交易），连同出价发给构建者。', '构建者：合并公开交易池的交易和各家 bundle，拼出价值最高的区块，把区块和给提议者的报价交给中继。', '中继：校验区块有效、报价真实，只把区块头和报价给提议者；提议者签名后，中继公开完整区块。', '提议者：本 slot 出块的验证者，运行 MEV-Boost 向多个中继询价，选最高报价，对区块头盲签。盲签让提议者无法偷看并抄走构建者的排序。', '背景：MEV-Boost 是 Flashbots 开发的协议外中间件，2022 年合并后开始运行；公开研究估算 2023-10 到 2024-03 约 90% 的区块经由它产生。协议内 PBS（ePBS，EIP-7732）已定为 Glamsterdam 升级的共识层核心提案，截至 2026 年底尚未上主网，时间以官方为准。'],
      fu: ['中继拿到签名后不公开区块会怎样？（提议者错过这个 slot，所以中继是被双方信任的第三方。）', '所有中继都没响应时会怎样？（回退到本地构建，链不会停。）', 'ePBS 上线后，中继还有存在的必要吗？'],
      trap: '说“MEV-Boost 是以太坊协议的一部分”或“提议者能看到区块里的交易再决定”。它是验证者自愿运行的中间件，提议者签的是区块头。', ref: ['m04-7', 'm04-3'] },
    { sub: 'MEV 供应链与区块构建', q: '构建者之间怎么竞价？一个构建者靠什么赢得区块？为什么构建者市场高度集中？', lv: '高', type: '八股',
      pts: ['区块价值 = 交易的优先费 + bundle 直接付给构建者的钱（常见是交易里向 coinbase 转账）。构建者的报价 = 区块价值 − 自己留的利润，通过区块末尾一笔转账付给提议者的收款地址，中继负责核对。', '拍卖在 slot 内持续进行：新交易和新 bundle 不断到来，构建者不断重建区块、提高报价，提议者在轮到自己时取最高报价。提议者等得越晚、报价越高，这就是时机博弈（timing games）。', '合并 bundle 时要按顺序模拟：两个 bundle 动同一个池子会冲突，后者可能失效或回滚，要剔除、重新模拟或换组合。', '赢的关键是独家订单流（钱包、私有 RPC、自营搜索者送来的交易）、合并算法和到中继的延迟。没有独家订单流，构建者只能和别人拼同一批公开交易，利润被竞价压到接近零。', '集中的后果：少数构建者产出大部分区块，可能被用来审查交易；这也是推动协议内 PBS、包含列表（FOCIL）和 TEE 构建（如 BuilderNet）的原因之一。'],
      fu: ['搜索者为什么常把大部分利润出价给构建者？', '构建者和搜索者是同一家时，有什么利益冲突？'],
      trap: '以为构建者“按 Gas 价格从高到低排交易”。构建者优化的是整块对提议者的报价，要处理 bundle 冲突和顺序依赖，是一个组合优化问题。', ref: 'm04-7' },
    { sub: 'MEV 供应链与区块构建', q: '设计一个以太坊区块构建者：接收公开交易、bundle 和私有订单流，在每个 slot 里持续出块并向多个中继提交。讲清模块、时序、正确性和监控。', lv: '高', type: '系统设计',
      pts: ['输入：自己的执行客户端（如基于 reth）提供交易池和最新父区块状态；RPC 接口接收 <code>eth_sendBundle</code> 和私有交易；每个订单记录来源、目标区块、可回滚的交易哈希和替换 ID（用于撤销或更新 bundle）。', '模拟：父区块一到，就在它的状态上并行模拟每个订单，记录 Gas、付给构建者的钱和读写集合；模拟结果按父区块哈希缓存，父区块变了全部作废。', '组块：多个线程用不同排序（按单位 Gas 出价、按总出价、随机扰动）贪心合并，冲突时在当前状态上重新模拟；区块末尾追加付给提议者的转账，金额 = 区块价值 − 自留利润。', '提交：slot 内每次得到更优的区块就签名并提交给多个中继；出价策略根据已观察到的竞争出价调整，越接近截止越激进；提交前自检 Gas 上限、blob 数量和付款交易，避免被中继拒收。', '运维与监控：赢块率、报价与真实区块价值的差、被中继拒收的原因、模拟失败率、父区块到第一次提交的延迟；私有订单流必须隔离存储和访问，防止泄露给自营搜索者。'],
      fu: ['父区块在 slot 内发生重组，正在组的块怎么办？', '一个 bundle 声明“只有当用户交易在它前面时才有效”，合并时怎么保证？', '中继拒收你的区块最常见的原因有哪些？'],
      trap: '把构建者设计成“收齐交易排一次序就提交”。构建是在一个 slot 内反复重建、反复出价的过程；只提交一次的构建者几乎赢不了块。', ref: ['m04-7', 'm04-6', 'm04-2'] },
    /* ---------- 攻击与防护 ---------- */
    { sub: '攻击与防护', q: '写一个函数模拟恒定乘积池上的三明治：池子 1,000 ETH / 3,000,000 USDC（不计手续费），用户用 30,000 USDC 买 ETH、滑点 1%，机器人前置 15,000 USDC。用户少拿多少，机器人毛利多少？', lv: '初', type: '手写代码',
      pts: ['核心函数：<code>const out = (rIn, rOut, dx) =&gt; rOut * dx / (rIn + dx);</code>每一步成交后更新两边储备。', '无攻击：用户得到 9.9010 ETH；最低接受量 = 9.9010 × 99% = 9.8020 ETH。', '机器人先买：15,000 USDC 换到 4.9751 ETH。用户再买：只得到 9.8032 ETH，仍 ≥ 9.8020，交易不失败。', '机器人卖回 4.9751 ETH，得到 15,299.24 USDC，毛利 299.24 USDC。用户少拿 0.0978 ETH，约 293 USDC。', '规律：机器人把前置金额推到让用户刚好不失败的边界，用户的滑点容忍度就是被拿走的上限。真实池子有 0.3% 手续费，还要扣 Gas 和给构建者的出价，利润更少。'],
      fu: ['怎么求机器人的最优前置金额？（用户输出随前置金额单调下降，可以二分查找满足最低接受量的最大值。）', '滑点改成 0.1%，这次攻击还划算吗？'],
      trap: '以为“交易没失败就没被夹”。被夹的交易通常都成功了，只是成交数量贴着最低接受量。', ref: ['m04-7', 'm05-2'] },
    { sub: '攻击与防护', q: '一家钱包要接入你们的防 MEV 服务，让用户少被夹。你会建议钱包的默认设置和后端怎么做？你们自己要保证什么？', lv: '初', type: '八股',
      pts: ['滑点：主流大池默认 0.1%–0.5%，超过 2% 弹窗二次确认（示例阈值）。滑点不是越小越好，太小正常波动就会失败，白付 Gas。', '最低输出和截止时间：amountOutMin 由服务端用链上实时报价算，不写死、不用缓存；deadline 设为当前时间加一两分钟。', '交易默认走私有 RPC 或订单流拍卖，不进公开交易池；能拿到尾随套利的回扣更好。大单用意图或批量拍卖（solver 竞争执行），或拆成 TWAP 小单，让每笔可夹的利润低于 Gas。', '服务方要保证：不泄露、不自己抢跑；交易发给足够多的构建者，否则上链慢；超时是否回退到公开池要让钱包可配置，并在文档里写清楚。', '监控：执行差额 = (报价数量 − 实际成交) ÷ 报价数量，按 bps 统计 P95，超阈值（如 30 bps，示例）告警，用来发现被夹或报价过期。'],
      fu: ['私有 RPC 超时后回退到公开池，怎么处理？', '意图交易就完全没有 MEV 吗？'],
      trap: '以为用了私有 RPC 就可以把滑点设大。私有通道要信任运营方，也可能回退到公开池；amountOutMin 是合约层唯一的硬保证。', ref: ['m04-7', 'm10-4'] },
    { sub: '攻击与防护', q: '私有交易通道和订单流拍卖（OFA）各是怎么工作的？用户、搜索者、构建者分别得到什么？', lv: '中', type: '八股',
      pts: ['私有交易通道：交易直接发给一个或几个构建者，不进入公开交易池，搜索者看不到，三明治做不成。代表有 Flashbots Protect、MEV Blocker。', '代价：要信任通道运营方不泄露、不自己抢跑；只有收到交易的构建者赢下区块时才能上链，覆盖的构建者少就慢；有的服务超时后会回退到公开池。', '订单流拍卖：通道把交易的部分信息给搜索者，只允许排在用户交易后面的尾随套利，不允许插在前面；搜索者竞价争这个尾随机会，大部分收益作为回扣返还用户。Flashbots 的 MEV-Share 和 MEV Blocker 都采用这种思路。', '各方所得：用户拿回扣、不被夹；搜索者赚剩下的套利利润；构建者拿到独家订单流，提高赢块概率。', '设计要点：披露多少信息是权衡，披露越多搜索者越能估价、回扣越高，但被利用的空间也越大。'],
      fu: ['为什么 OFA 只拍卖尾随、不拍卖前置？', '订单流卖给谁、钱给谁，会带来哪些利益冲突？'],
      trap: '说“走私有通道就完全没有 MEV 风险”。它挡住公开交易池里的三明治，但信任、回退和滑点设置的问题依然存在。', ref: ['m04-7', 'm10-4'] },
    /* ---------- MEV 策略 ---------- */
    { sub: 'MEV 策略', q: '什么是尾随（backrun）和 JIT 流动性？它们各自让谁赚、谁亏？', lv: '中', type: '八股',
      pts: ['尾随：一笔大额兑换把某个池子的价格推偏后，搜索者把套利交易排在它紧后面，把价格拉回和其他池一致。用户交易已经成交，不受影响，对市场是修复价格。', '尾随的竞争者很多，利润大部分通过出价交给构建者和提议者；在订单流拍卖里，这部分可以返还给被尾随的用户。', 'JIT：在集中流动性池里，搜索者在同一区块内大单之前加入极窄区间的大量流动性，大单成交后立刻撤出，分走大部分手续费。', '算一算（示例）：100 万 USDC 兑换，费率 0.3%，手续费 3,000。区间内原有被动流动性 100 万单位，JIT 加入 900 万单位，占 90%，分走 2,700，被动 LP 只拿 300。', 'JIT 对交易者大致中性甚至有利（流动性更深、滑点更小），亏的是被动 LP。JIT 自己也有风险：持仓比例随大单改变，还要付两笔 Gas 和构建者费用。'],
      fu: ['为什么 JIT 主要出现在 V3 这类集中流动性池里？', '尾随和三明治的后一笔交易有什么区别？'],
      trap: '把尾随说成“对用户有害”。有害的是插在用户前面的前置；只排在后面的尾随不改变用户的成交价。', ref: ['m10-5', 'm04-7'] },
    { sub: 'MEV 策略', q: '清算 MEV 是怎么产生的？清算机器人怎么做、利润怎么算？OEV 拍卖改变了什么？', lv: '中', type: '八股',
      pts: ['借贷仓位的健康因子跌破 1 就能被清算，清算人代还一部分债务、按折扣拿走抵押品，奖励常见 5%–10%。单次最多还多少由 close factor 决定，例如 Aave V3 默认 50%。', '清算往往由预言机价格更新触发：谁的清算交易紧跟在价格更新交易之后上链，谁拿走奖励。所以清算机器人要监控预言机更新，用 bundle 尾随它。', '利润（示例）：代还 2,500 USDC，奖励 5%，拿到价值约 2,625 的抵押品。净利 = 125 − 把抵押品换回 USDC 的滑点 − Gas − 给构建者的出价。资金可以用闪电贷，在同一笔交易里借、还、换、还。', '清算对协议是必要的：它防止坏账。问题在于奖励大部分被竞价流向构建者和提议者。', 'OEV 拍卖：让搜索者为“紧跟价格更新执行清算”的权利竞价，把大部分收入返还借贷协议。例如 Chainlink SVR 2024 年 12 月推出，2025 年起在 Aave 以太坊主网启用。'],
      fu: ['清算奖励设太高、太低各有什么问题？', '抵押品流动性很差时，清算机器人为什么可能不愿清算？'],
      trap: '只算清算奖励，不扣卖出抵押品的滑点和出价。竞争激烈时，大部分奖励都被出价拿走了。', ref: ['m04-11', 'm05-3', 'm04-7'] },
    { sub: 'MEV 策略', q: 'Solana 上的 MEV 和以太坊有什么不同？Jito 起什么作用？', lv: '中', type: '八股',
      pts: ['出块方式不同：Solana 的出块者（leader）按预先公布的轮换表依次出块，交易直接转发给当前和接下来的 leader，没有以太坊那样全网共享的公开交易池。', '没有 PBS 和中继那一套：以太坊是构建者竞价、提议者盲签；Solana 上 MEV 竞争主要围绕“谁先把交易送到 leader”和优先费，容易产生大量重复的垃圾交易。', 'Jito：绝大多数验证者运行 Jito 客户端。搜索者把最多 5 笔交易打成 bundle，加一笔付给 Jito 小费账户的交易，经 Jito Block Engine 发出；bundle 原子执行，失败就整体不上链、不付小费。', '发交易的工程要点：按实测计算单元（CU）设上限和优先费；用 SWQOS 通道或 Jito 发送，不依赖免费公共 RPC；blockhash 过期要换新的并提价重发。', '公开报道显示，Jito 在 2024 年 3 月停掉了它提供的交易池数据流服务，以减少三明治攻击；之后又推出 BAM（Block Assembly Marketplace），尝试用 TEE 做可验证的交易排序。'],
      fu: ['Solana 上的套利机器人怎么拿实时状态？（例如通过 Geyser 插件的 Yellowstone gRPC 流式订阅账户更新。）', '为什么 Solana 上“多发几遍”曾经是常见做法？'],
      trap: '把以太坊的 MEV-Boost 流程直接套到 Solana，说“Solana 也有构建者和中继”。两条链的出块机制不同，MEV 的竞争方式也不同。', ref: ['m06-8', 'm06-6'] },
    /* ---------- 工程实现 ---------- */
    { sub: '工程实现', q: '用 Rust 写 MEV 系统（搜索者或构建者），工程上要注意什么？', lv: '中', type: '八股',
      pts: ['热路径不分配内存：预先分配缓冲区、复用对象，避免每条消息都新建 String 或 Vec；Rust 没有 GC，但频繁分配仍会带来抖动。', '少锁、少线程切换：关键路径用单线程事件循环或无锁队列，把线程绑到固定 CPU 核；异步运行时（如 tokio）适合 IO，极致场景改用忙轮询。', '本地模拟代替远程调用：在内存里维护池子状态，用 Rust 实现的 EVM（如 revm）在本地模拟，而不是每次走 RPC 的 eth_call；行情和区块从自己的节点订阅。', '找热点：用 release 编译跑性能剖析，看火焰图定位分配和锁；机器部署靠近中继或构建者。'],
      fu: ['在 tokio 的异步任务里跑一段很重的模拟计算，会出什么问题？（占住工作线程，其他任务被饿住；改用专用线程或 spawn_blocking。）', '状态更新和模拟在不同线程，怎么保证用的是同一个区块的状态？'],
      trap: '以为“用 Rust 写就自然快”。语言只去掉了 GC 停顿；分配、锁、网络往返和远程 RPC 才是大头。', ref: ['m06-5', 'm11-14'] },
    { sub: '工程实现', q: '你的套利 bundle 本地模拟有利润，但连续几个小时一个都没上链。你怎么查？', lv: '高', type: '场景排障',
      pts: ['先看机会去哪了：在区块浏览器里查目标区块，这个机会是否被别人拿走、对方出价多少。被别人拿走说明出价或速度输了。', '查模拟状态：模拟用的是不是最新区块之后的状态；目标区块号是否已经过去；nonce 是否和链上一致；maxFeePerGas 是否低于下一块的 base fee。', '查出价：给构建者的出价（优先费或 coinbase 转账）是否太低；构建者会把 bundle 和其他交易合并，出价低就被挤掉或和别人的 bundle 冲突而被剔除。', '查发送面：是否只发给了一个构建者，而这个构建者很少赢块；是否发得太晚；有的构建者提供 bundle 状态查询接口，可以看是否收到、是否通过模拟。', '修：同时发给多个主流构建者；每个新区块重新模拟、重新出价；在合约里检查利润，不达标就回滚（bundle 回滚不上链也不付费）；监控上链率、出价占利润比和模拟到发送的延迟。'],
      fu: ['bundle 里一笔交易会回滚，构建者会怎么处理？', '为什么同一个机会，对手每次都只比你多出一点点价？'],
      trap: '只看自己的日志说“模拟是成功的”。模拟成功只说明在你那份状态上能执行；上不上链取决于出价、时机和你发给了谁。', ref: ['m04-7', 'm10-2'] },
    { sub: '工程实现', q: '设计一个以太坊上的 DEX 原子套利机器人：从发现机会到上链，讲清架构、一致性、故障处理和监控。', lv: '高', type: '系统设计',
      pts: ['数据层：订阅自己节点的新区块和池子事件（Sync、Swap），在内存里维护各池储备和集中流动性的 tick 状态；按区块号打版本，发现重组就回退重算。', '寻找机会：把代币和池子建成图，枚举两跳、三跳的环路，用边际价格筛出可能有利的环；用二分或三分查找求最优输入量（输出随输入是凹函数），扣掉 Gas 和出价后才算利润。', '模拟与执行：在本地 EVM 上按最新状态模拟整条路径；链上用自己的套利合约在一笔交易里完成所有兑换，最后检查余额增量不低于最小利润，否则回滚。', '发送：打成 bundle 发给多个构建者，出价按利润的一定比例；每个新区块失效旧 bundle、重新模拟。走 bundle 而不是公开交易池，回滚不上链、不花 Gas，也不会被别人抢跑。', '风险与监控：代币陷阱（转账收费、黑名单、无法卖出）用白名单和模拟实收数量防范；合约只允许自己的地址调用、资金留最小必要量。监控机会数、上链率、预期与实际利润、各段延迟、节点落后区块数，节点落后就停止发送。'],
      fu: ['多个机会动同一个池子，怎么组合成一个 bundle？', '套利合约被别人直接调用会怎样？怎么防？'],
      trap: '只讲“找价差、发交易”，用公开交易池发送、不在合约里做利润检查。这样会被抢跑，失败的交易还要付 Gas。', ref: ['m04-7', 'm10-2', 'm15-3'] },
  ],
  en: [
    { q: 'Walk me through how MEV-Boost works. What do the searcher, builder, relay and proposer each do, and what does the proposer actually see when it signs?', zh: '讲清 PBS 和 MEV-Boost 的流程：搜索者、构建者、中继、提议者各做什么？提议者签名时能看到什么？',
      pts: ['Searchers find MEV opportunities and send bundles, ordered transactions that must execute atomically, to builders along with a bid.', 'Builders merge public mempool transactions and bundles into the most valuable block, then send the block and a bid for the proposer to relays.', 'Relays check that the block is valid and the bid is real, then give the proposer only the header and the bid.', 'The proposer runs MEV-Boost, picks the highest bid and blind-signs the header, so it can’t copy the builder’s ordering; then the relay publishes the full block.', 'MEV-Boost is out-of-protocol middleware; enshrined PBS (ePBS, EIP-7732) is planned but not on mainnet yet.'],
      fu: 'What happens if the relay gets the signed header but never publishes the block?' },
    { q: 'Your arb bundles simulate as profitable, but none of them have landed for hours. How do you debug that?', zh: '你的套利 bundle 本地模拟有利润，但连续几个小时一个都没上链。你怎么查？',
      pts: ['First check where the opportunity went: look up the target block, see whether someone else captured it and how much they paid.', 'Then check the simulation state: latest block, target block not already past, nonce matches the chain, and maxFeePerGas above the next base fee.', 'Next check the bid: if my payment to the builder is too low, my bundle gets outbid or dropped when it conflicts with other bundles.', 'Then check delivery: am I sending to several top builders early enough, and do their bundle status APIs show it was received and simulated?', 'Fix it by resimulating and rebidding every block, adding a min-profit check in the contract so bad bundles revert, and monitoring inclusion rate and latency.'],
      fu: 'Why does the competitor always seem to outbid you by just a tiny amount?' },
    { q: 'Design an Ethereum block builder that takes public transactions, bundles and private order flow, and keeps bidding to multiple relays during the slot.', zh: '设计一个以太坊区块构建者：接收公开交易、bundle 和私有订单流，在每个 slot 里持续出块并向多个中继提交。讲清模块、时序、正确性和监控。',
      pts: ['Inputs come from my own execution client for the mempool and parent state, plus an RPC that accepts <code>eth_sendBundle</code> and private transactions with replacement IDs.', 'When a new parent block arrives, I simulate every order in parallel on its state and cache the results keyed by parent hash.', 'I build blocks with several greedy orderings, resimulate on conflicts, and append a payment to the proposer equal to block value minus my margin.', 'Every time I find a better block during the slot, I sign it and submit to multiple relays, bidding more aggressively near the deadline.', 'I monitor win rate, relay rejections and latency, and isolate private order flow so it never leaks to an in-house searcher.'],
      fu: 'What do you do if the parent block gets reorged in the middle of the slot?' },
  ],
  hands: [
    { t: '手写：两个 V2 池之间原子套利的最优投入量（整数实现 + 闭式解核对）', time: '30 分钟',
      prompt: '<p>两个 Uniswap V2 式的 WETH/USDC 池子，手续费都是 0.3%：</p><ul><li>池 A：2,950,000 USDC / 1,000 WETH（价格约 2,950）。</li><li>池 B：3,050,000 USDC / 1,000 WETH（价格约 3,050）。</li></ul><p>策略：在 A 用 USDC 买 WETH，在 B 把 WETH 卖回 USDC。要求：</p><ul><li>用 Rust 写 <code>amount_out</code>，和链上 <code>getAmountOut</code> 的整数公式一致；USDC 6 位小数、WETH 18 位小数，全部用整数最小单位。</li><li>写 <code>best_input</code> 求利润最大的投入量和利润（不计 Gas 和出价）。</li><li>说明为什么可以二分，再用闭式解核对结果。</li></ul><p>面试里常先让你口头推导，再写代码。下面的参考解已用 rustc 编译运行。</p>',
      ans: () => `<p>思路：两跳复合后，拿回的 USDC 是投入量 dx 的凹函数，利润 = 拿回 − dx 先升后降。对“再多投一点还赚不赚”做二分，就能找到峰值。整数取整会让利润曲线出现锯齿，所以比较时用一个不太小的步长（这里 1 USDC）。</p>${code('rust', `
#[derive(Clone, Copy)]
struct Pool {
    r_usdc: u128,
    r_weth: u128,
}

const FEE_NUM: u128 = 997; // 0.3% 手续费
const FEE_DEN: u128 = 1000;

// 与 UniswapV2Library.getAmountOut 相同的整数公式（向下取整）
fn amount_out(amount_in: u128, r_in: u128, r_out: u128) -> u128 {
    if amount_in == 0 {
        return 0;
    }
    let x = amount_in * FEE_NUM;
    x * r_out / (r_in * FEE_DEN + x)
}

// 投入 dx USDC，走完两跳后拿回的 USDC 减去 dx；可能为负，用 i128
fn profit(a: Pool, b: Pool, dx: u128) -> i128 {
    let weth = amount_out(dx, a.r_usdc, a.r_weth);
    let back = amount_out(weth, b.r_weth, b.r_usdc);
    back as i128 - dx as i128
}

// 利润是凹函数：对“再多投 step 是否还赚”做二分
fn best_input(a: Pool, b: Pool, hi: u128) -> (u128, i128) {
    let step = 1_000_000; // 1 USDC，避开整数取整造成的锯齿
    let (mut lo, mut hi) = (0u128, hi);
    while hi - lo > step {
        let mid = lo + (hi - lo) / 2;
        if profit(a, b, mid + step) > profit(a, b, mid) {
            lo = mid; // 还在上坡
        } else {
            hi = mid;
        }
    }
    let p = profit(a, b, lo);
    if p > 0 { (lo, p) } else { (0, 0) }
}

// 闭式解核对：两跳复合后 out = ka*dx / (kb + kc*dx)，令导数等于 1
fn closed_form(a: Pool, b: Pool) -> f64 {
    let g = FEE_NUM as f64 / FEE_DEN as f64;
    let (r1, r2) = (a.r_usdc as f64, a.r_weth as f64);
    let (r3, r4) = (b.r_weth as f64, b.r_usdc as f64);
    let ka = g * g * r2 * r4;
    let kb = r1 * r3;
    let kc = g * r3 + g * g * r2;
    if ka <= kb {
        return 0.0; // 价差不够付两次手续费
    }
    ((ka * kb).sqrt() - kb) / kc
}

fn main() {
    let e18 = 1_000_000_000_000_000_000u128;
    let e6 = 1_000_000u128;
    let a = Pool { r_usdc: 2_950_000 * e6, r_weth: 1_000 * e18 };
    let b = Pool { r_usdc: 3_050_000 * e6, r_weth: 1_000 * e18 };
    let (dx, p) = best_input(a, b, 1_000_000 * e6);
    println!("二分：投入 {:.2} USDC，利润 {:.2} USDC", dx as f64 / 1e6, p as f64 / 1e6);
    println!("闭式解：投入 {:.2} USDC", closed_form(a, b) / 1e6);
}
`)}<p>运行结果：二分得到投入约 20,382.88 USDC、利润约 280.43 USDC；闭式解约 20,383.91 USDC，两者相差不到 1 个步长。再对照几个点：投入 10,000 利润约 208.15，投入 20,000 约 280.33，投入 40,000 只剩约 27.56。投多了，第二个池子的滑点会把利润吃光。</p><p>闭式解怎么来的：令 γ = 0.997，第一跳 y = γ·dx·r2 ÷ (r1 + γ·dx)，代入第二跳化简得 out = γ²·r2·r4·dx ÷ (r1·r3 + dx·(γ·r3 + γ²·r2))。对 out − dx 求导令其为 0，得 dx* = (√(ka·kb) − kb) ÷ kc。ka ≤ kb 说明价差不够付两次手续费，没有机会。</p><p>溢出估算（面试官常追问）：第一跳分子 dx × 997 × r_weth，dx 取 10<sup>12</sup>（100 万 USDC）时约 10<sup>36</sup>，小于 u128 上限约 3.4 × 10<sup>38</sup>。储备再大或代币精度更高就会溢出，生产代码用 U256。</p><p>还缺什么：真实利润要再扣 Gas 和给构建者的出价；V3 池子的输出不是这个公式，要按 tick 分段计算；三跳以上的环路通常只能数值搜索。</p>`,
      rubric: ['正确性：amount_out 和链上整数公式一致（先乘 997，向下取整），两跳顺序和储备方向不搞反。', '数学：说清利润是凹函数、为什么可以二分；能推出或至少能用闭式解核对。', '精度：全程整数最小单位；能估算 u128 的溢出边界，知道生产用 U256。', '工程意识：主动提到 Gas、出价、V3 分段、整数取整的锯齿和步长选择。'] },
    { t: '手写：构建者的 bundle 合并（读写冲突检测 + 多种排序取最优）', time: '30 分钟',
      prompt: '<p>每个 bundle 已在父区块状态上单独模拟过，得到 Gas、付给构建者的钱 Pay，以及读写过的存储槽集合。写 <code>Merge(bundles, gasLimit)</code>：</p><ul><li>按某种顺序贪心选入 bundle，不超过区块 Gas 上限。</li><li>和已选 bundle 有读写冲突（写-写、先写后读、先读后写）的跳过。</li><li>结果必须确定：同样的输入得到同样的输出。</li><li>验收用例：Gas 上限 600,000。arb1（200k Gas，出价 9,000,000，读写 poolA、poolB）；arb2（150k，8,000,000，读写 poolA、poolC）；liq1（400k，6,000,000，读 oracle、aave，写 aave、poolC）；swap（100k，500,000，读写 poolD）。</li></ul><p>写完回答：只按一种顺序贪心够不够？</p>',
      ans: () => `<p>思路：先写一个按给定排序贪心合并的函数，再用两种排序各跑一遍，取对提议者报价最高的结果。冲突判断基于模拟时记录的读写集合。比较“单位 Gas 出价”用交叉相乘，不用浮点；平局按 ID 排，保证确定。</p>${code('go', `
package main

import (
	"fmt"
	"sort"
)

// 一个 bundle 在父区块状态上单独模拟后的结果
type Bundle struct {
	ID     string
	Gas    uint64
	Pay    uint64          // 付给构建者的钱，单位 gwei
	Reads  map[string]bool // 读过的存储槽
	Writes map[string]bool // 写过的存储槽
}

// 写-写、先写后读、先读后写都算冲突
func conflicts(b *Bundle, written, read map[string]bool) bool {
	for k := range b.Writes {
		if written[k] || read[k] {
			return true
		}
	}
	for k := range b.Reads {
		if written[k] {
			return true
		}
	}
	return false
}

type Key func(a, b *Bundle) bool

func ByPayPerGas(a, b *Bundle) bool {
	l, r := a.Pay*b.Gas, b.Pay*a.Gas // 交叉相乘比较 Pay/Gas
	if l != r {
		return l > r
	}
	return a.ID < b.ID // 平局按 ID，保证确定
}

func ByPay(a, b *Bundle) bool {
	if a.Pay != b.Pay {
		return a.Pay > b.Pay
	}
	return a.ID < b.ID
}

func Merge(in []*Bundle, gasLimit uint64, key Key) (out []*Bundle, total uint64) {
	bs := append([]*Bundle(nil), in...)
	sort.SliceStable(bs, func(i, j int) bool { return key(bs[i], bs[j]) })
	written, read := map[string]bool{}, map[string]bool{}
	var used uint64
	for _, b := range bs {
		if used+b.Gas > gasLimit || conflicts(b, written, read) {
			continue // 生产构建者会在当前状态上重新模拟，而不是直接丢弃
		}
		out = append(out, b)
		used += b.Gas
		total += b.Pay
		for k := range b.Writes {
			written[k] = true
		}
		for k := range b.Reads {
			read[k] = true
		}
	}
	return out, total
}

// 同一批输入跑几种排序，取对提议者报价最高的那个
func Best(in []*Bundle, gasLimit uint64) ([]*Bundle, uint64) {
	var best []*Bundle
	var bestPay uint64
	for _, k := range []Key{ByPayPerGas, ByPay} {
		if out, t := Merge(in, gasLimit, k); t > bestPay {
			best, bestPay = out, t
		}
	}
	return best, bestPay
}

func set(ks ...string) map[string]bool {
	m := map[string]bool{}
	for _, k := range ks {
		m[k] = true
	}
	return m
}

func main() {
	in := []*Bundle{
		{ID: "arb1", Gas: 200_000, Pay: 9_000_000, Reads: set("poolA", "poolB"), Writes: set("poolA", "poolB")},
		{ID: "arb2", Gas: 150_000, Pay: 8_000_000, Reads: set("poolA", "poolC"), Writes: set("poolA", "poolC")},
		{ID: "liq1", Gas: 400_000, Pay: 6_000_000, Reads: set("oracle", "aave"), Writes: set("aave", "poolC")},
		{ID: "swap", Gas: 100_000, Pay: 500_000, Reads: set("poolD"), Writes: set("poolD")},
	}
	_, t1 := Merge(in, 600_000, ByPayPerGas)
	_, t2 := Merge(in, 600_000, ByPay)
	out, total := Best(in, 600_000)
	fmt.Println("按单位 Gas 出价:", t1, " 按总出价:", t2)
	for _, b := range out {
		fmt.Println("选中", b.ID, b.Gas, b.Pay)
	}
	fmt.Println("total", total)
}
`)}<p>运行结果：按单位 Gas 出价排序，先选 arb2（每单位 Gas 约 53），arb1 和 liq1 都和它冲突被跳过，再选 swap，合计 8,500,000；按总出价排序，选 arb1 和 liq1，正好用满 600,000 Gas，合计 15,000,000。所以只用一种贪心不够：这是带冲突约束的背包问题，没有简单的最优排序。</p><p>生产构建者的做法：多个线程用不同排序和随机扰动并行组块，取最高报价；冲突时不直接丢弃，而是在当前状态上重新模拟，后一个 bundle 可能仍然有效、只是利润变少；读写集合要细到存储槽，按合约粒度判断会误杀大量 bundle。</p><p>已知简化：没有处理 bundle 里“允许回滚的交易”、同一 nonce 的替换，也没有把公开交易池的普通交易一起排进来。</p>`,
      rubric: ['正确性：Gas 上限、三种冲突都判断到；验收用例能说出两种排序各自的结果。', '确定性：排序有平局规则，不依赖 map 遍历顺序决定选谁；比较出价不用浮点。', '算法认知：指出贪心的局限，能说出“多种排序取最优”和“冲突后重新模拟”。', '工程意识：提到读写集合的粒度、可回滚交易、模拟缓存随父区块失效。'] },
  ],
  proj: {
    best: [
      ['原子套利机器人（分叉环境或测试网）：订阅区块、本地模拟、合约内利润检查、bundle 发送', '你能把一个机会从发现做到上链，懂一致性和失败路径', ['m04-7', 'm10-2', 'm15-3']],
      ['bundle 合并器 + 简化构建者：读写冲突、多种排序、出价策略', '你理解构建者在优化什么，能接构建者或基础设施团队的活', ['m04-7', 'm04-6']],
      ['三明治与尾随识别：Dune 查询或自建索引，统计一周内的受害者损失和搜索者利润', '你会用数据验证结论，适合研究工程岗', ['m12-4', 'm05-2']],
      ['延迟分段报告：同一套利路径从收到区块到发出 bundle 的 P50 / P99，附优化前后对比', '你会量化延迟，而不是只说“很快”', ['m06-5', 'm11-14']],
    ],
    resume: '<ul><li>用 Rust（revm + 自建 reth 节点订阅）实现 DEX 原子套利机器人：两跳、三跳环路搜索，二分求最优投入量；套利合约内做利润检查，bundle 同时发给多个构建者。主网分叉回放 7 天历史区块，识别机会 3,000+ 个，模拟可盈利 400+ 个（数字以你自己的实测为准）。</li><li>收到新区块到发出 bundle 的端到端 P99 从 38 ms 降到 9 ms：去掉热路径上的 eth_call、预分配缓冲区、模拟线程绑核（本机 8 核，测量口径写在 README）。</li></ul>',
    avoid: [
      '写“精通 MEV”，却没有代码、链上地址、回放数据或任何可验证的数字。',
      '把开源 MEV 机器人模板原样放进作品集；面试一问最优投入量怎么算、为什么不走公开交易池就答不上来。',
      '作品里用浮点数算链上金额，或者忽略手续费、Gas 和出价，报出不可能的利润。',
      '在主网上公开部署三明治机器人当作品。这会伤害真实用户，很多团队会直接视为品行问题。',
      '只会以太坊或只会 Solana，却说“两条链的 MEV 都一样”。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · 构建者 / MEV 基础设施团队', turns: [
    ['面', '先热身。一个 slot 12 秒，从构建者的角度，讲讲这 12 秒里发生了什么。'],
    ['差', '构建者收集交易，按 Gas 价格排好序，打包成区块发给提议者，提议者签名上链。', '把构建当成“排一次序”，没提中继、盲签和持续出价，也没提 bundle。说明只停留在概念层面。'],
    ['好', '上一个区块到达后，我们就在它的状态上开始模拟交易和 bundle，持续重建区块、向多个中继提交报价，报价是区块价值减去自留利润，用区块末尾一笔转账付给提议者。轮到的提议者通过 MEV-Boost 向中继取最高报价的区块头，盲签后由中继公开完整区块。提议者可能故意晚一点取报价，因为越晚报价越高，这就是时机博弈。', '讲清了各方顺序、报价结构和盲签，还主动提到时机博弈。'],
    ['面', '你刚说“持续重建”。两个 bundle 都动同一个池子，你怎么处理？'],
    ['好', '模拟时记录每个 bundle 的读写集合，细到存储槽。合并时如果后一个和已选的有写-写或读写冲突，不直接丢，而是在当前状态上重新模拟：它可能还有效，只是利润变少；如果回滚了，又不在“允许回滚”的列表里，就剔除。', '知道冲突要重新模拟，粒度到存储槽，还提到允许回滚的交易。'],
    ['面', '那排序呢？按单位 Gas 出价从高到低贪心可以吗？'],
    ['差', '可以，按单位 Gas 出价排序就是最优的。', '忽略了冲突约束。有冲突时这是背包类问题，单一贪心可能选到一个高单价的小 bundle，挤掉两个总价值更高的大 bundle。'],
    ['好', '不够。有冲突和 Gas 上限时，单一排序可能很差。我会用几种排序并行组块：按单位 Gas 出价、按总出价、加随机扰动，取最高报价。我写过一个小例子，按单价贪心得到 850 万 gwei，按总价贪心得到 1,500 万。', '给出了做法，还用自己的实验数字佐证，可信度高。'],
    ['面', '假设上线后赢块率突然从 15% 掉到 3%，你先看什么？'],
    ['好', '先分清是我们变差了还是别人变强了。看我们的报价和赢家报价的差：如果报价差不多但还是输，查提交延迟和中继是否拒收；如果报价明显低，查订单流有没有掉，比如某个私有 RPC 的接入断了，或者模拟失败率突然上升，比如某个新合约让模拟器报错。同时看是不是父区块晚到导致我们起步慢。', '按“报价、延迟、订单流、模拟”分层排查，每一层都有对应的指标。'],
    ['面', '订单流断了你怎么第一时间知道？'],
    ['差', '用户会来反馈的。', '把监控交给用户，说明没有生产运维意识。'],
    ['好', '每个订单流来源单独统计每个 slot 的订单数，和过去同时段比，跌破阈值就告警；接入方有心跳；我们还会定期发测试交易走一遍完整链路。', '有分来源的指标、基线比较和主动探测，能落地。'],
    ['面', '最后一个问题：如果公司也运营自营搜索者，你怎么看私有订单流的隔离？'],
    ['好', '私有订单流必须和自营搜索者在系统和权限上隔离：存储加密、访问审计、搜索者团队拿不到原始交易。否则就是抢跑用户，法律和声誉风险都很大。我也会在入职前问清楚公司是怎么做的。', '直面利益冲突，给出了具体控制措施，态度清楚。'],
  ] },
  ask: [
    '团队主要做搜索者、构建者还是基础设施（中继、私有 RPC、订单流）？我入职后第一个项目是什么？——判断岗位真实内容。',
    '你们的订单流主要来自哪里？赢块率或上链率大概在什么水平？——看业务有没有护城河。',
    '公司同时运营自营交易和订单流服务吗？两者之间怎么隔离？——了解利益冲突和合规风险。',
    'ePBS 等协议变化会怎么影响你们的业务，团队有什么准备？——看团队对行业变化的判断。',
    'on-call 怎么排？出现亏损或策略事故时谁拍板停机？——了解职责边界和压力。',
    '薪酬里现金、代币和利润分成各占多少，分成怎么算？——MEV 团队常有利润分成，要问清口径。',
  ],
  red: [
    '要求你用自己的钱包和资金“先跑一下策略证明能力”，或者让你签名、授权对方的合约：可能是盗币或诈骗。',
    '面试中要求你在自己电脑上运行对方给的“机器人代码”或“测试脚本”：典型的求职诈骗手法，常用于植入木马盗取私钥。',
    '主要业务是在公开交易池里夹用户的三明治，却不愿谈合规和法律风险：岗位本身就有声誉和法律风险。',
    '说不清公司主体和发薪方式，只承诺“利润分成”而没有合同和底薪。',
    '带回家作业要求几周工作量、实际是在生产环境里跑的完整策略：可能在白嫖策略开发。',
  ],
  check: [
    '能在 5 分钟内画出 MEV-Boost 的流程，说清盲签、中继的作用和时机博弈。',
    '能手算三明治：给定储备、用户金额和滑点，算出用户损失和机器人毛利。',
    '能写出 V2 的 getAmountOut 整数公式，并求两池套利的最优投入量。',
    '能说出构建者合并 bundle 时的冲突类型，以及为什么单一贪心不够。',
    '能说出私有通道和 OFA 的区别，以及各自的信任假设。',
    '能算清清算机器人的净利要扣掉哪几项。',
    '能说出 Solana 和以太坊 MEV 的三点差别，以及 Jito bundle 的规则。',
    '能按“机会被谁拿走、模拟状态、出价、发送面”四步排查 bundle 不上链。',
    '能用一个带测量口径的数字介绍自己的作品（延迟、上链率或利润）。',
  ],
  sources: [
    ['Arad Tech：Block Builder / Ethereum Protocol Expert（特拉维夫）', 'https://careers-page.com/arad-tech-sourcing/job/93R95756'],
    ['Temporal：Senior MEV Research Engineer（纽约或远程）', 'https://web3.career/senior-mev-research-engineer-temporal/153616'],
    ['Sigma Prime：Rust Engineer（MEV 与区块构建方向，2026 年 6 月已下线）', 'https://builtin.com/job/rust-engineer/9244223'],
    ['Flashbots：Staff Software Engineer (Builder)（已关闭）', 'https://jobs.blueyard.com/companies/flashbots/jobs/40782125-staff-software-engineer-builder'],
    ['techinterview.org：Wintermute Interview Guide 2026', 'https://www.techinterview.org/companies/wintermute-interview-guide/'],
    ['Flashbots：rbuilder（Rust 写的开源 MEV-Boost 构建者）', 'https://github.com/flashbots/rbuilder'],
    ['ethereum.org：Glamsterdam 升级路线（ePBS 状态）', 'https://ethereum.org/roadmap/glamsterdam/'],
  ]
});
})();
