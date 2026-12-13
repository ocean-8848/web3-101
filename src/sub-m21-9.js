/* ---------- M21 安全 · 应用安全：M21.9 产品安全工程师 ---------- */
(() => {
CUR = 'm21-9';
roleGuide({ id: 'm21-9', role: '产品安全工程师', nav: '产品安全工程师', title: 'M21.9 产品安全工程师：面试指导', desc: '助记词熵与本地存储、插件钱包消息通道、所见即所签与交易模拟、硬件钱包、DApp 前端与 CI/CD 供应链、发布被投毒的应急；12 道高频题',
  alias: ['Product Security Engineer', 'Staff Product Security Engineer', 'Senior Security Engineer, Product', 'Senior Security Engineer - Product Security', 'Senior Staff Security Engineer, Product Security', 'Senior Product Security Engineer'],
  week: ['参加一两个新功能的设计会，写威胁模型：新链接入、签名弹窗改版、交易模拟、登录与会话、第三方 RPC。', '用 AI 辅助加人工复核，审高风险合并请求：插件消息通道、本地 vault、钱包连接、交易构造、部署脚本。', '处理赏金和扫描结果：复现、定级、定奖金、跟修复、发版后回归。', '查依赖和 CI/CD：新加的 npm 包、未固定版本的 GitHub Action、商店和网站的发布凭证、线上产物哈希。', '把本周新出现的钓鱼签名和 drainer 手法写成测试用例，回归签名解析和风险提示。'],
  not: '不写钱包或 DApp 功能，那是 <a href="#m20-4">M20.4 钱包前端工程师（插件 / React Native）</a>、<a href="#m20-5">M20.5 钱包移动端工程师（iOS / Android）</a>和 <a href="#m20-1">M20.1 Web3 前端开发工程师（DApp 方向）</a>；不负责合约放行，那是 <a href="#m21-5">M21.5 协议安全工程师</a>；不管托管密钥和签名系统，那是 <a href="#m21-6">M21.6</a>；不维护链上风险地址库、不写链上实时检测规则，那是 <a href="#m21-19">M21.19 安全研究员（链上威胁检测）</a>和 <a href="#m21-7">M21.7</a>；不管员工电脑和云账号基线，那是 <a href="#m21-18">M21.18</a> 和 <a href="#m21-17">M21.17</a>。和 <a href="#m21-8">M21.8 应用安全工程师（代码审计）</a>的区别：应用安全多按服务和漏洞类型分工，常见于交易所；产品安全对一条产品线从设计到发布整体负责，在钱包公司和协议团队更常见。Trust Wallet 同类岗位叫 Security Operations Engineer，内容偏漏洞挖掘，更接近 <a href="#m21-12">M21.12 渗透测试工程师</a>。',
  duties: [
    ['Phantom：主导新产品和重大架构变更的安全评审，重点看授权边界、敏感数据、交易完整性、密钥材料和第三方集成；覆盖移动端、Web、API 和后端', '给新功能画数据流：dApp 请求从内容脚本到后台、到签名弹窗、到私钥解密，每一跳标出信任边界；写清“哪一层被攻破会怎样”', '给一张插件钱包架构图让你找信任边界；追问内容脚本能不能直接触发签名、弹窗内容由谁渲染', '插件或移动钱包 Demo 的威胁模型（<a href="#m03-12">M03.12</a>、<a href="#m08-12">M08.12</a>）；本篇实操题的作答'],
    ['Jito Labs、Ondo Finance：做产品与协议安全评审：威胁建模、安全设计评审、白盒代码审查；重点审认证、会话、加密、钱包和签名流程、RPC 与第三方集成', '在设计阶段指出问题，比上线后写报告便宜；每个新功能给一页威胁模型和必须修的清单', '给一个“用户签名后由后端代下单”的设计，让你找攻击面并排优先级', '一份 DApp 威胁模型：签名请求、RPC、前端托管、后端代签各一节（<a href="#m03-6">M03.6</a>）'],
    ['Mysten Labs、Phantom：负责软件供应链和发布安全：依赖和 CI/CD 防投毒、GitHub Actions 注入、构建来源与签名；包被劫持时数小时内响应', '锁版本、<code>npm ci --ignore-scripts</code>、固定 Action 的 commit；商店发布账号用硬件密钥加多人审批；出事时查哪些构建用过坏版本', '场景题：插件新版本被植入窃取助记词的代码，前两小时做什么；问 <code>pull_request_target</code> 为什么危险', '给自己的 DApp 配好 CSP、SRI、锁版本和产物哈希监控（<a href="#m03-8">M03.8</a>）'],
    ['Ripple、Galaxy：作为一个业务线的专属安全伙伴，负责安全设计、威胁建模、漏洞管理，覆盖应用、云和交付流程', '跟着产品路线图提前介入；外部渗透测试和赏金的发现进风险登记册，按影响定修复时限', '问你怎么在不拖慢发版的前提下推动修复；给一份渗透测试报告让你排优先级', '一张漏洞分级和修复时限表；一次推动跨团队修复的经历'],
  ],
  lv: ['初级 / 中级（Mysten Labs、Ondo 要 3 年以上）：Web、移动端、插件的漏洞基本功，能读 TypeScript、Go 或 Rust 代码，讲清签名流程和本地密钥存储，能讲 Bybit、Ledger Connect Kit 两起供应链事件。', '资深 / Staff（Phantom 为 Staff 级，Jito 要 5 年以上且有开发背景）：多考整条产品线的威胁建模、供应链和发布完整性、AI 辅助审查的结果怎么验证，以及在小团队里一人覆盖多条产品线。'],
  rounds: [
    ['招聘方 / HR 初筛', '电话或视频 20–30 分钟', '做过哪条产品线的安全；Web、移动端还是插件；远程时区与中英文', '说不出自己负责过的产品和在其中推动过的一项改变'],
    ['技术一面：基础与简历深挖', '视频 60 分钟', 'Web、移动端、插件的漏洞原理；助记词、本地存储、签名流程；深挖简历里一个漏洞或一次设计评审', '只会 Web 漏洞，讲不清钱包的私钥在哪、签名请求怎么流转'],
    ['技术二面：代码审查或威胁建模', '60–90 分钟', '审一段插件钱包或 DApp 代码；对一个新功能（签名弹窗、交易模拟、后端代签）做威胁建模', '找到日志和硬编码这类表面问题，漏掉消息来源校验和熵来源'],
    ['场景面：供应链与发布', '45–60 分钟', '前端被换、插件发布被投毒、CI 凭证泄露的处置和预防', '先查根因再止血；只想到依赖投毒，漏掉发布凭证和 DNS'],
    ['负责人面 / HR 面', '45 分钟', '怎么在不拖慢发版的前提下推动修复；和研发、产品的协作；值班意愿', '把安全说成发版的关卡，拿不出折中方案'],
  ],
  roundsNote: '<p>钱包公司和协议团队的产品安全岗多为 4–5 轮，资深岗常加一轮和工程负责人的设计讨论。Blind 上有候选人回忆 Coinbase 的安全面试里有“现场攻击一个加密钱包 App，再对它做威胁建模”的环节，这是候选人自述，具体以招聘方告知为准。2026 年 Phantom 等公司的 JD 写了用 AI 辅助审查，面试可能问你怎么验证 AI 给出的结果。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '钱包基础：助记词与 HD 钱包、交易签名、钱包分类；写清插件和手机钱包的私钥分别存在哪里', ['m08-1', 'm08-2', 'm08-3']],
      ['第 3–5 天', '插件与移动端：消息通道、本地 vault、Keychain / Keystore；做本篇实操题', ['m03-12', 'm08-12']],
      ['第 6–7 天', '签名与交易安全：EIP-712、Permit、账户抽象、交易模拟；复盘一起“模拟显示正常却被盗”的案例', ['m03-6', 'm08-8', 'm03-5']],
      ['第 8–10 天', '前端与供应链：CSP、SRI、DNS、npm 投毒、GitHub Actions；复盘 Ledger Connect Kit、Bybit、Trust Wallet 插件三起事件', ['m03-8', 'm02-12']],
      ['第 11–12 天', '硬件钱包与多签：所见即所签、Safe 签名核验', ['m08-4', 'm06-2']],
      ['第 13–14 天', '刷本篇 12 题，准备 2 个自己的漏洞故事；对着模拟面试出声练两遍', ['m03-9', 'm00-6']],
    ],
    w4: [
      ['第 1 周', '补基础：签名与哈希、交易结构、钱包分类、助记词与 HD 派生', ['m00-3', 'm00-6', 'm01-4', 'm08-1', 'm08-2']],
      ['第 2 周', 'DApp 与钱包连接：EIP-1193、钱包连接、签名与登录、写合约前的模拟。产出：一份 DApp 威胁模型', ['m03-1', 'm03-2', 'm03-5', 'm03-6']],
      ['第 3 周', '客户端：插件、移动端、嵌入式钱包与 Passkey、账户抽象。产出：插件钱包威胁模型和本篇实操题', ['m03-12', 'm08-12', 'm08-8']],
      ['第 4 周', '供应链与发布：前端安全、CI/CD、工程化与监控；刷题加两轮模拟面试', ['m03-8', 'm03-9', 'm02-12']],
    ]
  },
  list: [
    { sub: '钱包密钥与客户端', q: '钱包生成助记词时，随机数从哪来才算合格？举三起“随机数不够随机”导致资产被盗的真实事故。审计时你怎么查？', lv: '初', type: '八股',
      pts: ['熵必须来自操作系统的密码学安全随机数生成器（CSPRNG）：浏览器和 Node 用 <code>crypto.getRandomValues</code>，Go 用 <code>crypto/rand</code>，Rust 用 <code>OsRng</code>。不能用 <code>Math.random</code>、<code>mt19937</code> 或时间戳做种子。12 个词 = 128 位熵，24 个词 = 256 位。', 'Milk Sad（2023 年 8 月披露，CVE-2023-39910）：Libbitcoin Explorer 3.x 的 <code>bx seed</code> 用 mt19937，只用 32 位时间做种子，全部 2^32 种可能在普通电脑上几天就能穷举完；披露方估算被盗超过 90 万美元。', 'Trust Wallet 浏览器插件（Ledger Donjon 发现，CVE-2023-31290）：Wallet Core 的 WASM 版本同样用了 mt19937，2022 年 11 月 14–23 日创建的钱包只有 32 位熵；媒体报道用户损失约 17 万美元，官方做了赔付。', 'Profanity 靓号地址工具：用 32 位种子扩展出私钥，可以从公钥反推；2022 年 9 月 Wintermute 一个靓号地址因此被盗约 1.6 亿美元。', '审计方法：搜出所有生成密钥、熵和签名 nonce 的地方，一路追到底层随机源；重点看 WASM、React Native 这类跨平台层有没有把 CSPRNG 换成 polyfill；签名 nonce 应按 RFC 6979 确定性生成。'],
      fu: ['用户自己掷骰子生成助记词，比 CSPRNG 更安全吗？', '确认某个版本熵不足后，怎么通知和迁移受影响的用户？（只能让用户把资产转到新助记词。）'],
      trap: '说“把随机数再做一次 SHA-256 就安全了”。哈希不增加熵：32 位种子哈希之后仍然只有 2^32 种可能。', ref: ['m08-2', 'm00-3'] },
    { sub: '钱包密钥与客户端', q: '插件钱包的内容脚本、后台 Service Worker、签名弹窗之间怎么传消息？哪一层必须校验来源？如果网页能伪造 origin，会发生什么？', lv: '中', type: '八股',
      pts: ['链路（Chrome MV3）：网页用 <code>window.postMessage</code> 发给内容脚本；内容脚本和网页共享 DOM，但 JS 环境隔离，它再用 <code>chrome.runtime.sendMessage</code> 发给后台；签名弹窗和设置页是扩展自己的页面，地址以 <code>chrome-extension://扩展ID/</code> 开头。', '后台必须校验：用浏览器提供的 <code>sender</code>（<code>sender.id</code>、<code>sender.url</code> 或 <code>sender.origin</code>、<code>sender.tab</code>）区分“扩展自己的页面”和“内容脚本转发的网页请求”。dApp 的 origin 要取自 <code>sender</code>，绝不能取消息体里网页自己写的 origin 字段。', '内容脚本也要校验：只接收 <code>event.source === window</code> 的消息，只转发白名单里的方法；页面里任何脚本（包括嵌入的第三方脚本）都能 postMessage。', '能伪造 origin 的后果：钱包按 origin 记录“已连接站点”，伪造成已授权的知名 dApp 就能免弹窗读取账户；签名弹窗显示的是可信域名，用户会放松警惕签下钓鱼交易；如果有“对已授权站点免确认”的会话功能，后果直接是资产被转走。', '敏感操作（显示助记词、导出私钥、执行签名）只能由扩展自己的页面触发，并且要在扩展窗口里由用户确认；<code>externally_connectable</code> 也要限制。'],
      fu: ['dApp 被嵌在 iframe 里发起请求，弹窗上应该显示谁的域名？', '网页存在 XSS 时，插件钱包会受到什么影响？'],
      trap: '信任消息体里的 origin 字段，或者认为“内容脚本是我们自己的代码，所以它转发的消息可信”。内容脚本转发的内容来自网页，是不可信输入。', ref: ['m03-12', 'm03-2'] },
    { sub: '钱包密钥与客户端', q: '设计一个手机钱包的本地私钥存储方案。攻击者可能 root 或越狱手机、逆向 App、读剪贴板、截屏录屏，你怎么防？', lv: '中', type: '系统设计',
      pts: ['存储：助记词或私钥用随机数据密钥加密后存盘；数据密钥由 iOS Keychain / Android Keystore 保护，包装密钥放在 Secure Enclave / StrongBox 里不出芯片，访问策略要求设备解锁和生物识别。Secure Enclave 只支持 P-256，不能直接做 secp256k1 签名，所以通常用它包装主密钥，签名时短暂解密到内存，用完清零。', 'iOS 设 <code>kSecAttrAccessibleWhenUnlockedThisDeviceOnly</code>，不进 iCloud 钥匙串同步、不随备份迁移到其他设备。', 'root / 越狱与逆向：检测 root、越狱、调试器和 Frida 等 Hook 框架，命中后提示风险并限制大额操作（检测能被绕过，只是提高成本）；任何加密密钥都不能硬编码在安装包或 JS bundle 里，拆包几分钟就能找到。', '剪贴板与截屏：助记词页面禁止截屏录屏（Android 用 <code>FLAG_SECURE</code>；iOS 无法阻止截屏，只能检测录屏并遮挡、截屏后提醒），不提供“复制助记词”；粘贴收款地址后完整比对，防剪贴板劫持替换地址；切到后台时遮挡界面。', '纵深：签名前在 App 内解析和模拟交易；大额转账二次确认；分层账户（小额日常账户在手机，大额交给硬件钱包或多签）。上报 root、Hook 检测命中等安全事件，但绝不上报任何密钥相关数据。'],
      fu: ['用户换手机时怎么迁移？为什么不把助记词同步到云端？', 'MPC 钱包或 Passkey 钱包相比这个方案，改变了哪些风险？'],
      trap: '把加密后的助记词存在 AsyncStorage 或普通文件里，却把加密密钥写死在代码中。密钥必须由系统 Keychain / Keystore 的硬件保护，否则加密形同虚设。', ref: ['m03-12', 'm08-1', 'm08-12'] },
    { sub: '钱包密钥与客户端', q: '白帽报告：用 Frida 能 hook 你们 App 的签名函数，root 检测也被绕过了。这算不算漏洞？你怎么定级，怎么回复？', lv: '中', type: '场景排障',
      pts: ['先看前提：需要 root 或越狱、还要在用户手机上运行 Frida，等于攻击者已经控制了设备。在这个前提下 hook 签名函数是预期内的，root 检测被绕过也一样，检测只是提高成本。这类报告通常定为信息级或加固项。', '但要追问有没有不需要 root 的路径：可调试的发布构建、导出的组件、深链接、WebView 的 JS 桥能不能触发签名；hook 时是否发现助记词明文长时间留在内存或被写进磁盘、日志；服务端是否信任了客户端的判断（例如客户端风控结果）。任何一条成立都是真漏洞，按影响定级。', '定级规则要事先写进赏金范围：说明“需要 root、越狱或已解锁设备物理访问的攻击”如何处理，避免逐案争论。', '回复：感谢报告，引用范围条款说明定级理由；报告里的可改进点（签名后没清理内存、缺少调试检测）记为加固项，按规则可给小额奖励。', '内部顺带复查：没有硬编码密钥，敏感数据驻留时间最短，Keystore / Keychain 的访问策略正确。'],
      fu: ['什么情况下“需要 root”的问题也应该修？（例如数据写进了其他 App 能读的共享存储。）', '报告人不接受定级，要公开披露，怎么办？'],
      trap: '一律回复“需要 root 不算漏洞”而不检查有没有不需要 root 的路径，或者反过来按高危付钱，让赏金计划被同类报告淹没。', ref: ['m03-12', 'm16-4'] },
    { sub: '签名与交易安全', q: '什么是盲签？钱包产品要做到“所见即所签”，签名前要解析和展示哪些内容？', lv: '初', type: '八股',
      pts: ['盲签：设备或钱包只显示一串十六进制或一个哈希，用户看不懂自己在签什么，等于在空白支票上签字。签名请求来自联网电脑或网页，那边的软件可能已被篡改。', '交易要解码成能读懂的字段：目标合约、函数和参数、金额和收款地址、链 ID；批量调用要逐笔展示，不能只显示第一笔。', 'EIP-712 消息要显示 domain（名称、chainId、verifyingContract）和每个字段；Permit 一类签名要用人话写出“允许谁、转走什么、多少、到什么时候”。', '签名前做交易模拟，展示资产和授权变化；高风险操作（无限授权、setApprovalForAll、7702 委托、多签里的 delegatecall）要单独强提示。', '真实教训：2024 年 10 月 Radiant Capital 和 2025 年 2 月 Bybit 都是界面被篡改加盲签，硬件钱包签下的不是签名人以为的交易；多签签名人要用独立工具重算 safeTxHash 和硬件钱包屏幕比对。'],
      fu: ['钱包解析不了某个合约调用，怎么办？', '交易模拟的结果一定可信吗？'],
      trap: '认为“用了硬件钱包就不会被骗”。硬件钱包防的是私钥被远程偷走，它只能显示自己能解析的内容。', ref: ['m08-1', 'm03-6', 'm02-12'] },
    { sub: '签名与交易安全', q: '硬件钱包能防什么、防不了什么？如果让你评估一款硬件钱包的安全性，你看哪些方面？', lv: '高', type: '八股',
      pts: ['能防：联网电脑被入侵时私钥不出设备；每次签名都要在设备上按键确认；设备屏幕是可信的显示，地址和交易内容应以屏幕为准。', '物理攻击：通用单片机可能被电压毛刺（voltage glitching）或侧信道读出秘密。2020 年 Kraken Security Labs 演示过在拿到设备的情况下约 15 分钟提取 Trezor 加密后的种子，再暴力破解 PIN。防护：安全芯片（Secure Element）、足够强的 passphrase。', '恶意或被篡改的固件：固件可以把种子藏进签名的随机数里外泄。2024 年披露的 Dark Skippy 只需两笔签名就能泄露 12 词种子。防护：固件签名与安全启动、防降级、可复现构建、anti-exfil 签名协议。', '供应链与主机端：二手或被拆封的设备、附带“预设助记词卡片”的骗局；电脑端伴侣软件或连接库被投毒（2023 年 12 月 Ledger Connect Kit 事件，约 60 万美元）。', '评估清单：芯片与认证等级、固件签名和更新流程、能解析多少种交易（clear signing 覆盖面）、随机数来源、备份与恢复服务的设计（2023 年 Ledger Recover 引发的争议说明固件有能力导出种子）、公开审计和漏洞赏金。'],
      fu: ['安全芯片方案和“开源固件 + 通用单片机”方案各自要信任谁？', '为什么 passphrase（第 25 个词）能缓解物理提取？'],
      trap: '说“硬件钱包的私钥永远导不出来”。能不能导出由固件决定：被篡改的固件或厂商推送的固件都可以导出或泄露种子，所以要看固件的签名、更新和可审计性。', ref: ['m08-1', 'm08-2', 'm06-2'] },
    { sub: '签名与交易安全', q: '设计钱包的签名前风险检测（交易安全引擎）：dApp 发来交易或签名请求后，到用户点“确认”之前，系统怎么判断风险、怎么展示？', lv: '高', type: '系统设计',
      pts: ['链路：客户端解析请求（方法、calldata、EIP-712 类型数据、批量调用）→ 安全服务查域名信誉、地址与合约风险库 → 在最新区块状态上模拟，输出资产变化和授权变化 → 规则引擎分级（放行、警告、拦截）→ 客户端用人话展示，用户确认后才签名。', '模拟的局限要正面回答：恶意合约可以按 <code>block.number</code>、<code>block.coinbase</code>、gas 价格等判断“是不是在模拟”，模拟时表现正常、上链才作恶；模拟和上链之间状态会变；离线签名（Permit、挂单）根本模拟不到“谁在什么时候提交”。所以对离线签名要模拟“签名被提交后”的效果，对规避特征（读取 coinbase 后分支）单独出规则。', '失败策略：安全服务超时或不可用时，客户端用本地规则兜底（白名单、无限授权、地址投毒、chainId 不一致）；高风险类型（setApprovalForAll、Permit、7702 授权）失败即拦截，普通转账放行但提示。隐私：只发必要字段，不上传任何密钥，不绑定用户身份。', '规则运营：和风险库、检测团队对接；规则灰度发布、可回滚；监控误报率（例如“被拦截后用户仍坚持继续”的比例）和漏报（事后被盗却没拦的案例逐一复盘）。', '算一算（示例）：1,000 万日活 × 每人每天 3 次签名 = 每天 3,000 万次 ≈ 平均 350 次/秒，峰值按 10 倍约 3,500 次/秒；模拟依赖自建节点和状态缓存，P99 控制在几百毫秒内，否则用户会嫌慢而关掉保护。'],
      fu: ['drainer 合约在模拟时表现正常、上链后才转走资产，你怎么发现它？', '风险库误报拦了一个正规项目，怎么设计申诉和快速放行？'],
      trap: '把交易模拟当成真相。模拟只说明“在这个状态和环境下”会发生什么；攻击者会专门针对模拟器作恶，离线签名更是模拟不到。', ref: ['m03-8', 'm03-6', 'm08-8'] },
    { sub: '签名与交易安全', q: '用户投诉：“钱包模拟显示这笔交易只花 0.01 ETH 领空投，签完之后我的 USDC 全没了。”你怎么查？', lv: '中', type: '场景排障',
      pts: ['先拿证据：客户端记录的原始请求（方法名、calldata 或 typed data，脱敏后）、模拟结果、用户签名的时间，以及 USDC 被转走的交易哈希。', '如果 USDC 是稍后被第三方地址用 <code>transferFrom</code> 转走：说明有授权。查这次请求或同一页面是否还让用户签了 Permit / Permit2，或者批量调用里除了“领空投”还夹带了 approve。', '如果是同一笔交易里转走、但模拟显示不同：用 <code>cast run</code> 重放上链交易，和模拟的调用轨迹逐步比对；常见原因是合约按区块号、coinbase、gas 价格分支，或攻击者在模拟和上链之间抢先改了状态。', '如果是展示问题：解析器没覆盖这个函数、批量调用只显示了第一笔、代币符号被仿冒（假 USDC）。', '修复：把合约和域名交给风险库；为发现的规避手法加规则和回归用例；批量调用逐笔展示；把案例写进复盘，统计同一合约还有多少用户中招并主动通知。'],
      fu: ['用户签的是离线 Permit，钱包当时为什么“模拟不到”损失？', '用户的损失钱包要不要赔？这个决定应该由谁、按什么证据做？'],
      trap: '先下结论“用户自己点错了”，不拿原始签名请求做对比；或者只看最后那笔转账，不去追授权从哪来。', ref: ['m03-6', 'm02-10', 'm12-5'] },
    { sub: '前端与发布链路', q: 'DApp 前端有哪几类攻击入口？各举一个真实案例，并说出对应的防护。', lv: '中', type: '八股',
      pts: ['① 依赖投毒：2023 年 12 月 Ledger Connect Kit 恶意版本（约 60 万美元，媒体估算）、2025 年 9 月多个 npm 常用包被劫持并注入换地址代码。防护：精确版本 + lockfile + <code>npm ci --ignore-scripts</code> + 依赖更新评审。', '② 开发机或 CI 被入侵：2025 年 Bybit，入口是 Safe{Wallet} 开发者的电脑，被改的是托管的前端 JS。防护：CI 隔离构建、可复现构建、公开产物哈希。', '③ 托管内容被替换：2021 年 BadgerDAO，经 Cloudflare Workers 注入脚本诱导无限授权，约 1.2 亿美元。防护：部署凭证用硬件密钥、线上产物哈希监控。', '④ DNS 劫持：2022 年 Curve（约 57 万美元）、2023 年 Balancer（约 24 万美元）。防护：注册商锁、DNSSEC、IPFS 镜像并公开 CID。', '⑤ XSS 与第三方脚本：外部脚本用 SRI 或自托管；严格 CSP，<code>connect-src</code> 白名单让混进来的脚本也发不出数据。'],
      fu: ['合约审计过了，为什么前端还会让用户丢钱？', '部署到 IPFS 是不是就绝对安全？（CID 保证内容对应，但 ENS 记录或网关仍可能被篡改。）'],
      trap: '说“用了多签就不怕前端攻击”。Bybit 事件里所有签名人看到的是同一个被篡改的界面。', ref: ['m03-8'] },
    { sub: '前端与发布链路', q: 'GitHub Actions 里的 <code>pull_request_target</code> 为什么危险？钱包公司的 CI/CD 还要注意哪些注入和凭证问题？', lv: '中', type: '八股',
      pts: ['<code>pull_request</code> 事件：来自 fork 的 PR 运行时只有只读 token，拿不到仓库 secrets。<code>pull_request_target</code> 在目标仓库的上下文里运行，有写权限的 token 和 secrets，本来是给打标签、发评论这类不需要运行 PR 代码的任务用的。', '危险组合：<code>pull_request_target</code> 加上 checkout PR 的代码并运行它（安装依赖时的 postinstall 脚本、构建、测试）。攻击者在 PR 里改一个脚本就能偷走 secrets、往仓库推代码或污染缓存，GitHub Security Lab 把这叫 “pwn request”。', '脚本注入：把 PR 标题、分支名这类攻击者可控的字符串用 <code>${{ github.event.pull_request.title }}</code> 直接插进 <code>run:</code> 脚本，就是命令注入。修法：先赋给环境变量，再在脚本里加引号引用。', '修法：要运行 PR 代码的用 <code>pull_request</code>；必须用 <code>pull_request_target</code> 时不 checkout PR 代码，或拆成两个 workflow（无权限构建 + <code>workflow_run</code> 带权限处理产物）；<code>permissions</code> 设最小权限；第三方 Action 固定到 commit SHA。', '钱包公司尤其要紧：CI 里有商店发布凭证、npm token、代码签名证书，泄露一次就可能变成恶意版本上架。发布凭证放在受保护的 environment 里，要求人工审批，不放在普通的仓库 secrets 里。'],
      fu: ['为什么 Action 要固定到 commit SHA，而不是版本 tag？（tag 可以被改指向；2025 年 3 月 tj-actions/changed-files 被篡改就是这样。）', '怎么发现仓库里已有的危险 workflow？'],
      trap: '认为“fork 来的 PR 拿不到 secrets，所以 CI 是安全的”。<code>pull_request_target</code> 恰恰是例外。', ref: ['m03-9', 'm03-8'] },
    { sub: '前端与发布链路', q: '官网前端被换成恶意 JS，合约没问题。你在构建、托管、DNS 三层各设什么防护和检测？多久能发现？', lv: '高', type: '系统设计',
      pts: ['构建层：lockfile 加 <code>npm ci --ignore-scripts</code>、依赖更新评审；CI 隔离构建、可复现构建；每次发布生成产物哈希清单并签名留档。检测：依赖变化报警，构建时扫描新出现的外连域名。', '托管层：部署凭证用硬件密钥、最小权限、多人审批；CDN 和边缘函数的配置变更报警。检测：外部探针每隔几分钟从多个地区、多种浏览器标识拉取线上 HTML 和 JS，和发布的哈希清单比对，不一致立即告警。这一层决定能不能做到分钟级发现。', 'DNS 层：注册商锁、注册商账号用硬件密钥、DNSSEC；监控 NS、A、CNAME 记录变化和证书透明度日志（有人给你的域名签了新证书就报警）。DNS 被劫持时线上内容哈希也会变，托管层的探针也能发现。', '浏览器侧：严格 CSP，<code>connect-src</code> 白名单加违规上报；恶意脚本向陌生域名发数据会被拦下并上报，是另一条独立的检测信号。第三方脚本用 SRI。', '发现之后：切维护页或回滚到已知干净的版本；公告让用户暂停操作，并引导用户撤销可疑授权；轮换托管、DNS、CI 的全部凭证。哈希探针加 CSP 上报能做到分钟级；只靠用户投诉往往是小时级，损失已经发生。'],
      fu: ['恶意脚本只对特定地区或持有大额资产的地址下发，你的探针怎么发现？', '发现后前 30 分钟，你按什么顺序做事？'],
      trap: '只做一层，例如只加 CSP。BadgerDAO 出在托管层、Curve 出在 DNS 层、Ledger Connect Kit 出在依赖层，每层都要有防护和检测。', ref: ['m03-8', 'm03-9'] },
    { sub: '前端与发布链路', q: '凌晨收到情报：你们浏览器插件钱包刚发布的新版本里，有一段代码会把用户助记词发往一个陌生域名。你是安全负责人，前两小时做什么？之后怎么防？', lv: '高', type: '场景排障',
      pts: ['前 30 分钟：确认真伪，下载商店里的安装包，和源码仓库的构建产物做 diff，找到外发代码和目标域名；立刻在商店下架这个版本、推送干净版本；拉起作战室，指定总指挥。', '30–120 分钟：圈定影响，哪些用户装了这个版本、期间是否解锁过钱包；发公告，让受影响用户把资产转到新生成的助记词，而不是“升级就好”；监控受影响地址的转出，联系稳定币发行方和交易所冻结。', '查根因：发布链路哪里被攻破。2025 年 12 月 Trust Wallet 插件 2.68 版事件中，攻击者用泄露的 Chrome 应用商店发布密钥绕过内部审批直接上架（官方称密钥很可能是在 11 月 Shai-Hulud npm 供应链攻击中泄露的），约 2,500 个地址受影响，损失约 700 万–850 万美元（先后披露口径不同）；2023 年 12 月 Ledger Connect Kit 则是前员工的 npm 账号被钓鱼。', '长期防护：商店发布要多人审批，发布凭证不放在 CI 明文变量里；可复现构建，上架前比对源码构建产物和商店包；依赖锁定与更新评审；插件 CSP 限制只能连白名单域名，外连新域名在构建时就报警。', '事后：按“影响多少地址、多少资产、怎么证明”定赔付口径；公开复盘时间线。'],
      fu: ['如果恶意代码只在特定日期或特定地区才触发，你怎么确认影响范围？', '赔付需要哪些证据？怎么防止有人冒领？'],
      trap: '只推新版本覆盖，不让用户换助记词。助记词已经外泄，更新客户端不能让它重新变成秘密。', ref: ['m02-12', 'm03-8', 'm03-12'] },
  ],
  hands: [
    { t: '代码审计：浏览器插件钱包的助记词生成、加密存储与消息处理', time: '45 分钟',
      prompt: `<p>下面是某插件钱包（Chrome MV3）后台脚本的简化代码。找出所有安全问题，按严重程度排序，说清每个问题怎么利用，并给出修复后的代码。<code>loadAndDecrypt</code>、<code>signTx</code> 是已有函数，假设它们本身没问题。内容脚本会把网页发来的消息原样转发给后台。</p>${code('ts', `
// background.ts
import { entropyToMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english';
import { signTx, loadAndDecrypt } from './signer';

let unlocked: string | null = null; // 解锁后的助记词

export function createWallet(): string {
  const entropy = new Uint8Array(16);
  for (let i = 0; i < 16; i++) entropy[i] = Math.floor(Math.random() * 256);
  const mnemonic = entropyToMnemonic(entropy, wordlist);
  console.log('wallet created', mnemonic); // 线上日志会上报到错误监控
  return mnemonic;
}

const IV = new Uint8Array(12); // 全 0
const enc = new TextEncoder();

async function keyFrom(password: string) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('my-wallet'), iterations: 1000, hash: 'SHA-1' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function saveVault(mnemonic: string, password: string) {
  const key = await keyFrom(password);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: IV }, key, enc.encode(mnemonic));
  await chrome.storage.local.set({ vault: Array.from(new Uint8Array(ct)), hint: password.slice(0, 3) });
}

// 设置页和内容脚本（转发 dApp 请求）都发消息到这里
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type === 'unlock') loadAndDecrypt(msg.password).then(m => { unlocked = m; reply(true); });
  if (msg.type === 'getMnemonic') reply(unlocked);            // 设置页“显示助记词”
  if (msg.type === 'sign') reply(signTx(unlocked!, msg.tx));  // dApp 发起的签名
  return true;
});
`)}`,
      ans: () => `<p>按严重程度排列：</p><ol><li><b>严重：任何网页都能拿走助记词、免确认签名。</b>内容脚本原样转发网页消息，后台不检查 <code>sender</code>，任意网站发一条 <code>{type: 'getMnemonic'}</code> 就能读到已解锁的助记词；<code>sign</code> 不弹确认窗口，网页想签什么就签什么。修法：敏感操作只接受扩展自己页面的消息；网页请求只排队，必须在扩展自己的窗口里由用户确认。</li><li><b>严重：熵来自 <code>Math.random</code>。</b>它不是 CSPRNG，V8 的实现可以由若干输出推出内部状态，这和 Milk Sad、Trust Wallet 插件事故是同一类问题。改用 <code>crypto.getRandomValues</code>，生成 256 位熵。</li><li><b>高：助记词写进日志。</b>日志会被上报到错误监控，2022 年 Slope 钱包就是这样泄露的。删除，并在 CI 里扫描日志调用。</li><li><b>高：KDF 太弱。</b>PBKDF2-SHA1 只跑 1,000 次、全体用户用同一个固定盐。木马偷走 <code>chrome.storage</code> 里的 vault 后，可以用 GPU 极快地离线猜密码，固定盐还让攻击者能对所有用户预计算。改为每个钱包随机盐、PBKDF2-SHA256 600,000 次（OWASP 2023 年的建议值），条件允许用 scrypt 或 Argon2id。</li><li><b>中：AES-GCM 固定 IV。</b>同一密码加固定盐会得到同一把密钥，每次重新保存 vault 都在重用（密钥，IV）：两份密文异或就是两份明文异或，还能伪造认证标签。每次加密生成新的 12 字节随机 IV。</li><li><b>中：存了密码前 3 位做提示。</b>直接缩小穷举空间，删除。</li><li><b>低：解锁状态永不过期；未解锁时 <code>unlocked!</code> 会把 null 传给签名函数。</b>加自动锁定，未解锁直接拒绝。</li></ol><p>修复后的存储与鉴权代码（这一段已在 Node 26 下用 WebCrypto 实测：加解密往返一致、两次加密的盐和 IV 都不同、错误密码和被篡改的密文都会被拒绝、内容脚本来源的消息判定为非自己的页面）：</p>${code('ts', `
