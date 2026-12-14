/* ---------- M19 智能合约开发 · EVM 合约：M19.4 区块链开发工程师（合约 + 链下服务） ---------- */
(() => {
CUR = 'm19-4';
roleGuide({ id: 'm19-4', uid: 'job-hybrid-chain', role: '区块链开发工程师（合约 + 链下服务）', nav: '区块链开发工程师（合约 + 链下服务）', title: 'M19.4 区块链开发工程师（合约 + 链下服务）：面试指导', desc: '合约调用与签名、确认数与事件同步、Relayer 防重放防篡改、Keeper 交易发送器、链上链下边界、链下撮合链上结算、revert 与多链部署排障；11 道高频题',
  alias: ['Full-Stack Blockchain Engineer', 'Protocol Engineer', 'Staff Protocol Engineer, Smart Contracts', 'Blockchain Developer', '区块链开发工程师', '合约后端工程师'],
  week: ['改合约并补测试，同时改调用它的后端接口。', '看 Relayer 和 Keeper：失败交易、Gas 钱包余额、重试队列。', '查一次链上和数据库状态不一致：是事件漏了，还是链重组回滚了。', '给前端出 ABI、类型和接口文档，配合联调。', '处理 RPC 服务商故障或切换。'],
  not: '不是纯后端：<a href="#m18-6">M18.6 DeFi 协议后端工程师（数据 API）</a>和 <a href="#m25-2">M25.2 链上数据工程师 / 链上数据开发工程师</a>一般不改合约，这个岗要对合约本身负责。也不是专职机制设计：复杂的 DeFi 机制交给 <a href="#m19-1">M19.1 DeFi 协议合约工程师</a>。GRVT 把 Smart Contract Engineer 和 Protocol Engineer 分成两个岗，后者管链上链下的整体设计，就属于这一类。Solana 上的同类岗位见 <a href="#m19-5">M19.5 Solana 程序 / 全栈工程师</a>。',
  duties: [
    ['PriorMarket：负责托管合约的设计、Solidity、测试、部署和版本迁移，同时负责链下的 Relayer、Keeper、Gas 钱包和把事件同步进 Postgres', '用户签 EIP-3009 授权，Relayer 代付 Gas 提交；Keeper 定时结算和退款；同步任务把每个事件写进数据库', '问 Relayer 提交的交易卡住了怎么办；问签名怎么绑定用户当时看到的条款', '一个“合约 + Relayer + 事件同步”的小项目（<a href="#m16-3">M16.3</a>、<a href="#m08-6">M08.6</a>）'],
    ['GRVT：Protocol Engineer 负责协议链上链下的整体设计，开发后端服务，设计数据和交易流程', '划链上链下边界：哪些状态必须上链，哪些放后端；写服务把链下撮合结果提交上链结算', '系统设计：链下撮合、链上结算的衍生品协议，数据怎么走，失败怎么恢复', '一张链上链下数据流图和失败恢复说明（<a href="#m11-10">M11.10</a>）'],
    ['Hilior、Web3 Labs：用 Solidity 开发合约，负责合约与前端、后端系统集成；熟悉 ethers.js、Web3.js', '合约改完后更新 ABI 和 TypeScript 类型；用 viem 写读写封装；联调钱包签名', '现场写一个合约和调用它的脚本；问 ethers 和 viem 的差别', '一个前后端调用合约的完整仓库（<a href="#m03-5">M03.5</a>）'],
    ['Groma：作为第一位全职区块链工程师，负责 Ethereum 和 Base 上合约的开发、部署、维护，并连接前后端；加分项含 ERC-3643、接入 Morpho 和 Uniswap', '从选链、部署到监控一个人负责；把自家代币接进 Morpho 市场或 Uniswap 池', '问你一个人怎么保证上线安全：测试、审计、多签、监控各做什么', '一份完整的上线清单和监控告警配置（<a href="#m16-4">M16.4</a>）'],
  ],
  lv: ['Solidity 基础加一门后端语言（Go、TypeScript 或 Rust）；会处理事件、确认数和重试；国内远程岗多写 3 年以上 Web3 经验。', '多考整体架构、链上链下边界、签名与密钥模型、事故恢复。Wormhole 要做过百万用户量级的分布式系统，并有 Go 或 Rust 深度经验。'],
  rounds: [
    ['招聘方 / 创始人初筛', '视频 20–45 分钟', '做过的链上链下项目、一个人能扛多少（小团队常问）、技术栈', '只写过合约或只写过后端，说不清另一半'],
    ['编码：合约 + 调用', '共享编辑器或 take-home 2–4 小时', '写一个小合约和调用它的脚本或服务；常见题是签名授权 + Relayer 提交，或事件同步', '签名不防重放；同步服务不处理重组和重复'],
    ['系统设计', '60–90 分钟', 'Relayer / Keeper 架构、事件同步、链下撮合链上结算、失败恢复', '链下状态在链上确认前就当成最终结果；没有幂等'],
    ['项目深挖 / 排障', '45–60 分钟', '一次线上事故：交易卡住、事件漏了、RPC 故障；你怎么发现、怎么修', '只有“重启解决了”，没有根因和防复发'],
    ['创始人 / 团队面', '30–45 分钟', '远程协作、值班、对安全和速度的取舍', '对 7×24 的 Keeper 和 Relayer 值班毫无准备'],
  ],
  roundsNote: '<p>这类岗位多在小团队和创业公司，常是第一个或第二个区块链工程师，面试官会刻意考“合约和后端都能扛”。take-home 往往要求一个能跑起来的小系统（合约 + 服务 + 测试），讲解时重点追问失败路径。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '合约调用：ABI、读与写、模拟、确认与错误处理；用 viem 或 go-ethereum 各写一遍', ['m03-3', 'm03-5', 'm01-7']],
      ['第 3–4 天', '签名：EIP-712、permit、EIP-3009；后端验签，签名绑定条款和 chainId', ['m03-6', 'm02-9']],
      ['第 5–7 天', '事件同步：确认数、重组回滚、幂等写入；完成本页实操题', ['m01-8', 'm01-9']],
      ['第 8–9 天', 'Relayer 与 Keeper：nonce 管理、卡单替换、Gas 钱包与监控', ['m08-6', 'm08-7', 'm04-11']],
      ['第 10–12 天', '架构：链上链下边界、链下撮合链上结算；读 Polymarket 的架构拆解', ['m11-5', 'm11-10']],
      ['第 13–14 天', '排障与上线：trace 定位 revert、多链部署、上线清单；按本页 11 题和模拟面试自问自答', ['m02-4', 'm16-4']],
    ],
    w4: [
      ['第 1 周', 'Solidity 基础与安全：调用语义、权限、签名、常见漏洞', ['m02-2', 'm02-3', 'm02-8', 'm02-9']],
      ['第 2 周', '后端读写链：JSON-RPC、go-ethereum、交易与回执、索引器工程', ['m01-4', 'm01-5', 'm01-7', 'm01-8']],
      ['第 3 周', '前后端集成与签名：wagmi/viem、SIWE、EIP-712；Relayer、Keeper、nonce 与 Gas', ['m03-5', 'm03-6', 'm08-6', 'm08-7']],
      ['第 4 周（前半）', '作品：合约 + Relayer + 事件同步的完整小项目，附失败恢复说明', ['m16-3', 'm16-4']],
      ['第 4 周（后半）', '按本页 11 题和模拟面试各过两遍，准备一次“链上链下不一致”的排障讲法', ['m16-5']],
    ]
  },
  list: [
    { sub: '合约调用与签名', q: 'msg.sender 和 tx.origin 有什么区别？经过 call 和 delegatecall 之后，msg.sender 分别是谁？', lv: '初', type: '八股',
      pts: ['msg.sender 是直接调用当前函数的地址；tx.origin 永远是发起整笔交易的 EOA。', '用 tx.origin 鉴权会被绕过：用户被诱导调用恶意合约，恶意合约再调你的合约，tx.origin 仍是用户本人。权限判断一律用 msg.sender。', 'A 用 call 调 B：在 B 里 msg.sender 是 A，B 的代码改 B 的存储。', 'A 用 delegatecall 调 B：B 的代码在 A 的存储上执行，msg.sender 和 msg.value 保持为调用 A 的那一方。代理合约就靠这一点工作。'],
      fu: ['能用 <code>extcodesize(msg.sender) == 0</code> 判断调用者是 EOA 吗？（不能：攻击合约在自己的构造函数里调用时，代码还没上链，返回 0。）'],
      trap: '用 <code>require(tx.origin == owner)</code> 做权限检查，并以为这样“更安全，能挡住合约调用”。', ref: ['m02-2', 'm02-13'] },
    { sub: '合约调用与签名', q: '后端用 viem（或 ethers、go-ethereum）调用合约：读函数和写函数在 RPC 层面有什么区别？写之前为什么要先模拟？', lv: '初', type: '八股',
      pts: ['读：<code>eth_call</code>，在某个区块的状态上执行，不产生交易、不花 Gas、不改状态；可以指定区块号，读历史状态要节点保留对应数据。', '写：构造交易（to、data、value、nonce、Gas 参数），签名后 <code>eth_sendRawTransaction</code> 广播；返回交易哈希只代表节点收下了，要等回执，并检查回执的 status。', '模拟：发送前用相同参数和 from 做一次 <code>eth_call</code>（viem 的 <code>simulateContract</code>），会 revert 的交易在签名前就能拿到 revert 原因，不浪费 Gas。', '估算 Gas（<code>eth_estimateGas</code>）也是执行一遍，失败同样会报错；估算值要加余量。', 'ABI 编码由库完成，但要保证 ABI 和链上合约版本一致：合约升级后 ABI 变了，后端还用旧 ABI，会解出错误数据或调错函数。'],
      fu: ['模拟通过了，上链后还是失败，可能是什么原因？'],
      trap: '拿到交易哈希就当成功写库。交易可能被替换、被丢弃，或者上链了但 status 为 0。', ref: ['m03-3', 'm03-5', 'm01-7'] },
    { sub: '合约调用与签名', q: '手写一个 EIP-712 签名授权函数（类似 permit）的校验部分。哪些字段缺一不可？', lv: '中', type: '手写代码',
      pts: ['域分隔符包含 name、version、chainId、verifyingContract，把签名绑定到这条链和这个合约。', '结构体哈希：<code>keccak256(abi.encode(TYPEHASH, owner, spender, value, nonces[owner]++, deadline))</code>，nonce 用后即自增。', '先检查 <code>block.timestamp &lt;= deadline</code>。', '用 OpenZeppelin 的 <code>ECDSA.recover(digest, sig)</code>，它会拒绝高 s 值和无效签名；如果直接用 ecrecover，必须检查返回值不是 address(0)，并且等于 owner。', '多个动态类型取哈希用 abi.encode，不用 encodePacked，防止边界挪动造成哈希碰撞。'],
      fu: ['签名里只放 nonce，不放 chainId 会怎样？', '后端用 viem 生成 typed data 让用户签，合约验签总是失败，你先查哪几处？（域里的 name、version、chainId、合约地址，类型字符串和字段顺序。）'],
      trap: '认为“有 nonce 就不会被重放”。没有 chainId 和 verifyingContract，签名可以拿到别的链或同代码的其他部署上用。', ref: ['m02-9', 'm03-6'] },
    { sub: '事件与同步', q: '后端什么时候可以把一笔链上交易当作“完成”？latest、safe、finalized 有什么区别？在 L2 上呢？', lv: '初', type: '八股',
      pts: ['latest：最新的块，可能被重组掉。safe：已被多数验证者投票认可的块，正常情况下落后最新块几分钟。finalized：已最终确定，以太坊 PoS 下正常约两个 epoch（64 个 slot × 12 秒 ≈ 12.8 分钟），回滚需要大量质押被罚没。', '按金额和业务选：展示类数据可以读 latest 并标“待确认”；入账、发货、结算这类不可撤销的动作，至少等 safe，大额等 finalized。', '回执要看 status：交易上链但 status 为 0 表示执行失败，事件不会出现。', 'L2：排序器给出的确认只是软确认，依赖排序器诚实；批次发布到 L1 并在 L1 最终确定后，L2 交易才和 L1 一样难以回滚。Optimistic Rollup 的提款回 L1 还要等挑战期。', '确认数配置按链分别设置，并记录在每条入库记录上，方便事后追查。'],
      fu: ['以太坊长时间不能最终确定（finality 停滞）时，你的服务该怎么办？'],
      trap: '所有链统一“等 12 个确认”。各链出块时间和最终性机制不同，照搬没有意义。', ref: ['m01-8', 'm04-5', 'm04-3'] },
    { sub: '事件与同步', q: '合约发了事件，数据库里却没有。可能是哪几步出了问题？你怎么设计才能不丢也不重？', lv: '中', type: '场景排障',
      pts: ['先确认事件真的在链上：用交易哈希查回执，看 status 和日志；交易失败了事件就不存在。再看它所在的块是否还在主链上（是否被重组）。', '查过滤条件：合约地址写成了实现合约而不是代理地址；升级后事件签名变了，topic 对不上；只订阅了旧版本的事件。', '查同步流程：游标先推进、数据后写，写库失败就永久跳过这段；<code>eth_getLogs</code> 的区块范围或结果数量超过服务商限制，被截断或报错后没有重试；负载均衡到一个落后的节点，返回了空结果。', '设计：游标和数据在同一个数据库事务里提交；按（chainId，交易哈希，logIndex）唯一键幂等写入；记录每个已处理块的哈希，用来发现重组并回滚；等足确认数再处理。', '兜底：定期对账（链上余额或计数 vs 数据库汇总），发现差异就按区块范围回填；监控“最新已处理块落后链头多少”。'],
      fu: ['只用 WebSocket 订阅新事件，断线重连期间的事件怎么补？'],
      trap: '只说“加重试”。不处理游标和数据的原子性、重组和唯一键，重试只会让数据又丢又重。', ref: ['m01-8', 'm01-9', 'm03-3'] },
    { sub: 'Relayer 与 Keeper', q: 'Relayer 替用户付 Gas 提交签名交易。怎么防重放、防 Relayer 篡改参数、防 Gas 钱包被耗光？', lv: '高', type: '系统设计',
      pts: ['防重放：签名里带 nonce（顺序 nonce，或像 EIP-3009 那样的随机 bytes32 nonce，合约记录已用）、有效期（validAfter / validBefore 或 deadline），域分隔符带 chainId 和合约地址。', '防篡改：用户签的结构体覆盖所有业务参数（金额、接收方、价格、条款哈希）；Relayer 只能原样提交，改任何一个字段验签都会失败。签名展示给用户的内容要和合约验的一致。', '防抢跑：收款类授权里，Relayer 以外的人也能拿到签名去提交；EIP-3009 的 <code>receiveWithAuthorization</code> 要求调用者就是收款方，避免别人抢先提交改变执行顺序。', '防耗光 Gas 钱包：提交前先模拟，会失败的不发；按用户和接口限频限额；只代付白名单合约和函数；用户签名有效但链上状态变了（余额被转走）导致失败，Gas 由 Relayer 承担，所以失败率高的用户要降级或要求付费。', '运营：Gas 钱包余额和每小时消耗告警；多个热钱包分担并发；私钥按热钱包标准管理，只放够用几天的 Gas。'],
      fu: ['Relayer 故意拖着不提交，等价格变了再提交，用户怎么防？（签名里放短有效期和价格保护。）'],
      trap: '认为“签名是用户的，Relayer 就安全了”。签名没覆盖的字段、有效期和失败成本，都是 Relayer 的攻击面。', ref: ['m03-6', 'm02-9', 'm08-7'] },
    { sub: 'Relayer 与 Keeper', q: 'Keeper 每分钟要发几十笔结算交易，用一个热钱包。设计交易发送器：nonce 怎么分配、卡住的交易怎么处理、怎么保证一个任务只执行一次？', lv: '高', type: '系统设计',
      pts: ['nonce：一个钱包只有一个分配者（单进程或数据库行锁），本地维护下一个 nonce，不要每次都查 <code>eth_getTransactionCount(pending)</code>，并发时会拿到同一个值。', '卡单：按 nonce 跟踪每笔交易，超时未上链就用同一个 nonce、提高费用重发（以太坊客户端一般要求 maxFeePerGas 和 maxPriorityFeePerGas 都比原交易至少高 10%）；设费用上限，超了就告警人工介入。', '空洞：某个 nonce 的交易被丢弃，后面所有交易都会卡住。发现后用这个 nonce 发一笔 0 值转给自己补上。', '幂等：每个业务任务有唯一 ID，记录它对应的所有交易哈希（替换后哈希会变）；以链上回执为准判断完成，任一哈希成功即完成；合约层面也要防重复结算（例如记录已结算的批次号）。', '失败分类：revert（业务原因，不要盲目重试，进人工队列）、未上链（替换或重发）、RPC 错误（换节点重试）；吞吐不够时用多个钱包分片，每个钱包各管各的 nonce。'],
      fu: ['服务重启时，内存里的 nonce 和在途交易丢了，怎么恢复？'],
      trap: '每次发送都查 pending nonce，再配合“失败就重试”。并发下会出现同 nonce 互相替换、或者同一任务发两次。', ref: ['m08-6', 'm08-7', 'm04-11'] },
    { sub: '架构', q: '一个功能放在合约里还是放在后端，你按什么标准判断？举一个放错的例子。', lv: '中', type: '八股',
      pts: ['必须上链的：托管资金和最终结算；需要任何人都能验证、不依赖运营方诚实的规则（比如“只有达到条件才能提款”）；用户需要在运营方失联时自己退出的路径。', '适合链下的：高频、计算量大、数据量大的（撮合、报价、排行榜）；需要隐私的（KYC 资料）；需要灵活修改的运营规则。', '中间做法：链下算、链上验。比如链下撮合后让合约验证双方签名和价格；链下算奖励分配，链上只存 Merkle 根让用户领取。', '常见放错（通用例子）：提现额度只在后端检查，合约里没有，任何人绕过后端直接调合约就能突破；或者反过来，把积分、排行榜逐笔写进合约，Gas 成本高、改规则要升级合约。', '判断时问三个问题：运营方作恶会怎样？运营方宕机用户还能不能拿回钱？这个规则多久改一次？'],
      fu: ['链下撮合、链上结算的系统里，运营方最多能作什么恶？用户怎么防？'],
      trap: '只从 Gas 成本角度判断。安全和信任边界才是第一标准。', ref: ['m11-5', 'm11-10', 'm16-2'] },
    { sub: '架构', q: '设计一个链下撮合、链上结算的交易系统：用户签名下单，后端撮合，合约结算。数据怎么走？失败怎么恢复？', lv: '高', type: '系统设计',
      pts: ['下单：用户用 EIP-712 签订单（交易对、方向、价格、数量、过期时间、salt 或 nonce），后端验签、查余额和授权后进入订单簿。', '撮合与提交：撮合引擎在链下撮合，生成成交；结算服务把成交和双方签名订单批量提交给合约。合约验签、检查订单未取消、未超额成交（记录每个订单已成交数量）、价格满足双方限价，然后转账。', '状态：链下成交在链上确认之前只是“待结算”，前端要这样展示；确认后按事件更新为已结算。按订单哈希和成交 ID 幂等，重组时回滚到待结算。', '失败：某笔成交上链时失败（用户提前转走了余额或撤销了授权），不能让整批回滚；提交前逐笔模拟，或合约里对单笔失败跳过并发事件，链下把对手单放回订单簿或通知用户。', '撤单：链下撤单只是运营方承诺，用户还可以在链上直接取消（或提高最小 nonce 一次作废所有旧订单），保证运营方不能结算用户已撤的单；运营方的权限只限于提交用户签过的订单，不能改价格和数量。'],
      fu: ['结算交易一直卡着，期间用户又下了新单，可用余额怎么算？'],
      trap: '撮合完就在数据库里改余额，当成已经成交；或者让运营方用自己的签名代替用户签名提交结算。', ref: ['m11-5', 'm11-11', 'm09-5'] },
    { sub: '部署与排障', q: '用户反馈在前端存款失败，钱包只显示 execution reverted。你作为合约工程师怎么定位原因？', lv: '中', type: '场景排障',
      pts: ['拿到交易哈希就用 <code>cast run 交易哈希</code> 看完整调用 trace，找到第一个 revert 的合约和函数；用 <code>cast decode-error</code> 或 <code>cast 4byte</code> 解出自定义错误的名字和参数。', '交易没上链（估算 Gas 就失败了）：用相同 calldata、相同 from 地址做 <code>cast call</code>，或在 fork 测试里 <code>vm.createSelectFork(rpc, 区块号)</code> 后 <code>vm.prank(用户)</code> 重放；已上链的可以用 <code>vm.rollFork(交易哈希)</code> 回到该交易之前的状态。', '常见原因清单：授权额度不够；超过 deadline；滑点保护；合约已暂停或达到存款上限；代币是转账扣费型或用户被 USDC 黑名单冻结；预言机数据过期触发检查。', '修复要分清：是用户操作问题（前端提示不够），还是合约 bug。合约 bug 先评估影响范围和资金风险，再走暂停或升级流程。', '改进：所有 revert 用带参数的自定义错误，前端用 ABI 解码出可读的原因；把这个场景加成 fork 回归测试。'],
      fu: ['为什么估算 Gas 时能过、真正上链却失败？（状态在两者之间变了，例如价格、余额、区块时间。）'],
      trap: '没有 trace 就开始改代码，或者让用户“多给点 Gas 再试试”。大多数 revert 和 Gas 无关。', ref: ['m02-4', 'm03-7'] },
    { sub: '部署与排障', q: '同一套合约在以太坊主网和两条 L2 上部署成功，但在另一条较老的 EVM 链上部署交易一直失败，报 invalid opcode。你怎么查？', lv: '中', type: '场景排障',
      pts: ['先看编译目标：Solidity 0.8.20 起默认 EVM 版本是 Shanghai，会生成 <code>PUSH0</code>；0.8.24 起可用 Cancun 的 <code>TSTORE</code>、<code>MCOPY</code>。目标链还没支持这些升级，部署或调用时就会遇到无效操作码。', '定位：<code>cast run 交易哈希</code> 或在该链的 fork 上重放部署，看失败位置的操作码；查该链文档支持到哪个 EVM 版本。', '修法：在 <code>foundry.toml</code> 里为这条链单独设置 <code>evm_version</code>（如 paris）重新编译；如果代码依赖瞬态存储等新特性，只能换实现或放弃这条链。', '后果：编译设置不同，字节码和 initcode 就不同，CREATE2 地址也会不同，多链同址的计划要提前把这一点考虑进去。', '防复发：CI 里对每条目标链跑一次 fork 部署测试；部署配置按链记录 EVM 版本。'],
      fu: ['为什么同样的源码在不同链上 Gas 消耗也可能不同？'],
      trap: '以为“EVM 兼容”就等于每条链都支持最新操作码，一路换 RPC 节点重试。', ref: ['m02-4', 'm04-5'] },
  ],
  hands: [
    { t: '手写：带重组回滚和幂等写入的事件同步服务（Go）', time: '45 分钟',
      prompt: '<p>写一个把合约事件同步进数据库的服务的核心循环。为了能在面试里测试，链和存储都用接口表示：</p><ul><li><code>Chain</code>：取链头块号、按块号取区块头（含哈希和父哈希）、按区块范围取已过滤的日志。</li><li><code>Store</code>：读游标、读已处理块的哈希、在一个事务里提交（日志 + 块哈希 + 游标）、回滚到某个块。</li><li>只处理链头之前满足确认数的块，每次最多处理 <code>Batch</code> 个块。</li><li>发现游标所在块的哈希变了，就往回找共同祖先并回滚，超过 <code>MaxReorg</code> 深度要报错停下。</li><li>读区块头和日志的过程中链变了，要能发现并重试，不能写入不一致的数据。</li><li>验收用例：同步完 0–9 块后，链从第 7 块开始换成另一条更长的分支，再同步后数据库里只剩新分支的日志，游标指向新链头。</li></ul>',
      ans: () => `<p>思路：每一步先查重组，再读一段数据，最后在一个事务里写入。块哈希既用来发现重组，也用来确认日志属于这次读到的那条链。</p>${code('go', `
package evsync

import (
	"context"
	"errors"
	"fmt"
)

type Header struct {
	Number     uint64
	Hash       string
	ParentHash string
}

type Log struct {
	BlockNumber uint64
	BlockHash   string
	TxHash      string
	Index       uint // 日志在区块里的序号（logIndex）
	Data        string
}

// Chain 是对 RPC 的最小封装；Logs 已按合约地址和事件 topic 过滤
type Chain interface {
	Head(ctx context.Context) (uint64, error)
	Header(ctx context.Context, n uint64) (Header, error)
	Logs(ctx context.Context, from, to uint64) ([]Log, error)
}

// Store 的每个方法都必须在一个数据库事务里完成
type Store interface {
	Cursor() (Header, bool)              // 已处理到的最后一个块
	BlockHash(n uint64) (string, bool)   // 已处理块的哈希，用来找分叉点
	Commit(logs []Log, hs []Header) error // 写日志（按 TxHash+Index 幂等）+ 记块哈希 + 推进游标
	Rewind(to Header) error               // 删掉块号 > to.Number 的日志和块哈希，游标退回 to
}

type Syncer struct {
	Chain         Chain
	Store         Store
	Start         uint64 // 合约部署所在块
	Confirmations uint64
	Batch         uint64
	MaxReorg      uint64
}

var ErrDeepReorg = errors.New("reorg deeper than MaxReorg: stop and page on-call")

// Step 处理一批区块；返回 true 表示已追上
func (s *Syncer) Step(ctx context.Context) (bool, error) {
	head, err := s.Chain.Head(ctx)
	if err != nil {
		return false, err
	}
	if head < s.Confirmations {
		return true, nil
	}
	target := head - s.Confirmations

	from := s.Start
	if cur, ok := s.Store.Cursor(); ok {
		// 1. 先查重组：游标所在块的哈希变了，就往回找分叉点
		h, err := s.Chain.Header(ctx, cur.Number)
		if err != nil {
			return false, err
		}
		if h.Hash != cur.Hash {
			return false, s.rewind(ctx, cur.Number)
		}
		from = cur.Number + 1
	}
	if from > target {
		return true, nil
	}
	to := min(from+s.Batch-1, target)

	// 2. 拉这一段的区块头和日志
	hs := make([]Header, 0, to-from+1)
	for n := from; n <= to; n++ {
		h, err := s.Chain.Header(ctx, n)
		if err != nil {
			return false, err
		}
		if len(hs) > 0 && h.ParentHash != hs[len(hs)-1].Hash {
			return false, fmt.Errorf("block %d: chain changed while reading, retry", n)
		}
		hs = append(hs, h)
	}
	logs, err := s.Chain.Logs(ctx, from, to)
	if err != nil {
		return false, err
	}
	// 3. 日志必须属于刚读到的那条链，否则是读的过程中发生了重组
	for _, l := range logs {
		if l.BlockNumber < from || l.BlockNumber > to || hs[l.BlockNumber-from].Hash != l.BlockHash {
			return false, fmt.Errorf("log %s:%d does not match header, retry", l.TxHash, l.Index)
		}
	}
	// 4. 日志、块哈希、游标在同一个事务里提交：要么全写，要么全不写
	return to == target, s.Store.Commit(logs, hs)
}

func (s *Syncer) rewind(ctx context.Context, n uint64) error {
	for depth := uint64(0); depth < s.MaxReorg && n > s.Start; depth++ {
		n--
		h, err := s.Chain.Header(ctx, n)
		if err != nil {
			return err
		}
		if stored, ok := s.Store.BlockHash(n); ok && stored == h.Hash {
			return s.Store.Rewind(h) // 找到共同祖先
		}
	}
	return ErrDeepReorg
}
`)}
<p>这段代码和一个内存版 Store、一个可以“换分支”的假链一起，已用 Go 1.22 以上运行验收用例通过（同步 0–9 块后从第 7 块分叉，最终只剩新分支的 12 条日志，游标为 b-11）。</p>
<p>能继续讲的点：</p><ul><li>生产版的 Store 用 Postgres：日志表以（chain_id，tx_hash，log_index）为唯一键，用 <code>ON CONFLICT DO NOTHING</code> 或覆盖；块哈希表只保留最近 <code>MaxReorg</code> 个块。</li><li>逐块取区块头开销大。可以只在批次末尾取一次，再用日志里的 blockHash 对照；或者在等足确认数后只做抽查。</li><li><code>eth_getLogs</code> 的范围和结果数有服务商限制，<code>Batch</code> 要可配置，遇到“结果太多”的错误时把区间对半拆。</li><li>回滚后，下游（余额、通知）也要能撤销；所以入账类业务最好只消费已确认的数据，或者把回滚作为事件发给下游。</li></ul>`,
      rubric: ['游标、日志和块哈希在一个事务里提交，不会出现“游标推进了、数据没写”。', '用块哈希发现重组，能找到共同祖先回滚；有最大深度保护。', '日志按（交易哈希，logIndex）幂等写入，重复处理不会重复入库。', '只处理满足确认数的块；读的过程中链变了会重试。', '能说出生产版的改进：唯一键、getLogs 限制、下游撤销。'] },
  ],
  proj: {
    best: [
      ['合约 + Relayer + 事件同步的完整小项目：用户签名、Relayer 代付、Keeper 结算、事件入库', '你能同时扛合约和链下服务，知道两边怎么对上', ['m16-3', 'm08-6', 'm01-8']],
      ['事件同步服务（本篇实操题）接上真实测试网，附重组和断线的测试', '你懂确认数、重组和幂等，数据不丢不重', ['m01-8', 'm01-9']],
      ['链下撮合、链上结算的迷你交易系统：EIP-712 订单、批量结算、链上撤单', '你能划清链上链下边界，处理部分失败', ['m11-11', 'm11-5']],
    ],
    resume: '<ul><li>独立完成“托管合约 + Relayer + Keeper + 事件同步”：用户以 EIP-712 签名授权，Relayer 提交前模拟、按用户限额；事件同步以（交易哈希，logIndex）幂等写入 Postgres，能自动回滚重组；测试网连续运行 7 天，与链上逐笔对账无差异（数字以你自己的实测为准）。</li><li>实现 Keeper 交易发送器：单一 nonce 分配、超时按 10% 以上加价替换、nonce 空洞自动补齐；压测中每分钟 60 笔交易无重复结算。</li></ul>',
    avoid: [
      '只写“熟悉 Solidity 和 Go”，没有一个链上链下打通的项目。',
      '同步服务没有处理重组，面试官一问就露馅。',
      'Relayer 和 Keeper 的私钥写在仓库或配置文件里。',
      '把“用了某某 SaaS 的 Relayer”写成自己实现了 Relayer。',
    ]
  },
  mock: { scene: '系统设计面 · 60 分钟 · 小团队（合约 + 后端）', turns: [
    ['面', '我们的用户不持有 ETH，想用签名授权的方式让我们代付 Gas。你会怎么设计？'],
    ['好', '用户签 EIP-712 结构化数据，域分隔符带 chainId 和合约地址，结构体里放所有业务参数、nonce 和有效期。Relayer 只负责提交，合约验签并记录已用 nonce。提交前先模拟，会失败的不发；按用户限额，只代付我们自己的合约。', '覆盖了签名内容、防重放和成本控制。'],
    ['面', '如果用户签完名后把钱转走了，交易上链失败，Gas 谁出？'],
    ['好', '我们出。所以提交前要立刻再模拟一次，失败率高的用户降级；如果业务允许，也可以在签名里带一笔手续费，成功后从用户那里收。', '承认成本归属，并给出控制办法。'],
    ['面', 'Keeper 每分钟发几十笔交易，最近经常卡住，你怎么查？'],
    ['差', '加大 Gas 价格，再多开几个进程并发发送。', '多进程共用一个钱包会抢同一个 nonce，问题更严重；也没找原因。'],
    ['好', '先看是不是 nonce 出了问题：链上这个钱包的已确认 nonce 和我们本地记录的差多少，中间有没有被丢弃的交易形成空洞。空洞会卡住后面所有交易，要用那个 nonce 补一笔。再看替换逻辑：超时后有没有用同一 nonce 加价至少 10% 重发。并发要靠多个钱包分片，不能多进程共用一个钱包。', '从 nonce 入手，说到了空洞、替换和分片。'],
    ['面', '有用户说他的存款记录在我们页面上消失了。'],
    ['差', '可能是数据库出了问题，我去把数据补上。', '没有先确认链上状态，可能补了一笔本来就不存在的存款。'],
    ['好', '先用交易哈希查链上：回执 status、事件、所在块是否还在主链。如果那个块被重组掉了、新链上没有这笔交易，记录消失是对的，要告诉用户重新提交；如果链上有而数据库没有，查同步服务的游标和那段区块的处理记录，再按区块范围回填。另外看我们是不是在确认数不够时就展示了数据。', '先以链上为准，再区分重组和同步漏数据两种情况。'],
    ['面', '我们打算把订单撮合放链下。用户凭什么相信我们？'],
    ['好', '运营方只能提交用户签过的订单，价格和数量都在签名里，合约逐笔验证并记录已成交量；用户随时可以在链上取消订单，或者提高最小 nonce 一次作废全部旧单；资金始终在合约里，运营方停止服务时用户能自己提出来。', '用合约约束运营方的权限，而不是要求信任。'],
  ] },
  ask: [
    '合约和后端现在各几个人？这个岗位两边的时间大概怎么分？——判断工作内容。',
    'Relayer 和 Keeper 是自建的吗？出过什么事故？——了解值班压力和技术债。',
    '事件同步用自建索引器还是第三方服务？怎么对账？——看数据可靠性的现状。',
    '合约上线前的审计和多签流程是什么？——看团队对安全的投入。',
    '这个岗位要不要轮值 on-call？——了解作息。',
  ],
  red: [
    '团队只有你一个区块链工程师，却要求“马上上线、审计以后再说”。',
    'Relayer、Keeper 的私钥由创始人随手保管在个人电脑或聊天记录里。',
    '面试中让你克隆仓库在本机运行脚本，或连接钱包签名“验证身份”：常见诈骗手法。',
    '只用加密货币发薪、说不清公司主体和合同。',
  ],
  check: [
    '能说清 msg.sender、tx.origin，以及 call 和 delegatecall 下 msg.sender 分别是谁。',
    '能说出 eth_call 和发送交易的区别，以及为什么发送前要模拟。',
    '能手写 EIP-712 签名校验，说出缺了 chainId 或 verifyingContract 会怎样。',
    '能说出 latest、safe、finalized 的区别，以及 L2 的软确认。',
    '能在 45 分钟内写出本页实操题的事件同步核心循环，并讲清重组回滚。',
    '能设计 Relayer 的防重放、防篡改和成本控制。',
    '能讲清 Keeper 发送器的 nonce 分配、卡单替换和空洞处理。',
    '能用三个问题判断一个功能放链上还是链下。',
    '拿到一个 revert 的交易哈希，能用 <code>cast run</code> 在 5 分钟内找到出错的函数和原因。',
  ],
  sources: [
    ['PriorMarket：Staff Protocol Engineer, Smart Contracts', 'https://web3.career/staff-protocol-engineer-smart-contracts-priormarket/156416'],
    ['Wormhole Labs：Full-Stack Blockchain Engineer', 'https://jobs.ashbyhq.com/wormholelabs/1f13ccfb-be18-46e7-9b9f-52f7f343c4d9'],
    ['GRVT：Smart Contract / Protocol Engineer（Rebase）', 'https://github.com/rebase-network/who-is-hiring/issues/1255'],
    ['V2EX：Web3 开发 / 后端（智能合约）/ 前端工程师招聘（2025）', 'https://v2ex.com/t/1155249'],
    ['EIP-3009：Transfer With Authorization', 'https://eips.ethereum.org/EIPS/eip-3009'],
    ['Foundry 文档', 'https://book.getfoundry.sh/'],
  ]
});
})();
