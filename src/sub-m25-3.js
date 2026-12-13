/* ---------- M25 Web3 安全（3/5）：M25.3 钱包与密钥安全工程师 ---------- */
(() => {
CUR = 'm25-3';
roleGuide({ id: 'm25-3', role: '钱包与密钥安全工程师', nav: '钱包与密钥安全工程师', title: 'M25.3 钱包与密钥安全工程师：面试指导', desc: '站在攻防和审计的角度准备钱包安全岗：随机数与本地存储审计、钓鱼签名识别、交易模拟的局限、硬件钱包与 MPC 实现的审计要点、客户端被投毒的应急；12 道高频题',
  jd: [
    ['负责冷、温、热钱包的安全架构和密钥全生命周期标准；熟悉 FIPS 140-2/3（Coins.ph、Dfns 等）', '问密钥从生成、备份、轮换到销毁每一步怎么防；追问密钥仪式（key ceremony）、备份恢复和灾备演练', '一份托管钱包的密钥生命周期与备份恢复设计（<a href="#m08-9">M08.9</a>、<a href="#m08-10">M08.10</a>），附一次恢复演练的记录'],
    ['熟悉 MPC / TSS 门限签名和链上多签，能配置权限、调查风险', '让你说出审计一个门限 ECDSA 实现时看什么；BitForge、TSSHOCK、预签名重用这几类已知漏洞是常考点', '一份 MPC 实现的审计清单（<a href="#m08-5">M08.5</a>），能指出每条对应的真实漏洞'],
    ['能审查 TypeScript / JavaScript、Rust 代码，写漏洞 PoC 并评审补丁（Phantom、Turnkey 的产品安全岗）', '现场给一段钱包代码，限时找出密钥生成、加密存储、消息通道里的问题，并给出修法', '本篇实操题 1 的完整作答；或者一份对开源钱包的审计报告，带可复现的 PoC'],
    ['熟悉 Web、移动端、浏览器插件安全；有交易模拟、签名流程、自托管钱包经验者优先（Phantom 产品安全岗）', '问插件的 background、内容脚本、页面之间怎么隔离；手机端私钥放哪；交易模拟能被怎样绕过', '逆向或审计自己写的插件 / 移动钱包 Demo（<a href="#m03-12">M03.12</a>、<a href="#m08-12">M08.12</a>），写清威胁模型和修复'],
    ['研究新链和 DeFi 的攻击手法，转成钱包的检测规则，兼顾安全与体验（Coins.ph、Bithumb 的钱包安全岗）', '给一个钓鱼签名或一笔被盗交易，让你讲攻击原理、钱包能在哪一步拦、规则怎么写才不误伤', '本篇实操题 2 的签名风险解码器，加一组覆盖 Permit、Permit2、setApprovalForAll、地址投毒的测试用例'],
    ['负责软件供应链、CI/CD 和发布完整性；参与应急响应与根因分析', '场景题：插件新版本被植入窃取助记词的代码，前两小时做什么；追问商店发布凭证、依赖投毒', '能完整复盘 2023 年 Ledger Connect Kit 和 2025 年 Trust Wallet 插件两起事件，说出各自断在哪一环'],
    ['硬件钱包与安全芯片方向：侧信道、故障注入、固件安全（Ledger Donjon 一类团队）', '问硬件钱包能防什么、防不了什么；恶意固件怎么外泄种子；评估一款硬件钱包看哪些点', 'Ledger Donjon CTF 等公开赛的成绩；没有硬件条件，就把 Dark Skippy、电压毛刺攻击的原理讲透'],
  ],
  titles: [
    { id: 'wallet-prodsec', n: '钱包产品安全工程师', en: 'Product Security Engineer', alias: ['Application Security Engineer', 'Staff Product Security Engineer', 'Security Operations Engineer（Trust Wallet，内容是漏洞挖掘和红队）', '应用安全工程师（钱包）'],
      who: '给自托管钱包（浏览器插件、手机 App）和钱包基础设施 API 做设计评审、代码审计和攻防测试，产出威胁模型、漏洞报告和发布链路加固方案。',
      week: ['评审一两个新功能的设计：新链接入、签名弹窗改版、交易模拟、Swap 或跨链流程，各写一份威胁模型。', '用 AI 辅助加人工复核，审高风险合并请求：插件消息通道、本地 vault、深链接、WebView。', '处理赏金平台和外部研究员的报告：复现、定级、跟修复、发版后回归。', '查 CI/CD 和发布：依赖升级、GitHub Actions 权限、商店发布凭证、构建产物签名。', '把本周新出现的钓鱼签名和 drainer 手法写成测试用例，回归签名解析和风险提示。'],
      not: '不写钱包功能，那是钱包开发；不维护风险地址库、不写链上实时检测规则，那是 <a href="#m25-4">M25.4</a> 的检测与威胁研究；不审 DeFi 协议合约，那是 <a href="#m25-1">M25.1</a>。交易所 App 的反调试、风控 SDK 由交易所的移动安全岗负责，见 <a href="#m19-5">M19.5</a>。Trust Wallet 把这个岗位叫 Security Operations Engineer，内容其实是漏洞挖掘和红队，投递前看职责。',
      duties: [
        ['Phantom：主导新产品和重大架构变更的安全评审，重点看授权边界、交易完整性、密钥材料和第三方集成', '给新功能画数据流：dApp 请求从内容脚本到后台、到签名弹窗、到私钥解密，每一跳标出信任边界；写清“哪一层被攻破会怎样”', '给一张插件钱包架构图让你找信任边界；追问内容脚本能不能直接触发签名、弹窗内容由谁渲染', '插件或移动钱包 Demo 的威胁模型（<a href="#m03-12">M03.12</a>、<a href="#m08-12">M08.12</a>）；本篇实操题 1 的作答'],
        ['Trust Wallet：测试钱包特有的攻击面：密钥管理、交易签名、dApp 与浏览器交互、跨链和 Swap 流程、钓鱼与 drainer', '对 iOS、Android 和插件做逆向和动态调试（Frida），查本地存储、Keystore 用法、深链接；拿真实 drainer 样本回归签名风险提示', '现场审一段钱包代码；或给一个钓鱼签名，让你讲钱包在哪一步能拦', '一份对开源钱包的审计报告，带可复现的 PoC；本篇实操题 2 的签名风险解码器和测试用例'],
        ['Phantom：加固 CI/CD、构建和发布系统，防依赖投毒、密钥泄露，保证构建来源和产物完整', '收紧 GitHub Actions 的 token 权限、固定第三方 Action 版本；商店发布账号用硬件密钥加多人审批；给构建产物签名并生成来源证明', '场景题：插件新版本被植入窃取助记词的代码，前两小时做什么；追问怎么让任何一个人都不能单独发版', '复盘 2023 年 Ledger Connect Kit 和 2025 年 Trust Wallet 插件两起事件的笔记（<a href="#m03-8">M03.8</a>）'],
        ['Phantom、Trust Wallet：处理内部测试、赏金和第三方评估的发现，判定真实影响，跟到修复验证', '复现外部报告，按“能不能拿到资产、需不需要用户确认”定级；和研发对修法，发版后回归', '给一份赏金报告让你定级；追问“需要用户点确认”的漏洞算几级', 'Immunefi、HackerOne 上的有效提交；一张按资产影响排序的定级表'],
        ['Turnkey、Uniswap：负责应用安全评审，写自动化工具和护栏，让研发默认写出安全代码', '给密钥管理 API 写静态检查规则和单测模板；把反复出现的问题写进安全编码指南', '问你写过什么安全工具、怎么压误报；Turnkey 要求会 TypeScript、Go 或 Rust', 'GitHub 上一组 Semgrep 规则或检测脚本，附误报率说明'],
      ],
      lv: ['初级 / 中级（Trust Wallet、Turnkey 写 5 年以上）：Web、移动端、插件的漏洞基本功，能读 TypeScript 或 Rust 代码，讲清签名流程和本地密钥存储，带一个能复现的漏洞故事。', '资深 / Staff（Phantom 要 8 年以上）：多考整条产品线的威胁建模、供应链和发布完整性、AI 辅助审计的结果怎么验证，以及怎么在不拖慢发版的前提下推动修复。'],
      must: ['插件钱包的内容脚本、后台 Service Worker、签名弹窗之间怎么传消息？哪一层必须校验来源？如果网页能伪造 origin，会发生什么？', '一个 npm 依赖被投毒，你们插件的 CI 会不会把它打进下一个版本？你会在构建和发布上加哪几道检查？', '白帽报告：用 Frida 能 hook 你们 App 的签名函数，root 检测也被绕过了。这算不算漏洞？你怎么定级，怎么回复？'],
      study: ['m03-12', 'm03-8', 'm08-12', 'm02-12'],
      src: [['Phantom · Staff Product Security Engineer', 'https://jobs.ashbyhq.com/phantom/7a9e300a-14bd-489f-aad8-7d1360941e80', '2026-09'], ['Trust Wallet · Security Operations Engineer', 'https://jobs.ashbyhq.com/trust-wallet/88fa5fae-9333-49b1-93b5-a18a440bef4d', '2026-12'], ['Turnkey · Senior Security Engineer, Application Security', 'https://jobs.ashbyhq.com/turnkey/6500be6b-0394-4e2b-8d70-9a18eb4207bf', '2026-01'], ['Uniswap Labs · Application Security Engineer', 'https://jobs.ashbyhq.com/uniswap/1862042f-2773-4b07-a38a-5228e942ace8', '2026-11']] },
    { id: 'custody-sec', n: '钱包安全工程师（托管与密钥管理）', en: 'Wallet Security Engineer', alias: ['Wallet &amp; Crypto Security Engineer', 'Principal Wallet Security Engineer', 'Bitcoin Security Engineer', '钱包安全风控工程师'],
      who: '为银行、上市公司金库、托管机构和交易所的机构钱包定密钥与签名的安全架构，再从攻击者角度验证它，产出密钥生命周期标准、MPC / HSM 评估报告和密钥仪式演练记录。',
      week: ['评审签名服务或审批流的一次改动：新链接入、新签名算法、白名单和限额规则。', '核对一次密钥轮换或备份恢复演练：分片保管人、仪式脚本、审计日志。', '对一家 MPC 或 HSM 供应商做技术尽调：读白皮书和审计报告，追问恢复流程和已知漏洞的修复。', '检查 BTC、ETH、TRON 节点和 RPC 接口的暴露面，以及谁能访问签名机网段。', '把签名策略写成策略即代码，补测试和告警。'],
      not: '不实现 MPC 协议本身，那是 <a href="#m18-3">M18.3 MPC 与密钥管理工程师</a>；这里审方案、定控制、做攻击验证。交易所里同类岗位常挂 Blockchain Security Engineer 标题，更偏提币链路和 24/7 值班，见 <a href="#m19-5">M19.5</a> 的岗位卡。不管员工电脑和办公网；不审 DeFi 协议合约，那是 <a href="#m25-1">M25.1</a>。',
      duties: [
        ['Coins.ph、Bithumb：设计冷、温、热钱包架构，管密钥全生命周期，符合 FIPS 140-2/3', '写清密钥生成、备份、轮换、销毁每一步的控制和负责人；定每层钱包的余额上限和补充流程', '让你画三层钱包架构；追问热钱包被拿下时最多损失多少、靠什么限住', '一份密钥生命周期标准和三层钱包设计（<a href="#m08-9">M08.9</a>、<a href="#m08-10">M08.10</a>）'],
        ['Barclays、Bithumb：评估 HSM、MPC 和企业密钥管理，设计安全签名链路和交易授权', '比较 HSM、MPC、TEE 三种方案在单点失守时的后果；把审批、白名单、限额绑定到签名会话，策略写成代码', '系统设计：给银行的代币化存款钱包设计签名服务；追问审批人电脑被控、签名节点被控各怎么防', '一份签名链路威胁模型；一份对照 BitForge、TSSHOCK 的 MPC 审计清单（<a href="#m08-5">M08.5</a>）'],
        ['Strategy：对单签、多签、MPC 和硬件钱包方案做渗透测试；测试 HSM 和安全芯片的随机数、故障注入和侧信道', '验证熵来源、派生路径和 PSBT 处理；在授权范围内分析硬件钱包固件；每个问题写成带 PoC 的报告', '问硬件钱包能防什么、防不了什么；给一段 PSBT 签名代码让你找问题', '一份带复现步骤的多签或硬件钱包测试报告；能讲透 Dark Skippy 的原理'],
        ['Strategy、Coins.ph：对密钥仪式和法定人数策略做对抗演练，做灾备恢复演练', '模拟内鬼、社工和共谋，例如两名保管人被同一封钓鱼邮件拿下会怎样；只用备份恢复出一个新签名节点，记录用时', '问密钥仪式要防哪些人；恢复演练怎么证明成功、又不暴露私钥', '一份恢复演练记录：步骤、用时、发现的问题'],
        ['Coins.ph、V2EX 交易所钱包安全风控岗：加固全节点和 RPC，审与 USDT、USDC、DEX 合约的交互，做实时风控', '查节点 RPC 有没有暴露、谁能调签名接口；给异常提币写实时规则：新地址、大额、频率突增', '问假币充值和伪造充值通知怎么防（和 <a href="#m19-1">M19.1</a> 交叉）', '在 <a href="#m15-1">M15.1</a> 托管钱包 Demo 上补一套提币风控规则和测试'],
      ],
      lv: ['初级 / 中级（Coins.ph 招 1–3 年；V2EX 交易所岗要 3 年后端、其中 2 年钱包安全或风控）：UTXO 和账户模型、签名与派生、HSM / KMS 的用法，能设计三层钱包并讲清每层的限额。', '资深 / Principal（Strategy 要 6 年以上渗透或漏洞研究；Barclays 从 0 搭平台）：多考 MPC 与 HSM 选型和尽调、强监管下的威胁建模、验证托管商的安全声明，以及向高管讲清风险。'],
      must: ['托管商说“我们用 MPC，私钥从不完整出现”。你做尽调时要他们拿出哪些证据？哪些回答会让你否决？', '签名私钥在 HSM 里，攻击者拿下了调用 HSM 的业务服务器。HSM 还能保护什么、保护不了什么？你在签名前加哪几道校验？', '设计一次密钥仪式：参与人、设备、场地、脚本和留痕各怎么安排？怎么防其中一人带着被篡改的电脑进场？'],
      study: ['m08-9', 'm08-5', 'm08-10', 'm07-6', 'm15-1'],
      src: [['Barclays · Principal Wallet Security Engineer – Digital Assets', 'https://workopia.io/jobs/c60b26226cfb01cdce493a8d0d6a40e9', '2026-07'], ['Strategy · Bitcoin Security Engineer', 'https://freehire.me/jobs/bitcoin-security-engineer-microstrategy1-2nuxvywb', '2026-11'], ['Bithumb · Wallet Security Engineer', 'https://freehire.me/jobs/wallet-security-engineer-bithumb-rfpxgeih', '2026-08'], ['Coins.ph · Wallet &amp; Crypto Security Engineer', 'https://jobs.lever.co/coins/8dbde7d6-b2e1-46f3-bd98-b7da70a97ffe', '2026-12'], ['V2EX（远程交易所）· 钱包安全风控工程师', 'https://www.v2ex.com/t/1182177', '2025-12']] },
  ],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 20–30 分钟', '方向是否对口：钱包客户端安全、密钥基础设施、钓鱼检测、硬件安全；工作地与远程；英文沟通', '只会说“懂区块链安全”，讲不出自己审过什么、找到过什么'],
    ['技术一面：基础与简历深挖', '视频 60 分钟', '签名与哈希、BIP-39 / 32 派生、EIP-712、Permit、多签与 MPC 的区别；深挖简历里的一个漏洞或一次应急', '把“加密存储”当成万能答案，说不出熵、KDF、IV 各自防什么；漏洞讲不出根因和影响'],
    ['技术二面：实操', '60–90 分钟现场审计，或 24–72 小时的带回作业（常见做法）', '审一段钱包代码或一个小仓库；分析一笔钓鱼签名或被盗交易；有的团队让你写 PoC', '只找到表面问题（日志、硬编码），漏掉消息通道越权、随机数、签名内容被替换这类致命问题；PoC 跑不起来'],
    ['技术三面：系统设计与威胁建模', '60 分钟', '签名前风险检测、托管签名链路、密钥备份与恢复、硬件钱包或 MPC 的威胁模型', '只画正常流程，不说“某个组件被攻破后会怎样”；不讲失败时是放行还是拦截'],
    ['负责人 / 交叉面 + HR', '45–60 分钟', '漏洞定级与沟通、和研发的协作方式、值班与应急；安全岗背调通常更严', '把漏洞说得越严重越好、不讲可利用性和前置条件；对保密要求和背调表现出抵触'],
  ],
  roundsNote: '<p>这个岗位招得少，多为资深岗（JD 常写 5–10 年），但也有交易所钱包团队招 1–3 年经验的钱包安全工程师。公开面经很少，下面是从 JD 和同类安全岗面经里归纳的常见结构，不是某家公司的固定流程。偏硬件的团队（如 Ledger Donjon）还会看侧信道、故障注入和逆向能力，它每年办的公开 CTF 是了解题型的好窗口。和偏协议实现的 MPC 工程岗相比，本岗位更常考“怎么攻破”和“怎么审”。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '签名、哈希与助记词：手推一次 BIP-39 熵到助记词；背熟 Milk Sad、Trust Wallet 插件、Profanity 三起随机数事故的原理和数字', ['m00-3', 'm08-2']],
      ['第 3–4 天', '签名链路：EIP-712、Permit / Permit2、setApprovalForAll、EIP-7702、Safe 的 safeTxHash；用 <code>cast calldata</code> 自己编几段 calldata 再手工解出来', ['m03-6', 'm08-4', 'm08-8']],
      ['第 5–7 天', '前端安全、钓鱼与地址投毒；做本篇实操题 2，给每条规则写测试用例', ['m03-8', 'm00-6']],
      ['第 8–9 天', '客户端存储：插件 vault、移动端 Keystore / Secure Enclave、Passkey；做本篇实操题 1', ['m03-12', 'm08-12']],
      ['第 10–11 天', 'MPC、HSM、TEE 与硬件钱包：整理一份 MPC 审计清单和一份硬件钱包威胁模型', ['m08-5', 'm07-6', 'm08-1']],
      ['第 12–14 天', '应急与托管：复盘两起客户端供应链事件，给托管钱包写威胁模型；刷 12 题，对着模拟面试出声练两遍', ['m02-12', 'm08-10', 'm15-1']],
    ],
    w4: [
      ['第 1 周', '补基础：公私钥与签名、钱包分类、HD 派生、交易签名与广播。产出：一张“私钥从生成到签名”的生命周期图', ['m00-3', 'm08-1', 'm08-2', 'm08-3']],
      ['第 2 周', '签名与钓鱼：EIP-712、Permit、多签、账户抽象与 7702、前端安全。产出：签名风险解码器和 20 条测试用例', ['m03-6', 'm03-8', 'm08-4', 'm08-8']],
      ['第 3 周', '客户端与密钥基础设施：移动端、嵌入式钱包与 Passkey、MPC、企业钱包。产出：一份插件或移动钱包 Demo 的审计报告', ['m03-12', 'm08-12', 'm08-5', 'm08-9']],
      ['第 4 周（前半）', '托管与应急：托管钱包设计与 Demo、团队 OpSec。产出：托管签名链路威胁模型 + 密钥备份恢复方案', ['m08-10', 'm15-1', 'm02-12']],
      ['第 4 周（后半）', '整理作品 README、准备两个能讲 5 分钟的漏洞故事；按本页 12 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 密钥生成与本地存储 ---------- */
    { sub: '密钥生成与本地存储', q: '钱包生成助记词时，随机数从哪来才算合格？举三起“随机数不够随机”导致资产被盗的真实事故。审计时你怎么查？', lv: '初', type: '八股',
      pts: ['熵必须来自操作系统的密码学安全随机数生成器（CSPRNG）：浏览器和 Node 用 <code>crypto.getRandomValues</code>，Go 用 <code>crypto/rand</code>，Rust 用 <code>OsRng</code>。不能用 <code>Math.random</code>、<code>mt19937</code> 或时间戳做种子。12 个词 = 128 位熵，24 个词 = 256 位。', 'Milk Sad（2023 年 8 月披露，CVE-2023-39910）：Libbitcoin Explorer 3.x 的 <code>bx seed</code> 用 mt19937，只用 32 位时间做种子，全部 2^32 种可能在普通电脑上几天就能穷举完；披露方估算被盗超过 90 万美元。', 'Trust Wallet 浏览器插件（Ledger Donjon 发现，CVE-2023-31290）：Wallet Core 的 WASM 版本同样用了 mt19937，2022 年 11 月 14–23 日创建的钱包只有 32 位熵；媒体报道用户损失约 17 万美元，官方做了赔付。', 'Profanity 靓号地址工具：用 32 位种子扩展出私钥，可以从公钥反推；2022 年 9 月 Wintermute 一个靓号地址因此被盗约 1.6 亿美元。', '审计方法：搜出所有生成密钥、熵和签名 nonce 的地方，一路追到底层随机源；重点看 WASM、React Native 这类跨平台层有没有把 CSPRNG 换成 polyfill；签名 nonce 应按 RFC 6979 确定性生成。'],
      fu: ['用户自己掷骰子生成助记词，比 CSPRNG 更安全吗？', '确认某个版本熵不足后，怎么通知和迁移受影响的用户？（只能让用户把资产转到新助记词。）'],
      trap: '说“把随机数再做一次 SHA-256 就安全了”。哈希不增加熵：32 位种子哈希之后仍然只有 2^32 种可能。', ref: ['m08-2', 'm00-3'] },
    { sub: '密钥生成与本地存储', q: '设计一个手机钱包的本地私钥存储方案。攻击者可能 root 或越狱手机、逆向 App、读剪贴板、截屏录屏，你怎么防？', lv: '中', type: '系统设计',
      pts: ['存储：助记词或私钥用随机数据密钥加密后存盘；数据密钥由 iOS Keychain / Android Keystore 保护，包装密钥放在 Secure Enclave / StrongBox 里不出芯片，访问策略要求设备解锁和生物识别。Secure Enclave 只支持 P-256，不能直接做 secp256k1 签名，所以通常用它包装主密钥，签名时短暂解密到内存，用完清零。', 'iOS 设 <code>kSecAttrAccessibleWhenUnlockedThisDeviceOnly</code>，不进 iCloud 钥匙串同步、不随备份迁移到其他设备。', 'root / 越狱与逆向：检测 root、越狱、调试器和 Frida 等 Hook 框架，命中后提示风险并限制大额操作（检测能被绕过，只是提高成本）；代码混淆和完整性校验；任何加密密钥都不能硬编码在安装包或 JS bundle 里，拆包几分钟就能找到。', '剪贴板与截屏：助记词页面禁止截屏录屏（Android 用 <code>FLAG_SECURE</code>；iOS 无法阻止截屏，只能检测录屏并遮挡、截屏后提醒），不提供“复制助记词”；粘贴收款地址后完整比对，防剪贴板劫持替换地址；切到后台时遮挡界面。', '纵深：签名前在 App 内解析和模拟交易；大额转账二次确认；分层账户（小额日常账户在手机，大额交给硬件钱包或多签）。上报 root、Hook 检测命中等安全事件，但绝不上报任何密钥相关数据。'],
      fu: ['用户换手机时怎么迁移？为什么不把助记词同步到云端？', 'MPC 钱包或 Passkey 钱包相比这个方案，改变了哪些风险？'],
      trap: '把加密后的助记词存在 AsyncStorage 或普通文件里，却把加密密钥写死在代码中。密钥必须由系统 Keychain / Keystore 的硬件保护，否则加密形同虚设。', ref: ['m03-12', 'm08-1', 'm08-12'] },
    { sub: '密钥生成与本地存储', q: '一天之内有几十个用户报告资产被转空。他们用的都是你们的插件钱包，用的 dApp 各不相同，钱包里也找不到可疑的签名记录。你怎么查？', lv: '中', type: '场景排障',
      pts: ['先判断是“私钥泄露”还是“签名被骗”：看攻击交易的发送方。如果是受害地址自己发出的转账（攻击者拿着私钥直接签），且钱包没有对应的签名请求，优先怀疑私钥泄露；如果是第三方地址调用 <code>transferFrom</code>，就去找授权来源。', '找受害者的共同点：钱包创建或导入的时间、客户端版本、平台、是否同一批用户；集中在某个版本创建的钱包，先查那个版本的熵和派生代码（见第 1 题）。', '查自家代码会不会把密钥带出去：错误上报（Sentry 一类）、埋点、崩溃日志、远程加载的脚本、最近更新的依赖。2022 年 8 月 Slope 钱包就是把助记词发进了日志服务，约 9,000 多个 Solana 地址被盗。', '再排除外部原因：窃密木马（infostealer）偷走插件的加密 vault 后用弱密码离线破解；假冒的钱包安装包；用户把助记词存进云笔记或截图。', '处置：公告受影响范围，要求用户把资产转到新生成的助记词（改密码没用）；推强制更新；联系稳定币发行方和交易所冻结；复盘后在 CI 里加“日志和上报不得含助记词或私钥”的检测，上报字段改成白名单。'],
      fu: ['从链上数据怎么快速区分“私钥泄露”和“授权被盗”？', '如果只有某个国家的用户中招，你会怎么调整排查方向？'],
      trap: '第一反应是“用户自己被钓鱼了”。大量用户同一时间段、没有授权签名就被转空，应该先怀疑客户端自身泄露或熵出了问题。', ref: ['m03-12', 'm00-6', 'm12-5'] },
    /* ---------- 签名与交易解析 ---------- */
    { sub: '签名与交易解析', q: '什么是盲签？要做到“所见即所签”，硬件钱包或多签在签名前要解析和核对哪些内容？', lv: '中', type: '八股',
      pts: ['盲签：设备只显示一串十六进制或一个哈希，签名者看不懂自己在签什么，等于在空白支票上签字。签名请求来自联网电脑，那台电脑上的软件可能已被篡改。', '所见即所签：在可信设备（硬件钱包屏幕）上把交易解码成能读懂的字段再签：目标合约、函数和参数、金额和收款地址、链 ID。EIP-712 消息要显示 domain（名称、chainId、verifyingContract）和每个字段。', '多签（Safe）额外核对：operation 应为 0（call），为 1（delegatecall）时必须格外警惕；nonce 是否连续；在独立设备上用 to、value、data、operation、nonce 重算 safeTxHash，与硬件钱包屏幕上的哈希逐字比对。', '签名前做交易模拟，看资产和授权变化是否符合预期；高风险操作（换实现、启用模块、改签名者、无限授权）默认拒绝，或要求额外审批。', '真实教训：2024 年 10 月 Radiant Capital 三名签名者的电脑被植入木马，界面显示正常交易，硬件钱包实际签下的是转移合约所有权的交易，损失约 5,000 万美元；2025 年 2 月 Bybit 约 15 亿美元的事件也是“前端被篡改 + 盲签”。'],
      fu: ['硬件钱包解析不了某个合约调用，怎么办？', '交易模拟的结果一定可信吗？'],
      trap: '认为“用了硬件钱包就不会被骗”。硬件钱包防的是私钥被远程偷走，它只能显示自己能解析的内容；显示哈希时，签名者必须用独立工具重算核对。', ref: ['m08-1', 'm08-4', 'm02-12'] },
    { sub: '签名与交易解析', q: '常见的钓鱼签名有哪几类（permit / Permit2、setApprovalForAll、EIP-7702 委托与批量调用）？钱包怎么识别和拦截？', lv: '初', type: '八股',
      pts: ['Permit（EIP-2612）和 Permit2：离线签名，不花 Gas，看起来像“登录”；签了之后对方可在有效期内转走额度内的代币。红旗：陌生 spender、巨大额度（2^256 − 1）、截止时间在多年以后。', '<code>setApprovalForAll(operator, true)</code>：一笔交易就把某个 NFT 系列的全部转移权交给 operator。红旗：operator 不是知名市场合约，页面却说在“领空投”。同类还有 NFT 挂单签名：对价为 0 或接收人不是你。', 'EIP-7702（2025 年 5 月 Pectra 升级后）：EOA 签一个授权，把账户代码委托给某个合约，委托会一直有效，直到被替换或清除；委托给恶意合约等于交出整个账户，授权里 chain_id 为 0 表示所有链有效。已升级的账户还能一次批量执行多笔调用：2025 年报道的几起案例（单笔最大约 154 万美元）都是在一次“确认”里夹带了授权和转账。', '钱包拦截：解析签名类型，用人话显示“允许谁、转走什么、多少、到什么时候”；对陌生 spender 或 operator 查地址风险库；模拟资产变化；批量调用逐笔展示；7702 委托只放行钱包白名单里的委托合约；dApp 域名命中钓鱼库直接拦截。', '用户止损：已签的 Permit 撤销不了，只能等过期或发交易消耗它的 nonce；Permit2 签名可以通过撤销代币对 Permit2 合约的授权来作废；setApprovalForAll 改回 false。'],
      fu: ['钓鱼站为什么喜欢让用户签离线签名，而不是发交易？', '用户已经签了一个可疑的 Permit2 授权，第一步做什么？'],
      trap: '认为“签名不花 Gas，所以没有风险”。Permit、Permit2、挂单签名和 7702 授权都能被别人提交上链，转走资产或接管账户。', ref: ['m03-6', 'm00-6', 'm08-8'] },
    { sub: '签名与交易解析', q: '什么是地址投毒（address poisoning）？钱包在产品和代码上怎么防？', lv: '初', type: '八股',
      pts: ['原理：攻击者批量生成和受害者常用收款地址首尾几位相同的地址，再给受害者发一笔 0 金额或假代币的转账，让这个假地址出现在交易历史里；受害者下次从历史里复制地址，就把钱转给了攻击者。', '真实案例：2024 年 5 月一名用户因此转出 1,155 枚 WBTC（当时约 6,800 万美元），攻击者事后归还了大部分。', '代码防护：历史列表隐藏 0 金额转账和未知代币转账；转账前把收款地址和地址簿、历史地址做相似度比对，首尾相同但中间不同就拦截；完整显示地址并突出中间部分。', '产品防护：首次向新地址转账时提示，并建议先小额试转；地址簿和 ENS 反查；剪贴板被替换（剪贴板劫持木马）是同一类问题，粘贴后要再比对。'],
      fu: ['生成首尾各 4 位相同的地址大概要试多少次？（16^8 ≈ 43 亿次，GPU 上很快。）', '交易所的提币页面要不要做同样的检查？'],
      trap: '只靠“提醒用户仔细核对地址”。人一般只看首尾几位，钱包必须用程序比对。', ref: ['m00-6', 'm08-3'] },
    { sub: '签名与交易解析', q: '设计钱包的签名前风险检测（交易安全引擎）：dApp 发来交易或签名请求后，到用户点“确认”之前，系统怎么判断风险、怎么展示？', lv: '高', type: '系统设计',
      pts: ['链路：客户端解析请求（方法、calldata、EIP-712 类型数据、批量调用）→ 安全服务查域名信誉、地址与合约风险库 → 在最新区块状态上模拟，输出资产变化和授权变化 → 规则引擎分级（放行、警告、拦截）→ 客户端用人话展示，用户确认后才签名。', '模拟的局限要正面回答：恶意合约可以按 <code>block.number</code>、<code>block.coinbase</code>、gas 价格等判断“是不是在模拟”，模拟时表现正常、上链才作恶；模拟和上链之间状态会变；离线签名（Permit、挂单）根本模拟不到“谁在什么时候提交”。所以对离线签名要模拟“签名被提交后”的效果，对规避特征（读取 coinbase 后分支）单独出规则。', '失败策略：安全服务超时或不可用时，客户端用本地规则兜底（白名单、无限授权、地址投毒、chainId 不一致）；高风险类型（setApprovalForAll、Permit、7702 授权）失败即拦截，普通转账放行但提示。隐私：只发必要字段，不上传任何密钥，不绑定用户身份。', '规则运营：钓鱼域名库、威胁情报、用户举报、新 drainer 合约的字节码相似度；规则灰度发布、可回滚；监控误报率（例如“被拦截后用户仍坚持继续”的比例）和漏报（事后被盗却没拦的案例逐一复盘）。', '算一算（示例）：1,000 万日活 × 每人每天 3 次签名 = 每天 3,000 万次 ≈ 平均 350 次/秒，峰值按 10 倍约 3,500 次/秒；模拟依赖自建节点和状态缓存，P99 控制在几百毫秒内，否则用户会嫌慢而关掉保护。'],
      fu: ['drainer 合约在模拟时表现正常、上链后才转走资产，你怎么发现它？', '风险库误报拦了一个正规项目，怎么设计申诉和快速放行？'],
      trap: '把交易模拟当成真相。模拟只说明“在这个状态和环境下”会发生什么；攻击者会专门针对模拟器作恶，离线签名更是模拟不到。', ref: ['m03-8', 'm03-6', 'm08-8'] },
    { sub: '签名与交易解析', q: '用户投诉：“钱包模拟显示这笔交易只花 0.01 ETH 领空投，签完之后我的 USDC 全没了。”你怎么查？', lv: '中', type: '场景排障',
      pts: ['先拿证据：客户端记录的原始请求（方法名、calldata 或 typed data，脱敏后）、模拟结果、用户签名的时间，以及 USDC 被转走的交易哈希。', '如果 USDC 是稍后被第三方地址用 <code>transferFrom</code> 转走：说明有授权。查这次请求或同一页面是否还让用户签了 Permit / Permit2，或者批量调用里除了“领空投”还夹带了 approve。', '如果是同一笔交易里转走、但模拟显示不同：用 <code>cast run</code> 重放上链交易，和模拟的调用轨迹逐步比对；常见原因是合约按区块号、coinbase、gas 价格分支，或攻击者在模拟和上链之间抢先改了状态。', '如果是展示问题：解析器没覆盖这个函数、批量调用只显示了第一笔、代币符号被仿冒（假 USDC）。', '修复：把合约和域名加入风险库；为发现的规避手法加规则和回归用例；批量调用逐笔展示；把案例写进复盘，统计同一合约还有多少用户中招并主动通知。'],
      fu: ['用户签的是离线 Permit，钱包当时为什么“模拟不到”损失？', '用户的损失钱包要不要赔？这个决定应该由谁、按什么证据做？'],
      trap: '先下结论“用户自己点错了”，不拿原始签名请求做对比；或者只看最后那笔转账，不去追授权从哪来。', ref: ['m03-6', 'm02-10', 'm12-5'] },
    /* ---------- 硬件钱包与 MPC ---------- */
    { sub: '硬件钱包与 MPC', q: '硬件钱包能防什么、防不了什么？如果让你评估一款硬件钱包的安全性，你看哪些方面？', lv: '高', type: '八股',
      pts: ['能防：联网电脑被入侵时私钥不出设备；每次签名都要在设备上按键确认；设备屏幕是可信的显示，地址和交易内容应以屏幕为准。', '物理攻击：通用单片机可能被电压毛刺（voltage glitching）或侧信道读出秘密。2020 年 Kraken Security Labs 演示过在拿到设备的情况下约 15 分钟提取 Trezor 加密后的种子，再暴力破解 PIN。防护：安全芯片（Secure Element）、足够强的 passphrase。', '恶意或被篡改的固件：固件可以把种子藏进签名的随机数里外泄。2024 年披露的 Dark Skippy 只需两笔签名就能泄露 12 词种子。防护：固件签名与安全启动、防降级、可复现构建、anti-exfil 签名协议。', '供应链与主机端：二手或被拆封的设备、附带“预设助记词卡片”的骗局；电脑端伴侣软件或连接库被投毒（2023 年 12 月 Ledger Connect Kit 事件，约 60 万美元）。', '评估清单：芯片与认证等级、固件签名和更新流程、能解析多少种交易（clear signing 覆盖面）、随机数来源、备份与恢复服务的设计（2023 年 Ledger Recover 引发的争议说明固件有能力导出种子）、公开审计和漏洞赏金。'],
      fu: ['安全芯片方案和“开源固件 + 通用单片机”方案各自要信任谁？', '为什么 passphrase（第 25 个词）能缓解物理提取？'],
      trap: '说“硬件钱包的私钥永远导不出来”。能不能导出由固件决定：被篡改的固件或厂商推送的固件都可以导出或泄露种子，所以要看固件的签名、更新和可审计性。', ref: ['m08-1', 'm08-2', 'm06-2'] },
    { sub: '硬件钱包与 MPC', q: '让你审计一个 MPC 钱包（门限 ECDSA）的实现，你重点看什么？', lv: '高', type: '八股',
      pts: ['协议与版本：基于哪篇论文（GG18 / GG20、CGGMP21、DKLs 等），依赖库是否包含已披露漏洞的修复。BitForge（Fireblocks 2023 年 8 月披露，CVE-2023-33241 等）：GG18 / GG20 实现缺少对 Paillier 模数的零知识证明，恶意参与方经过少量签名就能提取别人的分片；TSSHOCK（Verichains 2023 年）：部分实现的离散对数证明安全参数不足，可被伪造。', '证明有没有真的被验证：每一步的零知识证明都要验，验证失败必须中止，而不是打一行日志继续；抽查错误处理分支和测试里有没有“跳过验证”的开关。', '随机数与预签名：每个预签名只能用一次，用数据库原子标记已消耗；nonce 分片必须来自 CSPRNG。同一个 k 用于两次签名，私钥可以直接解出。', '密钥刷新与备份：刷新后旧分片是否真的作废；刷新过程中节点崩溃会不会留下新旧混用；备份分片怎么加密、恢复路径谁能触发，这里往往是最弱的一环。', '系统层：策略（限额、白名单）只在 API 网关检查、签名节点直接相信请求，就能被绕过；每个签名节点应独立解析交易并校验策略；节点间通信要双向认证；分片是否真的分布在不同主体和不同云账户（2023 年 Multichain 的分片据称都由创始人一方掌控，是反例）。'],
      fu: ['恶意参与方故意让协议中止，能造成什么？怎么识别是谁在捣乱？（identifiable abort）', 'MPC 签名服务的日志里最不能出现什么？'],
      trap: '看到“用了知名开源库”就打勾。BitForge 正是出现在多个知名开源实现里；要看具体版本、补丁，以及证明有没有真的被校验。', ref: ['m08-5', 'm07-6'] },
    { sub: '硬件钱包与 MPC', q: '设计一个机构钱包的密钥备份与灾难恢复方案，并说清你怎么演练。', lv: '中', type: '系统设计',
      pts: ['先定威胁和目标：防单人作恶、防单点损毁（机房、云账户被封、关键人员失联）；定恢复目标，例如 24 小时内恢复签名能力（示例）。', '生成：离线密钥仪式（key ceremony）：断网设备、多人在场见证、全程录像和签字记录、设备用后销毁或封存；MPC 方案在 DKG 后把每个分片单独加密备份。', '备份：按 m-of-n 分散到不同地点、不同人、不同介质（例如 3-of-5，分存于两个城市的保险箱和 HSM 备份，示例）；备份介质加密，恢复必须多人到场，任何一个人都不能单独恢复。', '演练：定期（例如每半年）在隔离环境用备份恢复一个测试钱包，验证地址一致、能正常签名，记录用时；持有人变动时及时重分片。', '常见坑：备份从没恢复过；恢复步骤只在一个人脑子里；备份和它的解密口令放在同一个保险柜；云 KMS 的根密钥只在一个云账户里。'],
      fu: ['持有备份分片的员工离职，你怎么处理？', '恢复演练本身会不会带来泄露风险？怎么控制？'],
      trap: '只设计“怎么备份”，不设计“怎么恢复”和演练。从没成功恢复过的备份，等于没有备份。', ref: ['m08-9', 'm08-10', 'm08-5'] },
    /* ---------- 供应链与应急 ---------- */
    { sub: '供应链与应急', q: '凌晨收到情报：你们浏览器插件钱包刚发布的新版本里，有一段代码会把用户助记词发往一个陌生域名。你是安全负责人，前两小时做什么？之后怎么防？', lv: '高', type: '场景排障',
      pts: ['前 30 分钟：确认真伪，下载商店里的安装包，和源码仓库的构建产物做 diff，找到外发代码和目标域名；立刻在商店下架这个版本、推送干净版本；拉起作战室，指定总指挥。', '30–120 分钟：圈定影响，哪些用户装了这个版本、期间是否解锁过钱包；发公告，让受影响用户把资产转到新生成的助记词，而不是“升级就好”；监控受影响地址的转出，联系稳定币发行方和交易所冻结。', '查根因：发布链路哪里被攻破。2025 年 12 月 Trust Wallet 插件 2.68 版事件中，攻击者用泄露的 Chrome 应用商店发布密钥绕过内部审批直接上架（官方称密钥很可能是在 11 月 Shai-Hulud npm 供应链攻击中泄露的），约 2,500 个地址受影响，损失约 700 万–850 万美元（先后披露口径不同）；2023 年 12 月 Ledger Connect Kit 则是前员工的 npm 账号被钓鱼。', '长期防护：商店发布要多人审批，发布凭证不放在 CI 明文变量里；可复现构建，上架前比对源码构建产物和商店包；依赖锁定与更新评审；插件 CSP 限制只能连白名单域名，外连新域名在构建时就报警。', '事后：按“影响多少地址、多少资产、怎么证明”定赔付口径；公开复盘时间线。'],
      fu: ['如果恶意代码只在特定日期或特定地区才触发，你怎么确认影响范围？', '赔付需要哪些证据？怎么防止有人冒领？'],
      trap: '只推新版本覆盖，不让用户换助记词。助记词已经外泄，更新客户端不能让它重新变成秘密。', ref: ['m02-12', 'm03-8', 'm03-12'] },
  ],
  en: [
    { q: 'What are the common phishing signature patterns, like Permit and Permit2, setApprovalForAll and EIP-7702 delegations, and how should a wallet detect and block them?', zh: '常见的钓鱼签名有哪几类（permit / Permit2、setApprovalForAll、EIP-7702 委托与批量调用）？钱包怎么识别和拦截？',
      pts: ['Permit and Permit2 are off-chain signatures with no gas, so they feel like a login, but the spender can pull tokens up to the allowance until the deadline; red flags are an unknown spender, an unlimited amount and a far-future deadline.', 'setApprovalForAll hands an operator every NFT in a collection; it is a red flag when the operator is not a known marketplace and the page says “claim airdrop”.', 'With EIP-7702, an EOA delegates its code to a contract until it is replaced or cleared, so a malicious delegate controls the whole account, and chain_id 0 means every chain.', 'The wallet should decode the request into plain language, check spenders against a risk list, simulate asset changes, show each call in a batch, and only allow allowlisted 7702 delegates.', 'For recovery: a signed Permit can’t be revoked, only expired or its nonce consumed; Permit2 signatures die if you revoke the token approval to Permit2.'],
      fu: 'Why do phishing sites prefer off-chain signatures over transactions?' },
    { q: 'A user says: the wallet simulation showed this transaction only costs 0.01 ETH to claim an airdrop, but after signing all my USDC was gone. How do you investigate?', zh: '用户投诉：“钱包模拟显示这笔交易只花 0.01 ETH 领空投，签完之后我的 USDC 全没了。”你怎么查？',
      pts: ['First collect evidence: the raw request from the client logs, the simulation result, the signing time, and the hash of the transaction that moved the USDC.', 'If a third party later used transferFrom, there was an approval, so I check whether the same page also got a Permit or Permit2 signature, or a batch that hid an approve.', 'If the USDC left in the same transaction, I replay it with cast run and diff the trace against the simulation; contracts can branch on block number, coinbase or gas price, or state changed in between.', 'If it is a display problem, maybe the decoder didn’t cover the function, only the first call in a batch was shown, or the token symbol was a fake USDC.', 'Then fix it: add the contract and domain to the risk list, add rules and regression cases, and find other affected users to notify them.'],
      fu: 'The user signed an off-chain Permit. Why couldn’t the simulation see the loss?' },
    { q: 'Design a pre-signing transaction security engine: from the moment a dApp sends a request to when the user taps confirm, how do you assess and present the risk?', zh: '设计钱包的签名前风险检测（交易安全引擎）：dApp 发来交易或签名请求后，到用户点“确认”之前，系统怎么判断风险、怎么展示？',
      pts: ['The pipeline is: decode the request, check domain reputation and address risk lists, simulate on the latest state to get asset and approval changes, score with a rule engine, then show it in plain language.', 'I am upfront about simulation limits: malicious contracts can detect simulation, state can change before inclusion, and off-chain signatures need a simulation of what happens once they are submitted.', 'If the service is down, the client falls back to local rules, and high-risk types like setApprovalForAll, Permit and 7702 authorizations are blocked on failure; we send only the fields we need and never any keys.', 'Rules are fed by phishing lists, threat intel and user reports, rolled out gradually with rollback, and we track false positives and review every missed theft.', 'Latency matters: at around 3,500 requests per second at peak, P99 should stay within a few hundred milliseconds or users turn protection off.'],
      fu: 'A drainer contract behaves normally in simulation and only steals on-chain. How do you catch it?' },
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
    { t: '手写：签名请求风险解码器（calldata 与 EIP-712）', time: '40 分钟',
      prompt: '<p>用 TypeScript 写两个函数，不依赖任何 Web3 库：</p><ul><li><code>checkTx(tx, ctx)</code>：解析交易 calldata，识别 <code>approve</code> / <code>increaseAllowance</code>（陌生 spender、无限额度）、<code>setApprovalForAll(op, true)</code>、ERC-20 <code>transfer</code> 的地址投毒，以及 Safe 的 <code>execTransaction</code>（operation = 1、修改 Safe 自身配置）。</li><li><code>checkTyped(typed, ctx)</code>：解析 <code>eth_signTypedData_v4</code>，识别 Permit、Permit2（PermitSingle / PermitBatch）的陌生 spender 和过长有效期、chainId 与当前链不一致、无法解析的类型。</li><li>输出分三级：拦截、强警告、提示，每条附一句人话。</li></ul><p>函数选择器：approve <code>0x095ea7b3</code>，increaseAllowance <code>0x39509351</code>，setApprovalForAll <code>0xa22cb465</code>，transfer <code>0xa9059cbb</code>，execTransaction <code>0x6a761202</code>。</p>',
      ans: () => `<p>思路：calldata 去掉 4 字节选择器后，每个参数占 32 字节（64 个十六进制字符）；地址取一个字的后 20 字节；动态参数 <code>bytes</code> 存的是偏移量，跳到偏移处先读长度再读内容。规则只做“能确定的判断”，拿不准的一律降级为提示，让用户二次确认。</p>${code('ts', `
type Level = '拦截' | '强警告' | '提示';
export type Finding = { level: Level; msg: string };
export type Ctx = {
  chainId: number;
  now: number;            // 秒
  known: Set<string>;     // 白名单：知名路由、市场、Permit2 等（小写）
  bad: Set<string>;       // 风险库命中的地址（小写）
  history: string[];      // 用户转过账的地址（小写）
};

const MAX = (1n << 256n) - 1n;
const SAFE_ADMIN: Record<string, string> = {
  '0x610b5925': 'enableModule', '0x0d582f13': 'addOwnerWithThreshold', '0x694e80c3': 'changeThreshold',
  '0xe19a9dd9': 'setGuard', '0xf08a0323': 'setFallbackHandler', '0xe318b52b': 'swapOwner', '0xf8dc5dd9': 'removeOwner',
};

const strip = (h: string) => h.toLowerCase().replace(/^0x/, '');
const word = (body: string, i: number) => body.slice(i * 64, i * 64 + 64);
const asAddr = (w: string) => '0x' + w.slice(24);
const asUint = (w: string) => BigInt('0x' + w);

function who(a: string, ctx: Ctx, role: string): Finding[] {
  if (ctx.bad.has(a)) return [{ level: '拦截', msg: role + ' ' + a + ' 命中风险地址库' }];
  if (!ctx.known.has(a)) return [{ level: '强警告', msg: role + ' ' + a + ' 不在白名单，可能是钓鱼合约或个人地址' }];
  return [];
}

// 地址投毒：没转过账，但首尾各 4 位和某个历史地址相同
function poisoned(to: string, ctx: Ctx): string | undefined {
  if (ctx.history.includes(to)) return undefined;
  return ctx.history.find(h => h.slice(2, 6) === to.slice(2, 6) && h.slice(-4) === to.slice(-4));
}

export function checkTx(tx: { to: string; data?: string }, ctx: Ctx): Finding[] {
  const d = strip(tx.data ?? ''), sel = '0x' + d.slice(0, 8), body = d.slice(8);
  const out: Finding[] = [];
  if (sel === '0x095ea7b3' || sel === '0x39509351') { // approve / increaseAllowance
    const spender = asAddr(word(body, 0)), amt = asUint(word(body, 1));
    out.push(...who(spender, ctx, '授权对象'));
    if (amt === MAX || amt > 1n << 128n) out.push({ level: '提示', msg: '无限额度授权：建议改成本次需要的数量' });
  } else if (sel === '0xa22cb465') { // setApprovalForAll
    const op = asAddr(word(body, 0)), on = asUint(word(body, 1)) === 1n;
    if (on) out.push(...who(op, ctx, '整个 NFT 系列的操作员'));
  } else if (sel === '0xa9059cbb') { // transfer
    const to = asAddr(word(body, 0)), look = poisoned(to, ctx);
    if (look) out.push({ level: '拦截', msg: '收款地址 ' + to + ' 与历史地址 ' + look + ' 首尾相同，疑似地址投毒' });
  } else if (sel === '0x6a761202') { // Safe execTransaction
    const inner = asAddr(word(body, 0)), op = asUint(word(body, 3));
    const off = Number(asUint(word(body, 2))) / 32, len = Number(asUint(word(body, off)));
    const data = body.slice((off + 1) * 64, (off + 1) * 64 + len * 2);
    if (op === 1n) out.push({ level: '强警告', msg: 'operation = 1（delegatecall）到 ' + inner + '：对方代码将以 Safe 的身份执行，可改写存储' });
    const name = SAFE_ADMIN['0x' + data.slice(0, 8)];
    if (name && inner === tx.to.toLowerCase()) out.push({ level: '强警告', msg: '修改 Safe 自身配置：' + name });
  }
  return out;
}

type Typed = { domain: { chainId?: number | string; verifyingContract?: string }; primaryType: string; message: any };

export function checkTyped(t: Typed, ctx: Ctx): Finding[] {
  const out: Finding[] = [];
  if (t.domain.chainId !== undefined && Number(t.domain.chainId) !== ctx.chainId)
    out.push({ level: '拦截', msg: '签名的 chainId ' + t.domain.chainId + ' 与当前链 ' + ctx.chainId + ' 不一致' });
  const m = t.message, month = 30 * 86400;
  if (t.primaryType === 'Permit') { // EIP-2612
    out.push(...who(String(m.spender).toLowerCase(), ctx, 'Permit 授权对象'));
    if (Number(m.deadline) > ctx.now + month) out.push({ level: '提示', msg: 'Permit 有效期超过 30 天' });
  } else if (t.primaryType === 'PermitSingle' || t.primaryType === 'PermitBatch') { // Permit2
    out.push(...who(String(m.spender).toLowerCase(), ctx, 'Permit2 授权对象'));
    const details = [].concat(m.details);
    if (details.some((x: any) => Number(x.expiration) > ctx.now + month)) out.push({ level: '提示', msg: 'Permit2 额度有效期超过 30 天' });
  } else if (!ctx.known.has(String(t.domain.verifyingContract).toLowerCase())) {
    out.push({ level: '提示', msg: '无法解析的签名类型 ' + t.primaryType + '：按盲签处理，要求用户二次确认' });
  }
  return out;
}
`)}<p>验证情况：这段代码在 Node 26 下直接运行过。用例包括：对白名单路由的无限 approve（只出“提示”）、对陌生地址的 approve 和 setApprovalForAll（强警告）、首尾 4 位相同的投毒地址（拦截）、正常历史地址（无告警）、用 <code>cast calldata</code> 编码的 Safe <code>execTransaction</code> 内嵌 <code>setGuard</code>（强警告）、operation = 1（强警告）、陌生 spender 的 Permit、chainId 为 56 的 Permit2（拦截）、未知类型的 EIP-712 订单（提示）。</p><p>已知简化（面试时主动说出来）：Safe 通过 delegatecall 调用官方 MultiSend 合约是正常用法，生产上要把 MultiSend 加白名单并继续解开里面的每一笔；没有处理 <code>transferFrom</code>、<code>permit</code> 交易形式、Seaport 挂单、7702 授权和 <code>wallet_sendCalls</code> 批量调用；地址投毒只比对首尾 4 位，实际可以按相似度打分；所有规则都应配合交易模拟，而不是替代模拟。</p>`,
      rubric: ['ABI 解码正确：静态参数按 32 字节取字，地址取后 20 字节，动态 <code>bytes</code> 按偏移和长度读取。', '覆盖题目要求的五类交易和三类签名，且每条告警是“人话”，说清允许谁、做什么。', '分级合理：能确定是攻击的才拦截，拿不准的降级为提示；白名单对象的无限授权不该拦截。', '能说出这套规则的盲区（MultiSend、批量调用、模拟规避），以及为什么还需要交易模拟。', '写了测试用例，最好用 <code>cast calldata</code> 之类的工具生成真实编码来验证。'] },
  ],
  proj: {
    best: [
      ['一份钱包审计报告：审计一个开源插件或移动钱包（或你自己写的 Demo），每个问题附 PoC、严重程度和修复建议', '你能独立完成一次真实的钱包审计，并把问题讲到研发能直接修的程度', ['m03-12', 'm03-8']],
      ['签名风险解码器 + 测试集：覆盖 approve、Permit / Permit2、setApprovalForAll、Safe 高风险操作、地址投毒', '你看得懂签名内容，知道钱包能在哪一步拦，也知道规则的盲区', ['m03-6', 'm08-8']],
      ['托管钱包威胁模型与密钥生命周期文档：基于 M15.1 Demo，写出每个组件被攻破后的后果和对策，附备份恢复演练记录', '你能从攻击者视角审视密钥基础设施，而不只是画出正常流程', ['m08-10', 'm15-1', 'm08-9']],
      ['弱随机数复现：在缩小到 2^24 的种子空间内复现 Milk Sad 一类的穷举攻击，从地址反推出助记词', '你真正理解“熵不足”意味着什么，能把事故讲成可演示的实验', ['m08-2']],
    ],
    resume: '<ul><li>审计开源浏览器插件钱包的密钥存储与消息通道：发现 2 个可导致资产被盗的高危问题（内容脚本转发消息未校验来源，任意网页可触发免确认签名；KDF 迭代次数不足且使用固定盐），附 PoC 提交给项目方，均已修复并获致谢（以你的真实经历为准）。</li><li>用 TypeScript 实现签名请求风险解码器，覆盖 approve、Permit / Permit2、setApprovalForAll、Safe delegatecall 与地址投毒五类规则；用 <code>cast</code> 生成 40 条真实编码的测试用例，对 20 个公开钓鱼样本命中 18 个，误报样本逐条记录原因。</li></ul>',
    avoid: [
      '把“熟悉 MPC、HSM、TEE”写成名词列表，却说不出任何一个已知漏洞或攻击面。',
      '作品只有一份架构图，没有一个找到过的问题、一个 PoC 或一组测试用例。',
      '把公开事故复盘当成自己的发现写进简历，面试一追问细节就露馅。',
      '审计报告只列问题、不定级、不写利用前提，研发和面试官都无法判断你的水平。',
      '在作品或演示里使用真实资产的私钥或助记词，哪怕是测试用的；面试官会直接质疑你的安全意识。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · 自托管钱包公司的钱包安全组', turns: [
    ['面', '我们做浏览器插件钱包。如果让你审计插件的私钥存储，你从哪几方面看？'],
    ['差', '看助记词有没有用 AES 加密存储，加密了就基本没问题。', '只说了“有没有加密”，没讲熵从哪来、密码怎么变成密钥、IV 怎么用、谁能调用解锁和签名。面试官会认为你没有审计过真实钱包。'],
    ['好', '分四层看。第一，熵：是不是 <code>crypto.getRandomValues</code>，有没有被跨平台层换掉。第二，口令到密钥：KDF 算法、迭代次数、盐是不是每个钱包随机。第三，加密：AES-GCM 每次是不是新 IV，密文格式有没有版本号。第四，边界：哪些消息能触发解锁、导出和签名，后台有没有校验来源，解锁状态多久失效。', '有结构，覆盖了真实事故出现过的每一层，最后一层“消息边界”是很多人漏掉的致命点。'],
    ['面', 'KDF 迭代次数为什么重要？用户都设了密码了。'],
    ['好', '威胁是 vault 文件被偷，比如窃密木马会专门打包浏览器插件的存储目录。之后攻击者离线猜密码，不受任何次数限制。迭代次数决定每猜一次有多贵：PBKDF2-SHA256 跑 60 万次，比 1,000 次慢 600 倍；能用 scrypt 或 Argon2id 更好，因为它们还消耗内存，GPU 不好并行。再配合创建时强制最低密码强度。', '把参数和具体攻击场景对上，说清离线穷举，还给出了算法取舍。'],
    ['面', '好。一个 dApp 发来 <code>eth_signTypedData_v4</code>，primaryType 是 PermitSingle。你的钱包界面应该显示什么？'],
    ['差', '显示 typed data 的 JSON，让用户自己看。', '这就是“半盲签”：普通用户看不懂 JSON，也不知道 Permit2 签了之后能被别人拿去转走代币。'],
    ['好', '先用人话写结论：“允许 0x… 在 2026 年 6 月 1 日前，从你的钱包转走最多 1,000 USDC”。然后显示 spender 的身份（是知名路由还是陌生地址）、额度、到期时间、链和 verifyingContract 是不是官方 Permit2。陌生 spender 或额度巨大就强警告，命中风险库直接拦截。原始 JSON 折叠在“高级”里。', '把签名翻译成“允许谁、转走什么、多少、到什么时候”，并给出分级处理。'],
    ['面', '模拟显示一切正常，用户签完还是被盗了。你第一步查什么？'],
    ['差', '说明模拟服务有 bug，先去修模拟器。', '没有先拿证据就下结论。被盗可能来自离线授权、批量调用里夹带的操作、模拟规避或展示错误，修模拟器可能根本修错了地方。'],
    ['好', '先拿原始请求和被盗交易。如果资产是第三方 <code>transferFrom</code> 拿走的，就追授权从哪来，可能是同一页面让用户签过 Permit。如果同一笔交易里就转走了，用 <code>cast run</code> 重放，和模拟的调用轨迹对比，看合约有没有按区块号或 coinbase 分支。最后再看是不是界面只显示了批量调用里的第一笔。', '按“授权、模拟规避、展示”三个方向分流排查，而且每个方向都有具体工具和判断依据。'],
    ['面', '你简历上写在开源钱包里发现过一个高危漏洞，你当时是怎么定级的？'],
    ['好', '看三件事：影响，任意网页能触发免确认签名，资产可被全部转走；前提，用户只需解锁钱包并访问恶意网页，不需要额外交互；规模，所有安装该版本的用户。所以定为严重。我附了一个最小 PoC 网页，项目方 48 小时内确认，两周内发版修复。', '定级依据清楚（影响、前提、规模），有 PoC 和时间线，可信度高。'],
  ] },
  ask: [
    '团队主要保护什么：用户的自托管钱包、公司自己的热钱包，还是两者都管？——决定你的工作是产品安全还是基础设施安全。',
    '签名前的风险检测是自研还是接第三方？误报率和漏报率怎么衡量？——看团队是否真的在运营规则。',
    '客户端的发布流程是什么样的？商店发布凭证谁能用，有没有可复现构建？——看供应链防护是否落地。',
    '最近一次密钥备份恢复演练是什么时候？用了多久？——看灾备是不是只停留在文档上。',
    '外部审计和漏洞赏金怎么安排？安全团队对上线有没有一票否决权？——了解你的话语权。',
    '这个岗位要不要轮值应急？出现大规模被盗时谁拍板对外公告和赔付？——了解职责边界和压力。',
  ],
  red: [
    '面试中让你下载“测试项目”在本机运行，或让你连接钱包、签一笔“验证”交易：这是针对加密从业者的常见攻击手法，尤其是钱包安全岗。',
    '公司说“我们的钱包用了 MPC / 硬件，所以很安全”，却说不出审计记录、漏洞赏金或应急流程。',
    '要求你入职后能直接接触用户助记词或生产私钥，或者暗示安全团队“可以帮老板做一些特殊操作”。',
    '无法说明公司主体、持牌情况和发薪主体，或者要求用个人钱包收 USDT 工资且没有合同。',
    '安全团队只有一两个人，却要同时负责客户端、后端、合约、应急和合规，并且没有上线否决权。',
  ],
  check: [
    '能说出三起随机数事故（Milk Sad、Trust Wallet 插件、Profanity）的原理和大致损失。',
    '能讲清插件钱包 vault 的四层：熵、KDF、加密模式与 IV、消息来源校验。',
    '能把一个 Permit2 签名翻译成“允许谁、转走什么、多少、到什么时候”。',
    '能手工解出一段 approve 或 setApprovalForAll 的 calldata。',
    '能说出交易模拟的三个盲区：模拟规避、状态变化、离线签名。',
    '能讲清地址投毒的原理和钱包侧的三种防护。',
    '能说出硬件钱包防得住和防不住的攻击，并举出 Dark Skippy 或电压毛刺的例子。',
    '能列出审计 MPC 实现的至少 4 个要点，并对应到 BitForge、TSSHOCK 或预签名重用。',
    '能讲出插件被投毒后前两小时的处置顺序，并说明为什么必须让用户更换助记词。',
    '能用“影响、前提、规模”给一个漏洞定级。',
  ],
  sources: [
    ['Coins.ph：Wallet & Crypto Security Engineer', 'https://jobs.lever.co/coins/8dbde7d6-b2e1-46f3-bd98-b7da70a97ffe'],
    ['Phantom：Staff Product Security Engineer', 'https://jobs.ashbyhq.com/phantom/7a9e300a-14bd-489f-aad8-7d1360941e80'],
    ['Binance：Web3 Security Specialist（钱包安全规则）', 'https://jobs.lever.co/binance/4db16bfd-a8af-4ac9-b4d2-2f055a199785'],
    ['Phantom：Staff KMS Security Engineer（已关闭）', 'https://web3.career/staff-kms-security-engineer-security-phantom/103853'],
    ['Milk Sad：Libbitcoin Explorer 弱熵漏洞披露', 'https://milksad.info/disclosure.html'],
    ['Ledger Donjon：Trust Wallet 插件钱包熵漏洞', 'https://www.ledger.com/blog/funds-of-every-wallet-created-with-the-trust-wallet-browser-extension-could-have-been-stolen'],
    ['BleepingComputer：Trust Wallet 插件被盗与 Shai-Hulud 的关联', 'https://www.bleepingcomputer.com/news/security/trust-wallet-links-85-million-crypto-theft-to-shai-hulud-npm-attack/'],
    ['Dark Skippy：恶意固件通过签名外泄种子', 'https://darkskippy.com/'],
  ]
});
})();
