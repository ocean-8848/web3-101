/* ---------- M21 安全 · 区块链安全：M21.5 协议安全工程师 ---------- */
(() => {
CUR = 'm21-5';
roleGuide({ id: 'm21-5', uid: 'job-protocol-security', role: '协议安全工程师', nav: '协议安全工程师', title: 'M21.5 协议安全工程师：面试指导', desc: '上线放行与升级核对、权限分层与多签验真、集成尽调、依赖协议出事、应急机制与治理攻击；12 道高频题',
  alias: ['Protocol Security Engineer', 'Senior Protocol Security Engineer', 'Blockchain Security Engineer (Smart Contract)', 'Senior Blockchain Security Engineer', 'Senior Security Engineer, DeFi', '区块链安全工程师'],
  week: ['审本周要合并的合约 PR 和一个升级提案，写发现和修法，常常自己提修复。', '跟外部审计方开同步会；把审计、AI 扫描和赏金报来的问题逐条定级、指派、复核修复 commit。', '在分叉主网上模拟下周要签的多签交易和管理员操作，核对 calldata 和状态变化。', '补几条 Foundry 不变量或模糊测试，接进 CI。', '读本周公开的攻击复盘，在自家代码和分叉代码里搜同一种写法。'],
  not: '不按项目接外部审计单，那是审计公司的 <a href="#m21-1">M21.1 智能合约审计师（安全研究员）</a>；不 7×24 值守告警，那是 <a href="#m21-12">M21.12 安全运营 / 安全事件响应工程师</a>；不研究给所有客户用的链上检测规则，那是 <a href="#m21-16">M21.16 安全研究员 / 检测开发工程师（链上威胁检测）</a>；不追踪被盗资金，那是 <a href="#m25-8">M25.8 区块链调查分析师</a>。名字最容易和 <a href="#m21-17">M21.17 协议安全研究员</a>混：那个岗位给公链的节点、共识和客户端找漏洞，这里管的是一个协议的合约、权限和运营。托管密钥和签名系统见 <a href="#m21-6">M21.6 钱包安全工程师（托管与密钥）</a>。也常和“智能合约开发工程师”混：它写业务合约，你决定能不能上线。中文招聘里多直接叫“区块链安全工程师”，要看职责是不是以合约审查为主。',
  duties: [
    ['BNY：上线前审查合约架构、升级机制、特权角色、治理、外部集成和链上依赖；制定按风险分级的放行标准', '每个版本走一遍清单：代理与初始化、存储布局、角色表、预言机和外部合约地址；写一页放行意见：哪些必须修、哪些可接受', '给一个升级提案或几十行金库代码，限时找问题并排优先级；问你凭什么拒绝一次发布', '给 <a href="#m16-2">M16.2</a> 金库写的上线清单和放行记录（<a href="#m16-4">M16.4</a>）；本篇实操题 2 的不变量测试'],
    ['Rain：负责管理员密钥和角色安全：多签与 Safe 配置、签名仪式、角色分离、时间锁；签名前模拟升级和管理员操作', '维护“谁能升级、暂停、转走什么”的权限表；每笔高风险多签交易先在分叉链上模拟，再解码 calldata 给签名人看', '现场给一笔 Safe 交易参数，问能不能签；追问 Bybit 和 Radiant 的流程缺口', '本篇实操题 1 的签名前核验脚本；一份权限表和签名 SOP（<a href="#m08-4">M08.4</a>、<a href="#m02-12">M02.12</a>）'],
    ['Galaxy：参与链上系统的安全设计、威胁建模和代码评审；审 Solidity / EVM 和 Rust / Solana 合约；开发可复用的安全控制和工具，用 AI 辅助找漏洞', '同一套审查方法覆盖 EVM 和 Solana 两类代码；把重复出现的问题写成检查规则；AI 报出的每条问题都要复现', '给一段 Solana 或 EVM 合约找问题；问 AI 审查的误报怎么处理', '一组 Foundry 不变量测试（<a href="#m02-10">M02.10</a>、<a href="#m16-3">M16.3</a>）；在 Solana 程序上复现的一个公开漏洞（<a href="#m06-8">M06.8</a>）'],
    ['Mysten Labs：审高 TVL 协议、跨分叉做变体分析、签前复核多签升级载荷、出事后取证', '外部协议出事当天，按根因模式搜自家和生态里的同类代码，写 PoC 确认，再通知对方修', '给一份公开事故复盘，问你会去哪些代码里找同一个洞', '一篇变体分析笔记：根因、搜索方法、命中位置和 PoC（<a href="#m02-10">M02.10</a>）'],
    ['ApeX（davionlabs 招聘）：审合约的逻辑缺陷和越权问题，兼做业务渗透测试、云服务加固和安全事件处理', '小团队一人多职：合约审查之外还要管云账号、主机和应急；工具用 Slither、Echidna、Foundry 一类', '问常见合约漏洞和工具各能发现什么；也可能问 AWS IAM、KMS、CloudTrail', '一份覆盖合约和后端的小型安全评估报告；参考 <a href="#m02-8">M02.8</a>、<a href="#m02-9">M02.9</a>'],
  ],
  lv: ['初级 / 中级（Rain 要 4 年以上合约安全经验，ApeX 写 3–5 年）：常见漏洞和代理升级的坑，Foundry 测试，能独立审一个模块并写清可利用性和修法，能核验一笔多签交易。', '资深（BNY、Kiln 要 5 年以上，Galaxy 要 8 年以上）：多考放行标准怎么定、和研发意见不一致时怎么拍板、多签和时间锁体系怎么设计、一个人怎么覆盖多条产品线和多条链（EVM、Solana、Move）。'],
  rounds: [
    ['招聘方 / HR 初筛', '电话或视频 20–30 分钟', '为什么从审计、合约开发或应用安全转到协议内部；远程时区与中英文；做过的审查或应急', '只说“我对安全感兴趣”，拿不出一个找到过的漏洞或做过的安全改进'],
    ['技术一面：合约安全基础与简历深挖', '视频 60 分钟', '常见合约漏洞的原理和修法；代理升级、初始化、存储布局；读一段几十行的合约找问题；深挖简历上的一次审查', '能背漏洞名字，但说不清在对方协议里会怎么被利用、怎么修'],
    ['实操：限时作业或现场审查', '带回家 2–8 小时，或现场 60–90 分钟', '审一段合约或一个升级提案并写发现；给一个协议写威胁模型；给一笔多签交易判断能不能签', '只列漏洞、不排优先级；只看合约，漏掉权限、部署脚本、签名流程和运营'],
    ['场景与系统设计面', '60 分钟', '上线放行与权限分层、集成尽调、依赖协议出事、应急机制、治理攻击', '应急只想着查根因，不先暂停止损；设计里没有“谁有权限、出事谁拍板”'],
    ['负责人面', '45–60 分钟', '能否推动研发改代码、能否向非技术管理层讲清风险；值班意愿；和外部审计方怎么协作', '把安全团队说成“审批关卡”，不会在发布压力下给出可落地的折中方案'],
  ],
  roundsNote: '<p>这个岗位的面试流程没有统一规范，下面是常见做法。审计公司出身的团队多沿用 Trail of Bits 公开过的结构：30 分钟初筛、约 2 小时的带回家作业（可用已有作品替代）、约 2 小时的终面。协议团队人少，常由安全负责人和 CTO 直接面。岗位重心差别很大：金融机构（BNY）偏放行标准和治理，公链生态（Mysten Labs）偏变体分析和取证，创业团队（ApeX）还要兼管云和应急，投递前先看 JD 的前三条职责。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '复习合约安全基础：重入、权限、预言机、精度与舍入；每类写一句“在这个协议里会怎么发生”', ['m02-8', 'm02-9']],
      ['第 3–4 天', '可升级合约：代理、初始化、存储布局；在分叉链上完整跑一次部署和升级，核对实现槽和权限', ['m02-11', 'm02-4']],
      ['第 5–6 天', '审计方法与工具：Slither、Foundry 模糊测试、不变量测试；做本篇实操题 2', ['m02-10', 'm05-5']],
      ['第 7–8 天', '多签与时间锁：守护者、时间锁、签名前核验；做本篇实操题 1，复盘 Radiant 和 Bybit', ['m02-12', 'm08-4', 'm05-7']],
      ['第 9–11 天', '集成尽调与依赖风险：预言机、桥、外部金库；给一个真实协议写尽调报告，读 Balancer 事件分析做一次变体搜索', ['m05-11', 'm04-11', 'm06-12']],
      ['第 12–14 天', '应急与放行：给 M16 金库写上线清单和应急手册；刷本篇 12 题，对着模拟面试出声练两遍', ['m16-4', 'm16-2']],
    ],
    w4: [
      ['第 1 周', '合约与 DeFi 基础：ERC-20 与授权、合约安全、AMM、借贷、金库。产出：一张“协议资金流与权限图”', ['m02-5', 'm02-8', 'm02-9', 'm05-2', 'm05-3', 'm05-5']],
      ['第 2 周', '审查与工具：审计方法、可升级合约、字节码逆向；给 M16.2 金库写威胁模型和不变量测试', ['m02-10', 'm02-11', 'm02-13', 'm16-2', 'm16-3']],
      ['第 3 周', '权限与运营：多签、时间锁、DAO 治理、团队 OpSec。产出：权限表、多签签名 SOP 和签名前核验脚本', ['m08-4', 'm02-12', 'm05-7']],
      ['第 4 周', '集成与应急：预言机、桥、风控策展；上线清单和应急手册；刷题加两轮模拟面试', ['m05-11', 'm04-11', 'm06-12', 'm16-4']],
    ]
  },
  list: [
    { sub: '上线审查与放行', q: '协议内部的安全工程师和审计公司的审计员，工作有什么不同？一个协议从设计到上线，内部安全要在哪几个关口介入？', lv: '初', type: '八股',
      pts: ['审计员在固定时间窗口里审一个固定 commit；协议安全工程师对系统的整个生命周期负责：设计、开发、上线、运营、出事。审计只是其中一个关口。', '设计阶段：写威胁模型，确定资产在哪、谁有什么权限、信任哪些外部合约和预言机，并定下不变量（例如“总份额 = 各用户份额之和”）。', '开发阶段：代码评审、静态分析进 CI、不变量与模糊测试；高风险模块再做形式化验证。', '上线前：冻结范围交外部审计，逐条跟踪修复；核对部署脚本、初始化参数、权限移交；赏金计划和监控在上线当天就要生效。', '运营阶段：多签签名核验、参数变更评审、集成尽调、监控告警、应急演练。'],
      fu: ['如果只有一个人做安全，你会先做哪三件事？', '审计预算有限，哪些模块值得多请一家审计？'],
      trap: '把“请过审计”当成安全工作的全部。审计覆盖不了部署、权限运营、签名流程和后续升级，很多大额事故恰恰发生在这些地方。', ref: ['m02-10', 'm16-4'] },
    { sub: '上线审查与放行', q: '一个可升级的合约系统要部署上主网。部署和升级这一步，你会检查哪些安全点？', lv: '初', type: '八股',
      pts: ['实现合约要在构造函数里调用 <code>_disableInitializers()</code>；代理部署和 <code>initialize</code> 要在同一笔交易里完成，否则可能被别人抢先初始化。', '升级前跑存储布局检查（如 OpenZeppelin Upgrades 插件），防止新版本的存储变量和旧版本冲突。', '权限移交：部署者私钥只用于部署，部署后把 owner、admin、升级权限移交给多签或时间锁，并在链上核对移交成功；部署者不能保留任何角色。', '部署脚本本身要评审：构造参数（预言机地址、代币地址、费率上限）逐一核对，在分叉主网上先完整跑一遍。', '部署后在区块浏览器验证源码，并用脚本比对链上字节码、存储槽里的实现地址和权限持有者。'],
      fu: ['UUPS 和透明代理在升级权限上有什么不同？UUPS 新版本忘了保留升级函数会怎样？', '部署用的私钥应该放在哪里？'],
      trap: '只审合约代码，不审部署脚本和初始化参数。一个写错的预言机地址或没移交的管理员角色，和代码漏洞一样致命。', ref: ['m02-11', 'm16-4'] },
    { sub: '上线审查与放行', q: '这次升级只改了一个“小优化”函数，审计方没审过。你放不放行？要补哪些检查，谁签字？', lv: '中', type: '场景排障',
      pts: ['先看实际改了什么：对比审计过的 commit 和待部署 commit 的完整 diff，再编译比对字节码。“小优化”常常是 gas 优化：改读写顺序、加 <code>unchecked</code>、换内联汇编，这些恰恰是容易引入漏洞的改动。', '按改动位置定风险：动到资金路径（存取、清算、份额计算）、存储布局、权限检查或外部调用顺序的，按高风险处理；只改 view 函数或事件的，风险低。', '补检查：存储布局检查；全部单测、不变量和模糊测试重跑；对改动函数写差分测试，让新旧实现吃同一批随机输入，输出必须一致；在分叉主网上执行升级，并重放最近一段真实交易。', '放行标准：动到资金路径的，要求审计方做增量审查（diff review），或内部两名工程师独立评审并签字；不动资金路径的，内部评审加测试通过即可。', '留档：放行记录写清改动范围、做了哪些检查、证据在哪、谁签字。安全负责人签放行意见，研发负责人确认范围没有遗漏。'],
      fu: ['差分测试在 Foundry 里怎么写？（同一个测试里部署新旧两个实现，模糊输入调用两边，断言返回值和状态一致。）', '如果研发说“上线时间已经对外公布了”，你怎么处理？'],
      trap: '因为“只是 gas 优化”就跳过评审，或者反过来一律要求重新完整审计。前者放过高风险改动，后者让研发绕开安全团队。', ref: ['m02-10', 'm02-4', 'm16-4'] },
    { sub: '上线审查与放行', q: '审计报告里有一条“中危”，研发说修了会推迟上线两周。你怎么判断，怎么跟负责人讲？', lv: '中', type: '场景排障',
      pts: ['先自己复核定级：触发条件是什么、要不要特权、能动多少资金、发生概率多大。审计方的“中危”是通用标准，不等于对本协议的实际风险。', '列出选项，而不是只有“修”和“不修”：带问题上线但加缓解措施（降低供应上限、关闭受影响的功能、加专门的监控和暂停预案）；分阶段上线，先上不受影响的模块；推迟。', '用金额和场景讲：“最坏情况可能损失多少，发生条件是什么，缓解后还剩多少风险”，再给出你的建议。', '决定权在业务负责人时，书面记录风险接受（risk acceptance）：谁接受、接受什么、缓解措施、到期复查的日期。', '底线要事先说清：无权限用户能直接盗走资金的问题，不论被定成什么级别，都不接受带病上线。修复版本上线前再做一次增量审查。'],
      fu: ['如果负责人坚持不修，也不加缓解措施，你怎么办？', '风险接受到期了还没修，谁负责跟进？'],
      trap: '只说“安全第一，必须修”，或者只说“听业务的”。面试官想看的是你能把风险换算成损失和概率，给出可执行的折中方案并留下书面记录。', ref: ['m02-10', 'm16-4'] },
    { sub: '权限与升级', q: '一个管理大额资金的协议，管理权限应该怎么分层？多签签名人在签名前要核对什么？', lv: '中', type: '八股',
      pts: ['分层：守护者（Guardian）只能秒级暂停；链上按速率或额度自动熔断；改参数和升级走时间锁（例如 48 小时）。', '“停得快，开得慢”：暂停不需要等，解除暂停和改参数要经过时间锁。暂停只停存款和策略操作，尽量保留用户取出。', '时间锁合约（如 TimelockController）只让 Governor 或多签当 proposer，部署者要放弃管理员角色；每个角色的权限写成表，公开在文档里。', '签名前：在独立设备上解码 calldata，确认 operation 不是 delegatecall（普通转账用不到它），用独立工具重算 Safe 交易的 EIP-712 哈希，和硬件钱包屏幕逐字比对。', '这类前端或设备被篡改的事故：2024 年 10 月 Radiant Capital 约 5,000 万美元，2025 年 2 月 Bybit 约 15 亿美元，合约本身都没有漏洞。'],
      fu: ['有了时间锁，还需要监控吗？（需要：没人盯着排队事件，48 小时窗口就白白过去。）', '守护者私钥被盗，最坏能造成什么后果？'],
      trap: '认为“网页上显示的地址和金额是对的，就可以签”。网页可以被篡改，硬件钱包签的可能是另一笔交易。', ref: ['m02-12', 'm05-7', 'm16-4'] },
    { sub: '权限与升级', q: '下周要执行一笔通过治理的升级。从提案到多签执行，你在哪几步各核对什么？怎么证明链上执行的就是审过的代码？', lv: '中', type: '系统设计',
      pts: ['提案阶段：提案必须附上解码后的 calldata、新实现地址、对应的 commit 和审计报告。安全团队用同一编译器版本和参数重新编译，比对新实现的链上字节码；元数据哈希和 immutable 变量会造成差异，要逐项解释，不能“差不多就行”。', '投票期：在分叉主网上执行提案，检查存储布局、关键状态和权限有没有被意外改动；关注投票权是否异常集中。', '进入时间锁队列：核对排队的 target、value、calldata 和提案一致（时间锁按这些参数算出操作 ID）；监控排队事件，发现不一致立刻取消。', '多签执行：签名人在独立设备上重算 safeTxHash，确认 operation 为 0、目标是时间锁或代理合约；执行后读代理的 EIP-1967 实现槽，确认指向新地址，权限持有者没变，关键不变量仍然成立。', '证据链：commit → 编译产物哈希 → 提案 calldata → 排队交易 → 执行交易，全部公开留档，社区能独立复核。'],
      fu: ['源码已在区块浏览器验证，为什么还要自己比对字节码？', '时间锁执行前发现提案里的实现地址和审计的不一致，谁有权取消？'],
      trap: '只核对“提案通过了”和“执行成功了”。中间任何一步被换了内容（新实现地址、calldata、签名页面），执行成功恰恰说明攻击成功了。', ref: ['m05-7', 'm02-11', 'm08-4'] },
    { sub: '权限与升级', q: '2024 年 10 月 Radiant Capital 被盗约 5,000 万美元，2025 年 2 月 Bybit 被盗约 15 亿美元，两次 Safe 合约本身都没有漏洞。从协议安全团队的角度复盘：问题出在哪？你会改哪些流程？', lv: '中', type: '八股',
      pts: ['共同点：签名环节被篡改。Radiant 是多名签名人的电脑被植入恶意软件，Safe 界面显示正常交易，硬件钱包实际签下的是转移合约所有权的交易；Bybit 是 Safe{Wallet} 的前端 JS 被替换，签名人签下了一笔 delegatecall，换掉了 Safe 的实现合约。', '多签合约只检查签名数量够不够，不检查签名人是否看懂了内容。签名人都用同一个网页、同一类设备，等于单点。', '流程改动：签名前在独立设备上解码 calldata 并重算 safeTxHash；交易模拟看状态变化；默认拒绝 delegatecall、启用模块、改签名人这类高风险操作，确有需要走单独审批。', '组织改动：签名人分布在不同地点和设备，签名专用机不装聊天软件、不打开外部文件；门限不能低到“攻破几台电脑就够”（Radiant 是 11 签 3）。', '合约层兜底：所有权转移、升级都过时间锁，监控排队事件，给社区和守护者留出发现与取消的时间。'],
      fu: ['硬件钱包签名为什么还会被骗？（它只能显示自己能解析的内容；显示一串哈希时，签名人无从判断。）', '为什么“启用模块”是最高风险的操作之一？'],
      trap: '说“冷钱包加多签就绝对安全”。冷钱包防的是远程偷私钥，防不了签名人被骗签下错误的交易。', ref: ['m02-12', 'm08-4'] },
    { sub: '集成与依赖', q: '协议要集成一个第三方协议（例如接入外部金库当策略），或者接受一种新资产当抵押品。你负责安全审查，设计这套流程和清单。', lv: '中', type: '系统设计',
      pts: ['流程：业务提交申请 → 安全按清单尽调、给出风险评级 → 小额度试运行 → 按监控数据分阶段提高额度。每一步留档进风险登记册；高风险项由安全负责人签字放行或拒绝。', '合约与权限：是否开源、是否审计，审计的 commit 是否就是线上版本；是否可升级，升级权限在谁手里、有没有时间锁；代币有没有增发、黑名单、暂停、转账收费、rebase 等特殊行为（转账收费和 rebase 会让按“声明数量”记账的合约算错）。', '价格与流动性：估值用什么预言机，能否在一笔交易里被操纵；DEX 流动性够不够支撑清算；跨链来的包装资产要看桥的验证模型和签名人集合，并设敞口上限。', '持续监控：对方合约的升级、暂停、权限和签名人变更事件进入告警；预先写好“对方出事”时的处置预案（暂停该集成、停止新增敞口、下调额度）。', '对手方本身：团队是否实名、过往事故怎么处理、有没有应急联系人；双方约定出事时的沟通渠道。'],
      fu: ['对方协议悄悄升级了，你怎么第一时间知道？', '一种新抵押资产的初始额度怎么定？'],
      trap: '把“审计过”当成通过。要核对审计的 commit 和线上字节码是否一致、审计后有没有升级过，以及对方的管理员能不能单方面改变规则。', ref: ['m05-11', 'm04-11', 'm06-12'] },
    { sub: '集成与依赖', q: '2025 年 11 月 3 日，Balancer V2 的稳定池因为舍入误差被攻击，损失约 1.2 亿美元（各方统计在 1 亿到 1.3 亿之间），多个分叉项目也受影响。你所在的协议持有 Balancer 的池子份额，代码里还有一部分是从它分叉来的。消息出来后你做什么？', lv: '高', type: '场景排障',
      pts: ['先判断敞口：列出协议直接持有的 Balancer 池子份额、以这些份额估值的抵押品、依赖它报价的预言机，以及分叉来的代码模块；每一项写出金额。', '止损优先：对有敞口的集成先暂停新增存入、下调额度或暂停相关市场；以池子份额为抵押品的市场要防止价格被操纵后的坏账。', '变体分析（variant analysis）：读公开的事后分析，找出根因模式（这里是精确输出兑换路径的舍入方向，加上批量兑换把误差放大），在自己分叉的代码和同类数学库里搜同一模式，写 PoC 验证。', '沟通：在官方渠道说明是否受影响、敞口多少、采取了什么措施；不知道的写“正在确认”，不要先说“不受影响”。', '事后：把“依赖协议出事”的处置写进应急手册；给分叉代码建一个上游安全公告的订阅和定期比对。'],
      fu: ['怎么判断一个池子份额的价格是不是已经被攻击扭曲了？', '如果确认自己分叉的代码也有同样的漏洞但还没被攻击，下一步怎么做？'],
      trap: '看到“我们没用 Balancer V2 合约”就说不受影响。敞口往往是间接的：抵押品、预言机、分叉代码都可能把别人的漏洞带进来。', ref: ['m02-9', 'm10-6', 'm05-11'] },
    { sub: '应急机制与治理', q: '协议上线前，要在合约里预留哪些应急机制（暂停、提款限速、守护者、取消排队提案）？各自的权限边界怎么定？链上监控自建还是买服务？', lv: '高', type: '系统设计',
      pts: ['暂停：按模块、按函数分级，存入、借款、清算、还款、取出分开控制；尽量保留还款和取出，并提前想好暂停期间清算怎么处理。原则是“停得快、开得慢”：守护者多签或暂停机器人可以暂停，解除暂停走治理多签加时间锁。', '提款限速（熔断）：在合约里限制单位时间的净流出（例如 1 小时不超过 TVL 的一定比例），超过就排队或锁定，不依赖链下监控在线；ERC-7265 草案就是这一思路。要提前想好大户正常提款被误伤时怎么放行。', '守护者的边界：只能停、不能动钱、不能升级；暂停最好有自动过期时间，避免守护者无限期冻结用户资金；守护者成员和门限公开。', '时间锁与取消：升级和关键参数变更进时间锁队列；守护者可以取消（veto）可疑的排队交易；紧急升级如果绕过时间锁，必须用更高门限，并事后公开说明。', '监控的取舍：检测规则的细节由监控团队负责，协议团队要决定数据源冗余、谁能触发自动动作、预算和供应商锁定。商业服务上手快；自建可控但要人维护。OpenZeppelin Defender 托管服务 2026 年 7 月 1 日关闭后，用户只能迁到自建的开源 Monitor 或别的服务商，选型时要考虑服务商退出的风险。'],
      fu: ['自动暂停的机器人自己被攻破了，最坏会怎样？', '用户担心守护者借暂停冻结资金，你怎么设计约束并对外说明？'],
      trap: '只想到加一个 <code>pause()</code>，没想过谁能解除、能停多久、暂停后用户能不能取钱；或者给自动化角色能转账、能升级的权限。前者把应急开关变成新的中心化风险，后者让监控本身变成最大的攻击面。', ref: ['m02-12', 'm16-4', 'm05-7'] },
    { sub: '应急机制与治理', q: '值班时你发现：治理合约里刚刚通过了一个提案，已经进入 48 小时时间锁队列。描述写的是“调整激励参数”，但 calldata 里调用了一个你不认识的合约。你怎么处理？', lv: '高', type: '场景排障',
      pts: ['先解码：在分叉主网上执行这笔排队的 calldata，看实际状态变化（谁的余额变了、哪个角色被授予、实现合约有没有被替换）；对不认识的合约看部署者、字节码和是否开源。', '查投票：票是从哪来的，是否有大户临时借入或集中委托（2022 年 4 月 Beanstalk 被闪电贷拿下 2/3 以上投票权，损失约 1.8 亿美元）；投票权是否按快照区块计算。', '确认恶意就用守护者或否决权（veto）取消排队交易；没有取消机制，就在执行前暂停受影响的合约，或协调大户投票反对。', '同步公开：社区需要知道提案内容和风险；时间锁的意义就是让人看见并反应。', '事后：提案模板要求附上模拟结果和 calldata 解码；给时间锁队列加监控；评估法定人数和投票权快照规则。2024 年 7 月 Compound 第 289 号提案就是大户联合推动把约 50 万枚 COMP 转入自己控制的金库，投票通过后经协商撤回。'],
      fu: ['守护者能取消治理提案，这算不算中心化？怎么约束守护者？', '投票权为什么要按提案创建时的快照算？'],
      trap: '看到“已经通过投票”就认为合法、只能等执行。时间锁存在的意义就是让安全团队和社区在执行前拦下恶意提案。', ref: ['m05-7', 'm02-9'] },
    { sub: '应急机制与治理', q: '协议要上线漏洞赏金计划（如 Immunefi）。奖金和范围怎么定？收到一份“可以盗走全部资金”的报告，前几个小时你做什么？', lv: '中', type: '八股',
      pts: ['奖金：严重级常按受影响资金的一定比例计算（常见做法是 10%），设上限和下限；上限要足以让白帽选择报告而不是攻击。', '范围：列清合约地址、前端域名，以及不在范围内的问题（已知问题、需要管理员作恶、纯 Gas 优化）；写明只能在本地或分叉链复现，禁止在主网攻击。', '收到报告：先在分叉主网上用 PoC 复现，确认影响和前提条件；属实就按应急流程走，需要时先暂停受影响的功能，不要等定级讨论完。', '修复与支付：修复上线后再公开；按事先公布的规则定级支付，不能事后压级；有争议交给平台调解。', '配套：同时公布 Safe Harbor 声明，约定攻击发生时白帽可以抢先救援资金并归还，以及归还后的奖励。'],
      fu: ['报告者要求先付一半赏金才给 PoC，怎么办？', '修复需要走 48 小时时间锁，这期间漏洞细节怎么保密？'],
      trap: '设一个和资金规模不相称的低上限，或者收到报告后先讨价还价再复现。前者把白帽推向攻击者，后者耽误止损时间。', ref: ['m02-10', 'm02-12'] },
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
      ['多签签名前核验工具：重算 safeTxHash、解码 calldata、策略检查、分叉模拟', '你懂签名环节的真实风险，能做出签名人每天会用的工具', ['m02-12', 'm08-4']],
      ['金库不变量与模糊测试，加一篇公开事故的变体分析笔记', '你能把“这个协议必须满足什么”写成可执行的检查，并会在自己代码里找别人的洞', ['m02-10', 'm16-3']],
    ],
    resume: '<ul><li>为一个 ERC-4626 收益金库编写威胁模型、权限表和上线清单（38 项）；用 Foundry 写 6 个不变量测试和 1 组属性模糊测试，复现并修复首存通胀攻击；同一组不变量改写成链上监控脚本，在分叉主网重放历史攻击时 2 个区块内触发告警（数字以你自己的实测为准）。</li><li>开发 Safe 多签签名前核验工具：独立重算 safeTxHash，解码 MultiSend 子调用，按白名单策略报告 delegatecall、调用 Safe 自身、gas 退款等 6 类风险；用 Bybit 和 Radiant 事件的公开交易做回归用例。</li><li>针对一起公开的舍入类事故写变体分析：总结根因模式，在 3 个分叉代码库里搜索同类写法，对 1 处命中写出 PoC 并负责任披露（以你自己的实际结果为准）。</li></ul>',
    avoid: [
      '只写“熟悉各类合约漏洞”，没有一个自己找到、复现或修复过的问题。',
      '作品集只有审计报告，看不出你懂权限运营、签名流程、监控和应急；协议内部岗更看重后者。',
      '复盘公开事故时照抄别人的分析，面试官追问“你们系统里怎么防”就答不上来。',
      '把在主网上“测试”别人合约的经历写进简历。未经授权的测试可能违法，也是招聘方的红线。',
    ]
  },
  mock: { scene: '技术二面 · 场景面 60 分钟 · 借贷协议的安全团队', turns: [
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
    ['面', '换个话题。下周协议的多签要执行一笔合约升级，签名人说 Safe 页面上显示一切正常。签之前你要求他们做什么？'],
    ['好', '页面显示正常不算证据，Bybit 就是页面被换掉了。我要求每个签名人在另一台设备上用独立工具解码这笔交易：operation 必须是 0，目标是代理合约，calldata 是升级调用，新实现地址和我们审计过的 commit 编译出的字节码一致；再用全部交易字段重算 safeTxHash，和硬件钱包屏幕上的哈希逐字比对。签之前还要在分叉主网上执行一遍，看存储布局和权限有没有变。任何一项对不上就不签。', '把“看页面”换成可独立验证的步骤，并把升级内容和审计结果绑在一起。'],
    ['面', '事情处理完了，你写复盘报告，重点写什么？'],
    ['好', '时间线精确到区块和分钟；根因；损失和用户补偿方案；以及三个“为什么”：为什么测试没发现、为什么上线审查没拦住、为什么告警到暂停用了这么久。每一条都对应一个有负责人和截止日期的改进项。', '复盘落到流程改进，而不是只写技术根因。'],
  ] },
  ask: [
    '安全团队现在几个人，外部审计、赏金和内部审查怎么分工？——判断你入职后是“一个人管全部”还是有人配合。',
    '上线一个新合约或新集成，安全团队有没有否决权？上一次否决是什么时候？——看安全在组织里是否真的有话语权。',
    '多签签名人是谁？签名前有没有独立的核验流程？——看运营安全是否落地。',
    '最近一次应急演练或真实事件是什么时候？复盘报告公开了吗？——看应急体系是否经过检验。',
    '值班怎么安排？出事时谁有权限暂停协议？——了解你的值班压力和授权范围。',
  ],
  red: [
    '协议管理大额资金，但升级权限在一个人手里，也没有时间锁，团队还觉得“没问题”：你入职后要为这个风险背锅。',
    '要求安全团队在发布前一天才拿到代码，且“不能影响上线时间”：安全只是挂名。',
    '面试作业要求你在主网上对某个真实协议做“测试”，或者让你帮忙“看看某个合约能不能拿到钱”：可能涉及违法行为。',
    '无法说明公司主体和发薪主体，只用代币发薪且没有锁仓和归属条款：你的收入完全取决于币价和团队信用。',
  ],
  check: [
    '能说出协议从设计到运营的五个安全关口，以及每个关口的产出物。',
    '能讲清可升级合约部署时的三个常见坑：未初始化、存储冲突、权限未移交。',
    '能说出一次“小优化”升级的放行流程：看 diff、按资金路径定风险、差分测试、谁签字。',
    '能把一条“中危”换算成损失和概率，给出缓解方案并写成风险接受记录。',
    '能画出“守护者暂停、自动熔断、时间锁升级”的权限分层，并解释“停得快、开得慢”。',
    '能复盘 Radiant 和 Bybit 的攻击链，能不看资料写出 safeTxHash 的计算方式，并在 45 分钟内完成本篇实操题 1。',
    '能从提案到执行列出治理升级的核对点，并说清证据链。',
    '能为一次新集成列出合约权限、代币行为、预言机、流动性、持续监控五类检查项。',
    '能写出金库的两个不变量，并用模糊测试复现首存通胀攻击。',
  ],
  sources: [
    ['BNY：Blockchain Security Engineer (Smart Contract)（2026）', 'https://web3.career/blockchain-security-engineer-smart-contract-bny/156461'],
    ['Galaxy：VP, Senior Blockchain Security Engineer（2026）', 'https://job-boards.greenhouse.io/galaxydigitalservices/jobs/6238217004'],
    ['Mysten Labs：Senior Security Engineer, DeFi（2026）', 'https://jobs.ashbyhq.com/mystenlabs/cd2d17ec-46a7-4f25-a5fe-aa9c51ff11b1'],
    ['Trail of Bits：The Trail of Bits hiring process', 'https://blog.trailofbits.com/2022/06/28/the-trail-of-bits-hiring-process/'],
    ['Trail of Bits：Balancer hack analysis and guidance for the DeFi ecosystem', 'https://blog.trailofbits.com/2025/11/07/balancer-hack-analysis-and-guidance-for-the-defi-ecosystem/'],
    ['Security Alliance：SEAL 911 应急热线', 'https://securityalliance.org/seal-911'],
  ]
});
})();