// vault.ts
const enc = new TextEncoder(), dec = new TextDecoder();
const KDF_ITER = 600_000; // OWASP 2023 对 PBKDF2-HMAC-SHA256 的建议值；能用 scrypt / Argon2id 更好
const AAD = enc.encode('vault:v1'); // 把格式版本绑进认证标签

const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));

export type Vault = { v: 1; iter: number; salt: string; iv: string; ct: string };

export function newEntropy(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32)); // CSPRNG，256 位 = 24 个词
}

async function deriveKey(password: string, salt: Uint8Array, iterations: number) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function sealVault(secret: string, password: string): Promise<Vault> {
  const salt = crypto.getRandomValues(new Uint8Array(16)); // 每个钱包不同
  const iv = crypto.getRandomValues(new Uint8Array(12));   // 每次加密都换
  const key = await deriveKey(password, salt, KDF_ITER);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: AAD }, key, enc.encode(secret));
  return { v: 1, iter: KDF_ITER, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}

export async function openVault(vault: Vault, password: string): Promise<string> {
  const key = await deriveKey(password, unb64(vault.salt), vault.iter);
  const pt = await crypto.subtle.decrypt( // 密码错或密文被改都会抛异常
    { name: 'AES-GCM', iv: unb64(vault.iv), additionalData: AAD }, key, unb64(vault.ct));
  return dec.decode(pt);
}

