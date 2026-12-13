/* ---------- M20 前端与客户端 · 钱包客户端：M20.5 钱包移动端工程师（iOS / Android） ---------- */
(() => {
CUR = 'm20-5';
roleGuide({ id: 'm20-5', role: '钱包移动端工程师（iOS / Android）', nav: '钱包移动端工程师（iOS / Android）', title: 'M20.5 钱包移动端工程师（iOS / Android）：面试指导', desc: '讲清助记词在手机上怎么存和迁移、Root 与 Hook 环境的取舍、MPC 分片和跨语言绑定、App 证明、手机加硬件的 2-of-3 恢复、所见即所签；10 道高频题',
  alias: ['Software Engineer, Mobile (iOS / Android)', 'Senior Android Developer - Cryptographic', 'Staff iOS Software Engineer, Bitcoin', 'Senior Software Engineer - Mobile (React Native/iOS/Android)', 'Software Engineer, Mobile, Web3', '区块链钱包 iOS 开发工程师', '移动端开发工程师（Web3 钱包）'],
  week: ['和 iOS、后端、Web 对齐接口（API / Proto），让一次签名流程在各端行为一致。', '写或改原生安全模块：Keystore / Keychain 存储、生物识别解锁、证书固定。', '用 gomobile 或 Rust 绑定接入 MPC、签名核心库，排查跨语言调用的崩溃和内存问题。', '看冷启动、内存、ANR 和崩溃率，挑一项本周压下去。', '准备发版：灰度比例、商店审核材料、回滚预案。'],
  not: '不设计 MPC 协议本身，那是 <a href="#m23-7">M23.7 MPC / 门限签名密码学工程师</a>，这个岗位把协议库接进 App；不写资产聚合和签名服务端，那是 <a href="#m18-2">M18.2 钱包后端开发工程师（Web3 钱包）</a> 和 <a href="#m23-8">M23.8 密钥管理与签名平台工程师</a>；用 TypeScript 写插件和 React Native 业务层的是 <a href="#m20-4">M20.4 钱包前端工程师（插件 / React Native）</a>。也不是移动端攻防研究岗（OKX、币安单独招）。交易所 App 的行情、下单、卡业务也挂 Mobile Engineer 标题，投递前先看团队是不是钱包。',
      duties: [
        ['币安：负责 MPC 钱包 Android 客户端的功能和架构；参与密钥管理、MPC 签名流程、设备绑定的客户端实现', '把 Go 写的 MPC 核心库用 gomobile 包成 Android 模块；签名时手机分片和服务端分片多轮通信；设计换机后的重新绑定', '问 MPC 钱包在手机上存的是什么、丢了手机怎么恢复；问 gomobile 绑定的线程和内存问题', '一张手机分片的存储与恢复方案图，标出 Keystore、云备份、服务端各存什么（<a href="#m08-5">M08.5</a>、<a href="#m03-12">M03.12</a>）'],
        ['币安：熟悉 KeyStore、加密存储、证书固定、代码混淆；懂逆向、Hook、Root 检测、反调试、内存保护', '敏感页面禁截屏；检测到 Root 或 Hook 时降级为只读、禁止导出助记词；私钥字节用完立即清零', '给一台 Root 过的手机，问你的 App 还能做什么、该拦什么；问证书固定被绕过之后怎么办', '一份移动端威胁清单：截屏、剪贴板、Root、Hook、备份泄露，每条写防法和局限（<a href="#m00-6">M00.6</a>）'],
        ['Block（Cash App、Bitkey）：负责比特币、稳定币和非托管钱包的 iOS 功能；主持跨团队架构评审，定 iOS 技术规范', 'App 和 Bitkey 硬件配合：App 组交易，设备签名，App 合并后广播；用 Swift 写多个 App 共用的框架', '系统设计：手机、硬件、服务端三把钥匙的 2-of-3 钱包，丢了一把怎么恢复', '一个外部签名的演示：App 构造交易，另一个进程或设备签名，App 合并广播（<a href="#m08-3">M08.3</a>、<a href="#m08-4">M08.4</a>）'],
        ['BitGo：做零售用户管理和转出数字资产的 App；加分项是安全存储、证书固定、越狱和 Root 检测、生物识别、App 证明（attestation）', '接 App Attest / Play Integrity，让后端只信任正版 App 发来的请求；处理离线、缓存和出错恢复', '问 App 证明能防什么、防不了什么；问弱网下转账请求被重复提交怎么办', '一个 App 证明加幂等提交的小 Demo，README 写清能防和防不了的攻击'],
        ['OKX：给一体化 iOS、Android App 开发新功能，覆盖交易、资产管理和钱包；原生或 React Native / Flutter 均可；把 AI 编码工具用进日常工作流', '同一个 App 里交易所账户和 Web3 钱包并存；做钱包模块的资产页、DApp 浏览器入口；和多地团队跨时区协作', '基础面问内存、渲染和网络优化；会问你怎么用 Claude Code、Codex 交付过真实需求', '一份用 AI 工具完成移动端需求的记录：提示词、人工改了哪里、测试怎么补'],
      ],
      lv: ['初级 / 中级：平台基本功（生命周期、并发、内存、Jetpack 或 SwiftUI），Keystore / Keychain 的用法，讲清助记词在手机上怎么存。OKX 中级岗原生和跨端经验都收。', '资深 / Staff：多考 Root 环境下的防护、App 证明、跨语言绑定密码库，以及硬件或 MPC 签名流程的系统设计、带人和定规范。币安资深要 5 年以上原生 Android，Block Staff 要 12 年以上软件经验。'],
  rounds: [
    ['HR / 招聘方初筛', '电话或视频 20–30 分钟', '主平台（iOS 还是 Android）、原生还是跨端、英语、工作地和工作签证、期望薪资', '说不清自己写的是原生层还是业务层；海外岗位没有当地工作权（OKX 新加坡岗写明优先已有工作权的人）'],
    ['技术一面：平台基础', '视频 60 分钟，常带一道编码题', '生命周期、并发（协程 / GCD / Swift Concurrency）、内存与泄漏、渲染与列表、网络层', '只会讲 Web3 名词，平台基础答不上来；说不清主线程上不能做什么'],
    ['技术二面：钱包与移动安全', '60–90 分钟', 'Keystore / Keychain、Secure Enclave 与 StrongBox 的限制、生物识别、截屏与剪贴板、Root 与 Hook、证书固定、App 证明', '说“私钥放进 Secure Enclave 里签名”；把 Root 检测当成可靠防线'],
    ['系统设计', '60 分钟', 'MPC 钱包的分片存储与恢复、手机 + 硬件 + 服务端的 2-of-3、无助记词钱包', '只画正常流程，不讲丢手机、换手机、服务端不可用时怎么办'],
    ['负责人 / 文化面', '45 分钟', '项目深挖、一次线上崩溃或安全事故、跨时区协作；部分公司会问你怎么用 AI 编码工具交付需求', '事故复盘讲不出影响面、止损和预防'],
  ],
  roundsNote: '<p>钱包原生岗的公开面经很少，各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向：一面和普通移动端岗位一样考平台基本功，二面专问密钥存储和设备安全，资深岗加一轮签名流程的系统设计。币安的 MPC 钱包 Android 岗把逆向、Hook、Root 检测、反调试写进了要求；BitGo 把安全存储、证书固定、越狱和 Root 检测、生物识别、App 证明列为加分项；OKX 的移动端岗写明原生或 React Native / Flutter 都可以，并要求把 AI 编码工具用进日常工作流。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '派生与签名基础：手算一遍 BIP-44 路径，写脚本用测试助记词派生 ETH、BTC、SOL 地址并和主流钱包对照', ['m08-2', 'm08-3']],
      ['第 3–5 天', '安全存储：iOS Keychain 与 Secure Enclave、Android Keystore 与 StrongBox；做完本篇实操题', ['m03-12', 'm08-12']],
      ['第 6–7 天', '设备安全：截屏、剪贴板、Root 与 Hook、证书固定、App 证明，写一份威胁清单', ['m00-6', 'm03-12']],
      ['第 8–10 天', 'MPC 与多签：分片存在哪、丢手机怎么恢复；手机 + 硬件 + 服务端的 2-of-3', ['m08-5', 'm08-4', 'm08-9']],
      ['第 11–12 天', '无助记词钱包与所见即所签：Passkey、嵌入式钱包、外部签名设备', ['m08-12', 'm08-8']],
      ['第 13–14 天', '按本页 10 题和模拟面试自问自答；整理作品 README 和威胁清单', ['m16-5']],
    ],
    w4: [
      ['第 1 周', '钱包与密码学基础：钱包分类、助记词与 HD、签名与广播、Nonce', ['m00-3', 'm08-1', 'm08-2', 'm08-3', 'm08-6']],
      ['第 2 周', '移动端原生开发：WalletConnect 深链、安全存储、商店合规；做完本篇实操题', ['m03-12', 'm03-2']],
      ['第 3 周', 'MPC、多签和企业钱包：分片、恢复、审批；读托管钱包 Demo 对照服务端怎么做', ['m08-4', 'm08-5', 'm08-9', 'm15-1']],
      ['第 4 周（前半）', '新账户形态：Passkey、嵌入式钱包、账户抽象；硬件签名与所见即所签', ['m08-8', 'm08-12', 'm03-8']],
      ['第 4 周（后半）', '安全事件复盘、整理作品与简历；按本页 10 题和模拟面试各过两遍', ['m00-6', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 密钥与存储 ---------- */
    { sub: '密钥与存储', q: '钱包要用一组助记词同时支持 BTC、ETH、Tron 和 Solana。每条链的账户怎么派生？用户点“添加账户”时，改的是路径的哪一层？', lv: '初', type: '八股',
      pts: ['同一个 BIP-39 种子，每条链走不同路径。coin_type 由 SLIP-44 登记：BTC = 0′，ETH = 60′，TRON = 195′，SOL = 501′。同一助记词在不同链上的私钥互不相同。', '比特币还要选地址类型：BIP-84（<code>m/84′/0′/0′</code>，bc1q 开头）或 BIP-86（<code>m/86′/0′/0′</code>，bc1p 开头）。44′、49′、84′、86′ 派生出的是四组不同地址，钱包要明确用哪一种，导入时最好都扫一遍有没有余额。', 'Tron 和以太坊一样用 secp256k1，地址算法也相同（Keccak-256 取后 20 字节），再加 0x41 前缀做 Base58Check（T 开头）；但它走 195′，和同一助记词的 ETH 地址不是同一把私钥。', 'Solana 用 Ed25519，按 SLIP-0010 只支持硬化派生，常见路径 <code>m/44′/501′/i′/0′</code>，不能只用 xpub 派生子公钥。', '“添加账户”改哪一层由钱包决定：MetaMask 递增最后一层 address_index（<code>m/44′/60′/0′/0/i</code>），Ledger Live 递增 account（<code>m/44′/60′/i′/0/0</code>）。钱包要存下每个账户的完整路径。'],
      fu: ['同一个 0x 地址能在所有 EVM 链上用吗？（普通 EOA 可以；合约钱包不一定，另一条链上可能没部署。）', '用户从别的钱包导入助记词后说“余额不见了”，最可能是什么原因？（派生路径或地址类型不同。）'],
      trap: '以为同一助记词在所有链上就是“同一个账户”。只有 EVM 链之间共用地址；其他链的路径、曲线和地址编码都不同。', ref: 'm08-2' },
    { sub: '密钥与存储', q: 'Android Keystore 里生成的密钥能导出吗？Secure Enclave 呢？助记词放不进这两者，你在 iOS 和 Android 上分别怎么存？换机时怎么迁移？', lv: '中', type: '八股',
      pts: ['在 Keystore（尤其是 StrongBox）和 Secure Enclave 里生成的私钥设计上不可导出，App 只能请求它做运算。但 Secure Enclave 只支持 P-256，StrongBox 的椭圆曲线也只要求 P-256，都不支持以太坊和比特币用的 secp256k1，所以钱包私钥不能直接放进去签名。', '常见做法是“包装密钥”：在硬件里生成一把 AES（Android）或 P-256（iOS，用 ECIES 加密）密钥，用它加密助记词熵或种子，密文存在 Keychain 或应用私有存储里。用的时候硬件解密，明文只在内存里短暂存在。', 'iOS：Keychain 项设 <code>kSecAttrAccessibleWhenUnlockedThisDeviceOnly</code>，不进 iCloud 钥匙串；需要生物识别时用访问控制 <code>biometryCurrentSet</code>，新增或删除指纹、面容后密钥失效，要有密码或助记词兜底。Android：<code>setUserAuthenticationRequired(true)</code>，优先 StrongBox，不可用时退回 TEE；Jetpack 的 EncryptedSharedPreferences 已在 2025 年弃用，新项目自己用 Keystore 加密后存 DataStore 或文件。', '迁移：带 ThisDeviceOnly 和硬件密钥的数据换机后读不出来，这是特性不是缺陷。迁移靠用户的助记词，或者“用户密码 / Passkey 派生的密钥加密后的云备份”，云端只有密文。', '内存：秘密用 <code>ByteArray</code> / <code>Data</code> 而不是字符串（字符串不可变，没法清零），用完立即填 0。'],
      fu: ['用户换了一部手机，没有抄助记词，也没开云备份，还能恢复吗？（不能。所以创建钱包时要强制确认备份。）', 'React Native 里，签名放在 JS 层还是原生层？为什么？（原生层，明文不进 JS 引擎的堆。）'],
      trap: '说“私钥存进 Secure Enclave 里签名”，或者把助记词直接存进 SharedPreferences / UserDefaults。', ref: ['m03-12', 'm08-12'] },
    { sub: '密钥与存储', q: '钱包 App 为什么要做证书固定（certificate pinning）？怎么做？它防得住什么、防不住什么？', lv: '初', type: '八股',
      pts: ['默认情况下，App 信任系统里所有受信任的 CA。用户手机被装了恶意的根证书，或者某个 CA 误签发了证书，中间人就能读改 App 和服务端之间的流量，例如篡改收款地址或风控结果。', '做法：固定服务端证书公钥（SPKI）的哈希，而不是整张证书，换证书时只要公钥不变就不用发版；至少配一个备用公钥，防止换钥后全部用户连不上。Android 用 Network Security Config 的 <code>pin-set</code>（可设过期时间），iOS 可以在 Info.plist 里配 <code>NSPinnedDomains</code>，或在网络层自己校验。', '防得住：系统层面的中间人（恶意根证书、公司代理、误签发）。', '防不住：Root 或越狱设备上用 Frida 之类的工具直接改掉校验逻辑；服务端本身被攻破。所以它保护的是正常设备上的用户，不是对付拥有设备的攻击者。', '运维：固定错了等于让 App 断网，发版前在灰度环境验证；证书轮换要提前一个版本把新公钥加进去。'],
      fu: ['只做证书固定，还需要对关键响应（如充值地址）再签名吗？（需要。服务端对地址签名，App 用内置公钥校验，防中间人和被篡改的代理。）', 'WebView 里加载的页面也受证书固定保护吗？'],
      trap: '把证书固定说成“防抓包、防逆向”。它防的是网络中间人，对拿着 Root 手机分析你 App 的人基本无效。', ref: ['m03-12', 'm00-6'] },
    /* ---------- 设备安全 ---------- */
    { sub: '设备安全', q: '一台 Root 过、装了 Frida 的手机打开你的钱包：哪些功能照常、哪些降级、哪些直接拒绝？依据是什么？', lv: '中', type: '场景排障',
      pts: ['先承认检测的局限：Root、Hook、调试器检测（su 文件、Magisk、Frida 端口和特征、调试标志）都能被绕过，只能当风险信号，不能当安全边界。Play Integrity 的设备完整性结论也是信号，由服务端判断。', '照常：查看资产、收款、行情。这些不涉及秘密，拒绝只会把用户推向更不安全的替代品。', '降级：签名前给出明确的风险提示；大额转账、新地址转账要服务端加一道验证（二次确认、延迟或额外因素）；MPC 钱包可以让服务端分片拒绝参与高风险签名。', '拒绝或强警告：显示和导出助记词、导出私钥。这些一旦被 Hook 截获就无法挽回。', '无论检测结果如何都要做的：敏感页面 <code>FLAG_SECURE</code> 防截屏录屏，iOS 切后台时遮盖；不提供复制助记词；明文用完清零；日志里不出现地址以外的敏感数据。'],
      fu: ['用户投诉“我的手机 Root 是为了用某个工具，你们凭什么限制我”，产品上怎么沟通？', '检测到 Hook 时，要不要上报服务端？上报的数据会不会被伪造？'],
      trap: '检测到 Root 就直接闪退，或者认为“做了 Root 检测就安全了”。前者伤害用户，后者高估了客户端检测。', ref: ['m00-6', 'm03-12'] },
    { sub: '设备安全', q: '后端只想信任“正版 App 在真机上”发来的转账请求。App Attest 和 Play Integrity 能做到什么、做不到什么？弱网下转账请求被重复提交，又怎么防？', lv: '中', type: '场景排障',
      pts: ['iOS 的 App Attest（DeviceCheck 框架）让 App 在安全硬件里生成一把密钥并由 Apple 证明它属于你的正版 App；之后每个关键请求用它对服务端给的挑战和请求摘要签名。Android 的 Play Integrity 返回由 Google 签名的结论（应用是否正版、设备是否可信），带上服务端给的 nonce 或请求哈希防重放。', '能做到：挡住脚本、改包 App、模拟器批量调用你的接口；给风控一个可信度信号。', '做不到：证明用户本人同意（那靠生物识别和签名确认）；完全挡住被 Root 的真机；离线使用。结论要在服务端校验，不能让 App 自己说“我通过了”。', '重复提交：客户端为每次转账生成幂等键（UUID），超时重试和用户再点都用同一个键；服务端以它为唯一键，第二次直接返回第一次的结果。', '界面：请求超时显示“状态未知，正在确认”，用幂等键查询结果，不能让用户以为失败而重新发起一笔新的。'],
      fu: ['App Attest 的密钥在用户重装 App 后还在吗？（不在，要重新证明；服务端要能处理。）', '非托管钱包的转账直接广播到链上，幂等怎么做？（同一笔签好的交易重复广播是安全的，nonce 相同；危险的是重新构造一笔新交易。）'],
      trap: '把 App 证明当成身份认证，或者请求超时就提示“失败，请重试”。', ref: ['m03-12', 'm08-6'] },
    /* ---------- MPC 与签名流程 ---------- */
    { sub: 'MPC 与签名流程', q: 'MPC 钱包在手机上存的是什么？用户丢了手机，怎么恢复？恢复后旧手机上的东西还危险吗？', lv: '中', type: '八股',
      pts: ['手机上存的是一个密钥分片，不是完整私钥。常见是 2-of-2（手机 + 服务端）或 2-of-3（手机 + 服务端 + 备份）；签名时手机和服务端多轮通信，各自用自己的分片参与计算，完整私钥任何时候都不出现。', '分片在手机上的保存方式和助记词一样：硬件包装密钥加密后存储，使用时生物识别解锁。', '备份分片：用用户密码或 Passkey 派生的密钥加密后放到云盘，或由第三方托管；服务端分片单独存。', '丢手机：新手机用备份分片和服务端分片完成恢复，然后做一次分片刷新（重新分享），生成新的一组分片。地址和公钥不变，但旧手机上的分片和新分片不能组合，作废了。', '服务端要配合：恢复时做身份验证，并可以加延迟和通知，防止攻击者冒充用户恢复。'],
      fu: ['如果服务端分片丢了或者公司停止服务，用户怎么办？（要有导出或独立恢复的路径，否则实质上是托管。）', 'MPC 钱包和多签钱包在“换一把钥匙”这件事上有什么不同？（MPC 刷新分片，地址不变；多签要换签名人，比特币多签要把资产转到新地址。）'],
      trap: '说“MPC 钱包在手机上存了私钥的一部分，所以把各部分拼起来就是私钥”。门限签名的分片不是简单拼接，签名过程中也不重建私钥。', ref: ['m08-5', 'm03-12'] },
    { sub: 'MPC 与签名流程', q: '团队的 MPC 签名核心库用 Go 写，要用 gomobile 包成 Android 模块。跨语言调用要注意哪些线程、内存和崩溃问题？', lv: '中', type: '八股',
      pts: ['<code>gomobile bind</code> 生成 AAR（Android）或 framework（iOS），导出的 API 类型受限：整数、浮点、字符串、布尔、<code>[]byte</code>、导出的结构体和接口。复杂数据一般序列化成 <code>[]byte</code>（如 Protobuf）传。', '线程：签名要多轮网络通信和大量计算，绝不能在主线程调用，否则 ANR。用协程或后台线程调用，Go 侧的阻塞调用要能取消或超时。', '内存：<code>[]byte</code> 跨边界会复制；秘密在 Java 堆和 Go 堆各有一份，Go 有垃圾回收，清零很难保证，所以秘密尽量只在一侧持有、用完覆盖，不要转成字符串。', '崩溃：Go 侧 panic 会让整个进程崩溃，导出函数要 recover 并转成错误返回；崩溃栈要能对上 Go 符号，构建时保留符号表给崩溃平台。', '体积和架构：Go 运行时会增加包体积，按 ABI 拆分；版本号和协议版本一起管，App 和服务端分片协议不兼容时要能提示升级。另一条常见路线是 Rust + UniFFI，取舍类似。'],
      fu: ['签名到一半用户切到后台，系统挂起了进程，怎么办？（协议要能中止并重新开始，服务端对未完成的会话超时清理。）', '怎么测试 Go 库在 Android 上的行为？'],
      trap: '在主线程同步调用签名函数，或者把秘密作为 <code>String</code> 传过边界。', ref: ['m08-5'] },
    { sub: 'MPC 与签名流程', q: '设计一个手机 App + 硬件设备 + 服务端三把钥匙的 2-of-3 比特币钱包。日常怎么签？用户丢了手机，恢复流程每一步谁签名、谁验证？', lv: '高', type: '系统设计',
      pts: ['日常：App 构造交易（PSBT），用手机上的钥匙签一份；第二个签名来自硬件设备（大额或改设置）或服务端（日常小额，服务端按限额和风控策略决定是否签）。App 合并签名后广播。', '硬件参与时：交易通过蓝牙或 NFC 发到设备，设备在自己的屏幕上显示收款地址和金额，用户在设备上确认，这一步不能依赖 App 的显示。', '丢手机：新手机生成一把新的 App 钥匙；用户用硬件设备和服务端证明身份（硬件签一个挑战）；服务端加延迟和通知（给原有联系方式发通知，等待期内原用户可以取消）。', '换钥匙：比特币多签的地址由三把公钥决定，不能原地换钥匙。恢复完成后要用硬件 + 服务端两个签名，把资产转到由新 App 钥匙、硬件钥匙、服务端钥匙组成的新多签地址。智能合约钱包（如 Safe）则可以在链上直接替换签名人。', '其他故障：丢硬件时用手机 + 服务端恢复，同样加延迟；服务端停服时，手机 + 硬件仍是 2-of-3，可以不经服务端转走资产，这是非托管的关键。'],
      fu: ['攻击者偷了手机并知道锁屏密码，能转走多少？（只有一把钥匙，转账还需要服务端或硬件；服务端的限额和延迟决定上限。）', '延迟恢复期设多长？太短和太长各有什么问题？'],
      trap: '设计成“服务端可以单独恢复用户的钱包”，或者恢复后不迁移资产，旧手机钥匙仍然有效。', ref: ['m08-4', 'm08-3', 'm08-9'] },
    /* ---------- 所见即所签与无助记词 ---------- */
    { sub: '所见即所签与无助记词', q: '2025 年 2 月 Bybit 冷钱包被盗约 15 亿美元，签名人用的是硬件钱包加 Safe 多签。为什么硬件钱包没挡住？钱包客户端该怎么做到“所见即所签”？', lv: '高', type: '八股',
      pts: ['攻击链：Safe{Wallet} 开发者电脑被入侵，托管的前端 JS 被注入只针对 Bybit 的代码。网页显示的是正常转账，实际发给硬件钱包的是一笔 delegatecall，把多签合约的实现换成了攻击者的合约。', '硬件钱包没挡住：它只显示了要签的 Safe 交易哈希或一串原始数据（盲签），签名人无法在设备上核对“这是 delegatecall 到一个陌生地址”。', '所见即所签的做法：签名内容在可信的一端独立解析，而不是相信网页给的描述；硬件钱包按 ERC-7730 一类的清晰签名描述文件解析 EIP-712 与 calldata，在设备屏幕上显示关键字段。', '客户端一侧：对 Safe 交易单独解析 operation（call 还是 delegatecall）、to、value、data，delegatecall 到非白名单地址时强警告；展示 safeTxHash，让签名人用另一套工具独立算一遍再比对。', '流程一侧：大额操作由多台不同设备、不同软件独立核对；前端发布要有完整性校验，防止托管的静态资源被替换。'],
      fu: ['如果硬件钱包无法解析某个合约的调用，应该禁止签名还是允许盲签？各有什么代价？', 'EIP-712 的哪一部分最适合放在硬件钱包屏幕上核对？'],
      trap: '说“用了硬件钱包和多签就安全了”。硬件钱包只保证私钥不出设备，保证不了你签的是你以为的东西。', ref: ['m03-8', 'm08-4'] },
    { sub: '所见即所签与无助记词', q: '为一款面向普通用户的 DApp 设计“邮箱或 Passkey 一键登录、不用助记词”的钱包方案。', lv: '高', type: '系统设计',
      pts: ['选型：Shamir / MPC 分片或 TEE 方案产出标准地址，多链通用；纯链上 Passkey 智能账户只适用于有账户抽象和 P-256 预编译（RIP-7212 / EIP-7951）的 EVM 链。要覆盖 Solana 等非 EVM 链，优先前者。', '架构：钱包 SDK 在独立源的 iframe 里渲染签名确认，主站配严格 CSP，防主站 XSS 拿到签名权限；需要代付 Gas 时配 Paymaster。', '安全：单笔、单日限额，超额触发 Passkey 或 MFA 二次确认；恢复材料不能明文存在项目方数据库里。', '恢复与故障：至少两种恢复途径（Passkey + 邮箱或社交恢复 + 可选恢复码或守护者），覆盖 iOS 与 Android 互换；提供受 MFA 保护的私钥导出“逃生舱”，服务商停服时用户仍能转走资产。', '监控：登录成功率、签名失败率、二次确认触发率、异常导出和异常大额转账告警。'],
      fu: ['怎样判断一个嵌入式钱包方案实际上是不是托管？（看服务商是否握有多数分片、能否脱离服务商独立导出。）', '用户邮箱被盗，攻击者能不能直接转空钱包？设计上怎么挡？'],
      trap: '说“用了嵌入式钱包就是完全自托管”，或者以为所有 EVM 链都能低成本验 Passkey 签名。', ref: ['m08-12', 'm08-8', 'm03-8'] },
  ],
  hands: [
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
      ['移动端安全存储 Demo：Keystore / Secure Enclave 包装种子、生物识别签名、截屏防护，附威胁清单', '你知道私钥在手机上的完整生命周期和每一层的局限', ['m03-12', 'm08-12']],
      ['MPC 或 2-of-3 恢复方案文档：分片存储、丢手机、丢硬件、服务端停服四种情况的流程图', '你能设计签名和恢复流程，不只是写界面', ['m08-5', 'm08-4', 'm08-9']],
      ['多链派生与地址校验库：ETH、BTC（BIP-84 / 86）、SOL、Tron，附与主流钱包一致的测试向量', '你懂派生路径和曲线差异，导入助记词不会“丢余额”', ['m08-2']],
    ],
    resume: '<ul><li>为钱包 Android 客户端实现种子的安全存储：StrongBox 优先的 AES-GCM 包装密钥，每次签名绑定强生物识别，新增指纹后引导恢复；敏感页面防截屏，明文用完清零（模块已开源，见 README 的威胁清单）。</li><li>用 gomobile 接入 Go 写的 MPC 签名库：签名移到后台协程并支持中断重试，导出函数统一 recover；签名相关 ANR 从每周数十起降到 0（数字以你自己的线上数据为准）。</li><li>设计手机 + 硬件 + 服务端的 2-of-3 恢复流程，丢手机时经硬件认证和 48 小时延迟后迁移到新多签地址（示例数字，按你的方案填写）。</li></ul>',
    avoid: [
      '写“精通钱包安全”，却说不出 Secure Enclave 和 StrongBox 支持哪些曲线。',
      '作品里把助记词存进 SharedPreferences / UserDefaults 明文，或者用 String 传来传去。',
      '把 Root 检测、混淆写成“已实现防逆向”，面试官会追问被绕过之后怎么办。',
      '作品仓库里提交了真实的助记词、私钥或签名证书。',
      '只写功能，没有一条关于丢手机、换手机怎么恢复的设计。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · MPC 钱包客户端组', turns: [
    ['面', '我们是 MPC 钱包。说说你会把手机上的分片怎么存？'],
    ['差', '放进 Android Keystore 里，Keystore 是硬件的，很安全。', '分片不是 Keystore 支持的密钥类型，直接放不进去；而且没说生物识别、失效和备份。'],
    ['好', '分片本身是一段秘密数据，我在 Keystore 里生成一把不可导出的 AES-GCM 包装密钥，优先 StrongBox，要求每次使用都过强生物识别，用它加密分片后存应用私有目录。签名时验证通过才解密，用完清零。新增指纹会让包装密钥失效，这时走备份恢复。', '用包装密钥解决了“放不进去”的问题，并考虑了失效。'],
    ['面', '那备份呢？用户丢了手机怎么办？'],
    ['好', '备份分片用用户密码或 Passkey 派生的密钥加密后放云盘，云端只有密文。丢手机后，新手机拿到备份分片，和服务端分片一起完成恢复，然后做一次分片刷新：地址不变，但旧手机上的分片作废。服务端在恢复时做身份验证，加延迟和通知。', '讲到了分片刷新让旧分片作废，这是关键点。'],
    ['面', '签名库是 Go 写的，你接进 App 时遇到过什么问题？'],
    ['差', '直接调就行，gomobile 都生成好了。', '没有意识到线程、内存和崩溃的问题，说明没在线上跑过。'],
    ['好', '最常见的是 ANR：签名要多轮网络通信，一开始有人在主线程调。我把调用统一放到后台协程，并加了超时和取消。另一个是 Go 侧 panic 直接带崩进程，我们在每个导出函数里 recover 转成错误码。还有秘密数据跨边界会复制，我们约定只用字节数组传，不转字符串，用完两侧都覆盖。', '有真实踩坑和具体修法。'],
    ['面', '一台 Root 过的手机，你的 App 还能用吗？'],
    ['好', '能看资产和收款。签名前提示风险，大额和新地址转账由服务端加额外验证，服务端分片可以拒绝参与高风险签名。导出助记词或分片直接拒绝。我们不会只靠客户端检测，因为它能被 Hook 掉；Play Integrity 的结论在服务端校验，作为风控信号之一。', '分级处理，承认客户端检测的局限，并把判断放到服务端。'],
    ['面', '最后，Bybit 那次事件对手机钱包有什么启发？'],
    ['好', '那次是网页前端被篡改，签名人看到的和实际签的不一样，硬件只显示了哈希。启发是签名内容要在可信的一端独立解析并显示关键字段，比如操作类型、目标地址、金额；大额操作让另一台设备独立核对。我们的 App 对签名请求自己解析，不信任服务端给的描述文本。', '准确复述事件机制，并落到客户端能做的具体措施。'],
  ] },
  ask: [
    '签名核心库是自研还是开源？用什么语言写、怎么接进 App？——判断你接触的是核心还是外围。',
    '分片或助记词的备份和恢复流程是谁设计的？上一次恢复相关的用户事故是什么？——看安全设计是否成熟。',
    '对 Root 和越狱设备的策略是什么？由客户端还是服务端决定？——看团队对客户端检测局限的认识。',
    'iOS 和 Android 是否同一个团队？跨端行为不一致怎么协调？——了解协作方式。',
    '发版节奏、灰度和回滚流程是什么样的？——了解工程成熟度。',
    '入职后前三个月最可能做的项目是什么？——判断岗位是否和你的方向一致。',
  ],
  red: [
    '面试或“技术测试”要求你在自己的手机或电脑上安装对方的 App、证书或描述文件，或者连接钱包签名：这是针对开发者的常见木马和盗币手法。',
    '把“服务端保存用户完整私钥或助记词”说成“云备份功能”，又对外宣称非托管。',
    '要求你用个人钱包收 USDT 工资且没有合同，或说不清发薪主体。',
    '把大量真实功能开发当作带回家作业，且要求几周时间。',
  ],
  check: [
    '能写出 BTC、ETH、Tron、SOL 的派生路径，说清“添加账户”改哪一层。',
    '能说出 Secure Enclave 和 StrongBox 为什么不能直接存以太坊私钥，以及包装密钥的做法。',
    '能说出 iOS Keychain 和 Android Keystore 的关键参数，以及换机迁移靠什么。',
    '能讲清证书固定防什么、不防什么，以及备用公钥的作用。',
    '能给出 Root / Hook 设备上的功能分级，并说明为什么不只靠客户端检测。',
    '能说出 App Attest 和 Play Integrity 能证明什么，以及转账请求的幂等怎么做。',
    '能讲清 MPC 钱包丢手机后的恢复和分片刷新。',
    '能说出 gomobile 绑定的线程、内存和崩溃注意事项。',
    '能设计手机 + 硬件 + 服务端的 2-of-3 恢复流程，说出比特币多签为什么要迁移地址。',
    '能复盘 Bybit 事件，说出所见即所签在客户端怎么落地。',
  ],
  sources: [
    ['Android 开发者文档：Android Keystore 系统', 'https://developer.android.com/privacy-and-security/keystore'],
    ['Apple 开发者文档：用 Secure Enclave 保护密钥', 'https://developer.apple.com/documentation/security/protecting-keys-with-the-secure-enclave'],
    ['Apple 开发者文档：用 App Attest 建立 App 完整性', 'https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity'],
    ['Android 开发者文档：Play Integrity API', 'https://developer.android.com/google/play/integrity/overview'],
    ['ERC-7730：结构化数据清晰签名格式', 'https://eips.ethereum.org/EIPS/eip-7730'],
  ]
});
})();
