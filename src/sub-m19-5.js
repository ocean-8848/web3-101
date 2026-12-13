/* ---------- M19 智能合约开发 · Solana 与 Move：M19.5 Solana 程序工程师（Rust / Anchor） ---------- */
(() => {
CUR = 'm19-5';
roleGuide({ id: 'm19-5', role: 'Solana 程序工程师（Rust / Anchor）', nav: 'Solana 程序工程师（Rust / Anchor）', title: 'M19.5 Solana 程序工程师（Rust / Anchor）：面试指导', desc: '账户模型与 CPI、Anchor 账户约束与 Solana 特有漏洞、CU 与热点账户、Token-2022 扩展、升级权限与账户迁移；12 道高频题',
  alias: ['Solana Program Engineer', 'Solana Smart Contract Engineer', 'Smart Contract Engineer (Rust, Solana)', 'Senior Rust Solana Developer', 'Staff Solana Program Engineer', 'Solana 链上程序开发'],
  week: ['写或改一两条指令：先定账户和种子，再写约束和业务逻辑。', '给每条新约束补一个应当失败的测试，跑 LiteSVM 或 Mollusk 单测和 devnet 集成测试。', '看主网失败交易和 CU 数据，找出超限或抢写锁的指令并优化。', '和后端、前端对齐 IDL，确认链下拼交易时的账户顺序和种子编码。', '回复审计问题，或准备下一次升级：写迁移方案，排多签签名。'],
  not: '不写 Solidity，EVM 合约见 <a href="#m19-1">M19.1 DeFi 协议合约工程师</a>。不改验证者客户端的共识、网络和存储，那是 Anza、Firedancer 一类团队招的客户端工程师（<a href="#m23-1">M23.1 区块链底层开发工程师（共识与网络）</a>）。不跑验证者和 RPC 节点（<a href="#m22-7">M22.7 区块链节点 SRE</a>），不写 Jito 捆绑和套利机器人（<a href="#m24-9">M24.9 区块构建与 MEV 基础设施工程师</a>）。最容易和 <a href="#m19-6">M19.6 Solana 全栈工程师</a> 混：本岗的主要产出是程序本身，链下代码只写到能测试、能演示为止。',
  duties: [
    ['Solana Foundation：用 Rust（Anchor 或原生）写高性能的生产级程序；熟悉 SVM、SPL Token、PDA，懂账户计量和程序优化', '设计账户和 PDA 种子，写指令和 Anchor 约束；把一条业务规则拆成“谁签名、改哪些账户、查哪些字段”', '现场写一条取款指令的账户约束；给一段缺 owner 检查的代码找漏洞', 'devnet 上带测试的 Anchor 金库，README 列出每个账户的种子和约束（<a href="#m06-7">M06.7</a>）'],
    ['pump.fun（Baton）：为高交易量设计程序；优化 CU、账户布局和交易流程；从设计到部署、监控、迭代全程负责', '逐条测 CU，减少反序列化和日志；拆开热点账户，不让所有用户抢同一个写锁', '给“主网高峰期大量交易失败”的现场，问你先看哪几个指标、怎么改', '一份同一指令优化前后的 CU 记录，说清省在哪里（<a href="#m06-8">M06.8</a>）'],
    ['Dinari：用 Token-2022 扩展（transfer hook、permanent delegate、default account state）做许可代币，支持拆股、分红、赎回', '按合规需求选扩展，写 transfer hook 程序；把公司行为做成带权限的指令', '问 transfer hook 能拦住什么、拦不住什么；问带转账费的代币怎样让金库记错账', '一个用 Token-2022 发行的受限转让代币，带白名单和冻结测试'],
    ['Saifuro：USDC 托管程序只凭签名裁决放款；每次主网升级前做外部审计，设一个审计方认可的升级权限', '写托管和验签逻辑；把升级权限交给多签加时间锁；逐条回复审计问题', '问升级权限放在哪、为什么；让你说出缺 signer 或缺 owner 检查会怎样被掏空', '一份升级权限方案和一份审计问题回复记录（<a href="#m02-10">M02.10</a>）'],
  ],
  lv: ['账户模型、PDA、CPI、Anchor 约束必须熟练，能独立写完一个带测试的程序。Solana Foundation 要 2 年以上 Solana 程序经验；Tervanio 要 4 年 Rust，其中 2 年 Solana。', '多考真实流量下的问题：热点账户、CU 和交易大小、升级与迁移、事故处理。pump.fun 的 Staff 岗明确要“在有真实用户和持续交易量的系统上部署过程序”。'],
  rounds: [
    ['HR / 创始人初筛', '视频 20–30 分钟', '做过的程序、主网经验、Rust 水平、远程协作和时区', '只做过 EVM，说不出 Solana 的任何具体差别；简历上的程序地址查不到'],
    ['技术一面：基础与读码', '60 分钟', '账户模型、PDA、CPI；给一段 Anchor 代码找缺失的约束', '默认“传进来的账户是真的”；CPI 后不 reload 账户'],
    ['Take-home 或现场编码', '常见 4–8 小时作业，给 2–5 天；或 90 分钟现场写一条指令加测试', '用 Anchor 写金库、托管（escrow）或质押程序，附测试', '只测正常路径；金额用 <code>as</code> 强转；客户端和程序的种子不一致'],
    ['技术二面：设计与深挖', '60–90 分钟', '账户布局、热点账户、CU 预算、Token-2022、升级与迁移、作业里的取舍', '所有用户写同一个全局账户；升级权限放在个人钱包；没有版本字段'],
    ['团队 / 文化面', '30–45 分钟', '审计配合、事故处理、开源习惯、代币或期权薪酬', '对“上线后发现漏洞怎么办”没有流程概念'],
  ],
  roundsNote: '<p>这个岗位多在协议初创团队和生态基金会，流程短，常见 3–5 轮、1–3 周走完。Solana Foundation 有一个长期开放的“Solana Program Engineer”申请入口，按技能把人推荐给生态团队，岗位可能是全职也可能是 grant。不少团队用 take-home 作业或短期付费试用代替算法题，作业几乎都是“写一个程序并证明约束生效”。各公司的具体题目没有可靠公开来源，下面写的是招聘要求和公开资料里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'Rust 所有权、借用、溢出安全计算；Borsh 与账户空间计算', ['m06-5']],
      ['第 3–4 天', '账户模型、交易结构、PDA、租金押金；手算 3 个账户的押金，画出一笔交易的账户列表', ['m06-6']],
      ['第 5–7 天', '用 Anchor 写本页实操题的 SOL 金库；为每条约束写一个应当失败的测试', ['m06-7']],
      ['第 8–9 天', 'CU、交易大小、ALT、Token-2022 扩展；给金库加 SPL / Token-2022 代币支持，测一个带转账费的代币', ['m06-8']],
      ['第 10–12 天', 'Solana 特有漏洞类别和真实事件（Wormhole、Cashio）；升级权限、可验证构建、账户迁移', ['m02-8', 'm02-10', 'm02-11']],
      ['第 13–14 天', '按本页 12 题和模拟面试自问自答，录音回听', ['m16-5']],
    ],
    w4: [
      ['第 1 周', 'Rust 基础与 Solana 概念：所有权、账户模型、PDA、交易结构', ['m06-5', 'm06-6']],
      ['第 2 周', 'Anchor 实战：计数器 → SOL 金库 → SPL 代币金库，测试覆盖攻击路径；部署到 devnet', ['m06-7', 'm05-9']],
      ['第 3 周', '生产级工程：CU 优化、零拷贝、热点账户拆分、Token-2022；借贷和 AMM 的账户设计、预言机校验', ['m06-8', 'm05-2', 'm05-3', 'm04-11']],
      ['第 4 周（前半）', '安全与上线：漏洞类别、事件复盘、升级权限与多签、账户迁移演练', ['m02-8', 'm02-11', 'm02-12']],
      ['第 4 周（后半）', '整理作品 README 和 CU 记录，按本页题目和模拟面试各过两遍', ['m16-5']],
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
    { sub: '账户模型与运行时', q: '程序上线后，一条“批量结算”指令在主网偶发失败：日志里有 <code>exceeded CUs meter</code>，另一部分请求在客户端就报 <code>Transaction too large</code>。你怎么查、怎么改？', lv: '中', type: '场景排障',
      pts: ['先分开两种错误：CU 超限是执行时算力不够；交易过大是序列化后超过约 1,232 字节，根本没发出去。', 'CU：用模拟（<code>simulateTransaction</code>）拿到实际消耗，看失败是否和输入规模相关（批量条数、账户数据大小）；逐段打 <code>sol_log_compute_units</code> 找热点。常见热点：大账户的 Borsh 反序列化、循环里的 <code>msg!</code> 日志、字符串格式化、重复派生 PDA（<code>find_program_address</code> 要从 255 往下逐个试 bump）。', 'CU 修法：把 bump 存进账户，用 <code>create_program_address</code> 或 Anchor 的 <code>bump = x.bump</code> 校验；大账户改用零拷贝（<code>zero_copy</code> / <code>AccountLoader</code>）；去掉热路径日志；限制单笔批量条数。', '交易过大：改用 v0 交易 + ALT，把池子、mint、程序这些非签名账户放进查找表；仍然超限就把批量拆成多笔交易，程序侧设计成可分批、可续做的游标式结算。', '加回归：在测试里用最大批量跑一次，记录 CU 数，超过预算就让 CI 失败。'],
      fu: ['单笔交易的 CU 上限是多少？不设置时每条指令默认分配多少？（约 1,400,000；默认每条指令 200,000。）', '零拷贝为什么能省 CU？代价是什么？（不做整体反序列化，直接按内存布局读；代价是结构体要 <code>#[repr(C)]</code>、对齐和布局改动更难。）'],
      trap: '只把 CU 上限调到 1,400,000 了事。规模再涨一点又会失败；根因在程序里的反序列化和日志。', ref: ['m06-8', 'm06-5'] },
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
    { sub: '代币与 Token-2022', q: 'SPL Token 和 Token-2022 有什么区别？你的程序要同时支持两者，要改哪些地方？带转账费的代币会怎样影响记账？', lv: '中', type: '八股',
      pts: ['三类账户：mint（总量、小数位、铸币权限）、代币账户（某人持有某币的余额）、ATA（由钱包 + 代币程序 + mint 派生的固定地址代币账户）。', 'Token-2022 是另一个程序 ID，提供扩展：转账费、转账钩子、永久委托、保密转账、默认账户状态等。程序里要用 <code>token_interface</code> 的 <code>InterfaceAccount</code> 和 <code>Interface&lt;TokenInterface&gt;</code>，同时接受两个程序 ID。', '转账用 <code>transfer_checked</code>：要传 mint 和小数位，Token-2022 的部分扩展只支持它。', '转账费：用户转入 100，金库只收到 99。程序必须按“转账后金库余额 − 转账前余额”记账，或读出费率算净额，不能按参数里的金额记。', '永久委托意味着发行方能直接划走金库里的币；上架一个新代币前要读它开了哪些扩展，决定接受、限额还是拒绝。'],
      fu: ['ATA 地址为什么和代币程序 ID 有关？同一个钱包对同一个 mint 在两个程序下会有几个 ATA？', '金库的代币账户 authority 应该设成谁？（一个本程序的 PDA。）'],
      trap: '只写 <code>Program&lt;Token&gt;</code>，或者按入参金额给用户记份额。前者接不了 Token-2022，后者遇到转账费代币会让金库长期少钱。', ref: ['m06-7', 'm06-8'] },
    { sub: '代币与 Token-2022', q: 'Token-2022 的转账钩子（transfer hook）是怎么被调用的？你的金库接这种代币时，要多传哪些账户、多做哪些检查？它能拦住什么、拦不住什么？', lv: '中', type: '八股',
      pts: ['机制：mint 上记录一个钩子程序 ID。每次 <code>transfer_checked</code>，Token-2022 程序在完成余额变更后 CPI 调用钩子程序的执行指令，钩子返回错误就让整笔转账失败。', '额外账户：钩子需要的账户（白名单、计数器等）登记在一个由 mint 和钩子程序派生的“额外账户元数据”PDA 里。调用方（包括你的金库程序做 CPI 时）要把钩子程序、这个元数据账户和其中列出的账户一起传进去，否则转账失败。', '对金库的影响：你的程序 CPI 转账时要把这些账户透传下去，最简单的做法是从 <code>remaining_accounts</code> 读并原样传；要计入 CU 和交易大小，钩子越重，你的指令越容易超限。', '钩子运行时源和目标代币账户已经是只读，签名权限也不会传给钩子，所以它只能“否决”转账，不能顺手改余额或代你转钱。', '拦不住的：铸币、销毁不走转账钩子；永久委托人的转账仍会触发钩子，但发行方可以改钩子程序或换掉钩子。合规上的白名单要由发行方的钩子保证，你的金库只需要不破坏它。'],
      fu: ['钩子程序要读白名单，白名单账户被恶意替换了怎么办？（钩子内部按种子校验，而不是相信调用方传的账户。）', '你的金库要不要接受开了转账钩子的代币？用什么标准决定？'],
      trap: '以为转账钩子在你的程序里执行、可以信任它的结果去记账，或者忘了 CPI 时透传额外账户，导致所有存取款都失败。', ref: ['m06-8', 'm06-7'] },
    /* ---------- 升级、测试与上线 ---------- */
    { sub: '升级、测试与上线', q: '程序的升级权限你会放在哪里？什么时候应该把程序设为不可升级？', lv: '中', type: '八股',
      pts: ['默认部署者钱包就是升级权限人，谁拿到这把私钥谁就能替换全部代码、掏空所有托管资产。上线前就要移走。', '常见做法：交给 Squads 一类多签（例如 3/5，签名人分散在不同人、不同设备和地区），重大升级加时间锁，给用户留出撤资时间；审计方或客户要求时，把多签成员和阈值公开写进文档。', '发布用可验证构建（如 <code>solana-verify</code>）：任何人能核对链上字节码和某个提交的源码一致，审计结论才能对应到线上代码。', '什么时候不可升级：代码量小、逻辑稳定、经过多轮审计、托管资产大且用户要求“代码不会再变”的协议，可以放弃升级权限。代价是再发现漏洞只能迁移到新程序，所以通常要先留一段可升级的运行期，同时保留暂停开关这种更窄的应急权限。', '应急权限和升级权限分开：暂停可以由更小的值班多签执行，升级必须走完整的多签和审计流程。'],
      fu: ['多签签名人之一的设备被钓鱼了，你怎么判断升级交易是安全的？（核对提案里的程序缓冲区哈希和可验证构建的哈希。）', '程序不可升级之后，配置参数还能改吗？（可以，只要配置在账户里、改配置的指令有权限控制。）'],
      trap: '把升级权限留在部署者热钱包，或者说“不可升级最安全，上线就关”。前者是单点，后者让发现漏洞后无法修复。', ref: ['m02-11', 'm02-12', 'm06-8'] },
    { sub: '升级、测试与上线', q: '程序要发布新版本：<code>Position</code> 账户需要新增两个字段，已有 3 万个账户在主网上。你怎么设计升级和数据迁移？', lv: '高', type: '系统设计',
      pts: ['先看布局：新增字段放在末尾；如果当初预留了 padding 或有版本字段，就能读旧账户时按版本解析。Anchor 的反序列化要求长度够，旧账户直接用新结构读会失败。', '迁移方式：懒迁移（用户下次交互时 <code>realloc</code> 扩容并补押金、写默认值、升版本号）或批量迁移指令（运营方按批次调用）。单次 <code>realloc</code> 最多增加 10 KiB；押金差额由谁付要提前定。', '兼容期：程序同时能读新旧两种版本，所有读写入口先检查版本；迁移完成前不要删旧逻辑。', '链下同步：IDL 和客户端同步发布，索引器要能解析两种版本。', '流程：devnet 演练 → 审计复核差异 → 多签提案 → 升级 → 监控迁移进度和错误率，准备回滚版本。'],
      fu: ['懒迁移期间，有人清算一个还没迁移的旧账户，程序怎么处理？', '为什么 Anchor 账户前 8 字节的鉴别码在结构体改名时也要小心？（鉴别码由账户类型名哈希得到，改名后旧账户读不出来。）'],
      trap: '直接改结构体重新部署。旧账户全部反序列化失败，所有用户被锁死。', ref: ['m06-7', 'm06-6', 'm02-11'] },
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
  ],
  proj: {
    best: [
      ['Anchor 金库或托管（escrow）程序 + 攻击测试集', '你会写账户约束，并能证明每条约束都生效', ['m06-7', 'm06-6']],
      ['兼容 SPL Token 和 Token-2022 的质押程序，附 CU 优化记录', '你懂生产级细节：代币扩展、CU 预算、热点账户', ['m06-8', 'm05-9']],
      ['一份 Solana 安全事件复盘：Wormhole 或 Cashio，附本地复现用例', '你能从攻击交易反推缺失的校验，有安全意识', ['m06-12', 'm02-8']],
      ['一次账户迁移演练：给已部署的程序加字段，懒迁移加版本号，附多签升级记录', '你考虑过上线之后的事：升级权限、兼容期、押金', ['m02-11', 'm06-7']],
    ],
    resume: '<ul><li>用 Anchor 实现单资产质押程序（SPL Token 与 Token-2022 兼容，按转账前后余额差记账），部署到 devnet；为 12 条账户约束各写一个应当失败的 LiteSVM 用例；把结算指令从 186k CU 优化到 64k CU（存 bump、零拷贝、去掉热路径日志，数字以你自己的实测为准）。</li><li>把全局手续费累加拆成 16 个分片账户，压测中同一区块内的写锁冲突失败率从 23% 降到 1% 以下（本地 LiteSVM 模拟，数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '只放 Anchor 官方示例或教程代码，没有自己的扩展和测试，面试一问约束细节答不上来。',
      '写“精通 Solana”，但简历里没有一个可以打开的程序地址或代码仓库。',
      '程序部署在主网却保留个人钱包为升级权限，面试官会直接问你怎么管控。',
      '只写正常路径测试，或者 CU、押金这些数字说不出测量方法。',
    ]
  },
  mock: { scene: '技术一面 · 60 分钟 · Solana 借贷协议团队', turns: [
    ['面', '先简单说说，Solana 程序和以太坊合约最大的区别是什么？'],
    ['差', 'Solana 更快、手续费更便宜，用 Rust 写。', '说的是链的特点，不是编程模型。面试官想听的是“程序无状态、账户由调用方传入、交易先声明账户”。'],
    ['好', '最大的区别是状态放在哪。以太坊合约自己存状态；Solana 程序只有代码，状态在独立账户里，账户由调用方在交易里传进来，并且要提前声明读写。所以写程序的第一件事是校验每个传入的账户：签名、owner、类型、PDA 种子、字段关系。', '一句话点出模型差异，并直接落到安全后果上。'],
    ['面', '假设有一条 withdraw 指令，你只写了 has_one = owner，没写 seeds，会怎样？'],
    ['好', '要看金库账户怎么绑定。has_one 只保证状态账户里记的 owner 是签名者；如果金库账户没有用种子绑定到这个用户，攻击者可以传自己的状态账户加别人的金库，从别人的金库里取钱。所以金库必须用 seeds 绑定到 owner，状态账户最好也用 seeds，这样每个用户只有唯一一个。', '说出了具体的攻击组合，并给出修法。'],
    ['面', '取款时金库是个 PDA，程序怎么让它付款？'],
    ['差', '程序保存了 PDA 的私钥，用私钥签名。', 'PDA 刻意落在曲线外，没有私钥。这个回答说明没有真正写过 PDA 托管。'],
    ['好', 'PDA 没有私钥。金库如果是系统程序拥有的空账户，就调用系统程序的 transfer，用 new_with_signer 带上种子和 bump，运行时验证这组种子加本程序 ID 确实派生出这个地址，就把它当成签名者。如果金库账户是本程序拥有的，也可以直接改 lamports，不需要 CPI。', '区分了两种 owner 情况，说明理解运行时的权限规则。'],
    ['面', '我们的下单指令高峰期失败率很高，日志里大量是账户写锁冲突。你先看什么？'],
    ['好', '先列出下单指令写的每个账户，找被所有交易共享的那一个。常见是全局统计或手续费账户。能挪到用户自己的 PDA 就挪，挪不了就分片，或者改成定时汇总。市场本身的订单簿只能按市场串行，那就压缩每笔的 CU，让同一区块里能排进更多笔。', '先定位写锁来源，再给出分级的拆法，没有只说“加优先费”。'],
    ['面', '你在作业里用 Program&lt;Token&gt;，如果我们要支持 Token-2022 的稳定币呢？'],
    ['好', '改成 token_interface，用 InterfaceAccount 接代币账户和 mint，用 transfer_checked。还要看这个币开了哪些扩展：有转账费就按转账前后金库余额差记账；有永久委托要评估发行方能划走金库的风险；有转账钩子要在 CPI 时透传额外账户，并把它算进 CU 预算。', '不只改类型，还说出扩展带来的记账和风险问题。'],
    ['面', '最后一个问题，本地测试一切正常，主网上一个嵌套调用总是失败，可能是什么？'],
    ['差', '主网 RPC 不稳定，多重试几次。', '没有分析错误信息，把确定性的失败当成网络抖动。'],
    ['好', '先看日志里的错误。如果是调用深度超限，可能是本地验证节点默认开启了所有新特性，主网还没激活；也可能是 CU 超限：本地我没设 CU 上限，主网客户端设紧了。我会用主网的特性集重新跑测试，再用模拟拿实际 CU。', '想到“本地和主网特性开关不同”这个真实坑，并给出验证方法。'],
  ] },
  ask: [
    '程序的升级权限现在在哪里？多签几个签名人、有没有时间锁？——看团队对风险的态度。',
    '用 Anchor、原生还是 Pinocchio？有没有计划迁移？——判断你入职后写什么样的代码。',
    '审计是谁做的、多久一次？新功能上线前有没有内部互审和模糊测试？——看工程成熟度。',
    '主网上最常见的失败原因是什么？CU 和写锁有人在持续盯吗？——看你入职后的优化工作量。',
    '团队遇到过的最严重的线上问题是什么？当时怎么处理？——看应急流程是否真实存在。',
  ],
  red: [
    '面试要你下载并运行对方给的项目、脚本或“测试钱包”，或者用自己的主网钱包签名：典型求职诈骗，用于植入木马或盗币。',
    '说不清公司主体和发薪方式，只承诺代币、不给合同，或者要求用个人钱包收工资。',
    '“作业”要求实现完整协议、几周工作量且不付费：可能在白嫖开发。',
    '程序升级权限在创始人个人钱包里，且没有改变计划：一旦出事，你写的代码会被直接改掉或被盗。',
  ],
  check: [
    '能在 5 分钟内说清 Solana 账户模型和 EVM 的 5 条差异。',
    '能不看资料写出带 PDA 金库的 Anchor 存取款指令，并说出每条约束防的攻击。',
    '能手算任意大小账户的租金押金，知道 bump 为什么要存进账户。',
    '能列出至少 5 类 Solana 特有漏洞，各举一个修法；能讲清 Wormhole 或 Cashio 的根因。',
    '能说清 CPI 代签、主网 CPI 深度限制和 CPI 后要 reload 的原因。',
    '能说出一条高并发指令的写锁从哪来、怎么拆。',
    '能说出 Token-2022 的转账费、转账钩子、永久委托对金库的影响。',
    '能说清升级权限放在哪、什么时候放弃，以及加字段时账户怎么迁移。',
    '能用一个带测量方法的 CU 数字介绍自己的作品。',
  ],
  sources: [
    ['Solana Foundation：Solana Program Engineer（长期开放申请）', 'https://jobs.ashbyhq.com/Solana%20Foundation/6be29283-a2e0-48f4-b388-d06f48e240b3'],
    ['Baton（pump.fun）：Staff Solana Program Engineer', 'https://jobs.ashbyhq.com/batoncorporation/1b2ef7c1-b5a4-40e0-8bad-40f3ca790ed6'],
    ['Helius：A Hitchhiker’s Guide to Solana Program Security', 'https://www.helius.dev/blog/a-hitchhikers-guide-to-solana-program-security'],
    ['coral-xyz：sealevel-attacks（Solana 常见漏洞示例与 Anchor 修法）', 'https://github.com/coral-xyz/sealevel-attacks'],
    ['Solana：CPI nesting depth 升级状态（SIMD-0268）', 'https://solana.com/upgrades/cpi-nesting-depth'],
    ['Anchor 文档', 'https://www.anchor-lang.com/docs'],
  ]
});
})();