type Sender = { id?: string; url?: string };
// 只有扩展自己的页面（popup、设置页）能调用敏感操作；内容脚本的 sender.url 是网页地址
export function isOwnPage(sender: Sender, extId: string): boolean {
  return sender.id === extId && !!sender.url && sender.url.startsWith('chrome-extension://' + extId + '/');
}
`)}<p>消息处理改成“按来源分权”（这一段依赖 <code>chrome.*</code>，没有在浏览器里实测，面试时讲清结构即可）：</p>${code('ts', `
// background.ts（修复后）
let session: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const touch = () => { clearTimeout(timer); timer = setTimeout(() => { session = null; }, 15 * 60_000); }; // 15 分钟无操作自动锁定

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const own = isOwnPage(sender, chrome.runtime.id);
  if (msg.type === 'unlock' && own) {
    loadVault().then(v => openVault(v, msg.password))
      .then(s => { session = s; touch(); reply(true); }, () => reply(false));
    return true;
  }
  if (msg.type === 'revealMnemonic' && own) { // 显示助记词前必须重新输入密码
    loadVault().then(v => openVault(v, msg.password)).then(reply, () => reply(null));
    return true;
  }
  if (msg.type === 'dappRequest' && !own && sender.url) {
    // 来自网页：只排队，打开扩展自己的确认窗口；用户确认后由确认窗口发起签名
    enqueueApproval(new URL(sender.url).origin, msg.payload);
    reply({ queued: true });
    return false;
  }
  return false; // 其他消息一律拒绝
});
`)}<p>还可以主动补充：MV3 的后台 service worker 随时会被回收，解锁状态丢失后要求重新解锁是对的，不要为了体验把明文助记词写进 <code>chrome.storage.session</code> 以外的地方；签名时只在内存里短暂派生私钥，用完丢弃引用。</p>`,
      rubric: ['找全两个“严重”问题：消息通道不检查来源导致任意网页读助记词和免确认签名，以及 <code>Math.random</code> 熵。只找到日志和硬编码不算过关。', '能说清 KDF 参数、盐、IV 各自防的是什么攻击，而不是笼统地说“加密不够强”。', '每个问题都给出利用方式（谁、在什么前提下、能拿到什么）和严重程度依据。', '修复代码正确：CSPRNG、随机盐、每次新 IV、足够的迭代次数、按来源分权、敏感操作二次输入密码。', '能提到真实事故（Milk Sad、Trust Wallet 插件、Slope）作为定级依据。'] },
  ],
  proj: {
    best: [
      ['开源钱包（插件或手机 App）的安全测试报告：消息通道、本地存储、签名确认流程', '你能对钱包这类产品做威胁建模和代码审计，并写出可复现的 PoC', ['m03-12', 'm08-2']],
      ['DApp 发布链路加固：CSP、SRI、锁版本、产物哈希监控，附三起供应链事件的复盘', '你懂“合约之外”的攻击面，能把真实事件转成具体的防护和检测', ['m03-8', 'm02-12']],
      ['一份 DApp 或钱包新功能的威胁模型（签名请求、RPC、前端托管、后端代签）', '你能在设计阶段介入，而不是只在上线后写报告', ['m03-6', 'm08-12']],
    ],
    resume: '<ul><li>对一款开源插件钱包做安全测试：发现后台消息处理未校验来源，任意网页可触发签名请求；写出 PoC 并提交修复 PR，被维护者合并；把同类检查写成 Semgrep 规则，在另外两个开源钱包里各找到 1 处相同写法（以你自己的实际结果为准）。</li><li>为个人 DApp 配置 CSP、SRI、锁定依赖和 GitHub Actions 固定 commit；搭建线上产物哈希探针，每 5 分钟比对一次，模拟替换 JS 后 6 分钟内告警（数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '只列工具名（Burp、Frida、Semgrep），不写你用它找到了什么、影响多大。',
      '应聘钱包公司，却讲不清签名、授权、助记词这些钱包最核心的资产风险。',
      '把未授权测试其他钱包的经历写进简历；测开源项目要按其安全政策负责任披露。',
      '复盘供应链事件只复述新闻，说不出“我们的发布链路哪一步能拦住它”。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · 钱包公司产品安全组', turns: [
    ['面', '我们要给插件钱包加一个功能：对已连接的 dApp，用户可以开启“30 分钟内小额交易免确认”。你做设计评审，最先问什么？'],
    ['差', '我会先看一下代码有没有注入和 XSS。', '设计评审阶段还没有代码；而且没抓住这个功能真正的风险：确认这一层被去掉了。'],
    ['好', '最先问“免确认”的边界由谁判断、在哪一层判断。dApp 的身份必须取自浏览器给的 sender，而不是消息里的 origin，否则伪造 origin 就能免确认转账；“小额”必须在后台按解码后的资产变化算，还要累计上限，不能信 dApp 声明的金额；授权、Permit、7702 委托这类签名一律不能免确认。最后，用户要能随时一键关闭，所有免确认的交易要有记录。', '抓住了信任边界、累计限额和高风险签名类型三个关键点。'],
    ['面', '如果 dApp 本身被黑了，前端被换成恶意代码呢？'],
    ['好', '这正是这个功能最大的风险：同一个域名，昨天是好的，今天是恶意的。所以免确认额度要小，并且只覆盖普通转账和兑换；后台对每笔免确认交易仍然跑模拟和风险库检查，命中就退回到弹窗确认；风险库一旦把这个域名标为异常，立即撤销所有会话。', '能意识到“域名可信”会随时间变化，并给出降级机制。'],
    ['面', '换个话题。凌晨有人报告我们刚发布的插件版本在往一个陌生域名发数据。你第一件事做什么？'],
    ['差', '先查一下是谁改的代码，搞清楚原因再决定要不要下架。', '顺序反了。每多一分钟，就有更多用户解锁钱包、泄露助记词。'],
    ['好', '先确认真伪：下载商店里的包，和我们源码构建的产物做 diff，确认外发代码存在，就立刻下架这个版本、推送干净版本，同时拉作战室。然后圈定装了这个版本并解锁过钱包的用户，公告让他们把资产转到新助记词。之后再查发布凭证是怎么泄露的。', '先止血、再圈定影响、再查根因，并给出了正确的用户指引。'],
    ['面', '有个白帽说用 Frida 在 root 过的手机上 hook 了我们 App 的签名函数，要高危奖金。'],
    ['好', '前提是攻击者已经控制了设备，这类报告按我们的范围条款通常是信息级。但我会先查有没有不需要 root 的路径：可调试构建、导出组件、深链接、WebView 桥能不能触发签名；hook 时有没有发现助记词明文长时间留在内存。如果都没有，就按范围条款回复，把可改进的加固点记下来；如果有，就按实际影响定级。', '既守住了范围规则，又没有放过真正的问题。'],
    ['面', '最后：我们的研发很赶，你怎么让他们愿意配合安全评审？'],
    ['好', '把评审做轻、做早：每个功能一页威胁模型，只列必须修的三到五条，在设计阶段提出，而不是上线前一天；能自动化的（依赖锁定、Action 固定 commit、CSP）直接做进模板和 CI，研发不用额外操心；每季度用数据说话，比如评审提前拦下了几个高危问题。', '理解产品安全的工作方式：早介入、轻流程、自动化。'],
  ] },
  ask: [
    '产品安全团队覆盖哪几条产品线？插件、移动端、Web 和后端是一个人负责还是分开？——判断工作范围。',
    '新功能的设计评审是必经流程，还是研发自愿找安全？——看安全介入得早还是晚。',
    '商店发布和网站部署需要几个人批准？发布凭证放在哪里？——看发布链路的成熟度。',
    '漏洞赏金一年收到多少有效报告？范围条款里怎么处理需要 root 的攻击？——看漏洞闭环是否成熟。',
    '团队用 AI 做哪些审查？结果怎么验证？——了解实际落地程度。',
  ],
  red: [
    '发布插件或 App 只需要一个人点按钮，发布凭证放在 CI 的普通变量里，团队觉得“没出过事”。',
    '安全团队只有一两个人，却要同时负责钱包、DApp、云、办公网和合规。',
    '面试中要求你连接钱包签名、下载运行对方给的“测试项目”或安装某个会议软件：这是针对加密从业者的常见盗币手法。',
    '对方回避“安全有没有否决权”“最近有没有安全事件”这类问题。',
  ],
  check: [
    '能说出三起熵不足的事故，并讲清怎么审随机数来源。',
    '能画出插件钱包内容脚本、后台和弹窗之间的消息链路，说清哪一层必须校验来源。',
    '能在 45 分钟内找全本篇实操题的两个严重问题，并写出修复代码。',
    '能设计手机钱包的本地私钥存储，说清 Secure Enclave 为什么不能直接签 secp256k1。',
    '能给“Frida hook 签名函数”这类报告定级，并说出要追问的三类不需要 root 的路径。',
    '能说出交易模拟的三种局限和对应的失败策略。',
    '能说出 DApp 前端的五类攻击入口，各配一个真实案例和防护。',
    '能讲清 <code>pull_request_target</code> 的风险和两种安全写法。',
    '能按构建、托管、DNS 三层设计前端篡改的检测，并说出能做到多快发现。',
    '能讲清插件发布被投毒后前两小时的处置顺序。',
  ],
  sources: [
    ['Phantom：Staff Product Security Engineer（2026）', 'https://jobs.ashbyhq.com/phantom/7a9e300a-14bd-489f-aad8-7d1360941e80'],
    ['Jito Labs：Senior Security Engineer, Product（web3.career，2026）', 'https://web3.career/senior-security-engineer-product-jitolabs/154895'],
    ['Ripple：Senior Staff Security Engineer, Product Security（2026）', 'https://ripple.com/careers/all-jobs/job/7997267?gh_jid=7997267'],
    ['Blind：Coinbase AppSec 面试讨论（2022）', 'https://www.teamblind.com/post/coinbase-appsec-interview-hvtwtf7e'],
    ['GitHub Security Lab：Preventing pwn requests', 'https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/'],
    ['OWASP：Mobile Application Security Verification Standard（MASVS）', 'https://mas.owasp.org/MASVS/'],
    ['OWASP：Password Storage Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'],
    ['BleepingComputer：Bybit 事件经 Safe 开发者电脑入侵', 'https://www.bleepingcomputer.com/news/security/lazarus-hacked-bybit-via-a-breached-safe-wallet-developer-machine/'],
  ]
});
})();
