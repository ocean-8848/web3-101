/* ---------- M20 DeFi 协议与 DApp（2/5）：M20.2 Solana 与 Move 合约工程师 ---------- */
(() => {
CUR = 'm20-2';
roleGuide({ id: 'm20-2', role: 'Solana 与 Move 合约工程师', nav: 'Solana 与 Move 合约工程师', title: 'M20.2 Solana 与 Move 合约工程师：面试指导', desc: '讲清账户模型与对象模型、手写带 PDA 金库的 Anchor 程序、排查 CU 超限与账户替换攻击、设计可升级的程序与 Move 包；14 道高频题',
  jd: [
    ['用 Rust 写过并上线 Solana 程序（Anchor 或原生），熟悉 SVM 运行时', '先问账户模型和 EVM 的差别，再让你现场写一条指令的账户约束，或看一段程序找出缺失的校验', '一个部署在 devnet 的 Anchor 程序，带测试，README 写清每个账户的种子和约束'],
    ['熟悉 PDA、CPI、SPL Token 与 Token-2022、ATA', '追问 PDA 代签、CPI 深度、CPI 后账户数据要不要重新加载，以及转账费代币为什么会让金库记错账', '金库同时支持 SPL Token 和 Token-2022，测试里覆盖一个带转账费的代币'],
    ['理解计算单元（CU）、账户大小、交易大小限制，能做程序优化', '给一个“主网偶发 CU 超限”或“交易超过 1,232 字节”的现场，问你怎么定位和改', '一份优化记录：同一条指令优化前后的 CU 数，说清省在哪里（反序列化、日志、零拷贝）'],
    ['重视安全：写测试、不变量、模糊测试，配合审计', '问 Solana 特有的漏洞类别（缺签名、缺 owner、类型伪装、任意 CPI、重复可变账户），要你举真实事件', '一组“攻击测试”：每类漏洞写一个应当失败的用例，证明约束生效'],
    ['Move（Sui / Aptos）：资源与对象模型、能力系统', '问四种能力、热土豆、共享对象和独占对象的区别、AdminCap 权限模式、包升级规则', '一个 Sui Move 包：共享池 + 热土豆闪电贷 + 版本号迁移，带 <code>sui move test</code> 用例'],
    ['有 DeFi 协议经验，熟悉 Jupiter、Kamino、Orca、Meteora 等生态协议', '问你读过哪个协议的源码、它的账户布局和预言机怎么校验', '选一个开源协议，写一页“账户布局 + 权限 + 预言机”的读码笔记'],
    ['加分：Pinocchio 等底层框架、跨链消息（Wormhole、LayerZero）、Solidity 基础', '问 Anchor 和原生 / Pinocchio 的取舍，或让你对比同一个逻辑在 EVM 和 Solana 上的写法', '能说出零拷贝省 CU 的原理，以及去掉 Anchor 后要自己补哪些校验'],
  ],
  titles: [
    { id: 'solana-program', n: 'Solana 程序工程师（Rust / Anchor）', en: 'Solana Program Engineer', alias: ['Solana Smart Contract Engineer', 'Smart Contract Engineer (Rust, Solana)', 'Senior Rust Solana Developer', 'Solana 链上程序开发'],
      who: '给 DeFi、发币平台和代币化资产团队写 Solana 链上程序，产出账户布局、指令代码、攻击测试和可审计的升级方案。',
      week: ['写或改一两条指令：先定账户和种子，再写约束和业务逻辑。', '给每条新约束补一个应当失败的测试，跑 LiteSVM 或 bankrun 单测和 devnet 集成测试。', '看主网失败交易和 CU 数据，找出超限或抢写锁的指令并优化。', '和后端、前端对齐 IDL 和客户端，确认链下拼交易时的账户顺序。', '回复审计问题，或准备下一次升级：写迁移方案，排多签签名。'],
      not: '不写 Solidity，那是 <a href="#m20-1">M20.1</a>。不改验证者客户端的共识、网络和存储，那是 Anza、Firedancer、Syndica 招的客户端工程师（<a href="#m24-1">M24.1</a>）。不跑验证者和 RPC 节点（<a href="#m24-4">M24.4</a>），不写 Jito 捆绑和套利机器人（<a href="#m21-2">M21.2</a>）。最容易和下面的“Solana 全栈”混：本岗的主要产出是程序本身，链下代码只写到能测试、能演示为止。',
      duties: [
        ['Solana Foundation：用 Rust（Anchor 或原生）写高性能的生产级程序；熟悉 SVM、SPL Token、PDA，懂账户计量和程序优化', '设计账户和 PDA 种子，写指令和 Anchor 约束；把一条业务规则拆成“谁签名、改哪些账户、查哪些字段”', '现场写一条取款指令的账户约束；给一段缺 owner 检查的代码找漏洞', 'devnet 上带测试的 Anchor 金库，README 列出每个账户的种子和约束（<a href="#m06-7">M06.7</a>）'],
        ['pump.fun（Baton）：为高交易量设计程序；优化 CU、账户布局和交易流程；从设计到部署、监控、迭代全程负责', '逐条测 CU，减少反序列化和日志；拆开热点账户，不让所有用户抢同一个写锁', '给“主网高峰期大量交易失败”的现场，问你先看哪几个指标、怎么改', '一份同一指令优化前后的 CU 记录，说清省在哪里（<a href="#m06-8">M06.8</a>）'],
        ['Dinari：用 Token-2022 扩展（transfer hook、permanent delegate、default account state）做许可代币，支持拆股、分红、赎回', '按合规需求选扩展，写 transfer hook 程序；把公司行为做成带权限的指令', '问 transfer hook 能拦住什么、拦不住什么；问带转账费的代币怎样让金库记错账', '一个用 Token-2022 发行的受限转让代币，带白名单和冻结测试'],
        ['Saifuro：USDC 托管程序只凭签名裁决放款；每次主网升级前做外部审计，设一个审计方认可的升级权限', '写托管和验签逻辑；把升级权限交给多签加时间锁；逐条回复审计问题', '问升级权限放在哪、为什么；让你说出缺 signer 或缺 owner 检查会怎样被掏空', '一份升级权限方案和一份审计问题回复记录（<a href="#m02-10">M02.10</a>）'],
      ],
      lv: ['初级 / 中级：账户模型、PDA、CPI、Anchor 约束必须熟练，能独立写完一个带测试的程序。Solana Foundation 要 2 年以上 Solana 程序经验；Tervanio 要 4 年 Rust，其中 2 年 Solana。', '资深 / Staff：多考真实流量下的问题：热点账户、CU 和交易大小、升级与迁移、事故处理。pump.fun 的 Staff 岗明确要“在有真实用户和持续交易量的系统上部署过程序”。'],
      must: ['一条指令要让 10 万用户同时下单，你怎么设计账户，避免所有交易抢同一个写锁？', 'Token-2022 的 transfer hook 是怎么被调用的？你的金库接这种代币时，要多传哪些账户、多做哪些检查？', '程序的升级权限你会放在哪里？什么时候应该把程序设为不可升级？'],
      study: ['m06-6', 'm06-7', 'm06-8', 'm02-10'],
      src: [['Solana Foundation · Solana Program Engineer（2025-11 发布，仍在招）', 'https://jobs.ashbyhq.com/Solana%20Foundation/6be29283-a2e0-48f4-b388-d06f48e240b3', '2026-12'], ['Baton（pump.fun）· Staff Solana Program Engineer', 'https://jobs.ashbyhq.com/batoncorporation/1b2ef7c1-b5a4-40e0-8bad-40f3ca790ed6', '2026-01'], ['Dinari · Solana Smart Contract Engineer', 'https://jobs.theblockchainassociation.org/companies/dinari-2/jobs/89025804-solana-smart-contract-engineer', '2026-08'], ['Saifuro · Web3 Smart Contract Engineer (Rust, Solana)', 'https://web3.career/smart-contract-engineer-rust-solana-saifuro/155567', '2026-10'], ['Tervanio · Senior Rust Solana Developer（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1354', '2026-11']] },
    { id: 'move', thin: 'Move（Sui / Aptos）岗位远少于 Solana，公开 JD 少，多集中在生态基金和少数协议团队。', n: 'Move 合约工程师（Sui / Aptos）', en: 'Move Smart Contract Engineer', alias: ['Move (Sui) Engineer', 'Senior Protocol Engineer (Move VM)', 'DeFi Engineer (Sui)', '智能合约工程师（SUI 链）'],
      who: '在 Sui、Aptos 或 Move 系新链上写 DeFi 和资产模块，产出 Move 包、测试、形式化规格和升级方案。',
      week: ['写或改一个 Move 模块：定对象或资源结构、能力和入口函数。', '跑 <code>sui move test</code> 或 <code>aptos move test</code>，给关键不变量写 Move Prover 规格。', '和前端对接口：用 TypeScript SDK 拼可编程交易块（PTB），确认对象参数和版本。', '准备包升级：加版本号字段，写迁移入口，排多签。', '读同类协议（DeepBook、Cetus）的源码和事故复盘。'],
      not: '不改 Move VM、共识和存储，那是 Mysten、Aptos 核心团队的客户端岗（<a href="#m24-1">M24.1</a>）。只审 Move 代码的岗位（例如 Movement 的安全工程师）属于 <a href="#m25-1">M25.1</a>。岗位数量少，常和 Solidity 混招：Momentum 要求懂 Solidity，GSN 写明“只会 Solidity 的不要”。投递前看 JD 偏哪一边。',
      duties: [
        ['Momentum：用 Move 在 Sui 上开发 CLMM、ve(3,3) 锁仓投票、流动性激励；理解 Sui 对象模型', '池子做成共享对象，仓位做成独占对象；写投票权重、奖励分配和时间衰减', '问共享对象和独占对象怎么选；让你设计 ve 锁仓的数据结构', '一个 Sui 包：共享池加仓位对象加奖励分配，带单元测试（<a href="#m06-9">M06.9</a>）'],
        ['GSN：设计受监管资产的 Move 模块（发行人控制、转让规则、登记表）；用 Move Prover、测试和外部审计守住资产安全', '为资产类型定能力和权限；给“总量守恒”“只有发行人能铸造”写 Prover 规格', '问四种能力各防什么；给一段 Move 代码找权限漏洞', '一个带 Prover 规格的代币模块；GSN 要求投递时附主网模块地址或审计报告'],
        ['Mysten Labs：定义、设计并实现 Sui 原生协议（例如 DeepBook）；部署合约，搭链下数据收集和监控', '写订单簿和做市用的模块；做事件索引和看板，监控协议状态', '问共享对象上的订单簿怎么处理并发和排序；问做市和订单流', '一份 DeepBook 读码笔记：对象布局、撮合流程、手续费'],
        ['Momentum、GSN：负责合约部署、升级和迁移，处理生产问题', '升级包时加版本号，让旧包入口失效；写迁移函数；上线时值守', '问 Sui 包升级后旧代码为什么还能调用，怎么挡住', '一次带版本号迁移的升级演练记录（<a href="#m02-11">M02.11</a> 对照 EVM 代理）'],
        ['Mysten Labs（解决方案工程）：帮合作方把产品移植到 Sui，快速做概念验证；入职后培训 Move', '把合作方需求写成技术要求，做一个能跑的 Move 合约加前端演示，写集成文档', '问你怎么把一个 EVM 合约改写成 Sui 对象模型', '一个从 Solidity 移植到 Sui Move 的小项目，对比两边的状态放在哪里'],
      ],
      lv: ['初级 / 中级：能力系统、对象所有权、热土豆必须熟，能写带测试的 Move 包。Mysten 解决方案岗只要 2 年工程经验，会 TypeScript 即可，Move 入职后学。', '资深 / 负责人：多考形式化验证、包升级与迁移、资产安全事故复盘。Momentum 要 3 年以上合约经验和一次从 0 到 1 上线；GSN 要 5 年工程经验和生产级 Move。'],
      must: ['同一个 ve(3,3) 锁仓，在 Sui 上你把锁仓记录做成共享对象还是独占对象？对并发和手续费有什么影响？', '你会给代币模块写哪两条 Move Prover 规格？它能证明什么，证明不了什么？', '把一个 Solidity 金库移植到 Sui：状态放在哪里？哪些 Solidity 里的检查在 Move 里可以删，哪些不能删？'],
      study: ['m06-9', 'm05-2', 'm02-11', 'm02-10'],
      src: [['Momentum · 智能合约工程师（SUI 链 DEX · ve3,3）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1207', '2026-06'], ['Global Settlement Network · Web3 Senior Protocol Engineer (Move VM)', 'https://web3.career/senior-protocol-engineer-move-vm-globalsettlementnetwork/155675', '2026-10'], ['Mysten Labs · DeFi Engineer（已关闭）', 'https://jobs.electriccapital.com/companies/mysten-labs/jobs/65607090-defi-engineer', '2026-01'], ['Mysten Labs · Software Engineer, Partner Solutions (Greece)', 'https://jobs.ashbyhq.com/mystenlabs/7a9c9bef-677d-4209-b305-276f31bba4d7', '2026-09']] },
    { id: 'fullstack', n: 'Solana 全栈工程师（链上程序 + 链下服务）', en: 'Full-Stack Solana Engineer', alias: ['Full Stack / Protocol Engineer (Rust & Solana)', 'Senior Engineer, Solana', 'Software Engineer - Solana', 'Full-Stack Solana Developer'],
      who: '在小团队里一人打通程序、索引、keeper 和前端，产出一个能上线的完整产品。',
      week: ['写一条新指令，同时改 TypeScript 客户端和前端调用。', '维护索引器和 WebSocket 订阅：账户变化、程序日志进库，供前端和风控使用。', '调交易落地：CU 上限、优先费、预取账户、重发策略。', '写 keeper 或 cranker：定时结算、清算、再平衡。', '接 Jupiter、Drift、Meteora 这类协议的 CPI 或 SDK。'],
      not: '不是纯程序岗：程序只写业务需要的几条指令，一半以上时间在链下。和 <a href="#m20-4">M20.4</a> DeFi 后端的区别是要自己写和改程序；和 <a href="#m20-3">M20.3</a> 前端的区别是要写 Rust。不写高频套利机器人（<a href="#m21-2">M21.2</a>），不运维 RPC 节点（<a href="#m24-4">M24.4</a>）。',
      duties: [
        ['R3：用 Rust（Anchor）写金库和借贷程序，并建索引器、keeper / cranker、API 和 TypeScript / React 前端', '一个功能从程序改到前端；keeper 每隔几秒扫描仓位，触发结算或清算', '让你设计借贷协议的清算 keeper：怎么发现仓位、怎么防重复、失败了怎么办', '一个带 keeper 的 devnet 借贷演示（<a href="#m05-3">M05.3</a>）'],
        ['Impossible Finance：用 @solana/web3.js 和 Anchor TS 客户端把程序接到前端；设计低延迟交易路径，减少失败', '用 IDL 生成客户端，处理签名、模拟、重发；统计交易失败原因', '问交易“发出去了但没上链”有哪些原因，怎么区分、怎么重试', '一张交易失败原因分布表和对应修法（<a href="#m06-8">M06.8</a>）'],
        ['Propr：给账户、交易、程序日志做实时 WebSocket 订阅；集成 Jupiter、Drift、Meteora、Raydium', '订阅账户和日志，解析成事件入库；断线后补数据；封装协议 SDK', '问断线时怎么不丢事件；问账户订阅和日志订阅各适合什么', '一个能从断点重放的 Solana 事件索引器（<a href="#m01-8">M01.8</a>）'],
        ['FBYT：负责 UI、后端和 Solana 合约全栈；接钱包、安全签名；用 Jupiter 路由交易，做带权限的金库', '接钱包适配器，签名前在页面上展示交易效果；金库程序通过 CPI 调 Jupiter 换币', '问 CPI 调 Jupiter 时路由账户从哪来，怎么防止被换成恶意路由', '一个前端加程序加后端的完整金库演示'],
      ],
      lv: ['初级 / 中级：程序基本功加 TypeScript，能把一条指令从链上做到页面。Impossible Finance 要 2–3 年生产级 Rust 经验。', '资深：多考整体架构、交易落地率、keeper 可靠性和多协议集成。R3 要 6 年开发经验，其中 2 年生产级 Solana Rust。'],
      must: ['程序账户加了一个字段，索引器、TS 客户端、前端各要改什么？怎么让新旧版本同时可用？', '清算 keeper 发出的交易有 30% 没上链，你从哪几处查？', '用户签名前，前端怎么把这笔 Solana 交易的实际效果讲清楚？'],
      study: ['m06-7', 'm06-8', 'm01-8', 'm05-3'],
      src: [['R3 · Senior Engineer, Solana', 'https://careers.r3.com/jobs/8433229-senior-engineer-solana', '2026-09'], ['Impossible Finance · Full Stack / Protocol Engineer (Rust &amp; Solana)', 'https://freehire.me/jobs/full-stack-protocol-engineer-rust-solana-impossible-finance-vit4k4td', '2026-01'], ['Propr · Software Engineer - Solana', 'https://freehire.me/jobs/software-engineer-solana-propr-limited-qbqy3kgs', '2026-05'], ['FBYT · Full-Stack Solana Developer', 'https://fbyt.io/careers#full-stack-solana-developer-d5203449', '2026-11']] },
  ],
  rounds: [
    ['HR / 创始人初筛', '视频 20–30 分钟', '做过的链上项目、主网经验、Rust 水平、能否远程协作和时区', '只做过 EVM，说不出 Solana 或 Move 的任何具体差别；简历上的程序地址查不到'],
    ['技术一面：基础与读码', '60 分钟', '账户模型、PDA、CPI、Move 能力；给一段 Anchor 或 Move 代码找漏洞', '默认“传进来的账户是真的”；把 Move 的资源安全说成“不会被黑”'],
    ['Take-home 或现场编码', '常见 4–8 小时的作业，给 2–5 天；或 90 分钟现场写一条指令加测试', '用 Anchor 写一个金库、托管（escrow）或质押程序，附测试；部分团队要求 Move 版本', '没有测试，或只测正常路径；金额用 <code>as</code> 强转、不处理溢出；种子和客户端不一致'],
    ['技术二面：设计与深挖', '60–90 分钟', '账户布局、热点账户、预言机校验、升级与迁移、作业里的取舍', '所有用户写同一个全局账户；升级权限放在个人钱包；没有考虑账户扩容和版本字段'],
    ['团队 / 文化面', '30–45 分钟', '审计配合、事故处理、开源习惯、代币或期权薪酬', '对“上线后发现漏洞怎么办”没有任何流程概念'],
  ],
  roundsNote: '<p>这类岗位多在协议初创团队和生态基金会，流程短、轮次少，常见 3–5 轮、1–3 周走完。Solana Foundation 有一个长期开放的“Solana Program Engineer”申请入口，按技能把人推荐给生态团队，岗位可能是全职也可能是 grant。不少团队用 take-home 作业或短期付费试用代替算法题。纯 Move 方向的工程岗明显比 Solana 少，Mysten Labs、Aptos Labs 公开职位里 Move 常写作加分项，“Solidity 或 Rust 合约经验可迁移”。各公司具体题目没有可靠公开来源，下面写的是招聘要求和公开资料里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'Rust 所有权、借用、溢出安全计算；Borsh 与账户空间计算', ['m06-5']],
      ['第 3–4 天', '账户模型、交易结构、PDA、租金押金；手算 3 个账户的押金，画出一笔交易的账户列表', ['m06-6']],
      ['第 5–7 天', '用 Anchor 写 PDA 计数器，再扩展成本页的 SOL 金库；为每条约束写一个应当失败的测试', ['m06-7', 'm06-6']],
      ['第 8–9 天', 'CU 与优先费、ALT、Token-2022 扩展；给金库加 SPL / Token-2022 代币支持', ['m06-8', 'm06-7']],
      ['第 10–12 天', 'Move 能力系统、Sui 对象模型、PTB、Aptos 资源模型；在 Sui 本地网络发布共享计数器，再写热土豆闪电贷', ['m06-9']],
      ['第 13–14 天', '复习合约安全的通用思路和真实事件；按本页 14 题和模拟面试自问自答', ['m02-8', 'm02-9']],
    ],
    w4: [
      ['第 1 周', 'Rust 基础与 Solana 概念：所有权、账户模型、PDA、交易结构', ['m06-5', 'm06-6']],
      ['第 2 周', 'Anchor 实战：计数器 → SOL 金库 → SPL 代币金库，测试覆盖攻击路径；部署到 devnet', ['m06-7', 'm05-9']],
      ['第 3 周', '生产级工程与 DeFi：CU 优化、Token-2022、借贷和 AMM 机制、预言机', ['m06-8', 'm05-2', 'm05-3', 'm04-11']],
      ['第 4 周（前半）', 'Move：Sui 对象与共享对象、AdminCap、包升级与版本迁移；Aptos 资源与 Block-STM', ['m06-9']],
      ['第 4 周（后半）', '安全与审计视角：复盘 Wormhole、Cashio、Cetus；整理作品 README，按模拟面试过两遍', ['m02-8', 'm02-10', 'm06-12']],
    ]
  },
  list: [
    /* ---------- Solana 账户模型与运行时 ---------- */
    { sub: 'Solana 账户模型与运行时', q: 'Solana 的账户模型和 EVM 有什么不同？为什么 Solana 交易要提前声明读写哪些账户？', lv: '初', type: '八股',
      pts: ['代码和数据分开：程序无状态，数据存在独立账户里，账户的 owner 字段决定哪个程序能改它的 data 和扣减 lamports。', '交易要列出用到的全部账户并标注读写，运行时据此并行执行不冲突的交易；所有交易都写同一个热点账户就会串行。', '账户要存租金豁免押金：(128 + 数据字节数) × 6,960 lamports，关闭账户时退还。算一算（示例）：48 字节的计数器账户，押金 = 176 × 6,960 = 1,224,960 lamports ≈ 0.00122 SOL。', 'PDA 由程序 ID 和种子派生，不在曲线上、没有私钥，由程序通过 <code>invoke_signed</code> 代签，常用来托管资产。', '账户都由调用方传入，程序必须自己校验签名、owner、类型、种子和字段关系。'],
      fu: ['一笔交易约 1,232 字节的上限装不下更多账户，怎么办？（v0 交易 + 地址查找表 ALT；每笔仍最多锁 64 个账户。）', 'Aptos 的 Block-STM 为什么不需要提前声明读写集？'],
      trap: '以为 Solana 程序像以太坊合约一样自己保存状态，或者默认传进来的账户就是真的。', ref: ['m06-6', 'm06-8', 'm06-9'] },
    { sub: 'Solana 账户模型与运行时', q: '跨程序调用（CPI）是怎么工作的？PDA 代签、调用深度、重入和 CPI 之后的账户数据，各有什么要注意的？', lv: '中', type: '八股',
      pts: ['CPI：程序 A 在指令里调用程序 B，必须把 B 要用的账户一起传下去；签名权限会向下传递，A 收到的签名者在 B 里仍是签名者。', 'PDA 代签：A 用 <code>invoke_signed</code>（Anchor 里是 <code>CpiContext::new_with_signer</code>）附上种子和 bump，运行时验证“这组种子加 A 的程序 ID 确实派生出该地址”，就把它当作签名者。', '深度：主网目前最多嵌套 4 层 CPI。SIMD-0268 计划提到 8 层，本地 <code>solana-test-validator</code> 默认开启全部新特性，所以会出现“本地能过、主网失败”，以官方升级页的激活状态为准。', '重入：Solana 只允许程序直接递归调用自己，A → B → A 这种间接重入会被运行时拒绝；但共享状态仍可能在一笔交易的多条指令之间被改。', 'CPI 返回后，被 B 修改过的账户在 Anchor 里是旧的反序列化副本，要调用 <code>reload()</code> 再读；不 reload 就会按旧余额继续计算。'],
      fu: ['A 调用 B 时，把一个签名者账户传给了不可信的程序 B，会有什么风险？', '为什么调用前要校验目标程序 ID？（不校验就是“任意 CPI”：攻击者传入自己的假代币程序。）'],
      trap: '以为“Solana 没有重入问题，所以状态顺序无所谓”，或者 CPI 之后直接读 Anchor 账户字段。间接重入被禁止，但 CPI 后不 reload 一样会算错账。', ref: ['m06-6', 'm06-7'] },
    { sub: 'Solana 账户模型与运行时', q: '程序上线后，用户反馈一条“批量结算”指令在主网偶发失败：日志里有 <code>exceeded CUs meter</code>，另一部分请求在客户端就报 <code>Transaction too large</code>。你怎么查、怎么改？', lv: '中', type: '场景排障',
      pts: ['先分开两种错误：CU 超限是执行时算力不够；交易过大是序列化后超过约 1,232 字节，根本没发出去。', 'CU：用模拟（<code>simulateTransaction</code>）拿到实际消耗，看失败是否和输入规模相关（批量条数、账户数据大小）；逐段打 <code>sol_log_compute_units</code> 找热点。常见热点：大账户的 Borsh 反序列化、循环里的 <code>msg!</code> 日志、字符串格式化、重复派生 PDA（<code>find_program_address</code> 每次最多试 255 次）。', 'CU 修法：把 bump 存进账户，用 <code>create_program_address</code> 或 Anchor 的 <code>bump = x.bump</code> 校验；大账户改用零拷贝（<code>zero_copy</code> / <code>AccountLoader</code>）；去掉热路径日志；限制单笔批量条数；客户端按模拟结果加约 10–15% 余量设置 CU 上限。', '交易过大：改用 v0 交易 + ALT，把池子、mint、程序这些非签名账户放进查找表；仍然超限就把批量拆成多笔交易，程序侧设计成可分批、可重入的游标式结算。', '加回归：在测试里用最大批量跑一次，记录 CU 数，超过预算就让 CI 失败。'],
      fu: ['单笔交易的 CU 上限是多少？默认每条指令分配多少？（约 1,400,000；默认每条指令 200,000。）', '为什么 CU 上限设得过高也有坏处？（优先费按上限计，还会降低打包优先级。）'],
      trap: '只把 CU 上限调到 1,400,000 了事。规模再涨一点又会失败，而且每笔都多付优先费；根因在程序里的反序列化和日志。', ref: ['m06-8', 'm06-5'] },
    /* ---------- Solana 程序安全 ---------- */
    { sub: 'Solana 程序安全', q: '用 Anchor 写出“用户从自己的金库 PDA 取款”这条指令的账户约束，并说明每条约束防的是什么攻击。', lv: '中', type: '手写代码',
      pts: ['调用者用 <code>Signer</code> 类型声明：必须签名，防止别人替你发起取款。', '状态账户：<code>#[account(mut, seeds = [b"state", owner.key().as_ref()], bump = state.state_bump, has_one = owner)]</code>。seeds + bump 保证它就是由“固定前缀 + 该用户公钥”派生的 PDA，不能换成别人的同类型账户；<code>has_one = owner</code> 要求账户里记录的 owner 等于传入的签名者。', '<code>Account&lt;T&gt;</code> 类型会检查 owner 是本程序、8 字节鉴别码匹配，防止传入伪造的同布局账户（类型伪装，type cosplay）。', '函数体里检查业务规则：余额足够；金额用 <code>checked_sub</code>，转回 u64 用 <code>try_from</code>，不用 <code>as</code>。', '从 PDA 转出资产时，用 <code>CpiContext::new_with_signer</code> 带上种子和 bump，由程序代签；目标程序用 <code>Program&lt;System&gt;</code> 或 <code>Program&lt;Token&gt;</code> 类型固定，防止任意 CPI。'],
      fu: ['少写 has_one 或 seeds，分别会出什么事？', '客户端派生 PDA 时种子编码差一个字节，会怎样？（地址不同，报 ConstraintSeeds。）'],
      trap: '以为“用了 Anchor 就安全”。Anchor 只执行你声明的约束，少写一条就少一道防线。2022 年 2 月 Wormhole 的 Solana 合约就是没有校验传入的系统指令账户，被铸出约 12 万枚 wETH。', ref: ['m06-7', 'm06-6', 'm06-5'] },
    { sub: 'Solana 程序安全', q: '列出 Solana 程序特有的常见漏洞类别，各举一个后果，并说明 Anchor 里怎么防。', lv: '中', type: '八股',
      pts: ['缺签名检查：管理员函数不要求签名，任何人都能调用。防：<code>Signer</code>、<code>has_one = admin</code>。', '缺 owner / 类型检查（类型伪装）：攻击者传入自己程序创建的、字节布局相同的假账户。防：<code>Account&lt;T&gt;</code> 自动检查 owner 和鉴别码；原生程序要手写这两项。2022 年 3 月 Cashio 没把抵押品账户一路校验到可信的 mint，攻击者用假抵押品铸出大量 CASH，损失约 4,800 万–5,280 万美元（各家统计口径不同）。', '任意 CPI：调用前不校验目标程序 ID，攻击者传入假的代币程序。防：<code>Program&lt;T&gt;</code> 类型或显式比对程序 ID。', '重复可变账户：同一个账户被当成 from 和 to 两次传入，先加后减导致凭空记账。防：<code>constraint = a.key() != b.key()</code>。', 'PDA 与账户生命周期：接受非规范 bump、种子不唯一（如漏了用户公钥）、关闭账户后被同一笔交易“复活”、重复初始化。防：存规范 bump、种子带上区分主体、用 <code>close = x</code> 约束、谨慎用 <code>init_if_needed</code>。'],
      fu: ['原生程序（不用 Anchor）关闭账户要做哪三件事？（转走 lamports、清零数据、把 owner 交回系统程序，Anchor 的 close 约束代你做了。）', 'u64 转 u32 用 <code>as</code> 会怎样？'],
      trap: '只背 EVM 的重入、授权漏洞。Solana 最大的一类漏洞是“账户校验缺失”，面试官要听到你按账户逐个说清检查项。', ref: ['m06-6', 'm06-7', 'm02-8'] },
    { sub: 'Solana 程序安全', q: '你负责的借贷程序在主网被攻击：攻击者用一种“包装抵押品”借走了大量 USDC，链上看抵押品价值被高估了几百倍。你作为程序工程师怎么应急、怎么定位、怎么修？', lv: '高', type: '场景排障',
      pts: ['先止血：按预案用多签调用暂停指令（只停借款和取款，不停还款和补仓），通知安全伙伴和交易所监控攻击者地址；没有暂停开关就只能紧急升级程序，这正说明升级权限和暂停要提前设计。', '定位：拿攻击交易逐条看指令和账户列表，对照程序的账户约束，找“哪个账户本应校验却没校验”。重点查抵押品账户的 owner、mint、预言机账户是不是协议白名单里的那一个，以及估值函数的输入。', '常见根因：预言机账户由调用方传入却没比对配置里的地址；包装资产的定价函数直接读了可被操纵的池子价格或汇率；没检查报价的时效和置信区间。2025 年 4 月 Loopscale 就是 RateX PT 抵押品的定价被利用，损失约 580 万美元。', '修复：在配置账户里固定预言机地址并用约束比对；加报价时效、置信区间、单资产借款上限；修复版先在本地用攻击交易重放复现，再给审计方复核，经多签升级。', '复盘：补一条“攻击交易重放必须失败”的回归测试；梳理所有由调用方传入的账户，逐个列出检查项。'],
      fu: ['程序升级权限在一个 Squads 多签里，签名人分散在三个时区，怎样保证 30 分钟内能升级？', '能不能直接关掉升级权限让程序“不可变”来证明安全？代价是什么？'],
      trap: '一上来就改代码重新部署。先暂停止损，再用攻击交易复现，否则可能修错地方，或者在修复过程中继续被盗。', ref: ['m06-6', 'm04-11', 'm02-12'] },
    /* ---------- 代币与协议设计 ---------- */
    { sub: '代币与协议设计', q: 'SPL Token 和 Token-2022 有什么区别？你的程序要同时支持两者，要改哪些地方？带转账费的代币会怎样影响记账？', lv: '中', type: '八股',
      pts: ['三类账户：mint（总量、小数位、铸币权限）、代币账户（某人持有某币的余额）、ATA（由钱包 + 代币程序 + mint 派生的固定地址代币账户）。', 'Token-2022 是另一个程序 ID，提供扩展：转账费、转账钩子、永久委托、保密转账、可暂停等。程序里要用 <code>token_interface</code> 的 <code>InterfaceAccount</code> 和 <code>Interface&lt;TokenInterface&gt;</code>，同时接受两个程序 ID。', '转账用 <code>transfer_checked</code>：要传 mint 和小数位，Token-2022 的部分扩展只支持它。', '转账费：用户转入 100，金库只收到 99。程序必须按“转账后金库余额 − 转账前余额”记账，或读出费率算净额，不能按参数里的金额记。', '转账钩子要求额外账户，CPI 时要一起传；永久委托意味着发行方能直接划走金库里的币，上架前要检查这些扩展并决定是否拒绝。'],
      fu: ['ATA 地址为什么和代币程序 ID 有关？同一个钱包对同一个 mint 在两个程序下会有几个 ATA？', '金库的代币账户 authority 应该设成谁？'],
      trap: '只写 <code>Program&lt;Token&gt;</code>，或者按入参金额给用户记份额。前者接不了 Token-2022，后者遇到转账费代币会让金库长期少钱。', ref: ['m06-7', 'm06-8'] },
    { sub: '代币与协议设计', q: '在 Solana 上设计一个单资产借贷（或质押）程序：说清账户布局、权限、预言机、热点账户和测试方案。', lv: '高', type: '系统设计',
      pts: ['账户布局：全局配置 PDA（管理员、暂停位、预言机地址、利率参数、版本号）；每个市场一个 Reserve PDA（总存款、总借款、累计利率指数）；每个用户每个市场一个 Obligation PDA，种子带用户公钥；金库代币账户的 authority 是一个 PDA。', '利息：用全局累计指数，用户只存“本金 / 指数快照”，每次交互先刷新指数再结算，避免遍历用户。定点数（如 1e18 精度的 u128），取整方向对协议有利。', '预言机：配置里固定地址并用约束比对；检查发布时间和置信区间，超时拒绝借款和清算；清算价和借款价可以用不同的保守方向。', '热点账户：每笔交易都写 Reserve，同一市场的交易会串行；这是可接受的，但不要再加一个“全局统计账户”让所有市场互相排队，统计交给链下索引。', '测试：LiteSVM / Mollusk 做单元和集成测试，每条约束写一个应当失败的用例；Trident 一类工具做模糊测试；不变量“总借款 ≤ 总存款”“用户份额之和 = 总份额”。'],
      fu: ['Obligation 账户以后要加字段，现在怎么设计才能少迁移？', '清算人需要传入哪些账户？怎么防止清算人传入别人的 Obligation 去清算一个健康仓位？'],
      trap: '照搬 EVM 的思路设计一个“所有用户余额都在一个大 map 里”的全局账户。账户大小受限、所有交易串行，而且押金和扩容都成问题。', ref: ['m06-6', 'm05-3', 'm04-11'] },
    /* ---------- 升级、测试与上线 ---------- */
    { sub: '升级、测试与上线', q: '程序要发布新版本：<code>Position</code> 账户需要新增两个字段，已有 3 万个账户在主网上。你怎么设计升级和数据迁移？升级权限怎么管？', lv: '高', type: '系统设计',
      pts: ['先看布局：新增字段放在末尾；如果当初预留了 padding 或有版本字段，就能读旧账户时按版本解析。Anchor 的反序列化要求长度够，旧账户直接用新结构读会失败。', '迁移方式：懒迁移（用户下次交互时 <code>realloc</code> 扩容并补押金、写默认值、升版本号）或批量迁移指令（运营方按批次调用）。单次 <code>realloc</code> 最多增加 10 KiB；押金差额由谁付要提前定。', '兼容期：程序同时能读新旧两种版本，所有读写入口先检查版本；迁移完成前不要删旧逻辑。', '升级权限：放进 Squads 一类多签，必要时加时间锁；发布用可验证构建（如 <code>solana-verify</code>），让任何人能核对链上字节码和源码一致；协议成熟后考虑放弃升级权限。', '流程：devnet 演练 → 审计复核差异 → 多签提案 → 升级 → 监控迁移进度和错误率，准备回滚版本。'],
      fu: ['懒迁移期间，有人清算一个还没迁移的旧账户，程序怎么处理？', '为什么 Anchor 账户前 8 字节的鉴别码在改名时也要小心？'],
      trap: '直接改结构体重新部署。旧账户全部反序列化失败，所有用户被锁死；或者把升级权限留在部署者的热钱包。', ref: ['m06-7', 'm06-6', 'm02-11'] },
    { sub: '升级、测试与上线', q: 'Solana 程序一般怎么测？单元测试、集成测试、模糊测试分别用什么工具？测什么？', lv: '初', type: '八股',
      pts: ['Anchor 项目可以用 <code>anchor test</code> 起本地节点跑 TypeScript 测试；Anchor 1.0 起默认生成 LiteSVM 的 Rust 测试，速度快得多。', 'LiteSVM、Mollusk：在进程内模拟运行时，可以直接设置账户状态、时间和 slot，适合单元测试和攻击用例；不需要起验证节点。', '模糊测试：Trident 等工具随机生成指令序列和参数，配合不变量检查（如“金库余额 ≥ 用户存款之和”）。', '测什么：正常路径之外，每条账户约束写一个应当失败的用例（换签名者、换 PDA、传假账户、传重复账户）；边界金额 0、最大值、溢出；CU 消耗上限。', '上线前：devnet 部署走完整流程；主网用可验证构建；监控指令失败率和异常大额。'],
      fu: ['本地测试用的特性开关和主网不一致，会带来什么问题？（如 CPI 深度：本地 8 层，主网目前 4 层。）', '怎么在测试里模拟预言机报价过期？'],
      trap: '只跑“初始化 → 存款 → 取款”的正常路径就说测完了。Solana 程序的漏洞几乎都在“传错账户”的路径上。', ref: ['m06-7', 'm02-4'] },
    /* ---------- Move：Sui 与 Aptos ---------- */
    { sub: 'Move：Sui 与 Aptos', q: 'Move 是怎么防止资产被复制或丢失的？什么是“热土豆”模式？', lv: '初', type: '八股',
      pts: ['四种能力：copy、drop、key、store。资产类型不给 copy 和 drop，所以不能被复制，也不能在函数结束时悄悄丢掉，必须转移或显式销毁。', '检查发生在两层：编译器检查源码，链上字节码校验器在发布模块时再查一遍，手写字节码也绕不过。', '热土豆：没有任何能力的结构体，不能存储也不能丢弃，只能交给指定函数消费。闪电贷用它强制在同一笔交易里还款。', '语言安全不等于协议安全：2025 年 5 月 Sui 上的 Cetus 因为数学库的溢出检查写错，被盗约 2.23 亿美元。'],
      fu: ['发布 Sui 包后拿到的 UpgradeCap 应该怎么处理？', '热土豆里为什么要记住池子的 ID？'],
      trap: '说“Move 写的合约不会被黑”。Move 只防复制、丢弃和伪造资源，算术、权限和业务逻辑错误照样丢钱。', ref: 'm06-9' },
    { sub: 'Move：Sui 与 Aptos', q: 'Sui Move 和 Aptos Move 有什么不同？同一个计数器，两边的状态分别放在哪里？', lv: '初', type: '八股',
      pts: ['Sui：一切状态是对象，带 <code>key</code> 的结构体第一个字段必须是 <code>id: UID</code>；没有全局存储操作，用 <code>transfer::transfer</code>、<code>share_object</code>、<code>freeze_object</code> 改所有权。', 'Aptos：资源存在地址下，用 <code>move_to</code>、<code>borrow_global_mut</code> 等操作，函数要写 <code>acquires</code>；新资产多用 Fungible Asset 与 Object 标准。', '执行：Sui 交易声明要用的对象，只碰独占对象的交易走快速路径，碰共享对象的要经共识排序；Aptos 用 Block-STM 乐观并行，冲突再重算，开发者不声明读写集。', '交易入口：Sui 用可编程交易块（PTB）把多次调用串成一笔原子交易；Aptos 交易调用 <code>entry</code> 函数或脚本。', '结论：语言核心相同，代码不能直接互相搬。'],
      fu: ['Sui 上计数器做成共享对象和独占对象，各适合什么场景？', 'Aptos 上“所有人都写同一个全局资源”会怎样？'],
      trap: '把 Sui 的对象当成 Aptos 的资源来写，或者说“Sui 所有交易都走快速路径，所以 DEX 也一样快”。池子是共享对象，要排序。', ref: 'm06-9' },
    { sub: 'Move：Sui 与 Aptos', q: '在 Sui 上，管理员权限、代币发行和包升级通常怎么做？共享对象升级后怎么防止旧版本代码继续操作它？', lv: '中', type: '八股',
      pts: ['权限用能力对象：发布时在 <code>init</code> 里创建 <code>AdminCap</code> 转给部署者，管理函数要求传入 <code>&amp;AdminCap</code>。忘了要求传入，等于把管理员函数公开。', '代币发行用一次性见证（one-time witness，OTW）：模块同名、全大写、只有 drop 的结构体，<code>init</code> 里只能拿到一次，保证一种代币只被创建一次；铸币权在 <code>TreasuryCap</code> 手里。', '包升级：持有 <code>UpgradeCap</code> 的人能升级。兼容规则是已有 public 函数签名和结构体布局（含能力）不能变，可以新增函数和结构体。升级策略只能收紧不能放宽，<code>make_immutable</code> 后永远不能升级。', '版本防护：共享对象里放 <code>version</code> 字段，每个入口 <code>assert!(obj.version == VERSION)</code>；升级后用持有 AdminCap 的 <code>migrate</code> 函数把版本号改到新值，旧包的调用就会失败。', 'UpgradeCap 和 AdminCap 应交给多签，不留在单个热钱包。'],
      fu: ['旧包的 public 函数删不掉，怎么让它失效？', 'AdminCap 设计成带 store 能力有什么风险？'],
      trap: '以为升级后旧代码自动停用。Sui 上旧包永远在链上，任何人都能继续调用它的 public 函数，只能靠版本号检查挡住。', ref: 'm06-9' },
    { sub: 'Move：Sui 与 Aptos', q: '你在 Sui 上维护一个集中流动性 DEX。监控发现有人用极少量代币加了一笔巨额流动性，随后把池子抽走。代码里没有任何复制资产的路径，问题可能出在哪？你怎么查？', lv: '高', type: '场景排障',
      pts: ['先暂停：用 AdminCap 调用暂停开关（共享池里的暂停位），通知生态和验证者社区；同时保存攻击交易。', 'Move 不会让资产被复制，所以先查数学：“少量代币换巨额份额”通常是流动性和代币数量的换算算错了。重点看移位、乘除、定点数和溢出检查。', '这正是 2025 年 5 月 Cetus 的根因：开源数学库里 <code>checked_shlw</code> 的溢出检查按 256 位上限判断，本该按 192 位，左移后的高位被截断，算出的所需代币极小，约 2.23 亿美元被盗。', '定位方法：用攻击交易的参数在 <code>sui move test</code> 里重放计算函数，对比用 u256 或大数库算出的“真值”；再给数学库补边界测试和性质测试（加流动性再移除，不能多拿）。', '修复与复盘：修正检查、升级包并用版本号挡住旧逻辑；依赖的第三方数学库同样要审计；事后 Sui 验证者冻结资金是一次性的社会共识行为，不是协议保证。'],
      fu: ['为什么说 Move 的类型安全对这类漏洞无能为力？', '数学库是从别的项目复制来的，你的审计范围要怎么定？'],
      trap: '说“Move 是安全语言，问题一定在链或验证者”。资源安全只管类型，算术和业务逻辑仍是开发者的责任。', ref: ['m06-9', 'm02-8'] },
  ],
  en: [
    { q: 'How is Solana’s account model different from the EVM, and why does a Solana transaction have to declare up front which accounts it reads and writes?', zh: 'Solana 的账户模型和 EVM 有什么不同？为什么 Solana 交易要提前声明读写哪些账户？',
      pts: ['Code and data are separate: programs are stateless, data lives in accounts, and the owner field decides which program can change an account.', 'A transaction lists every account and marks it writable or read-only, so the runtime can run non-conflicting transactions in parallel; a hot writable account serializes them.', 'Accounts must hold a rent-exempt deposit that you get back when you close the account.', 'PDAs are derived from the program ID and seeds, have no private key, and the program signs for them with invoke_signed, usually to hold assets.', 'Since the caller passes in every account, the program must check signer, owner, type, seeds and field relationships itself.'],
      fu: 'What do you do when a transaction can’t fit all the accounts it needs?' },
    { q: 'A batch settlement instruction sometimes fails on mainnet with exceeded CUs meter, and other requests fail in the client with Transaction too large. How do you debug and fix it?', zh: '程序上线后，用户反馈一条“批量结算”指令在主网偶发失败：日志里有 exceeded CUs meter，另一部分请求在客户端就报 Transaction too large。你怎么查、怎么改？',
      pts: ['First I separate them: running out of compute units happens at execution, while too large means the serialized transaction is over about 1,232 bytes and never got sent.', 'For CUs, I simulate to get real usage, log compute units section by section, and look for Borsh decoding of big accounts, logs in loops and repeated PDA derivation.', 'Fixes are storing the bump, zero-copy for big accounts, removing hot-path logs, capping the batch size, and setting the CU limit from simulation plus 10 to 15 percent.', 'For size, I move to v0 transactions with address lookup tables, and if that’s still too big I split the batch and make settlement resumable with a cursor.', 'Then I add a max-batch test that records CU usage and fails CI if it goes over budget.'],
      fu: 'Why is setting the CU limit too high also a bad idea?' },
    { q: 'You need to add two fields to the Position account, and there are already 30,000 of them on mainnet. How do you handle the upgrade, the data migration and the upgrade authority?', zh: '程序要发布新版本：Position 账户需要新增两个字段，已有 3 万个账户在主网上。你怎么设计升级和数据迁移？升级权限怎么管？',
      pts: ['New fields go at the end, and ideally there’s a version field, because Anchor fails to deserialize an old account that’s too short.', 'I either migrate lazily, reallocating on the user’s next interaction and topping up rent, or run a batched migration instruction; we decide up front who pays the rent difference.', 'During the transition the program reads both versions and every entry point checks the version first.', 'The upgrade authority sits in a multisig like Squads, maybe with a timelock, and we ship verifiable builds so anyone can match bytecode to source.', 'The rollout goes devnet rehearsal, audit of the diff, multisig proposal, upgrade, then monitoring migration progress with a rollback build ready.'],
      fu: 'During a lazy migration, what happens if someone liquidates a position that hasn’t been migrated yet?' },
  ],
  hands: [
    { t: '手写：Anchor SOL 金库（PDA 托管、存款、取款）', time: '45 分钟',
      prompt: '<p>用 Anchor 写一个程序，每个用户有自己的金库：</p><ul><li><code>initialize</code>：为签名者创建状态账户（PDA，种子 <code>["state", owner]</code>），记录 owner、存款额和两个 bump。</li><li><code>deposit(amount)</code>：用户把 SOL 转进自己的金库 PDA（种子 <code>["vault", owner]</code>，不存数据，只存 lamports）。</li><li><code>withdraw(amount)</code>：只有 owner 能取，不能取超过存款额，金额计算不能溢出。</li><li>写完说明：每条约束防什么攻击？金库 PDA 的 owner 是谁，为什么取款要带种子代签？</li></ul><p>示例基于 Anchor 0.30–0.32 的写法，和 <a href="#m06-7">M06.7</a> 的计数器保持一致。</p>',
      ans: () => `<p>思路：状态账户和金库分开。状态账户由本程序拥有，存账本；金库 PDA 没有数据，owner 是系统程序，只装 SOL。存款由用户签名、调用系统程序转账；取款时金库是付款方，它没有私钥，由本程序用种子和 bump 代签。所有入口都用 seeds + bump + has_one 把“这个用户”和“这个金库”绑死。</p>${code('rust', `
use anchor_lang::prelude::*;
use anchor_lang::system_program::{transfer, Transfer};

declare_id!("11111111111111111111111111111111"); // 占位，anchor keys sync 后替换

#[program]
pub mod vault {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let s = &mut ctx.accounts.state;
        s.owner = ctx.accounts.owner.key();
        s.deposited = 0;
        s.state_bump = ctx.bumps.state; // 存规范 bump，之后不用再搜索
        s.vault_bump = ctx.bumps.vault;
        Ok(())
    }

    pub fn deposit(ctx: Context<Deposit>, amount: u64) -> Result<()> {
        require!(amount > 0, VaultError::ZeroAmount);
        // 用户签名，系统程序转账：用户钱包 -> 金库 PDA
        transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.owner.to_account_info(),
                    to: ctx.accounts.vault.to_account_info(),
                },
            ),
            amount,
        )?;
        let s = &mut ctx.accounts.state;
        s.deposited = s.deposited.checked_add(amount).ok_or(VaultError::Overflow)?;
        Ok(())
    }

    pub fn withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
        require!(amount > 0, VaultError::ZeroAmount);
        let s = &mut ctx.accounts.state;
        s.deposited = s.deposited.checked_sub(amount).ok_or(VaultError::Insufficient)?;

        let owner_key = ctx.accounts.owner.key();
        let seeds: &[&[u8]] = &[b"vault", owner_key.as_ref(), &[s.vault_bump]];
        // 金库 PDA 的 owner 是系统程序，只能经系统程序转出，所以要带种子代签
        transfer(
            CpiContext::new_with_signer(
                ctx.accounts.system_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.vault.to_account_info(),
                    to: ctx.accounts.owner.to_account_info(),
                },
                &[seeds],
            ),
            amount,
        )?;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = owner,
        space = 8 + VaultState::INIT_SPACE,
        seeds = [b"state", owner.key().as_ref()],
        bump
    )]
    pub state: Account<'info, VaultState>,
    #[account(seeds = [b"vault", owner.key().as_ref()], bump)]
    pub vault: SystemAccount<'info>,
    #[account(mut)]
    pub owner: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Deposit<'info> {
    #[account(
        mut,
        seeds = [b"state", owner.key().as_ref()],
        bump = state.state_bump,
        has_one = owner
    )]
    pub state: Account<'info, VaultState>,
    #[account(mut, seeds = [b"vault", owner.key().as_ref()], bump = state.vault_bump)]
    pub vault: SystemAccount<'info>,
    #[account(mut)]
    pub owner: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(
        mut,
        seeds = [b"state", owner.key().as_ref()],
        bump = state.state_bump,
        has_one = owner
    )]
    pub state: Account<'info, VaultState>,
    #[account(mut, seeds = [b"vault", owner.key().as_ref()], bump = state.vault_bump)]
    pub vault: SystemAccount<'info>,
    #[account(mut)]
    pub owner: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct VaultState {
    pub owner: Pubkey,  // 32
    pub deposited: u64, // 8
    pub state_bump: u8, // 1
    pub vault_bump: u8, // 1
}

