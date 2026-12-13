/* ---------- M25 Web3 安全（5/5）：M25.5 ZK 与协议安全研究员 ---------- */
(() => {
CUR = 'm25-5';
roleGuide({ id: 'm25-5', role: 'ZK 与协议安全研究员', nav: 'ZK 与协议安全研究员', title: 'M25.5 ZK 与协议安全研究员：面试指导', desc: '限时找欠约束、域溢出和比特别名，讲清 Fiat–Shamir、可信设置和 zkVM 的信任边界，排查客户端共识事故，审跨链消息验证；12 道高频题',
  jd: [
    ['会写也会审 ZK 电路：至少一种 ZK DSL（Circom、Halo2、Noir、Cairo、Plonky2），理解约束系统', '给一段几十行的电路，限时找出欠约束并说明怎样篡改见证；问 <code>&lt;--</code> 和 <code>&lt;==</code>、Halo2 的复制约束和选择器', '本篇实操题的完整作答；在 zkSecurity 的 zkbugs 数据集里挑 3 个漏洞自己复现，写成笔记'],
    ['熟悉主流证明系统及其取舍（Groth16、PLONK、STARK），了解递归、聚合和 zkVM', '问可信设置的有毒废料、Fiat–Shamir 挑战哈希漏了什么、zkVM 证明在链上被消费时信任谁', '能不看资料画出 <a href="#m07-2">M07.2</a> 的流程；一篇 Frozen Heart 或 RISC Zero CVE-2025-52484 的复盘'],
    ['理解椭圆曲线（BN254、BLS12-381）和密码学实现的常见错误', '问无效点和子群检查、点在无穷远、BLS 聚合签名的恶意公钥攻击', '一个带测试的点校验函数，能说出每个检查防的是什么攻击'],
    ['Rust 流利；协议岗还要读 Go、Java、C#、Nim 写的以太坊客户端', '现场读一段客户端代码找 DoS 或共识分歧；问一次真实的主网事故怎么排查', '给某个客户端提过的 issue 或 PR；一份 2023 年 5 月以太坊失去最终性事件的复盘'],
    ['写过电路、证明器或客户端的模糊测试（fuzzing）工具', '系统设计：给多个客户端或“电路 vs 参考实现”设计差分模糊测试，追问怎么判定差异是不是 bug', '一个开源的小型差分 fuzzer，哪怕只对比两个库的哈希或序列化结果'],
    ['有漏洞赏金、审计竞赛或 CTF 排名，有公开的审计报告或安全文章', '“讲你找过的最好的一个漏洞”：根因、利用、影响、修法，一路追问到细节', 'ZK Hack 谜题解答、Cantina / Code4rena 上 zkVM 或电路竞赛的有效提交、自己写的漏洞分析文章'],
    ['能审 Solidity：验证合约、跨链桥、Rollup 合约（Nethermind、Least Authority 等审计公司的 ZK 岗明确要求）', '问业务合约在 <code>verifyProof</code> 之外必须做的检查；跨链消息接收函数怎么写', '对 <a href="#m07-7">M07.7</a> 成员证明项目做一次完整自审，报告里分电路、合约、链下三部分'],
  ],
  titles: [
    { id: 'zk-auditor', n: 'ZK 与密码学审计师', en: 'Zero Knowledge / Cryptography Auditor', alias: ['ZK Circuit Security Researcher', 'Security / Cryptography Researcher &amp; Engineer', 'Software Security Analyst (Cryptography)', 'ZK 电路审计师', '密码学安全研究员'],
      who: '在审计公司给客户审 ZK 电路、zkVM 程序和密码学实现，产出带复现步骤的审计报告和修复建议。',
      week: ['读客户的规格和电路代码，先列出这条证明到底要保证哪几件事。', '逐条比对约束和规格：找欠约束、域溢出、比特别名、漏掉的范围检查。', '给可疑点写 PoC：改见证、伪造证明，或构造让验证者接受的假输入。', '和客户开会讲发现，讨论修法；修完后复审补丁。', '维护内部审计工具，读新论文和新漏洞披露，写研究笔记。'],
      not: '不设计证明系统，也不写生产电路，那是 <a href="#m24-2">M24.2</a> ZK 工程师；不审普通 DeFi 合约业务逻辑，那是 <a href="#m25-1">M25.1</a> 合约审计。不做客户端共识和 P2P 审查，那是本篇的协议与客户端安全研究员。和“密码学研究员（Cryptographer）”也常被混：后者设计新协议、发论文，审计师找已有实现里的漏洞。',
      duties: [
        ['Nethermind：审计密码学原语、协议、zkDSL 电路和 zkVM guest 程序', '按“电路、证明器、验证合约、链下”分层读代码；每个问题写位置、篡改方式、影响和修法', '给几十行 Circom 或 Noir，限时找欠约束，追问具体改哪个见证、证明为什么还能过', '本篇实操题的作答；<a href="#m07-7">M07.7</a> 成员证明项目的分层自审报告'],
        ['Nethermind：分析 ZK 程序的正确性、可靠性、完备性和隐私泄露', '对照规格检查三条性质；看公开输入和日志里有没有漏出私密数据', '问欠约束、过约束、见证泄露各破坏哪条性质；问 Fiat–Shamir 挑战哈希漏了什么', '一页“三条性质 vs 漏洞类型”对照表（<a href="#m07-1">M07.1</a>、<a href="#m07-2">M07.2</a>）'],
        ['Hyphen Connect（代招审计公司）：审 ZK 电路和密码学原语，熟悉 Circom、Halo2 或 Plonky2', '查曲线点校验、子群检查、随机数和哈希到曲线的实现；Halo2 里查复制约束和选择器', '问无效点攻击和小子群攻击；现场看一段点校验函数缺了哪一步', '一个带测试的点校验函数；zkbugs 里 3 个漏洞的复现笔记'],
        ['Least Authority：分析设计、规格和代码库，写发现，和咨询客户沟通', '先审设计文档再审代码；报告分定级、复现、修复建议三部分', '带回家作业或付费试审：在给定代码里找真漏洞并写报告', '一份公开或脱敏的审计报告；ZK Hack 谜题解答'],
        ['Nethermind：维护并设计面向密码学和 ZK 的内部安全工具', '写约束检查脚本、差分测试（电路 vs 参考实现），把审计里反复出现的问题变成自动检查', '系统设计：给“电路 vs 参考实现”设计差分模糊测试，追问怎么判定差异是不是 bug', '一个开源小工具：比较两个库的哈希或序列化结果'],
      ],
      lv: ['初级 / 中级：Nethermind 写 1 年以上密码学或 ZK 审计经验，会至少一种证明系统和一种 zkDSL，Rust 要强；面试重在现场找欠约束、讲清三条性质。', '资深：多考 zkVM 和递归证明的信任边界、新证明系统的攻击面、带客户沟通和定级，以及公开审计报告和文章的数量与质量。Least Authority 的资深岗还要求精通理论密码学及其实现。'],
      must: ['给你一个 Circom 范围检查电路，你怎么在 30 分钟内判断它有没有欠约束？找到后怎么写 PoC？', 'zkVM guest 程序的审计和普通 Rust 代码审计有什么不同？公开输出没绑定会出什么事？', '客户说“这个欠约束只在恶意证明者下才能利用，不算高危”，你怎么定级，怎么说服他？'],
      study: ['m07-1', 'm07-2', 'm07-3', 'm07-7', 'm07-4'],
      src: [['Nethermind · Zero Knowledge/Cryptography Auditor', 'https://builtin.com/job/zero-knowledge-cryptography-auditor/8463240', '2026-03'], ['Hyphen Connect（代招）· Zero Knowledge/Cryptography Auditor', 'https://builtin.com/job/zero-knowledge-cryptography-auditor/9710220', '2026-07'], ['Least Authority · Security / Cryptography Researcher &amp; Engineer', 'https://leastauthority.softgarden.io/job/33113013?l=en', '2026-12'], ['Least Authority · Senior Software Security Analyst &amp; Engineer', 'https://leastauthority.softgarden.io/job/33113037?l=en', '2026-12']] },
    { id: 'protocol-sec', n: '协议与客户端安全研究员', en: 'Protocol Security Researcher', alias: ['Blockchain Security Expert (Chain Security Evaluation)', 'Blockchain Vulnerability Researcher', '区块链漏洞利用研究员', '公链安全研究员', 'AI Security Researcher (Protocol)'],
      who: '给公链的节点、共识、P2P 和客户端找漏洞，产出 fuzzer、硬分叉前审查记录和负责任披露。',
      week: ['审下一个硬分叉的规格和各客户端的实现差异，列出需要重点测的改动。', '跑和改 fuzzer：差分对比多个客户端，看崩溃和分歧日志。', '人工审一段客户端代码，重点看 P2P 消息处理、区块验证、内存池。', '用 AI 工具批量扫代码，再人工复核，去掉误报。', '跟进已报漏洞：和客户端团队对修法，协调披露时间。'],
      not: '不审 DeFi 合约业务逻辑，那是 <a href="#m25-1">M25.1</a>；不是项目方内部的全栈安全负责人，那是 <a href="#m25-2">M25.2</a>（Matter Labs 的 Protocol Security Engineer 也写“Protocol”，内容却是审自家合约和状态转换、管应急，更接近 M25.2）。不跑验证者和节点运维，那是 SRE。不写客户端新功能，那是协议工程师。',
      duties: [
        ['以太坊基金会：在执行层、共识层、P2P、规格和客户端里找漏洞；做 AI 辅助研究、fuzzing、硬分叉前人工审查、协调披露', '给 geth、Lighthouse 等客户端写和跑 fuzzer；读 EIP 和规格，对照实现找分歧；漏洞确认后走私下披露', '现场读一段客户端代码找 DoS 或共识分歧；问 2023 年 5 月失去最终性事件怎么排查', '给某客户端提过的 issue 或 PR；一份失去最终性事件复盘（<a href="#m04-3">M04.3</a>）'],
        ['CertiK：评估节点、验证者、共识、内存池、网络层和链模块；审 Cosmos SDK、CometBFT、Geth', '起本地多节点测试网，模拟恶意验证者、断网、高负载，看会不会停链或分叉', '问哪些 bug 会导致停链，哪些会导致双签；给一段 ABCI 或区块验证代码找问题', '一套 Docker 多节点测试脚本和一份停链场景报告（<a href="#m06-10">M06.10</a>）'],
        ['MoveBit（香港）：用白盒审计或自研工具挖区块链各模块漏洞，研究利用工具，写报告和论文', '审 VM、RPC、P2P 模块；写利用原型证明漏洞真的能打', '“讲你找过的最好的一个漏洞”，一路追问根因、利用、影响', '一篇公开的漏洞分析文章或 CVE'],
        ['Hashgraph：做协议到基础设施的安全评估，搭 fuzzing 基础设施；了解 BLS、多项式承诺、Fiat–Shamir，加分项是以太坊共识客户端安全', '对 gRPC、JSON-RPC 写语法感知 fuzzer，接进 CI；审 Rust 或 Java 的签名与聚合代码', '系统设计：给多个客户端设计差分模糊测试，追问怎么判定差异是不是 bug', '一个开源的小型差分 fuzzer（<a href="#m04-14">M04.14</a>）'],
      ],
      lv: ['初级 / 中级：读得懂至少一个客户端的代码结构，会写 fuzzer，能讲清 PoS 最终性和 P2P 攻击面。CertiK 岗写人工审计经验是加分项，不是必须。', '资深：以太坊基金会写“看技术深度不看年限”，多考硬分叉审查的取舍、跨客户端分歧的判定、披露协调，以及过去在主网找到的真实漏洞。'],
      must: ['一个 P2P 消息能让某个客户端 panic，你怎么评估它在主网的影响？披露顺序怎么排？', '硬分叉前给你两周，你先审哪几类改动？为什么？', '你的差分 fuzzer 报了两个客户端结果不同，怎么判断谁错，还是规格本身有歧义？'],
      study: ['m04-2', 'm04-3', 'm04-14', 'm06-10', 'm06-12'],
      src: [['以太坊基金会 · Protocol Security Researcher', 'https://www.builtincolorado.com/job/protocol-security-researcher/10720707', '2026-08'], ['CertiK · Blockchain Security Expert - Chain Security Evaluation Track', 'https://jobs.lever.co/certik/13f095de-5cff-4ed7-a0b2-7ea0f81e485d', '2026-12'], ['MoveBit · 区块链漏洞利用研究员', 'https://freehire.me/jobs/blockchain-vulnerability-researcher-qu-kuai-lian-lou-dong-li-yong-yan-jiu-yuan-gao-cai-you-cai-iangdeng-jun-ke-movebit-6246u22v', '2026-06'], ['Hashgraph · Product Security Engineer', 'https://freehire.me/jobs/product-security-engineer-hashgraph-xgnn3rfi', '2026-06'], ['弦盾科技 · Web3 安全研究员', 'https://bbs.kanxue.com/thread-292824.htm', '2026-09']] },
  ],
  rounds: [
    ['公开挑战题或简历筛选', '异步完成，几天到几周', '能不能独立破解一个有漏洞的 ZK 系统；简历上有没有可验证的漏洞记录', '没有任何公开成果，简历只写“熟悉 ZK”；挑战题卡住就放弃，不写过程'],
    ['招聘方 / 负责人电话', '视频 30–45 分钟', '方向（电路、证明系统、zkVM、客户端）、远程异步协作能力、英文写作', '方向说不清，或者把“会用 snarkjs 跑 demo”当成审计经验'],
    ['技术面（团队成员）', '视频 60 分钟', '现场读电路或客户端代码找漏洞；证明系统和曲线的原理追问；深挖你找过的漏洞', '只会背漏洞名称，说不出“具体篡改哪个见证、证明为什么还能通过”'],
    ['带回家作业或付费试审', '2 小时以内的小作业，或最长约 10 天的付费试审', '在给定代码里找真实漏洞并写报告：定级、复现步骤、修复建议', '报告只列工具输出；漏洞没有可复现的 PoC；严重程度定得离谱'],
    ['终面：讲解作业 + 背调', '约 2 小时，2–3 位工程师；之后做推荐人核查', '逐条讲你的发现，接受质疑；你怎么和客户或客户端团队沟通、怎么做负责任披露', '被指出误报时硬撑；不懂披露流程，想先公开再通知'],
  ],
  roundsNote: '<p>这个岗位很少考算法题，核心是“给你代码，你能不能找到真漏洞并讲清楚”。已公开的流程有几种：zkSecurity 在 2025 年 12 月宣布，候选人必须先做完 zkBank 和 Curve Machine 两道公开挑战题才会被考虑；OpenZeppelin 约 2024 年的 ZK 电路安全岗（已关闭）写明是招聘方电话 45 分钟、负责人 45 分钟、团队面 60 分钟、最长 10 天的付费试审、背调；Trail of Bits 公开的流程是 30 分钟初筛、2 小时以内的带回家作业、约 2 小时的终面（先讲作业），5 个工作日内给结果。以太坊基金会协议安全团队的招聘说明强调全远程、异步、公开协作。岗位总量少，2026 年看到的几条 JD（以太坊基金会、Nethermind、Asymmetric Research）已陆续关闭，所以公开作品比投递时机更重要。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '补原理：完备、可靠、零知识三条性质；R1CS、多项式承诺、可信设置、Fiat–Shamir。能用自己的话讲清“证明到底保证了什么”', ['m07-1', 'm07-2']],
      ['第 3–5 天', '动手写电路并亲手制造欠约束：跑通 Circom + snarkjs + Foundry 验证，再删掉一条约束、篡改见证看证明照样通过；做本篇实操题', ['m07-3']],
      ['第 6–8 天', '审一个完整系统：对成员证明项目按“电路、验证合约、业务合约、链下”逐层审计，写出带复现步骤的报告', ['m07-7', 'm02-10']],
      ['第 9–10 天', 'zkVM 与 Rollup：状态转换证明、zkVM 的信任边界、证明者与验证合约升级；复盘 RISC Zero CVE-2025-52484', ['m07-4', 'm04-5']],
      ['第 11–12 天', '协议与客户端：PoS 最终性、P2P 与 DoS 面；复盘 2023 年 5 月失去最终性事件；读一遍跨链桥三大事故', ['m04-3', 'm04-14', 'm06-12']],
      ['第 13–14 天', '刷本篇 12 题；挑一个漏洞写成 1 页“我找过的漏洞”讲稿；对着模拟面试出声练两遍', ['m16-5', 'm17-1']],
    ],
    w4: [
      ['第 1 周', '密码学与证明系统基础：哈希、签名、ZK 直觉、SNARK 与 STARK、MPC 与 TEE 的对比。产出：一页证明系统取舍表', ['m00-2', 'm00-3', 'm07-1', 'm07-2', 'm07-6']],
      ['第 2 周', '电路安全：Circom 全流程、欠约束与域溢出、成员证明项目；复现 zkbugs 里 3 个漏洞。产出：实操题作答 + 3 篇复现笔记', ['m07-3', 'm07-7', 'm07-5']],
      ['第 3 周', 'Rust 与合约审计：Rust 速成、Solidity 常见漏洞、审计方法；对成员证明项目做完整审计。产出：一份正式审计报告', ['m06-5', 'm02-8', 'm02-9', 'm02-10']],
      ['第 4 周', '协议与跨链：zkEVM 与 Rollup、PoS、P2P、跨链桥；写一个小型差分 fuzzer；刷题加两轮模拟面试', ['m07-4', 'm04-3', 'm04-14', 'm06-12', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 电路安全 ---------- */
    { sub: '电路安全', q: '证明系统的完备性、可靠性、零知识分别是什么？欠约束、过约束、见证泄露各破坏哪一条？ZK 系统的漏洞通常出在哪一层？', lv: '初', type: '八股',
      pts: ['完备性（completeness）：陈述为真时，诚实的证明者总能生成通过验证的证明。可靠性（soundness）：陈述为假时，任何人都几乎不可能生成通过验证的证明。零知识（zero-knowledge）：验证者除了“陈述为真”学不到别的。', '欠约束（under-constrained）：约束太少，存在不止一组满足约束的见证，攻击者能证明假陈述，破坏可靠性，通常直接导致资金被盗。', '过约束（over-constrained）：约束太多，诚实用户算出的正确见证也通不过，破坏完备性，表现为用户无法提款或系统停摆。见证泄露（如 Halo2 证明器关掉了盲化）破坏零知识。', '分层：电路层（约束写错）、前端（DSL 编译器）、后端（证明器与验证器实现、Fiat–Shamir）、集成层（合约如何使用证明）。', '数据：USENIX Security 2024 的 SoK 论文整理了 2018–2024 年 141 个 SNARK 漏洞，99 个在电路层，其中 95 个是欠约束；按影响分，124 个破坏可靠性。'],
      fu: ['为什么说可靠性漏洞比完备性漏洞更危险？', '一个 zkRollup 的电路如果过约束，会出现什么现象？'],
      trap: '把 ZK 漏洞等同于“密码学被破解”。绝大多数真实漏洞是约束写错或集成用错，底层数学没有问题。', ref: ['m07-1', 'm07-2'] },
    { sub: '电路安全', q: '什么是欠约束电路？下面的 Circom 片段有什么问题？恶意证明者怎样伪造证明？怎么修？<br><code>template IsZero() {</code><br><code>  signal input in; signal output out;</code><br><code>  out &lt;-- in == 0 ? 1 : 0;</code><br><code>}</code>', lv: '高', type: '手写代码',
      pts: ['欠约束：电路的约束不足以唯一确定某些信号，存在不止一个满足约束的见证。验证者只检查约束，所以“满足约束、语义却错误”的证明也能通过。', 'Circom 的三个运算符：<code>&lt;==</code> 赋值并加约束，<code>===</code> 只加约束，<code>&lt;--</code> 只赋值、不加约束。上面的 out 只在生成见证时被算出来，R1CS 里没有任何约束把它和 in 绑在一起。', '伪造：诚实的见证生成器总会算对，所以正常测试全部通过；恶意证明者手工改见证，令 in = 5、out = 1，证明照样有效。下游如果用 out 判断“余额为零”或“某值未使用”，检查就被绕过。', '修复（circomlib 的写法）：<code>inv &lt;-- in != 0 ? 1/in : 0;</code> 只作提示，再加 <code>out &lt;== -in * inv + 1;</code> 和 <code>in * out === 0;</code>。in ≠ 0 时第二条强制 out = 0；in = 0 时第一条强制 out = 1。', '真实案例与工具：2019 年 10 月发现 circomlib 的 MiMC 模板里一个输出用 = 赋值、没有约束，使用它的 Tornado Cash 电路理论上可被伪造默克尔根，随后修复。上线前用 Circomspect 扫描，写“篡改见证”的负面测试，<code>snarkjs r1cs info</code> 看约束数是否符合预期。'],
      fu: ['in = 0 时 inv 可以取任意值，这算不算欠约束？（不算：提示值不唯一，但输出被唯一确定。）', '为什么普通单元测试几乎发现不了欠约束？'],
      trap: '认为“测试都通过、证明能验证，电路就是对的”。欠约束只有篡改见证的负面测试、静态分析或形式化工具才能发现。', ref: ['m07-3', 'm07-7'] },
    { sub: '电路安全', q: '电路里要判断“余额 a 不小于提款额 b”（都是 64 位金额）。直接用 circomlib 的 <code>LessThan(64)</code> 有什么坑？<code>Num2Bits(254)</code> 又有什么坑？写出安全的写法。', lv: '中', type: '手写代码',
      pts: ['所有信号都是 BN254 标量域里的元素，模 p ≈ 2<sup>253.6</sup> 运算。“负数”会回绕成接近 p 的大数，<code>a - b</code> 不会报错。', '<code>LessThan(n)</code> 内部算 <code>in[0] + 2^n - in[1]</code> 再取第 n 位，前提是两个输入都小于 2<sup>n</sup>。不先约束位数，攻击者传入 p − 1 这样的“负数”，比较结果就是错的（Dark Forest v0.3 出过这个问题）。', '安全写法：先 <code>Num2Bits(64)</code> 分别约束 a 和 b，再 <code>LessThan(64)</code>，并约束 <code>lt.out === 0</code>；n 不能超过 252。', '比特别名（aliasing）：p 小于 2<sup>254</sup>，所以 <code>Num2Bits(254)</code> 下 x 和 x + p 两种比特分解都满足约束。如果比特被当成 nullifier 或索引使用，同一个值就有两种表示，可绕过“已使用”检查。修法：用 <code>Num2Bits_strict</code>（内含 AliasCheck，约束比特表示的整数严格小于 p）。', '审计时把每个“域元素当整数用”的地方都标出来：比较、减法、除法、数组下标、哈希输入，逐一确认有范围约束。'],
      fu: ['合约里拿到的公开输入是 uint256，大于等于 p 时会发生什么？', '为什么减法结果要再做一次范围检查，而不是只检查输入？'],
      trap: '只约束了输出、没约束输入的位数，或者认为“Num2Bits 已经做过范围检查了”。254 位分解本身就不唯一。', ref: ['m07-3', 'm07-2'] },
    { sub: '电路安全', q: '线上出现：你们的 ZK 匿名领取合约里，有人用同一个成员资格领了很多次，还有用户反映奖励被别人抢先领走。你怎么查、怎么修？', lv: '高', type: '场景排障',
      pts: ['查重复领取：合约是否在转账前记录并检查 nullifier；nullifier 是否只由 (scope, secret) 决定、与收款地址无关；是否检查了 nullifier 小于域大小；有没有把证明本身的哈希当成去重键（Groth16 证明可以被重新随机化，同一陈述能生成不同的证明）。', '查抢跑：收款地址是否作为公开输入绑进证明（电路里用平方约束绑定），合约是否只向这个公开输入里的地址转账。否则别人从内存池复制证明，换成自己的地址提交。', '查电路：pathIndices 是否约束为 0 或 1；有没有用 <code>&lt;--</code> 计算安全相关信号；公开信号的顺序是否与合约一致。', '查合约与密钥：Merkle 根是否在历史窗口内且未过期；验证合约是否由生产用的多方 zkey 导出；是否先写状态再转账。', '修复：先暂停合约；修电路后重新做阶段 2 可信设置、部署新验证合约；按已使用的 nullifier 对账损失。上线前用 Circomspect 和负面测试覆盖。'],
      fu: ['成员证明能防女巫攻击吗？', '为什么不能用证明的哈希做去重？'],
      trap: '认为 verifyProof 返回 true 就可以放款。验证合约只回答“证明对这组公开输入成立吗”，其余检查都要业务合约自己做。', ref: ['m07-7', 'm07-3'] },
    { sub: '电路安全', q: '审计一个 Halo2（PLONKish）电路，你会逐项检查什么？和审 Circom 有什么不同？', lv: '中', type: '八股',
      pts: ['Halo2 里“赋值”和“约束”是分开写的：<code>assign_advice</code> 只是往表格里填值，只有自定义门、复制约束和查找表才产生约束。每个填进去的 advice 单元格，都要找到约束它的那条规则。', '选择器（selector）：门只在选择器打开的行生效。检查每个门的选择器是否在所有需要的行都打开，最后一行或第一行是否漏掉（旋转 <code>Rotation::next()</code> 越界是常见错误）。', '复制约束：列必须 <code>enable_equality</code> 才能参与相等约束；跨区域（region）传值要用复制约束而不是重新赋值；公开输入要用 <code>constrain_instance</code> 绑到 instance 列。', '查找表（lookup）：表本身是否固定且完整；输入表达式在选择器关闭的行是否会变成 0 并恰好出现在表里，从而“免费”通过。', '零知识：证明器是否保留了盲化行、是否改动了随机性。ZK Hack V（2025 年初）的一道谜题就是复制来的 Halo2 证明器关掉了盲化，导致见证泄露。'],
      fu: ['一个范围检查用查找表实现，选择器关闭的行会发生什么？', 'MockProver 测试通过能说明电路没有欠约束吗？'],
      trap: '用审 Circom 的习惯只盯着“有没有 <code>&lt;--</code>”。Halo2 没有这个符号，漏洞藏在选择器、旋转和没被复制约束的单元格里。', ref: ['m07-2', 'm07-3'] },
    /* ---------- 证明系统与 zkVM ---------- */
    { sub: '证明系统与 zkVM', q: 'Fiat–Shamir 变换和可信设置各会在哪里出安全问题？结合 Frozen Heart 和 Zcash 的伪造漏洞说明，审计时查什么。', lv: '中', type: '八股',
      pts: ['Fiat–Shamir 把交互证明里验证者的随机挑战换成对“到目前为止所有消息”的哈希。挑战哈希漏掉了公开输入或某个承诺，攻击者就能先选定挑战、再反推出能通过的证明。', 'Frozen Heart（Trail of Bits，2022 年 4 月披露）：多个 PLONK 和 Bulletproofs 实现的挑战哈希没有包含全部公开值，可以伪造证明，受影响的有 snarkjs、gnark 等，披露前已修复。', '可信设置：Groth16、KZG 依赖一个秘密 τ（有毒废料），知道它就能伪造任意证明。多方仪式下只要一人销毁秘密就安全（1-of-N 诚实）；Groth16 每个电路还要做阶段 2，单人生成的 zkey 等于有后门。', 'Zcash 伪造漏洞：2018 年 3 月由 Zcash 的密码学家在 BCTV14 证明系统的参数里发现，参数中多出的元素可被用来伪造证明、凭空造币；2018 年 10 月随 Sapling 升级换掉旧系统修复，2019 年 2 月才公开。没有证据表明被利用过。', '审计清单：挑战哈希的输入是否覆盖全部公开输入和每一轮承诺，并带上域分隔；用的是不是修复后的库版本；验证密钥是否由公开、可核验的仪式生成，和电路是否匹配（如 <code>snarkjs zkey verify</code>）。'],
      fu: ['为什么 Zcash 当时选择先悄悄修复、隔了几个月才公开？', 'STARK 不需要可信设置，它最依赖什么安全假设？'],
      trap: '说“我们用的是成熟库，Fiat–Shamir 不用看”。Frozen Heart 恰恰发生在成熟库里；自己拼接 transcript 的代码更要逐行看。', ref: ['m07-1', 'm07-2'] },
    { sub: '证明系统与 zkVM', q: '一个项目用 zkVM（如 RISC Zero、SP1）在链下执行业务逻辑，生成证明后由链上合约验证并放款。你要审计它的安全性，攻击面在哪里？怎么组织这次审计？', lv: '高', type: '系统设计',
      pts: ['先画信任边界：客户程序（guest）→ zkVM 电路与证明器 → 递归与包装（STARK 转 Groth16）→ 链上验证合约与路由 → 业务合约。每一层都可能出错，审计要分层覆盖。', '客户程序就是普通代码，按普通代码审：整数溢出（RISC-V 32 位）、反序列化、边界条件。关键是输入：主机（host）可以喂任意私有输入，客户程序必须自己校验，并把影响结论的输入哈希写进公开输出（journal）。', '链上绑定：合约是否固定了正确的程序标识（image ID 或验证密钥），是否完整解析并核对 journal 里的每个字段（链 ID、合约地址、nonce），防止拿别的程序或别的链的证明来用。', 'zkVM 本身也会有欠约束：CVE-2025-52484 是 risc0-zkvm 2.0.0–2.0.2 的 rv32im 电路漏了一条约束，恶意证明者能让三寄存器指令把 rs1 当成 rs2 的值，修复版本是 2.1.0，官方验证路由随即停用了 2.0 的验证器。审计要核对 zkVM 版本和路由上启用了哪些验证器、谁能增删验证器。', '运维与活性：证明者宕机或审查时有没有兜底（如强制提交、超时退出）；最终 Groth16 包装的可信设置来源；升级多签与时间锁。'],
      fu: ['如果合约直接调用某个固定版本的验证器、不经过路由，发生 CVE 时怎么办？', '客户程序读取了一个价格，怎么防止主机喂一个假价格？'],
      trap: '说“zkVM 保证了计算正确，所以只要审合约”。证明只保证“这段程序在这些输入上这样运行”，程序写错、输入是假的、合约认错了程序，证明照样通过。', ref: ['m07-4', 'm04-5', 'm07-2'] },
    { sub: '证明系统与 zkVM', q: '在 BN254 或 BLS12-381 上实现签名验证或点运算时，有哪些常见的实现漏洞？BLS 聚合签名有什么特有的攻击？', lv: '中', type: '八股',
      pts: ['无效点：输入的点必须验证在曲线上，否则攻击者可以把运算挪到一条更弱的曲线上，泄露私钥或伪造结果。', '子群检查：BLS12-381 的 G2（以及 G1）有余因子（cofactor），点在曲线上但不在素数阶子群里，配对结果可能被操纵。EIP-2537（2025 年 5 月 Pectra 升级上线）的 MSM 和配对预编译会做子群检查，加法预编译不做，合约要自己判断用哪个。', '特殊值：无穷远点（单位元）、零标量、公钥为单位元要拒绝，否则可能出现“任何消息都验证通过”。', 'BLS 恶意公钥（rogue key）攻击：攻击者把自己的公钥设成 pk<sub>a</sub> − pk<sub>受害者</sub>，聚合后就能单独伪造“两人共同签名”。防法是持有证明（proof of possession），以太坊验证者在存款时就要提交签名证明自己有私钥；或者对每个公钥加随机系数。', '还要看：哈希到曲线（hash-to-curve）是否用标准方法和域分隔标签、标量是否约简到群阶、比较是否恒定时间。'],
      fu: ['以太坊 BN254 的 ecPairing 预编译对输入做了哪些检查？', '为什么同一条消息的聚合签名验证特别容易受恶意公钥攻击？'],
      trap: '只验证“点在曲线上”，忘了子群检查和单位元，或者认为“用了预编译就安全”。不同预编译的检查范围不一样。', ref: ['m00-3', 'm07-2'] },
    /* ---------- 协议与客户端 ---------- */
    { sub: '协议与客户端', q: '你在协议安全团队值班。主网验证者参与率突然从 99% 掉到 40% 左右，连续几个纪元没有最终确定，部分客户端 CPU 和内存飙升。你怎么排查、怎么协调？', lv: '中', type: '场景排障',
      pts: ['先判断范围：按客户端和版本拆分参与率和资源指标，看是一个客户端出问题还是全网；看出块是否正常、交易是否仍在执行，判断是“慢”还是“分叉”。', '定位触发条件：对比异常前后的区块和证明，找共同输入。2023 年 5 月 11、12 日以太坊两次失去最终性（约 3 个和 8 个纪元），根因是 Prysm 和 Teku 在处理大量过时的证明时资源耗尽，Lighthouse 直接丢弃这类证明，没受影响。', '复现：在 ethpandaops 一类的多客户端测试网或本地 Kurtosis 环境里重放同样的输入，确认触发条件和受影响版本。', '协调：私下通知受影响的客户端团队，准备补丁和发布说明；如果可能被人故意利用，先修后公开，按负责任披露流程走。2023 年那次 Prysm 在 v4.0.4 修复，Teku 随后也发了补丁。', '复盘要点：客户端多样性。单一客户端超过 1/3 能阻止最终性，超过 2/3 出 bug 时可能把错误的链最终确定；推动质押方分散客户端。'],
      fu: ['“失去最终性”对用户和对乐观 Rollup 的影响有什么不同？', '如果这个问题是有人故意构造的输入触发的，你的披露流程要怎么改？'],
      trap: '一上来就说“回滚”或“重启所有节点”。PoS 链没有中心化的回滚开关，重启也不能消除触发条件；要先定位输入、按客户端隔离。', ref: ['m04-3', 'm04-14'] },
    { sub: '协议与客户端', q: '设计一个差分模糊测试（differential fuzzing）系统，用来发现以太坊不同执行客户端之间的共识分歧。', lv: '高', type: '系统设计',
      pts: ['原理：同一个输入同时喂给多个实现（geth、Nethermind、Besu、Erigon、reth 等），比较输出。任何不一致都是候选的共识 bug，因为客户端不一致就会分叉。以太坊社区的 goevmlab 就是这个思路。', '输入生成：以官方测试向量和主网真实交易为种子，按 EVM 语义变异（操作码序列、Gas 边界、预编译输入、存储访问模式）；结合覆盖率引导，优先保留走到新分支的输入。', '比较什么：不只比最终状态根，还要比逐条操作码的执行轨迹（trace），这样能定位第一处分歧；对合法差异做归一化（错误信息文本、轨迹格式）。', '规模与分诊：每个输入在容器里并行跑；分歧按“第一处不同的操作码 + 客户端组合”去重，自动最小化输入；高危的私下报告给客户端团队并走以太坊基金会的漏洞赏金。', '真实教训：2021 年 8 月 geth 的一个漏洞（CVE-2021-39137）被一笔构造的交易触发，未升级的 geth 节点和其他节点算出了不同结果，链发生分裂。这正是差分测试要提前抓的问题。'],
      fu: ['同样的思路怎么用到 ZK 电路上？（电路与参考实现做差分：同一输入比较输出，并对电路做见证变异。）', '共识层的状态转换函数可以怎么做差分？'],
      trap: '只比较最终状态根，或者只跑一个客户端做传统模糊测试。前者定位不到根因，后者发现不了“每个客户端各自都没崩，但结果不一样”的共识 bug。', ref: ['m04-14', 'm04-3'] },
    /* ---------- 跨链桥 ---------- */
    { sub: '跨链桥', q: '跨链桥的漏洞可以分成哪几类？结合 Ronin、Wormhole、Nomad、BNB Chain 跨链桥说明，并说出审计一座桥时每类要查什么。', lv: '中', type: '八股',
      pts: ['① 验证者密钥与信任集中：Ronin（2022 年 3 月，约 6.25 亿美元）9 个验证者、阈值 5，其中 4 个由同一家公司运营，另有 1 个临时授权没有回收；攻击者用社会工程拿到 5 把私钥伪造提款，6 天后才被发现。查：签名者是否独立、门限、密钥管理、权限回收、异常提款监控。', '② 验证代码缺陷：Wormhole（2022 年 2 月，约 3.2 亿美元）的 Solana 合约没有校验 sysvar 指令账户的地址，攻击者传入伪造账户绕过守护者签名验证，凭空铸造约 12 万 wETH。BNB Chain 跨链桥（2022 年 10 月）的 IAVL 默克尔证明验证有缺陷，攻击者伪造证明，从跨链合约里凭空提出约 200 万 BNB。查：每个输入账户是否校验，签名和默克尔证明的验证路径能否被绕过。', '③ 升级与初始化错误：Nomad（2022 年 8 月，约 1.9 亿美元）一次升级把可信根初始化为 0x00，任何未证明的消息都被当成已证明；攻击交易公开后，数百人复制并改成自己的地址提款。查：升级流程、初始化参数、零值是否有特殊含义。', '④ 消息处理逻辑：消息 ID 没做幂等导致重放；只检查调用者是 Endpoint、不检查源链和源合约；源链还没最终确定就放款。查：先标记再执行、源合约白名单、确认数、单笔与每日限额。', '共同点：这几起大事故都不是密码学被破，而是密钥管理、证明与输入校验、升级流程出了问题。轻客户端桥和 ZK 桥减少了对签名者的信任，但把风险转移到了证明验证代码和电路上。'],
      fu: ['9 个签名者、阈值 5 的多签桥，为什么“4 个由同一家公司运营”会让风险大幅上升？', 'ZK 轻客户端桥的电路如果欠约束，后果和 BNB 事件有什么相似之处？'],
      trap: '把桥被盗笼统归因于“跨链本身不安全”。面试官要的是分类：信任集中、验证代码、升级初始化、消息处理，并能对每类说出具体检查项。', ref: 'm06-12' },
    { sub: '跨链桥', q: '写一个跨链消息接收函数：目标链收到“源链已锁仓，请给某人铸币”的消息。函数里必须做哪些检查？', lv: '初', type: '手写代码',
      pts: ['调用者：<code>require(msg.sender == endpoint)</code>，只接受跨链协议的 Endpoint（或桥合约）转发来的消息。', '来源：<code>require(srcChainId == SRC_CHAIN &amp;&amp; srcSender == trustedRemote)</code>。Endpoint 会转发任何人从源链发来的消息，只有白名单里的源合约发来的才代表“真的锁过仓”。', '防重放：<code>require(!processed[msgId]); processed[msgId] = true;</code> 先标记、再铸币（CEI），同一条消息重复投递只生效一次。', '限额与暂停：单笔和每日铸币上限，超限进入人工队列；函数加 <code>whenNotPaused</code>；发事件供监控。', '测试：用 Foundry 分别断言非 Endpoint 调用、陌生源合约、重复的 msgId、超额消息都会 revert。'],
      fu: ['为什么只检查调用者是 Endpoint 还不够？', '源链交易可能被重组吗？等待最终性由谁负责？'],
      trap: '只检查 <code>msg.sender == endpoint</code>。攻击者可以在源链部署自己的合约，发出格式正确的消息，Endpoint 照样转发；必须同时校验源链和源合约。', ref: 'm06-12' },
  ],
  en: [
    { q: 'What is an under-constrained circuit? Here’s an IsZero template where out is assigned with the arrow operator that adds no constraint. How would a malicious prover forge a proof, and how do you fix it?', zh: '什么是欠约束电路？下面的 Circom 片段有什么问题？恶意证明者怎样伪造证明？怎么修？',
      pts: ['Under-constrained means the constraints do not uniquely determine some signals, so more than one witness satisfies them, and the verifier only checks constraints.', 'In Circom, the double-arrow assignment adds a constraint, triple equals only constrains, and the single arrow only assigns; here out is never tied to in in the R1CS.', 'The honest witness generator always computes it correctly, so normal tests pass, but a malicious prover can edit the witness to set in to 5 and out to 1 and still get a valid proof.', 'The fix is the circomlib pattern: compute the inverse as a hint, then constrain out to equal one minus in times inv, and in times out to equal zero.', 'Before launch I run Circomspect, write negative tests that tamper with the witness, and check the constraint count.'],
      fu: 'Why do normal unit tests almost never catch under-constrained bugs?' },
    { q: 'In production, someone is claiming many times with the same membership in your ZK anonymous claim contract, and other users say their rewards were front-run. How do you investigate and fix this?', zh: '线上出现：你们的 ZK 匿名领取合约里，有人用同一个成员资格领了很多次，还有用户反映奖励被别人抢先领走。你怎么查、怎么修？',
      pts: ['For double claims, I check that the contract records and checks the nullifier before transferring, that the nullifier depends only on scope and secret, and that it is checked to be below the field size.', 'I also check they don’t use the proof hash as the dedup key, because Groth16 proofs can be re-randomized.', 'For front-running, the recipient address must be a public input bound in the circuit, and the contract must only pay that address; otherwise anyone can copy the proof from the mempool.', 'In the circuit, path indices must be constrained to 0 or 1, and public signal order must match the contract; the verifier must come from the production multi-party zkey.', 'To fix it: pause, fix the circuit, redo the phase 2 trusted setup, deploy a new verifier, and reconcile losses using the used nullifiers.'],
      fu: 'Why can’t you use the hash of the proof for deduplication?' },
    { q: 'A project runs business logic off-chain in a zkVM like RISC Zero or SP1, and an on-chain contract verifies the proof and releases funds. Where is the attack surface, and how would you structure the audit?', zh: '一个项目用 zkVM（如 RISC Zero、SP1）在链下执行业务逻辑，生成证明后由链上合约验证并放款。你要审计它的安全性，攻击面在哪里？怎么组织这次审计？',
      pts: ['First draw the trust boundaries: guest program, zkVM circuits and prover, recursion and the Groth16 wrapper, the on-chain verifier and router, then the business contract.', 'The guest is normal code, so I audit overflows, deserialization and edge cases; the host can feed any private input, so the guest must validate it and commit input hashes to the journal.', 'On-chain, the contract must pin the right image ID and parse every journal field, like chain ID, contract address and nonce, so proofs from another program or chain can’t be reused.', 'The zkVM itself can be under-constrained, like CVE-2025-52484 in risc0-zkvm, so I check the version, which verifiers the router enables, and who can add or remove them.', 'Finally liveness and ops: fallback if the prover is down or censoring, the trusted setup of the final wrapper, and upgrade multisig and timelock.'],
      fu: 'If the guest program reads a price, how do you stop the host from feeding it a fake one?' },
  ],
  hands: [
    { t: '手写：用最小 R1CS 检查器证明“欠约束”和“比特别名”', time: '40 分钟',
      prompt: '<p>面试官不让你装 circom，只给你 Python。要求：</p><ul><li>写一个函数，判断一组见证 w 是否满足一组 R1CS 约束 <code>⟨A,w⟩ · ⟨B,w⟩ = ⟨C,w⟩ (mod p)</code>，p 取 BN254 标量域。</li><li>分别表示“只赋值不约束”的 IsZero 和 circomlib 的 IsZero，构造一个恶意见证 <code>in = 5, out = 1</code>，证明前者接受、后者拒绝。</li><li>演示 <code>Num2Bits(254)</code> 的比特别名：同一个域元素找到两种合法的比特分解，并写出修复检查。</li><li>演示 <code>LessThan(8)</code> 输入没做位数检查时，p − 1 被判成“小于 5”。</li></ul><p>这道题考的是“能不能把约束系统讲成可执行的东西”，比背结论更有说服力。</p>',
      ans: () => `<p>思路：R1CS 的每条约束是三个线性组合的乘法关系，验证者只检查这些等式。约束写少了，就会有多组见证同时满足。下面的代码已用 Python 3.12 实际运行，输出附在后面。</p>${code('python', `
# 最小 R1CS 检查器：每条约束是 <A,w> * <B,w> == <C,w>  (mod p)
P = 21888242871839275222246405745257275088548364400416034343698204186575808495617  # BN254 标量域

def lin(coeffs, w):
    return sum(c * w[k] for k, c in coeffs.items()) % P

def satisfied(constraints, w):
    return all(lin(a, w) * lin(b, w) % P == lin(c, w) for a, b, c in constraints)

# ---- 1. IsZero ----
# 信号：one（常数 1）, in, out, inv
buggy = []  # out <-- in == 0 ? 1 : 0 ；没有任何约束
fixed = [
    ({'in': 1}, {'inv': 1}, {'one': 1, 'out': -1}),   # in * inv = 1 - out
    ({'in': 1}, {'out': 1}, {}),                      # in * out = 0
]

def honest(x):
    inv = pow(x, P - 2, P) if x % P else 0
    return {'one': 1, 'in': x, 'out': 1 if x % P == 0 else 0, 'inv': inv}

forged = {'one': 1, 'in': 5, 'out': 1, 'inv': 0}  # 恶意证明者：in=5 却声称 out=1
for name, cs in [('buggy', buggy), ('fixed', fixed)]:
    ok_honest = all(satisfied(cs, honest(x)) for x in [0, 1, 5, P - 1])
    print(f'IsZero {name}: honest={ok_honest} forged={satisfied(cs, forged)}')

# ---- 2. Num2Bits(254) 别名：同一个域元素有两种比特分解 ----
def num2bits_ok(x, bits):
    return all(b in (0, 1) for b in bits) and sum(b << i for i, b in enumerate(bits)) % P == x % P

x = 1
a = [(x >> i) & 1 for i in range(254)]
b = [((x + P) >> i) & 1 for i in range(254)]   # x + p 仍小于 2^254
print('Num2Bits(254) alias:', num2bits_ok(x, a), num2bits_ok(x, b), a != b)

def alias_check(bits):  # 修复：比特表示的整数必须严格小于 p（circomlib AliasCheck 的思路）
    return sum(b << i for i, b in enumerate(bits)) < P
print('AliasCheck:', alias_check(a), alias_check(b))

# ---- 3. LessThan(n) 输入没做位数检查 ----
def less_than(n, a, b):
    v = (a + (1 << n) - b) % P            # 电路里的 in[0] + 2^n - in[1]
    if v >= 1 << (n + 1):                  # Num2Bits(n+1) 无解：证明生成失败
        return None
    return 1 - ((v >> n) & 1)
print('LessThan(8)  3<5 =', less_than(8, 3, 5), ' 9<5 =', less_than(8, 9, 5))
print('LessThan(8)  (p-1)<5 =', less_than(8, P - 1, 5))
`)}<p>运行输出：</p>${code('bash', `
IsZero buggy: honest=True forged=True
IsZero fixed: honest=True forged=False
Num2Bits(254) alias: True True True
AliasCheck: True False
LessThan(8)  3<5 = 1  9<5 = 0
LessThan(8)  (p-1)<5 = 1`)}<p>逐条解释：</p><ul><li>IsZero 修复版里，恶意见证 in = 5、out = 1 时，第一条约束迫使 inv = 0，第二条变成 5 × 1 = 0，不成立，所以被拒绝。没有约束的版本对任何见证都返回 true。</li><li>BN254 的 p 约为 2<sup>253.6</sup>，所以 1 和 1 + p 都能放进 254 位，两种比特分解在模 p 下都等于 1。AliasCheck 把比特当普通整数，要求严格小于 p，只留下唯一的那种。</li><li>p − 1 在域里就是 −1，<code>-1 + 256 - 5 = 250</code>，第 8 位是 0，于是输出“小于”。修法是先对两个输入各做一次 <code>Num2Bits(8)</code>。</li></ul><p>面试时主动补充：真实审计里用 Circomspect、Picus 一类工具扫描，再对可疑信号写“篡改见证”的负面测试；这个小检查器就是负面测试的原理。</p>`,
      rubric: ['正确性：R1CS 检查按模 p 计算，线性组合和乘法关系写对；能区分“见证生成”和“约束检查”。', '欠约束：能构造出具体的恶意见证，并解释修复版的两条约束各自排除了什么。', '域算术：能说明为什么 254 位分解不唯一、为什么 p − 1 会被当成小数，修法到位（AliasCheck、先约束位数）。', '表达：能把结果翻译成业务后果，例如“余额检查被绕过”“同一个 nullifier 有两种写法”。'] },
  ],
  proj: {
    best: [
      ['成员证明项目的完整自审报告：电路、验证合约、业务合约、链下中继各一节，每个问题附复现步骤和修复', '你能按层次审一个真实的 ZK 应用，而不是只会背漏洞列表', ['m07-7', 'm07-3', 'm02-10']],
      ['复现 3 个公开 ZK 漏洞（如 IsZero 欠约束、LessThan 位数、比特别名），每个都有篡改见证的 PoC', '你能把漏洞变成可运行的证据，这正是审计报告的核心', ['m07-3', 'm07-2']],
      ['一个小型差分 fuzzer：对比两个实现（两个 EVM 客户端、或电路与参考实现）的输出并自动最小化分歧输入', '你会造工具，能胜任协议安全岗里“写 fuzzer”的那部分工作', ['m04-14', 'm07-4']],
      ['一份事故复盘：RISC Zero CVE-2025-52484 或 BNB Chain 跨链桥 IAVL 证明伪造，讲清根因、影响面和修复', '你能读懂一线漏洞披露，并转述给非专家', ['m07-4', 'm06-12']],
    ],
    resume: '<ul><li>独立审计一个 Circom + Groth16 的匿名领取系统（约 1.2 万条约束）：发现收款地址未绑定公开输入导致抢跑、pathIndices 未约束为 0/1 两个高危问题，均附篡改见证的 PoC 和 Foundry 测试；报告公开在 GitHub（规模和问题以你自己的项目为准）。</li><li>写了一个对比 geth 与 reth 执行轨迹的差分 fuzzer：以官方测试向量为种子，按操作码变异，自动最小化分歧输入；运行 72 小时，发现并上报 1 个轨迹格式差异（非共识问题，已确认）。</li></ul>',
    avoid: [
      '写“精通零知识证明”，却没有一个自己找到或复现的漏洞。这个岗位只认可验证的成果。',
      '作品只是跑通官方教程的电路，没有任何负面测试，面试官一眼就能看出没做过审计。',
      '把 AI 或工具扫出来的结果原样放进报告，没有人工确认和 PoC；误报一多，信誉就没了。',
      '复现公开漏洞却不注明来源，看起来像冒领别人的发现。',
    ]
  },
  mock: { scene: '技术面 · 60 分钟 · ZK 审计团队', turns: [
    ['面', '简单说说，你怎么判断一个 Circom 电路有没有欠约束？'],
    ['差', '我会写很多单元测试，输入各种值，看证明能不能验证通过。', '诚实的见证生成器总会算对，正常输入的测试几乎不可能发现欠约束。说明没理解漏洞在“见证可以被篡改”。'],
    ['好', '先列出所有 <code>&lt;--</code> 和 <code>=</code> 赋值的信号，逐个找约束它的 <code>===</code> 或 <code>&lt;==</code>；再看所有把域元素当整数用的地方有没有范围检查；然后用 Circomspect 扫一遍，对可疑信号手工改见证，看约束是否还满足。', '方法有顺序：先人工定位、再工具、最后用篡改见证验证，能直接转成审计流程。'],
    ['面', '好。那 <code>Num2Bits(254)</code> 有什么问题？'],
    ['好', 'BN254 的 p 小于 2 的 254 次方，所以 x 和 x + p 都有合法的 254 位分解，比特表示不唯一。如果这些比特被当成 nullifier 或索引，同一个值就有两种写法。应该用 <code>Num2Bits_strict</code>，它加了 AliasCheck。', '答到了根因（p 和 2^254 的关系）、后果和修法，三层都有。'],
    ['面', '我打断一下。如果电路是 Halo2 写的，你刚才的方法还适用吗？'],
    ['差', '适用，Halo2 也一样找 <code>&lt;--</code> 就行。', 'Halo2 没有这个符号，赋值和约束是两套 API。说明只会一种 DSL，把经验硬套过去。'],
    ['好', '思路一样，但检查点不同。Halo2 里 <code>assign_advice</code> 只是填值，要看每个单元格有没有被门、复制约束或查找表约束住；还要看选择器是否在每个需要的行打开、旋转有没有越界，以及公开值有没有用 <code>constrain_instance</code> 绑定。', '能说出 PLONKish 特有的检查点，证明真的读过 Halo2 代码。'],
    ['面', '换个方向。项目用 zkVM 证明链下计算，合约验证通过就放款。你最先看什么？'],
    ['差', '先看 zkVM 用的证明系统安不安全，比如 STARK 的参数。', '方向偏了。证明系统本身很少出事，真实事故多在程序、输入和链上绑定。'],
    ['好', '先看合约是否固定了正确的程序标识，有没有完整核对公开输出里的链 ID、合约地址和 nonce；再看客户程序有没有校验主机给的输入；然后看用的 zkVM 版本，比如 risc0-zkvm 2.0.0 到 2.0.2 有 CVE-2025-52484，rv32im 电路少了一条约束，以及验证路由谁能改。', '按信任边界从外往里排优先级，还能举出最近的真实漏洞。'],
    ['面', '最后，讲一个你自己找到的漏洞。'],
    ['好', '我在自审成员证明项目时发现，收款地址没有作为公开输入，任何人都能从内存池复制证明换成自己的地址。我写了 Foundry 测试复现抢跑，修法是把地址加进公开输入，并在电路里用平方约束绑定，防止编译器把它优化掉。这是我自己项目里的问题，不是外部漏洞赏金。', '有根因、PoC、修法，还主动说明了发现的范围，诚实且可验证。'],
  ] },
  ask: [
    '团队的工作里，电路审计、zkVM、客户端和工具开发各占多少？——判断你入职后主要做什么。',
    '一次电路审计通常几个人、几周？会配形式化或模糊测试工具吗？——了解工作节奏和方法成熟度。',
    '发现高危漏洞后的披露流程是怎样的？研究成果能不能公开发表？——这对你的个人履历影响很大。',
    '团队现在最想补的能力是什么，是某种 DSL、证明系统，还是工具？——判断你的定位和成长空间。',
    '远程异步协作怎么组织？多久同步一次？——这类团队几乎都是全远程。',
  ],
  red: [
    '面试要求你下载并运行对方提供的“测试项目”或二进制，或者让你连接钱包签名：这是针对安全研究员的常见钓鱼和投毒手法。',
    '招聘方只用 Telegram 或 Discord 私信联系，不用公司邮箱；Nethermind 等公司已在 JD 里明确提醒这类冒充招聘。',
    '付费试审没有书面约定报酬和范围，或者“试审”的对象就是对方的生产代码、要求几周工作量：可能在白嫖审计。',
    '要求你在报告里淡化或删除已确认的高危问题：说明团队的独立性有问题，会连累你的署名。',
  ],
  check: [
    '能用一句话分别说清完备性、可靠性、零知识，并说出欠约束和过约束各破坏哪一条。',
    '能不看资料写出 circomlib 的 IsZero，并解释每条约束的作用。',
    '能说出为什么 <code>Num2Bits(254)</code> 不唯一、<code>LessThan(n)</code> 为什么要先约束位数。',
    '能列出业务合约在 verifyProof 之外必须做的至少 4 项检查。',
    '能说出 Halo2 审计里至少 3 个和 Circom 不同的检查点。',
    '能讲清 Fiat–Shamir 挑战哈希要包含什么，以及 Frozen Heart 的根因。',
    '能画出 zkVM 应用从客户程序到链上放款的信任边界，并举出 CVE-2025-52484。',
    '能解释 BLS 恶意公钥攻击和持有证明的防法。',
    '能讲清 2023 年 5 月以太坊失去最终性的根因，以及客户端多样性为什么重要。',
    '能用“根因、PoC、影响、修法”四段讲完自己找过的一个漏洞。',
  ],
  sources: [
    ['以太坊基金会：Security Researcher ZK（Protocol Security 团队招聘说明，投递链接已关闭）', 'https://notes.ethereum.org/@fredrik/protocol-security-job-zk'],
    ['OpenZeppelin：ZK Circuit Security Researcher（含面试流程，约 2024 年）', 'https://web3.career/zk-circuit-security-researcher-openzeppelin/82206'],
    ['Nethermind：Zero Knowledge / Cryptography Auditor（2026 年 7 月已下架）', 'https://builtin.com/job/zero-knowledge-cryptography-auditor/8463240'],
    ['CertiK：Blockchain Security Expert - Chain Security Evaluation Track', 'https://jobs.lever.co/certik/13f095de-5cff-4ed7-a0b2-7ea0f81e485d'],
    ['zkSecurity：New Challenge Alert: Complete Both to Join zkSecurity（2025-12）', 'https://blog.zksecurity.xyz/posts/curve-machine/'],
    ['Trail of Bits：The Trail of Bits Hiring Process', 'https://blog.trailofbits.com/2022/06/28/the-trail-of-bits-hiring-process/'],
    ['Chaliasos 等：SoK: What Don’t We Know? Understanding Security Vulnerabilities in SNARKs（USENIX Security 2024）', 'https://arxiv.org/abs/2402.15293'],
    ['NVD：CVE-2025-52484（risc0-zkvm rv32im 电路缺约束）', 'https://nvd.nist.gov/vuln/detail/CVE-2025-52484'],
  ]
});
})();
