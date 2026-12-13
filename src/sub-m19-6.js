/* ---------- M19 智能合约开发 · Solana 与 Move：M19.6 Solana 全栈工程师（链上程序 + 链下服务） ---------- */
(() => {
CUR = 'm19-6';
roleGuide({ id: 'm19-6', role: 'Solana 全栈工程师（链上程序 + 链下服务）', nav: 'Solana 全栈工程师（链上程序 + 链下服务）', title: 'M19.6 Solana 全栈工程师（链上程序 + 链下服务）：面试指导', desc: '交易生命周期与落地率、优先费与 CU 预算、keeper 与索引器、IDL 与客户端、签名前的交易展示、借贷协议的全链路设计；9 道高频题',
  alias: ['Full-Stack Solana Engineer', 'Full Stack / Protocol Engineer (Rust & Solana)', 'Senior Engineer, Solana', 'Software Engineer - Solana', 'Full-Stack Solana Developer'],
  week: ['写一条新指令，同时改 TypeScript 客户端和前端调用。', '维护索引器和 WebSocket 订阅：账户变化、程序日志进库，供前端和风控使用。', '调交易落地：CU 上限、优先费、blockhash 有效期、重发策略。', '写 keeper 或 cranker：定时结算、清算、再平衡。', '接 Jupiter、Drift、Meteora 这类协议的 CPI 或 SDK。'],
  not: '不是纯程序岗：程序只写业务需要的几条指令，一半以上时间在链下。专写程序、做 CU 和安全深挖的是 <a href="#m19-5">M19.5 Solana 程序工程师</a>。和 <a href="#m18-8">M18.8 DeFi 协议后端工程师</a> 的区别是要自己写和改程序；和 <a href="#m20-1">M20.1 Web3 前端开发工程师</a> 的区别是要写 Rust。不写高频套利机器人（<a href="#m24-4">M24.4 量化开发工程师</a>），不运维 RPC 节点（<a href="#m22-6">M22.6 RPC 平台后端工程师</a>）。',
  duties: [
    ['R3：用 Rust（Anchor）写金库和借贷程序，并建索引器、keeper / cranker、API 和 TypeScript / React 前端', '一个功能从程序改到前端；keeper 每隔几秒扫描仓位，触发结算或清算', '让你设计借贷协议的清算 keeper：怎么发现仓位、怎么防重复、失败了怎么办', '一个带 keeper 的 devnet 借贷演示（<a href="#m05-3">M05.3</a>）'],
    ['Impossible Finance：用 @solana/web3.js 和 Anchor TS 客户端把程序接到前端；设计低延迟交易路径，减少失败', '用 IDL 生成客户端，处理签名、模拟、重发；统计交易失败原因', '问交易“发出去了但没上链”有哪些原因，怎么区分、怎么重试', '一张交易失败原因分布表和对应修法（<a href="#m06-8">M06.8</a>）'],
    ['Propr：给账户、交易、程序日志做实时 WebSocket 订阅；集成 Jupiter、Drift、Meteora、Raydium', '订阅账户和日志，解析成事件入库；断线后补数据；封装协议 SDK', '问断线时怎么不丢事件；问账户订阅和日志订阅各适合什么', '一个能从断点重放的 Solana 事件索引器（<a href="#m01-8">M01.8</a>）'],
    ['FBYT：负责 UI、后端和 Solana 合约全栈；接钱包、安全签名；用 Jupiter 路由交易，做带权限的金库', '接钱包适配器，签名前在页面上展示交易效果；金库程序通过 CPI 调 Jupiter 换币', '问 CPI 调 Jupiter 时路由账户从哪来，怎么防止被换成恶意路由', '一个前端加程序加后端的完整金库演示'],
  ],
  lv: ['程序基本功加 TypeScript，能把一条指令从链上做到页面，能讲清交易为什么没上链。Impossible Finance 要 2–3 年生产级 Rust 经验。', '多考整体架构、交易落地率、keeper 可靠性、索引一致性和多协议集成。R3 要 6 年开发经验，其中 2 年生产级 Solana Rust。'],
  rounds: [
    ['HR / 创始人初筛', '视频 20–30 分钟', '做过的完整产品、主网用户量、Rust 和 TypeScript 各自的比重', '只做过前端或只做过合约，讲不出另一半'],
    ['技术一面：基础', '60 分钟', '账户模型、PDA、交易生命周期、优先费；读一段 TS 客户端代码找问题', '说不清 blockhash 过期和“没上链”的关系；客户端种子和程序不一致'],
    ['Take-home', '常见 1–3 天的小作业', '一条指令 + TS 客户端 + 简单页面或 keeper；部分团队加一个索引器', '只做到“本地能跑”，没有失败重试、没有测试'],
    ['技术二面：系统设计', '60–90 分钟', '借贷或金库的全链路：程序、keeper、索引器、前端；落地率和数据一致性', 'keeper 没有幂等和去重；索引器断线丢数据'],
    ['团队 / 文化面', '30–45 分钟', '小团队里的分工、值班、代币或期权薪酬', '只想做其中一层'],
  ],
  roundsNote: '<p>这类岗位多在 3–15 人的协议团队，一个人要从程序做到页面，所以面试更看“把一个功能端到端做完”的能力，算法题少。常见 3–5 轮，take-home 往往就是一个缩小版的真实功能。各公司的具体题目没有可靠公开来源，下面写的是招聘要求和公开资料里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '账户模型、PDA、交易结构；用 TS 客户端派生 PDA，和程序里的种子逐字节对齐', ['m06-6', 'm06-7']],
      ['第 3–5 天', '写一条 Anchor 指令，用 IDL 生成客户端，接到一个最小页面；签名前展示模拟结果', ['m06-7']],
      ['第 6–7 天', '交易落地：blockhash 有效期、优先费、CU 预算、自己重发；做本页实操题', ['m06-8']],
      ['第 8–10 天', '索引器：账户订阅和日志订阅，断线后按签名补拉，按 slot 去重', ['m01-8']],
      ['第 11–12 天', '借贷协议与清算 keeper：仓位发现、幂等、失败重试；预言机读取', ['m05-3', 'm04-11']],
      ['第 13–14 天', '按本页 9 题和模拟面试自问自答', ['m16-5']],
    ],
    w4: [
      ['第 1 周', 'Rust 与 Solana 概念：所有权、账户模型、PDA、交易结构', ['m06-5', 'm06-6']],
      ['第 2 周', 'Anchor 程序 + TS 客户端 + 页面：一个金库从链上做到前端', ['m06-7', 'm05-9']],
      ['第 3 周', '链下服务：交易发送与重试、索引器、keeper；统计失败原因', ['m06-8', 'm01-8', 'm04-11']],
      ['第 4 周（前半）', '协议集成：AMM、借贷、聚合器路由；CPI 调外部协议时的账户校验', ['m05-2', 'm05-3', 'm06-8']],
      ['第 4 周（后半）', '整理作品 README、失败率数据，按本页题目和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 交易落地 ---------- */
    { sub: '交易落地', q: '一笔 Solana 交易从客户端构建到最终确认，要经过哪些步骤？processed、confirmed、finalized 有什么区别？', lv: '初', type: '八股',
      pts: ['构建：选指令和账户，取一个最近的 blockhash，签名。签名同时就是交易 ID。', 'blockhash 决定有效期：<code>getLatestBlockhash</code> 会返回 <code>lastValidBlockHeight</code>，区块高度超过它之后，这笔交易永远不会再被接受。这个值是判断“可以安全重建交易”的依据。', '发送：RPC 节点把交易转给当前和接下来的出块节点；网络拥堵时可能被丢弃，节点不会通知你。', '三个确认级别：processed 是某个节点执行过，可能在被丢弃的分叉上；confirmed 是已获得超级多数投票；finalized 是已最终确定。展示给用户的余额一般用 confirmed，记账和出金用 finalized。', '取 blockhash 和预检（preflight）用同一个确认级别，避免节点之间看到的状态不一致导致预检失败。'],
      fu: ['用 processed 级别取 blockhash 有什么风险？（这个 blockhash 所在的块可能被丢弃，交易会因为“找不到 blockhash”被拒。）', '签名相同的交易发两次，会被执行两次吗？（不会，同一签名只会被处理一次。）'],
      trap: '把“发送成功返回了签名”当成交易成功，或者说不出交易什么时候“确定不会再上链”。', ref: ['m06-6', 'm06-8'] },
    { sub: '交易落地', q: '客户端怎么设置 CU 上限和优先费？算一算：CU 上限 200,000、单价 50,000 micro-lamports，这笔交易要付多少费用？', lv: '中', type: '八股',
      pts: ['用计算预算指令：<code>setComputeUnitLimit</code> 设上限，<code>setComputeUnitPrice</code> 设每个 CU 的单价，单位是 micro-lamports（百万分之一 lamport）。', '优先费按“上限 × 单价”算，不按实际消耗算。所以上限要按模拟结果加一点余量，而不是一律填最大值。', '算一算（示例）：200,000 × 50,000 = 10,000,000,000 micro-lamports = 10,000 lamports；再加基础费每个签名 5,000 lamports（可用 <code>getFeeForMessage</code> 查实际值），一个签名的交易总计 15,000 lamports = 0.000015 SOL。', '单价怎么定：用 <code>getRecentPrioritizationFees</code> 或 RPC 服务商的费用估算接口，按这笔交易会写的账户取近期分位数；热门账户（如热门池子）上的竞争比全网平均高。', '上限设小一点也有好处：调度器更容易把它排进块。'],
      fu: ['为什么同样的单价，抢热门池子的交易比普通转账更难上链？（写锁竞争发生在账户上，优先费只和抢同一批账户的交易比。）', '模拟消耗 80,000 CU，上限设多少合适？'],
      trap: '把 CU 上限一律设成 1,400,000，再给一个高单价。多付很多费用，而且并不提高成功率；交易没上链多半不是因为费低，而是 blockhash 过期或被丢弃后没重发。', ref: ['m06-8'] },
    { sub: '交易落地', q: '清算 keeper 发出的交易有 30% 没上链。你从哪几处查？', lv: '高', type: '场景排障',
      pts: ['先分类：没上链有三种结果。一是上链但失败（有签名、有错误，如账户状态已变、滑点、CU 超限）；二是被丢弃（查不到签名，blockhash 过期）；三是根本没发出去（预检失败、交易过大）。先按这三类统计比例，修法完全不同。', '上链失败：多数是竞争，别的清算人先清了同一个仓位，这是正常的，要在发送前模拟、在指令里检查仓位仍可清算；CU 超限就按模拟结果加余量。', '被丢弃：检查 blockhash 取的确认级别和取的时机（取得太早、排队太久就会过期）；把 RPC 默认重试关掉（<code>maxRetries: 0</code>），自己每 2 秒左右重发同一份签名过的字节，直到确认或高度超过 <code>lastValidBlockHeight</code>。', '发送路径：RPC 节点有没有质押连接（staked connection）、离出块节点的网络距离；高峰期可以多个 RPC 同时发同一笔交易。', '优先费：只在写锁竞争激烈的账户上提价，按近期分位数动态调整；同时检查是不是程序里有全局账户让所有 keeper 交易互相排队。'],
      fu: ['过期之后重建交易，会不会重复清算？（不会。旧签名过期后不可能再上链；但要在重建前重新检查仓位状态。）', '多个 keeper 实例同时跑，怎么避免互相抢同一个仓位？'],
      trap: '一律提高优先费。失败原因不分类，加价只是多花钱；被丢弃的交易靠重发解决，上链失败的靠模拟和状态检查解决。', ref: ['m06-8', 'm05-3'] },
    /* ---------- 程序与客户端 ---------- */
    { sub: '程序与客户端', q: 'Anchor 的 IDL 是什么？TS 客户端派生 PDA、拼账户列表时最常见的错误是什么？', lv: '初', type: '八股',
      pts: ['IDL 是 Anchor 根据程序生成的接口描述（JSON）：指令名、参数、账户列表和约束、账户结构、事件、错误码。客户端用它生成类型和编码函数。', '最常见的错：种子编码不一致。程序里 <code>amount.to_le_bytes()</code> 是 8 字节小端，客户端如果写成字符串或大端，派生出的地址就不同，报 <code>ConstraintSeeds</code>。', '第二常见：程序升级了，客户端还用旧的 IDL，账户顺序或参数对不上；部署流水线要把 IDL 和客户端一起发布。', '第三：ATA 派生时用错代币程序 ID（SPL Token 和 Token-2022 派生出的地址不同）。', '较新的 Anchor 能根据 IDL 自动解析大部分 PDA 和固定程序账户，但自定义种子和外部账户仍要客户端自己传。'],
      fu: ['怎么在客户端测试里确认种子一致？（客户端派生后和程序日志或账户数据里的地址比对。）'],
      trap: '只说“IDL 就是 ABI”就停了。面试官要听你踩过的坑：种子编码、版本不一致、代币程序 ID。', ref: ['m06-7'] },
    { sub: '程序与客户端', q: '程序的 <code>Position</code> 账户加了一个字段。索引器、TS 客户端、前端各要改什么？怎么让新旧版本同时可用？', lv: '中', type: '系统设计',
      pts: ['程序侧：新字段放在末尾，账户里有版本号；读旧账户时按版本解析，用户下次交互时扩容并升级版本（懒迁移）。', '索引器：解析器同时支持两种版本，按账户长度或版本号选择；数据库表加可空列，旧数据回填默认值；重放历史时用当时的解析逻辑。', 'TS 客户端：用新 IDL 生成类型，读取账户时处理“字段可能不存在”；发布顺序是先发能读两种版本的客户端和索引器，再升级程序。', '前端：新字段缺失时显示占位，不要报错白屏；需要用户触发迁移的，给出明确的按钮和费用说明（扩容要补租金押金）。', '回滚预案：程序升级失败时客户端仍能工作；监控迁移进度和解析失败率。'],
      fu: ['如果先升级了程序、再发客户端，中间这段时间会出什么问题？'],
      trap: '只改程序结构体就上线，索引器解析全部报错、前端白屏；或者没有版本号，没法区分新旧账户。', ref: ['m06-7', 'm01-8', 'm02-11'] },
    { sub: '程序与客户端', q: '用户签名前，前端怎么把这笔 Solana 交易的实际效果讲清楚？', lv: '中', type: '八股',
      pts: ['先模拟：用 <code>simulateTransaction</code> 并请求返回相关账户的模拟后状态，算出每个代币账户的余额变化，展示“你将付出多少、收到多少”。', '展示要点：涉及的程序（是否是已知程序）、可写的账户、余额变化、是否修改了代币账户的授权或 owner（<code>Approve</code>、<code>SetAuthority</code> 是常见的钓鱼手法）。', '交易里有多条指令时逐条列出；对聚合器路由，至少展示最小到账量和滑点。', '模拟和实际执行之间状态会变，提示用户实际结果可能不同，并在指令里用最小到账量这类参数兜底。', '钱包也会展示模拟结果，但前端自己的展示能用业务语言解释（例如“存入金库，获得 98.7 份额”）。'],
      fu: ['恶意 DApp 能不能让模拟结果和实际执行不同？（能，例如依赖 slot 或状态的分支；所以要有链上兜底参数。）'],
      trap: '只展示“确认交易”和手续费。用户无法判断这笔交易是否会转走资产或改掉授权。', ref: ['m06-8', 'm06-7'] },
    { sub: '程序与客户端', q: '你的金库程序要通过 CPI 调 Jupiter 换币。路由需要的账户从哪来？怎么防止有人传入恶意路由把金库的钱换走？', lv: '高', type: '八股',
      pts: ['路由账户来自链下：后端或前端调用聚合器的报价接口拿到路由和指令数据，账户以 <code>remaining_accounts</code> 传给你的程序，由程序原样转给 Jupiter 程序。', '风险：这些账户和指令数据都由调用方提供。如果程序只是“转发”，调用方可以构造一个把输出发到自己账户的路由，或者把滑点放到 100%。', '必须在程序里检查的：目标程序 ID 是 Jupiter 的程序（防任意 CPI）；输入金额和输入代币账户是金库的；输出代币账户是金库自己的代币账户。', '最关键的是结果检查：CPI 前记下金库输出代币账户余额，CPI 后 <code>reload</code> 再读，差值必须不少于由预言机价格和允许滑点算出的最小到账量；否则整笔失败。', '权限：谁能触发换币（keeper、管理员），单笔和每日限额；指令数据里的金额和链下报价是否一致。'],
      fu: ['为什么不能只信任调用方传入的“最小到账量”参数？（调用方可以把它设成 0。最小值要由程序根据预言机价格自己算。）', '换币路由太长，账户数超出交易大小，怎么办？（ALT，或限制路由跳数。）'],
      trap: '只校验了 Jupiter 程序 ID 就认为安全。程序 ID 对了，路由一样可以把输出发给攻击者；必须用换币前后的余额差做结果检查。', ref: ['m06-8', 'm05-2'] },
    /* ---------- 链下服务与全链路 ---------- */
    { sub: '链下服务与全链路', q: '你的 Solana 索引器用 WebSocket 订阅程序日志入库。最近发现偶尔丢事件，前端数据对不上。怎么查、怎么改成不丢？', lv: '中', type: '场景排障',
      pts: ['先接受事实：WebSocket 订阅是“尽力而为”，断线、节点切换期间的通知不会补发，所以实时订阅只能做“快”，不能做“全”。', '补数据：按程序地址用 <code>getSignaturesForAddress</code> 从上次处理到的签名向后翻页补拉，再用 <code>getTransaction</code> 取日志解析；记录处理到的最后签名和 slot 作为断点。', '确认级别：订阅用 confirmed 给前端快速展示；入账类数据在 finalized 后再写成最终状态，或在写入时带 slot，发现回滚就撤销。', '去重：以“签名 + 指令序号”作为事件主键，补拉和实时两路写入同一张表也不会重复。', '对账：定时用 <code>getProgramAccounts</code> 或逐个读账户的当前状态，和由事件累加出来的状态比对，不一致告警。也可以改用 Geyser 插件或服务商的流式接口，可靠性更高。'],
      fu: ['账户订阅和日志订阅各适合什么？（账户订阅拿最新状态，日志订阅拿发生过的事件和顺序。）', '程序日志会被截断吗？（会，日志有长度上限；重要数据用 Anchor 的事件 CPI 输出更稳。）'],
      trap: '把 WebSocket 订阅当成可靠的消息队列。没有补拉和对账，丢的数据不会自己回来。', ref: ['m01-8', 'm06-8'] },
    { sub: '链下服务与全链路', q: '在 Solana 上从零做一个单资产借贷产品：程序、清算 keeper、索引器和前端，各自怎么设计？哪些地方最容易出错？', lv: '高', type: '系统设计',
      pts: ['程序：全局配置 PDA（管理员、暂停位、预言机地址、利率参数、版本号）；每个市场一个 Reserve PDA；每个用户每个市场一个 Obligation PDA，种子带用户公钥。利息用累计指数，用户只存“本金 / 指数快照”。', '清算 keeper：从索引器读全部 Obligation，按预言机价格算健康度，排序后对低于阈值的发清算交易；发送前模拟，指令内再校验健康度；同一仓位加短时锁，防止多实例重复发送。', '索引器：账户订阅 + 定时全量对账；记录每个仓位的健康度历史，供前端和风控用。', '前端：存借前展示借款后健康度和清算价；交易签名前模拟；把预言机价格的更新时间展示出来。', '最容易出错：预言机过期仍允许借款；keeper 依赖单个 RPC，高峰期全部失败；索引器漏数据导致 keeper 看不到该清算的仓位，坏账累积。'],
      fu: ['市场暴跌时几千个仓位同时需要清算，keeper 怎么排优先级？', '预言机长时间不更新，程序和 keeper 各自怎么处理？'],
      trap: '只设计程序，把 keeper 和索引器当成“写个脚本就行”。借贷协议的坏账很多来自清算不及时，而清算靠的正是链下服务。', ref: ['m05-3', 'm04-11', 'm01-8'] },
  ],
  hands: [
    { t: '手写：keeper 的交易发送器（模拟定 CU、优先费、自己重发、判断过期）', time: '40 分钟',
      prompt: '<p>用 TypeScript 和 <code>@solana/web3.js</code>（1.x）写一个函数 <code>sendKeeperTx(conn, payer, ixs, microLamports)</code>：</p><ul><li>先模拟，拿到实际 CU；模拟失败直接返回失败和日志，不要发送。</li><li>按实际 CU 加约 15% 余量设置上限，按入参设置单价。</li><li>关闭 RPC 自带重试，自己每 2 秒重发同一份签名过的字节。</li><li>确认后返回成功；链上执行失败返回错误；区块高度超过 <code>lastValidBlockHeight</code> 后返回“过期”，调用方据此重新检查状态并重建交易。</li></ul><p>写完回答：为什么重发同一份字节不会导致重复执行？为什么“过期”之后重建是安全的？</p>',
      ans: () => `<p>思路：签名就是交易 ID，同一签名只会被处理一次，所以只要不重新签名，重发多少次都安全。blockhash 过期是唯一能确定“这笔交易再也不会上链”的信号，之后才能重建，否则可能出现两笔不同签名的交易都上链。</p>${code('ts', `
import {
  ComputeBudgetProgram, Connection, Keypair, TransactionInstruction,
  TransactionMessage, VersionedTransaction,
} from "@solana/web3.js";

type Result = { sig: string; status: "confirmed" } | { sig?: string; status: "expired" | "failed"; err?: unknown };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 用同一组指令和指定的 CU 上限、单价拼一笔 v0 交易
function build(payer: Keypair, ixs: TransactionInstruction[], blockhash: string, cuLimit: number, microLamports: number) {
  const msg = new TransactionMessage({
    payerKey: payer.publicKey,
    recentBlockhash: blockhash,
    instructions: [
      ComputeBudgetProgram.setComputeUnitLimit({ units: cuLimit }),
      ComputeBudgetProgram.setComputeUnitPrice({ microLamports }),
      ...ixs,
    ],
  }).compileToV0Message();
  const tx = new VersionedTransaction(msg);
  tx.sign([payer]);
  return tx;
}

export async function sendKeeperTx(conn: Connection, payer: Keypair, ixs: TransactionInstruction[], microLamports: number): Promise<Result> {
  const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash("confirmed");

  // 1. 先模拟拿实际 CU；模拟失败说明是确定性错误（状态已变、账户不对），重发没用
  const sim = await conn.simulateTransaction(build(payer, ixs, blockhash, 1_400_000, microLamports), {
    sigVerify: false, replaceRecentBlockhash: true, commitment: "confirmed",
  });
  if (sim.value.err) return { status: "failed", err: { sim: sim.value.err, logs: sim.value.logs } };
  const used = sim.value.unitsConsumed ?? 200_000;
  const cuLimit = Math.min(1_400_000, Math.ceil(used * 1.15) + 1_000); // 留约 15% 余量

  // 2. 按真实 CU 上限签名；签名就是交易 ID，重发同一份字节不会重复执行
  const tx = build(payer, ixs, blockhash, cuLimit, microLamports);
  const raw = tx.serialize();
  const sig = await conn.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 0 });

  // 3. 自己重发并轮询，直到确认或 blockhash 过期
  while (true) {
    const st = (await conn.getSignatureStatuses([sig])).value[0];
    if (st?.err) return { sig, status: "failed", err: st.err };
    if (st && (st.confirmationStatus === "confirmed" || st.confirmationStatus === "finalized")) {
      return { sig, status: "confirmed" };
    }
    const height = await conn.getBlockHeight("confirmed");
    if (height > lastValidBlockHeight) {
      // 过期前最后一刻可能刚好上链，再查一次；仍查不到才算过期，这时重新构建是安全的
      const last = (await conn.getSignatureStatuses([sig], { searchTransactionHistory: true })).value[0];
      if (last && !last.err) return { sig, status: "confirmed" };
      if (last?.err) return { sig, status: "failed", err: last.err };
      return { sig, status: "expired" };
    }
    await conn.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 0 }).catch(() => {});
    await sleep(2_000);
  }
}
`)}
<p>能继续讲的点：</p><ul><li>模拟时用 <code>replaceRecentBlockhash</code> 和 1,400,000 的上限，只是为了拿到实际消耗；真正发送的交易用新的上限重新签名。</li><li>过期判断前再查一次状态（带 <code>searchTransactionHistory</code>），避免交易在最后一个有效区块上链却被误判为过期。</li><li>这里跳过了预检（<code>skipPreflight: true</code>），因为刚模拟过；如果不先模拟，就应该保留预检，并让预检和取 blockhash 用同一个确认级别。</li><li>生产版还要：多个 RPC 并发发送、按失败类型打点统计、keeper 侧对同一仓位加短时锁。</li></ul><p>这段代码在本机用 TypeScript 5 做过类型检查，没有连主网运行。</p>`,
      rubric: ['先模拟再发送；模拟失败不发送，并保留日志。', 'CU 上限按模拟值加余量，知道优先费按上限计费。', '关闭默认重试，自己重发同一份字节；能解释为什么不会重复执行。', '用 lastValidBlockHeight 判断过期，并在判断前再查一次状态。', '能说出生产版的改进：多 RPC、失败分类统计、仓位锁。'] },
  ],
  proj: {
    best: [
      ['一个完整的 devnet 金库或借贷产品：程序 + keeper + 索引器 + 页面', '你能一个人把功能从链上做到页面', ['m06-7', 'm05-3', 'm01-8']],
      ['一份交易落地报告：失败原因分类、改动前后的落地率和平均确认时间', '你懂交易生命周期，能用数据解决“交易没上链”', ['m06-8']],
      ['一个能断点续传、带对账的 Solana 事件索引器', '你知道订阅不可靠，会补拉和去重', ['m01-8']],
    ],
    resume: '<ul><li>独立完成一个 devnet 借贷演示：Anchor 程序 4 条指令、清算 keeper、索引器和 React 前端；keeper 发送前模拟、按模拟 CU 设上限，自己重发并按 blockhash 有效期判断过期。</li><li>把 keeper 交易的落地率从 70% 提升到 97%（失败原因分类后：关闭 RPC 默认重试改为自管重发、按热门账户动态定价；devnet 压测，数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '写“全栈”但仓库里只有前端，或只有程序。',
      '说不清交易失败的分类，只写“优化了交易成功率”。',
      '索引器没有断点和对账，却写“实时、可靠”。',
      '把聚合器 SDK 的示例代码当成自己的集成经验。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · Solana 金库协议团队', turns: [
    ['面', '我们的再平衡 keeper 交易经常“发出去了但查不到”。你先怎么判断？'],
    ['差', '加优先费，再多重试几次。', '没有分类就开药方。查不到签名通常是被丢弃，靠自己重发解决；加价不一定有用。'],
    ['好', '先分三类统计：上链但失败、被丢弃、没发出去。查不到签名的属于被丢弃，我会看 blockhash 用的确认级别和取的时机，再看是不是依赖 RPC 的默认重试。改成关闭默认重试、自己每两秒重发同一份字节，直到确认或者高度超过 lastValidBlockHeight。', '先分类再对症，理解签名和有效期的关系。'],
    ['面', '过期了重建一笔新交易，会不会和旧的那笔都上链？'],
    ['好', '只要等到区块高度真的超过旧交易的 lastValidBlockHeight，旧交易就不可能再被接受，所以不会。如果没等到就换新 blockhash 重签，两笔签名不同的交易都可能上链，那才会重复执行。重建前我还会再查一次链上状态，看再平衡是不是已经被别人做了。', '说出了“必须等过期”这个关键点。'],
    ['面', '金库要通过 Jupiter 换币。路由由我们的后端给，你觉得安全吗？'],
    ['差', '后端是我们自己的，应该没问题。', '后端可能被攻破，或者指令被任何人调用时传入别的路由。程序不能信任调用方。'],
    ['好', '程序不能信任路由。我会在程序里固定 Jupiter 程序 ID，检查输入和输出代币账户都属于金库，CPI 前后读输出账户余额，差值必须大于按预言机价格和允许滑点算出的最小值，否则整笔失败。换币只允许 keeper 角色触发，并设单笔上限。', '用余额差做结果检查，而不是只校验程序 ID。'],
    ['面', '前端的金库净值偶尔和链上对不上，你怀疑哪里？'],
    ['好', '先怀疑索引器丢事件。WebSocket 订阅断线不补发，我会看有没有按签名补拉的逻辑、有没有去重主键，再做一次全量账户对账，找出差异的时间段。另外看前端读的是 confirmed 还是 finalized，确认级别不一致也会短暂对不上。', '知道订阅不可靠，有补拉、去重和对账三件事。'],
    ['面', '最后，程序要给 Position 加一个字段，上线顺序你怎么排？'],
    ['差', '先升级程序，再改前端。', '程序先升级，旧客户端和索引器会解析失败，中间这段时间用户受影响。'],
    ['好', '先发能同时读新旧两种版本的索引器和客户端，再升级程序，程序里用版本号做懒迁移。上线后盯解析失败率和迁移进度，确认旧版本账户都迁移完，再删掉兼容代码。', '发布顺序和兼容期都考虑到了。'],
  ] },
  ask: [
    '程序、链下服务和前端，现在各由几个人负责？——判断你实际的工作比重。',
    'keeper 和索引器跑在什么基础设施上？用哪家 RPC，有没有备用？——看落地率问题的复杂度。',
    '最近一个月交易失败率是多少，有没有按原因统计？——看团队是否真的量化落地率。',
    '升级程序时，客户端和索引器的发布顺序有固定流程吗？——看工程成熟度。',
    '这个岗位要不要值班？keeper 挂了谁处理？——了解值班压力。',
  ],
  red: [
    '面试要你下载并运行对方给的项目、脚本或“测试钱包”，或者用自己的主网钱包签名：典型求职诈骗，用于植入木马或盗币。',
    '说不清公司主体和发薪方式，只承诺代币、不给合同。',
    '“作业”就是他们的整个产品，几周工作量且不付费：可能在白嫖开发。',
    '团队只有你一个工程师，却要同时负责程序、链下服务、前端和安全，没有审计预算。',
  ],
  check: [
    '能说清一笔交易从构建到 finalized 的步骤，以及三个确认级别的区别。',
    '能手算优先费，知道优先费按 CU 上限计费。',
    '能把“交易没上链”分成三类，并分别给出修法。',
    '能写出本页实操题的发送器，并解释为什么等到过期后重建是安全的。',
    '能说出 TS 客户端和程序种子不一致的常见原因。',
    '能说出加字段时程序、索引器、客户端、前端的发布顺序。',
    '能说清 CPI 调聚合器时程序必须做的结果检查。',
    '能设计一个不丢事件的索引器：补拉、去重、对账。',
    '能讲清借贷产品里 keeper 和索引器为什么决定坏账风险。',
  ],
  sources: [
    ['R3：Senior Engineer, Solana', 'https://careers.r3.com/jobs/8433229-senior-engineer-solana'],
    ['FBYT：Full-Stack Solana Developer', 'https://fbyt.io/careers#full-stack-solana-developer-d5203449'],
    ['Helius：How to Land Transactions on Solana', 'https://www.helius.dev/blog/how-to-land-transactions-on-solana'],
    ['Anza 文档：Transaction Fees', 'https://docs.anza.xyz/implemented-proposals/transaction-fees'],
    ['Anchor 文档', 'https://www.anchor-lang.com/docs'],
  ]
});
})();
