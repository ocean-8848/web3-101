/* ---------- M19 智能合约开发 · Solana 与 Move：M19.6 Move 合约工程师（Sui / Aptos） ---------- */
(() => {
CUR = 'm19-6';
roleGuide({ id: 'm19-6', uid: 'job-move', role: 'Move 合约工程师（Sui / Aptos）', nav: 'Move 合约工程师（Sui / Aptos）', title: 'M19.6 Move 合约工程师（Sui / Aptos）：面试指导', desc: '能力系统与热土豆、Sui 对象与 Aptos 资源、AdminCap 与包升级、PTB 组合风险、Move Prover、共享对象设计、从 Solidity 移植、Cetus 事件复盘；9 道高频题',
  alias: ['Move Smart Contract Engineer', 'Move (Sui) Engineer', 'Senior Protocol Engineer (Move VM)', 'DeFi Engineer (Sui)', '智能合约工程师（SUI 链）'],
  thin: 'Move（Sui / Aptos）岗位远少于 Solana，公开 JD 少，多集中在生态基金、公链团队和少数协议团队；中文招聘多写成“智能合约工程师（SUI 链）”，没有找到以“Move 开发工程师”为名的中文岗位。常和 Solidity 混招，投递前看 JD 偏哪一边。',
  week: ['写或改一个 Move 模块：定对象或资源结构、能力和入口函数。', '跑 <code>sui move test</code> 或 <code>aptos move test</code>，给关键不变量写 Move Prover 规格。', '和前端对接口：用 TypeScript SDK 拼可编程交易块（PTB），确认对象参数和版本。', '准备包升级：加版本号字段，写迁移入口，排多签。', '读同类协议（DeepBook、Cetus）的源码和事故复盘。'],
  not: '不改 Move VM、共识和存储，那是 Mysten、Aptos 核心团队的客户端岗（<a href="#m23-1">M23.1 区块链底层开发工程师（共识与网络）</a>、<a href="#m23-2">M23.2 执行层 / EVM 客户端工程师</a>）。只审 Move 代码的岗位属于 <a href="#m21-1">M21.1 智能合约审计师</a>。写 Solana 程序的见 <a href="#m19-5">M19.5</a>，写 Solidity 的见 <a href="#m19-1">M19.1</a>。Momentum 要求懂 Solidity，GSN 写明“只会 Solidity 的不要”，同一个名字下对 EVM 的要求差别很大。',
  duties: [
    ['Momentum：用 Move 在 Sui 上开发 CLMM、ve(3,3) 锁仓投票、流动性激励；理解 Sui 对象模型', '池子做成共享对象，仓位做成独占对象；写投票权重、奖励分配和时间衰减', '问共享对象和独占对象怎么选；让你设计 ve 锁仓的数据结构', '一个 Sui 包：共享池加仓位对象加奖励分配，带单元测试（<a href="#m06-9">M06.9</a>）'],
    ['GSN：设计受监管资产的 Move 模块（发行人控制、转让规则、登记表）；用 Move Prover、测试和外部审计守住资产安全', '为资产类型定能力和权限；给“总量守恒”“只有发行人能铸造”写 Prover 规格', '问四种能力各防什么；给一段 Move 代码找权限漏洞', '一个带 Prover 规格的代币模块；GSN 要求投递时附主网模块地址或审计报告'],
    ['Mysten Labs：定义、设计并实现 Sui 原生协议（例如 DeepBook）；部署合约，搭链下数据收集和监控', '写订单簿和做市用的模块；做事件索引和看板，监控协议状态', '问共享对象上的订单簿怎么处理并发和排序', '一份 DeepBook 读码笔记：对象布局、撮合流程、手续费'],
    ['Momentum、GSN：负责合约部署、升级和迁移，处理生产问题', '升级包时加版本号，让旧包入口失效；写迁移函数；上线时值守', '问 Sui 包升级后旧代码为什么还能调用，怎么挡住', '一次带版本号迁移的升级演练记录（<a href="#m02-11">M02.11</a> 对照 EVM 代理）'],
    ['Mysten Labs（解决方案工程）：帮合作方把产品移植到 Sui，快速做概念验证；入职后培训 Move', '把合作方需求写成技术要求，做一个能跑的 Move 合约加前端演示，写集成文档', '问你怎么把一个 EVM 合约改写成 Sui 对象模型', '一个从 Solidity 移植到 Sui Move 的小项目，对比两边的状态放在哪里'],
  ],
  lv: ['能力系统、对象所有权、热土豆必须熟，能写带测试的 Move 包。Mysten 解决方案岗只要 2 年工程经验，会 TypeScript 即可，Move 入职后学。', '多考形式化验证、包升级与迁移、共享对象的并发设计、资产安全事故复盘。Momentum 要 3 年以上合约经验和一次从 0 到 1 上线；GSN 要 5 年工程经验和生产级 Move。'],
  rounds: [
    ['HR / 创始人初筛', '视频 20–30 分钟', '做过的合约项目、Move 还是 Solidity 为主、能否远程和时区', '只做过 EVM，说不出 Move 的任何具体差别；简历上的包地址查不到'],
    ['技术一面：基础与读码', '60 分钟', '能力、对象所有权、AdminCap、包升级；给一段 Move 代码找漏洞', '把 Move 的资源安全说成“不会被黑”；看不出缺了权限对象参数'],
    ['Take-home 或现场编码', '常见 1–3 天作业，或 60–90 分钟现场', '写一个共享池、闪电贷或锁仓模块，附 <code>sui move test</code> 或 <code>aptos move test</code> 用例', '只测正常路径；热土豆不校验池子 ID；中间计算溢出'],
    ['技术二面：设计与深挖', '60–90 分钟', '共享对象和独占对象怎么划分、升级与迁移、Prover 规格、从 Solidity 移植', '所有状态塞进一个共享对象；升级后旧包入口没挡'],
    ['团队 / 文化面', '30–45 分钟', '审计配合、事故处理、代币或期权薪酬', '对“上线后发现漏洞怎么办”没有流程概念'],
  ],
  roundsNote: '<p>纯 Move 方向的工程岗明显比 Solana 少，Mysten Labs、Aptos Labs 公开职位里 Move 常写作加分项，“Solidity 或 Rust 合约经验可迁移”。协议团队流程短，常见 3–4 轮。各公司具体题目没有可靠公开来源，下面写的是招聘要求和公开资料里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'Move 基础：能力系统、结构体、泛型、模块；读 Sui 和 Aptos 的状态模型差异', ['m06-9']],
      ['第 3–5 天', 'Sui 对象：独占、共享、不可变；在本地网络发布共享计数器，再写本页实操题的热土豆闪电贷', ['m06-9']],
      ['第 6–7 天', '权限与升级：AdminCap、一次性见证、UpgradeCap、版本号迁移；演练一次升级', ['m06-9', 'm02-11']],
      ['第 8–9 天', 'PTB 与组合风险；AMM 和集中流动性的数学，复盘 Cetus 事件', ['m05-2', 'm02-8']],
      ['第 10–12 天', 'Move Prover：给代币模块写 2–3 条规格；把一个 Solidity 金库移植到 Sui', ['m06-9', 'm02-10']],
      ['第 13–14 天', '按本页 9 题和模拟面试自问自答', ['m16-5']],
    ],
    w4: [
      ['第 1 周', 'Move 语言与能力系统；Sui 对象模型和 Aptos 资源模型', ['m06-9']],
      ['第 2 周', 'Sui 实战：共享池、仓位对象、闪电贷、事件；TypeScript SDK 拼 PTB', ['m06-9', 'm05-2']],
      ['第 3 周', 'DeFi 机制：AMM、借贷、锁仓投票；预言机读取与时效检查', ['m05-2', 'm05-3', 'm04-11']],
      ['第 4 周（前半）', '安全与上线：Prover 规格、包升级与迁移、事件复盘', ['m02-8', 'm02-10', 'm02-11']],
      ['第 4 周（后半）', '整理作品 README，按本页题目和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 语言与对象模型 ---------- */
    { sub: '语言与对象模型', q: 'Move 是怎么防止资产被复制或丢失的？什么是“热土豆”模式？', lv: '初', type: '八股',
      pts: ['四种能力：copy、drop、key、store。资产类型不给 copy 和 drop，所以不能被复制，也不能在函数结束时悄悄丢掉，必须转移或显式销毁。', '检查发生在两层：编译器检查源码，链上字节码校验器在发布模块时再查一遍，手写字节码也绕不过。', '热土豆：没有任何能力的结构体，不能存储也不能丢弃，只能交给指定函数消费。闪电贷用它强制在同一笔交易里还款。', '语言安全不等于协议安全：2025 年 5 月 Sui 上的 Cetus 因为数学库的溢出检查写错，被盗约 2.23 亿美元。'],
      fu: ['发布 Sui 包后拿到的 UpgradeCap 应该怎么处理？', '热土豆里为什么要记住池子的 ID？'],
      trap: '说“Move 写的合约不会被黑”。Move 只防复制、丢弃和伪造资源，算术、权限和业务逻辑错误照样丢钱。', ref: 'm06-9' },
    { sub: '语言与对象模型', q: 'Sui Move 和 Aptos Move 有什么不同？同一个计数器，两边的状态分别放在哪里？', lv: '初', type: '八股',
      pts: ['Sui：一切状态是对象，带 <code>key</code> 的结构体第一个字段必须是 <code>id: UID</code>；没有全局存储操作，用 <code>transfer::transfer</code>、<code>share_object</code>、<code>freeze_object</code> 改所有权。', 'Aptos：资源存在地址下，用 <code>move_to</code>、<code>borrow_global_mut</code> 等操作，函数要写 <code>acquires</code>；新资产多用 Fungible Asset 与 Object 标准。', '执行：Sui 交易声明要用的对象，只碰独占对象的交易走快速路径，碰共享对象的要经共识排序；Aptos 用 Block-STM 乐观并行，冲突再重算，开发者不声明读写集。', '交易入口：Sui 用可编程交易块（PTB）把多次调用串成一笔原子交易；Aptos 交易调用 <code>entry</code> 函数或脚本。', '结论：语言核心相同，代码不能直接互相搬。'],
      fu: ['Sui 上计数器做成共享对象和独占对象，各适合什么场景？', 'Aptos 上“所有人都写同一个全局资源”会怎样？（Block-STM 冲突重算，吞吐下降。）'],
      trap: '把 Sui 的对象当成 Aptos 的资源来写，或者说“Sui 所有交易都走快速路径，所以 DEX 也一样快”。池子是共享对象，要排序。', ref: 'm06-9' },
    /* ---------- 权限、升级与组合 ---------- */
    { sub: '权限、升级与组合', q: '在 Sui 上，管理员权限、代币发行和包升级通常怎么做？共享对象升级后怎么防止旧版本代码继续操作它？', lv: '中', type: '八股',
      pts: ['权限用能力对象：发布时在 <code>init</code> 里创建 <code>AdminCap</code> 转给部署者，管理函数要求传入 <code>&amp;AdminCap</code>。忘了要求传入，等于把管理员函数公开。', '代币发行用一次性见证（one-time witness，OTW）：模块同名、全大写、只有 drop 的结构体，<code>init</code> 里只能拿到一次，保证一种代币只被创建一次；铸币权在 <code>TreasuryCap</code> 手里。', '包升级：持有 <code>UpgradeCap</code> 的人能升级。兼容规则是已有 public 函数签名和结构体布局（含能力）不能变，可以新增函数和结构体。升级策略只能收紧不能放宽，<code>make_immutable</code> 后永远不能升级。', '版本防护：共享对象里放 <code>version</code> 字段，每个入口 <code>assert!(obj.version == VERSION)</code>；升级后用持有 AdminCap 的 <code>migrate</code> 函数把版本号改到新值，旧包的调用就会失败。', 'UpgradeCap 和 AdminCap 应交给多签，不留在单个热钱包。'],
      fu: ['旧包的 public 函数删不掉，怎么让它失效？', 'AdminCap 设计成带 store 能力有什么风险？（可以被包进别的对象或随意转移，权限流向难以追踪。）'],
      trap: '以为升级后旧代码自动停用。Sui 上旧包永远在链上，任何人都能继续调用它的 public 函数，只能靠版本号检查挡住。', ref: ['m06-9', 'm02-11'] },
    { sub: '权限、升级与组合', q: '可编程交易块（PTB）让任何人都能把多个 Move 调用串成一笔原子交易。这对你设计 public 函数有什么影响？', lv: '中', type: '八股',
      pts: ['public 函数是永久接口：任何人都能在 PTB 里直接调用、把返回值交给下一条命令，也能被其他包调用；发布后签名不能改，也删不掉。', '不能靠“只有我们的前端会这样调用”做访问控制。每个敏感函数都要靠参数里的能力对象（如 <code>&amp;AdminCap</code>）或对 <code>ctx.sender()</code> 的检查来限权。', '返回值要当成会被组合：返回 <code>Coin</code>、<code>Balance</code> 或收据的函数，调用者可以在同一笔交易里先借、操纵价格、再还。读同一池子即时价格的逻辑，要假设前面的命令已经动过这个池子。', '只想作为交易入口、不想被其他包调用的函数，可以写成非 public 的 <code>entry</code> 函数；但它仍可以在 PTB 里和其他命令组合，不能当成防操纵手段。', '函数可见性一旦放宽就收不回来；拿不准的先用 <code>public(package)</code>。'],
      fu: ['一个 public 函数返回 <code>&amp;mut</code> 引用，能在 PTB 里接着用吗？（不能，PTB 命令之间只能传值，引用只能在 Move 代码内部传递。）', '哪些函数应该写成 <code>public(package)</code>？'],
      trap: '把 PTB 当成“前端的批量调用”，忽略它让攻击者在一笔交易里任意组合你的公开函数。', ref: ['m06-9', 'm02-8'] },
    /* ---------- 设计与验证 ---------- */
    { sub: '设计与验证', q: '同一个 ve(3,3) 锁仓，在 Sui 上你把锁仓记录做成共享对象还是独占对象？对并发和手续费有什么影响？', lv: '高', type: '系统设计',
      pts: ['锁仓记录做成独占对象（带 key + store，用户持有，可转让，像一张 NFT）。用户加仓、延期这些只改自己锁仓的操作只碰独占对象，彼此不冲突。', '全局状态必须共享：总投票权、每个 epoch 的权重、各 gauge 的票数，放在一个或几个共享对象里。投票、领奖励要写这些对象，会经共识排序。', '时间衰减不逐个更新：每个锁仓存 bias 和 slope（投票权 = bias − slope × (t − t0)），全局也存总 bias 和 slope，并在每个周期记录检查点，按需计算；时间从 <code>Clock</code>（地址 <code>0x6</code>）以只读引用读取。', '拆热点：按 gauge 拆共享对象，不要做一个“全局 Voter”被所有人写；所有锁仓不要放进一个共享对象里的 Table，否则每次创建锁仓都在争同一个对象。', '手续费和延迟：碰共享对象的交易要等共识，延迟比快速路径高；热门共享对象在拥堵时还会排队，具体规则以 Sui 官方文档为准。'],
      fu: ['锁仓对象可以转让，那它在某个 gauge 上的投票怎么处理？', '一个 epoch 结束时要给几千个锁仓分奖励，怎么做才不用遍历？'],
      trap: '照搬 EVM 的写法，把所有锁仓存进一个共享对象的 map。功能上能跑，但每笔交易都在争同一个对象，丢掉了 Sui 的并行优势。', ref: ['m06-9', 'm05-2'] },
    { sub: '设计与验证', q: '把一个 Solidity 的 ERC-4626 金库移植到 Sui：状态放在哪里？哪些 Solidity 里的检查在 Move 里可以删，哪些不能删？', lv: '中', type: '系统设计',
      pts: ['状态：金库是一个共享对象 <code>Vault&lt;T&gt;</code>，里面放 <code>Balance&lt;T&gt;</code> 和总份额；用户份额可以是独占的份额对象，或者金库里按地址记账的 Table。前者转让和组合更自然，后者便于统一管理。', '存款：用户直接把 <code>Coin&lt;T&gt;</code> 作为参数传入，不需要 approve + transferFrom。', '可以删或改写的：ERC-20 返回值检查（SafeERC20）不需要；经典的外部调用重入不存在，因为 Move 没有动态调度，调用目标在编译期确定；份额对象的“谁是持有人”由运行时的所有权保证。', '不能删的：份额价格的取整方向和首个存款人的通胀攻击（空金库时捐款抬高份额价格）照样存在；乘除用 u128 中间值，Move 溢出会中止交易，但不会帮你选对取整方向；管理函数的权限、暂停开关、预言机时效、版本号检查都要自己写。', '测试：把 Solidity 版本的测试用例逐条翻译成 <code>sui move test</code>，加上“空金库首存”“极小额存取”这类边界用例。'],
      fu: ['用份额对象还是 Table 记账，对清算和批量操作有什么影响？', 'Move 的溢出中止能防住 Cetus 那类问题吗？（不能，Cetus 是自定义的位移检查写错，不是普通算术溢出。）'],
      trap: '说“Move 资源安全，所以 Solidity 里的检查都可以去掉”。取整、权限、预言机和通胀攻击都是业务逻辑问题，换语言不会消失。', ref: ['m06-9', 'm05-9', 'm02-8'] },
    { sub: '设计与验证', q: '你会给一个代币模块写哪两条 Move Prover 规格？它能证明什么，证明不了什么？', lv: '中', type: '八股',
      pts: ['Move Prover 是 Move 生态的形式化验证工具：在 <code>spec</code> 块里用 <code>ensures</code>（函数结束后必须成立）、<code>aborts_if</code>（什么条件下中止）和不变量（<code>invariant</code>）写性质，工具把代码和规格交给 SMT 求解器，对所有可能的输入检查。Aptos 的命令行可以直接运行（<code>aptos move prove</code>）；Sui 的官方命令行目前不带，社区有单独的 Sui 版本，用之前确认团队用哪套。', '第一条：铸币只增加指定的量，且只有持有铸币权的人能调用。<code>ensures supply == old(supply) + amount</code>，并对“没有权限”写 <code>aborts_if</code>。', '第二条：转账守恒。转出方减少多少，接收方就增加多少，总量不变；余额不足时一定中止。', '能证明：在模型范围内，规格对所有输入都成立，包括边界值和溢出路径，比测试覆盖得全。', '证明不了：规格本身写错或漏写；经济设计、预言机和链下流程；调用的外部模块如果没有规格，只能当作黑盒；复杂的非线性数学可能超时证不出来。'],
      fu: ['证明“总量守恒”时，为什么需要一个全局不变量，而不只是每个函数的 ensures？', 'Prover 证明通过了，还需要审计吗？'],
      trap: '说“用了 Prover 就证明合约没漏洞”。Prover 只证明代码符合你写的规格，规格漏了的性质它不会替你想到。', ref: ['m06-9', 'm02-10'] },
    /* ---------- 事故与排障 ---------- */
    { sub: '事故与排障', q: '你维护的 Sui DEX 在一次市场剧烈波动时，涉及热门池子的交易延迟明显变高、部分交易超时，而只操作用户自己对象的交易一切正常。可能是什么原因？你怎么改？', lv: '中', type: '场景排障',
      pts: ['先对比两类交易：只碰独占对象的走快速路径，正常；碰池子（共享对象）的要经共识排序，同一个共享对象上的交易必须按顺序执行。行情剧烈时大家都抢同一个池子，排队变长。', '看是否碰到共享对象拥塞控制：Sui 对单个热门共享对象的处理量有限制，超出时交易会被推迟或拒绝，出价高的交易更容易先被处理，具体参数以官方文档为准。', '查合约本身：每笔交换是否写了不必要的共享对象（例如一个全局统计对象、全局手续费金库）。这些对象让本来不相关的池子也互相排队。', '修法：把全局统计改成事件，交给链下索引；手续费先记在池子里，定期汇总；拆分过大的共享对象；前端在拥堵时提示用户提高 gas 价格。', '验证：用压测脚本对单个池子和多个池子分别发交易，对比延迟。'],
      fu: ['为什么不能把池子做成独占对象来走快速路径？（独占对象只有持有人能用，池子必须让所有人交易。）'],
      trap: '把延迟归咎于“链太慢”，没有检查合约是不是让所有交易都写了同一个共享对象。', ref: ['m06-9', 'm05-2'] },
    { sub: '事故与排障', q: '你在 Sui 上维护一个集中流动性 DEX。监控发现有人用极少量代币加了一笔巨额流动性，随后把池子抽走。代码里没有任何复制资产的路径，问题可能出在哪？你怎么查？', lv: '高', type: '场景排障',
      pts: ['先暂停：用 AdminCap 调用暂停开关（共享池里的暂停位），通知生态和验证者社区；同时保存攻击交易。', 'Move 不会让资产被复制，所以先查数学：“少量代币换巨额份额”通常是流动性和代币数量的换算算错了。重点看移位、乘除、定点数和溢出检查。', '这正是 2025 年 5 月 Cetus 的根因：开源数学库里 <code>checked_shlw</code> 的溢出检查按 256 位上限判断，本该按 192 位，左移后的高位被截断，算出的所需代币极小，约 2.23 亿美元被盗。', '定位方法：用攻击交易的参数在 <code>sui move test</code> 里重放计算函数，对比用 u256 或大数库算出的“真值”；再给数学库补边界测试和性质测试（加流动性再移除，不能多拿）。', '修复与复盘：修正检查、升级包并用版本号挡住旧逻辑；依赖的第三方数学库同样要审计；事后 Sui 验证者冻结资金是一次性的社会共识行为，不是协议保证。'],
      fu: ['为什么说 Move 的类型安全对这类漏洞无能为力？', '数学库是从别的项目复制来的，你的审计范围要怎么定？'],
      trap: '说“Move 是安全语言，问题一定在链或验证者”。资源安全只管类型，算术和业务逻辑仍是开发者的责任。', ref: ['m06-9', 'm02-8'] },
  ],
  hands: [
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
      ['Sui Move 共享池 + 热土豆闪电贷 + 版本迁移，附失败用例', '你能写 Move，懂对象模型、权限和升级', ['m06-9']],
      ['一个带 Move Prover 规格的代币或金库模块', '你会写规格，知道形式化验证能证明什么', ['m06-9', 'm02-10']],
      ['一个从 Solidity 移植到 Sui 的金库，附两边状态布局和检查项对照表', '你能把 EVM 经验迁移过来，也知道哪些风险不会消失', ['m06-9', 'm05-9']],
      ['一份 Cetus 事件复盘：用攻击参数重放计算函数，附性质测试', '你能从攻击反推到数学库里的具体错误', ['m02-8', 'm05-2']],
    ],
    resume: '<ul><li>用 Sui Move 实现共享资金池与热土豆闪电贷，收据校验池子 ID；用 AdminCap 管理费率、共享对象带版本号，演练一次包升级与 migrate；<code>sui move test</code> 覆盖“不还款”“还错池子”“少还”三类失败路径。</li><li>为代币模块写 3 条 Prover 规格（铸币权限、转账守恒、余额不足必中止），在 Aptos 上全部验证通过；把单次验证时间控制在 1 分钟以内（数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '写“精通 Move”，但没有一个可以打开的包地址或代码仓库。',
      '只放官方示例代码，没有自己的扩展和失败用例。',
      '把 Sui 和 Aptos 的经验混在一起写，面试一问状态模型就说不清。',
      'UpgradeCap 留在个人钱包，作品 README 里也没提升级怎么管。',
    ]
  },
  mock: { scene: '技术一面 · 60 分钟 · Sui DeFi 协议团队', turns: [
    ['面', 'Move 写的合约是不是天然比 Solidity 安全？'],
    ['差', '是的，Move 是资源导向的语言，资产不会被复制，所以比 Solidity 安全很多。', '只说了一半。资源安全防的是复制和丢弃，Cetus 这类数学错误照样发生。'],
    ['好', '在资产不能被复制、不能被悄悄丢掉这件事上，Move 由编译器和字节码校验器保证，比 Solidity 强。但权限、算术和业务逻辑仍然是开发者的责任，比如 Cetus 就是数学库的溢出检查写错，被盗两亿多美元。', '既说出了优势，也说出了边界，还举了真实事件。'],
    ['面', '你在作业里写了一个闪电贷，热土豆的收据里记了什么？为什么？'],
    ['好', '记了池子 ID 和应还金额。不记池子 ID，攻击者可以从真池子借钱，再用一个自己建的空池子去还，收据被消费了，真池子的钱却没回来。', '直接说出最常见的漏洞和攻击方法。'],
    ['面', '我们打算升级包修一个 bug，升级后旧版本的函数还能被调用吗？'],
    ['差', '升级之后旧代码就被替换了，不能再调用。', 'Sui 的旧包永远在链上，public 函数仍然可以被调用。'],
    ['好', '能。旧包一直在链上，任何人都能调它的 public 函数。所以共享对象里要有版本号，每个入口检查版本；升级后用 AdminCap 调 migrate 把版本号改掉，旧包的调用就会因为版本不匹配而失败。', '说清了机制，也给出了标准做法。'],
    ['面', '我们要做 ve 锁仓，锁仓记录你会放在哪？'],
    ['好', '每个锁仓做成用户持有的独占对象，用户改自己的锁仓不和别人冲突。总投票权和各 gauge 的票数放在共享对象里，按 gauge 拆开，不做一个全局对象。投票权的衰减用 bias 和 slope 按需计算，不逐个更新。', '分清了哪些状态独占、哪些必须共享，并考虑了热点。'],
    ['面', '有人建议给代币模块上 Move Prover，你觉得值不值得？'],
    ['好', '值得，但要说清它能证明什么。我会先写铸币权限和转账守恒两条规格，这两条最关键，而且容易写准。Prover 只证明代码符合规格，规格漏了的东西它管不到，所以审计和测试不能省。还要先确认我们用的工具链支持 Prover。', '对工具的价值和边界都很清楚。'],
  ] },
  ask: [
    '团队主要在 Sui 还是 Aptos？会不会同时要求写 Solidity？——判断你入职后写什么。',
    'UpgradeCap 和 AdminCap 现在由谁持有？多签几个签名人？——看团队对风险的态度。',
    '有没有用 Move Prover 或其他形式化验证？——看安全投入。',
    '审计是谁做的、多久一次？依赖的第三方库有没有审计？——Cetus 之后这一点尤其重要。',
    '协议的共享对象在高峰期有没有出现过拥堵？——了解你入职后的优化工作。',
  ],
  red: [
    '面试要你下载并运行对方给的项目、脚本或“测试钱包”，或者用自己的主网钱包签名：典型求职诈骗，用于植入木马或盗币。',
    '说不清公司主体和发薪方式，只承诺代币、不给合同。',
    '“作业”要求实现完整协议、几周工作量且不付费：可能在白嫖开发。',
    '只谈生态资助和发币，答不出协议的对象设计、审计情况和用户资金规模：技术岗可能只是陪衬。',
  ],
  check: [
    '能解释 Move 四种能力和热土豆，写出校验池子 ID 的闪电贷。',
    '能说出 Sui 和 Aptos 的状态模型差异，以及各自的并行执行方式。',
    '能说清 AdminCap、一次性见证和 UpgradeCap 的作用。',
    '能说出 Sui 包升级后怎么用版本号挡住旧代码。',
    '能说出 PTB 对 public 函数设计的影响。',
    '能为 ve 锁仓划分独占对象和共享对象。',
    '能说出从 Solidity 移植到 Sui 时哪些检查能删、哪些不能删。',
    '能写出两条代币模块的 Prover 规格，并说出 Prover 的边界。',
    '能讲清 Cetus 事件的根因和定位方法。',
  ],
  sources: [
    ['Momentum：智能合约工程师（SUI 链 DEX · ve3,3）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1207'],
    ['Global Settlement Network：Web3 Senior Protocol Engineer (Move VM)', 'https://web3.career/senior-protocol-engineer-move-vm-globalsettlementnetwork/155675'],
    ['Mysten Labs：Senior Security Engineer, DeFi（Move 为加分项）', 'https://jobs.a16z.com/jobs/mysten-labs/cd2d17ec-46a7-4f25-a5fe-aa9c51ff11b1--senior-security-engineer-defi'],
    ['Sui 文档：Upgrading Packages（兼容规则与版本迁移）', 'https://docs.sui.io/guides/developer/packages/upgrade'],
    ['Sui 文档：Programmable Transaction Blocks', 'https://docs.sui.io/concepts/transactions/prog-txn-blocks'],
    ['Aptos 文档：Move Prover', 'https://aptos.dev/build/smart-contracts/prover'],
  ]
});
})();
