/* ---------- M20 DeFi 协议与 DApp（1/5）：M20.1 智能合约工程师（EVM） ---------- */
(() => {
CUR = 'm20-1';
roleGuide({ id: 'm20-1', role: '智能合约工程师（EVM）', nav: '智能合约工程师（EVM）', title: 'M20.1 智能合约工程师（EVM）：面试指导', desc: '讲透 Solidity 与 EVM、用 Foundry 写出不变量测试、设计金库和质押奖励、走完升级与主网部署流程、排查线上 revert 和 Gas 退化；19 道高频题',
  jd: [
    ['精通 Solidity，深入理解 EVM（执行、存储布局、Gas、调用语义）', '读一段代码说执行结果：delegatecall 改了谁的存储、memory 拷贝改没改状态、某个循环花多少 Gas；问瞬态存储（EIP-1153）这类新特性', '能讲清 <a href="#m02-1">M02.1</a>、<a href="#m02-13">M02.13</a> 的内容；一份 <code>forge snapshot</code> 优化前后对比'],
    ['用 Foundry 写单元、模糊、不变量和 fork 测试（PriorMarket、Paxos Labs 等合约岗写到）', '现场写一个测试，或 take-home 要求“附完整测试”；追问你的不变量是怎么选出来的、Handler 怎么写', '作品里有 Handler + 幽灵变量 + 至少 3 条不变量，并能演示它抓到过一个真 bug（本篇实操题 2）'],
    ['有主网部署复杂合约系统的经历（Uniswap Labs 资深岗原文要求）', '问部署流程：脚本、验证、权限交接、多链同址、部署后检查；问你上线后出过什么问题', '一套可重复执行的 <code>forge script</code> 部署 + 部署后状态检查脚本，测试网上的真实部署记录'],
    ['可升级架构、权限与治理：代理模式、多签、时间锁', '让你写 V2 并说清存储布局规则；问升级要经过哪些人、多长时间、怎么回滚', 'V1 → V2 的 fork 升级演练测试，附存储布局校验（<a href="#m02-11">M02.11</a>）'],
    ['熟悉 DeFi 机制：金库份额与 NAV 记账、借贷与清算、预言机（Aave、Morpho 等岗位）', '系统设计题：金库、质押奖励、接入价格预言机；每个设计都要说出攻击面和失败模式', '<a href="#m16-2">M16.2</a> 收益金库和 <a href="#m05-9">M05.9</a> 质押挖矿两个作品，能讲出每个取舍'],
    ['安全意识，参与审计流程，能响应安全事件', '问你写代码时怎么防重入、舍入、非标准代币；审计报告来了你怎么处理；出事时第一步做什么', '一份自审清单、一个“根据审计问题修复”的 PR 记录，熟悉 <a href="#m02-12">M02.12</a> 的战时室流程'],
    ['加分：Yul / 内联汇编、形式化验证（Certora、Halmos）、第二门合约语言', '问什么时候值得写汇编、写了怎么测；0x、Trust Wallet 等把形式化验证列为加分项或职责', '一段用汇编优化的函数 + 等价性模糊测试；跑通一次 Halmos 符号测试'],
  ],
  titles: [
    { id: 'defi', n: 'DeFi 协议合约工程师', en: 'Smart Contract Engineer', alias: ['Senior Smart Contract Engineer', 'Protocol Engineer', 'Solidity Engineer', 'Smart Contract Lead', '智能合约开发工程师', 'Solidity 工程师'],
      who: '为 DEX、借贷、金库、衍生品协议写核心合约，产出上线合约、测试套件、审计修复和机制设计文档。',
      week: ['写一个新功能的合约和测试：一条新清算路径、一个新金库策略或一个新交易场所接入。', '跑 fork 测试和不变量测试，对比 Gas 快照有没有退化。', '审同事的合并请求，重点看舍入方向、权限检查和外部调用顺序。', '和审计方开会，逐条回复审计发现；修完补回归测试。', '参加协议设计会，讨论新机制的攻击面、参数和失败模式。'],
      not: '不做独立审计和漏洞赏金，那是 <a href="#m25-1">M25.1</a> 合约审计；不写前端和索引服务，那是 <a href="#m20-3">M20.3</a>、<a href="#m20-4">M20.4</a>；不写 Solana 和 Move 程序，那是 <a href="#m20-2">M20.2</a>。“Protocol Engineer”这个标题要看公司：Morpho 的协议工程师从研究和机制设计做起，仍写 Solidity；OP Labs、Offchain Labs 的协议工程师写 Go 和 Rust 节点，属于 <a href="#m24-1">M24.1</a>。',
      duties: [
        ['Uniswap Labs：设计并实现下一代 Uniswap 协议和外围机制；要求 4 年以上生产级 Solidity 经验，有主网部署复杂合约系统的经历', '写 Hook、路由和外围合约；把定点数学和 tick 计算写进合约，每个公式配模糊测试', '读一段池子或 Hook 代码，说执行结果和 Gas；追问你在主网部署过什么、上线后出过什么问题', '一个带模糊测试的 AMM 或 V4 Hook 作品（<a href="#m10-3">M10.3</a>、<a href="#m05-2">M05.2</a>）'],
        ['Morpho：研究并设计借贷、清算和预言机接入机制，写原型和生产 Solidity，带合约走完审计；要求 2 年以上管理大额 TVL 的合约经验', '先写机制设计文档：利率、清算激励、坏账处理，列出攻击向量和边界情况；评审通过后再写代码', '白板设计一个借贷市场的清算；追问预言机失效、坏账怎么分摊', '一份借贷或金库设计文档，含威胁模型和不变量（<a href="#m05-3">M05.3</a>、<a href="#m16-2">M16.2</a>）'],
        ['0x：维护 Settler 结算合约，接入新交易场所，上新链，不牺牲安全、Gas 和合约大小；代码评审是这个岗的核心工作', '接一个新 DEX 的兑换路径；把同一套合约部署到 20 条 EVM 链；盯住字节码不超过 24KB 上限', '问定点数、舍入和精度损失；给一段代码让你做 Gas 优化，并说出安全代价', '一份 <code>forge snapshot</code> 优化前后对比和等价性模糊测试（<a href="#m02-7">M02.7</a>、<a href="#m02-13">M02.13</a>）'],
        ['Aave Labs、GRVT、Crypto.com：响应安全漏洞，模拟攻击场景并评估应对；配合第三方审计并跟进审计发现；排查已上线合约的问题', '收到漏洞报告后在 fork 上复现，判断要不要暂停；把审计问题逐条修复，每条加一个回归测试', '问“审计报告来了 12 个问题，你怎么排序、怎么回复”；问出事后第一小时做什么', '一个按审计问题修复的 PR 记录；一次战时室演练记录（<a href="#m02-12">M02.12</a>、<a href="#m16-4">M16.4</a>）'],
      ],
      lv: ['初级 / 中级：Solidity 与 EVM 基础、Foundry 四类测试、能讲清 Uniswap 或 Aave 的一个核心合约。国内团队（CIAN、SynFutures）多写 3 年以上 Solidity 经验，月薪从 1.5–3.5 万 RMB 到 5000 美元以上。', '资深 / Staff / Lead：多考机制设计和取舍、主网事故经历、主导审计流程、带人评审。Uniswap 要 4 年以上；Morpho 要 5 年以上软件经验加 2 年以上大额 TVL 合约经验；0x 明说 ERC-20 部署和 Uniswap V3 分叉不算数。'],
      must: ['你写的哪个合约上过主网？管多少资金？上线后改过什么，为什么改？', '借贷协议里，清算奖励设太高和太低各会出什么问题？预言机停更 2 小时，你的合约会怎样？', '金库的存款、取款、铸份额、赎回四个函数里，每一次除法该向上还是向下取整？取反了会被怎样利用？'],
      study: ['m05-2', 'm05-3', 'm10-3', 'm16-2', 'm02-12'],
      src: [['Uniswap Labs · Senior Smart Contract Engineer', 'https://jobs.ashbyhq.com/uniswap/9a047e27-54dd-44df-9c0c-4ca6bc2d57bf', '2026-03'], ['Morpho · Senior Protocol Engineer', 'https://jobs.ashbyhq.com/morpho/4d0d5b42-caca-47cc-8131-12cccd5691a5', '2026-11'], ['0x · Senior Smart Contract Engineer', 'https://jobs.ashbyhq.com/0x/2e757d9e-0ecc-4720-a505-c632360fe54f', '2026-12'], ['Aave Labs · Staff Smart Contract Engineer（2023 年发布，2026-12 仍在招）', 'https://jobs.eu.lever.co/aavelabs/a3f47e26-ab0a-403d-8e59-ca2d7e5b4fe7', '2026-12'], ['SynFutures · 智能合约工程师（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/966', '2025-12'], ['CIAN · 智能合约开发工程师（上海，Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1026', '2026-01'], ['Crypto.com · Solidity 工程师（新加坡 / 远程，Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1254', '2026-08']] },
    { id: 'rwa', n: '稳定币与 RWA 合约工程师', en: 'Smart Contract Engineer (RWA / Tokenization)', alias: ['Blockchain Engineer', 'Senior Software Engineer, Stablecoins', 'RWA Principal Protocol Engineer', '资深智能合约工程师（RWA/Tokenization）', '代币化合约工程师'],
      who: '为稳定币发行方、代币化基金和代币化股票平台写发行合约，产出铸造、销毁、赎回、合规转账控制和运营管理工具。',
      week: ['和合规、法务过一条新规则：谁能持有、谁能转、冻结和强制转移由谁触发。', '写或改铸造、销毁、赎回合约，给每个角色的权限写失败用例。', '做一次新链部署：部署脚本、权限移交多签、部署后检查。', '给运营做管理工具：查看白名单、暂停、调额度，不用他们自己写脚本。', '核对链上供应量和储备账本，追查对不上的差额。'],
      not: '不做开放式 DeFi 机制，收益和清算逻辑一般交给 DeFi 协议合约工程师；不做 KYC 和制裁筛查系统，那是 <a href="#m19-3">M19.3</a>；不管储备资金和托管，那是运营和托管团队。最容易混的是“Blockchain Platform Engineer”：Paxos、Coinbase 的区块链平台岗写 Go 服务对接节点，几乎不写 Solidity，属于 <a href="#m19-1">M19.1</a>。',
      duties: [
        ['Ihsan：设计铸造流程，对应的黄金分配确认前不得铸币；做销毁赎回、白名单转账、角色权限、紧急暂停和多签审批', '把“储备确认 → 铸造”拆成两步：后台签发铸造请求，合约校验额度和签名；每个角色只能做一件事', '设计一个法币稳定币的铸造和赎回合约：谁能铸、额度怎么控、铸币私钥丢了怎么办', '一套带角色、额度、暂停和黑名单的稳定币合约，每个权限都有失败用例（<a href="#m05-1">M05.1</a>、<a href="#m02-5">M02.5</a>）'],
        ['Nasdaq、Anchored Finance：设计代币标准，覆盖发行、转让限制、合规控制、公司行动和登记日；熟悉 ERC-3643、ERC-1400', '把“只有通过 KYC 的地址能持有”“锁定期内不能转”写成转账前检查；分红按登记日快照发放', '问 ERC-3643 和“ERC-20 加白名单”有什么区别；问拆股、分红在链上怎么做', '一个带身份注册表和转账规则的证券型代币原型（<a href="#m14-4">M14.4</a>、<a href="#m12-2">M12.2</a>）'],
        ['Ondo：负责合约整个生命周期的安全，包括升级安全、管理权限和运营护栏；做工具让非技术同事安全地查看和管理链上状态', '把管理操作从脚本改成带审批的工具；升级前跑存储布局检查；定期复核各链的管理员地址', '问“运营每天要调额度，怎么设计才不用把私钥交给他”；问一次升级从提案到执行的完整流程', '一套多签 + 时间锁的管理流程和部署后检查脚本（<a href="#m02-11">M02.11</a>、<a href="#m08-4">M08.4</a>）'],
        ['Coinbase：负责铸造、销毁和保护自定义稳定币供应的合约，同时做发行、储备记账、奖励分发的后端服务；要求 Go', '合约改动走审计后上线；后端按链上 Transfer 事件对账供应量和储备；按周期给持有人发奖励', '问链上供应量和储备差了 1 美元，你怎么查；问按余额快照发奖励怎么防刷', '一个按事件对账的小服务，能报出供应量与账本的差额（<a href="#m01-8">M01.8</a>）'],
      ],
      lv: ['初级 / 中级：ERC-20 细节、AccessControl、Pausable、可升级代理、白名单转账，能写出铸造和赎回的完整测试。国内 RWA 团队（Anchored Finance）要 3 年以上生产级 Solidity。', '资深 / Principal：多考把监管规则写成合约、多链发行、权限和密钥治理、和合规法务沟通。Nasdaq 要 8 年以上并懂市场结构；Ondo 要能当区块链项目的技术负责人。'],
      must: ['监管要求能冻结某个地址，并把资产强制转回。你在合约里怎么实现？怎么防止这项权限被滥用？', '同一个代币要发到 5 条链上，怎么保证总供应量不超发？用跨链桥还是各链独立铸造，取舍是什么？', '代币化基金要按登记日给持有人分红。持有人在登记日之后转走了代币，合约怎么处理？'],
      study: ['m05-1', 'm14-4', 'm12-2', 'm02-11', 'm08-4'],
      src: [['Ondo Finance · Blockchain Engineer', 'https://job-boards.greenhouse.io/ondofinance/jobs/4521614009', '2026-11'], ['Nasdaq · RWA Principal Protocol Engineer', 'https://web3.career/rwa-principal-protocol-engineer-nasdaq/153080', '2026-08'], ['Coinbase · Senior Software Engineer, Stablecoins', 'https://web3.career/senior-software-engineer-stablecoins-coinbase/152386', '2026-08'], ['Ihsan · Senior Smart Contract Engineer（Gold Token）', 'https://web3.career/senior-smart-contract-engineer-ihsan-gold-token-ihsan/155626', '2026-10'], ['Anchored Finance · 资深智能合约工程师（RWA/Tokenization，Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1277', '2026-08'], ['深圳 DeFi × RWA 初创团队 · Solidity 智能合约工程师（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1062', '2026-03']] },
    { id: 'aa', n: '钱包与账户抽象合约工程师', en: 'Smart Contract Engineer (Account Abstraction)', alias: ['Senior Blockchain Engineer (Smart Accounts)', 'Smart Contract Engineer, Wallet', 'Developer Experience (Account Abstraction)', '智能合约开发工程师（钱包 / AA 方向）'],
      who: '为钱包和账户基础设施团队写智能账户、模块和 Paymaster 合约，产出账户实现、模块、测试，以及与 Bundler 的接口约定。',
      week: ['写或改一个账户模块：会话密钥、消费额度或社交恢复。', '在本地部署 EntryPoint，测 UserOperation 的验证和执行，盯验证阶段的 Gas。', '和 Rust 或 Go 同事对齐 Bundler、Paymaster、Relayer 的接口。', '跟进 EIP-7702 和 ERC-7579 的变化，评估对自家账户的影响。', '准备审计或形式化验证材料。'],
      not: '不做钱包 App 界面，那是 <a href="#m18-1">M18.1</a>；不写 Bundler 和交易广播后端，那是 <a href="#m18-2">M18.2</a>；不做 MPC 签名算法，那是 <a href="#m18-3">M18.3</a>。标题多数只写“Smart Contract Engineer”或“Blockchain Engineer”，要看 JD 里有没有 ERC-4337、ERC-7579、EIP-7702 才能认出来。',
      duties: [
        ['Trust Wallet：开发以账户抽象为重点的合约，团队负责 EIP-7702 合约、ERC-4337 Bundler 和 Paymaster；要求理解 ERC-4337、ERC-6900、ERC-7579、EIP-7702', '实现账户的 <code>validateUserOp</code>、签名校验和 nonce；写 Paymaster 的押金和额度逻辑', '问 UserOperation 从签名到上链经过哪些合约；问验证阶段为什么限制读外部存储', '一个最小 ERC-4337 账户 + Paymaster，附 fork 测试（<a href="#m08-8">M08.8</a>）'],
        ['Rhinestone：编写、部署、测试和维护协议组件、开发工具和智能账户模块；要兼容 Safe、Biconomy、ZeroDev Kernel', '写 ERC-7579 验证器和执行器模块；在三家账户实现上跑同一套测试', '让你设计一个“每天最多花 100 USDC”的会话密钥模块，并说出绕过方式', '一个带完整测试的 ERC-7579 模块，在两种账户实现上都能跑'],
        ['Trust Wallet、国内基础设施团队：写单元、集成、模糊测试和形式化验证（Certora）；熟练用 Foundry trace、gas profile、Tenderly 调试', '给账户写不变量：只有所有者或已授权模块能转出资产；用 <code>cast run</code> 复现失败交易', '给一笔失败的 UserOperation，让你判断是验证失败还是执行失败', '一次用 trace 定位失败交易的记录；一条 Halmos 或 Certora 规则'],
        ['国内基础设施团队（Rebase 帖）：钱包、AA、多签项目经验优先；有基于 EIP-7702 的原生 AA 钱包研发经验加分', '让普通 EOA 通过 7702 委托到账户合约；处理委托合约的存储冲突和初始化抢跑', '问 7702 委托之后原来的授权和 nonce 会怎样；问初始化函数怎么防抢跑', '一个 7702 委托合约演示和初始化抢跑测试（<a href="#m08-12">M08.12</a>）'],
      ],
      lv: ['初级 / 中级：Trust Wallet 只要 1 年以上合约经验，但要熟悉四个 ERC/EIP；常考 EntryPoint 流程、签名校验、EIP-712 和 nonce。', '资深：多考模块在不同账户实现之间的兼容、链抽象、Gas 赞助的风控、形式化验证。Rhinestone 要 6 年以上工程经验、2 年以上生产合约经验，并要求会 Rust。'],
      must: ['ERC-4337 账户和 EIP-7702 委托后的 EOA 有什么区别？用户私钥泄露后，两者各能怎么补救？', 'Paymaster 替用户付 Gas，攻击者怎么白嫖或耗光押金？你在验证阶段做哪些检查？', '一个会话密钥只被授权“调用某个 DEX 的 swap”。攻击者还能怎么转走账户里的资产？'],
      study: ['m08-8', 'm08-12', 'm08-4', 'm02-9'],
      src: [['Trust Wallet · Smart Contract Engineer', 'https://jobs.bnbchain.org/companies/trust-wallet/jobs/70584265-smart-contract-engineer', '2026-03'], ['Rhinestone · Senior Blockchain Engineer', 'https://jobs.coinfund.io/companies/rhinestone-2/jobs/84345285-senior-blockchain-engineer', '2026-06'], ['区块链基础设施团队 · 智能合约开发工程师（钱包 / AA 优先，Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/994', '2025-12'], ['Ethereum Foundation · Developer Experience (Account Abstraction &amp; Interop)', 'https://web3.career/developer-experience-account-abstraction-interop-ethereum-foundation/142292', '2026-01']] },
    { id: 'fullstack', n: '区块链开发工程师（合约 + 链下服务）', en: 'Full-Stack Blockchain Engineer', alias: ['Protocol Engineer', 'Staff Protocol Engineer, Smart Contracts', 'Blockchain Developer', '区块链开发工程师', '合约后端工程师'],
      who: '在小团队里同时负责合约和它周边的链下代码，产出合约、Relayer、Keeper、事件同步服务和前后端集成。',
      week: ['改合约并补测试，同时改调用它的后端接口。', '看 Relayer 和 Keeper：失败交易、Gas 钱包余额、重试队列。', '查一次链上和数据库状态不一致：是事件漏了，还是链重组回滚了。', '给前端出 ABI、类型和接口文档，配合联调。', '处理 RPC 服务商故障或切换。'],
      not: '不是纯后端：DeFi 后端（<a href="#m20-4">M20.4</a>）一般不改合约，这个岗要对合约本身负责。也不是专职机制设计：复杂机制交给 DeFi 协议合约工程师。GRVT 把 Smart Contract Engineer 和 Protocol Engineer 分成两个岗，后者管链上链下的整体设计，就属于这一类。',
      duties: [
        ['PriorMarket：负责托管合约的设计、Solidity、测试、部署和版本迁移，同时负责链下的 Relayer、Keeper、Gas 钱包和把事件同步进 Postgres', '用户签 EIP-3009 授权，Relayer 代付 Gas 提交；Keeper 定时结算和退款；同步任务把每个事件写进数据库', '问 Relayer 提交的交易卡住了怎么办；问签名怎么绑定用户当时看到的条款', '一个“合约 + Relayer + 事件同步”的小项目（<a href="#m16-3">M16.3</a>、<a href="#m08-6">M08.6</a>）'],
        ['GRVT：Protocol Engineer 负责协议链上链下的整体设计，开发后端服务，设计数据和交易流程', '划链上链下边界：哪些状态必须上链，哪些放后端；写服务把链下撮合结果提交上链结算', '系统设计：链下撮合、链上结算的衍生品协议，数据怎么走，失败怎么恢复', '一张链上链下数据流图和失败恢复说明（<a href="#m11-10">M11.10</a>）'],
        ['Hilior、Web3 Labs：用 Solidity 开发合约，负责合约与前端、后端系统集成；熟悉 ethers.js、Web3.js', '合约改完后更新 ABI 和 TypeScript 类型；用 viem 写读写封装；联调钱包签名', '现场写一个合约和调用它的脚本；问 ethers 和 viem 的差别', '一个前后端调用合约的完整仓库（<a href="#m03-5">M03.5</a>）'],
        ['Groma：作为第一位全职区块链工程师，负责 Ethereum 和 Base 上合约的开发、部署、维护，并连接前后端；加分项含 ERC-3643、接入 Morpho 和 Uniswap', '从选链、部署到监控一个人负责；把自家代币接进 Morpho 市场或 Uniswap 池', '问你一个人怎么保证上线安全：测试、审计、多签、监控各做什么', '一份完整的上线清单和监控告警配置（<a href="#m16-4">M16.4</a>）'],
      ],
      lv: ['初级 / 中级：Solidity 基础加一门后端语言；会处理事件、确认数和重试。国内远程岗多写 3 年以上 Web3 经验，Hilior 月薪 5–9 万 RMB。', '资深 / Staff：多考整体架构、链上链下边界、签名与密钥模型、事故恢复。Wormhole 要做过百万用户量级的分布式系统，并有 Go 或 Rust 深度经验。'],
      must: ['合约发了事件，数据库里却没有。可能是哪几步出了问题？你怎么设计才能不丢也不重？', 'Relayer 替用户付 Gas 提交签名交易。怎么防重放、防 Relayer 篡改参数、防 Gas 钱包被耗光？', '一个功能放在合约里还是放在后端，你按什么标准判断？举一个你放错过的例子。'],
      study: ['m16-3', 'm08-6', 'm01-8', 'm03-5', 'm16-4'],
      src: [['PriorMarket · Staff Protocol Engineer, Smart Contracts', 'https://web3.career/staff-protocol-engineer-smart-contracts-priormarket/156416', '2026-11'], ['GRVT · Smart Contract / Protocol Engineer（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1255', '2026-08'], ['Hilior · 区块链开发工程师（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1257', '2026-08'], ['Groma · Staff/Principal Full Stack Blockchain Engineer', 'https://web3.career/staff-principal-full-stack-blockchain-engineer-groma/152716', '2026-08'], ['Wormhole Labs · Full-Stack Blockchain Engineer（2025-01 发布，2026-12 仍在招）', 'https://jobs.ashbyhq.com/wormholelabs/1f13ccfb-be18-46e7-9b9f-52f7f343c4d9', '2026-12']] },
  ],
  rounds: [
    ['招聘方 / 猎头初筛', '电话或视频 20–45 分钟', '经历是否对口（写过哪些上线合约、管理多大 TVL）、远程时区、英语、期望薪资（常含代币）', '说不出自己合约的主网地址或 TVL 量级；只做过教程级合约'],
    ['用人经理初聊', '视频 30–45 分钟', '你最得意的一个合约项目：架构、你负责哪部分、测试怎么做、审计发现了什么', '只讲功能不讲取舍；说不清项目里谁负责安全'],
    ['技术面：Solidity 现场编码或读代码', '共享编辑器或 Remix / Foundry 60 分钟', '手写一个小合约或测试；读一段带问题的合约说出 bug 和修法；EVM 细节追问', '写出 CEI 顺序错误、权限遗漏；测试只测正常路径'],
    ['线上测试 / take-home', '常见 2–4 小时的小项目，或给几天时间；之后有一轮讲解', '实现一个小协议（金库、质押、拍卖、代币锁仓）并附测试；讲解时被追问边界和攻击', '没有测试或只有单元测试；README 不写假设和已知风险；讲解时说不出为什么这样设计'],
    ['协议设计 / 深挖', '60–90 分钟', '白板设计金库、借贷或奖励分发；升级与部署流程；一次线上事故复盘', '设计里没有权限、暂停、上限和监控；不提失败时怎么办'],
    ['价值观 / 创始人面', '30–45 分钟', '为什么做这个协议、远程协作方式、对安全和速度的取舍', '把“快速上线”说得比安全更重要；对协议本身一无所知'],
  ],
  roundsNote: '<p>Kiln 在公开职位里写明的流程是：招聘方面试 45 分钟 → 经理 30 分钟 → 技术面 60 分钟 → 价值观 45 分钟 → 创始人 30 分钟。国内和亚洲团队的帖子常写成“简历筛选 → 线上测试 → 2–3 轮线上面试”。take-home 是这类岗位最常见的刷人环节，面试官看重测试和 README 胜过功能多少。各公司的具体题目没有可靠公开来源，下面写的是职位要求和公开面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'EVM 与 Solidity 基础：数据位置、调用语义、CREATE2、整数与精度；每个点写一个小测试验证', ['m02-1', 'm02-2', 'm02-3']],
      ['第 3–4 天', '代币与签名：SafeERC20、非标准代币、EIP-712 / permit；Gas 成本表背熟并用 snapshot 验证', ['m02-5', 'm02-7', 'm02-9']],
      ['第 5–7 天', 'Foundry 全套：单元、模糊、不变量、fork；完成本页实操题 1 和 2', ['m02-4', 'm05-9']],
      ['第 8–9 天', '可升级与权限：UUPS 写 V1 → V2，做存储布局校验和 fork 升级演练；多签 + 时间锁', ['m02-11', 'm02-12']],
      ['第 10–12 天', '协议设计：ERC-4626 金库、质押奖励、预言机接入；每个设计写一页威胁模型', ['m16-2', 'm05-5', 'm04-11']],
      ['第 13–14 天', '部署与排障：部署脚本、部署后检查、用 trace 定位 revert；按本页模拟面试自问自答', ['m16-4', 'm16-5']],
    ],
    w4: [
      ['第 1 周', 'Solidity 与 EVM 深入：存储布局、调用、Gas、汇编入门；代币标准与签名', ['m02-1', 'm02-2', 'm02-3', 'm02-5', 'm02-7', 'm02-13']],
      ['第 2 周', '测试与安全：Foundry 四类测试，常见漏洞的防御写法；完成质押合约 + 不变量测试', ['m02-4', 'm02-8', 'm02-9', 'm05-9']],
      ['第 3 周', 'DeFi 机制：AMM、借贷、金库、预言机；读一遍 Uniswap 或 Aave 的核心合约', ['m05-2', 'm05-3', 'm05-5', 'm04-11']],
      ['第 4 周（前半）', '毕业项目：金库的合约、升级、部署脚本、上线清单与应急预案', ['m16-2', 'm16-3', 'm16-4', 'm02-11']],
      ['第 4 周（后半）', '整理作品 README（假设、不变量、已知风险），按本页 19 题和模拟面试各过两遍', ['m16-5', 'm02-12']],
    ]
  },
  list: [
    /* ---------- Solidity 与 EVM ---------- */
    { sub: 'Solidity 与 EVM', q: 'storage、memory、calldata 有什么区别？在函数里修改一个 memory 结构体，链上状态会变吗？', lv: '初', type: '八股',
      pts: ['storage：合约的永久状态，按 32 字节槽存放，读写最贵。', 'memory：函数执行期间的临时区域，调用结束就丢弃；修改 memory 副本不会写回状态。', 'calldata：外部调用传入的只读数据，external 函数的数组、字符串参数用 calldata 最省 Gas，因为不用拷贝。', '引用类型（数组、struct、mapping、string）必须标数据位置。<code>Item storage it = items[i]</code> 是指针，改它就改状态；<code>Item memory it = items[i]</code> 是拷贝。'],
      fu: ['private 状态变量别人能读到吗？（能，用 <code>eth_getStorageAt</code> 直接读槽。）', '为什么 mapping 不能遍历、也取不到长度？'],
      trap: '以为修改 memory 变量会自动保存到链上，或者以为 private 变量是保密的。', ref: ['m02-2', 'm02-1'] },
    { sub: 'Solidity 与 EVM', q: 'msg.sender 和 tx.origin 有什么区别？经过 call 和 delegatecall 之后，msg.sender 分别是谁？', lv: '初', type: '八股',
      pts: ['msg.sender 是直接调用当前函数的地址；tx.origin 永远是发起整笔交易的 EOA。', '用 tx.origin 鉴权会被绕过：用户被诱导调用恶意合约，恶意合约再调你的合约，tx.origin 仍是用户本人。权限判断一律用 msg.sender。', 'A 用 call 调 B：在 B 里 msg.sender 是 A，B 的代码改 B 的存储。', 'A 用 delegatecall 调 B：B 的代码在 A 的存储上执行，msg.sender 和 msg.value 保持为调用 A 的那一方。代理合约就靠这一点工作。'],
      fu: ['能用 <code>extcodesize(msg.sender) == 0</code> 判断调用者是 EOA 吗？（不能：攻击合约在自己的构造函数里调用时，代码还没上链，返回 0。）'],
      trap: '用 <code>require(tx.origin == owner)</code> 做权限检查，并以为这样“更安全，能挡住合约调用”。', ref: ['m02-2', 'm02-13'] },
    { sub: 'Solidity 与 EVM', q: 'Solidity 0.8 已经自动检查溢出，还会有哪些整数和精度问题？', lv: '初', type: '八股',
      pts: ['<code>unchecked</code> 块里加减乘照样回绕；内联汇编里的 add、sub、mul 也不检查。', '类型强转会截断：<code>uint128(x)</code> 在 x 太大时直接丢高位，要用 SafeCast。', '除法向下取整：先除后乘会丢精度。要先乘后除，大数相乘用 mulDiv 防中间溢出。', '舍入方向要对协议有利：存入时少给份额，取出时多收份额；不同代币的 decimals 要先统一。', '算一算（示例）：手续费 0.3%，amount = 9,999。写成 <code>amount / 10000 * 30</code> 得 0；写成 <code>amount * 30 / 10000</code> 得 29。'],
      fu: ['ERC-4626 里 previewDeposit 和 previewMint 的舍入方向为什么不同？'],
      trap: '回答“0.8 以后就没有整数问题了”。0.8 只管加减乘溢出，截断、除法和单位错误都还在。', ref: ['m02-8', 'm02-3'] },
    { sub: 'Solidity 与 EVM', q: 'CREATE 和 CREATE2 的地址怎么算？CREATE2 用在哪里，有什么坑？', lv: '中', type: '八股',
      pts: ['CREATE：地址由部署者地址和它的 nonce 决定，nonce 变了地址就变。', 'CREATE2：地址 = keccak256(0xff ++ 部署者 ++ salt ++ keccak256(initcode)) 取后 20 字节，部署前就能算出来。', '用途：Uniswap V2 Factory 用它部署交易对，路由可以直接算出 pair 地址；多链同址部署；智能账户的反事实地址（先知道地址，用时再部署）。', '坑：initcode 包含构造参数，参数不同地址就不同；如果 initcode 在部署时读外部可变状态，同一个地址可能部署出不同逻辑。不能只因为“地址可预测”就信任一个尚未部署的地址。'],
      fu: ['想在 5 条链上得到同一个合约地址，需要保证哪些东西一致？'],
      trap: '说“CREATE2 地址只由 salt 决定”。它同时取决于部署者地址和 initcode 的哈希。', ref: ['m02-1', 'm02-11'] },
    { sub: 'Solidity 与 EVM', q: 'EIP-1153 瞬态存储（transient storage）是什么？适合用在哪里？Uniswap V4 怎么用它？有什么坑？', lv: '高', type: '八股',
      pts: ['<code>TSTORE</code> / <code>TLOAD</code> 是 2024 年 3 月 Cancun 升级加入的操作码，各约 100 Gas；数据只在当前交易内有效，交易结束自动清零，不写入状态。', '典型用途：重入锁（不用为了退款来回写 SSTORE）、同一笔交易里的临时记账、回调之间传值。Solidity 0.8.24 起可在汇编里用，0.8.28 起支持 <code>transient</code> 值类型状态变量。', 'Uniswap V4 的闪电记账（flash accounting）：<code>unlock</code> 后，各次 swap、加减流动性只在瞬态存储里记每种代币的欠款差额（delta），回调结束时要求所有差额归零，最后才真正结算转账。', '坑一：它的作用域是整笔交易，不是一次调用。同一交易里第二次调用会看到上一次留下的值，用完必须手动清零，否则 multicall、批量交易里会出错。', '坑二：部署到不支持 Cancun 的链会失败；代理合约里瞬态存储同样属于代理的上下文（delegatecall 下读写的是代理的瞬态存储）。'],
      fu: ['为什么用瞬态存储做重入锁比 SSTORE 版本便宜？便宜多少量级？', '如果一个函数用瞬态变量记“本交易已领取”，攻击者在同一笔交易里调用两次会怎样？'],
      trap: '把瞬态存储当成“函数内的临时变量”，不清零；或者以为它能跨交易保存数据。', ref: ['m02-7', 'm10-3'] },
    /* ---------- 代币与签名 ---------- */
    { sub: '代币与签名', q: '协议要支持“任意 ERC-20”存入，需要防哪些非标准行为？', lv: '中', type: '八股',
      pts: ['不返回 bool：主网 USDT 的 transfer 没有返回值，直接按接口调用会 revert。用 SafeERC20。', '转账扣手续费：到账少于 amount。按“转账前后余额差”记账，不按入参记账。', 'rebase 代币（如 stETH）：余额会自己变，不能当固定数值存。优先只收 wstETH 这类汇率型代币。', '带回调的代币（如 ERC-777 的 tokensReceived 钩子）会交出控制权，是重入入口；2020 年 4 月 Lendf.Me 因此损失约 2,500 万美元。', '黑名单和暂停：USDC 等可以冻结地址，转账会失败；decimals 不一定是 18。生产上通常用代币白名单。'],
      fu: ['为什么改主网 USDT 的授权额度要先设为 0？OpenZeppelin 的 forceApprove 解决了什么？'],
      trap: '按用户传入的 amount 直接记账。遇到扣手续费的代币，账面会比实际持有多，最后一个取款人取不出钱。', ref: ['m02-5', 'm05-4', 'm05-1'] },
    { sub: '代币与签名', q: '手写一个 EIP-712 签名授权函数（类似 permit）的校验部分。哪些字段缺一不可？', lv: '中', type: '手写代码',
      pts: ['域分隔符包含 name、version、chainId、verifyingContract，把签名绑定到这条链和这个合约。', '结构体哈希：<code>keccak256(abi.encode(TYPEHASH, owner, spender, value, nonces[owner]++, deadline))</code>，nonce 用后即自增。', '先检查 <code>block.timestamp &lt;= deadline</code>。', '用 OpenZeppelin 的 <code>ECDSA.recover(digest, sig)</code>，它会拒绝高 s 值和无效签名；如果直接用 ecrecover，必须检查返回值不是 address(0)，并且等于 owner。', '多个动态类型取哈希用 abi.encode，不用 encodePacked，防止边界挪动造成哈希碰撞。'],
      fu: ['签名里只放 nonce，不放 chainId 会怎样？', '用户签名的界面上，钱包能展示哪些字段？'],
      trap: '认为“有 nonce 就不会被重放”。没有 chainId 和 verifyingContract，签名可以拿到别的链或同代码的其他部署上用。', ref: ['m02-9', 'm03-6'] },
    /* ---------- 测试与 Gas ---------- */
    { sub: '测试与 Gas', q: 'Foundry 里的单元测试、模糊测试、不变量测试和 fork 测试分别找什么问题？常用哪些作弊码？', lv: '初', type: '八股',
      pts: ['单元测试：固定场景下结果对不对，包括失败路径（<code>vm.expectRevert</code>）。', '模糊测试：测试函数带参数就会被随机输入（通常命名为 <code>testFuzz_</code>），随机输入找边界值；用 <code>bound</code> 或 <code>vm.assume</code> 约束输入范围。', '不变量测试：<code>invariant_</code> 开头，随机调用序列之后检查规则是否仍然成立，找“顺序问题”。', 'fork 测试：<code>vm.createSelectFork</code> 在真实主网状态上测集成，必须固定区块号，否则不可复现。', '常用作弊码：<code>vm.prank</code> 伪装调用者、<code>vm.deal</code> 发余额、<code>vm.warp</code> 改时间、<code>vm.roll</code> 改区块号、<code>vm.expectEmit</code> 检查事件。'],
      fu: ['测试覆盖率 100% 能说明合约安全吗？'],
      trap: '以为覆盖率高就安全。覆盖率只说明每行被执行过；断言写错、缺少不变量、经济攻击都发现不了。', ref: 'm02-4' },
    { sub: '测试与 Gas', q: '为一个 ETH 金库写不变量测试：Handler、幽灵变量和不变量怎么组织？', lv: '中', type: '手写代码',
      pts: ['Handler 合约封装随机动作（deposit、withdraw），用 <code>bound</code> 把金额限制在合理范围，并在多个固定 actor 之间切换调用者。', '幽灵变量（ghost）在测试侧记账：每次成功存入加到 ghostDeposited，成功取出加到 ghostWithdrawn。', 'setUp 里 <code>targetContract(address(handler))</code>，只让模糊器随机调用 Handler，而不是直接调被测合约。', '不变量一：合约 ETH 余额 ≥ 所有 actor 的 balanceOf 之和（偿付能力）。不变量二：合约余额 == ghostDeposited − ghostWithdrawn（记账对得上）。', '<code>fail_on_revert</code> 先关；Handler 把无效输入过滤干净后再考虑打开。'],
      fu: ['不变量测试和模糊测试的区别是什么？', '调大 depth 和 runs 分别影响什么？'],
      trap: '直接把被测合约设为目标，结果大部分随机调用都 revert，测试看似通过，实际几乎没覆盖有效路径。', ref: ['m02-4', 'm16-3'] },
    { sub: '测试与 Gas', q: '说出几个关键操作的 Gas 成本，并解释存储槽打包和“缓存存储变量”为什么省 Gas。', lv: '中', type: '八股',
      pts: ['EIP-2929：冷 SLOAD 2,100，热 SLOAD 100。SSTORE 从 0 改成非 0 是 20,000，非 0 改非 0 是 2,900，冷访问再加 2,100。', 'EIP-3529：清零存储退款 4,800，退款总额不超过 gasUsed 的 1/5。', '打包：状态变量按声明顺序放进 32 字节槽，相邻的小类型可以共用一个槽；constant 和 immutable 不占槽。', '算一算（示例）：循环 100 次读同一个状态变量，约 2,100 + 99 × 100 = 12,000 Gas；先读到局部变量再循环，约 2,100 + 100 × 3 ≈ 2,400 Gas。', '先用 <code>forge test --gas-report</code> 和 <code>forge snapshot</code> 找热点，再优化。'],
      fu: ['单独一个 uint8 局部变量比 uint256 省 Gas 吗？', 'EIP-1153 瞬态存储适合用在哪里？（重入锁、同一笔交易内的临时记账。）'],
      trap: '说“uint8 一定比 uint256 省 Gas”。EVM 按 32 字节处理，单独的小类型还要额外掩码，只有在存储中打包时才省。', ref: ['m02-7', 'm02-13'] },
    { sub: '测试与 Gas', q: '一次重构后，CI 报警：<code>deposit</code> 的 Gas 从约 8 万涨到约 20 万，功能测试全过。你怎么定位、怎么防止再发生？', lv: '中', type: '场景排障',
      pts: ['先确认测量：<code>forge snapshot --diff</code> 看是哪几个测试变了；<code>forge test --gas-report</code> 看是 deposit 本身变贵还是它调用的外部合约变贵；确认编译器版本、optimizer runs、<code>via_ir</code> 设置没变。', '用 <code>forge test --mt 某测试 -vvvv</code> 看 trace，对比两个版本每次外部调用和 SLOAD / SSTORE 的次数。', '常见根因：把 <code>Struct storage s</code> 改成了 <code>Struct memory s</code>，一次拷贝读出整个结构体的所有槽；在循环里反复读状态变量；新增状态变量插在中间，破坏了原来的槽打包；多了一次对冷地址的外部调用（2,600 起）。', '另一类根因是“0 → 非 0”的写入：新增了一个每次都从 0 写成非 0 的存储（20,000），比如每个用户第一次触发的记账字段。', '防复发：把 <code>.gas-snapshot</code> 提交进仓库，CI 跑 <code>forge snapshot --check</code>（可设容差），超出就失败；关键函数在 PR 描述里写 Gas 变化。'],
      fu: ['optimizer runs 调大一定更省 Gas 吗？（runs 越大越偏向优化运行时 Gas，部署字节码可能更大。）', '只读函数的 Gas 涨了重要吗？'],
      trap: '功能测试都过就忽略 Gas 变化，或者直接把 optimizer runs 调大“碰运气”，不找具体是哪次存储访问变多了。', ref: ['m02-7', 'm02-4'] },
    /* ---------- 可升级架构 ---------- */
    { sub: '可升级架构', q: 'Transparent、UUPS、Beacon、EIP-1167 Clone 和 Diamond 怎么选？', lv: '中', type: '八股',
      pts: ['Transparent：升级逻辑在代理里，管理员地址不能调用业务函数，用来避免代理函数和实现函数的选择器冲突；每次调用多一次管理员判断。', 'UUPS：升级函数 <code>upgradeToAndCall</code> 写在实现合约里，代理更省 Gas；新版本忘了继承 UUPSUpgradeable，就再也无法升级。单体协议首选。', 'Beacon：很多代理共用一个信标，升级信标一次，所有代理同时换实现，适合工厂批量部署的用户金库。', 'EIP-1167 Clone：实现地址写死在字节码里，便宜但不可升级。Diamond：按选择器路由到多个 Facet，只有突破 24,576 字节合约大小上限的超大协议才考虑，审计难度高。', '存储：EIP-1967 规定实现地址和管理员地址的固定槽；ERC-7201 用命名空间哈希槽隔离各模块的存储。'],
      fu: ['工厂要部署 1,000 个用户金库，以后希望一次修复漏洞，选哪种？'],
      trap: '说“Diamond 最先进，都该用”，或者以为 EIP-1167 最小代理可以升级。', ref: ['m02-11', 'm02-9'] },
    { sub: '可升级架构', q: '给一个已上线的 UUPS 金库写 V2：新增一个“提现冷却期”字段和对应初始化。写出关键代码，并说清怎么验证升级是安全的。', lv: '中', type: '手写代码',
      pts: ['存储布局只能追加：不删、不改类型、不调整已有变量的顺序；继承顺序也不能变。OpenZeppelin v5 用 ERC-7201 命名空间存储，新字段加在自己的命名空间结构体末尾；老式写法要从 <code>__gap</code> 里扣掉对应槽数。', '新字段的初始化用 <code>function initializeV2(uint64 cooldown) external reinitializer(2) onlyOwner</code>，并通过 <code>upgradeToAndCall(newImpl, abi.encodeCall(VaultV2.initializeV2, (cd)))</code> 在同一笔交易里完成，避免中间状态被抢先调用。', '实现合约的构造函数里调用 <code>_disableInitializers()</code>，防止有人直接初始化实现合约；V2 仍要继承 UUPSUpgradeable 并保留 <code>_authorizeUpgrade</code> 的权限检查，否则再也升级不了或谁都能升级。', '验证：用 OpenZeppelin 的升级校验工具（如 openzeppelin-foundry-upgrades 的 <code>validateUpgrade</code>）或 <code>forge inspect Vault storageLayout</code> 对比两版布局；在主网 fork 上执行真实的升级交易，再检查旧用户余额、份额价格、owner、角色都不变。', '流程：新实现先部署并验证源码 → 多签提交到时间锁 → 等待期内公开、让审计方和社区复核 → 执行后跑部署后检查脚本。'],
      fu: ['immutable 变量放在实现合约里，升级后会怎样？', '升级后发现问题，能“回滚到 V1”吗？要注意什么？（可以把实现指回 V1，但 V2 期间写入的新字段和改变过的数据不会自动撤销。）'],
      trap: '把新变量插在已有变量中间，或者在 V2 里加构造函数来初始化状态。构造函数写的是实现合约自己的存储，代理看不到。', ref: ['m02-11', 'm16-4'] },
    /* ---------- 部署与运维 ---------- */
    { sub: '部署与运维', q: '设计一套协议合约的主网发布流程：要部署到 5 条 EVM 链，地址最好一致，上线后权限归多签和时间锁。', lv: '高', type: '系统设计',
      pts: ['部署脚本化：用 <code>forge script</code> 写完整部署（含构造参数、初始化、角色授予），先在本地 anvil 和主网 fork 上跑通，再测试网，最后主网 <code>--broadcast --verify</code>；产物（地址、交易哈希、编译参数）提交进仓库。', '多链同址：通过同一个 CREATE2 工厂（如确定性部署代理或 CreateX）部署，salt 和 initcode 完全一致。initcode 包含构造参数和编译器设置（版本、optimizer、元数据哈希），任一不同地址就不同；链相关参数改用初始化函数传入。', '防抢跑与中间状态：代理在创建时就带上初始化 calldata，一笔交易完成部署 + 初始化；部署者 EOA 只在部署期间持有权限，脚本最后一步把 owner / admin 转给多签（Safe），再由多签通过时间锁管理。', '部署后检查：独立脚本从链上读出 owner、各角色、费率、上限、预言机地址、实现地址，与配置文件逐项比对；检查源码已验证；部署者 EOA 不再持有任何角色。', '上线策略：初期设存款上限，逐步放开；同时上线监控告警和漏洞赏金，写好暂停预案与负责人名单。'],
      fu: ['部署者私钥怎么管理？（硬件钱包或专用部署账户，部署完不留权限。）', '某条链不支持 Cancun，你的合约用了瞬态存储，怎么办？'],
      trap: '手工在 Remix 里逐个部署再手动调用初始化，或上线后 owner 仍是个人 EOA。前者容易漏步骤和被抢先初始化，后者是单点私钥风险。', ref: ['m16-4', 'm02-11', 'm02-12'] },
    { sub: '部署与运维', q: '同一套合约在以太坊主网和两条 L2 上部署成功，但在另一条较老的 EVM 链上部署交易一直失败，报 invalid opcode。你怎么查？', lv: '中', type: '场景排障',
      pts: ['先看编译目标：Solidity 0.8.20 起默认 EVM 版本是 Shanghai，会生成 <code>PUSH0</code>；0.8.24 起可用 Cancun 的 <code>TSTORE</code>、<code>MCOPY</code>。目标链还没支持这些升级，部署或调用时就会遇到无效操作码。', '定位：<code>cast run 交易哈希</code> 或在该链的 fork 上重放部署，看失败位置的操作码；查该链文档支持到哪个 EVM 版本。', '修法：在 <code>foundry.toml</code> 里为这条链单独设置 <code>evm_version</code>（如 paris）重新编译；如果代码依赖瞬态存储等新特性，只能换实现或放弃这条链。', '后果：编译设置不同，字节码和 initcode 就不同，CREATE2 地址也会不同，多链同址的计划要提前把这一点考虑进去。', '防复发：CI 里对每条目标链跑一次 fork 部署测试；部署配置按链记录 EVM 版本。'],
      fu: ['为什么同样的源码在不同链上 Gas 消耗也可能不同？'],
      trap: '以为“EVM 兼容”就等于每条链都支持最新操作码，一路换 RPC 节点重试。', ref: ['m02-4', 'm04-5'] },
    { sub: '部署与运维', q: '用户反馈在前端存款失败，钱包只显示 execution reverted。你作为合约工程师怎么定位原因？', lv: '中', type: '场景排障',
      pts: ['拿到交易哈希就用 <code>cast run 交易哈希</code> 看完整调用 trace，找到第一个 revert 的合约和函数；用 <code>cast decode-error</code> 或 <code>cast 4byte</code> 解出自定义错误的名字和参数。', '交易没上链（估算 Gas 就失败了）：用相同 calldata、相同 from 地址做 <code>cast call</code>，或在 fork 测试里 <code>vm.createSelectFork(rpc, 区块号)</code> 后 <code>vm.prank(用户)</code> 重放；已上链的可以用 <code>vm.rollFork(交易哈希)</code> 回到该交易之前的状态。', '常见原因清单：授权额度不够；超过 deadline；滑点保护；合约已暂停或达到存款上限；代币是转账扣费型或用户被 USDC 黑名单冻结；预言机数据过期触发检查。', '修复要分清：是用户操作问题（前端提示不够），还是合约 bug。合约 bug 先评估影响范围和资金风险，再走暂停或升级流程。', '改进：所有 revert 用带参数的自定义错误，前端用 ABI 解码出可读的原因；把这个场景加成 fork 回归测试。'],
      fu: ['为什么估算 Gas 时能过、真正上链却失败？（状态在两者之间变了，例如价格、余额、区块时间。）'],
      trap: '没有 trace 就开始改代码，或者让用户“多给点 Gas 再试试”。大多数 revert 和 Gas 无关。', ref: ['m02-4', 'm03-7'] },
    /* ---------- 协议设计 ---------- */
    { sub: '协议设计', q: '借贷协议要接入 Chainlink 价格做抵押估值。读价格时合约里必须做哪些检查？部署在 L2 上还要多做什么？', lv: '中', type: '八股',
      pts: ['用 <code>latestRoundData()</code>，检查 <code>answer &gt; 0</code>，并检查 <code>updatedAt</code> 距今不超过该喂价的心跳（heartbeat）加一点余量；每个喂价的心跳不同，要按喂价配置，不能全局写死。', '精度：用喂价自己的 <code>decimals()</code> 换算（很多 USD 喂价是 8 位），再和代币的 decimals 统一，乘除顺序用 mulDiv 防溢出和截断。', 'L2：Arbitrum、Optimism、Base 等要先查 Sequencer Uptime Feed。排序器宕机时价格可能不更新、用户无法补仓；恢复后要等一段宽限期再允许清算。', '失败策略：价格无效时，借款和提取抵押品要暂停，还款和补仓要放行；可配置备用预言机，但切换规则要提前写死在合约里。', '不要用 DEX 池子的即时价格做估值，它可以在一笔交易内被闪电贷操纵；TWAP 也要评估操纵成本和延迟。'],
      fu: ['价格过期时，清算应该停还是继续？两种选择各有什么风险？'],
      trap: '只调用 <code>latestAnswer()</code> 或只读 answer，不检查更新时间；或把所有喂价都当成 18 位精度。', ref: ['m04-11', 'm05-3'] },
    { sub: '协议设计', q: '设计一个 ERC-4626 收益金库：用户存 USDC，策略去生息，团队收业绩费。', lv: '高', type: '系统设计',
      pts: ['架构：前端、API 与索引器、keeper 与监控、金库、策略、治理权限六层；只有金库和策略托管资金。份额价格 = totalAssets ÷ totalSupply，不引入预言机。', '记账与一致性：虚拟份额 offset 加部署时的种子存款防通胀攻击；业绩费以给国库铸份额的方式收取，不转 USDC；所有取整对金库有利。', '权限：守护者能暂停新存款和策略操作，保留取出；改费率、上限、策略走多签加时间锁；keeper 只有 harvest 和 rebalance，不能转出资金。', '故障处理：harvest 发现亏损超限时“记录亏损并暂停”，然后正常返回，不能 revert（revert 会撤销 pause）；上线初期设存款上限。', '监控：份额价格单次下跌超过阈值告警、harvest 亏损、暂停与权限事件、时间锁排队事件、keeper 健康。测试按威胁模型编号写单元、模糊和不变量测试。'],
      fu: ['为什么不把预言机价格写进 totalAssets？', '前端显示的份额价格从 API 读，还是从合约读？'],
      trap: '亏损分支写成 <code>revert LossTooHigh()</code>。交易回滚会把同一笔交易里的暂停一起撤销，熔断失效。', ref: ['m16-2', 'm16-3', 'm16-4', 'm05-5'] },
    { sub: '协议设计', q: '设计一个质押挖矿合约：用户质押代币，按时间和份额线性获得奖励，Gas 要是常数级。', lv: '高', type: '系统设计',
      pts: ['核心是累加器：rewardPerToken = 已存值 + (min(now, periodFinish) − lastUpdateTime) × rewardRate × 1e18 ÷ totalSupply；用户应得 = 余额 × (rewardPerToken − 个人快照) ÷ 1e18 + 已结算未领取。', '一致性：updateReward 修饰器必须覆盖所有改变份额和领奖的函数（stake、withdraw、getReward、notifyRewardAmount），漏一个就算错账。', 'notifyRewardAmount：先转入奖励再通知；校验余额能覆盖整个周期的发放（还要扣掉已欠用户未领的部分）；周期未结束时把剩余奖励滚入新周期。', '安全：SafeERC20、nonReentrant、CEI；暂停只停质押和领奖，不冻本金；奖励代币和质押代币最好不同，救援函数禁止取走这两种代币。', '监控与测试：奖励池余额是否覆盖欠款、暂停与权限事件；不变量“已发奖励 ≤ 已注入奖励”。算一算（示例）：rewardRate = 1 个/秒，totalSupply = 1,000，过 100 秒累加器加 0.1；质押 100 的用户得 10 个。'],
      fu: ['totalSupply 为 0 的那段时间，奖励去哪了？', '为什么要先转币再调用 notifyRewardAmount？'],
      trap: '在发奖时遍历所有质押者给每人加奖励。人数一多就超出区块 Gas 上限，函数永久失效。', ref: 'm05-9' },
  ],
  en: [
    { q: 'What’s the difference between msg.sender and tx.origin? And who is msg.sender after a call versus a delegatecall?', zh: 'msg.sender 和 tx.origin 有什么区别？经过 call 和 delegatecall 之后，msg.sender 分别是谁？',
      pts: ['msg.sender is the address that directly called the current function; tx.origin is always the EOA that started the transaction.', 'Using tx.origin for auth is a bug: a phishing contract can call you while tx.origin is still the victim, so always check msg.sender.', 'If A uses call on B, msg.sender inside B is A, and B’s code writes B’s storage.', 'If A uses delegatecall on B, B’s code runs on A’s storage and msg.sender and msg.value stay as the original caller of A; that’s how proxies work.'],
      fu: 'Can you use extcodesize(msg.sender) == 0 to check that the caller is an EOA?' },
    { q: 'A user says their deposit fails in the frontend and the wallet only shows execution reverted. How do you, as the contract engineer, find the cause?', zh: '用户反馈在前端存款失败，钱包只显示 execution reverted。你作为合约工程师怎么定位原因？',
      pts: ['If there’s a tx hash, I run <code>cast run</code> to get the full trace, find the first revert, and decode the custom error with <code>cast decode-error</code>.', 'If it never landed because gas estimation failed, I replay the same calldata from the same sender with <code>cast call</code>, or in a fork test pinned to that block with vm.prank.', 'Then I check the usual suspects: allowance, deadline, slippage, paused or deposit cap, fee-on-transfer or a blacklisted USDC user, and a stale oracle.', 'I separate a UX problem from a contract bug; for a real bug I size the impact first and then go through pause or upgrade.', 'To prevent it, every revert uses a custom error with parameters the frontend can decode, and the case becomes a fork regression test.'],
      fu: 'Why can gas estimation pass but the real transaction still revert on chain?' },
    { q: 'Design an ERC-4626 yield vault: users deposit USDC, a strategy earns yield, and the team takes a performance fee.', zh: '设计一个 ERC-4626 收益金库：用户存 USDC，策略去生息，团队收业绩费。',
      pts: ['Only the vault and strategies hold funds; share price is totalAssets divided by totalSupply, with no oracle in the accounting.', 'Against the inflation attack I use virtual shares plus a seed deposit; the fee is taken by minting shares to the treasury, and all rounding favors the vault.', 'A guardian can pause deposits but never withdrawals; fees, caps and strategy changes go through a multisig and timelock; the keeper can only harvest and rebalance.', 'If harvest sees a loss above the limit, it records the loss, pauses and returns normally, because a revert would undo the pause.', 'I monitor share price drops, harvest losses, role and timelock events, and test with unit, fuzz and invariant tests tied to the threat model.'],
      fu: 'Why not put an oracle price into totalAssets?' },
  ],
  hands: [
    { t: '手写：带权限、可暂停的质押奖励合约 + 单元测试', time: '45 分钟',
      prompt: '<p>实现一个质押奖励合约：用户质押 A 代币，按时间和份额线性获得 B 代币奖励，每期 7 天。要求：</p><ul><li><code>stake</code>、<code>withdraw</code>、<code>getReward</code>、<code>notifyRewardAmount</code>，每个操作 Gas 是常数级，不遍历用户。</li><li>owner 注入奖励；guardian 可以暂停。暂停只停质押和领奖，不能冻结本金。</li><li>兼容不返回 bool 的代币；按实际到账数量记账。</li><li><code>notifyRewardAmount</code> 必须保证合约里的奖励代币够付：既要覆盖新一期的发放，也不能挪用用户已经产生、还没领走的奖励。</li><li>写 3 个 Foundry 测试：按份额和时间分配正确；奖励没转够时拒绝开期；暂停后仍能取回本金。</li></ul><p>面试时常不允许查 OpenZeppelin，所以下面的参考解不依赖外部库。这段代码已在 Foundry 1.5 下编译并通过测试。</p>',
      ans: () => `<p>思路：用累加器 <code>rewardPerToken</code> 代替遍历用户。每次份额变化前先结算（<code>updateReward</code>），把“从上次更新到现在”的奖励按当前总份额摊进累加器，再给当前用户结清。另外记两笔总账：<code>totalAccrued</code> 是已经产生的奖励，<code>totalPaid</code> 是已经领走的奖励，两者之差就是欠用户的钱，开新一期时不能动它。</p>${code('solidity', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract StakingRewards {
    IERC20 public immutable stakingToken;
    IERC20 public immutable rewardsToken;
    uint256 public constant DURATION = 7 days;

    address public owner;
    address public guardian;
    bool public paused;

    uint256 public periodFinish;
    uint256 public rewardRate;           // 每秒发放的奖励（最小单位）
    uint256 public lastUpdateTime;
    uint256 public rewardPerTokenStored; // 放大 1e18
    uint256 public totalSupply;
    uint256 public totalAccrued;         // 已产生的奖励总额（含未领取）
    uint256 public totalPaid;            // 已领走的奖励总额
    uint256 private locked = 1;

    mapping(address => uint256) public balanceOf;
    mapping(address => uint256) public userRewardPerTokenPaid;
    mapping(address => uint256) public rewards;

    error NotOwner();
    error NotGuardian();
    error IsPaused();
    error ZeroAmount();
    error Reentrant();
    error SameToken();
    error RewardTooHigh();
    error TransferFailed();

    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardPaid(address indexed user, uint256 reward);
    event RewardAdded(uint256 reward, uint256 rate, uint256 periodFinish);
    event PausedSet(bool paused);

    constructor(IERC20 _staking, IERC20 _rewards, address _owner, address _guardian) {
        if (address(_staking) == address(_rewards)) revert SameToken();
        stakingToken = _staking;
        rewardsToken = _rewards;
        owner = _owner;
        guardian = _guardian;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier nonReentrant() {
        if (locked != 1) revert Reentrant();
        locked = 2;
        _;
        locked = 1;
    }

    modifier whenNotPaused() {
        if (paused) revert IsPaused();
        _;
    }

    // 所有改变份额、领奖、改奖励速率的函数都必须先结算
    modifier updateReward(address account) {
        uint256 applicable = lastTimeRewardApplicable();
        if (totalSupply > 0) totalAccrued += (applicable - lastUpdateTime) * rewardRate;
        rewardPerTokenStored = rewardPerToken();
        lastUpdateTime = applicable;
        if (account != address(0)) {
            rewards[account] = earned(account);
            userRewardPerTokenPaid[account] = rewardPerTokenStored;
        }
        _;
    }

    function lastTimeRewardApplicable() public view returns (uint256) {
        return block.timestamp < periodFinish ? block.timestamp : periodFinish;
    }

    function rewardPerToken() public view returns (uint256) {
        if (totalSupply == 0) return rewardPerTokenStored;
        return rewardPerTokenStored + (lastTimeRewardApplicable() - lastUpdateTime) * rewardRate * 1e18 / totalSupply;
    }

    function earned(address account) public view returns (uint256) {
        return balanceOf[account] * (rewardPerToken() - userRewardPerTokenPaid[account]) / 1e18 + rewards[account];
    }

    function stake(uint256 amount) external nonReentrant whenNotPaused updateReward(msg.sender) {
        if (amount == 0) revert ZeroAmount();
        uint256 before = stakingToken.balanceOf(address(this));
        _safeTransferFrom(stakingToken, msg.sender, address(this), amount);
        uint256 received = stakingToken.balanceOf(address(this)) - before; // 按实际到账记账
        totalSupply += received;
        balanceOf[msg.sender] += received;
        emit Staked(msg.sender, received);
    }

    // 暂停不影响取回本金
    function withdraw(uint256 amount) external nonReentrant updateReward(msg.sender) {
        if (amount == 0) revert ZeroAmount();
        balanceOf[msg.sender] -= amount; // 余额不足时下溢 revert
        totalSupply -= amount;
        _safeTransfer(stakingToken, msg.sender, amount);
        emit Withdrawn(msg.sender, amount);
    }

    function getReward() external nonReentrant whenNotPaused updateReward(msg.sender) {
        uint256 reward = rewards[msg.sender];
        if (reward == 0) return;
        rewards[msg.sender] = 0; // 先改状态，再转账（CEI）
        totalPaid += reward;
        _safeTransfer(rewardsToken, msg.sender, reward);
        emit RewardPaid(msg.sender, reward);
    }

    // 先把奖励转进合约，再调用
    function notifyRewardAmount(uint256 reward) external onlyOwner updateReward(address(0)) {
        uint256 total = reward;
        if (block.timestamp < periodFinish) total += (periodFinish - block.timestamp) * rewardRate;
        uint256 rate = total / DURATION;
        // 可用余额 = 合约余额 − 已产生但未领取的奖励
        uint256 free = rewardsToken.balanceOf(address(this)) - (totalAccrued - totalPaid);
        if (rate == 0 || rate * DURATION > free) revert RewardTooHigh();
        rewardRate = rate;
        lastUpdateTime = block.timestamp;
        periodFinish = block.timestamp + DURATION;
        emit RewardAdded(reward, rate, periodFinish);
    }

    function setPaused(bool p) external {
        if (msg.sender != guardian && msg.sender != owner) revert NotGuardian();
        paused = p;
        emit PausedSet(p);
    }

    // 兼容不返回 bool 的代币（如主网 USDT）
    function _safeTransfer(IERC20 token, address to, uint256 amount) private {
        (bool ok, bytes memory data) = address(token).call(abi.encodeCall(IERC20.transfer, (to, amount)));
        if (!ok || (data.length != 0 && !abi.decode(data, (bool)))) revert TransferFailed();
    }

    function _safeTransferFrom(IERC20 token, address from, address to, uint256 amount) private {
        (bool ok, bytes memory data) = address(token).call(abi.encodeCall(IERC20.transferFrom, (from, to, amount)));
        if (!ok || (data.length != 0 && !abi.decode(data, (bool)))) revert TransferFailed();
    }
}
`)}<p>测试（MockERC20 是一个最简单的可铸造代币，略）：</p>${code('solidity', `
contract StakingRewardsTest is Test {
    MockERC20 stk;
    MockERC20 rwd;
    StakingRewards sr;
    address owner = makeAddr("owner");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function setUp() public {
        stk = new MockERC20();
        rwd = new MockERC20();
        sr = new StakingRewards(IERC20(address(stk)), IERC20(address(rwd)), owner, owner);
        for (uint256 i; i < 2; i++) {
            address u = i == 0 ? alice : bob;
            stk.mint(u, 1_000e18);
            vm.prank(u);
            stk.approve(address(sr), type(uint256).max);
        }
    }

    function _fund(uint256 amount) internal {
        rwd.mint(address(sr), amount);
        vm.prank(owner);
        sr.notifyRewardAmount(amount);
    }

    function test_SplitByShareAndTime() public {
        vm.prank(alice);
        sr.stake(100e18);
        _fund(604_800e18);              // 7 天，每秒 1 个
        vm.warp(block.timestamp + 100);
        vm.prank(bob);
        sr.stake(300e18);               // 前 100 秒 alice 独得 100 个
        vm.warp(block.timestamp + 100); // 后 100 秒按 1:3 分
        assertApproxEqAbs(sr.earned(alice), 125e18, 1e6);
        assertApproxEqAbs(sr.earned(bob), 75e18, 1e6);
    }

    function test_RevertWhen_RewardNotFunded() public {
        rwd.mint(address(sr), 1e18);
        vm.prank(owner);
        vm.expectRevert(StakingRewards.RewardTooHigh.selector);
        sr.notifyRewardAmount(604_800e18);
    }

    function test_PauseKeepsWithdrawOpen() public {
        vm.prank(alice);
        sr.stake(100e18);
        vm.prank(owner);
        sr.setPaused(true);
        vm.prank(alice);
        sr.withdraw(100e18);
        assertEq(stk.balanceOf(alice), 1_000e18);
    }
}
`)}<p>按第一个测试走一遍：前 100 秒只有 alice 的 100 份，累加器加 100 × 1 ÷ 100 = 1，alice 得 100 个；bob 质押后总份额 400，再过 100 秒累加器加 0.25，alice 再得 25、bob 得 75。断言留了极小的误差，是因为整除会向下取整。</p><p>已知简化（面试时主动说出来加分）：奖励代币和质押代币必须不同（构造函数里检查），否则余额会混在一起；没有救援函数；owner 是单个地址，生产上应交给多签和时间锁；没处理 rebase 代币。</p>`,
      rubric: ['正确性：累加器公式对；updateReward 覆盖 stake、withdraw、getReward、notifyRewardAmount 全部四个函数；周期结束后不再发放。', '资金安全：getReward 先清零再转账；有重入锁；按实际到账记账；兼容不返回 bool 的代币。', '偿付能力：notifyRewardAmount 检查余额，并扣除已产生未领取的奖励，而不是只看合约余额。', '权限：暂停不冻本金；owner 和 guardian 分工清楚，能说出生产上为什么要多签 + 时间锁。', '测试：覆盖正常分配、失败路径（<code>vm.expectRevert</code>）和暂停场景；能解释为什么断言要留取整误差。'] },
    { t: '手写：为质押奖励合约写不变量测试，并用它抓一个真 bug', time: '30 分钟',
      prompt: '<p>为实操题 1 的合约写 Foundry 不变量测试。要求：</p><ul><li>写一个 Handler，封装质押、取出、领奖、注入奖励、时间流逝，并在 3 个固定地址之间切换调用者。</li><li>至少 3 条不变量：份额记账一致、奖励偿付能力、发出的奖励不超过注入的奖励。</li><li>加一个“运营误操作”动作：不转钱，直接用合约现有余额开一期新奖励。</li><li>回答：如果把 <code>notifyRewardAmount</code> 的余额检查改成只看 <code>balanceOf(address(this))</code>，你的哪条不变量会失败？</li></ul>',
      ans: () => `<p>思路：模糊器只调用 Handler；Handler 用 <code>bound</code> 把输入限制在有效范围，无效动作直接返回，保证大部分调用都走到被测合约的有效路径。幽灵变量 <code>ghostFunded</code> 在测试侧记录一共注入了多少奖励。</p>${code('solidity', `
contract Handler is Test {
    StakingRewards public sr;
    MockERC20 public stk;
    MockERC20 public rwd;
    address public owner;
    address[] public actors;
    uint256 public ghostFunded; // 测试侧记账：一共注入了多少奖励

    constructor(StakingRewards _sr, MockERC20 _stk, MockERC20 _rwd, address _owner) {
        sr = _sr; stk = _stk; rwd = _rwd; owner = _owner;
        for (uint256 i; i < 3; i++) {
            address a = address(uint160(0xA000 + i));
            actors.push(a);
            stk.mint(a, 1e30);
            vm.prank(a);
            stk.approve(address(sr), type(uint256).max);
        }
    }

    function actorCount() external view returns (uint256) { return actors.length; }

    function stake(uint256 who, uint256 amt) external {
        address a = actors[who % actors.length];
        amt = bound(amt, 1, 1e24);
        vm.prank(a);
        sr.stake(amt);
    }

    function withdraw(uint256 who, uint256 amt) external {
        address a = actors[who % actors.length];
        uint256 bal = sr.balanceOf(a);
        if (bal == 0) return;
        amt = bound(amt, 1, bal);
        vm.prank(a);
        sr.withdraw(amt);
    }

    function claim(uint256 who) external {
        vm.prank(actors[who % actors.length]);
        sr.getReward();
    }

    function fund(uint256 amt) external {
        amt = bound(amt, 1e18, 1e24);
        rwd.mint(address(sr), amt);
        ghostFunded += amt;
        vm.prank(owner);
        sr.notifyRewardAmount(amt);
    }

    // 运营方误操作：不转钱，直接按合约现有余额再开一期
    function notifyFromBalance(uint256 amt) external {
        uint256 bal = rwd.balanceOf(address(sr));
        if (bal < 1e18) return;
        amt = bound(amt, 1e18, bal);
        vm.prank(owner);
        try sr.notifyRewardAmount(amt) {} catch {}
    }

    function skipTime(uint256 dt) external {
        vm.warp(block.timestamp + bound(dt, 1, 3 days));
    }
}

contract StakingInvariantTest is Test {
    StakingRewards sr;
    MockERC20 stk;
    MockERC20 rwd;
    Handler h;

    function setUp() public {
        stk = new MockERC20();
        rwd = new MockERC20();
        address owner = makeAddr("owner");
        sr = new StakingRewards(IERC20(address(stk)), IERC20(address(rwd)), owner, owner);
        h = new Handler(sr, stk, rwd, owner);
        targetContract(address(h)); // 只让模糊器调用 Handler
    }

    // 1. 份额记账：各人余额之和 == totalSupply，且合约真的持有这么多质押代币
    function invariant_StakeAccounting() public view {
        uint256 sum;
        for (uint256 i; i < h.actorCount(); i++) sum += sr.balanceOf(h.actors(i));
        assertEq(sum, sr.totalSupply());
        assertGe(stk.balanceOf(address(sr)), sr.totalSupply());
    }

    // 2. 偿付能力：合约里的奖励代币够付所有人当前应得的奖励
    function invariant_RewardSolvency() public view {
        uint256 owed;
        for (uint256 i; i < h.actorCount(); i++) owed += sr.earned(h.actors(i));
        assertGe(rwd.balanceOf(address(sr)), owed);
    }

    // 3. 发出去的奖励不超过注入的奖励
    function invariant_PaidLeFunded() public view {
        assertLe(sr.totalPaid(), h.ghostFunded());
    }
}
`)}<p>实测结果（Foundry 1.5，默认 256 轮 × 500 次调用）：参考实现 3 条不变量全部通过。把余额检查改成只看 <code>balanceOf(address(this))</code> 后，<code>invariant_RewardSolvency</code> 在 1 秒左右就失败：运营方用“欠用户的钱”又开了一期，合约承诺的奖励超过了手里的代币，最后领奖的人取不到钱。这正是不变量测试比单元测试强的地方：单元测试很少会想到“先产生欠款、再用欠款开新一期”这样的顺序。</p><p>为什么第 2 条不直接写成 <code>totalAccrued − totalPaid ≤ 余额</code>：那样只是在测合约自己的记账，合约记错了测试也跟着错。用 <code>earned</code> 逐个加总，是从用户视角独立核对。</p>`,
      rubric: ['结构：Handler + <code>targetContract</code>，输入用 <code>bound</code> 约束，无效动作提前返回；固定的几个 actor 轮流调用。', '不变量选得对：覆盖份额记账、偿付能力、发放上限三类；至少一条从外部视角独立核对，而不是复述合约变量。', '幽灵变量：在 Handler 里只记成功的动作。', '能说出哪条不变量抓哪类 bug，并解释 runs、depth 和 <code>fail_on_revert</code> 的影响。'] },
  ],
  proj: {
    best: [
      ['质押奖励合约 + 不变量测试套件（本篇实操题 1、2）', '你会写常数 Gas 的奖励分发，并能用不变量测试证明偿付能力', ['m05-9', 'm02-4']],
      ['ERC-4626 收益金库：合约、测试、UUPS 升级、部署脚本、上线清单', '你能把一个协议从设计做到上线，知道权限、暂停、上限和监控怎么配', ['m16-2', 'm16-3', 'm16-4']],
      ['V1 → V2 升级演练：存储布局校验 + 主网 fork 上执行升级交易 + 升级后状态检查', '你不只会写合约，还能安全地改一个已上线的合约', ['m02-11', 'm02-12']],
      ['Gas 优化报告：同一个合约三处优化前后的 <code>forge snapshot</code> 对比，每处说明原理', '你懂 EVM 成本模型，优化有数据支撑', ['m02-7', 'm02-13']],
    ],
    resume: '<ul><li>用 Solidity 0.8 + Foundry 实现 ERC-4626 收益金库（UUPS 可升级，多签 + 48 小时时间锁管理）：62 个单元测试、12 个模糊测试、5 条不变量（Handler 驱动，256 轮 × 500 次调用），不变量测试发现并修复 1 个舍入方向导致的份额超发问题；部署到 Sepolia 和 Base Sepolia，地址一致（数字以你自己的项目为准）。</li><li>为质押奖励合约编写部署脚本与部署后检查脚本，自动比对 owner、角色、费率与配置文件；把 <code>forge snapshot --check</code> 接入 CI，重构中拦截一次 deposit Gas 上涨约 2.5 倍的退化。</li></ul>',
    avoid: [
      '作品只有合约没有测试，或测试只覆盖正常路径。面试官打开仓库第一眼就看 test 目录。',
      '把 OpenZeppelin 或教程项目原样搬过来当作品，被问到“为什么这样写”答不上来。',
      '简历写“精通 Gas 优化”却没有一个前后对比数字。',
      'README 不写假设、不变量和已知风险。审计和协议团队最看重这三样。',
      '演示时 owner 还是个人 EOA，没有任何暂停或权限设计。',
    ]
  },
  mock: { scene: '技术面 · 60 分钟 · DeFi 协议团队（合约组）', turns: [
    ['面', '你简历上的质押合约，奖励是怎么分给每个人的？'],
    ['差', '每次有人领奖时，遍历所有质押者，按各自占比算一遍。', '遍历用户的 Gas 随人数线性增长，人多了交易超出区块 Gas 上限，函数永久失效。说明没理解这类合约的核心设计。'],
    ['好', '用累加器。全局记一个 rewardPerToken，表示每一份质押到现在累计应得多少奖励；每个用户记一个快照。份额变化之前先结算：用户应得 = 余额 × (当前累加器 − 快照) + 已结算未领。这样每个操作都是常数 Gas。', '直接说出累加器和“变化前先结算”，这是面试官想听的核心。'],
    ['面', 'notifyRewardAmount 你怎么防止承诺的奖励比合约里的币多？'],
    ['差', '检查一下 balanceOf(this) 大于等于 rewardRate 乘以周期就行。', '漏掉了“已产生但还没领走”的奖励。运营方可以用欠用户的钱开新一期，最后领奖的人取不到。'],
    ['好', '可用余额要扣掉已经产生、还没领走的奖励。我记两笔总账，已产生和已领走，两者之差是欠款，开新一期时只能用剩下的部分。我还写了一条不变量：合约余额大于等于所有人 earned 之和。去掉这个扣减后，不变量测试一秒内就失败。', '答出了边界，还用不变量测试给出证据，可信度高。'],
    ['面', '等一下，你说 earned 之和，加起来会不会因为取整比实际欠款多？'],
    ['好', '不会多，只会少。累加器增量和每个人的 earned 都向下取整，所以用户拿到的总和小于等于实际产生的奖励，差额是灰尘，留在合约里。舍入方向是有意对协议有利的。', '能对追问给出方向明确的回答，并说出舍入原则。'],
    ['面', '这个合约上线半年后要加一个功能：提现冷却期。你怎么做？'],
    ['差', '在合约里加一个 cooldown 变量，写一个构造函数设初始值，然后升级。', '代理模式下构造函数写的是实现合约的存储，代理读不到；也没提存储布局和升级流程。'],
    ['好', '如果是 UUPS 代理：新变量追加在布局末尾，或放进 ERC-7201 命名空间结构体末尾；用 reinitializer(2) 写初始化函数，通过 upgradeToAndCall 一笔交易完成升级和初始化。上线前用升级校验工具对比布局，在主网 fork 上执行真实升级交易，检查老用户的余额和奖励不变。升级走多签和时间锁，等待期内公开。如果原合约不可升级，就部署新合约，引导用户迁移。', '覆盖了布局、初始化、验证和治理流程，还考虑了不可升级的情况。'],
    ['面', '最后一个问题：你为什么在 withdraw 上不加 whenNotPaused？'],
    ['好', '暂停是为了在出问题时止损，停的是会扩大风险的操作，比如新存入和领奖。本金是用户的钱，冻结本金会让用户在出事时无法自救，也会被看作中心化风险。如果漏洞恰好在 withdraw 里，那需要单独的应急方案，比如升级修复，而不是默认冻结所有人。', '能讲清暂停设计背后的原则，而不是只说“我照着模板写的”。'],
  ] },
  ask: [
    '合约现在由谁升级？多签几签几、时间锁多长？上一次升级是什么时候？——看治理是否成熟，你会不会成为单点。',
    '一次合约发布从开发到主网上线大概多久？审计排期、内部评审、形式化验证各占多少？——看工程节奏和对安全的投入。',
    '测试套件里有多少不变量测试？CI 会跑 fork 测试和 Gas 快照检查吗？——看你入职后是否要从零补测试。',
    '出现安全事件时谁有权暂停？有没有演练过？——了解你在应急中的角色和值班要求。',
    '这个岗位更偏新协议设计，还是维护和集成现有合约？——判断成长方向。',
    '薪酬里代币占多少，锁仓和归属（vesting）怎么安排？——避免只看到总包数字。',
  ],
  red: [
    '面试中让你克隆一个仓库并在本机运行“测试脚本”，或连接钱包签名“验证身份”：这是针对开发者的常见诈骗，用来植入木马或盗币。只在虚拟机或一次性环境里看代码。',
    'take-home 要求你实现一个完整的、明显能直接上线的产品，工作量几周且无报酬：可能在白嫖开发。',
    '团队说“我们不需要审计，测试够了”，或合约 owner 是创始人个人钱包：资金风险最后可能落到你身上。',
    '只用加密货币发薪、说不清公司主体和合同，项目方匿名且无法核实：维权困难。',
    '对你提出的安全问题回答“上线后再说”，或者产品目标明显是发币割韭菜：职业和法律风险都很高。',
  ],
  check: [
    '能在 45 分钟内不看资料写出质押奖励合约，并通过“按份额和时间分配”的测试。',
    '能写出 Handler 驱动的不变量测试，说出你的 3 条不变量各防什么 bug。',
    '能说清 storage / memory / calldata、call / delegatecall 下的 msg.sender，以及 CREATE2 地址的组成。',
    '能背出冷热 SLOAD、SSTORE 0 → 非 0 的 Gas 量级，并用 <code>forge snapshot</code> 验证一次优化。',
    '能说出 3 种非标准 ERC-20 行为和对应防御。',
    '能写出 UUPS V2 的升级代码，说出存储布局三条规则和 reinitializer 的作用。',
    '能讲完一套多链部署流程：脚本、CREATE2 同址、权限交接、部署后检查。',
    '拿到一个 revert 的交易哈希，能用 <code>cast run</code> 在 5 分钟内找到出错的函数和原因。',
    '能列出读 Chainlink 价格时的 4 项检查，以及 L2 上的排序器检查。',
    '能用一个带数字的作品介绍自己：测试数量、不变量、部署链、发现过的 bug。',
  ],
  sources: [
    ['Uniswap Labs：Senior Smart Contract Engineer（2026）', 'https://jobs.a16z.com/jobs/uniswap-protocol/9a047e27-54dd-44df-9c0c-4ca6bc2d57bf--senior-smart-contract-engineer'],
    ['Aave Labs：Staff Smart Contract Engineer', 'https://jobs.eu.lever.co/aavelabs/a3f47e26-ab0a-403d-8e59-ca2d7e5b4fe7'],
    ['Morpho：Senior Protocol Engineer（2026）', 'https://jobs.a16z.com/jobs/morpho-labs/4d0d5b42-caca-47cc-8131-12cccd5691a5--senior-protocol-engineer'],
    ['Kiln：Senior II / Staff Smart Contract Engineer（已关闭，含面试流程）', 'https://jobs.theblockchainassociation.org/companies/kiln/jobs/70564785-senior-ii-staff-smart-contract-engineer'],
    ['V2EX：Web3 开发 / 后端（智能合约）/ 前端工程师招聘（2025）', 'https://v2ex.com/t/1155249'],
    ['Foundry：Invariant Testing 指南', 'https://www.getfoundry.sh/guides/invariant-testing'],
    ['Chainlink：L2 Sequencer Uptime Feeds', 'https://docs.chain.link/data-feeds/l2-sequencer-feeds'],
  ]
});
})();