#[error_code]
pub enum VaultError {
    #[msg("金额必须大于 0")]
    ZeroAmount,
    #[msg("余额不足")]
    Insufficient,
    #[msg("溢出")]
    Overflow,
}
`)}<p>每条约束防什么：</p><ul><li><code>Signer</code>：取款人必须签名，别人不能替你发起。</li><li>状态账户的 <code>seeds + bump</code>：它只能是“state + 这个签名者”派生出的地址，攻击者不能把自己的状态账户配上你的金库。</li><li><code>has_one = owner</code>：账户里记的 owner 必须等于签名者，双保险。</li><li>金库的 <code>seeds + bump</code>：转出的金库只能是这个签名者自己的，不能换成别人的金库。</li><li><code>Account&lt;VaultState&gt;</code>：检查 owner 是本程序、鉴别码匹配，防类型伪装。</li><li><code>Program&lt;System&gt;</code>：固定 CPI 目标，防任意 CPI。</li></ul><p>算一算（示例）：状态账户数据 = 8（鉴别码）+ 32 + 8 + 1 + 1 = 50 字节，押金 = (128 + 50) × 6,960 = 1,238,880 lamports ≈ 0.00124 SOL。金库 PDA 第一次收款要至少达到空账户的租金豁免线 890,880 lamports，否则系统程序会拒绝这笔转账；取款也不能把它取到 0 和豁免线之间。</p><p>已知简化：没有关闭账户退押金的指令（生产上加 <code>close = owner</code>）；取款不检查“金库剩余不低于豁免线”，严格实现要么全部取出，要么保留豁免线。</p>`,
      rubric: ['正确性：存取款金额用 checked 运算；取款先扣账再转账，失败整笔回滚。', '约束完整：Signer、seeds + bump、has_one、Account 类型、Program 类型，每一条都能说出防的攻击。', 'PDA：知道金库 owner 是系统程序，所以取款要经系统程序转账并用 new_with_signer 代签；bump 存进账户而不是每次搜索。', '押金意识：能算出状态账户押金，知道金库首笔存款要达到租金豁免线。', '工程意识：主动提到关闭账户退押金、客户端派生 PDA 的种子必须逐字节一致、为每条约束写失败用例。'] },
    { t: '手写：Sui Move 热土豆闪电贷', time: '30 分钟',
      prompt: '<p>在 Sui Move（2024 版）里实现一个共享的资金池 <code>Pool&lt;T&gt;</code>，提供 <code>borrow</code> 和 <code>repay</code>：</p><ul><li>借出的币必须在同一笔交易（PTB）里连本带费还回<strong>同一个池子</strong>，否则交易失败。</li><li>手续费按基点计算，向上取整。</li><li>不准用“交易结束时检查余额”的方式，用 Move 的类型系统保证。</li></ul><p>写完回答：热土豆为什么能强制还款？如果收据里不记池子 ID，会出什么问题？</p>',
      ans: () => `<p>思路：<code>borrow</code> 返回借出的币和一张没有任何能力的收据。收据不能存、不能丢，交易结束前必须被某个函数“吃掉”，而唯一能拆开它的函数是 <code>repay</code>。<code>repay</code> 检查收据属于这个池子、还款金额正确，再把币放回池子。</p>${code('move', `
module lend::flash {
    use sui::balance::Balance;
    use sui::coin::{Self, Coin};

    const EWrongPool: u64 = 0;
    const EInsufficient: u64 = 1;
    const EWrongAmount: u64 = 2;

    public struct Pool<phantom T> has key {
        id: UID,
        reserve: Balance<T>,
        fee_bps: u64,
    }

    // 热土豆：没有任何能力，不能存、不能丢、不能复制
    public struct Receipt<phantom T> {
        pool_id: ID,
        repay: u64,
    }

    public fun create<T>(seed: Coin<T>, fee_bps: u64, ctx: &mut TxContext) {
        assert!(fee_bps <= 10_000, EWrongAmount);
        let pool = Pool<T> { id: object::new(ctx), reserve: coin::into_balance(seed), fee_bps };
        transfer::share_object(pool);
    }

    public fun borrow<T>(pool: &mut Pool<T>, amount: u64, ctx: &mut TxContext): (Coin<T>, Receipt<T>) {
        assert!(pool.reserve.value() >= amount, EInsufficient);
        // 向上取整，用 u128 防止中间结果溢出
        let fee = (((amount as u128) * (pool.fee_bps as u128) + 9_999) / 10_000) as u64;
        let loan = coin::take(&mut pool.reserve, amount, ctx);
        (loan, Receipt { pool_id: object::id(pool), repay: amount + fee })
    }

    public fun repay<T>(pool: &mut Pool<T>, payment: Coin<T>, receipt: Receipt<T>) {
        let Receipt { pool_id, repay } = receipt; // 唯一能拆开收据的地方
        assert!(object::id(pool) == pool_id, EWrongPool);
        assert!(payment.value() == repay, EWrongAmount);
        coin::put(&mut pool.reserve, payment);
    }
}
`)}<p>为什么能强制还款：<code>Receipt</code> 没有 drop，交易结束时它还“活着”，字节码校验器不允许；它也没有 store 和 key，不能存进对象或转走。所以借款人必须在同一个 PTB 里调用 <code>repay</code>。</p><p>为什么要记池子 ID：攻击者可以从池子 A 借 100 万，再用一个自己建的、空的池子 B 去“还”。不校验 ID，收据被消费了，A 的钱却没回来。这是热土豆实现里最常见的错误。</p><p>还缺什么（主动说出来加分）：费率修改应由 <code>AdminCap</code> 控制；加 <code>version</code> 字段为升级做准备；<code>amount + fee</code> 溢出时 Move 会直接中止交易，但最好在借款上限里提前拦住；可以允许多还（<code>&gt;=</code>），多出部分进池子。本段代码按 Sui Move 2024 语法写成，没有在本机用 sui CLI 编译，练习时用 <code>sui move build</code> 和 <code>sui move test</code> 验证。</p>`,
      rubric: ['类型设计：Receipt 没有任何能力，Pool 只有 key 并作为共享对象。', '安全：repay 校验池子 ID 和金额；手续费向上取整、用 u128 计算中间值。', '能解释热土豆为什么能强制同一笔交易内还款，以及和 EVM“回调后检查余额”的区别。', '工程意识：提到 AdminCap、版本号、借款上限，以及用 sui move test 写“不还款应失败”“还错池子应失败”的用例。'] },
  ],
  proj: {
    best: [
      ['Anchor 金库或托管（escrow）程序 + 攻击测试集', '你会写账户约束，并能证明每条约束都生效', ['m06-7', 'm06-6']],
      ['兼容 SPL Token 和 Token-2022 的质押程序，附 CU 优化记录', '你懂生产级细节：代币扩展、CU 预算、ALT', ['m06-8', 'm05-9']],
      ['Sui Move 共享池 + 热土豆闪电贷 + 版本迁移', '你能写 Move，懂对象模型、权限和升级', ['m06-9']],
      ['一份 Solana 或 Sui 安全事件复盘：Wormhole、Cashio 或 Cetus，附复现用例', '你能从攻击交易反推漏洞，有安全意识', ['m06-12', 'm02-8']],
    ],
    resume: '<ul><li>用 Anchor 实现单资产质押程序（SPL Token 与 Token-2022 兼容，按转账前后余额差记账），部署到 devnet；为 12 条账户约束各写一个应当失败的 LiteSVM 用例；把结算指令从 186k CU 优化到 64k CU（存 bump、零拷贝、去掉热路径日志，数字以你自己的实测为准）。</li><li>用 Sui Move 实现共享资金池与热土豆闪电贷，收据校验池子 ID；用 AdminCap 管理费率、共享对象带版本号，演练一次包升级与 migrate；<code>sui move test</code> 覆盖“不还款”“还错池子”“少还”三类失败路径。</li></ul>',
    avoid: [
      '只放 Anchor 官方示例或教程代码，没有自己的扩展和测试，面试一问约束细节答不上来。',
      '写“精通 Solana 与 Move”，但简历里没有一个可以打开的程序地址或代码仓库。',
      '程序地址部署在主网却保留个人钱包为升级权限，面试官会直接问你怎么管控。',
      '只写正常路径测试，或者 CU、押金这些数字说不出测量方法。',
      '把 EVM 项目经历硬套成“多链经验”，说不出账户模型或对象模型的具体差别。',
    ]
  },
  mock: { scene: '技术一面 · 60 分钟 · Solana 借贷协议团队', turns: [
    ['面', '先简单说说，Solana 程序和以太坊合约最大的区别是什么？'],
    ['差', 'Solana 更快、手续费更便宜，用 Rust 写。', '说的是链的特点，不是编程模型。面试官想听的是“程序无状态、账户由调用方传入、交易先声明账户”。'],
    ['好', '最大的区别是状态放在哪。以太坊合约自己存状态；Solana 程序只有代码，状态在独立账户里，账户由调用方在交易里传进来，并且要提前声明读写。所以写程序的第一件事是校验每个传入的账户：签名、owner、类型、PDA 种子、字段关系。', '一句话点出模型差异，并直接落到安全后果上，这是面试官最想听的。'],
    ['面', '好。假设有一条 withdraw 指令，你只写了 has_one = owner，没写 seeds，会怎样？'],
    ['好', '要看状态账户是怎么区分用户的。has_one 保证状态账户里记的 owner 是签名者，但如果金库账户也没有用种子绑定到这个用户，攻击者可以传自己的状态账户加别人的金库，从别人的金库里取钱。所以金库必须用 seeds 绑定到 owner，状态账户最好也用 seeds，这样每个用户只有唯一一个。', '没有停在“会不安全”，而是说出具体的攻击组合，并给出修法。'],
    ['面', '你取款时金库是个 PDA，程序怎么让它付款？'],
    ['差', '程序保存了 PDA 的私钥，用私钥签名。', 'PDA 刻意落在曲线外，没有私钥。这个回答说明没有真正写过 PDA 托管。'],
    ['好', 'PDA 没有私钥。金库如果是系统程序拥有的空账户，就调用系统程序的 transfer，用 new_with_signer 带上种子和 bump，运行时验证这组种子加本程序 ID 确实派生出这个地址，就把它当成签名者。如果金库账户是本程序拥有的，也可以直接改 lamports，不需要 CPI。', '区分了两种 owner 情况，说明真正理解运行时的权限规则。'],
    ['面', '你在作业里用 Program&lt;Token&gt;，如果我们要支持 Token-2022 的稳定币呢？'],
    ['好', '改成 token_interface，用 InterfaceAccount 接代币账户和 mint，用 transfer_checked。还要看这个币开了哪些扩展：有转账费的话，按转账前后金库余额差记账；有永久委托的话要评估发行方能划走金库的风险；有转账钩子要传额外账户。', '不只改类型，还主动说出扩展带来的记账和风险问题。'],
    ['面', '最后一个问题，你的程序在本地测试一切正常，主网上一个嵌套调用总是失败，可能是什么？'],
    ['差', '主网 RPC 不稳定，多重试几次。', '没有分析错误信息，把确定性的失败当成网络抖动。'],
    ['好', '先看日志里的错误。如果是调用深度超限，可能是本地验证节点默认开启了所有新特性，比如 CPI 嵌套提到 8 层，但主网还是 4 层。也可能是 CU 超限：本地我没设 CU 上限，主网客户端设紧了。我会用主网的特性集重新跑测试，再用模拟拿实际 CU。', '能想到“本地和主网特性开关不同”这个真实坑，并给出验证方法。'],
  ] },
  ask: [
    '程序的升级权限现在在哪里？多签几个签名人、有没有时间锁？——看团队对风险的态度。',
    '用 Anchor、原生还是 Pinocchio？有没有计划迁移？——判断你入职后写什么样的代码。',
    '审计是谁做的、多久一次？新功能上线前有没有内部互审和模糊测试？——看工程成熟度。',
    '团队遇到过的最严重的线上问题是什么？当时怎么处理？——看应急流程是否真实存在。',
    '这个岗位要同时写 Move 或 EVM 吗？多链版本由谁维护？——了解职责边界。',
    '薪酬里代币占多少，锁仓和归属怎么安排？——提前算清楚实际收入。',
  ],
  red: [
    '面试要你下载并运行对方给的项目、脚本或“测试钱包”，或者用自己的主网钱包签名：典型求职诈骗，用于植入木马或盗币。',
    '说不清公司主体和发薪方式，只承诺代币、不给合同，或者要求用个人钱包收工资。',
    '“作业”要求实现完整协议、几周工作量且不付费：可能在白嫖开发。',
    '项目的程序升级权限在创始人个人钱包里，且没有改变计划：一旦出事，你写的代码会被直接改掉或被盗。',
    '只谈发币和上所，答不出协议的账户设计、审计情况和用户资金规模：技术岗位很可能只是陪衬。',
  ],
  check: [
    '能在 5 分钟内说清 Solana 账户模型和 EVM 的 5 条差异。',
    '能不看资料写出带 PDA 金库的 Anchor 存取款指令，并说出每条约束防的攻击。',
    '能手算任意大小账户的租金押金，知道 bump 为什么要存进账户。',
    '能列出至少 5 类 Solana 特有漏洞，并各举一个修法；能讲清 Wormhole 或 Cashio 的根因。',
    '能说清 CPI 代签、主网 CPI 深度限制和 CPI 后要 reload 的原因。',
    '能说出 Token-2022 的 3 个扩展对金库记账和风险的影响。',
    '能设计一个借贷程序的账户布局，并说明升级时账户怎么迁移。',
    '能解释 Move 四种能力和热土豆，写出校验池子 ID 的闪电贷。',
    '能说出 Sui 和 Aptos 的状态模型差异，以及 Sui 包升级后怎么用版本号挡住旧代码。',
    '能用一个带测量方法的 CU 数字介绍自己的作品。',
  ],
  sources: [
    ['Solana Foundation：Solana Program Engineer（长期开放申请）', 'https://jobs.ashbyhq.com/Solana%20Foundation/6be29283-a2e0-48f4-b388-d06f48e240b3'],
    ['M0：Senior Solana Engineer（已关闭）', 'https://jobs.earlybird.com/companies/m0/jobs/80052100-senior-solana-engineer'],
    ['Ondo Finance：Solana Smart Contract Engineer（已关闭）', 'https://jobs.solana.com/companies/ondo-finance/jobs/51510824-solana-smart-contract-engineer'],
    ['Mysten Labs：Senior Security Engineer, DeFi（Move 为加分项）', 'https://jobs.a16z.com/jobs/mysten-labs/cd2d17ec-46a7-4f25-a5fe-aa9c51ff11b1--senior-security-engineer-defi'],
    ['Helius：A Hitchhiker’s Guide to Solana Program Security', 'https://www.helius.dev/blog/a-hitchhikers-guide-to-solana-program-security'],
    ['coral-xyz：sealevel-attacks（Solana 常见漏洞示例与 Anchor 修法）', 'https://github.com/coral-xyz/sealevel-attacks'],
    ['Solana：CPI nesting depth 升级状态（SIMD-0268）', 'https://solana.com/upgrades/cpi-nesting-depth'],
    ['Sui 文档：Upgrading Packages（兼容规则与版本迁移）', 'https://docs.sui.io/guides/developer/packages/upgrade'],
  ]
});
})();
