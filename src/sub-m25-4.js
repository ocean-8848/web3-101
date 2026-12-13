/* ---------- M25 Web3 安全（4/5）：M25.4 链上监控与应急响应 ---------- */
(() => {
CUR = 'm25-4';
roleGuide({ id: 'm25-4', role: '链上监控与应急响应', nav: '链上监控与应急响应', title: 'M25.4 链上监控与应急响应：面试指导', desc: '读 trace 还原攻击、把攻击模式写成检测规则、主持出事后的前 30 分钟、跨链盯住被盗资金；15 道高频题',
  jd: [
    ['熟悉 DeFi 攻击模式与合约漏洞，能用 Phalcon、Tenderly、Dedaub 等工具分析攻击交易', '给一笔真实攻击交易的哈希，限时讲清攻击路径、根因和损失，再追问“你会怎么检测它”', '3 篇自己写的攻击复盘，每篇附 Foundry fork 复现（<a href="#m02-10">M02.10</a>、<a href="#m02-13">M02.13</a>）'],
    ['能把威胁假设变成生产检测：选信号、定阈值、处理边界情况、验证效果；衡量精确率和召回率（Chainalysis Hexagate 一类岗位）', '问误报怎么压、攻击者怎么绕过你的规则、规则上线前怎么验证', '一个公开的规则仓库：每条规则附回测表（命中了哪些历史事件、一周误报多少条）；本篇实操题 1'],
    ['担任事件指挥（Incident Commander），编写和维护应急手册（runbook），参加 on-call 轮值', '场景题：凌晨被攻击，你值班，说出前 30 分钟每一步；追问暂停权限、对外沟通、白帽救援', '给 <a href="#m16-4">M16.4</a> 毕业项目金库写的应急手册，加一次桌面演练（tabletop）的记录和实测耗时'],
    ['跨链、跨桥、经混币器追踪资金；地址聚类、OSINT，把结果转成拦截和冻结动作（Hypernative、Chainalysis Hexagate 的检测与响应岗）', '给攻击者地址，让你说追踪思路、冻结点在哪里、每一跳的置信度怎么写', '一份跨 EVM、BTC、TRON 的追踪报告，每一跳写依据和置信度（<a href="#m12-5">M12.5</a>）'],
    ['Python 或 Go，加上熟练的 SQL；会用 Dune 一类平台做查询和看板', '现场写一段 SQL 或脚本：找出某合约 1 小时内净流出最大的地址，或者给一条告警去重', '一个 Dune 看板：盯一个协议的资金流、权限事件和大额提款'],
    ['Web2 安全运营背景：EDR、MDM、SIEM、办公账号与终端（Asymmetric Research 应急岗写明）', '问私钥泄露、签名者被钓鱼、预签名交易这类“链下入口”的事件怎么查、怎么止损', '复盘 2025 年 Bybit 和 2026 年 Drift 两起事件的链下入口，说清监控能看到什么、看不到什么'],
    ['会用 AI 提升调查与检测效率（2026 年多家 JD 新增）', '问你怎么用大模型辅助读 trace、写规则，又怎么核验它的结论', '一段可复现的工作流：模型给出初稿，你用 trace 和 fork 复现逐条核对，并记录它错在哪里'],
  ],
  titles: [
    { id: 'researcher', n: '链上威胁检测研究员', en: 'Security Researcher (Onchain Threat Detection)', alias: ['Security Research Engineer', 'Senior Security Researcher', 'Web3 Security Specialist', 'Web3 安全研究员', '链上安全研究员'],
      who: '给检测引擎提供攻击模式：分析真实攻击，产出检测启发式、规则、模拟用例和攻击复盘。',
      week: ['看昨晚的高危告警和公开事件，挑 1–2 起读 trace，判断引擎有没有提前报出。', '把漏报的攻击写成新规则或新特征，在 fork 上模拟，确认能触发。', '回测新规则：历史攻击命中几起，最近一周正常交易误报几条。', '研究一条新链或一类新协议（新的借贷市场、跨链桥），列出攻击面和可观测信号。', '写一篇事件分析，给检测工程、客户和销售团队用。'],
      not: '不是审计师：审计在上线前找某个项目的漏洞，这里研究“一类攻击在链上长什么样”，产出给所有客户用的检测逻辑，审计岗见 <a href="#m25-1">M25.1</a>。不负责把规则做成高并发服务，那是检测平台工程师。不追踪暗网和诈骗团伙，那是威胁情报分析师（Blockaid、Chainalysis、TRM 都单独招），备考见 <a href="#m22-2">M22.2</a>。交易所内部 SIEM、EDR 告警是 <a href="#m19-5">M19.5</a> 的检测与应急响应岗。',
      duties: [
        ['Hypernative：为实时检测引擎开发启发式、规则集、模型和研究驱动的检测逻辑', '把一类攻击（价格操纵、权限接管、跨链伪造消息）拆成可观测信号，写成规则，附触发条件和误报说明', '给一笔真实攻击交易，限时讲清攻击路径，再问“哪个区块、哪个信号最早能报”', '本篇实操题 1 的规则仓库，每条规则附回测表（<a href="#m02-10">M02.10</a>）'],
        ['Hypernative、Blockaid：研究真实攻击，包括正在发生的攻击，覆盖合约、协议、跨链桥、经济机制和链下基础设施', '事件发生后几小时内出复盘：根因、调用路径、损失、引擎是否检出；没检出就补规则', '给一段 trace 或反编译代码，问哪一步是攻击核心', '3 篇攻击复盘，各附 Foundry fork 复现（<a href="#m02-13">M02.13</a>）'],
        ['Blockaid：编写 PoC 攻击和模拟来测试威胁场景，和工程团队把检测能力接进链上攻击检测系统', '用 fork 和交易模拟重放攻击，生成正样本；规则交给工程团队上线后，盯住线上命中情况', '问怎么在交易上链前用模拟判断它有害，追问模拟结果和真实执行不一致的情况', '一个模拟脚本：输入一笔交易，输出余额变化和告警结论'],
        ['币安（APAC 远程合同岗）：研究新链和 DeFi 项目的架构风险，把结论转成钱包的检测规则和拦截策略', '新链接入前列攻击面；和钱包团队商量规则怎么拦恶意授权和假代币，又不误伤正常用户', '问钱包签名前要拦哪几类交易，误拦了用户怎么办', '一份新链安全评估和 5 条钱包拦截规则（<a href="#m10-6">M10.6</a>）'],
        ['Chainalysis（Hexagate 团队，特拉维夫）：设计和改进攻击检测模型与框架；Python、Go、Rust，做过 LLM Agent 产品加分', '要写生产代码，不只写报告：特征提取、打分模型；用大模型辅助读 trace，再人工逐条核对', '现场用 Python 处理一批交易数据；问你用大模型做过哪些研究工作，怎么核验它', '一段可复现的 AI 辅助分析流程，记下模型错在哪里'],
      ],
      lv: ['初级 / 中级：能读 trace，讲清常见攻击的根因，会用 Foundry 复现。Blockaid 和 Hypernative 写了 5 年以上安全研究经验，但公开复盘和 PoC 同样有分量。', '资深：多考新攻击类型怎么建模（治理、多签、链下签名入口），规则怎么分层打分，检出率怎么衡量，以及怎么带新人做研究。'],
      must: ['一起新型攻击昨天发生，你们的引擎没报。今天你怎么确认原因、怎么补规则、怎么证明新规则不会天天误报？', '交易上链前的模拟能拦下哪类攻击，拦不下哪类？举一个模拟结果和真实执行不一致的例子。', '同一条规则要覆盖 EVM 和 Solana，哪些信号能通用，哪些必须按链重写？'],
      study: ['m02-10', 'm02-13', 'm02-9', 'm06-8'],
      src: [['Hypernative · Security Research Engineer', 'https://www.comeet.com/jobs/hypernative/8A.00E/security-research-engineer/81.262', '2026-11'], ['Chainalysis（Hexagate 团队）· Senior Security Researcher', 'https://jobs.ashbyhq.com/chainalysis-careers/434a8589-184b-4e2e-bc70-0db248e1cee7', '2026-11'], ['Blockaid · Security Researcher', 'https://freehire.me/jobs/security-researcher-blockaid-tfgooc2x', '2026-06'], ['Binance · Web3 Security Specialist（已关闭）', 'https://freehire.me/jobs/web3-security-specialist-binance-t4vgx5gi', '2026-07']] },
    { id: 'detection-eng', n: '链上检测平台工程师', en: 'Software Engineer, Detection', alias: ['Senior Software Engineer - Detection', 'Senior Software Engineer, Hexagate', 'Blockchain Security Software Engineer', 'Web3 Security Engineer (Onchain Monitor)', '链上监控开发工程师'],
      who: '把研究员的规则变成实时处理多链数据的服务，产出数据管道、检测引擎、告警路由和自动响应集成。',
      week: ['处理管道告警：某条链的 RPC 延迟或重组导致漏块，补数据，修幂等。', '把研究员新写的一组规则接进检测引擎，补单元测试和回放测试。', '做回测和前测（forward test）：新规则在影子模式跑一周，看命中数和延迟。', '压端到端延迟：从出块到告警发出，目标是几秒内。', '接一个新客户集成：webhook、SIEM，或者调用自动暂停合约。'],
      not: '不以攻击研究和写复盘为主，那是检测研究员；也不是普通后端，面试一定问攻击检测、误报和重组。交易所内部日志的 SIEM 检测是 <a href="#m19-5">M19.5</a> 的检测与应急响应岗；Chainalysis 同时在招的 Threat Detection Engineer 也是企业内部 SIEM 岗，投递前看职责。',
      duties: [
        ['Chainalysis Hexagate：构建实时管道，高吞吐地接入、规范化、富化和路由多链数据', '多个 RPC 订阅新区块和日志，处理重组回滚、乱序和重复；按链和协议分区', '系统设计：每秒数万事件的多链告警系统，追问重组、背压、幂等', '一个支持重组回滚的小型索引器（<a href="#m01-8">M01.8</a>）'],
        ['Chainalysis Hexagate：检测引擎组合内部监控 DSL、统计与异常模型、ML 模型和威胁情报，再把检测结果转成告警、自动化和 webhook、SIEM 集成', '维护规则 DSL 的解析和执行；告警按严重级别路由；触发自动暂停时只用专用的暂停权限', '问规则 DSL 怎么设计，才能让研究员自己写规则又不拖慢引擎', '把本篇实操题 1 的检测器改成可配置规则，并附测试'],
        ['Hypernative：设计和实现区块链攻击的实时检测；对启发式做回测和前测；持续衡量和调优检测效果', '给每条检测建离线回放和线上指标：检出率、误报数、告警延迟；每周调阈值', '现场写 Python 或 SQL：找出一小时内净流出最大的地址，再给告警去重', '一张规则指标表：命中了哪些历史事件、一周误报几条、平均告警延迟（<a href="#m12-4">M12.4</a>）'],
        ['Chainalysis 威胁情报管道：采集和转换与合约、攻击有关的链上数据，交给研究员和下游产品；负责数据质量、监控和故障处理', '给攻击事件库建数据模型；每批数据做校验，失败能重跑；和研究员一起定需求', '问管道出错一周都没人发现，你怎么设计监控和校验', '一个攻击事件数据集，加上它的数据质量检查脚本'],
      ],
      lv: ['初级 / 中级：后端基本功（Python、Go 或 Rust，加 SQL），能讲清一条实时管道怎么做幂等和重组处理。Hypernative 和 Chainalysis 都写了 5 年以上生产系统经验。', '资深：多考分布式系统设计（背压、延迟、多租户），规则引擎和 DSL 设计，用大模型把自然语言转成监控规则的可靠性，以及线上稳定性和 on-call。'],
      must: ['链上发生 3 个块的重组，引擎已经为被回滚的交易发了告警，还触发了自动暂停。系统该怎么设计，才能又快又不出错？', '一组规则回测表现很好，上线后告警延迟从 3 秒涨到 40 秒。你怎么排查？', '客户说“帮我盯住金库的大额流出”，你想让大模型把这句话生成规则。怎么保证生成的规则可验证、不会悄悄漏报？'],
      study: ['m01-8', 'm12-4', 'm04-15', 'm16-4'],
      src: [['Hypernative · Senior Software Engineer - Detection', 'https://www.comeet.com/jobs/hypernative/8A.00E/senior-software-engineer---detection/D1.D61', '2026-11'], ['Chainalysis · Senior Software Engineer, Hexagate（已关闭）', 'https://jobs.techstars.com/companies/chainalysis/jobs/69395439-senior-software-engineer-hexagate', '2026-03'], ['Chainalysis · Senior Software Engineer – Threat and Program Intelligence', 'https://jobs.ashbyhq.com/chainalysis-careers/9d8d56f5-eed0-4845-a470-c8fead95ee92', '2026-12']] },
    { id: 'ir', n: 'Web3 安全事件响应工程师', en: 'Security Engineer, Incident Response (Web3)', alias: ['Incident Commander', 'Security Response Engineer', 'Threat Intelligence Analyst, Hacks', 'Blockchain Security Engineer (Incident Response)', '应急响应负责人'],
      who: '协议或生态被攻击时担任事件指挥，产出处置时间线、对外通报、冻结和追踪请求、复盘报告和应急手册。',
      week: ['没有大事件时，更新应急手册和联系人表：交易所、稳定币发行方、SEAL 911、链上分析公司。', '主持一次桌面演练，记录每一步耗时，找出卡点。', '轮值 on-call：处理升级上来的告警，判断要不要拉起战时室。', '检查监控覆盖：链上告警和 Web2 侧日志（EDR、办公账号、云）是否都进了值班渠道。', '有事件时：拉群、分工、记时间线，同时推动暂停、冻结和对外通报，事后写复盘。'],
      not: '不是写检测规则的主力，那是检测研究员和平台工程师；不做长期资金追踪和执法协作，那是链上调查，见 <a href="#m22-2">M22.2</a>。和交易所的检测与应急响应岗（<a href="#m19-5">M19.5</a>）也不同：那边处理公司内网、云和终端事件；这里的事件多在链上和生态里，要协调协议方、白帽、交易所和发行方。',
      duties: [
        ['Asymmetric Research（Solana SIRN）：担任事件指挥，从发现到事后复盘全程负责；评估范围、严重级别和影响，协调内外部各方', '开战时室，指定记录员、对外发言人和技术负责人；每 15 分钟更新一次状态', '场景题：凌晨协议被攻击，说出前 30 分钟每一步（本篇题库“事件处置”）', '一次桌面演练记录和实测耗时（<a href="#m02-12">M02.12</a>、<a href="#m16-4">M16.4</a>）'],
        ['Asymmetric Research：开发和调优遥测，包括链上事件监控和基础设施检测；编写 SIRN 专用手册；要求 Web2 安全运营背景（EDR、MDM、Google Workspace）', '按入口写手册：合约漏洞、私钥泄露、签名者被钓鱼、前端被篡改、RPC 被劫持，每种写清止血动作', '问签名者被钓鱼时链上监控能看到什么、看不到什么', '一份按入口分类的应急手册'],
        ['TRM Labs（Hacks 方向负责人）：大型攻击发生时指挥 TRM 的响应：分诊、跨团队协调、内外部沟通、事后报告；几小时内让客户知道要拦哪些地址', '公开报告出来后几小时内确认被盗地址、金额、攻击类型，推给交易所和客户；持续更新资金去向', '问攻击刚发生，哪些信息先发、发给谁、置信度怎么写', '一份事件通报模板，加一次真实事件的时间线复盘（<a href="#m12-5">M12.5</a>）'],
        ['Chainlink Labs：主导高危事件，参加 on-call 轮值，把手册自动化，组织桌面演练；用 Sigma 写和调检测', '每次事件的教训都变成一条检测或一处手册修改，跟到关闭', '问复盘报告对内版和对外版怎么写（本篇题库）', '一份复盘报告：时间线、根因、影响、改进项和负责人'],
        ['BNY：为数字资产平台建威胁检测和监控，定分级告警和升级流程；熟悉托管、钱包、密钥管理和交易流程的威胁，例如密钥泄露、交易被篡改', '把托管和签名流程的威胁场景写成检测需求和升级规则', '问签名流程被篡改时第一步做什么', '托管签名流程的威胁模型和升级表（<a href="#m08-5">M08.5</a>）'],
      ],
      lv: ['初级 / 中级（Asymmetric Research 要 3 年以上）：会读 trace、懂 DeFi 攻击，也有 Web2 安全运营基本功；能按手册执行，讲清一次自己处理过的事件。', '资深 / 负责人（Asymmetric Research 合同岗要 7 年以上，TRM 要 5 年以上）：多考事件指挥、跨组织协调、对外沟通的分寸、值班排班和覆盖率的论证。'],
      must: ['你是事件指挥，攻击还在继续，技术负责人坚持先查清根因再暂停。你怎么拍板？', '被盗的 USDC 和 USDT 正在跨链转移。你给 Circle、Tether 和交易所发冻结请求，内容写什么？多久跟进一次？', '事后发现入口是一名签名者的电脑被植入木马，链上监控在攻击前完全没报。复盘里你写哪几条改进项？'],
      study: ['m02-12', 'm16-4', 'm12-5', 'm08-4'],
      src: [['Asymmetric Research（Wormhole 招聘页）· Security Engineer - Incident Response（已关闭）', 'https://jobs.jumpcrypto.com/companies/wormhole-2/jobs/86396908-security-engineer-incident-response', '2026-07'], ['TRM Labs · Senior / Staff Threat Intelligence Analyst, Hacks', 'https://jobs.ashbyhq.com/trm-labs/db211fc3-b7d2-4834-a696-99b03baf9ad1', '2026-09'], ['Chainlink Labs · Security Response Engineer, Incident Response（已关闭）', 'https://jobs.framework.ventures/companies/chainlink/jobs/65239888-security-response-engineer-incident-response', '2026-01'], ['BNY · Blockchain Security Engineer (Threat Detection, Security Monitoring, Incident Response)', 'https://freehire.me/jobs/blockchain-security-engineer-threat-detection-security-monitoring-incident-response-cloud-security-bny-arvivvav', '2026-11']] },
    { id: 'solutions', thin: '样本只来自 2 家公司，岗位边界可能随公司不同差别很大。', n: '链上安全解决方案工程师', en: 'Security Solutions Engineer (Onchain Monitoring)', alias: ['Senior Security Solutions Engineer', 'Technical Solutions Engineer', 'Sales Engineer', 'Presales Engineer', '售前工程师（链上安全）'],
      who: '在监控厂商面向客户，帮交易所、协议和机构把监控、拦截和响应方案配好、跑起来，产出监控方案、定制规则、集成脚本和 POV 结果。',
      week: ['和 2–3 个客户开会：看他们的资产、合约和权限，定监控和响应方案。', '用 Python 写定制监控逻辑和集成（webhook、Slack、SIEM、自动暂停）。', '跑一个 POV：在客户合约上开影子监控两周，汇报命中和误报。', '给客户团队做培训；把客户反馈整理给产品和研究团队。', '有客户被攻击时陪同响应：解读告警，协助暂停或拦截。'],
      not: '不是销售：要能自己写脚本、配规则、读 Solidity。也不是研究员：不负责发现新攻击类型，而是把现有检测能力配进客户场景。厂商内部的事件响应和客户陪同响应也不同，前者见本页“Web3 安全事件响应工程师”。',
      duties: [
        ['Hypernative：帮客户分析 Web3 资产、评估安全状况和风险，建议监控配置，制定覆盖预防、检测和应急的监控与响应方案', '给每个客户写监控方案：盯哪些合约、哪些权限事件、阈值多少、告警发给谁、谁有权暂停', '给一个借贷协议，让你现场说要配哪些监控（本篇题库第 1 题）', '为 <a href="#m16-4">M16.4</a> 毕业项目金库写一份监控与响应方案'],
        ['Hypernative：按客户环境配置和定制平台，包括定制规则、集成和 Python 脚本', '写定制规则和告警路由；排查“告警没收到”“误报太多”这类工单', '现场写一个小脚本：订阅事件、过滤、发 webhook', '一个开源的监控脚本和部署说明（<a href="#m04-15">M04.15</a>）'],
        ['Blockaid：从首次沟通到 POV 再到成交，负责技术评估；摸清客户架构、威胁模型和交易流程，按客户实际情况配置集成、策略和监控', '跑 POV：先定成功标准，再接客户数据，每周汇报结果', '模拟演示：给交易所安全负责人讲清产品能拦什么、不能拦什么', '一份 POV 计划书：目标、指标、时间表'],
        ['Chainalysis Hexagate：为合约、交易和链上实体设计和部署定制实时监控；帮客户集成 API、SDK 和监控规则；要求能读 Solidity', '读客户合约，找出关键函数和权限，转成监控项；有新攻击出现时主动提醒受影响的客户', '给一段合约，让你列出该监控的函数和事件', '读 3 个协议的合约，各写一页监控清单（<a href="#m02-8">M02.8</a>）'],
      ],
      lv: ['初级 / 中级：Web3 安全基础、Python 脚本和 API 集成，能把复杂概念讲清楚。Blockaid 要 4 年以上售前或解决方案经验。', '资深：多考大客户的整体方案、POV 赢单率、跨时区陪客户处理事件，以及把客户需求推成产品功能。'],
      must: ['客户是一家交易所，想用你们的产品防止热钱包被盗。你先问哪五个问题，再给什么方案？', 'POV 两周后客户说误报太多。你怎么判断是规则问题、配置问题，还是客户预期问题？', '客户凌晨被攻击，打电话问“你们的告警为什么没响”。电话里你先做什么，事后怎么复盘？'],
      study: ['m16-4', 'm02-8', 'm04-15', 'm02-12'],
      src: [['Hypernative · Senior Security Solutions Engineer - US', 'https://www.comeet.com/jobs/hypernative/8A.00E/senior-security-solutions-engineer---us/21.F6B', '2026-11'], ['Hypernative · Senior Security Solutions Engineer - EMEA', 'https://www.comeet.com/jobs/hypernative/8A.00E/senior-security-solutions-engineer---emea/AB.47C', '2026-12'], ['Blockaid · Sales Engineer Singapore', 'https://www.comeet.com/jobs/blockaid/69.00B/sales-engineer-singapore/3A.47C', '2026-11'], ['Blockaid · Sales Engineer NYC', 'https://www.comeet.com/jobs/blockaid/69.00B/sales-engineer-nyc/82.373', '2026-12']] },
  ],
  rounds: [
    ['招聘方初筛', '电话或视频 20–45 分钟', '方向对口（检测工程、事件响应、链上调查三者偏哪一个）；时区与 on-call；英文沟通', '说不清自己想做检测还是做调查；不能接受夜间轮值'],
    ['用人经理面', '45–60 分钟', '深挖一次你分析过的事件：你独立确认了什么，用了什么工具，花了多久', '只会复述推特或安全公司快讯里的结论，讲不出自己从 trace 里看到了什么'],
    ['技术评估（实操）', '30–90 分钟现场题；部分公司改成限时提交的分析报告', '给一笔攻击交易讲攻击路径；或写一条检测规则、一段 SQL；读一段反编译代码', '只看代币转移列表，不看调用树；规则没有误报评估；把“有闪电贷”当成攻击'],
    ['场景面 / 桌面演练', '45–60 分钟', '模拟事件：你是事件指挥，面试官不断给新信息（暂停没上链、资金开始跨链、有人在公开频道发漏洞细节）', '先分析后止血；忘了对外沟通和私有交易；所有事都自己做，不分派角色'],
    ['终面 / 交叉面', '2–5 轮，每轮 30–60 分钟', '写作与汇报、跨团队协作、处理敏感信息的分寸', '报告结论不带置信度；在面试里随口点名“某个人就是攻击者”'],
  ],
  roundsNote: '<p>这个方向的公开面经很少。TRM Labs 在官网公开了流程：招聘方 30–45 分钟、用人经理 45–60 分钟、按岗位定的技术评估 30–60 分钟、最后 90 分钟以上的 3–7 场一对一或小组面，评分用统一题库和评分表。其他安全公司（Hypernative、Blockaid、Chainalysis Hexagate、BlockSec、慢雾）和协议方的具体流程查不到可靠来源，上表是 JD 和公开招聘流程里反复出现的常见做法。共同点是一定会给一笔真实攻击交易让你现场分析。这个岗位需求实在：SEAL 在 2025 年处理了 1,800 多张求助工单、组织了 125 个以上的战时室（war room），最常见的事件类型是私钥或助记词泄露。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '读懂交易、EVM 调用和事件日志；用 <code>cast run</code> 在本地重放 3 笔公开攻击交易，画出调用树', ['m01-4', 'm02-1', 'm02-13']],
      ['第 3–5 天', '常见漏洞与它们在 trace 里的“指纹”；挑 3 起事件写复盘，用 Foundry fork 复现其中一起', ['m02-8', 'm02-9', 'm02-10']],
      ['第 6–8 天', '检测工程：给毕业项目金库写 5 条规则，做本篇实操题 1，在历史数据上算误报和漏报', ['m16-4', 'm01-8', 'm04-11']],
      ['第 9–11 天', '应急：写应急手册和联系人表，演练前 30 分钟；白帽救援、私有交易、Safe Harbor', ['m02-12', 'm04-7', 'm08-4']],
      ['第 12–14 天', '资金追踪：聚类、跨链衔接、冻结点；用 Dune 做一个地址观察看板；按本页 15 题和模拟面试各过两遍', ['m12-5', 'm12-4', 'm06-12']],
    ],
    w4: [
      ['第 1 周', '补基础：交易结构、EVM、Solidity 常见漏洞、代理与升级；会读调用树和事件', ['m01-4', 'm02-1', 'm02-8', 'm02-9', 'm02-11']],
      ['第 2 周', '攻击分析：审计工具、字节码反编译；复盘 5 起事件，复现其中 2 起，熟悉借贷和 DEX 的攻击面', ['m02-10', 'm02-13', 'm05-3', 'm10-6']],
      ['第 3 周', '检测与自动化：索引器、预言机与 keeper、MEV 与私有交易；做出规则仓库和回测报告', ['m01-8', 'm04-11', 'm04-7', 'm16-4']],
      ['第 4 周（前半）', '应急与追踪：团队 OpSec 与战时室、多签、链上取证；补齐 BTC、TRON、Solana 的追踪方法', ['m02-12', 'm08-4', 'm12-5', 'm06-1', 'm06-11', 'm06-8']],
      ['第 4 周（后半）', '整理作品 README 和复盘文章，按本页 15 题和模拟面试各过两遍，录音回听', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 检测与告警 ---------- */
    { sub: '检测与告警', q: '一个金库或借贷协议上线后，至少要监控哪些链上事件和指标？各给一个示例阈值。', lv: '初', type: '八股',
      pts: ['资金流（示例阈值）：单笔或 10 分钟内净流出 &gt; TVL 的 5%；1 小时内 TVL 变化 &gt; 30%；份额价格单块下跌 &gt; 0.5%。', '权限与治理：特权函数调用（setFee、upgradeTo、grantRole）、RoleGranted / RoleRevoked、多签签名者或门限变更、Paused / Unpaused、时间锁 CallScheduled，任何一次都告警，并核对是否有对应的治理提案。', '价格：预言机和第二来源偏差 &gt; 3%，或超过心跳时间没更新；稳定币喂价跌破 0.98；新上架抵押品的流动性深度。', '健康度：定时检查不变量（例如 totalAssets 与份额总量对应的偿付能力）；keeper 钱包余额和最近一次执行时间；监控进程自己的心跳，超过 15 分钟没心跳就报警。'],
      fu: ['时间锁本来就有 48 小时延迟，为什么还要监控 CallScheduled？', '阈值定多少合适？怎么调？'],
      trap: '只监控资金流出，不监控权限和治理事件。很多攻击的第一步是改权限、排队恶意提案或升级合约，等到资金流出时已经晚了。', ref: ['m02-10', 'm16-4'] },
    { sub: '检测与告警', q: '怎样把一个攻击假设变成能上线的检测规则？上线后怎么衡量和压低误报？', lv: '中', type: '八股',
      pts: ['从攻击模式写假设，再列可观测信号。例如“新部署、未验证的合约，在同一笔交易里借闪电贷并调用本协议的价格敏感函数”，信号是调用图、余额变化、事件、部署者的资金来源。', '先回测再上线：用历史攻击交易（如 DeFiHackLabs 收集的复现用例）算召回率（recall），用最近 N 天的正常交易算误报量和精确率（precision）。正常交易占绝大多数，“准确率”永远好看，不能用它评价规则。', '分阶段上线：先影子模式（shadow，只记录不告警）跑一两周，再按严重级别接入告警，最后才允许触发自动动作；每条规则有负责人、版本号和回滚办法。', '压误报：白名单已知的套利和清算机器人；按协议 TVL 设相对阈值；单一信号只记分，多个信号组合超过阈值才告警；同一事件聚合去重。', '对抗规避：攻击者会拆分交易、用开源合约、先小额试探。规则要看行为（余额变化、不变量被破坏），少依赖容易改的特征（合约是否开源、函数名）。'],
      fu: ['一条高严重级别规则一周误报 20 次，值班已经开始忽略它，你怎么办？', '为什么不能用“准确率”评价检测规则？'],
      trap: '规则写完直接上线报警，从不回测。结果要么误报淹没值班人（告警疲劳），要么对真实攻击漏报，而且没人知道是哪一种。', ref: ['m02-10', 'm12-4'] },
    { sub: '检测与告警', q: '设计一个实时攻击检测与自动暂停系统：发现疑似攻击时，能在几个区块内暂停协议。', lv: '高', type: '系统设计',
      pts: ['架构：从多个 RPC 订阅新区块和事件并互相校验，可选监听公开交易池，提前发现部署攻击合约、闪电贷调用等前兆；规则引擎跑多类检测：净流出、份额价格突变、预言机偏离、特权函数调用、不变量被破坏。', '分级响应：高置信度规则（不变量被破坏、单块净流出超阈值）直接自动暂停；中等置信度只告警，由值班人判断。合约里同时内置速率熔断（例如 1 小时净流出超过 TVL 的 10% 自动锁定提现），不依赖链下系统在线。', '暂停权限的安全：机器人用专用热钱包，只持有 Guardian 角色，只能调 <code>pause()</code>，不能转钱、升级或解除暂停；解除暂停走多签加时间锁。机器人私钥泄露，最坏后果只是误暂停。暂停交易走私有通道并预留足够 Gas。', '误报处理：每条规则先在历史数据上回测；暂停范围最小化，只停受影响的模块，尽量保留用户取出；每次误报都复盘、调阈值，并公告暂停原因。', '可靠性：检测服务多地域部署、互为备份，重复发暂停是幂等的；监控系统自己的心跳和 RPC 延迟；定期在 fork 或测试网上演练“攻击 → 检测 → 暂停”全链路，记录从告警到暂停的时间。'],
      fu: ['攻击在一笔交易内就完成了，自动暂停还有意义吗？（单笔攻击拦不住，但多数攻击会分多笔或跨多条链重复，暂停能保住剩余资金。）', '机器人私钥放在哪里？怎么轮换？'],
      trap: '把自动暂停交给一个能做所有管理操作的地址，或者设计成暂停后自动恢复。自动化的权限必须“只能停、不能动钱”，恢复必须由人经多签决定。', ref: ['m02-12', 'm02-10', 'm16-4'] },
    { sub: '检测与告警', q: '监控报警：一个刚部署、未开源的合约，部署者的 Gas 两小时前来自 Tornado Cash；字节码里硬编码了你们协议的地址和闪电贷提供方的函数选择器，但它还没被调用过。你怎么处理？', lv: '中', type: '场景排障',
      pts: ['判断：这是“攻击合约已部署、尚未执行”的典型前兆。从部署到执行可能只有几秒，也可能几小时；抓住了，就是最好的处置窗口。', '快速确认：用 Heimdall 或 Dedaub 反编译，看它会调用你们的哪些函数；在本地 fork 上模拟调用它的入口函数（它多半检查 <code>msg.sender</code>，模拟时用 <code>vm.prank</code> 冒充部署者），看协议会不会亏钱。', '并行行动：拉起战时室，把合约地址和模拟结果发给守护者多签；模拟显示能获利，就先暂停受影响模块，再继续分析。', '防扩散：不在公开渠道讨论细节；需要救援就走私有交易通道。', '也可能是误报：白帽、研究员、MEV 机器人也会部署类似合约。记下这次判断的依据，事后用来调规则。'],
      fu: ['模拟不确定（攻击依赖之后的某个价格），暂停的代价和不暂停的风险怎么权衡？', '攻击者用 CREATE2 在执行的同一笔交易里才部署合约，这类前兆检测还有用吗？'],
      trap: '因为“还没发生损失”，只开个工单等上班再看。部署前兆的价值全在执行之前那段时间。', ref: ['m02-13', 'm04-7', 'm02-12'] },
    { sub: '检测与告警', q: '2026 年 4 月 1 日，Solana 上的 Drift 在 12 分钟内被提走约 2.8 亿美元：攻击者事先骗安全委员会成员签下暗含管理权限的交易，委员会几天前刚迁移到 2/5 多签并去掉了时间锁。复盘：哪些信号在攻击前就能看到？你会写哪些规则？', lv: '高', type: '场景排障',
      pts: ['攻击前就能看到的链上变化：安全委员会迁移（签名者集合换了、门限降到 2/5）、时间锁被去掉、出现新的 durable nonce 账户。它们都属于权限与治理配置变更，应按最高级别告警并要求人工确认。', '攻击进行中的信号：新上架一个流动性极浅的抵押品（CVT，靠在 Raydium 小池子里对敲把价格推到约 1 美元）、预言机采用了这个价格、短时间大量提款（12 分钟 31 笔）。', '规则示例：权限、门限、时间锁变更 → 立即告警；新抵押品的流动性深度低于阈值 → 告警；全局或单账户提款速率超阈值 → 告警，并触发链上限速。', '链下也要配套：Solana 的 durable nonce 让签好的交易可以很久之后再执行，所以签名请求的来源、签名前独立解析交易内容，都是和监控配套的流程控制。', '结论：监控只能给出窗口，必须和链上约束配合（时间锁、提款速率上限、新抵押品额度上限）。时间锁被去掉后，监控能抢到的时间几乎为零。'],
      fu: ['durable nonce 和普通交易用的 recent blockhash 有什么不同？为什么它让“预签名”攻击成为可能？', '治理变更告警一个月才几次，怎么防止值班人看一眼就关掉？'],
      trap: '只盯资金流出。资金开始流出时已经是攻击的最后一步；门限、签名者、时间锁这类配置变更才是最早的信号。', ref: ['m06-8', 'm02-12', 'm04-11'] },
    /* ---------- 攻击分析 ---------- */
    { sub: '攻击分析', q: '常见 DeFi 攻击在交易调用轨迹（trace）里各有什么“指纹”？', lv: '初', type: '八股',
      pts: ['闪电贷 + 价格操纵：trace 开头借入大额、结尾归还；中间先大额兑换把某个池子的价格推偏，再调用读这个价格的借贷、铸造或清算函数。', '重入：在外部调用（转 ETH、ERC-777 或 ERC-721 的接收回调）返回之前，同一合约的函数被再次进入，trace 里能看到嵌套的调用。', '权限被盗或私钥泄露：没有复杂调用，管理员或多签地址直接调用 <code>upgradeTo</code>、<code>transferOwnership</code> 或直接转出；关键证据在更早的那笔权限变更。', '精度与舍入：同一操作被大量重复，每次只多拿一点。2025 年 11 月 Balancer V2 被利用，就是 batchSwap 里的舍入方向错误被反复放大。', '跨链消息伪造：目标链上的桥合约放出了资金，但在源链找不到对应的锁定或销毁事件。'],
      fu: ['攻击逻辑全写在攻击合约的构造函数里，trace 会有什么特点？', '看到一笔带闪电贷的交易，能断定是攻击吗？'],
      trap: '把“有闪电贷”等同于“攻击”。套利、清算、再融资每天都大量使用闪电贷；判断要看有没有价格被操纵、有没有一方异常亏损。', ref: ['m02-8', 'm02-9', 'm06-12'] },
    { sub: '攻击分析', q: '给你一笔攻击交易的哈希，你怎么读它的调用轨迹（trace），还原攻击步骤？', lv: '中', type: '场景排障',
      pts: ['先看概览：在区块浏览器里看发起地址、被调用的攻击合约（通常刚部署、未开源）、代币转移和各地址余额变化，先弄清“谁赚了、谁亏了、亏了多少”。', '拉完整 trace：<code>cast run &lt;txHash&gt; --rpc-url &lt;归档节点&gt;</code> 在本地重放交易，打印树状内部调用；也可以用 Tenderly、Phalcon 等可视化工具。要看每一步的栈和内存时，用调试器单步。', '按调用树分段：先找成对的闪电贷借入和归还；中间按顺序标出每一步调了哪个合约的什么函数、参数和返回值，重点看价格读取、存取款、铸造、清算这类改变记账的调用，以及回调发生在哪里。', '攻击合约没开源：用 Heimdall 或 Dedaub 反编译字节码，再对照 trace 里的函数选择器和参数理解逻辑。', '确认根因：在攻击前的状态上 fork，用 Foundry 按还原出的步骤重写攻击并复现获利；再查同一漏洞是否影响其他部署和其他链，并找出攻击者的准备交易（资金来源、部署合约）。'],
      fu: ['攻击分成多笔交易完成，怎么串起来？', '为什么重放交易要用归档节点？'],
      trap: '只看代币转移列表就下结论。转移列表只告诉你钱去了哪里，看不到价格是怎么被改的、哪一步读到了错误状态；根因要在调用树里找。', ref: ['m02-13', 'm12-5'] },
    { sub: '攻击分析', q: '用 Foundry 复现一笔链上攻击，并验证补丁确实有效。说出关键步骤和容易踩的坑。', lv: '中', type: '手写代码',
      pts: ['回到攻击前的状态：<code>vm.createSelectFork(rpcUrl, attackBlock - 1)</code>，RPC 用归档节点。同一区块里攻击前还有别的交易时，用 <code>vm.rollFork(attackTxHash)</code> 回到这笔交易执行前的状态。', '复现：把攻击逻辑写成测试合约，或用 <code>vm.etch</code> 直接放入攻击合约的字节码；用 <code>deal</code>、<code>vm.prank</code> 准备初始资金和身份；按 trace 的顺序调用。', '断言：攻击后各方余额变化和链上一致，差额只能来自手续费或取整；同时断言协议的不变量在攻击后被破坏，说明你复现的就是根因。', '验证补丁：在同一个 fork 上用 <code>vm.etch</code> 换上修好的实现（或走一遍真实的升级流程），再跑同一测试：攻击应当失败，正常存取应当仍然通过。', '保密：事件公开、其他部署修复之前，PoC 只放私有仓库；DeFiHackLabs 这类公开仓库适合练习。'],
      fu: ['复现出来的获利和链上差了几 wei，要紧吗？', '攻击依赖当时的区块时间或预言机刚更新的价格，fork 时怎么处理？（<code>vm.warp</code>、<code>vm.roll</code>，或 rollFork 到交易级状态。）'],
      trap: '在最新区块上 fork 复现。攻击后状态已经变了（池子被掏空、合约已暂停），复现失败却以为是分析错了。', ref: ['m02-4', 'm02-10'] },
    /* ---------- 事件处置 ---------- */
    { sub: '事件处置', q: '凌晨 3 点告警：协议的一个借贷市场 10 分钟内净流出 4,000 万美元，攻击者还在继续分批提取。你是值班，说出前 30 分钟每一步。', lv: '高', type: '场景排障',
      pts: ['0–5 分钟，先止血：按手册执行预授权的暂停（Guardian 多签或暂停机器人），只停受影响的市场；同时拉起战时室（语音 + 私密频道），指定事件指挥（IC）、记录员、对外沟通人。', '5–15 分钟，确认范围：读第一笔攻击交易的 trace，判断根因类别；查同一代码在其他市场、其他链上的部署是否也受影响，一并暂停；确认暂停交易已经上链、攻击确实停了。', '15–30 分钟，扩大保护面：联系 SEAL 911；把攻击者地址发给稳定币发行方和主要交易所；还有暂停不了的资金暴露，就评估白帽救援（私有通道发送、Safe Harbor 条款）。', '对外沟通：尽快发一条简短公告：“已知晓、已暂停、请勿与某合约交互、调查中”；不给未确认的根因和损失数字；前端先关掉存入入口。', '全程记录：每个动作的时间、执行人、交易哈希，供复盘和后续法律程序使用。'],
      fu: ['暂停交易因为 Gas 拥堵迟迟不上链，怎么办？', '值班人自己没有暂停权限，要叫醒多签签名者，怎样把这段时间压到最短？'],
      trap: '先花半小时读懂根因再决定是否暂停，或者在公开频道讨论漏洞细节。前者让攻击者继续提款，后者会引来模仿者和抢跑机器人。', ref: ['m16-4', 'm02-12'] },
    { sub: '事件处置', q: '同一漏洞还有约 2,000 万美元没被攻击者拿走，协议又没有暂停功能。白帽救援怎么做？技术和法律上各要注意什么？', lv: '中', type: '八股',
      pts: ['技术：复用攻击路径，把剩余资金转到协议事先指定的安全地址。救援交易必须走私有交易通道（如 Flashbots Protect 或直连区块构建者），发到公开交易池会被抢跑机器人原样复制。', '先在 fork 上完整模拟救援交易，确认不会因为状态变化而失败，也不会把钱留在中间合约里。', '法律：SEAL Whitehat Safe Harbor 是协议事先公开的要约，写明资金送回哪个地址、白帽奖励比例和上限、是否要求 KYC。它只覆盖“攻击正在发生”时的救援；协议没有采纳时，救援者可能承担法律风险，应先取得协议方的书面授权。', '协调：由战时室统一指挥，避免几个白帽同时动手、互相抢跑；所有救援交易记录在案，事后公开。', '更快的路：有些资产的发行方可以用合约里的管理权限直接收回。2025 年 11 月 Balancer 事件中，StakeWise 就用这种方式收回了大部分被盗的 osETH 和 osGNO。'],
      fu: ['救援交易还是被抢跑了，钱进了一个 MEV 机器人的合约，下一步做什么？', 'Safe Harbor 为什么不保护“自己发现漏洞、自己先动手转走资金”的人？'],
      trap: '用自己的钱包把救援交易直接发进公开交易池，或者没有授权就动手。前者把漏洞送给抢跑者，后者可能让白帽自己背上法律责任。', ref: ['m04-7', 'm02-12'] },
    { sub: '事件处置', q: '协议被盗后，怎样和交易所、稳定币发行方、链上分析公司协作，冻结或追回资金？', lv: '初', type: '八股',
      pts: ['立刻通知能冻结的人：被盗资金如果还是 USDT、USDC，联系 Tether、Circle 申请把攻击者地址拉黑（发行方合约有黑名单功能）；同时把攻击者地址和交易哈希发给主要交易所，资金一旦充进来就冻结账户。', '请求里附上：攻击交易哈希、攻击者地址、资金流向和每一跳的依据、损失金额、联系人。冻结通常需要法律依据，尽早报警或联系执法机构，交易所和发行方往往据此配合。', '链和验证者层面的干预很少见，而且有中心化争议。2025 年 5 月 Cetus 被盗约 2.23 亿美元，Sui 验证者拒绝处理攻击者地址的交易，冻结了约 1.62 亿美元，另外约 6,000 万美元已经跨链到以太坊，拦不住。', '谈判：用链上交易附言向攻击者提出归还方案，常见是给约 10% 的赏金、归还后放弃追责（具体由法务把关）；同时在官方渠道定期公布核实过的进展。', '时效：攻击者通常很快把稳定币换成 ETH、再经桥换成 BTC，冻结窗口以小时计；原生 ETH、BTC 没有中心化的冻结开关。'],
      fu: ['“可追踪”和“可追回”差在哪里？', '交易所要求你提供什么，才会冻结一个账户？'],
      trap: '以为协议自己能冻结攻击者的钱。冻结只能靠有权限的第三方（发行方、交易所，极少数情况下是链的验证者）。', ref: ['m12-5', 'm02-12', 'm16-4'] },
    { sub: '事件处置', q: '为一个 DeFi 协议设计应急响应体系：事件分级、角色、手册和演练。', lv: '中', type: '系统设计',
      pts: ['分级：按资金影响和是否仍在发生，分 SEV1–SEV3。SEV1（正在损失资金）允许值班人直接执行预授权动作，不用等开会。', '角色：事件指挥（IC，负责拍板）、技术负责人（分析与修复）、记录员、对外沟通、法务。每个角色有主备和联系方式；签名者分布在不同时区。', '提前备好：暂停操作的步骤说明和已验证的交易模板；稳定币发行方、主要交易所、SEAL 911、审计方、链上分析公司的联系人表；公告模板；是否采纳 Safe Harbor。', '演练：每季度一次桌面演练，实测“告警 → 叫醒签名者 → 暂停上链”的耗时；每次演练和真实事件之后都更新手册。', '复盘：无责复盘（blameless），产出带负责人和截止时间的改进项，并跟踪到完成。'],
      fu: ['3 个签名者都在同一时区，凌晨出事怎么办？', '演练测出从告警到暂停要 40 分钟，你先改什么？'],
      trap: '把应急手册写成“发现问题后组织大家讨论”。没有预授权动作和联系人表，真出事时，最早的 30 分钟全花在找人上。', ref: ['m16-4', 'm02-12', 'm08-4'] },
    /* ---------- 资金追踪与复盘 ---------- */
    { sub: '资金追踪与复盘', q: '某协议刚被盗，攻击者地址已公开。你负责链上追踪，前几个小时做什么？', lv: '高', type: '场景排障',
      pts: ['先止损后分析：立刻把攻击者地址和高置信度关联地址同步给稳定币发行方、各大交易所和安全社区。攻击者通常几分钟内就会把可冻结资产换掉。', '盘点资金形态：仍是 USDT、USDC 的，可由发行方拉黑；有提款延迟期或暂停开关的协议，可以在窗口内暂停；原生 ETH、BTC 没有中心化冻结开关。', '持续跟踪：盯 DEX 兑换、跨链桥和跨链兑换的 memo；资金一旦流向合规交易所或 OTC，立即附上交易哈希和追踪链路请求冻结。', '案例：2025 年 2 月 Bybit 被盗约 15 亿美元，Tether 冻结约 18.1 万 USDT，mETH 协议利用 8 小时提款延迟追回 15,000 枚 cmETH；大部分 ETH 经 THORChain 等换成 BTC 并分散。', '产出：每一跳都写证据和置信度的追踪报告；不公开个人身份，冻结走法律程序。'],
      fu: ['“可追踪”和“可追回”差在哪？（Bybit 3 月 20 日披露约 89% 可追踪，冻结约 3.5%。）', '冻结请求里要附哪些材料？'],
      trap: '先花几天做完整分析再通知各方。冻结窗口以小时计，错过就只能追踪、无法拦截。', ref: 'm12-5' },
    { sub: '资金追踪与复盘', q: '攻击者把 ETH 拆到上百个地址，一部分经跨链桥和 THORChain 换成 BTC，一部分 USDT 转到了 TRON。应急阶段你怎么盯住这些资金？设哪些告警？', lv: '中', type: '场景排障',
      pts: ['建观察名单：攻击者地址和它的直接下游，按资金占比排优先级，而不是按地址数量；每个地址标注来源那一跳和置信度。', '跨链衔接：跨链桥在源链的事件里带有目标链地址或消息 ID，用它在目标链找对应的放款；THORChain 交易的 memo 写明了目标资产和目标地址；BTC 端用共同输入、找零识别做聚类。', '实时告警：观察名单里的地址一旦向交易所充值地址、OTC 或稳定币合约转账，立即告警，并把交易哈希发给对应机构。TRON 上的 USDT 仍可由 Tether 冻结，是重点盯防的位置。', '断点：进入混币器（以太坊上的 Tornado Cash、BTC 上的 Wasabi 等）后，链上关联中断，只能按金额和时间做概率匹配，置信度要相应降低，不能拿概率匹配去申请冻结。', '工具：商业平台（Chainalysis、TRM、MistTrack、MetaSleuth）提供地址标签和跨链追踪；自建部分用 Dune 或自己的索引器订阅这些地址。'],
      fu: ['告警显示资金进了某交易所的热钱包，交易所怎么定位到具体账户？（要找的是用户的充值地址，充值地址的钱随后才被归集到热钱包。）', '为什么按地址数量排优先级是错的？'],
      trap: '只盯以太坊。资金一跨链，单链视角就丢了线索；TRON 上的 USDT、交易所充值地址恰恰是还能冻结的地方。', ref: ['m12-5', 'm06-1', 'm06-11', 'm06-12'] },
    { sub: '资金追踪与复盘', q: '事件结束后，复盘报告（post-mortem）要写什么？对外版和内部版有什么区别？', lv: '初', type: '八股',
      pts: ['结构：摘要（影响、损失、当前状态）→ 时间线（精确到分钟，带交易哈希）→ 根因（代码或流程层面，附 PoC 摘要）→ 响应中做得好和做得慢的环节 → 改进项（负责人、截止时间）。', '数字写清口径：损失按什么时间的价格计；“被盗”“已冻结”“已追回”分开写。', '对外版：受影响的用户范围、补偿方案、修复情况；其他部署修复前，不公开可复用的利用细节；不公开对个人身份的推测。', '内部版：包含决策过程和每个环节的耗时（告警到暂停用了多久），用来改进手册和检测规则；采用无责复盘。', '闭环：把这次的攻击模式写成检测规则，在这次事件的交易上回测，确认下次能报出来。'],
      fu: ['事发后 24 小时内应该先发什么？', '各家公布的损失数字不一致（Balancer 2025 年 11 月事件，从约 1.16 亿到 1.28 亿美元都有），你怎么写？'],
      trap: '复盘只写一句“合约有漏洞，已修复”。没有时间线、没有响应环节的耗时、没有改进项，下次还会犯同样的错。', ref: ['m16-4', 'm02-10'] },
  ],
  en: [
    { q: 'How do you turn an attack hypothesis into a detection rule you can ship, and once it’s live, how do you measure and reduce false positives?', zh: '怎样把一个攻击假设变成能上线的检测规则？上线后怎么衡量和压低误报？',
      pts: ['Start from an attack pattern and list observable signals, for example a new unverified contract that takes a flash loan and calls our price-sensitive function in the same transaction.', 'Backtest before launch: measure recall on historical exploits, like DeFiHackLabs reproductions, and false positives and precision on recent normal traffic; accuracy is useless because normal traffic dominates.', 'Roll out in stages: shadow mode first, then alerts by severity, and only then automated actions; every rule has an owner, a version and a rollback plan.', 'To cut noise, allowlist known arbitrage and liquidation bots, use thresholds relative to TVL, and only alert when several signals combine.', 'To resist evasion, focus on behavior like balance changes and broken invariants rather than easy-to-change features like verified source.'],
      fu: 'A high-severity rule fires 20 false alerts a week and on-call has started ignoring it. What do you do?' },
    { q: 'It’s 3 a.m. and a lending market has lost 40 million dollars in net outflow in 10 minutes, and the attacker is still withdrawing. You’re on call. Walk me through the first 30 minutes.', zh: '凌晨 3 点告警：协议的一个借贷市场 10 分钟内净流出 4,000 万美元，攻击者还在继续分批提取。你是值班，说出前 30 分钟每一步。',
      pts: ['Minutes 0 to 5: trigger the pre-authorized pause for the affected market from the playbook, open a war room, and assign an incident commander, a scribe and a comms owner.', 'Minutes 5 to 15: read the first exploit trace to classify the root cause, check whether the same code is deployed on other markets or chains and pause those too, and confirm the pause is on-chain and the attack stopped.', 'Minutes 15 to 30: contact SEAL 911, send attacker addresses to stablecoin issuers and major exchanges, and evaluate a whitehat rescue for exposed funds we can’t pause.', 'Post a short public notice: we are aware, it is paused, don’t interact with this contract, investigating; no unconfirmed root cause or loss figures.', 'Log every action with time, owner and transaction hash for the post-mortem and legal follow-up.'],
      fu: 'Your pause transaction is stuck because of gas congestion. What do you do?' },
    { q: 'Design a real-time attack detection system that can pause the protocol within a few blocks of a suspected exploit.', zh: '设计一个实时攻击检测与自动暂停系统：发现疑似攻击时，能在几个区块内暂停协议。',
      pts: ['Ingest blocks and events from several RPCs and cross-check them, optionally watch the public mempool for precursors like exploit contract deployments, and run rules for net outflow, share price drops, oracle deviation, privileged calls and broken invariants.', 'High-confidence rules auto-pause, medium ones only alert a human, and the contracts also have a built-in outflow rate limit that works even if the off-chain system is down.', 'The bot uses a dedicated hot wallet that only holds the guardian role and can only call pause, so a leaked key can at worst cause a false pause; unpausing needs the multisig and timelock.', 'Keep pauses as narrow as possible, backtest every rule, and review every false positive publicly.', 'For reliability, run detectors in multiple regions with idempotent pause calls, monitor the monitor, and regularly drill attack to detection to pause on a fork.'],
      fu: 'If an attack completes in a single transaction, is auto-pause still useful?' },
  ],
  hands: [
    { t: '实操：为一个金库写“净流出”和“份额价格下跌”两条检测规则', time: '40 分钟',
      prompt: '<p>上游已经把金库相关的 ERC-20 <code>Transfer</code> 日志解码好，按区块顺序推给你；每个新区块还会给你一次份额价格（<code>totalAssets × 1e18 ÷ totalSupply</code>）。用 JavaScript 或 TypeScript 实现一个检测器：</p><ul><li>规则一：最近 <code>windowBlocks</code> 个区块内，金库净流出超过 TVL 的 <code>outflowBps</code>（万分比）就报警。</li><li>规则二：份额价格相比上一个区块下跌超过 <code>priceDropBps</code> 就报警。</li><li>金额一律用 BigInt，不用浮点数。</li><li>链重组时，上游会把同一条日志以 <code>removed: true</code> 再推一次，你要撤回它。</li><li>同一条规则在同一个窗口里只报一次，防止告警风暴。</li><li>验收用例：TVL 100 万，阈值 5%，窗口 50 块。第 120 块流出 3 万、第 121 块再流出 3 万，应在第 121 块报一次（700 bps）；第 122 块再流出不再重复报。</li></ul>',
      ans: () => `<p>思路：用“交易哈希 + 日志序号”作为每条资金流的唯一键，存进一个按区块过期的表；每来一条就重算窗口内的净流量。重组撤回时按同一个键删除。告警按“规则 + 时间桶”去重。下面的代码和测试已用 Node.js 实际跑通。</p>${code('js', `
// 净流出 + 份额价格两条规则；输入是按区块顺序到达的已解码事件
// 金额用 BigInt 最小单位；链重组时上游会发 removed: true 的同一条日志
class VaultDetector {
  constructor({ vault, windowBlocks, outflowBps, priceDropBps, alert }) {
    this.vault = vault.toLowerCase();
    this.windowBlocks = windowBlocks;     // 例如 50 个块，约 10 分钟
    this.outflowBps = BigInt(outflowBps); // 例如 500 = TVL 的 5%
    this.priceDropBps = BigInt(priceDropBps);
    this.alert = alert;
    this.flows = new Map();               // 日志唯一键 -> { block, delta }
    this.lastPrice = null;                // { block, price }
    this.fired = new Set();               // 去重键：规则 + 时间桶
  }

  key(log) { return log.txHash + ':' + log.logIndex; }

  onTransfer(log, tvl) {
    const from = log.from.toLowerCase(), to = log.to.toLowerCase();
    if (from !== this.vault && to !== this.vault) return;
    const k = this.key(log);
    if (log.removed) { this.flows.delete(k); return; } // 被重组掉的日志撤回
    const delta = from === this.vault ? -log.amount : log.amount;
    this.flows.set(k, { block: log.block, delta });
    this.checkOutflow(log.block, tvl, log.txHash);
  }

  checkOutflow(head, tvl, txHash) {
    let net = 0n;
    for (const [k, f] of this.flows) {
      if (f.block <= head - this.windowBlocks) { this.flows.delete(k); continue; }
      net += f.delta;
    }
    const out = -net;
    if (tvl > 0n && out * 10000n > tvl * this.outflowBps) {
      this.fire('net-outflow', head, 'critical', {
        outflow: out.toString(), tvl: tvl.toString(),
        bps: (out * 10000n / tvl).toString(), lastTx: txHash,
      });
    }
  }

  // 每个新区块读一次份额价格
  onBlock(block, price) {
    if (this.lastPrice && price < this.lastPrice.price) {
      const drop = (this.lastPrice.price - price) * 10000n / this.lastPrice.price;
      if (drop >= this.priceDropBps) {
        this.fire('share-price-drop', block, 'critical', {
          from: this.lastPrice.price.toString(), to: price.toString(), bps: drop.toString(),
        });
      }
    }
    this.lastPrice = { block, price };
  }

  fire(rule, block, severity, detail) {
    const bucket = Math.floor(block / this.windowBlocks); // 同一窗口只报一次
    const k = rule + ':' + bucket;
    if (this.fired.has(k)) return;
    this.fired.add(k);
    this.alert({ rule, block, severity, vault: this.vault, ...detail });
  }
}

// ---- 验收测试（node test.js）----
const assert = require('assert');
const V = '0xVault', A = '0xAttacker', U = '0xUser', E18 = 10n ** 18n;
const alerts = [];
const d = new VaultDetector({ vault: V, windowBlocks: 50, outflowBps: 500, priceDropBps: 50, alert: a => alerts.push(a) });
const tvl = 1000000n * E18;
d.onTransfer({ txHash: '0x1', logIndex: 0, block: 100, from: V, to: U, amount: 10000n * E18 }, tvl);
d.onTransfer({ txHash: '0x2', logIndex: 3, block: 120, from: V, to: A, amount: 30000n * E18 }, tvl);
d.onTransfer({ txHash: '0x3', logIndex: 1, block: 121, from: V, to: A, amount: 30000n * E18 }, tvl);
assert.strictEqual(alerts.length, 1);
assert.strictEqual(alerts[0].bps, '700');           // 1% + 3% + 3%
d.onTransfer({ txHash: '0x4', logIndex: 0, block: 122, from: V, to: A, amount: 1000n * E18 }, tvl);
assert.strictEqual(alerts.length, 1);               // 同窗口不重复报
d.onTransfer({ txHash: '0x3', logIndex: 1, block: 121, from: V, to: A, amount: 30000n * E18, removed: true }, tvl);
assert.strictEqual(d.flows.size, 3);                // 重组撤回
d.onBlock(200, 1000000000000000000n);
d.onBlock(201, 992000000000000000n);                // 单块下跌 0.8%
assert.strictEqual(alerts[1].rule, 'share-price-drop');
console.log('ok');
`)}<p>面试时主动说出这些取舍：</p><ul><li>窗口按区块数而不是墙钟时间，是为了让回放历史数据时结果确定；不同链出块时间不同，阈值要按链配置。</li><li>TVL 用“窗口开始时”的值更稳；用实时 TVL，攻击把 TVL 掏空后百分比反而会虚高或失真。</li><li>按时间桶去重有边界问题：一次攻击跨两个桶会报两次。生产上常改成“事件聚合”：同一金库、同一规则在冷却期内只更新原告警。</li><li>重组深度超过窗口时，撤回已经过期的日志不影响结果；但已经发出的告警要能发“撤销”消息。</li><li>这是链下检测；真正能挡住损失的是链上的速率熔断，检测器负责叫醒人和触发暂停。</li></ul>`,
      rubric: ['正确性：净流量按窗口滑动，验收用例在第 121 块报 700 bps，且只报一次。', '金额全程 BigInt 或整数最小单位，比例用万分比整数运算。', '能处理链重组：用“交易哈希 + 日志序号”做唯一键并支持撤回。', '有去重或聚合，能说出防告警风暴的思路和它的边界问题。', '能讲出阈值、窗口、TVL 基准怎么选，以及链下检测与链上熔断的分工。'] },
    { t: '实操：读一段攻击交易的调用轨迹，写出时间线、根因和检测规则', time: '30 分钟',
      prompt: '<p>下面是一笔攻击交易用 <code>cast run</code> 重放后的调用树（为面试改写的示意，地址和数字已简化）。已知：PoolX 是一个恒定乘积池，攻击前储备为 2,000,000 TKN 和 1,000 WETH；LendingY 的抵押率上限为 75%；WETH 按 3,000 美元计。攻击者在前一笔准备交易里买入了 50,000 TKN。</p>' + code('bash', `
Traces:
  [912000] AttackC::run()
    ├─ [890000] FlashLender::flashLoan(AttackC, WETH, 2000e18)
    │   ├─ [870000] AttackC::onFlashLoan(WETH, 2000e18, fee: 0)
    │   │   ├─ [110000] PoolX::swap(WETH -> TKN, amountIn: 2000e18)
    │   │   │   └─ ← amountOut: 1333333e18
    │   │   ├─ [95000] LendingY::deposit(TKN, 50000e18)
    │   │   ├─ [160000] LendingY::borrow(USDC, 506250e6)
    │   │   │   ├─ [9000] PriceAdapter::getPrice(TKN) [staticcall]
    │   │   │   │   ├─ [2600] PoolX::getReserves() [staticcall]
    │   │   │   │   │   └─ ← (666667e18, 3000e18)
    │   │   │   │   └─ ← 0.0045e18 WETH per TKN
    │   │   │   └─ ← ok
    │   │   ├─ [105000] PoolX::swap(TKN -> WETH, amountIn: 1333333e18)
    │   │   │   └─ ← amountOut: 2000e18
    │   │   └─ [30000] WETH::transfer(FlashLender, 2000e18)
    │   └─ ← ok
    └─ [25000] USDC::transfer(AttackerEOA, 506250e6)
`) + '<p>要求：(1) 按步骤写出攻击时间线；(2) 说出根因和 LendingY 的损失大约多少；(3) 写出 2 条能在这笔交易里命中、平时又不容易误报的检测规则；(4) 给协议方 2 条修复建议。</p>',
      ans: () => `<p><b>(1) 时间线</b></p><ol><li>准备交易：攻击者先买入 50,000 TKN（真实价格 0.0005 WETH，约 25 WETH，合 7.5 万美元）。</li><li>借闪电贷 2,000 WETH。</li><li>在 PoolX 用 2,000 WETH 买 TKN：储备从 (2,000,000 TKN, 1,000 WETH) 变成约 (666,667 TKN, 3,000 WETH)，现货价格从 0.0005 涨到 0.0045 WETH，涨了 9 倍。</li><li>把 50,000 TKN 存进 LendingY 作抵押。LendingY 通过 PriceAdapter 直接读 PoolX 的储备算价格，抵押估值变成 50,000 × 0.0045 = 225 WETH ≈ 67.5 万美元。</li><li>按 75% 抵押率借出 506,250 USDC。</li><li>把 1,333,333 TKN 卖回 PoolX，换回 2,000 WETH，池子价格恢复；归还闪电贷。</li><li>把 506,250 USDC 转给攻击者的外部账户。</li></ol><p><b>(2) 根因与损失</b>：LendingY 用 AMM 池的即时储备当价格（现货价格当预言机），同一笔交易里就能被闪电贷推高。攻击后，抵押品按真实价格只值约 7.5 万美元，借款 50.6 万美元，LendingY 产生约 43 万美元的坏账；攻击者扣掉买 TKN 的成本，获利约 43 万美元（这个示意忽略了兑换手续费）。</p><p><b>(3) 检测规则</b></p><ul><li>同一笔交易里，某个被借贷协议用作价格来源的池子，价格偏离其 30 分钟 TWAP 超过 50%，且同一笔交易里出现了 <code>borrow</code>：命中这笔交易。平时的大额兑换很少同时满足“借贷协议读价 + 同交易借款”。</li><li>新开仓位的“借款 ÷ 按外部可信价格（如 Chainlink 或 TWAP）计算的抵押价值”超过 100%：即刻资不抵债的新仓位，正常用户几乎不会出现。</li></ul><p><b>(4) 修复建议</b>：价格改用外部预言机或足够长的 TWAP，并与第二来源做偏差检查；对浅流动性抵押品设单资产借款上限和更低的抵押率。</p>`,
      rubric: ['时间线完整：准备交易、闪电贷、拉价、存入、借款、砸回、还款、转出，一步不漏。', '根因说到点上：借贷协议用池子即时储备当价格，不是“闪电贷有问题”。', '数字算对量级：价格涨 9 倍、借出约 50.6 万美元、坏账约 43 万美元。', '规则具体可实现，能说明为什么平时不容易误报。', '修复建议对准根因（预言机与抵押参数），而不是“禁止闪电贷”。'] },
  ],
  proj: {
    best: [
      ['3 篇攻击复盘 + Foundry fork 复现', '你能从 trace 独立还原攻击、找到根因，并用代码证明', ['m02-10', 'm02-13']],
      ['一个开源检测规则仓库 + 回测报告', '你会把攻击模式写成规则，并且量化误报和漏报', ['m16-4', 'm12-4', 'm01-8']],
      ['毕业项目金库的应急手册 + 一次桌面演练记录', '你懂分级、角色、预授权暂停和对外沟通，知道“告警到暂停”要多久', ['m16-4', 'm02-12']],
      ['一份跨链资金追踪报告', '你能跨 EVM、BTC、TRON 跟住资金，每一跳都有依据和置信度', ['m12-5', 'm06-1', 'm06-11']],
    ],
    resume: '<ul><li>复盘 5 起 2025–2026 年 DeFi 攻击事件（含 Balancer V2 舍入漏洞），全部用 Foundry 在攻击前状态 fork 复现，复现获利与链上误差在手续费以内；文章发布在个人博客，附 PoC 仓库（事件已公开、修复已完成）。</li><li>为一个 ERC-4626 金库写 8 条检测规则（净流出、份额价格、权限变更、预言机偏差等），用 12 起历史攻击交易和最近 30 天正常交易回测：命中 10 起，平均每周误报 2 条（数字以你自己的实测为准）。</li><li>编写金库应急手册并组织 2 次桌面演练，把“告警 → 暂停上链”从 38 分钟压到 9 分钟：严重告警改为电话呼叫、签名者跨时区排班、预先验证暂停交易模板。</li></ul>',
    avoid: [
      '复盘文章只是翻译安全公司的快讯，没有自己的 trace 分析和复现代码。',
      '规则仓库没有任何回测数据，说不出一条规则一周误报多少次。',
      '在公开文章里点名某个人就是攻击者，或者贴出尚未修复的漏洞利用细节。',
      '写“参与过某某事件应急”，却说不清自己具体做了哪一步、花了多长时间。',
      '堆砌工具名（Forta、Phalcon、Tenderly、MistTrack），但每个都只看过演示。',
    ]
  },
  mock: { scene: '技术面 · 60 分钟 · 安全公司的监控与应急团队', turns: [
    ['面', '我发你一笔交易哈希，你先说说拿到它之后的前五分钟会做什么。'],
    ['差', '我会去推特上搜一下有没有安全公司发过分析，然后看看区块浏览器上的转账记录。', '先找别人的结论，说明没有独立分析能力；只看转账记录看不到价格是怎么被改的。'],
    ['好', '先在浏览器里看余额变化，确定谁赚了、谁亏了、亏了多少；然后用 cast run 在归档节点上重放，拿到完整调用树，先找成对的闪电贷借入和归还，把中间的调用按顺序标出来，重点看价格读取和记账类调用。同时查攻击合约的部署交易和部署者的资金来源。', '先定损、再拉 trace、再分段，顺序清楚；顺手查部署者，为后面的追踪和检测做准备。'],
    ['面', '好。调用树里你看到借贷协议在借款前读了一个 AMM 池的 getReserves，就在同一笔交易里，这个池子刚被大额兑换过。你的结论是什么？'],
    ['好', '借贷协议用池子的即时储备当价格，被同一笔交易里的大额兑换推高了，抵押品被高估，攻击者超额借款。我会在攻击前一个区块 fork，用 Foundry 按这个步骤复现，确认获利和链上一致，才算确认根因。', '结论准确，并且主动提出用复现来确认，而不是停在推测。'],
    ['面', '假设这是你们客户的协议，攻击者还在继续打同一个协议的其他市场。你现在做什么？'],
    ['差', '我先把根因彻底分析清楚，写个报告发给客户，让他们决定要不要暂停。', '止血顺序反了。攻击在继续，每多分析一分钟都在亏钱；而且没有提到战时室、角色分工和对外沟通。'],
    ['好', '先止血：按手册通知客户的守护者执行暂停，只停受影响的市场；同时拉战时室，指定事件指挥和记录员。查同一套代码在其他链的部署，一并暂停。然后把攻击者地址发给稳定币发行方和交易所，联系 SEAL 911。对外先发一条简短公告，让用户别再存入。', '止血优先、范围清楚、角色明确，覆盖了内外部沟通。'],
    ['面', '客户说暂停要 3/5 多签，现在凌晨，只联系上两个人。'],
    ['好', '短期内能做的：继续叫其他签名者，同时评估还暴露的资金，如果有可以复用攻击路径转走的部分，按 Safe Harbor 条款或客户的书面授权，走私有通道做白帽救援。事后我会建议客户设一个只能暂停的 Guardian 角色，门限 1 或 2，和管理多签分开，再加链上的提款速率熔断。', '没有慌乱硬推，给出当下可行的替代手段，并指出根本改进：把“停”和“管”的权限分开。'],
    ['面', '最后一个问题：你会怎么写一条规则，下次在这类攻击的第一笔交易里就报警？'],
    ['差', '只要出现闪电贷就报警。', '闪电贷每天在套利和清算里大量出现，这条规则会被误报淹没，值班人很快就会忽略它。'],
    ['好', '组合两个条件：同一笔交易里，被借贷协议用作价格来源的池子价格偏离 TWAP 超过某个阈值，并且同一笔交易里有借款。上线前用历史上几起同类攻击测召回，用最近 30 天的正常交易测误报，先影子模式跑两周再接告警。', '规则对准了根因的行为特征，并且讲清了验证和上线流程。'],
  ] },
  ask: [
    '团队现在的检测规则有多少条？每周告警量和误报率大概多少？——看是否真的在量化检测效果。',
    'on-call 怎么排班？一年大概处理多少起真实事件？——了解值班压力和成长机会。',
    '团队在事件里有没有权限直接执行客户或协议的暂停？还是只负责通知？——判断你的角色是“动手”还是“报信”。',
    '最近一次真实事件中，从告警到客户暂停用了多久？复盘后改了什么？——看流程是否真的落地。',
    '规则和调查的结论对外发布前，谁来审核？——了解团队对准确性和法律风险的把关。',
    '入职后第一个季度最希望我负责什么？——了解期望是检测工程、事件响应还是调查。',
  ],
  red: [
    '面试作业要求你对一个“未公开”的线上协议实际发起攻击或救援交易：可能违法，责任全在你身上。',
    '要求你在自己的电脑上运行对方给的“分析脚本”或打开来路不明的项目仓库：这是朝鲜相关团伙针对加密从业者的常见手法，用来植入木马盗币。',
    '团队没有任何应急手册和权限划分，“出事了大家一起上”：意味着高压，而且风险由个人承担。',
    '期望你公开点名攻击者身份或发布未修复的漏洞细节来“做品牌”：法律和道德风险都很高。',
    '无法说明公司主体和发薪主体，或者只愿意用个人钱包发 USDT 且不签合同。',
  ],
  check: [
    '能用 cast run 或 Tenderly 打开一笔攻击交易，10 分钟内说出攻击路径和谁亏了多少。',
    '能说出 5 类常见攻击在 trace 里的“指纹”。',
    '能在攻击前状态 fork 并用 Foundry 复现一起公开事件，再验证补丁有效。',
    '能列出金库或借贷协议至少 8 个监控项，并给出示例阈值。',
    '能讲清一条检测规则从假设、回测、影子模式到上线的全过程，以及怎么用精确率和召回率评估它。',
    '能不看资料说出被攻击后前 30 分钟的步骤和角色分工。',
    '能讲清白帽救援为什么要走私有交易通道，以及 Safe Harbor 管什么、不管什么。',
    '能说出被盗资金的冻结点：稳定币发行方、交易所充值地址、协议延迟期，以及它们各自的时效。',
    '能讲出一起跨链追踪的衔接方法：桥的消息 ID、THORChain memo、BTC 聚类。',
    '能用一段话讲清 Drift 2026 事件里“攻击前就能看到”的信号。',
  ],
  sources: [
    ['Asymmetric Research（Wormhole 招聘页）：Security Engineer - Incident Response（已关闭）', 'https://jobs.jumpcrypto.com/companies/wormhole-2/jobs/86396908-security-engineer-incident-response'],
    ['Chainalysis Hexagate：Blockchain Security Software Engineer（已关闭）', 'https://jobs.techstars.com/companies/chainalysis/jobs/70527955-blockchain-security-software-engineer-hexagate'],
    ['Coinbase：Senior Onchain Investigator', 'https://www.coinbase.com/careers/positions/8051513'],
    ['TRM Labs：公开的面试流程', 'https://trmlabs.com/interviewing'],
    ['The Block：SEAL 2025 年工单与战时室数据', 'https://www.theblock.co/post/384079/crypto-exploit-triage-group-seal-sees-uptick-tickets-2025'],
    ['SEAL：Whitehat Safe Harbor', 'https://frameworks.securityalliance.org/safe-harbor'],
    ['Halborn：Drift 2026 年 4 月事件分析', 'https://www.halborn.com/blog/post/explained-the-drift-hack-april-2026'],
    ['Trail of Bits：Balancer 事件分析与建议', 'https://blog.trailofbits.com/2025/11/07/balancer-hack-analysis-and-guidance-for-the-defi-ecosystem/'],
  ]
});
})();
