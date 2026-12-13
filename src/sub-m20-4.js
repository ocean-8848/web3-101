/* ---------- M20 前端与客户端 · 钱包客户端：M20.4 钱包前端工程师（插件 / React Native） ---------- */
(() => {
CUR = 'm20-4';
roleGuide({ id: 'm20-4', role: '钱包前端工程师（插件 / React Native）', nav: '钱包前端工程师（插件 / React Native）', title: 'M20.4 钱包前端工程师（插件 / React Native）：面试指导', desc: '讲清插件钱包的隔离与本地加密、MV3 后台回收、插件和手机共用的资产控制器、签名请求的解析与风险提示、加链和发版供应链；12 道高频题',
  alias: ['Software Engineer, Frontend (Extension & Mobile)', 'Senior Software Engineer, Frontend', 'Senior Software Engineer: Assets（MetaMask 按功能线命名）', 'Staff Software Engineer, Perpetuals', 'Senior Mobile Engineer (React Native)', 'Senior Frontend Engineer (Browser Extension)', '插件钱包前端', '区块链钱包开发工程师'],
  week: ['在插件和手机两端同时交付一个功能，例如新代币标准的资产展示或永续合约的下单入口。', '改钱包控制器（controller）里的资产状态：余额、代币列表、价格刷新，并补单元测试。', '跑 test-dapp 和端到端测试，修跨浏览器、跨机型的兼容问题。', '做代码评审，盯住私钥和解锁状态有没有流进界面层或日志。', '看性能看板：插件弹窗打开耗时、React Native 长列表掉帧，挑一项本周压下去。'],
  not: '不写节点接入、索引和资产聚合服务，那是 <a href="#m18-2">M18.2 钱包后端开发工程师（Web3 钱包）</a>；不实现 MPC 协议，那是 <a href="#m23-7">M23.7 MPC / 门限签名密码学工程师</a>。也不是 DApp 前端：DApp 前端调用钱包（见 <a href="#m20-1">M20.1</a>），这个岗位做被调用的那个钱包。只写 Swift / Kotlin、管密钥存储和设备安全的原生岗见 <a href="#m20-5">M20.5 钱包移动端工程师（iOS / Android）</a>。',
      duties: [
        ['Phantom：负责插件和官网的功能开发；牵头给 Phantom 接入新的区块链', '加一条链要改五层：派生路径、地址格式、余额与历史接口、签名请求的展示、provider 注入。按层列清单，逐层交付和测试', '问“给插件钱包加一条非 EVM 链，你改哪几层”；追问 Solana 交易和 EVM 交易在确认页上怎么展示', '一个同时支持 EVM 和 Solana 的最小插件钱包，README 写出加链清单（<a href="#m08-2">M08.2</a>、<a href="#m03-2">M03.2</a>）'],
        ['MetaMask Assets：在各客户端做 ERC-20、NFT、代币列表和详情页；维护管理资产状态的核心控制器；支持 RWA 这类新标准', '资产控制器负责发现代币、拉余额和价格、过滤垃圾币，插件和手机共用它。新标准上线时先扩数据模型，再改两端界面', '让你设计代币自动发现：列表从哪里来、怎么挡假币和空投钓鱼、多久刷新一次', '一个代币列表组件：bigint 精度、隐藏垃圾币、价格缺失时的显示（<a href="#m03-4">M03.4</a>、<a href="#m02-5">M02.5</a>）'],
        ['MetaMask Perpetuals：负责插件和手机端永续交易的技术架构；在不稳定的网络上做实时数据和可靠交互', '把下单、持仓、行情接进钱包；断网、切后台、MV3 后台被回收之后，界面状态要能恢复，订单不能重复提交', '场景题：用户点了两次下单，网络超时后又恢复，你怎么保证只成交一次；问 WebSocket 断线重连', '一段处理重连和幂等提交的代码，加上断网测试用例（<a href="#m03-7">M03.7</a>）'],
        ['Trust Wallet：用 React Native 做 iOS 和 Android 应用；搭手机和网页共用的组件与设计系统；解决复杂的性能瓶颈', '维护一套组件库给 App 和插件共用；用性能分析工具查冷启动慢和长列表掉帧；写原生模块调系统加密接口', '问 React Native 新架构（JSI、TurboModules）怎么调原生加密库；问长列表怎么优化', '一个 React Native Demo：导入助记词后调原生模块存进 Keychain / Keystore（<a href="#m03-12">M03.12</a>）'],
        ['国内钱包团队（V2EX 远程岗）：负责非托管钱包的助记词、私钥、签名和地址生成；前端用 React、React Native、Flutter 或 Tauri；接 Ledger、Trezor；做交易模拟和风险检测；参与浏览器插件', '小团队一人从派生、签名写到插件和 App；接硬件钱包时，App 只负责组交易和展示，签名在设备里完成', '问 BIP-32/44/49 的路径区别；问接硬件钱包时钱包端负责哪几步', '多链派生脚本，加一段 Ledger 签名的演示录屏（<a href="#m08-2">M08.2</a>、<a href="#m08-3">M08.3</a>）'],
      ],
      lv: ['初级 / 中级：React 和 TypeScript 基本功，bigint 金额，EIP-1193 与签名类型，讲清插件三层怎么通信。MetaMask Assets 要 3 年以上移动端加 3 年以上 Web 经验。', '资深 / Staff：多考插件和手机共用代码的架构、弱网下实时数据的正确性、带多个团队推进。Phantom 资深要 5 年以上，MetaMask Staff 要 8 年以上，并要有交易或金融这类不能出错的系统经验。'],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 20–30 分钟', '方向（插件、手机、网页）、主技术栈、英语、远程与时区、期望薪资', '说不清自己做的是“用钱包的 DApp”还是“钱包本身”'],
    ['技术一面：前端基础', '视频 60 分钟，常带一道在线编码', 'TypeScript、React 或 React Native、浏览器机制、异步与状态管理；一道中等算法或组件题', '基础不扎实只会讲 Web3 名词；不会解释 bigint 和金额精度'],
    ['技术二面：钱包专项', '60–90 分钟', '插件隔离、vault 加密、MV3 后台、EIP-1193 与签名类型、交易解析与风险提示、资产与代币发现', '把私钥或解锁状态放进内容脚本；把 EIP-712 签名说成“只是登录，没有风险”'],
    ['作业或系统设计', '带回家作业 2–4 天，或现场 60 分钟设计', '做一个小钱包功能（如签名确认页、多链资产页），或设计交易风险预检、插件和手机共用的状态层', '作业只做界面不处理错误和边界；设计题不谈失败时“放行还是拦截”'],
    ['负责人 / 文化面', '45 分钟', '项目深挖、一次线上事故、和产品与安全团队怎么协作；远程沟通', '事故复盘只讲“修好了”，讲不出影响面、止损和预防'],
  ],
  roundsNote: '<p>Glassdoor 上 MetaMask 候选人的自述是“初面 → 带回家的应用开发作业 → 终面”，全程约两周；Phantom 公开的资深前端（插件与 Web）岗位底薪区间是 18–22 万美元，另加股权。国内与新加坡团队（OKX Wallet、Bitget Wallet、OneKey 等）多为 2–3 轮技术面加 HR 面，二面专问钱包。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '连接协议：EIP-1193 方法、事件和错误码，EIP-6963，WalletConnect v2；站在钱包一侧用 test-dapp 跑一遍', ['m03-2', 'm03-12']],
      ['第 3–5 天', '写最小插件钱包：注入 provider → 内容脚本 → 后台；vault 用 PBKDF2 + AES-GCM 加密；待确认请求持久化，停掉 service worker 后仍能完成签名', ['m08-1', 'm03-8']],
      ['第 6–8 天', '签名请求的解析与风险提示：personal_sign、EIP-712、Permit、Permit2、无限授权；做本篇实操题', ['m03-6', 'm02-5', 'm00-6']],
      ['第 9–10 天', '资产层：代币发现与垃圾币过滤、bigint 精度、价格缺失；把资产控制器写成不依赖平台 API 的模块', ['m03-4', 'm08-2']],
      ['第 11–12 天', '交易状态：按 nonce 归组、加速和取消、多设备 nonce；加链清单', ['m03-7', 'm08-6']],
      ['第 13–14 天', '发版安全：供应链事件复盘、依赖锁定和构建比对；按本页 12 题和模拟面试各过一遍', ['m03-8', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '钱包与密码学基础：钱包分类、助记词与 HD、签名与广播、Nonce 与 Gas', ['m00-3', 'm08-1', 'm08-2', 'm08-3', 'm08-6', 'm08-7']],
      ['第 2 周', 'DApp 一侧：连接钱包、读写合约、单位精度、签名、交易状态；站在 DApp 的角度理解钱包要提供什么', ['m03-1', 'm03-2', 'm03-4', 'm03-5', 'm03-6', 'm03-7']],
      ['第 3 周', '钱包本身：写最小插件钱包和签名确认页；资产控制器和代币发现；补 React Native 与 WalletConnect', ['m03-12', 'm03-8', 'm15-1', 'm02-5']],
      ['第 4 周（前半）', '新账户形态：ERC-4337、EIP-7702、嵌入式钱包；钱包确认页怎么展示这些签名', ['m08-8', 'm08-12']],
      ['第 4 周（后半）', '安全与面试：前端与供应链事件复盘、钓鱼签名样本；整理作品 README，按本页题目和模拟面试过两遍', ['m00-6', 'm03-8', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 连接与签名 ---------- */
    { sub: '连接与签名', q: 'EIP-1193 规定了钱包对象的什么接口？4001、4902、-32002 这几个错误码分别该怎么处理？站在钱包一侧，你什么时候该返回它们？', lv: '初', type: '八股',
      pts: ['EIP-1193：一个 <code>request({ method, params })</code> 方法，加上 <code>accountsChanged</code>、<code>chainChanged</code>、<code>connect</code>、<code>disconnect</code> 等事件。chainId 是十六进制字符串，如 Base 的 8453 = <code>0x2105</code>。', '4001 是用户拒绝：钱包在用户点“拒绝”或关掉弹窗时返回；DApp 应安静恢复按钮，不弹红框、不上报错误。', '4902 是钱包不认识这条链：钱包在 <code>wallet_switchEthereumChain</code> 遇到未添加的链时返回（通行约定，不是 EIP-1193 本身定义的）；DApp 改调 <code>wallet_addEthereumChain</code>。', '-32002 是同一站点已有相同请求在等待：钱包应排队或拒绝重复请求，而不是叠出多个弹窗；DApp 提示“请打开钱包处理待确认请求”。', '钱包一侧还要做：<code>eth_requestAccounts</code> 才弹授权，<code>eth_accounts</code> 只返回已授权给这个站点的账户，未授权返回空数组。'],
      fu: ['用户连接后在钱包里切了账户，钱包要对哪些站点发 <code>accountsChanged</code>？（只对已授权这个账户的站点，且只给它看得到的账户。）', '<code>eth_requestAccounts</code> 和 <code>eth_accounts</code> 有什么区别？', '钱包一侧怎么支持 EIP-6963？（页面加载时派发 <code>eip6963:announceProvider</code>，detail 里是冻结的 info（uuid、name、icon、rdns）和 provider；同时监听 <code>eip6963:requestProvider</code>，收到就再广播一次。）'],
      trap: '钱包把所有账户地址都暴露给任何站点，或者 DApp 把 4001 当错误上报告警。前者泄露隐私，后者制造噪音。', ref: 'm03-2' },
    { sub: '连接与签名', q: 'personal_sign 和 eth_signTypedData_v4（EIP-712）有什么区别？为什么它们都以 0x19 开头？钱包确认页分别该怎么展示？', lv: '初', type: '八股',
      pts: ['personal_sign 对任意字节签名，钱包先加 EIP-191 前缀“\\x19Ethereum Signed Message:\\n + 长度”再哈希。确认页展示 UTF-8 文本；不是可读文本时展示十六进制并提示风险。', 'EIP-712 签带类型的结构体：domain（name、version、chainId、verifyingContract）、types、primaryType、message。digest = keccak256(0x19 0x01 ‖ domainSeparator ‖ hashStruct(message))。', '0x19 开头的数据不是合法的 RLP 交易，也不是已分配的 EIP-2718 交易类型，所以消息签名不会被当成交易广播。', '确认页：EIP-712 按字段逐项展示，并突出 verifyingContract 和 chainId；domain 的 chainId 和当前链不一致时警告或拒绝。', '老的 <code>eth_sign</code> 直接签 32 字节哈希，用户无法知道签的是什么（可能是一笔交易的哈希），主流钱包已默认禁用。'],
      fu: ['SIWE 登录消息里，钱包要校验哪个字段防钓鱼？（domain 要和发起请求的站点一致。）', '合约里怎样验 personal_sign 签名？'],
      trap: '以为前缀能防重放。前缀只保证“它不是交易”，防重放靠消息里的 nonce、链 ID、合约地址和有效期。', ref: ['m03-6', 'm02-9'] },
    /* ---------- 插件架构与资产状态 ---------- */
    { sub: '插件架构与资产状态', q: '浏览器插件钱包由后台、内容脚本和注入网页的 provider 三部分组成。它们之间怎么隔离、怎么通信？私钥在本地怎么加密保存？', lv: '中', type: '八股',
      pts: ['注入脚本跑在网页自己的 JS 环境里，挂出 provider，网页可以随意读写它；内容脚本跑在扩展的“隔离世界”，和网页共享 DOM，不共享 JS 变量；后台（Manifest V3 下是 service worker）跑在扩展自己的源里，网页碰不到。', '链路：网页调 <code>request()</code> → 注入脚本 <code>window.postMessage</code> → 内容脚本通过 <code>chrome.runtime</code> 消息或端口转给后台 → 原路返回。私钥、解锁状态和签名只在后台。', '站点来源不信网页自己报的：后台从运行时提供的发送方信息（<code>sender.origin</code> / <code>sender.tab</code>）取 origin，按站点记录授权。确认框由扩展自己的弹窗渲染，不画在网页 DOM 里。', '本地加密：用户密码加盐后经慢哈希（PBKDF2、scrypt 等，高迭代次数）派生密钥，用 AES-GCM 加密助记词和私钥，密文（vault）存在扩展本地存储里，密码本身不保存。', '解锁后明文只留在后台内存；MV3 的 service worker 可能被浏览器停掉，需要跨重启保持解锁时用只在内存、不落盘的 <code>chrome.storage.session</code>，并设置自动锁定。'],
      fu: ['网页被 XSS 了，攻击者能拿到私钥吗？（拿不到，但能以这个站点的身份发签名请求，所以确认页必须把交易解释清楚。）', 'vault 文件被偷走会怎样？（可以离线暴力猜密码，难度取决于密码强度和 KDF 迭代次数。）', '扩展依赖的 npm 包被投毒怎么办？（锁版本、审每次更新；MetaMask 用 LavaMoat 限制每个依赖能访问的能力。）'],
      trap: '以为内容脚本和网页完全隔离，可以放敏感数据。内容脚本和网页共享 DOM，网页能伪造 postMessage 消息。私钥和解锁状态只能放在后台。', ref: ['m03-8', 'm08-1'] },
    { sub: '插件架构与资产状态', q: '用户反馈：插件钱包放一会儿不动，再在 DApp 里点“连接”或“签名”，有时弹窗是空白、有时请求一直没有响应。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先复现：Manifest V3 的后台是 service worker，Chrome 文档写明空闲约 30 秒会被停掉；在 <code>chrome://serviceworker-internals</code> 或扩展管理页看它是否已停止，对照请求发出的时间。', '根因通常是把状态只放在 service worker 的全局变量里：待确认请求表、站点授权缓存、解锁状态、和内容脚本之间的端口。worker 被停后这些全没了，弹窗按请求 id 去取数据取不到，就是空白页。', '修法：待确认请求写进 <code>chrome.storage.session</code>（内存、不落盘）或 <code>chrome.storage.local</code>（不含秘密的部分）；弹窗打开时从存储恢复；启动时重建状态，不假设全局变量还在。', '端口断开要处理：内容脚本监听 <code>onDisconnect</code>，在下一次请求时重连；对超时的请求给 DApp 返回明确的错误，而不是永远挂起。', '不要用定时器“保活”硬撑：这违背 MV3 的设计、耗电，也可能被商店审核拒绝。修完加一条自动化测试：手动停掉 worker 后再发请求，必须能完成。'],
      fu: ['用户点了“确认”，签名还没返回 worker 就被停了，会不会签两次？怎么保证幂等？（请求带 id，签名结果按 id 落存储，DApp 重试时直接返回已有结果。）', 'Firefox 的 MV3 后台和 Chrome 有什么不同？（Firefox 用事件页面，不是 service worker，需要分别测试。）'],
      trap: '认为“后台常驻，状态放内存就行”。那是 MV2 时代的后台页面；MV3 下必须假设后台随时会被重启。', ref: ['m03-8', 'm08-1'] },
    { sub: '插件架构与资产状态', q: '同一个资产控制器（余额、代币列表、价格）要同时跑在插件的 MV3 service worker 和 React Native 里。状态放在哪、怎么持久化、后台被回收或 App 切到后台后怎么恢复？', lv: '高', type: '系统设计',
      pts: ['控制器写成纯 TypeScript 模块，不直接调用平台 API：存储、网络、定时、消息都通过注入的适配器提供（插件用 <code>chrome.storage</code>，手机用 MMKV 或 AsyncStorage 这类存储）。MetaMask 就把这类控制器放在插件和手机共用的 core 仓库里。', '单一数据源：状态只在控制器里，界面拿快照并订阅变化。插件里弹窗通过端口或消息从后台取状态；手机里控制器和界面在同一个进程。界面不要绕过控制器自己去拉余额，否则会出现两个版本的“真相”。', '持久化：只存可以重建、不含秘密的部分（代币列表、用户隐藏的代币、带时间戳的余额缓存）；秘密只在 vault 里。状态带版本号，升级时跑迁移函数，老用户的数据不会读坏。', '恢复：启动或被唤醒时先从存储恢复并标记为“可能过期”，界面显示缓存值和更新时间，同时按需刷新。MV3 下周期任务用 <code>chrome.alarms</code> 而不是常驻定时器；手机切到后台暂停轮询，回到前台立刻刷新一次。', '并发：刷新按（链，账户）去重，同一时间只有一个在途请求；用户切账户时取消旧账户的刷新，防止旧结果写回新账户。'],
      fu: ['插件弹窗每次打开都要等 2 秒才出余额，怎么优化？（先显示持久化的缓存值和时间，后台刷新后再更新。）', '状态结构要改字段，几百万老用户的本地数据怎么办？'],
      trap: '把状态放在 service worker 的全局变量里，或者让插件和手机各写一套资产逻辑。前者一回收就丢，后者两端行为慢慢对不上。', ref: ['m03-9', 'm08-1'] },
    { sub: '插件架构与资产状态', q: '用户地址上出现了一个新代币或 NFT。你按什么规则决定显示、隐藏，还是标成可疑？多久刷新一次？', lv: '中', type: '八股',
      pts: ['来源有三类：可信代币列表（团队维护或社区列表）、按地址扫描到的持仓（索引服务或转账事件）、用户手动添加。只有第一类和第三类默认显示。', '扫描到但不在可信列表里的代币，默认折叠到“未验证”或直接隐藏。可疑特征：名字或符号里带网址、“claim”“reward”之类字样；符号和知名代币相同但合约地址不同；没有流动性或价格；被批量空投给大量地址；合约未验证。', '展示安全：代币名、符号、NFT 元数据都按纯文本渲染，不自动生成链接；NFT 图片经代理加载，不内联 SVG。', '交易记录里的零额转账和地址投毒（攻击者用首尾相似的地址给你转小额）要过滤或标注，提示用户不要从历史记录复制地址。', '刷新节奏：当前链和当前账户的余额在打开时和新区块到来时刷新（节流）；代币列表按天更新；价格按分钟级缓存。允许用户隐藏和举报，举报结果回流到规则里。'],
      fu: ['一个真实项目方的新代币被你们误判为垃圾币，怎么处理？（申诉渠道和人工复核，规则要有白名单覆盖。）', '价格拿不到时，总资产怎么显示？（不把它当 0 计入，标注“部分资产无价格”。）'],
      trap: '把扫描到的所有代币都显示出来，或者把代币名当 HTML 渲染。垃圾空投的目的就是让用户点进钓鱼网站签名。', ref: ['m03-4', 'm02-5', 'm00-6'] },
    { sub: '插件架构与资产状态', q: '给 Phantom 这类钱包加一条新链（例如在 EVM 和 Solana 之外加比特币），你按什么顺序改哪几层？哪一层最容易漏测？', lv: '中', type: '系统设计',
      pts: ['第一层，密钥和地址：曲线、派生路径、地址编码（比特币还要选 BIP-84 或 BIP-86 地址类型）；用其他主流钱包的公开测试向量做对照测试。', '第二层，数据：节点或索引服务提供余额、历史、手续费估算；比特币是 UTXO 模型，余额是未花费输出之和，历史和确认数的展示都和账户模型不同。', '第三层，交易：构造、手续费、签名、广播和状态追踪（比特币的 RBF 加速和 EVM 的同 nonce 替换不是一回事）。', '第四层，展示：确认页怎么把这条链的交易翻译成人话、地址校验和链选择；第五层，DApp 接入：这条链的连接标准（Solana 用 Wallet Standard，比特币生态有各家的 provider 约定），注入和授权。', '上线：功能开关按比例放量；最容易漏测的是派生兼容（用户从别的钱包导入后“余额不见了”）和确认页的解析边界（看不懂的交易被显示成空白而不是“无法解析”）。'],
      fu: ['用户从别的钱包导入助记词后说余额是 0，你先查什么？（派生路径和地址类型。）', '新链的节点服务商挂了，钱包里这条链怎么降级？'],
      trap: '只做“能收能发”就上线，确认页对新链交易只显示原始字节；或者派生路径只按自己的理解写，不和其他钱包对照。', ref: ['m08-2', 'm08-3', 'm03-2'] },
    /* ---------- 交易解析与风险提示 ---------- */
    { sub: '交易解析与风险提示', q: 'DApp 发来一笔 <code>eth_sendTransaction</code>，钱包确认页要怎么把它“翻译”给用户？解码、模拟、标签各做什么？', lv: '中', type: '八股',
      pts: ['解码：取 calldata 前 4 字节选择器，优先用已验证合约的 ABI 解析参数，4byte 一类公共库只兜底；选择器会碰撞，解析失败或有歧义时明确写“无法解析”。', '识别高风险方法：<code>approve</code> / <code>increaseAllowance</code>（看额度是否无限）、<code>setApprovalForAll(true)</code>、<code>transferFrom</code>、代理合约的升级方法、Multicall 里嵌套的调用。', '模拟：用 <code>eth_call</code> 状态覆盖、<code>eth_simulateV1</code> 或 <code>debug_traceCall</code>，也可接第三方模拟服务，算出“签完后你的资产会怎样变化”（转出什么、收到什么、授权给谁）。模拟结果是在当前状态下算的，上链时状态可能变了，要标注。', '标签与情报：收款方或 spender 是否是已知协议、是否是第一次交互、是否在黑名单或地址投毒名单里；合约是否刚部署、是否未验证。', '展示顺序：先结论（“你将转出 1,000 USDC，授权 Uniswap 无限动用 USDC”），再细节；风险分级用颜色和必须勾选的二次确认，不让用户一路点“下一步”。'],
      fu: ['模拟结果说“没有资产变化”，签完却被盗了，可能是什么原因？（授权类操作不立即转账；合约按区块号或调用者分支，模拟时和上链时走不同路径。）', '用户在没有模拟服务的小链上发交易，确认页怎么降级？'],
      trap: '只展示原始十六进制或只展示 To 地址和 Gas。用户看不懂就会盲签，钓鱼正是利用这一点。', ref: ['m03-5', 'm02-5'] },
    { sub: '交易解析与风险提示', q: '用户投诉：他在一个空投网站上签了个“登录签名”，没发任何交易，几分钟后钱包里的 USDC 被转空了。你作为钱包团队怎么复盘？钱包要改什么？', lv: '中', type: '场景排障',
      pts: ['先还原签名内容：从用户本地的签名历史或钱包日志里找到那次 <code>eth_signTypedData_v4</code> 请求。大概率是 Permit2 的 <code>PermitSingle</code> / <code>PermitBatch</code>，或代币自带的 EIP-2612 <code>Permit</code>。', '再看链上：攻击者用这份签名调 Permit2 的 <code>permit</code> 写入授权，再 <code>transferFrom</code> 把币转走。用户之前给 Permit2 做过无限 approve，所以链下签名就够了，不需要用户再发交易。', '止损建议：撤销对 Permit2 的授权或把对应额度改成 0（Permit2 的 <code>lockdown</code> 可以撤销所有 spender），检查其他代币的授权；资产已转走就只能报案和追踪。', '钱包要改：识别 Permit、Permit2、DAI 风格 permit、各类订单签名（如 Seaport）为“授权类签名”，按交易同级展示 spender、额度、期限；spender 是 EOA 或新部署合约时强警告。', '把这份样本加进风险提示的回归测试；对 domain 的站点来源做匹配，签名请求来自和 domain 名称毫不相关的网站时提示。'],
      fu: ['为什么钓鱼者偏爱签名而不是交易？（签名不花 Gas、不出现在链上，很多用户以为“签名无害”。）', 'personal_sign 能不能被用来盗币？（单独不能，但如果合约用它验证授权，同样危险。）'],
      trap: '回复用户“签名不会动你的资产”。授权类签名就是资产授权，等同于一笔 approve 交易。', ref: ['m03-6', 'm00-6', 'm02-5'] },
    { sub: '交易解析与风险提示', q: '设计一个钱包内置的交易安全预检服务：每次签名前给出风险等级和解释。要求覆盖插件和手机端，签名弹窗打开后 1 秒内出结果。', lv: '高', type: '系统设计',
      pts: ['分层：客户端本地做离线可做的事（解码、授权识别、地址簿和首次交互判断、白名单），服务端做模拟、地址与合约情报、钓鱼域名库；两层结果合并展示。', '时延预算（量级）：本地解码几十毫秒；服务端模拟和情报并行查询，设 600–800 毫秒超时；先显示本地结果，服务端结果到达后再补，超时明确写“未完成安全检查”。', '失败策略要分级：服务不可用时“放行但降级提示”，命中高危规则（如向黑名单地址授权、域名在钓鱼库）时“默认拦截、允许用户强制继续并二次确认”。不能让服务端宕机变成全网无法转账。', '隐私：服务端只拿必要字段，不绑定用户身份；域名和地址可以做哈希前缀查询；在设置里说明并允许关闭。', '运营：情报库热更新、误报申诉渠道（项目方被误判）；指标看拦截率、用户强制继续率、事后被盗回溯命中率；规则和模拟结果都有回归样本集。'],
      fu: ['模拟服务被攻击者“针对”怎么办？（合约检测到模拟环境走无害分支，需要多种模拟方式交叉验证、对可疑合约标注。）', '这个服务要不要支持 Solana？差别在哪？（Solana 交易一次带多条指令、账户列表显式，模拟接口是 <code>simulateTransaction</code>。）'],
      trap: '把所有判断都放服务端同步调用，服务一慢就卡住签名；或者把“检查失败”默默当成“安全”。', ref: ['m03-8', 'm03-6', 'm08-9'] },
    /* ---------- 交易状态与发版 ---------- */
    { sub: '交易状态与发版', q: '用户反馈：他发了一笔转账卡在 pending，点了“加速”后钱包里出现两条记录，一条成功、一条一直显示 pending；他在另一台手机上用同一账户又发了一笔也卡住了。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先讲清规则：同一账户同一 nonce 只能上链一笔。“加速”是用同一 nonce、更高费用发一笔替换交易；geth 默认要求 maxFeePerGas 和 maxPriorityFeePerGas 都至少提高 10% 才接受替换。', '“两条记录”是因为钱包把原交易和替换交易当成两笔独立交易跟踪。正确做法：按 (账户, 链, nonce) 归组，组内任意一笔上链，其余标为“已被替换”，不再轮询。', '另一台手机卡住：两台设备各自缓存了本地 nonce。手机 B 发交易时用了已被占用或跳过的 nonce，前面有空洞就会一直排队。修法：发交易前用 <code>eth_getTransactionCount(addr, “pending”)</code> 和本地待发队列取较大值，并定期和链上对账。', '界面：pending 超过阈值时给出“加速”和“取消”（同 nonce 给自己转 0 并加价）；替换失败（费用不够、原交易已上链）要给出人话错误。', '加监控与测试：本地 nonce 和链上 nonce 的偏差、pending 时长分布；用本地链跑“加速、取消、多设备并发”三个用例。'],
      fu: ['用户换了 RPC 节点后，pending 交易“消失”了，为什么？（交易只在原节点的交易池里，新节点没见过。）', 'EIP-1559 链和 L2 上，“加速”的定价策略有什么不同？'],
      trap: '只按交易哈希跟踪状态。替换交易哈希不同、nonce 相同，按哈希跟踪一定会出现“永远 pending”的幽灵记录。', ref: ['m03-7', 'm08-6', 'm08-7'] },
    { sub: '交易状态与发版', q: '凌晨有用户报告：更新到插件钱包新版本后，多个账户的资产被转走。你是值班的客户端工程师，怎么处理？之后发版流程怎么改？', lv: '高', type: '场景排障',
      pts: ['先止血：确认受影响版本号后，立即在商店后台下架或回滚该版本，发布干净的新版本；通过官网、社媒、应用内公告告诉用户“不要打开或解锁该版本，更新到 x.y.z，已暴露助记词的账户尽快转移资产”。', '定位：对比商店里的发布包和仓库对应提交的构建产物，找出多出来的代码；查它在哪一步进来：依赖包被投毒、CI 被入侵、发布凭证（商店 API 密钥）泄露、内部人员。2025 年 12 月 Trust Wallet 插件 2.68 版就被植入了读取助记词的代码，损失约 850 万美元，公司承诺赔付。', '评估影响：恶意代码读取了什么（助记词、私钥、仅地址）、外发到哪个域名、哪些用户在窗口期解锁过；受影响地址列表交给安全团队做链上追踪。', '发版流程改进：依赖锁版本并审查每次更新；构建可复现，发布包与源码构建结果比对哈希；商店发布凭证只放在受保护的流水线里，发布需要两人审批；灰度发布并监控异常外联。', '运行时防御：严格的扩展 CSP，只允许连接白名单域名；对第三方依赖做能力隔离（如 LavaMoat），让被投毒的包拿不到网络和存储。'],
      fu: ['2025 年 9 月 chalk、debug 等 npm 包被投毒，恶意代码会挂钩 <code>window.ethereum.request</code> 改写收款地址。钱包和 DApp 各受什么影响？', '为什么“已更新到新版本”不能代替“转移资产”？（助记词一旦泄露，攻击者随时可以转走。）'],
      trap: '先花几个小时查根因，再决定是否下架。用户在窗口期每解锁一次就多一个受害者，止血必须先于定位。', ref: ['m03-8', 'm16-4'] },
  ],
  hands: [
    { t: '手写：签名确认页的风险提示模块（授权、NFT 全部授权、Permit、Permit2）', time: '45 分钟',
      prompt: '<p>插件钱包后台收到 DApp 的请求，在弹窗打开前要生成一组“人话提示”。用 TypeScript 实现 <code>explain(req, seen)</code>，不使用任何第三方库：</p><ul><li><code>req</code> 是 <code>eth_sendTransaction</code>（参数是交易对象）或 <code>eth_signTypedData_v4</code>（参数是地址和 JSON 字符串）。</li><li>交易：识别 <code>transfer</code>、<code>approve</code>、<code>increaseAllowance</code>、<code>setApprovalForAll</code>；无限授权、NFT 全部授权标为 danger；额度为 0 识别为撤销授权；不认识的方法提示“无法解析”；参数长度不对直接拒绝。</li><li>签名：识别 EIP-2612 <code>Permit</code> 和 Permit2（地址 <code>0x000000000022D473030F116dDEE9F6B43aC78BA3</code>）的 <code>PermitSingle</code> / <code>PermitBatch</code>，都标为 danger。</li><li><code>seen</code> 是用户交互过的地址集合，第一次交互的对象要额外提示。</li></ul><p>验收：对 USDC 发起 <code>approve(spender, 2^256-1)</code> 应输出“无限授权”的 danger 和“第一次交互”的 warn。</p>',
      ans: () => `<p>思路：交易按“选择器 → 方法 → 固定位置取参数”解析，ABI 编码里每个参数占 32 字节，地址取后 20 字节；签名按 primaryType 和 verifyingContract 判断。只做确定能看懂的事，看不懂就明说，不猜。</p>${code('ts', `
type Tx = { from: string; to?: string; value?: string; data?: string }
type Req =
  | { method: 'eth_sendTransaction'; params: [Tx] }
  | { method: 'eth_signTypedData_v4'; params: [string, string] }
type Hint = { level: 'info' | 'warn' | 'danger'; text: string }

const MAX = (1n << 256n) - 1n
const PERMIT2 = '0x000000000022d473030f116ddee9f6b43ac78ba3'
// 选择器 → 方法。生产上先用已验证合约的 ABI，4byte 库只兜底（选择器可能碰撞）
const SEL: Record<string, string> = {
  '0xa9059cbb': 'transfer',
  '0x095ea7b3': 'approve',
  '0x39509351': 'increaseAllowance',
  '0xa22cb465': 'setApprovalForAll',
}
const word = (d: string, i: number) => d.slice(10 + i * 64, 10 + (i + 1) * 64)
const asAddr = (w: string) => '0x' + w.slice(24)
const asInt = (w: string) => BigInt('0x' + w)

export function explain(req: Req, seen: Set<string>): Hint[] {
  return req.method === 'eth_sendTransaction' ? explainTx(req.params[0], seen) : explainTyped(req.params[1])
}

function explainTx(tx: Tx, seen: Set<string>): Hint[] {
  const out: Hint[] = []
  if (!tx.to) return [{ level: 'warn', text: '部署合约：确认你知道自己在部署什么' }]
  const value = BigInt(tx.value ?? '0x0')
  if (value > 0n) out.push({ level: 'info', text: '转出原生币 ' + value + ' wei' })
  const data = (tx.data ?? '0x').toLowerCase()
  if (data === '0x') return out
  const sel = data.slice(0, 10)
  const name = SEL[sel]
  if (!name) return [...out, { level: 'warn', text: '未知方法 ' + sel + '：看不懂，先模拟看余额变化' }]
  if (data.length < 10 + 64 * 2) return [{ level: 'danger', text: name + ' 参数长度不对，拒绝解析' }]
  const who = asAddr(word(data, 0))
  const amt = asInt(word(data, 1))
  if (name === 'setApprovalForAll') {
    if (amt === 1n) out.push({ level: 'danger', text: '把合约 ' + tx.to + ' 里你的全部 NFT 交给 ' + who + ' 处置' })
    else out.push({ level: 'info', text: '撤销 ' + who + ' 的 NFT 全部授权' })
  } else if (name === 'transfer') {
    out.push({ level: 'info', text: '向 ' + who + ' 转代币 ' + tx.to + '，数量 ' + amt + '（最小单位）' })
  } else if (amt === 0n) {
    out.push({ level: 'info', text: '撤销 ' + who + ' 对代币 ' + tx.to + ' 的授权' })
  } else {
    out.push({ level: amt === MAX ? 'danger' : 'warn',
      text: '授权 ' + who + ' 动用代币 ' + tx.to + '，额度 ' + (amt === MAX ? '无限' : String(amt)) })
  }
  if (!seen.has(who)) out.push({ level: 'warn', text: who + ' 是你第一次交互的地址' })
  return out
}

function explainTyped(json: string): Hint[] {
  let td: any
  try { td = JSON.parse(json) } catch { return [{ level: 'danger', text: '签名数据不是合法 JSON，拒绝' }] }
  const vc = String(td.domain?.verifyingContract ?? '').toLowerCase()
  const m = td.message ?? {}
  if (td.primaryType === 'Permit' && 'spender' in m) {
    return [{ level: 'danger', text: '链下授权（EIP-2612）：' + m.spender + ' 可动用代币 ' + vc +
      '，额度 ' + m.value + '，截止 ' + m.deadline + '。签名即生效，不需要你再发交易' }]
  }
  if (vc === PERMIT2 && (td.primaryType === 'PermitSingle' || td.primaryType === 'PermitBatch')) {
    const n = Array.isArray(m.details) ? m.details.length : 1
    return [{ level: 'danger', text: 'Permit2 授权：' + m.spender + ' 可动用 ' + n + ' 种代币，截止 ' + m.sigDeadline }]
  }
  return [{ level: 'info', text: '结构化签名 ' + td.primaryType + '，验证合约 ' + (vc || '无') }]
}
`)}<p>按验收用例走一遍：data 前 4 字节是 <code>0x095ea7b3</code>，对应 approve；第 1 个参数取后 20 字节得到 spender，第 2 个参数等于 2^256−1，输出“额度 无限”的 danger；spender 不在 <code>seen</code> 里，再输出一条 warn。</p><p>参考解已用 Node 的类型剥离直接运行，覆盖无限授权、撤销授权、NFT 全部授权、未知方法、参数过短、Permit、Permit2、非法 JSON 八个用例。</p><p>已知简化（面试时主动说出来加分）：没有检查地址参数高 12 字节是否全为 0（不规范的编码可能是攻击）；金额没有按代币 decimals 换算（要查 <code>decimals()</code> 并用 bigint 格式化）；没有展开 Multicall 和 Safe 交易里嵌套的调用；Permit2 的 <code>PermitTransferFrom</code>（一次性转账签名）、Seaport 订单、EIP-7702 授权也属于高危签名，要继续补；domain 的 chainId 应和当前链比对。</p>`,
      rubric: ['正确性：选择器和参数位置正确，地址取后 20 字节，金额全程 bigint，不用 number。', '风险分级合理：无限授权、NFT 全部授权、Permit、Permit2 是 danger；撤销授权是 info，不吓唬用户。', '看不懂就明说：未知方法、长度不对、非法 JSON 都有明确输出，不静默放过。', '能主动说出至少 3 个“还没覆盖”的高危场景（Multicall 嵌套、Safe delegatecall、PermitTransferFrom、7702 授权、chainId 不一致）。', '能说清这个模块放在后台还是弹窗里跑，以及它和服务端模拟怎么配合。'] },
  ],
  proj: {
    best: [
      ['最小插件钱包：EIP-1193 provider + EIP-6963 广播 + 后台签名 + vault 加密，停掉 service worker 后请求不丢', '你懂插件三层隔离、站点授权、本地加密和 MV3 生命周期，不是只会用钱包的 DApp 开发者', ['m03-2', 'm08-1', 'm03-8']],
      ['签名确认页与风险提示：交易解码、授权识别、Permit / Permit2 样本测试', '你能把交易“翻译”给用户，这是钱包客户端最核心的价值', ['m03-6', 'm02-5', 'm00-6']],
      ['资产控制器：不依赖平台 API，插件和 React Native 共用，带代币过滤规则和状态迁移测试', '你能写出两端共用、可恢复、可升级的状态层', ['m03-4', 'm03-12']],
    ],
    resume: '<ul><li>用 TypeScript 从零实现 Manifest V3 插件钱包：EIP-1193 provider 与 EIP-6963 广播、按站点授权、PBKDF2 + AES-GCM 本地加密；待确认请求持久化到 <code>chrome.storage.session</code>，后台被回收后请求不丢，并用自动化测试覆盖“停掉 service worker 后再签名”的场景。</li><li>实现签名确认页的风险提示：解析 approve、setApprovalForAll、EIP-2612 Permit、Permit2 等 8 类请求，收集 30 个公开的钓鱼签名样本做回归测试，全部给出 danger 提示（数字以你自己的样本集为准）。</li><li>把资产逻辑抽成平台无关的控制器，插件和 React Native Demo 共用；弹窗先显示缓存再刷新，打开到出余额从约 1.8 秒降到约 0.3 秒（本机口径，以你自己的实测为准）。</li></ul>',
    avoid: [
      '只写“熟悉 Web3、精通钱包开发”，却说不出做的是钱包本身还是接钱包的 DApp。',
      '作品里把助记词明文存在 localStorage，或者直接 fork 开源钱包改个名字，面试官一问细节就露馅。',
      '作品仓库里提交了真实的助记词或私钥，哪怕是“测试用的”。面试官会直接判定安全意识不合格。',
      '堆砌 4337、7702、MPC、ZK 名词，但没有一个能讲清调用链。',
      '只写功能不写安全设计：没有提到授权识别、钓鱼防护、发版流程中的任何一项。',
    ]
  },
  mock: { scene: '技术二面 · 70 分钟 · 插件钱包组', turns: [
    ['面', '说说你们插件钱包的私钥从“用户输入助记词”到“签出一笔交易”，在哪些地方出现过、以什么形式出现。'],
    ['差', '用户导入后我们存在 localStorage 里，用的时候取出来签名。', '明文落盘，任何能读扩展存储的恶意依赖或本地恶意软件都能拿走；也没说清在哪个进程里签名。'],
    ['好', '导入页在扩展自己的弹窗里，助记词只经过弹窗和后台。后台用用户密码经 PBKDF2 派生密钥，AES-GCM 加密后存本地；明文只在解锁后的后台内存里，签名也在后台。网页和内容脚本只拿到地址和签名结果。自动锁定后清掉内存里的密钥。', '按“输入、存储、使用、销毁”讲全生命周期，并点明了进程边界。'],
    ['面', 'MV3 的后台随时会被停掉，你们解锁状态怎么保持？'],
    ['好', '派生出的密钥放 <code>chrome.storage.session</code>，它只在内存里、浏览器关了就没了，不会落盘；后台重启后从那里恢复。自动锁定由一个时间戳判断，不依赖定时器常驻。', '知道 session 存储的特性，也避开了“定时器保活”的坑。'],
    ['面', '好。一个网站发来 <code>eth_signTypedData_v4</code>，primaryType 是 PermitSingle，你们弹窗怎么展示？'],
    ['差', '展示 JSON 内容，用户自己看，签不签是他的事。', '把判断丢给用户。Permit2 签名正是最常见的钓鱼手段，钱包不解释等于帮攻击者。'],
    ['好', '识别 verifyingContract 是 Permit2，就按授权处理：顶部写“授权 X 动用你的 USDC，额度无限，到某日期前有效，签名即生效”；spender 是 EOA 或第一次交互的合约时标红，需要勾选“我了解风险”。同时比对 domain 的 chainId 和当前链。', '把签名当授权看，展示结论而不是原始数据，并给出分级和二次确认。'],
    ['面', '如果网站给的 calldata 里嵌套了 Multicall，里面有一条 approve，你能看出来吗？'],
    ['差', '我们只看最外层的方法名，是 multicall 就显示“批量调用”。', '攻击者最喜欢把危险调用藏在批量调用里，只看外层等于没看。'],
    ['好', '对已知的 Multicall 和路由合约递归解码，把内层每一条都列出来，风险取最高的那条；解不开的部分明确写“有 N 条调用无法解析”。再叠加模拟结果，看最终资产和授权变化。', '递归解析加上模拟兜底，且承认解析的边界。'],
    ['面', '最后一个问题：你们发版的时候，怎么保证商店里的包就是仓库里的代码？'],
    ['好', '构建在受保护的 CI 里跑、依赖锁版本；产物哈希和从同一提交重新构建的结果比对；商店发布凭证只在流水线里，发布需要两人审批；先灰度，监控有没有新的外联域名。Trust Wallet 2025 年 12 月的事件就是发布包里多了读取助记词的代码，这些环节都是为了在用户更新前发现它。', '用真实事件说明每个环节防的是什么，说服力强。'],
  ] },
  ask: [
    '钱包的签名和密钥代码是自研的还是基于开源库？客户端团队能不能改这部分？——判断你接触的是核心还是外围。',
    '交易模拟和风险情报是自建还是接第三方？误报和漏报怎么处理？——看安全提示是不是团队重点。',
    '插件、手机、桌面是一套代码还是分开的？发版节奏和审批流程是什么样的？——了解工程成熟度和发版风险。',
    '团队最近一次和钱包安全相关的事故或险情是什么？怎么复盘的？——看安全文化。',
    '这个岗位会不会参与新链接入，比如 Solana、比特币？——了解技术栈的广度。',
    '入职后前三个月最可能做的项目是什么？——判断岗位是否和你的方向一致。',
  ],
  red: [
    '面试或“技术测试”要求你在自己的电脑上克隆并运行对方的仓库、安装某个插件或连接钱包签名：这是针对 Web3 开发者的常见木马和盗币手法。',
    '公司说不清钱包是否开源、是否经过安全审计，或者把“托管用户助记词到服务器”说成“云备份功能”。',
    '要求你用个人钱包收 USDT 工资且没有合同，或说不清发薪主体。',
    '把大量真实功能开发当作带回家作业（如“做完整的多链钱包”），且要求几周时间：可能在白嫖开发。',
  ],
  check: [
    '能画出插件钱包三层结构和一次 <code>request()</code> 的消息链路，说出私钥只在哪一层。',
    '能说出 vault 加密用的 KDF 和对称算法，以及 MV3 下解锁状态和待确认请求放在哪里。',
    '能说出 4001、4902、-32002 的含义和钱包一侧什么时候返回它们，以及 EIP-6963 的两个事件。',
    '能讲清 personal_sign 和 EIP-712 的区别，以及确认页分别怎么展示。',
    '能设计一个插件和手机共用的资产控制器：状态位置、持久化、迁移和恢复。',
    '能说出代币显示、隐藏和标为可疑的规则。',
    '能按层列出加一条新链要改的地方，并说出最容易漏测的两处。',
    '能在 45 分钟内写出本篇实操题，并说出至少 3 个没覆盖的高危场景。',
    '能复述一次 Permit2 钓鱼的完整链路和钱包的改进点。',
    '能讲清“加速”和“取消”的原理、按 nonce 归组，以及插件发版被投毒时先止血再定位。',
  ],
  sources: [
    ['Glassdoor：MetaMask 面试评价', 'https://www.glassdoor.sg/Interview/MetaMask-Interview-E3857496-RVW91341766.htm'],
    ['Chrome 开发者文档：扩展 service worker 的生命周期', 'https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle'],
    ['The Block：Trust Wallet 插件事件（2025 年 12 月）', 'https://www.theblock.co/news/regulation/2025-12-25-trust-wallet-extension-incident-383735'],
    ['Check Point：2025 年 9 月 npm 投毒事件分析', 'https://blog.checkpoint.com/crypto/the-great-npm-heist-september-2025/'],
    ['ERC-7730：结构化数据清晰签名格式', 'https://eips.ethereum.org/EIPS/eip-7730'],
  ]
});
})();
