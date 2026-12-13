/* ---------- M18 钱包与托管（1/3）：M18.1 钱包客户端工程师 ---------- */
(() => {
CUR = 'm18-1';
roleGuide({ id: 'm18-1', role: '钱包客户端工程师', nav: '钱包客户端工程师', title: 'M18.1 钱包客户端工程师：面试指导', desc: '讲清插件钱包的隔离与本地加密、DApp 连接协议、签名请求的解析与风险提示、手机端密钥存储和发版供应链；15 道高频题',
  jd: [
    ['精通 TypeScript、React / React Native；有浏览器插件、Electron 或跨端项目经验', '问插件的后台、内容脚本、注入脚本三层怎么隔离和通信；问 Manifest V3 的 service worker 被回收后状态怎么办；React Native 岗问原生模块和性能', '一个自己写的最小插件钱包：注入 provider、弹窗确认、后台签名，README 画出消息链路'],
    ['熟悉钱包标准：BIP-39 / 32 / 44、EIP-1193、EIP-6963、EIP-712、WalletConnect', '让你说出多链派生路径、错误码怎么处理、多钱包发现怎么做；追问 personal_sign 和 EIP-712 的区别', '作品支持 EIP-6963 广播，并通过 MetaMask 的 test-dapp 页面的连接、切链、签名用例'],
    ['理解交易与签名的安全风险，能把交易“翻译”给用户看', '给你一笔 calldata 或一段 EIP-712 数据，问钱包该怎么展示、该不该警告；问 Permit2 钓鱼、无限授权、setApprovalForAll', '本篇实操题的风险提示模块，加上一组真实钓鱼签名样本的测试用例（<a href="#m03-6">M03.6</a>、<a href="#m02-5">M02.5</a>）'],
    ['多链支持：EVM、Solana、Bitcoin 等，熟悉 viem / ethers / @solana/web3.js', '问不同链的曲线、路径、地址编码；问加一条新链要改哪些层；Phantom 这类以 Solana 起家的钱包会问 Solana 交易结构', '一组助记词派生 ETH、BTC（BIP-84）、SOL 地址的测试，结果和主流钱包一致（<a href="#m08-2">M08.2</a>）'],
    ['移动端：Keychain / Keystore、生物识别、安全存储、深链', '问助记词在手机上怎么存、截屏和剪贴板怎么防、越狱或 root 机器怎么办；问 WalletConnect 深链跳转', '<a href="#m03-12">M03.12</a> 的存储方案落成一张表：每种秘密存在哪、谁能读、换机怎么迁移'],
    ['账户抽象、Passkey、嵌入式钱包经验优先', '问 ERC-4337 一笔交易的全流程、EIP-7702 的授权签名风险、Passkey 钱包的恢复', '一个用 Paymaster 代付 Gas 的智能账户 Demo，能讲清每个参与方（<a href="#m08-8">M08.8</a>、<a href="#m08-12">M08.12</a>）'],
    ['重视安全与质量：代码审查、测试、发版流程；用 AI 工具提升效率（2026 年 OKX 等 JD 新增）', '场景题：发布的插件新版本被植入恶意代码怎么发现、怎么止损；问依赖锁定和构建可复现', '一份发版检查单：依赖审查、构建来源、灰度、回滚；能复盘 2025 年 12 月 Trust Wallet 插件事件'],
  ],
  titles: [
    { id: 'frontend', n: '钱包前端工程师（插件 / React Native）', en: 'Software Engineer, Frontend (Extension & Mobile)', alias: ['Senior Software Engineer, Frontend', 'Senior Software Engineer: Assets（MetaMask 按功能线命名）', 'Staff Software Engineer, Perpetuals', 'Senior Mobile Engineer (React Native)', 'Senior Frontend Engineer (Browser Extension)', '插件钱包前端', '区块链钱包开发工程师'],
      who: '用 TypeScript、React 和 React Native 写钱包本身：插件、网页版和手机 App 共用一套业务代码，产出资产页、交易确认页和新链、新功能的接入。',
      week: ['在插件和手机两端同时交付一个功能，例如新代币标准的资产展示或永续合约的下单入口。', '改钱包控制器（controller）里的资产状态：余额、代币列表、价格刷新，并补单元测试。', '跑 test-dapp 和端到端测试，修跨浏览器、跨机型的兼容问题。', '做代码评审，盯住私钥和解锁状态有没有流进界面层或日志。', '看性能看板：插件弹窗打开耗时、React Native 长列表掉帧，挑一项本周压下去。'],
      not: '不写节点接入、索引和资产聚合服务，那是 <a href="#m18-2">M18.2</a> 钱包后端；不实现 MPC 协议，那是 <a href="#m18-3">M18.3</a>。也不是 DApp 前端：DApp 前端调用钱包，这个岗位做被调用的那个钱包。只写 Swift / Kotlin、管密钥存储和设备安全的原生岗见下一张卡。',
      duties: [
        ['Phantom：负责插件和官网的功能开发；牵头给 Phantom 接入新的区块链', '加一条链要改五层：派生路径、地址格式、余额与历史接口、签名请求的展示、provider 注入。按层列清单，逐层交付和测试', '问“给插件钱包加一条非 EVM 链，你改哪几层”；追问 Solana 交易和 EVM 交易在确认页上怎么展示', '一个同时支持 EVM 和 Solana 的最小插件钱包，README 写出加链清单（<a href="#m08-2">M08.2</a>、<a href="#m03-2">M03.2</a>）'],
        ['MetaMask Assets：在各客户端做 ERC-20、NFT、代币列表和详情页；维护管理资产状态的核心控制器；支持 RWA 这类新标准', '资产控制器负责发现代币、拉余额和价格、过滤垃圾币，插件和手机共用它。新标准上线时先扩数据模型，再改两端界面', '让你设计代币自动发现：列表从哪里来、怎么挡假币和空投钓鱼、多久刷新一次', '一个代币列表组件：bigint 精度、隐藏垃圾币、价格缺失时的显示（<a href="#m03-4">M03.4</a>、<a href="#m02-5">M02.5</a>）'],
        ['MetaMask Perpetuals：负责插件和手机端永续交易的技术架构；在不稳定的网络上做实时数据和可靠交互', '把下单、持仓、行情接进钱包；断网、切后台、MV3 后台被回收之后，界面状态要能恢复，订单不能重复提交', '场景题：用户点了两次下单，网络超时后又恢复，你怎么保证只成交一次；问 WebSocket 断线重连', '一段处理重连和幂等提交的代码，加上断网测试用例（<a href="#m03-7">M03.7</a>）'],
        ['Trust Wallet：用 React Native 做 iOS 和 Android 应用；搭手机和网页共用的组件与设计系统；解决复杂的性能瓶颈', '维护一套组件库给 App 和插件共用；用性能分析工具查冷启动慢和长列表掉帧；写原生模块调系统加密接口', '问 React Native 新架构（JSI、TurboModules）怎么调原生加密库；问长列表怎么优化', '一个 React Native Demo：导入助记词后调原生模块存进 Keychain / Keystore（<a href="#m03-12">M03.12</a>）'],
        ['国内钱包团队（V2EX 远程岗）：负责非托管钱包的助记词、私钥、签名和地址生成；前端用 React、React Native、Flutter 或 Tauri；接 Ledger、Trezor；做交易模拟和风险检测；参与浏览器插件', '小团队一人从派生、签名写到插件和 App；接硬件钱包时，App 只负责组交易和展示，签名在设备里完成', '问 BIP-32/44/49 的路径区别；问接硬件钱包时钱包端负责哪几步', '多链派生脚本，加一段 Ledger 签名的演示录屏（<a href="#m08-2">M08.2</a>、<a href="#m08-3">M08.3</a>）'],
      ],
      lv: ['初级 / 中级：React 和 TypeScript 基本功，bigint 金额，EIP-1193 与签名类型，讲清插件三层怎么通信。MetaMask Assets 要 3 年以上移动端加 3 年以上 Web 经验。', '资深 / Staff：多考插件和手机共用代码的架构、弱网下实时数据的正确性、带多个团队推进。Phantom 资深要 5 年以上，MetaMask Staff 要 8 年以上，并要有交易或金融这类不能出错的系统经验。'],
      must: ['同一个资产控制器要同时跑在插件（MV3 service worker）和 React Native 里：状态放在哪、怎么持久化、后台被回收后怎么恢复？', '用户地址上出现一个新代币或 NFT，你按什么规则决定显示、隐藏，还是标成可疑？', '给 Phantom 这类钱包加一条新链，你按什么顺序改哪几层？哪一层最容易漏测？'],
      study: ['m03-2', 'm08-2', 'm03-4', 'm03-7', 'm03-12', 'm03-8'],
      src: [['Phantom · Senior Software Engineer, Frontend（2025-11 发布，仍在招）', 'https://jobs.ashbyhq.com/phantom/e7b83c02-55c2-4037-9209-93deb3b7492c', '2026-12'], ['MetaMask · Senior Software Engineer: Assets', 'https://freehire.me/jobs/senior-software-engineer-assets-metamask-ryxylyx3', '2026-11'], ['MetaMask · Staff Software Engineer, Perpetuals（已关闭）', 'https://freehire.me/jobs/staff-software-engineer-perpetuals-metamask-56yp7kki', '2026-10'], ['Trust Wallet · Senior Mobile Engineer (React Native)', 'https://jobs.ashbyhq.com/trust-wallet/b9b6b77a-cd08-4063-9a72-bae133875a44', '2026-07'], ['V2EX · 区块链钱包开发工程师（远程）', 'https://v2ex.com/t/1214384', '2026-05']] },
    { id: 'native', n: '钱包移动端工程师（iOS / Android）', en: 'Software Engineer, Mobile (iOS / Android)', alias: ['Senior Android Developer - Cryptographic', 'Staff iOS Software Engineer, Bitcoin', 'Senior Software Engineer - Mobile (React Native/iOS/Android)', 'Software Engineer, Mobile, Web3', '移动端开发工程师（Web3 钱包）', 'iOS / Android 开发工程师'],
      who: '用 Swift、Kotlin 写手机钱包的原生层：密钥存储、生物识别、MPC 或硬件签名流程、设备绑定和安全加固，产出能上架、在越狱机上也守得住的 App。',
      week: ['和 iOS、后端、Web 对齐接口（API / Proto），让一次签名流程在各端行为一致。', '写或改原生安全模块：Keystore / Keychain 存储、生物识别解锁、证书固定。', '用 gomobile 或 Rust 绑定接入 MPC、签名核心库，排查跨语言调用的崩溃。', '看冷启动、内存、ANR 和崩溃率，挑一项本周压下去。', '准备发版：灰度比例、商店审核材料、回滚预案。'],
      not: '不设计 MPC 协议本身，那是 <a href="#m18-3">M18.3</a>，这个岗位把协议库接进 App；不写资产聚合服务，那是 <a href="#m18-2">M18.2</a>；不做移动端攻防研究，那是 OKX、币安单独招的移动安全岗。交易所 App 的行情、下单、卡业务也挂 Mobile Engineer 标题，投递前先看团队是不是钱包。',
      duties: [
        ['币安：负责 MPC 钱包 Android 客户端的功能和架构；参与密钥管理、MPC 签名流程、设备绑定的客户端实现', '把 Go 写的 MPC 核心库用 gomobile 包成 Android 模块；签名时手机分片和服务端分片多轮通信；设计换机后的重新绑定', '问 MPC 钱包在手机上存的是什么、丢了手机怎么恢复；问 gomobile 绑定的线程和内存问题', '一张手机分片的存储与恢复方案图，标出 Keystore、云备份、服务端各存什么（<a href="#m08-5">M08.5</a>、<a href="#m03-12">M03.12</a>）'],
        ['币安：熟悉 KeyStore、加密存储、证书固定、代码混淆；懂逆向、Hook、Root 检测、反调试、内存保护', '敏感页面禁截屏；检测到 Root 或 Hook 时降级为只读、禁止导出助记词；私钥字节用完立即清零', '给一台 Root 过的手机，问你的 App 还能做什么、该拦什么；问证书固定被绕过之后怎么办', '一份移动端威胁清单：截屏、剪贴板、Root、Hook、备份泄露，每条写防法和局限（<a href="#m00-6">M00.6</a>）'],
        ['Block（Cash App、Bitkey）：负责比特币、稳定币和非托管钱包的 iOS 功能；主持跨团队架构评审，定 iOS 技术规范', 'App 和 Bitkey 硬件配合：App 组交易，设备签名，App 合并后广播；用 Swift 写多个 App 共用的框架', '系统设计：手机、硬件、服务端三把钥匙的 2-of-3 钱包，丢了一把怎么恢复', '一个外部签名的演示：App 构造交易，另一个进程或设备签名，App 合并广播（<a href="#m08-3">M08.3</a>、<a href="#m08-4">M08.4</a>）'],
        ['BitGo：做零售用户管理和转出数字资产的 App；加分项是安全存储、证书固定、越狱和 Root 检测、生物识别、App 证明（attestation）', '接 App Attest / Play Integrity，让后端只信任正版 App 发来的请求；处理离线、缓存和出错恢复', '问 App 证明能防什么、防不了什么；问弱网下转账请求被重复提交怎么办', '一个 App 证明加幂等提交的小 Demo，README 写清能防和防不了的攻击'],
        ['OKX：给一体化 iOS、Android App 开发新功能，覆盖交易、资产管理和钱包；原生或 React Native / Flutter 均可；把 AI 编码工具用进日常工作流', '同一个 App 里交易所账户和 Web3 钱包并存；做钱包模块的资产页、DApp 浏览器入口；和多地团队跨时区协作', '基础面问内存、渲染和网络优化；会问你怎么用 Claude Code、Codex 交付过真实需求', '一份用 AI 工具完成移动端需求的记录：提示词、人工改了哪里、测试怎么补'],
      ],
      lv: ['初级 / 中级：平台基本功（生命周期、并发、内存、Jetpack 或 SwiftUI），Keystore / Keychain 的用法，讲清助记词在手机上怎么存。OKX 中级岗原生和跨端经验都收。', '资深 / Staff：多考 Root 环境下的防护、App 证明、跨语言绑定密码库，以及硬件或 MPC 签名流程的系统设计、带人和定规范。币安资深要 5 年以上原生 Android，Block Staff 要 12 年以上软件经验。'],
      must: ['Android Keystore 里生成的密钥能导出吗？助记词放不进 Keystore，你怎么存，换机时怎么迁移？', '一台 Root 过、装了 Frida 的手机打开你的钱包：哪些功能照常、哪些降级、哪些直接拒绝？依据是什么？', '手机 App 加硬件设备做 2-of-3，用户丢了手机，恢复流程每一步谁签名、谁验证？'],
      study: ['m03-12', 'm08-2', 'm08-5', 'm08-12', 'm00-6', 'm08-4'],
      src: [['币安 · Senior Android Developer - Cryptographic（MPC 钱包）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002707101', '2026-10'], ['Block · Staff iOS Software Engineer, Bitcoin（已关闭）', 'https://freehire.me/jobs/staff-ios-software-engineer-bitcoin-block-7o2s3zju', '2026-11'], ['BitGo · Senior Software Engineer - Mobile (React Native/iOS/Android)', 'https://job-boards.greenhouse.io/bitgo/jobs/8931487002', '2026-11'], ['OKX · Software Engineer, Mobile, Web3', 'https://job-boards.greenhouse.io/okx/jobs/7777043003', '2026-06'], ['Bitget · 区块链钱包 iOS 开发工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/42a45800-7ef1-4aa7-b314-05349ebf9570', '2026-11']] },
  ],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 20–30 分钟', '方向（插件、手机、桌面）、主技术栈、英语、远程与时区、期望薪资', '说不清自己做的是“用钱包的 DApp”还是“钱包本身”；海外岗位没有当地工作权（OKX 新加坡岗写明优先已有工作权的人）'],
    ['技术一面：前端 / 移动端基础', '视频 60 分钟，常带一道在线编码', 'TypeScript、React 或 React Native、浏览器机制、异步与状态管理；一道中等算法或组件题', '基础不扎实只会讲 Web3 名词；不会解释 bigint 和金额精度'],
    ['技术二面：钱包专项', '60–90 分钟', '插件隔离、vault 加密、EIP-1193 / 6963、签名类型、交易解析与风险提示、多链派生', '把私钥或解锁状态放进内容脚本；把 EIP-712 签名说成“只是登录，没有风险”'],
    ['作业或系统设计', '带回家作业 2–4 天，或现场 60 分钟设计', '做一个小钱包功能（如签名确认页、多链资产页），或设计交易风险提示、Passkey 钱包', '作业只做界面不处理错误和边界；设计题不谈失败时“放行还是拦截”'],
    ['负责人 / 文化面', '45 分钟', '项目深挖、一次线上事故、和产品与安全团队怎么协作；远程沟通', '事故复盘只讲“修好了”，讲不出影响面、止损和预防'],
  ],
  roundsNote: '<p>Glassdoor 上 MetaMask 候选人的自述是“初面 → 带回家的应用开发作业 → 终面”，全程约两周；Phantom 公开的资深前端（插件与 Web）岗位底薪区间是 18–22 万美元，另加股权（2025 年 11 月发布、2026 年 12 月仍在招）。国内与新加坡团队（OKX Wallet、Bitget Wallet、OneKey 等）多为 2–3 轮技术面加 HR 面，二面专问钱包。各公司的具体题目没有可靠的公开来源，下面写的是 JD 和面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '派生与签名基础：手算一遍 BIP-44 路径，写脚本用一组测试助记词派生 ETH、BTC、SOL 地址；读懂交易签名与 EIP-1559 字段', ['m08-2', 'm08-3']],
      ['第 3–4 天', '连接协议：EIP-1193 方法与事件、错误码、EIP-6963、WalletConnect v2；用 test-dapp 跑一遍', ['m03-2', 'm03-12']],
      ['第 5–7 天', '写最小插件钱包：注入 provider → 内容脚本 → 后台；vault 用 PBKDF2 + AES-GCM 加密；弹窗确认后签名', ['m08-1', 'm03-8']],
      ['第 8–10 天', '签名请求的解析与风险提示：personal_sign、EIP-712、Permit、Permit2、无限授权；做本篇实操题', ['m03-6', 'm02-5', 'm00-6']],
      ['第 11–12 天', '账户抽象与 Passkey：UserOperation 全流程、EIP-7702 授权、嵌入式钱包的恢复', ['m08-8', 'm08-12']],
      ['第 13–14 天', '交易状态与发版安全：加速、取消、替换的界面；供应链事件复盘；按本页 15 题和模拟面试各过一遍', ['m03-7', 'm03-8', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '钱包与密码学基础：钱包分类、助记词与 HD、签名与广播、Nonce 与 Gas；产出多链派生脚本', ['m00-3', 'm08-1', 'm08-2', 'm08-3', 'm08-6', 'm08-7']],
      ['第 2 周', 'DApp 一侧：连接钱包、读写合约、单位精度、签名登录、交易状态；站在 DApp 的角度理解钱包要提供什么', ['m03-1', 'm03-2', 'm03-4', 'm03-5', 'm03-6', 'm03-7']],
      ['第 3 周', '钱包本身：写最小插件钱包和签名确认页；补移动端安全存储与 WalletConnect；读托管钱包 Demo 对照服务端怎么做', ['m03-12', 'm03-8', 'm15-1', 'm02-5']],
      ['第 4 周（前半）', '新账户形态：ERC-4337、EIP-7702、Passkey 与嵌入式钱包；能画出一笔 UserOperation 的调用链', ['m08-8', 'm08-12']],
      ['第 4 周（后半）', '安全与面试：前端与供应链事件复盘、钓鱼签名样本；整理作品 README，按本页题目和模拟面试过两遍', ['m00-6', 'm03-8', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 连接与签名 ---------- */
    { sub: '连接与签名', q: 'EIP-1193 规定了钱包对象的什么接口？4001、4902、-32002 这几个错误码分别该怎么处理？站在钱包一侧，你什么时候该返回它们？', lv: '初', type: '八股',
      pts: ['EIP-1193：一个 <code>request({ method, params })</code> 方法，加上 <code>accountsChanged</code>、<code>chainChanged</code>、<code>connect</code>、<code>disconnect</code> 等事件。chainId 是十六进制字符串，如 Base 的 8453 = <code>0x2105</code>。', '4001 是用户拒绝：钱包在用户点“拒绝”或关掉弹窗时返回；DApp 应安静恢复按钮，不弹红框、不上报错误。', '4902 是钱包不认识这条链：钱包在 <code>wallet_switchEthereumChain</code> 遇到未添加的链时返回（通行约定，不是 EIP-1193 本身定义的）；DApp 改调 <code>wallet_addEthereumChain</code>。', '-32002 是同一站点已有相同请求在等待：钱包应排队或拒绝重复请求，而不是叠出多个弹窗；DApp 提示“请打开钱包处理待确认请求”。', '钱包一侧还要做：<code>eth_requestAccounts</code> 才弹授权，<code>eth_accounts</code> 只返回已授权给这个站点的账户，未授权返回空数组。'],
      fu: ['用户连接后在钱包里切了账户，钱包要对哪些站点发 <code>accountsChanged</code>？（只对已授权这个账户的站点，且只给它看得到的账户。）', '<code>eth_requestAccounts</code> 和 <code>eth_accounts</code> 有什么区别？'],
      trap: '钱包把所有账户地址都暴露给任何站点，或者 DApp 把 4001 当错误上报告警。前者泄露隐私，后者制造噪音。', ref: 'm03-2' },
    { sub: '连接与签名', q: 'EIP-6963 解决了什么问题？钱包一侧怎么实现？有了它还需要 WalletConnect 吗？WalletConnect v2 的中继能看到交易内容吗？', lv: '中', type: '八股',
      pts: ['早期扩展钱包都抢着写 <code>window.ethereum</code>，同时装 MetaMask 和 Rabby 时，后加载的覆盖先加载的。', '钱包一侧：页面加载时派发 <code>eip6963:announceProvider</code>，detail 里是冻结的 info（uuid、name、icon、rdns）和 provider；同时监听 <code>eip6963:requestProvider</code>，收到就再广播一次。DApp 按 rdns 去重。', 'icon 是 data URI，DApp 只当 img 的 src 用，不当 HTML 插入；钱包也不要在 info 里放可执行内容。', 'EIP-6963 只解决浏览器扩展冲突。手机上的独立钱包 App 无法注入对象，仍要靠 WalletConnect 或钱包内置浏览器。', 'WalletConnect v2：二维码里的 URI 含 topic 和对称密钥；会话用 namespaces 规定链、方法和事件。中继只转发密文；但钓鱼站同样能生成合法二维码，钱包要醒目展示请求方域名并做域名校验（如 Verify API）。'],
      fu: ['为了兼容老 DApp，钱包还要不要写 <code>window.ethereum</code>？两个钱包都写时怎么处理？', '手机浏览器里打开 DApp，没法扫自己屏幕上的二维码，怎么办？（深链或通用链接跳到钱包 App。）'],
      trap: '说“有了 EIP-6963 就不需要 WalletConnect 了”，或者说“WalletConnect 中继能看到交易内容”。', ref: ['m03-2', 'm03-12'] },
    { sub: '连接与签名', q: 'personal_sign 和 eth_signTypedData_v4（EIP-712）有什么区别？为什么它们都以 0x19 开头？钱包确认页分别该怎么展示？', lv: '初', type: '八股',
      pts: ['personal_sign 对任意字节签名，钱包先加 EIP-191 前缀“\\x19Ethereum Signed Message:\\n + 长度”再哈希。确认页展示 UTF-8 文本；不是可读文本时展示十六进制并提示风险。', 'EIP-712 签带类型的结构体：domain（name、version、chainId、verifyingContract）、types、primaryType、message。digest = keccak256(0x19 0x01 ‖ domainSeparator ‖ hashStruct(message))。', '0x19 开头的数据不是合法的 RLP 交易，也不是已分配的 EIP-2718 交易类型，所以消息签名不会被当成交易广播。', '确认页：EIP-712 按字段逐项展示，并突出 verifyingContract 和 chainId；domain 的 chainId 和当前链不一致时警告或拒绝。', '老的 <code>eth_sign</code> 直接签 32 字节哈希，用户无法知道签的是什么（可能是一笔交易的哈希），主流钱包已默认禁用。'],
      fu: ['SIWE 登录消息里，钱包要校验哪个字段防钓鱼？（domain 要和发起请求的站点一致。）', '合约里怎样验 personal_sign 签名？'],
      trap: '以为前缀能防重放。前缀只保证“它不是交易”，防重放靠消息里的 nonce、链 ID、合约地址和有效期。', ref: ['m03-6', 'm02-9'] },
    /* ---------- 插件架构与账户 ---------- */
    { sub: '插件架构与账户', q: '浏览器插件钱包由后台、内容脚本和注入网页的 provider 三部分组成。它们之间怎么隔离、怎么通信？私钥在本地怎么加密保存？', lv: '中', type: '八股',
      pts: ['注入脚本跑在网页自己的 JS 环境里，挂出 provider，网页可以随意读写它；内容脚本跑在扩展的“隔离世界”，和网页共享 DOM，不共享 JS 变量；后台（Manifest V3 下是 service worker）跑在扩展自己的源里，网页碰不到。', '链路：网页调 <code>request()</code> → 注入脚本 <code>window.postMessage</code> → 内容脚本通过 <code>chrome.runtime</code> 消息或端口转给后台 → 原路返回。私钥、解锁状态和签名只在后台。', '站点来源不信网页自己报的：后台从运行时提供的发送方信息（<code>sender.origin</code> / <code>sender.tab</code>）取 origin，按站点记录授权。确认框由扩展自己的弹窗渲染，不画在网页 DOM 里。', '本地加密：用户密码加盐后经慢哈希（PBKDF2、scrypt 等，高迭代次数）派生密钥，用 AES-GCM 加密助记词和私钥，密文（vault）存在扩展本地存储里，密码本身不保存。', '解锁后明文只留在后台内存；MV3 的 service worker 可能被浏览器停掉，需要跨重启保持解锁时用只在内存、不落盘的 <code>chrome.storage.session</code>，并设置自动锁定。'],
      fu: ['网页被 XSS 了，攻击者能拿到私钥吗？（拿不到，但能以这个站点的身份发签名请求，所以确认页必须把交易解释清楚。）', 'vault 文件被偷走会怎样？（可以离线暴力猜密码，难度取决于密码强度和 KDF 迭代次数。）', '扩展依赖的 npm 包被投毒怎么办？（锁版本、审每次更新；MetaMask 用 LavaMoat 限制每个依赖能访问的能力。）'],
      trap: '以为内容脚本和网页完全隔离，可以放敏感数据。内容脚本和网页共享 DOM，网页能伪造 postMessage 消息。私钥和解锁状态只能放在后台。', ref: ['m03-8', 'm08-1'] },
    { sub: '插件架构与账户', q: '钱包要用一组助记词同时支持 BTC、ETH、Tron 和 Solana。每条链的账户怎么派生？用户点“添加账户”时，改的是路径的哪一层？', lv: '初', type: '八股',
      pts: ['同一个 BIP-39 种子，每条链走不同路径。coin_type 由 SLIP-44 登记：BTC = 0′，ETH = 60′，TRON = 195′，SOL = 501′。同一助记词在不同链上的私钥互不相同。', '比特币还要选地址类型：BIP-84（<code>m/84′/0′/0′</code>，bc1q 开头）或 BIP-86（<code>m/86′/0′/0′</code>，bc1p 开头）。44′、49′、84′、86′ 派生出的是四组不同地址，钱包要明确用哪一种，导入时最好都扫一遍有没有余额。', 'Tron 和以太坊一样用 secp256k1，地址算法也相同（Keccak-256 取后 20 字节），再加 0x41 前缀做 Base58Check（T 开头）；但它走 195′，和同一助记词的 ETH 地址不是同一把私钥。', 'Solana 用 Ed25519，按 SLIP-0010 只支持硬化派生，常见路径 <code>m/44′/501′/i′/0′</code>，不能只用 xpub 派生子公钥。', '“添加账户”改哪一层由钱包决定：MetaMask 递增最后一层 address_index（<code>m/44′/60′/0′/0/i</code>），Ledger Live 递增 account（<code>m/44′/60′/i′/0/0</code>）。钱包要存下每个账户的完整路径。'],
      fu: ['同一个 0x 地址能在所有 EVM 链上用吗？（普通 EOA 可以；合约钱包不一定，另一条链上可能没部署。）', '用户从别的钱包导入助记词后说“余额不见了”，最可能是什么原因？（派生路径或地址类型不同。）'],
      trap: '以为同一助记词在所有链上就是“同一个账户”。只有 EVM 链之间共用地址；其他链的路径、曲线和地址编码都不同。', ref: 'm08-2' },
    { sub: '插件架构与账户', q: '用户反馈：插件钱包放一会儿不动，再在 DApp 里点“连接”或“签名”，有时弹窗是空白、有时请求一直没有响应。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先复现：Manifest V3 的后台是 service worker，Chrome 文档写明空闲约 30 秒会被停掉；在 <code>chrome://serviceworker-internals</code> 或扩展管理页看它是否已停止，对照请求发出的时间。', '根因通常是把状态只放在 service worker 的全局变量里：待确认请求表、站点授权缓存、解锁状态、和内容脚本之间的端口。worker 被停后这些全没了，弹窗按请求 id 去取数据取不到，就是空白页。', '修法：待确认请求写进 <code>chrome.storage.session</code>（内存、不落盘）或 <code>chrome.storage.local</code>（不含秘密的部分）；弹窗打开时从存储恢复；启动时重建状态，不假设全局变量还在。', '端口断开要处理：内容脚本监听 <code>onDisconnect</code>，在下一次请求时重连；对超时的请求给 DApp 返回明确的错误，而不是永远挂起。', '不要用定时器“保活”硬撑：这违背 MV3 的设计、耗电，也可能被商店审核拒绝。修完加一条自动化测试：手动停掉 worker 后再发请求，必须能完成。'],
      fu: ['用户点了“确认”，签名还没返回 worker 就被停了，会不会签两次？怎么保证幂等？（请求带 id，签名结果按 id 落存储，DApp 重试时直接返回已有结果。）', 'Firefox 的 MV3 后台和 Chrome 有什么不同？（Firefox 用事件页面，不是 service worker，需要分别测试。）'],
      trap: '认为“后台常驻，状态放内存就行”。那是 MV2 时代的后台页面；MV3 下必须假设后台随时会被重启。', ref: ['m03-8', 'm08-1'] },
    /* ---------- 交易解析与风险提示 ---------- */
    { sub: '交易解析与风险提示', q: 'DApp 发来一笔 <code>eth_sendTransaction</code>，钱包确认页要怎么把它“翻译”给用户？解码、模拟、标签各做什么？', lv: '中', type: '八股',
      pts: ['解码：取 calldata 前 4 字节选择器，优先用已验证合约的 ABI 解析参数，4byte 一类公共库只兜底；选择器会碰撞，解析失败或有歧义时明确写“无法解析”。', '识别高风险方法：<code>approve</code> / <code>increaseAllowance</code>（看额度是否无限）、<code>setApprovalForAll(true)</code>、<code>transferFrom</code>、代理合约的升级方法、Multicall 里嵌套的调用。', '模拟：用 <code>eth_call</code> 状态覆盖、<code>eth_simulateV1</code> 或 <code>debug_traceCall</code>，也可接第三方模拟服务，算出“签完后你的资产会怎样变化”（转出什么、收到什么、授权给谁）。模拟结果是在当前状态下算的，上链时状态可能变了，要标注。', '标签与情报：收款方或 spender 是否是已知协议、是否是第一次交互、是否在黑名单或地址投毒名单里；合约是否刚部署、是否未验证。', '展示顺序：先结论（“你将转出 1,000 USDC，授权 Uniswap 无限动用 USDC”），再细节；风险分级用颜色和必须勾选的二次确认，不让用户一路点“下一步”。'],
      fu: ['模拟结果说“没有资产变化”，签完却被盗了，可能是什么原因？（授权类操作不立即转账；合约按区块号或调用者分支，模拟时和上链时走不同路径。）', '用户在没有模拟服务的小链上发交易，确认页怎么降级？'],
      trap: '只展示原始十六进制或只展示 To 地址和 Gas。用户看不懂就会盲签，钓鱼正是利用这一点。', ref: ['m03-5', 'm02-5'] },
    { sub: '交易解析与风险提示', q: '用户投诉：他在一个空投网站上签了个“登录签名”，没发任何交易，几分钟后钱包里的 USDC 被转空了。你作为钱包团队怎么复盘？钱包要改什么？', lv: '中', type: '场景排障',
      pts: ['先还原签名内容：从用户本地的签名历史或钱包日志里找到那次 <code>eth_signTypedData_v4</code> 请求。大概率是 Permit2 的 <code>PermitSingle</code> / <code>PermitBatch</code>，或代币自带的 EIP-2612 <code>Permit</code>。', '再看链上：攻击者用这份签名调 Permit2 的 <code>permit</code> 写入授权，再 <code>transferFrom</code> 把币转走。用户之前给 Permit2 做过无限 approve，所以链下签名就够了，不需要用户再发交易。', '止损建议：撤销对 Permit2 的授权或把对应额度改成 0（Permit2 的 <code>lockdown</code> 可以撤销所有 spender），检查其他代币的授权；资产已转走就只能报案和追踪。', '钱包要改：识别 Permit、Permit2、DAI 风格 permit、各类订单签名（如 Seaport）为“授权类签名”，按交易同级展示 spender、额度、期限；spender 是 EOA 或新部署合约时强警告。', '把这份样本加进风险提示的回归测试；对 domain 的站点来源做匹配，签名请求来自和 domain 名称毫不相关的网站时提示。'],
      fu: ['为什么钓鱼者偏爱签名而不是交易？（签名不花 Gas、不出现在链上，很多用户以为“签名无害”。）', 'personal_sign 能不能被用来盗币？（单独不能，但如果合约用它验证授权，同样危险。）'],
      trap: '回复用户“签名不会动你的资产”。授权类签名就是资产授权，等同于一笔 approve 交易。', ref: ['m03-6', 'm00-6', 'm02-5'] },
    { sub: '交易解析与风险提示', q: '2025 年 2 月 Bybit 冷钱包被盗约 15 亿美元，签名人用的是硬件钱包加 Safe 多签。为什么硬件钱包没挡住？钱包客户端该怎么做到“所见即所签”？', lv: '高', type: '八股',
      pts: ['攻击链：Safe{Wallet} 开发者电脑被入侵，托管的前端 JS 被注入只针对 Bybit 的代码。网页显示的是正常转账，实际发给硬件钱包的是一笔 delegatecall，把多签合约的实现换成了攻击者的合约。', '硬件钱包没挡住：它只显示了要签的 Safe 交易哈希或一串原始数据（盲签），签名人无法在设备上核对“这是 delegatecall 到一个陌生地址”。', '所见即所签的做法：签名内容在可信的一端独立解析，而不是相信网页给的描述；硬件钱包按 ERC-7730 一类的清晰签名描述文件解析 EIP-712 与 calldata，在设备屏幕上显示关键字段。', '客户端一侧：对 Safe 交易单独解析 operation（call 还是 delegatecall）、to、value、data，delegatecall 到非白名单地址时强警告；展示 safeTxHash，让签名人用另一套工具独立算一遍再比对。', '流程一侧：大额操作由多台不同设备、不同软件独立核对；前端发布要有完整性校验，防止托管的静态资源被替换。'],
      fu: ['如果硬件钱包无法解析某个合约的调用，应该禁止签名还是允许盲签？各有什么代价？', 'EIP-712 的哪一部分最适合放在硬件钱包屏幕上核对？'],
      trap: '说“用了硬件钱包和多签就安全了”。硬件钱包只保证私钥不出设备，保证不了你签的是你以为的东西。', ref: ['m03-8', 'm08-4'] },
    { sub: '交易解析与风险提示', q: '设计一个钱包内置的交易安全预检服务：每次签名前给出风险等级和解释。要求覆盖插件和手机端，签名弹窗打开后 1 秒内出结果。', lv: '高', type: '系统设计',
      pts: ['分层：客户端本地做离线可做的事（解码、授权识别、地址簿和首次交互判断、白名单），服务端做模拟、地址与合约情报、钓鱼域名库；两层结果合并展示。', '时延预算（量级）：本地解码几十毫秒；服务端模拟和情报并行查询，设 600–800 毫秒超时；先显示本地结果，服务端结果到达后再补，超时明确写“未完成安全检查”。', '失败策略要分级：服务不可用时“放行但降级提示”，命中高危规则（如向黑名单地址授权、域名在钓鱼库）时“默认拦截、允许用户强制继续并二次确认”。不能让服务端宕机变成全网无法转账。', '隐私：服务端只拿必要字段，不绑定用户身份；域名和地址可以做哈希前缀查询；在设置里说明并允许关闭。', '运营：情报库热更新、误报申诉渠道（项目方被误判）；指标看拦截率、用户强制继续率、事后被盗回溯命中率；规则和模拟结果都有回归样本集。'],
      fu: ['模拟服务被攻击者“针对”怎么办？（合约检测到模拟环境走无害分支，需要多种模拟方式交叉验证、对可疑合约标注。）', '这个服务要不要支持 Solana？差别在哪？（Solana 交易一次带多条指令、账户列表显式，模拟接口是 <code>simulateTransaction</code>。）'],
      trap: '把所有判断都放服务端同步调用，服务一慢就卡住签名；或者把“检查失败”默默当成“安全”。', ref: ['m03-8', 'm03-6', 'm08-9'] },
    /* ---------- 交易状态与多端 ---------- */
    { sub: '交易状态与多端', q: '用户反馈：他发了一笔转账卡在 pending，点了“加速”后钱包里出现两条记录，一条成功、一条一直显示 pending；他在另一台手机上用同一账户又发了一笔也卡住了。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先讲清规则：同一账户同一 nonce 只能上链一笔。“加速”是用同一 nonce、更高费用发一笔替换交易；geth 默认要求 maxFeePerGas 和 maxPriorityFeePerGas 都至少提高 10% 才接受替换。', '“两条记录”是因为钱包把原交易和替换交易当成两笔独立交易跟踪。正确做法：按 (账户, 链, nonce) 归组，组内任意一笔上链，其余标为“已被替换”，不再轮询。', '另一台手机卡住：两台设备各自缓存了本地 nonce。手机 B 发交易时用了已被占用或跳过的 nonce，前面有空洞就会一直排队。修法：发交易前用 <code>eth_getTransactionCount(addr, “pending”)</code> 和本地待发队列取较大值，并定期和链上对账。', '界面：pending 超过阈值时给出“加速”和“取消”（同 nonce 给自己转 0 并加价）；替换失败（费用不够、原交易已上链）要给出人话错误。', '加监控与测试：本地 nonce 和链上 nonce 的偏差、pending 时长分布；用本地链跑“加速、取消、多设备并发”三个用例。'],
      fu: ['用户换了 RPC 节点后，pending 交易“消失”了，为什么？（交易只在原节点的交易池里，新节点没见过。）', 'EIP-1559 链和 L2 上，“加速”的定价策略有什么不同？'],
      trap: '只按交易哈希跟踪状态。替换交易哈希不同、nonce 相同，按哈希跟踪一定会出现“永远 pending”的幽灵记录。', ref: ['m03-7', 'm08-6', 'm08-7'] },
    { sub: '交易状态与多端', q: '手机钱包里，助记词和私钥在 iOS 和 Android 上分别该怎么存？生物识别、截屏、剪贴板、越狱或 root 设备怎么处理？', lv: '中', type: '八股',
      pts: ['Secure Enclave 和 StrongBox 不支持 secp256k1 和 Ed25519，所以私钥不能直接放进芯片里签名。常见做法是在芯片里生成一把 P-256 或 AES 包装密钥，用它加密助记词，密文存在 Keychain 或应用存储里。', 'iOS：Keychain 项设 <code>kSecAttrAccessibleWhenUnlockedThisDeviceOnly</code>，不进 iCloud 钥匙串同步；需要生物识别时用访问控制策略（如 <code>biometryCurrentSet</code>），换指纹或面容后密钥失效，要有密码兜底。', 'Android：用 Keystore 生成包装密钥，优先 StrongBox；设 <code>setUserAuthenticationRequired</code>；Jetpack 的 EncryptedSharedPreferences 已在 2025 年弃用，新项目自己用 Keystore 加密后存 DataStore。', '展示助记词页面：Android 设 <code>FLAG_SECURE</code> 防截屏和录屏，iOS 检测截屏通知并在切到后台时遮盖；不提供“复制助记词”，复制地址时定时清空剪贴板。', '越狱或 root：检测后提示风险而不是一律禁用（检测本身可被绕过）；明文只在需要签名时短暂出现在内存里，用完清零。'],
      fu: ['用户换手机，助记词怎么迁移？云备份要怎么做才不算“把助记词交给了云厂商”？（用户密码或 Passkey 派生的密钥加密后再备份，云端只有密文。）', 'React Native 里，签名放在 JS 层还是原生层？为什么？'],
      trap: '说“私钥存进 Secure Enclave 里签名”。Secure Enclave 只支持 P-256，以太坊和比特币的 secp256k1 私钥放不进去。', ref: ['m03-12', 'm08-12'] },
    /* ---------- 账户抽象与无助记词 ---------- */
    { sub: '账户抽象与无助记词', q: '智能账户钱包（ERC-4337）发一笔交易：从用户点“确认”到上链，经过哪些环节？UserOperation、Bundler、EntryPoint、Paymaster 各做什么？EIP-7702 又改变了什么？', lv: '中', type: '八股',
      pts: ['钱包构造 UserOperation：sender、nonce、callData、各项 Gas 上限和费用；账户未部署时带 factory / factoryData，有人代付时带 paymaster 字段。调 <code>eth_estimateUserOperationGas</code> 估 Gas，再对 userOpHash 签名，签名格式由账户合约自己解释（ECDSA 或 Passkey）。', '用 <code>eth_sendUserOperation</code> 交给 Bundler。Bundler 先本地模拟验证（遵守 ERC-7562 规则），再把一批打包成一笔普通交易调用 EntryPoint 的 <code>handleOps</code>，自己的 EOA 先垫付 Gas。', 'EntryPoint 先验证、后执行：验证循环调账户的 <code>validateUserOp</code> 和 Paymaster 的 <code>validatePaymasterUserOp</code>；执行循环让账户执行 callData，再调 Paymaster 的 <code>postOp</code> 结算，把 Gas 费补偿给 Bundler。', '钱包用 <code>eth_getUserOperationReceipt</code> 查结果；执行阶段 revert 照样扣 Gas，界面要区分“已上链但执行失败”和“没上链”。', 'EIP-7702（2025 年 5 月 Pectra 上线）：EOA 签一条授权（chain_id、合约地址、nonce），把自己的代码指向一个委托合约，地址不变就有了批量调用、代付等能力。授权签名等于把账户交给那个合约，钱包只能允许委托给自己审过的合约，不应把这类签名开放给 DApp 随便请求；chain_id 为 0 表示所有链都生效。'],
      fu: ['为什么验证和执行要分开？（Bundler 先垫付 Gas，验证阶段不受限会被构造“模拟有效、上链无效”的操作白嫖。）', '7702 授权被钓鱼签走后，攻击者能做什么？用户怎么补救？（委托给转走资产的合约；补救是尽快签一条新的授权指回安全合约或清空委托，但已转走的资产拿不回。）'],
      trap: '以为用了 Paymaster 就“没有 Gas 了”，或者以为 7702 授权和普通登录签名一样无害。', ref: 'm08-8' },
    { sub: '账户抽象与无助记词', q: '为一款面向普通用户的 DApp 设计“邮箱或 Passkey 一键登录、不用助记词”的钱包方案。', lv: '高', type: '系统设计',
      pts: ['选型：Shamir / MPC 分片或 TEE 方案产出标准地址，多链通用；纯链上 Passkey 智能账户只适用于有账户抽象和 P-256 预编译（RIP-7212 / EIP-7951）的 EVM 链。要覆盖 Solana 等非 EVM 链，优先前者。', '架构：钱包 SDK 在独立源的 iframe 里渲染签名确认，主站配严格 CSP，防主站 XSS 拿到签名权限；需要代付 Gas 时配 Paymaster。', '安全：单笔、单日限额，超额触发 Passkey 或 MFA 二次确认；恢复材料不能明文存在项目方数据库里。', '恢复与故障：至少两种恢复途径（Passkey + 邮箱或社交恢复 + 可选恢复码或守护者），覆盖 iOS 与 Android 互换；提供受 MFA 保护的私钥导出“逃生舱”，服务商停服时用户仍能转走资产。', '监控：登录成功率、签名失败率、二次确认触发率、异常导出和异常大额转账告警。'],
      fu: ['怎样判断一个嵌入式钱包方案实际上是不是托管？（看服务商是否握有多数分片、能否脱离服务商独立导出。）', '用户邮箱被盗，攻击者能不能直接转空钱包？设计上怎么挡？'],
      trap: '说“用了嵌入式钱包就是完全自托管”，或者以为所有 EVM 链都能低成本验 Passkey 签名。', ref: ['m08-12', 'm08-8', 'm03-8'] },
    /* ---------- 发版与供应链 ---------- */
    { sub: '发版与供应链', q: '凌晨有用户报告：更新到插件钱包新版本后，多个账户的资产被转走。你是值班的客户端工程师，怎么处理？之后发版流程怎么改？', lv: '高', type: '场景排障',
      pts: ['先止血：确认受影响版本号后，立即在商店后台下架或回滚该版本，发布干净的新版本；通过官网、社媒、应用内公告告诉用户“不要打开或解锁该版本，更新到 x.y.z，已暴露助记词的账户尽快转移资产”。', '定位：对比商店里的发布包和仓库对应提交的构建产物，找出多出来的代码；查它在哪一步进来：依赖包被投毒、CI 被入侵、发布凭证（商店 API 密钥）泄露、内部人员。2025 年 12 月 Trust Wallet 插件 2.68 版就被植入了读取助记词的代码，损失约 850 万美元，公司承诺赔付。', '评估影响：恶意代码读取了什么（助记词、私钥、仅地址）、外发到哪个域名、哪些用户在窗口期解锁过；受影响地址列表交给安全团队做链上追踪。', '发版流程改进：依赖锁版本并审查每次更新；构建可复现，发布包与源码构建结果比对哈希；商店发布凭证只放在受保护的流水线里，发布需要两人审批；灰度发布并监控异常外联。', '运行时防御：严格的扩展 CSP，只允许连接白名单域名；对第三方依赖做能力隔离（如 LavaMoat），让被投毒的包拿不到网络和存储。'],
      fu: ['2025 年 9 月 chalk、debug 等 npm 包被投毒，恶意代码会挂钩 <code>window.ethereum.request</code> 改写收款地址。钱包和 DApp 各受什么影响？', '为什么“已更新到新版本”不能代替“转移资产”？（助记词一旦泄露，攻击者随时可以转走。）'],
      trap: '先花几个小时查根因，再决定是否下架。用户在窗口期每解锁一次就多一个受害者，止血必须先于定位。', ref: ['m03-8', 'm16-4'] },
  ],
  en: [
    { q: 'What’s the difference between personal_sign and eth_signTypedData_v4, and how should a wallet display each one?', zh: 'personal_sign 和 eth_signTypedData_v4（EIP-712）有什么区别？为什么它们都以 0x19 开头？钱包确认页分别该怎么展示？',
      pts: ['personal_sign signs arbitrary bytes with the EIP-191 prefix, so the wallet shows the UTF-8 text, or hex plus a warning.', 'EIP-712 signs a typed struct: the digest is keccak256 of 0x19 0x01, the domain separator and the struct hash.', 'Both start with 0x19, which is not a valid RLP transaction or EIP-2718 type, so a message signature can’t be broadcast as a transaction.', 'For EIP-712, show each field and highlight verifyingContract and chainId; warn or reject if chainId doesn’t match the current chain.', 'The prefix doesn’t stop replay; replay protection comes from the nonce, chain ID, contract address and expiry inside the message.'],
      fu: 'For a Sign-In with Ethereum message, which field must the wallet check to stop phishing?' },
    { q: 'Users say that after the extension sits idle, clicking Connect or Sign in a dApp gives a blank popup or just hangs. How would you debug and fix it?', zh: '用户反馈：插件钱包放一会儿不动，再在 DApp 里点“连接”或“签名”，有时弹窗是空白、有时请求一直没有响应。你怎么查、怎么修？',
      pts: ['First reproduce it: in Manifest V3 the background is a service worker, and Chrome stops it after about 30 seconds idle.', 'The usual root cause is state kept only in worker globals, like the pending request map or open ports, which is lost when the worker stops.', 'Fix it by persisting pending requests in chrome.storage.session and rebuilding state on startup, so the popup can load the request by id.', 'Handle port disconnects in the content script, reconnect on the next request, and return a clear error to the dApp on timeout.', 'Don’t keep the worker alive with timers; add a test that stops the worker and then sends a request.'],
      fu: 'If the worker dies right after the user clicks Confirm, how do you make sure you don’t sign twice?' },
    { q: 'Design a pre-sign security check for the wallet that shows a risk level and explanation within one second, on both extension and mobile.', zh: '设计一个钱包内置的交易安全预检服务：每次签名前给出风险等级和解释。要求覆盖插件和手机端，签名弹窗打开后 1 秒内出结果。',
      pts: ['Split it in two layers: the client does decoding, approval detection, address book and first-interaction checks; the server does simulation and threat intel.', 'Show local results first, run server calls in parallel with a 600 to 800 ms timeout, and say clearly when the check didn’t finish.', 'Fail safely: if the service is down, allow with a degraded warning; on high-risk hits, block by default and require a second confirmation.', 'Protect privacy: send only the fields you need, don’t tie them to a user identity, and use hash-prefix lookups for domains and addresses.', 'Run it like a product: hot-update the intel, offer a false-positive appeal channel, and track block rate and override rate.'],
      fu: 'What if a malicious contract detects the simulation environment and behaves differently?' }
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
      ['最小插件钱包：EIP-1193 provider + EIP-6963 广播 + 后台签名 + vault 加密', '你懂插件三层隔离、站点授权和本地加密，不是只会用钱包的 DApp 开发者', ['m03-2', 'm08-1', 'm03-8']],
      ['签名确认页与风险提示：交易解码、授权识别、Permit / Permit2 样本测试', '你能把交易“翻译”给用户，这是钱包客户端最核心的价值', ['m03-6', 'm02-5', 'm00-6']],
      ['多链派生与地址校验库：ETH、BTC（BIP-84 / 86）、SOL、Tron，附与主流钱包一致的测试向量', '你懂派生路径和曲线差异，导入助记词不会“丢余额”', ['m08-2']],
      ['ERC-4337 智能账户 Demo：Passkey 签名 + Paymaster 代付', '你能接账户抽象和无助记词方向的需求', ['m08-8', 'm08-12']],
    ],
    resume: '<ul><li>用 TypeScript 从零实现 Manifest V3 插件钱包：EIP-1193 provider 与 EIP-6963 广播、按站点授权、PBKDF2 + AES-GCM 本地加密；待确认请求持久化到 <code>chrome.storage.session</code>，后台被回收后请求不丢，并用自动化测试覆盖“停掉 service worker 后再签名”的场景。</li><li>实现签名确认页的风险提示：解析 approve、setApprovalForAll、EIP-2612 Permit、Permit2 等 8 类请求，收集 30 个公开的钓鱼签名样本做回归测试，全部给出 danger 提示（数字以你自己的样本集为准）。</li></ul>',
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
    '能说出 vault 加密用的 KDF 和对称算法，以及 MV3 下解锁状态放在哪里。',
    '能说出 4001、4902、-32002 的含义和钱包一侧什么时候返回它们。',
    '能讲清 EIP-6963 的两个事件，以及它和 WalletConnect 各解决什么问题。',
    '能写出 BTC、ETH、Tron、SOL 的派生路径，说清“添加账户”改哪一层。',
    '能在 45 分钟内写出本篇实操题，并说出至少 3 个没覆盖的高危场景。',
    '能复述一次 Permit2 钓鱼的完整链路和钱包的改进点。',
    '能讲清“加速”和“取消”的原理，以及为什么要按 nonce 归组跟踪交易。',
    '能说出 Secure Enclave 为什么不能直接存以太坊私钥，以及手机端的替代方案。',
    '能复盘 Bybit 和 Trust Wallet 插件两起事件，各说出一条客户端能做的防护。',
  ],
  sources: [
    ['Phantom：Senior Software Engineer, Frontend（插件与 Web，2025-11 发布）', 'https://jobs.ashbyhq.com/phantom/e7b83c02-55c2-4037-9209-93deb3b7492c'],
    ['OKX：Software Engineer, Mobile, Web3（新加坡）', 'https://job-boards.greenhouse.io/okx/jobs/7777043003'],
    ['Glassdoor：MetaMask 面试评价', 'https://www.glassdoor.sg/Interview/MetaMask-Interview-E3857496-RVW91341766.htm'],
    ['Chrome 开发者文档：扩展 service worker 的生命周期', 'https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle'],
    ['The Block：Trust Wallet 插件事件（2025 年 12 月）', 'https://www.theblock.co/news/regulation/2025-12-25-trust-wallet-extension-incident-383735'],
    ['Check Point：2025 年 9 月 npm 投毒事件分析', 'https://blog.checkpoint.com/crypto/the-great-npm-heist-september-2025/'],
    ['ERC-7730：结构化数据清晰签名格式', 'https://eips.ethereum.org/EIPS/eip-7730'],
  ]
});
})();
