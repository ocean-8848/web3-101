/* ---------- M19 智能合约开发 · EVM 合约：M19.2 稳定币与 RWA 合约工程师 ---------- */
(() => {
CUR = 'm19-2';
roleGuide({ id: 'm19-2', uid: 'job-rwa-contract', role: '稳定币与 RWA 合约工程师', nav: '稳定币与 RWA 合约工程师', title: 'M19.2 稳定币与 RWA 合约工程师：面试指导', desc: '角色与额度、暂停和黑名单、铸造赎回设计、冻结与强制转移、ERC-3643、登记日分红、代理选型与升级、多链部署与供应量对账；11 道高频题',
  alias: ['Smart Contract Engineer (RWA / Tokenization)', 'Blockchain Engineer', 'Senior Software Engineer, Stablecoins', 'Senior Smart Contract Engineer', 'RWA Principal Protocol Engineer', '资深智能合约工程师（RWA/Tokenization）', '代币化合约工程师'],
  week: ['和合规、法务过一条新规则：谁能持有、谁能转，冻结和强制转移由谁触发。', '写或改铸造、销毁、赎回合约，给每个角色的权限写失败用例。', '做一次新链部署：部署脚本、权限移交多签、部署后检查。', '给运营做管理工具：查看白名单、暂停、调额度，不用他们自己写脚本。', '核对各链供应量和储备账本，追查对不上的差额。'],
  not: '不做开放式 DeFi 机制，收益、清算逻辑一般交给 <a href="#m19-1">M19.1 DeFi 协议合约工程师</a>；不做 KYC 和制裁筛查系统，那是 <a href="#m25-4">M25.4 风控 / 合规研发工程师</a>；不管储备资金和托管，那是运营和托管团队。最容易混的是“Blockchain Platform Engineer”：Paxos、Coinbase 的区块链平台岗写 Go 服务对接节点，几乎不写 Solidity，属于 <a href="#m18-1">M18.1 交易所钱包后端 / 公链接入开发工程师</a>。只写资金对账服务、不碰合约的岗位见 <a href="#m18-3">M18.3 资金对账 / 账务开发工程师</a>。',
  duties: [
    ['Ihsan：设计铸造流程，对应的黄金分配确认前不得铸币；做销毁赎回、白名单转账、角色权限、紧急暂停和多签审批', '把“储备确认 → 铸造”拆成两步：后台确认储备后签发铸造请求，合约校验额度；每个角色只能做一件事', '设计一个法币稳定币的铸造和赎回合约：谁能铸、额度怎么控、铸币私钥丢了怎么办', '一套带角色、额度、暂停和黑名单的稳定币合约，每个权限都有失败用例（本篇实操题，<a href="#m05-1">M05.1</a>、<a href="#m02-5">M02.5</a>）'],
    ['Nasdaq、Anchored Finance：设计代币标准，覆盖发行、转让限制、合规控制、公司行动和登记日；熟悉 ERC-3643、ERC-1400', '把“只有通过 KYC 的地址能持有”“锁定期内不能转”写成转账前检查；分红按登记日的持仓发放', '问 ERC-3643 和“ERC-20 加白名单”有什么区别；问拆股、分红在链上怎么做', '一个带身份注册表和转账规则的证券型代币原型（<a href="#m14-4">M14.4</a>、<a href="#m12-2">M12.2</a>）'],
    ['Ondo：负责合约整个生命周期的安全，包括升级安全、管理权限和运营护栏；做工具让非技术同事安全地查看和管理链上状态', '把管理操作从脚本改成带审批的工具；升级前跑存储布局检查；定期复核各链的管理员地址', '问“运营每天要调额度，怎么设计才不用把私钥交给他”；问一次升级从提案到执行的完整流程', '一套多签 + 时间锁的管理流程和部署后检查脚本（<a href="#m02-11">M02.11</a>、<a href="#m08-4">M08.4</a>）'],
    ['Coinbase：负责铸造、销毁和保护自定义稳定币供应的合约，同时做发行、储备记账、奖励分发的后端服务；要求 Go', '合约改动走审计后上线；后端按链上 Transfer 事件对账供应量和储备；按周期给持有人发奖励', '问链上供应量和储备差了 1 美元，你怎么查；问按余额快照发奖励怎么防刷', '一个按事件对账的小服务，能报出供应量与账本的差额（<a href="#m01-8">M01.8</a>）'],
  ],
  lv: ['ERC-20 细节、AccessControl、Pausable、可升级代理、白名单转账，能写出铸造和赎回的完整测试；国内 RWA 团队（Anchored Finance）要 3 年以上生产级 Solidity。', '多考把监管规则写成合约、多链发行和供应量控制、权限与密钥治理、和合规法务沟通。Nasdaq 要 8 年以上并懂市场结构；Ondo 要能当区块链项目的技术负责人。'],
  rounds: [
    ['招聘方 / 猎头初筛', '电话或视频 20–30 分钟', '做过哪些代币或发行合约、是否接触过合规需求、工作地和工作许可（不少发行方是持牌机构，有背景调查）', '只做过 DeFi 机制，对权限、冻结、审计流程完全没概念'],
    ['技术面：Solidity 编码', '共享编辑器或 Foundry 60 分钟', '手写一个带角色、额度、暂停、黑名单的代币，或给现有代币加一条转账限制；要写失败用例', '权限检查漏一个入口（例如 transferFrom 没查黑名单）；只测正常路径'],
    ['系统设计：发行与合规', '60–90 分钟', '铸造赎回流程、冻结与强制转移、多链发行的供应量控制、登记日分红', '设计里管理员是一个 EOA；说不出权限被滥用或私钥泄露时损失上限'],
    ['升级与运维深挖', '45–60 分钟', '代理选型、存储布局、一次升级从提案到执行的流程、部署后检查、供应量对账', '升级流程里没有时间锁、没有布局校验；对账只比总数不追到单笔'],
    ['合规 / 法务或业务方面谈', '30–45 分钟', '你怎么把一条监管要求翻译成合约规则，遇到“合规要的”和“技术上安全的”冲突怎么沟通', '把合规当成别人的事；答应做技术上做不到的承诺'],
  ],
  roundsNote: '<p>发行方多是持牌机构或大公司的业务线（如 Paxos、Coinbase、Nasdaq），流程比 DeFi 团队正式，常有背景调查，部分岗位会让合规或业务负责人参加一轮。各公司的具体题目没有可靠公开来源，下面写的是职位要求和公开面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'ERC-20 与授权、稳定币类型和发行流程；读一遍 USDC 的 FiatToken 合约，画出角色关系', ['m02-5', 'm05-1']],
      ['第 3–5 天', '写本页实操题的稳定币合约：额度、暂停、黑名单，给每个入口写失败用例', ['m02-3', 'm02-4']],
      ['第 6–7 天', '许可型代币：ERC-3643 的身份注册表、合规模块、冻结与强制转移；登记日分红的两种做法', ['m14-4', 'm12-2']],
      ['第 8–10 天', '代理与升级：UUPS、Beacon 选型；V1 → V2 存储布局校验和 fork 升级演练；多签 + 时间锁', ['m02-11', 'm08-4', 'm05-7']],
      ['第 11–12 天', '多链：部署脚本、CREATE2 同址、跨链 burn-and-mint；按事件做一次供应量对账', ['m16-4', 'm06-13', 'm01-8']],
      ['第 13–14 天', '按本页 11 题和模拟面试自问自答，准备一个“把监管要求写进合约”的例子', ['m12-1']],
    ],
    w4: [
      ['第 1 周', 'Solidity 基础与安全：权限、错误处理、ERC-20 细节、常见漏洞', ['m02-2', 'm02-3', 'm02-5', 'm02-8']],
      ['第 2 周', '稳定币与 RWA 业务：发行、赎回、储备、许可型代币；合规基本概念', ['m05-1', 'm14-4', 'm12-1', 'm12-2']],
      ['第 3 周', '工程：Foundry 测试、代理升级、多签与时间锁、部署脚本与部署后检查', ['m02-4', 'm02-11', 'm08-4', 'm16-4']],
      ['第 4 周（前半）', '多链与对账：跨链发行模型、按事件对账、重组处理', ['m06-12', 'm06-13', 'm01-8']],
      ['第 4 周（后半）', '整理作品：稳定币合约 + 升级演练 + 对账脚本，按本页 11 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    { sub: '代币与权限', q: '稳定币合约要有哪些角色？为什么不能一个 owner 管所有事？用 OpenZeppelin AccessControl 时要注意什么？', lv: '初', type: '八股',
      pts: ['按职责拆角色：铸造（minter）、给 minter 配额度（如 USDC 的 masterMinter）、暂停（pauser）、黑名单（blacklister）、升级和任命角色（owner / admin）。一个私钥被盗，损失只限于它那一项权限。', '不同角色的操作频率和安全要求不同：铸造每天发生，用受控的热钥匙加额度上限；任命角色和升级很少发生，用多签加时间锁；暂停要快，交给值班的守护者多签。', 'AccessControl 里每个角色有自己的管理角色，默认都是 <code>DEFAULT_ADMIN_ROLE</code>，它能给任何人授予任何角色，等于超级管理员，要交给多签；OpenZeppelin 提供 AccessControlDefaultAdminRules，给这个角色的转移加两步确认和延迟。', '撤销要及时：员工离职、钥匙轮换后检查链上的角色成员是否真的被撤掉（AccessControlEnumerable 或按事件统计）。', '每次授予、撤销角色都发事件，接监控。'],
      fu: ['minter 的私钥被盗，攻击者最多能铸多少？你怎么让这个数字尽量小？'],
      trap: '所有管理函数都用一个 <code>onlyOwner</code>，owner 还是部署者的个人地址。', ref: ['m02-3', 'm05-1'] },
    { sub: '代币与权限', q: '稳定币的暂停和黑名单分别该挡住哪些入口？transfer、transferFrom、approve、mint、burn 各要不要检查？', lv: '初', type: '八股',
      pts: ['暂停是全局开关：转账、授权、铸造、销毁一般都停，用于合约出漏洞或密钥事件时止损。', '黑名单是针对地址：被列入的地址既不能发出也不能收到代币。transfer 查发送方和接收方；transferFrom 还要查调用者（被授权的 spender），否则黑名单地址可以通过别人的授权把钱转走。', 'approve 也要查双方，避免黑名单地址先拿到授权、解禁瞬间转走；mint 查 minter 和接收方；burn 查调用者。', '最容易漏的是“新加的入口”：permit、批量转账、跨链 burn/mint 函数。每加一个会改余额的函数，都要对照这张表补检查和测试。', '被冻结的余额仍计入 totalSupply，对账时要单独列出。'],
      fu: ['USDT 有一个销毁黑名单地址余额的函数（destroyBlackFunds），这样做对供应量和对账有什么影响？'],
      trap: 'transferFrom 只检查 from 和 to，漏了 msg.sender。', ref: ['m05-1', 'm02-5'] },
    { sub: '代币与权限', q: '设计一个法币稳定币的铸造和赎回流程：谁能铸、额度怎么控、铸币私钥丢了怎么办？', lv: '高', type: '系统设计',
      pts: ['铸造两步走：链下先确认法币到账、完成 KYC 和制裁筛查，生成一张带唯一编号的铸造单；签名服务再用 minter 钥匙在链上铸给客户地址，事件里能对应到这张单。', '合约层的额度：masterMinter 给每个 minter 配一个剩余额度，铸一笔扣一笔，用完要重新配置。额度就是 minter 钥匙被盗时的损失上限，所以按日常需求配，不要配成无限。', '分级：大额铸造需要多签审批或拆给专门的 minter；单笔和每日上限在签名服务里再控一层。', '赎回：客户把代币转到发行方的赎回地址，后台确认到账后付法币，再由 minter 销毁；或者合约提供赎回函数直接销毁并发事件，后台按事件付款。两种都要让“销毁”和“付款”一一对应、可对账。', '钥匙丢失或被盗：masterMinter 立刻移除该 minter（额度清零），必要时暂停；按事件找出被盗后铸出的代币，评估是否冻结相关地址；新钥匙重新配额度。全程有演练过的预案和负责人。'],
      fu: ['后台铸造单已经标记“完成”，链上交易却一直没确认，怎么办？', '客户转错了链，把代币转到了发行方在另一条链上的赎回地址，怎么处理？'],
      trap: '让 owner 直接调用 mint，没有额度；或者把“储备确认”写在合约里靠一个链下预言机推数，出了错没人能拦。', ref: ['m05-1', 'm08-9'] },
    { sub: '代币与权限', q: '监管要求能冻结某个地址，并把资产强制转回。你在合约里怎么实现？怎么防止这项权限被滥用？', lv: '高', type: '系统设计',
      pts: ['冻结：地址级冻结（不能收也不能发），以及部分冻结（只冻结某个数量，其余可用）。ERC-3643 分别提供 <code>setAddressFrozen</code> 和 <code>freezePartialTokens</code>。', '强制转移：由专门角色调用（ERC-3643 叫 <code>forcedTransfer</code>），绕过发送方的签名，但接收方仍要通过身份校验；用户丢失钱包时还有 <code>recoveryAddress</code> 把余额迁到新地址。', '防滥用一：权限拆开，冻结可以快（守护者多签），强制转移要慢且严格（更高门槛的多签，必要时加时间锁）；目标地址限定为已验证地址或发行方控制的托管地址。', '防滥用二：每次操作发事件，事件里带链下工单或法律文书编号的哈希，审计时能从链上一笔对到一份文件；链下保留审批记录。', '对用户透明：在发行文件和合约文档里写清哪些情况下会冻结和强制转移。这类权限在公链上任何人都能看到，信任来自“规则清楚、有记录”，而不是“没有这项权限”。'],
      fu: ['强制转移要不要加时间锁？法院命令要求当天执行怎么办？', '无许可的 DeFi 池子里持有你的代币，你冻结了这个池子地址，会发生什么？'],
      trap: '只写一个 owner 能调的 <code>forceTransfer(from, to, amount)</code>，没有角色拆分、没有事件、目标地址不受限。', ref: ['m14-4', 'm12-2'] },
    { sub: '合规代币标准', q: 'ERC-3643 和“ERC-20 加一个白名单 mapping”有什么区别？', lv: '中', type: '八股',
      pts: ['ERC-20 加白名单：资格写死在代币里，一个 mapping 只能表达“能不能持有”，换规则要升级代币；每个代币各管一份名单。', 'ERC-3643（T-REX）把资格和规则拆成独立合约：身份注册表（Identity Registry）回答“这个地址对应的投资者是否已验证”（<code>isVerified</code>），合规合约回答“这笔转账是否符合全局规则”（<code>canTransfer</code>，如持有人数量上限、地区限制）。', '身份用链上身份合约和可信签发方的声明（claim）表示，同一个投资者的身份可以被多个代币复用；KYC 过期或被撤销时，所有代币一起生效。', '标准里还规定了冻结、部分冻结、强制转移、钱包恢复和暂停这些发行方操作。', '代价：合约多、每次转账多几次外部调用，Gas 更高；规则合约写错会锁死所有转账，所以合规模块也要测试和审计。ERC-1400 是另一套证券型代币标准族（分区、文档、控制者操作），了解即可。'],
      fu: ['一个投资者有 3 个钱包地址，持有人数量上限按地址算还是按身份算？'],
      trap: '说“3643 就是带白名单的 ERC-20”，说不出身份注册表和合规合约的分工。', ref: ['m14-4', 'm12-2'] },
    { sub: '合规代币标准', q: '代币化基金要按登记日给持有人分红。持有人在登记日之后转走了代币，合约怎么处理？', lv: '中', type: '八股',
      pts: ['规则：分红归登记日当时的持有人，之后转让不影响这一期分红；之后才买入的人这一期没有。', '做法一，链上检查点：每次余额变化时记录（区块号或时间戳，余额）检查点，分红合约按登记日查历史余额 <code>balanceAt(recordDate)</code>。OpenZeppelin v5 已移除 ERC20Snapshot，可以用它的 Checkpoints 库自己实现；代价是每次转账多写存储。', '做法二，链下快照 + Merkle：登记日后按事件算出每个地址的余额和应得分红，发布 Merkle 根，持有人自己领取；转账便宜，但要公开计算方法让人核对。', '边界：代币放在 DeFi 池子或托管地址里时，分红会记在合约地址上，需要和对方约定怎么转给最终持有人；被冻结的地址是否有分红按发行文件；过期未领的分红怎么回收要写清。', '分红资产本身（稳定币）也要对账：发出总额 = 每份分红 × 登记日总份额（减去排除地址）。'],
      fu: ['拆股（1 拆 2）在链上怎么做：重新铸造，还是改一个乘数？各有什么坑？'],
      trap: '分红时按“当前余额”发，登记日后买入的人也能领，卖出的人反而领不到。', ref: ['m14-4', 'm05-6'] },
    { sub: '升级与部署', q: '发行方要给 50 只代币化基金各部署一个代币合约，以后要能统一修漏洞，也可能给某一只单独加功能。代理模式怎么选？', lv: '中', type: '八股',
      pts: ['Beacon：50 个代理共用一个信标，升级信标一次，所有基金代币同时换实现，适合“统一修漏洞”。', '要给某一只单独加功能：把它指向另一个信标，或者一开始就让每只基金用独立的 UUPS 代理（逐个升级，操作多但互不影响）。可以按产品线分几个信标折中。', 'UUPS：升级函数写在实现合约里，代理更省 Gas；新版本忘了继承 UUPSUpgradeable 或去掉了 <code>_authorizeUpgrade</code> 的权限检查，就再也升级不了或谁都能升级。Transparent 的管理员不能调用业务函数，每次调用多一次判断。', 'EIP-1167 最小代理便宜但不可升级，不适合需要修漏洞的发行合约；Diamond 审计难度高，发行合约很少需要。', '存储：EIP-1967 规定实现地址、管理员、信标地址的固定槽；ERC-7201 命名空间存储让升级时更不容易撞槽。'],
      fu: ['信标的升级权限被盗，影响面有多大？怎么限制？'],
      trap: '为了省部署费用全部用 EIP-1167，等发现漏洞时只能重新发币、让所有持有人迁移。', ref: ['m02-11'] },
    { sub: '升级与部署', q: '给已上线的 UUPS 代币化基金合约写 V2：新增一个“赎回锁定期”字段和对应初始化。写出关键代码，并说清怎么验证升级是安全的。', lv: '中', type: '手写代码',
      pts: ['存储布局只能追加：不删、不改类型、不调整已有变量的顺序；继承顺序也不能变。OpenZeppelin v5 用 ERC-7201 命名空间存储，新字段加在命名空间结构体末尾；老式写法要从 <code>__gap</code> 里扣掉对应槽数。', '初始化用 <code>function initializeV2(uint64 lockup) external reinitializer(2)</code>，通过 <code>upgradeToAndCall(newImpl, abi.encodeCall(FundTokenV2.initializeV2, (lockup)))</code> 在同一笔交易里完成，避免中间状态被抢先调用。', '实现合约的构造函数里调用 <code>_disableInitializers()</code>；V2 仍要继承 UUPSUpgradeable 并保留 <code>_authorizeUpgrade</code> 的权限检查。', '验证：用升级校验工具（如 openzeppelin-foundry-upgrades 的 <code>validateUpgrade</code>）或 <code>forge inspect</code> 对比两版布局；在主网 fork 上执行真实升级交易，检查持有人余额、totalSupply、白名单、角色、暂停状态都不变。', '流程：新实现部署并验证源码 → 多签提交到时间锁 → 等待期内公开并请审计方复核 → 执行后跑部署后检查。锁定期这类影响赎回权利的改动，还要先过合规和法务。'],
      fu: ['升级后发现问题，能“回滚到 V1”吗？（可以把实现指回 V1，但 V2 期间写入的数据不会自动撤销。）', 'immutable 变量放在实现合约里，升级后会怎样？'],
      trap: '把新变量插在已有变量中间，或者在 V2 里用构造函数初始化状态。构造函数写的是实现合约自己的存储，代理看不到。', ref: ['m02-11', 'm16-4'] },
    { sub: '升级与部署', q: '设计这个代币在 5 条 EVM 链上的发布流程：地址最好一致，上线后权限归多签和时间锁。', lv: '高', type: '系统设计',
      pts: ['部署脚本化：用 <code>forge script</code> 写完整部署（构造参数、初始化、角色授予），先在 anvil 和主网 fork 上跑通，再测试网，最后主网 <code>--broadcast --verify</code>；地址、交易哈希、编译参数提交进仓库。', '多链同址：通过同一个 CREATE2 工厂部署，salt 和 initcode 完全一致。initcode 包含构造参数和编译设置（版本、optimizer、EVM 版本），任一不同地址就不同；链相关参数改用初始化函数传入。较老的链不支持新操作码时只能单独编译，地址也会不同。', '防抢跑：代理创建时就带上初始化 calldata，一笔交易完成部署 + 初始化；部署者 EOA 只在部署期间持有权限，脚本最后一步把各角色转给对应的多签，再由多签通过时间锁管理。', '部署后检查：独立脚本从各链读出 owner、各角色成员、minter 额度、暂停状态、实现地址，与配置文件逐项比对；部署者 EOA 不再持有任何角色。', '上线：新链初期 minter 额度设小，监控各链供应量、角色变更、大额铸造事件。'],
      fu: ['5 条链的多签签名人是同一批人吗？某条链上的多签合约版本不一样怎么办？'],
      trap: '在每条链上手工部署、手动调用初始化，部署完 owner 还是个人 EOA。', ref: ['m16-4', 'm02-11', 'm08-4'] },
    { sub: '多链与对账', q: '同一个稳定币要发到 5 条链上，怎么保证总供应量不超发？用跨链桥还是各链独立铸造，取舍是什么？', lv: '高', type: '系统设计',
      pts: ['目标是一个不变量：各链 totalSupply 之和（加上跨链途中的金额）≤ 储备。', '方案一，单链发行 + 锁定铸造桥：其他链上是桥铸的包装代币。发行方不控制包装代币，桥被攻破时包装代币可能变成无储备支撑，历史上多次出事。', '方案二，各链原生发行：发行方在每条链上都有 minter，按储备给每条链分配额度，额度之和 ≤ 储备。用户跨链时先在 A 链销毁、后台确认后在 B 链铸造。', '方案三，burn-and-mint 跨链协议：如 Circle 的 CCTP，在源链销毁，拿到证明后在目标链铸造。安全依赖证明方，但不产生包装代币。', '对账：按同一时刻（各链取各自的区块高度）汇总供应量，跨链在途单独列一项（已销毁、未铸造）；每条链的铸造额度、销毁事件都要能对到后台单据。'],
      fu: ['A 链已销毁，B 链铸造的交易一直失败，用户的钱在哪？怎么让它不丢？'],
      trap: '只说“用某某跨链桥”，不说清总供应量的不变量、谁能在每条链上铸造，以及在途金额怎么记。', ref: ['m06-12', 'm06-13', 'm05-1'] },
    { sub: '多链与对账', q: '每日对账报警：链上供应量合计比储备账本多 1,000 美元。你怎么查？', lv: '中', type: '场景排障',
      pts: ['先确认口径：各链取的是不是同一截止时刻；账本是否包含在途的跨链和待处理的赎回；有没有漏一条链或多算了测试网。', '再按单据对：把截止时刻前所有 Mint 和 Burn 事件按铸造单号、赎回单号和账本逐笔匹配，找出链上有、账本没有的那几笔（或反过来）。', '常见原因：铸造交易上链了但后台以为失败又补铸了一笔；赎回已付法币但销毁交易卡住；跨链销毁后目标链铸造完成，但源链的销毁记在了第二天；重组让某笔事件被重复记录或遗漏；精度换算错误（6 位和 18 位小数）。', '多出来的如果是真的超发：先暂停相关 minter，查清是哪把钥匙、哪个流程，再决定销毁多出的部分或补储备；这是要上报的事件。', '防复发：铸造前查单号是否已上链（合约里记录已用单号，或后台按事件幂等），对账按事件逐笔而不是只比总数，差额阈值告警。'],
      fu: ['如果差额是 −1,000（链上比账本少），可能是什么原因？'],
      trap: '只比总数、看不出是哪一笔；或者把差额记成“精度误差”不追。1,000 美元已经不可能是取整误差。', ref: ['m01-8', 'm05-1'] },
  ],
  hands: [
    { t: '手写：带额度、暂停和黑名单的稳定币合约 + 单元测试', time: '45 分钟',
      prompt: '<p>实现一个 6 位小数的法币稳定币（不依赖外部库）。要求：</p><ul><li>角色分开：owner 只能任命 masterMinter、pauser、blacklister；masterMinter 给 minter 配额度，自己不能铸。</li><li>每个 minter 有剩余可铸额度，铸一笔扣一笔，超额 revert。</li><li>赎回：minter 只能销毁自己地址上的代币。</li><li>暂停时转账、授权、铸造、销毁都停；黑名单地址不能发出、不能收到，也不能作为 spender 调用 transferFrom。</li><li>写 3 个 Foundry 测试：额度限制、黑名单双向生效、暂停与恢复。</li></ul><p>下面的参考解已在 Foundry 1.5（solc 0.8.33）下编译并通过测试。</p>',
      ans: () => `<p>思路：先列出所有会改余额或授权的入口（transfer、transferFrom、approve、mint、burn），对每个入口决定要查哪些地址，再写代码。角色检查都用自定义错误，测试里可以精确断言是哪种失败。</p>${code('solidity', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Stablecoin {
    string public constant name = "Example USD";
    string public constant symbol = "EUSD";
    uint8 public constant decimals = 6;

    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    address public owner;        // 只负责任命下面三个角色，生产上是多签 + 时间锁
    address public masterMinter; // 只负责给 minter 配额度，自己不能铸
    address public pauser;
    address public blacklister;
    bool public paused;

    mapping(address => bool) public isMinter;
    mapping(address => uint256) public minterAllowance; // 剩余可铸额度
    mapping(address => bool) public blacklisted;

    error NotOwner();
    error NotMasterMinter();
    error NotMinter();
    error NotPauser();
    error NotBlacklister();
    error IsPaused();
    error Blacklisted(address account);
    error ZeroInput();
    error MintAllowanceExceeded();
    error InsufficientAllowance();

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event MinterConfigured(address indexed minter, uint256 allowance);
    event MinterRemoved(address indexed minter);
    event Mint(address indexed minter, address indexed to, uint256 amount);
    event Burn(address indexed minter, uint256 amount);
    event PausedSet(bool paused);
    event BlacklistSet(address indexed account, bool blacklisted);
    event RolesUpdated(address masterMinter, address pauser, address blacklister);

    constructor(address _owner, address _masterMinter, address _pauser, address _blacklister) {
        owner = _owner;
        _setRoles(_masterMinter, _pauser, _blacklister);
    }

    modifier whenNotPaused() {
        if (paused) revert IsPaused();
        _;
    }

    modifier notBlacklisted(address a) {
        if (blacklisted[a]) revert Blacklisted(a);
        _;
    }

    // ---------- ERC-20 ----------
    function transfer(address to, uint256 amount)
        external whenNotPaused notBlacklisted(msg.sender) notBlacklisted(to) returns (bool)
    {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount)
        external whenNotPaused notBlacklisted(msg.sender) notBlacklisted(spender) returns (bool)
    {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount)
        external whenNotPaused notBlacklisted(msg.sender) notBlacklisted(from) notBlacklisted(to) returns (bool)
    {
        uint256 a = allowance[from][msg.sender];
        if (a != type(uint256).max) {
            if (a < amount) revert InsufficientAllowance();
            allowance[from][msg.sender] = a - amount;
        }
        _transfer(from, to, amount);
        return true;
    }

    function _transfer(address from, address to, uint256 amount) private {
        if (to == address(0)) revert ZeroInput();
        balanceOf[from] -= amount; // 余额不足时下溢 revert
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }

    // ---------- 铸造与赎回 ----------
    function configureMinter(address minter, uint256 amount) external {
        if (msg.sender != masterMinter) revert NotMasterMinter();
        isMinter[minter] = true;
        minterAllowance[minter] = amount; // 覆盖而不是累加，额度一目了然
        emit MinterConfigured(minter, amount);
    }

    function removeMinter(address minter) external {
        if (msg.sender != masterMinter) revert NotMasterMinter();
        isMinter[minter] = false;
        minterAllowance[minter] = 0;
        emit MinterRemoved(minter);
    }

    function mint(address to, uint256 amount)
        external whenNotPaused notBlacklisted(msg.sender) notBlacklisted(to)
    {
        if (!isMinter[msg.sender]) revert NotMinter();
        if (to == address(0) || amount == 0) revert ZeroInput();
        uint256 left = minterAllowance[msg.sender];
        if (amount > left) revert MintAllowanceExceeded();
        minterAllowance[msg.sender] = left - amount; // 额度用掉就没了，要 masterMinter 重新配
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Mint(msg.sender, to, amount);
        emit Transfer(address(0), to, amount);
    }

    // 赎回：用户先把币转到发行方的赎回地址（一个 minter），后台付完法币后由它销毁
    function burn(uint256 amount) external whenNotPaused notBlacklisted(msg.sender) {
        if (!isMinter[msg.sender]) revert NotMinter();
        if (amount == 0) revert ZeroInput();
        balanceOf[msg.sender] -= amount;
        totalSupply -= amount;
        emit Burn(msg.sender, amount);
        emit Transfer(msg.sender, address(0), amount);
    }

    // ---------- 管理 ----------
    function setPaused(bool p) external {
        if (msg.sender != pauser) revert NotPauser();
        paused = p;
        emit PausedSet(p);
    }

    function setBlacklisted(address a, bool b) external {
        if (msg.sender != blacklister) revert NotBlacklister();
        blacklisted[a] = b;
        emit BlacklistSet(a, b);
    }

    function setRoles(address mm, address p, address bl) external {
        if (msg.sender != owner) revert NotOwner();
        _setRoles(mm, p, bl);
    }

    function _setRoles(address mm, address p, address bl) private {
        if (mm == address(0) || p == address(0) || bl == address(0)) revert ZeroInput();
        masterMinter = mm;
        pauser = p;
        blacklister = bl;
        emit RolesUpdated(mm, p, bl);
    }
}
`)}<p>测试：</p>${code('solidity', `
contract StablecoinTest is Test {
    Stablecoin usd;
    address owner = makeAddr("owner");
    address mm = makeAddr("masterMinter");
    address pauser = makeAddr("pauser");
    address bl = makeAddr("blacklister");
    address minter = makeAddr("minter");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function setUp() public {
        usd = new Stablecoin(owner, mm, pauser, bl);
        vm.prank(mm);
        usd.configureMinter(minter, 1_000e6);
    }

    function test_MintIsCappedByAllowance() public {
        vm.prank(minter);
        usd.mint(alice, 600e6);
        assertEq(usd.minterAllowance(minter), 400e6);
        vm.prank(minter);
        vm.expectRevert(Stablecoin.MintAllowanceExceeded.selector);
        usd.mint(alice, 400e6 + 1);
        vm.prank(mm); // masterMinter 自己不能铸
        vm.expectRevert(Stablecoin.NotMinter.selector);
        usd.mint(mm, 1);
    }

    function test_BlacklistBlocksSendAndReceive() public {
        vm.prank(minter);
        usd.mint(alice, 100e6);
        vm.prank(bl);
        usd.setBlacklisted(bob, true);
        vm.prank(alice);
        vm.expectRevert(abi.encodeWithSelector(Stablecoin.Blacklisted.selector, bob));
        usd.transfer(bob, 1e6);
        vm.prank(bl);
        usd.setBlacklisted(alice, true);
        vm.prank(minter);
        vm.expectRevert(abi.encodeWithSelector(Stablecoin.Blacklisted.selector, alice));
        usd.mint(alice, 1e6);
    }

    function test_PauseStopsTransfersAndMint() public {
        vm.prank(minter);
        usd.mint(alice, 100e6);
        vm.prank(pauser);
        usd.setPaused(true);
        vm.prank(alice);
        vm.expectRevert(Stablecoin.IsPaused.selector);
        usd.transfer(bob, 1e6);
        vm.prank(pauser);
        usd.setPaused(false);
        vm.prank(alice);
        usd.transfer(bob, 1e6);
        assertEq(usd.balanceOf(bob), 1e6);
    }
}
`)}<p>能继续讲的点（面试时主动说出来加分）：</p><ul><li>这是不可升级的简化版。生产上会放在代理后面，owner 是多签加时间锁，pauser 是值班守护者多签。</li><li>没有 permit、强制转移、救援函数；每加一个改余额的入口，都要对照黑名单和暂停的检查表补测试。</li><li><code>configureMinter</code> 是覆盖额度而不是累加，避免重复调用时额度翻倍。</li><li>还应补一条不变量测试：totalSupply 等于所有地址余额之和，且累计铸造 − 累计销毁 = totalSupply。</li></ul>`,
      rubric: ['角色分离正确：owner、masterMinter、minter、pauser、blacklister 各管一件事，masterMinter 不能自己铸。', '额度逐笔扣减，超额 revert；额度就是 minter 钥匙被盗时的损失上限，能说出这一点。', '黑名单检查覆盖 transfer、transferFrom（含 msg.sender）、approve、mint、burn。', '暂停覆盖所有改余额的入口；有事件。', '测试覆盖失败路径并精确断言错误类型；能说出生产版还缺什么。'] },
  ],
  proj: {
    best: [
      ['稳定币合约：角色、额度、暂停、黑名单 + 失败用例 + 不变量测试（本篇实操题）', '你能把发行方的权限模型写对，每个入口都测过', ['m05-1', 'm02-4']],
      ['许可型代币原型：身份注册表 + 转账规则 + 冻结与强制转移 + 登记日分红', '你懂 RWA 的合规需求，能把规则写进合约', ['m14-4', 'm12-2']],
      ['多链发行演练：两条测试网同址部署、权限移交多签、部署后检查脚本、跨链在途的供应量对账脚本', '你能安全地把一个代币发到多条链，并对得上账', ['m16-4', 'm01-8', 'm08-4']],
    ],
    resume: '<ul><li>用 Solidity + Foundry 实现带角色分离、minter 额度、暂停和黑名单的稳定币合约；27 个单元测试覆盖每个入口的失败路径，2 条不变量（供应量等于余额之和、累计铸造 − 销毁 = 供应量）在 256 轮 × 500 次调用下通过（数字以你自己的项目为准）。</li><li>编写多链部署脚本与部署后检查：在 Sepolia 和 Base Sepolia 同址部署，自动比对各角色成员和额度；写对账脚本按 Mint / Burn 事件逐笔匹配铸造单，能报出跨链在途金额。</li></ul>',
    avoid: [
      '作品里管理员是一个 EOA、所有函数都是 onlyOwner，说明没有发行方的权限思维。',
      '写“熟悉 ERC-3643”却说不出身份注册表和合规合约的分工。',
      '只写合约，不提对账；发行方最在意的是链上供应量和储备对得上。',
      '把公司内部的发行流程、合作银行或客户名写进简历和公开仓库。',
    ]
  },
  mock: { scene: '系统设计面 · 60 分钟 · 稳定币发行方（合约组）', turns: [
    ['面', '我们要发一个美元稳定币。你先说说合约里有哪些角色。'],
    ['差', '一个 owner 就够了，铸造、暂停、黑名单都由 owner 来做，owner 用多签。', '多签解决了单钥匙问题，但所有权限捆在一起：日常铸造要走升级级别的多签，太慢；而且任何一次多签被攻破，全部权限都丢。'],
    ['好', '按职责拆：minter 日常铸造，每个 minter 有额度；masterMinter 只负责配额度；pauser 由值班守护者多签持有，要快；blacklister 按合规工单操作；owner 只负责任命这些角色和升级，用高门槛多签加时间锁。这样任何一把钥匙出事，损失都有上限。', '按操作频率和风险拆角色，并说出了损失上限的思路。'],
    ['面', '假设一个 minter 的私钥被盗了，会怎样？'],
    ['好', '攻击者最多铸出它的剩余额度。我们按日常需求配额度，所以这个数字是可控的。发现后 masterMinter 立刻移除这个 minter；按事件找出被盗后铸出的代币，如果还在攻击者控制的地址上，由 blacklister 冻结；必要时全局暂停。然后复盘钥匙是怎么泄露的。', '先说损失上限，再按顺序处置，答得具体。'],
    ['面', '合规要求能把被盗资金从攻击者地址强制转回受害人，你同意吗？'],
    ['差', '可以，加一个 owner 能调用的 forceTransfer 就行。', '没有考虑这项权限本身的风险：谁能调、转到哪、有没有记录。'],
    ['好', '技术上可以做，但我会把它当最高风险的权限处理：单独的角色、高门槛多签，目标地址只能是已验证地址或发行方托管地址，每次调用的事件里带工单或法律文书编号的哈希。同时要在发行文件里写清楚什么情况下会用。是否加时间锁要和法务商量，法院命令可能要求很快执行。', '同意需求但设好护栏，还知道哪些点要和法务一起定。'],
    ['面', '我们打算上 5 条链。怎么保证总量不超发？'],
    ['好', '我会定一个不变量：各链供应量加上跨链在途，不超过储备。每条链有自己的 minter 和额度，额度之和不超过储备；跨链用先销毁再铸造，在途金额单独记账。每天按同一截止时刻汇总各链供应量，按 Mint 和 Burn 事件逐笔对到后台单据，差额超过阈值就告警。', '把超发问题落到了一个可监控的不变量和对账流程上。'],
    ['面', '对账发现链上比账本多了 1,000 美元，你第一步做什么？'],
    ['差', '可能是精度误差，先记下来，下个月一起看。', '1,000 美元不可能是取整误差；超发要马上查。'],
    ['好', '先确认口径：截止时刻是否一致、有没有漏算在途和待赎回。口径没问题就按单号逐笔匹配 Mint 事件和铸造单，找出链上有、账本没有的那笔。最常见的是铸造交易其实成功了，后台以为失败又补了一笔。查清后决定销毁多出部分，并把铸造改成按单号幂等。', '先排除口径问题再逐笔追，最后从流程上修。'],
  ] },
  ask: [
    '铸造和赎回的签名服务由谁负责？合约组要不要维护它？——判断岗位范围。',
    '各个管理角色现在由谁持有？多签门槛和时间锁是多少？——看权限治理是否成熟。',
    '冻结和强制转移每年大概用几次？审批流程是什么？——了解合规操作的真实频率。',
    '现在发在几条链上？跨链用的是哪种模型？——看多链工作的比重。',
    '合约改动的审计和合规评审要多久？——看上线节奏。',
  ],
  red: [
    '项目说自己是稳定币或 RWA，却说不清储备在哪、谁做审计或鉴证报告、发行主体在哪个法域：业务本身可能不合规。',
    '要求你把管理员设成创始人个人地址，或者“先上线、权限以后再改”。',
    '面试中让你克隆仓库在本机运行脚本，或连接钱包签名“验证身份”：常见诈骗手法。',
    '只用加密货币发薪、无法签合同，同时又自称持牌机构。',
  ],
  check: [
    '能在 45 分钟内写出本页实操题的稳定币合约，并通过 3 个测试。',
    '能画出稳定币的角色关系图，说出每个角色的钥匙被盗时的损失上限。',
    '能列出暂停和黑名单该覆盖的所有入口，包括 transferFrom 的调用者。',
    '能讲完铸造两步走和赎回流程，说清铸造单和链上事件怎么对应。',
    '能说出 ERC-3643 里身份注册表和合规合约的分工，以及冻结、强制转移的防滥用设计。',
    '能讲清登记日分红的两种做法和边界情况。',
    '能写出 UUPS V2 的升级代码，说出存储布局规则和 reinitializer 的作用。',
    '能说出多链发行的总供应量不变量，以及跨链在途怎么记账。',
    '对账出现差额时，能说出从口径到逐笔匹配的排查顺序。',
  ],
  sources: [
    ['Ondo Finance：Blockchain Engineer', 'https://job-boards.greenhouse.io/ondofinance/jobs/4521614009'],
    ['Nasdaq：RWA Principal Protocol Engineer', 'https://web3.career/rwa-principal-protocol-engineer-nasdaq/153080'],
    ['ERC-3643：T-REX 许可型代币标准', 'https://eips.ethereum.org/EIPS/eip-3643'],
    ['Circle：stablecoin-evm（USDC 的 FiatToken 合约与角色说明）', 'https://github.com/circlefin/stablecoin-evm'],
    ['Circle：CCTP 文档（burn-and-mint 跨链）', 'https://developers.circle.com/cctp'],
    ['OpenZeppelin：Access Control 文档', 'https://docs.openzeppelin.com/contracts/5.x/access-control'],
  ]
});
})();
