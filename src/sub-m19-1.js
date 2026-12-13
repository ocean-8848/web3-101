/* ---------- M19 中心化交易所（1/5）：M19.1 钱包与充提后端工程师 ---------- */
(() => {
CUR = 'm19-1';
roleGuide({ id: 'm19-1', role: '钱包与充提后端工程师', nav: '钱包与充提后端工程师', title: 'M19.1 钱包与充提后端工程师：面试指导', desc: '帮你准备交易所钱包组的技术面：充值入账、多链接入、归集、提币与 nonce、对账，附两道手写题和一场模拟面试；20 道高频题',
  /* 1. JD 拆解 */
  jd: [
    ['Java（Spring Boot / Spring Cloud）或 Go；熟悉高并发、幂等、重试、分布式锁、消息队列', '不考框架 API，考“钱怎么不重不漏”：重复入账、消息丢失、并发冻结超额、状态被两个 worker 同时推进。要能写出唯一索引、条件更新和 outbox。', '<a href="#m01-10">M01.10</a> 的充值入账服务：部分唯一索引 + 入账与 outbox 同事务 + 重放测试'],
    ['熟悉 EVM、Tron、Solana、BTC 至少一种的交易结构，懂 ERC-20 / TRC-20', '让你说出某条链“怎么识别一笔充值”，再追问假充值、失败交易、内部转账、memo 漏填。', '能对着浏览器讲清一笔 USDT 转账的 Transfer 日志、contractRet 或 vout；<a href="#m06-11">M06.11</a> 的 Tron 监听笔记'],
    ['负责地址管理、交易构造、广播、链上确认、gas 估算、nonce 管理和交易状态跟踪；排查卡单、重复提交、状态不一致', '几乎必考场景排障：提币卡 2 小时、加速后到账两次、nonce 空洞。答“超时就退款”或“换新 nonce 重发”会直接挂。', '<a href="#m15-1">M15.1</a> 托管钱包 Demo 的 nonce 分配和卡单加速代码，加一段自己写的故障注入测试'],
    ['RPC 调用、扫块、链重组（reorg）与对账', '手写或口述重组回滚：父哈希对不上怎么找共同祖先、已入账的怎么冲正；再问三方对账差额怎么定位。', '<a href="#m01-8">M01.8</a> 索引器的重组测试用例；一份对账差异排查记录'],
    ['接入新公链、Layer 2 和新资产标准', '问上新评估清单：可升级合约、黑名单、转账收费代币、精度、确认规则、节点冗余。', '一份你写的“某条链接入评估表”（可以拿 Tron 或 Solana 练手）'],
    ['加分：MPC、多签、硬件签名、TEE；地址风险筛查', '问签名服务怎么和业务隔离、签名前谁来校验交易内容、HSM 和 MPC 怎么选。', '<a href="#m08-9">M08.9</a> 企业钱包的密钥分层图，能讲出签名服务的策略校验'],
    ['7×24 值班、监控告警、事故处理；会用 AI 编程工具并校验输出（2025–2026 年 JD 新增）', '行为题问一次线上事故；有的面试官会问你怎么审 AI 生成的签名或金额代码。', '一份按“影响、时间线、根因、改进”写的复盘；<a href="#m09-10">M09.10</a>']
  ],
  /* 1b. 真实岗位拆解 */
  titles: [
    { id: 'wallet', n: '交易所钱包后端 / 充提开发工程师', en: 'Wallet Backend Engineer', alias: ['Blockchain Development Engineer (Java)', 'Backend Crypto Engineer', 'Software Engineer, Wallets', '钱包底层开发', '钱包架构师'],
      who: '为交易所的充值、提币和热钱包写后端服务，产出不重不漏的入账和出款链路。',
      week: ['处理一两单充值未到账或提币卡单：查链上交易、查扫块游标、查提币单状态，给客服一个结论。', '开发一个需求：某个币改确认数，提币加一道地址校验，或者归集改阈值。', '看热钱包水位和归集报表，调补币和归集任务的参数。', '轮到值班就盯告警：扫块落后、广播失败率升高、热钱包余额低于下限。', '和风控、财务对一次账，跟进差额单。'],
      not: '不负责新链的节点和链适配层，那是下一张卡的公链接入工程师；不做签名算法和 MPC 协议，那是 <a href="#m18-3">M18.3</a> MPC 与密钥管理工程师；不做钱包 App 的资产聚合和交易模拟，那是 <a href="#m18-2">M18.2</a> 钱包后端。最容易投错的是名字带 “Web3 Wallet” 的岗（OKX、Binance 都有）：做的是用户自己保管私钥的钱包，不是交易所充提。',
      duties: [
        ['参与新链接入，支持交易所充值和提币（Bybit）；负责托管产品全部收发服务，构造、签名、广播、入账链上交易（Coinbase Wallets）', '写和维护扫块、入账、提币状态机、广播和确认跟踪。日常产出是一条条链的充提流程和它们的配置。', '系统设计：设计提币系统，要求不重复出款；追问提币单有几种状态、哪一步可以重试。', '<a href="#m15-1">M15.1</a> 托管钱包 Demo 的提币状态机，配一张状态图和每步落库说明'],
        ['熟悉分布式系统设计，熟练使用 MySQL、Redis、Kafka（Bybit）', '把“钱不重不漏”落到表结构和事务上：唯一索引、条件更新、outbox、消费去重。', '现场写 SQL：提币冻结的条件更新；问 Kafka 重复投递时下游怎么去重。', '<a href="#m01-10">M01.10</a> 入账服务的重放测试；<a href="#m09-4">M09.4</a> 账本冻结笔记'],
        ['交易所核心钱包系统架构；冷热存储策略、HSM / KMS / 签名机集成；资金清算和对账（CEX 钱包架构师岗）', '定热钱包水位和补币规则，设计归集任务，对接签名服务。业务服务不碰私钥，只调签名服务。', '问热钱包水位怎么算、归集什么时候做、gas 谁出；问业务服务被攻破后签名服务怎么拦。', '<a href="#m08-9">M08.9</a> 的密钥分层图，加一页你算的归集成本'],
        ['负责充值、提币和质押的加密服务，接入新链（Kraken）', '轮值处理卡单、漏入账、扫块落后。每次事故写复盘。', '场景排障：提币广播 2 小时没上链；行为题：讲一次你处理过的资金事故。', '一份按时间线写的复盘；<a href="#m09-10">M09.10</a>']
      ],
      lv: ['考语言、MySQL 事务和索引、ERC-20 充值识别、入账幂等，再加一道排障题。能把一条链的充提讲到字段级就够。', '多考提币系统整体设计、多实例 nonce 分配、热钱包和归集策略、出事时的止损顺序，以及怎么带人上新币不出事。'],
      must: ['提币单签名后、广播结果写库前进程崩溃。重启后你怎么判断这笔要不要重发？说出要查的表、字段和链上接口。', '热钱包余额只够付待处理提币的 60%。你按什么顺序出款？什么时候从冷钱包补，谁审批？', '一个币的充值确认数要从 12 改成 64。上线这个改动要注意什么？已经在途的充值怎么处理？'],
      study: ['m09-7', 'm01-10', 'm08-6', 'm08-9', 'm15-1'],
      src: [['Bybit · Lead Blockchain Development Engineer (Java)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4947347101', '2026-08'], ['Coinbase · Software Engineer, Wallets, Liquidity and Bridging Team', 'https://www.coinbase.com/careers/positions/8139750?gh_jid=8139750', '2026-11'], ['Kraken · Backend Crypto Engineer - L1（已关闭）', 'https://jobs.blockchaincapital.com/companies/kraken/jobs/83806712', '2026-06'], ['2018 年成立的欧美市场 CEX · 钱包底层 / 钱包架构师（rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/995', '2025-12']] },
    { id: 'chain', n: '区块链开发工程师（公链接入）', en: 'Software Engineer, Blockchain Platform', alias: ['Software Engineer - Blockchain Network', 'Staff Software Engineer, Blockchain', 'Blockchain Development Engineer (Java)', '公链接入工程师'],
      who: '把新链和新资产接进公司的钱包平台，产出统一的链适配层、确认规则和上新评估。',
      week: ['读一条候选新链的文档和浏览器，填上新评估表：账户模型、确认规则、手续费、可升级合约、黑名单。', '写这条链的适配器：取块、解析转账、构造交易、估费、查交易状态，接进统一接口。', '在测试网和主网小额跑通充提，补重组和失败交易的测试。', '看各链指标：交易成功率、节点高度差、索引延迟，挑最差的一条链修。', '跟进硬分叉和升级公告，排期升级节点和 SDK。'],
      not: '不写充值入账、提币审核这些业务流程，那是上一张卡的充提开发；不做节点机器的部署、扩容和值守，那是 <a href="#m19-4">M19.4</a> 交易运维与 SRE 或 <a href="#m24-4">M24.4</a> 节点与 RPC 基础设施工程师；不改公链本身的共识和 P2P 代码，那是公链底层开发。Gate 的“区块链开发工程师”要求 Cosmos SDK、共识和 libp2p，就是底层开发，名字一样，别投错。',
      duties: [
        ['开发可复用的平台抽象，加快新链和新资产接入（Paxos）；把复杂的链上操作和状态机抽象成可靠的平台 API（Coinbase Blockchain Network）', '定一套所有链都要实现的接口：取块、解析、构造、估费、查状态。每接一条链，就是实现这套接口再补测试。', '系统设计：多链钱包的链适配层怎么定接口，才能同时容纳 UTXO、账户模型和 Solana。', '<a href="#m08-10">M08.10</a> 多链托管钱包的链适配接口，自己再加一条非 EVM 链'],
        ['处理交易终局性、链重组、nonce、手续费、流动性和对账问题（Paxos）', '为每条链定确认规则和最大回滚深度，写重组测试和卡单处理策略。', '逐链追问：以太坊 finalized、Tron 固化、BTC 确认数、Solana commitment 各怎么用；手写重组回滚。', '<a href="#m01-8">M01.8</a> 索引器的重组测试；<a href="#m06-11">M06.11</a> 和 <a href="#m06-1">M06.1</a> 的逐链笔记'],
        ['主导新链接入、重构和数据迁移；为自己的系统定义 API、SLO 和监控，并值班（Coinbase Blockchain Network）；平台覆盖节点、钱包、索引和资产生命周期（Coinbase Blockchain Platform）', '给每条链出指标面板：交易成功率、节点高度差、索引延迟。换节点或迁移数据时双写比对。', '问 SLO 怎么定、节点落后怎么切换、换 RPC 供应商怎么保证不漏块。', '<a href="#m04-9">M04.9</a> 高可用 RPC 网关的多节点切换和高度差监控'],
        ['评估新协议、基础设施供应商和新技术，给出工程和产品建议（Paxos）；参与新链接入，支持交易所或 Web3 充提（Bybit）', '写上新评估报告：这条链能不能接、要多久、风险在哪、用哪家节点供应商。', '开放题：给你一条新 L2，一周内能不能上充提？先确认哪 5 件事。', '一份你写的新链接入评估表（拿 Sui、TON 或任一 L2 练）']
      ],
      lv: ['考一两条链的交易结构和确认规则，能独立写一个链适配器并补测试。', '多考跨链抽象怎么设计、节点和供应商选型、迁移方案，以及怎么把上新周期从几周压到几天。'],
      must: ['给你一条从没接过的链，写出接入前必须回答的 8 个问题，并说明其中哪 3 个答不上就不能上线。', '统一接口里有一个 getTransactionStatus。对 BTC、以太坊、Solana，它分别怎么判断“成功且不会回滚”？', '节点供应商 A 比自建节点落后 30 个块，偶尔还返回和 B 不一致的数据。适配层怎么兜住？'],
      study: ['m08-10', 'm01-8', 'm04-6', 'm04-9', 'm06-11'],
      src: [['Coinbase · Senior Software Engineer - Blockchain Network', 'https://www.coinbase.com/careers/positions/8094196?gh_jid=8094196', '2026-09'], ['Coinbase · Senior Staff Software Engineer - Blockchain Platform', 'https://www.coinbase.com/careers/positions/7366208?gh_jid=7366208', '2026-06'], ['Paxos · Staff Software Engineer, Blockchain', 'https://jobs.ashbyhq.com/paxos/1e3d91f2-ac26-4377-a2ab-f69acb8fb4a4', '2026-12'], ['Bybit · Principal/Lead Blockchain Development Engineer (Java)', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4947352101', '2026-09'], ['Bitget · 区块链开发工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/b50e2329-79ff-432c-8ea6-7d897ff463a2', '2026-10'], ['Bitget · 区块链工程师（资产托管方向）（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/ca7dbd9a-441a-4ea5-8a60-bea6a3a9ee32', '2026-11']] },
    { id: 'recon', n: '资金对账 / 账务开发工程师', en: 'Software Engineer, Financial Integrity', alias: ['Staff Software Engineer, Backend - FinHub (Transfers)', 'Senior Software Engineer, Web3 Backend', '资深 Java 工程师（资金安全与对账方向）'],
      who: '保证链上余额、钱包库和用户账本三方一致，产出对账任务、差额告警和可审计的资金流水。',
      week: ['看昨天的日终对账，逐条认领差额单：是时间差、手续费没记账，还是真少了钱。', '给新上线的币或新产品补对账规则和告警阈值。', '和财务、资金（Treasury）对一次资金流向，改报表口径。', '写或改一条数据管道（SQL、Python、Airflow），把对账延迟往下压。', '参与一次资金事故的止损和复盘，补一条自动校验。'],
      not: '不开发充提业务本身，那是第一张卡的充提开发；不写反洗钱和交易监控规则，那是 <a href="#m19-3">M19.3</a> 风控与反洗钱工程师；不做会计做账，那是财务岗。容易混的是“清算结算”：撮合成交后的结算属于 <a href="#m19-2">M19.2</a> 交易系统，这张卡管的是资金进出和余额一致。',
      duties: [
        ['负责对账、资金流向跟踪和库存（inventory）管理的后端服务，搭异常检测管道（Coinbase Financial Integrity）', '写三方对账：链上余额、钱包库、用户账本，按币种、按钱包比对，输出差额明细。', '场景题：日终发现某币链上少了一笔钱，从哪张表、哪个时间点开始查，面试官会追问到 SQL。', '<a href="#m09-9">M09.9</a> 的对账脚本，加一份你造数据跑出来的差额报告'],
        ['建设通道对账、内部对账和多方对账，处理差异并闭环；建设资金损失告警，主导资金事故排查和止损（一线交易所资金安全岗）', '给每类差额定规则和负责人，能自动关的自动关；超过阈值就告警，并暂停该币出款。', '问差额怎么分类、阈值怎么定、误报多了怎么办；问告警响了先停什么。', '一张差额分类表和处置流程，写进作品 README'],
        ['了解清算结算流程和复式记账，保证资金流和账本一致（一线交易所）；重视幂等、财务对账和账本一致性（Robinhood Web3 Backend）', '维护双分录账本：每笔资金变动有借贷两边，冲正不删原记录。', '手写分录：一笔充值被重组撤掉，账本怎么记；问为什么不能直接改余额字段。', '<a href="#m09-4">M09.4</a> 账本设计和 <a href="#m09-6">M09.6</a> 的分录练习，加一组重组冲正测试'],
        ['资金流动系统要保证交易完整、幂等、可审计（Coinbase FinHub Transfers）；用大模型做异常检测和差异归因（一线交易所）', '把对账从日终批量改成准实时，异常自动归类，少靠人翻流水。', '问批量对账和流式对账怎么取舍；问你怎么验证 AI 给出的差额归因。', '一条能重跑的对账管道（Airflow 或 cron 都行）和它的运行记录']
      ],
      lv: ['考 SQL、事务、复式记账基础，能写出一类差额的定位步骤。', '多考控制点设计（哪一步不通过就拒绝放款）、审计证据怎么留，以及怎么让财务、合规和业务团队按你的规则接入。'],
      must: ['用户余额总和比链上余额少 0.5 BTC（账本多记了）。列出 5 种可能原因，按“先查哪个最省事”排序。', '一笔充值已入账，后来被链重组撤掉。用复式记账写出入账和冲正两组分录，再说用户余额变负时怎么处理。', '对账从日终改成每 5 分钟一次，在途的充值和提币会造出大量假差额。怎么设计才不误报？'],
      study: ['m09-9', 'm09-4', 'm09-6', 'm01-10'],
      src: [['Coinbase · Senior Software Engineer, Financial Integrity', 'https://www.coinbase.com/careers/positions/8395582?gh_jid=8395582', '2026-11'], ['一线交易所 · 资深 Java 工程师（资金安全与对账方向，rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1352', '2026-11'], ['Robinhood · Senior Software Engineer, Web3 Backend', 'https://boards.greenhouse.io/robinhood/jobs/8255840', '2026-10'], ['Coinbase · Staff Software Engineer, Backend - FinHub (Transfers)', 'https://www.coinbase.com/careers/positions/8287662?gh_jid=8287662', '2026-10']] }
  ],
  /* 2. 面试流程 */
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '动机、为什么来加密行业、能否接受值班、地区与远程、期望薪资', '说不清钱包岗和撮合岗的区别；对行业监管和交易所倒闭风险没有认识'],
    ['在线笔试（部分海外团队）', 'HackerRank / CodeSignal 一类平台，60–90 分钟，2–3 道题', 'LeetCode 中等难度：数组、哈希、图与回溯、LRU 一类设计题', '只过样例不处理边界；超时'],
    ['技术一面', '视频 60 分钟', '语言基础（Java 并发与 JVM，或 Go 的 goroutine、channel、context）+ MySQL 事务与索引、Redis、Kafka + 1 道算法', '说不清事务隔离级别和唯一索引如何防重；Kafka 只会说“保证不丢”'],
    ['技术二面（钱包组）', '视频 60–90 分钟', '充提业务深挖、场景排障、系统设计（提币系统 / 扫块服务），常让你在白板或共享文档上写 SQL 或伪代码', '超时判失败退款；按代币名识别充值；签名私钥放在业务服务里'],
    ['交叉面 / 主管面', '45–60 分钟', '项目深挖：你负责哪块、数据量多大、出过什么事故；也会问团队协作', '讲不出自己做的部分和具体数字；把团队成果说成自己的'],
    ['HR 终面与背调', '30 分钟', '薪资结构（现金、代币、奖金）、入职时间、背景调查', '隐瞒离职原因；不问清薪资里有多少是代币']
  ],
  roundsNote: '<p>Glassdoor 上 2025 年 Binance 后端面经多为 HR 初筛后三轮技术面：一轮 LeetCode 风格编码，一轮 Java 后端深挖（提到过 Kafka 吞吐、Spring Bean 生命周期），最后一轮与工程负责人聊项目和文化，全程约 3–4 周。Coinbase 后端面经是招聘方电话、CodeSignal 在线笔试、再加三场虚拟现场面。国内团队常见做法是不设笔试，两到三轮技术面加 HR 面。钱包组的业务题在公开面经里很少写全，上表的考点来自 OKX、Bybit、Binance、Kraken 的 JD 职责描述，属于“常见做法”，各家会有差异。</p>',
  /* 3. 备考路线 */
  plan: {
    w2: [
      ['第 1–2 天', '读充值链路和提币状态机，默写一遍状态图；用浏览器拆 3 笔真实 USDT 转账（ERC-20、TRC-20 各一笔，再加一笔失败交易），记下判断入账的字段', ['m09-7', 'm01-4']],
      ['第 3–5 天', '跑通充值入账服务：部分唯一索引、入账与 outbox 同事务、重组回滚；自己写一个“重扫同一高度不重复入账”的测试', ['m01-8', 'm01-9', 'm01-10']],
      ['第 6–8 天', '跑通托管钱包 Demo，重点读 nonce 分配、费用计算、卡单加速；手算一次 EIP-1559 加速后的 maxFee', ['m08-6', 'm08-7', 'm15-1']],
      ['第 9–10 天', '多链差异各写一页笔记：Tron 的能量与固化、BTC 的 vout 与 RBF、Solana 的 ATA 与 finalized', ['m06-11', 'm06-1', 'm06-7']],
      ['第 11–12 天', '把本页 20 道题逐题口述，每题 3 分钟以内；手写两道实操题并计时', ['m09-9', 'm08-9']],
      ['第 13–14 天', '复习语言八股和 MySQL / Redis / Kafka；找人按本页“模拟面试”对练一次，录音回听', ['m09-4', 'm09-10']]
    ],
    w4: [
      ['第 1 周', '补链上基础：交易结构、节点与 JSON-RPC、HD 钱包与 xpub、签名与广播；用 go-ethereum 读块、订阅日志', ['m01-4', 'm01-5', 'm01-7', 'm08-2', 'm08-3']],
      ['第 2 周', '做作品一：充值入账服务，补齐重组测试、对账任务和监控指标，写 README 讲清幂等设计', ['m01-8', 'm01-9', 'm01-10', 'm09-7']],
      ['第 3 周', '做作品二：托管钱包（提币状态机、nonce、加速、签名服务隔离），加故障注入：广播超时、节点丢交易、进程重启', ['m08-6', 'm08-7', 'm08-9', 'm08-10', 'm08-11', 'm15-1']],
      ['第 4 周前半', '多链与密钥：Tron、BTC、Solana 充值识别，MPC 与多签；账本冻结、对账与储备金证明', ['m06-1', 'm06-2', 'm06-7', 'm06-11', 'm08-5', 'm09-4', 'm09-9']],
      ['第 4 周后半', '刷题与模拟：本页 20 题口述、两道手写题计时、一次模拟面试；准备两段事故或排障故事', ['m09-10', 'm16-5']]
    ]
  },
  /* 4. 高频题 */
  list: [
  /* 旧 m17-2 */
  { sub: '充值与入账', q: '识别 ERC-20 充值时，有哪三个会直接丢钱的错误？', lv: '初', type: '八股',
    pts: ['只看 <code>tx.to == 充值地址</code>：ERC-20 转账的 tx.to 是代币合约，收款人在 Transfer 日志的 topics[2] 里。', '不校验日志的合约地址（emitter）：攻击者可以部署假的“USDT”合约，发出一模一样的事件。只认合约地址白名单，不认名字和 symbol。', '不检查回执 status：失败交易不产生日志；原生 ETH 转账失败时 value 也没有到账。', '另外：金额为 0 的转账要过滤，它常被用来做地址投毒。'],
    fu: ['历史上因确认数不足产生坏账的案例有哪些？（2019 年 1 月 ETC 深度重组双花、2018 年 Bitcoin Gold 双花。）', '一笔交易里有两条 Transfer 日志都转给你的地址，怎么入账？（按 log_index 各算一笔。）'],
    trap: '按代币名称或 symbol 识别充值。名字谁都能起，只有合约地址唯一。', ref: ['m01-4', 'm01-10'] },
  /* 旧 m17-2 */
  { sub: '充值与入账', q: '充值入账怎么做到“链上真到账的钱恰好入账一次”？从扫描、入账到通知业务，每一层怎么幂等？', lv: '高', type: '八股',
    pts: ['发现层：deposits 表用部分唯一索引 (chain_id, tx_hash, log_index)，只约束 pending 和 credited 两种“活”状态。重扫不会重复；重组后交易换块重新打包，旧记录标为 orphaned，新记录仍能插入。', '入账层：ledger 表 (deposit_id, kind) 唯一，保证每笔充值最多一次入账、一次冲正。', '通知层：入账和发件箱（outbox）消息写在同一个事务里，再异步投递。消息是“至少一次”，消费方按 deposit_id + type 去重。', '重组：不删除记录，改状态为 orphaned / reverted；已入账的写冲正流水，留审计线索。', '每日对账兜底：链上余额、钱包库、业务账本比对。'],
    fu: ['为什么不能先入账、再发 Kafka 消息？（两步之间崩溃会丢消息。）', '为什么 deposits 不能用普通唯一键 (tx_hash, log_index)？'],
    trap: '说“Kafka 保证恰好一次，消费方不用去重”，或者用普通唯一键导致重组后重新打包的交易被当成重复而漏入账。', ref: ['m01-9', 'm01-10'] },
  { sub: '充值与入账', q: '扫块器怎么发现链重组（reorg）？确认数阈值怎么定？已经入账的充值遇到重组怎么办？', lv: '中', type: '八股',
    pts: ['每处理一个块就保存 (height, hash, parent_hash)；下一个块的 parentHash 和本地上一块 hash 对不上，就是发生了重组。', '回滚：从当前高度往回逐块比对本地 hash 和节点 hash，找到第一个相同的块（共同祖先），把它之后的块和未入账充值标为 orphaned，游标退回共同祖先。', '确认数按链和金额分级：以太坊小额 12 块左右、大额等到 finalized（约两个 epoch）；Tron 等固化（约 19 块）；比特币常见 1–6 个确认。阈值越高到账越慢，是安全和体验的取舍。', '已入账的被重组掉：写一条冲正分录（不删原记录），余额可能变负，要冻结该用户相关提币并告警人工处理。', '设最大回滚深度，超过就停扫告警，不要自动无限回退。'],
    fu: ['为什么重组后不能直接 DELETE 旧充值记录？', '用 eth_getLogs 订阅日志时怎么知道日志被移除了？（日志里有 removed 字段，但不能只靠它，仍要做父哈希校验。）'],
    trap: '认为“以太坊 PoS 之后不会重组”。finalized 之前仍可能发生短重组；而且其他链和 L2 的规则各不相同。', ref: ['m01-8', 'm09-7', 'm04-3'] },
  /* 旧 m17-2 */
  { sub: '充值与入账', q: '用户说：“我从另一个交易所提 ETH 到你们的充值地址，浏览器显示成功了，但一直没到账。”你怎么查、怎么修？', lv: '中', type: '场景排障',
    pts: ['在浏览器看这笔交易：tx.to 是不是充值地址。如果是对方交易所的批量提币合约或多签钱包，ETH 是合约内部调用转出的。', '只扫描“tx.to == 充值地址”的逻辑看不到内部转账，所以漏了。', '短期：对比该地址链上余额与已入账总额，差额走人工补账流程，留审批记录。', '长期：用 <code>debug_traceBlockByNumber</code>（callTracer）或 <code>trace_block</code> 追踪内部调用，需要支持 trace 的节点，成本更高；或在归集时做余额差额对账兜底。'],
    fu: ['为什么 ERC-20 没有这个问题？（无论谁调用，Transfer 事件都会记在日志里。）'],
    trap: '先怀疑用户填错地址或链。应该先看交易的 to 和内部调用，这是充值扫描最常见的漏洞之一。', ref: 'm01-10' },
  { sub: '充值与入账', q: '监控报警：ETH 扫块器落后链头 2000 个块，大量用户投诉充值不到账。你怎么处理？', lv: '中', type: '场景排障',
    pts: ['先止血：充值页面挂公告“到账延迟”；确认只是延迟、不是漏扫，入账逻辑不能因为追块而放宽确认数。', '定位：看是节点问题（同步落后、RPC 限流、超时重试）还是扫块器自身问题（单块处理慢、数据库锁、某个块解析报错一直重试卡住）。', '追块：把“拉块”和“入账”拆开，历史段用 <code>eth_getLogs</code> 按区间批量拉日志或并发预取块，入账仍按高度顺序提交游标。', '多节点：至少两个不同供应商或客户端的节点，主节点落后自动切换；关键数据（块哈希）可以多源比对。', '复盘：加“落后块数”和“单块处理耗时”告警，阈值按出块速度设，不要等用户投诉。'],
    fu: ['某个块解析一直报错，能不能跳过它？（不能静默跳过，要记到待处理表并告警，否则就是漏扫。）', 'eth_getLogs 一次查多大区间合适？（受节点或供应商的区间和返回条数限制，按实际限制分页。）'],
    trap: '为了快速追平直接把游标拨到链头。跳过的区间里的充值就永久漏掉了，只能靠对账发现。', ref: ['m01-8', 'm04-6'] },
  { sub: '多链与新币接入', q: '运营要求下周上线一个新的 ERC-20 代币的充提。技术上你要评估哪些点？', lv: '中', type: '八股',
    pts: ['合约本身：是否可升级（代理合约，逻辑可被换掉）、有没有黑名单 / 暂停 / 冻结（USDT、USDC 都有）、转账是否收手续费（fee-on-transfer）、是否会自动变余额（rebase）。', '入账口径：fee-on-transfer 和 rebase 代币不能按 Transfer 金额入账，要以余额变化为准，或者干脆不支持。', '参数：合约地址白名单、decimals、最小充提额、确认数、提币手续费、热钱包水位。', '链与节点：在哪条链（主网还是某个 L2），自建或多供应商节点，L2 要区分 L2 确认和 L1 最终性。', '上线顺序：测试网全流程 → 主网小额实测 → 先开充值、再开交易、最后开提币，每一步可单独关。'],
    fu: ['同一个代币在以太坊和 BNB Chain 上各有一个合约，账本里怎么记？（资产同名，网络分开，充提按网络配置，余额可合并或分开展示。）', 'Solana 的 Token-2022 有哪些扩展会影响充值识别？（转账手续费、转账钩子、保密转账等。）'],
    trap: '只配一个合约地址就上线。可升级或带黑名单的代币，出事时项目方能冻结交易所热钱包里的币，这要提前写进风险评估。', ref: ['m09-7', 'm02-5', 'm06-8'] },
  { sub: '多链与新币接入', q: 'Tron 上 USDT（TRC-20）的充值和归集，和以太坊相比有哪些不同、要特别注意什么？', lv: '中', type: '八股',
    pts: ['确认：等区块“固化”（solidified），约 70% 超级代表确认，大约 19 块、1 分钟左右；查询用固化接口或 <code>only_confirmed=true</code>。', '成功判定：交易执行失败（REVERT、OUT_OF_ENERGY）也会进块，必须检查 <code>contractRet == SUCCESS</code>，并校验事件来自 USDT 合约地址。', '资源模型：没有 gas，用带宽（Bandwidth）和能量（Energy）；TRC-20 转账耗能量，地址没有能量就要烧 TRX。', '归集成本：充值地址里通常没有 TRX，常见做法是质押 TRX 后用 Stake 2.0 把能量委托给充值地址，或者先打少量 TRX，再归集；每个地址都打 TRX 会留下大量残余。', '地址：Base58 的 T 开头地址和 41 开头的 hex 地址要统一转换后再比对，否则会匹配不上。'],
    fu: ['新生成的 Tron 地址为什么在浏览器里查不到？（未激活，需要先被转入 TRX 或 TRC-10，转账方付创建费。）', '能量租赁有什么风险？（依赖出租方，租期内额度可能被收回。）'],
    trap: '照搬以太坊思路，只看事件不看 contractRet，或者归集前不算能量成本，导致归集交易大量失败、白烧 TRX。', ref: ['m06-11', 'm09-7'] },
  { sub: '多链与新币接入', q: '比特币是 UTXO 模型。充值识别、幂等键、提币出款和加速，跟账户模型链有什么不同？', lv: '高', type: '八股',
    pts: ['识别：看每个输出（vout）的锁定脚本对应的地址是否是用户充值地址；幂等键用 <code>txid:vout</code>，不是 txid。', '要排除自己的找零输出和内部归集交易，否则会把交易所自己的钱当成用户充值。', '不要按 0 确认入账：Bitcoin Core 28.0 起默认 full-RBF，未确认交易可以被更高手续费的交易替换掉。', '提币：要做选币（coin selection）和找零，常把多笔提币合并成一笔多输出交易省手续费；但一笔失败会连带多笔，提币单要记到 (txid, vout)。', '加速：发送方用 RBF（花同样的输入、提高手续费重签），或接收方 / 找零方用 CPFP（花未确认的输出，带高费拉动父交易）。还要给带铭文或 Runes 的 UTXO 打标签，避免当普通零钱花掉。'],
    fu: ['粉尘（dust）输出怎么处理？（低于粉尘阈值的输出不被中继；小额充值归集可能不划算，要设最小充值额。）', '批量提币里某个用户的地址格式有误，会发生什么？（整笔交易构造失败，所以入队前就要校验。）'],
    trap: '把 nonce 那一套搬到比特币，或者用 txid 做充值幂等键，导致一笔交易里给两个用户的充值只入账一个。', ref: ['m06-1', 'm06-2', 'm06-4'] },
  { sub: '多链与新币接入', q: 'Solana 上识别 SPL 代币（比如 USDC）充值，最容易漏或错在哪里？', lv: '高', type: '八股',
    pts: ['代币不进钱包地址本身，而是进“关联代币账户”（ATA），它由 [钱包, 代币程序, mint] 派生；扫描时要按 owner + mint 归属到用户。', '转账可能藏在内部指令（CPI）里，只解析顶层指令会漏；更稳的做法是对比交易元数据里的 <code>preTokenBalances</code> 和 <code>postTokenBalances</code>。', '检查 <code>meta.err</code> 为空；失败交易也会上链并扣手续费。', '确认级别用 finalized 入账；processed 和 confirmed 仍可能回滚。', 'mint 地址做白名单；注意 Token-2022 的转账手续费等扩展，入账按实际余额变化。'],
    fu: ['用户直接转到你的钱包地址而不是 ATA，会怎样？（多数钱包会自动算 ATA；若对方没有 ATA，转账方要付押金创建，约 0.002 SOL。）', '为什么 Solana 充值常用“共享地址 + 每用户 ATA”而不是每人一个钱包？'],
    trap: '只看顶层 Transfer 指令，或用 confirmed 级别直接入账。', ref: ['m06-7', 'm06-8', 'm06-6'] },
  { sub: '地址与归集', q: '交易所怎么给几百万用户生成充值地址？为什么生成地址的服务器上不能有私钥？', lv: '初', type: '八股',
    pts: ['用 HD 钱包（BIP-32/44）：离线生成主密钥，导出某个账户层的扩展公钥 xpub，在线服务只用 xpub 按序号派生地址。', '在线服务被攻破也只泄露地址，不泄露私钥；私钥在签名服务或冷端，按同一路径派生出来签名（归集时用）。', '账户层要用硬化派生：非硬化派生下，xpub 加任意一个子私钥就能反推出父私钥。', '地址分配要并发安全：用数据库序列或行锁分配 index，记录 (user_id, chain, address, path)，防止两个用户拿到同一地址。', '有 memo / tag 的链（如 XRP）可以用“共享地址 + 用户标签”，用户漏填标签就要走人工找回。'],
    fu: ['如果 xpub 泄露，有什么后果？（隐私泄露：别人能算出你所有充值地址、统计余额；单独 xpub 不能花钱。）'],
    trap: '在线服务用助记词派生地址“比较方便”。这等于把全部充值地址的私钥放在联网机器上。', ref: ['m08-2', 'm15-1'] },
  { sub: '地址与归集', q: '设计 ERC-20 充值的归集（sweep）：什么时候归、怎么付 gas、怎么控成本？', lv: '中', type: '系统设计',
    pts: ['触发：按地址余额阈值（低于阈值不划算）和定时批次归集；gas 低的时段集中做。', 'gas 问题：充值地址没有 ETH，ERC-20 归集前要先打一笔 gas。这是两笔交易、两份成本，也是失败点（打了 gas 没归成）。', '优化：用合约钱包或可转发的充值合约（如 CREATE2 预计算地址，按需部署后批量转出），或 EIP-7702 让 EOA 批量执行；也有用 permit 授权一次再由归集账户调用 transferFrom 的做法。', '算一算（示例）：一笔 ERC-20 转账约 5–6.5 万 gas，加打 gas 的 2.1 万；按 base fee 量级估算每笔归集成本，金额低于成本几倍的地址先不归。', '状态机与对账：归集单有自己的状态和 nonce；归集后充值地址链上余额变 0，账本不应依赖充值地址余额。'],
    fu: ['归集交易被重组掉了怎么办？（归集单回到待确认，重新上链；不影响用户已入账余额。）', '为什么归集目标通常是热钱包而不是直接进冷钱包？'],
    trap: '每来一笔充值就立刻归集。小额充值的归集成本可能高过金额本身。', ref: ['m09-7', 'm08-9', 'm08-7'] },
  { sub: '提币与 Nonce', q: '用户提交一个提币地址，后端在创建提币单之前要做哪些校验？', lv: '初', type: '八股',
    pts: ['格式与网络：地址格式匹配所选网络（EVM 校验 EIP-55 大小写校验和，BTC 区分 bech32 与旧格式，Tron 校验 Base58Check）；选错网络直接拒绝。', '需要 memo 的链要求填写 memo，并提示漏填后果。', '地址本身：是否在黑名单或 KYT 高风险名单；是否是本平台的充值地址（走内部转账，不上链）；是否是合约地址（某些合约收不了原生币）。', '用户侧：是否在白名单里、新加白名单地址有冷静期（如 24 小时）、2FA、单笔和每日限额。', '防地址投毒：界面展示完整地址，提醒和历史地址“首尾相同中间不同”的情况。'],
    fu: ['内部转账不上链，还要过风控吗？（要，资金同样离开了用户账户。）'],
    trap: '只校验“长得像地址”。格式对但网络错、或者是被投毒的相似地址，钱照样丢。', ref: ['m09-7', 'm12-2'] },
  { sub: '提币与 Nonce', q: '热钱包每天发几万笔提币，提币服务部署了 4 个实例。nonce 怎么分配才不冲突、不留空洞？写出关键代码或 SQL。', lv: '中', type: '手写代码',
    pts: ['同一个发送地址的 nonce 只能有一个分配者：按地址分片给某个实例（单写者），或者用数据库行锁 / Redis 分布式锁串行分配。', '分配和落库在一个事务里：<code>SELECT next_nonce FROM hot_wallets WHERE addr=? FOR UPDATE</code>，写入交易记录（nonce、原始交易）后 <code>next_nonce = next_nonce + 1</code>，提交后再广播。', '先保存签名后的原始交易再广播；进程重启后从库里恢复 pending 列表，重新广播而不是重签新交易。', '空洞检测：定时比较链上 <code>eth_getTransactionCount(addr, latest)</code> 和本地最小未确认 nonce；有空洞就用一笔 0 金额自转账或重发原交易填上。', '吞吐不够就加热钱包地址（多地址并行），而不是多个实例抢同一个地址。'],
    fu: ['用 <code>eth_getTransactionCount(addr, pending)</code> 每次现取 nonce 有什么问题？（不同节点的交易池不同，并发时会拿到同一个值。）', '某个 nonce 的交易签名后广播失败（RPC 超时），能不能把这个 nonce 回收给下一笔？'],
    trap: '每次发交易都问节点要 pending nonce。多实例并发和节点切换时会撞 nonce，后发的交易被“nonce too low”拒绝或把前一笔替换掉。', ref: ['m08-6', 'm15-1'] },
  /* 旧 m17-2 */
  { sub: '提币与 Nonce', q: '线上一笔提币广播了 2 小时还没上链，用户催，客服想直接退款。你怎么查、怎么处理？', lv: '中', type: '场景排障',
    pts: ['不能直接判失败退款：原交易可能稍后上链，用户就同时拿到币和退款。', '查原因：交易是否还在交易池里；这个热钱包地址是否有更小的 nonce 卡着；maxFeePerGas 是否低于当前 base fee；节点是否真的广播出去。', '处理：用相同 nonce、更高费用替换加速（每次至少 +10%，实践中常用 12.5%–20%）；节点没收到就重新广播原始交易。', '只有确认这个 nonce 已被其他交易占用（UTXO 链上确认输入已被花费），原交易不可能再上链，才能解冻退回。', '事后：给“已广播未确认”的时长加告警，接入自动加速策略，设加速次数和费用上限。'],
    fu: ['比特币提币卡住有哪些加速方法？（RBF 或 CPFP。）', '提币状态机里，什么时候扣减、什么时候解冻？'],
    trap: '按超时判失败退款，或者换一个新 nonce 重新发一笔。前者可能双花，后者两笔可能都上链。', ref: ['m09-7', 'm08-6', 'm08-7'] },
  /* 旧 m17-2 */
  { sub: '提币与 Nonce', q: '客服报告：一位用户的一笔提币到账了两次。复盘时发现那笔提币做过“加速”。最可能的根因是什么？怎么从设计上杜绝？', lv: '高', type: '场景排障',
    pts: ['最可能的根因：加速或重试时用了新 nonce 重新签名，或者替换后立刻把原交易标记为失败并重发。原交易仍在交易池里，后来被打包了。', '替换交易必须沿用原 nonce：同一个 nonce 最多只有一笔能上链，原交易和替换交易“二选一”。', '同一 nonce 的每次尝试都记一行，tx_hash 唯一；同时监听所有 tx_hash，以链上实际上链的那一笔更新状态。', '“失败待处理”回到“已批准”之前，要确认所有历史 tx_hash 都没上链；原交易还可能上链时，重签只能用原 nonce（替换，或先发同 nonce 的取消交易）；确认原 nonce 已被取消交易占用后，才能换新 nonce 重发。', '止损：冻结该用户相关出款，联系用户追回，账本做应收记录；复盘后加告警（同一提币单出现两个不同 nonce 的交易）。'],
    fu: ['发出了取消交易，原提币就一定没发生吗？（不一定，原交易可能先被打包。）', '状态变更怎么防止并发重复推进？（条件更新：<code>WHERE status = 旧状态</code>。）'],
    trap: '认为“替换交易发出去了，原交易就作废了”。替换不是保证，结果要以链上为准。', ref: ['m08-6', 'm08-9'] },
  /* 旧 m17-2 */
  { sub: '提币与 Nonce', q: '设计交易所的提币系统，要求不丢钱、不重复出款、出事能马上止损。', lv: '高', type: '系统设计',
    pts: ['状态机：申请即冻结 → 风控（地址画像、KYT、行为异常、限额）→ 审批（大额人工，只能决定一次）→ 签名 → 广播 → 确认 → 扣减；失败才解冻。', '签名服务独立：私钥在 MPC 或 HSM 里，业务服务拿不到；每个热钱包地址集中分配 nonce，单写者发交易，卡单自动加速。', '资金：热钱包按水位调度；超过热钱包能力的大额走冷钱包流程，进入人工排队。', '安全：提币白名单、新地址冷静期、内部转账同样过风控；一键暂停提币开关（可按链、按币种）。上线前测试网回归、主网小额灰度。', '监控：提币延迟、热钱包水位、广播后未确认时长、链上与账本对账差额。'],
    fu: ['同一用户并发发起两笔提币，怎么防止超额？（冻结用条件更新。）', '广播后很久没确认，什么条件下才能判失败？'],
    trap: '广播超时就判失败退款，或者把签名私钥放进提币业务服务。', ref: ['m09-7', 'm08-9', 'm09-9'] },
  { sub: '提币与 Nonce', q: '签名服务的接口怎么设计？如果提币业务服务被攻破，攻击者能不能让签名服务签出一笔把钱转走的交易？', lv: '高', type: '系统设计',
    pts: ['签名服务只暴露“按提币单签名”，不暴露“签任意哈希”；入参是结构化的提币单 ID，由签名服务自己从可信库读取目标地址和金额并构造或解析交易。', '签名前做独立策略校验：目标地址是否在该提币单里、金额与账本冻结一致、单笔 / 时段限额、链 ID 正确（防重放），不通过就拒签并告警。', '审批证据：大额要求审批人的签名凭证（例如审批系统签过的批准消息），签名服务验签后才签。', '密钥：HSM 或 MPC，MPC 的多个分片放在不同网络域，业务服务拿不到任何分片；所有签名请求留不可篡改审计日志。', '限流和熔断：签名速率、单位时间出金总额超阈值自动停签，需要人工恢复。'],
    fu: ['HSM 和 MPC 各适合什么场景？（HSM 成熟、合规认可度高；MPC 无单点完整私钥，适合多链和分布式审批。）', '签名服务自己也被攻破怎么办？（靠热钱包限额和水位把损失封顶。）'],
    trap: '签名服务只校验调用方的 token，然后对传进来的原始交易直接签。业务服务被攻破就等于私钥被盗。', ref: ['m08-9', 'm08-5', 'm08-10'] },
  /* 旧 m17-2，改写为钱包岗视角（分层概念归领域总览） */
  { sub: '资金调度与对账', q: '热钱包的目标水位怎么算？调度服务什么时候从温钱包补、什么时候往外转？', lv: '初', type: '八股',
    pts: ['按历史提币量算：取过去 30 天最高单日提币，折成每小时峰值，乘以想覆盖的小时数，再加余量。', '算一算（示例）：BTC 最高单日提币 900，峰值每小时 37.5；覆盖 6 小时 = 225 BTC，加 50% 余量 ≈ 338 BTC。总托管 20,000 BTC 时约占 1.7%。', '调度规则（示例）：高于目标水位 120% 自动转出到温钱包；低于 50% 触发补充；补充有每日次数和单次上限。', '真实事故：2019 年币安热钱包被盗约 7,000 BTC（当时约 4,000 万美元），由 SAFU 基金兜底，说明热钱包要有上限。', '大额提币超过热钱包能力时不能“临时多补一点”，要进冷钱包流程排队。'],
    fu: ['热钱包放得太少会带来什么问题？（提币排队；冷钱包操作变频繁，人为风险上升。）'],
    trap: '说“热钱包越少越安全”。太少会让提币排队，还会让冷钱包操作变频繁，增加人为风险。要按提币量预测设水位。', ref: ['m09-7', 'm08-9'] },
  { sub: '资金调度与对账', q: '日终对账发现：USDT-TRC20 的链上余额比账本里用户余额总和少了 3,000 USDT。你怎么定位？', lv: '中', type: '场景排障',
    pts: ['先分层比：链上余额（各热、温、冷、充值地址）↔ 钱包库记录（充值、提币、归集、手续费）↔ 业务账本（用户余额 + 冻结 + 平台收入），定位差额出在哪两层之间。', '常见原因：已扣账但链上未出（或反过来）的提币；重组后未冲正的充值；归集或打 gas 的链上手续费没记账；被项目方黑名单冻结的地址；内部转账两边只记了一边。', '按时间二分：用每日快照找到差额第一次出现的日期，再按小时缩小，对着那段时间的流水逐笔核。', '处理：差额先挂“待查”科目，不能直接调平；查清后走审批的调整分录。', '改进：把对账从日终改成准实时（按批次或按小时），差额超阈值自动暂停该币种提币。'],
    fu: ['为什么链上余额应该“大于等于”账本，而不是正好相等？（平台手续费收入、自有资金都在链上。）'],
    trap: '对不上就写一条调整分录把差额抹平。抹平会把真实的漏洞或盗币藏起来。', ref: ['m09-9', 'm09-4'] },
  /* 旧 m17-2 */
  ],
  en: [
    { q: 'How does your block scanner detect a reorg, and what happens to a deposit you already credited?', zh: '扫块器怎么发现链重组（reorg）？确认数阈值怎么定？已经入账的充值遇到重组怎么办？',
      pts: ['For every block, store height, hash and parent hash; if the next block’s parent hash doesn’t match, you have a reorg.', 'Walk back block by block to the common ancestor, mark later blocks and uncredited deposits as orphaned, and reset the cursor.', 'Set confirmation thresholds per chain and amount, for example finalized for large ETH deposits and 1 to 6 confirmations on Bitcoin; it’s a safety versus speed trade-off.', 'If a credited deposit is reorged out, post a reversal entry instead of deleting it, freeze that user’s withdrawals and alert a human.', 'Cap the rollback depth, and stop and page someone if a reorg goes deeper.'],
      fu: 'Why can’t you just DELETE the old deposit record after a reorg?' },
    { q: 'A withdrawal was broadcast two hours ago and still isn’t on chain. Support wants to refund the user. What do you do?', zh: '线上一笔提币广播了 2 小时还没上链，用户催，客服想直接退款。你怎么查、怎么处理？',
      pts: ['Don’t refund yet, because the original tx can still land and the user would get paid twice.', 'Check whether it’s still in the mempool, whether a lower nonce is stuck, whether maxFeePerGas is below the base fee, and whether it was really broadcast.', 'Speed it up with a same-nonce replacement at a higher fee, or rebroadcast the raw tx if the node never got it.', 'Only refund once that nonce is used by another tx, or on UTXO chains once the inputs are spent, so the original can’t land.', 'Afterwards, alert on broadcast-but-unconfirmed time and add auto speed-up with limits on attempts and fees.'],
      fu: 'How would you speed up a stuck Bitcoin withdrawal?' },
    { q: 'Design an exchange withdrawal system that never loses funds, never pays out twice, and can be stopped instantly.', zh: '设计交易所的提币系统，要求不丢钱、不重复出款、出事能马上止损。',
      pts: ['Start with the state machine: freeze on request, then risk checks, approval, sign, broadcast, confirm and deduct; unfreeze only on real failure.', 'Keep signing in a separate MPC or HSM service, and give each hot wallet address a single writer that assigns nonces.', 'Manage hot wallet levels, and route payouts larger than the hot wallet can handle to a manual cold-wallet queue.', 'Add allowlists, a cooldown for new addresses and a kill switch per chain or asset, and roll out with testnet tests and small mainnet amounts.', 'Monitor withdrawal latency, hot wallet balance, unconfirmed time, and the gap between on-chain balances and the ledger.'],
      fu: 'A user sends two withdrawals at the same time. How do you stop them from overdrawing?' }
  ],
  /* 5. 实操题完整示范 */
  hands: [
    { t: '手写：扫块器的重组检测与回滚（Go）', time: '45 分钟', prompt: '<p>已有接口：<code>rpc.HeadNumber</code>、<code>rpc.BlockByNumber</code>、<code>rpc.BlockHashByNumber</code>；数据库里有 <code>blocks(chain, height, hash, parent_hash)</code>、<code>deposits</code>（部分唯一索引）和扫块游标。请写出 <code>Step()</code>：每次处理一个新高度；发现重组时回退到共同祖先，未入账充值标 orphaned、已入账充值冲正；回退深度超过上限要停下告警。不要求写 extract 的细节。</p>',
      ans: () => `<p>思路：游标记的是“已处理到的高度和它的哈希”。取下一块，先比父哈希；接得上就在一个事务里写充值、写块、推进游标；接不上就逐块往回找本地和节点哈希相同的高度。</p>${code('go', `
func (s *Scanner) Step(ctx context.Context) error {
	cur, err := s.store.Cursor(ctx, s.chain) // 已处理的最高块：Height, Hash
	if err != nil {
		return err
	}
	head, err := s.rpc.HeadNumber(ctx)
	if err != nil {
		return err
	}
	if cur.Height >= head {
		return nil // 已追平，等新块
	}
	blk, err := s.rpc.BlockByNumber(ctx, cur.Height+1)
	if err != nil {
		return err // 交给外层重试，不推进游标
	}
	if blk.ParentHash != cur.Hash {
		return s.rollback(ctx, cur)
	}
	deps := s.extract(blk) // 白名单合约 + 回执成功 + 收款地址在地址表
	return s.store.Tx(ctx, func(tx Tx) error {
		for _, d := range deps {
			// 部分唯一索引 (chain, tx_hash, log_index) WHERE status IN (pending, credited)
			if err := tx.InsertDepositIfAbsent(d); err != nil {
				return err
			}
		}
		if err := tx.SaveBlock(s.chain, blk.Number, blk.Hash, blk.ParentHash); err != nil {
			return err
		}
		return tx.SetCursor(s.chain, blk.Number, blk.Hash)
	})
}

func (s *Scanner) rollback(ctx context.Context, cur Cursor) error {
	for h, depth := cur.Height, 0; depth <= s.maxReorg; h, depth = h-1, depth+1 {
		local, err := s.store.BlockHash(ctx, s.chain, h)
		if err != nil {
			return err
		}
		remote, err := s.rpc.BlockHashByNumber(ctx, h)
		if err != nil {
			return err
		}
		if local != remote {
			continue // 这一块也被换掉了，继续往回找
		}
		// h 是共同祖先：一个事务里完成回滚
		return s.store.Tx(ctx, func(tx Tx) error {
			if err := tx.MarkOrphanedAbove(s.chain, h); err != nil { // pending -> orphaned
				return err
			}
			if err := tx.ReverseCreditedAbove(s.chain, h); err != nil { // credited -> reverted，写冲正分录
				return err
			}
			if err := tx.DeleteBlocksAbove(s.chain, h); err != nil {
				return err
			}
			return tx.SetCursor(s.chain, h, local)
		})
	}
	s.alert("reorg deeper than limit", cur.Height)
	return ErrReorgTooDeep // 停扫，人工介入
}
`)}<p>复杂度：正常每步一次 RPC 加一个事务；重组时最多 maxReorg 次哈希比对。入账（确认数达标后 credited）是另一个任务，按高度和确认数推进，不在这里做。</p><p>为什么 orphaned 记录不删：同一笔交易可能在新链上被重新打包，部分唯一索引不约束 orphaned，新记录能正常插入；旧记录留作审计。</p>`,
      rubric: ['正确性：先比父哈希再处理；回退找的是“本地与节点哈希相同”的块，而不是简单回退固定块数', '原子性：写充值、写块、推进游标在一个事务里；回滚的四步也在一个事务里', '资金：已入账的写冲正分录而不是删除；未入账的标 orphaned', '边界：RPC 失败不推进游标；超过最大深度停扫告警而不是无限回退', '能说清 orphaned 记录为什么不删、部分唯一索引为什么只约束活状态'] },
    { t: '手写：提币冻结与状态推进（SQL）', time: '30 分钟', prompt: '<p>表：<code>balances(user_id, asset, available, frozen)</code>、<code>withdrawals(id, user_id, asset, amount, fee, to_addr, status)</code>、<code>ledger(biz_id, kind, ...)</code>，其中 <code>(biz_id, kind)</code> 唯一。请写出：① 用户提交提币时的冻结；② 签名 worker 把提币单从 APPROVED 推进到 SIGNING；③ 链上确认后扣减冻结。要求同一用户并发提交两笔不会超额，同一提币单不会被两个 worker 同时处理，重试不会重复扣款。</p>',
      ans: () => `<p>核心是两个手法：余额用条件更新（不先查后改），状态用“WHERE 旧状态”的条件更新，并检查影响行数。</p>${code('sql', `
-- ① 冻结：一个事务内完成；:total = 金额 + 网络手续费
BEGIN;
UPDATE balances
   SET available = available - :total,
       frozen    = frozen + :total
 WHERE user_id = :uid AND asset = :asset
   AND available >= :total;          -- 影响 0 行 = 余额不足，ROLLBACK
INSERT INTO withdrawals (id, user_id, asset, amount, fee, to_addr, status)
VALUES (:wid, :uid, :asset, :amount, :fee, :to, 'FROZEN');
INSERT INTO ledger (biz_id, kind, user_id, asset, d_available, d_frozen)
VALUES ('WITHDRAW:' || :wid, 'FREEZE', :uid, :asset, -:total, :total);
COMMIT;

-- ② 状态推进：只有一个 worker 能抢到
UPDATE withdrawals
   SET status = 'SIGNING', worker = :me, updated_at = now()
 WHERE id = :wid AND status = 'APPROVED';
-- 影响 0 行 = 别人已推进或状态不对，直接放弃

-- ③ 链上确认后扣减：同样一个事务
BEGIN;
UPDATE withdrawals SET status = 'DONE'
 WHERE id = :wid AND status = 'BROADCAST';   -- 影响 0 行就 ROLLBACK
UPDATE balances SET frozen = frozen - :total
 WHERE user_id = :uid AND asset = :asset AND frozen >= :total;
INSERT INTO ledger (biz_id, kind, user_id, asset, d_available, d_frozen)
VALUES ('WITHDRAW:' || :wid, 'SETTLE', :uid, :asset, 0, -:total);
-- 重试时 (biz_id, kind) 唯一键冲突，整个事务回滚，不会重复扣
COMMIT;
`)}<p>为什么不用“先 SELECT 余额再 UPDATE”：两个请求同时读到余额 100，各扣 80，就超额了。条件更新让数据库在一行上串行判断。也可以用 <code>SELECT ... FOR UPDATE</code>，但要注意锁顺序和锁持有时间。</p>`,
      rubric: ['并发：余额用条件更新并检查影响行数，能解释“先查后改”为什么会超额', '状态机：每次推进都带 WHERE 旧状态，影响 0 行就放弃', '幂等：账本流水有业务唯一键，重试不会重复扣', '原子性：冻结时余额、提币单、流水在同一事务；扣减时状态和余额在同一事务', '能说出失败分支：审批拒绝或链上失败时 FROZEN / BROADCAST 怎么解冻，以及“已广播”为什么不能直接判失败'] }
  ],
  /* 6. 作品与简历 */
  proj: {
    best: [
      ['充值入账服务（Go）：扫块、确认数、重组回滚、outbox 通知、日终对账', '你懂“恰好入账一次”，而且有测试证明：重扫、重组、进程崩溃后都不重不漏', ['m01-9', 'm01-10', 'm01-8']],
      ['托管钱包服务：HD 地址、提币状态机、nonce 分配、卡单加速、独立签名服务', '你能处理提币最难的“已广播未确认”状态，知道签名服务怎么和业务隔离', ['m08-10', 'm08-11', 'm15-1']],
      ['多链充值识别笔记或小工具：同一套接口支持 EVM、Tron、BTC（或 Solana）', '你理解不同链的交易模型差异，接新链时知道先评估什么', ['m06-11', 'm06-1', 'm06-7']]
    ],
    resume: '<ul><li>负责 ETH / TRON 充值入账服务：用部分唯一索引 + 入账与 outbox 同事务实现恰好一次入账，支持 12 块内重组自动回滚；上线后连续 6 个月日终对账差额为 0，单链峰值约 200 块 / 分钟追块（数字换成你自己的）。</li><li>重构热钱包提币的 nonce 分配：从“每次问节点要 pending nonce”改为按地址单写者 + 数据库分配，配合同 nonce 自动加速；卡单率从约 3% 降到 0.2%，消除了一类重复出款风险（作品项目可写“压测与故障注入下”的数据）。</li></ul>',
    avoid: ['只写“熟悉区块链原理、精通 Solidity”。钱包组要的是后端功底和资金一致性，不是合约开发。', '写“参与交易所钱包系统开发”却讲不出自己负责的模块、数据量和一次事故。', '作品只有一个调用 RPC 的脚本，没有数据库、没有幂等、没有测试。', '把测试网私钥、API key 或助记词提交到公开仓库。面试官会看，这一条直接减分。', '堆砌十几条链的名字。说清一两条链的充值识别细节比列名字有用。']
  },
  /* 7. 模拟面试 */
  mock: { scene: '技术二面 · 60 分钟 · 交易所钱包组', turns: [
    ['面', '我们先从充值说起。一笔 USDT-ERC20 充值，从链上发生到用户看到余额，你们系统里经过哪几步？每步落什么数据？'],
    ['差', '扫块服务监听到转账事件，确认够了就给用户加余额，然后发个 Kafka 消息通知前端。', '只有主干，没有数据：没说校验合约地址和回执状态，没说幂等键，“加余额再发消息”正好是丢消息的写法。'],
    ['好', '分四步。扫块按高度推进，存块哈希和父哈希；识别时只认白名单合约的 Transfer 日志，回执 status 为 1，收款地址在我们的地址表里，写 deposits，状态 pending，幂等键是链 ID、tx_hash、log_index。确认数达到阈值后，在一个事务里把状态改成 credited、写账本流水、写 outbox；relay 再异步投 Kafka，消费方按 deposit_id 去重。', '步骤和每一步的表都说清了，主动点出幂等键和 outbox，面试官接下来只能往深处追问。'],
    ['面', '好。那重组发生时，已经 credited 的那笔怎么办？用户可能已经拿去交易了。'],
    ['差', '把那条充值记录删掉，再把余额扣回来。', '删记录会丢审计线索；也没考虑余额不够扣（用户已经花掉）的情况。'],
    ['好', '不删记录，状态改成 reverted，写一条冲正分录。用户余额可能变成负数，这时要冻结他的提币并告警，进人工处理。所以确认数要按金额分级，大额等到 finalized，就是为了尽量不走到这一步。', '处理了“已花掉”的边界，并把确认数策略作为预防手段引出来，说明理解了取舍。'],
    ['面', '换个话题。一笔提币广播 2 小时没上链，客服说用户在骂，想先退款，你同意吗？'],
    ['差', '同意，可以先退款，然后把那笔交易取消掉。', '最危险的答案：取消交易不保证生效，原交易上链后用户会同时拿到币和退款。'],
    ['好', '不同意。原交易还可能上链。我先查它在不在交易池、前面有没有更小的 nonce 卡着、maxFee 是不是低于现在的 base fee。然后用同一个 nonce 提高费用替换。只有链上确认这个 nonce 已经被别的交易占用，才能判失败解冻。对客服，我可以给一个“处理中、预计多久”的口径。', '原则清楚，排查顺序具体，还照顾到了客服的实际诉求，不是只会说不行。'],
    ['面', '（打断）你说同一个 nonce 替换，那如果加速那一刻代码写错了，用了新 nonce 呢？'],
    ['好', '那就是两笔独立交易，可能都上链，用户收到两次钱。防法有三个：nonce 只在提币单创建签名时分配一次，加速只改费用；同一提币单的每次尝试都记一行并全部监听；加一条告警，同一提币单出现两个不同 nonce 就立刻暂停该热钱包出款。', '被打断后没有慌，直接给出根因和三层防护，最后一条告警说明有线上经验。'],
    ['面', '最后一个问题：你们的签名服务，如果提币服务被黑了，攻击者能直接让它签名转走热钱包吗？'],
    ['好', '我们的签名服务不接收原始交易，只接收提币单 ID。它自己从库里读地址和金额、核对账本冻结记录、检查限额，再构造交易签名。另外有单位时间出金上限，超了自动停签。所以提币服务被黑，最多能推动已经存在的合法提币单，损失被热钱包水位和限额封顶。', '讲清了信任边界和“损失封顶”的思路，比“我们用了 MPC 很安全”具体得多。']
  ] },
  /* 8. 收尾 */
  ask: [
    '团队现在支持多少条链、多少个币种？每月上新几个？（判断工作量和是否天天在赶上新。）',
    '签名用的是 HSM、MPC 还是第三方托管？钱包组能接触到签名服务的代码吗？（判断你能学到多深的密钥体系。）',
    '最近一年钱包组最严重的一次事故是什么，后来改了什么？（看团队有没有复盘文化，也提前知道坑在哪。）',
    '值班怎么排？一个人大概多久轮一次，夜里出事的平均处理时长？（7×24 是这个岗位的常态，问清楚强度。）',
    '对账做到什么粒度，日终还是准实时？差额谁负责跟？（看资金安全的成熟度。）',
    '薪资里现金、奖金和代币各占多少？代币有没有锁仓和归属期？（加密行业常见代币薪酬，要问清。）'
  ],
  red: [
    '要求你用个人钱包或个人账户“先垫付测试资金”“帮忙收款转账”。这是求职诈骗或洗钱的常见套路，直接拒绝。',
    '面试中让你下载不明安装包、运行陌生仓库的代码或“测试项目”。冒充交易所招聘、在测试项目里藏木马偷钱包的事件屡见报道。',
    '公司说不清自己的牌照和注册地，或者只用 Telegram 联系、没有正式邮箱和合同。',
    '钱包组没有独立签名服务、私钥直接放在业务服务的配置文件里。入职后出事你很可能要背锅。',
    '薪资大部分用公司自己发的代币支付，且没有明确的流通和归属条款。'
  ],
  check: [
    '能在 5 分钟内画出充值链路和提币状态机，并说出每一步落什么表。',
    '能说出 ERC-20 充值识别的三个丢钱错误和对应防法。',
    '能解释部分唯一索引和 outbox，为什么普通唯一键和“先入账再发消息”都不行。',
    '能手写扫块器的重组检测与回滚，30 分钟内写完。',
    '能写出提币冻结的条件更新 SQL，解释为什么“先查后改”会超额。',
    '能讲清 nonce 分配、卡单加速、什么时候才能判提币失败。',
    '能说出 Tron、BTC、Solana 各一个和以太坊不同的充值识别要点。',
    '能讲一次对账差额或线上事故的排查过程（作品里的也算），带时间线和数字。',
    '简历里每个项目都能被追问三层“为什么”。'
  ],
  sources: [
    ['OKX：Staff/Senior Java Engineer, OKX Web3 Wallet（自托管钱包岗，nonce、卡单、重组的职责与充提相通）', 'https://job-boards.greenhouse.io/okx/jobs/7821268003'],
    ['Bybit：Principal/Lead Blockchain Development Engineer (Java)（新链充提接入）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4947352101'],
    ['Kraken：Backend Crypto Engineer（充提与质押服务，2026-06 发布，已关闭）', 'https://jobs.blockchaincapital.com/companies/kraken/jobs/83806712'],
    ['Glassdoor：Binance 后端面经汇总', 'https://static.glassdoor.sg/Interview/Binance-Backend-Engineer-Interview-Questions-EI_IE1816824.0,7_KO8,24.htm'],
    ['Glassdoor：Coinbase 后端面经汇总', 'https://www.glassdoor.com.au/Interview/Coinbase-Backend-Developer-Interview-Questions-EI_IE779622.0,8_KO9,26.htm']
  ]
});
})();
