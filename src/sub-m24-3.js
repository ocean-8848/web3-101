/* ---------- M24 公链与基础设施（3/4）：M24.3 跨链与互操作工程师 ---------- */
(() => {
CUR = 'm24-3';
roleGuide({ id: 'm24-3', role: '跨链与互操作工程师', nav: '跨链与互操作工程师', title: 'M24.3 跨链与互操作工程师：面试指导', desc: '讲清桥的验证模型与信任假设、写出带三道检查和失败重试的接收合约、设计中继与多链代币方案、处理重复入账和供应量不一致；12 道高频题',
  jd: [
    ['有生产级 Solidity 经验，能在多条 EVM 链上部署和验证合约', '现场写或读一个跨链接收函数，看你会不会做调用者、来源、重放三道检查；问多链部署怎么保证地址和配置一致', '本页实操题的接收合约 + Foundry 测试：伪造来源、重放、限额、暂停后重试都有用例'],
    ['做过桥、互操作层或轻客户端这类协议基础设施（JD 原话常写 bridges, interoperability layers, or light clients）', '问四种验证模型各信任谁、IBC 轻客户端为什么会过期、ZK 轻客户端解决了什么没解决什么', '一份桥的风险评估：挑 3 座桥，按验证模型、签名者独立性、升级权限、限额打分，并写出你的结论'],
    ['熟悉非 EVM 链：Solana、Sui、Aptos、Cosmos；Go 或 Rust 至少精通一门', '问地址怎么统一编码成 32 字节、Solana 程序为什么要校验每个传入账户（Wormhole 2022 事故）、不同链的最终性差异', '作品里至少接一条非 EVM 链（如 Solana 开发网），能讲清两边的消息编码和地址格式'],
    ['构建分布式系统：中继者（Relayer）、执行器、验证节点（如 Wormhole Guardian、Chainlink CCIP 节点）', '系统设计：多链事件监听、等最终性、取证明、目标链提交、Gas 与 nonce 管理、重试；常追问重组和积压', '一个最小中继器：监听源链事件、状态机落库、按消息 ID 幂等提交，附一次“故意断网再恢复”的演示'],
    ['安全优先：威胁建模、配合外部审计、处理漏洞赏金、写安全的升级流程', '给一段有漏洞的桥代码让你找问题；问 Ronin、Wormhole、Nomad、Orbit 的根因；问暂停开关和限额放在哪', '一份威胁模型文档：资产、信任边界、攻击路径、缓解措施，和你的合约一一对应'],
    ['意图（Intent）与 Solver、EIP-712 签名、链下订单服务（聚合器和意图协议常见）', '问 ERC-7683 订单的截止时间和退款、Solver 垫资后靠什么领回本金、签名重放怎么防', '一个意图跨链 Demo：源链托管、目标链填单、过期退款三条路径都跑通'],
    ['桥的健康监控与告警、事故响应', '场景题：目标链包装币供应量超过源链锁仓、消息积压几小时，你先做什么', '一个对账脚本：每 N 分钟比对源链锁仓 / 销毁量与目标链铸造量，偏差超过阈值就告警'],
  ],
  titles: [
    { id: 'protocol', n: '跨链协议工程师', en: 'Protocol Engineer (Interoperability)', alias: ['Interoperability Engineer', 'Senior Rust Engineer (Agglayer)', 'Full-Stack Blockchain Engineer', 'Solana Protocol Engineer', '桥协议工程师'],
      who: '给桥或跨链消息协议写核心组件，产出验证合约、证明验证、中继机制、不变量测试和威胁模型。',
      week: ['写或改一个核心组件：消息验证合约、证明验证模块，或验证节点（如 Wormhole Guardian）里的一段逻辑。', '给本周改动补不变量测试和模糊测试，整理给外部审计的范围说明。', '跟进已支持链的升级：硬分叉、最终性规则、Gas 模型变化，评估要不要改验证或中继参数。', '看桥的健康看板：消息延迟、积压、两边供应量差额，处理告警。', '和安全研究员过一次设计评审，把信任假设和失败处理写进文档。'],
      not: '不写报价和路由，那是 Solver / 意图后端；不运维节点集群，那是 <a href="#m24-4">M24.4</a> 节点与 RPC 基础设施；Chainlink CCIP 的 SRE 岗也归运维。也不是集成岗：集成方在自己的业务合约里调用桥，协议工程师写桥本身。',
      duties: [
        ['LayerZero：在 EVM 和非 EVM 链上设计实现核心协议合约，包括消息验证、数据可用性和证明验证', '写验证合约和每条链的适配层；每接一条链都要处理地址编码、最终性和 Gas 模型的差异', '问四种验证模型各信任谁；让你讲清自己做过的系统信任根在哪；读一段验签代码找问题', '本页实操题的接收合约；一份 3 座桥的风险评估（<a href="#m06-12">M06.12</a>）'],
        ['LayerZero：用形式化验证、不变量测试、模拟和模糊测试保证正确性，做好审计准备', '给“已执行消息数 ≤ 已发出消息数”“铸造量 ≤ 锁仓量”写 Foundry invariant 测试；审计前写范围文档和已知风险清单', '让你给一个桥合约列不变量，并说出怎么用测试去打破它', '仓库里的 invariant 与 fuzz 测试和 CI 记录（<a href="#m02-9">M02.9</a>）'],
        ['Mintlayer：负责桥的中继机制并做威胁建模；上线前审查所有桥相关代码；配合外部审计；搭桥健康监控', '画信任边界，列攻击路径：伪造证明、重放、签名者被盗、升级后门；每条对应限额、暂停或延迟生效', '给一段有漏洞的桥代码限时找问题；问 Ronin、Nomad 的根因', '一份威胁模型文档；一个供应量对账告警脚本（<a href="#m02-12">M02.12</a>）'],
        ['Polygon（Agglayer）：用 Rust 写跨链验证与结算服务；显式测试并发、重试、恢复和非法输入；用可复现的基准测吞吐和延迟', '写链下组件：收证明、校验、提交结算；重复消息和乱序消息都要幂等；出基准报告', '系统设计：支持 20 条链的中继执行服务，追问重组、积压和 nonce 卡住', '一个最小中继器：状态机落库，附“故意断网再恢复”的演示（<a href="#m01-8">M01.8</a>）'],
        ['Wormhole Labs：在 EVM、Solana、Sui、Aptos 上写合约和协议，维护 Guardian 验证节点软件；要求精通 Go 或 Rust', '同一个功能在几种虚拟机上各写一份；Solana 程序要校验每个传入账户', '问地址怎么统一编码成 32 字节；问 2022 年 Wormhole 事故为什么出在账户校验', '在 Solana 开发网跑通一次收发，讲清两边消息编码（<a href="#m06-6">M06.6</a>）'],
      ],
      lv: ['初级 / 中级：验证模型、接收合约三道检查、Go 或 Rust 至少一门、能写测试。这类岗位多数标资深，Wormhole Labs 写明 senior-level，新人更常从集成或合约岗转进来。', '资深 / 负责人：多考你主导过的协议组件、不变量和形式化验证、升级与权限设计、多虚拟机一致性、配合审计和赏金。LayerZero 要求在温哥华办公室上班；Wormhole Labs 要求和美东 10–18 点重叠。'],
      must: ['你的桥要新接一条乐观 Rollup。验证合约和中继各要改什么？哪些参数必须按链配置，不能写死？', '给一座锁定-铸造桥列 3 条不变量，再说你在 Foundry 里怎么写 invariant 测试去打破它们。', '同一个消息协议要同时部署到 EVM 和 Solana：消息格式、地址编码、重放保护各怎么设计，才能两边一致？'],
      study: ['m06-12', 'm06-10', 'm02-9', 'm02-11', 'm06-6'],
      src: [['LayerZero Labs · Protocol Engineer', 'https://builtin.com/job/protocol-engineer/7068687', '2026-11'], ['Polygon Labs · Senior Rust Engineer（Agglayer）', 'https://jobs.ashbyhq.com/polygon-labs/b07d2908-84a7-45b6-87d6-0b96f2f258d9', '2026-11'], ['Mintlayer · Interoperability Engineer', 'https://www.mintlayer.com/career/interoperability-engineer/', '2026-10'], ['Wormhole Labs · Full-Stack Blockchain Engineer', 'https://jobs.ashbyhq.com/wormholelabs/1f13ccfb-be18-46e7-9b9f-52f7f343c4d9', '2026-12']] },
    { id: 'solver', thin: '公开 JD 实际来自约 2 家招聘方，且与 M21.2 的 Solver 卡共用一份 Defuse Labs JD；只能看出岗位轮廓，具体要求以你投递的那份 JD 为准。', n: '跨链 Solver / 意图后端工程师', en: 'Backend Engineer, Solvers & Intents', alias: ['Senior Backend Engineer - Intents API', 'Senior Software Engineer (Solvers)', 'Senior Backend Engineer (Intents & Order Infrastructure)', 'Cross-chain Solver Engineer'],
      who: '给意图跨链协议和聚合器写链下服务，产出订单服务、报价广播、Solver 执行引擎和多链库存再平衡。',
      week: ['看填单数据：报价胜率、填单延迟、失败原因，调执行参数。', '接一条新链或新桥：RPC 适配、事件解析、Gas 估算，补测试。', '处理库存：某条链上 USDC 快用完了，按规则跨链再平衡。', '排查卡单：订单在源链已锁定，目标链没人填，追到是 RPC、nonce 还是报价过期。', '评审订单服务的签名校验和防欺诈逻辑。'],
      not: '不写桥的验证合约，那是跨链协议工程师。最容易和做市、量化混：Solver 也报价，但核心是可靠执行和跨链结算，不追求策略收益。单链 DEX 聚合器的报价路由见 <a href="#m10-7">M10.7</a>。单链意图拍卖里的 Solver（逐单竞价、承担成交失败）见 <a href="#m21-2">M21.2</a> 的 Solver 卡；两张卡的 JD 有重叠，按你想做跨链结算还是单链竞价来选。',
      duties: [
        ['LI.FI（Intents API）：用 TypeScript、NestJS 维护订单服务，做报价管理和状态查询的低延迟 API；校验签名、时间约束和联合签名，防欺诈订单', '收用户签名的订单，逐项校验 EIP-712 域、截止时间、金额和 Solver 联合签名，再推给 Solver', 'take-home 实现一个订单 API；问 EIP-712 域分隔符防的是哪种重放', '一个意图跨链 Demo：源链托管、目标链填单、过期退款三条路径都跑通（<a href="#m06-13">M06.13</a>）'],
        ['LI.FI、mLabs：用 WebSocket、Redis Pub/Sub 向流动性方实时广播已验证订单；接索引服务跟踪订单在多条链上的多阶段状态', '维护订单状态机：已签名、已锁定、已填单、已结算或已退款；按订单 ID 幂等更新', '设计订单状态追踪；追问索引落后或源链重组时状态怎么回滚', '一个索引器加状态机落库的小项目（<a href="#m01-8">M01.8</a>）'],
        ['LI.FI（另一版 Solver 岗 JD）：写监听和执行多链交易的 Solver，做定价、路由和跨链库存再平衡，在出价频率和胜率之间取舍', '对每个订单算成本：Gas、库存占用、价格波动，再决定接不接；管交易提交、nonce 和加价替换', '设计一个 Solver；问垫资后靠什么领回本金、目标链拥堵时怎么办', '一个 Solver 模拟器：回放历史订单，报告胜率和盈亏（<a href="#m10-4">M10.4</a>）'],
        ['Defuse Labs（NEAR Intents）：设计 Solver 框架，包括执行策略、报价聚合、Solver 竞争机制和激励模型', '定拍卖规则、Solver 准入和惩罚；保证跨链执行低延迟', '资深岗考机制设计：怎么防 Solver 报了价却不填单', '一份 Solver 竞争机制设计文档，含作恶场景和惩罚'],
      ],
      lv: ['初级 / 中级：TypeScript 后端基本功、PostgreSQL、Redis、WebSocket、EIP-712、读链上事件。LI.FI 和 mLabs 都要求 5 年以上后端经验，并要求 EMEA 时区。', '资深 / 负责人：Defuse Labs 要求 7 年以上，多考低延迟分布式系统、拍卖和激励设计、MEV、多虚拟机执行，以及带人做架构决策。'],
      must: ['用户签了跨链订单，Solver 已在目标链填单，但源链结算一直没确认。Solver 的钱现在在哪？你怎么查，什么条件下走退款？', '订单服务收到一个 EIP-712 订单：列出你必须校验的字段，并说明漏掉每一项会被怎样利用。', '你的 Solver 在 Base 上的 USDC 库存只剩 5%，Arbitrum 上压了 60%。用哪条路径再平衡、什么时候触发、成本怎么算？'],
      study: ['m06-13', 'm10-4', 'm03-6', 'm01-8', 'm08-6'],
      src: [['LI.FI · Senior Backend Engineer - Intents API', 'https://builtin.com/job/senior-backend-engineer-cross-chain-solver/7312068', '2026-04'], ['mLabs · Senior Backend Engineer (Intents & Order Infrastructure)', 'https://jaabz.com/jobs/146399-senior-backend-engineer-intents-api', '2026-01'], ['Defuse Labs · Senior Software Engineer (Solvers)', 'https://freehire.me/jobs/senior-software-engineer-solvers-defuse-labs-yr7cfqwv', '2026-06'], ['未具名 AI+Web3 交易平台 · 高级区块链开发工程师（跨链方向）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1350', '2026-11']] },
  ],
  rounds: [
    ['招聘方初筛', '视频 30 分钟', '经历是否真的碰过跨链或多链、主语言、时区（不少海外团队要求和美东或欧洲时间重叠）、期望薪资（常含代币）', '把“调过一次跨链桥 SDK”说成“做过跨链协议”；说不清自己在项目里负责哪一段'],
    ['用人经理面', '视频 45–60 分钟', '简历深挖：你做过的系统的信任假设、一次线上事故、你在安全流程里的角色', '讲不出系统的信任根在哪；事故复盘只有“后来修好了”，没有根因和防再犯措施'],
    ['现场编码', 'CoderPad 等共享编辑器 60 分钟，常用 TypeScript、Go、Python 或 Solidity', '一道算法或数据结构题，或者写一个跨链接收函数 / 读一段合约找漏洞', '只写主流程不写检查；不处理重复消息和失败分支；边界条件靠面试官提醒'],
    ['组件设计与实现，或 take-home', '60 分钟现场按给定接口部分实现，或 1–3 天的 take-home（附测试）', '中继器、消息队列、接收合约、限额模块这类中等组件：先讲设计，再写关键代码', 'take-home 没有测试、没有 README；现场只讲设计、代码一行没写出来'],
    ['系统设计', '60–90 分钟，白板工具', '跨链转账或跨链消息的端到端设计：验证层、资产模型、最终性、幂等、失败退款、监控与应急', '把“消息到了”当成“完成了”；不讨论信任假设和限额；不给任何数字'],
    ['高管 / 创始人面 + 背调', '30–45 分钟 + 背调', '动机、对互操作赛道的判断、价值观；背调常问你在事故中的表现', '对行业格局（意图、原生发行、L2 互操作）没有自己的看法；只会背白皮书'],
  ],
  roundsNote: '<p>跨链岗位招聘量小，公开面经很少。能确认的流程有两类：Chainlink Labs 在官网公开了 CCIP 高级工程师的候选人指南，依次是 30 分钟初筛、45–60 分钟经理面、三场团队面（60 分钟算法、60 分钟组件设计与实现、90 分钟系统设计）、30 分钟 Web3 通识面和 30 分钟高管面；LI.FI 的合约和后端岗位写明是“人事面 → take-home → 见团队和创始人 → 背调”。Blind 上有候选人转述 LayerZero 招聘方的说法：技术面以逻辑和小型系统设计题为主，不是 LeetCode 风格，这只是个例。国内团队（交易所的跨链组、公链团队）多是 3–4 轮技术面加 HR 面，没有可靠的公开题目。下面的轮次是这些来源的合并，具体以对方邀约为准。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '验证模型与资产模型：四种验证模型各信任谁，三种资产模型的风险；把 Ronin、Wormhole、Nomad 的因果链默写一遍', ['m06-12']],
      ['第 3–4 天', 'IBC 与轻客户端、意图与 CCTP：读懂信任期、超时退款、ERC-7683 订单和 Solver 结算', ['m06-10', 'm06-13', 'm10-4']],
      ['第 5–7 天', '不看资料写接收合约：三道检查、先记账再执行、失败存储与重试、令牌桶限额；Foundry 写 6 个以上用例', ['m06-12', 'm02-8', 'm02-9']],
      ['第 8–10 天', '链下：事件监听与重组处理、最终性、nonce 和 Gas 管理；用 Go 写一个最小中继器，状态机落库', ['m01-5', 'm01-8', 'm08-6', 'm08-7']],
      ['第 11–12 天', '安全与运维：升级与权限、暂停与限额、应急响应；写一份自己作品的威胁模型', ['m02-11', 'm02-12']],
      ['第 13–14 天', '按本页 12 题和模拟面试各过一遍，录音回听；整理作品 README', ['m16-5']],
    ],
    w4: [
      ['第 1 周', '基础补齐：共识与最终性、默克尔证明与轻节点、Rollup 的提款与挑战期', ['m01-2', 'm01-3', 'm04-5']],
      ['第 2 周', '跨链本体：验证模型、资产模型、IBC、意图与 CCTP；完成一份 3 座桥的风险评估', ['m06-10', 'm06-12', 'm06-13']],
      ['第 3 周', '合约与安全：接收合约、限额、可升级代理、常见桥漏洞；读两份公开的桥审计报告', ['m02-8', 'm02-9', 'm02-11']],
      ['第 4 周（前半）', '链下与非 EVM：中继器、nonce 与 Gas 管理；在 Solana 开发网跑通一次收发', ['m01-8', 'm08-6', 'm06-6', 'm06-8']],
      ['第 4 周（后半）', '应急与作品：写对账告警脚本和事故预案，按本页模拟面试过两遍', ['m02-12', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 桥的模型与信任 ---------- */
    { sub: '桥的模型与信任', q: '跨链意图（Intent + Solver）和传统的锁定-铸造跨链桥有什么不同？用户的钱会不会卡住？风险转移到了谁身上？', lv: '初', type: '八股',
      pts: ['传统桥：用户在源链锁定资产，见证人向目标链证明，目标链铸造包装资产。用户要等几分钟到几天，并承担桥被攻破和包装资产脱锚的风险。', '意图：用户签一个订单（源链付多少、目标链最少收多少、截止时间），源链托管合约锁住资金；Solver 用自己在目标链的库存先垫付原生资产，通常几秒到账；事后凭“目标链已交付”的证明，在源链领回本金加费用。', '不会永久卡住：截止时间（fillDeadline）前没人成交，用户（或任何人）可以触发退款，源链资金原路退回。算一算（示例）：500 USDC 的意图因小费太低 10 分钟无人接单，过期后 500 USDC 原路退回。', '风险转移：用户基本没有桥风险，Solver 承担垫资、源链重组、库存再平衡和后台结算风险。后台验证“确实交付了”仍依赖乐观预言机（如 UMA）、ZK 轻客户端或消息桥，验证层被攻破时 Solver 的资金会被冒领。', 'ERC-7683 让不同协议的订单能被同一批 Solver 读懂和竞价；截至 2026 年 11 月仍是 Draft，2026 年的改版改用各协议的解析合约，接口以 EIP 页面为准。'],
      fu: ['为什么订单里要写“最低到账金额”和截止时间？', '小额走意图、大额走 CCTP，拐点由什么决定？'],
      trap: '说“意图网络消灭了跨链桥”。风险只是从用户转给了 Solver，后台结算仍然依赖某种跨链验证。', ref: ['m06-13', 'm10-4'] },
    { sub: '桥的模型与信任', q: '跨链桥有哪几种验证模型，各自信任谁？举例说明为什么“签名者数量”不等于安全。', lv: '中', type: '八股',
      pts: ['核心问题只有一个：链 B 怎样相信链 A 上发生了某个事件。', '外部验证（多签、MPC、守护者）：信任 M-of-N 签名者多数诚实且私钥安全，便宜快速但信任最强。乐观验证：信任至少 1 个诚实观察者在挑战期内在线。轻客户端与 ZK：信任源链共识和验证代码。', '算一算（示例）：9 个签名者、阈值 5，每人独立被攻破的概率 2%，攻破 5 人的概率约 3.7×10⁻⁷；如果其中 4 个由同一家公司运营，攻破这家公司后只需再拿 1 把，概率约 1.9×10⁻³，高了约 5,000 倍。', 'Ronin（2022 年 3 月，约 6.25 亿美元）就是 9 个验证者里 4 个由同一家公司运营，另有 1 个临时授权没有撤销；Orbit Bridge（2023 年 12 月 31 日，约 8,100 万美元）也被普遍认为是多签私钥失守。', 'Wormhole（2022 年 2 月，约 3.2 亿美元）是输入没校验，Nomad（2022 年 8 月，约 1.9 亿美元）是升级初始化错误，都不是密码学被破。'],
      fu: ['ZK 桥是不是就没有风险了？', 'LayerZero v2 让应用自选 DVN 组合，这对应用方意味着什么责任？（安全配置由你决定，不显式配置就继承默认值。）'],
      trap: '只看签名者数量和门限，不看签名者是否独立、密钥怎么管理、谁能改签名者集合。', ref: 'm06-12' },
    { sub: '桥的模型与信任', q: 'IBC 的信任模型是什么？中继者作恶会怎样？轻客户端为什么会“过期”？', lv: '中', type: '八股',
      pts: ['每条链运行对方链的轻客户端，用默克尔证明验证数据包，信任最小化到对方链的共识本身。', '中继者只搬运数据和证明，改动内容会被轻客户端拒绝；中继者作恶或全部停工最多造成延迟。数据包超时后，任何人可提交超时证明，源链退回托管代币。', '信任期必须短于对方链的解绑期，因为验证者解绑后就不怕罚没了。算一算（示例）：解绑期 21 天，常见取约 2/3 即 14 天；14 天内没有中继者提交新区块头，客户端过期，通道上的转账全部卡住，要靠治理提案恢复。', 'ICS-20 凭证的 denom 是完整路径的哈希：经不同路径到达的 ATOM 是不同资产，只能沿原路径退回。', '风险集中在证明校验代码：2022 年 10 月，BNB Chain Token Hub 被伪造的 IAVL 证明铸出 200 万 BNB；同月披露的 Dragonberry 是 ICS-23 证明库漏洞。'],
      fu: ['作为 IBC 通道运营方，你要监控哪些指标？', '为什么轻客户端方案在异构链之间（比如以太坊和 Cosmos 链）很贵？'],
      trap: '把中继者当成多签桥的签名者，以为必须信任它们。', ref: 'm06-10' },
    { sub: '桥的模型与信任', q: '项目方要把自己的治理代币部署到 6 条链上（含 1 条 Solana），请设计跨链发行方案：用锁定-铸造还是销毁-铸造？怎么限制一座桥出事时的损失？', lv: '中', type: '系统设计',
      pts: ['先定资产模型：代币已在以太坊发行、不能改合约，就在主链用锁定（Adapter / 中心辐射式的 hub），其他链销毁-铸造；新代币可以各链都销毁-铸造。常见实现：LayerZero OFT / OFT Adapter、Wormhole NTT、Chainlink CCIP 的跨链代币（CCT）、xERC20（ERC-7281）。', '写下供应不变量并持续核对：锁定模式下“主链锁仓量 = 其他链供应量之和 + 在途量”；全链销毁-铸造模式下“各链供应量之和 + 在途量 = 总量”。', '限损：每条路径设入站和出站限额（令牌桶或按时间窗口），超额进队列而不是直接失败；xERC20 允许发行方给每座桥单独设铸造上限，一座桥被攻破只损失它的额度。', '权限：铸造权只给桥合约，对端（peer）白名单、验证配置、升级权限都归多签 + 时间锁；部署脚本把各链配置写成一份清单，部署后逐链核对。', 'Solana 一侧：代币用 SPL 或 Token-2022，铸造权交给桥程序的 PDA；地址统一编码为 32 字节，精度不同时（如 EVM 18 位、Solana 常用 9 位以内）要定义转换规则和尾数处理，避免来回跨链“凭空多出”或丢失尾数。'],
      fu: ['某条链的桥被攻破、攻击者铸出 1 亿枚代币，你的限额设计能把损失压到多少？', '为什么不建议给多座桥同时开放无限铸造权？'],
      trap: '只说“用 LayerZero 就行”，不谈资产模型、供应不变量、限额和谁能改配置。', ref: ['m06-12', 'm02-11'] },
    /* ---------- 消息投递与集成 ---------- */
    { sub: '消息投递与集成', q: '为什么跨链消息要等源链“最终性”再处理？以太坊、乐观 Rollup、Solana、比特币的“最终”分别是什么意思？', lv: '初', type: '八股',
      pts: ['源链重组会让锁定交易消失，如果目标链已经铸造或放款，就产生了没有锚定的资产，损失由桥或做市方承担。', '以太坊 PoS：区块被两个 epoch 确认后进入 finalized，约 64 个 slot × 12 秒 ≈ 12.8 分钟；节点 RPC 用 <code>finalized</code> / <code>safe</code> 区块标签查询。', '乐观 Rollup（如 OP Stack）：排序器给的是软确认（unsafe），批次发到 L1 后是 safe，L1 对应区块 finalized 后才是 finalized；这和 7 天提款挑战期是两回事，跨链消息协议一般只等前者。', 'Solana 有 processed、confirmed、finalized 三个承诺级别，finalized 一般十几秒；比特币没有确定性最终，常用 6 个确认（约 1 小时）作为经验值。', '工程上按链配置确认要求，写进每条路径的配置；要更快，只能让有能力承担重组风险的一方（Solver、做市商）先垫付。'],
      fu: ['等 finalized 太慢，产品要求 30 秒到账，你有哪些选择？各自谁承担风险？'],
      trap: '对所有链用同一个“等 N 个区块”，或者把 L2 排序器的软确认当成最终。', ref: ['m01-3', 'm04-5'] },
    { sub: '消息投递与集成', q: '线上出现：你们的跨链存款合约在目标链上偶发重复入账，同时有一批消息执行失败卡住。你怎么查、怎么修？跨链消息的重放、乱序和失败重试应该怎么处理？', lv: '中', type: '场景排障',
      pts: ['查重复入账：接收函数是否做了三道检查（调用者是协议入口 Endpoint 或 Router、源链和源合约在白名单、消息 ID 没处理过）；是否“先标记已处理、再执行业务”，否则业务里的回调可以重入；去重键是否带上源链（只用序号，不同源链会撞号）；链下入账服务是否对 message_id 加了唯一约束。', '防重放：用协议给的全局消息 ID（或“源链 + 源合约 + 序号”）做键，链上 processed 映射和链下唯一索引两层幂等；源链事件等最终性再处理，避免重组后消息被“撤回”而目标链已经执行。', '乱序：默认不要假设消息按发送顺序到达。业务尽量设计成和顺序无关（每条消息自带完整的金额和收款人）；状态类消息（如参数更新）带版本号，旧版本晚到直接丢弃。确实要求严格顺序时要知道代价：一条消息卡住会挡住后面所有消息，IBC 的有序通道上一个包超时会让通道关闭。', '失败重试：接收函数里的关键逻辑要简单。可能失败的业务（金库暂停、额度满）捕获后把消息记成“失败待重试”，提供重试入口和退款路径；重试本身也走同一套幂等检查。源链预付的目标链 Gas 不够时，补足 Gas 重新执行。修复后先重放积压的失败消息，再核对余额。', '监控：源链锁定或销毁量与目标链铸造量对账；未完成消息的数量和最长等待时间；目标链执行失败率及原因；重复消息被拒的次数（突然升高说明有人在试探）。'],
      fu: ['为什么一定要“先标记已处理、再执行业务”？', '源链发生重组，消息对应的锁定交易消失了，而目标链已经铸造，怎么办？'],
      trap: '把幂等和顺序全交给消息协议，接收端不做去重；或者接收函数一出错就整笔 revert，消息既不能重试也不能退款。', ref: ['m06-12', 'm06-10', 'm06-13'] },
    { sub: '消息投递与集成', q: '用 Solidity 写一个跨链接收函数：只接受协议入口的调用和白名单里的源合约，防重放，业务失败时消息不能丢、可以重试。', lv: '中', type: '手写代码',
      pts: ['三道检查按顺序写：<code>msg.sender == endpoint</code>；<code>peers[srcChain] == sender</code>，并且未配置的链（peer 为 0）也要拒绝；<code>status[guid] == None</code>。', '先把状态改成已处理，再执行业务（检查-生效-交互），防止业务里的回调重入同一条消息。', '业务放进 <code>try this.deliver(payload)</code>：失败时把状态改成 Failed，记下 payload 哈希并发事件，不 revert，否则消息在协议层卡住，有的协议还会挡住后续消息。', '重试入口：只接受 Failed 状态、内容哈希必须一致；重试失败就整笔回滚，状态保持 Failed。', '地址统一用 <code>bytes32</code> 表示源合约，兼容 Solana、Move 等非 EVM 链的 32 字节地址。'],
      fu: ['执行器故意只给很少的 Gas，让 <code>try</code> 里的调用因 Gas 不足失败，会发生什么？怎么防？（消息进入 Failed，可以重试；协议层常用 enforced options 规定最低 Gas。）', '重试入口要不要限制只有管理员能调？'],
      trap: '只检查 <code>msg.sender == endpoint</code>。任何人都能在源链部署合约、通过同一个 Endpoint 给你发格式正确的消息。', ref: ['m06-12', 'm02-8'] },
    { sub: '消息投递与集成', q: '你的协议要支持用户把 USDC 从链 A 跨到链 B，并在链 B 上直接存进金库。请设计跨链集成方案。', lv: '高', type: '系统设计',
      pts: ['资产选择：USDC 优先走 Circle CCTP 的原生销毁-铸造，目标链拿到的是官方原生 USDC，没有包装币脱锚风险；新集成接 CCTP V2（Circle 计划在 2026 年底停用 V1）。其他资产要评估桥的验证模型和包装资产敞口。', '体验层：可接入意图 / Solver 模式（如 ERC-7683），Solver 先在目标链垫资，事后再经消息桥或 CCTP 领回本金，用户等待从一刻钟左右降到秒级。', '一致性：源链事件等最终性再处理；目标链按消息 ID 幂等，重复消息不重复存入；目标链执行失败（Gas 不足、金库暂停）要有重试或退款路径，跨链没有原子性。CCTP 的消息里可以带 hook 数据，目标链合约收到 USDC 后再调金库，失败时 USDC 先留在合约里待重试。', '故障处理：单笔和单位时间限额，可暂停开关；桥或签名者出事时能立刻停止接收新消息。', '监控：源链锁定或销毁量与目标链铸造量对账；未完成消息的积压和时延；桥合约升级、签名者变更等治理事件。'],
      fu: ['源链发生重组，而你已经在目标链放款了，怎么办？', '有了意图，为什么底层消息桥仍然不可少？'],
      trap: '把“消息到了”当成“完成了”，不处理目标链执行失败、重复消息和超时退款。', ref: ['m06-12', 'm06-13'] },
    /* ---------- 中继与链下组件 ---------- */
    { sub: '中继与链下组件', q: '设计一个跨链中继 / 执行服务：支持 20 条链，监听源链消息、等最终性、拿到证明后在目标链提交执行。', lv: '高', type: '系统设计',
      pts: ['分层：每条源链一个监听器（订阅日志 + 按区块游标轮询兜底，记录区块哈希检测重组）→ 最终性跟踪 → 取证明（签名集合、CCTP 证明、默克尔证明）→ 每条目标链一个提交器。中间用持久化状态机串起来，每个状态都能从数据库恢复。', '正确性靠合约不靠中继：好的设计里中继者无需许可、不被信任，它出错只影响活性；目标链合约按消息 ID 拒绝重复，所以中继重复提交只是浪费 Gas。提交前先 <code>eth_call</code> 模拟，必失败的消息不上链。', '提交器的难点在 nonce 和 Gas：每个热钱包地址同一时间只由一个进程发交易，本地分配 nonce；卡住的交易用同 nonce 加价替换；按链设 Gas 策略和余额告警，低于阈值自动补充。', '经济性：源链预付的执行费 = 目标链 Gas 价 × Gas 上限 × 两条链原生币的汇率；目标链 Gas 暴涨时预付不够，要有“补 Gas 再执行”的入口，不能无限亏钱代付。', '容量与监控（示例）：每天 5 万条消息，平均每秒不到 1 条，按峰值 10 倍规划；监控每条路径的积压数、最长等待时间、执行失败率、热钱包余额、各链 RPC 区块高度落后。'],
      fu: ['一条源链的 RPC 节点落后 200 个区块、还返回了被重组掉的日志，监听器怎么设计才不会漏或重？', '为什么不建议所有目标链共用一个热钱包地址？'],
      trap: '让中继者自己判断消息真假（变成了一个多签），或者不持久化状态，进程重启后从“最新区块”开始监听，丢掉中间的消息。', ref: ['m01-8', 'm08-6', 'm06-12'] },
    { sub: '中继与链下组件', q: '告警：发往某条 L2 的跨链消息积压，最长已等待 3 小时，其他路径正常。你怎么定位？', lv: '中', type: '场景排障',
      pts: ['先分段：消息卡在哪个状态？看状态机里各状态的计数——还没被观察到（源链监听）、等最终性、等证明、已提交未确认、执行失败。只坏一条路径，先查目标链一侧。', '提交侧常见根因：一笔低 Gas 的交易卡住，后面同地址的交易全部排队（nonce 阻塞）；热钱包原生币余额耗尽；目标链 Gas 暴涨，超过预付额度，提交器按策略拒绝代付；目标链 RPC 故障或限流。', '合约侧常见根因：目标合约暂停、限额满，消息在每次重试时都 revert，提交器还在无限重试、挤占队列；应把这类消息移入“失败待处理”，不阻塞其他消息。', '处置：同 nonce 加价替换卡住的交易；补充余额；切换备用 RPC；必要时临时多开一个提交地址分流。恢复后按积压顺序重放，并核对目标链执行结果与源链记录一一对应。', '复盘：加上按路径的积压和最长等待时间告警、热钱包余额告警、连续失败熔断，不要等用户来报。'],
      fu: ['同 nonce 加价替换时，EIP-1559 交易的两个费用字段各要加多少才会被节点接受？（常见规则是都至少提高约 10%。）'],
      trap: '一上来就重启服务或手动重发所有消息。不先查 nonce 和失败原因，重发只会制造更多卡住的交易。', ref: ['m08-6', 'm08-7', 'm01-5'] },
    /* ---------- 安全与事故 ---------- */
    { sub: '安全与事故', q: '读下面这段桥合约代码，找出能让攻击者偷钱的问题，并说出历史上哪起事故是同一类问题：<code>deposit(token, amount)</code> 对任意 token 调用 <code>safeTransferFrom</code> 后发事件；<code>execute(target, data)</code> 对用户给的地址做 <code>target.call(data)</code>；升级脚本里把 <code>confirmAt[bytes32(0)]</code> 设成 1；验签只检查签名数量，不检查签名者是否在当前集合里、是否重复。', lv: '高', type: '手写代码',
      pts: ['任意 token：token 不在白名单，或者传入没有代码的地址（如 <code>address(0)</code>）时 <code>safeTransferFrom</code> 可能静默成功，事件照发，目标链照铸。Qubit QBridge（2022 年 1 月，约 8,000 万美元）就是存入零地址代币却在另一条链铸出资产。修法：代币白名单，并检查实际到账余额差。', '任意调用：用户能让合约调用任意 target，攻击者就让合约调用各种代币的 <code>transferFrom(受害者, 攻击者, 余额)</code>，偷走所有对这个合约做过无限授权的用户。LI.FI（2022 年 3 月、2024 年 7 月，后一次约 1,000 万美元）和 Socket（2024 年 1 月，约 330 万美元）都是这一类。修法：target 和函数选择器白名单，绝不对代币合约做任意调用。', '零根：消息默认的根就是 0，把 0 标记为已确认，等于所有未证明的消息都被当成已证明。这正是 Nomad（2022 年 8 月）。修法：初始化参数写进部署检查和测试，零值一律拒绝。', '验签：只数签名不查身份和去重，攻击者可以用同一个签名重复凑数，或者用过期集合的签名。修法：签名者按地址严格递增排列以去重，按当前集合索引校验，集合轮换后旧集合设过期时间。', '答题方式：每个问题说出攻击步骤、影响范围、修法和应该补的测试；最后补一句“这种代码还需要外部审计和不变量测试”。'],
      fu: ['如果你是 Wormhole 当年 Solana 合约的作者，哪一行检查能挡住那次攻击？（校验传入的 sysvar 指令账户确实是系统账户地址。）', '怎么用 Foundry 不变量测试表达“目标链铸造总量不超过源链锁仓总量”？'],
      trap: '只指出语法或 Gas 问题，或者找到一个问题就停下。面试官放了几个洞，就是想看你会不会系统地按资产流和信任边界过一遍。', ref: ['m02-8', 'm02-9', 'm06-12'] },
    { sub: '安全与事故', q: '凌晨告警：目标链上包装代币的总供应量比源链锁仓量多出约 2,000 万美元，而且还在增长。你是值班的跨链工程师，前 30 分钟做什么？之后怎么查、怎么收尾？', lv: '高', type: '场景排障',
      pts: ['先用 5 分钟排除误报：对账是否算上了在途消息、两边精度是否一致、源链索引器是否落后。偏差还在增长，按真实事故处理。', '立刻止血：按预案暂停目标链铸造和源链释放（暂停权应在少数可快速响应的人手里，恢复权在多签 + 时间锁）；通知包装代币被接入的 DEX、借贷协议和交易所，请它们暂停该资产或下调抵押率，防止攻击者把假币换成真钱。', '定位：把每笔铸造按消息 ID 对回源链交易，找出没有对应锁仓的铸造；再看这些消息的验证路径——签名者集合或 DVN 配置有没有变更、peer 白名单有没有被改、合约最近有没有升级、某个签名者私钥是否异常活跃。', '收尾：保全证据（交易、日志、配置快照），联系安全公司和链上追踪团队标记攻击者地址；评估能否冻结或销毁假币；对受影响用户的补偿方案由公司决策；48–72 小时内发初步公告，修复后经审计再恢复。', '防再犯：限额让损失有上限；供应不变量对账做成分钟级告警；配置变更和升级都要触发告警；定期演练暂停流程。'],
      fu: ['暂停权给谁？给太多人和给太少人各有什么风险？', '如果事故原因是签名者私钥泄露，恢复前必须完成哪些步骤？'],
      trap: '先花一小时查根因再决定要不要暂停。桥事故里每一分钟都可能有新的假币被铸出并换走。', ref: ['m02-12', 'm06-12'] },
  ],
  en: [
    { q: 'Walk me through the main bridge verification models. Who do you actually trust in each, and why isn’t the number of signers a good measure of security?', zh: '跨链桥有哪几种验证模型，各自信任谁？举例说明为什么“签名者数量”不等于安全。',
      pts: ['The core question is how chain B can believe that an event happened on chain A.', 'External verification, like a multisig, MPC or guardian set, trusts that M of N signers are honest and keep their keys safe; it is cheap and fast but has the strongest trust assumption.', 'Optimistic verification trusts that at least one honest watcher is online during the challenge window; light clients and ZK trust the source chain’s consensus and the verifier code.', 'Signer count is misleading when signers are not independent: in the Ronin hack, 4 of 9 validators were run by one company and one temporary approval was never revoked.', 'So I look at signer independence, key management, who can change the signer set, and rate limits, not just the threshold.'],
      fu: 'Does a ZK bridge remove all the risk?' },
    { q: 'In production, your cross-chain deposit contract sometimes credits the same deposit twice on the destination chain, and a batch of messages is stuck in a failed state. How do you debug and fix it?', zh: '线上出现：你们的跨链存款合约在目标链上偶发重复入账，同时有一批消息执行失败卡住。你怎么查、怎么修？',
      pts: ['First I check the three receiver checks: the caller is the protocol endpoint, the source chain and sender are allowlisted, and the message ID has not been processed.', 'Then I check the order: the contract must mark the message as processed before running business logic, otherwise a callback can re-enter; and the dedup key must include the source chain, not just a sequence number.', 'Off-chain, the crediting service needs a unique constraint on message_id, so we have idempotency on-chain and off-chain.', 'For stuck messages, the business call should be wrapped in try/catch: on failure, mark the message Failed, store the payload hash, and let anyone retry with the same payload instead of reverting.', 'I also make sure we only process source events after finality, and I don’t assume messages arrive in order.'],
      fu: 'What happens if the executor deliberately sends too little gas so the inner call fails?' },
    { q: 'Design a relayer service that supports 20 chains: it watches source-chain messages, waits for finality, fetches proofs and executes on the destination chain.', zh: '设计一个跨链中继 / 执行服务：支持 20 条链，监听源链消息、等最终性、拿到证明后在目标链提交执行。',
      pts: ['I split it into layers: one listener per source chain, a finality tracker, a proof fetcher, and one submitter per destination chain, connected by a persisted state machine that can recover after a restart.', 'The listener subscribes to logs but also polls by block cursor as a fallback, and stores block hashes to detect reorgs.', 'Correctness lives in the contracts, not the relayer: the destination contract rejects duplicate message IDs, so a double submit only wastes gas, and I simulate with eth_call before sending.', 'The hard part is nonce and gas: one process owns each hot wallet, assigns nonces locally, replaces stuck transactions with the same nonce and higher fees, and alerts on low balances.', 'I also track backlog and max wait time per route, and move messages that keep reverting to a failed queue so they don’t block others.'],
      fu: 'One source-chain RPC node is 200 blocks behind and returns logs that were reorged out. How does your listener avoid missing or duplicating messages?' },
  ],
  hands: [
    { t: '手写：跨链接收合约（三道检查 + 失败重试 + 令牌桶限额）', time: '45 分钟',
      prompt: '<p>在目标链实现一个跨链铸造接收合约 <code>BridgeReceiver</code>，由消息协议的入口合约（Endpoint）调用 <code>receiveMessage(srcChain, sender, guid, payload)</code>，payload 是 <code>abi.encode(to, amount)</code>。要求：</p><ul><li>只接受 Endpoint 的调用；只接受白名单里的源链和源合约（用 <code>bytes32</code> 表示地址），未配置的链一律拒绝。</li><li>同一个 guid 只能成功处理一次。</li><li>业务失败（合约暂停、超出限额）时，消息记为失败、不 revert；任何人可以用完全相同的 payload 重试。</li><li>铸造受令牌桶限额约束：容量 1,000 枚，每秒恢复 1 枚。</li><li>验收用例：先收 800 再收 300，第二笔进入失败状态；100 秒后重试成功，用户共得到 1,100。</li></ul><p>面试现场多数只要求写合约主体并讲清测试思路；带回家的版本会要求附 Foundry 测试。</p>',
      ans: () => `<p>思路：三道检查在最前面；先把状态改成 Done 再执行业务；业务放在一个只允许自己调用的 <code>deliver</code> 里，用 <code>try this.deliver()</code> 捕获失败，把消息转成 Failed 并记下内容哈希。重试时比对哈希，失败就整笔回滚，状态自然保持 Failed。</p>${code('solidity', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IMintable { function mint(address to, uint256 amount) external; }

contract BridgeReceiver {
    enum Status { None, Done, Failed }

    address public immutable endpoint;             // 消息协议入口（Endpoint / Router）
    IMintable public immutable token;
    address public owner;                          // 生产上应为多签 + 时间锁
    bool public paused;

    mapping(uint32 => bytes32) public peers;       // 源链 ID => 可信源合约
    mapping(bytes32 => Status) public status;      // 消息 ID => 处理状态
    mapping(bytes32 => bytes32) public failedHash; // 失败消息的内容哈希

    uint256 public immutable capacity;             // 令牌桶容量
    uint256 public immutable refillPerSec;         // 每秒恢复额度
    uint256 public available;
    uint256 public lastRefill;

    error NotEndpoint(); error UntrustedPeer(); error AlreadySeen(); error NotFailed();
    error PayloadMismatch(); error NotOwner(); error OnlySelf(); error Paused(); error RateLimited();

    event Delivered(bytes32 indexed guid, address to, uint256 amount);
    event DeliveryFailed(bytes32 indexed guid, bytes reason);

    constructor(address endpoint_, IMintable token_, uint256 capacity_, uint256 refillPerSec_) {
        endpoint = endpoint_; token = token_; owner = msg.sender;
        capacity = capacity_; refillPerSec = refillPerSec_;
        available = capacity_; lastRefill = block.timestamp;
    }

    modifier onlyOwner() { if (msg.sender != owner) revert NotOwner(); _; }

    function setPeer(uint32 srcChain, bytes32 peer) external onlyOwner { peers[srcChain] = peer; }
    function setPaused(bool p) external onlyOwner { paused = p; }

    // guid 由协议生成，已包含源链、发送方和序号
    function receiveMessage(uint32 srcChain, bytes32 sender, bytes32 guid, bytes calldata payload) external {
        if (msg.sender != endpoint) revert NotEndpoint();                                       // 1. 调用者
        if (peers[srcChain] == bytes32(0) || peers[srcChain] != sender) revert UntrustedPeer(); // 2. 来源
        if (status[guid] != Status.None) revert AlreadySeen();                                  // 3. 重放
        status[guid] = Status.Done;                                                             // 先记账
        try this.deliver(payload) {
            emit Delivered(guid, _to(payload), _amount(payload));
        } catch (bytes memory reason) {
            status[guid] = Status.Failed;              // 不 revert：消息不丢，可重试
            failedHash[guid] = keccak256(payload);
            emit DeliveryFailed(guid, reason);
        }
    }

    // 任何人都可以重试，但内容必须和失败时一模一样
    function retry(bytes32 guid, bytes calldata payload) external {
        if (status[guid] != Status.Failed) revert NotFailed();
        if (failedHash[guid] != keccak256(payload)) revert PayloadMismatch();
        status[guid] = Status.Done;
        delete failedHash[guid];
        this.deliver(payload);                         // 失败则整笔回滚，状态仍是 Failed
        emit Delivered(guid, _to(payload), _amount(payload));
    }

    function deliver(bytes calldata payload) external {
        if (msg.sender != address(this)) revert OnlySelf();
        if (paused) revert Paused();
        (address to, uint256 amount) = abi.decode(payload, (address, uint256));
        _consume(amount);
        token.mint(to, amount);
    }

    function _consume(uint256 amount) internal {
        uint256 refilled = available + (block.timestamp - lastRefill) * refillPerSec;
        available = refilled > capacity ? capacity : refilled;
        lastRefill = block.timestamp;
        if (amount > available) revert RateLimited();
        available -= amount;
    }

    function _to(bytes calldata p) private pure returns (address to) { (to, ) = abi.decode(p, (address, uint256)); }
    function _amount(bytes calldata p) private pure returns (uint256 a) { (, a) = abi.decode(p, (address, uint256)); }
}
`)}<p>测试要覆盖（Foundry）：非 Endpoint 调用被拒；错误的源合约、未配置的链被拒；同一 guid 第二次被拒且余额只加一次；800 + 300 时第二笔进入 Failed，额度没恢复时重试仍失败且状态不变，篡改 payload 的重试被拒，<code>vm.warp</code> 100 秒后重试成功、余额 1,100，再重试被拒；暂停期间收到的消息进入 Failed，恢复后重试成功；外部直接调 <code>deliver</code> 被拒。</p><p>还缺什么（面试时主动说出来加分）：执行器可以故意少给 Gas，让 <code>try</code> 里的调用失败，消息被推进 Failed（只是延迟，不丢钱），协议层可以用强制执行参数规定最低 Gas；失败消息要有退款路径（发回源链解锁），不能只靠重试；<code>owner</code> 换成多签 + 时间锁，暂停权和恢复权分开；限额应按资产和方向分别设置。</p>`,
      rubric: ['三道检查齐全且顺序正确，未配置的链（peer 为 0）也被拒绝。', '先记账再执行；重复消息只入账一次。', '业务失败不 revert，消息进入可重试状态；重试校验内容哈希，失败时状态不被破坏。', '限额实现正确（时间恢复、容量封顶），能说出它在事故中限损的作用。', '能主动提出 Gas 不足、退款路径、权限分离等生产问题，并给出测试用例清单。'] },
  ],
  proj: {
    best: [
      ['跨链接收合约 + Foundry 测试：三道检查、失败重试、令牌桶限额、暂停', '你知道消息“该不该信”由接收端决定，并能用测试证明', ['m06-12', 'm02-8']],
      ['最小中继器：Go 监听源链事件 → 等最终性 → 目标链提交，状态机落库、按消息 ID 幂等', '你能写出跨链的链下部分，并处理重组、nonce 和重试', ['m01-8', 'm08-6', 'm06-12']],
      ['意图跨链 Demo：源链托管 + 目标链填单 + 过期退款', '你理解意图模式里风险怎么在用户和 Solver 之间转移', ['m06-13', 'm10-4']],
      ['桥的风险评估报告：3 座桥按验证模型、签名者独立性、升级权限、限额、事故史对比', '你会分析信任模型，而不只是会调 SDK', ['m06-12', 'm02-11']],
    ],
    resume: '<ul><li>实现一个 Sepolia ↔ Base Sepolia 的跨链铸造 Demo：接收合约做调用者、源合约、消息 ID 三道检查，业务失败转入可重试状态，按令牌桶限额铸造；Foundry 23 个用例（含模糊测试），不变量“目标链铸造总量 ≤ 源链锁仓总量”在 1 万次随机序列下成立（数字以你自己的实测为准）。</li><li>用 Go 写中继器：按区块游标监听事件、等 <code>finalized</code> 后提交，状态机落 PostgreSQL；故意断网 10 分钟和模拟 5 个区块的重组后恢复，消息零丢失、零重复。</li></ul>',
    avoid: [
      '只写“熟悉 LayerZero / Wormhole / CCIP”，却说不出它们的验证方式和你项目的信任假设。',
      '把官方示例（如 OFT 模板）原样部署就当作品，面试一问配置和失败处理就答不上来。',
      '作品没有测试，或者只测正常路径，没有重放、伪造来源、失败重试的用例。',
      '简历写“设计了安全的跨链桥”，但没有威胁模型、没有限额、没有暂停开关。',
    ]
  },
  mock: { scene: '技术二面 · 系统设计 · 75 分钟 · 跨链协议团队', turns: [
    ['面', '我们想让用户把一种 ERC-20 代币从以太坊跨到一条新 L2。你先说说怎么选桥。'],
    ['差', '用 LayerZero 吧，现在大家都用，生态好、链也多。', '只有结论没有依据：没问代币能不能改合约、没谈验证模型和信任假设，也没提这条 L2 自己的官方桥。'],
    ['好', '先问三件事：代币是我们自己发的吗、合约能不能加铸造权限、对到账速度和安全的要求。如果是自家代币，我倾向以太坊上锁定、L2 上销毁-铸造；验证层可以选官方桥（最慢但信任 L1），或者第三方消息协议并自己配置验证者组合。无论选哪个，都要配限额和暂停。', '先澄清需求再选型，能说出各选项的信任来源和代价。'],
    ['面', '假设用第三方消息协议。目标链合约收到消息，你要做哪些检查？'],
    ['差', '检查 msg.sender 是不是协议的 Endpoint 就行了，协议会帮我们验证消息。', '漏了来源检查和防重放：任何人都能在源链部署合约、经同一个 Endpoint 给你发消息。这是最常见的面试刷人点。'],
    ['好', '三道：调用者是 Endpoint；源链和源合约在白名单里，未配置的链直接拒；消息 ID 没处理过。然后先标记已处理再铸造。铸造前过限额，失败的消息存起来可重试，不直接 revert。', '三道检查和顺序都对，还主动覆盖了失败处理。'],
    ['面', '源链等多久再处理？产品说 15 分钟太慢。'],
    ['好', '以太坊 finalized 大约 12.8 分钟，这是安全的下限，验证层就按它来。要更快，可以在体验层加意图模式：Solver 用自己在 L2 的库存先垫付，自己承担重组风险，事后再经桥领回本金。大额还是走慢路径。', '把“验证层的安全”和“体验层的速度”分开处理，知道风险转给了谁。'],
    ['面', '上线三个月后，对账发现 L2 上的供应量比以太坊锁仓多了一点，而且在涨。你怎么办？'],
    ['差', '先查代码找原因，确认是 bug 后再修复上线。', '顺序错了：偏差在增长时应该先暂停铸造止血，再查原因；也没提通知接入该代币的 DEX 和借贷协议。'],
    ['好', '先排除对账口径问题：在途消息和精度。确认是真偏差就按预案暂停 L2 铸造和以太坊释放，通知接入这个代币的 DEX 和借贷协议。然后把每笔铸造按消息 ID 对回源链交易，找没有对应锁仓的那些，看它们走的验证路径：验证者配置、白名单、最近的升级有没有变化。限额在这时决定了最大损失。', '止血优先，定位方法具体，并把限额和事故损失联系起来。'],
    ['面', '最后一个问题：你觉得我们为什么要在消息协议之外再加限额？协议不是已经验证过了吗？'],
    ['好', '验证层再强也可能出错：签名者私钥泄露、配置被改、验证代码有漏洞，历史上的大事故基本都是这几类。限额是纵深防御，承认验证层会失效，把单次损失封顶，给人留出发现和暂停的时间。', '能从历史事故推出设计原则，而不是背功能清单。'],
  ] },
  ask: [
    '我们集成的消息协议用什么验证配置？是团队自己设的，还是用默认值？谁有权改？——判断团队是否真的理解自己的信任假设。',
    '目前有没有按路径的限额和暂停开关？上次演练暂停是什么时候？——看应急能力是否落地。',
    '跨链相关的代码多久审计一次？有没有漏洞赏金？最近一次严重发现是怎么处理的？——看安全流程成熟度。',
    '这个岗位要不要轮值 on-call？跨链事故时谁拍板暂停？——了解职责边界和值班压力。',
    '团队接下来要接哪些新链，非 EVM 的占多少？——了解你入职后的技术栈。',
    '中继或执行服务是自己运营的，还是交给协议方？——判断你会不会要负责链下运维。',
  ],
  red: [
    '桥的签名者或管理员私钥由一两个人保管，没有多签和时间锁，还说“我们很注意安全”：出事时责任很可能落到工程师身上。',
    '回答不了“如果被攻破，最多损失多少”，也没有限额和暂停预案：说明团队把安全全押在验证层上。',
    '要求你用个人钱包签名部署或转移资金，或在你的电脑上运行对方给的“测试脚本”：典型的求职诈骗和盗币手法。',
    '无法说明公司主体和发薪主体，只承诺代币、不签合同：代币锁仓和归属条款要逐条问清。',
    '“先做一个真实的跨链模块当面试作业”，工作量按周计：可能在白嫖开发。',
  ],
  check: [
    '能说出四种验证模型各自信任谁，并用 Ronin 说明签名者独立性的重要性。',
    '能说出 Ronin、Wormhole、Nomad 各自的根因，以及都不是密码学被破。',
    '能解释 IBC 信任期为什么必须短于解绑期，以及客户端过期的后果。',
    '能解释意图模式下用户为什么不会被卡住，风险转给了谁。',
    '能在 30 分钟内写出带三道检查、先记账后执行、失败可重试的接收合约。',
    '能说出以太坊、乐观 Rollup、Solana、比特币各自的“最终”是什么，以及大致等多久。',
    '能写出锁定模式和全链销毁-铸造模式下的供应不变量。',
    '能画出中继服务的状态机，说清 nonce 阻塞和重组怎么处理。',
    '能按“止血 → 定位 → 收尾 → 防再犯”的顺序回答供应量不一致的事故。',
  ],
  sources: [
    ['Chainlink Labs：Senior Software Engineer, CCIP 候选人面试指南', 'https://chainlinklabs.com/candidate-guide/senior-software-engineer-ccip'],
    ['Wormhole Labs：Full-Stack Blockchain Engineer', 'https://jobs.ashbyhq.com/wormholelabs/1f13ccfb-be18-46e7-9b9f-52f7f343c4d9'],
    ['LayerZero Labs：Protocol Engineer（已关闭）', 'https://builtin.com/job/protocol-engineer/7068687'],
    ['LI.FI：Mid/Senior Smart Contract Engineer（已关闭，含面试流程）', 'https://builtin.com/job/mid-senior-smart-contract-engineer/7746019'],
    ['Mintlayer：Interoperability Engineer', 'https://freehire.me/jobs/interoperability-engineer-mintlayer-egpwtdnh'],
    ['SegmentFault（OpenBuild）：跨链专家 / 高级跨链工程师招聘', 'https://segmentfault.com/a/1190000047251949'],
    ['Blind：LayerZero interview process', 'https://www.teamblind.com/post/layerzero-interview-process-and-company-spc8ru8w'],
  ]
});
})();
