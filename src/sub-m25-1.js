/* ---------- M25 Web3 安全（1/5）：M25.1 合约审计与安全研究员 ---------- */
(() => {
CUR = 'm25-1';
roleGuide({ id: 'm25-1', role: '合约审计与安全研究员', nav: '合约审计与安全研究员', title: 'M25.1 合约审计与安全研究员：面试指导', desc: '限时审计找漏洞、写能一条命令复现的 PoC 和报告、讲清定级、用竞赛和作品证明自己；20 道高频题',
  jd: [
    ['精通 Solidity 与 EVM，熟悉重入、权限、预言机操纵、舍入等漏洞类型', '现场给一段几十行的合约，限时找问题并排严重度；追问到 EVM 层：<code>delegatecall</code>、存储槽、底层 call 的返回值', 'Ethernaut、Damn Vulnerable DeFi 的通关记录；能在 60 分钟内做完本篇实操题 1'],
    ['理解 DeFi：AMM、借贷、金库、稳定币，最好也懂跨链桥', '给一段协议描述，问“钱从哪里能被拿走”：价格操纵、清算、份额通胀、闪电贷组合', '为 <a href="#m16-2">M16.2</a> 收益金库写的威胁模型，加上一份 DeFi 协议的攻击面清单'],
    ['用 Foundry 写 PoC；会模糊测试和不变量测试，Echidna、Medusa、Halmos、Certora 加分', '作业要求附可运行的 PoC；面试里问“这条不变量怎么写”“模糊测试跑了一晚没报错能说明什么”', '一个公开仓库：每个发现一个 PoC 测试，外加一组能抓住真实 bug 的不变量测试（本篇实操题 2）'],
    ['有公开的审计记录、审计竞赛或漏洞赏金成绩', '深挖你最好的一个发现：怎么想到的、根因、影响多大、为什么是这个严重度', 'Cantina、Sherlock 或 Immunefi 的个人主页，列出独立发现的 High / Medium'],
    ['报告写得清楚，能和客户讨论修复，英文读写流利', '作业的交付物就是报告；问“客户说这是设计如此，你怎么办”', '2–3 篇公开的报告或博客，每条发现都有标题、定级理由、PoC 和修复建议'],
    ['非 EVM 生态（Move、Rust / Solana、Cairo、ZK 电路）经验加分', '问 Solana 账户校验、Move 的溢出与位移、Rust release 构建的溢出行为', '一次非 EVM 竞赛的提交，或复现 2025 年 Cetus 事故的数学库 bug'],
    ['2026 年新增：AI 是主要协作者，能自己搭审计用的 Agent、脚本和工作流（OpenZeppelin 等）', '问你怎么用 AI 找 bug、怎么验证、怎么避免把误报写进报告，客户代码的保密怎么处理', '一个自己写的审计辅助脚本或 Agent，附“提出多少疑点、确认了多少”的记录'],
    ['Web2 安全（渗透测试、应用安全、基础设施安全）经验加分', '问前端、签名流程和部署流程里的风险，例如多签盲签、前端被篡改', 'Web2 漏洞赏金或 CVE 记录；能讲清 <a href="#m02-12">M02.12</a> 的多签验真流程'],
  ],
  titles: [
    { id: 'auditor', n: '智能合约审计师（安全研究员）', en: 'Blockchain Security Researcher', alias: ['Smart Contract Auditor', 'Security Researcher', 'Blockchain Security Expert (Security Audit Track)', 'Web3 Security Researcher', '区块链安全工程师', '智能合约审计工程师'],
      who: '在审计公司按项目给客户审合约和协议，产出带 PoC 的审计报告、定级理由和修复复核。',
      week: ['读新项目的文档和代码，画出资金流和权限图，列出本周要验证的假设。', '逐个合约人工审查；疑点先写成 Foundry 测试，跑通才算发现。', '用 AI Agent、Slither 和模糊测试扫一遍，逐条排除误报。', '写报告条目：标题、根因、影响、PoC、修复，和搭档互审定级。', '和客户开会讲发现、听反驳；复核上一个项目的修复提交。'],
      not: '不写业务合约，也不长期守着一个协议，那是 <a href="#m25-2">M25.2</a> 项目方安全；不盯链上告警、不做事故追踪，那是 <a href="#m25-4">M25.4</a>；不做 Web 渗透，那是红队。中文招聘里“区块链安全工程师”有时指这个岗，有时指公链节点安全，投递前看职责有没有“合约审计、输出报告”。',
      duties: [
        ['OpenZeppelin：上线前审查头部协议和金融机构的合约，找漏洞、排优先级、向客户讲解', '一个项目 1–3 周：先读文档和威胁模型，再逐行审；每条发现附 PoC 和严重度理由；结项开讲解会', '现场给几十行金库或借贷代码，限时找问题、排严重度、讲出攻击前提', '本篇实操题 1 的作答；2–3 篇带 PoC 的公开报告或竞赛发现'],
        ['OpenZeppelin、Hacken：独立推动审计，AI 是主要协作者；搭自己的技能、Agent 和工作流', '让 Agent 先过一遍代码提疑点，人工逐条复现；把反复用的检查写成提示词或脚本', '问你的 AI 审计流程：提了多少疑点、确认几条、误报怎么挡在报告外', '一个审计辅助 Agent 或脚本仓库，附一次真实项目的命中率记录'],
        ['CertiK：建威胁模型和攻击面，覆盖经济、技术、运营和信任假设；做属性测试', '列出“谁能动钱、靠什么价格、哪些角色被信任”，每条信任假设写进报告的范围说明', '给一段协议描述，问钱从哪里能被拿走；追问闪电贷、预言机和清算', '一份 DeFi 协议威胁模型（<a href="#m16-2">M16.2</a>）和一组不变量测试'],
        ['Ju.com、慢雾：白盒和灰盒审计自研与第三方合约，写 PoC，参与制定安全规范和上线前流程', '交易所或安全公司内部审上新项目和合作方合约；把高频问题整理成审计 Checklist', '中文面试常问重入、溢出、预言机操纵、经济模型套利各举一例并写修复；要求简历附公开报告链接', '公开的审计报告或重大漏洞记录链接；一份自己的审计 Checklist（<a href="#m02-10">M02.10</a>）'],
        ['Spearbit / Cantina、Certora：审 DeFi、治理、MEV、跨链桥和 ZK 系统；复现攻击，写事后分析', '对照已发生的事故复现攻击路径，写复盘文章；在 Solana 或 Rust 合约上做同样的事', '深挖你最好的一个发现：怎么想到的、根因、影响多大、为什么是这个级别', 'Cantina、Sherlock 或 Immunefi 主页上的独立 High / Medium；CTF 成绩'],
      ],
      lv: ['初级 / 中级：漏洞类型和 EVM 细节要扎实，能在 60 分钟里审完一段代码并写出带断言的 PoC。OtterSec 不要求工作经验，但要先解一道链上挑战题；Ju.com 要 3 年以上并附公开报告。', '资深 / Lead：多考带项目，例如 Hacken 资深岗要 4 年以上合约安全、其中 3 年审计，要你从定范围、开工会、威胁模型一路负责到修复复核，当客户的主要技术对接人，并审别人的发现、带新人。'],
      must: ['客户只给你 5 天审 2,000 行代码。第一天你做什么？怎么决定哪些合约看得最细？', '同一个根因在 3 个函数里都能触发，报告里写成 1 条还是 3 条？严重度怎么定，客户说“设计如此”你怎么回？', 'AI Agent 给你报了 40 个疑点。你怎么在一天内筛完？哪一类疑点你一定要自己写 PoC 才敢进报告？'],
      study: ['m02-10', 'm02-8', 'm02-9', 'm05-5', 'm16-4'],
      src: [['OpenZeppelin · Blockchain Security Researcher', 'https://openzeppelin.com/careers/opening/?gh_jid=4254142003', '2026-02'], ['CertiK · Blockchain Security Expert - Security Audit Track', 'https://jobs.lever.co/certik/d3b215da-1367-4a98-9fcf-4a63249125da', '2026-12'], ['Cantina（Spearbit）· Security Researcher', 'https://builtin.com/job/security-researcher/7255703', '2026-02'], ['Certora · Web3 Security Researcher', 'https://jobs.coinfund.io/companies/certora/jobs/72574587-web3-security-researcher-est-to-gmt-4', '2026-03'], ['Hacken · Senior Smart Contract Auditor, Solidity', 'https://freehire.me/jobs/senior-smart-contract-auditor-solidity-hacken-j4husyqv', '2026-11'], ['Ju.com · 智能合约审计工程师', 'https://github.com/rebase-network/who-is-hiring/issues/968', '2025-12'], ['慢雾科技 · 区块链安全工程师', 'https://www.liepin.com/job/1941189165.shtml', '2026-12']] },
    { id: 'fv', n: '形式化验证工程师', en: 'Formal Verification Researcher', alias: ['Formal Verification Engineer', 'Software Engineer - Formal Methods', 'Formal Methods Researcher', '区块链形式化验证工程师'],
      who: '把协议的正确性写成规则，用证明器或符号执行证明它成立或找出反例，产出规格、证明结果和漏洞报告。',
      week: ['和客户确认这一轮要证哪些性质，例如“总份额等于各用户份额之和”“清算后坏账不增加”。', '把性质写成 Certora CVL 规则或 Halmos、SMT 断言，跑证明器。', '分析反例：是真漏洞、规格写错，还是建模太粗（循环、外部调用、哈希）。', '调证明器超时：拆规则、加摘要（summary）、限制循环次数，记下每个假设。', '写报告：证了什么、在什么假设下成立、哪些没覆盖。'],
      not: '不是逐行人工审计的替代品，客户买的是“哪些性质被证明了”；不做芯片验证，招聘网站上很多 Formal Verification Engineer 是硬件岗，看清 EVM、Solidity 字样。和 <a href="#m25-5">M25.5</a> 的 ZK 电路审计有交叉：Veridise 这类 ZK 方向的形式化岗更接近那边。',
      duties: [
        ['Certora：用 Certora Prover 主导复杂 DeFi 协议的形式化验证项目，用基于 SMT 的方法找严重漏洞', '为金库或借贷协议写 CVL 规则和不变量，跑到全部通过或拿到反例；把反例变成 PoC', '给一个 ERC-4626 金库，让你写 3 条规则；问证明器报反例后你先怀疑什么', '一组公开的 CVL 或 Halmos 规则仓库，附一个被规则抓到的真实 bug'],
        ['CertiK：扩展自动化程序验证工具，改进有界模型检查、CEGAR、IC3/PDR 算法，把新漏洞类型写成可验证性质', '写把 Solidity 翻成中间表示的转换器，调求解器性能，把一类漏洞形式化成检查项', '算法和逻辑题为主：问 BMC 和 k-induction 的区别，SMT 编码怎么处理 <code>mapping</code> 和溢出', 'Z3、CVC5 或模型检查器上的开源贡献；POPL、CAV、FMCAD 上的论文'],
        ['Trail of Bits：评估规格、设计和证明，分清哪些被证明、哪些只是假设，再攻击证明没覆盖的部分', '读客户的证明和规格，列出可信计算基和前提假设，再用工具和 AI 去打这些缺口', '给一段“已验证”的说明，问它到底保证了什么、漏了什么', '一篇“这个证明没证什么”的分析文章'],
        ['Veridise：改进 ZK 电路验证工具（Picus、LLZK），把验证技术集成进审计工具', '对电路做约束不足检查，写分析和优化 pass，配合审计团队用在客户项目上', '问 Circom 电路里“约束不足”怎么发生、怎么用工具证明唯一性', '一个 Circom 小电路的约束不足示例和修复（<a href="#m07-3">M07.3</a>）'],
      ],
      lv: ['初级 / 中级：Certora 要求数学、物理或计算机研究生学历（优秀本科可考虑）和 3 年以上开发经验；面试考写规则、读反例、DeFi 基本机制，会 Dafny、Lean4、Coq 加分。', '资深 / Principal：CertiK 要 2 年以上模型检查、SAT/SMT 或抽象解释经验，博士和顶会论文优先；多考算法设计、带验证项目、把规格讲给不懂形式化的客户听。'],
      must: ['给一个 ERC-4626 金库写一条“不能凭空多取钱”的规则。证明器报超时，你怎么拆？', '证明器给了一个反例，但你觉得不可能发生。你怎么判断是真漏洞、规格写错，还是建模假设太宽？', '形式化验证和模糊测试、人工审计各能证明什么？客户问“你们证明过了，为什么还会被攻击”，你怎么回答？'],
      study: ['m02-10', 'm05-5', 'm02-13', 'm07-3'],
      src: [['Certora · Senior Formal Verification Researcher', 'https://careers.certora.com/jobs/7247534-senior-formal-verification-researcher-est-to-gmt-4', '2026-02'], ['CertiK · Software Engineer (Engineer III to Principal) - Formal Methods', 'https://jobs.lever.co/certik/f8fbe497-34d2-49fa-9308-879f0ffd8fa8', '2026-12'], ['Trail of Bits · Senior Security Engineer, Research &amp; Engineering', 'https://apply.workable.com/j/82AEBAB99A', '2026-09'], ['Veridise · Formal Methods Researcher for ZK', 'https://www.builtinaustin.com/job/formal-methods-researcher-zk/9288075', '2026-07']] },
    { id: 'tooling', thin: '安全工具与 AI 审计岗位刚出现，公开 JD 少，职责还在变化。', n: '安全工具与 AI 审计工程师', en: 'Security Tooling Engineer · AI Blockchain Security Engineer', alias: ['Blockchain Security Expert (Anti Defect Track)', 'AI/ML Engineer, LLM Security Applications', 'Solidity Compiler Frontend Engineer', 'Smart Contract Security Audit Intern (AI Audit)', '智能合约安全审计实习生（AI 审计）'],
      who: '给审计团队造工具：静态分析规则、编译器前端、AI 审计 Agent，产出能自动报出漏洞的检测器和评测数据。',
      week: ['从本周的攻击事件和审计发现里挑一类漏洞，抽出代码特征，写成检测规则。', '改 AI 审计 Agent 的提示词、工具调用和检索，跑评测集看检出率和误报率。', '处理审计员的反馈：哪条规则误报太多，哪类漏洞没抓到。', '维护分析流水线：解析新版本 Solidity，修 AST 或中间表示的兼容问题。', '和审计员一起复盘一次漏报，把它补进评测集。'],
      not: '不按项目给客户交审计报告，那是审计师；不做链上实时监控，那是 <a href="#m25-4">M25.4</a> 的检测工程。和普通 AI 应用工程师的区别：要懂漏洞，能判断工具报的是不是真问题。',
      duties: [
        ['CertiK：从被攻击的代码里总结特征，开发和维护特征代码分析工具；熟悉语法、语义和污点分析', '把一次攻击抽象成检测规则（例如“外部调用后才更新余额”），在历史合约上回放统计命中', '让你为重入或价格操纵设计一条静态检测规则，再说它会在哪里误报', '一个自写的 Slither 检测器或 Semgrep 规则，附在真实合约上的命中和误报统计'],
        ['Bybit、匿名 AI 安全公司：用大模型和 Agent 自动检测合约漏洞，分析攻击事件改进审计流程', '搭“读代码、提疑点、写 PoC 验证”的 Agent 流程；用已知漏洞的合约当评测集', '问怎么证明你的 AI 审计器有效：评测集怎么建、检出率和误报率怎么算、怎么防数据泄漏', '一个公开的 AI 审计 Agent 和评测结果（<a href="#m13-2">M13.2</a>、<a href="#m13-5">M13.5</a>）'],
        ['AuditSmart：设计和改进多 Agent 漏洞检测流水线，接入多个模型，懂评测框架', '把审计拆成多个 Agent（分角色找漏洞、交叉复核），对比不同模型的成本和效果', '给一个误报很多的 AI 审计结果，问你从提示词、检索还是复核环节改', '一份不同模型、不同流程在同一评测集上的对比表'],
        ['CertiK：开发 Solidity 编译器前端（词法、语法、AST、语义分析），对接形式化验证工具', '跟进 Solidity 新版本语法，保证分析工具能解析；给安全研究员提供 AST 和中间表示接口', '编译原理题：问 Solidity 的继承线性化、修饰器展开在 AST 里怎么表示', '编译器或分析工具的开源贡献；一个解析 Solidity 并输出调用图的小工具'],
      ],
      lv: ['初级 / 实习：Bybit 的 AI 审计实习偏好硕博在读，要会 Solidity、EVM 和常见漏洞模式，有 AI 漏洞检测或 CTF 经历加分；面试会让你讲一个自己做的检测脚本。', '资深：CertiK 编译器岗要 3 年以上编译器开发经验，熟悉类型系统和中间表示；AI 方向多考评测体系、大代码库上的上下文管理、和审计团队怎么协作定指标。'],
      must: ['你为“先转账后更新余额”写了一条检测规则，在 1,000 个合约上报了 200 处。你怎么判断规则好不好，怎么降误报？', '怎么建一个 AI 审计器的评测集？为什么不能直接用公开审计报告里的漏洞当测试题？', '静态分析、模糊测试、符号执行、大模型各擅长抓哪类漏洞？如果只能给审计团队上一个工具，你选哪个，为什么？'],
      study: ['m02-10', 'm02-13', 'm13-2', 'm13-5'],
      src: [['CertiK · Blockchain Security Expert - Anti Defect Track', 'https://jobs.lever.co/certik/c4ddca58-1476-438a-8eb3-8d3e05eae19a', '2026-12'], ['CertiK · Solidity Compiler Frontend Engineer', 'https://jobs.lever.co/certik/93ff3247-b56b-40a1-a4a1-daa0456663bf', '2026-12'], ['Bybit · Smart Contract Security Audit Intern (AI Audit)', 'https://jobs.dragonfly.xyz/companies/bybit/jobs/92968630-smart-contract-security-audit-intern-ai-audit', '2026-09'], ['Confidential · AI Blockchain Security Engineer', 'https://web3.career/ai-blockchain-security-engineer-confidential/150423', '2026-06'], ['AuditSmart · AI/ML Engineer, LLM Security Applications', 'https://www.auditsmart.org/careers', '2026-12']] },
  ],
  rounds: [
    ['投递与申请挑战', '在线申请；部分公司要求先解一道链上小题再投递，不限时', '基本的 EVM 和 Foundry 动手能力；简历上的公开记录', '没有任何公开记录，也没做申请挑战；简历只写“熟悉各类漏洞”'],
    ['初筛电话', '视频 30 分钟，招聘方或团队负责人', '动机、背景、能投入的时间、远程协作、英文沟通', '说不清为什么做审计；讲不出一个自己找到过的漏洞'],
    ['审计作业（take-home）', '一段几百行的合约，常见 2 小时到几天；交付报告加 PoC。有的公司允许用已有作品代替', '能不能找到高危问题、定级是否合理、PoC 能不能跑、报告是否清楚', '只找到 Gas 优化和低危问题；PoC 没有断言；同一个根因拆成多条凑数'],
    ['技术终面', '1.5–2 小时，2–3 名研究员加负责人；先讲你的作业，再现场读代码、深挖', '为什么这样定级、漏掉的问题为什么漏、DeFi 机制、EVM 细节、工具能证明什么', '被问到漏报时找借口；把工具输出当结论；讲不清攻击的前提条件'],
    ['负责人面 / 合同与 offer', '30–45 分钟', '工作方式（全职还是按审计周计费的合同）、出差和时区、利益冲突与保密', '在审计期间想同时参加同一项目的竞赛或赏金；对保密条款不以为然'],
  ],
  roundsNote: '<p>审计公司普遍不考算法题，核心是“给你一段代码，看你能找出什么”。Trail of Bits 公开过自己的流程：30 分钟初筛、约 2 小时的技术作业（可用已有作品代替）、约 2 小时的终面（先讲作业），5 个工作日内给结果；这是 2022 年的文章，细节可能已变。OtterSec 的招聘页要求先在测试网上解一道链上题再投递。OpenZeppelin 2026 年的 JD 把“AI 是主要协作者”写进了职责。</p><p>竞赛是转行者最常见的入口，但 2026 年平台格局变化很大：Code4rena 在 2026 年 5 月宣布停止运营，赏金客户和研究员由 Immunefi 接手；Sherlock 在 2026 年 8 月推出 Audit Engine，把大模型、AI 审计器和人类研究员放进同一次审查；Cantina 的竞赛按声誉分开放资格。国内团队（慢雾、BlockSec、Beosin 等）没有可靠的公开面经，常见做法同样是代码审计题加项目深挖。以上流程以招聘方当时告知为准。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '漏洞地图：重入、权限与初始化、精度与舍入、外部调用；手写安全的 withdraw，做完 Ethernaut 中与这些相关的关卡', ['m02-8', 'm02-3']],
      ['第 3–4 天', '预言机与闪电贷、签名重放、代理升级；写本篇第 7 题的 fork PoC，固定区块号、带断言', ['m02-9', 'm02-11', 'm04-11']],
      ['第 5–7 天', 'DeFi 机制：AMM、借贷清算、ERC-4626 金库；每种协议列 5 个“钱从哪里能被拿走”的点', ['m05-2', 'm05-3', 'm05-5']],
      ['第 8–10 天', '审计方法：威胁模型、Slither、不变量测试；限时做本篇两道实操题，按评分点自评', ['m02-10', 'm16-4']],
      ['第 11–12 天', '读 3 份公开审计报告和 2 份事故复盘（2025 年 Balancer、Cetus），照着格式写 1 条完整的发现', ['m02-10', 'm02-12']],
      ['第 13–14 天', '刷本篇 20 题，对着模拟面试出声练两遍；想继续深挖，配合姊妹篇 <a href="https://claude.ai/artifact/AuMf2iv5HSYVzvQiBEE6pA" target="_blank" rel="noopener noreferrer">《Web3 安全手册》</a>', ['m16-5']],
    ],
    w4: [
      ['第 1 周', '补 Solidity 与 EVM，建立漏洞地图；Ethernaut 通关。产出：一个“漏洞类型 → 最小复现合约 → 修复”的仓库', ['m02-1', 'm02-3', 'm02-5', 'm02-8', 'm02-9']],
      ['第 2 周', 'DeFi 机制与攻击：AMM、借贷、金库、预言机、MEV、DEX 安全；Damn Vulnerable DeFi 做一半', ['m05-2', 'm05-3', 'm05-5', 'm04-11', 'm04-7', 'm10-6']],
      ['第 3 周', '审计方法与底层：威胁模型、工具链、升级、内联汇编；完整审一遍 M16 毕业项目的金库，交一份报告', ['m02-10', 'm02-11', 'm02-13', 'm16-2', 'm16-4']],
      ['第 4 周', '参加一场公开竞赛，或拿一场已结束的竞赛限时自审再对答案；整理作品集，刷题加两轮模拟面试。深入资料见 <a href="https://claude.ai/artifact/AuMf2iv5HSYVzvQiBEE6pA" target="_blank" rel="noopener noreferrer">《Web3 安全手册》</a>', ['m02-12', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 常见漏洞与修复 ---------- */
    { sub: '常见漏洞与修复', q: '手写一个安全的 withdraw：用户取回自己存入的 ETH。', lv: '初', type: '手写代码',
      pts: ['检查：<code>uint256 amt = balances[msg.sender]; if (amt == 0) revert NothingToWithdraw();</code>，用自定义错误，比字符串省 Gas。', '生效：先 <code>balances[msg.sender] = 0;</code>，再转账（CEI 顺序）。', '交互：<code>(bool ok, ) = payable(msg.sender).call{value: amt}(""); if (!ok) revert TransferFailed();</code>，必须检查返回值。', '函数加 <code>nonReentrant</code>；记账用内部变量，不用 <code>address(this).balance</code> 做严格相等判断（别人能强行给合约塞 ETH）。'],
      fu: ['为什么不用 <code>transfer</code>？', '对一个没有代码的地址做底层 call 会返回什么？（返回成功。）'],
      trap: '用 <code>transfer</code> 并认为它“只给 2,300 Gas 所以最安全”。多签和合约钱包会收不到钱；2019 年 EIP-1884 调高 SLOAD 价格后，原本够用的 2,300 Gas 也可能不够。', ref: ['m02-3', 'm02-8'] },
    { sub: '常见漏洞与修复', q: '“链下签名、链上执行”的功能（领取凭证、permit 等），如果签名消息里缺了 nonce、chainId、合约地址或截止时间，分别会被怎样利用？', lv: '初', type: '八股',
      pts: ['缺 nonce：同一个签名在同一合约里能反复提交，一张“领 100 个代币”的凭证被领很多次。修复：每个签名者维护递增 nonce，执行后 +1（OpenZeppelin <code>Nonces</code>）。', '缺 chainId：同一套合约部署在多条链上（或硬分叉出两条链），在 A 链签的消息拿到 B 链也有效。修复：EIP-712 域分隔符带 chainId，链 ID 变化时重新计算。', '缺合约地址（verifyingContract）：同一套代码部署两次，给旧合约签的消息能在新合约上执行。修复：域分隔符包含合约地址。', '缺截止时间（deadline）：签名永远有效，用户早已忘记的旧签名多年后还能被提交。修复：消息里带 deadline，合约检查 <code>block.timestamp &lt;= deadline</code>。', '还要防签名可塑性：直接用 <code>ecrecover</code> 时，翻转 s 能得到第二个有效签名。用 OpenZeppelin <code>ECDSA.recover</code>，并用 nonce 而不是签名本身的哈希来标记“已使用”。'],
      fu: ['为什么不能用“签名的哈希”记录哪些签名已经用过？（可塑性让同一条消息有两个合法签名。）', '用户签了 permit 后想作废，能怎么做？（签名撤销不了，只能等过期，或发链上交易消耗掉它的 nonce。）'],
      trap: '以为用了 EIP-712 就自动防重放。EIP-712 只规定结构化数据怎么哈希和展示；nonce 和 deadline 要你自己写进结构体，并在合约里检查。', ref: ['m02-9', 'm03-6'] },
    { sub: '常见漏洞与修复', q: '协议声称“支持任意 ERC-20”。审计时你会拿哪些“奇怪的代币”去测？各会弄坏什么？', lv: '初', type: '八股',
      pts: ['不返回 bool 或失败时返回 false：USDT 的 <code>transfer</code> 没有返回值，写 <code>require(token.transfer(...))</code> 会直接 revert；有的代币失败返回 false，忽略返回值就会“没收到钱却记了账”。修复：用 SafeERC20。', '转账收费和 rebase 代币：实际到账少于 amount，或余额自己变化。按 amount 记账，最后取款的人会取不出。修复：按转账前后的余额差记账，或在文档里明确不支持。', '带回调的代币（ERC-777、ERC-1363）：转账中途把控制权交给对方，等于多了一个重入入口。', '小数位不是 18：USDC、USDT 是 6 位，WBTC 是 8 位；把 6 位当 18 位算，价值差 10^12 倍。', '黑名单与可暂停：USDC、USDT 能冻结地址。一个循环给多个地址转账的函数，只要其中一个被冻结，整笔都会 revert。修复：改成用户自己领取（pull 模式）。审计报告要把“支持哪些代币”写进信任假设。'],
      fu: ['清算函数里要给借款人退回剩余抵押品，借款人的地址被 USDC 冻结了，会发生什么？（清算整笔 revert，坏账越积越多。）', 'USDT 改授权为什么要先清零？（它的 approve 要求原授权为 0 或新值为 0，防止授权竞态。）'],
      trap: '只用标准 ERC-20 的 mock 跑测试就宣称兼容。审计时要专门写一个收费代币、一个不返回值的代币、一个带回调的代币去跑同一套测试。', ref: ['m02-5', 'm10-6'] },
    { sub: '常见漏洞与修复', q: '除了单函数重入，还有跨函数重入和只读重入。它们分别怎么发生？各自怎么防？', lv: '中', type: '八股',
      pts: ['共同根源：外部调用（转 ETH、ERC-777 钩子、<code>onERC721Received</code> 回调）发生时，合约状态处于“一半新、一半旧”的中间态，控制权交给了对方。', '跨函数重入：withdraw 先转账、后清零余额；攻击合约在回调里调用同一合约的 <code>transfer</code>，把还没清零的余额转给同伙。withdraw 有锁、transfer 没锁，锁就失效。', '防跨函数重入：所有读写同一状态的外部函数都遵守 CEI；OpenZeppelin 的 <code>nonReentrant</code> 是合约级的一把锁，要加在所有相关函数上，而不是只加在 withdraw 上。', '只读重入：池子 A 移除流动性时先转出资产、再更新份额，回调期间协议 B 调用 A 的 view 函数（例如 Curve 池的 <code>get_virtual_price</code>）读到错误价格，并按它放贷或清算。A 自己不亏，亏的是 B。2023 年 2 月 dForce 因此损失约 360 万美元。', '防只读重入：读取方 B 在读价格前检查 A 是否处于锁定状态；被读方 A 可以让 view 函数在锁定时 revert。'],
      fu: ['“我只是转了一个 NFT”为什么也可能被重入？', 'Solidity 0.8 的溢出检查能不能挡住重入？（单函数场景有时会“碰巧”下溢回滚，跨函数和只读重入照样成立。）'],
      trap: '认为“加了 nonReentrant 就不会被重入”。锁只保护本合约里带修饰器的函数；只读重入的受害者是读取你状态的其他协议，要靠被读方暴露锁状态、读取方主动检查。', ref: 'm02-8' },
    { sub: '常见漏洞与修复', q: '访问控制和初始化有哪些常见漏洞？举一个真实事故。', lv: '中', type: '八股',
      pts: ['关键函数漏写权限修饰器；或者权限过大，一个 owner 能改所有参数、转走资金。', '初始化函数没有 initializer 保护，可以被重复调用；或者部署和初始化分成两笔交易，被别人抢先初始化。部署脚本要在同一笔交易里部署代理并调用 initialize。', '真实事故：2017 年 7 月 Parity 多签钱包的初始化函数可被重复调用，约 15.3 万 ETH 被盗；同年 11 月有人初始化了 Parity 的库合约并让它自毁，约 51 万 ETH 被永久冻结。', '防护：实现合约的构造函数调用 <code>_disableInitializers()</code>；角色拆分，参数设硬上限；管理员交给多签加时间锁。', '审计做法：用 Slither 的权限视图（如 <code>vars-and-auth</code> 打印器）列出每个改状态的外部函数和它的权限检查，逐行核对“谁能调、能改什么”。'],
      fu: ['怎样用测试证明实现合约不能被初始化？（直接对实现合约地址调 initialize，断言 revert。）', '“管理员可以把费率设成 100%”算不算漏洞？（看协议声明的信任假设；没有上限和时间锁，至少要作为中心化风险写进报告。）'],
      trap: '只检查业务函数的权限，忘了 initialize、升级函数和救援函数（rescue / recover）也是权限入口。', ref: ['m02-8', 'm02-9', 'm02-11'] },
    { sub: '常见漏洞与修复', q: '金库和借贷协议里，每一次除法应该向谁舍入？举一个舍入方向写反、能被利用的例子。', lv: '中', type: '八股',
      pts: ['原则：误差永远对协议和其他存款人有利，也就是对当前操作的用户“少给、多收”。', 'ERC-4626：deposit 算份额向下取整；mint 算要付的资产向上取整；withdraw 算要烧掉的份额向上取整；redeem 算给出的资产向下取整。借贷：债务向上取整，抵押品价值向下取整。', '算一算（示例）：一个几乎空的金库被捐赠后，totalAssets = 10,000 USDC（10^10 个最小单位），totalShares = 1。如果 withdraw 算要烧的份额时向下取整，取 9,999 USDC 只需烧 9,999×10^6 ÷ 10^10 = 0.9999 → 0 份额，攻击者一个份额都不烧就把钱取走。向上取整则要烧 1 份额。', '真实事故：2023 年 11 月 KyberSwap Elastic 的兑换计算取整有误，流动性被重复计算，约 4,800 万美元被盗；2025 年 11 月 Balancer V2 可组合稳定池的缩放函数舍入不一致，攻击者在低流动性下用大量小额兑换放大误差，各方统计的损失在 1 亿到 1.28 亿美元之间。', '审计方法：标出每一处除法，问“向上还是向下、谁受益”；用 <code>Math.mulDiv(a, b, c, Math.Rounding.Ceil)</code> 写明方向；模糊测试 1 wei 和边界值，并写“存入再立刻取出不能多拿”的不变量。'],
      fu: ['为什么奖励公式写成 <code>(userStake / totalStake) * pool</code> 会让用户拿到 0？', '“误差最多 1 wei”的问题，什么情况下会变成高危？（份额价格被抬高后，或者能在一笔交易里重复成千上万次时。）'],
      trap: '认为舍入误差“最多 1 wei，可以忽略”。Balancer 2025 年的事故正是把 1 wei 级的误差在一笔批量兑换里重复放大。', ref: ['m02-8', 'm05-5', 'm10-6'] },
    /* ---------- DeFi 协议攻击 ---------- */
    { sub: 'DeFi 协议攻击', q: '新上线的 ERC-4626 金库，第一个真实用户存入 10,000 USDC 后拿到 0 份额，资金被别人取走。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['查交易顺序：攻击者在空金库里先存 1 个最小单位拿到 1 份额，再直接向金库转账“捐赠”大量 USDC，把每份额价格抬得极高，受害者的份额被向下取整成 0。', '修复：用 OpenZeppelin ERC4626 的虚拟份额，换算公式 <code>assets × (totalSupply + 10^offset) / (totalAssets + 1)</code>。', '算一算（示例，按 M16.2 的数字）：攻击者存 1 再捐 10,000 USDC，受害者存 10,000 USDC。朴素公式下受害者损失 100%；offset = 6 时受害者只损失约 0.0025 USDC，攻击者反而亏掉约 5,000 USDC。', '部署时在同一笔交易或同一区块里存入种子资金，不留空窗期。', '告诉集成方：不要把这个金库的份额价格直接当预言机。2025 年 6 月 Resupply 就是读了一个新建、流动性很低的 ERC-4626 金库的兑换率，被捐赠操纵后借走约 960 万美元。'],
      fu: ['用了虚拟份额，为什么别的协议用你的份额价格仍然危险？', '审计报告里这条定什么级？（影响是存款被盗，可能性取决于部署方式：没有种子资金就是 High。）'],
      trap: '以为“用了 OpenZeppelin 的 ERC4626 就不用管通胀攻击”。虚拟份额只保护你的存款人，不保护拿你的份额价格做估值的协议。', ref: ['m16-2', 'm05-5'] },
    { sub: 'DeFi 协议攻击', q: '某借贷协议用一个 DEX 池子的即时价格给抵押品估值。讲出闪电贷价格操纵的攻击步骤，并用 Foundry fork 测试写出 PoC 的骨架。', lv: '高', type: '手写代码',
      pts: ['攻击步骤：① 闪电贷借入大额稳定币；② 在被读价的池子里买入抵押币，把即时价格推高；③ 按被推高的价格抵押、借出远超真实价值的资产；④ 反向卖出让池价复原，归还闪电贷和手续费。差额留给协议，成为坏账。', '算一算（示例）：池子 1,000 ETH / 3,000,000 USDC，价格 3,000。推到 6,000 约需投入 1,242,641 USDC，换出约 292.9 ETH。按 6,000 估值这些 ETH 约值 175.7 万美元，按市场价只值约 87.9 万美元。', 'fork 环境：测试里调用 <code>vm.createSelectFork(vm.envString("ETH_RPC_URL"), 区块号)</code>，固定在攻击可行的那个区块，保证每次运行结果一致；用接口直接调用链上真实的池子和借贷合约。', '资金：先用 forge-std 的 <code>deal(address(usdc), address(this), 1_250_000e6)</code> 模拟借来的钱，跑通获利路径；再换成真实闪电贷，例如在 Aave V3 的回调 <code>executeOperation</code> 里执行 ②③④。', '断言：记下攻击前后测试合约的余额，<code>assertGt(balanceAfter, balanceBefore)</code>，并断言协议出现坏账。修复后（换成 Chainlink 或足够长的 TWAP）同一个测试应该失败。'],
      fu: ['为什么一定要固定 fork 的区块号？', '改用 TWAP 就一定安全吗？（浅池子和长尾资产仍可能被跨多个区块持续操纵。）'],
      trap: 'PoC 只打印日志、没有断言，或者不固定区块号。报告里的 PoC 要一条命令就能复现，并用断言证明“攻击者获利、协议受损”。', ref: ['m02-9', 'm04-11'] },
    { sub: 'DeFi 协议攻击', q: '审计一个借贷协议的清算模块，你重点检查哪些地方？', lv: '高', type: '八股',
      pts: ['预言机：Chainlink 的 <code>updatedAt</code> 是否检查过期、<code>answer &gt; 0</code>、不同喂价的小数位换算；部署在 L2 上时，检查排序器（Sequencer）是否在线，恢复后是否有宽限期。', '健康因子与舍入：债务向上取整、抵押向下取整；写一条不变量“清算之后借款人的健康因子不能变差”。', '激励与坏账：抵押价值跌到低于“债务 ×（1 + 清算奖励）”时，清算无利可图，坏账留在协议里；小仓位的清算收益覆盖不了 Gas，也没人清。要看协议怎么核销坏账、有没有最小仓位。', '能不能被阻止清算：借款人让清算 revert（被冻结的代币地址、回调里 revert、抢先小额还款让清算数量超过剩余债务），或者把仓位拆成大量小仓位。', '暂停的不对称：暂停期间不能还款却能被清算，用户会被冤枉清算。还款不应被暂停；恢复清算前要给宽限期。'],
      fu: ['预言机价格比市场慢一个心跳周期（例如 1 小时），会被怎样利用？', '清算人能不能自己清算自己获利？什么条件下可以？'],
      trap: '只读 <code>liquidate</code> 函数本身。清算出问题，根因常在预言机适配、暂停开关和舍入，它们分散在别的合约里。', ref: ['m05-3', 'm04-11'] },
    /* ---------- 升级、底层与数学库 ---------- */
    { sub: '升级、底层与数学库', q: '你在审一次 V1 到 V2 的升级。客户说测试网升级后，一些用户的余额变成很奇怪的大数，owner 也变了。你怎么查、报告里怎么写、要求他们加什么防线？', lv: '高', type: '场景排障',
      pts: ['定位：用 <code>forge inspect &lt;合约&gt; storage-layout</code> 导出 V1 和 V2 的槽位对比。常见原因是在旧变量中间插入新变量、改了继承顺序、改了类型宽度，或者没有相应缩小 __gap。', '确认影响：错位后旧槽的数据被新变量按新类型解读，所以余额变大数、owner 变成别的值。要在 fork 主网上执行一次升级，列出所有被错读的变量，说明主网升级会造成什么后果。', '修复建议：恢复 V1 的布局，新变量只能追加在末尾，或改用 ERC-7201 命名空间存储；如果已经在主网错写，要用事件和历史状态重算，再通过受时间锁约束的迁移函数修正。', '防线：CI 自动比对布局（forge inspect 或 OpenZeppelin Upgrades 插件）；升级前在 fork 上执行并断言关键状态（owner、总量、抽样用户余额）不变。', '升级权限：升级走多签加时间锁，并监控时间锁的排队事件，给社区和自己留出检查窗口。报告里把“缺少布局检查”作为流程问题单列。'],
      fu: ['__gap 数组是做什么的？用了 ERC-7201 还需要它吗？', '如果这次升级已经在主网执行，第一步做什么？（先暂停，阻止在错位的布局上继续写入。）'],
      trap: '只靠人工肉眼对比布局。继承顺序和打包槽位的变化很容易漏看，必须用工具在 CI 里自动比对。', ref: ['m02-11', 'm02-9'] },
    { sub: '升级、底层与数学库', q: '代码里有一段 Yul 内联汇编（assembly），你审计时重点看什么？遇到没开源的合约怎么办？', lv: '中', type: '八股',
      pts: ['assembly 绕开了 Solidity 的保护：没有溢出检查、没有数组越界检查、不清理高位脏数据，这些要你逐一确认。', '内存：是否从空闲内存指针 <code>0x40</code> 取地址并在用完后更新；有没有覆盖别处正在使用的内存；标了 <code>memory-safe</code> 的块是否真的安全。', '调用：<code>call</code> 的返回值是否检查；对没有代码的地址 call 会成功，是否检查了 <code>extcodesize</code> 或 returndata 长度；<code>delegatecall</code> 的目标地址能不能被外部控制。', '存储：直接 <code>sstore</code> 的槽位会不会和普通变量冲突；代理槽是否按 EIP-1967 的公式计算。', '没开源的合约：用反编译工具结合交易 trace 还原函数选择器和存储布局；报告里写明“基于反编译，结论置信度有限”。'],
      fu: ['为什么一个“只为省 Gas”的 assembly 块常常不值得？', '<code>returndatacopy</code> 时长度没检查，会出什么问题？'],
      trap: '把 assembly 当成“写法不同而已”，套用 Solidity 的安全假设去读。', ref: 'm02-13' },
    { sub: '升级、底层与数学库', q: '2025 年 5 月 Sui 上的 Cetus 被盗约 2.23 亿美元，根因是一个数学库里的溢出检查写错了。审计这类自制定点数学库时，你怎么做？', lv: '中', type: '八股',
      pts: ['事故要点：开源库 integer-mate 里的 <code>checked_shlw</code> 应该在左移 64 位前判断是否溢出，但比较用的常量写错，检查形同虚设。攻击者在流动性计算里用极少的代币铸出巨额流动性。Move 的算术溢出会中止交易，但左移不检查，所以全靠这个手写函数。', '第一步：给每个函数写下输入范围和输出范围的前置条件，逐个核对边界：0、1、最大值、2 的幂附近。', '第二步：差分测试。用高精度参考实现（如 Python 大整数）对同样的随机输入比对结果，再用模糊测试专打边界。', '第三步：关键函数做符号执行或形式化验证（Halmos、Certora、Move Prover），证明“对所有输入都不溢出、不回绕”。', '范围：依赖库算不算审计范围要白纸黑字写清。Cetus 的问题在外部开源库里；Balancer 2025 年事故里的 Stable Math 库，在 2022 年的一次审计中也被明确排除在范围外。'],
      fu: ['用 Rust 写的 Solana 程序，release 构建里整数溢出默认会怎样？（默认回绕不报错，要在 Cargo.toml 打开 <code>overflow-checks</code> 或用 <code>checked_*</code> 函数。）', 'Solidity 0.8 里 <code>unchecked</code> 块和位移运算要怎么审？'],
      trap: '看到语言自带溢出检查就跳过数学库。位移、类型转换、<code>unchecked</code> 块和手写的“检查函数”都不受保护。', ref: ['m06-9', 'm02-8'] },
    /* ---------- 审计方法与报告 ---------- */
    { sub: '审计方法与报告', q: '找出下面这个可升级金库里的问题，并给出修复：<br><code>contract Vault is UUPSUpgradeable {</code><br><code>  address public owner; uint256 public fee;</code><br><code>  function initialize(address _owner) external { owner = _owner; }</code><br><code>  function setFee(uint256 bps) external { require(tx.origin == owner); fee = bps; }</code><br><code>  function _authorizeUpgrade(address) internal override {}</code><br><code>}</code>', lv: '初', type: '手写代码',
      pts: ['<code>initialize</code> 没有 <code>initializer</code> 修饰器：任何人都能再调一次，把 owner 改成自己。修复：继承 Initializable 并加 <code>initializer</code>；部署脚本在同一笔交易里部署代理并初始化。', '<code>_authorizeUpgrade</code> 是空函数：UUPS 靠它检查升级权限，留空等于任何人都能调用 <code>upgradeToAndCall</code> 换成恶意实现，这是最严重的一条。修复：加 <code>onlyOwner</code>，owner 交给多签加时间锁。', '<code>tx.origin == owner</code>：owner 只要被诱导调用任意一个恶意合约，那个合约就能借 owner 的 tx.origin 调用 setFee。修复：用 <code>msg.sender</code>（OwnableUpgradeable 的 <code>onlyOwner</code>）。', '<code>setFee</code> 没有上限：owner 能把费率设为 100%。修复：<code>require(bps &lt;= MAX_FEE_BPS)</code>，改参数时发事件、走时间锁。', '实现合约没锁死：构造函数里调用 <code>_disableInitializers()</code>。用 Foundry 测试证明：第二次 initialize、直接初始化实现合约、非 owner 升级，都必须 revert。'],
      fu: ['这几条分别定什么严重度？', '如果你发现链上已经部署的代理还没被初始化，报告和披露要怎么处理？'],
      trap: '找到 initialize 一处就停。UUPS 的 <code>_authorizeUpgrade</code> 留空同样是“任何人都能接管”，而且比改费率严重得多；审计要把初始化、升级、改参数、救援这些权限入口逐个过一遍。', ref: ['m02-8', 'm02-9', 'm02-11'] },
    { sub: '审计方法与报告', q: '审计报告里漏洞的严重度怎么评？一条好的漏洞报告应该包含哪些部分？', lv: '初', type: '八股',
      pts: ['按影响 × 可能性：影响看资金后果（被盗或永久冻结为高，部分损失或临时冻结为中，功能异常为低）；可能性看触发条件（任何人随时可触发为高，需要特定条件为中，需要特权或极端条件为低）。', '常用矩阵：高影响 × 高可能性 = Critical，高 × 中 = High，高 × 低 = Medium；各家措辞不同。漏洞赏金平台 Immunefi 的 v2.3 分级只按影响：直接盗取用户资金、永久冻结资金属于 Critical，临时冻结资金属于 High。', '一条报告的结构：标题（一句话说清谁能对什么做什么）、严重度和定级理由、代码位置（文件、函数、commit）、根因描述、影响（能偷多少、谁受损）、复现步骤（最好附 Foundry PoC）、修复建议。', '写法：先结论后细节；PoC 一条命令能跑通；修复建议给出具体代码改动，并说明修复后要补的测试。', '修复后针对修复 commit 复审，报告注明最终审阅的 commit 和每条问题的状态（已修复、部分修复、接受风险）。'],
      fu: ['“管理员可以把费率设为 100%”该定几级？（取决于协议声明的信任假设，报告里要写清定级理由。）', '项目方不同意你的定级，你怎么沟通？'],
      trap: '只看影响定级，“能偷钱就是 Critical”。需要特权角色作恶或极端市场条件才能触发的问题，可能性低，通常要降级；反过来，任何人随时能触发的中等损失也可能是 High。', ref: 'm02-10' },
    { sub: '审计方法与报告', q: '什么是不变量测试？给一个 ERC-4626 金库写出 4 条不变量，并说明 handler 为什么要限制输入范围。', lv: '中', type: '八股',
      pts: ['不变量是“无论用户以什么顺序调用什么函数，都必须成立”的性质。Foundry 的不变量测试随机生成调用序列，每一步后检查这些性质。', '金库的 4 条示例：① <code>totalSupply == 各用户份额之和</code>；② 金库实际持有的资产 ≥ <code>totalAssets()</code> 承诺的数额；③ 存入后立刻全部赎回，拿回的资产不超过存入的；④ <code>convertToShares</code> 和 <code>previewDeposit</code> 的结果一致，舍入方向都对协议有利。', 'handler 是包在被测合约外面的一层：替随机生成的参数做 <code>bound</code>，选定调用者、先 mint 再 approve。不加 handler，绝大多数随机调用直接 revert，测试等于没跑。', 'handler 里还可以记录“影子变量”（ghost variable），例如每个用户最多应得多少奖励，用来写“某个人不能多拿”这类针对个人的不变量。', '局限：随机测试是抽样，跑一晚没报错不等于没有漏洞；要配合覆盖率检查，看关键分支有没有被走到。'],
      fu: ['只写“总发放 ≤ 速率 × 时间”，能抓住“新存款人分走过去奖励”的 bug 吗？（不能，总量没变，只是分错了人；要写针对个人的不变量。）', 'Echidna、Medusa 和 Foundry 的不变量测试有什么区别？'],
      trap: '把“每个函数单独测过”当成不变量测试。漏洞常出现在“先 A 后 B 再 A”的调用顺序里，只有随机序列才能找到。', ref: ['m02-10', 'm16-4', 'm05-5'] },
    { sub: '审计方法与报告', q: '你拿到一个协议的代码去审计，完整流程是什么？各类工具分别能证明什么？', lv: '高', type: '八股',
      pts: ['定范围：锁定一个 commit，列出在范围内的合约、外部依赖和信任假设。', '威胁模型：有哪些资产、哪些角色、谁能动钱；写出不变量，例如“合约余额 ≥ 所有用户应得之和”。', '工具：Slither 抓模式化问题、导出权限视图；Foundry、Echidna、Medusa 做模糊和不变量测试，随机找反例；Halmos、Certora 对写下的性质覆盖全部输入。', '人工逐函数审：权限、外部调用和回调、记账与舍入、边界值、与预言机和其他协议的交互。', '定级出报告：按影响 × 可能性分 Critical、High、Medium、Low；修复后针对修复 commit 复审。'],
      fu: ['审计竞赛和私人审计各适合什么阶段？', '形式化验证通过了，能说明什么、不能说明什么？'],
      trap: '把“Slither 没告警”或“模糊测试跑了一晚没出错”当成没有漏洞。静态分析只找已知模式，模糊测试是抽样，形式化验证只证明你写下的规则。', ref: ['m02-10', 'm02-9'] },
    { sub: '审计方法与报告', q: '客户给你 2 名审计员、2 周时间，审一个约 3,000 行的借贷协议（含预言机适配和清算）。你怎么排审计计划、怎么分工、交付什么？', lv: '高', type: '系统设计',
      pts: ['开工前：锁定 commit 和文件清单，问清依赖库是否在范围；拿到文档、部署参数和目标链；书面确认信任假设（管理员是否可信、支持哪些代币）。', '算一算（示例）：10 个工作日 × 2 人 = 20 人日；留 2 人日写报告、2 人日做修复复审，剩 16 人日看 3,000 行，约每人每天 190 行。这个密度只够把资金路径看透，所以要先排优先级。', '第 1–2 天：两人一起通读，写威胁模型（资产、角色、入口、外部依赖）和不变量清单；用 Slither 出继承图、权限视图和外部调用列表。', '分工：按模块切，例如 A 负责存借记账与利率，B 负责清算与预言机；第二周交叉审对方模块，资金进出路径两人都看。维护一张“函数 × 检查项”覆盖表（权限、外部调用、舍入、边界、事件），每天同步疑点。', '交付：初版报告 → 客户修复 → 针对修复 commit 复审 → 终版注明审过的 commit、每条发现的状态，以及“哪些部分覆盖不足”。时间不够时如实写，不假装全覆盖。'],
      fu: ['第 8 天发现一个需要大改架构的 High，审计还剩 2 天，你怎么办？', '客户中途推了一个新 commit，让你“顺便看一下”，怎么回应？'],
      trap: '一上来就从第一个文件逐行读，不建威胁模型也不排优先级。最后报告里全是低危，真正的资金路径没人看透。', ref: ['m02-10', 'm16-2'] },
    { sub: '审计方法与报告', q: '你审过的协议上线一个月后被攻击，损失约 500 万美元。客户在群里问：“你们审过的怎么还会出事？”接下来 24 小时你做什么？', lv: '高', type: '场景排障',
      pts: ['先帮止血：确认攻击是否还在继续，协助客户判断暂停哪些合约、提醒用户撤销哪些授权；需要时联系 SEAL 911 这类白帽应急组织。', '定位：用 Phalcon、Tenderly 这类工具看攻击交易的调用链，还原步骤，找到被利用的函数和根因。', '对照审计范围：链上部署的字节码和你审过的 commit 是否一致；被利用的代码在不在范围内；是不是报告里标过但客户选择不修、或你定了低严重度的问题。', '对客户诚实：确实是漏报，就承认，并写内部复盘（为什么没发现、哪种方法本能发现）；不在范围内，拿出书面范围，但照样全力协助。', '复盘落地：把这类问题加进审计清单和不变量模板。对外声明由客户主导，审计方不抢先公布攻击细节。'],
      fu: ['部署的字节码和审计的 commit 对不上，说明什么？', '什么时候、以什么口径对外发声明？'],
      trap: '第一反应是撇清责任，或者马上发推解释。先帮客户止损，再谈责任；范围之争留到事后看书面材料。', ref: ['m02-12', 'm16-4', 'm02-10'] },
    /* ---------- 竞赛、AI 与职业 ---------- */
    { sub: '竞赛、AI 与职业', q: '审计竞赛、私人审计和漏洞赏金有什么区别？转行的人怎么用它们拿到第一份审计工作？2026 年这条路有什么变化？', lv: '初', type: '八股',
      pts: ['私人审计：客户和审计公司签合同，几名审计员在固定时间内审固定的 commit，交付报告。这是审计公司正式员工的主要工作。', '审计竞赛：项目把代码公开给大量研究员限时审，按严重度和重复度分奖金。例如 Cantina 的规则：High 记 10 分、Medium 记 3 分，同一个问题被 n 人找到时每人分数乘以 0.9^(n−1)，独立发现最值钱。', '漏洞赏金：针对已上线的代码长期开放，按影响定奖金（Immunefi、Cantina 等）；必须遵守规则，不能在主网上真正利用。', '求职：竞赛排名和有效发现是公开、可验证的简历。招聘方看独立发现的 High / Medium 数量和报告质量，不看参赛场次。', '2026 年变化：Code4rena 在 5 月宣布停止运营，赏金客户和研究员由 Immunefi 接手；Sherlock 在 8 月推出 Audit Engine，把 AI 审计器和人类研究员放进同一次审查。竞赛还在，但低质量的 AI 批量提交会被当作垃圾处理，平台更看重独特的高危发现。'],
      fu: ['你的 High 被判成 Medium，怎么申诉？（按平台规则写清影响和前提条件；Cantina 规定无效申诉会被扣 100 美元。）', '审计公司员工能不能同时参加自家客户项目的竞赛？'],
      trap: '把“参加过 20 场竞赛”当成绩，却拿不出一个有效的 High 或 Medium。', ref: 'm02-10' },
    { sub: '竞赛、AI 与职业', q: '2026 年不少审计公司的 JD 写着“AI 是你的主要协作者”。你在审计里怎么用 AI 和静态分析工具？怎么保证误报不进报告？', lv: '中', type: '八股',
      pts: ['用在适合的地方：读陌生代码库时生成调用图和函数摘要；按漏洞清单批量提出疑点；生成测试脚手架和 PoC 初稿；对照历史报告库（如 Solodit）找相似问题。', '每一条疑点都要人工确认：读代码确认路径可达、前提成立，再用 Foundry 测试复现。复现不了的不进报告，或明确标成“待确认”。', '静态分析告警同样要分诊：Slither 报的重入、未检查返回值，逐条判断能不能被利用；误报（如调用的是可信合约、已有锁保护）写明理由后关闭。', '保密：客户代码不能随便贴进公共 AI 服务，只用公司批准的工具和部署方式；审计合同里通常有保密条款。', '衡量效果：记录 AI 提出的疑点有多少被确认，据此调整用法。跨合约的经济攻击和业务逻辑问题，AI 仍然常常漏，要靠人工威胁建模。'],
      fu: ['AI 指出了一个你看不懂的“漏洞”，你怎么处理？', '你自己搭过什么审计辅助工具？准确率怎么样？'],
      trap: '把 AI 或工具的输出直接复制进报告。竞赛平台会把这种提交当垃圾处理（Cantina 的规则明确把低质量和 AI 生成的提交归为 Spam），审计公司会直接质疑你的判断力。', ref: ['m02-10', 'm13-5'] },
  ],
  en: [
    { q: 'For an off-chain signature that gets executed on-chain, like a claim voucher or a permit, what goes wrong if the signed message is missing the nonce, the chainId, the contract address or a deadline?', zh: '“链下签名、链上执行”的功能（领取凭证、permit 等），如果签名消息里缺了 nonce、chainId、合约地址或截止时间，分别会被怎样利用？',
      pts: ['Without a nonce, the same signature can be replayed on the same contract, so one voucher is claimed many times; the fix is a per-signer incrementing nonce.', 'Without the chainId, a message signed for chain A is also valid on chain B where the same contract is deployed; EIP-712 puts the chainId in the domain separator.', 'Without the verifying contract address, a signature meant for an old deployment works on a new one, so the domain separator must include it.', 'Without a deadline, the signature is valid forever; the contract should check that block.timestamp is not past the deadline.', 'I also mention signature malleability: use OpenZeppelin ECDSA.recover and track used nonces, not signature hashes.'],
      fu: 'Why can’t you mark signatures as used by storing the hash of the signature?' },
    { q: 'A new ERC-4626 vault goes live, and the first real user deposits 10,000 USDC but receives zero shares, and the funds get taken by someone else. How do you figure out what happened and fix it?', zh: '新上线的 ERC-4626 金库，第一个真实用户存入 10,000 USDC 后拿到 0 份额，资金被别人取走。你怎么查、怎么修？',
      pts: ['I look at the transaction order: the attacker deposits one wei into the empty vault for one share, then donates a large amount of USDC directly to inflate the share price.', 'The victim’s shares then round down to zero, so the attacker’s single share owns almost all the assets.', 'The fix is virtual shares and assets, like the OpenZeppelin ERC4626 decimals offset, which makes the attack unprofitable.', 'Operationally, seed the vault with an initial deposit in the same transaction or block as deployment, so there is no empty window.', 'I also warn integrators not to use this vault’s share price as an oracle, since donations can still move it.'],
      fu: 'How would you rate the severity of this finding in the report?' },
    { q: 'A client gives you two auditors and two weeks for a roughly 3,000-line lending protocol with oracle adapters and liquidations. How do you plan the audit and what do you deliver?', zh: '客户给你 2 名审计员、2 周时间，审一个约 3,000 行的借贷协议（含预言机适配和清算）。你怎么排审计计划、怎么分工、交付什么？',
      pts: ['Before starting, I freeze the commit and file list, confirm which dependencies are in scope, and get the trust assumptions in writing, like whether admins are trusted and which tokens are supported.', 'Budget: 20 person-days, minus about 2 for the report and 2 for fix review, leaves around 16 for 3,000 lines, so I prioritize the money paths.', 'Days one and two we read together, write a threat model and an invariant list, and use Slither for inheritance, permissions and external calls.', 'Then we split by module, for example accounting and interest rates versus liquidations and oracles, swap modules in week two, and keep a coverage table of functions against checks.', 'Delivery is an initial report, a fix review on the new commit, and a final report that names the audited commit, the status of each finding, and any areas with thin coverage.'],
      fu: 'On day eight you find a High that needs an architecture change, with two days left. What do you do?' },
  ],
  hands: [
    { t: '限时审计：一个质押奖励金库（找漏洞、定级、写 PoC）', time: '60 分钟',
      prompt: `<p>用户质押 <code>stakeToken</code>，按时间线性获得 <code>rewardToken</code>，部署方会预先往合约里存入足够的奖励。请找出所有问题，按严重度排序，至少为最严重的一条写一个 Foundry PoC（带断言），并给出修复。不用管 Gas 优化。</p>${code('solidity', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transfer(address to, uint256 amt) external returns (bool);
    function transferFrom(address from, address to, uint256 amt) external returns (bool);
}

contract RewardVault {
    IERC20 public immutable stakeToken;
    IERC20 public immutable rewardToken;
    address public owner;
    uint256 public rewardRate;   // 每秒发放的奖励
    uint256 public lastUpdate;
    uint256 public accPerShare;  // 每 1 单位质押累计应得奖励 × 1e12
    uint256 public totalStaked;
    mapping(address => uint256) public staked;
    mapping(address => uint256) public debt;

    constructor(IERC20 s, IERC20 r) {
        stakeToken = s;
        rewardToken = r;
        owner = msg.sender;
        lastUpdate = block.timestamp;
    }

    function setRate(uint256 r) external {
        rewardRate = r;
    }

    function _update() internal {
        if (totalStaked > 0) {
            accPerShare += (block.timestamp - lastUpdate) * rewardRate * 1e12 / totalStaked;
        }
        lastUpdate = block.timestamp;
    }

    function deposit(uint256 amt) external {
        stakeToken.transferFrom(msg.sender, address(this), amt);
        staked[msg.sender] += amt;
        totalStaked += amt;
        debt[msg.sender] = staked[msg.sender] * accPerShare / 1e12;
    }

    function withdraw(uint256 amt) external {
        claim();
        staked[msg.sender] -= amt;
        totalStaked -= amt;
        debt[msg.sender] = staked[msg.sender] * accPerShare / 1e12;
        stakeToken.transfer(msg.sender, amt);
    }

    function claim() public {
        _update();
        uint256 pending = staked[msg.sender] * accPerShare / 1e12 - debt[msg.sender];
        debt[msg.sender] = staked[msg.sender] * accPerShare / 1e12;
        rewardToken.transfer(msg.sender, pending);
    }
}
`)}`,
      ans: () => `<p>思路：奖励类合约的核心不变量是“任何人拿到的奖励，不超过他质押期间应得的份额”。每个会改变份额（<code>staked</code>、<code>totalStaked</code>）或速率的函数，都必须先把到当前时刻为止的奖励按旧状态结算。顺着这条线逐个检查 <code>setRate</code>、<code>deposit</code>、<code>withdraw</code>、<code>claim</code>。</p>
<ul><li><strong>[H-1] deposit 不先结算，新存款人能分走存款之前的奖励。</strong>deposit 改了 <code>totalStaked</code> 却没调用 <code>_update()</code>，下一次结算时，整段时间的奖励按“新的”总质押量平摊。攻击者在 Carol 独自质押一天后存入 100 倍的本金，在同一笔交易里取出，就拿走这一天约 99% 的奖励，本金无损。闪电贷能让攻击者不需要自有资金。另外，已有质押的用户追加存款时，<code>debt</code> 被直接覆盖，他之前没领的奖励也会丢失。</li><li><strong>[H-2] setRate 没有权限检查。</strong>任何人都能改速率。设成极大值后，下一次结算要发的奖励超过合约余额，所有人的 <code>claim</code> 和 <code>withdraw</code>（它先调 claim）都 revert，本金被卡住；攻击者也可以先自己质押、调高速率、再领走全部奖励。即使加了权限，改速率前也要先 <code>_update()</code>，否则新速率会追溯到上次结算之后的整段时间。</li><li><strong>[M-1] 不检查 ERC-20 返回值。</strong>如果 stakeToken 失败时返回 false 而不是 revert，<code>transferFrom</code> 失败也会记账，攻击者凭空获得质押额，再取走别人的本金；遇到 USDT 这类不返回值的代币，按当前接口声明的调用会直接 revert。严重度取决于支持哪些代币，要写进信任假设。修复：SafeERC20。</li><li><strong>[L-1] 奖励不足时整体卡死。</strong>合约不检查奖励余额是否覆盖“速率 × 剩余时间”，奖励发完后 claim 和 withdraw 都会 revert。修复：设置奖励期结束时间；或者让 withdraw 在奖励不足时仍能取回本金（提供一个不领奖励的紧急取款函数）。</li><li><strong>[I-1] 精度。</strong><code>1e12</code> 的放大倍数在总质押很大、速率很小时会让每次增量被截断成 0，频繁调用会吃掉奖励。可以改用 1e18 并写明适用范围。</li></ul>
<p>PoC（已在 Foundry 1.5 上实际运行通过：攻击者拿到约 85,544 个奖励，Carol 只拿到约 855 个）：</p>${code('solidity', `
// test/RewardVault.t.sol
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/RewardVault.sol";

contract MockERC20 {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    function mint(address to, uint256 a) external { balanceOf[to] += a; }
    function approve(address s, uint256 a) external returns (bool) { allowance[msg.sender][s] = a; return true; }
    function transfer(address to, uint256 a) external returns (bool) {
        balanceOf[msg.sender] -= a; balanceOf[to] += a; return true;
    }
    function transferFrom(address f, address to, uint256 a) external returns (bool) {
        allowance[f][msg.sender] -= a; balanceOf[f] -= a; balanceOf[to] += a; return true;
    }
}

contract RewardVaultPoC is Test {
    MockERC20 stake;
    MockERC20 reward;
    RewardVault vault;
    address carol = makeAddr("carol");
    address attacker = makeAddr("attacker");

    function setUp() public {
        stake = new MockERC20();
        reward = new MockERC20();
        vault = new RewardVault(IERC20(address(stake)), IERC20(address(reward)));
        vault.setRate(1e18);                        // 每秒 1 个奖励代币
        reward.mint(address(vault), 1_000_000e18);
        stake.mint(carol, 100e18);
        vm.startPrank(carol);
        stake.approve(address(vault), type(uint256).max);
        vault.deposit(100e18);
        vm.stopPrank();
    }

    // [H-1] 新存款人分走存款之前的奖励
    function test_StealPastRewards() public {
        vm.warp(block.timestamp + 1 days);          // 这一天的 86,400 个奖励本应全归 Carol

        stake.mint(attacker, 10_000e18);            // 真实攻击里用闪电贷
        vm.startPrank(attacker);
        stake.approve(address(vault), type(uint256).max);
        vault.deposit(10_000e18);
        vault.withdraw(10_000e18);                  // 同一笔交易里取回本金并领走奖励
        vm.stopPrank();

        vm.prank(carol);
        vault.claim();

        assertEq(stake.balanceOf(attacker), 10_000e18); // 本金无损
        assertGt(reward.balanceOf(attacker), 85_000e18); // 一秒没质押，拿走约 99%
        assertLt(reward.balanceOf(carol), 1_000e18);
    }

    // [H-2] 任何人调高速率，所有人的 claim 和 withdraw 被卡住
    function test_AnyoneSetsRate() public {
        vm.prank(attacker);
        vault.setRate(type(uint128).max);
        vm.warp(block.timestamp + 1);
        vm.prank(carol);
        vm.expectRevert();
        vault.withdraw(100e18);
    }
}
`)}<p>修复的关键几行：改变份额或速率之前先结算，速率只能由 owner 在上限内修改，代币转账统一走安全封装。修复版跑同一个 PoC，攻击者拿到 0，Carol 拿到全部 86,400 个奖励（已运行验证）。</p>${code('solidity', `
function setRate(uint256 r) external {
    if (msg.sender != owner) revert NotOwner();
    if (r > MAX_RATE) revert RateTooHigh();
    _update();                          // 先按旧速率结算到现在
    rewardRate = r;
}

function _harvest(address u) internal {
    _update();
    uint256 pending = staked[u] * accPerShare / 1e12 - debt[u];
    if (pending > 0) rewardToken.safeTransfer(u, pending);
}

function deposit(uint256 amt) external {
    _harvest(msg.sender);               // 改变份额之前先结算
    stakeToken.safeTransferFrom(msg.sender, address(this), amt);
    staked[msg.sender] += amt;
    totalStaked += amt;
    debt[msg.sender] = staked[msg.sender] * accPerShare / 1e12;
}
`)}<p>报告里 H-1 的标题可以写成：“任何人都能通过在结算前存入大额本金，领走存入之前累积的奖励”。一个根因写一条；“追加存款丢失未领奖励”和 H-1 同源，放在同一条里说明，不要拆成两条凑数。</p>`,
      rubric: ['找到 H-1 和 H-2，并能用一句话说清“谁能对什么做什么”；漏掉 H-1 基本不及格。', 'PoC 能一条命令运行、有断言，证明“攻击者获利、受害者受损、攻击者本金无损”。', '定级有理由：说出影响和触发条件；ERC-20 返回值问题能说明“严重度取决于支持哪些代币”。', '修复抓住根因：所有改变份额和速率的入口都先结算，而不是只在 deposit 里补一行。', '报告不凑数：同一根因合并为一条，低危和信息类单独列出。'] },
    { t: '不变量测试：用 Foundry 抓住实操题 1 的奖励 bug', time: '45 分钟',
      prompt: '<p>给实操题 1 的 <code>RewardVault</code> 写 Foundry 不变量测试：写一个 handler，让 3 个用户随机存入、取出、领取，时间随机前进。至少写三条不变量，要求：</p><ul><li>在原版合约上至少有一条不变量失败，能抓住 H-1；</li><li>在修复版合约上全部通过；</li><li>说明为什么“总发放 ≤ 速率 × 时间”这条抓不住 H-1。</li></ul>',
      ans: () => `<p>思路：handler 替随机参数做 <code>bound</code>、固定调用者，并维护一个影子变量 <code>maxEarned</code>：每次时间前进 dt 时，给当时有质押的用户加上 <code>dt × rate</code>，这是他理论上能拿到的上限。不变量“每个人拿到的奖励 ≤ maxEarned”就能抓住“没质押的人分走了奖励”。</p>${code('solidity', `
// test/Invariant.t.sol（节选；MockERC20 同实操题 1）
contract Handler is Test {
    IVault public vault;
    MockERC20 public stake;
    MockERC20 public reward;
    address[] public actors;
    uint256 public start;
    uint256 public rate;
    mapping(address => uint256) public maxEarned; // 影子变量：每人最多应得多少

    constructor(IVault v, MockERC20 s, MockERC20 r, uint256 rate_) {
        vault = v; stake = s; reward = r; rate = rate_; start = block.timestamp;
        for (uint256 i; i < 3; i++) {
            address a = address(uint160(0x1000 + i));
            actors.push(a);
            s.mint(a, 1_000_000e18);
            vm.prank(a);
            s.approve(address(v), type(uint256).max);
        }
    }

    function deposit(uint256 who, uint256 amt) external {
        address a = actors[who % 3];
        amt = bound(amt, 1, stake.balanceOf(a));
        vm.prank(a);
        vault.deposit(amt);
    }

    function withdraw(uint256 who, uint256 amt) external {
        address a = actors[who % 3];
        uint256 s = vault.staked(a);
        if (s == 0) return;
        vm.prank(a);
        vault.withdraw(bound(amt, 1, s));
    }

    function claim(uint256 who) external {
        vm.prank(actors[who % 3]);
        vault.claim();
    }

    function warp(uint256 dt) external {
        dt = bound(dt, 1, 1 days);
        for (uint256 i; i < 3; i++) {
            if (vault.staked(actors[i]) > 0) maxEarned[actors[i]] += dt * rate; // 质押着才可能赚
        }
        vm.warp(block.timestamp + dt);
    }

    function actor(uint256 i) external view returns (address) { return actors[i]; }

    function paid() external view returns (uint256 sum) {
        for (uint256 i; i < 3; i++) sum += reward.balanceOf(actors[i]);
    }

    function sumStaked() external view returns (uint256 sum) {
        for (uint256 i; i < 3; i++) sum += vault.staked(actors[i]);
    }
}

abstract contract VaultInvariants is Test {
    Handler h;
    MockERC20 stake;
    MockERC20 reward;
    IVault vault;

    function _deploy() internal virtual returns (IVault); // 子合约分别部署原版和修复版

    function setUp() public {
        stake = new MockERC20();
        reward = new MockERC20();
        vault = _deploy();
        reward.mint(address(vault), type(uint128).max);
        h = new Handler(vault, stake, reward, 1e18);
        targetContract(address(h));               // 只随机调用 handler
    }

    // 1. 总发放不超过 速率 × 时间
    function invariant_NoOverpay() public view {
        assertLe(h.paid(), (block.timestamp - h.start()) * h.rate());
    }

    // 2. 每个人拿到的不超过他质押期间的上限：抓住 H-1
    function invariant_NoStealing() public view {
        for (uint256 i; i < 3; i++) {
            address a = h.actor(i);
            assertLe(reward.balanceOf(a), h.maxEarned(a));
        }
    }

    // 3. 账面总质押 = 各用户之和 = 合约实际持有
    function invariant_StakeAccounting() public view {
        assertEq(vault.totalStaked(), h.sumStaked());
        assertEq(stake.balanceOf(address(vault)), vault.totalStaked());
    }
}
`)}<p>实际运行结果（Foundry 1.5，每条 256 轮、共 128,000 次调用）：原版合约上 <code>invariant_NoStealing</code> 失败：反例里一个在时间前进时从未质押过的用户（maxEarned 为 0），存入后领到了约 1.34 个奖励；另外两条通过。修复版三条全部通过。</p><p>为什么第 1 条抓不住 H-1：H-1 没有多发奖励，只是把 Carol 应得的部分分给了攻击者，总量仍然等于“速率 × 时间”。总量类的不变量只能抓“多发”，抓不住“发错人”，要用影子变量写针对个人的不变量。这也是面试官最想听到的一点。</p>`,
      rubric: ['handler 用 <code>bound</code> 约束参数、固定调用者，并用 <code>targetContract</code> 只对 handler 做随机调用。', '用影子变量写出针对个人的不变量，并在原版上实际失败、在修复版上通过。', '能解释总量不变量为什么抓不住 H-1：分错人和多发是两类问题。', '说明局限：随机测试是抽样，需要看覆盖率和调整调用深度，不能当作证明。'] },
  ],
  proj: {
    best: [
      ['竞赛或赏金的有效发现列表（Cantina、Sherlock、Immunefi 个人主页）', '你能在别人也在找的代码里独立找到高危问题，这是审计岗最直接的能力证明', ['m02-10']],
      ['一份完整的审计报告：审 M16 毕业项目的金库或一个开源协议，附 PoC 和不变量测试', '你能独立走完“定范围、威胁模型、找问题、定级、写报告、复审”的全流程', ['m16-2', 'm16-4', 'm02-10']],
      ['事故复现仓库：3 起真实事件的 fork PoC（如 2023 年 KyberSwap、2025 年 Resupply、2025 年 Balancer）', '你读得懂真实攻击，能把复盘文章变成可运行的代码', ['m02-9', 'm04-11', 'm05-5']],
      ['审计辅助工具：一个 Slither 自定义检测器，或一个 AI 分诊脚本，附准确率记录', '你跟上了 2026 年 JD 里“自己搭工具、用好 AI”的要求，并且知道怎么验证', ['m02-10', 'm13-5']],
    ],
    resume: '<ul><li>独立参加 6 场公开审计竞赛（Cantina、Sherlock），提交 2 个独立 High、5 个 Medium，其中 1 个 High 为借贷协议清算时舍入方向错误导致的坏账，附 Foundry PoC；最好名次第 4（数字以你自己的真实成绩为准，并附个人主页链接）。</li><li>为一个约 1,200 行的开源收益金库做完整审计：先写威胁模型和 9 条不变量，用 Foundry 不变量测试发现 1 个首存通胀问题和 1 个奖励分配错误；报告公开在 GitHub，作者采纳全部修复，并针对修复 commit 复审。</li></ul>',
    avoid: [
      '只写“熟悉重入、闪电贷等漏洞”，没有一个自己找到或复现过的发现。',
      '把参赛场次当成绩，或者列出无效、重复的提交凑数。',
      '附上的 PoC 跑不起来，或者没有断言只打印日志。',
      '写进简历的漏洞细节违反保密协议，或者把还没修复的问题公开。',
      '列一串工具名（Slither、Echidna、Certora），却说不出用它们找到过什么。',
    ]
  },
  mock: { scene: '技术终面 · 90 分钟 · 审计公司研究团队', turns: [
    ['面', '先讲讲你作业里最严重的那条发现。'],
    ['差', '我找到了一个重入漏洞，还有十几个 Gas 优化，比如可以用 unchecked 和自定义错误。', '没说清谁能利用、拿走什么、需要什么前提，还用 Gas 优化凑数量。面试官会怀疑你没找到真正的高危问题。'],
    ['好', '最严重的是 deposit 改变总质押量之前没有结算奖励。任何人都能在别人独自质押一段时间后，存入大额本金再在同一笔交易里取出，领走这段时间几乎全部奖励，本金无损；配合闪电贷不需要自有资金。我写了 PoC：Carol 质押一天后，攻击者拿走约 85,000 个奖励，Carol 只剩约 855 个。定 High：影响是直接偷走其他用户的收益，任何人随时可触发。', '一句话讲清攻击者、动作和结果，有数字、有 PoC、有定级理由。'],
    ['面', '为什么是 High 而不是 Critical？本金又没丢。'],
    ['好', '我按“影响 × 可能性”评：可能性高，任何人随时能做；影响是用户未领取的收益被盗，不是本金。按这家公司在作业说明里给的标准，收益被盗属于高影响，所以给 High。Immunefi 的 v2.3 分级只看影响，它把“盗取未领取的收益”单独列在 High，和我的结论一致；盗取本金才是 Critical。我会在报告里写清依据。', '知道不同平台定级标准不同，并主动说明依据，而不是背一个结论。'],
    ['面', '这个 bug 你是怎么发现的？'],
    ['差', '我把代码丢给 AI，它提示 deposit 可能有问题。', '不是不能用 AI，但没有讲自己的分析方法，也没说怎么验证 AI 的结论。面试官无法判断你离开工具还能不能找到问题。'],
    ['好', '我先写下这个合约的核心不变量：每个人拿到的奖励，不超过他质押期间应得的份额。然后找所有改 <code>totalStaked</code> 和速率的入口，看它们改之前有没有结算。deposit 和 setRate 都没有。之后我用一个带影子变量的不变量测试确认了它，又写了定向 PoC。我也用 AI 生成了测试脚手架，但结论是测试跑出来的。', '从不变量出发找入口，方法可复用；把 AI 放在辅助位置，用测试验证结论。'],
    ['面', '你的作业漏了一条：不检查 ERC-20 返回值。为什么漏了？'],
    ['差', '那个不重要，现在的代币都会 revert。', '既不承认漏报，判断也不对。USDT 不返回值，有的代币失败返回 false，这在真实协议里造成过损失。'],
    ['好', '我漏了，是因为我默认了标准代币，没把“支持哪些代币”当成一个要确认的假设。这条的严重度取决于协议支持的代币：如果可能接入失败时返回 false 的代币，攻击者能凭空记账再取走别人的本金。以后我会在开工时就把代币假设写进范围确认。', '坦然承认，分析严重度的前提，并给出流程上的改进。'],
    ['面', '客户回复说：“deposit 不结算是故意的，我们只想奖励长期持有者。”你怎么办？'],
    ['好', '我会用 PoC 说明结果恰好相反：在同一笔交易里存入又取出的人拿走了几乎全部奖励，长期持有者反而拿不到。如果他们真想奖励长期持有，可以用锁仓期或按持有时间加权，而不是跳过结算。如果客户坚持不改，报告里保留这一条，状态标成“已知风险”，并写清我们的意见。', '不争吵，用证据说话，给出符合客户意图的替代方案，同时守住报告的独立性。'],
    ['面', '最后一个问题，你对哪类协议最有把握？哪类最没把握？'],
    ['好', '借贷和金库最有把握，我系统复现过清算和份额通胀的事故。最没把握的是 ZK 电路和 Solana 程序，目前只读过资料，还没有提交过有效发现。入职后如果需要，我会先从 Solana 的账户校验类问题补起。', '诚实划出能力边界，并给出具体的补强计划。'],
  ] },
  ask: [
    '一次审计通常配几个人、几周？审计员能不能自己决定在哪部分多花时间？——判断你会不会被排得太满、只能走马观花。',
    '新人入职后多久开始独立负责审计？有没有资深研究员一起审、帮你复核报告？——看有没有带教，这是新人成长最快的路径。',
    '团队现在怎么用 AI？AI 提出的问题由谁来验证，有没有统计过准确率？——了解 JD 里“AI 是主要协作者”具体是什么意思。',
    '客户不同意定级或拒绝修复时，最后由谁拍板？报告会不会因为客户压力删掉发现？——看审计的独立性。',
    '公司对员工参加竞赛和漏洞赏金有什么规定？利益冲突怎么处理？——很多公司限制或禁止，入职前要问清楚。',
    '薪资是固定月薪还是按审计周计费？有没有发现高危的奖金？——审计行业两种模式都有，收入差别很大。',
  ],
  red: [
    '对方要你在自己的电脑上 clone 一个仓库、安装依赖、运行“审计作业”的脚本：这是针对加密从业者的常见木马投放手法。作业只在一次性虚拟机或容器里跑，不在装有钱包的机器上执行。',
    '“试用期先免费审一个真实客户项目”，或者作业是一个正在上线的真实协议：可能是白嫖审计，还可能让你承担漏报责任。',
    '对方暗示报告可以按客户要求删掉高危发现，或者“只出报告不用细看”：审计独立性有问题，出事时署名的是你。',
    '公司公开的审计报告质量很差（只有低危和 Gas 优化），或者审过的项目频繁出事却没有任何复盘：说明内部方法和质量控制有问题。',
    '只付代币、没有合同，或者合同里没有明确的保密和责任条款。',
  ],
  check: [
    '能在 60 分钟内完成本篇实操题 1：找到 H-1 和 H-2，写出带断言的 PoC。',
    '能写出带影子变量的不变量测试，并解释为什么总量不变量抓不住“分错人”。',
    '能讲清跨函数重入和只读重入的发生方式、受害方和防法。',
    '能说出 ERC-4626 四个函数各自的舍入方向，以及首存通胀攻击的修复。',
    '能讲出闪电贷价格操纵的 4 个步骤，并写出 fork PoC 的骨架。',
    '能列出至少 5 种“奇怪的代币”和它们会弄坏什么。',
    '能按“影响 × 可能性”给一条发现定级，并说明 Immunefi 的分级为什么不同。',
    '能给一个 2 周、2 人的审计排出计划，并说出交付物里必须写的内容。',
    '准备好 2 个自己发现或复现过的漏洞，每个都能讲清根因、影响、PoC、修复和定级理由。',
    '能说出 2026 年审计竞赛平台的主要变化，以及你怎么用 AI 又不让误报进报告。',
  ],
  sources: [
    ['OpenZeppelin：Blockchain Security Researcher（2026 年 JD，AI 为主要协作者）', 'https://openzeppelin.com/careers/opening/?gh_jid=4254142003'],
    ['OtterSec：Security Researcher（投递前的链上挑战题）', 'https://osec.io/careers/security-researcher'],
    ['Trail of Bits：The Trail of Bits hiring process（2022）', 'https://blog.trailofbits.com/2022/06/28/the-trail-of-bits-hiring-process/'],
    ['Trail of Bits：Inside EthCC[8]: Becoming a smart contract auditor（2025）', 'https://blog.trailofbits.com/2025/07/23/inside-ethcc8-becoming-a-smart-contract-auditor/'],
    ['Cantina 文档：Competitions（计分、重复、申诉与 Spam 规则）', 'https://docs.cantina.security/researchers/participation/competitions.md'],
    ['The Block：Code4rena 停止运营，Immunefi 接手赏金客户（2026 年 5 月）', 'https://www.theblock.co/post/401179'],
    ['Sherlock：Why We Built Sherlock Audit Engine（2026 年 8 月）', 'https://sherlock.xyz/post/why-we-built-sherlock-audit-engine'],
    ['Trail of Bits：Balancer hack analysis and guidance for the DeFi ecosystem（2025 年 11 月）', 'https://blog.trailofbits.com/2025/11/07/balancer-hack-analysis-and-guidance-for-the-defi-ecosystem/'],
  ]
});
})();
