/* ---------- M20 DeFi 协议与 DApp（4/5）：M20.4 DeFi 后端工程师 ---------- */
(() => {
CUR = 'm20-4';
roleGuide({ id: 'm20-4', role: 'DeFi 后端工程师', nav: 'DeFi 后端工程师', title: 'M20.4 DeFi 后端工程师：面试指导', desc: '写可重放的索引器、讲清报价路由和清算机器人、排查交易回滚和余额对不上、用大整数复刻链上数学；14 道高频题',
  jd: [
    ['TypeScript / Node、Go、Rust 或 Python 之一，有生产后端经验（Morpho、Silo 偏 TypeScript，1inch、索引器岗偏 Go，Aave 部分岗位偏 Rust，Ethena、LFJ 用 Python）', '先考语言基本功：Go 问 goroutine、<code>context</code> 取消、<code>sync</code>、逃逸分析；TS 问事件循环和 <code>bigint</code>。再看你的代码里金额用什么类型', '一个用 <code>big.Int</code> 或 <code>bigint</code> 处理金额的服务，测试覆盖舍入和溢出边界'],
    ['构建索引器和数据管道：处理重组（reorg）、RPC 不稳定、数据一致性', '问重组怎么发现、回滚到哪、事件怎么去重；常见 take-home 就是“写一个能跑的索引器”', '一个可重放索引器：删库从头重跑，结果和增量跑出来的逐行一致，有重组测试'],
    ['懂 AMM、借贷、清算等 DeFi 机制', '现场手算 <code>getAmountOut</code>、健康因子、清算收益；问 LTV 和清算阈值的区别', '<a href="#m15-3">M15.3</a> 的拆单 Demo 跑通，加上一个清算收益计算函数和算例'],
    ['报价与路由、低延迟（1inch 的路由岗写明 p50 低于 100 ms、关注 p99 和每笔兑换成本）', '问多跳、拆单、净输出、状态新鲜度、缓存和模拟；追问 V3 为什么调 Quoter', '<a href="#m10-7">M10.7</a> / <a href="#m10-8">M10.8</a> 的聚合器后端，附报价 P95 延迟和模拟偏差数据'],
    ['自动化服务：清算、keeper、再平衡机器人（专做清算服务的岗位近一年很少，多并入协议后端或量化岗）', '设计清算机器人；问抢跑、私有通道、nonce 卡住、多实例重复发送', '在主网 fork 上跑通一次“闪电贷 → 清算 → 卖抵押品 → 还款”，有净利计算'],
    ['对外 API：给前端提供准确的金融数据、亚秒级响应，PostgreSQL、GraphQL（Morpho 的 JD 原话是 accurate, secure financial data）', '问 APY 口径、仓位余额怎么算、缓存和链上数据不一致怎么办', '一个仓位 / APY 接口，README 写清每个数字的口径、数据来源和更新延迟'],
    ['EVM 基础：Gas、ERC-20、事件、交易模拟', '问 <code>eth_call</code> 和 <code>eth_estimateGas</code> 的区别、state override、怎么解码 revert 原因', '服务里有一个 revert 解码器，能识别 <code>Error(string)</code>、<code>Panic(uint256)</code> 和自定义错误'],
  ],
  titles: [
    { id: 'routing', n: 'DEX 聚合交易与路由后端工程师', en: 'DEX Routing / Aggregator Backend Engineer', alias: ['Smart Order Router Engineer', 'EVM Routing Engineer', 'Web3 研发工程师（交易询价方向）', 'Senior Software Engineer, API Products', 'Senior / Staff Engineer, DEX Trading System', 'Cross-Chain Solver Engineer'],
      who: '给钱包、交易 App 和自家前端提供兑换报价和可执行交易，产出报价接口、路由算法、交易状态追踪和失败排查记录。',
      week: ['接一个新 DEX 或新链：写池子适配器和链下报价函数，在 fork 上和链上输出对拍。', '看路由质量看板：报价和实际成交的偏差、回滚率、p99 延迟，挑最差的几条路线做归因。', '查客户工单里的失败兑换和卡住的跨链转账，用日志、trace 和链上数据找根因。', '轮值 on-call：处理 RPC 降级、流量突增、某个流动性源报价异常。', '写或评审设计文档：新的 API（免 Gas、跨链）、新的拆单算法。'],
      not: '不写主体合约：聚合路由合约归合约工程师（<a href="#m20-1">M20.1</a>），本岗只做适配和调试。不做自营套利和抢跑，那是 MEV searcher（<a href="#m21-2">M21.2</a>）；不做交易所撮合（<a href="#m19-2">M19.2</a>）。Solver 岗和本岗最近：都要报价和路由，但 solver 还要拿自有资金竞价、管各链库存，面试多问竞价策略和垫资风险。',
      duties: [
        ['1inch：负责 Pathfinder（智能订单路由）的架构和性能，用 Go 和 Rust；p50 低于 100 ms，盯 p99 和每笔兑换的运行成本；用图搜索和混合整数规划（MILP）改进路由', '给热门交易对做火焰图和压测，找出 p99 的慢点（序列化、GC、锁）；把池子状态改成增量更新；在离线回放集上比较新旧算法的净输出', '问“1,000 RPS、50 核，怎么把 p99 从 400 ms 降下来”；问多跳和拆单的搜索空间怎么剪枝；考 Go 或 Rust 的内存和 GC', '<a href="#m10-8">M10.8</a> 的聚合器后端，附压测报告：RPS、p50、p99、每次报价的 CPU 时间'],
        ['Gate、香港某交易团队（V2EX）：接入新的 DEX 和 Launchpad，实现报价与执行逻辑；建路由质量验证机制，做线上归因；Gate 还要求接做市商 RFQ 报价', '每接一种池子（V3、V4 hooks、Curve、bonding curve），写链下报价函数，用 <code>eth_call</code> 和 state override 在固定区块对拍；对亏钱的路线逐条归因', '现场写一个池子的链下报价，并说明怎么证明它和合约逐位一致；追问 V3 跨 tick', '一组对拍测试：链下报价和 Quoter 在 100 个历史区块上误差为 0（<a href="#m15-3">M15.3</a>、<a href="#m10-2">M10.2</a>）'],
        ['OKX：做报价聚合、订单管理、交易编排和执行追踪；处理重试、重复请求、部分失败、掉单和链重组，和链上执行结果对账；Java', '给每笔兑换定义状态机（已报价、已签名、已广播、已确认、失败、被替换）；写补偿任务处理掉单和 nonce 卡住；每天对账一次后端记录和链上结果', '画一笔兑换从报价到确认的状态图；追问“广播后 RPC 超时，用户又点了一次”怎么办', '一份交易状态机和对账脚本说明（<a href="#m08-6">M08.6</a>、<a href="#m01-8">M01.8</a>）'],
        ['0x：维护 Swap、Gasless、Cross-Chain API，接新链和新桥；用日志、trace 和链上数据排查失败交易和卡住的转账；参加 on-call', '读客户工单，拿交易哈希跑 trace，解码 revert，分清是滑点、授权、余额还是桥的问题；写复盘并加监控', '给一笔回滚的兑换交易，让你讲排查步骤；问 calldata 结构、授权和 Permit2', '一份脱敏的失败交易排查记录，含 revert 解码和修复（本篇 minAmountOut 回滚题）'],
        ['LI.FI：写跨链 solver，监控并执行多链交易；管理各链流动性和再平衡；调“出价频率和中标率”的平衡', '监听意图订单，算能否在利润门槛内成交；在目标链先垫资成交，再等源链结算；某条链库存低于阈值就再平衡', '设计一个跨链 solver：怎么报价、怎么控制垫资风险、源链重组了怎么办', '<a href="#m10-4">M10.4</a> 的笔记，加一个只读回放器：用历史意图订单算你的报价能中几单'],
      ],
      lv: ['初级 / 中级（V2EX 岗要 2 年 Go，Gate 要 3 年 Go）：Go 并发、超时降级和缓存，DEX 定价公式，ABI 编解码、<code>eth_call</code>、Gas 估算，能独立接一个新 DEX。', '资深 / Staff（1inch 要 5 年以上，0x 要 7 年以上且 2 年 DeFi）：多考尾延迟和运行成本、路由算法（图搜索、MILP）、对外 API 设计和 on-call，以及跨链、Solana、solver 经验。'],
      must: ['你的链下 V3 报价和 Quoter 在 5% 的请求上差 1 wei 到几个最小单位。可能是什么原因？你怎么定位？', '报价服务 p50 正常，p99 很高，而且只在行情剧烈时出现。你先看哪些指标？可能的根因有哪些？', '用户拿到的报价是 1,000 USDC，成交只有 985，交易没有回滚。你怎么判断这是正常滑点、路由问题还是被夹？'],
      study: ['m10-2', 'm10-7', 'm10-8', 'm10-4', 'm15-3'],
      src: [['1inch · Senior Software Engineer, Smart Order Router', 'https://jobs.lever.co/1inch/6d94cd07-e9e6-4230-a107-25fe4f3a5c9b', '2026-11'], ['0x · Senior Software Engineer, API Products', 'https://jobs.ashbyhq.com/0x/8422810e-c792-4828-8af4-083078d0911d', '2026-10'], ['OKX · Senior / Staff Engineer, DEX Trading System', 'https://job-boards.greenhouse.io/okx/jobs/8034335003', '2026-10'], ['Gate · Web3 研发工程师（资深）— 交易询价方向', 'https://chainjobs.io/jobs/ab81665b8aef-web3/', '2026-09'], ['V2EX 香港团队 · EVM 交易路由工程师', 'https://www.v2ex.com/t/1242471', '2026-09'], ['LI.FI · Web3 Senior Backend Engineer - Cross-Chain Solver', 'https://web3.career/i/3gTO3MTM', '2026-12']] },
    { id: 'onchain-data', n: '链上数据开发工程师（索引器）', en: 'Onchain Data Engineer', alias: ['Blockchain Indexer Engineer', 'Backend Engineer, Blockchain Indexing', 'Senior/Staff Engineer, Onchain Data', 'DEX 行情后端工程师'],
      who: '把多条链的区块、日志和合约状态解析成干净的业务数据，产出索引器、DEX 池子与成交数据、行情和仓位 API。',
      week: ['接一条新链或一个新协议：节点接入、ABI 和事件解析、写入下游表。', '看数据质量监控：区块缺口、重组回滚次数、和链上 <code>eth_call</code> 抽样对账的差异。', '处理一次 RPC 限流或节点落后：切换供应商，补齐缺的区块。', '给前端或风控加字段、加接口，写清口径和延迟。', '碰到没有文档的合约，用交易 trace 和字节码搞清它的事件和成交归属。'],
      not: '不做 SQL 报表、看板和指标分析，也不维护 Spark、Flink 数据仓库，那是 <a href="#m22-1">M22.1</a> 的数据分析和数据工程；不运维节点，那是 <a href="#m24-4">M24.4</a>；不写交易路由。最容易混的是 M22.1：本岗用 Go、TS、Java 写实时解析服务，数据要逐条对得上链；数仓岗用 SQL、Spark 做离线分析。',
      duties: [
        ['香港某交易团队（V2EX）：接入新的 EVM 链和 Solana，完成节点接入、区块与日志采集、解析和下游打通；处理重组、节点异常、限流', '写采集器：按块拉日志，存块哈希做游标，<code>parentHash</code> 接不上就回滚；多个 RPC 轮换，限流时退避重试', '问重组怎么发现、回滚到哪；现场设计一个能断点续跑的采集器', '<a href="#m01-8">M01.8</a> 的可重放索引器，附重组测试'],
        ['同一团队：解析 AMM（V2/V3/V4）、bonding curve 和各种 fork，准确建模池子、费率、发行阶段和成交归属；缺 ABI 时从字节码和交易反推合约行为', '给每个 DEX 写解析器，把 Swap 事件变成“谁、哪个池、换了多少、价格多少”；遇到 fork 合约先比事件签名和字节码', '给一笔经过聚合器、跨三个池的交易，问成交记给谁、价格怎么算', '一个 DEX 成交解析器，带 20 笔真实交易和预期结果（<a href="#m05-2">M05.2</a>）'],
        ['OKX：做 40 多条链、几十万交易对的行情系统（K 线、成交流、自选、预警、筛选器），扛住 meme 币的流量突增；Java、MySQL、缓存和消息队列', '把成交流聚合成 K 线和 24 小时指标；新币上线时流量放大几十倍，做限流、分片和降级', '问突发流量下怎么保证 K 线不丢不重；考 MySQL 索引和事务、Java 并发', '一个从 Swap 事件算 K 线的小服务，附压测和乱序事件测试'],
        ['NodeMeta（经 Lifelancer 发布）：用 The Graph 或自建索引器处理 NFT、质押、市场和支付事件；处理重组、重复事件、链上链下一致性；PostgreSQL、Redis', '为每类事件建幂等表，唯一键用链 ID、交易哈希、<code>logIndex</code>；写 REST 接口和缓存失效逻辑', '问子图和自建索引器怎么选；同一个事件被处理两次会怎样', '同一份数据用子图和自建索引器各做一遍，README 对比延迟、成本、重放时间（<a href="#m04-10">M04.10</a>）'],
        ['Lunar Labs（Moonwell）：升级核心索引架构，统一多链数据接入和标准化，为新市场、金库和收益产品打底', '把每条链各写一套的采集代码合成一套；定统一数据模型，新市场上线只加配置', '问多链索引怎么给前端统一视图；迁移索引架构时怎么不停服', '一份索引迁移方案：双写、对账、切流量、回滚步骤'],
      ],
      lv: ['初级 / 中级（V2EX 岗要 2 年 Go）：事件和 ABI 解码，重组处理，至少一个 DEX 的数据模型，数据库、缓存、消息队列的生产用法。', '资深 / Staff（OKX 链上数据岗）：多考多链统一数据模型、多区域部署、数据准确性的度量和对账体系，以及用 AI 做数据质量检查和排查。'],
      must: ['你们某个池子的 24 小时成交量是 DEX Screener 的两倍。你会怎么查？', '新接一条链，RPC 的 <code>eth_getLogs</code> 偶尔少返回日志，而且不报错。你怎么发现？采集器怎么兜底？', '一个 Uniswap V4 池子挂了 hook，一笔交易里发出多个事件。你怎么把它解析成一笔成交，怎么验证解析对不对？'],
      study: ['m01-5', 'm01-7', 'm01-8', 'm04-10', 'm05-2'],
      src: [['V2EX 香港团队 · 链上数据开发工程师（Onchain Data Engineer）', 'https://www.v2ex.com/t/1242471', '2026-09'], ['OKX · Senior/Staff Engineer - Web3 - Onchain Data', 'https://job-boards.greenhouse.io/okx/jobs/7990958003', '2026-09'], ['OKX · Senior/Staff Engineer, Decentralize Exchange (DEX)', 'https://job-boards.greenhouse.io/okx/jobs/7611329003', '2026-01'], ['NodeMeta（Lifelancer）· Backend Engineer, Blockchain Indexing & Marketplace', 'https://himalayas.app/companies/lifelancer/jobs/backend-engineer-blockchain-indexing-marketplace', '2026-12'], ['Lunar Labs（Moonwell）· Backend Engineer', 'https://ats.rippling.com/lunarlabs/jobs/8602a489-1f28-4cfb-b985-7cecfa0efff9', '2026-12']] },
    { id: 'protocol-api', n: 'DeFi 协议后端工程师（数据 API）', en: 'Backend Engineer (DeFi Protocol)', alias: ['Staff Backend Engineer', 'DeFi Backend Engineer', 'Staff Backend Engineer, Vaults', 'Senior Backend Engineer', '协议后端开发'],
      who: '给协议自家的 App 和合作方提供仓位、利率、金库等金融数据和后台服务，产出数据 API、金库管理服务和数据管道。',
      week: ['和前端、产品一起拆一个新功能（新金库、新市场、新奖励），定接口和数据模型。', '查一张“页面上的 APY 和链上对不上”的工单，比对口径和缓存。', '优化一个慢查询或一条数据管道，把接口拉回亚秒级。', '和合约工程师对新合约的事件和状态，改索引和接口。', '写异步周报，轮值处理线上告警。'],
      not: '不写合约（<a href="#m20-1">M20.1</a>），但要读懂合约事件和状态；不做报价路由，那是本页第一张卡；不做风险参数研究和量化建模，那是策展和量化岗（Aave 单独招 Quant Strategist Engineer，见 <a href="#m05-11">M05.11</a>）。也常和全栈岗混：Morpho 同时招 Staff Fullstack 和 Staff Backend，后端岗只管 API 和数据管道。',
      duties: [
        ['Morpho：用 TypeScript、Node 开发后端，设计 REST、GraphQL API 和数据模型，给前端提供准确、安全的金融数据，亚秒级响应；运维基于 PostgreSQL 的数据管道', '维护消费端 API：仓位、市场、金库 APY 和历史；给慢接口加缓存和预计算表；写清每个数字的口径', '问 APY 口径、缓存和链上数据不一致怎么办；考 PostgreSQL 索引和慢查询', '一个仓位 / APY 接口，README 写清口径、数据源和延迟（<a href="#m16-3">M16.3</a>、本篇 ERC-4626 APY 题）'],
        ['Aave Labs：为协议和金库产品建后端，包括金库管理、策展、带约束的资金分配系统，高吞吐索引器和数据接入；Rust、PostgreSQL；把量化同事审过的模型做成生产服务', '把分配模型（每个市场的上限、利用率目标）实现成服务，定时算出调仓方案，交给合约或多签执行', '设计一个金库再平衡服务：输入是各市场利率和上限，输出是调仓交易；数据过期时怎么防止调错', '一个金库分配模拟器：按利率和上限算目标权重，带单元测试（<a href="#m05-5">M05.5</a>、<a href="#m16-2">M16.2</a>）'],
        ['3F Labs、Venus Labs：做仓位、拍卖、组合追踪和链上交易的后端服务和 API，事件驱动；准确、一致、安全是硬要求；和借贷协议、链上基础设施集成', '写仓位追踪服务：订阅借贷协议事件，按指数算利息和健康因子；拍卖、清算事件进来后更新状态并通知用户', '问生息代币余额为什么随时间变；事件驱动系统怎么保证顺序和幂等', '本篇 Aave 余额对不上题的书面作答，加一个按 scaled balance 算余额的函数（<a href="#m05-3">M05.3</a>）'],
        ['Uniswap Labs：从 0 到 1 设计、构建、运维云上大规模生产系统，负责需求、设计、测试、发布到监控的全过程；TypeScript、AWS、时序监控', '写设计文档、带初级工程师；给新服务配告警和看板；发布后盯指标', '系统设计轮：给协议做一个通知或数据服务；问你主导过的一次架构取舍', '一份你写的设计文档，加上线后的指标复盘'],
      ],
      lv: ['初级 / 中级：TypeScript 或 Rust 后端基本功，PostgreSQL，REST 和 GraphQL，能读懂合约事件，懂 ERC-4626 和借贷的基本数学。', '资深 / Staff（Morpho 要 8–10 年，Uniswap 要 6 年以上）：多考架构演进、降低运维负担、带人、远程异步沟通，以及金库分配这类直接动资金的服务怎么防错。'],
      must: ['同一个用户在你们 API 和 Etherscan 上看到的存款数不一样，两边都“没错”。可能是哪几种口径差异？接口里怎么标注？', '一个 GraphQL 仓位接口 p95 从 200 ms 涨到 3 s，正赶上新市场上线。你怎么查？', '金库再平衡服务读到的利率数据已经过期 10 分钟。这时该不该继续调仓？服务里怎么防住这种情况？'],
      study: ['m05-3', 'm05-5', 'm16-2', 'm16-3', 'm01-8'],
      src: [['Morpho · Staff Backend Engineer', 'https://jobs.ashbyhq.com/morpho/d420c03b-280a-4339-8f5f-2881de30eb0b', '2026-04'], ['Aave Labs · Staff Backend Engineer, Vaults（已关闭）', 'https://jobs.eu.lever.co/aavelabs/e3ae823d-44fa-4f50-bd76-454c1e178cd9', '2026-08'], ['Uniswap Labs · Senior Backend Engineer', 'https://jobs.ashbyhq.com/uniswap/cfd492ff-dd07-432a-84b8-8aef0e8984ec', '2026-03'], ['3F Labs · Backend Engineer', 'https://freehire.me/jobs/backend-engineer-3f-labs-jqdm5q6m', '2026-08'], ['Venus Labs · DeFi Backend Engineer - Node.js & TypeScript', 'https://freehire.me/jobs/defi-backend-engineer-node-js-typescript-venus-labs-k56y3kqp', '2026-08']] },
  ],
  rounds: [
    ['HR / People 初筛', '视频 20–30 分钟', '动机、远程异步协作经验、时区和工作地、期望薪资（常含代币）', '说不出为什么做 DeFi、没用过任何协议；海外远程岗不在要求的时区范围内'],
    ['在线测评或带回家作业（take-home）', '在线测评 60–90 分钟，或作业 1–3 天', '常见是写一个小索引器、报价服务或 Go 并发题；有的岗位明确写作业付费', '没处理重组和重复事件；金额用浮点；没有测试；README 照着跑不起来'],
    ['技术面：作业讲解 + 语言深挖', '60 分钟，常由技术负责人和一名高级工程师面', '让你讲作业的取舍，再问语言细节（Go 面经里常见 goroutine 栈、堆和逃逸）', '讲不清自己代码为什么这样写；被问“链重组了你的数据会怎样”答不上来'],
    ['系统设计 / DeFi 深挖', '60–90 分钟', '聚合器报价后端、清算机器人、协议索引器与数据 API；穿插手算', '只画框图不谈失败处理；链下算完直接发交易不模拟；不知道 close factor 和奖励怎么算'],
    ['团队 / 创始人面', '30–45 分钟', '对协议的理解、产品判断、on-call 和事故处理方式', '没读过对方协议的文档，问不出一个具体问题'],
    ['背景调查（reference check）', '通常 1–2 位前同事', '核实你简历里的职责和数字', '简历把团队成果写成个人成果，背调对不上'],
  ],
  roundsNote: '<p>DeFi 协议方普遍是小团队、远程优先，流程比交易所短：公开岗位里 LI.FI 写的是“People 面 → 带回家作业 → 见团队和创始人 → 背调”；1inch 的 Glassdoor 面经是“HR → 测试作业 → 一小时 Go 技术面”，周期从两周到两个月不等；也有索引器岗位把“付费写一个能跑的索引器”作为主要考核。没有作业的公司会把系统设计轮拉长。各公司的具体题目没有可靠公开来源，下面写的是 JD 和面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '事件、日志、区块确认与重组；读索引器工程，手画“游标 + 共同祖先回滚”的流程', ['m01-5', 'm01-8']],
      ['第 3–4 天', 'AMM 数学与报价路由：手算 getAmountOut、价格影响、两池拆单；跑通 M15.3', ['m05-2', 'm10-2', 'm15-3']],
      ['第 5–7 天', '聚合器后端：池子快照、固定区块号、返回前模拟、minOut 与 deadline；整理 minOut 回滚的排查清单', ['m10-7', 'm10-8', 'm10-6']],
      ['第 8–10 天', '借贷与清算、预言机：健康因子、close factor、OEV、排序器宽限期；写清算收益函数', ['m05-3', 'm04-11']],
      ['第 11–12 天', '交易执行：nonce、Gas 加价替换、私有通道、模拟与 revert 解码', ['m08-6', 'm08-7', 'm04-7']],
      ['第 13–14 天', '收益金库与 APY 口径、WAD / RAY 精度；最后一天按本页模拟面试自问自答并录音', ['m05-5', 'm16-2', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '链上数据基础：交易、日志、读链；写一个可重放索引器并加重组测试', ['m01-4', 'm01-5', 'm01-7', 'm01-8', 'm04-10']],
      ['第 2 周', 'DEX 与聚合器：AMM、报价路由、聚合器后端设计与实现', ['m05-2', 'm10-1', 'm10-2', 'm10-7', 'm10-8', 'm15-3']],
      ['第 3 周', '借贷、预言机与清算机器人：在主网 fork 上跑通一次闪电贷清算，补 nonce 和 Gas 策略', ['m05-3', 'm04-11', 'm04-7', 'm08-6', 'm08-7']],
      ['第 4 周（前半）', '收益与数据 API：金库 APY 口径、精度；了解意图交易和 Solver', ['m05-5', 'm16-2', 'm16-3', 'm10-4']],
      ['第 4 周（后半）', '整理作品 README 和数据，按本页 14 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 链上数据与索引 ---------- */
    { sub: '链上数据与索引', q: '一个事件日志（log）里有哪些字段？<code>eth_getLogs</code> 有什么坑？<code>latest</code>、<code>safe</code>、<code>finalized</code> 三种区块标签有什么区别，索引器该用哪个？', lv: '初', type: '八股',
      pts: ['日志字段：合约地址、<code>topics</code>（topic0 是事件签名的 keccak256，最多再带 3 个 indexed 参数）、<code>data</code>（非 indexed 参数的 ABI 编码）、区块号、区块哈希、交易哈希、<code>logIndex</code>。唯一键用 <code>(chain_id, tx_hash, log_index)</code>。', '<code>eth_getLogs</code> 的坑：多数 RPC 服务商限制区块范围或返回条数，超限要拆小区间重试；按区块号范围取，可能混进重组前的块。按区块哈希取（EIP-234 的 <code>blockHash</code> 参数）才能保证日志和块头对得上。', '<code>latest</code> 可能被重组；<code>safe</code> 是被多数验证者投票认可的块，重组概率很低；<code>finalized</code> 在以太坊上约 2 个 epoch（64 个 slot × 12 秒 ≈ 12.8 分钟）后才到，几乎不可逆。', '常见做法：索引器跟 <code>latest</code> 保证实时性，同时记录每块的哈希以便回滚；涉及资金结算的数据只认 <code>finalized</code>。订阅时收到 <code>removed: true</code> 的日志，说明它所在的块被重组掉了。', 'L2 不一样：排序器给的是软确认，真正不可逆要等批次在 L1 最终确定；不同链要分别配置确认策略。'],
      fu: ['事件签名里参数类型写错一个字符会怎样？', '同一个事件在不同链上 topic0 一样吗？怎么区分是哪个合约发的？'],
      trap: '只用区块号当去重键，或者认为“等 12 个确认就绝对安全”。确认数只是概率，不处理回滚的索引器迟早会写进脏数据。', ref: ['m01-5', 'm01-8'] },
    { sub: '链上数据与索引', q: '用户投诉：你们 API 返回的 Aave 存款余额比钱包里看到的少，而且差额每天都在变大。索引器只订阅了 Supply 和 Withdraw 事件。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先比对：在同一个区块号上用 <code>eth_call</code> 读 aToken 的 <code>balanceOf</code>，和 API 的值对比，确认差额随时间单调增长，像利息而不是丢事件。', '根因：aToken 是生息代币（rebase 式余额），<code>balanceOf = scaledBalance × 当前流动性指数 ÷ RAY</code>。利息不发任何转账事件，只把 Supply 和 Withdraw 金额加减，永远漏掉利息。', '正确做法：存每个用户的 scaled balance（存入时 <code>amount ÷ 当时的指数</code>，按协议同样的舍入），查询时乘以最新指数；指数从 <code>ReserveDataUpdated</code> 事件或 <code>getReserveNormalizedIncome</code> 读。', '再查其他漏项：aToken 在用户之间直接转账（<code>Transfer</code> 事件）、清算时清算人选择接收 aToken、跨合约的代存（<code>onBehalfOf</code>）。这些都会改余额，却不是 Supply 或 Withdraw。', '修复后加对账：每小时抽样一批用户，在固定区块号上比对链上 <code>balanceOf</code>，偏差超过 1 个最小单位就告警。'],
      fu: ['为什么指数要用 RAY（1e27）而不是 WAD（1e18）？', '历史某一天的余额怎么算？需要归档节点吗？'],
      trap: '把差额当成“少处理了几个事件”去补事件，或者直接在 API 层定时调 <code>balanceOf</code> 覆盖数据库。前者找不到根因，后者让历史数据和事件对不上。', ref: ['m05-3', 'm01-8'] },
    { sub: '链上数据与索引', q: '设计一个借贷协议的索引器和数据 API：前端要展示每个用户的仓位、健康因子和历史利率，要求能在代码升级后从头重放。', lv: '高', type: '系统设计',
      pts: ['分两层：原始事件层只追加，按 <code>(chain_id, tx_hash, log_index)</code> 唯一，带 <code>block_hash</code>；派生层（仓位、利率曲线）是原始事件的纯函数，可以随时删掉重算。', '推进：游标表记录已处理的块号和块哈希；每块在一个数据库事务里写事件、派生状态、游标。新块的 <code>parentHash</code> 接不上时，向前找共同祖先，删掉之后的数据再重放；超过最大重组深度就停下告警，不自动删。', '重放与回填：新版本代码写进新的派生表（如 <code>positions_v2</code>），按区间并行回填，追上链头后切读流量，旧表保留一段时间可回滚；回填和跟头共用同一套处理函数。', '对账：定时在固定区块号上用 <code>eth_call</code> 读协议自己的 <code>getUserAccountData</code>，和派生结果比对；健康因子以链上为准，链下值只用于展示和筛选候选。', 'API：读派生表 + 按区块号做缓存键；返回里带 <code>block_number</code> 和更新时间，让前端知道数据新鲜度。监控 head lag、重组深度、对账差异数。托管方案（The Graph 子图、Goldsky、Ponder、Envio）能省开发量，代价是重放速度、自定义存储和成本受限。'],
      fu: ['从创世块回填 3 年数据要多久？怎么并行？（按区块区间切片并行写原始事件层，派生层按顺序重算。）', '多条链各一个索引器，怎么给前端一个统一视图？'],
      trap: '边处理边直接改余额表，不保留原始事件：一旦逻辑写错或遇到重组，就只能人工修数，无法重放。', ref: ['m01-8', 'm04-10', 'm05-3'] },
    /* ---------- 报价与路由 ---------- */
    { sub: '报价与路由', q: '写出 Uniswap V2 的 <code>getAmountOut</code>，并算一笔兑换的价格影响：池子 1,000 ETH / 3,000,000 USDC，卖 10 ETH。', lv: '初', type: '手写代码',
      pts: ['公式：<code>inWithFee = amountIn × 997</code>；<code>out = inWithFee × reserveOut ÷ (reserveIn × 1000 + inWithFee)</code>，整数除法向下取整，和合约逐位一致。', '全程用大整数和代币最小单位：ETH 18 位、USDC 6 位。Go 用 <code>big.Int</code>，TS 用 <code>bigint</code>，不用 <code>float64</code> 或 <code>Number</code>。', '算一算（示例）：输出 = 9,970 × 3,000,000 ÷ 1,009,970 ≈ 29,614.74 USDC，成交均价约 2,961.47，比中间价 3,000 差约 1.28%；其中 0.3% 是手续费，约 0.99% 是价格影响（无手续费时得 29,702.97）。', '价格影响随交易量变大而非线性增长：卖 10 ETH 约 1%，卖 100 ETH 约 9%，所以大单要考虑拆单。', 'V3 是集中流动性，跨 tick 时公式分段，生产上调 QuoterV2 或完整复刻 tick 数学，不能套这个公式。'],
      fu: ['反过来：想精确拿到 30,000 USDC，要输入多少 ETH？（<code>getAmountIn</code>，结果向上取整再加 1。）', '为什么手续费写成 997/1000 而不是乘 0.997？'],
      trap: '用浮点数算，或者把“价格影响”和“滑点”混为一谈。价格影响是你自己的单把价格推开多少，滑点容忍度是给报价到成交之间别人改变池子留的余量。', ref: ['m05-2', 'm15-3'] },
    { sub: '报价与路由', q: 'DEX 聚合器怎么给一笔兑换报价和选路由？什么时候值得拆单？', lv: '中', type: '八股',
      pts: ['报价是带条件的承诺：预计输出、最小输出、路线、Gas、区块号、截止时间。', '池子状态：Multicall 快照 + 按区块消费 Sync、Swap、Mint、Burn 事件 + 重组回滚；所有 <code>eth_call</code> 固定在同一个区块号。', '在代币图上搜跳数 ≤ 3 的路径（中间经枢纽币）。深池子的两跳可能胜过浅池子的直连。', '最优拆单让各池的边际价格相等，实践中用贪心小块分配逼近；按扣掉 Gas 后的净输出选方案。', '算一算（示例）：两池同价、深度 2 : 1，卖 100 tETH：全给深池得 271,983.27 tUSD，按 2 : 1 拆单得 280,458.84，扣 Gas 后净多 8,469.57。'],
      fu: ['为什么 V3 池报价常用 <code>eth_call</code> 调 QuoterV2，而不在服务里重写 tick 数学？', '路由规模大了以后，有的团队用混合整数规划（MILP）求解，它比贪心好在哪、代价是什么？'],
      trap: '说“拆得越细越好”或“跳数越少输出越多”。每多一个池子都多付 Gas，要比较净输出。', ref: ['m10-2', 'm15-3'] },
    { sub: '报价与路由', q: '线上聚合器出现大量兑换交易回滚，原因是实际输出低于 minAmountOut。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先看 head lag：索引器是否落后于链头。报价基于旧区块，成交时池子早变了。这是第一优先级告警。', '查快照一致性：是否用 <code>latest</code> 分别读多个池子；是否所有 <code>eth_call</code> 都固定在快照区块号；重组后快照有没有切回共同祖先。', '查代币：转账收费、rebase 代币让到账少于公式计算，要按代币标记排除，或用模拟买卖检测。', '查计算：链下是否用了浮点数；应该用大整数并照抄合约的舍入方向。', '修复：<code>/swap-tx</code> 返回前以用户身份做整笔 <code>eth_call</code> 模拟，偏差超限就拒绝并重新报价；按回滚率、报价到上链的时间差分桶看效果。'],
      fu: ['为什么取日志要按区块哈希，而不是按区块号？', '回滚集中在某一条链的某几个池子，你先怀疑什么？'],
      trap: '直接把默认滑点调大。回滚少了，但用户被夹的空间也变大了，根因没修。', ref: ['m10-8', 'm10-6'] },
    { sub: '报价与路由', q: '设计一个 DEX 聚合器的报价与路由后端，提供报价接口和构造交易接口。', lv: '高', type: '系统设计',
      pts: ['定位：只构造和模拟交易，签名永远在用户钱包；服务不持有私钥。', '索引器单写池子图：按区块哈希取日志、校验 parentHash，重组时切回共同祖先的快照；只收录白名单工厂创建的池子。', '报价引擎读不可变快照，所有 <code>eth_call</code> 固定在快照区块号；V2 用大整数本地复刻公式，与链上逐位相等，V3 调 QuoterV2。', '构造交易：检查授权与余额 → 编码带 minOut 和 deadline 的 calldata → 以用户身份 <code>eth_call</code> 模拟 → 偏差超限拒绝。', '验收与监控（示例）：报价 P95 延迟、新鲜度 ≤ 1 个区块、同区块模拟偏差 ≤ 1 bp、可用性 99.9%；head lag 是第一优先级告警。'],
      fu: ['怎么过滤转账收费、蜜罐这类危险代币？', '为什么不能让服务顺便替用户签名发交易？'],
      trap: '把“构造交易”升级成“代用户发交易”。服务一旦持有私钥，算错就从“用户少拿一点”变成“被攻破时用户资产全部丢失”。', ref: ['m10-7', 'm10-8'] },
    /* ---------- 借贷、预言机与清算 ---------- */
    { sub: '借贷、预言机与清算', q: '借贷协议的健康因子和清算价怎么算？算一个例子。', lv: '初', type: '八股',
      pts: ['健康因子 HF = Σ(抵押价值 × 清算阈值) ÷ 债务价值，HF &lt; 1 可被清算。', '清算价 = 债务 ÷ (抵押数量 × 清算阈值)。', '算一算（示例）：抵押 3 ETH，ETH 价格 3,000，清算阈值 82.5%，借 5,000 USDC。HF = 9,000 × 0.825 ÷ 5,000 = 1.485；清算价 = 5,000 ÷ (3 × 0.825) ≈ 2,020 美元。', '清算：清算人代还一部分债务（例如 close factor 50%，代还 2,500 USDC），按 5% 奖励折价拿走约 2,500 × 1.05 ÷ 2,020 ≈ 1.30 ETH。', '利息用指数累积，Gas 是常数级；利率按利用率分段，超过拐点后陡增。'],
      fu: ['预言机延迟或喂价过期时，清算会出什么问题？', '坏账最后由谁承担？'],
      trap: '把 LTV（最多能借多少）和清算阈值（什么时候被清算）混为一谈。', ref: ['m05-3', 'm04-11'] },
    { sub: '借贷、预言机与清算', q: '你的清算服务要依赖预言机价格。Chainlink 推模式和 Pyth 拉模式对后端来说有什么不同？读价时要做哪些检查？L2 上有什么额外的坑？', lv: '中', type: '八股',
      pts: ['推模式（Chainlink）：节点在价格偏离超过阈值或到达心跳时间时上链更新，后端只读 <code>latestRoundData</code>；后端要监听更新事件，因为“价格刚更新”的那个块就是清算机会出现的块。', '拉模式（Pyth 等）：价格在链下网络里高频产生，谁要用谁带着签名过的价格数据上链（如调用 <code>updatePriceFeeds</code> 并付更新费）。清算机器人要先从价格服务拉最新数据，和清算打包在同一笔交易里。', '读价检查：价格大于 0；<code>updatedAt</code> 或 <code>publishTime</code> 没有超过该 feed 的心跳加余量；Pyth 还要看置信区间是否过宽；精度按 feed 的 <code>decimals</code> 换算，不要假设都是 8 位。', 'L2：排序器宕机期间价格不更新，恢复瞬间价格跳变，用户来不及补仓。协议会接 Sequencer Uptime Feed 并设恢复后的宽限期，宽限期内清算会被拒绝；机器人要识别这种 revert，不要反复重试。', 'OEV：部分协议把“紧跟价格更新清算”的权利拿去拍卖（如 Chainlink SVR 已在 Aave 主网启用），机器人要接入对应渠道，否则在公开内存池里抢不到。'],
      fu: ['心跳 1 小时的 feed，价格 50 分钟没更新算不算过期？', '拉模式下，攻击者能不能挑一个对自己有利的旧价格提交？协议怎么防？'],
      trap: '把预言机价格当成“永远最新、永远正确”，不检查时间戳和排序器状态；或者以为拉模式下价格会自己出现在链上。', ref: ['m04-11', 'm05-3'] },
    { sub: '借贷、预言机与清算', q: '设计一个借贷协议的清算机器人（keeper）：怎么发现可清算仓位、估算收益，怎么应对抢跑和失败重试？', lv: '高', type: '系统设计',
      pts: ['发现仓位：索引存款、借款、还款、取款和清算事件，维护全量仓位表（按区块哈希处理重组）；预计算每个仓位的清算价，价格更新时只重算持有该资产的仓位，HF 接近 1 的放进候选队列。链下算的只是线索，上链前用 <code>eth_call</code> 在最新区块读协议自己的 HF，以链上为准。', '估算收益：能清多少受 close factor 限制（Aave V3 默认 50%，HF ≤ 0.95 或小仓位可清 100%）。算一算（示例）：代还 2,500 USDC，奖励 5%，拿到价值 2,625 美元的抵押品；扣卖出滑点 0.3%（约 7.9）、闪电贷费 0.05%（约 1.3）、Gas 约 3 美元，净利约 113 美元。整笔“闪电贷借款 → 清算 → 卖抵押品 → 还闪电贷”先模拟，净利低于阈值就不发；清算合约里再写最小利润检查，不够就 revert。', '抢跑与竞争：清算是公开竞争，Gas 出价高、延迟低的先成交。交易走私有通道或 bundle 直接交给构建者，不进公开内存池，别人无法复制你的交易抢跑；部分协议接入 OEV 拍卖后，紧跟价格更新的清算权要竞拍获得，机器人要支持对应渠道。', '失败与重试：先分清原因再处理。被别人先清算（仓位已变）直接丢弃；价格变动导致滑点超限，重新报价；Gas 不足或卡住，用同一 nonce 提价替换；RPC 故障，切到备用节点。每次重试前重新模拟，不盲目重发同一笔；同一仓位加锁，防止自己重复提交。L2 上排序器刚恢复的宽限期内清算会被拒绝，要识别而不是反复重试。', '高可用与监控：多实例主备 + 多 RPC，用租约保证同一时刻只有一个实例发交易；热钱包只放 Gas，还款资金用闪电贷。监控 head lag、HF &lt; 1 的仓位从出现到被清算的时长、模拟成功率、上链成功率、被抢比例、每笔净利和热钱包余额。'],
      fu: ['Gas 暴涨、抵押品流动性枯竭时，清算无利可图，协议会怎样？（坏账，例如 2020-03-12 MakerDAO 事件）', '链下已经算出 HF &lt; 1，为什么上链前还要再模拟一次？', '多个实例同时运行，怎么避免同一个仓位被自己发两次？'],
      trap: '拿链下缓存的价格和 HF 直接发交易，不做上链前模拟，也不扣滑点、闪电贷费和 Gas：结果大量交易 revert 白付 Gas，或成交了反而亏钱。另一个错误是把单台服务器上的脚本当生产方案，宕机或 RPC 断线就漏掉清算。', ref: ['m05-3', 'm04-7', 'm04-11'] },
    /* ---------- 交易模拟与执行 ---------- */
    { sub: '交易模拟与执行', q: '后端在发交易或返回 calldata 之前要做模拟。<code>eth_call</code>、<code>eth_estimateGas</code>、<code>debug_traceCall</code> 各解决什么问题？state override 有什么用？revert 原因怎么解码？', lv: '中', type: '八股',
      pts: ['<code>eth_call</code>：在指定区块的状态上执行一次，不上链，返回结果或 revert 数据。<code>from</code> 要填真实发送者，区块号要固定，否则“模拟通过”和“报价所用的状态”不是同一份。', '<code>eth_estimateGas</code>：节点二分查找能执行成功的最小 Gas。估出来的值要加余量（常见 10%–30%），因为上链时状态可能变；它失败通常说明交易本身会 revert。', '<code>debug_traceCall</code>：返回调用树和每一步的执行情况，用来定位是哪一层合约、哪个检查 revert 的；需要节点开启 debug 接口，常见做法是自建节点或用商业模拟服务（如 Tenderly）。', 'state override：在 <code>eth_call</code> 里临时改某个地址的余额、代码或存储槽。用途：用户还没授权时也能模拟兑换（覆盖 allowance 槽）、给模拟账户塞余额。部分客户端还支持 <code>eth_simulateV1</code> 一次模拟多笔交易。', 'revert 解码：前 4 字节是选择器。<code>0x08c379a0</code> 是 <code>Error(string)</code>，<code>0x4e487b71</code> 是 <code>Panic(uint256)</code>（如 0x11 表示算术溢出），其他按合约 ABI 里的自定义错误解码；空数据通常是 Gas 不足或调用了不存在的函数。'],
      fu: ['模拟成功，上链却 revert，可能有哪些原因？', '为什么不能用 <code>eth_estimateGas</code> 的结果直接当 gasLimit？'],
      trap: '把“模拟通过”当成“上链一定成功”。模拟只证明在那一个区块的状态下能成功，中间别人的交易、价格更新和区块时间都会改变结果，所以合约里还要有 minOut、deadline 这类保护。', ref: ['m10-8', 'm08-3'] },
    { sub: '交易模拟与执行', q: '一次行情暴跌中，你们的清算机器人有 40% 的交易 revert，还有一批交易卡在内存池里，后面的交易全部发不出去。你怎么排查、怎么修？', lv: '高', type: '场景排障',
      pts: ['先止血：停止发新交易，统计热钱包当前 <code>pending</code> 与 <code>latest</code> nonce 的差，找到卡住的最小 nonce。用同一 nonce 加价替换：<code>maxFeePerGas</code> 和 <code>maxPriorityFeePerGas</code> 都至少提高 10%（geth 默认的替换门槛），否则节点报 replacement underpriced。', '再分类 revert：按回执和 trace 把原因分桶。被别人先清算或 HF 已回到 1 以上，是竞争失败；滑点超限，是报价太旧；排序器宽限期，是 L2 特有；Gas 不足，是估算没留余量。不同原因修法不同，不能一律“多重试”。', '卡单的根因：暴跌时 baseFee 连续上涨，每块最多涨 12.5%，<code>maxFeePerGas</code> 设得太贴近当时的 baseFee 就会被甩在后面。常见做法是 <code>maxFeePerGas ≈ 2 × baseFee + 小费</code>，并有自动加价任务。', '查自身问题：多个实例是否在同一热钱包上各自分配 nonce，造成空洞和互相替换；是否对同一仓位重复提交。改为单写者的 nonce 分配器，或者按仓位分片到多个热钱包并行。', '结构性改进：交易走私有通道或 bundle（失败的交易不上链，不白付 Gas），上链前在最新块重新模拟，合约里写最小利润检查。复盘时给出指标：HF &lt; 1 到被清算的时长、被抢比例、revert 率、Gas 花费。'],
      fu: ['卡住的交易已经没意义了（仓位被别人清了），怎么“取消”它？（同一 nonce 发一笔给自己的 0 值转账，并加价。）', '按仓位分片到多个热钱包，会带来什么新问题？'],
      trap: '把 revert 全当成网络问题无脑重试，或者为了“发得出去”给每笔交易开新 nonce。前者白烧 Gas，后者让空洞越来越多。', ref: ['m08-6', 'm08-7', 'm04-7'] },
    /* ---------- 收益与数值精度 ---------- */
    { sub: '收益与数值精度', q: '给一个 ERC-4626 收益金库算“过去 7 天的 APY”，写出计算方法，并说明口径上的坑。', lv: '中', type: '手写代码',
      pts: ['用每份额价值（share price）算，不用 TVL：分别在两个时间点调用 <code>convertToAssets(10 ** decimals)</code>，<code>r = pps1 ÷ pps0 − 1</code>。存取款只改变份额数，不改变每份额价值，所以不会干扰收益率。', '年化：APR = r × 365 ÷ 天数；APY = (1 + r)^(365 ÷ 天数) − 1。算一算（示例）：7 天里 pps 从 1.000000 涨到 1.000960，r = 0.096%，APR ≈ 5.01%，APY ≈ 5.13%。接口要写清返回的是哪个。', '时间点要按区块时间戳找对应的区块号，再在那个区块上做历史 <code>eth_call</code>（需要归档节点），或者读索引器按块存下的 pps 快照。', '口径坑：收益在 harvest 时才一次性记入，pps 呈台阶状，窗口太短会忽高忽低；奖励代币通常不在 pps 里，要单独算并标明；扣不扣绩效费要说明；有人向金库直接捐赠资产也会抬高 pps。', '计算全程用大整数取到 pps，最后一步才转成十进制做年化，展示时保留两位小数。'],
      fu: ['金库刚上线 2 天，要不要展示 7 日 APY？', '用户问“为什么我实际赚的比页面 APY 少”，你会先查什么？'],
      trap: '用 TVL 的变化算收益率。存款流入会让 TVL 上涨，把新存款当成了收益。', ref: ['m05-5', 'm16-2'] },
    { sub: '收益与数值精度', q: '链下服务要复刻链上的数学（AMM、利息指数、金库份额）。WAD 和 RAY 是什么？舍入方向为什么重要？各语言里怎么避免精度问题？', lv: '中', type: '八股',
      pts: ['WAD 是 1e18 定点数，RAY 是 1e27 定点数（Aave 的利息指数用 RAY，留出更多精度给长期复利）。乘法要先乘后除：<code>a × b ÷ WAD</code>，先除会丢精度。', '舍入方向必须照抄合约：Uniswap V2 输出向下取整；Aave 的 WadRayMath 是四舍五入；ERC-4626 规定 preview 函数的舍入偏向金库（存入算份额向下取整，按份额铸造算资产向上取整）。差 1 wei 就可能让“链下判断可清算”在链上不成立。', '语言：JS 的 <code>Number</code> 只能精确表示到 2^53 ≈ 9 × 10^15，而 1 ETH 就是 10^18 wei，必须用 <code>bigint</code>；Go 用 <code>math/big</code>；Python 的 int 是任意精度，但不要混入 float。', '存储：<code>uint256</code> 最多 78 位十进制，PostgreSQL 用 <code>NUMERIC(78,0)</code> 存最小单位；不要存成 double，也不要提前按 decimals 换算后再存。', '验证：对同一组输入，链下函数和链上 <code>eth_call</code> 的结果逐位相等，写成表驱动测试，边界包括 0、1 wei、最大值和接近溢出。'],
      fu: ['把 6 位精度的 USDC 和 18 位精度的 WETH 放在一个公式里，怎么对齐？', '为什么 ERC-4626 要让舍入偏向金库？反过来会被怎么攻击？'],
      trap: '“最后显示时四舍五入一下就行”。中间结果的舍入方向错了，链下和链上就会在边界上给出相反的判断。', ref: ['m05-5', 'm15-3'] },
  ],
  en: [
    { q: 'What fields does an event log have, what are the gotchas with eth_getLogs, and should an indexer read from latest, safe or finalized?', zh: '一个事件日志（log）里有哪些字段？eth_getLogs 有什么坑？latest、safe、finalized 三种区块标签有什么区别，索引器该用哪个？',
      pts: ['A log has the contract address, topics where topic0 is the event signature hash plus up to three indexed args, the ABI-encoded data, and block number, block hash, tx hash and logIndex.', 'I use chain ID, tx hash and log index as the unique key so writes are idempotent.', 'eth_getLogs is limited by block range or result size on most providers, and a range query can mix in pre-reorg blocks, so querying by blockHash is safer.', 'latest can be reorged, safe rarely is, and finalized on Ethereum lags about two epochs, roughly 12.8 minutes, but is practically irreversible.', 'So the indexer follows latest for freshness, stores block hashes to roll back reorgs, and anything that settles money only trusts finalized.'],
      fu: 'How is finality different on an L2 with a sequencer?' },
    { q: 'Users say the Aave deposit balance from our API is lower than what their wallet shows, and the gap grows every day. The indexer only listens to Supply and Withdraw. What’s going on and how do you fix it?', zh: '用户投诉：你们 API 返回的 Aave 存款余额比钱包里看到的少，而且差额每天都在变大。索引器只订阅了 Supply 和 Withdraw 事件。你怎么查、怎么修？',
      pts: ['First I compare our value with aToken balanceOf via eth_call at the same block, and confirm the gap grows steadily like interest, not like missing events.', 'The root cause is that aTokens accrue interest: balanceOf is scaled balance times the liquidity index, and interest emits no events.', 'The fix is to store each user’s scaled balance with the protocol’s rounding and multiply by the latest index at query time.', 'I also check other balance changes that aren’t Supply or Withdraw: aToken transfers, liquidators receiving aTokens, and deposits made onBehalfOf.', 'After the fix I add hourly reconciliation that samples users against on-chain balanceOf at a fixed block and alerts on any drift.'],
      fu: 'Why does Aave use RAY instead of WAD for the index?' },
    { q: 'Design a liquidation bot for a lending protocol. How does it find liquidatable positions, estimate profit, and deal with frontrunning and failed transactions?', zh: '设计一个借贷协议的清算机器人（keeper）：怎么发现可清算仓位、估算收益，怎么应对抢跑和失败重试？',
      pts: ['I index position events into a full position table with reorg handling, precompute liquidation prices, and only recheck positions affected by a price update.', 'Off-chain health factor is only a hint; right before sending I read the protocol’s own health factor with eth_call at the latest block.', 'Profit is limited by the close factor; I simulate flash loan, liquidate, sell collateral and repay end to end, subtracting slippage, flash loan fee and gas, and the contract reverts below a minimum profit.', 'To avoid being copied, I send through private channels or bundles to builders, and support OEV auctions where the protocol uses them.', 'On failure I classify first: drop it if someone else liquidated, requote on slippage, replace with the same nonce on stuck gas, fail over RPCs, and lock each position so we don’t double-send.'],
      fu: 'If gas spikes and collateral liquidity dries up so liquidations aren’t profitable, what happens to the protocol?' },
  ],
  hands: [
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
    { t: '手写：清算机会评估函数（close factor、奖励、滑点、闪电贷费、Gas）', time: '30 分钟',
      prompt: '<p>给定一个单抵押品（WETH，18 位）、单债务（USDC，6 位）的仓位，价格是 1e8 精度的美元价。写一个函数返回：健康因子、本次能代还多少、能拿走多少抵押品、扣除成本后的净利。规则：</p><ul><li>HF ≥ 1 不可清算；HF ≤ 0.95 时 close factor 为 100%，否则 50%。</li><li>拿走的抵押品 = 代还价值 × (1 + 奖励) ÷ 抵押品价格；超过仓位全部抵押品时，按全部抵押品反推代还额。</li><li>成本：卖出抵押品的滑点、闪电贷费、Gas（按 ETH 价格换成 USDC）。</li><li>验收用例：3 ETH 抵押、5,000 USDC 债务、清算阈值 82.5%、奖励 5%，ETH = 2,000；滑点 0.3%，闪电贷费 0.05%，Gas 300,000 × 5 gwei。应得 HF = 0.99，代还 2,500 USDC，拿走 1.3125 ETH，净利 112.875 USDC。</li></ul>',
      ans: () => `<p>思路：所有金额用最小单位的大整数，比例用基点；对协议有利的方向向下取整（拿走的抵押品），对自己的成本向上取整（闪电贷费、Gas），这样估出来的净利偏保守。</p>${code('go', `
package liq

import (
	"errors"
	"math/big"
)

// 单抵押品、单债务的简化仓位。金额都是代币最小单位，价格是 1e8 精度的美元价（Chainlink 常见精度）。
type Position struct {
	Coll, Debt       *big.Int // 抵押数量（WETH，18 位）、债务数量（USDC，6 位）
	CollDec, DebtDec int64
	CollPx, DebtPx   *big.Int // 1e8 精度
	LTBps, BonusBps  int64    // 清算阈值、清算奖励，基点
}

type Costs struct {
	SlippageBps, FlashFeeBps int64
	GasUnits, GasPriceWei    *big.Int
	EthPx                    *big.Int // 1e8 精度，用来把 Gas 换成美元
}

type Plan struct {
	HFBps, Repay, Seized, Profit *big.Int // HF 用基点；Repay、Profit 以债务币计
}

var ErrHealthy = errors.New("position is healthy")

func pow10(n int64) *big.Int { return new(big.Int).Exp(big.NewInt(10), big.NewInt(n), nil) }
func mul(a ...*big.Int) *big.Int {
	r := big.NewInt(1)
	for _, x := range a {
		r.Mul(r, x)
	}
	return r
}
func b(x int64) *big.Int { return big.NewInt(x) }

// 资产数量 → 1e8 精度美元价值，向下取整
func usd(amt, px *big.Int, dec int64) *big.Int { return new(big.Int).Quo(mul(amt, px), pow10(dec)) }

func Evaluate(p Position, c Costs) (Plan, error) {
	collUSD, debtUSD := usd(p.Coll, p.CollPx, p.CollDec), usd(p.Debt, p.DebtPx, p.DebtDec)
	hf := new(big.Int).Quo(mul(collUSD, b(p.LTBps)), debtUSD) // 基点：10000 = 1.0
	if hf.Cmp(b(10000)) >= 0 {
		return Plan{}, ErrHealthy
	}
	cf := int64(5000) // close factor 50%
	if hf.Cmp(b(9500)) <= 0 {
		cf = 10000 // HF ≤ 0.95 可清 100%（Aave V3 规则，小仓位规则此处省略）
	}
	repay := new(big.Int).Quo(mul(p.Debt, b(cf)), b(10000))
	// 拿走的抵押品 = 代还价值 × (1 + 奖励) ÷ 抵押品价格，向下取整（对协议有利）
	seized := new(big.Int).Quo(
		mul(repay, p.DebtPx, b(10000+p.BonusBps), pow10(p.CollDec)),
		mul(p.CollPx, b(10000), pow10(p.DebtDec)))
	if seized.Cmp(p.Coll) > 0 { // 抵押品不够：按全部抵押品反推能还多少
		seized = new(big.Int).Set(p.Coll)
		repay = new(big.Int).Quo(
			mul(seized, p.CollPx, b(10000), pow10(p.DebtDec)),
			mul(p.DebtPx, b(10000+p.BonusBps), pow10(p.CollDec)))
	}
	// 卖出抵押品换回债务币，扣滑点
	proceeds := new(big.Int).Quo(
		mul(seized, p.CollPx, b(10000-c.SlippageBps), pow10(p.DebtDec)),
		mul(p.DebtPx, b(10000), pow10(p.CollDec)))
	// 闪电贷费向上取整（对自己保守）
	fee := new(big.Int).Quo(new(big.Int).Add(mul(repay, b(c.FlashFeeBps)), b(9999)), b(10000))
	// Gas：gasUnits × gasPrice（wei）→ 美元 → 债务币单位，向上取整
	gasWei := mul(c.GasUnits, c.GasPriceWei)
	num := mul(gasWei, c.EthPx, pow10(p.DebtDec))
	den := mul(pow10(18), p.DebtPx)
	gas := new(big.Int).Quo(new(big.Int).Add(num, new(big.Int).Sub(den, b(1))), den)
	profit := new(big.Int).Sub(proceeds, repay)
	profit.Sub(profit, fee).Sub(profit, gas)
	return Plan{HFBps: hf, Repay: repay, Seized: seized, Profit: profit}, nil
}
`)}<p>算一遍验收用例：抵押价值 6,000 美元，HF = 6,000 × 0.825 ÷ 5,000 = 0.99，可清 50%，代还 2,500；拿走 2,500 × 1.05 ÷ 2,000 = 1.3125 ETH；卖出得 2,625 × 0.997 = 2,617.125；闪电贷费 1.25，Gas 0.0015 ETH ≈ 3 美元；净利 2,617.125 − 2,500 − 1.25 − 3 = 112.875 USDC。</p><p>本地已用 <code>go test</code> 验证三种情况：上面的例子；ETH 跌到 1,700 时 HF ≈ 0.84、可清 100% 但抵押品不够，拿走全部 3 ETH、代还约 4,857.14 USDC；ETH 涨到 2,100 时返回不可清算。</p><p>面试时主动补充：这只是“要不要发”的初筛，真正发送前还要在最新块上模拟整笔交易；滑点应来自真实报价而不是固定值；多抵押品仓位要选奖励最高、流动性最好的那种抵押品。</p>`,
      rubric: ['单位与精度：分清 18 位、6 位和 1e8 价格精度，全程整数，换算不丢精度。', '规则：close factor 分档正确；抵押品不足时反推代还额。', '成本完整：滑点、闪电贷费、Gas 都扣了，取整方向保守。', '能说出初筛和上链前模拟的分工，以及合约里最小利润检查的作用。'] },
  ],
  proj: {
    best: [
      ['可重放的借贷协议索引器 + 链上对账', '你能处理重组、幂等和重放，数据能和链上逐位对上', ['m01-8', 'm05-3']],
      ['聚合器报价后端：多池拆单、固定区块快照、返回前模拟', '你懂报价链路的每个失败点，能给出延迟和偏差数字', ['m10-7', 'm10-8', 'm15-3']],
      ['主网 fork 上的清算机器人：闪电贷清算 + 净利计算 + 私有通道发送', '你能把机制、执行和成本放在一起算账', ['m05-3', 'm04-11', 'm04-7']],
      ['金库 APY 与仓位 API，附口径文档', '你能给前端和用户提供准确、可解释的金融数据', ['m05-5', 'm16-3']],
    ],
    resume: '<ul><li>用 Go 实现 Aave V3 仓位索引器：按区块哈希取日志、父哈希校验与共同祖先回滚、<code>(tx_hash, log_index)</code> 唯一键；以 scaled balance + 流动性指数计算余额，每小时在固定区块号上抽样 500 个用户与链上 <code>balanceOf</code> 比对，偏差为 0；从零重放 30 天数据耗时 12 分钟（本机，数字以你自己的实测为准）。</li><li>为两池拆单路由加上返回前的 <code>eth_call</code> 模拟和 revert 解码，压测下报价 P95 为 80 ms；在 anvil 主网 fork 上跑通“闪电贷 → 清算 → 卖抵押品 → 还款”，并写清算净利函数，覆盖 close factor 分档和抵押品不足两种边界。</li></ul>',
    avoid: [
      '写“熟悉 DeFi”却说不出一个协议的清算参数或手续费公式。',
      '作品里金额用 float 或 JS 的 Number，面试官打开代码第一眼就会看到。',
      '索引器没有重组处理和对账，只演示“能把事件存进数据库”。',
      '放一个复制来的套利或清算机器人，问到滑点、Gas、失败重试答不上来。',
      '延迟和收益数字不写测量方法和环境（哪条链、哪个区块区间、什么机器）。',
    ]
  },
  mock: { scene: '技术二面 · 75 分钟 · 借贷协议后端组', turns: [
    ['面', '我们要给前端做一个“用户仓位”接口，展示存款、借款和健康因子。数据从哪来？'],
    ['差', '前端每次请求，后端就调一次合约的 <code>getUserAccountData</code>，结果直接返回。', '能用，但没有历史、没有列表查询能力，用户一多 RPC 费用和延迟都扛不住；也没想过清算机器人同样需要全量仓位。'],
    ['好', '分两条路。实时单个用户的健康因子以链上为准，用 <code>eth_call</code> 读，并按区块号缓存；列表、历史和排序走索引器：原始事件只追加，派生出仓位表。接口返回里带区块号，前端知道数据新鲜度。', '把“以链上为准”和“可查询的派生数据”分开，并主动提到数据新鲜度。'],
    ['面', '索引器你只订阅 Supply 和 Withdraw，可以吗？'],
    ['差', '可以，存进去加、取出来减，就是余额。', '漏了利息：aToken 余额随流动性指数增长，没有事件；还漏了 aToken 转账和清算。上线后余额会越差越多。'],
    ['好', '不够。aToken 余额等于 scaled balance 乘当前流动性指数，利息不发事件。我会按协议同样的舍入存 scaled balance，查询时乘最新指数。另外要处理 aToken 直接转账、清算时接收 aToken 和代存。最后用 <code>balanceOf</code> 定时抽样对账。', '说出了余额模型和三个漏项，还带了对账兜底。'],
    ['面', '凌晨链上发生了 3 个块的重组，你的数据会怎样？'],
    ['好', '每块处理时我记录块哈希。新块的父哈希对不上时，往回逐块比对规范链，找到共同祖先，删掉之后的原始事件和派生数据，再从祖先之后重放。这些在一个事务里做。重组深度超过阈值，比如 64 块，就停下告警，由人确认。', '流程完整，提到事务和深度上限，不会一路删下去。'],
    ['面', '产品说要上线新字段，需要用新逻辑重算过去一年的数据，线上还不能停。'],
    ['差', '停机一晚，把表清空，从头跑。', '一年数据可能跑不完一晚；出错就没有回退。'],
    ['好', '原始事件层不动，新逻辑写到新版本的派生表，后台从原始事件重放。追上链头后对比新旧两张表的抽样结果，再把读流量切过去，旧表保留一周可回退。', '利用“派生层是纯函数”的设计做无停机迁移，有验证和回退。'],
    ['面', '最后一个：你简历上写“对账偏差为 0”，怎么测的？'],
    ['好', '每小时随机抽 500 个有仓位的用户，取索引器已处理的最新块号，在这个块上用 <code>eth_call</code> 读 <code>balanceOf</code> 和债务，和派生表逐位比对；连续两周差异为 0。早期出过一次 1 wei 的差，原因是我用了向下取整，协议是四舍五入，改了以后归零。', '有采样方法、固定区块号、时间跨度，还有一个真实的 bug 故事，可信度高。'],
  ] },
  ask: [
    '后端现在最重要的服务是哪几个？索引器是自研还是用 The Graph、Ponder 这类方案？——判断你入职后做核心还是外围。',
    '清算或 keeper 服务由谁负责？上一次市场剧烈波动时表现怎么样？——看团队是否经历过真实压力。',
    '数据 API 出过对不上链上的事故吗？现在怎么对账？——看数据准确性是否被认真对待。',
    '支持几条链？新链接入一般要多久？——了解工作量和技术债。',
    'on-call 怎么安排？协议出事时后端在应急流程里负责什么？——了解职责边界和压力。',
    '薪资里代币占多少？归属期和锁仓怎么安排？——代币价格波动大，要算清楚现金部分。',
  ],
  red: [
    '面试中让你“帮忙看一下我们的合约”或在自己电脑上运行对方给的项目、连接钱包签名：典型求职诈骗手法，常用于植入木马或盗币。',
    '带回家作业的工作量是几周，或者内容就是对方产品里的一个真实功能：可能在白嫖开发。',
    '说不清协议是否审计过、资金由谁的多签控制、出事谁有权暂停：安全和治理缺位，事故时责任可能落到个人。',
    '只用代币发薪、没有合同主体，或者要求用个人钱包收款：法律和收入都没有保障。',
    '团队承认清算或 keeper 是“一台服务器上的脚本”，又没打算投入改造：你会长期在凌晨救火。',
  ],
  check: [
    '能说出一条日志的字段，以及为什么按区块哈希取日志、用交易哈希 + 日志序号去重。',
    '能画出索引器的重组回滚流程，并说出深度上限的作用。',
    '能在 5 分钟内写出 V2 <code>getAmountOut</code> 并手算一个价格影响的例子。',
    '能讲清聚合器报价的五要素和返回前模拟的意义。',
    '能算健康因子、清算价，以及一次清算的净利（含滑点、闪电贷费、Gas）。',
    '能说出读预言机价格的 4 项检查和 L2 排序器宽限期。',
    '能解释模拟通过但上链 revert 的原因，并解码 <code>Error(string)</code> 和 <code>Panic(uint256)</code>。',
    '能处理卡住的 nonce：同 nonce 加价替换，两个费用字段都至少加 10%。',
    '能用每份额价值算金库 APY，说出 APR 和 APY 的区别和两个口径坑。',
    '能说出 JS、Go、PostgreSQL 里分别怎么存和算 uint256 金额。',
  ],
  sources: [
    ['1inch：Senior Software Engineer, Smart Order Router', 'https://jobs.lever.co/1inch/6d94cd07-e9e6-4230-a107-25fe4f3a5c9b'],
    ['Morpho：Staff Backend Engineer', 'https://morpho.org/jobs/ashby-staff-backend-engineer-d420c03b-280a-4339-8f5f-2881de30eb0b'],
    ['LI.FI：Senior Backend Engineer - Perps（已关闭，含面试流程）', 'https://jobs.solana.com/companies/li-fi-2/jobs/60139160-senior-backend-engineer-perps'],
    ['Silo Finance：Web3 Senior Backend Engineer（已关闭，清算服务方向）', 'https://web3.career/senior-backend-engineer-silo-finance/68173'],
    ['Swell Network：Blockchain Engineer, Indexers（已关闭，付费索引器作业）', 'https://jobs.framework.ventures/companies/swell-network/jobs/75607687-blockchain-engineer-indexers'],
    ['Glassdoor：1inch 面试评价', 'https://www.glassdoor.com/Interview/1inch-Network-Interview-E7107101-RVW98170850.htm'],
    ['V2EX：香港 Base 链 DeFi 项目招后端（2025-11）', 'https://v2ex.com/t/1170936'],
  ]
});
})();
