/* ---------- M20 前端与客户端 · 钱包客户端：M20.4 钱包前端 / 移动端工程师 ---------- */
(() => {
CUR = 'm20-4';
roleGuide({ id: 'm20-4', uid: 'job-wallet-ui', role: '钱包前端 / 移动端工程师', nav: '钱包前端 / 移动端工程师', title: 'M20.4 钱包前端 / 移动端工程师：面试指导', desc: '讲清插件钱包的隔离与本地加密、MV3 后台回收、插件和手机共用的资产控制器、签名请求的解析与风险提示、加链和发版供应链，以及助记词在手机上怎么存、Root 与 Hook 设备的取舍、证书固定与 App 证明、MPC 库的跨语言绑定、2-of-3 恢复和无助记词钱包；18 道高频题',
  alias: ['Software Engineer, Frontend (Extension & Mobile)', 'Senior Software Engineer, Frontend', 'Senior Software Engineer: Assets（MetaMask 按功能线命名）', 'Staff Software Engineer, Perpetuals', 'Senior Mobile Engineer (React Native)', 'Senior Frontend Engineer (Browser Extension)', 'Software Engineer, Mobile (iOS / Android)', 'Senior Android Developer - Cryptographic', 'Staff iOS Software Engineer, Bitcoin', 'Senior Software Engineer - Mobile (React Native/iOS/Android)', 'Software Engineer, Mobile, Web3', '钱包前端工程师（插件 / React Native）', '钱包移动端工程师（iOS / Android）', '插件钱包前端', '区块链钱包开发工程师', '区块链钱包 iOS 开发工程师', '移动端开发工程师（Web3 钱包）'],
  week: ['在插件和手机两端同时交付一个功能，例如新代币标准的资产展示或永续合约的下单入口。', '改钱包控制器（controller）里的资产状态：余额、代币列表、价格刷新，并补单元测试。', '和 iOS、Android、后端对齐接口（API / Proto），让一次签名流程在各端行为一致。', '写或改原生安全模块：Keystore / Keychain 存储、生物识别解锁、证书固定；用 gomobile 或 Rust 绑定接入 MPC、签名核心库，排查跨语言调用的崩溃和内存问题。', '做代码评审，盯住私钥和解锁状态有没有流进界面层或日志。', '看性能和稳定性看板：插件弹窗打开耗时、React Native 长列表掉帧、冷启动、ANR 和崩溃率，挑一项本周压下去。', '跑 test-dapp 和端到端测试，修跨浏览器、跨机型的兼容问题；准备发版的灰度比例、商店审核材料和回滚预案。'],
  not: '不写节点接入、索引和资产聚合服务，那是 <a href="#m18-2">M18.2 钱包后端开发工程师（Web3 钱包）</a>；不写签名服务端、也不设计 MPC 协议本身，那是 <a href="#m23-7">M23.7 MPC / 密钥管理与签名平台工程师</a>，这个岗位把协议库接进插件和 App。也不是 DApp 前端：DApp 前端调用钱包（见 <a href="#m20-1">M20.1</a>），这个岗位做被调用的那个钱包；也不是移动端攻防研究岗（OKX、币安单独招）。真实招聘里这份工作常挂两种标题：Phantom、MetaMask、Trust Wallet 招的是 Frontend、按功能线命名的工程师（如 Assets、Perpetuals）或 Mobile Engineer (React Native)，JD 重 TypeScript、插件架构、两端共用的业务层和签名展示；币安、Block、Bitget 招的是原生 Android / iOS，JD 重 Keystore / Secure Enclave、MPC 或硬件签名流程、Root 与 Hook 防护；BitGo、OKX 的移动端岗原生和 React Native 都收。看 JD 里写的是 TypeScript / 插件还是 Swift / Kotlin / 密钥存储，就知道偏哪一边。交易所 App 的行情、下单、卡业务也挂 Mobile Engineer 标题，投递前先看团队是不是钱包。',
      duties: [
        ['Phantom：负责插件和官网的功能开发；牵头给 Phantom 接入新的区块链', '加一条链要改五层：派生路径、地址格式、余额与历史接口、签名请求的展示、provider 注入。按层列清单，逐层交付和测试', '问“给插件钱包加一条非 EVM 链，你改哪几层”；追问 Solana 交易和 EVM 交易在确认页上怎么展示', '一个同时支持 EVM 和 Solana 的最小插件钱包，README 写出加链清单（<a href="#m08-2">M08.2</a>、<a href="#m03-2">M03.2</a>）'],
        ['MetaMask Assets：在各客户端做 ERC-20、NFT、代币列表和详情页；维护管理资产状态的核心控制器；支持 RWA 这类新标准', '资产控制器负责发现代币、拉余额和价格、过滤垃圾币，插件和手机共用它。新标准上线时先扩数据模型，再改两端界面', '让你设计代币自动发现：列表从哪里来、怎么挡假币和空投钓鱼、多久刷新一次', '一个代币列表组件：bigint 精度、隐藏垃圾币、价格缺失时的显示（<a href="#m03-4">M03.4</a>、<a href="#m02-5">M02.5</a>）'],
        ['MetaMask Perpetuals：负责插件和手机端永续交易的技术架构；在不稳定的网络上做实时数据和可靠交互', '把下单、持仓、行情接进钱包；断网、切后台、MV3 后台被回收之后，界面状态要能恢复，订单不能重复提交', '场景题：用户点了两次下单，网络超时后又恢复，你怎么保证只成交一次；问 WebSocket 断线重连', '一段处理重连和幂等提交的代码，加上断网测试用例（<a href="#m03-7">M03.7</a>）'],
        ['Trust Wallet：用 React Native 做 iOS 和 Android 应用；搭手机和网页共用的组件与设计系统；解决复杂的性能瓶颈', '维护一套组件库给 App 和插件共用；用性能分析工具查冷启动慢和长列表掉帧；写原生模块调系统加密接口', '问 React Native 新架构（JSI、TurboModules）怎么调原生加密库；问长列表怎么优化', '一个 React Native Demo：导入助记词后调原生模块存进 Keychain / Keystore（<a href="#m03-12">M03.12</a>）'],
        ['国内钱包团队（V2EX 远程岗）：负责非托管钱包的助记词、私钥、签名和地址生成；前端用 React、React Native、Flutter 或 Tauri；接 Ledger、Trezor；做交易模拟和风险检测；参与浏览器插件', '小团队一人从派生、签名写到插件和 App；接硬件钱包时，App 只负责组交易和展示，签名在设备里完成', '问 BIP-32/44/49 的路径区别；问接硬件钱包时钱包端负责哪几步', '多链派生脚本，加一段 Ledger 签名的演示录屏（<a href="#m08-2">M08.2</a>、<a href="#m08-3">M08.3</a>）'],
        ['币安：负责 MPC 钱包 Android 客户端的功能和架构，参与密钥管理、MPC 签名流程、设备绑定的客户端实现；要求熟悉 KeyStore、加密存储、证书固定、代码混淆，懂逆向、Hook、Root 检测、反调试', '把 Go 写的 MPC 核心库用 gomobile 包成 Android 模块，签名时手机分片和服务端分片多轮通信；敏感页面禁截屏，检测到 Root 或 Hook 时降级为只读、禁止导出助记词，私钥字节用完立即清零', '问 MPC 钱包在手机上存的是什么、丢了手机怎么恢复、gomobile 绑定的线程和内存问题；给一台 Root 过的手机，问你的 App 还能做什么、该拦什么', '一张手机分片的存储与恢复方案图，加一份移动端威胁清单：截屏、剪贴板、Root、Hook、备份泄露，每条写防法和局限（<a href="#m08-5">M08.5</a>、<a href="#m00-6">M00.6</a>）'],
        ['Block（Cash App、Bitkey）：负责比特币、稳定币和非托管钱包的 iOS 功能；主持跨团队架构评审，定 iOS 技术规范', 'App 和 Bitkey 硬件配合：App 组交易，设备签名，App 合并后广播；用 Swift 写多个 App 共用的框架', '系统设计：手机、硬件、服务端三把钥匙的 2-of-3 钱包，丢了一把怎么恢复', '一个外部签名的演示：App 构造交易，另一个进程或设备签名，App 合并广播（<a href="#m08-3">M08.3</a>、<a href="#m08-4">M08.4</a>）'],
        ['BitGo：做零售用户管理和转出数字资产的 App；加分项是安全存储、证书固定、越狱和 Root 检测、生物识别、App 证明（attestation）', '接 App Attest / Play Integrity，让后端只信任正版 App 发来的请求；处理离线、缓存和出错恢复', '问 App 证明能防什么、防不了什么；问弱网下转账请求被重复提交怎么办', '一个 App 证明加幂等提交的小 Demo，README 写清能防和防不了的攻击'],
      ],
      lv: ['初级 / 中级：React 和 TypeScript 基本功，或平台基本功（生命周期、并发、内存、Jetpack 或 SwiftUI）；bigint 金额，EIP-1193 与签名类型，讲清插件三层怎么通信、助记词在手机上怎么存。MetaMask Assets 要 3 年以上移动端加 3 年以上 Web 经验；OKX 中级移动端岗原生和跨端经验都收。', '资深 / Staff：多考插件和手机共用代码的架构、弱网下实时数据的正确性、Root 环境下的防护、App 证明、跨语言绑定密码库，以及硬件或 MPC 签名流程的系统设计、带人和定规范。Phantom 资深要 5 年以上，币安资深要 5 年以上原生 Android；MetaMask Staff 要 8 年以上，并要有交易或金融这类不能出错的系统经验；Block Staff 要 12 年以上软件经验。'],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 20–30 分钟', '方向（插件、网页、手机；原生还是跨端）、主技术栈、英语、远程与时区、工作地和工作签证、期望薪资', '说不清自己做的是“用钱包的 DApp”还是“钱包本身”、是原生层还是业务层；海外岗位没有当地工作权（OKX 新加坡岗写明优先已有工作权的人）'],
    ['技术一面：前端或平台基础', '视频 60 分钟，常带一道在线编码', '前端方向考 TypeScript、React 或 React Native、浏览器机制、异步与状态管理；原生方向考生命周期、并发（协程 / GCD / Swift Concurrency）、内存与泄漏、渲染与列表、网络层', '基础不扎实只会讲 Web3 名词；不会解释 bigint 和金额精度；说不清主线程上不能做什么'],
    ['技术二面：钱包专项', '60–90 分钟', '插件隔离、vault 加密、MV3 后台、EIP-1193 与签名类型、交易解析与风险提示、资产与代币发现', '把私钥或解锁状态放进内容脚本；把 EIP-712 签名说成“只是登录，没有风险”'],
    ['技术二面：移动安全（原生方向）', '60–90 分钟', 'Keystore / Keychain、Secure Enclave 与 StrongBox 的限制、生物识别、截屏与剪贴板、Root 与 Hook、证书固定、App 证明', '说“私钥放进 Secure Enclave 里签名”；把 Root 检测当成可靠防线'],
    ['作业或系统设计', '带回家作业 2–4 天，或现场 60 分钟设计', '做一个小钱包功能（如签名确认页、多链资产页），或设计交易风险预检、插件和手机共用的状态层、MPC 分片存储与恢复、手机 + 硬件 + 服务端的 2-of-3', '作业只做界面不处理错误和边界；设计题不谈失败时“放行还是拦截”，不讲丢手机、换手机、服务端不可用时怎么办'],
    ['负责人 / 文化面', '45 分钟', '项目深挖、一次线上事故或崩溃、和产品与安全团队怎么协作、跨时区远程沟通；部分公司会问你怎么用 AI 编码工具交付需求', '事故复盘只讲“修好了”，讲不出影响面、止损和预防'],
  ],
  roundsNote: '<p>Glassdoor 上 MetaMask 候选人的自述是“初面 → 带回家的应用开发作业 → 终面”，全程约两周。国内与新加坡团队（OKX Wallet、Bitget Wallet、OneKey 等）多为 2–3 轮技术面加 HR 面，二面专问钱包。原生方向一面和普通移动端岗位一样考平台基本功，二面专问密钥存储和设备安全，资深岗加一轮签名流程的系统设计：币安的 MPC 钱包 Android 岗把逆向、Hook、Root 检测、反调试写进了要求；BitGo 把安全存储、证书固定、越狱和 Root 检测、生物识别、App 证明列为加分项；OKX 的移动端岗写明原生或 React Native / Flutter 都可以，并要求把 AI 编码工具用进日常工作流。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '连接协议与派生：EIP-1193 方法、事件和错误码，EIP-6963，WalletConnect v2；用测试助记词派生 ETH、BTC、SOL 地址并和主流钱包对照', ['m03-2', 'm08-2', 'm03-12']],
      ['第 3–4 天', '写最小插件钱包：注入 provider → 内容脚本 → 后台；vault 用 PBKDF2 + AES-GCM 加密；待确认请求持久化，停掉 service worker 后仍能完成签名', ['m08-1', 'm03-8']],
      ['第 5–6 天', '签名请求的解析与风险提示：personal_sign、EIP-712、Permit、Permit2、无限授权；做第一道实操题', ['m03-6', 'm02-5', 'm00-6']],
      ['第 7–8 天', '资产层与交易状态：代币发现与垃圾币过滤、bigint 精度、平台无关的资产控制器；按 nonce 归组、加速和取消', ['m03-4', 'm03-7', 'm08-6']],
      ['第 9–11 天', '手机端安全：iOS Keychain 与 Secure Enclave、Android Keystore 与 StrongBox；截屏、Root 与 Hook、证书固定、App 证明；做第二道实操题', ['m03-12', 'm08-12', 'm00-6']],
      ['第 12–14 天', 'MPC、2-of-3 恢复与发版安全：分片存哪、丢手机怎么恢复、供应链事件复盘；按本页 18 题和模拟面试各过一遍', ['m08-5', 'm08-4', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '钱包与密码学基础：钱包分类、助记词与 HD、签名与广播、Nonce 与 Gas', ['m00-3', 'm08-1', 'm08-2', 'm08-3', 'm08-6', 'm08-7']],
      ['第 2 周', 'DApp 一侧：连接钱包、读写合约、单位精度、签名、交易状态；站在 DApp 的角度理解钱包要提供什么', ['m03-1', 'm03-2', 'm03-4', 'm03-5', 'm03-6', 'm03-7']],
      ['第 3 周（前半）', '钱包本身：写最小插件钱包和签名确认页；资产控制器和代币发现；补 React Native 与 WalletConnect', ['m03-12', 'm03-8', 'm15-1', 'm02-5']],
      ['第 3 周（后半）', '手机端：安全存储、生物识别、Root 与 Hook、证书固定与 App 证明；MPC、多签和恢复流程', ['m03-12', 'm08-4', 'm08-5', 'm08-9']],
      ['第 4 周（前半）', '新账户形态：ERC-4337、EIP-7702、Passkey、嵌入式钱包；硬件签名与所见即所签', ['m08-8', 'm08-12', 'm03-8']],
      ['第 4 周（后半）', '安全与面试：前端与供应链事件复盘、钓鱼签名样本；整理作品 README 和威胁清单，按本页题目和模拟面试过两遍', ['m00-6', 'm03-8', 'm16-5']],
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
    { sub: '插件架构与资产状态', q: '同一个资产控制器（余额、代币列表、价格）要同时跑在插件的 MV3 service worker 和 React Native 里。状态放在哪、怎么持久化、后台被回收或 App 切到后台后怎么恢复？扫描到的新代币按什么规则显示或隐藏？', lv: '高', type: '系统设计',
      pts: ['控制器写成纯 TypeScript 模块，不直接调用平台 API：存储、网络、定时、消息都通过注入的适配器提供（插件用 <code>chrome.storage</code>，手机用 MMKV 或 AsyncStorage 这类存储）。MetaMask 就把这类控制器放在插件和手机共用的 core 仓库里。', '单一数据源：状态只在控制器里，界面拿快照并订阅变化。插件里弹窗通过端口或消息从后台取状态；手机里控制器和界面在同一个进程。界面不要绕过控制器自己去拉余额，否则会出现两个版本的“真相”。', '持久化：只存可以重建、不含秘密的部分（代币列表、用户隐藏的代币、带时间戳的余额缓存）；秘密只在 vault 里。状态带版本号，升级时跑迁移函数，老用户的数据不会读坏。', '恢复：启动或被唤醒时先从存储恢复并标记为“可能过期”，界面显示缓存值和更新时间，同时按需刷新。MV3 下周期任务用 <code>chrome.alarms</code> 而不是常驻定时器；手机切到后台暂停轮询，回到前台立刻刷新一次。', '并发：刷新按（链，账户）去重，同一时间只有一个在途请求；用户切账户时取消旧账户的刷新，防止旧结果写回新账户。', '代币列表按来源分级：可信代币列表和用户手动添加的默认显示；扫描到但不在可信列表里的默认折叠到“未验证”或隐藏，可疑特征有名字里带网址或“claim”“reward”、符号和知名代币相同但地址不同、没有流动性或价格、被批量空投。代币名和 NFT 元数据按纯文本渲染；零额转账和地址投毒要过滤或标注。'],
      fu: ['插件弹窗每次打开都要等 2 秒才出余额，怎么优化？（先显示持久化的缓存值和时间，后台刷新后再更新。）', '状态结构要改字段，几百万老用户的本地数据怎么办？', '价格拿不到时，总资产怎么显示？（不把它当 0 计入，标注“部分资产无价格”。）'],
      trap: '把状态放在 service worker 的全局变量里，或者让插件和手机各写一套资产逻辑。前者一回收就丢，后者两端行为慢慢对不上；或者把扫描到的所有代币都显示出来，垃圾空投的目的就是让用户点进钓鱼网站签名。', ref: ['m03-9', 'm08-1', 'm03-4', 'm00-6'] },
    { sub: '插件架构与资产状态', q: '给 Phantom 这类钱包加一条新链（例如在 EVM 和 Solana 之外加比特币），你按什么顺序改哪几层？哪一层最容易漏测？', lv: '中', type: '系统设计',
      pts: ['第一层，密钥和地址：曲线、派生路径、地址编码（比特币还要选 BIP-84 或 BIP-86 地址类型）；用其他主流钱包的公开测试向量做对照测试。', '第二层，数据：节点或索引服务提供余额、历史、手续费估算；比特币是 UTXO 模型，余额是未花费输出之和，历史和确认数的展示都和账户模型不同。', '第三层，交易：构造、手续费、签名、广播和状态追踪（比特币的 RBF 加速和 EVM 的同 nonce 替换不是一回事）。', '第四层，展示：确认页怎么把这条链的交易翻译成人话、地址校验和链选择；第五层，DApp 接入：这条链的连接标准（Solana 用 Wallet Standard，比特币生态有各家的 provider 约定），注入和授权。', '上线：功能开关按比例放量；最容易漏测的是派生兼容（用户从别的钱包导入后“余额不见了”）和确认页的解析边界（看不懂的交易被显示成空白而不是“无法解析”）。'],
      fu: ['用户从别的钱包导入助记词后说余额是 0，你先查什么？（派生路径和地址类型。）', '新链的节点服务商挂了，钱包里这条链怎么降级？'],
      trap: '只做“能收能发”就上线，确认页对新链交易只显示原始字节；或者派生路径只按自己的理解写，不和其他钱包对照。', ref: ['m08-2', 'm08-3', 'm03-2'] },
    /* ---------- 交易解析与风险提示 ---------- */
    { sub: '交易解析与风险提示', q: 'DApp 发来一笔 <code>eth_sendTransaction</code>，钱包确认页要怎么把它“翻译”给用户？解码、模拟、标签各做什么？', lv: '中', type: '八股',
      pts: ['解码：取 calldata 前 4 字节选择器，优先用已验证合约的 ABI 解析参数，4byte 一类公共库只兜底；选择器会碰撞，解析失败或有歧义时明确写“无法解析”。', '识别高风险方法：<code>approve</code> / <code>increaseAllowance</code>（看额度是否无限）、<code>setApprovalForAll(true)</code>、<code>transferFrom</code>、代理合约的升级方法、Multicall 里嵌套的调用。', '模拟：用 <code>eth_call</code> 状态覆盖、<code>eth_simulateV1</code> 或 <code>debug_traceCall</code>，也可接第三方模拟服务，算出“签完后你的资产会怎样变化”（转出什么、收到什么、授权给谁）。模拟结果是在当前状态下算的，上链时状态可能变了，要标注。', '标签与情报：收款方或 spender 是否是已知协议、是否是第一次交互、是否在黑名单或地址投毒名单里；合约是否刚部署、是否未验证。', '展示顺序：先结论（“你将转出 1,000 USDC，授权 Uniswap 无限动用 USDC”），再细节；风险分级用颜色和必须勾选的二次确认，不让用户一路点“下一步”。', 'Safe 多签交易要单独解析 operation（call 还是 delegatecall）、to、value、data，delegatecall 到非白名单地址时强警告。2025 年 2 月 Bybit 冷钱包被盗约 15 亿美元：网页显示的是正常转账，实际发给硬件钱包的是一笔 delegatecall，硬件只显示了哈希（盲签）。所以签名内容要在可信的一端独立解析，不信网页给的描述；硬件钱包按 ERC-7730 一类的描述文件在屏幕上显示关键字段。'],
      fu: ['模拟结果说“没有资产变化”，签完却被盗了，可能是什么原因？（授权类操作不立即转账；合约按区块号或调用者分支，模拟时和上链时走不同路径。）', '用户在没有模拟服务的小链上发交易，确认页怎么降级？', '硬件钱包无法解析某个合约的调用，应该禁止签名还是允许盲签？各有什么代价？'],
      trap: '只展示原始十六进制或只展示 To 地址和 Gas。用户看不懂就会盲签，钓鱼正是利用这一点。', ref: ['m03-5', 'm02-5', 'm08-4'] },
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
    /* ---------- 手机端密钥与存储 ---------- */
    { sub: '手机端密钥与存储', q: '钱包要用一组助记词同时支持 BTC、ETH、Tron 和 Solana。每条链的账户怎么派生？用户点“添加账户”时，改的是路径的哪一层？', lv: '初', type: '八股',
      pts: ['同一个 BIP-39 种子，每条链走不同路径。coin_type 由 SLIP-44 登记：BTC = 0′，ETH = 60′，TRON = 195′，SOL = 501′。同一助记词在不同链上的私钥互不相同。', '比特币还要选地址类型：BIP-84（<code>m/84′/0′/0′</code>，bc1q 开头）或 BIP-86（<code>m/86′/0′/0′</code>，bc1p 开头）。44′、49′、84′、86′ 派生出的是四组不同地址，钱包要明确用哪一种，导入时最好都扫一遍有没有余额。', 'Tron 和以太坊一样用 secp256k1，地址算法也相同（Keccak-256 取后 20 字节），再加 0x41 前缀做 Base58Check（T 开头）；但它走 195′，和同一助记词的 ETH 地址不是同一把私钥。', 'Solana 用 Ed25519，按 SLIP-0010 只支持硬化派生，常见路径 <code>m/44′/501′/i′/0′</code>，不能只用 xpub 派生子公钥。', '“添加账户”改哪一层由钱包决定：MetaMask 递增最后一层 address_index（<code>m/44′/60′/0′/0/i</code>），Ledger Live 递增 account（<code>m/44′/60′/i′/0/0</code>）。钱包要存下每个账户的完整路径。'],
      fu: ['同一个 0x 地址能在所有 EVM 链上用吗？（普通 EOA 可以；合约钱包不一定，另一条链上可能没部署。）', '用户从别的钱包导入助记词后说“余额不见了”，最可能是什么原因？（派生路径或地址类型不同。）'],
      trap: '以为同一助记词在所有链上就是“同一个账户”。只有 EVM 链之间共用地址；其他链的路径、曲线和地址编码都不同。', ref: 'm08-2' },
    { sub: '手机端密钥与存储', q: 'Android Keystore 里生成的密钥能导出吗？Secure Enclave 呢？助记词放不进这两者，你在 iOS 和 Android 上分别怎么存？换机时怎么迁移？', lv: '中', type: '八股',
      pts: ['在 Keystore（尤其是 StrongBox）和 Secure Enclave 里生成的私钥设计上不可导出，App 只能请求它做运算。但 Secure Enclave 只支持 P-256，StrongBox 的椭圆曲线也只要求 P-256，都不支持以太坊和比特币用的 secp256k1，所以钱包私钥不能直接放进去签名。', '常见做法是“包装密钥”：在硬件里生成一把 AES（Android）或 P-256（iOS，用 ECIES 加密）密钥，用它加密助记词熵或种子，密文存在 Keychain 或应用私有存储里。用的时候硬件解密，明文只在内存里短暂存在。', 'iOS：Keychain 项设 <code>kSecAttrAccessibleWhenUnlockedThisDeviceOnly</code>，不进 iCloud 钥匙串；需要生物识别时用访问控制 <code>biometryCurrentSet</code>，新增或删除指纹、面容后密钥失效，要有密码或助记词兜底。Android：<code>setUserAuthenticationRequired(true)</code>，优先 StrongBox，不可用时退回 TEE；Jetpack 的 EncryptedSharedPreferences 已在 2025 年弃用，新项目自己用 Keystore 加密后存 DataStore 或文件。', '迁移：带 ThisDeviceOnly 和硬件密钥的数据换机后读不出来，这是特性不是缺陷。迁移靠用户的助记词，或者“用户密码 / Passkey 派生的密钥加密后的云备份”，云端只有密文。', '内存：秘密用 <code>ByteArray</code> / <code>Data</code> 而不是字符串（字符串不可变，没法清零），用完立即填 0。'],
      fu: ['用户换了一部手机，没有抄助记词，也没开云备份，还能恢复吗？（不能。所以创建钱包时要强制确认备份。）', 'React Native 里，签名放在 JS 层还是原生层？为什么？（原生层，明文不进 JS 引擎的堆。）'],
      trap: '说“私钥存进 Secure Enclave 里签名”，或者把助记词直接存进 SharedPreferences / UserDefaults。', ref: ['m03-12', 'm08-12'] },
    /* ---------- 设备安全 ---------- */
    { sub: '设备安全', q: '一台 Root 过、装了 Frida 的手机打开你的钱包：哪些功能照常、哪些降级、哪些直接拒绝？依据是什么？', lv: '中', type: '场景排障',
      pts: ['先承认检测的局限：Root、Hook、调试器检测（su 文件、Magisk、Frida 端口和特征、调试标志）都能被绕过，只能当风险信号，不能当安全边界。Play Integrity 的设备完整性结论也是信号，由服务端判断。', '照常：查看资产、收款、行情。这些不涉及秘密，拒绝只会把用户推向更不安全的替代品。', '降级：签名前给出明确的风险提示；大额转账、新地址转账要服务端加一道验证（二次确认、延迟或额外因素）；MPC 钱包可以让服务端分片拒绝参与高风险签名。', '拒绝或强警告：显示和导出助记词、导出私钥。这些一旦被 Hook 截获就无法挽回。', '无论检测结果如何都要做的：敏感页面 <code>FLAG_SECURE</code> 防截屏录屏，iOS 切后台时遮盖；不提供复制助记词；明文用完清零；日志里不出现地址以外的敏感数据。'],
      fu: ['用户投诉“我的手机 Root 是为了用某个工具，你们凭什么限制我”，产品上怎么沟通？', '检测到 Hook 时，要不要上报服务端？上报的数据会不会被伪造？'],
      trap: '检测到 Root 就直接闪退，或者认为“做了 Root 检测就安全了”。前者伤害用户，后者高估了客户端检测。', ref: ['m00-6', 'm03-12'] },
    { sub: '设备安全', q: '后端只想信任“正版 App 在真机上、没被中间人篡改”发来的转账请求。证书固定、App Attest 和 Play Integrity 各防什么、防不了什么？弱网下转账请求被重复提交，又怎么防？', lv: '中', type: '场景排障',
      pts: ['证书固定：App 默认信任系统里所有受信任的 CA，手机被装了恶意根证书或某个 CA 误签发时，中间人能读改流量，例如篡改收款地址或风控结果。做法是固定服务端公钥（SPKI）的哈希而不是整张证书，至少配一个备用公钥；Android 用 Network Security Config 的 <code>pin-set</code>（可设过期时间），iOS 在 Info.plist 里配 <code>NSPinnedDomains</code> 或在网络层自己校验。', '证书固定防得住系统层面的中间人，防不住 Root 或越狱设备上用 Frida 改掉校验逻辑，也防不住服务端本身被攻破。固定错了等于让 App 断网，证书轮换要提前一个版本把新公钥加进去。', 'iOS 的 App Attest（DeviceCheck 框架）让 App 在安全硬件里生成一把密钥并由 Apple 证明它属于你的正版 App，之后每个关键请求用它对服务端给的挑战和请求摘要签名。Android 的 Play Integrity 返回由 Google 签名的结论（应用是否正版、设备是否可信），带上服务端给的 nonce 或请求哈希防重放。', 'App 证明能挡住脚本、改包 App、模拟器批量调用你的接口，给风控一个可信度信号；做不到证明用户本人同意（那靠生物识别和签名确认），也不能完全挡住被 Root 的真机。结论要在服务端校验，不能让 App 自己说“我通过了”。', '重复提交：客户端为每次转账生成幂等键（UUID），超时重试和用户再点都用同一个键；服务端以它为唯一键，第二次直接返回第一次的结果。请求超时时界面显示“状态未知，正在确认”，用幂等键查询结果，不能让用户以为失败而重新发起一笔新的。'],
      fu: ['只做证书固定，还需要对关键响应（如充值地址）再签名吗？（需要。服务端对地址签名，App 用内置公钥校验，防中间人和被篡改的代理。）', 'App Attest 的密钥在用户重装 App 后还在吗？（不在，要重新证明；服务端要能处理。）', '非托管钱包的转账直接广播到链上，幂等怎么做？（同一笔签好的交易重复广播是安全的，nonce 相同；危险的是重新构造一笔新交易。）'],
      trap: '把证书固定说成“防抓包、防逆向”，把 App 证明当成身份认证，或者请求超时就提示“失败，请重试”。', ref: ['m03-12', 'm00-6', 'm08-6'] },
    /* ---------- MPC 与签名流程 ---------- */
    { sub: 'MPC 与签名流程', q: '团队的 MPC 签名核心库用 Go 写，要用 gomobile 包成 Android 模块。跨语言调用要注意哪些线程、内存和崩溃问题？', lv: '中', type: '八股',
      pts: ['<code>gomobile bind</code> 生成 AAR（Android）或 framework（iOS），导出的 API 类型受限：整数、浮点、字符串、布尔、<code>[]byte</code>、导出的结构体和接口。复杂数据一般序列化成 <code>[]byte</code>（如 Protobuf）传。', '线程：签名要多轮网络通信和大量计算，绝不能在主线程调用，否则 ANR。用协程或后台线程调用，Go 侧的阻塞调用要能取消或超时。', '内存：<code>[]byte</code> 跨边界会复制；秘密在 Java 堆和 Go 堆各有一份，Go 有垃圾回收，清零很难保证，所以秘密尽量只在一侧持有、用完覆盖，不要转成字符串。', '崩溃：Go 侧 panic 会让整个进程崩溃，导出函数要 recover 并转成错误返回；崩溃栈要能对上 Go 符号，构建时保留符号表给崩溃平台。', '体积和架构：Go 运行时会增加包体积，按 ABI 拆分；版本号和协议版本一起管，App 和服务端分片协议不兼容时要能提示升级。另一条常见路线是 Rust + UniFFI，取舍类似。'],
      fu: ['签名到一半用户切到后台，系统挂起了进程，怎么办？（协议要能中止并重新开始，服务端对未完成的会话超时清理。）', '怎么测试 Go 库在 Android 上的行为？'],
      trap: '在主线程同步调用签名函数，或者把秘密作为 <code>String</code> 传过边界。', ref: ['m08-5'] },
    { sub: 'MPC 与签名流程', q: '设计一个手机 App + 硬件设备 + 服务端三把钥匙的 2-of-3 比特币钱包。日常怎么签？用户丢了手机，恢复流程每一步谁签名、谁验证？如果换成 MPC 钱包，丢手机后又怎么恢复？', lv: '高', type: '系统设计',
      pts: ['日常：App 构造交易（PSBT），用手机上的钥匙签一份；第二个签名来自硬件设备（大额或改设置）或服务端（日常小额，服务端按限额和风控策略决定是否签）。App 合并签名后广播。', '硬件参与时：交易通过蓝牙或 NFC 发到设备，设备在自己的屏幕上显示收款地址和金额，用户在设备上确认，这一步不能依赖 App 的显示。', '丢手机：新手机生成一把新的 App 钥匙；用户用硬件设备和服务端证明身份（硬件签一个挑战）；服务端加延迟和通知（给原有联系方式发通知，等待期内原用户可以取消）。', '换钥匙：比特币多签的地址由三把公钥决定，不能原地换钥匙。恢复完成后要用硬件 + 服务端两个签名，把资产转到由新 App 钥匙、硬件钥匙、服务端钥匙组成的新多签地址。智能合约钱包（如 Safe）则可以在链上直接替换签名人。', '其他故障：丢硬件时用手机 + 服务端恢复，同样加延迟；服务端停服时，手机 + 硬件仍是 2-of-3，可以不经服务端转走资产，这是非托管的关键。', 'MPC 钱包的做法不同：手机上存的是一个密钥分片（和种子一样用硬件包装密钥加密保存），签名时手机和服务端多轮通信，完整私钥任何时候都不出现。丢手机后，新手机用备份分片（用户密码或 Passkey 派生的密钥加密后放云盘）和服务端分片完成恢复，再做一次分片刷新：地址和公钥不变，旧手机上的分片和新分片不能组合，作废了。'],
      fu: ['攻击者偷了手机并知道锁屏密码，能转走多少？（只有一把钥匙，转账还需要服务端或硬件；服务端的限额和延迟决定上限。）', '延迟恢复期设多长？太短和太长各有什么问题？', 'MPC 钱包和多签钱包在“换一把钥匙”这件事上有什么不同？（MPC 刷新分片，地址不变；多签要换签名人，比特币多签要把资产转到新地址。）', '服务端分片丢了或者公司停止服务，MPC 钱包的用户怎么办？（要有导出或独立恢复的路径，否则实质上是托管。）'],
      trap: '设计成“服务端可以单独恢复用户的钱包”，或者恢复后不迁移资产，旧手机钥匙仍然有效；或者把 MPC 分片说成私钥的几段、拼起来就是私钥，门限签名的分片不是简单拼接，签名过程中也不重建私钥。', ref: ['m08-4', 'm08-3', 'm08-9', 'm08-5'] },
    /* ---------- 无助记词钱包 ---------- */
    { sub: '无助记词钱包', q: '为一款面向普通用户的 DApp 设计“邮箱或 Passkey 一键登录、不用助记词”的钱包方案。', lv: '高', type: '系统设计',
      pts: ['选型：Shamir / MPC 分片或 TEE 方案产出标准地址，多链通用；纯链上 Passkey 智能账户只适用于有账户抽象和 P-256 预编译（RIP-7212 / EIP-7951）的 EVM 链。要覆盖 Solana 等非 EVM 链，优先前者。', '架构：钱包 SDK 在独立源的 iframe 里渲染签名确认，主站配严格 CSP，防主站 XSS 拿到签名权限；需要代付 Gas 时配 Paymaster。', '安全：单笔、单日限额，超额触发 Passkey 或 MFA 二次确认；恢复材料不能明文存在项目方数据库里。', '恢复与故障：至少两种恢复途径（Passkey + 邮箱或社交恢复 + 可选恢复码或守护者），覆盖 iOS 与 Android 互换；提供受 MFA 保护的私钥导出“逃生舱”，服务商停服时用户仍能转走资产。', '监控：登录成功率、签名失败率、二次确认触发率、异常导出和异常大额转账告警。'],
      fu: ['怎样判断一个嵌入式钱包方案实际上是不是托管？（看服务商是否握有多数分片、能否脱离服务商独立导出。）', '用户邮箱被盗，攻击者能不能直接转空钱包？设计上怎么挡？'],
      trap: '说“用了嵌入式钱包就是完全自托管”，或者以为所有 EVM 链都能低成本验 Passkey 签名。', ref: ['m08-12', 'm08-8', 'm03-8'] },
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
    { t: '手写：用 Android Keystore 和生物识别保护钱包种子（Kotlin）', time: '40 分钟',
      prompt: '<p>实现一个 <code>SeedVault</code>：</p><ul><li><code>save(seed)</code>：在 Keystore 里生成（或复用）一把 AES-256-GCM 包装密钥，要求每次使用都经过强生物识别，优先放在 StrongBox；用它加密种子后存进应用私有存储。</li><li><code>withSeed(use)</code>：生物识别通过后解密种子，交给 <code>use</code> 做签名，用完立即清零。</li><li>新增指纹后密钥失效时，给出明确的错误，而不是崩溃。</li></ul><p>面试时常只要求写核心部分，回答“为什么不把私钥直接放进 Keystore 签名”。</p>',
      ans: () => `<p>思路：Keystore 不支持 secp256k1，所以不直接签名，而是用一把不可导出的 AES 包装密钥加密种子。密钥要求“每次使用都验证”，所以加密和解密都要先过 <code>BiometricPrompt</code>，验证通过后系统才放行绑定在 <code>CryptoObject</code> 里的 Cipher。种子全程用 <code>ByteArray</code>，用完填 0。</p>${code('kotlin', `
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyPermanentlyInvalidatedException
import android.security.keystore.KeyProperties
import android.security.keystore.StrongBoxUnavailableException
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_STRONG
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

interface BlobStore { fun put(k: String, v: ByteArray); fun get(k: String): ByteArray? } // 应用私有文件或 DataStore

class SeedVault(private val activity: FragmentActivity, private val store: BlobStore) {
    private val alias = "seed-wrap-v1"
    private val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }

    private fun spec(strongBox: Boolean) = KeyGenParameterSpec.Builder(
        alias, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setKeySize(256)
        .setUserAuthenticationRequired(true)
        .setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG) // 0 = 每次使用都验证（API 30+）
        .setInvalidatedByBiometricEnrollment(true)                              // 新增指纹后密钥作废
        .setIsStrongBoxBacked(strongBox)
        .build()

    private fun key(): SecretKey {
        (ks.getKey(alias, null) as SecretKey?)?.let { return it }
        val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        return try { gen.init(spec(true)); gen.generateKey() }
        catch (e: StrongBoxUnavailableException) { gen.init(spec(false)); gen.generateKey() } // 没有 StrongBox 就用 TEE
    }

    private fun auth(c: Cipher, title: String, ok: (Cipher) -> Unit, err: (String) -> Unit) {
        val cb = object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationSucceeded(r: BiometricPrompt.AuthenticationResult) = ok(r.cryptoObject!!.cipher!!)
            override fun onAuthenticationError(code: Int, msg: CharSequence) = err(msg.toString())
        }
        val info = BiometricPrompt.PromptInfo.Builder()
            .setTitle(title).setNegativeButtonText("取消").setAllowedAuthenticators(BIOMETRIC_STRONG).build()
        BiometricPrompt(activity, ContextCompat.getMainExecutor(activity), cb).authenticate(info, BiometricPrompt.CryptoObject(c))
    }

    fun save(seed: ByteArray, done: () -> Unit, err: (String) -> Unit) {
        val c = Cipher.getInstance("AES/GCM/NoPadding")
        try { c.init(Cipher.ENCRYPT_MODE, key()) }
        catch (e: KeyPermanentlyInvalidatedException) { ks.deleteEntry(alias); c.init(Cipher.ENCRYPT_MODE, key()) }
        auth(c, "保存钱包", { ok ->
            try { store.put(alias, ok.iv + ok.doFinal(seed)); done() } // 存 IV(12 字节) + 密文和认证标签
            finally { seed.fill(0) }
        }, { seed.fill(0); err(it) })
    }

    fun <T> withSeed(use: (ByteArray) -> T, result: (T) -> Unit, err: (String) -> Unit) {
        val blob = store.get(alias) ?: return err("这台设备上没有钱包")
        val c = Cipher.getInstance("AES/GCM/NoPadding")
        try { c.init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, blob, 0, 12)) }
        catch (e: KeyPermanentlyInvalidatedException) { return err("生物识别信息已变更，请用助记词或备份恢复钱包") }
        auth(c, "确认签名", { ok ->
            val seed = ok.doFinal(blob, 12, blob.size - 12)
            try { result(use(seed)) } finally { seed.fill(0) }
        }, err)
    }
}
`)}<p>为什么这样设计：</p><ul><li>包装密钥在 Keystore 里不可导出；攻击者把应用数据整个拷走，拿到的只是密文。</li><li><code>setUserAuthenticationParameters(0, ...)</code> 让每次解密都绑定一次生物识别，而不是“解锁后若干秒内都可用”，签名和验证一一对应。</li><li>GCM 自带完整性校验，密文被改动时 <code>doFinal</code> 会抛异常，不会解出错误的种子。</li><li>密钥失效（新增指纹）时，旧密文永远解不开，所以必须引导用户用助记词或备份恢复；这也是创建钱包时一定要做备份确认的原因。</li></ul><p>还缺什么（面试时主动说出来加分）：Keystore 操作可能耗时，官方文档建议不要在主线程做，示例为了简短把生成密钥和初始化 Cipher 放在了调用线程，生产上要移到后台；只允许强生物识别会把没录指纹的用户挡在外面，可以同时允许设备凭据（<code>AUTH_DEVICE_CREDENTIAL</code>），代价是锁屏密码被偷看时风险变大；<code>use</code> 里派生出的私钥也要清零，而很多密码学库内部会复制，最好选择支持清零的实现；iOS 的对应做法是 Secure Enclave 里的 P-256 密钥做 ECIES 加密，Keychain 项用 <code>biometryCurrentSet</code> 访问控制。</p>`,
      rubric: ['能说清为什么不把私钥直接放进 Keystore 签名（不支持 secp256k1），以及包装密钥的思路。', '密钥参数正确：GCM、不可导出、每次使用都要强生物识别、优先 StrongBox 并能退回。', '流程正确：加密和解密都通过 CryptoObject 绑定验证；IV 和密文一起存；解密用存下的 IV。', '处理了密钥失效，种子用 ByteArray 并在所有路径上清零。', '能说出设备凭据、库内部复制、iOS 对应方案等取舍。'] },
  ],
  proj: {
    best: [
      ['最小插件钱包：EIP-1193 provider + EIP-6963 广播 + 后台签名 + vault 加密，停掉 service worker 后请求不丢', '你懂插件三层隔离、站点授权、本地加密和 MV3 生命周期，不是只会用钱包的 DApp 开发者', ['m03-2', 'm08-1', 'm03-8']],
      ['签名确认页与风险提示：交易解码、授权识别、Permit / Permit2 样本测试', '你能把交易“翻译”给用户，这是钱包客户端最核心的价值', ['m03-6', 'm02-5', 'm00-6']],
      ['资产控制器：不依赖平台 API，插件和 React Native 共用，带代币过滤规则和状态迁移测试', '你能写出两端共用、可恢复、可升级的状态层', ['m03-4', 'm03-12']],
      ['移动端安全存储 Demo：Keystore / Secure Enclave 包装种子、生物识别签名、截屏防护，附威胁清单', '你知道私钥在手机上的完整生命周期和每一层的局限', ['m03-12', 'm08-12']],
      ['MPC 或 2-of-3 恢复方案文档：分片存储、丢手机、丢硬件、服务端停服四种情况的流程图', '你能设计签名和恢复流程，不只是写界面', ['m08-5', 'm08-4', 'm08-9']],
    ],
    resume: '<ul><li>用 TypeScript 从零实现 Manifest V3 插件钱包：EIP-1193 provider 与 EIP-6963 广播、按站点授权、PBKDF2 + AES-GCM 本地加密；待确认请求持久化到 <code>chrome.storage.session</code>，后台被回收后请求不丢，并用自动化测试覆盖“停掉 service worker 后再签名”的场景。</li><li>实现签名确认页的风险提示：解析 approve、setApprovalForAll、EIP-2612 Permit、Permit2 等 8 类请求，收集 30 个公开的钓鱼签名样本做回归测试，全部给出 danger 提示（数字以你自己的样本集为准）。</li><li>为钱包 Android 客户端实现种子的安全存储：StrongBox 优先的 AES-GCM 包装密钥，每次签名绑定强生物识别，新增指纹后引导恢复；敏感页面防截屏，明文用完清零（模块已开源，见 README 的威胁清单）。</li><li>用 gomobile 接入 Go 写的 MPC 签名库：签名移到后台协程并支持中断重试，导出函数统一 recover；签名相关 ANR 从每周数十起降到 0（数字以你自己的线上数据为准）。</li></ul>',
    avoid: [
      '只写“熟悉 Web3、精通钱包开发”，却说不出做的是钱包本身还是接钱包的 DApp，也说不出 Secure Enclave 和 StrongBox 支持哪些曲线。',
      '作品里把助记词明文存在 localStorage、SharedPreferences / UserDefaults，或者用 String 传来传去；或者直接 fork 开源钱包改个名字，面试官一问细节就露馅。',
      '作品仓库里提交了真实的助记词、私钥或签名证书，哪怕是“测试用的”。面试官会直接判定安全意识不合格。',
      '堆砌 4337、7702、MPC、ZK 名词，但没有一个能讲清调用链。',
      '把 Root 检测、混淆写成“已实现防逆向”，面试官会追问被绕过之后怎么办。',
      '只写功能不写安全设计：没有授权识别、钓鱼防护、发版流程，也没有一条关于丢手机、换手机怎么恢复的设计。',
    ]
  },
  mock: { scene: '技术二面 · 70 分钟 · 钱包客户端组（插件 + 手机）', turns: [
    ['面', '说说你们插件钱包的私钥从“用户输入助记词”到“签出一笔交易”，在哪些地方出现过、以什么形式出现。'],
    ['差', '用户导入后我们存在 localStorage 里，用的时候取出来签名。', '明文落盘，任何能读扩展存储的恶意依赖或本地恶意软件都能拿走；也没说清在哪个进程里签名。'],
    ['好', '导入页在扩展自己的弹窗里，助记词只经过弹窗和后台。后台用用户密码经 PBKDF2 派生密钥，AES-GCM 加密后存本地；明文只在解锁后的后台内存里，签名也在后台。网页和内容脚本只拿到地址和签名结果。自动锁定后清掉内存里的密钥。', '按“输入、存储、使用、销毁”讲全生命周期，并点明了进程边界。'],
    ['面', 'MV3 的后台随时会被停掉，你们解锁状态怎么保持？'],
    ['好', '派生出的密钥放 <code>chrome.storage.session</code>，它只在内存里、浏览器关了就没了，不会落盘；后台重启后从那里恢复。自动锁定由一个时间戳判断，不依赖定时器常驻。', '知道 session 存储的特性，也避开了“定时器保活”的坑。'],
    ['面', '同一个钱包也有手机 App。手机上的种子你怎么存？能直接放进 Keystore 或 Secure Enclave 吗？'],
    ['差', '放进 Android Keystore 里，Keystore 是硬件的，很安全。', '以太坊和比特币用的 secp256k1 私钥不是 Keystore 支持的密钥类型，直接放不进去；而且没说生物识别、失效和备份。'],
    ['好', '放不进去：Secure Enclave 和 StrongBox 只支持 P-256。我在 Keystore 里生成一把不可导出的 AES-GCM 包装密钥，优先 StrongBox，要求每次使用都过强生物识别，用它加密种子后存应用私有目录；iOS 用 Secure Enclave 里的 P-256 密钥做 ECIES 加密，Keychain 项设 ThisDeviceOnly。签名时验证通过才解密，用完清零。新增指纹会让包装密钥失效，这时走助记词或备份恢复。', '用包装密钥解决了“放不进去”的问题，两端都讲到了，并考虑了失效。'],
    ['面', '好。一个网站发来 <code>eth_signTypedData_v4</code>，primaryType 是 PermitSingle，你们弹窗怎么展示？'],
    ['差', '展示 JSON 内容，用户自己看，签不签是他的事。', '把判断丢给用户。Permit2 签名正是最常见的钓鱼手段，钱包不解释等于帮攻击者。'],
    ['好', '识别 verifyingContract 是 Permit2，就按授权处理：顶部写“授权 X 动用你的 USDC，额度无限，到某日期前有效，签名即生效”；spender 是 EOA 或第一次交互的合约时标红，需要勾选“我了解风险”。同时比对 domain 的 chainId 和当前链。', '把签名当授权看，展示结论而不是原始数据，并给出分级和二次确认。'],
    ['面', '一台 Root 过的手机，你的 App 还能用吗？'],
    ['好', '能看资产和收款。签名前提示风险，大额和新地址转账由服务端加额外验证；如果是 MPC 钱包，服务端分片可以拒绝参与高风险签名。导出助记词直接拒绝。我们不会只靠客户端检测，因为它能被 Hook 掉；Play Integrity 的结论在服务端校验，作为风控信号之一。', '分级处理，承认客户端检测的局限，并把判断放到服务端。'],
    ['面', '最后一个问题：你们发版的时候，怎么保证商店里的包就是仓库里的代码？'],
    ['好', '构建在受保护的 CI 里跑、依赖锁版本；产物哈希和从同一提交重新构建的结果比对；商店发布凭证只在流水线里，发布需要两人审批；先灰度，监控有没有新的外联域名。Trust Wallet 2025 年 12 月的事件就是发布包里多了读取助记词的代码，这些环节都是为了在用户更新前发现它。', '用真实事件说明每个环节防的是什么，说服力强。'],
  ] },
  ask: [
    '钱包的签名和密钥代码是自研还是基于开源库？用什么语言写、怎么接进插件和 App？客户端团队能不能改这部分？——判断你接触的是核心还是外围。',
    '交易模拟和风险情报是自建还是接第三方？误报和漏报怎么处理？——看安全提示是不是团队重点。',
    '插件、手机、桌面是一套代码还是分开的？iOS 和 Android 是否同一个团队？发版节奏、灰度和回滚流程是什么样的？——了解协作方式和工程成熟度。',
    '助记词或分片的备份和恢复流程是谁设计的？上一次恢复相关的用户事故是什么？——看安全设计是否成熟。',
    '对 Root 和越狱设备的策略是什么？由客户端还是服务端决定？——看团队对客户端检测局限的认识。',
    '团队最近一次和钱包安全相关的事故或险情是什么？怎么复盘的？——看安全文化。',
    '这个岗位偏插件和 React Native 业务层，还是偏原生安全模块？会不会参与新链接入？入职后前三个月最可能做的项目是什么？——判断岗位是否和你的方向一致。',
  ],
  red: [
    '面试或“技术测试”要求你在自己的电脑或手机上克隆并运行对方的仓库，安装某个插件、App、证书或描述文件，或者连接钱包签名：这是针对 Web3 开发者的常见木马和盗币手法。',
    '公司说不清钱包是否开源、是否经过安全审计，或者把“服务端保存用户完整私钥或助记词”说成“云备份功能”，又对外宣称非托管。',
    '要求你用个人钱包收 USDT 工资且没有合同，或说不清发薪主体。',
    '把大量真实功能开发当作带回家作业（如“做完整的多链钱包”），且要求几周时间：可能在白嫖开发。',
  ],
  check: [
    '能画出插件钱包三层结构和一次 <code>request()</code> 的消息链路，说出私钥只在哪一层。',
    '能说出 vault 加密用的 KDF 和对称算法，以及 MV3 下解锁状态和待确认请求放在哪里。',
    '能说出 4001、4902、-32002 的含义和 EIP-6963 的两个事件，并讲清 personal_sign 和 EIP-712 的区别与确认页展示。',
    '能设计一个插件和手机共用的资产控制器：状态位置、持久化、迁移、恢复，以及代币显示、隐藏和标为可疑的规则。',
    '能写出 BTC、ETH、Tron、SOL 的派生路径，按层列出加一条新链要改的地方，并说出最容易漏测的两处。',
    '能在规定时间内写出本篇两道实操题，并各说出至少 3 个没覆盖的场景或取舍。',
    '能复述一次 Permit2 钓鱼的完整链路，并用 Bybit 事件说明所见即所签在客户端怎么落地。',
    '能讲清“加速”和“取消”的原理、按 nonce 归组，以及插件发版被投毒时先止血再定位。',
    '能说出 Secure Enclave 和 StrongBox 为什么不能直接存以太坊私钥、包装密钥的做法，以及换机迁移靠什么。',
    '能讲清证书固定和 App 证明各防什么、不防什么，给出 Root / Hook 设备上的功能分级，以及转账请求的幂等怎么做。',
    '能说出 gomobile 绑定的线程、内存和崩溃注意事项。',
    '能讲清 MPC 钱包丢手机后的恢复和分片刷新，以及 2-of-3 比特币钱包为什么恢复后要迁移地址。',
  ],
  sources: [
    ['Glassdoor：MetaMask 面试评价', 'https://www.glassdoor.sg/Interview/MetaMask-Interview-E3857496-RVW91341766.htm'],
    ['Chrome 开发者文档：扩展 service worker 的生命周期', 'https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle'],
    ['The Block：Trust Wallet 插件事件（2025 年 12 月）', 'https://www.theblock.co/news/regulation/2025-12-25-trust-wallet-extension-incident-383735'],
    ['Check Point：2025 年 9 月 npm 投毒事件分析', 'https://blog.checkpoint.com/crypto/the-great-npm-heist-september-2025/'],
    ['ERC-7730：结构化数据清晰签名格式', 'https://eips.ethereum.org/EIPS/eip-7730'],
    ['Android 开发者文档：Android Keystore 系统', 'https://developer.android.com/privacy-and-security/keystore'],
    ['Apple 开发者文档：用 Secure Enclave 保护密钥', 'https://developer.apple.com/documentation/security/protecting-keys-with-the-secure-enclave'],
    ['Apple 开发者文档：用 App Attest 建立 App 完整性', 'https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity'],
    ['Android 开发者文档：Play Integrity API', 'https://developer.android.com/google/play/integrity/overview'],
  ]
});
})();
