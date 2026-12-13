/* ---------- M18 钱包与托管（2/3）：M18.2 钱包后端与链接入工程师 ---------- */
(() => {
CUR = 'm18-2';
roleGuide({ id: 'm18-2', role: '钱包后端与链接入工程师', nav: '钱包后端与链接入工程师', title: 'M18.2 钱包后端与链接入工程师：面试指导', desc: '帮你准备钱包 App 和钱包服务商的后端面试：多链 RPC 网关、资产与历史聚合、交易模拟与风险提示、Gas 估算、交易状态跟踪、账户抽象，附两道可运行的手写题和一场模拟面试；20 道高频题',
  /* 1. JD 拆解 */
  jd: [
    ['Go、Java 或 Node.js（TypeScript）后端；MySQL / PostgreSQL、Redis、Kafka，高并发与高可用', '不考框架 API，考“读多写少的链上数据怎么缓存才不出错”：余额缓存什么时候失效、按哪个区块取数、一个上游挂了怎么降级。', '一个带压测数字的资产查询服务：缓存命中率、P99 延迟、上游故障时的表现（<a href="#m04-9">M04.9</a> 的 RPC 网关可以直接拿来改）'],
    ['多链 RPC / API 集成、区块与交易解析、多链多资产索引（imToken、Trust Wallet 等 JD 原文）', '问 429 和节点落后怎么处理、负载均衡到不同节点后数据为什么前后矛盾、重组时历史记录怎么改。', '<a href="#m01-8">M01.8</a> 索引器 + 重组测试用例；一份“这条链接了几家供应商、怎么切换”的设计说明'],
    ['资产同步、价格与行情聚合、Token / NFT / Account API（OKX Web3 Wallet、Gate 钱包方向的职责描述）', '系统设计必考：“打开钱包首页，几十条链的余额和历史怎么在 1 秒内出来”；追问垃圾代币、地址投毒、rebase 代币。', '一个多链资产与历史聚合 API：Multicall 批量查余额、按地址分区的转账表、垃圾代币过滤规则'],
    ['交易构建与广播、Gas、nonce、交易状态跟踪；排查卡单、重复交易', '问 <code>eth_feeHistory</code> 怎么用、L2 的 L1 数据费怎么估、交易“消失”了是 dropped 还是 replaced。', '本篇实操题 2 的费用估算函数；<a href="#m15-1">M15.1</a> 托管钱包 Demo 里加一段故障注入测试'],
    ['交易模拟、DApp 签名请求、授权管理与风险提示（OKX Web3 Wallet、Gate 钱包方向写明授权管理和交易模拟，国内钱包团队的招聘帖写明“钱包预执行：交易模拟”）', '让你设计模拟服务，再追问：链下签名（Permit）模拟不出来怎么办、模拟成功上链却失败是为什么。', '本篇实操题 1：从模拟日志算出资产变化并标出危险授权；能讲 2025 年 Bybit 事件里“签名界面被篡改”的教训'],
    ['接入新链与 L2：EVM、Tron、Solana，部分团队还有 BTC、Cosmos、Move 链', '问一条非 EVM 链从“能查余额”到“能发交易”要做哪些事；Solana 的 blockhash 过期、Tron 的能量估算是高频点。', '一份接入笔记：同一套接口（余额、历史、构建、广播、状态）在 EVM 和一条非 EVM 链上的实现差异'],
    ['加分：账户抽象（ERC-4337、EIP-7702）、Gas 代付、WalletConnect、Swap 与跨链接入', '问 Bundler 和 Paymaster 后端做什么、代付怎么防薅、EIP-7702 授权该怎么提示用户。', '<a href="#m08-8">M08.8</a> 的账户抽象笔记，加一个带额度策略的代付签名服务原型'],
  ],
  titles: [
    { id: 'wallet-backend', n: '钱包后端开发工程师', en: 'Wallet Backend Engineer', alias: ['Staff/Senior Java Engineer, OKX Web3 Wallet', 'Backend Engineer, Java - Web3 Wallet', 'Senior Backend Engineer (Go)', 'Senior Backend Engineer, Cloud Wallet', 'Web3 研发工程师（钱包方向）', '资深钱包后端开发工程师', 'Web3 钱包开发工程师'],
      who: '为自托管钱包 App 写服务端，产出资产、代币列表、交易历史、交易构建与广播、状态跟踪这些接口。用户私钥在客户端，不经过它。',
      week: ['接一个产品需求：新链开 Swap 入口、给某类 DApp 签名请求补解析、交易历史加一种类型。拆成接口和表结构，写设计说明。', '查两三单用户反馈：余额不对、交易一直“处理中”、链上成功但 App 没更新。查日志、节点数据和回执，给结论并修。', '跟一条新链或新 L2 的接入：地址格式、手续费、确认规则、节点供应商，配进资产同步和广播链路。', '看服务面板：上游 RPC 错误率、资产接口 P99、广播成功率，调限流、降级和缓存失效规则。', '做代码评审，补监控和告警；轮到值班就处理夜里的告警。'],
      not: '不做交易所的充值、提币和热钱包，那是 <a href="#m19-1">M19.1</a> 的充提开发。最容易投错：OKX、Binance 名字带“Web3 Wallet”的岗是这张卡，交易所钱包岗是那张卡。不写钱包 App 的界面和本地签名，那是 <a href="#m18-1">M18.1</a> 钱包客户端；不实现 MPC 签名协议，那是 <a href="#m18-3">M18.3</a>。全链区块解析和链上行情交给下一张卡的链上数据开发。',
      duties: [
        ['负责地址管理、资产同步、交易构建、广播、上链确认、Gas 估算、nonce 管理和交易状态跟踪（OKX Web3 Wallet）；资产管理、代币列表、交易历史、亿级数据存储（Gate 钱包方向）', '每个模块一套接口和表。资产表按地址和链分区；交易表记下从构建到最终状态的每一步。日常就是改这些链路、加新资产类型。', '系统设计：钱包首页几十条链的资产 1 秒内出来；追问缓存什么时候失效、垃圾代币怎么不计入总资产。', '本篇高频题“资产与交易历史服务”的口述稿，加 <a href="#m04-9">M04.9</a> RPC 网关的压测数字'],
        ['排查卡单、重复提交、状态不一致、链上成功但业务系统没反映（OKX Web3 Wallet）；网络拥堵、Nonce 冲突时保持稳定（Gate 钱包方向）', '按交易哈希查节点、交易池和回执，判断是 dropped、replaced 还是根本没广播出去；写补偿任务把状态补齐。', '场景排障：用户说转账 20 分钟没到。面试官给出 nonce、Gas 和节点返回，让你说下一步查什么。', '<a href="#m08-6">M08.6</a> 和 <a href="#m08-7">M08.7</a> 的笔记，加本篇实操题 2'],
        ['已支持 EVM、Tron、Solana，持续接入新公链、L2 和资产标准（OKX Web3 Wallet）；熟悉 EVM 与 Solana，Move / Sui 优先（Gate 钱包方向）', '给新链补地址校验、余额和历史同步、交易构建、费用估算、确认判断。每条链留一份接入文档。', '问一条非 EVM 链从“能查余额”到“能发交易”要做哪些事；Solana blockhash 过期、Tron 能量是常考点。', '一份 EVM 和 Solana 的对照接入笔记（<a href="#m06-8">M06.8</a>、<a href="#m06-11">M06.11</a>）'],
        ['钱包预执行：交易模拟、Gas 估算与错误检测；跟踪失败、替换、重组（区块链基础设施公司，rebase 招聘帖）；加分：EIP-4337 / EIP-7702 智能账户，熟悉 Turnkey、Privy 等托管方案（Gate 钱包方向）', '发交易前用 <code>eth_call</code> 或 trace 预执行，把失败原因翻成用户看得懂的话；把智能账户和普通账户接进同一套交易接口。', '问模拟成功、上链却失败的原因；问 UserOperation 和普通交易在状态跟踪上有什么不同。', '本篇实操题 1；<a href="#m08-8">M08.8</a> 账户抽象笔记'],
        ['Java 5–10 年，并发、JVM、Spring；幂等、重试、补偿、缓存、消息队列、分布式锁（OKX、Binance）；Go 微服务、Kafka、亿级数据存储（Gate、Trust Wallet）', '国内团队 Java 和 Go 各半；海外多用 Go、TypeScript，Ledger 用 Scala。面试先过语言和中间件，再考链上。', '一面：线程池参数、Redis 缓存一致性、Kafka 重复消费；手写一道 LRU 或限流。', '一个带压测数据的 Go 或 Java 服务，README 写清幂等和降级设计']
      ],
      lv: ['考语言、MySQL、Redis、Kafka，再加交易结构、nonce、Gas 和一道卡单排障。能独立负责一个模块，例如交易历史或广播，就够了。', '多考多链资产平台怎么设计、新链接入怎么标准化、上游供应商出事怎么降级，以及你怎么推动产品、客户端、安全几方一起上线。OKX、Gate 2026 年的 JD 还写了用 AI 编程工具，资深面会问你怎么校验 AI 写的代码。'],
      must: ['用户一笔 EVM 转账在 App 上显示“处理中”已经 30 分钟。列出你要查的 5 个数据（库里的字段和链上接口），说明每个能排除什么。', '同一用户在手机和浏览器插件上同时发交易，nonce 冲突，其中一笔被替换。后端能做什么？哪些只能交给客户端？', '产品要在交易历史里把一笔 Swap 显示成“用 100 USDC 换了 0.03 ETH”。从一份交易回执开始，说出你怎么解析出这两条资产变化，哪些情况会解析错。'],
      study: ['m04-9', 'm01-8', 'm08-6', 'm08-7', 'm03-3', 'm08-8'],
      src: [['OKX · Staff/Senior Java Engineer, OKX Web3 Wallet', 'https://job-boards.greenhouse.io/okx/jobs/7821268003', '2026-07'], ['Binance · Backend Engineer, Java - Web 3 Wallet', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002679101', '2026-10'], ['Gate · Web3 研发工程师（资深）— 钱包方向', 'https://jobs.lever.co/gate/895f9630-5b85-4785-88c8-40b5ff077ef0', '2026-09'], ['区块链基础设施公司 · 资深钱包后端开发工程师（rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1027', '2026-01'], ['Trust Wallet · Senior Backend Engineer (Go)', 'https://jobs.ashbyhq.com/trust-wallet/f368ed72-a108-47dd-9599-916e20f603d4', '2025-12'], ['Ledger · Senior Backend Engineer（Cloud Wallet 团队）', 'https://jobs.ashbyhq.com/ledger/802e6373-8b58-4a64-b30a-74f7e84ee00c', '2026-10']] },
    { id: 'onchain-data', n: '链上数据开发工程师（多链解析）', en: 'Onchain Data Engineer', alias: ['Senior/Staff Engineer - Blockchain Parsing', 'Senior/Staff Engineer - Web3 - Onchain Data', 'Senior Engineer, Backend (Data Platform)', 'Web3 研发工程师（资深）— 行情 / 数据中台方向', '链上数据开发工程师', 'Web 钱包开发工程师（交易解析 / 链上数据）'],
      who: '把几十到几百条链的原始区块解析成钱包、DEX、浏览器能直接用的数据，产出代币、价格、交易解析和垃圾代币标签这些数据服务。',
      week: ['给一条新链写或改解析器：取块、解码交易和日志、还原内部转账，接进统一数据模型。', '看数据质量面板：各链延迟、缺块、解析失败率、价格异常，挑最差的一条修。', '处理一个业务方需求：钱包要新的交易类型展示，DEX 榜单要新指标，风控要一类地址标签。', '回填或重算一段历史数据，和节点数据比对一致后再切换。', '调实时链路：Kafka 积压，计算任务的延迟和背压。'],
      not: '不写看板和研究报告，也不定义协议指标口径，那是 <a href="#m22-1">M22.1</a> 链上数据分析；不负责钱包的交易构建和广播，那是上一张卡；不运维节点集群，那是 <a href="#m24-4">M24.4</a> 节点与 RPC 基础设施。容易混的是交易所行情系统（<a href="#m19-2">M19.2</a>）：这张卡的行情来自链上 DEX 池子，不来自撮合引擎。',
      duties: [
        ['解析 EVM、UTXO、Cosmos、Move 等数百条链的数据，转成钱包、浏览器、CeFi 要的数据，管理每条链 PB 级的完整历史（OKX Blockchain Parsing）', '按链的类型写解析框架：区块和交易结构化、事件解码、余额变化计算。历史数据分冷热存储。', '系统设计：同一套数据模型怎么同时装下 UTXO 和账户模型；重组时已经下发的数据怎么撤回。', '<a href="#m01-8">M01.8</a> 索引器的重组回滚测试，加一条 UTXO 链的解析笔记（<a href="#m06-1">M06.1</a>）'],
        ['区块、交易、事件日志的解析与解码（Log Decode、Trace 解析、内部交易还原），抽象多链数据模型和通用解析框架（Gate 数据中台方向）', '用 ABI 解码事件，用 trace 还原合约内部的原生币转账；没有 ABI 的合约，按函数选择器和事件签名库识别。', '现场给一段回执日志，让你说出是哪种代币转账、金额多少；追问为什么只看 Transfer 事件会漏数据。', '<a href="#m03-3">M03.3</a> 和 <a href="#m02-5">M02.5</a> 的练习，加一个自己写的事件解码小工具'],
        ['流式区块链数据平台：代币、价格和垃圾代币数据的摄取、转换与交付，建数据质量和可观测体系（Phantom Data Platform）；地址标签、风险检测、DEX 热榜、代币评分（OKX Onchain Data）', '维护代币元数据和价格：从 DEX 池子算价格，剔除低流动性池子的假价格；给空投钓鱼代币打标签。', '问一个新代币的价格从哪来、池子被操纵怎么办；问垃圾代币的判定规则和误杀怎么处理。', '一份价格与垃圾代币规则说明，配样例数据和误判记录'],
        ['链上行情、DEX 池子数据、K 线的实时采集、聚合与推送（WebSocket / gRPC Streaming），熟悉状态管理、背压、Exactly-Once（Gate 行情方向）；链上数据采集、DEX 协议解析、实时处理（rebase 招聘帖）', '把池子的 Swap 事件聚合成成交流和 K 线，推给 App 和交易模块；断线重连后不重不漏。', '问 Kafka 加流计算怎么做到 Exactly-Once；问 Uniswap V3 池子价格怎么从 <code>sqrtPriceX96</code> 算出来。', '<a href="#m10-7">M10.7</a> 聚合器后端的池子状态部分；<a href="#m09-8">M09.8</a> 行情系统的推送设计']
      ],
      lv: ['考 Java 或 Go、Kafka、数据库索引，再加一道日志解码和一道重组处理。能独立维护一两条链的解析就够。', '多考统一数据模型和解析框架怎么设计、PB 级历史怎么存和回填、多区域部署，以及怎么给钱包、DEX、风控几个业务方定数据接口和质量标准。'],
      must: ['一笔交易里，一个合约先收了 1 ETH，又转给三个地址。回执里没有任何日志。你怎么找出这三笔转账并写进交易历史？', '某代币昨天价格正常，今天在一个小池子里被拉高 100 倍，用户钱包首页总资产跟着暴涨。你的价格服务应该怎么防？', '某条链出现 5 个块的重组，下游钱包和推送已经消费了旧数据。你的管道怎么发撤回？下游怎么做到幂等？'],
      study: ['m01-8', 'm04-10', 'm03-3', 'm12-4', 'm10-7', 'm09-8'],
      src: [['OKX · Senior/Staff Engineer - Blockchain Parsing', 'https://job-boards.greenhouse.io/okx/jobs/8157974003', '2026-11'], ['OKX · Senior/Staff Engineer - Web3 - Onchain Data', 'https://job-boards.greenhouse.io/okx/jobs/7990958003', '2026-09'], ['Phantom · Senior Engineer, Backend (Data Platform)', 'https://jobs.ashbyhq.com/phantom/b7d0a7f7-c1d0-43c3-936f-c97ff46ee72e', '2026-11'], ['Gate · Web3 研发工程师（资深）— 行情 / 数据中台方向', 'https://jobs.lever.co/gate/a98691de-7f6e-47c4-be78-1ebe7fd504c1', '2026-09'], ['香港交易平台 · 链上数据开发工程师（rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1399', '2026-12']] },
    { id: 'waas', n: '嵌入式钱包 / 钱包基础设施后端工程师', en: 'Backend Engineer, Wallet Infrastructure', alias: ['Software Engineer, Privy', 'Backend Engineer, Privy', 'Infrastructure Engineer, Privy', 'Engineering - Backend（Turnkey）', 'Software Engineer, Developer (Wallets and Onchain Tools)'],
      who: '给别的公司的 App 提供开箱即用的钱包 API 和 SDK，产出多租户的钱包创建、签名策略、登录身份和链上抽象接口；私钥放在 TEE 或 MPC 里。',
      week: ['和一个客户（交易 App、支付公司）对需求：服务端钱包、批量建地址、一条新链的签名。写规格，很多时候你就是产品经理。', '改签名服务或策略引擎：加一种签名格式，或加一条“单笔超过限额要二次确认”的策略。', '值守多租户 API：看每月几十亿次请求的延迟和错误率；大客户流量突增时调配额。', '写对外文档、SDK 示例和变更说明；回答客户工程师的集成问题。', '和安全团队评审一次改动：enclave 镜像更新、私钥导出流程、审计日志。'],
      not: '不实现 MPC 和门限签名协议本身，那是 <a href="#m18-3">M18.3</a>；不负责某一个钱包 App 的资产页和交易历史，那是第一张卡。Privy、Alchemy 另招 Forward Deployed / Solutions Engineer，主要帮客户集成，写的生产代码少得多，别混。也不同于机构托管（Fireblocks、Cobo 的企业托管）：这里的终端用户大多是普通 C 端用户，按租户和调用量计费。',
      duties: [
        ['设计和构建支撑钱包、身份和链上基础设施的后端系统，做给 Privy 和 Stripe 内部团队用的平台原语和 API（Privy Software / Backend Engineer）', '设计多租户 API：每个开发者应用是一个租户，钱包、用户、策略都挂在租户下；接口要向后兼容。', '系统设计：设计一个钱包即服务 API，用邮箱登录后建钱包并签名；追问租户隔离、限流、幂等键。', '一个小型 WaaS 原型：建钱包、签名、查余额三个接口，带 API Key 和租户隔离；参考 <a href="#m08-12">M08.12</a>'],
        ['开发运行在安全计算环境里的签名基础设施；加分：TEE、HSM、门限签名（Turnkey）；硬件 enclave 和多区域低延迟 API（Privy）', '把签名放进 enclave：业务服务只发签名请求和策略上下文，enclave 校验策略后才签，私钥不出 enclave。', '问为什么不直接用云 KMS；问 enclave 怎么证明自己跑的是哪个版本的代码（远程证明）；问私钥导出流程怎么防滥用。', '<a href="#m07-6">M07.6</a> 和 <a href="#m08-5">M08.5</a> 的笔记，加一张签名请求从 API 到 enclave 的时序图'],
        ['管理每月服务数十亿请求的多租户基础设施，负责构建、部署和可观测性（Privy Infrastructure Engineer）', '维护 TypeScript、Terraform、Cloudflare、AWS 这套栈：发布流水线、灰度、按租户拆分的监控。', '问一个租户流量暴涨怎么不拖垮别人；问签名服务多区域部署时，怎么避免两个区域用掉同一个 nonce。', '一份 Terraform 部署脚本，加一张按租户拆分的监控面板截图'],
        ['服务端 API 加多语言客户端库，重视 API 与 SDK 设计、文档和上手流程；要求懂用户认证、IAM 和公钥密码学（Coinbase CDP Wallets and Onchain Tools）', '每个接口同时出 TypeScript、Go、Python SDK 和文档；把邮箱、Passkey、社交账号登录接到钱包创建上。', '现场评审一个 API 设计：错误码、分页、幂等；问 Passkey 登录后怎么解锁钱包。', '一个发布过的 SDK 或开源贡献，带完整 README 和示例；<a href="#m03-6">M03.6</a> 的后端验签练习']
      ],
      lv: ['考 TypeScript 或 Go 后端、API 设计、数据库迁移和测试，加一道认证题（OAuth、JWT、WebAuthn）。这类公司海外居多，面试全英文。', '多考多租户架构、TEE 和密钥生命周期、事故处理，以及没有产品经理时能不能和客户一起定需求。Privy 的 JD 直接写了“你常常就是 PM”。'],
      must: ['设计一个“邮箱登录就有钱包”的服务：用户换手机、丢了邮箱怎么恢复？哪一步最容易让平台方单方面拿到私钥？', '一个大客户要求服务端钱包每秒发 200 笔 USDC 转账。签名、nonce 和广播分别怎么扩展？限流放在哪一层？', '开发者在控制台配了策略“只能和白名单合约交互”。这条策略在哪里执行才可信？如果在 enclave 外执行，会怎样被绕过？'],
      study: ['m08-12', 'm08-5', 'm07-6', 'm03-6', 'm08-6', 'm08-8'],
      src: [['Stripe · Software Engineer, Privy（2025-09 发布，仍在招）', 'https://stripe.com/jobs/search?gh_jid=7235875', '2026-12'], ['Stripe · Infrastructure Engineer, Privy', 'https://stripe.com/jobs/search?gh_jid=7462961', '2026-01'], ['Stripe · Backend Engineer, Privy（已关闭）', 'https://jobs.generalcatalyst.com/companies/stripe/jobs/89442000-backend-engineer-privy', '2026-08'], ['Turnkey · Engineering - Backend（2025-04 发布，仍在招）', 'https://jobs.ashbyhq.com/turnkey/346afd67-a6b9-4fb4-b3fb-19e54baf71e0', '2026-12'], ['Coinbase · Software Engineer, Developer (Wallets and Onchain Tools)（已关闭）', 'https://jobs.blockchaincapital.com/companies/coinbase/jobs/70029669', '2026-03']] }
  ],
  /* 2. 面试流程 */
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '动机、主语言、能否中英文沟通、是否接受值班、地区与远程、期望薪资', '说不清钱包后端和交易所充提后端的区别；简历上只有“熟悉区块链”，没有一个链上数据相关的项目'],
    ['在线笔试（部分海外团队）', 'CodeSignal / HackerRank 一类平台，60–90 分钟', 'LeetCode 中等难度：哈希、堆、区间合并、LRU 缓存一类设计题', '只过样例不处理边界；把大整数金额当 float 处理'],
    ['技术一面', '视频 60 分钟', '语言基础（Go 并发与 context，或 Java 并发与 JVM，或 Node 事件循环）+ 数据库索引与事务、Redis 缓存、Kafka + 1 道算法；穿插 nonce、Gas、交易结构等基础题', '说不清缓存穿透、击穿和一致性；分不清 <code>latest</code>、<code>safe</code>、<code>finalized</code>'],
    ['技术二面（钱包后端组）', '视频 60–90 分钟', '系统设计（资产页、RPC 网关、模拟服务三选一或组合）+ 场景排障（余额跳变、交易卡住、模拟与链上不一致）', '设计里每次请求都直连节点；把模拟结果当成链上一定会发生的结果'],
    ['交叉面 / 主管面', '45–60 分钟', '项目深挖：支持多少条链、QPS 多大、上游供应商出过什么事故、你怎么做的降级', '讲不出自己负责的部分和具体数字；把供应商 SDK 的能力说成自己做的'],
    ['HR 终面与背调', '30 分钟', '薪资结构（现金、奖金、代币）、入职时间、背景调查', '不问清代币部分的锁仓和归属期'],
  ],
  roundsNote: '<p>钱包后端岗位的公开面经很少，上表是按招聘要求和交易所、Coinbase 等公司公开的工程面试流程整理的“常见做法”。国内团队（OKX Wallet、imToken、Bitget Wallet 等）一般是两到三轮技术面加 HR 面，很少有笔试；海外团队（Coinbase、Phantom、MetaMask 所在的 Consensys）常在前面加一轮在线笔试，后面是几场虚拟现场面。和交易所充提岗相比，钱包后端二面更常考“读”的系统：多链资产怎么聚合、RPC 怎么扛量、模拟和风险提示怎么做；“写”的部分（nonce、Gas、广播）多出现在托管钱包服务商的面试里。少数创业团队会给 take-home，例如“写一个多链余额查询服务”，时长和形式以招聘方告知为准。</p>',
  /* 3. 备考路线 */
  plan: {
    w2: [
      ['第 1–2 天', '复习交易结构、JSON-RPC 和区块标签；用 go-ethereum 查一个地址的余额、nonce、一笔交易的回执和日志，手动解码一条 Transfer', ['m01-4', 'm01-5', 'm01-7']],
      ['第 3–4 天', '读 RPC 网关设计与实现：多供应商路由、健康检查、缓存、限流；自己补“按块号钉住请求”和“只缓存已最终确认的数据”两条规则', ['m04-6', 'm04-8', 'm04-9']],
      ['第 5–6 天', '索引器与重组；设计一张“地址 × 转账”表，能回答“这个地址在这条链上有哪些代币、哪些历史”', ['m01-8', 'm02-5', 'm03-3']],
      ['第 7–8 天', 'Gas 与 nonce：<code>eth_feeHistory</code>、L2 费用、加速与取消；做本篇实操题 2', ['m08-6', 'm08-7', 'm03-7']],
      ['第 9–11 天', '交易模拟与风险提示：授权、Permit 与 EIP-712、地址投毒、前端被篡改；做本篇实操题 1', ['m03-6', 'm03-8', 'm13-5', 'm08-3']],
      ['第 12–14 天', '非 EVM 链和账户抽象各写一页笔记（BTC、Solana、Tron 的构建与广播；ERC-4337 与 EIP-7702）；按本页 20 题口述，对着模拟面试练两遍', ['m06-1', 'm06-8', 'm06-11', 'm08-8']],
    ],
    w4: [
      ['第 1 周', '链上基础与读链：交易结构、节点与 RPC、区块标签、HD 钱包派生；用 go-ethereum 写读链小工具', ['m01-4', 'm01-5', 'm01-7', 'm08-2', 'm04-6']],
      ['第 2 周', '作品一：多链资产与历史聚合服务（索引器 + 地址转账表 + Multicall 余额 + 垃圾代币过滤），接在自己的 RPC 网关后面', ['m01-8', 'm04-8', 'm04-9', 'm02-5']],
      ['第 3 周', '作品二：交易模拟与风险提示 API（资产变化、授权检测、EIP-712 解码），加上费用估算接口和交易状态跟踪', ['m08-3', 'm08-7', 'm03-6', 'm03-7', 'm13-5']],
      ['第 4 周前半', '多链与新账户模型：BTC 的 UTXO 与 PSBT、Solana 的优先费与 blockhash、Tron 的能量；ERC-4337 与 EIP-7702', ['m06-1', 'm06-2', 'm06-8', 'm06-11', 'm08-8', 'm08-12']],
      ['第 4 周后半', '托管侧补课（nonce 分配、对账、代付），整理两个作品的 README 和压测数据；按本页 20 题和模拟面试各过两遍', ['m08-10', 'm08-11', 'm15-1', 'm16-5']],
    ]
  },
  /* 4. 高频题 */
  list: [
    /* ---------- 多链 RPC 接入 ---------- */
    /* 旧 m17-3，改写为钱包推送视角 */
    { sub: '多链 RPC 接入', q: '钱包 App 要在用户收到转账时推送通知。为什么不能只靠 WebSocket 订阅新块和日志来做？正确的做法是什么？', lv: '初', type: '八股',
      pts: ['断线期间的事件会丢，节点不会补发，也不会告诉你丢了哪些。', '订阅推来的日志可能因为重组被撤回（<code>removed: true</code>），直接推送会出现“收到了又没了”。', '正确做法：订阅只当“有新块了”的唤醒信号；数据靠游标按高度拉取（<code>eth_getBlockByNumber</code> / <code>eth_getLogs</code>），断线重连后从游标补拉。', '推送分两级：看到交易就推“待确认”，达到确认数再推“已到账”，重组撤回时更新状态而不是再推一条。', '去重键用 (chain_id, tx_hash, log_index)，同一笔转账多次触发只推一次。'],
      fu: ['HTTP 轮询和 WebSocket 订阅各适合什么场景？', '几千万地址都要推送，怎么快速判断一条 Transfer 日志和“我们的用户”有关？（地址集合放内存布隆过滤器或哈希集合，命中后再查库。）'],
      trap: '说“订阅加上断线重连就不会丢”。重连只恢复后续推送，断线期间的数据必须靠游标补拉。', ref: ['m01-5', 'm01-7'] },
    { sub: '多链 RPC 接入', q: '设计钱包后端的多链 RPC 网关：几十条链、每条链接两三家供应商加自建节点，既要扛住 App 的读请求，又不能让用户看到前后矛盾的数据。', lv: '高', type: '系统设计',
      pts: ['路由：按链和方法分流。普通读走全节点池；<code>debug_*</code>、<code>trace_*</code> 和历史状态查询走归档节点；<code>eth_sendRawTransaction</code> 同时发给多家（按交易哈希天然幂等，“already known”当成功）。', '健康检查：每个上游定期取链头，落后最高链头超过 N 块（按出块时间设，如以太坊 3 块）就摘除；再按错误率、P99 延迟和 429 比例打分，配熔断和慢启动恢复。', '一致性：网关先把 <code>latest</code> 解析成具体块号，同一个用户请求里的后续调用都带这个块号，或粘在同一个上游；否则余额来自块 N+1、代币列表来自块 N，页面会跳变。', '缓存：按块哈希或已最终确认的数据（区块、回执、<code>eth_chainId</code>）长期缓存；<code>latest</code> 相关结果只缓存一个出块周期；发交易和 nonce 查询不缓存。', '算一算（示例）：200 万日活 × 每天打开 5 次 × 每次刷新 8 条链 = 每天 8,000 万次余额请求，平均约 926 次/秒，峰值按 5 倍约 4,600 次/秒；每次约 2 个 RPC，峰值约 9,000 RPC/秒，缓存命中 80% 后打到供应商约 1,800 次/秒，再按各家配额分配。'],
      fu: ['某家供应商返回的数据是错的（不是报错，而是旧数据或错误结果），你怎么发现？（关键查询多源比对、链头哈希比对、抽样校验。）', 'JSON-RPC 批量请求有什么坑？（各家对批量大小有限制；一个元素报错不代表整批失败，要逐个检查。）'],
      trap: '只做“轮询 + 失败重试”的负载均衡。不钉住块号、不检查节点落后，用户刷新一次余额就可能看到更旧的数据。', ref: ['m04-8', 'm04-9', 'm04-6'] },
    /* 旧 m17-3 */
    { sub: '多链 RPC 接入', q: '线上索引器落后链头越来越多，日志里大量 429。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先看监控：落后高度的曲线、RPC 错误率按方法拆分、每块处理耗时，确认是被限流还是处理本身慢。', '429 说明请求超过了服务商配额。并发越高重试越多，反而更慢。用 <code>errgroup.SetLimit</code> 控并发，用令牌桶按配额控 QPS，重试加指数退避和抖动。', '减少往返：批量请求，但要逐个检查每个元素的错误（BatchElem.Error）；回填 finalized 之前的历史区间时，可以用范围 <code>eth_getLogs</code> 按地址和 topic 过滤提速。', '加上游：网关接多家服务商和自建节点，按健康度切换；索引器这种大流量后台任务和 App 的实时请求分开配额，别让回填把用户请求挤掉。', '修完验证：落后高度回落，抽样比对索引数据和节点数据一致。'],
      fu: ['回填 100 万个块，你怎么估算需要多久、多少请求？', '切到另一家供应商后，索引器报“父哈希对不上”，但链上并没有重组。可能是什么原因？（两家节点处在不同的链头或分叉上；切换时要从游标重新校验，不能直接接着拉。）'],
      trap: '直接把并发调大。超过配额后全是 429，吞吐只会更低。', ref: ['m01-7', 'm01-8', 'm04-9'] },
    /* ---------- 索引与资产聚合 ---------- */
    /* 旧 m17-3 */
    { sub: '索引与资产聚合', q: '写出索引器“处理下一个块”的主循环伪代码，要求能检测重组。', lv: '中', type: '手写代码',
      pts: ['读游标 (h, hash)，拉 h+1 的区块头。', '比较新块的 parentHash 和游标里的 hash：不一致就进入回滚，逐块向回比较本地和链上的哈希，找到共同祖先，一个事务删除或标记其后的数据并移动游标；超过最大深度就停下告警。', '一致就按 <code>blockHash</code> 拉这个块的日志（链头附近不用 fromBlock/toBlock 范围查询），解码。', '一个数据库事务里写区块、事件、游标；事件唯一键 (chain_id, block_hash, log_index)，<code>ON CONFLICT DO NOTHING</code>。', '可以并发预取后面的块，但写库必须按高度顺序。'],
      fu: ['为什么链头附近要按 blockHash 拉日志？（负载均衡后的节点可能在不同分叉上，区块头和日志会对不上。）', '同一条链部署了两个索引器副本，会出什么事？怎么保证单活？（会互相回滚、重复写游标；用 PostgreSQL 咨询锁或租约。）'],
      trap: '只用高度判断“这个块处理过没有”。重组后同一高度是不同的块，必须用（高度，哈希）并校验父哈希。', ref: ['m01-8', 'm01-10'] },
    { sub: '索引与资产聚合', q: '设计钱包首页的“资产与交易历史”服务：几千万地址、二三十条链，用户打开 App 要在 1 秒左右看到所有代币余额、估值和最近的交易。', lv: '高', type: '系统设计',
      pts: ['发现“这个地址有哪些代币”：索引全链的 Transfer 日志（ERC-20 和 ERC-721 / 1155），按 (chain, address) 建一张转账表，from 和 to 各写一行；不能指望逐个合约问 <code>balanceOf</code>。', '查余额：原生币用 <code>eth_getBalance</code>，代币用 Multicall3 一次批量 <code>balanceOf</code>，同一请求钉在同一个块号；结果缓存，收到涉及该地址的新 Transfer 时失效。', '特殊资产：rebase 代币（如 stETH）和生息代币（如 aToken）余额变化不发 Transfer，要定时刷新；原生币的内部转账要靠 trace（<code>debug_traceBlockByNumber</code> 的 callTracer）才能进历史。', '估值：价格来自聚合源或链上池子，只认流动性超过阈值的池子；没有可靠价格的代币显示“无报价”，不进总资产。', '分层和降级：热数据（最近 100 条历史、当前余额）放 Redis，冷历史放列式库或按地址分区的表；某条链的上游挂了就返回上次缓存并标“数据可能延迟”，不能让整页失败。'],
      fu: ['用户导入一个有 10 年历史、几十万笔交易的老地址，第一次打开怎么办？（异步回填，先给余额，历史分页懒加载。）', '为什么一个地址的代币余额，算“所有转入 − 所有转出”往往不对？（rebase、手续费代币、mint 和 burn 不走常规路径、索引有缺口。）'],
      trap: '首页每次打开都对每条链、每个代币实时调 RPC。几千万用户的扇出会把配额打光，而且延迟由最慢的那条链决定。', ref: ['m01-8', 'm04-8', 'm02-5', 'm03-3'] },
    { sub: '索引与资产聚合', q: '用户的交易历史里出现了一堆“空投代币”和“首尾相同的陌生地址”转账。这些是怎么来的？后端怎么过滤和提示？', lv: '中', type: '八股',
      pts: ['垃圾代币：任何人都能部署代币合约，给大量地址“空投”，名字里常带钓鱼网址，诱导用户去授权或签名。', '零金额投毒：USDT 等代币允许 <code>transferFrom</code> 转 0，攻击者能造出一条“从受害者转给相似地址 0 USDT”的记录；也有用假代币发出一模一样的 Transfer 事件。', '相似地址投毒：攻击者生成首尾几位和受害者常用收款地址相同的地址，往受害者地址转小额，等用户从历史里复制地址。2024 年 5 月有用户因此转错 1,155 枚 WBTC（当时约 6,800 万美元），后来大部分被归还。', '过滤：代币按信誉分级（可信列表、流动性、持有人数、合约是否开源），未知代币默认折叠、不计入总资产；隐藏零金额转账；和用户历史对手方“首尾相同中间不同”的地址打上投毒标签。', '提示：转账页对新地址和疑似投毒地址做强提示，建议用户从地址簿而不是历史记录复制地址。'],
      fu: ['过滤太狠把真代币藏了，用户投诉“我的币不见了”，怎么平衡？（允许用户手动显示，信誉分可解释。）'],
      trap: '按代币 symbol 判断真假，或者把所有链上转账原样展示。名字谁都能起，原样展示等于替攻击者把钓鱼信息送到用户眼前。', ref: ['m02-5', 'm03-8', 'm00-6'] },
    /* 旧 m17-3，改写为钱包恢复视角 */
    { sub: '索引与资产聚合', q: '用户在新手机上用助记词恢复钱包，后端怎么帮客户端找出“这个助记词用过哪些账户和地址”？如果客户端只把 xpub 发给后端，有什么好处和风险？', lv: '初', type: '八股',
      pts: ['账户发现：按 BIP-44 从账户 0 开始，逐个派生地址查有没有链上记录；UTXO 链按间隙限制（Gap Limit，常见 20）停止，连续 20 个没用过的地址就不再往后扫。', 'EVM 钱包常见做法是按地址序号往后查，直到遇到 nonce 为 0、没有余额、也没有代币转入的地址；后端提供“这个地址是否有过活动”的批量接口，比客户端逐个调 RPC 快得多。', '不同钱包用的派生路径不一样（例如 MetaMask 按 <code>m/44&#x27;/60&#x27;/0&#x27;/0/x</code> 递增最后一位，Ledger Live 递增账户层），恢复时要扫几种常见路径。', 'xpub 的好处：后端能自己派生地址做观察钱包和推送，不碰私钥。风险：xpub 暴露这棵树下所有地址和余额；xpub 加上任意一个非硬化子私钥，可以推出父私钥。', '所以账户层用硬化派生；后端存 xpub 要按敏感数据对待，最小化保存和访问。'],
      fu: ['为什么 BIP-44 的前三层（用途、币种、账户）要用硬化派生？'],
      trap: '说“xpub 是公钥，可以随便公开”。它会泄露全部地址和资产，和子私钥组合还能推出父私钥。', ref: ['m08-2', 'm08-1'] },
    /* 旧 m17-3，改写为钱包展示视角 */
    { sub: '索引与资产聚合', q: '钱包要支持比特币。余额和交易历史怎么查？和以太坊有什么不同？幂等键用什么？', lv: '初', type: '八股',
      pts: ['比特币链上只有 UTXO，没有账户余额。地址余额 = 属于它的未花费输出之和；常见做法是自建 Electrum 协议服务（electrs、Fulcrum 一类），按脚本哈希索引 UTXO 和历史。', '幂等键用 outpoint（<code>txid:vout</code>），它唯一标识一个 UTXO；一笔交易可以有多个输出打给同一个用户。', '余额分开显示“已确认”和“待确认”。未确认交易可以被替换：Bitcoin Core 28.0 起默认 full-RBF，付款方能用花同样输入的交易把钱转回自己。', '用户发起转账时，后端给出可用 UTXO 和费率，客户端选币、算找零、签名；手续费 = 输入合计 − 输出合计，按 sat/vB 计，和金额无关。', '带铭文或 Runes 的 UTXO 要打标签，选币时默认不花，否则用户会把一个 NFT 当零钱付了手续费。'],
      fu: ['为什么 SegWit 之后 txid 不受签名延展性影响？（txid 不含 witness。）', '一个用户有 Legacy、SegWit、Taproot 三种地址，余额怎么汇总？'],
      trap: '照搬以太坊思路，用 txid 做唯一键，或把未确认交易直接算进可用余额。', ref: ['m06-1', 'm06-2', 'm06-4'] },
    /* ---------- 交易构建、模拟与 Gas ---------- */
    /* 旧 m17-3 */
    { sub: '交易构建、模拟与 Gas', q: '后端给钱包客户端返回“建议费用”时，gas limit 和 EIP-1559 的费用参数怎么定？', lv: '初', type: '八股',
      pts: ['gas limit = <code>eth_estimateGas</code> 结果 × 1.2–1.3。状态会变（例如存储槽从 0 变成非 0），要留缓冲。估算失败通常说明交易会回滚，要把回滚原因返回给用户，而不是硬发。', '费用：用 <code>eth_feeHistory</code> 取最近若干块的 base fee 和小费分位数，按紧急程度给慢 / 标准 / 快三档，并设封顶。', 'maxFee 常设为 2 × baseFee + 小费。算一算（示例）：base fee 每块最多涨 12.5%，1.125<sup>5</sup> ≈ 1.80，1.125<sup>6</sup> ≈ 2.03，所以 2 倍能完整扛住连续 5 个满块，第 6 个略超。', '实际只付 base fee + 小费，多出的不收；但余额必须覆盖 gas limit × maxFee + value，否则节点直接拒绝。界面上要分开显示“预计费用”和“最高费用”。'],
      fu: ['L2 上的费用怎么估？（L2 执行费 + L1 数据费；OP Stack 链可以调预部署合约 GasPriceOracle 的 <code>getL1Fee</code>，Arbitrum 用 NodeInterface 的 <code>gasEstimateComponents</code>。）', '用户要“转出全部 ETH”，金额怎么算？'],
      trap: '把 gas limit 设得很大“求保险”。余额要覆盖 gas limit × maxFee，设太大会被拒，也会掩盖合约异常。', ref: ['m08-7', 'm08-3'] },
    { sub: '交易构建、模拟与 Gas', q: '设计钱包的“交易模拟与风险提示”服务：用户在 DApp 里点确认前，弹窗要显示这笔交易会让他得到什么、失去什么，以及有没有风险。', lv: '高', type: '系统设计',
      pts: ['模拟：用 <code>eth_simulateV1</code>（节点支持时，可带 <code>traceTransfers</code> 把原生币转账也变成日志）或 <code>debug_traceCall</code> 加 callTracer，在钉住的最新块上执行；不支持的链用分叉节点（如 Anvil）兜底。', '资产变化：从模拟日志解析 Transfer、Approval、ApprovalForAll，算出用户每种资产的净变化；原生币从 trace 或余额差得到。这就是本篇实操题 1。', '风险规则：无限授权或 setApprovalForAll 给未知地址；收款或交互对象在钓鱼 / 盗币合约名单里；合约刚部署、未开源；Safe 交易里 <code>operation = 1</code>（delegatecall）；EIP-7702 授权给未知合约。命中的规则要能解释给用户听。', '独立解码：后端要自己从原始交易字节解码并模拟，不能信任 DApp 或前端传来的“描述”。2025 年 2 月 Bybit 被盗约 15 亿美元，签名人看到的是正常转账界面，实际签的是一笔 delegatecall，把 Safe 的实现合约换掉了。', '体验与兜底：延迟目标几百毫秒；模拟失败时明确显示“无法预估结果”并加强提示，不能静默放行；按 (chain, block, 交易参数哈希) 缓存，防止同一请求被重复模拟。'],
      fu: ['为什么有些恶意合约在模拟里表现正常，上链后却把钱转走？（合约可以根据 <code>block.coinbase</code>、gas 价格、时间等判断自己是不是在被模拟。）', '模拟服务本身被 DDoS 或超时，钱包应该怎么降级？'],
      trap: '把模拟结果当成链上一定会发生的结果，或者只解码 calldata 的函数名就给用户展示。模拟依赖状态和环境，函数名也可以伪装。', ref: ['m13-5', 'm03-8', 'm02-12', 'm08-4'] },
    { sub: '交易构建、模拟与 Gas', q: '用户投诉：钱包模拟显示这笔兑换能拿到 1,000 USDC，上链后却失败了，或者只拿到 930。你怎么查？怎么改进？', lv: '中', type: '场景排障',
      pts: ['先对齐时间线：模拟用的是哪个块号、哪个上游节点；交易实际在哪个块、第几位被打包。上游节点落后几个块，模拟就是在旧状态上跑的。', '在实际打包位置复现：用 <code>debug_traceTransaction</code> 看在哪一步回滚；或用 <code>eth_simulateV1</code> 在该块上先执行前面的交易再执行这一笔，和当初的模拟逐项对比。', '常见原因：价格变动超过滑点被路由合约回滚；被夹子（三明治攻击）抢跑，成交价变差；deadline 已过；gas limit 按旧状态估得太紧；代币有转账税或黑名单；恶意合约识别出模拟环境。', '改进：模拟结果标注“预估，基于块 N”，对波动大的交易显示最差成交；默认设合理滑点；提供防夹的私有交易通道（如 Flashbots Protect 一类）；估 gas 多留缓冲。', '监控：统计“模拟成功但上链失败”的比例，按链、按 DApp、按上游节点拆开，发现某个上游持续落后就摘掉。'],
      fu: ['用私有交易通道发出的交易，在公共交易池里看不到，钱包的状态跟踪要注意什么？'],
      trap: '说“模拟是准的，一定是用户网络问题”。模拟只是在某个状态上的一次预演，链上状态在打包前一直在变。', ref: ['m04-7', 'm10-6', 'm04-9'] },
    /* 旧 m17-3，改写为发交易视角 */
    { sub: '交易构建、模拟与 Gas', q: '钱包要支持 Tron 和 Solana 上的转账。后端在构建和广播交易时，各有哪些和 EVM 不一样、最容易踩的坑？', lv: '初', type: '八股',
      pts: ['Tron 地址：API 有时给 41 开头的十六进制，有时给 T 开头的 Base58，事件接口给 0x 加 20 字节。用库转换，不要自己拼。', 'Tron 费用：没有 gas 价格，用带宽（Bandwidth）和能量（Energy），不够就烧 TRX。转 USDT 前用 <code>triggerconstantcontract</code> 估能量；转给从没持有过 USDT 的地址耗能量大约翻倍，费用提示要按实际估算，<code>fee_limit</code> 要给够。', 'Solana 交易绑定 recent blockhash，约 150 个块（一到两分钟）后过期；拥堵时在过期前用同一笔交易反复重发，过期后才重新取 blockhash 构建。', 'Solana 费用：用 <code>simulateTransaction</code> 得到实际计算单元（CU），设 <code>SetComputeUnitLimit</code> 留少量余量；优先费 = CU 上限 × 单价，单价参考 <code>getRecentPrioritizationFees</code>，所以 CU 上限设得越准越省钱。', 'Solana 收款方没有对应代币的关联代币账户（ATA）时，发送方要付约 0.002 SOL 的押金创建；Token-2022 带转账手续费的代币，到账金额会少于发送金额。'],
      fu: ['Solana 交易重发时，怎么避免同一笔转账被执行两次？（同一个签名只会上链一次；只有确认旧 blockhash 已过期且旧签名没上链，才能用新 blockhash 重建。）'],
      trap: '把 EVM 的 nonce 和 gas 思路照搬过去：在 Solana 上过期前就换新 blockhash 重建，可能两笔都上链；在 Tron 上费用按固定值提示，用户会因为能量不足交易失败。', ref: ['m06-11', 'm06-8', 'm06-6'] },
    /* ---------- 发送与状态跟踪 ---------- */
    /* 旧 m17-3，改写为托管钱包服务商视角 */
    { sub: '发送与状态跟踪', q: '你们是钱包服务商（WaaS），客户通过 API 从同一个托管地址发交易，后端有 4 个实例。写出 nonce 分配的思路（伪代码或 SQL）；如果客户还会用自己的工具从这个地址发交易，你怎么发现并处理？', lv: '中', type: '手写代码',
      pts: ['同一个地址只能有一个分配者：数据库里每个（链，地址）一行 next_nonce，事务内 <code>SELECT … FOR UPDATE</code> 取值、加 1、写回，同时插入一条（地址，nonce）唯一的交易记录。', '签名后先把 raw 交易落库，再广播；广播失败就重播同一笔 raw，不重新分配 nonce。Redis 锁只用来减少争用，唯一性靠数据库行锁和唯一约束。', '发现外部交易：定时比较链上 <code>eth_getTransactionCount(addr, latest)</code> 和本地记录；索引到一笔从该地址发出、但哈希不在本地记录里的交易，就是外部占用。', '处理：把这个 nonce 标为“外部占用”，本地同 nonce 的交易作废（它不可能再上链），等外部交易确认后，本地交易用新 nonce 重新签名，并通知客户；next_nonce 按链上重新对齐。', 'API 层面：给客户一个“占用 / 释放 nonce”或“外部交易登记”接口，或者在合同里约定托管地址只能经 API 发交易。'],
      fu: ['某个 nonce 的交易签名后广播超时，能不能把这个 nonce 回收给下一笔？', '一个地址的吞吐不够了怎么办？（多个地址分摊，每个地址独立的 nonce 序列。）'],
      trap: '每次调 <code>eth_getTransactionCount(addr, pending)</code> 现取 nonce。不同节点的交易池不同，并发时会拿到同一个值；外部交易抢先后，本地还会一直重发一笔永远上不了链的交易。', ref: ['m08-6', 'm08-11', 'm15-1'] },
    /* 旧 m17-3 */
    { sub: '发送与状态跟踪', q: '一个客户反馈：他托管地址上的交易全部卡住，浏览器里能看到后面几十笔 pending。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['查链上 latest nonce 和库里已分配的最大 nonce，找出第一个没上链的 nonce。后面几十笔都在等它。', '如果这笔交易在交易池里，只是费用过低（maxFee 低于当前 base fee）：同 nonce 加速替换，maxFee 和小费都至少提高 10%。', '如果这个 nonce 根本不在交易池里（广播失败或被丢弃）：用库里保存的 raw 交易重播；没有 raw 或那笔业务已作废，就用同 nonce 发一笔 0 金额给自己的交易填补空洞。', '找根因：广播失败没有重试、节点切换导致 pending 回退、并发分配冲突、客户在外部用掉了某个 nonce。', '恢复后监控：未确认交易数、最老未确认交易的等待时间、nonce 空洞告警，按客户维度展示给客户。'],
      fu: ['为什么不能直接从更大的 nonce 继续发？'],
      trap: '把卡住的那笔标为失败，然后用新 nonce 重新发起。前一笔一旦上链，同一笔业务就执行了两次。', ref: ['m08-6', 'm08-7'] },
    { sub: '发送与状态跟踪', q: '钱包 App 的“活动”页要显示用户每笔交易的状态。交易状态机怎么设计？用户在另一个钱包里对同一笔交易点了“加速”或“取消”，你怎么识别？', lv: '中', type: '八股',
      pts: ['状态：已提交 → 交易池中 → 已打包 → 已确认（达到确认数或 finalized）；终态还有失败（回执 <code>status = 0</code>）、被替换（replaced）、被丢弃（dropped）。', '识别被替换：按 (from, nonce) 跟踪，而不是只按哈希。链上该地址的 nonce 已经越过这笔交易，但这个哈希没有回执，就去索引里找同 (from, nonce) 上链的那笔：value 为 0 且发给自己，多半是取消；其余是加速。', '被丢弃不等于失败：交易被逐出交易池后仍然有效，任何人都可以重新广播。只有同 nonce 被别的交易用掉，才是最终没发生。', '同一助记词在多台设备、多个钱包里用，是被替换最常见的来源；后端统一跟踪 (from, nonce)，多端状态才一致。', '推送：只在状态真正变化时推，重组导致“已打包”退回“交易池中”时要更新，不要重复推“成功”。'],
      fu: ['交易用私有通道发出，公共交易池里一直看不到，状态该显示什么？（显示“已提交”，按 nonce 和区块继续跟踪，不判丢弃。）', '状态跟踪要轮询所有用户的所有交易吗？怎么省 RPC？（只跟踪有未终态交易的地址；按新块批量查回执。）'],
      trap: '超时没看到回执就显示“失败”。原交易随时可能被打包，用户可能据此再发一笔，结果付了两次。', ref: ['m03-7', 'm08-6'] },
    /* 旧 m17-3，改写为钱包“加速”功能视角 */
    { sub: '发送与状态跟踪', q: '用户从你们钱包发出的一笔比特币转账卡在内存池几个小时，点了“加速”。后端怎么判断能不能加速、给出什么方案？', lv: '中', type: '场景排障',
      pts: ['先查：交易是否还在内存池、费率多少 sat/vB、当前市场费率多少；它是否依赖另一笔未确认的父交易。', 'RBF（发送方重签）：用同样的输入、更高费率构建新交易，交给客户端签名。算一算（示例）：142 vB 的交易原费率 5 sat/vB（710 sat），市场 20 sat/vB，新交易付 2,840 sat，满足“新费 ≥ 原费 + 增量中继费”的替换规则。', 'CPFP（花它的输出）：发送方用找零输出、或收款方用收到的输出，构建子交易付高费，矿工按父子总费率打包。同一例子里子交易 110 vB，要付 (142 + 110) × 20 − 710 = 4,330 sat，比 RBF 贵。', '不要判失败后重发：被逐出内存池的交易仍然有效，可能被任何人重新广播。只有原输入被别的交易花掉并确认，才算最终失败。', '预防：费率估计按目标确认块数给档位，并设上限；铭文等热潮期间费率可能几个区块内涨一个数量级，提示用户。'],
      fu: ['收款方为什么不能把未确认交易当作到账？', '钱包怎么给一笔还没确认的交易算“预计多久确认”？'],
      trap: '交易在浏览器里查不到了，就当失败给用户重发一笔。原交易仍可能上链，结果付了两次。', ref: ['m06-1', 'm06-4', 'm08-3'] },
    { sub: '发送与状态跟踪', q: '钱包要支持智能账户和 Gas 代付。ERC-4337 里 Bundler 和 Paymaster 的后端分别做什么？EIP-7702 上线后，钱包后端又要多做什么？', lv: '高', type: '八股',
      pts: ['流程：钱包把 UserOperation 发给 Bundler（<code>eth_sendUserOperation</code>），Bundler 先做校验模拟，过了才进它的内存池，再把多条打包成一笔调用 EntryPoint 的 <code>handleOps</code>，自己先垫 gas，再由账户或 Paymaster 偿还。', 'Bundler 的难点：校验阶段要遵守 ERC-7562 的限制（禁用部分操作码、限制存储访问），否则一条 UserOp 校验时通过、上链时失败，Bundler 白付 gas；对频繁失败的 Paymaster 和工厂合约做信誉和限流。', 'Gas 估算：<code>eth_estimateUserOperationGas</code> 分别给出 preVerificationGas、verificationGasLimit、callGasLimit（和 Paymaster 相关的 gas）；nonce 是二维的（key + 序号），不同 key 可以并行。', 'Paymaster 后端：链下签一个“我愿意为这条 UserOp 付费”的批准，签之前按策略校验：用户每日额度、只代付白名单合约、单笔 gas 上限、整体预算告警。否则会被脚本刷光押金。', 'EIP-7702（2025 年 5 月随 Pectra 上线）：EOA 签一个授权 (chainId, 合约地址, nonce)，把自己的代码委托给该合约。后端要解码授权、只允许已审计的委托合约；chainId 为 0 的授权在所有链有效，委托给恶意合约等于交出账户全部控制权，必须最高级警告。'],
      fu: ['代付策略写在 Paymaster 合约里和写在后端签名服务里，各有什么取舍？', 'EntryPoint 有多个版本（v0.6、v0.7 等），钱包后端怎么兼容？'],
      trap: '说“Paymaster 只要有钱就行”。不做额度和白名单策略，代付押金会被批量请求刷光；不做校验模拟，Bundler 会替失败的操作买单。', ref: ['m08-8', 'm08-12', 'm08-1'] },
    /* ---------- 托管服务的资金与对账 ---------- */
    /* 旧 m17-3，改写为钱包服务商视角 */
    { sub: '托管服务的资金与对账', q: '你们给企业客户提供托管钱包。每日对账报警：某个客户金库的链上余额，比钱包库“应有余额”少了一笔。你怎么查？', lv: '中', type: '场景排障',
      pts: ['先确认三方数据是在同一个区块高度取的快照：链上余额、钱包库（转入 − 转出 − 手续费 ± 内部调拨）、客户侧看到的余额。高度不一致会产生假差异。', '列出在途资金：已广播未确认的转出、Gas 补给交易，它们在不同账里的记账时点不同。', '按地址、按币种缩小范围，逐笔比对这个区间内的链上交易和库里的记录，找出“链上有、库里没有”的那笔：常见是客户在外部用工具发的交易，或者 Gas 费没入账。', '更严重的根因：重复打款、签名权限被滥用或密钥泄露被转走。后两种要立即暂停该金库出款，升级为事故并通知客户。', '对客户透明：差额挂“待查”，查清后走审批的调整记录，不能直接改余额抹平。'],
      fu: ['反过来，链上余额比库里多，可能是什么原因？（漏记的内部转账、别人误转、空投。）'],
      trap: '只比对“链上总余额”和“客户余额总和”。不分三方、不按同一高度、不列在途，根本定位不到差异来源。', ref: ['m08-9', 'm08-10'] },
    /* 旧 m17-3，改写为 Gas 代付视角 */
    { sub: '托管服务的资金与对账', q: '支付类客户用你们的托管钱包给每个付款人分配收款地址，代币收上来要归集到主地址。设计“Gas 补给（Gas Station）+ 归集”：什么时候补、补多少、怎么防止被刷？', lv: '中', type: '系统设计',
      pts: ['问题：ERC-20 收款地址里没有原生币，归集前要先打一笔 Gas。补给账户统一出款，按“预估 gas × 当前费用 × 余量系数”算金额，刚好够用。', '阈值：资产价值 > 归集成本 × N（例如 N = 20）才归集。算一算（示例）：120 USDT，补 Gas 21,000 + 归集约 65,000 gas，20 gwei，ETH 3,000 美元，成本 ≈ 86,000 × 20 × 10<sup>-9</sup> × 3,000 ≈ 5.16 美元；120 ÷ 5.16 ≈ 23 > 20，可以归集。Gas 涨到 60 gwei 时成本 15.48 美元，比值 7.8，暂缓。', '防刷：攻击者可以往大量收款地址转一点点代币，诱导系统逐个补 Gas，把补给账户烧光。只对白名单代币、超过最小金额的入账补给，并设每地址、每客户、每日的补给上限。', '省钱的替代方案：收款地址用 CREATE2 预计算的转发合约，按需部署后批量转出；或用 EIP-7702 让收款 EOA 批量执行；Tron 上用质押 TRX 委托能量代替转 TRX。', '对账：补给和归集交易有自己的状态和 nonce，Gas 成本记到客户账单；补给后归集失败的地址要能重试，不能重复补给。'],
      fu: ['归集交易本身也要走签名服务吗？目标地址怎么防篡改？（走同一套签名策略，目标地址只能是客户配置并审批过的主地址。）'],
      trap: '有入账就立刻补 Gas 并归集。小额归集的 Gas 可能比资产本身还贵，还会被粉尘入账刷光补给账户。', ref: ['m08-7', 'm08-9', 'm06-11'] },
  ],
  en: [
    { q: 'When the backend suggests fees to the wallet app, how do you pick the gas limit and the EIP-1559 fee parameters?', zh: '后端给钱包客户端返回“建议费用”时，gas limit 和 EIP-1559 的费用参数怎么定？',
      pts: ['Gas limit is eth_estimateGas times about 1.2 to 1.3, because state can change; if estimation fails, the tx will likely revert, so return the reason.', 'Use eth_feeHistory to get recent base fees and tip percentiles, and offer slow, standard and fast tiers with a cap.', 'A common maxFee is two times base fee plus tip, because base fee can rise 12.5% per block, which covers about five full blocks.', 'The user only pays base fee plus tip, but the balance must cover gas limit times maxFee plus value, so show estimated fee and max fee separately.'],
      fu: 'How do you estimate fees on an L2, where there is also an L1 data fee?' },
    { q: 'A custody client says every transaction from their address is stuck, and the explorer shows dozens pending. How do you debug and fix it?', zh: '一个客户反馈：他托管地址上的交易全部卡住，浏览器里能看到后面几十笔 pending。你怎么查、怎么修？',
      pts: ['Compare the on-chain latest nonce with the highest nonce we assigned, and find the first nonce that didn’t land; everything else waits on it.', 'If that tx is in the mempool but underpriced, replace it with the same nonce and raise both maxFee and tip by at least 10%.', 'If it’s not in the mempool, rebroadcast the saved raw tx, or fill the gap with a zero-value self-transfer at that nonce.', 'Then find the root cause: no broadcast retry, a node switch that lost pending txs, an allocation race, or the client using a nonce outside our system.', 'Never mark it failed and resend with a new nonce, because if the old one lands, the same payment runs twice.'],
      fu: 'Why can’t you just skip ahead and keep sending from a higher nonce?' },
    { q: 'Design a multi-chain RPC gateway for the wallet backend, with several providers per chain, that never shows users inconsistent data.', zh: '设计钱包后端的多链 RPC 网关：几十条链、每条链接两三家供应商加自建节点，既要扛住 App 的读请求，又不能让用户看到前后矛盾的数据。',
      pts: ['Route by chain and method: normal reads go to full nodes, trace and historical calls go to archive nodes, and sendRawTransaction fans out to several providers.', 'Health-check each upstream by its chain head, drop nodes that lag by more than a few blocks, and score by error rate, P99 latency and 429s with circuit breakers.', 'For consistency, resolve latest to a concrete block number once and pin every call in the same user request to it, or stick to one upstream.', 'Cache finalized data like blocks and receipts for a long time, cache latest results for one block, and never cache nonces or sends.', 'Size it with rough numbers: daily users times app opens times chains, then check that the cache hit rate keeps you within provider quotas.'],
      fu: 'How would you detect a provider that returns stale or wrong data instead of an error?' }
  ],
  /* 5. 实操题完整示范 */
  hands: [
    { t: '手写：从模拟日志算出资产变化并标出危险授权（Go）', time: '45 分钟',
      prompt: '<p>交易模拟服务已经返回了这笔交易执行后产生的日志（地址、topics、data）。请写 <code>Analyze(user, logs, known)</code>：</p><ul><li>算出 <code>user</code> 在每个 ERC-20 代币上的净变化（最小单位的整数），以及转入 / 转出了哪些 ERC-721。</li><li>对 user 发出的授权做风险判断：给未知地址的无限授权、对未知地址 <code>setApprovalForAll(true)</code> 标为高风险；给未知地址的有限授权标为中风险；授权归零（撤销）和给 <code>known</code> 里地址的授权不提示。</li><li>输出顺序必须固定（同样的输入，同样的输出）。</li><li>验收用例：用户先授权路由合约 1,000 USDC，再用 1,000 USDC 换到 0.3 WETH，同时这笔交易还偷偷把 USDC 无限授权给陌生地址、把整个 NFT 系列授权给它并转走一个 NFT。应输出 3 条变化（NFT −1、USDC −1,000,000,000、WETH +300,000,000,000,000,000）和 2 条高风险提示。</li></ul>',
      ans: () => `<p>思路：ERC-20 和 ERC-721 的 Transfer、Approval 事件签名相同，区别在 topics 个数：ERC-721 的 tokenId 也是 indexed，所以有 4 个 topics，ERC-20 只有 3 个、金额在 data 里。地址在 topic 的后 20 字节。金额用 <code>math/big</code>，ERC-20 的净变化先累加到 map，最后按代币地址排序输出，保证顺序固定。</p>${code('go', `
package simdiff

import (
	"math/big"
	"sort"
	"strings"
)

// 模拟结果里的一条日志（来自 eth_simulateV1 或 debug_traceCall 的 withLog）
type Log struct {
	Address string   // 发出事件的合约
	Topics  []string // topics[0] 是事件签名哈希
	Data    string
}

const (
	topicTransfer       = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"
	topicApproval       = "0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925"
	topicApprovalForAll = "0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31"
)

type Change struct {
	Token string
	Delta *big.Int // ERC-20：最小单位的净变化；ERC-721：+1 / -1
	NFTID *big.Int // 非 nil 表示 ERC-721
}

type Warning struct {
	Level string // "high" / "medium"
	Token string
	Msg   string
}

type Result struct {
	Changes  []Change
	Warnings []Warning
}

var maxUint256 = new(big.Int).Sub(new(big.Int).Lsh(big.NewInt(1), 256), big.NewInt(1))

func norm(s string) string { return strings.ToLower(strings.TrimPrefix(s, "0x")) }

// topic 是 32 字节，地址在后 20 字节
func topicAddr(t string) string {
	t = norm(t)
	if len(t) != 64 {
		return ""
	}
	return t[24:]
}

func word(hex string, i int) *big.Int {
	hex = norm(hex)
	if len(hex) < (i+1)*64 {
		return nil
	}
	v, ok := new(big.Int).SetString(hex[i*64:(i+1)*64], 16)
	if !ok {
		return nil
	}
	return v
}

// Analyze 只看与 user 有关的事件；known 是已知可信的 spender / operator（如主流路由合约）
func Analyze(user string, logs []Log, known map[string]bool) Result {
	u := norm(user)
	erc20 := map[string]*big.Int{}
	var res Result
	for _, l := range logs {
		if len(l.Topics) == 0 {
			continue
		}
		tok := norm(l.Address)
		switch norm(l.Topics[0]) {
		case norm(topicTransfer):
			if len(l.Topics) < 3 {
				continue
			}
			from, to := topicAddr(l.Topics[1]), topicAddr(l.Topics[2])
			if from != u && to != u {
				continue
			}
			if len(l.Topics) == 4 { // ERC-721：tokenId 也是 indexed
				if from == to {
					continue // 自己转给自己，净变化为 0
				}
				id, _ := new(big.Int).SetString(norm(l.Topics[3]), 16)
				d := big.NewInt(1)
				if from == u {
					d = big.NewInt(-1)
				}
				res.Changes = append(res.Changes, Change{Token: tok, Delta: d, NFTID: id})
				continue
			}
			v := word(l.Data, 0) // ERC-20：金额在 data
			if v == nil {
				continue
			}
			if erc20[tok] == nil {
				erc20[tok] = new(big.Int)
			}
			if to == u {
				erc20[tok].Add(erc20[tok], v)
			}
			if from == u {
				erc20[tok].Sub(erc20[tok], v)
			}
		case norm(topicApproval):
			if len(l.Topics) < 3 || topicAddr(l.Topics[1]) != u {
				continue
			}
			sp := topicAddr(l.Topics[2])
			if len(l.Topics) == 4 { // ERC-721 单个授权
				if !known[sp] {
					res.Warnings = append(res.Warnings, Warning{"medium", tok, "把一个 NFT 授权给未知地址 0x" + sp})
				}
				continue
			}
			v := word(l.Data, 0)
			if v == nil || v.Sign() == 0 || known[sp] {
				continue // 撤销授权、或授权给已知合约，不提示
			}
			lvl, msg := "medium", "授权给未知地址 0x"+sp
			if v.Cmp(maxUint256) == 0 {
				lvl, msg = "high", "无限授权给未知地址 0x"+sp
			}
			res.Warnings = append(res.Warnings, Warning{lvl, tok, msg})
		case norm(topicApprovalForAll):
			if len(l.Topics) < 3 || topicAddr(l.Topics[1]) != u {
				continue
			}
			on := word(l.Data, 0)
			if on != nil && on.Sign() != 0 && !known[topicAddr(l.Topics[2])] {
				res.Warnings = append(res.Warnings, Warning{"high", tok, "把整个 NFT 系列交给未知地址 0x" + topicAddr(l.Topics[2])})
			}
		}
	}
	keys := make([]string, 0, len(erc20))
	for k := range erc20 {
		keys = append(keys, k)
	}
	sort.Strings(keys) // 不直接遍历 map：Go 的 map 遍历顺序是随机的
	for _, k := range keys {
		if erc20[k].Sign() != 0 {
			res.Changes = append(res.Changes, Change{Token: k, Delta: erc20[k]})
		}
	}
	return res
}
`)}<p>按验收用例走一遍：授权给路由合约在 <code>known</code> 里，不提示；USDC 转出 1,000,000,000（6 位小数），WETH 转入 3×10<sup>17</sup>（18 位小数）；给陌生地址的 USDC 授权金额是 2<sup>256</sup> − 1，判高风险；<code>ApprovalForAll</code> 的 data 为 1，判高风险；NFT 的 Transfer 有 4 个 topics，记 −1。这段代码和测试用例在 Go 1.21+ 下实际跑通过。</p><p>还缺什么（面试时主动说出来加分）：原生币的变化不在日志里，要用 <code>eth_simulateV1</code> 的 <code>traceTransfers</code> 或 trace 补上；ERC-1155 的 <code>TransferSingle</code> / <code>TransferBatch</code> 没处理；Permit2 授权发的是 Permit2 合约自己的事件，要单独解析；代币地址最后要映射成符号和小数位，再按价格估值。</p>`,
      rubric: ['正确性：能区分 ERC-20 和 ERC-721（topics 个数），地址从 topic 后 20 字节取，金额全程大整数。', '净变化：同一代币多次转入转出要累加，只输出非零项；自己转给自己不算变化。', '风险规则：无限授权、setApprovalForAll 给未知地址判高风险；撤销授权和已知合约不误报。', '确定性：不直接遍历 map 输出，同样的输入得到同样的顺序。', '能说出局限：原生币、ERC-1155、Permit2、链下签名、恶意合约识别模拟环境。'] },
    { t: '手写：用 eth_feeHistory 给出慢 / 标准 / 快三档费用（Go）', time: '30 分钟',
      prompt: '<p>后端已经调用 <code>eth_feeHistory(4, "latest", [10, 50, 90])</code> 并把结果解析成整数（wei）。请写 <code>Suggest(history, minTip, capFee)</code>，返回三档 <code>maxPriorityFeePerGas</code> 和 <code>maxFeePerGas</code>：</p><ul><li>小费取各块对应分位的中位数，跳过空块（gas 使用率为 0 的块，它的 reward 是 0），不低于 <code>minTip</code>。</li><li>maxFee = 2 × 下一块 base fee + 小费；超过 <code>capFee</code> 就封顶，且小费不能大于 maxFee。</li><li>输入长度不对要返回错误。</li><li>验收用例：base fee 依次 10、11、12、11.5、12.4 gwei（最后一个是下一块），4 块里第 3 块是空块，第 4 块有人付了 50 gwei 小费。标准档应为小费 0.2 gwei、maxFee 25 gwei。</li></ul>',
      ans: () => `<p>思路：<code>eth_feeHistory</code> 返回的 <code>baseFeePerGas</code> 比块数多一个，最后一个就是下一块的 base fee，不用自己按公式推。小费用中位数而不是平均数，一个块里有人付了离谱的小费，平均数会被拉高。</p>${code('go', `
package fee

import (
	"errors"
	"math/big"
	"sort"
)

// eth_feeHistory 的返回，已从十六进制解析成整数（wei）
type History struct {
	BaseFee      []*big.Int   // 长度 = 块数 + 1，最后一个是下一块的 base fee
	GasUsedRatio []float64    // 每块的 gas 使用率
	Reward       [][]*big.Int // Reward[块][分位]，分位顺序与请求一致
}

type Tier struct {
	Name                 string
	MaxPriorityFeePerGas *big.Int
	MaxFeePerGas         *big.Int
}

var ErrBadHistory = errors.New("bad fee history")

// Suggest 返回慢 / 标准 / 快三档。minTip 是小费下限，capFee 是 maxFee 封顶（nil 或 0 表示不封顶）
func Suggest(h History, minTip, capFee *big.Int) ([]Tier, error) {
	n := len(h.GasUsedRatio)
	if n == 0 || len(h.BaseFee) != n+1 || len(h.Reward) != n {
		return nil, ErrBadHistory
	}
	next := h.BaseFee[n]
	names := []string{"slow", "standard", "fast"}
	tiers := make([]Tier, 0, 3)
	for p := 0; p < 3; p++ {
		var xs []*big.Int
		for b := 0; b < n; b++ {
			if h.GasUsedRatio[b] == 0 || len(h.Reward[b]) <= p {
				continue // 空块的 reward 是 0，会把小费拉低，跳过
			}
			xs = append(xs, h.Reward[b][p])
		}
		tip := new(big.Int).Set(minTip)
		if len(xs) > 0 {
			sort.Slice(xs, func(i, j int) bool { return xs[i].Cmp(xs[j]) < 0 })
			if m := xs[len(xs)/2]; m.Cmp(tip) > 0 { // 中位数，抗单块异常
				tip = new(big.Int).Set(m)
			}
		}
		// 2 × 下一块 base fee：能扛住连续约 5 个满块的上涨
		maxFee := new(big.Int).Mul(next, big.NewInt(2))
		maxFee.Add(maxFee, tip)
		if capFee != nil && capFee.Sign() > 0 && maxFee.Cmp(capFee) > 0 {
			maxFee = new(big.Int).Set(capFee)
			if tip.Cmp(maxFee) > 0 {
				tip = new(big.Int).Set(maxFee) // 协议要求小费不超过 maxFee
			}
		}
		tiers = append(tiers, Tier{names[p], tip, maxFee})
	}
	return tiers, nil
}
`)}<p>按验收用例走一遍：跳过空块后，50 分位的小费是 0.1、0.2、0.3 gwei，中位数 0.2；maxFee = 2 × 12.4 + 0.2 = 25 gwei。快档的 90 分位是 1、2、50，中位数 2，maxFee 26.8 gwei，没有触顶。这段代码和测试用例在 Go 1.21+ 下实际跑通过。</p><p>还缺什么（面试时主动说出来加分）：L2 要另加 L1 数据费（OP Stack 用 GasPriceOracle 的 <code>getL1Fee</code>）；封顶触发时要告诉客户端“当前费用高于上限，交易可能很久不确认”，而不是悄悄发一笔注定卡住的交易；块数太少时中位数不稳定，生产上常取 10–20 块；不支持 EIP-1559 的链要退回 <code>eth_gasPrice</code>。</p>`,
      rubric: ['理解 feeHistory 的返回结构：baseFeePerGas 多一个，最后一个是下一块。', '小费用中位数并跳过空块，能解释为什么不用平均数。', 'maxFee 公式和 2 倍的来由（12.5% 每块上限）。', '边界：输入长度校验、封顶后小费不超过 maxFee、全部空块时退回下限。', '能说出 L2 的 L1 数据费和不支持 EIP-1559 的链怎么处理。'] },
  ],
  /* 6. 作品与简历 */
  proj: {
    best: [
      ['多链资产与历史聚合服务：索引器 + 地址转账表 + Multicall 余额 + 垃圾代币过滤', '你能把“读链”做成扛量、不跳变、能降级的产品接口，这是钱包后端的主业', ['m01-8', 'm02-5', 'm03-3']],
      ['多供应商 RPC 网关：健康检查、按方法路由、块号钉住、按最终性缓存、限流', '你知道上游不可靠时怎么保证数据一致和可用，面试官最常追问的就是这块', ['m04-8', 'm04-9']],
      ['交易模拟与风险提示 API：资产变化、危险授权、EIP-712 链下签名解码、费用建议', '你理解签名前的“最后一道防线”，能接钱包安全和交易体验相关的活', ['m08-3', 'm08-7', 'm03-6', 'm13-5']],
      ['托管钱包发送链路：nonce 分配、交易状态跟踪（含 replaced / dropped）、Gas 补给', '你能处理“写”的一侧最难的不确定状态，适合托管钱包服务商的岗位', ['m08-10', 'm08-11', 'm15-1']],
    ],
    resume: '<ul><li>设计并实现多链资产聚合服务（Go，支持 6 条 EVM 链 + Solana）：Transfer 日志索引 + Multicall3 批量余额，同一请求钉住块号；冷启动 P99 约 800 毫秒、缓存命中时约 60 毫秒，单个上游故障时自动切换且页面不报错（压测数据，数字换成你自己的实测）。</li><li>为钱包签名弹窗做交易模拟与风险提示：基于 eth_simulateV1 解析资产变化，识别无限授权、setApprovalForAll、Permit / Permit2 链下签名和 EIP-7702 授权；用 50 笔公开的钓鱼交易做回归集，全部命中高风险提示（作品项目可写“回归集”而不是“线上拦截”）。</li></ul>',
    avoid: [
      '只写“熟悉以太坊、Solidity”。钱包后端要的是链上数据和高并发后端功底，不是写合约。',
      '作品只是调用第三方 API（如某家的 Token API）拼出来的页面，面试一问缓存、重组、上游故障就答不上来。',
      '写“支持 50 条链”却说不清任何一条非 EVM 链的交易构建细节。说清两条链比列 50 个名字有用。',
      '把 RPC 供应商的 API key、测试私钥或助记词提交到公开仓库。面试官会看，这一条直接减分。',
      '性能数字不注明口径（冷启动还是命中缓存、几条链、什么机器），面试官会默认不可信。',
    ]
  },
  /* 7. 模拟面试 */
  mock: { scene: '技术二面 · 60 分钟 · 自托管钱包后端组', turns: [
    ['面', '我们从首页说起。用户打开钱包，首页要显示他在 10 条链上的所有代币和总资产。你的后端怎么做？'],
    ['差', '客户端把地址传上来，后端对每条链调 RPC，查原生币余额，再对我们支持的代币列表逐个调 balanceOf，加起来返回。', '没有“这个地址有哪些代币”的发现机制，只能查预设列表；每次请求扇出几百个 RPC，没有缓存、没有块号一致性，也没想过某条链挂了怎么办。'],
    ['好', '分两块。发现：我们索引全链的 Transfer 日志，按链和地址建转账表，所以知道这个地址碰过哪些代币。取值：原生币用 getBalance，代币用 Multicall3 一次批量查，同一请求钉在同一个块号。结果按地址缓存，索引器看到涉及这个地址的新 Transfer 就失效。估值只用有足够流动性的价格源。某条链超时就返回上次缓存并标“可能延迟”，不让整页失败。', '先讲发现再讲取值，一致性、缓存失效和降级都主动覆盖了，面试官只能往细处追问。'],
    ['面', '有用户说他的 stETH 余额一直不变，但别的钱包显示在涨。'],
    ['好', 'stETH 是 rebase 代币，余额每天随收益变化，但不会发 Transfer 事件，我们“收到 Transfer 才失效缓存”的规则覆盖不到它。修法是维护一份 rebase 和生息代币名单，这些代币的缓存按固定间隔刷新，或者每次都实时查。顺便查一下有没有类似的代币，比如 aToken。', '准确说出根因是“余额变化不发事件”，并且从个案推到一类代币，说明理解机制而不是打补丁。'],
    ['面', '好。再说说用户在 DApp 里点“确认”之前，你们的风险提示怎么做。'],
    ['差', '我们解析 calldata 的函数名，比如是 approve 就提示“这是授权”，是 transfer 就显示转账金额。', '函数名可以伪装，很多盗币交易调用的是看起来正常的函数，真实效果在内部调用里；而且完全没提链下签名。'],
    ['好', '核心是模拟。拿到原始交易，在最新块上用 eth_simulateV1 跑一遍，从日志算出用户每种资产的净变化，再跑规则：无限授权或 setApprovalForAll 给未知地址、交互对象在黑名单、合约刚部署、Safe 交易是 delegatecall、EIP-7702 授权给未知合约。所有解码都在后端独立做，不信任 DApp 传来的描述。模拟失败就明确告诉用户“无法预估”，不放行成绿色。', '以“效果”而不是“函数名”为准，规则具体，还点出了独立解码和失败兜底。'],
    ['面', '（打断）那用户签的不是交易，是一个 EIP-712 的消息呢？模拟什么都看不出来。'],
    ['好', '对，Permit 和 Permit2 这类链下签名不改状态，模拟是空的。所以签名请求要走另一条路径：解析 domain 里的 chainId 和 verifyingContract，看 primaryType，提取 spender、金额和 deadline。spender 不是已知协议、金额是最大值、deadline 很远，就按高风险处理，提示文案要说清“签了这个，对方可以直接转走你的 X 代币”。eth_sign 这种原始哈希签名默认拒绝。', '被打断后直接给出链下签名的处理路径，提示文案落到用户能理解的后果，这是加分点。'],
    ['面', '最后一个：用户投诉模拟说能拿 1,000 USDC，上链只拿到 930，你第一步看什么？'],
    ['好', '先看模拟用的块号和上游节点，再看交易实际打包的块和位置。如果模拟时节点落后了好几块，那是我们的问题，要把那个上游摘掉；如果中间有人在同一个池子前面成交，大概率是被夹了，用 debug_traceTransaction 和前后交易能确认。改进上，模拟结果要标“基于块 N 的预估”，显示按滑点算的最差成交，并提供私有交易通道的选项。', '先分清“我们的错”和“市场的错”，排查顺序具体，改进同时覆盖了数据和产品两侧。'],
  ] },
  /* 8. 收尾 */
  ask: [
    '团队现在支持多少条链？哪几条是自建节点，哪几条完全依赖第三方供应商？（判断你会不会天天在处理上游故障。）',
    '首页资产和交易历史是自建索引还是买的数据服务？延迟和成本的目标是多少？（判断岗位是“做系统”还是“接 API”。）',
    '交易模拟和风险提示是自研还是接第三方？误报和漏报怎么评估？（看安全能力是不是团队核心。）',
    '最近一年最严重的一次线上问题是什么？后来改了什么？（看复盘文化，也提前知道坑在哪。）',
    '值班怎么排？链上突发事件（大规模钓鱼、某条链停机）时谁拍板？（问清强度和职责边界。）',
    '薪资里现金、奖金和代币各占多少？代币有没有锁仓和归属期？',
  ],
  red: [
    '面试中让你下载不明安装包、运行陌生仓库的“测试项目”，或者让你连接自己的钱包签名。冒充 Web3 公司招聘、在测试项目里藏木马偷钱包的事件屡见报道。',
    '要求你用个人钱包或个人账户“先垫付测试资金”“帮忙收款转账”。这是求职诈骗或洗钱的常见套路，直接拒绝。',
    '公司说不清主体和注册地，只用 Telegram 联系，没有正式邮箱和合同；或者薪资大部分用公司自己发的代币支付，没有流通和归属条款。',
    '团队对“用户被钓鱼”的态度是“那是用户自己的事”，没有任何风险提示和应急流程。入职后出了大规模盗币事件，压力会落在你身上。',
  ],
  check: [
    '能在 5 分钟内画出“首页资产”服务的架构：索引、转账表、Multicall、缓存失效、降级。',
    '能说出 RPC 网关里“块号钉住”和“按最终性缓存”两条规则，以及不做会出什么问题。',
    '能解释 WebSocket 订阅为什么不能单独用来推送或入账。',
    '能写出带重组检测的索引器主循环。',
    '能手写从模拟日志算资产变化、标危险授权的代码，30 分钟内写完。',
    '能说清 Permit / Permit2 为什么模拟看不出来，后端怎么解析 EIP-712。',
    '能用 eth_feeHistory 给出三档费用，并说出 L2 的 L1 数据费怎么估。',
    '能区分交易的 dropped 和 replaced，说出按 (from, nonce) 跟踪的原因。',
    '能说出 Solana 和 Tron 各一个和 EVM 不同的发交易要点；能讲 ERC-4337 中 Bundler 和 Paymaster 的后端职责。',
    '简历里每个项目都能讲出一个带口径的数字和一次故障处理。',
  ],
  sources: [
    ['OKX：Staff/Senior Java Engineer, OKX Wallet (Web3)（自托管钱包后端：资产同步、交易构建、状态跟踪、新链接入）', 'https://job-boards.greenhouse.io/okx/jobs/7821268003'],
    ['imToken：Senior Backend Engineer (Wallet)（多链解析与索引、行情聚合、钱包 API）', 'https://careers.token.im/en/senior-backend-engineer'],
    ['Phantom：Senior Engineer, Backend (Data Platform)（链上数据 ETL 与数据质量）', 'https://jobs.solana.com/companies/phantom/jobs/56846426-backend-engineer-data-platform'],
    ['Trust Wallet：Senior Backend Engineer (Web3)（多链解析与实时索引，已关闭）', 'https://jobs.bnbchain.org/companies/trust-wallet/jobs/65842178-senior-backend-engineer-web3'],
    ['Alchemy：Software Engineer (Backend) - Transactions Engine（交易提交、模拟与跟踪，2026 年 2 月已下架）', 'https://builtin.com/job/software-engineer-backend-transactions-engine/8209995'],
    ['Consensys：Backend Engineer - MetaMask (API Platform)（Price / Token / Account / NFT API，2026 年 2 月已下架）', 'https://builtin.com/job/backend-engineer-metamask-api-platform/7499107'],
    ['Coinbase：How Coinbase interviews for engineering roles', 'https://www.coinbase.com/blog/how-coinbase-interviews-for-engineering-roles'],
  ]
});
})();
