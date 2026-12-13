/* ---------- M25 Web3 安全（2/5）：M25.2 项目方安全工程师 ---------- */
(() => {
CUR = 'm25-2';
roleGuide({ id: 'm25-2', role: '项目方安全工程师', nav: '项目方安全工程师', title: 'M25.2 项目方安全工程师：面试指导', desc: '帮你准备协议和项目团队内部的安全岗：上线审查、权限与多签运营、集成尽调、前端供应链、监控与应急；15 道高频题',
  jd: [
    ['负责合约上线前的安全审查：架构、升级机制、特权角色、治理、外部依赖（BNY、Mysten Labs 等 2026 年 JD 原话）', '给一份协议设计或一个待合并的 PR，问你上线前要核对什么、哪些问题会卡住发布', '给 <a href="#m16-2">M16.2</a> 收益金库写的威胁模型和上线清单，每一项都能说出“查什么、怎么查、谁签字”'],
    ['设计并维护多签运营流程：签名人选择、门限、密钥管理、签名前核验 calldata 和状态变化（Rain、Jito、Mysten Labs）', '现场给一笔 Safe 交易的参数，问能不能签、你会核对哪几个字段；追问 Bybit、Radiant 为什么合约没漏洞还会丢钱', '本篇实操题 1 的签名前核验脚本，能演示它拦下一笔伪装成转账的 delegatecall'],
    ['搭建链上监控、编写应急手册（runbook）、组织应急演练（tabletop），出事时担任事件指挥', '场景题：告警显示合约在几个区块内被转出大量资金，或者官网用户授权后被盗，问你前 30 分钟做什么', '一份写好的应急手册：分级标准、谁有权暂停、联系人清单、公告模板，外加一次演练记录'],
    ['评审新的协议集成和交易对手（curator、桥、预言机、新抵押资产），维护风险登记册', '系统设计题：协议要接入一个外部金库或一种新抵押资产，设计审查流程和清单', '一份真实协议的集成尽调报告：合约权限、预言机、流动性、桥和管理员能力，附风险评级'],
    ['管理外部审计和漏洞赏金：选审计方、冻结范围、跟踪修复；运营 Immunefi 一类的赏金计划（Mysten Labs、Ondo、Jito 等）', '问审计报告拿回来之后做什么、审计后又改了代码怎么办、赏金奖金怎么定、收到报告怎么判断真假', 'Immunefi、Sherlock、Cantina 上的有效提交（Code4rena 的历史成绩同样算）；或者把审计报告里的每条问题追到修复 commit 的记录'],
    ['应用与供应链安全：前端、CI/CD、依赖、部署凭证、DNS（Uniswap Labs、Mysten Labs、Polymarket 的应用安全岗）', '问 DApp 前端有哪几类攻击入口，每类给一个真实案例和防护', '给自己的 DApp 配好 CSP、SRI、锁版本和产物哈希监控，并能讲清每一条防的是哪个真实事件'],
    ['开发安全工具：静态分析、不变量测试、形式化验证（Certora、Halmos），用大模型辅助审查', '问不变量怎么写、怎么接进 CI；AI 扫出来的结果你怎么验证', '本篇实操题 2：一组 Foundry 不变量测试，加一个能复现首存通胀攻击的模糊测试'],
  ],
  titles: [
    { id: 'protocol', n: '协议安全工程师（合约与上线安全）', en: 'Protocol Security Engineer', alias: ['Smart Contract Security Engineer', 'Blockchain Security Engineer (Smart Contract)', 'Senior Security Engineer, DeFi', '区块链安全工程师（智能合约）', '合约安全工程师'],
      who: '在协议团队内部对每一次合约发布和升级签字放行，产出内部审计、威胁模型、升级与多签流程、不变量测试。',
      week: ['审本周要合并的合约 PR 和一个升级提案，写发现和修法，常常自己提修复。', '跟外部审计方开同步会；把审计、AI 扫描和赏金报来的问题逐条定级、指派、复核修复 commit。', '在分叉主网上模拟下周要签的多签交易和管理员操作，核对 calldata 和状态变化。', '补几条 Foundry 不变量或模糊测试，接进 CI。', '读本周公开的攻击复盘，在自家代码和分叉代码里搜同一种写法。'],
      not: '不按项目接外部审计单，那是审计公司的安全研究员（<a href="#m25-1">M25.1</a>）；不 7×24 盯链上告警和追资金，那是 <a href="#m25-4">M25.4</a>；不审 L1/L2 客户端和 ZK 电路，那是 <a href="#m25-5">M25.5</a>；交易所的合约与热钱包安全看 <a href="#m19-5">M19.5</a>。和“智能合约工程师”最容易混：它写业务合约，你决定能不能上线。',
      duties: [
        ['BNY、Kiln：上线前审查合约架构、升级机制、特权角色、治理和外部依赖；给合约发布签字', '每个版本走一遍清单：代理与初始化、存储布局、角色表、预言机和外部合约地址；写一页放行意见：哪些必须修、哪些可接受', '给一个升级提案或几十行金库代码，限时找问题并排优先级；问你凭什么拒绝一次发布', '本篇实操题 2 的作答；给 <a href="#m16-2">M16.2</a> 金库写的上线清单和放行记录（<a href="#m16-4">M16.4</a>）'],
        ['Rain：负责管理员密钥和角色安全：多签与 Safe 配置、签名仪式、角色分离、时间锁；签名前模拟升级和管理员操作', '维护“谁能升级、暂停、转走什么”的权限表；每笔高风险多签交易先在分叉链上模拟，再解码 calldata 给签名人看', '现场给一笔 Safe 交易参数，问能不能签；追问 Bybit 和 Radiant 的流程缺口', '本篇实操题 1 的签名前核验脚本；一份权限表和签名 SOP（<a href="#m08-4">M08.4</a>、<a href="#m02-12">M02.12</a>）'],
        ['Rain、Kiln：组织外部审计，分拣审计、AI 红队和赏金的发现，定严重度，批准修复', '冻结范围和 commit，写信任假设；审计报告回来逐条追到修复 commit；核对线上字节码就是审过的版本', '问审计后又改了代码怎么办；给一份 30 条的审计报告让你排顺序', '一张“问题 → 修复 commit → 复审结论”的追踪表；Sherlock、Cantina 或 Immunefi 的有效提交'],
        ['Kiln、Rain：设计并运行合约安全测试：不变量、模糊测试、探索性形式化验证（Certora）', '把“总份额等于各户之和”这类性质写成 Foundry 不变量，CI 每次跑；高风险模块试写 Certora 规则', '现场写一个金库的不变量和 handler；问模糊测试找不到的问题有哪些', '一组能复现首存通胀攻击的不变量测试（<a href="#m02-4">M02.4</a>、<a href="#m16-3">M16.3</a>）'],
        ['Mysten Labs：审高 TVL 协议、跨分叉做变体分析、签前复核多签升级载荷、出事后取证', '外部协议出事当天，按根因模式搜自家和生态里的同类代码，写 PoC 确认，再通知对方修', '给一份公开事故复盘，问你会去哪些代码里找同一个洞', '一篇变体分析笔记：根因、搜索方法、命中位置和 PoC（<a href="#m02-10">M02.10</a>）'],
      ],
      lv: ['初级 / 中级（Rain 要 4 年以上合约安全经验）：常见漏洞和代理升级的坑，Foundry 测试，能独立审一个模块并写清可利用性和修法。', '资深（BNY、Kiln 要 5 年以上）：多考放行标准怎么定、和研发意见不一致时怎么拍板、多签和时间锁体系怎么设计、一个人怎么覆盖多条产品线和多条链（EVM、Solana、Move）。'],
      must: ['这次升级只改了一个“小优化”函数，审计方没审过。你放不放行？要补哪些检查，谁签字？', '下周要执行一笔通过治理的升级。从提案到多签执行，你在哪几步各核对什么，怎么证明链上执行的就是审过的代码？', '审计报告里有一条“中危”，研发说修了会推迟上线两周。你怎么判断，怎么跟负责人讲？'],
      study: ['m02-10', 'm02-11', 'm02-12', 'm08-4', 'm16-4'],
      src: [['Rain · Senior Blockchain Security Engineer', 'https://web3.career/senior-blockchain-security-engineer-rain/156304', '2026-11'], ['BNY · Blockchain Security Engineer (Smart Contract)', 'https://web3.career/blockchain-security-engineer-smart-contract-bny/156461', '2026-11'], ['Mysten Labs · Senior Security Engineer, DeFi', 'https://jobs.ashbyhq.com/mystenlabs/cd2d17ec-46a7-4f25-a5fe-aa9c51ff11b1', '2026-09'], ['Kiln · Senior Protocol Security Engineer', 'https://jobs.blueyard.com/companies/kiln/jobs/70564784-senior-protocol-security-engineer', '2026-03'], ['JU.com · 智能合约审计工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/968', '2025-12']] },
    { id: 'prodsec', n: '产品安全工程师（DApp 与供应链）', en: 'Product Security Engineer', alias: ['Application Security Engineer', 'Senior Security Engineer, Product', 'Security Engineer', '应用安全工程师（DEX）', 'AppSec 工程师'],
      who: '守住协议团队“合约之外”的部分：前端、后端、CI/CD、依赖和赏金计划，产出设计评审、代码审查结论、CI 安全护栏和漏洞闭环记录。',
      week: ['参加一两个新功能的设计会，写威胁模型，重点看登录、签名流程、权限和第三方 RPC。', '审高风险合并请求：钱包连接、交易构造、API Key 管理、部署脚本。', '处理赏金和扫描结果：复现、定级、定奖金、跟修复、复测。', '看依赖和 CI：新加的 npm 包、未锁版本的 GitHub Action、构建产物哈希是否和线上一致。', '把一类反复出现的问题写成规则或 AI 审查提示，接进 PR 检查。'],
      not: '不负责合约放行，那是协议安全工程师；不管员工电脑、云账号基线和告警值守，那是云安全和检测响应（<a href="#m19-5">M19.5</a>、<a href="#m25-4">M25.4</a>）；钱包客户端和私钥系统的专项安全看 <a href="#m25-3">M25.3</a>。和交易所应用安全的区别：这里的业务是 DApp、签名流程和链上交互，不是充提和撮合。',
      duties: [
        ['Jito、Ondo：做产品与协议安全评审：威胁建模、安全设计评审、白盒代码审查；重点审认证、会话、加密、钱包和签名流程、RPC 与第三方集成', '在设计阶段指出问题，比上线后写报告便宜；每个新功能给一页威胁模型和必须修的清单', '给一个“用户签名后由后端代下单”的设计，让你找攻击面并排优先级', '一份 DApp 威胁模型：签名请求、RPC、前端托管、后端代签各一节（<a href="#m03-6">M03.6</a>）'],
        ['Mysten Labs、Polymarket：负责软件供应链安全：依赖和 CI/CD 防投毒、GitHub Actions 注入、构建来源与签名；包被劫持时数小时内响应', '锁版本、<code>npm ci --ignore-scripts</code>、固定 Action 的 commit；监控依赖的新版本和维护者变更；出事时查哪些构建用过坏版本', '问 2025 年 9 月 npm 包劫持事件你会怎么查影响面；问 <code>pull_request_target</code> 为什么危险', '给自己的 DApp 配好 CSP、SRI、锁版本和产物哈希监控（<a href="#m03-8">M03.8</a>）'],
        ['Mysten Labs、Ondo、Jito：运营漏洞赏金：定范围、分诊、定严重度和奖金、推动修复；管理外部审计和渗透测试的发现', '每份报告先复现，再按资金影响定级；常见报告类型改成自动检查；外部审计发现进风险登记册', '给一份赏金报告让你判断真假、定级、定奖金；问研究员不同意你的定级怎么办', '赏金平台或 SRC 的有效提交；一张漏洞分级和修复时限表'],
        ['Uniswap Labs、Polymarket：在 CI 接 SAST、SCA、密钥扫描并压误报；用 AI Agent 做第一遍代码审查和变体分析', '调规则让研发愿意看结果；AI 报的每条问题要有可复现 PoC，否则丢掉；建一组已知漏洞样本测召回率', '问 SAST 一次报 300 条怎么排；问你怎么验证 AI 审查没漏报', '一组带种子漏洞的评测集和召回率记录（<a href="#m13-5">M13.5</a>）'],
        ['国内 DEX 团队（应用安全工程师）：主导 SDL，做 Web、API、鉴权、风控绕过测试，建立漏洞分级、修复 SLA 和复测机制', '测 API Key 越权、限频绕过、返佣和积分滥用；每个高危问题跟到复测关闭', '现场给一个下单或提现接口，问越权和业务滥用怎么测', '一份脱敏的业务逻辑测试报告（<a href="#m03-11">M03.11</a> 的 DEX 前端可作练习对象）'],
      ],
      lv: ['初级 / 中级（Mysten、Ondo 要 3 年以上）：Web 漏洞基本功（XSS、CSRF、SSRF、越权），一门后端语言的代码审查，供应链攻击面，能讲清 Bybit、Ledger Connect Kit 事件。', '资深 / Staff（Jito 要 5 年以上且有开发背景，Polymarket 为 Staff 级）：多考从零建 SDL 和赏金计划、让 AI 审查可信、在小团队里一人覆盖多条产品线，以及 MCP 和编码 Agent 的权限边界。'],
      must: ['官网前端被换成恶意 JS，合约没问题。你在构建、托管、DNS 三层各设什么检测，多久能发现？', '一份赏金报告说“前端可被注入，能诱导用户签 Permit”。你怎么复现、怎么定级、奖金按什么定？', '研发要给 CI 接一个 AI 编码 Agent，能读仓库、能开 PR。你会给它什么权限，禁止什么？'],
      study: ['m03-8', 'm03-6', 'm13-5', 'm02-5'],
      src: [['Jito Labs · Senior Security Engineer, Product', 'https://web3.career/senior-security-engineer-product-jitolabs/154895', '2026-10'], ['Mysten Labs · Security Engineer', 'https://jobs.ashbyhq.com/mystenlabs/eb26b54f-bd8c-4bcb-ab5a-a9aafad09960', '2026-10'], ['Ondo Finance · Senior Security Engineer, Product Security', 'https://web3.career/senior-security-engineer-product-security-ondofinance/152420', '2026-08'], ['Uniswap Labs · Application Security Engineer', 'https://jobs.ashbyhq.com/uniswap/1862042f-2773-4b07-a38a-5228e942ace8', '2026-11'], ['Polymarket · Staff Security Engineer, Application Security', 'https://jobs.ashbyhq.com/polymarket/4c39c946-27cd-474b-bbc3-a6b21571a1f4', '2026-12'], ['国内 Web3/DEX 团队 · 应用安全工程师（DEX）', 'https://github.com/rebase-network/who-is-hiring/issues/1140', '2026-05']] },
    { id: 'head', thin: '“首位安全负责人”多在初创团队招，公开 JD 少，其中一份来自交易所集团，规模与职责差别大。', n: '安全负责人（首位安全）', en: 'Head of Security', alias: ['Head of Blockchain Security', 'Security Lead', '安全负责人', '信息安全负责人'],
      who: '协议或基础设施公司的第一个安全负责人：先亲手做，再搭团队；产出安全路线图、应急体系、交易对手安全计划和合规认证。',
      week: ['亲手做一件关键工作：一次架构评审、一次威胁建模，或一次事件指挥。', '更新风险登记册，和 CTO、COO 对下季度优先级。', '面试安全候选人；给团队定分工：应用安全、安全运营各管什么。', '回复集成方和机构客户的安全问卷；推进 SOC 2 或 ISO 27001 的一项控制。', '组织或复盘一次应急演练，改应急手册里的升级路径和对外沟通模板。'],
      not: '不是 CISO 式的纯管理岗：JD 都要求亲手做技术工作；也不是合规专员，认证只是其中一项。交易所的安全负责人在 <a href="#m19-5">M19.5</a>。和协议安全工程师的区别：你对整个公司（办公、云、供应链、交易对手）负责，不只对合约负责。',
      duties: [
        ['Morpho：制定并推进全公司安全战略：办公 IT、云与基础设施、应用、供应链、身份、事件响应、威胁情报、交易对手安全', '先摸清资产和权限，排出前三大风险；写一年路线图，每季度对照风险登记册调整', '问你入职前 90 天做什么、先招哪两个人', '一份 90 天计划和风险登记册样例（<a href="#m02-10">M02.10</a>）'],
        ['Morpho、Helius：端到端负责事件响应：应急手册、事件指挥、分级和升级、出事时的对外沟通、定期演练', '写分级标准和“谁能暂停”；每季度一次演练；真出事时当指挥，分配止损、取证、公告', '场景题：凌晨合约被攻击，前 30 分钟谁做什么、公告怎么写', '一份应急手册加一次演练记录（<a href="#m16-4">M16.4</a>、<a href="#m02-12">M02.12</a>）'],
        ['Morpho：为策展人和合作方建交易对手安全计划：身份核验、筛查、运营尽调、双向应急联络', '给每个策展人和集成方建档：管理员密钥怎么管、谁能联系、出事怎么互通', '问一个大策展人的多签被盗，你方怎么处置、事前该要求他们做什么', '一份交易对手尽调清单（<a href="#m05-11">M05.11</a>）'],
        ['Bullish：负责合约审计与工程、托管系统和链上基础设施的整体安全，设计可扩展的安全框架和快速响应机制', '统一多链合约的审计和上线标准；托管与签名系统的权限分层；协调外部审计和安全伙伴', '问多条链、多个产品如何用一套放行标准', '一张多产品的安全放行流程图'],
        ['Helius、Morpho：搭团队并负责合规认证路线（SOC 2、ISO 27001），回复客户安全评审', '把认证要求映射到已有控制，补缺口；把客户问卷沉淀成可复用的答案库', '问 SOC 2 和真实安全的差别；问你怎么在不拖慢研发的前提下推一项控制', '一份控制映射表：每条控制对应的工具和证据'],
      ],
      lv: ['偏中型团队的安全负责人：多考亲手能力（威胁建模、事件指挥、代码审查）和第一年的优先级排序。', '资深（Helius 要 8 年以上）：多考对高管和机构客户讲风险、招人和分工、交易对手和生态层面的安全，以及出事时的市场沟通。'],
      must: ['你是公司第一个安全人员，协议 TVL 很高。前 90 天按什么顺序做事？哪些事暂时不做？', '一个集成方或策展人出了安全事件，波及你们的用户。你方的决策链和对外口径是什么？', 'CEO 问“我们够安全吗？”。你拿哪几个指标回答，怎么让他看懂？'],
      study: ['m02-10', 'm16-4', 'm02-12', 'm05-11'],
      src: [['Morpho · Head of Security', 'https://jobs.ashbyhq.com/morpho/ed97697e-2dd2-4b9e-b8b4-1a3d9c288db9', '2026-10'], ['Helius · Head of Security', 'https://web3.career/head-of-security-helius/155962', '2026-11'], ['Bullish · Head of Blockchain Security', 'https://web3.career/head-of-blockchain-security-bullish/153943', '2026-09'], ['未具名数字资产主经纪商（上海）· 信息安全 lead（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1228', '2026-07']] },
  ],
  rounds: [
    ['招聘方 / HR 初筛', '电话或视频 20–30 分钟', '方向是否对口（合约安全、应用与基础设施安全、安全运营）；远程时区与英语；为什么从审计或后端转到项目方', '只说“我对安全感兴趣”，拿不出一个找到过的漏洞或做过的安全改进'],
    ['技术一面：基础与简历深挖', '视频 60 分钟', '常见合约漏洞的原理和修法；读一段几十行的合约找问题；深挖你简历上一次审查或应急', '能背漏洞名字，但说不清在你们协议里会怎么被利用、怎么修'],
    ['实操：限时作业或现场审查', '带回家 2–8 小时，或现场 60–90 分钟', '审一段合约或一个升级提案，写发现和修复；或对一个协议写威胁模型；部分团队给一笔多签交易让你判断能不能签', '只列漏洞、不排优先级；只看合约，漏掉权限、部署脚本、前端和运营流程'],
    ['场景与系统设计面', '60 分钟', '上线审查流程、权限分层、集成尽调、监控与应急、治理攻击', '应急只想着查根因，不先暂停止损；设计里没有“谁有权限、出事谁拍板”'],
    ['负责人 / 创始人面', '45–60 分钟', '能否推动研发改代码、能否向非技术管理层讲清风险；值班意愿；对加密行业的长期兴趣', '把安全团队说成“审批关卡”，不会在发布压力下给出可落地的折中方案'],
  ],
  roundsNote: '<p>项目方安全岗的面试流程没有统一规范，下面是常见做法。Trail of Bits 公开的流程是：30 分钟初筛、约 2 小时的带回家作业（可用已有作品替代）、约 2 小时的终面，三周内出结果；不少协议团队的安全岗沿用类似结构。Glassdoor 上有候选人反映，Chainlink Labs 的带回家作业被告知需要 6–8 小时；EigenLayer 的应用安全岗问的是云安全配置、DNS 和 S3，而不是合约。岗位的重心差别很大：有的偏合约审查和集成尽调（Mysten Labs、BNY），有的偏应用、云和安全运营（Uniswap Labs、Lido、Aave Labs），投递前先看 JD 的前三条职责。具体题目没有可靠的公开来源，本篇写的是招聘要求和公开面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '复习合约安全基础：重入、权限、预言机、精度与舍入、可升级合约的常见坑；每类写一句“在我们协议里会怎么发生”', ['m02-8', 'm02-9', 'm02-11']],
      ['第 3–4 天', '审计方法与工具：Slither、Foundry 模糊测试、不变量测试；做本篇实操题 2', ['m02-10', 'm05-5']],
      ['第 5–7 天', '权限与多签运营：时间锁、守护者、熔断；多签验真 SOP；做本篇实操题 1，复盘 Radiant 和 Bybit', ['m02-12', 'm08-4', 'm05-7']],
      ['第 8–9 天', '集成与依赖：预言机、桥、风控策展；给一个真实协议写一份集成尽调报告', ['m05-11', 'm04-11', 'm06-12']],
      ['第 10–11 天', '前端与供应链：CSP、SRI、DNS、npm 投毒；给自己的 DApp 加上产物哈希监控', ['m03-8', 'm03-6']],
      ['第 12–14 天', '上线与应急：按毕业项目的上线清单和应急手册各走一遍；刷本篇 15 题，对着模拟面试出声练两遍', ['m16-4', 'm02-13']],
    ],
    w4: [
      ['第 1 周', '合约与 DeFi 基础：ERC-20 与授权、合约安全、AMM、借贷、金库。产出：一张“协议资金流与权限图”', ['m02-5', 'm02-8', 'm02-9', 'm05-2', 'm05-3', 'm05-5']],
      ['第 2 周', '审查与工具：审计方法、可升级合约、字节码逆向；给 <a href="#m16-2">M16.2</a> 金库写威胁模型和不变量测试', ['m02-10', 'm02-11', 'm02-13', 'm16-2', 'm16-3']],
      ['第 3 周', '运营安全：多签与时间锁、DAO 治理、集成尽调、预言机与桥。产出：多签签名 SOP 和一份集成尽调报告', ['m02-12', 'm08-4', 'm05-7', 'm05-11', 'm04-11', 'm06-12']],
      ['第 4 周', '前端、监控与应急：前端安全、链上取证、Agent 安全、上线与应急手册；刷题加两轮模拟面试', ['m03-8', 'm12-5', 'm13-5', 'm16-4']],
    ]
  },
  list: [
    /* ---------- 上线审查与权限 ---------- */
    { sub: '上线审查与权限', q: '项目方安全工程师和审计公司的审计员，工作有什么不同？一个协议从设计到上线，安全团队要在哪几个关口介入？', lv: '初', type: '八股',
      pts: ['审计员在固定时间窗口里审一个固定 commit；项目方安全对协议的整个生命周期负责：设计、开发、上线、运营、出事。审计只是其中一个关口。', '设计阶段：写威胁模型，确定资产在哪、谁有什么权限、信任哪些外部合约和预言机，并定下不变量（例如“总份额 = 各用户份额之和”）。', '开发阶段：代码评审、静态分析进 CI、不变量与模糊测试；高风险模块再做形式化验证。', '上线前：冻结范围交外部审计，逐条跟踪修复；核对部署脚本、初始化参数、权限移交；赏金计划和监控在上线当天就要生效。', '运营阶段：多签签名核验、参数变更评审、集成尽调、监控告警、应急演练。'],
      fu: ['如果只有一个人做安全，你会先做哪三件事？', '审计预算有限，哪些模块值得多请一家审计？'],
      trap: '把“请过审计”当成安全工作的全部。审计覆盖不了部署、权限运营、前端和后续升级，很多大额事故恰恰发生在这些地方。', ref: ['m02-10', 'm16-4'] },
    { sub: '上线审查与权限', q: '协议要请外部审计。你怎么选审计方？审计前要准备什么？报告拿回来之后做什么？', lv: '初', type: '八股',
      pts: ['选择：看审计方在同类协议（借贷、AMM、桥、ZK）上的公开报告和漏报记录；私人审计适合深度，审计竞赛（Sherlock、Cantina）适合覆盖面，高价值协议常两者都做。', '准备：冻结一个 commit；写清范围、架构文档、已知问题和信任假设（例如“管理员可信”）；测试能跑通，覆盖率给出来。', '报告回来：每条问题逐一判断修或不修，不修要写理由；修复后请审计方复审修复 commit。', '上线核对：线上部署的字节码必须和审计过的 commit 一致；审计之后的任何改动都要单独评审，必要时补审。', '审计报告要公开，并写清审计范围和日期，不要让用户以为“全部代码都审过”。'],
      fu: ['审计后又改了一个“只是小优化”的函数，要不要补审？', '审计竞赛里报了 200 条重复问题，你怎么分拣？'],
      trap: '审计完又改了代码直接上线，对外仍说“已审计”。不少事故的漏洞恰好出在审计之后新增或修改的代码里。', ref: 'm02-10' },
    { sub: '上线审查与权限', q: '一个可升级的合约系统要部署上主网。部署和升级这一步，你会检查哪些安全点？', lv: '初', type: '八股',
      pts: ['实现合约要在构造函数里调用 <code>_disableInitializers()</code>；代理部署和 <code>initialize</code> 要在同一笔交易里完成，否则可能被别人抢先初始化。', '升级前跑存储布局检查（如 OpenZeppelin Upgrades 插件），防止新版本的存储变量和旧版本冲突。', '权限移交：部署者私钥只用于部署，部署后把 owner、admin、升级权限移交给多签或时间锁，并在链上核对移交成功；部署者不能保留任何角色。', '部署脚本本身要评审：构造参数（预言机地址、代币地址、费率上限）逐一核对，在分叉主网上先完整跑一遍。', '部署后在区块浏览器验证源码，并用脚本比对链上字节码、存储槽里的实现地址和权限持有者。'],
      fu: ['UUPS 和透明代理在升级权限上有什么不同？UUPS 新版本忘了保留 <code>upgradeTo</code> 会怎样？', '部署用的私钥应该放在哪里？'],
      trap: '只审合约代码，不审部署脚本和初始化参数。一个写错的预言机地址或没移交的管理员角色，和代码漏洞一样致命。', ref: ['m02-11', 'm16-4'] },
    { sub: '上线审查与权限', q: '一个管理大额资金的协议，管理权限应该怎么分层？多签签名人在签名前要核对什么？', lv: '中', type: '八股',
      pts: ['分层：守护者（Guardian）只能秒级暂停；链上按速率或额度自动熔断；改参数和升级走时间锁（例如 48 小时）。', '“停得快，开得慢”：暂停不需要等，解除暂停和改参数要经过时间锁。暂停只停存款和策略操作，尽量保留用户取出。', '时间锁合约（如 TimelockController）只让 Governor 或多签当 proposer，部署者要放弃管理员角色；每个角色的权限写成表，公开在文档里。', '签名前：在独立设备上解码 calldata，确认 operation 不是 delegatecall（普通转账用不到它），用独立工具重算 Safe 交易的 EIP-712 哈希，和硬件钱包屏幕逐字比对。', '这类前端或设备被篡改的事故：2024 年 10 月 Radiant Capital 约 5,000 万美元，2025 年 2 月 Bybit 约 15 亿美元，合约本身都没有漏洞。'],
      fu: ['有了时间锁，还需要监控吗？（需要：没人盯着排队事件，48 小时窗口就白白过去。）', '守护者私钥被盗，最坏能造成什么后果？'],
      trap: '认为“网页上显示的地址和金额是对的，就可以签”。网页可以被篡改，硬件钱包签的可能是另一笔交易。', ref: ['m02-12', 'm05-7', 'm16-4'] },
    /* ---------- 多签与密钥运营 ---------- */
    { sub: '多签与密钥运营', q: '2024 年 10 月 Radiant Capital 被盗约 5,000 万美元，2025 年 2 月 Bybit 被盗约 15 亿美元，两次 Safe 合约本身都没有漏洞。从项目方的角度复盘：问题出在哪？你会改哪些流程？', lv: '中', type: '八股',
      pts: ['共同点：签名环节被篡改。Radiant 是多名签名人的电脑被植入恶意软件，Safe 界面显示正常交易，硬件钱包实际签下的是转移合约所有权的交易；Bybit 是 Safe{Wallet} 的前端 JS 被替换，签名人签下了一笔 delegatecall，换掉了 Safe 的实现合约。', '多签合约只检查签名数量够不够，不检查签名人是否看懂了内容。签名人都用同一个网页、同一类设备，等于单点。', '流程改动：签名前在独立设备上解码 calldata 并重算 safeTxHash；交易模拟看状态变化；默认拒绝 delegatecall、启用模块、改签名人这类高风险操作，确有需要走单独审批。', '组织改动：签名人分布在不同地点和设备，签名专用机不装聊天软件、不打开外部文件；门限不能低到“攻破几台电脑就够”（Radiant 是 11 签 3）。', '合约层兜底：所有权转移、升级都过时间锁，监控排队事件，给社区和守护者留出发现与取消的时间。'],
      fu: ['硬件钱包签名为什么还会被骗？（它只能显示自己能解析的内容；显示一串哈希时，签名人无从判断。）', '为什么“启用模块”是最高风险的操作之一？'],
      trap: '说“冷钱包加多签就绝对安全”。冷钱包防的是远程偷私钥，防不了签名人被骗签下错误的交易。', ref: ['m02-12', 'm08-4'] },
    /* ---------- 集成与依赖 ---------- */
    { sub: '集成与依赖', q: '协议要集成一个第三方协议（例如接入外部金库当策略），或者接受一种新资产当抵押品。你负责安全审查，设计这套流程和清单。', lv: '中', type: '系统设计',
      pts: ['流程：业务提交申请 → 安全按清单尽调、给出风险评级 → 小额度试运行 → 按监控数据分阶段提高额度。每一步留档进风险登记册；高风险项由安全负责人签字放行或拒绝。', '合约与权限：是否开源、是否审计，审计的 commit 是否就是线上版本；是否可升级，升级权限在谁手里、有没有时间锁；代币有没有增发、黑名单、暂停、转账收费、rebase 等特殊行为（转账收费和 rebase 会让按“声明数量”记账的合约算错）。', '价格与流动性：估值用什么预言机，能否在一笔交易里被操纵；DEX 流动性够不够支撑清算；跨链来的包装资产要看桥的验证模型和签名人集合，并设敞口上限。', '持续监控：对方合约的升级、暂停、权限和签名人变更事件进入告警；预先写好“对方出事”时的处置预案（暂停该集成、停止新增敞口、下调额度）。', '对手方本身：团队是否实名、过往事故怎么处理、有没有应急联系人；双方约定出事时的沟通渠道。'],
      fu: ['对方协议悄悄升级了，你怎么第一时间知道？', '一种新抵押资产的初始额度怎么定？'],
      trap: '把“审计过”当成通过。要核对审计的 commit 和线上字节码是否一致、审计后有没有升级过，以及对方的管理员能不能单方面改变规则。', ref: ['m05-11', 'm04-11', 'm06-12'] },
    { sub: '集成与依赖', q: '2025 年 11 月 3 日，Balancer V2 的稳定池因为舍入误差被攻击，损失约 1.2 亿美元（各方统计在 1 亿到 1.3 亿之间），多个分叉项目也受影响。你所在的协议持有 Balancer 的池子份额，代码里还有一部分是从它分叉来的。消息出来后你做什么？', lv: '高', type: '场景排障',
      pts: ['先判断敞口：列出协议直接持有的 Balancer 池子份额、以这些份额估值的抵押品、依赖它报价的预言机，以及分叉来的代码模块；每一项写出金额。', '止损优先：对有敞口的集成先暂停新增存入、下调额度或暂停相关市场；以池子份额为抵押品的市场要防止价格被操纵后的坏账。', '变体分析（variant analysis）：读公开的事后分析，找出根因模式（这里是精确输出兑换路径的舍入方向，加上批量兑换把误差放大），在自己分叉的代码和同类数学库里搜同一模式，写 PoC 验证。', '沟通：在官方渠道说明是否受影响、敞口多少、采取了什么措施；不知道的写“正在确认”，不要先说“不受影响”。', '事后：把“依赖协议出事”的处置写进应急手册；给分叉代码建一个上游安全公告的订阅和定期比对。'],
      fu: ['怎么判断一个池子份额的价格是不是已经被攻击扭曲了？', '如果确认自己分叉的代码也有同样的漏洞但还没被攻击，下一步怎么做？'],
      trap: '看到“我们没用 Balancer V2 合约”就说不受影响。敞口往往是间接的：抵押品、预言机、分叉代码都可能把别人的漏洞带进来。', ref: ['m02-9', 'm10-6', 'm05-11'] },
    /* ---------- 前端与供应链 ---------- */
    { sub: '前端与供应链', q: 'DApp 前端有哪几类攻击入口？各举一个真实案例，并说出对应的防护。', lv: '中', type: '八股',
      pts: ['① 依赖投毒：2023 年 12 月 Ledger Connect Kit 恶意版本（约 60 万美元，媒体估算）、2025 年 9 月多个 npm 常用包被劫持并注入换地址代码。防护：精确版本 + lockfile + <code>npm ci --ignore-scripts</code> + 依赖更新评审。', '② 开发机或 CI 被入侵：2025 年 Bybit，入口是 Safe{Wallet} 开发者的电脑，被改的是托管的前端 JS。防护：CI 隔离构建、可复现构建、公开产物哈希。', '③ 托管内容被替换：2021 年 BadgerDAO，经 Cloudflare Workers 注入脚本诱导无限授权，约 1.2 亿美元。防护：部署凭证用硬件密钥、线上产物哈希监控。', '④ DNS 劫持：2022 年 Curve（约 57 万美元）、2023 年 Balancer（约 24 万美元）。防护：注册商锁、DNSSEC、IPFS 镜像并公开 CID。', '⑤ XSS 与第三方脚本：外部脚本用 SRI 或自托管；严格 CSP，<code>connect-src</code> 白名单让混进来的脚本也发不出数据。'],
      fu: ['合约审计过了，为什么前端还会让用户丢钱？', '部署到 IPFS 是不是就绝对安全？（CID 保证内容对应，但 ENS 记录或网关仍可能被篡改。）'],
      trap: '说“用了多签就不怕前端攻击”。Bybit 事件里所有签名人看到的是同一个被篡改的界面。', ref: 'm03-8' },
    { sub: '前端与供应链', q: '线上出现：多名用户报告“在我们官网操作授权后，代币被转走了”。你怎么应急、怎么排查？', lv: '高', type: '场景排障',
      pts: ['先止血：把站点切到维护页或回滚到已知干净的版本；公告让用户暂停操作，并引导用户用撤销授权工具把可疑 spender 的授权改为 0。', '确认是不是前端问题：取几笔受害交易，看 spender 或 to 是否是白名单之外的地址。是，就说明用户浏览器里执行了攻击者的代码。', '按入口逐层排查：线上产物哈希与 CI 构建产物是否一致；DNS 记录和注册商操作日志；CDN、边缘函数（Workers）配置；lockfile 最近的变动；第三方脚本。', '修复：从干净 commit 在隔离 CI 重新构建发布；轮换云存储、DNS、托管平台的全部凭证；补上 CSP、SRI 和产物哈希监控。', '复盘：为什么监控没有提前发现；按“止血、定位、沟通、恢复、复盘”写报告。2021 年 BadgerDAO 就是托管层被注入脚本诱导无限授权，损失约 1.2 亿美元。'],
      fu: ['用户已经签过的 Permit 能撤销吗？（签名本身撤销不了，只能等过期，或发链上交易消耗 nonce、把授权改为 0。）', '线上产物哈希监控多久比对一次合适？'],
      trap: '先花几个小时查根因，再决定是否下线。应该先止血，再调查。', ref: ['m03-8', 'm03-6', 'm02-5'] },
    /* ---------- 测试、监控与赏金 ---------- */
    { sub: '测试、监控与赏金', q: '给一个收益金库写不变量（invariant）测试：你会写哪些不变量？Handler 怎么设计？同样的不变量怎么变成线上监控？', lv: '中', type: '手写代码',
      pts: ['不变量举例：总份额 = 各用户份额之和；所有人按当前价格全部取出，金库也付得起（偿付能力）；份额价格不会因为别人的存取而下降；暂停后除了取出没有任何资金流出。', 'Handler：把随机调用限制在合法用户会做的事上（用 <code>bound</code> 限制金额、只用几个固定用户），并维护影子账本（ghost variable）记录预期状态；还要包括“直接往金库转账”这类非常规操作。', '跑法：<code>forge test</code> 的 invariant 模式随机组合调用序列；关注 <code>reverts</code> 比例，几乎全部回滚说明 Handler 写错了，测试等于没跑。', '变成监控：同样的不等式在每个区块或每笔相关交易后用链下脚本检查（读 <code>totalSupply</code>、<code>totalAssets</code>、关键余额），违反就告警，严重的触发守护者暂停。', '属性测试补位：首存通胀攻击这类“攻击者能否获利”的性质，用有边界的模糊测试单独写（见实操题 2）。'],
      fu: ['不变量测试跑了一晚没失败，能说明什么？', '链上监控检查偿付能力，用 <code>balanceOf</code> 还是内部记账？各有什么坑？'],
      trap: '把不变量写成“函数返回值等于预期”这类单元断言，或者 Handler 不约束输入导致 99% 调用回滚。前者测不出跨调用的问题，后者根本没测到状态。', ref: ['m02-10', 'm05-5', 'm16-3'] },
    { sub: '测试、监控与赏金', q: '团队想把 AI 审查工具接进 CI：每个 PR 让大模型找漏洞。你怎么设计？怎么评估它到底有没有用？', lv: '中', type: '八股',
      pts: ['定位：AI 做第一遍筛查和变体搜索，不替代人工评审和外部审计；只给提示，不能自动合并或自动关闭问题。', '输入要有上下文：协议的威胁模型、不变量、历史漏洞和权限表，否则输出全是通用建议。', '评估：用已知漏洞（自己的历史问题、公开事故的最小复现）做一个种子测试集，量化查出率和误报率；换模型或改提示词前后对比。', '每条 AI 发现必须有可复现的 PoC 或测试，否则丢弃；把确认有效的模式沉淀成 Slither 自定义规则或不变量测试，变成确定性检查。', '安全边界：CI 里的 AI 工具不能拿到部署私钥和生产凭证；PR 内容本身可能含提示注入，工具权限按最小化配置。'],
      fu: ['AI 报出 30 条问题，研发说“全是噪音”，你怎么处理？', '为什么不能让 AI Agent 直接拿着多签提案去模拟和提交？'],
      trap: '说“AI 扫过没问题就可以上线”，或者完全不评估误报率就推给研发。前者制造虚假安全感，后者很快让研发无视所有告警。', ref: ['m02-10', 'm13-5'] },
    { sub: '测试、监控与赏金', q: '协议上线前，要在合约里预留哪些应急机制（暂停、提款限速、守护者、取消排队提案）？各自的权限边界怎么定？链上监控自建还是买服务？', lv: '高', type: '系统设计',
      pts: ['暂停：按模块、按函数分级，存入、借款、清算、还款、取出分开控制；尽量保留还款和取出，并提前想好暂停期间清算怎么处理。原则是“停得快、开得慢”：守护者多签或暂停机器人可以暂停，解除暂停走治理多签加时间锁。', '提款限速（熔断）：在合约里限制单位时间的净流出（例如 1 小时不超过 TVL 的一定比例），超过就排队或锁定，不依赖链下监控在线；ERC-7265 草案就是这一思路。要提前想好大户正常提款被误伤时怎么放行。', '守护者的边界：只能停、不能动钱、不能升级；暂停最好有自动过期时间，避免守护者无限期冻结用户资金；守护者成员和门限公开。', '时间锁与取消：升级和关键参数变更进时间锁队列；守护者可以取消（veto）可疑的排队交易；紧急升级如果绕过时间锁，必须用更高门限，并事后公开说明。', '监控的取舍：检测规则的细节由监控团队负责，项目方要决定数据源冗余、谁能触发自动动作、预算和供应商锁定。商业服务（Hypernative、Hexagate 一类）上手快；自建可控但要人维护。OpenZeppelin Defender 托管服务 2026 年 7 月 1 日关闭后，用户只能迁到自建的开源 Monitor 或别的服务商，选型时要考虑服务商退出的风险。'],
      fu: ['自动暂停的机器人自己被攻破了，最坏会怎样？', '用户担心守护者借暂停冻结资金，你怎么设计约束并对外说明？'],
      trap: '只想到加一个 <code>pause()</code>，没想过谁能解除、能停多久、暂停后用户能不能取钱；或者给自动化角色能转账、能升级的权限。前者把应急开关变成新的中心化风险，后者让监控本身变成最大的攻击面。', ref: ['m02-12', 'm16-4', 'm05-7'] },
    { sub: '测试、监控与赏金', q: '协议要上线漏洞赏金计划（如 Immunefi）。奖金怎么定？范围怎么写？收到一份“可以盗走全部资金”的报告，你怎么处理？', lv: '中', type: '八股',
      pts: ['奖金：严重级通常按受影响资金的一定比例（常见做法是 10%）计算，设上限和下限；上限要足以让白帽选择报告而不是攻击，常见做法是和“可被盗资金”挂钩。', '范围：列清合约地址、前端域名、不在范围内的问题（已知问题、需要管理员作恶、纯 Gas 优化）；写明测试规则：只在本地或分叉链复现，禁止在主网攻击。', '处理：先在分叉主网上用 PoC 复现，确认影响和前提条件；确认属实就按应急流程走（需要时先暂停），不要等定级讨论完。', '修复与支付：修复上线后再公开；按事先公布的规则定级支付，不能事后压级；争议交给平台调解。', '配套：赏金计划上线的同时公布 Safe Harbor 声明，约定白帽在攻击发生时可以抢先救援资金并归还。'],
      fu: ['报告者要求先付一半赏金才给 PoC，怎么办？', '同一个漏洞两个人先后提交，奖金给谁？'],
      trap: '设一个和资金规模不相称的低上限，或者收到报告后先讨价还价再复现。前者把白帽推向攻击者，后者耽误止损时间。', ref: 'm02-10' },
    /* ---------- 应急与治理 ---------- */
    { sub: '应急与治理', q: '协议被盗约 3,000 万美元，攻击已经被暂停住。接下来 72 小时，你作为项目方安全负责人要推动哪些决定？', lv: '高', type: '场景排障',
      pts: ['修复与复审：修复方案请原审计方或第二家审计方复审；在分叉主网上重放全部攻击交易，验证补丁有效；排查同一份代码在其他链、其他市场和分叉项目里的部署，私下通知对方。', '恢复顺序：先恢复取出和还款，再恢复存入和借款；分阶段解除暂停并设额度上限；每一步都公告。', '和攻击者谈判：用链上附言提出赏金换归还（常见约 10%），期限和免责条款由法务把关；同时报案，配合执法机构和链上分析公司。2023 年 3 月 Euler 被盗约 1.97 亿美元，谈判后攻击者归还了绝大部分资金。', '用户补偿：以攻击前某个区块为快照，算清每个用户的损失；确定资金来源（金库、保险基金、未来收入或债权代币）；设计防冒领的申领流程。', '对外沟通与复盘：定期公布核实过的信息，不给未确认的数字；承诺公开复盘的时间；复盘回答为什么设计、审计、监控都没拦住，每个改进项有负责人和截止日期。'],
      fu: ['攻击者回复愿意归还 90%，条件是你们公开承诺不追责，你怎么处理？', '用户要求马上恢复取款，但修复还没复审完，你怎么决定？'],
      trap: '暂停后急着恢复，修复在原地改一行、不复审、不查其他部署；或者调查还没结论就对外公布损失和根因。前者可能被同一漏洞再打一次，后者一旦更正就失去社区信任。', ref: ['m02-12', 'm16-4', 'm12-5'] },
    { sub: '应急与治理', q: '值班时你发现：治理合约里刚刚通过了一个提案，已经进入 48 小时时间锁队列。描述写的是“调整激励参数”，但 calldata 里调用了一个你不认识的合约。你怎么处理？', lv: '高', type: '场景排障',
      pts: ['先解码：在分叉主网上执行这笔排队的 calldata，看实际状态变化（谁的余额变了、哪个角色被授予、实现合约有没有被替换）；对不认识的合约看部署者、字节码和是否开源。', '查投票：票是从哪来的，是否有大户临时借入或集中委托（2022 年 4 月 Beanstalk 被闪电贷拿下 2/3 以上投票权，损失约 1.8 亿美元）；投票权是否按快照区块计算。', '确认恶意就用守护者或否决权（veto）取消排队交易；没有取消机制，就在执行前暂停受影响的合约，或协调大户投票反对。', '同步公开：社区需要知道提案内容和风险；时间锁的意义就是让人看见并反应。', '事后：提案模板要求附上模拟结果和 calldata 解码；给时间锁队列加监控；评估法定人数和投票权快照规则。2024 年 7 月 Compound 第 289 号提案就是大户联合推动把约 50 万枚 COMP 转入自己控制的金库，投票通过后经协商撤回。'],
      fu: ['守护者能取消治理提案，这算不算中心化？怎么约束守护者？', '投票权为什么要按提案创建时的快照算？'],
      trap: '看到“已经通过投票”就认为合法、只能等执行。时间锁存在的意义就是让安全团队和社区在执行前拦下恶意提案。', ref: ['m05-7', 'm02-9'] },
  ],
  en: [
    { q: 'For a protocol holding a lot of funds, how would you layer admin permissions, and what should a multisig signer verify before signing?', zh: '一个管理大额资金的协议，管理权限应该怎么分层？多签签名人在签名前要核对什么？',
      pts: ['I separate roles: a guardian that can only pause within seconds, automatic on-chain rate limits, and a timelock, for example 48 hours, for parameter changes and upgrades.', 'The principle is pause fast, resume slow: pausing needs no wait, but unpausing and parameter changes go through the timelock, and user withdrawals stay open when possible.', 'Only the governor or the multisig can propose to the timelock, the deployer renounces admin, and the role table is public.', 'Before signing, decode the calldata on a separate device, make sure the operation is not a delegatecall, recompute the Safe EIP-712 hash with an independent tool, and compare it with the hardware wallet screen.', 'Radiant and Bybit are the examples: the Safe contracts had no bug, the signing front end or devices were compromised.'],
      fu: 'If you have a timelock, do you still need monitoring?' },
    { q: 'Several users report that after approving tokens on your official site, their tokens were drained. Walk me through your incident response and investigation.', zh: '线上出现：多名用户报告“在我们官网操作授权后，代币被转走了”。你怎么应急、怎么排查？',
      pts: ['First stop the bleeding: switch the site to a maintenance page or roll back to a known clean build, and tell users to stop and revoke approvals to the suspicious spender.', 'Then confirm it is a front-end issue: check a few victim transactions, and if the spender is not on our allowlist, attacker code ran in users’ browsers.', 'Check each entry point: does the live build hash match the CI artifact, DNS records and registrar logs, CDN and edge function config, recent lockfile changes, and third-party scripts.', 'Fix by rebuilding from a clean commit in an isolated CI, rotating all cloud, DNS and hosting credentials, and adding CSP, SRI and build-hash monitoring.', 'Finally a post-mortem, including why monitoring didn’t catch it earlier; BadgerDAO in 2021 is the classic example of an injected approval script.'],
      fu: 'Can a user revoke a permit they already signed?' },
    { q: 'Before launch, what emergency mechanisms would you build into the contracts, like pause, withdrawal rate limits, guardians and cancelling queued proposals, and where do you draw the permission boundaries?', zh: '协议上线前，要在合约里预留哪些应急机制（暂停、提款限速、守护者、取消排队提案）？各自的权限边界怎么定？链上监控自建还是买服务？',
      pts: ['Pausing is granular per module and function, so deposits, borrows, liquidations, repayments and withdrawals can be controlled separately, and repay and withdraw stay open where possible.', 'A withdrawal rate limit caps net outflow per time window inside the contract, so it works even if off-chain monitoring is down; we need a way to release legitimate large withdrawals.', 'The guardian can only pause: it can’t move funds, upgrade or unpause, and ideally a pause expires automatically.', 'Upgrades and key parameters go through the timelock, the guardian can cancel suspicious queued actions, and any emergency bypass needs a higher threshold and a public explanation.', 'For monitoring, I weigh a vendor against building in-house, including data source redundancy, who can trigger automated actions, and vendor exit risk.'],
      fu: 'What’s the worst case if the auto-pause bot itself is compromised?' },
  ],
  hands: [
    { t: '工具：多签交易签名前核验脚本（重算 safeTxHash + 白名单策略）', time: '45 分钟',
      prompt: '<p>协议金库是一个 Safe 多签（v1.3 及以后的版本）。签名人在硬件钱包上只能看到 safeTxHash。请写一个在独立机器上运行的核验工具：</p><ul><li>输入 Safe 交易的全部字段（to、value、data、operation、safeTxGas、baseGas、gasPrice、gasToken、refundReceiver、nonce），按 EIP-712 重算 safeTxHash，供签名人和硬件钱包屏幕逐字比对。</li><li>按策略列出所有违规项：operation 不是 call；nonce 不是下一个；设置了 gas 退款参数；调用 Safe 自身（改签名人、门限、模块、Guard）；目标合约或函数不在白名单；ERC-20 转账的收款人不在白名单。</li><li>验收用例：一笔正常的 USDC 转账应零违规；一笔“伪装成转账、实际是 delegatecall 到陌生合约”的交易至少报出 3 项违规。</li></ul><p>语言不限，团队常用 Foundry 脚本、TypeScript（viem）或 Python。下面用 Solidity + Foundry 给参考解，好处是 keccak256 和 ABI 编码是原生的，不需要额外依赖。</p>',
      ans: () => `<p>思路：先实现 Safe 的哈希算法，这一步必须和链上完全一致；再把策略写成独立的检查项，全部报出来，而不是遇到第一个错误就停。工具只读、只算，不持有任何私钥。</p>${code('solidity', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

struct SafeTx {
    address to;
    uint256 value;
    bytes data;
    uint8 operation; // 0 = call, 1 = delegatecall
    uint256 safeTxGas;
    uint256 baseGas;
    uint256 gasPrice;
    address gasToken;
    address refundReceiver;
    uint256 nonce;
}

// 签名前核验：在独立机器上跑，输出 safeTxHash 和所有违规项
// 白名单由测试或脚本在本地配置，这个合约不部署上链
contract PreSignCheck {
    // Safe v1.3.0 起的 EIP-712 类型哈希
    bytes32 constant DOMAIN_TYPEHASH = keccak256("EIP712Domain(uint256 chainId,address verifyingContract)");
    bytes32 constant SAFE_TX_TYPEHASH = keccak256(
        "SafeTx(address to,uint256 value,bytes data,uint8 operation,uint256 safeTxGas,uint256 baseGas,uint256 gasPrice,address gasToken,address refundReceiver,uint256 nonce)"
    );
    bytes4 constant TRANSFER = 0xa9059cbb; // transfer(address,uint256)

    address public immutable safe;
    uint256 public immutable chainId;
    mapping(address => mapping(bytes4 => bool)) public allowedCall; // 目标合约 + 函数白名单
    mapping(address => bool) public allowedRecipient; // 转账收款白名单

    constructor(address safe_, uint256 chainId_) {
        safe = safe_;
        chainId = chainId_;
    }

    function allowCall(address to, bytes4 sel) external { allowedCall[to][sel] = true; }
    function allowRecipient(address r) external { allowedRecipient[r] = true; }

    function safeTxHash(SafeTx memory t) public view returns (bytes32) {
        bytes32 domain = keccak256(abi.encode(DOMAIN_TYPEHASH, chainId, safe));
        bytes32 structHash = keccak256(abi.encode(
            SAFE_TX_TYPEHASH, t.to, t.value, keccak256(t.data), t.operation,
            t.safeTxGas, t.baseGas, t.gasPrice, t.gasToken, t.refundReceiver, t.nonce
        ));
        return keccak256(abi.encodePacked(bytes1(0x19), bytes1(0x01), domain, structHash));
    }

    function check(SafeTx memory t, uint256 currentNonce)
        external view returns (bytes32 h, string[] memory issues)
    {
        issues = new string[](6);
        uint256 n;
        if (t.operation != 0) issues[n++] = "operation=1 (delegatecall): can rewrite Safe storage";
        if (t.nonce != currentNonce) issues[n++] = "nonce is not the next nonce";
        if (t.gasPrice != 0 || t.gasToken != address(0) || t.refundReceiver != address(0))
            issues[n++] = "gas refund params set: can drain the Safe";
        if (t.to == safe) {
            issues[n++] = "self-call: owners, threshold, module, guard or handler change";
        } else {
            bytes4 sel = t.data.length >= 4 ? bytes4(t.data) : bytes4(0);
            if (!allowedCall[t.to][sel]) issues[n++] = "target or selector not in allowlist";
            if (sel == TRANSFER && t.data.length >= 68) {
                address r;
                bytes memory d = t.data;
                assembly { r := mload(add(d, 36)) } // 跳过长度 32 字节 + 选择器 4 字节
                if (!allowedRecipient[r]) issues[n++] = "transfer recipient not in allowlist";
            }
        }
        assembly { mstore(issues, n) } // 截断到实际条数
        h = safeTxHash(t);
    }
}
`)}<p>验收测试（节选）：</p>${code('solidity', `
function test_bybitLikePayload() public view {
    // 界面显示“转账”，实际是 delegatecall 到一个陌生合约
    SafeTx memory t = _tx(EVIL, abi.encodeWithSelector(0xa9059cbb, EVIL, 0), 1);
    (, string[] memory issues) = c.check(t, 42);
    assertEq(issues.length, 3); // delegatecall、目标不在白名单、收款人不在白名单
}
`)}<p>怎么证明哈希算对了：不要用同一份代码自证。用另一套工具独立算一遍，例如用 <code>cast abi-encode</code> 和 <code>cast keccak</code> 按 EIP-712 手工拼出域分隔符和结构哈希，再拼 <code>0x1901</code> 前缀求哈希，结果写进测试当常量。本页这份代码按此方法验证过，4 个测试全部通过。</p><p>还缺什么（面试时主动说出来加分）：</p><ul><li>批量交易：Safe 的批量操作是 delegatecall 到官方的 MultiSendCallOnly 合约。策略应只对这一个地址放行 operation=1，再把里面打包的每笔子调用逐一解码、逐一检查。</li><li>旧版本：v1.3.0 之前的 Safe，域分隔符里没有 chainId，哈希算法不同，要按版本分支。</li><li>状态变化：白名单只看“调用了什么”，还要在分叉主网上模拟，看“实际改了什么”（余额、授权、存储槽 0 里的实现地址）。</li><li>数据来源：交易字段要从 Safe 交易服务和链上分别读取并比对，不能只信网页给的数据。</li></ul>`,
      rubric: ['哈希正确：类型哈希、域分隔符（chainId + Safe 地址）、data 先求哈希、<code>0x1901</code> 前缀，四处都对；并用独立工具交叉验证。', '策略完整：delegatecall、nonce、gas 退款、调用 Safe 自身、目标与函数白名单、收款人白名单都覆盖，并且一次报出全部违规项。', '能解释每条规则对应的真实风险：Bybit 的 delegatecall、Radiant 的所有权转移、gas 退款参数抽干资金。', '能说出局限：MultiSend 批量交易、旧版本哈希差异、需要模拟状态变化、数据来源要双路比对。'] },
    { t: '测试：金库不变量测试 + 首存通胀攻击的模糊测试', time: '40 分钟',
      prompt: '<p>下面是一个极简金库：存入资产换份额，按份额比例取回，舍入方向有利于金库。参数 <code>virt</code> 为 0 时是朴素实现，为 1000 时加入“虚拟份额”（OpenZeppelin ERC-4626 的 decimals offset 思路）。请用 Foundry：</p><ol><li>写一个 Handler 和至少两个不变量：份额守恒、偿付能力。</li><li>写一个模糊测试，验证“首存通胀攻击无利可图”：攻击者先存 1 wei，再直接往金库转一笔“捐赠”，等受害者存入后全部取出，攻击者的收益应不大于 0。</li><li>分别对朴素实现和修复版运行，解释结果。</li></ol>',
      ans: () => `<p>金库（含修复版）：</p>${code('solidity', `
contract Vault {
    Token public immutable asset;
    uint256 public immutable virt; // 虚拟份额：0 = 朴素实现，1000 = 修复版
    uint256 public totalShares;
    mapping(address => uint256) public shares;
    constructor(Token a, uint256 virt_) { asset = a; virt = virt_; }

    function totalAssets() public view returns (uint256) { return asset.balanceOf(address(this)); }

    function deposit(uint256 amt) external returns (uint256 s) {
        uint256 ta = totalAssets();
        if (virt == 0) s = totalShares == 0 ? amt : amt * totalShares / ta; // 向下取整
        else s = amt * (totalShares + virt) / (ta + 1);
        require(s > 0, "zero shares");
        asset.transferFrom(msg.sender, address(this), amt);
        shares[msg.sender] += s;
        totalShares += s;
    }

    function previewWithdraw(uint256 s) public view returns (uint256) {
        return virt == 0 ? s * totalAssets() / totalShares // 向下取整，有利于金库
                         : s * (totalAssets() + 1) / (totalShares + virt);
    }

    function withdraw(uint256 s) external returns (uint256 amt) {
        amt = previewWithdraw(s);
        shares[msg.sender] -= s;
        totalShares -= s;
        asset.transfer(msg.sender, amt);
    }
}
`)}<p>Handler 与不变量：</p>${code('solidity', `
// Handler：把随机调用约束在“合法用户会做的事”上，并记录影子账本
contract Handler is Test {
    Vault public v;
    Token public t;
    address[3] public users = [address(0xA1), address(0xA2), address(0xA3)];
    uint256 public sumShares; // 影子账本：所有用户份额之和

    constructor(Vault v_, Token t_) { v = v_; t = t_; }

    function deposit(uint256 who, uint256 amt) external {
        address u = users[who % 3];
        amt = bound(amt, 1, 1e24);
        t.mint(u, amt);
        vm.prank(u);
        try v.deposit(amt) returns (uint256 s) { sumShares += s; } catch {}
    }

    function withdraw(uint256 who, uint256 s) external {
        address u = users[who % 3];
        s = bound(s, 0, v.shares(u));
        if (s == 0) return;
        vm.prank(u);
        v.withdraw(s);
        sumShares -= s;
    }

    function donate(uint256 amt) external { // 有人直接往金库转账
        t.mint(address(v), bound(amt, 0, 1e24));
    }
}

contract VaultInvariant is Test {
    Vault v;
    Token t;
    Handler h;

    function setUp() public {
        t = new Token();
        v = new Vault(t, 1000);
        h = new Handler(v, t);
        targetContract(address(h));
    }

    // 1. 份额守恒：总份额 = 每个人份额之和
    function invariant_sharesConserved() public view {
        assertEq(v.totalShares(), h.sumShares());
    }

    // 2. 偿付能力：所有人按当前价格全部取出，金库也付得起
    function invariant_solvent() public view {
        uint256 owed;
        for (uint256 i; i < 3; i++) owed += v.previewWithdraw(v.shares(h.users(i)));
        assertLe(owed, v.totalAssets());
    }
}
`)}<p>首存通胀攻击的模糊测试：</p>${code('solidity', `
contract InflationTest is Test {
    function attackerProfit(uint256 virt, uint256 donation, uint256 victimAmt) internal returns (int256) {
        Token t = new Token();
        Vault v = new Vault(t, virt);
        address atk = address(0xBAD);
        address vic = address(0x600D);
        t.mint(atk, 1 + donation);
        t.mint(vic, victimAmt);
        vm.prank(atk); v.deposit(1);
        vm.prank(atk); t.transfer(address(v), donation);
        vm.prank(vic);
        try v.deposit(victimAmt) {} catch { return 0; } // 拿不到份额就失败，没有损失
        uint256 s = v.shares(atk); // 先读出来：prank 只作用于下一次外部调用
        vm.prank(atk);
        uint256 got = v.withdraw(s);
        return int256(got) - int256(1 + donation);
    }

    function testFuzz_inflationUnprofitable_naive(uint256 d, uint256 x) public {
        d = bound(d, 1e18, 1e24);
        x = bound(x, 1, 1e24);
        assertLe(attackerProfit(0, d, x), 0); // 预期失败：朴素实现可被攻击
    }

    function testFuzz_inflationUnprofitable_fixed(uint256 d, uint256 x) public {
        d = bound(d, 1e18, 1e24);
        x = bound(x, 1, 1e24);
        assertLe(attackerProfit(1000, d, x), 0);
    }
}
`)}<p>运行结果（Foundry 1.5，本页代码实测）：两个不变量各跑 256 轮、共 12.8 万次调用，0 次回滚，全部通过；朴素实现的模糊测试失败，反例中攻击者净赚约 7.35 × 10<sup>21</sup> 最小单位；修复版 257 轮全部通过。</p><p>为什么朴素实现会被攻击：攻击者用 1 wei 拿到 1 份，再捐赠把每份的价格抬到极高；受害者存入的金额除以这个价格被向下取整，零头留在金库里，攻击者按份额比例分走了这部分零头。虚拟份额相当于金库一开始就有 1000 份“没人拥有”的份额，攻击者捐赠的钱大部分会被这些虚拟份额吸收，攻击成本变成收益的约 1000 倍。</p><p>两个容易写错的地方：<code>vm.prank</code> 只作用于下一次外部调用，写成 <code>v.withdraw(v.shares(atk))</code> 时，prank 被 <code>shares()</code> 这次调用用掉了；Handler 里如果不用 <code>bound</code> 限制金额，大部分调用会溢出回滚，不变量测试等于没跑，所以要看输出里的 reverts 数。</p>`,
      rubric: ['不变量选得对：份额守恒、偿付能力是跨调用的性质，不是单个函数的返回值检查。', 'Handler 合理：输入有边界、有影子账本、包含“直接转账捐赠”这类非常规操作；能解释 reverts 数的含义。', '能用模糊测试复现首存通胀攻击，并说清它为什么在朴素实现上成立。', '能说出至少一种修复（虚拟份额 / decimals offset、部署时先存入一笔死份额、最小存入额），并说清各自的代价。', '能把同样的不变量讲成线上监控规则。'] },
  ],
  proj: {
    best: [
      ['协议上线安全包：威胁模型 + 权限表 + 上线清单 + 应急手册（以 M16 收益金库为对象）', '你能把安全工作覆盖到设计、部署、运营和出事四个阶段，而不只是“找漏洞”', ['m16-2', 'm16-4']],
      ['多签签名前核验工具：重算 safeTxHash、解码 calldata、策略检查、分叉模拟', '你懂多签运营的真实风险，能做出签名人每天会用的工具', ['m02-12', 'm08-4']],
      ['不变量测试与线上监控：同一组不变量既跑在 CI 里，也作为链上告警规则', '你能把测试和监控连起来，而不是两套互不相干的东西', ['m02-10', 'm16-3']],
      ['一份真实协议的集成尽调报告 + 一次公开事故的复盘', '你能读别人的合约和权限，评估依赖带来的风险，并用资金敞口说话', ['m05-11', 'm02-13']],
    ],
    resume: '<ul><li>为一个 ERC-4626 收益金库编写威胁模型、权限表和上线清单（38 项）；用 Foundry 写 6 个不变量测试和 1 组属性模糊测试，复现并修复首存通胀攻击；同一组不变量改写成链上监控脚本，在分叉主网重放历史攻击时 2 个区块内触发告警（数字以你自己的实测为准）。</li><li>开发 Safe 多签签名前核验工具：独立重算 safeTxHash，解码 MultiSend 子调用，按白名单策略报告 delegatecall、调用 Safe 自身、gas 退款等 6 类风险；用 Bybit 和 Radiant 事件的公开交易做回归用例。</li></ul>',
    avoid: [
      '只写“熟悉各类合约漏洞”，没有一个自己找到、复现或修复过的问题。',
      '作品集只有审计报告，看不出你懂权限运营、部署、监控和应急；项目方岗位更看重后者。',
      '复盘公开事故时照抄别人的分析，面试官追问“你们协议里怎么防”就答不上来。',
      '把在主网上“测试”别人合约的经历写进简历。未经授权的测试可能违法，也是招聘方的红线。',
      '堆砌工具名（Slither、Certora、Forta、Hypernative），但讲不出任何一个工具的误报怎么处理。',
    ]
  },
  mock: { scene: '技术二面 · 场景面 60 分钟 · 借贷协议安全团队', turns: [
    ['面', '我们下周要上线一个新的借贷市场，抵押品是一种新的收益型代币。你作为安全工程师，上线前要看什么？'],
    ['差', '我会先跑一遍 Slither，然后看看审计报告有没有高危问题，没有就可以上线。', '只看了代码层面，而且把审计当作结论。没有提预言机、流动性、代币本身的特殊行为、额度和监控。'],
    ['好', '分三块看。第一是代币本身：能不能升级、管理员能不能增发或冻结、有没有转账收费或 rebase，这些会让我们按“声明数量”记账出错。第二是估值：用什么预言机，能不能在一笔交易里被操纵，链上流动性够不够支撑清算。第三是上线方式：先设一个较低的供应上限，监控跑一段时间再分阶段提高，对方合约的升级和权限变更要进告警。', '结构清楚，覆盖了集成尽调的核心风险，并给出“小额度试运行、分阶段放量”的落地方式。'],
    ['面', '这个代币的价格只有一个 DEX 池子，深度大约 200 万美元。你怎么看？'],
    ['好', '那就不能直接用这个池子的现货价格，闪电贷可以在一笔交易内把它拉高再借走资产。至少要用有防操纵设计的价格源，比如足够长窗口的 TWAP，或者以底层资产价值加汇率计算；同时供应上限要和清算时能卖出去的量匹配，200 万的深度意味着上限不能太高，否则清算时会产生坏账。', '指出了价格操纵和清算流动性两个风险，并把它们转成具体的参数约束。'],
    ['面', '上线三天后，凌晨两点，监控报警：这个市场在 4 个区块内被借走了 800 万美元。你是值班的人，接下来 10 分钟做什么？'],
    ['差', '我先看攻击交易，搞清楚是哪个函数出了问题，确认是漏洞后再找负责人商量要不要暂停。', '顺序反了。攻击可能还在持续，每多等一分钟就多损失一部分；而且值班的人应该有权直接暂停。'],
    ['好', '先让守护者暂停这个市场的借款和存入，保留还款和取出；在作战群里拉人，指定事件指挥。暂停后再用 <code>cast run</code> 重放攻击交易定位原因。同时联系 SEAL 911，把攻击者地址发给主要交易所和稳定币发行方申请冻结。对外先发一条简短公告：已发现异常、相关市场已暂停、正在调查。', '先止血再调查，暂停的范围有取舍，同时启动了外联和沟通，符合应急手册的顺序。'],
    ['面', '如果暂停函数本身就在被攻击的那个合约里，而攻击者正在用的就是还款路径呢？'],
    ['好', '那要看暂停的粒度。如果合约支持按函数暂停，就单独停掉被利用的路径，接受短时间内用户也不能还款的代价，因为损失在继续扩大。如果只有全局暂停，就全局暂停。这也是我上线前会检查的点：暂停要能按函数、按市场分级，并且事先在分叉链上演练过。', '能在两个坏选项之间做取舍，并把问题追溯到上线前的设计检查。'],
    ['面', '事情处理完了，你写复盘报告，重点写什么？'],
    ['好', '时间线精确到区块和分钟；根因；损失和用户补偿方案；以及三个“为什么”：为什么测试没发现、为什么上线审查没拦住、为什么告警到暂停用了这么久。每一条都对应一个有负责人和截止日期的改进项。', '复盘落到流程改进，而不是只写技术根因。'],
  ] },
  ask: [
    '安全团队现在几个人，分别负责合约、基础设施还是运营？——判断你入职后是“一个人管全部”还是专注一个方向。',
    '上线一个新合约或新集成，安全团队有没有否决权？上一次否决是什么时候？——看安全在组织里是否真的有话语权。',
    '守护者和多签的签名人是谁？签名前有没有独立的核验流程？——看运营安全是否落地。',
    '最近一次应急演练或真实事件是什么时候？复盘报告公开了吗？——看应急体系是否经过检验。',
    '值班怎么安排？出事时谁有权限暂停协议？——了解你的值班压力和授权范围。',
    '赏金计划的上限是多少，过去一年收到过几份有效报告？——看团队是否认真对待外部白帽。',
  ],
  red: [
    '协议管理大额资金，但升级权限在一个普通地址（EOA）手里，也没有时间锁，团队还觉得“没问题”：你入职后要为这个风险背锅。',
    '要求安全团队在发布前一天才拿到代码，且“不能影响上线时间”：安全只是挂名。',
    '面试作业要求你在主网上对某个真实协议做“测试”，或者让你帮忙“看看某个合约能不能拿到钱”：可能涉及违法行为。',
    '面试中要求你运行对方给的“测试项目”或安装特定软件，或者连接钱包签名：朝鲜黑客常用的假招聘手法，用于植入木马或盗币。',
    '无法说明公司主体和发薪主体，只用代币发薪且没有锁仓和归属条款：你的收入完全取决于币价和团队信用。',
  ],
  check: [
    '能说出协议从设计到运营的五个安全关口，以及每个关口的产出物。',
    '能讲清可升级合约部署时的三个常见坑：未初始化、存储冲突、权限未移交。',
    '能画出“守护者暂停、自动熔断、时间锁升级”的权限分层，并解释“停得快、开得慢”。',
    '能复盘 Radiant 和 Bybit 的攻击链，并说出签名前核验的四个步骤。',
    '能不看资料写出 safeTxHash 的计算方式，并用独立工具验证。',
    '能为一次新集成列出合约权限、代币行为、预言机、流动性、持续监控五类检查项。',
    '能说出 DApp 前端的五类攻击入口，各配一个真实案例和防护。',
    '能写出金库的两个不变量，并用模糊测试复现首存通胀攻击。',
    '能按“止血、定位、沟通、恢复、复盘”讲完一次资金异常流出的应急，并说清自动暂停机器人的权限边界。',
    '能解释时间锁队列里出现恶意提案时的处置步骤。',
  ],
  sources: [
    ['Mysten Labs：Senior Security Engineer, DeFi（2026）', 'https://jobs.electriccapital.com/companies/mysten-labs/jobs/94786746-senior-security-engineer-defi'],
    ['BNY：Blockchain Security Engineer (Smart Contract)（2026）', 'https://freehire.me/jobs/blockchain-security-engineer-smart-contract-bny-xrf67o32'],
    ['Morpho：Head of Security', 'https://jobs.ashbyhq.com/morpho/ed97697e-2dd2-4b9e-b8b4-1a3d9c288db9'],
    ['Uniswap Labs：Application Security Engineer', 'https://jobs.ashbyhq.com/uniswap/1862042f-2773-4b07-a38a-5228e942ace8'],
    ['Ethena Labs：Staff/Senior Security Engineer - DeFi（已关闭）', 'https://www.workingnomads.com/jobs/staffsenior-security-engineer-defi-ethena-labs'],
    ['Lido：Senior SecOps Engineer', 'https://4dayweek.io/job/senior-secops-engineer-at-lido-b434127b'],
    ['Trail of Bits：The Trail of Bits hiring process', 'https://blog.trailofbits.com/2022/06/28/the-trail-of-bits-hiring-process/'],
    ['Trail of Bits：Balancer hack analysis and guidance for the DeFi ecosystem', 'https://blog.trailofbits.com/2025/11/07/balancer-hack-analysis-and-guidance-for-the-defi-ecosystem/'],
  ]
});
})();
