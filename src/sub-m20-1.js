/* ---------- M20 前端与客户端 · DApp 前端：M20.1 Web3 前端开发工程师（DApp 方向） ---------- */
(() => {
CUR = 'm20-1';
roleGuide({ id: 'm20-1', uid: 'job-dapp', role: 'Web3 前端开发工程师（DApp 方向）', nav: 'Web3 前端开发工程师（DApp 方向）', title: 'M20.1 Web3 前端开发工程师（DApp 方向）：面试指导', desc: '用 wagmi + viem 读写合约、算对精度、把交易状态和签名做完整，管好链上数据缓存和依赖升级，守住前端被篡改这条防线；15 道高频题',
  alias: ['Senior Frontend Engineer (Web3 / DeFi)', 'Web3 Frontend Engineer', 'DApp 前端工程师', '区块链前端工程师', 'web 前端开发专家（web3 方向）', 'Front-End Engineer (React)', 'Frontend Infrastructure Engineer'],
  week: ['从 Figma 接一个新页面，例如新的质押池或金库存取页，先列出要读的合约函数和要监听的事件。', '写合约交互层：模拟、发送、等回执、让缓存失效，每个失败分支都有界面。', '处理用户反馈：某个钱包连不上、切链后余额不对、合约报错看不懂。', '升级依赖（wagmi、viem、钱包 SDK），读变更记录，跑一遍回归和 E2E。', '评审一次前端安全改动：依赖锁定、CSP、合约地址白名单。'],
  not: '不写合约，那是 <a href="#m19-1">M19.1 DeFi 协议合约工程师</a>；不做钱包 App 或插件本身，那是 <a href="#m20-4">M20.4 钱包前端 / 移动端工程师</a>（Phantom 的“Frontend”岗其实是做插件）；不做订单簿、K 线这类高频行情界面，那是 <a href="#m20-3">M20.3 交易前端工程师</a>；不建索引服务和 API，那是 <a href="#m20-2">M20.2 Web3 全栈工程师</a> 或 <a href="#m25-2">M25.2 链上数据工程师 / 链上数据开发工程师</a>。OK 和 Blockchain.com 的这类岗位只把 Web3 经验当加分，主要考 React 基本功。',
  duties: [
    ['ether.fi：做 DeFi 集成，让用户在客户端签名交易、管理资金', '给质押、金库、卡充值页面写读写合约的 hook；金额全程用 bigint；交易状态分成待签名、已广播、已确认、失败', '手写金额换算和 minOut；讲一次完整写入每一步失败时的界面', '本篇实操题；<a href="#m03-11">M03.11</a> 兑换前端的线上链接'],
    ['SynFutures：实现钱包连接、链上数据读取、交易签名，和合约工程师对齐功能', '接 RainbowKit 或 Reown AppKit；从 ABI 生成类型；和合约同学对一遍事件和自定义错误', '现场排障“切链后余额不对”“刷新后连接丢失”“合约报错只有一串 0x”', '一个能演示连接、切链、断线重连的组件（<a href="#m03-2">M03.2</a>）'],
    ['ether.fi：在前端代码库落实安全最佳实践，参与大型重构', '锁依赖版本、加 CSP、发布前比对构建哈希；签名前把交易内容翻译成人话', '问前端被篡改怎么防；给一段 Permit2 签名请求，问用户会看到什么', '一页安全设计说明（<a href="#m03-8">M03.8</a>）'],
    ['Uniswap Labs：维护共享前端基础设施：设计系统、组件库、React Query 数据层，主导大型迁移', '把链上读请求收进统一的数据层，定缓存和失效规则；带一次依赖大版本升级或样式库迁移', '问“5 个组件读同一个合约，怎么只发一次 RPC、新区块谁来失效”；问你主导过的一次迁移怎么灰度和回滚', '一次缓存改造前后 RPC 请求量的对比数据'],
    ['Blockchain.com、OK：面向数百万用户的钱包、DEX、行情页面；保证稳定、性能和体验', '优化首屏和长列表；做多语言；看前端监控，修高频报错', '和普通大厂前端一样考 React、浏览器原理、性能，Web3 只占一两题', '一份性能优化记录：指标、做法、改前改后'],
  ],
  lv: ['初级 / 中级（ether.fi、Blockchain.com 要 3 年以上）：React 和 TypeScript 基本功，bigint 精度，一次完整的合约写入，钱包连接的边界情况。', '资深 / 专家（Uniswap、OK 专家岗要 5 年以上）：多考数据层和缓存架构、组件库和依赖迁移、前端安全方案、带人和定规范；OK 专家岗还要求能写一点 Java 或 Node 后端。'],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '动机、技术栈、有没有上线过 DApp、远程与时区、英文沟通、期望薪资（常见含代币）', '说不出用过哪个钱包库、做过哪个链上功能；作品链接打不开'],
    ['技术一面：前端基础 + Web3 基础', '视频 45–60 分钟', 'React 与 TypeScript 基础，精度与 bigint，viem / wagmi / TanStack Query 分层，钱包连接', '用 <code>Number</code> 算金额；把“拿到 txHash”当成功；说不清 wagmi 和 viem 的关系'],
    ['在线编码或 take-home', '现场 60 分钟；或带回家 2–3 小时，个别公司要求更长', '做一个小功能：连钱包、读余额、发一笔转账或兑换、展示交易列表；或修一个故意埋了 bug 的 DApp', '只做顺利路径：没有拒签、切链、回滚、加载态；单位没换算；没有 README 和测试'],
    ['技术二面：系统设计 + 项目深挖', '60–90 分钟', '设计兑换或金库前端；交易状态、签名、缓存与 RPC 用量、前端安全', '设计里没有模拟、没有 minOut 和 deadline；完全不谈前端被篡改的风险'],
    ['团队负责人 / 文化面', '30–45 分钟', '和设计、合约、后端的协作；一次线上事故怎么处理；对加密产品的理解', '没用过任何 DeFi 产品，说不出一个你觉得体验好或差的例子'],
  ],
  roundsNote: '<p>公开的 DApp 前端面经很少，各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。几个可核实的点：一些团队用 take-home 代替现场编码，例如 Colony 公开过的一道题，要求在一个 React + TypeScript 的转账应用里修钱包连接、修发送交易的流程、把 wei 换算成 ETH，预期 2–3 小时；海外交易所和大公司（如 Coinbase）的前端岗走标准大厂流程，前面常有一轮在线测评。2025–2026 年的 JD 有两个变化：wagmi + viem 已是默认栈，ethers.js 多作“也可以”；EIP-712、ERC-1271、EIP-7702 这类签名和账户标准从加分项变成常见要求。基础设施方向（如 Uniswap 的 Frontend Infrastructure）会多一轮数据层或迁移相关的深挖。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '搭好 Next.js + wagmi + viem 脚手架；实现连接、切链、断线重连，弄懂 EIP-1193 和 EIP-6963', ['m03-1', 'm03-2']],
      ['第 3–4 天', '读合约与缓存：multicall 批量读、queryKey 设计、按区块失效；手写 parseUnits / formatUnits 和 minOut，写单元测试', ['m03-3', 'm03-4']],
      ['第 5–7 天', '写合约全流程：模拟、授权、发送、等回执、错误解码；做完本篇实操题的交易状态机', ['m03-5', 'm03-7', 'm02-5']],
      ['第 8–9 天', '签名：SIWE、EIP-712、Permit / Permit2、EIP-5792 批量调用和降级', ['m03-6', 'm08-8']],
      ['第 10–11 天', '前端安全和工程化：CSP、依赖锁定、发布流程；一次依赖升级演练；E2E 测试', ['m03-8', 'm03-9']],
      ['第 12–14 天', '按 DEX 兑换前端的设计稿讲一遍系统设计；整理作品 README；按本页 15 题和模拟面试自问自答', ['m03-10', 'm03-11']],
    ],
    w4: [
      ['第 1 周', '补链上基础和前端分层：交易、签名、ABI；连接钱包与读合约，做出余额页', ['m01-4', 'm00-3', 'm03-1', 'm03-2', 'm03-3']],
      ['第 2 周', '精度、写合约、授权与交易状态，跑通“授权 → 兑换 → 等回执 → 刷新”', ['m03-4', 'm03-5', 'm03-7', 'm02-5']],
      ['第 3 周', '签名登录、账户抽象与批量调用；前端安全威胁模型和发布流程', ['m03-6', 'm08-8', 'm03-8']],
      ['第 4 周（前半）', '完成 DEX 兑换前端，补监控、E2E 测试和缓存策略；理解报价从哪来', ['m03-9', 'm03-10', 'm03-11', 'm10-2']],
      ['第 4 周（后半）', '做第二个作品（凭证徽章领取页），整理简历；按本页 15 题和模拟面试各过两遍', ['m15-7', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 技术栈与读写合约 ---------- */
    { sub: '技术栈与读写合约', q: 'DApp 前端一般分哪几层？viem、wagmi、TanStack Query 各负责什么？', lv: '初', type: '八股',
      pts: ['五层：UI、钱包连接、链交互、数据索引、可选后端。钱包连接和链交互是 Web3 独有的两层。', 'viem：底层 TypeScript 库，负责 RPC 调用、ABI 编解码、单位换算、签名验证，按需引入，体积小。', 'wagmi：基于 viem 的 React Hook 层，管理连接器、账户、链状态，提供 <code>useReadContract</code>、<code>useWriteContract</code> 等。', 'TanStack Query：wagmi 底下的缓存层，负责请求去重、缓存、失效和重试；自己写的 <code>useQuery</code> 和 wagmi 共享同一个 QueryClient。', '前端永远不碰私钥：前端构造交易，钱包签名。'],
      fu: ['RainbowKit、ConnectKit、Reown AppKit 怎么选？（Web3Modal 是 AppKit 的旧名。）', 'Next.js App Router 里哪些组件必须写 <code>use client</code>？'],
      trap: '新项目里 ethers 和 viem 混着用。两套库的类型和大整数处理方式不同，体积变大、更容易出错。', ref: 'm03-1' },
    { sub: '技术栈与读写合约', q: '手写：把用户输入的“1.5”USDC 转成链上整数；再把余额 <code>1234567891n</code>（6 位小数）显示成两位小数。', lv: '初', type: '手写代码',
      pts: ['输入用 <code>parseUnits(“1.5”, 6)</code>，得到 <code>1500000n</code>；显示用 <code>formatUnits</code> 再格式化。', '余额要向下截断：<code>1234567891n</code> 显示为 <code>1,234.56</code>，不是 1,234.57。否则“最大”按钮会因为余额不足失败。', 'decimals 从合约读取，以 (chainId, address) 为键缓存。USDC 通常 6 位，WBTC 8 位，多数代币 18 位，但同名代币在不同链上可能不同。', '全程用 bigint。JS number 只有 53 位有效精度，十进制小数也不精确（0.1 + 0.2 已经出错）。bigint 不能和 number 混算，也不能直接 <code>JSON.stringify</code>，存储时先转字符串。'],
      fu: ['算一算（示例）：WBTC 输入 0.0125，正确的链上整数是多少？误按 18 位解析差多少倍？（1,250,000；差 10<sup>10</sup> 倍。）', '支付金额应该向上还是向下取整？'],
      trap: '写死“USDC 就是 6 位”，或用 <code>Number(balance) / 1e6</code> 计算后四舍五入。', ref: 'm03-4' },
    { sub: '技术栈与读写合约', q: '手写：报价是 <code>quote</code>（bigint），滑点用基点 <code>bps</code> 表示，写出 minOut 的计算，并说明为什么不能先除后乘。', lv: '中', type: '手写代码',
      pts: ['<code>minOut = quote * (10000n - bps) / 10000n</code>，所有乘法做完再做一次除法。', '算一算（示例）：报价 <code>5_185_170_000n</code>（5,185.17 USDC），滑点 50 bps（0.5%）：5,185,170,000 × 9,950 ÷ 10,000 = 5,159,244,150，即 5,159.244150 USDC。', 'bigint 除法向零截断。先除后乘会在第一步把小数全部丢掉；合约里同理，用 mulDiv。', 'minOut 要写进交易参数，它是用户对抗价格变动和夹子攻击的唯一保护。默认 0.5%，超过 5% 强警告。', '提交前要用最新报价重算；报价超过 15–30 秒或新区块到来就刷新。'],
      fu: ['手续费按比例计算出小数时，显示给用户应向上还是向下取整？（用户要付的数向上取整。）', '滑点设大一点交易更容易成功，有什么代价？'],
      trap: '写成 <code>Number(quote) * 0.995</code>，或者先 <code>quote / 10000n</code> 再乘。', ref: ['m03-4', 'm03-11'] },
    { sub: '技术栈与读写合约', q: '用 wagmi / viem 实现一次完整的合约写入，说出每一步和每一步失败时怎么处理。', lv: '中', type: '手写代码',
      pts: ['五步：参数校验（金额、余额、链 ID）→ <code>simulateContract</code> → <code>writeContract</code> → <code>waitForTransactionReceipt</code> → invalidate 受影响的查询。wagmi 对应 <code>useSimulateContract</code>、<code>useWriteContract</code>、<code>useWaitForTransactionReceipt</code>。', '模拟在弹钱包之前进行：模拟失败就不弹钱包，展示原因，用户不会为必然失败的交易付 Gas。', '拿到 txHash 只代表已广播。必须等回执，status 为 success 才显示成功；reverted 要提示“执行失败，Gas 已扣”。', 'ERC-20 先读 allowance，不够就走 approve；授权回执成功后重读 allowance，再允许操作。默认精确授权。', '错误用 <code>BaseError</code> 的 <code>walk</code> 找具体类型：用户拒绝不提示；<code>InsufficientFundsError</code> 提示“余额不足以支付金额 + Gas”；RPC 超时交给 transport 的 fallback。'],
      fu: ['模拟成功，上链后为什么还会 revert？（模拟到打包之间状态会变：价格、余额、他人交易。）', '什么操作适合乐观更新？失败怎么回滚？'],
      trap: '拿到 txHash 就弹“成功”，或者授权交易一发出就放开“兑换”按钮。', ref: ['m03-5', 'm02-5'] },
    { sub: '技术栈与读写合约', q: '线上监控里大量出现“合约报错 0x…”一串十六进制，用户完全看不懂。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先看原始 revert 数据：前 4 字节是自定义错误的选择器（如 <code>error InsufficientBalance(uint256 need)</code>），后面是参数。', '根因通常是前端 ABI 里没有这个 error 定义，viem 解不出来。修法：把合约的 error 定义放进 ABI（最好用 @wagmi/cli 从合约构建产物生成，保持同步），或用 <code>decodeErrorResult({ abi, data })</code> 手动解码。', '解码后用 <code>BaseError.walk</code> 找到 <code>ContractFunctionRevertedError</code>，按 <code>errorName</code> 查一张“错误名 → 人话文案 → 前端动作”的映射表；只有 reason 字符串时显示“合约拒绝：…”。', '上报时按错误名聚合，拒签单独计数不进错误告警；某个错误名 1 小时内突增要告警。'],
      fu: ['依赖的是第三方合约（比如路由合约）的错误，怎么拿到它的 error 定义？', '为什么错误上报前要过滤签名和消息原文？'],
      trap: '把原始错误栈直接弹给用户，或者认为“报错看不懂是合约的问题”，不去补 ABI。', ref: ['m03-5', 'm03-3', 'm03-9'] },
    /* ---------- 钱包连接与链上数据 ---------- */
    { sub: '钱包连接与链上数据', q: 'EIP-1193、EIP-6963、WalletConnect 分别解决什么问题？用户装了好几个浏览器钱包，点“MetaMask”却弹出别的钱包，为什么？', lv: '初', type: '八股',
      pts: ['EIP-1193：注入式钱包对网页暴露的统一接口，核心是 <code>request({ method, params })</code> 和 <code>accountsChanged</code>、<code>chainChanged</code>、<code>disconnect</code> 事件。', '多钱包冲突的根因：大家都往 <code>window.ethereum</code> 上写，后加载的覆盖先加载的，网页拿到的是谁不确定。', 'EIP-6963：钱包通过 <code>eip6963:announceProvider</code> 事件各自报上名字、图标、rdns 和 provider，网页发 <code>eip6963:requestProvider</code> 收集列表，让用户自己选。wagmi 默认开启这种发现。', 'WalletConnect v2：网页和手机钱包之间经中继服务器加密通信，扫码或深链配对；用来连接不在同一个浏览器里的钱包。', '连接状态以钱包事件为准：监听账户和链变化，切账户要清掉上一个账户的数据和登录会话。'],
      fu: ['Next.js 服务端渲染时还拿不到钱包，页面怎么避免“未连接 → 已连接”的闪烁和水合报错？（wagmi 开 <code>ssr</code> 并用 cookie 存连接状态，或把钱包相关组件只在客户端渲染。）', '用户在钱包里切到一条 DApp 不支持的链，界面该怎么表现？'],
      trap: '直接读 <code>window.ethereum</code> 就认定是 MetaMask，或者用户切账户后还显示上一个账户的余额和登录态。', ref: 'm03-2' },
    { sub: '钱包连接与链上数据', q: '线上反馈：用户在钱包里从以太坊切到 Base 后，页面上的余额和授权额度仍是以太坊的数字，几秒后才变；偶尔还用旧数据放开了“兑换”按钮。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先看缓存键：自己写的 <code>useQuery</code> 的 queryKey 里没有 chainId（或没有账户地址），切链后命中了旧链的缓存。wagmi 自带的 Hook 会带上 chainId，自定义查询要自己加。', '再看合约地址：同一个代币在两条链上地址不同，地址表要按 chainId 取；用错链的地址去读，可能读到另一个合约或读不到。', '修法：queryKey 统一带 <code>[chainId, address, ...]</code>；切链和切账户时让按钮先回到“加载中”，数据就绪前不允许提交；提交前再按当前链重新模拟一次。', '读请求指定 chainId，不依赖“钱包当前在哪条链”；写之前比对钱包链和目标链，不一致先切链。', '验证：写一个 E2E 用例，连接后切链、切账户，断言按钮在新数据到达前是禁用的。'],
      fu: ['<code>placeholderData: keepPreviousData</code> 在这里为什么危险？', '用户同时开着两个标签页，一个切了链，另一个会怎样？'],
      trap: '只靠“切链后整页刷新”掩盖问题。根因是缓存键没有区分链和账户，旧数据会在别的地方再次出现。', ref: ['m03-3', 'm03-9'] },
    { sub: '钱包连接与链上数据', q: '同一个合约读请求（比如金库的总资产和份额价格），页面上有 5 个组件都要用。你怎么让它只发一次 RPC？新区块来了，谁负责让它失效？', lv: '中', type: '系统设计',
      pts: ['去重靠 TanStack Query 的 queryKey：键相同的查询在途时只发一次请求、结果共享。wagmi 的 <code>useReadContract</code> 会用 chainId、合约地址、函数名和参数生成键，所以 5 个组件只要参数完全一致就天然合并。', '实际出问题的地方是“参数看起来一样但键不同”：有的组件传 bigint、有的传字符串，有的带了 chainId、有的没带。做法是封一个 <code>useVaultState(chainId, vault)</code> 自定义 hook，所有组件只调它，组件里用 <code>select</code> 取自己要的那一小块，只在这一块变化时重渲染。', '不同函数的读请求合并成一次：<code>useReadContracts</code> 走 multicall，或在 viem 的 transport 上开 <code>batch</code>；同一区块的数据一次取完，也保证几个数字来自同一个区块，不会出现“总资产是新的、份额是旧的”。', '失效只在一处做：一个顶层组件订阅新区块（wagmi 的 <code>useBlockNumber({ watch: true })</code> 或 viem 的 <code>watchBlockNumber</code>），区块号变化时 <code>invalidateQueries</code> 只命中标记为“随区块变化”的键；decimals、symbol 这类不变的数据 <code>staleTime: Infinity</code>。', '自己的写操作单独处理：交易回执成功后，精确失效受影响的键（余额、授权、金库状态），不要整页 <code>invalidateQueries()</code>。'],
      fu: ['Arbitrum 这类出块很快的链，每个区块都失效会怎样？怎么调？（按时间节流，例如最多 4–5 秒失效一次；或者只在页面可见时订阅。）', '用户切到后台标签页一小时再回来，页面该怎么刷新？'],
      trap: '每个组件在 <code>useEffect</code> 里自己调 <code>publicClient.readContract</code>：5 个请求、没有缓存、几个数字还可能来自不同区块。', ref: ['m03-3', 'm03-9'] },
    /* ---------- 签名与交易状态 ---------- */
    { sub: '签名与交易状态', q: '讲一下 SIWE（Sign-In with Ethereum）登录的完整流程。和 EIP-712 签名有什么区别？前后端各要校验什么？', lv: '中', type: '八股',
      pts: ['流程：前端向后端要一次性 nonce → 拼出 EIP-4361 格式的消息（domain、address、uri、chainId、nonce、issuedAt、expirationTime）→ 钱包用 <code>personal_sign</code> 签名 → 后端验签并建立会话（HttpOnly Cookie）。', '后端必须校验：nonce 存在且一次性（用完即删）、domain 是自己的域名、chainId 在支持列表、未过期；然后验签。', 'personal_sign（EIP-191）签的是一段人能读的文本；EIP-712 签的是带类型和域（name、version、chainId、verifyingContract）的结构化数据，钱包能按字段展示，常用于链上要验的签名，如 Permit、链下订单。', '登录签名不花 Gas、不授权任何资产；它只证明“这个地址的控制者此刻同意登录这个域名”。', '合约钱包要用 ERC-1271 验签，未部署的智能账户用 ERC-6492；viem 的 <code>verifySiweMessage</code> 三种都支持。'],
      fu: ['钓鱼站把你的 SIWE 消息原样搬过去让用户签，能登录你的站吗？（domain 不符，钱包会警告，后端也会拒绝。）', '会话多久过期？用户在钱包里切了账户怎么办？'],
      trap: '前端自己生成 nonce，或者后端不删用过的 nonce。同一条签名就能被重放登录。', ref: 'm03-6' },
    { sub: '签名与交易状态', q: '用户点了“兑换”，钱包弹窗一直没回应（可能被挡在别的窗口后面，或者手机上的 WalletConnect 请求没送达），用户又点了一次。你的界面和状态机怎么防止发出两笔交易？', lv: '中', type: '场景排障',
      pts: ['根因：按钮只看“有没有在加载”，而 <code>writeContract</code> 的 Promise 在用户处理钱包弹窗前一直不返回。如果界面在超时后把状态重置为 idle，第二次点击会在钱包里再排一个确认请求，用户两个都点了就是两笔交易（nonce 不同，链上都会成功）。', '状态机：进入“待签名”后按钮禁用，文案改成“请在钱包中确认”，并提供“打开钱包”的入口（WalletConnect 场景是跳转深链）。这个状态只有三种出口：用户拒绝（4001）、拿到 hash、明确的错误。', '超时只改提示，不改状态：例如 60 秒后显示“钱包没有响应？你可以在钱包里拒绝这笔请求后重试”，不能自动回到 idle。', '防重入再加一道：用 ref 或 <code>useWriteContract</code> 的 <code>isPending</code> 拦住同一动作的第二次调用；已发出但未确认的交易按（chainId，账户）持久化，用户发起同类操作时先提示“你有一笔兑换还在处理中”。', '验证：E2E 里用 mock 连接器让签名一直不返回，连续点击两次，断言连接器只收到一次请求。'],
      fu: ['用户最后两笔都签了，界面上要怎么显示？（两条独立记录，各自追踪回执；不要把第二条当成“替换”。）', '同一个账户在两个标签页里同时点兑换，怎么办？'],
      trap: '给钱包请求加一个 10 秒的 <code>setTimeout</code>，超时就把按钮恢复成可点击。钱包里那个请求并没有消失。', ref: ['m03-5', 'm03-7'] },
    { sub: '签名与交易状态', q: '线上出现：用户在钱包里点了“加速”或“取消”后，DApp 一直显示“处理中”，有的还提示“交易失败”。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['根因：前端只盯着原 hash。加速是同 nonce、更高费用的新交易；取消是同 nonce、给自己转 0 的交易。新交易打包后，原 hash 永远不会有回执。', '修法：用 viem 的 <code>waitForTransactionReceipt</code> 并处理 <code>onReplaced</code>，它会按发送者和 nonce 找到替换交易。', '按 reason 分别处理：repriced 当作成功继续追踪新 hash；cancelled 显示“操作已取消”，恢复按钮，不用失败样式；replaced 提示“已被另一笔交易替换，请核对结果”。', 'Toast 和区块浏览器链接更新为新 hash；待处理交易持久化到 localStorage，重开页面后恢复追踪。', '验证：在测试网把小费设很低，故意卡住后点加速和取消，三种 reason 都走一遍。'],
      fu: ['替换交易的费用至少要比原交易高多少？（约 10%，以节点客户端配置为准。）', '页面关闭后用户才加速，重开页面时怎么恢复？'],
      trap: '把“原 hash 没有回执”当成交易失败。加速是替换，不是失败。', ref: ['m03-7', 'm08-6'] },
    { sub: '签名与交易状态', q: '产品要求“授权 + 兑换”一步完成。你有哪几种做法？EIP-5792 批量调用、EIP-7702 和 Permit 各适合什么情况？钱包不支持时怎么降级？', lv: '高', type: '八股',
      pts: ['三条路：Permit（EIP-2612）或 Permit2 先签名再在一笔交易里带上签名；EIP-5792 的 <code>wallet_sendCalls</code> 让钱包一次执行 approve + swap；最传统的是两笔交易依次确认。', 'Permit 只在代币支持 EIP-2612 时可用；Permit2 需要用户先对 Permit2 合约做过一次授权，之后每次只签名。签名不花 Gas，但签名本身就是授权，被钓鱼同样丢钱。', 'EIP-5792：先用 <code>wallet_getCapabilities</code> 查当前钱包和链是否支持 atomic 批量、Paymaster 等能力；发出后用 <code>wallet_getCallsStatus</code>（wagmi 的 <code>useCallsStatus</code>）查结果，拿到的是批次 id 而不是 txHash。', 'EIP-7702（2025 年 5 月 Pectra 升级上线）让 EOA 把代码委托给一个合约，钱包借此给普通账户提供批量和代付；DApp 不直接发 7702 授权，通过 5792 能力和钱包交互即可。', '降级：能力查询失败或不支持 atomic，就回到“先授权、再兑换”的两步流程，状态机要两种路径都覆盖。'],
      fu: ['批量里第二个调用失败，第一个 approve 会留下吗？（atomic 执行时整批回滚；非原子执行时可能留下。）', '用 Paymaster 代付 Gas，前端要额外展示什么？'],
      trap: '只做 <code>wallet_sendCalls</code> 一条路径，不查能力也不降级；或者把批次 id 当 txHash 去查回执。', ref: ['m03-5', 'm08-8', 'm02-5'] },
    /* ---------- 前端安全 ---------- */
    { sub: '前端安全', q: '无限授权、Permit、Permit2 有什么区别？你的 DApp 默认怎么选？发起签名前，界面上要让用户看到什么？', lv: '中', type: '八股',
      pts: ['<code>approve(spender, max)</code> 是链上交易，花 Gas，额度一直有效，spender 合约出事时用户的币全部暴露；精确授权只授权本次金额。', 'Permit（EIP-2612）和 Permit2 是链下 EIP-712 签名，带 spender、金额、deadline；签名不上链，钱包里看不到“授权记录”，钓鱼网站最爱诱导用户签这类消息。', '默认精确授权，确需长期授权时明确告知；Permit2 签名的 deadline 设短（例如 30 分钟内），金额与本次一致。', '签名前用人话写清：谁（spender，标出合约名并校验在白名单）、能动你多少什么币、到什么时候；不要让用户签一串看不懂的 hex。', '提供“我的授权”页或链接到授权管理工具，方便用户撤销。'],
      fu: ['用户签了一个 Permit2 签名但没上链，怎么作废它？（用同一 nonce 上链作废，或撤销对 Permit2 的授权。）', 'DApp 能不能读到用户在别的网站签过的 Permit2 签名？'],
      trap: '为了“少一次点击”默认无限授权，或者认为“只是签名、没发交易，所以不危险”。', ref: ['m03-6', 'm02-5', 'm03-8'] },
    { sub: '前端安全', q: '设计一套 DApp 前端的防篡改方案：如果依赖包、CDN 或 DNS 被攻破，攻击者改了页面上的合约地址或交易数据，怎么尽量拦住、尽快发现？', lv: '高', type: '系统设计',
      pts: ['先讲真实事件：2025 年 2 月 Bybit 约 15 亿美元被盗，攻击者改了 Safe{Wallet} 前端的 JS，只对 Bybit 的冷钱包替换交易内容；2023 年 12 月 Ledger Connect Kit 的 npm 包被投毒，数小时内多个 DApp 用户被盗约 60 万美元；2024 年 7 月多家 DeFi 前端经 Squarespace 域名被劫持。', '依赖：锁定版本和 lockfile，CI 用 <code>npm ci</code>，新版本延迟采用并人工审 diff；关键依赖固定哈希；第三方脚本用 SRI。', '运行时：严格 CSP（禁止内联脚本、限制 <code>connect-src</code> 到自己的 RPC 和 API）；合约地址白名单只在一处硬编码，签名前校验 <code>to</code> 和解码后的 calldata 是否在白名单内。', '发布：构建可复现，产物哈希公开，可选 IPFS 部署并公布 CID；DNS 和注册商开账户锁和 2FA，CI 和 CDN 凭证最小权限。', '发现：线上定时抓取生产页面，比对脚本哈希和白名单；监控“签名请求里的目标地址不在白名单”的上报；预案里写好下线前端、发公告、联系钱包和安全团队的步骤。'],
      fu: ['用户怎么自己确认他打开的是没被篡改的前端？', '为什么说“签名前在钱包里核对交易”比前端防护更关键？'],
      trap: '只说“我们用 HTTPS”或“合约审计过了”。前端被篡改时，合约本身没有任何问题，钱照样会被转走。', ref: ['m03-8', 'm03-9'] },
    /* ---------- 工程化 ---------- */
    { sub: '工程化', q: '你要把 wagmi 升一个大版本（例如 v1 升 v2）。你怎么评估影响、怎么灰度，出了问题怎么回滚？', lv: '高', type: '场景排障',
      pts: ['先读官方迁移指南和变更记录，列出破坏性改动。以 v1 升 v2 为例：TanStack Query 变成必须自己安装的同级依赖；<code>usePrepareContractWrite</code> 被 <code>useSimulateContract</code> 取代，<code>useContractRead</code> / <code>useContractWrite</code> 改名为 <code>useReadContract</code> / <code>useWriteContract</code>；<code>useNetwork</code> 去掉，链信息从 <code>useAccount</code> 和 <code>useChainId</code> 取；<code>configureChains</code> 去掉，改为在 <code>createConfig</code> 里按链配置 transports；viem 也要同步升到 2.x。', '评估影响面：全仓搜索用到的 hook 和类型，按页面列清单；如果平时把 wagmi 包在自己的 hook 里（如 <code>useVaultState</code>），改动集中在少数文件。钱包连接器（WalletConnect、Coinbase SDK）和 UI 库（RainbowKit / AppKit）也要一起看兼容版本。', '验证：单元测试覆盖金额和状态机；组件测试用 mock 连接器跑“未连接、拒签、切链”；在 anvil fork 上跑授权、兑换、取消的 E2E；对比构建体积。', '灰度：构建产物不可变，先发预览环境内部用，再用 CDN 或边缘路由按比例放量（例如 5% → 25% → 100%），看连接成功率、签名拒绝率、交易 revert 率和 Sentry 新错误。', '回滚：重新发布上一版构建产物即可，不需要重新构建；lockfile 一起回退。升级 PR 只做升级，不夹带功能改动，回滚时不误伤。'],
      fu: ['升级后线上出现“部分用户连接后立刻断开”，只在某个钱包上。你怎么定位是 wagmi、连接器还是钱包的问题？', '为什么依赖升级 PR 里不要顺手改功能？'],
      trap: '直接改 package.json 版本号，修完类型报错就上线。类型通过不代表行为没变，钱包交互的边界情况只有 E2E 和灰度能发现。', ref: ['m03-9', 'm03-1'] },
  ],
  hands: [
    { t: '手写：金额工具 + 交易状态机（TypeScript，不依赖库）', time: '40 分钟',
      prompt: '<p>在线编码轮常见的题型：不让用 viem，考你对精度和交易生命周期的理解。要求：</p><ul><li><code>parseAmount(input, decimals)</code>：把用户输入的十进制字符串转成 bigint；拒绝负数、科学计数法、空串和超过 decimals 位的小数。</li><li><code>formatAmount(v, decimals, shown)</code>：向下截断到 shown 位小数，加千分位。</li><li><code>minOut(quote, bps)</code>。</li><li><code>txReducer(state, event)</code>：覆盖 模拟 → 待签名 → 已广播 → 成功 / 回滚，以及模拟失败、用户拒签、RPC 出错、交易被加速 / 取消 / 替换。</li><li>验收：<code>formatAmount(1234567891n, 6)</code> 得到 <code>1,234.56</code>；加速后旧 hash 迟到的回执不能改变状态；处理中重复点击提交不能发第二笔。</li></ul><p>面试里通常只要求写到 reducer，接 wagmi 的部分口头说清即可。</p>',
      ans: () => `<p>思路：金额全程用 bigint，用字符串拼接完成小数点移动，不经过 number。状态机用可辨识联合类型（discriminated union），每个状态只接受特定事件，其余事件原样返回，这样“重复点击”“迟到回执”“RPC 抖动”都不会把状态改错。</p>${code('ts', `
// 金额：全程 bigint，decimals 由调用方从合约读取
export function parseAmount(input: string, decimals: number): bigint {
  const s = input.trim();
  if (!/^\\d*\\.?\\d*$/.test(s) || s === '' || s === '.') throw new Error('金额格式不对');
  const [int, frac = ''] = s.split('.');
  if (frac.length > decimals) throw new Error('最多 ' + decimals + ' 位小数');
  return BigInt((int || '0') + frac.padEnd(decimals, '0'));
}

// 显示：向下截断到 shown 位，加千分位；用户看到的余额永远不超过真实余额
export function formatAmount(v: bigint, decimals: number, shown = 2): string {
  const neg = v < 0n, a = neg ? -v : v;
  const base = 10n ** BigInt(decimals);
  const int = a / base;
  const frac = (a % base).toString().padStart(decimals, '0').slice(0, shown);
  const intStr = int.toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');
  return (neg ? '-' : '') + intStr + (shown > 0 ? '.' + frac : '');
}

export const minOut = (quote: bigint, bps: bigint): bigint => quote * (10000n - bps) / 10000n;

// 交易状态机：每个状态只接受特定事件，其余事件忽略
export type Tx =
  | { s: 'idle' }
  | { s: 'simulating' }
  | { s: 'simFailed'; reason: string }
  | { s: 'signing' }
  | { s: 'rejected' }
  | { s: 'pending'; hash: string }
  | { s: 'confirmed'; hash: string }
  | { s: 'reverted'; hash: string }
  | { s: 'cancelled'; hash: string }
  | { s: 'replaced'; hash: string }
  | { s: 'error'; msg: string };

export type Ev =
  | { t: 'SUBMIT' }
  | { t: 'SIM_OK' }
  | { t: 'SIM_FAIL'; reason: string }
  | { t: 'USER_REJECTED' }
  | { t: 'BROADCAST'; hash: string }
  | { t: 'REPLACED'; reason: 'repriced' | 'cancelled' | 'replaced'; hash: string }
  | { t: 'RECEIPT'; hash: string; status: 'success' | 'reverted' }
  | { t: 'RPC_ERROR'; msg: string }
  | { t: 'RESET' };

export function txReducer(st: Tx, ev: Ev): Tx {
  if (ev.t === 'RESET') return { s: 'idle' };
  switch (st.s) {
    case 'idle': case 'simFailed': case 'rejected': case 'error':
    case 'confirmed': case 'reverted': case 'cancelled': case 'replaced':
      return ev.t === 'SUBMIT' ? { s: 'simulating' } : st;
    case 'simulating':
      if (ev.t === 'SIM_OK') return { s: 'signing' };
      if (ev.t === 'SIM_FAIL') return { s: 'simFailed', reason: ev.reason };
      if (ev.t === 'RPC_ERROR') return { s: 'error', msg: ev.msg };
      return st;
    case 'signing':
      if (ev.t === 'USER_REJECTED') return { s: 'rejected' };
      if (ev.t === 'BROADCAST') return { s: 'pending', hash: ev.hash };
      if (ev.t === 'RPC_ERROR') return { s: 'error', msg: ev.msg };
      return st;
    case 'pending':
      if (ev.t === 'REPLACED') {
        if (ev.reason === 'repriced') return { s: 'pending', hash: ev.hash }; // 加速：换 hash 继续等
        if (ev.reason === 'cancelled') return { s: 'cancelled', hash: ev.hash };
        return { s: 'replaced', hash: ev.hash }; // 被另一笔同 nonce 交易替换：提示用户核对
      }
      if (ev.t === 'RECEIPT' && ev.hash === st.hash)
        return ev.status === 'success' ? { s: 'confirmed', hash: ev.hash } : { s: 'reverted', hash: ev.hash };
      return st; // 迟到的旧 hash 回执、RPC 抖动都不改变状态，继续等
  }
}
`)}<p>测试用例（用 Node 自带的 <code>node:assert</code>，Node 22.6 以上可以直接运行 .ts 文件）：</p>${code('ts', `
import assert from 'node:assert/strict';
import { parseAmount, formatAmount, minOut, txReducer, type Tx, type Ev } from './tx.ts';

assert.equal(parseAmount('1.5', 6), 1_500_000n);
assert.equal(parseAmount('0.0125', 8), 1_250_000n);
assert.throws(() => parseAmount('1.1234567', 6));
assert.throws(() => parseAmount('1e3', 18));
assert.throws(() => parseAmount('-1', 18));
assert.equal(formatAmount(1234567891n, 6), '1,234.56');
assert.equal(formatAmount(999n, 6, 2), '0.00');
assert.equal(minOut(5_185_170_000n, 50n), 5_159_244_150n);

const run = (evs: Ev[]) => evs.reduce<Tx>(txReducer, { s: 'idle' });
const sent: Ev[] = [{ t: 'SUBMIT' }, { t: 'SIM_OK' }, { t: 'BROADCAST', hash: '0xa' }];
// 加速：旧 hash 的迟到回执被忽略，新 hash 的回执生效
assert.deepEqual(run([...sent, { t: 'REPLACED', reason: 'repriced', hash: '0xb' }, { t: 'RECEIPT', hash: '0xa', status: 'reverted' }]), { s: 'pending', hash: '0xb' });
assert.deepEqual(run([...sent, { t: 'REPLACED', reason: 'repriced', hash: '0xb' }, { t: 'RECEIPT', hash: '0xb', status: 'success' }]), { s: 'confirmed', hash: '0xb' });
assert.deepEqual(run([...sent, { t: 'REPLACED', reason: 'cancelled', hash: '0xc' }]), { s: 'cancelled', hash: '0xc' });
// 等回执时 RPC 超时：不算失败，继续等
assert.deepEqual(run([...sent, { t: 'RPC_ERROR', msg: 'timeout' }]), { s: 'pending', hash: '0xa' });
// 处理中重复点击提交：不再发第二笔
assert.deepEqual(run([...sent, { t: 'SUBMIT' }]), { s: 'pending', hash: '0xa' });
assert.deepEqual(run([{ t: 'SUBMIT' }, { t: 'SIM_OK' }, { t: 'USER_REJECTED' }]), { s: 'rejected' });
console.log('all passed');
`)}<p>接到 wagmi 上：<code>useSimulateContract</code> 的结果派发 SIM_OK / SIM_FAIL；<code>writeContract</code> 的 onSuccess 派发 BROADCAST，错误里 walk 到 <code>UserRejectedRequestError</code> 派发 USER_REJECTED；<code>waitForTransactionReceipt</code> 的 <code>onReplaced</code> 派发 REPLACED，返回的回执派发 RECEIPT。按钮文案和禁用状态全部从 state 派生，不另设布尔变量。</p><p>还缺什么（面试时主动说出来加分）：pending 状态要持久化到 localStorage（以 chainId + 账户为键），刷新页面后恢复追踪；“回执成功”之后还要考虑重组，金额大的操作可以等若干确认再显示“已完成”；reverted 要配上解码后的错误原因。</p>`,
      rubric: ['精度：全程 bigint，没有一处经过 number；截断方向正确，非法输入会被拒绝。', '状态完整：拒签、模拟失败、RPC 出错、回滚、加速、取消、替换都有对应状态，且拒签不按“失败”处理。', '健壮：迟到的旧 hash 回执和重复提交不会把状态改错；pending 时 RPC 抖动不判失败。', '可测：给出覆盖关键路径的测试用例，能说清怎么接到 wagmi 和怎么持久化。'] },
  ],
  proj: {
    best: [
      ['DEX 兑换前端：报价、授权、兑换、交易状态完整，部署到测试网并有 E2E 测试', '你能把一个真实 DeFi 交互做完整：精度、模拟、minOut、拒签、加速、回滚都处理了', ['m03-10', 'm03-11']],
      ['统一的链上数据层：自定义 hook + multicall + 按区块失效，附改造前后的 RPC 请求量', '你懂缓存和数据层，这是资深和基础设施方向的主考点', ['m03-3', 'm03-9']],
      ['凭证 / 徽章领取页：链下 EIP-712 签发，用户自己上链领取', '你能把 EIP-712 从签发、展示到合约验证串起来', ['m15-7', 'm14-7']],
      ['一页“前端安全设计说明”配合作品：CSP、依赖锁定、地址白名单、发布哈希', '你知道前端被篡改是 DApp 真实的丢钱路径，不只会写界面', ['m03-8']],
    ],
    resume: '<ul><li>用 Next.js + wagmi + viem 实现支持以太坊和 Base 的兑换前端：提交前模拟并按基点计算 minOut，处理拒签、模拟失败、加速、取消和回滚等交易状态；Playwright E2E 覆盖切链、拒签、授权不足 3 条关键路径（测试网地址和录屏见 README）。</li><li>把余额与授权读取收进统一的数据层（multicall + 按数据类型设置缓存时长 + 按区块精确失效），单个活跃用户每分钟 RPC 请求从约 120 次降到约 15 次（本地测试网口径，数字以你自己的实测为准）。</li><li>主导 wagmi v1 → v2 升级：封装层隔离改动，anvil fork 上跑 E2E 回归，按 5% / 25% / 100% 灰度放量，期间连接成功率无下降（以你自己的数据为准）。</li></ul>',
    avoid: [
      '只写“熟悉 Web3”“对接过钱包”，没有一个能打开的 DApp 链接或测试网合约地址。',
      '作品是照着教程搭的 Mint 页面，只有顺利路径：没有拒签、切链、回滚的处理，面试官一问就露底。',
      '代码里用 <code>Number</code> 或 <code>parseFloat</code> 处理金额，面试官看到就会扣分。',
      '把 ethers v5、web3.js、wagmi 全部列为“精通”，却说不清它们各自的定位。',
      '作品仓库里提交了私钥、助记词或 RPC Key。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · DeFi 前端组', turns: [
    ['面', '我们从你简历上的兑换前端开始。用户点“兑换”之后，到界面显示“成功”，中间发生了什么？'],
    ['差', '调 <code>writeContract</code>，钱包弹出来用户确认，拿到 hash 就提示成功，然后刷新余额。', '跳过了模拟和等回执两步。拿到 hash 只说明已广播，交易仍可能回滚；没有模拟，用户会为必然失败的交易付 Gas。'],
    ['好', '先用最新报价重算 minOut 并做参数校验，然后 <code>simulateContract</code>，模拟失败就不弹钱包，直接显示解码后的原因。模拟通过再 <code>writeContract</code>，拿到 hash 进入“处理中”，同时持久化。<code>waitForTransactionReceipt</code> 拿到回执，status 是 success 才显示成功，实际到手数量从回执里的 Transfer 日志解析；最后精确失效余额、授权和历史的查询。', '每一步都有明确的成功条件和失败出口，还提到了到手数量以日志为准。'],
    ['面', '钱包弹窗一直没反应，用户又点了一次兑换，会怎样？'],
    ['好', '我们的按钮从状态机派生，进入“待签名”就禁用，文案是“请在钱包中确认”，并给一个打开钱包的入口。超过 60 秒只换提示，不会自动恢复成可点击，因为钱包里的请求还在。真要重试，让用户先在钱包里拒绝，拿到 4001 后状态回到 idle。', '理解请求还挂在钱包里，没有用超时重置掩盖问题。'],
    ['面', '等回执的时候，用户在钱包里点了“加速”。你的界面会怎样？'],
    ['好', '加速是同 nonce、更高费用的新交易，原 hash 不会再有回执。我用 viem 的 <code>onReplaced</code>：reason 是 repriced 就换成新 hash 继续等；cancelled 显示“已取消”并恢复按钮；replaced 提示用户核对结果。旧 hash 迟到的事件在状态机里直接忽略。', '准确说出替换机制和三种 reason，并且考虑到迟到事件。'],
    ['面', '你们页面上金库的总资产、份额价格、用户余额，好几个组件都在用，你怎么组织这些读请求？'],
    ['差', '每个组件自己 <code>useEffect</code> 里读一次，再 <code>setInterval</code> 每 5 秒刷新。', '请求数随组件数线性增长，几个数字可能来自不同区块；后台标签页还在轮询，RPC 账单和 429 都会来。'],
    ['好', '封一个 <code>useVaultState</code>，用 <code>useReadContracts</code> 一次 multicall 取完，组件用 <code>select</code> 取自己那部分。顶层订阅新区块，节流后只失效“随区块变化”的键；decimals 这类永久缓存。自己的交易回执成功后精确失效受影响的键。', '去重、同区块一致性、失效策略都讲到了。'],
    ['面', '如果明天某个 npm 依赖被投毒，改掉了路由合约地址，你的设计里哪一层能拦住？'],
    ['差', '我们的合约审计过，而且全站 HTTPS，应该没问题。', '审计和 HTTPS 都防不住前端被篡改。2023 年 Ledger Connect Kit 和 2025 年 Bybit 事件里，合约本身都没有问题。'],
    ['好', '分三层。构建时：锁 lockfile、CI 用 <code>npm ci</code>、依赖升级人工审 diff。运行时：路由地址白名单只在一个模块里硬编码，发交易前校验 <code>to</code> 在白名单、解码 calldata 检查 recipient 是用户自己，不符就拒绝并上报；CSP 限制脚本和 <code>connect-src</code>。发现：定时抓生产页面比对脚本哈希。但如果攻击者能改整份 JS，前端自检也能被改掉，所以最后一道防线是用户在钱包里看清交易。', '分层清楚，知道每层能防什么、防不住什么。'],
    ['面', '最后一个，你说 RPC 请求降到原来的八分之一，怎么测的？'],
    ['好', '在 transport 外包一层计数，按方法和页面打点；用同一组脚本跑 10 分钟典型操作：打开兑换页、切两次代币、做一笔兑换、看历史。优化前约每分钟 120 次，优化后约 15 次。这是本地测试网口径，线上看的是 RPC 服务商面板的日请求量。', '说清测量方法、场景和口径，数字可信。'],
  ] },
  ask: [
    '前端用的是 wagmi + viem 还是自研封装？近期有没有大版本升级或从 ethers 迁移的计划？——判断技术栈新旧和入职后的工作内容。',
    '链上数据的缓存和失效规则是谁定的？有没有统一的数据层？——看前端基础设施的成熟度。',
    '前端出过安全事件或险情吗？发布流程里有哪些防篡改措施，谁有权限改生产前端？——看团队是否认真对待前端风险。',
    '交易相关的 E2E 测试怎么做？有没有在 fork 网络上跑的回归？——看工程成熟度。',
    '历史记录和统计数据从哪来，自建索引还是 The Graph？前端要不要碰后端？——了解岗位边界。',
    '产品现在最大的体验问题是什么？——了解你入职后的第一个项目。',
  ],
  red: [
    '面试作业是“做一个完整的 DApp”、要几十小时且不付费，或者作业内容就是对方正在开发的产品功能。',
    '要求你在自己电脑上克隆并运行对方的仓库或“测试脚本”，或者连接你自己的钱包签名、授权：这是针对开发者的常见诈骗手法，用来植入木马或盗币。',
    '项目方说不清公司主体和发薪主体，只用代币或 USDT 发工资，没有合同。',
    '产品主要是发币预售、Mint 页面和“拉盘”工具，团队对合规和用户资金安全毫不关心。',
    '前端生产发布不走 CI，任何人都能直接改 CDN 或服务器上的文件。',
  ],
  check: [
    '能不看资料写出 parseUnits / formatUnits 的等价实现，并说出显示余额为什么向下截断。',
    '能写出 minOut 的 bigint 计算，并解释为什么先乘后除。',
    '能说出一次合约写入的五步，以及每一步失败时界面显示什么。',
    '能解释 EIP-1193、EIP-6963、WalletConnect 的区别。',
    '能说清 5 个组件读同一合约时怎么只发一次请求，以及新区块和自己的交易分别怎么失效缓存。',
    '能说出钱包弹窗无响应时为什么不能超时重置状态。',
    '能说出交易被加速、取消、替换时前端分别怎么处理。',
    '能说出“授权 + 兑换一步完成”的三种做法和降级路径。',
    '能用 Bybit 或 Ledger Connect Kit 事件讲清前端被篡改的风险和分层防护。',
    '能讲一次依赖大版本升级的评估、灰度和回滚步骤。',
  ],
  sources: [
    ['Uniswap Labs：Senior Frontend Infrastructure Engineer', 'https://jobs.ashbyhq.com/uniswap/c9fe612e-7c29-47a4-b2a3-2a9d1185f5ef'],
    ['Xsolla：Senior Frontend Engineer（列出 EIP-1193、EIP-6963、EIP-712、viem、wagmi）', 'https://himalayas.app/companies/xsolla/jobs/senior-frontend-engineer'],
    ['V2EX：交易所招聘 Web3 前端工程师（2025 年 8 月）', 'https://v2ex.com/t/1155249'],
    ['Colony 公开的 Web App Developer take-home 题', 'https://github.com/iamsamgibbs/coding-challenge-transactions-list'],
    ['Coinbase：How Coinbase interviews for engineering roles', 'https://www.coinbase.com/blog/how-coinbase-interviews-for-engineering-roles'],
  ]
});
})();
