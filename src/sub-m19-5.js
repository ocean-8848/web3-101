/* ---------- M19 智能合约开发 · Solana 与 Move：M19.5 Solana 程序 / 全栈工程师 ---------- */
(() => {
CUR = 'm19-5';
roleGuide({ id: 'm19-5', uid: 'job-solana', role: 'Solana 程序 / 全栈工程师', nav: 'Solana 程序 / 全栈工程师', title: 'M19.5 Solana 程序 / 全栈工程师：面试指导', desc: '账户模型与 CPI、Anchor 账户约束与 Solana 特有漏洞、CU 与热点账户、Token-2022 扩展、交易落地与优先费、IDL 与客户端、索引器与 keeper、升级权限与各层迁移；18 道高频题',
  alias: ['Solana Program Engineer', 'Solana Smart Contract Engineer', 'Smart Contract Engineer (Rust, Solana)', 'Senior Rust Solana Developer', 'Staff Solana Program Engineer', 'Full-Stack Solana Engineer', 'Full Stack / Protocol Engineer (Rust & Solana)', 'Senior Engineer, Solana', 'Software Engineer - Solana', 'Full-Stack Solana Developer', 'Solana 链上程序开发', 'Solana 全栈工程师（链上程序 + 链下服务）'],
  week: ['写或改一两条指令：先定账户和种子，再写约束和业务逻辑；全栈岗同时改 TypeScript 客户端和前端调用。', '给每条新约束补一个应当失败的测试，跑 LiteSVM 或 Mollusk 单测和 devnet 集成测试。', '看主网失败交易和 CU 数据，找出超限或抢写锁的指令并优化。', '调交易落地：CU 上限、优先费、blockhash 有效期、重发策略。', '维护索引器、WebSocket 订阅和 keeper / cranker：账户变化、程序日志进库，定时结算、清算、再平衡。', '和后端、前端对齐 IDL，确认链下拼交易时的账户顺序和种子编码；接 Jupiter、Drift、Meteora 这类协议的 CPI 或 SDK。', '回复审计问题，或准备下一次升级：写迁移方案，排多签签名。'],
  not: '不写 Solidity，EVM 合约见 <a href="#m19-1">M19.1 DeFi 协议合约工程师</a>。不改验证者客户端的共识、网络和存储，那是 Anza、Firedancer 一类团队招的客户端工程师（<a href="#m23-1">M23.1 区块链底层开发工程师（共识与网络）</a>）。不跑验证者和 RPC 节点（<a href="#m22-5">M22.5 RPC 平台后端 / 节点 SRE 工程师</a>），不写 Jito 捆绑、套利和高频机器人（<a href="#m24-8">M24.8 区块构建与 MEV 基础设施工程师</a>、<a href="#m24-4">M24.4 量化开发 / 算法交易执行工程师</a>）。和 <a href="#m18-6">M18.6 DeFi 协议后端工程师</a> 的区别是要自己写和改程序；和 <a href="#m20-1">M20.1 Web3 前端开发工程师</a> 的区别是要写 Rust。真实招聘里这两个名字常分开挂：Solana Foundation、pump.fun（Baton）、Dinari、Saifuro 招的是“Program Engineer / Smart Contract Engineer”，JD 强调 CU 优化、热点账户、Token-2022、审计和升级权限，链下代码只写到能测试、能演示为止；R3、Impossible Finance、Propr、FBYT 这类 3–15 人的团队招“Full-Stack / Software Engineer - Solana”，JD 写的是 TypeScript 客户端、索引器、keeper、交易落地率和前端，程序只写业务需要的几条指令。看 JD 里 CU、审计、Token-2022 多，还是 web3.js、WebSocket、React 多，就知道偏哪一边。',
  duties: [
    ['Solana Foundation：用 Rust（Anchor 或原生）写高性能的生产级程序；熟悉 SVM、SPL Token、PDA，懂账户计量和程序优化', '设计账户和 PDA 种子，写指令和 Anchor 约束；把一条业务规则拆成“谁签名、改哪些账户、查哪些字段”', '现场写一条取款指令的账户约束；给一段缺 owner 检查的代码找漏洞', 'devnet 上带测试的 Anchor 金库，README 列出每个账户的种子和约束（<a href="#m06-7">M06.7</a>）'],
    ['pump.fun（Baton）：为高交易量设计程序；优化 CU、账户布局和交易流程；从设计到部署、监控、迭代全程负责', '逐条测 CU，减少反序列化和日志；拆开热点账户，不让所有用户抢同一个写锁', '给“主网高峰期大量交易失败”的现场，问你先看哪几个指标、怎么改', '一份同一指令优化前后的 CU 记录，说清省在哪里（<a href="#m06-8">M06.8</a>）'],
    ['Dinari：用 Token-2022 扩展（transfer hook、permanent delegate、default account state）做许可代币，支持拆股、分红、赎回', '按合规需求选扩展，写 transfer hook 程序；把公司行为做成带权限的指令', '问 transfer hook 能拦住什么、拦不住什么；问带转账费的代币怎样让金库记错账', '一个用 Token-2022 发行的受限转让代币，带白名单和冻结测试'],
    ['Saifuro：USDC 托管程序只凭签名裁决放款；每次主网升级前做外部审计，设一个审计方认可的升级权限', '写托管和验签逻辑；把升级权限交给多签加时间锁；逐条回复审计问题', '问升级权限放在哪、为什么；让你说出缺 signer 或缺 owner 检查会怎样被掏空', '一份升级权限方案和一份审计问题回复记录（<a href="#m02-10">M02.10</a>）'],
    ['R3：用 Rust（Anchor）写金库和借贷程序，并建索引器、keeper / cranker、API 和 TypeScript / React 前端', '一个功能从程序改到前端；keeper 每隔几秒扫描仓位，触发结算或清算', '让你设计借贷协议的清算 keeper：怎么发现仓位、怎么防重复、失败了怎么办', '一个带 keeper 的 devnet 借贷演示（<a href="#m05-3">M05.3</a>）'],
    ['Impossible Finance：用 @solana/web3.js 和 Anchor TS 客户端把程序接到前端；设计低延迟交易路径，减少失败', '用 IDL 生成客户端，处理签名、模拟、重发；统计交易失败原因', '问交易“发出去了但没上链”有哪些原因，怎么区分、怎么重试', '一张交易失败原因分布表和对应修法（<a href="#m06-8">M06.8</a>）'],
    ['Propr：给账户、交易、程序日志做实时 WebSocket 订阅；集成 Jupiter、Drift、Meteora、Raydium', '订阅账户和日志，解析成事件入库；断线后补数据；封装协议 SDK', '问断线时怎么不丢事件；问账户订阅和日志订阅各适合什么', '一个能从断点重放的 Solana 事件索引器（<a href="#m01-8">M01.8</a>）'],
    ['FBYT：负责 UI、后端和 Solana 合约全栈；接钱包、安全签名；用 Jupiter 路由交易，做带权限的金库', '接钱包适配器，签名前在页面上展示交易效果；金库程序通过 CPI 调 Jupiter 换币', '问 CPI 调 Jupiter 时路由账户从哪来，怎么防止被换成恶意路由', '一个前端加程序加后端的完整金库演示'],
  ],
  lv: ['账户模型、PDA、CPI、Anchor 约束必须熟练，能独立写完一个带测试的程序；全栈岗还要 TypeScript，能把一条指令从链上做到页面，能讲清交易为什么没上链。Solana Foundation 要 2 年以上 Solana 程序经验；Tervanio 要 4 年 Rust，其中 2 年 Solana；Impossible Finance 要 2–3 年生产级 Rust 经验。', '多考真实流量下的问题：热点账户、CU 和交易大小、交易落地率、keeper 可靠性、索引一致性、升级与迁移、事故处理。pump.fun 的 Staff 岗明确要“在有真实用户和持续交易量的系统上部署过程序”；R3 要 6 年开发经验，其中 2 年生产级 Solana Rust。'],
  rounds: [
    ['HR / 创始人初筛', '视频 20–30 分钟', '做过的程序或完整产品、主网经验和用户量、Rust 和 TypeScript 各自的比重、远程协作和时区', '只做过 EVM，说不出 Solana 的任何具体差别；简历上的程序地址查不到；投全栈岗却只做过前端或只做过合约'],
    ['技术一面：基础与读码', '60 分钟', '账户模型、PDA、CPI、交易生命周期、优先费；给一段 Anchor 代码找缺失的约束，或读一段 TS 客户端代码找问题', '默认“传进来的账户是真的”；CPI 后不 reload 账户；说不清 blockhash 过期和“没上链”的关系'],
    ['Take-home 或现场编码', '程序岗常见 4–8 小时作业，给 2–5 天，或 90 分钟现场写一条指令加测试；全栈岗常见 1–3 天的小作业', '用 Anchor 写金库、托管（escrow）或质押程序，附测试；全栈岗是一条指令 + TS 客户端 + 简单页面或 keeper，部分团队加一个索引器', '只测正常路径；金额用 <code>as</code> 强转；客户端和程序的种子不一致；只做到“本地能跑”，没有失败重试'],
    ['技术二面：设计与深挖', '60–90 分钟', '账户布局、热点账户、CU 预算、Token-2022、升级与迁移；全栈岗多考借贷或金库的全链路：程序、keeper、索引器、前端，落地率和数据一致性', '所有用户写同一个全局账户；升级权限放在个人钱包；没有版本字段；keeper 没有幂等和去重；索引器断线丢数据'],
    ['团队 / 文化面', '30–45 分钟', '审计配合、事故处理、小团队里的分工和值班、开源习惯、代币或期权薪酬', '对“上线后发现漏洞怎么办”没有流程概念；只想做其中一层'],
  ],
  roundsNote: '<p>这个岗位多在协议初创团队和生态基金会，流程短，常见 3–5 轮、1–3 周走完，算法题少。Solana Foundation 有一个长期开放的“Solana Program Engineer”申请入口，按技能把人推荐给生态团队，岗位可能是全职也可能是 grant。偏程序的团队多用 take-home 作业或短期付费试用，作业几乎都是“写一个程序并证明约束生效”；偏全栈的多是 3–15 人的团队，一个人要从程序做到页面，take-home 往往是一个缩小版的真实功能。各公司的具体题目没有可靠公开来源，下面写的是招聘要求和公开资料里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'Rust 所有权、借用、溢出安全计算；账户模型、交易结构、PDA、租金押金；用 TS 客户端派生 PDA，和程序里的种子逐字节对齐', ['m06-5', 'm06-6']],
      ['第 3–5 天', '用 Anchor 写本页实操题的 SOL 金库，为每条约束写一个应当失败的测试；用 IDL 生成客户端，接到一个最小页面', ['m06-7']],
      ['第 6–7 天', 'CU、交易大小、ALT、Token-2022 扩展；交易落地：blockhash 有效期、优先费、自己重发；做本页的交易发送器实操题', ['m06-8']],
      ['第 8–10 天', '索引器（订阅、补拉、去重）和清算 keeper（仓位发现、幂等、失败重试）；预言机读取', ['m01-8', 'm05-3', 'm04-11']],
      ['第 11–12 天', 'Solana 特有漏洞类别和真实事件（Wormhole、Cashio）；升级权限、可验证构建、账户迁移和各层发布顺序', ['m02-8', 'm02-10', 'm02-11']],
      ['第 13–14 天', '按本页 18 题和模拟面试自问自答，录音回听', ['m16-5']],
    ],
    w4: [
      ['第 1 周', 'Rust 基础与 Solana 概念：所有权、账户模型、PDA、交易结构', ['m06-5', 'm06-6']],
      ['第 2 周', 'Anchor 实战：计数器 → SOL 金库 → SPL 代币金库，测试覆盖攻击路径；用 TS 客户端和页面把金库从链上做到前端，部署到 devnet', ['m06-7', 'm05-9']],
      ['第 3 周', '生产级工程：CU 优化、零拷贝、热点账户拆分、Token-2022；交易发送与重试、索引器、keeper，统计失败原因', ['m06-8', 'm01-8', 'm04-11']],
      ['第 4 周（前半）', '协议集成与安全：借贷和 AMM 的账户设计、CPI 调聚合器的结果检查；漏洞类别、事件复盘、升级权限与多签、账户迁移演练', ['m05-2', 'm05-3', 'm02-8', 'm02-11', 'm02-12']],
      ['第 4 周（后半）', '整理作品 README、CU 记录和失败率数据，按本页题目和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 账户模型与运行时 ---------- */
    { sub: '账户模型与运行时', q: 'Solana 的账户模型和 EVM 有什么不同？为什么 Solana 交易要提前声明读写哪些账户？', lv: '初', type: '八股',
      pts: ['代码和数据分开：程序无状态，数据存在独立账户里，账户的 owner 字段决定哪个程序能改它的 data 和扣减 lamports。', '交易要列出用到的全部账户并标注读写，运行时据此并行执行不冲突的交易；所有交易都写同一个热点账户就会串行。', '账户要存租金豁免押金：(128 + 数据字节数) × 6,960 lamports，关闭账户时退还。算一算（示例）：48 字节的计数器账户，押金 = 176 × 6,960 = 1,224,960 lamports ≈ 0.00122 SOL。', 'PDA 由程序 ID 和种子派生，不在曲线上、没有私钥，由程序通过 <code>invoke_signed</code> 代签，常用来托管资产。', '账户都由调用方传入，程序必须自己校验签名、owner、类型、种子和字段关系。'],
      fu: ['一笔交易约 1,232 字节的上限装不下更多账户，怎么办？（v0 交易 + 地址查找表 ALT；每笔仍有锁账户数上限。）', '为什么同一个程序的两笔交易可以并行，而同一个用户的两笔交易常常不行？'],
      trap: '以为 Solana 程序像以太坊合约一样自己保存状态，或者默认传进来的账户就是真的。', ref: ['m06-6', 'm06-8'] },
    { sub: '账户模型与运行时', q: '跨程序调用（CPI）是怎么工作的？PDA 代签、调用深度、重入和 CPI 之后的账户数据，各有什么要注意的？', lv: '中', type: '八股',
      pts: ['CPI：程序 A 在指令里调用程序 B，必须把 B 要用的账户一起传下去；签名权限会向下传递，A 收到的签名者在 B 里仍是签名者。', 'PDA 代签：A 用 <code>invoke_signed</code>（Anchor 里是 <code>CpiContext::new_with_signer</code>）附上种子和 bump，运行时验证“这组种子加 A 的程序 ID 确实派生出该地址”，就把它当作签名者。', '深度：主网目前最多嵌套 4 层 CPI。SIMD-0268 计划提到 8 层，本地 <code>solana-test-validator</code> 默认开启全部新特性，所以会出现“本地能过、主网失败”，以官方升级页的激活状态为准。', '重入：Solana 只允许程序直接递归调用自己，A → B → A 这种间接重入会被运行时拒绝；但共享状态仍可能在一笔交易的多条指令之间被改。', 'CPI 返回后，被 B 修改过的账户在 Anchor 里是旧的反序列化副本，要调用 <code>reload()</code> 再读；不 reload 就会按旧余额继续计算。'],
      fu: ['A 调用 B 时，把一个签名者账户传给了不可信的程序 B，会有什么风险？', '为什么调用前要校验目标程序 ID？（不校验就是“任意 CPI”：攻击者传入自己的假代币程序。）'],
      trap: '以为“Solana 没有重入问题，所以状态顺序无所谓”，或者 CPI 之后直接读 Anchor 账户字段。间接重入被禁止，但 CPI 后不 reload 一样会算错账。', ref: ['m06-6', 'm06-7'] },
    { sub: '账户模型与运行时', q: '一条“下单”指令要让 10 万用户在同一时段同时调用。你怎么设计账户，避免所有交易抢同一个写锁？', lv: '高', type: '系统设计',
      pts: ['先找写锁：列出这条指令要写的每个账户。只要有一个账户被所有交易可写引用（全局配置里的计数器、全局手续费账户、一个大订单簿账户），这些交易在同一个区块里就只能串行，还会因为排不上而失败。', '拆状态：用户自己的数据放在以用户公钥为种子的 PDA 里（每人一个），这部分天然不冲突；全局配置只读，不在热路径上写。', '拆累加器：手续费、统计这类全局累加改成分片账户（例如按 <code>user_key[0] % 16</code> 选 16 个分片之一），或者先记在用户账户里，由定时的结算指令汇总。', '确实必须共享的状态（订单簿、AMM 池）：按市场拆开，每个市场一个账户；单市场的串行是业务本身决定的，要用 CU 优化缩短每笔的执行时间，并让客户端设合理的优先费。', '验证：用 LiteSVM 写一个“同一区块内多笔交易引用了哪些可写账户”的检查；上线后看每个热点账户的写入次数和失败率。'],
      fu: ['分片之后，“全局总手续费”怎么读？（链下汇总分片；链上需要时由一条只读多个分片的指令计算。）', '为什么把全局配置标成只读就能和其他交易并行？'],
      trap: '照 EVM 的思路放一个全局 map 存所有用户余额。账户大小受限，所有交易串行，扩容和押金也成问题。', ref: ['m06-6', 'm06-8'] },
    /* ---------- 账户校验与安全 ---------- */
    { sub: '账户校验与安全', q: '用 Anchor 写出“用户从自己的金库 PDA 取款”这条指令的账户约束，并说明每条约束防的是什么攻击。', lv: '中', type: '手写代码',
      pts: ['调用者用 <code>Signer</code> 类型声明：必须签名，防止别人替你发起取款。', '状态账户：<code>#[account(mut, seeds = [b"state", owner.key().as_ref()], bump = state.state_bump, has_one = owner)]</code>。seeds + bump 保证它就是由“固定前缀 + 该用户公钥”派生的 PDA，不能换成别人的同类型账户；<code>has_one = owner</code> 要求账户里记录的 owner 等于传入的签名者。', '<code>Account&lt;T&gt;</code> 类型会检查 owner 是本程序、8 字节鉴别码匹配，防止传入伪造的同布局账户（类型伪装，type cosplay）。', '函数体里检查业务规则：余额足够；金额用 <code>checked_sub</code>，转回 u64 用 <code>try_from</code>，不用 <code>as</code>。', '从 PDA 转出资产时，用 <code>CpiContext::new_with_signer</code> 带上种子和 bump，由程序代签；目标程序用 <code>Program&lt;System&gt;</code> 或 <code>Program&lt;Token&gt;</code> 类型固定，防止任意 CPI。'],
      fu: ['少写 has_one 或 seeds，分别会出什么事？', '客户端派生 PDA 时种子编码差一个字节，会怎样？（地址不同，报 ConstraintSeeds。）'],
      trap: '以为“用了 Anchor 就安全”。Anchor 只执行你声明的约束，少写一条就少一道防线。2022 年 2 月 Wormhole 的 Solana 合约就是没有校验传入的系统指令账户，被铸出约 12 万枚 wETH。', ref: ['m06-7', 'm06-6', 'm06-5'] },
    { sub: '账户校验与安全', q: '列出 Solana 程序特有的常见漏洞类别，各举一个后果，并说明 Anchor 里怎么防。', lv: '中', type: '八股',
      pts: ['缺签名检查：管理员函数不要求签名，任何人都能调用。防：<code>Signer</code>、<code>has_one = admin</code>。', '缺 owner / 类型检查（类型伪装）：攻击者传入自己程序创建的、字节布局相同的假账户。防：<code>Account&lt;T&gt;</code> 自动检查 owner 和鉴别码；原生程序要手写这两项。2022 年 3 月 Cashio 没把抵押品账户一路校验到可信的 mint，攻击者用假抵押品铸出大量 CASH，损失约 4,800 万–5,280 万美元（各家统计口径不同）。', '任意 CPI：调用前不校验目标程序 ID，攻击者传入假的代币程序。防：<code>Program&lt;T&gt;</code> 类型或显式比对程序 ID。', '重复可变账户：同一个账户被当成 from 和 to 两次传入，先加后减导致凭空记账。防：<code>constraint = a.key() != b.key()</code>。', 'PDA 与账户生命周期：接受非规范 bump、种子不唯一（如漏了用户公钥）、关闭账户后被同一笔交易“复活”、重复初始化。防：存规范 bump、种子带上区分主体、用 <code>close = x</code> 约束、谨慎用 <code>init_if_needed</code>。'],
      fu: ['原生程序（不用 Anchor）关闭账户要做哪几件事？（转走 lamports、清零数据、把 owner 交回系统程序；Anchor 的 close 约束代你做了。）', 'u64 转 u32 用 <code>as</code> 会怎样？'],
      trap: '只背 EVM 的重入、授权漏洞。Solana 最大的一类漏洞是“账户校验缺失”，面试官要听到你按账户逐个说清检查项。', ref: ['m06-6', 'm06-7', 'm02-8'] },
    { sub: '账户校验与安全', q: '你负责的借贷程序在主网被攻击：攻击者用一种“包装抵押品”借走了大量 USDC，链上看抵押品价值被高估了几百倍。你作为程序工程师怎么应急、怎么定位、怎么修？', lv: '高', type: '场景排障',
      pts: ['先止血：按预案用多签调用暂停指令（只停借款和取款，不停还款和补仓），通知安全伙伴和交易所监控攻击者地址；没有暂停开关就只能紧急升级程序，这正说明升级权限和暂停要提前设计。', '定位：拿攻击交易逐条看指令和账户列表，对照程序的账户约束，找“哪个账户本应校验却没校验”。重点查抵押品账户的 owner、mint、预言机账户是不是协议白名单里的那一个，以及估值函数的输入。', '常见根因：预言机账户由调用方传入却没比对配置里的地址；包装资产的定价函数直接读了可被操纵的池子价格或汇率；没检查报价的时效和置信区间。2025 年 4 月 Loopscale 就是 RateX PT 抵押品的定价被利用，损失约 580 万美元。', '修复：在配置账户里固定预言机地址并用约束比对；加报价时效、置信区间、单资产借款上限；修复版先在本地用攻击交易重放复现，再给审计方复核，经多签升级。', '复盘：补一条“攻击交易重放必须失败”的回归测试；梳理所有由调用方传入的账户，逐个列出检查项。'],
      fu: ['升级权限在一个 Squads 多签里，签名人分散在三个时区，怎样保证 30 分钟内能升级？', '在本地怎么重放一笔主网攻击交易？（把相关账户从主网克隆到本地验证节点或 LiteSVM，再按原指令执行。）'],
      trap: '一上来就改代码重新部署。先暂停止损，再用攻击交易复现，否则可能修错地方，或者在修复过程中继续被盗。', ref: ['m06-6', 'm04-11', 'm02-12'] },
    /* ---------- 代币与 Token-2022 ---------- */
    { sub: '代币与 Token-2022', q: 'SPL Token 和 Token-2022 有什么区别？你的金库要同时支持两者，要改哪些地方？带转账费和转账钩子（transfer hook）的代币各会怎样影响你的程序？', lv: '中', type: '八股',
      pts: ['三类账户：mint（总量、小数位、铸币权限）、代币账户（某人持有某币的余额）、ATA（由钱包 + 代币程序 + mint 派生的固定地址代币账户）。Token-2022 是另一个程序 ID，提供转账费、转账钩子、永久委托、保密转账、默认账户状态等扩展。', '程序里要用 <code>token_interface</code> 的 <code>InterfaceAccount</code> 和 <code>Interface&lt;TokenInterface&gt;</code>，同时接受两个程序 ID；转账用 <code>transfer_checked</code>，要传 mint 和小数位，Token-2022 的部分扩展只支持它。', '转账费：用户转入 100，金库只收到 99。程序必须按“转账后金库余额 − 转账前余额”记账，或读出费率算净额，不能按参数里的金额记。', '转账钩子：mint 上记录一个钩子程序 ID，每次 <code>transfer_checked</code> 后 Token-2022 CPI 调用它，钩子返回错误就让整笔转账失败。钩子需要的账户登记在一个由 mint 和钩子程序派生的“额外账户元数据”PDA 里，你的金库 CPI 转账时要从 <code>remaining_accounts</code> 原样透传，并计入 CU 和交易大小。', '钩子运行时源和目标代币账户已是只读，签名权限也不会传给它，所以它只能否决转账，不能改余额；铸币、销毁不走钩子，发行方还可以换掉钩子。永久委托意味着发行方能直接划走金库里的币。上架新代币前要读它开了哪些扩展，决定接受、限额还是拒绝。'],
      fu: ['ATA 地址为什么和代币程序 ID 有关？同一个钱包对同一个 mint 在两个程序下会有几个 ATA？', '钩子程序要读白名单，白名单账户被恶意替换了怎么办？（钩子内部按种子校验，而不是相信调用方传的账户。）', '金库的代币账户 authority 应该设成谁？（一个本程序的 PDA。）'],
      trap: '只写 <code>Program&lt;Token&gt;</code>，或者按入参金额给用户记份额，或者 CPI 时忘了透传钩子的额外账户。第一种接不了 Token-2022，第二种遇到转账费代币会让金库长期少钱，第三种让所有存取款都失败。', ref: ['m06-7', 'm06-8'] },
    /* ---------- 交易落地 ---------- */
    { sub: '交易落地', q: '一笔 Solana 交易从客户端构建到最终确认，要经过哪些步骤？processed、confirmed、finalized 有什么区别？', lv: '初', type: '八股',
      pts: ['构建：选指令和账户，取一个最近的 blockhash，签名。签名同时就是交易 ID。', 'blockhash 决定有效期：<code>getLatestBlockhash</code> 会返回 <code>lastValidBlockHeight</code>，区块高度超过它之后，这笔交易永远不会再被接受。这个值是判断“可以安全重建交易”的依据。', '发送：RPC 节点把交易转给当前和接下来的出块节点；网络拥堵时可能被丢弃，节点不会通知你。', '三个确认级别：processed 是某个节点执行过，可能在被丢弃的分叉上；confirmed 是已获得超级多数投票；finalized 是已最终确定。展示给用户的余额一般用 confirmed，记账和出金用 finalized。', '取 blockhash 和预检（preflight）用同一个确认级别，避免节点之间看到的状态不一致导致预检失败。'],
      fu: ['用 processed 级别取 blockhash 有什么风险？（这个 blockhash 所在的块可能被丢弃，交易会因为“找不到 blockhash”被拒。）', '签名相同的交易发两次，会被执行两次吗？（不会，同一签名只会被处理一次。）'],
      trap: '把“发送成功返回了签名”当成交易成功，或者说不出交易什么时候“确定不会再上链”。', ref: ['m06-6', 'm06-8'] },
    { sub: '交易落地', q: '客户端怎么设置 CU 上限和优先费？算一算：CU 上限 200,000、单价 50,000 micro-lamports，这笔交易要付多少费用？', lv: '中', type: '八股',
      pts: ['用计算预算指令：<code>setComputeUnitLimit</code> 设上限，<code>setComputeUnitPrice</code> 设每个 CU 的单价，单位是 micro-lamports（百万分之一 lamport）。', '优先费按“上限 × 单价”算，不按实际消耗算。所以上限要按模拟结果加一点余量，而不是一律填最大值。', '算一算（示例）：200,000 × 50,000 = 10,000,000,000 micro-lamports = 10,000 lamports；再加基础费每个签名 5,000 lamports（可用 <code>getFeeForMessage</code> 查实际值），一个签名的交易总计 15,000 lamports = 0.000015 SOL。', '单价怎么定：用 <code>getRecentPrioritizationFees</code> 或 RPC 服务商的费用估算接口，按这笔交易会写的账户取近期分位数；热门账户（如热门池子）上的竞争比全网平均高。', '上限设小一点也有好处：调度器更容易把它排进块。'],
      fu: ['为什么同样的单价，抢热门池子的交易比普通转账更难上链？（写锁竞争发生在账户上，优先费只和抢同一批账户的交易比。）', '模拟消耗 80,000 CU，上限设多少合适？'],
      trap: '把 CU 上限一律设成 1,400,000，再给一个高单价。多付很多费用，而且并不提高成功率；交易没上链多半不是因为费低，而是 blockhash 过期或被丢弃后没重发。', ref: ['m06-8'] },
    { sub: '交易落地', q: '程序上线后，一条“批量结算”指令在主网偶发失败：日志里有 <code>exceeded CUs meter</code>，另一部分请求在客户端就报 <code>Transaction too large</code>。你怎么查、怎么改？', lv: '中', type: '场景排障',
      pts: ['先分开两种错误：CU 超限是执行时算力不够；交易过大是序列化后超过约 1,232 字节，根本没发出去。', 'CU：用模拟（<code>simulateTransaction</code>）拿到实际消耗，看失败是否和输入规模相关（批量条数、账户数据大小）；逐段打 <code>sol_log_compute_units</code> 找热点。常见热点：大账户的 Borsh 反序列化、循环里的 <code>msg!</code> 日志、字符串格式化、重复派生 PDA（<code>find_program_address</code> 要从 255 往下逐个试 bump）。', 'CU 修法：把 bump 存进账户，用 <code>create_program_address</code> 或 Anchor 的 <code>bump = x.bump</code> 校验；大账户改用零拷贝（<code>zero_copy</code> / <code>AccountLoader</code>）；去掉热路径日志；限制单笔批量条数。', '交易过大：改用 v0 交易 + ALT，把池子、mint、程序这些非签名账户放进查找表；仍然超限就把批量拆成多笔交易，程序侧设计成可分批、可续做的游标式结算。', '加回归：在测试里用最大批量跑一次，记录 CU 数，超过预算就让 CI 失败。'],
      fu: ['单笔交易的 CU 上限是多少？不设置时每条指令默认分配多少？（约 1,400,000；默认每条指令 200,000。）', '零拷贝为什么能省 CU？代价是什么？（不做整体反序列化，直接按内存布局读；代价是结构体要 <code>#[repr(C)]</code>、对齐和布局改动更难。）'],
      trap: '只把 CU 上限调到 1,400,000 了事。规模再涨一点又会失败；根因在程序里的反序列化和日志。', ref: ['m06-8', 'm06-5'] },
    { sub: '交易落地', q: '清算 keeper 发出的交易有 30% 没上链。你从哪几处查？', lv: '高', type: '场景排障',
      pts: ['先分类：没上链有三种结果。一是上链但失败（有签名、有错误，如账户状态已变、滑点、CU 超限）；二是被丢弃（查不到签名，blockhash 过期）；三是根本没发出去（预检失败、交易过大）。先按这三类统计比例，修法完全不同。', '上链失败：多数是竞争，别的清算人先清了同一个仓位，这是正常的，要在发送前模拟、在指令里检查仓位仍可清算；CU 超限就按模拟结果加余量。', '被丢弃：检查 blockhash 取的确认级别和取的时机（取得太早、排队太久就会过期）；把 RPC 默认重试关掉（<code>maxRetries: 0</code>），自己每 2 秒左右重发同一份签名过的字节，直到确认或高度超过 <code>lastValidBlockHeight</code>。', '发送路径：RPC 节点有没有质押连接（staked connection）、离出块节点的网络距离；高峰期可以多个 RPC 同时发同一笔交易。', '优先费：只在写锁竞争激烈的账户上提价，按近期分位数动态调整；同时检查是不是程序里有全局账户让所有 keeper 交易互相排队。'],
      fu: ['过期之后重建交易，会不会重复清算？（不会。旧签名过期后不可能再上链；但要在重建前重新检查仓位状态。）', '多个 keeper 实例同时跑，怎么避免互相抢同一个仓位？'],
      trap: '一律提高优先费。失败原因不分类，加价只是多花钱；被丢弃的交易靠重发解决，上链失败的靠模拟和状态检查解决。', ref: ['m06-8', 'm05-3'] },
    /* ---------- 程序与客户端 ---------- */
    { sub: '程序与客户端', q: 'Anchor 的 IDL 是什么？TS 客户端派生 PDA、拼账户列表时最常见的错误是什么？', lv: '初', type: '八股',
      pts: ['IDL 是 Anchor 根据程序生成的接口描述（JSON）：指令名、参数、账户列表和约束、账户结构、事件、错误码。客户端用它生成类型和编码函数。', '最常见的错：种子编码不一致。程序里 <code>amount.to_le_bytes()</code> 是 8 字节小端，客户端如果写成字符串或大端，派生出的地址就不同，报 <code>ConstraintSeeds</code>。', '第二常见：程序升级了，客户端还用旧的 IDL，账户顺序或参数对不上；部署流水线要把 IDL 和客户端一起发布。', '第三：ATA 派生时用错代币程序 ID（SPL Token 和 Token-2022 派生出的地址不同）。', '较新的 Anchor 能根据 IDL 自动解析大部分 PDA 和固定程序账户，但自定义种子和外部账户仍要客户端自己传。'],
      fu: ['怎么在客户端测试里确认种子一致？（客户端派生后和程序日志或账户数据里的地址比对。）', '用户签名前，前端怎么把交易效果讲清楚？（先 <code>simulateTransaction</code> 拿模拟后的账户状态，展示每个代币账户的余额变化、涉及的程序、是否有 <code>Approve</code> / <code>SetAuthority</code> 这类改授权的指令；模拟和实际执行之间状态会变，所以指令里还要有最小到账量这类兜底参数。）'],
      trap: '只说“IDL 就是 ABI”就停了。面试官要听你踩过的坑：种子编码、版本不一致、代币程序 ID。', ref: ['m06-7', 'm06-8'] },
    { sub: '程序与客户端', q: '你的金库程序要通过 CPI 调 Jupiter 换币。路由需要的账户从哪来？怎么防止有人传入恶意路由把金库的钱换走？', lv: '高', type: '八股',
      pts: ['路由账户来自链下：后端或前端调用聚合器的报价接口拿到路由和指令数据，账户以 <code>remaining_accounts</code> 传给你的程序，由程序原样转给 Jupiter 程序。', '风险：这些账户和指令数据都由调用方提供。如果程序只是“转发”，调用方可以构造一个把输出发到自己账户的路由，或者把滑点放到 100%。', '必须在程序里检查的：目标程序 ID 是 Jupiter 的程序（防任意 CPI）；输入金额和输入代币账户是金库的；输出代币账户是金库自己的代币账户。', '最关键的是结果检查：CPI 前记下金库输出代币账户余额，CPI 后 <code>reload</code> 再读，差值必须不少于由预言机价格和允许滑点算出的最小到账量；否则整笔失败。', '权限：谁能触发换币（keeper、管理员），单笔和每日限额；指令数据里的金额和链下报价是否一致。'],
      fu: ['为什么不能只信任调用方传入的“最小到账量”参数？（调用方可以把它设成 0。最小值要由程序根据预言机价格自己算。）', '换币路由太长，账户数超出交易大小，怎么办？（ALT，或限制路由跳数。）'],
      trap: '只校验了 Jupiter 程序 ID 就认为安全。程序 ID 对了，路由一样可以把输出发给攻击者；必须用换币前后的余额差做结果检查。', ref: ['m06-8', 'm05-2'] },
    /* ---------- 链下服务与全链路 ---------- */
    { sub: '链下服务与全链路', q: '你的 Solana 索引器用 WebSocket 订阅程序日志入库。最近发现偶尔丢事件，前端数据对不上。怎么查、怎么改成不丢？', lv: '中', type: '场景排障',
      pts: ['先接受事实：WebSocket 订阅是“尽力而为”，断线、节点切换期间的通知不会补发，所以实时订阅只能做“快”，不能做“全”。', '补数据：按程序地址用 <code>getSignaturesForAddress</code> 从上次处理到的签名向后翻页补拉，再用 <code>getTransaction</code> 取日志解析；记录处理到的最后签名和 slot 作为断点。', '确认级别：订阅用 confirmed 给前端快速展示；入账类数据在 finalized 后再写成最终状态，或在写入时带 slot，发现回滚就撤销。', '去重：以“签名 + 指令序号”作为事件主键，补拉和实时两路写入同一张表也不会重复。', '对账：定时用 <code>getProgramAccounts</code> 或逐个读账户的当前状态，和由事件累加出来的状态比对，不一致告警。也可以改用 Geyser 插件或服务商的流式接口，可靠性更高。'],
      fu: ['账户订阅和日志订阅各适合什么？（账户订阅拿最新状态，日志订阅拿发生过的事件和顺序。）', '程序日志会被截断吗？（会，日志有长度上限；重要数据用 Anchor 的事件 CPI 输出更稳。）'],
      trap: '把 WebSocket 订阅当成可靠的消息队列。没有补拉和对账，丢的数据不会自己回来。', ref: ['m01-8', 'm06-8'] },
    { sub: '链下服务与全链路', q: '在 Solana 上从零做一个单资产借贷产品：程序、清算 keeper、索引器和前端，各自怎么设计？哪些地方最容易出错？', lv: '高', type: '系统设计',
      pts: ['程序：全局配置 PDA（管理员、暂停位、预言机地址、利率参数、版本号）；每个市场一个 Reserve PDA；每个用户每个市场一个 Obligation PDA，种子带用户公钥。利息用累计指数，用户只存“本金 / 指数快照”。', '清算 keeper：从索引器读全部 Obligation，按预言机价格算健康度，排序后对低于阈值的发清算交易；发送前模拟，指令内再校验健康度；同一仓位加短时锁，防止多实例重复发送。', '索引器：账户订阅 + 定时全量对账；记录每个仓位的健康度历史，供前端和风控用。', '前端：存借前展示借款后健康度和清算价；交易签名前模拟；把预言机价格的更新时间展示出来。', '最容易出错：预言机过期仍允许借款；keeper 依赖单个 RPC，高峰期全部失败；索引器漏数据导致 keeper 看不到该清算的仓位，坏账累积。'],
      fu: ['市场暴跌时几千个仓位同时需要清算，keeper 怎么排优先级？', '预言机长时间不更新，程序和 keeper 各自怎么处理？'],
      trap: '只设计程序，把 keeper 和索引器当成“写个脚本就行”。借贷协议的坏账很多来自清算不及时，而清算靠的正是链下服务。', ref: ['m05-3', 'm04-11', 'm01-8'] },
    /* ---------- 升级、测试与上线 ---------- */
    { sub: '升级、测试与上线', q: '程序的升级权限你会放在哪里？什么时候应该把程序设为不可升级？', lv: '中', type: '八股',
      pts: ['默认部署者钱包就是升级权限人，谁拿到这把私钥谁就能替换全部代码、掏空所有托管资产。上线前就要移走。', '常见做法：交给 Squads 一类多签（例如 3/5，签名人分散在不同人、不同设备和地区），重大升级加时间锁，给用户留出撤资时间；审计方或客户要求时，把多签成员和阈值公开写进文档。', '发布用可验证构建（如 <code>solana-verify</code>）：任何人能核对链上字节码和某个提交的源码一致，审计结论才能对应到线上代码。', '什么时候不可升级：代码量小、逻辑稳定、经过多轮审计、托管资产大且用户要求“代码不会再变”的协议，可以放弃升级权限。代价是再发现漏洞只能迁移到新程序，所以通常要先留一段可升级的运行期，同时保留暂停开关这种更窄的应急权限。', '应急权限和升级权限分开：暂停可以由更小的值班多签执行，升级必须走完整的多签和审计流程。'],
      fu: ['多签签名人之一的设备被钓鱼了，你怎么判断升级交易是安全的？（核对提案里的程序缓冲区哈希和可验证构建的哈希。）', '程序不可升级之后，配置参数还能改吗？（可以，只要配置在账户里、改配置的指令有权限控制。）'],
      trap: '把升级权限留在部署者热钱包，或者说“不可升级最安全，上线就关”。前者是单点，后者让发现漏洞后无法修复。', ref: ['m02-11', 'm02-12', 'm06-8'] },
    { sub: '升级、测试与上线', q: '程序要发布新版本：<code>Position</code> 账户需要新增两个字段，已有 3 万个账户在主网上。程序里怎么迁移数据？索引器、TS 客户端、前端各要改什么，按什么顺序发布？', lv: '高', type: '系统设计',
      pts: ['先看布局：新增字段放在末尾；如果当初预留了 padding 或有版本字段，就能读旧账户时按版本解析。Anchor 的反序列化要求长度够，旧账户直接用新结构读会失败。', '迁移方式：懒迁移（用户下次交互时 <code>realloc</code> 扩容并补押金、写默认值、升版本号）或批量迁移指令（运营方按批次调用）。单次 <code>realloc</code> 最多增加 10 KiB；押金差额由谁付要提前定。兼容期内所有读写入口先检查版本，迁移完成前不要删旧逻辑。', '索引器：解析器同时支持两种版本，按账户长度或版本号选择；数据库表加可空列，旧数据回填默认值；重放历史时用当时的解析逻辑。', 'TS 客户端和前端：用新 IDL 生成类型，读取时处理“字段可能不存在”；新字段缺失时显示占位，不要白屏；需要用户触发迁移的，给出明确的按钮和费用说明（扩容要补租金押金）。', '发布顺序：先发能读两种版本的索引器和客户端，再走 devnet 演练 → 审计复核差异 → 多签提案 → 升级程序；之后监控迁移进度和解析失败率，准备回滚版本。'],
      fu: ['懒迁移期间，有人清算一个还没迁移的旧账户，程序怎么处理？', '如果先升级了程序、再发客户端，中间这段时间会出什么问题？', '为什么 Anchor 账户前 8 字节的鉴别码在结构体改名时也要小心？（鉴别码由账户类型名哈希得到，改名后旧账户读不出来。）'],
      trap: '直接改结构体重新部署。旧账户全部反序列化失败，所有用户被锁死，索引器解析全部报错、前端白屏；或者没有版本号，没法区分新旧账户。', ref: ['m06-7', 'm06-6', 'm01-8', 'm02-11'] },
    { sub: '升级、测试与上线', q: 'Solana 程序一般怎么测？单元测试、集成测试、模糊测试分别用什么工具？测什么？', lv: '初', type: '八股',
      pts: ['Anchor 项目可以用 <code>anchor test</code> 起本地节点跑 TypeScript 测试；近几版 Anchor 也支持直接用 LiteSVM 写 Rust 测试，速度快得多。', 'LiteSVM、Mollusk：在进程内模拟运行时，可以直接设置账户状态、时间和 slot，适合单元测试和攻击用例；不需要起验证节点。', '模糊测试：Trident 等工具随机生成指令序列和参数，配合不变量检查（如“金库余额 ≥ 用户存款之和”）。', '测什么：正常路径之外，每条账户约束写一个应当失败的用例（换签名者、换 PDA、传假账户、传重复账户）；边界金额 0、最大值、溢出；CU 消耗上限。', '上线前：devnet 部署走完整流程；主网用可验证构建；监控指令失败率和异常大额。'],
      fu: ['本地测试用的特性开关和主网不一致，会带来什么问题？（如 CPI 深度。）', '怎么在测试里模拟预言机报价过期？'],
      trap: '只跑“初始化 → 存款 → 取款”的正常路径就说测完了。Solana 程序的漏洞几乎都在“传错账户”的路径上。', ref: ['m06-7', 'm02-4'] },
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
`)}<p>每条约束防什么：</p><ul><li><code>Signer</code>：取款人必须签名，别人不能替你发起。</li><li>状态账户的 <code>seeds + bump</code>：它只能是“state + 这个签名者”派生出的地址，攻击者不能把自己的状态账户配上你的金库。</li><li><code>has_one = owner</code>：账户里记的 owner 必须等于签名者，双保险。</li><li>金库的 <code>seeds + bump</code>：转出的金库只能是这个签名者自己的，不能换成别人的金库。</li><li><code>Account&lt;VaultState&gt;</code>：检查 owner 是本程序、鉴别码匹配，防类型伪装。</li><li><code>Program&lt;System&gt;</code>：固定 CPI 目标，防任意 CPI。</li></ul><p>算一算（示例）：状态账户数据 = 8（鉴别码）+ 32 + 8 + 1 + 1 = 50 字节，押金 = (128 + 50) × 6,960 = 1,238,880 lamports ≈ 0.00124 SOL。金库 PDA 第一次收款要至少达到空账户的租金豁免线 128 × 6,960 = 890,880 lamports，否则系统程序会拒绝这笔转账；取款也不能把它取到 0 和豁免线之间。</p><p>已知简化：没有关闭账户退押金的指令（生产上加 <code>close = owner</code>）；取款不检查“金库剩余不低于豁免线”，严格实现要么全部取出，要么保留豁免线。</p>`,
      rubric: ['正确性：存取款金额用 checked 运算；取款先扣账再转账，失败整笔回滚。', '约束完整：Signer、seeds + bump、has_one、Account 类型、Program 类型，每一条都能说出防的攻击。', 'PDA：知道金库 owner 是系统程序，所以取款要经系统程序转账并用 new_with_signer 代签；bump 存进账户而不是每次搜索。', '押金意识：能算出状态账户押金，知道金库首笔存款要达到租金豁免线。', '工程意识：主动提到关闭账户退押金、客户端派生 PDA 的种子必须逐字节一致、为每条约束写失败用例。'] },
    { t: '手写：keeper 的交易发送器（模拟定 CU、优先费、自己重发、判断过期）', time: '40 分钟',
      prompt: '<p>用 TypeScript 和 <code>@solana/web3.js</code>（1.x）写一个函数 <code>sendKeeperTx(conn, payer, ixs, microLamports)</code>：</p><ul><li>先模拟，拿到实际 CU；模拟失败直接返回失败和日志，不要发送。</li><li>按实际 CU 加约 15% 余量设置上限，按入参设置单价。</li><li>关闭 RPC 自带重试，自己每 2 秒重发同一份签名过的字节。</li><li>确认后返回成功；链上执行失败返回错误；区块高度超过 <code>lastValidBlockHeight</code> 后返回“过期”，调用方据此重新检查状态并重建交易。</li></ul><p>写完回答：为什么重发同一份字节不会导致重复执行？为什么“过期”之后重建是安全的？</p>',
      ans: () => `<p>思路：签名就是交易 ID，同一签名只会被处理一次，所以只要不重新签名，重发多少次都安全。blockhash 过期是唯一能确定“这笔交易再也不会上链”的信号，之后才能重建，否则可能出现两笔不同签名的交易都上链。</p>${code('ts', `
import {
  ComputeBudgetProgram, Connection, Keypair, TransactionInstruction,
  TransactionMessage, VersionedTransaction,
} from "@solana/web3.js";

type Result = { sig: string; status: "confirmed" } | { sig?: string; status: "expired" | "failed"; err?: unknown };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 用同一组指令和指定的 CU 上限、单价拼一笔 v0 交易
function build(payer: Keypair, ixs: TransactionInstruction[], blockhash: string, cuLimit: number, microLamports: number) {
  const msg = new TransactionMessage({
    payerKey: payer.publicKey,
    recentBlockhash: blockhash,
    instructions: [
      ComputeBudgetProgram.setComputeUnitLimit({ units: cuLimit }),
      ComputeBudgetProgram.setComputeUnitPrice({ microLamports }),
      ...ixs,
    ],
  }).compileToV0Message();
  const tx = new VersionedTransaction(msg);
  tx.sign([payer]);
  return tx;
}

export async function sendKeeperTx(conn: Connection, payer: Keypair, ixs: TransactionInstruction[], microLamports: number): Promise<Result> {
  const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");

  // 1. 先模拟拿实际 CU；模拟失败说明是确定性错误（状态已变、账户不对），重发没用
  const sim = await conn.simulateTransaction(build(payer, ixs, blockhash, 1_400_000, microLamports), {
    sigVerify: false, replaceRecentBlockhash: true, commitment: "confirmed",
  });
  if (sim.value.err) return { status: "failed", err: { sim: sim.value.err, logs: sim.value.logs } };
  const used = sim.value.unitsConsumed ?? 200_000;
  const cuLimit = Math.min(1_400_000, Math.ceil(used * 1.15) + 1_000); // 留约 15% 余量

  // 2. 按真实 CU 上限签名；签名就是交易 ID，重发同一份字节不会重复执行
  const tx = build(payer, ixs, blockhash, cuLimit, microLamports);
  const raw = tx.serialize();
  const sig = await conn.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 0 });

  // 3. 自己重发并轮询，直到确认或 blockhash 过期
  while (true) {
    const st = (await conn.getSignatureStatuses([sig])).value[0];
    if (st?.err) return { sig, status: "failed", err: st.err };
    if (st && (st.confirmationStatus === "confirmed" || st.confirmationStatus === "finalized")) {
      return { sig, status: "confirmed" };
    }
    const height = await conn.getBlockHeight("confirmed");
    if (height > lastValidBlockHeight) {
      // 过期前最后一刻可能刚好上链，再查一次；仍查不到才算过期，这时重新构建是安全的
      const last = (await conn.getSignatureStatuses([sig], { searchTransactionHistory: true })).value[0];
      if (last && !last.err) return { sig, status: "confirmed" };
      if (last?.err) return { sig, status: "failed", err: last.err };
      return { sig, status: "expired" };
    }
    await conn.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 0 }).catch(() => {});
    await sleep(2_000);
  }
}
`)}
<p>能继续讲的点：</p><ul><li>模拟时用 <code>replaceRecentBlockhash</code> 和 1,400,000 的上限，只是为了拿到实际消耗；真正发送的交易用新的上限重新签名。</li><li>过期判断前再查一次状态（带 <code>searchTransactionHistory</code>），避免交易在最后一个有效区块上链却被误判为过期。</li><li>这里跳过了预检（<code>skipPreflight: true</code>），因为刚模拟过；如果不先模拟，就应该保留预检，并让预检和取 blockhash 用同一个确认级别。</li><li>生产版还要：多个 RPC 并发发送、按失败类型打点统计、keeper 侧对同一仓位加短时锁。</li></ul><p>这段代码在本机用 TypeScript 5 做过类型检查，没有连主网运行。</p>`,
      rubric: ['先模拟再发送；模拟失败不发送，并保留日志。', 'CU 上限按模拟值加余量，知道优先费按上限计费。', '关闭默认重试，自己重发同一份字节；能解释为什么不会重复执行。', '用 lastValidBlockHeight 判断过期，并在判断前再查一次状态。', '能说出生产版的改进：多 RPC、失败分类统计、仓位锁。'] },
  ],
  proj: {
    best: [
      ['Anchor 金库或托管（escrow）程序 + 攻击测试集', '你会写账户约束，并能证明每条约束都生效', ['m06-7', 'm06-6']],
      ['兼容 SPL Token 和 Token-2022 的质押程序，附 CU 优化记录', '你懂生产级细节：代币扩展、CU 预算、热点账户', ['m06-8', 'm05-9']],
      ['一个完整的 devnet 金库或借贷产品：程序 + keeper + 索引器 + 页面，附交易落地报告（失败原因分类、改动前后的落地率）', '你能一个人把功能从链上做到页面，能用数据解决“交易没上链”', ['m06-7', 'm05-3', 'm01-8']],
      ['一个能断点续传、带对账的 Solana 事件索引器', '你知道订阅不可靠，会补拉和去重', ['m01-8']],
      ['一份 Solana 安全事件复盘（Wormhole 或 Cashio，附本地复现用例），或一次账户迁移演练（加字段、懒迁移加版本号，附多签升级记录）', '你能从攻击交易反推缺失的校验，考虑过上线之后的事', ['m06-12', 'm02-8', 'm02-11']],
    ],
    resume: '<ul><li>用 Anchor 实现单资产质押程序（SPL Token 与 Token-2022 兼容，按转账前后余额差记账），部署到 devnet；为 12 条账户约束各写一个应当失败的 LiteSVM 用例；把结算指令从 186k CU 优化到 64k CU（存 bump、零拷贝、去掉热路径日志，数字以你自己的实测为准）。</li><li>把全局手续费累加拆成 16 个分片账户，压测中同一区块内的写锁冲突失败率从 23% 降到 1% 以下（本地 LiteSVM 模拟，数字以你自己的实测为准）。</li><li>独立完成一个 devnet 借贷演示：Anchor 程序 4 条指令、清算 keeper、索引器和 React 前端；把 keeper 交易的落地率从 70% 提升到 97%（失败原因分类后：关闭 RPC 默认重试改为自管重发、按热门账户动态定价；devnet 压测，数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '只放 Anchor 官方示例或教程代码，没有自己的扩展和测试，面试一问约束细节答不上来。',
      '写“精通 Solana”，但简历里没有一个可以打开的程序地址或代码仓库。',
      '程序部署在主网却保留个人钱包为升级权限，面试官会直接问你怎么管控。',
      '写“全栈”但仓库里只有前端，或只有程序；把聚合器 SDK 的示例代码当成自己的集成经验。',
      '只写正常路径测试，或者 CU、押金、落地率这些数字说不出测量方法；只写“优化了交易成功率”，说不清失败的分类。',
      '索引器没有断点和对账，却写“实时、可靠”。',
    ]
  },
  mock: { scene: '技术面 · 60–90 分钟 · Solana 借贷 / 金库协议团队', turns: [
    ['面', '先简单说说，Solana 程序和以太坊合约最大的区别是什么？'],
    ['差', 'Solana 更快、手续费更便宜，用 Rust 写。', '说的是链的特点，不是编程模型。面试官想听的是“程序无状态、账户由调用方传入、交易先声明账户”。'],
    ['好', '最大的区别是状态放在哪。以太坊合约自己存状态；Solana 程序只有代码，状态在独立账户里，账户由调用方在交易里传进来，并且要提前声明读写。所以写程序的第一件事是校验每个传入的账户：签名、owner、类型、PDA 种子、字段关系。', '一句话点出模型差异，并直接落到安全后果上。'],
    ['面', '假设有一条 withdraw 指令，你只写了 has_one = owner，没写 seeds，会怎样？'],
    ['好', '要看金库账户怎么绑定。has_one 只保证状态账户里记的 owner 是签名者；如果金库账户没有用种子绑定到这个用户，攻击者可以传自己的状态账户加别人的金库，从别人的金库里取钱。所以金库必须用 seeds 绑定到 owner，状态账户最好也用 seeds，这样每个用户只有唯一一个。', '说出了具体的攻击组合，并给出修法。'],
    ['面', '我们的下单指令高峰期失败率很高，日志里大量是账户写锁冲突。你先看什么？'],
    ['好', '先列出下单指令写的每个账户，找被所有交易共享的那一个。常见是全局统计或手续费账户。能挪到用户自己的 PDA 就挪，挪不了就分片，或者改成定时汇总。市场本身的订单簿只能按市场串行，那就压缩每笔的 CU，让同一区块里能排进更多笔。', '先定位写锁来源，再给出分级的拆法，没有只说“加优先费”。'],
    ['面', '另一个问题：再平衡 keeper 的交易经常“发出去了但查不到”。你先怎么判断？'],
    ['差', '加优先费，再多重试几次。', '没有分类就开药方。查不到签名通常是被丢弃，靠自己重发解决；加价不一定有用。'],
    ['好', '先分三类统计：上链但失败、被丢弃、没发出去。查不到签名的属于被丢弃，我会看 blockhash 用的确认级别和取的时机，再看是不是依赖 RPC 的默认重试。改成关闭默认重试、自己每两秒重发同一份字节，直到确认或者高度超过 lastValidBlockHeight。过期之后才重建，重建前再查一次链上状态。', '先分类再对症，理解签名和有效期的关系。'],
    ['面', '金库要通过 Jupiter 换币。路由由我们的后端给，你觉得安全吗？'],
    ['差', '后端是我们自己的，应该没问题。', '后端可能被攻破，或者指令被任何人调用时传入别的路由。程序不能信任调用方。'],
    ['好', '程序不能信任路由。我会在程序里固定 Jupiter 程序 ID，检查输入和输出代币账户都属于金库，CPI 前后读输出账户余额，差值必须大于按预言机价格和允许滑点算出的最小值，否则整笔失败。换币只允许 keeper 角色触发，并设单笔上限。', '用余额差做结果检查，而不是只校验程序 ID。'],
    ['面', '最后，程序要给 Position 加一个字段，上线顺序你怎么排？'],
    ['好', '先发能同时读新旧两种版本的索引器和客户端，再升级程序，程序里用版本号做懒迁移，用户交互时 realloc 扩容、补押金。上线后盯解析失败率和迁移进度，确认旧版本账户都迁移完，再删掉兼容代码。', '发布顺序、兼容期和押金都考虑到了。'],
  ] },
  ask: [
    '程序的升级权限现在在哪里？多签几个签名人、有没有时间锁？——看团队对风险的态度。',
    '用 Anchor、原生还是 Pinocchio？有没有计划迁移？——判断你入职后写什么样的代码。',
    '程序、链下服务和前端，现在各由几个人负责？——判断你实际的工作比重，看这个岗偏程序还是偏全栈。',
    '审计是谁做的、多久一次？新功能上线前有没有内部互审和模糊测试？——看工程成熟度。',
    '最近一个月交易失败率是多少，有没有按原因统计？CU 和写锁有人在持续盯吗？——看你入职后的优化工作量。',
    'keeper 和索引器跑在什么基础设施上？用哪家 RPC，有没有备用？keeper 挂了谁处理？——看落地率问题的复杂度和值班压力。',
    '团队遇到过的最严重的线上问题是什么？当时怎么处理？——看应急流程是否真实存在。',
  ],
  red: [
    '面试要你下载并运行对方给的项目、脚本或“测试钱包”，或者用自己的主网钱包签名：典型求职诈骗，用于植入木马或盗币。',
    '说不清公司主体和发薪方式，只承诺代币、不给合同，或者要求用个人钱包收工资。',
    '“作业”要求实现完整协议或就是他们的整个产品，几周工作量且不付费：可能在白嫖开发。',
    '程序升级权限在创始人个人钱包里，且没有改变计划：一旦出事，你写的代码会被直接改掉或被盗。',
    '团队只有你一个工程师，却要同时负责程序、链下服务、前端和安全，没有审计预算。',
  ],
  check: [
    '能在 5 分钟内说清 Solana 账户模型和 EVM 的 5 条差异。',
    '能不看资料写出带 PDA 金库的 Anchor 存取款指令，并说出每条约束防的攻击。',
    '能手算任意大小账户的租金押金，知道 bump 为什么要存进账户。',
    '能列出至少 5 类 Solana 特有漏洞，各举一个修法；能讲清 Wormhole 或 Cashio 的根因。',
    '能说清 CPI 代签、主网 CPI 深度限制和 CPI 后要 reload 的原因；能说清 CPI 调聚合器时程序必须做的结果检查。',
    '能说出一条高并发指令的写锁从哪来、怎么拆。',
    '能说出 Token-2022 的转账费、转账钩子、永久委托对金库的影响。',
    '能说清一笔交易从构建到 finalized 的步骤和三个确认级别，能手算优先费，知道它按 CU 上限计费。',
    '能把“交易没上链”分成三类，写出本页的交易发送器，并解释为什么等到过期后重建是安全的。',
    '能设计一个不丢事件的索引器：补拉、去重、对账；能讲清借贷产品里 keeper 和索引器为什么决定坏账风险。',
    '能说清升级权限放在哪、什么时候放弃，以及加字段时程序、索引器、客户端、前端的迁移和发布顺序。',
    '能用一个带测量方法的 CU 数字或落地率数字介绍自己的作品。',
  ],
  sources: [
    ['Solana Foundation：Solana Program Engineer（长期开放申请）', 'https://jobs.ashbyhq.com/Solana%20Foundation/6be29283-a2e0-48f4-b388-d06f48e240b3'],
    ['Baton（pump.fun）：Staff Solana Program Engineer', 'https://jobs.ashbyhq.com/batoncorporation/1b2ef7c1-b5a4-40e0-8bad-40f3ca790ed6'],
    ['R3：Senior Engineer, Solana', 'https://careers.r3.com/jobs/8433229-senior-engineer-solana'],
    ['FBYT：Full-Stack Solana Developer', 'https://fbyt.io/careers#full-stack-solana-developer-d5203449'],
    ['Helius：A Hitchhiker’s Guide to Solana Program Security', 'https://www.helius.dev/blog/a-hitchhikers-guide-to-solana-program-security'],
    ['Helius：How to Land Transactions on Solana', 'https://www.helius.dev/blog/how-to-land-transactions-on-solana'],
    ['coral-xyz：sealevel-attacks（Solana 常见漏洞示例与 Anchor 修法）', 'https://github.com/coral-xyz/sealevel-attacks'],
    ['Solana：CPI nesting depth 升级状态（SIMD-0268）', 'https://solana.com/upgrades/cpi-nesting-depth'],
    ['Anza 文档：Transaction Fees', 'https://docs.anza.xyz/implemented-proposals/transaction-fees'],
    ['Anchor 文档', 'https://www.anchor-lang.com/docs'],
  ]
});
})();
