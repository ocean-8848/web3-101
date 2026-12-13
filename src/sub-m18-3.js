/* ---------- M18 钱包与托管（3/3）：M18.3 MPC 与密钥管理工程师 ---------- */
(() => {
CUR = 'm18-3';
roleGuide({ id: 'm18-3', role: 'MPC 与密钥管理工程师', nav: 'MPC 与密钥管理工程师', title: 'M18.3 MPC 与密钥管理工程师：面试指导', desc: '推得出 Shamir、DKG 和刷新，讲清门限 ECDSA 与 FROST 的难点，排查“签名对了却上不了链”，设计签名服务和密钥全生命周期；12 道高频题',
  jd: [
    ['精通门限签名（TSS）与 MPC，熟悉 GG18/GG20、CGGMP21、DKLs23、FROST 中至少一种', '白板推导：Shamir 插值、DKG、刷新为什么地址不变；追问门限 ECDSA 难在哪、预签名为什么只能用一次、FROST 为什么每人要两个随机数', '能不看资料推完 <a href="#m08-5">M08.5</a> 的 Shamir 与刷新算例；本篇实操题“DKG + Feldman 校验 + 刷新”带测试跑通'],
    ['Rust（部分团队 Go 或 C++）写过安全敏感的生产代码或密码学库', '问常数时间比较、秘密数据清零（zeroize）、随机数来源、FFI 和 gomobile 封装；让你现场审一段有问题的签名代码', '一个开源的小密码学库或给 tss-lib、cb-mpc 一类项目的 PR / issue，代码里有测试向量和 <code>zeroize</code>'],
    ['负责密钥全生命周期：生成仪式、备份、恢复、刷新、重分片、销毁', '系统设计题：员工离职、节点所在云区域宕机、备份介质丢失时分别怎么办；问恢复演练怎么证明“备份真的能用”', '一份密钥生命周期设计文档，含 RACI 和演练记录模板；对照 <a href="#m08-10">M08.10</a> 的托管钱包设计'],
    ['把分片节点跑在 HSM / TEE（AWS Nitro Enclaves、SGX、SEV）里，接入 KMS', '问远程证明证明了什么、KMS 怎么只把解密权交给指定镜像（PCR 条件）、TEE 被侧信道攻破后还剩什么防线', '能画出“enclave 启动 → 证明 → KMS 解封分片”的时序，说清每一步信任的是谁（<a href="#m07-6">M07.6</a>）'],
    ['与钱包中台、安全、SRE 协作，提供稳定的签名 API，把审批、白名单、限额绑定到签名会话', '问签名节点为什么要自己再验一次策略；业务服务器被攻破时，攻击者能不能让 MPC 签出恶意交易', '签名服务的威胁模型和接口设计，策略校验在每个分片节点内执行（<a href="#m08-9">M08.9</a>、<a href="#m15-1">M15.1</a>）'],
    ['支持 secp256k1 ECDSA、Ed25519、BIP340 Schnorr 等多曲线多链签名；MPC 下的 HD 派生', '场景题：MPC 签出来的交易广播报 invalid signature；问非硬化派生在 MPC 里怎么做、硬化派生为什么难', '同一个门限公钥在 EVM、比特币 Taproot、Solana 上各签一笔测试网交易，附每条链的测试向量'],
    ['写测试向量、模糊测试和审计文档，配合第三方密码学审计；能把论文落成规范和代码', '问你怎么测试“恶意参与方”；给一篇协议论文，问哪些检查最容易在实现里被省掉（BitForge 一类）', '一份“论文 → 规范 → 代码”的对照文档，外加模拟恶意方的测试用例'],
    ['研究型岗位：密码学博士、发表过论文或做过协议安全证明；工程岗多为本科以上加 3–5 年经验', '研究岗会让你讲一篇自己的论文或一个安全证明；工程岗更看实现与系统设计', '没有学历背景就拿公开作品说话：技术博客、协议复现、开源贡献、公开的漏洞报告'],
  ],
  titles: [
    { id: 'mpc-crypto', n: 'MPC / 门限签名密码学工程师', en: 'Cryptography Engineer (MPC/TSS)', alias: ['Rust Cryptography Engineer', 'Senior Staff/Staff Cryptography Engineer', 'Cryptography Architect', 'Applied Cryptographer', '密码学工程师'],
      who: '给托管和钱包产品写门限签名协议库，产出 DKG、签名、刷新、重分片的代码、测试向量和审计材料。',
      week: ['读一篇协议论文或审计报告，把要改的检查项写进规范和伪代码。', '实现或重构协议里的一个子步骤（MtA、零知识证明、预签名），配齐测试向量。', '给新链或新曲线（Ed25519、BIP340）接签名格式，在测试网各签一笔。', '和外部审计方开会，逐条回复发现，补恶意参与方测试。', '评审签名平台组提的接口改动，确认会话绑定和策略字段没丢。'],
      not: '不做签名平台的业务后端（审批流、多租户、API 网关），那是下一张卡的密钥管理与签名平台工程师；不做红队式的密钥系统安全评审，那在 <a href="#m25-3">M25.3</a>；不做 ZK 证明系统和电路，那是 <a href="#m24-2">M24.2</a>。币安招的 Senior Android Developer - Cryptographic 是把 MPC 签名接进手机端，属于 <a href="#m18-1">M18.1</a> 客户端岗。',
      duties: [
        ['RedotPay：用 Rust 实现 MPC/TSS 核心，覆盖 DKG、门限签名、刷新、重分片和密钥恢复', '写协议状态机和消息序列化；每一轮收到消息先验证明再计算；校验失败就中止并标出作恶方', '白板推 Shamir 插值和刷新为什么地址不变；现场写 Feldman 校验', '本篇实操题“DKG + Feldman 校验 + 刷新”带测试跑通；对照 <a href="#m08-5">M08.5</a> 的算例'],
        ['RedotPay：至少支持 secp256k1 ECDSA 和 Ed25519，设计把充值地址池和业务金库隔开的派生方案', '在门限公钥上做非硬化派生；按链产出签名（low-s、v、Taproot tweak）；每条链一组测试向量', '问 MPC 里非硬化派生怎么做、硬化派生为什么难；给一笔上链被拒的签名让你排查', '同一门限公钥在 EVM、比特币测试网、Solana 各签一笔的记录（<a href="#m08-2">M08.2</a>、<a href="#m08-3">M08.3</a>）'],
        ['OKX：为 MPC 钱包写底层密码库；在签名和密钥管理系统里规划后量子迁移路径', '维护曲线、哈希、承诺这类底层原语；写选型报告，评估格基签名接进现有系统要改哪些模块', '问 NIST 后量子标准和格基门限方案的现状；问库里秘密数据怎么清零、比较怎么做到常数时间', '一份技术选型报告；库里带 <code>zeroize</code> 和常数时间比较的代码片段'],
        ['OKX、Silence Labs：审计钱包签名代码和协议实现；把论文落成规范、威胁模型和审计文档，配合外部审计', '逐条对照论文查实现：零知识证明有没有省、Fiat–Shamir 哈希是否覆盖全部公开值、会话是否绑定', '给一段协议实现，限时找出 BitForge 一类缺失校验，并说清能造成多大损失', '一份“论文 → 规范 → 代码”对照文档，外加模拟恶意方的测试用例'],
        ['Coinbase（以色列）：负责托管 99% 资产所用的 Tier-0 MPC 引擎，在零信任环境里实现密码协议，主语言 Go', '改协议引擎时同时盯延迟和可用性：节点掉线、重试、会话超时；带团队做严格的代码评审', '系统设计：一个 MPC 节点所在云区宕机，签名怎么继续；刷新做到一半掉线怎么办', 'MPC 节点部署图和故障演练记录（<a href="#m07-6">M07.6</a>、<a href="#m08-9">M08.9</a>）'],
      ],
      lv: ['初级 / 中级：推得出 Shamir、DKG、刷新和 Schnorr，能用 Rust 或 Go 写带测试向量的教学版实现。OKX 要求硕士以上，RedotPay 更看 Rust 和生产经验。', '资深 / 架构师：多考协议选型（GG20、CGGMP21、DKLs23、FROST 的取舍）、威胁模型、对接外部审计和后量子迁移。Coinbase 要求 8 年以上，Silence Labs 要求主导过协议设计。'],
      must: ['你们的库要从 GG20 换成 CGGMP21 或 DKLs23。旧分片怎么迁移？迁移期间地址能不能保持不变？', '同一套分片要同时出 secp256k1 ECDSA 和 BIP340 Schnorr 签名，密钥生成和派生上各要做什么？', '审计报告说“某一轮跳过了范围证明”。你怎么判断能不能被利用、怎么修、修完怎么证明修好了？'],
      study: ['m08-5', 'm07-6', 'm07-1', 'm08-2', 'm08-3'],
      src: [['RedotPay · Rust Cryptography Engineer（香港，已关闭）', 'https://jobs.accel.com/companies/redotpay-2/jobs/91525530-rust-cryptography-engineer', '2026-08'], ['OKX · Senior Staff/Staff Cryptography Engineer（香港 / 新加坡，已关闭）', 'https://builtinsingapore.com/job/senior-staff-staff-cryptography-engineer/10521158', '2026-08'], ['Silence Laboratories · Cryptography Architect', 'https://silencelaboratories.com/careers/cryptography-architect', '2026-12'], ['Coinbase · Staff Software Engineer（Security Platform，MPC 引擎，以色列）', 'https://www.coinbase.com/careers/positions/8021650?gh_jid=8021650', '2026-06']] },
    { id: 'kms-platform', n: '密钥管理与签名平台工程师', en: 'Software Engineer, Security Platform (Key Management)', alias: ['Software Engineer - Wallets', 'Senior Backend Engineer, ZeroDev Wallet', 'Staff Software Engineer, Security Platform', 'Key Management Engineer', '签名服务后端工程师'],
      who: '给业务团队提供签名和密钥服务，产出签名 API、策略引擎、密钥生命周期流程，以及跑在 HSM / TEE 上的运行环境。',
      week: ['处理业务方接入：新链、新钱包类型（EOA、智能合约钱包、嵌入式钱包）要开签名能力。', '改策略引擎：加一条白名单、限额或多人审批规则，写测试后灰度上线。', '升级 enclave 镜像，更新 KMS 里绑定的度量值，跑一次远程证明。', '值班：签名延迟告警、HSM 或 MPC 节点掉线、证书快到期。', '写设计文档交安全团队评审，回复外部审计的问题。'],
      not: '不自己设计门限协议，那是上一张卡的 MPC 密码学工程师；不管充值、提币、归集的业务流水，那是 <a href="#m18-2">M18.2</a> 和 <a href="#m19-1">M19.1</a>；不负责找密钥系统的漏洞和定安全标准，那是 <a href="#m25-3">M25.3</a>（Coinbase 把这块单独招成 Staff Blockchain Security Engineer）。',
      duties: [
        ['Rain：设计托管、密钥管理、交易签名、授权和恢复的整体架构；签名层要能挂 MPC、HSM、enclave、TEE，不各自为政', '定义统一的签名接口，下面接不同后端；把“谁能签、签什么”从业务服务挪进签名层', '系统设计：一套签名服务同时支持托管和非托管钱包，边界怎么划', '一份签名服务设计文档：接口、信任边界、故障模式（<a href="#m08-9">M08.9</a>、<a href="#m08-10">M08.10</a>）'],
        ['Rain、Offchain（ZeroDev）：策略引擎、权限和审批；passkey、OAuth、OTP、2FA 作为签名的前置条件', '实现策略规则和多人审批；签名请求带上交易意图，签名节点内再校验一次', '问业务服务器被攻破时攻击者能不能签出恶意交易；让你设计限额和白名单的数据结构', '在 <a href="#m15-1">M15.1</a> 托管钱包 Demo 里加节点内策略校验，附攻击测试'],
        ['Offchain（ZeroDev）：在硬件隔离环境里重建并使用密钥，用远程证明验证；用 DKG 和秘密分享把恢复权分给独立委员会', '构建可复现的 enclave 镜像；配置 KMS 只给指定度量值解密；写恢复流程和委员会签核步骤', '问远程证明证明了什么、镜像更新后 KMS 策略怎么换；问委员会恢复怎么防单人作恶', '一张“enclave 启动 → 证明 → KMS 解封”的时序图（<a href="#m07-6">M07.6</a>、<a href="#m08-12">M08.12</a>）'],
        ['Coinbase：用 Go 和 Python 构建保护全部链上钱包密钥和密码秘密的平台；管内外 PKI，覆盖证书签发、轮换和吊销', '写高可用服务，做证书和密钥轮换；把监管要求拆成能过审计的工程方案', '设计一个不停机、可回滚的密钥轮换流程；问 KMS 和 HSM 怎么分工', '一份轮换演练记录和回滚预案'],
        ['Offchain、Coinbase：值班，运维 Kubernetes 负载、监控告警、密钥与证书管理，跟进外部审计修复', '看签名成功率和延迟；处理节点故障；把审计问题跟到关闭', '场景题：签名成功率从 99.9% 掉到 95%，你怎么排查', '一份事故复盘：时间线、影响、改进项'],
      ],
      lv: ['初级 / 中级：考后端基本功（Go、分布式系统、幂等、API 设计）加应用密码学常识：签名、KMS、证书。Coinbase 初级岗要 1–3 年经验，但要求懂密钥管理。', '资深 / Staff：多考架构取舍（MPC、HSM、TEE 混用）、把合规要求变成工程方案、跨团队推动。Coinbase Staff 岗要求 8 年以上并运维过 Tier-0 系统。'],
      must: ['业务方要给 AI Agent 开一个“每天最多花 100 美元”的签名权限。你在签名层怎么实现？怎么防它绕过？', 'enclave 要发新镜像，旧镜像的度量值绑在 KMS 策略里。你的发布步骤是什么？发布失败怎么回滚？', '同一个签名 API 后面同时挂 MPC 和 HSM，两边延迟和失败模式不同。重试和超时怎么设计才不会重复签名？'],
      study: ['m08-9', 'm08-10', 'm15-1', 'm07-6', 'm08-12', 'm08-11'],
      src: [['Coinbase · Software Engineer, Security Platform', 'https://www.coinbase.com/careers/positions/8431792?gh_jid=8431792', '2026-12'], ['Coinbase · Staff Software Engineer, Security Platform', 'https://www.coinbase.com/careers/positions/8431811?gh_jid=8431811', '2026-12'], ['Rain · Software Engineer - Wallets', 'https://jobs.ashbyhq.com/rain/6393bceb-88cf-4806-a51c-401be580c59e', '2026-09'], ['Offchain（ZeroDev）· Senior Backend Engineer, ZeroDev Wallet', 'https://jobs.lever.co/offchainlabs/ea44f500-981b-4d7e-9203-3ada1dc12365', '2026-07'], ['BitFit · 高级 Golang 工程师（MPC 钱包开发）（V2EX 招聘帖）', 'https://www.v2ex.com/t/1200330', '2026-03']] },
  ],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 20–30 分钟', '方向是协议研究还是工程实现；主语言（Rust / Go / C++）；工作地、时区和远程要求；期望薪资', '自称“懂 MPC”但说不出用过哪个协议或哪个库；研究岗没有任何论文或公开作品'],
    ['密码学基础面', '视频 45–60 分钟，多为白板推导', '有限域与椭圆曲线群运算、离散对数、Schnorr 与 ECDSA、Shamir 与拉格朗日插值、零知识证明的三个性质；常让你讲一篇读过的论文', '只会讲比喻，一写式子就卡；说不清 ECDSA 比 Schnorr 难做门限的原因'],
    ['编码：现场或 take-home', '现场 60–90 分钟，或 take-home 数小时到数天', '实现 Shamir / Feldman VSS、门限 Schnorr 或一个签名服务的核心接口；看测试、随机数、错误处理和代码可审性', '用伪随机数（<code>math/rand</code>）生成秘密；没有测试向量；秘密打进日志；分片校验失败只打印不中止'],
    ['系统设计', '60–90 分钟', '签名服务、MPC 节点部署与信任域、密钥全生命周期、HD 派生、灾备与演练', '只讲协议不讲策略和审批；没有恢复演练；三个节点由同一个运维账号管理却说“没有单点”'],
    ['安全评审 / 攻击演练（部分公司）', '60 分钟左右，给一段协议实现或一个设计找问题', '缺失的零知识证明、预签名重用、Fiat–Shamir 哈希不完整、会话没有绑定、拒绝服务', '只看代码风格，找不到协议层的漏洞；找到问题但说不清能造成多大损失'],
    ['负责人 / 文化与薪资面', '30–45 分钟，部分公司加背调', '和审计方、合规方沟通的经历；值班与事故处理；薪资结构（现金 + 股权或代币）', '对审计、合规（SOC 2 等）和 7×24 值班没有概念；夸大简历被背调发现'],
  ],
  roundsNote: '<p>这个岗位招聘量小，面试流程差异大。Zama 公开的 MPC 工程师流程是：申请 → 编程挑战 → 技术面 → 与 COO 的文化和薪资沟通 → “hacking trial” → 背调和录用。Glassdoor 上有 Fireblocks 候选人（工程和其他岗位，不是密码学岗）自述过“HR → 招聘经理 → 总监现场测评（提前给学习材料）”的结构，也有人提到 VP 面和 take-home。以上是候选人自述，以招聘方告知为准。研究型岗位（标题常写 Cryptographer）普遍要求博士或论文；工程型岗位（标题写 Cryptography Engineer、Key Management Engineer）更看实现和系统设计。具体题目没有可靠公开来源，下面写的是 JD 和公开流程里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '补数学：模运算、逆元、椭圆曲线点加与标量乘；手推 Schnorr 签名与验证，手算 Shamir 2-of-3 的恢复', ['m00-3', 'm07-1', 'm08-5']],
      ['第 3–5 天', '协议主线：DKG、Feldman 承诺、刷新与重分片、门限 ECDSA 的 MtA 与预签名、FROST；做本篇实操题', ['m08-5', 'm07-6']],
      ['第 6–7 天', '链上签名格式：EVM 的 low-s 与 v、EIP-1559 签名哈希、Taproot 的 x-only 公钥、Ed25519；HD 派生在 MPC 下怎么做', ['m08-2', 'm08-3', 'm06-2']],
      ['第 8–10 天', '托管架构：HSM、TEE、MPC 的组合，签名服务的策略校验，多签与 MPC 的取舍', ['m08-4', 'm08-9', 'm08-10']],
      ['第 11–12 天', '跑通 <a href="#m15-1">M15.1</a> 托管钱包，把签名器换成你实操题里的门限实现（哪怕是 2-of-2 的教学版）', ['m15-1', 'm08-11']],
      ['第 13–14 天', '复盘 BitForge、TSSHOCK、Multichain；按本篇 12 题和模拟面试各过一遍，录音回听', ['m08-5', 'm02-12', 'm17-1']],
    ],
    w4: [
      ['第 1 周', '数学与签名基础：群、域、离散对数、Schnorr、ECDSA、零知识证明直觉；用 Go 或 Rust 实现教学版 Schnorr 并写 r 重用的攻击脚本', ['m00-3', 'm07-1', 'm07-2', 'm06-5']],
      ['第 2 周', '门限协议：Shamir、Feldman VSS、DKG、刷新、门限 ECDSA、FROST；完成实操题，再读一遍 RFC 9591（FROST）的签名流程', ['m08-5', 'm07-6']],
      ['第 3 周', '工程落地：HD 派生、多链签名格式、签名服务、HSM / TEE 与 KMS；在托管钱包 Demo 里接入你的签名器', ['m08-2', 'm08-3', 'm08-9', 'm15-1', 'm08-11']],
      ['第 4 周（前半）', '生命周期与安全：生成仪式、备份恢复、重分片、演练；复盘已知漏洞，给自己的实现写恶意方测试', ['m08-10', 'm02-12', 'm08-12']],
      ['第 4 周（后半）', '整理作品 README、测试向量和威胁模型；按本页题目和模拟面试各过两遍', ['m16-5', 'm17-1']],
    ]
  },
  list: [
    /* ---------- 门限签名协议 ---------- */
    { sub: '门限签名协议', q: '2-of-3 Shamir 分享里，你拿到分片 (1, y₁) 和 (3, y₃)。写出用拉格朗日插值恢复秘密的公式，并说明为什么只拿到一个分片时得不到任何信息。', lv: '初', type: '手写代码',
      pts: ['t-of-n 用次数为 t − 1 的随机多项式 f(x)，秘密是 f(0)，分片是 (i, f(i))；所有运算都在模素数 q 的有限域里做。', '恢复：s = Σ λᵢ · yᵢ，λᵢ = Π<sub>j≠i</sub> (0 − j) / (i − j) mod q。这里 λ₁ = (0 − 3) / (1 − 3) = 3/2，λ₃ = (0 − 1) / (3 − 1) = −1/2，除法是乘以模逆元。', '算一算（示例，整数演示）：f(x) = 1234 + 166x，y₁ = 1400，y₃ = 1732。s = 1.5 × 1400 − 0.5 × 1732 = 2100 − 866 = 1234。', '只有一个点时，对任意候选秘密 s′ 都恰好有一条直线经过 (0, s′) 和这个点，所以每个 s′ 等可能：这是信息论意义上的安全，不依赖计算难度。', 'MPC 签名时并不真的算出 s：各方把 λᵢ · yᵢ 当作自己的加法分片参与计算，秘密从不在一处出现。'],
      fu: ['为什么必须在有限域里算，而不能用普通整数？（整数下分片的大小会泄露秘密的范围。）', '分片发错了一个（被篡改），恢复结果会怎样？你怎么发现？（结果错但看不出来；需要 Feldman 一类承诺来校验。）'],
      trap: '说“拿到一个分片能缩小秘密范围”，或者在普通整数上演示后就以为实现也这样写。真实实现必须模 q，系数用密码学安全随机数。', ref: ['m08-5', 'm00-3'] },
    { sub: '门限签名协议', q: '写出 Schnorr 协议“证明我知道私钥”的验证式，并演示随机数 r 重用时怎样算出私钥。', lv: '初', type: '手写代码',
      pts: ['承诺 t = g^r，挑战 c，回应 s = r + c·x mod q；验证 g^s = t · y^c mod p，其中 y = g^x 是公钥。', 'Fiat–Shamir：c = Hash(g, y, t, …)，哈希必须覆盖全部公开值，否则会出现 Frozen Heart 类伪造（2022 年由 Trail of Bits 披露）。', 'r 重用：同一个 r 回答两个挑战，s1 − s2 = (c1 − c2)·x，所以 x = (s1 − s2) / (c1 − c2) mod q。', '算一算（示例，教学用小参数 q = 11）：x = 7，r = 4，c1 = 3，c2 = 5。s1 = 25 mod 11 = 3，s2 = 39 mod 11 = 6。x = (3 − 6) × (3 − 5)⁻¹ = 8 × 9⁻¹ = 8 × 5 = 40 mod 11 = 7。', 'ECDSA 签名的随机数重用同样泄露私钥；单签实现用确定性随机数（RFC 6979）或成熟库，门限签名里对应的风险是预签名或随机数承诺被用了两次。'],
      fu: ['如果证明者能先看到挑战再选承诺，哪条性质被破坏？（可靠性：不知道私钥也能造出能通过验证的证明。）', '为什么交互式证明的“录像”不能说服第三方？'],
      trap: '以为 Fiat–Shamir 的哈希里放一部分数据就够了。漏掉公钥或承诺，攻击者就能先选回应再反推，伪造证明。', ref: ['m07-1', 'm00-3'] },
    { sub: '门限签名协议', q: '门限 ECDSA（MPC）比“用 Shamir 把私钥拆开存”强在哪？门限 ECDSA 难在哪？生产上要防什么风险？', lv: '高', type: '八股',
      pts: ['Shamir 拆分备份，签名时要把分片拼回完整私钥，那一刻单点风险就回来了。MPC 用 DKG 分布式生成，签名由协议完成，私钥任何时刻都不重组。', '难点：ECDSA 签名 s = k⁻¹ × (z + r × d) 里有 k⁻¹ × d 这样两个秘密的乘积，各方分片不能直接相乘，需要 MtA 子协议（Paillier 同态加密或不经意传输 OT）和零知识证明。常见协议有 GG18/GG20、CGGMP21（CMP）、DKLs；Schnorr/EdDSA 对私钥是线性的，用 FROST，简单得多。', '输出是标准签名，链上看是普通地址，多链通用。', '预签名（presignature）和消息无关，可以提前算好，拿到消息后一轮在线通信就能出签名；但每份预签名只能用一次，用两次等于 k 重复，直接泄露私钥。', '风险：实现漏洞（2023 年 BitForge、TSSHOCK）、预签名重用、运营中心化（分片都在一家手里，例如 2023 年 Multichain 事件）。'],
      fu: ['分片应该怎么部署？（分布在独立的信任域：不同云、不同机房、不同团队。）', '金库用多签还是 MPC？（金库常用多签，规则透明；高频多链出款常用 MPC。）', 'Paillier 方案和 OT 方案（DKLs）各有什么工程代价？（前者大数运算重、要做模数正确性证明；后者通信量大、轮次多。）'],
      trap: '说“MPC 协议有数学证明，所以不会有漏洞”。协议安全不等于库的实现安全，BitForge 就是实现省掉了一个证明。', ref: 'm08-5' },
    { sub: '门限签名协议', q: 'MPC 托管里，DKG 和密钥刷新（proactive refresh）分别解决什么问题？刷新怎么做到“分片全换、地址不变”？', lv: '高', type: '八股',
      pts: ['DKG 解决“生成时的单点”。如果一台机器先生成私钥再拆开分发，那台机器就见过完整私钥。DKG 让每个节点各出一个随机数和一个多项式，把多项式的点值私密发给其他节点并广播承诺；每个节点的分片 = 收到的点值之和；总私钥 = 各方随机数之和，没有任何一方知道。', '公钥不需要重组私钥：各方广播 aᵢ × G，相加就是总公钥，由它得出链上地址。承诺（Feldman VSS 一类）让收到点值的节点能校验发送方没有发不一致的数据。', '刷新解决“分片被逐个偷走”。t-of-n 下，攻击者只要累计偷到 t 个分片就能签名。刷新时各方共同生成一条截距为 0 的随机多项式，把它在自己点上的值加到分片上（加法分享下是一组和为 0 的随机数）。总私钥不变，公钥和地址不变，旧分片全部作废。', '算一算（示例）：2-of-3，周一分片 1 被偷，周二做了刷新，周三分片 2 被偷。两个分片属于不同纪元，拼不出私钥。攻击者必须在同一纪元内拿到 2 个分片。', '重分片（resharing）更一般：改 t、n，或撤换参与方（比如员工离职），地址同样不变、不用转移资金。工程上：定期刷新（例如每季度），人员变动时立即重分片，刷新后校验公钥不变，再销毁旧分片和旧备份。'],
      fu: ['刷新做到一半有节点掉线怎么办？（要么全体切到新纪元，要么全体留在旧纪元。确认所有节点都持有新分片、能签出正确签名后，才删除旧分片。）', '离线备份分片要不要跟着刷新？', '和链上多签比，撤换一个签名者的成本有什么不同？（多签要发链上交易换 owner；MPC 重分片在链下完成，地址不变。）'],
      trap: '以为刷新能补救已经发生的泄露。刷新只让新旧纪元的分片不能混用；如果攻击者已经在同一纪元里凑够 t 个分片，他可以在刷新前签名转走资金，这时只能立即转移资产。', ref: 'm08-5' },
    { sub: '门限签名协议', q: 'FROST 门限 Schnorr 签名里，每个签名者为什么要准备两个随机数（承诺对），还要算一个绑定因子？门限 Ed25519 为什么不能照搬 RFC 8032 的确定性随机数？', lv: '高', type: '八股',
      pts: ['FROST（RFC 9591，2024 年 6 月发布）分两轮：第一轮（可预处理）每人发布一对随机数承诺 (Dᵢ, Eᵢ) = (dᵢG, eᵢG)；第二轮拿到消息和全部承诺后，算绑定因子 ρᵢ = H(i, 消息, 承诺列表)，自己的随机数是 dᵢ + ρᵢeᵢ。', '为什么要第二个随机数和绑定因子：如果每人只用一个随机数、组合 R 不绑定消息和参与方集合，攻击者可以并发开很多签名会话，再挑选消息组合，用 ROS 一类攻击伪造签名。ρᵢ 把每个人的随机数和“这条消息 + 这组承诺”绑死。', '组合：R = Σ(Dᵢ + ρᵢEᵢ)，c = H(R, Y, m)，zᵢ = dᵢ + ρᵢeᵢ + λᵢ · sᵢ · c，z = Σzᵢ；输出 (R, z) 是标准 Schnorr / Ed25519 签名，标准验证器就能验。', '确定性随机数：RFC 8032 的 r = H(私钥前缀 ‖ 消息)，前缀由完整私钥派生。门限场景里没人持有完整私钥，也就算不出这个 r；硬要各方各自确定性生成，一旦某方被诱导用同一 r 签两条消息，就会泄露分片。所以 FROST 用随机数，并要求每对承诺只用一次。', '工程要求：承诺对生成后持久化并标记“已用”，崩溃恢复时宁可丢弃也不能重用；协调者要检查所有签名分片 zᵢ 的合法性（用 Yᵢ 和承诺验证），定位作恶方。'],
      fu: ['比特币 Taproot 用 FROST 时，公钥 y 坐标为奇数怎么办？（BIP340 用 x-only 公钥，要求偶数 y；奇数时各方把分片取负，签名时对 R 也做同样处理。）', '协调者（coordinator）作恶能做什么、不能做什么？（能让签名失败、能选择哪些人参与，不能偷分片或伪造签名。）'],
      trap: '说“Ed25519 本来就是确定性签名，门限版也用确定性随机数最安全”。门限场景里确定性随机数既算不出来，也不安全。', ref: ['m08-5', 'm06-2'] },
    /* ---------- 工程实现 ---------- */
    { sub: '工程实现', q: '交易所要给几百万用户分配充值地址，底层只有一把 MPC 门限密钥。MPC 下怎么做 HD 派生？为什么一般只能用非硬化派生？有什么风险？', lv: '中', type: '八股',
      pts: ['每个地址都跑一次 DKG 太贵（多轮通信、还要备份和刷新几百万份分片）。常见做法：一把门限主密钥 + 链码（chain code），按 BIP32 非硬化派生出子公钥。', '非硬化派生只需要父公钥和链码：tweak = HMAC-SHA512(链码, 父公钥 ‖ 索引) 的左半，子公钥 = 父公钥 + tweak·G。地址服务只拿扩展公钥（xpub）就能生成地址，完全不碰分片。', '签名时子私钥 = 父私钥 + tweak。Shamir 分享下各方都把 tweak 加到自己的分片上即可（拉格朗日系数之和为 1）；加法分享下只能由一方加。预签名如果和公钥绑定，也要用子公钥重新算。', '硬化派生要用父私钥算 HMAC，门限下需要在 MPC 里算 HMAC-SHA512，代价很高，生产上很少做。', '风险：非硬化派生下，“任意一个子私钥 + 父 xpub”就能反推父私钥，进而算出全部子私钥。所以子私钥永远不导出；xpub 也当敏感数据管理（泄露会暴露所有地址的关联关系）。'],
      fu: ['用户充值地址和业务金库用同一棵树合适吗？（不合适，常见做法是用不同的主密钥或不同的路径隔离，金库单独一把门限密钥。）', '为什么 Ed25519 不能直接套 BIP32？（SLIP-10 的 Ed25519 只有硬化派生；要非硬化需要 BIP32-Ed25519 一类变体。）'],
      trap: '以为“地址服务需要私钥才能生成地址”，或者给每个用户跑一次 DKG。前者把私钥放进了最不该放的地方，后者在运维上不可行。', ref: ['m08-2', 'm08-5', 'm08-10'] },
    { sub: '工程实现', q: '新上线的 MPC 签名器在测试网上：EVM 链大约一半交易被节点拒绝（invalid signature 或 sender 不对），比特币 Taproot 交易全部被拒。你怎么排查？', lv: '中', type: '场景排障',
      pts: ['先确认签名本身对不对：用门限公钥在本地对 (消息哈希, r, s) 做标准验签。验签通过但链上拒绝，问题在编码和格式；验签失败，问题在协议或分片。', '“一半失败”是很强的信号：EVM 要求 low-s（s ≤ n/2，EIP-2），MPC 输出的 s 没有规范化时约一半是 high-s；另一个可能是恢复 ID（v / yParity）计算错，导致恢复出的发送方地址不对。修法：s > n/2 时取 n − s，并同步翻转 yParity。', '查签的到底是什么：EIP-1559 交易的签名哈希是 keccak256(0x02 ‖ rlp(字段))，漏了类型前缀、chainId 或字段顺序错都会让 sender 变成一个随机地址。用同一笔交易在 go-ethereum 或 ethers 里单签一遍，对比签名哈希。', 'Taproot 全部失败：BIP340 用 32 字节 x-only 公钥、要求公钥和 R 的 y 为偶数，消息是 BIP341 的 sighash；还要应用 Taproot tweak（内部公钥 + H(公钥 ‖ 脚本树根)·G）。MPC 侧忘了 tweak 或没做奇偶取负，签名必然无效。', '加门禁：每条链一组官方测试向量 + “门限签名 vs 单签参考实现”的差分测试，CI 里随机消息跑上千次，覆盖 high-s 和奇数 y 两种情况。'],
      fu: ['用 AWS KMS 的 secp256k1 密钥签名时为什么也会遇到同样的问题？（KMS 返回 DER 编码，不规范化 s，也不给 v，要自己转换并尝试恢复公钥来确定 v。）', '为什么不能靠“失败就重签一次”绕过？'],
      trap: '看到“一半失败”就怀疑 MPC 协议有随机性 bug，去改协议代码。先用标准验签把“签名错”和“编码错”分开，大部分问题出在 low-s、v 和签名哈希上。', ref: ['m08-3', 'm06-2', 'm08-5'] },
    { sub: '工程实现', q: '生产告警：MPC 签名 P99 从约 300 毫秒涨到 4 秒，部分签名会话超时，提币队列在堆积。三个节点分别在两家云和自建机房。你怎么定位、怎么修？', lv: '中', type: '场景排障',
      pts: ['先止血：确认是否有失败重试在不断开新会话（重试风暴会放大负载），必要时对非紧急的归集类签名限流，保证用户提币优先。', '按轮次拆耗时：签名协议是多轮的，每轮都要等最慢的节点。看每个节点每一轮的收发时间，定位是某个节点计算慢、某条链路网络慢，还是协调者排队。', '查预签名池：门限 ECDSA 平时用离线算好的预签名，在线只需一轮。池子被耗尽（流量突增或补充任务挂了）时，每笔都要现算 MtA 和零知识证明，耗时会上一个数量级。监控池水位并设低水位告警。', '查计算与环境：Paillier 大数运算吃 CPU；节点跑在 enclave 里时，vsock 代理、内存上限、CPU 配额都可能成为瓶颈；证书或 mTLS 握手失败会触发重连。', '修完复盘：预签名池容量按峰值签名速率 × 补充周期规划；会话设硬超时，超时后整组丢弃（预签名标记作废，不重用）；加每轮耗时和池水位的看板。'],
      fu: ['会话超时后，已经用掉的预签名能不能留给下一笔用？（不能。只要它可能已经和某条消息结合过，就必须作废。）', '一个节点长期慢，能不能先把它踢出、用剩下两个签？（2-of-3 可以，但要确认剩下的组合是否符合审批规则，并尽快恢复第三个节点。）'],
      trap: '一上来就加机器或调大超时。多轮协议的延迟由最慢节点和轮次决定，加机器解决不了；调大超时只会让堆积更严重。', ref: ['m08-5', 'm08-9'] },
    { sub: '工程实现', q: '你接手一个基于开源 tss-lib 分支改出来的 MPC 签名服务，老板问“能不能上生产”。你从协议实现层面怎么评估？', lv: '高', type: '八股',
      pts: ['对版本：查分支是否包含 2023 年 BitForge（GG18/GG20 缺 Paillier 模数证明，CVE-2023-33241）和 TSSHOCK（证明参数不足）的修复，以及上游之后的所有安全公告。', '对协议：列出协议要求的每一个零知识证明（Paillier 模数是 Blum 整数、无小因子、范围证明、离散对数证明），逐个确认实现里“生成了、发送了、对方校验了、校验失败会中止并记录是谁”。最常见的问题是证明算了但没验。', '对会话：每条消息绑定会话 ID、参与方集合和轮次，防止把 A 会话的消息重放到 B 会话；Fiat–Shamir 哈希覆盖全部公开值；预签名一次性使用并持久化标记。', '对工程：随机数只用操作系统 CSPRNG；秘密数据用完清零、不进日志和错误信息；大数运算尽量常数时间；序列化格式有长度和范围检查。', '对测试：用官方测试向量；写模拟恶意参与方的测试（发错证明、发不一致的点值、重放消息），断言对方能中止并识别作恶方；对消息解析做模糊测试。最后安排第三方密码学审计。'],
      fu: ['“可识别中止”（identifiable abort）为什么在托管里很重要？（不知道谁作恶，就只能整体停机，攻击者可以一直拖垮签名。）', '开源库的审计报告能不能直接当成你这个分支的审计？'],
      trap: '只看“库很有名、有审计报告”就说能上。你用的是改过的分支，审计覆盖不到你的改动和你的部署方式。', ref: ['m08-5', 'm07-1'] },
    /* ---------- 托管架构 ---------- */
    { sub: '托管架构', q: '托管私钥可以放在 HSM、MPC 或 TEE 里。三者各自信任什么、各怕什么？生产上怎么组合？', lv: '中', type: '八股',
      pts: ['HSM：信任厂商硬件和认证（如 FIPS 140-3）。私钥在设备内生成、不可导出，签名在设备内完成。怕的是“调用权限”：攻击者拿到能调用 HSM 的服务器或凭据，就能让它签任何东西。设备本身是单点，要靠集群和备份；换密钥要转移资金。', 'MPC：信任“不会有 t 个参与方同时被攻破或合谋”。私钥从不完整出现，分片可以刷新、地址不变。怕实现漏洞（2023 年的 BitForge、TSSHOCK 都是库的实现问题），也怕信任域不独立：几个节点跑同一份代码、由同一个运维账号管理，就等于一个节点。', 'TEE：信任芯片厂商和物理安全。计算时数据在隔离区里以明文存在，靠远程证明确认里面运行的是哪份代码。怕侧信道和物理攻击：2025 年的 TEE.Fail、WireTap 用不到 1,000 美元的内存插桩设备提取了 SGX 的证明密钥。所以 TEE 只当第二道防线。', '常见组合：用 MPC 打底，把分片放进不同的信任域。例如一个节点跑在云上的 TEE 里、分片加密存 KMS，KMS 的密钥策略只允许特定镜像度量值（PCR）的 enclave 解密；一个节点在自建机房、分片由 HSM 封装；一个在审批人手机的安全区里。门限组合本身就是审批规则：自动提币走 A + B，大额走 A + C。冷钱包用离线 HSM 或硬件钱包多签。', '不管用哪种，签名前都要有独立的策略引擎（白名单、限额、审批）和审计日志。密钥保护只回答“私钥会不会被偷”，不回答“这笔该不该签”。'],
      fu: ['TEE 的远程证明能证明什么、不能证明什么？（能证明是真硬件在运行某个度量值的代码；代码不开源或构建不可复现时，说明不了它在做什么。）', '客户或监管要求 FIPS 认证的硬件保护密钥时，MPC 方案怎么应对？'],
      trap: '以为“放进 HSM 或 TEE 就安全了”。它们保护私钥不被导出，挡不住攻破了调用方的人让它签一笔恶意交易。真正的防线在签名之前的策略和审批。', ref: ['m08-5', 'm07-6', 'm08-9'] },
    { sub: '托管架构', q: '设计一个基于 2-of-3 MPC 的企业签名服务（热钱包自动出款和大额人工审批共用）。重点讲：签名请求从哪来、每个分片节点在签之前验什么、怎么防止被攻破的业务服务器让它乱签。', lv: '高', type: '系统设计',
      pts: ['边界：签名服务是信任级别最高的模块，独立集群、独立网络、独立审计。接口只接收结构化交易意图（链、资产、目标地址、金额、nonce）加审批凭证，由节点自己构造签名哈希，不接受任意哈希。', '每个分片节点内都跑一份策略引擎，独立校验：审批人签名（审批人的密钥在硬件或手机安全区里）、白名单与冷却期、单笔和日累计限额、频率。只要一个节点拒绝，门限就凑不齐。业务服务器被攻破、伪造了“已批准”状态，也签不出来。', '门限组合映射审批规则：自动出款 = 云节点 A + 机房节点 B，B 的策略只放行“目标是白名单、金额在限额内”；大额必须有审批人手机节点 C 参与，C 在手机上展示解码后的交易意图让人确认，防盲签。', '一致性：签名前锁定 nonce，拒绝对同一个 nonce 签出第二笔内容不同的交易（加速替换要走审批）；每次签名写只追加的 sign_log，含会话 ID、参与节点、策略版本。', '运维：签名 QPS、拒签原因、预签名池水位、节点在线状态都要告警；策略配置本身是多人审批的签名对象，节点只加载带足够审批签名的策略版本。'],
      fu: ['“自动上调到温钱包”的目标地址应该放在哪里？（写死在节点的策略里，修改要走策略审批，不能靠业务侧可改的配置。）', '签名服务挂了，提币怎么降级？', '审批人的手机丢了怎么办？（吊销该设备、重分片把 C 的分片换到新设备；期间大额只能走备用审批组合。）'],
      trap: '认为“前面的风控审批过了，签名服务放在内网，就可以无条件签名”，或者只在协调者一处做策略校验。内网不等于可信，协调者被攻破时每个分片节点必须自己能拒绝。', ref: ['m08-9', 'm08-5', 'm08-10'] },
    { sub: '托管架构', q: '设计一把机构 MPC 门限密钥的全生命周期：生成、备份、恢复、刷新、重分片、销毁。重点说清每一步谁参与、怎么证明做对了、出了意外怎么办。', lv: '高', type: '系统设计',
      pts: ['生成：DKG 仪式有书面脚本和见证人；节点镜像可复现构建并记录度量值；生成后立即用门限公钥签一笔测试消息，并在测试网上从该地址转出一笔小额，证明“能签、地址对”。', '备份：每个分片单独加密备份（用该分片持有方之外的密钥，如离线 HSM 或分段纸质备份），存放在不同地理位置；备份清单写明谁能取、需要几个人同时在场。备份也是分片，刷新后旧备份必须作废重做。', '恢复：定期演练（例如每季度）从备份恢复到一台全新节点，验证恢复后的公钥一致、能参与签出测试签名；演练结果写进记录。没有演练过的备份等于没有备份。', '刷新与重分片：定期刷新；人员离职、节点疑似被入侵时立即重分片。两阶段切换：全体拿到新分片并完成测试签名后才删除旧分片；任何一方失败就整体留在旧纪元重试。', '销毁与应急：退役节点要确认分片和全部备份被销毁并留证；判断同一纪元里已有 t 个分片可能泄露时，刷新已经来不及，唯一的办法是用新密钥生成新地址并立即转移资金。'],
      fu: ['一个云区域整体宕机，同时另一节点的分片存储损坏，2-of-3 还能签吗？（只剩一个可用分片，不能签；只能从备份恢复一个节点后再签。所以备份恢复的耗时就是你的 RTO。）', '审计方要求证明“没有任何人见过完整私钥”，你拿什么证明？'],
      trap: '只讲 DKG 和刷新的数学，不讲备份恢复和演练；或者把所有分片的备份放在同一个保险柜。现实里丢钱和锁死资金多半发生在运维环节，不在协议里。', ref: ['m08-10', 'm08-5', 'm02-12'] },
  ],
  en: [
    { q: 'Why is threshold ECDSA better than just splitting a private key with Shamir, and what makes it hard?', zh: '门限 ECDSA（MPC）比“用 Shamir 把私钥拆开存”强在哪？门限 ECDSA 难在哪？生产上要防什么风险？',
      pts: ['With Shamir you must rebuild the full key to sign, so the single point of failure comes back; with MPC, DKG creates the key and it is never reconstructed.', 'The hard part is that the ECDSA s value multiplies two secrets, k inverse and d, so you need an MtA sub-protocol with Paillier or OT plus zero-knowledge proofs.', 'Schnorr and EdDSA are linear in the key, so FROST is much simpler; the output is still a standard signature on a normal address.', 'Presignatures can be computed ahead of time, but each one is single use, because reusing one is the same as reusing k and leaks the key.', 'Real risks are implementation bugs like BitForge and TSSHOCK, presignature reuse, and all shares sitting with one operator.'],
      fu: 'How should the key shares be deployed across trust domains?' },
    { q: 'A new MPC signer on testnet gets about half of its EVM transactions rejected, and every Taproot transaction fails. How do you debug it?', zh: '新上线的 MPC 签名器在测试网上：EVM 链大约一半交易被节点拒绝（invalid signature 或 sender 不对），比特币 Taproot 交易全部被拒。你怎么排查？',
      pts: ['First verify the signature locally against the threshold public key; if it verifies, the bug is in encoding, not in the protocol.', 'Half failing is a strong hint of high-s: EVM requires low-s, so if s is above n over 2, use n minus s and flip yParity.', 'Also check the signing hash: for EIP-1559 it is keccak256 of 0x02 plus the RLP fields, so compare it with a single-key reference like ethers.', 'For Taproot, BIP340 needs x-only keys with even y, the BIP341 sighash, and the Taproot tweak; missing the tweak makes every signature invalid.', 'Then add official test vectors per chain and a differential test against a single-key signer in CI, covering high-s and odd-y cases.'],
      fu: 'Why do you hit the same problem when signing with an AWS KMS secp256k1 key?' },
    { q: 'Design a 2-of-3 MPC signing service for an exchange that handles both automated hot-wallet payouts and large manual approvals.', zh: '设计一个基于 2-of-3 MPC 的企业签名服务（热钱包自动出款和大额人工审批共用）。重点讲：签名请求从哪来、每个分片节点在签之前验什么、怎么防止被攻破的业务服务器让它乱签。',
      pts: ['Treat signing as the most trusted component: separate cluster and network, and accept only a structured intent plus approvals, never a raw hash.', 'Every share node runs its own policy engine and checks approver signatures, allowlists, cooldowns and limits, so one refusal blocks the signature.', 'Map approval rules to share combinations: auto payouts use nodes A and B within limits, while large ones need the approver’s phone node C to confirm the decoded intent.', 'Lock the nonce before signing, refuse a second different tx for the same nonce, and write every session to an append-only sign log.', 'Policies themselves are signed by multiple approvers, and you alert on reject reasons, presignature pool level and node health.'],
      fu: 'An approver loses their phone. What do you do with their key share?' }
  ],
  hands: [
    { t: '实现：2-of-3 DKG + Feldman 校验 + 主动刷新（验证“分片全换、公钥不变”）', time: '60 分钟（take-home 常见）',
      prompt: '<p>用 Go（或 Rust）实现一个教学版的门限密钥管理流程，曲线用 P-256 即可（生产上换成 secp256k1 或 Ed25519 的成熟库）。要求：</p><ul><li><strong>DKG</strong>：3 个参与方各自生成次数为 1 的随机多项式，把点值私密发给每个人，并广播 Feldman 承诺 Cⱼ = aⱼ·G。每个人校验收到的点值，分片 = 收到的点值之和；总公钥 = 各方常数项承诺之和。</li><li><strong>校验</strong>：任意 2 个分片在“公钥层面”验证：Σ λᵢ·sᵢ·G 等于总公钥。全程不重组私钥。</li><li><strong>刷新</strong>：各方再发一条常数项为 0 的多项式，加到分片上。验证：分片全变、公钥不变；旧分片 1 + 新分片 2 拼不出公钥。</li><li><strong>作恶检测</strong>：发给某人的点值被篡改时，校验必须失败。</li></ul><p>面试官会看：随机数来源、校验失败时的处理、刷新时怎么保证对方真的发了“常数项为 0”的多项式。</p>',
      ans: () => `<p>思路：分片都是模曲线阶 q 的标量。承诺把多项式系数“锁”在曲线点上，接收方不用知道系数也能检查 f(i)·G 是否等于 Σ Cⱼ·iʲ。刷新时接收方直接忽略 C₀，只用 j ≥ 1 的承诺去校验，就等于强制要求发送方的常数项为 0；常数项不为 0 的多项式过不了校验。</p>${code('go', `
package main

import (
	"crypto/elliptic"
	"crypto/rand"
	"fmt"
	"math/big"
)

// 教学用：P-256 曲线，阶为 q。分片、系数都是模 q 的标量。
var (
	curve = elliptic.P256()
	q     = curve.Params().N
)

type Point struct{ X, Y *big.Int }

func mulG(k *big.Int) Point {
	x, y := curve.ScalarBaseMult(new(big.Int).Mod(k, q).Bytes())
	return Point{x, y}
}
func (p Point) add(o Point) Point { x, y := curve.Add(p.X, p.Y, o.X, o.Y); return Point{x, y} }
func (p Point) mul(k *big.Int) Point {
	x, y := curve.ScalarMult(p.X, p.Y, new(big.Int).Mod(k, q).Bytes())
	return Point{x, y}
}
func (p Point) eq(o Point) bool { return p.X.Cmp(o.X) == 0 && p.Y.Cmp(o.Y) == 0 }

func randScalar() *big.Int {
	for {
		k, err := rand.Int(rand.Reader, q) // 必须用 crypto/rand
		if err != nil {
			panic(err)
		}
		if k.Sign() != 0 {
			return k
		}
	}
}

// t-of-n：次数为 t-1 的随机多项式；zero=true 时常数项为 0（刷新用）
type Dealing struct {
	coef    []*big.Int // 只有发起方自己知道
	Commits []Point    // Feldman 承诺 C_j = a_j·G，广播给所有人
}

func newDealing(t int, zero bool) Dealing {
	d := Dealing{}
	for j := 0; j < t; j++ {
		a := randScalar()
		if j == 0 && zero {
			a = big.NewInt(0)
		}
		d.coef = append(d.coef, a)
		if !(j == 0 && zero) {
			d.Commits = append(d.Commits, mulG(a))
		} else {
			d.Commits = append(d.Commits, Point{}) // 0·G 是无穷远点，单独处理
		}
	}
	return d
}

// f(i)，私密发给参与方 i
func (d Dealing) eval(i int64) *big.Int {
	x, acc, pow := big.NewInt(i), big.NewInt(0), big.NewInt(1)
	for _, a := range d.coef {
		acc.Add(acc, new(big.Int).Mul(a, pow))
		pow.Mul(pow, x).Mod(pow, q)
	}
	return acc.Mod(acc, q)
}

// 接收方校验：v·G == Σ C_j · i^j。刷新时跳过 C_0，等于强制常数项为 0
func verify(commits []Point, i int64, v *big.Int, zero bool) bool {
	x, pow := big.NewInt(i), big.NewInt(1)
	var acc *Point
	for j, c := range commits {
		if !(j == 0 && zero) {
			term := c.mul(pow)
			if acc == nil {
				acc = &term
			} else {
				s := acc.add(term)
				acc = &s
			}
		}
		pow = new(big.Int).Mod(new(big.Int).Mul(pow, x), q)
	}
	if v.Sign() == 0 {
		return false // 教学代码不处理 0 分片
	}
	return mulG(v).eq(*acc)
}

// 拉格朗日系数 λ_i(0)，ids 是参与签名或恢复的参与方编号
func lagrange(i int64, ids []int64) *big.Int {
	num, den := big.NewInt(1), big.NewInt(1)
	for _, j := range ids {
		if j == i {
			continue
		}
		num.Mul(num, big.NewInt(-j)).Mod(num, q)
		den.Mul(den, big.NewInt(i-j)).Mod(den, q)
	}
	return num.Mul(num, new(big.Int).ModInverse(den, q)).Mod(num, q)
}

// 只为测试：用 t 个分片在“公钥层面”验证，不在任何地方重组私钥
func pubFromShares(ids []int64, shares map[int64]*big.Int) Point {
	var acc *Point
	for _, i := range ids {
		p := mulG(new(big.Int).Mul(lagrange(i, ids), shares[i]))
		if acc == nil {
			acc = &p
		} else {
			s := acc.add(p)
			acc = &s
		}
	}
	return *acc
}

// 一轮 DKG 或刷新：每个参与方各发一份 dealing，分片 = 收到的点值之和
func round(t int, ids []int64, zero bool) (map[int64]*big.Int, []Dealing) {
	ds := make([]Dealing, len(ids))
	for k := range ids {
		ds[k] = newDealing(t, zero)
	}
	out := map[int64]*big.Int{}
	for _, i := range ids {
		sum := big.NewInt(0)
		for _, d := range ds {
			v := d.eval(i)
			if !verify(d.Commits, i, v, zero) {
				panic(fmt.Sprintf("party %d: bad share, abort and blame dealer", i))
			}
			sum.Add(sum, v)
		}
		out[i] = sum.Mod(sum, q)
	}
	return out, ds
}

func main() {
	t, ids := 2, []int64{1, 2, 3}

	// 1. DKG：总公钥 = 各方常数项承诺之和，没人知道总私钥
	s0, ds := round(t, ids, false)
	pk := ds[0].Commits[0].add(ds[1].Commits[0]).add(ds[2].Commits[0])
	fmt.Println("DKG: {1,2} -> pk ok:", pubFromShares([]int64{1, 2}, s0).eq(pk))
	fmt.Println("DKG: {2,3} -> pk ok:", pubFromShares([]int64{2, 3}, s0).eq(pk))

	// 2. 刷新：每方发一条常数项为 0 的多项式，加到分片上
	delta, _ := round(t, ids, true)
	s1 := map[int64]*big.Int{}
	for _, i := range ids {
		s1[i] = new(big.Int).Mod(new(big.Int).Add(s0[i], delta[i]), q)
	}
	fmt.Println("refresh: shares changed:", s1[1].Cmp(s0[1]) != 0 && s1[2].Cmp(s0[2]) != 0)
	fmt.Println("refresh: {1,3} -> same pk:", pubFromShares([]int64{1, 3}, s1).eq(pk))

	// 3. 跨纪元：旧分片 1 + 新分片 2 拼不出私钥
	mixed := map[int64]*big.Int{1: s0[1], 2: s1[2]}
	fmt.Println("old#1 + new#2 -> pk ok:", pubFromShares([]int64{1, 2}, mixed).eq(pk))

	// 4. 作恶的发起方：发给 3 号的点值被篡改，校验失败
	bad := newDealing(t, false)
	v := bad.eval(3)
	v.Add(v, big.NewInt(1))
	fmt.Println("tampered share accepted:", verify(bad.Commits, 3, v, false))
}
`)}<p>运行输出（本机 Go 1.27 实测）：</p>${code('bash', `
DKG: {1,2} -> pk ok: true
DKG: {2,3} -> pk ok: true
refresh: shares changed: true
refresh: {1,3} -> same pk: true
old#1 + new#2 -> pk ok: false
tampered share accepted: false
`)}<p>为什么刷新后公钥不变：每个人的新分片 = 旧分片 + Σ δⱼ(i)，而所有 δⱼ 的常数项都是 0，所以插值到 0 点时多出来的部分为 0。为什么跨纪元拼不出来：旧分片 1 和新分片 2 不在同一条多项式上，插值得到的是一个随机数。</p><p>还缺什么（面试时主动说出来加分）：真实 DKG 要处理“某个发送方对不同人发不一致的承诺”，需要可靠广播（各方确认收到同一份承诺）和投诉轮；Feldman 承诺会暴露 aⱼ·G，严格的协议用 Pedersen DKG 一类方案避免偏置公钥；点值要走加密信道；秘密用完要清零；<code>math/big</code> 不是常数时间，生产上要用专门的标量库；这里在 <code>pubFromShares</code> 里只是为了测试才把 λᵢ·sᵢ·G 放在一处计算，真实签名时每方只算自己那一份。</p>`,
      rubric: ['正确性：DKG 后任意 2 个分片都对应同一个公钥；刷新后分片全变、公钥不变；跨纪元组合失败。', '校验：Feldman 校验写对（v·G 与 Σ Cⱼ·iʲ 比较），并说出“刷新时忽略 C₀ 就强制了常数项为 0”。', '安全细节：随机数来自 crypto/rand；校验失败中止并指认发送方；全程不在任何地方重组私钥。', '工程意识：能说出可靠广播、加密信道、Pedersen DKG、常数时间、秘密清零这些“教学版缺什么”。'] },
  ],
  proj: {
    best: [
      ['门限签名小库：DKG + 刷新 + 2-of-3 门限 Schnorr（FROST 简化版），附测试向量和恶意方测试', '你能把论文落成可测试的代码，理解分片、承诺、随机数和会话绑定', ['m08-5', 'm07-1']],
      ['给 <a href="#m15-1">M15.1</a> 托管钱包换上门限签名器，每个节点内置策略校验', '你知道 MPC 在整条提币链路里的位置：签什么、谁批准、被攻破时怎么拒签', ['m15-1', 'm08-9', 'm08-10']],
      ['多链签名适配：同一门限公钥签 EVM、Taproot、Solana 测试网交易，附差分测试', '你踩过 low-s、v、x-only、tweak 这些真实工程坑', ['m08-3', 'm06-2']],
      ['密钥全生命周期设计文档 + 一次备份恢复演练记录', '你懂运维和合规，而不仅是数学', ['m08-10', 'm02-12']],
    ],
    resume: '<ul><li>用 Rust 实现 2-of-3 门限 Schnorr（参照 RFC 9591 FROST）与 Feldman DKG、主动刷新；覆盖 RFC 测试向量，另写 12 个恶意参与方用例（篡改点值、重放承诺、重用随机数），均能中止并指认作恶方；对消息解析做了模糊测试（数字以你自己的实测为准）。</li><li>为托管钱包 Demo 设计 MPC 签名服务：节点内独立校验审批签名、白名单与限额；修复门限签名在 EVM 上约 50% 被拒的问题（s 未规范化为 low-s、yParity 未同步翻转），并加入单签参考实现的差分测试。</li></ul>',
    avoid: [
      '简历写“精通 MPC”，作品却只是调用了某个 SDK 的 <code>sign()</code> 接口。',
      '把“用 Shamir 拆私钥备份、签名时重组”的方案当成 MPC 钱包写进作品。',
      '自己发明协议或自己写大数和随机数，还没有任何测试向量和审计意识。',
      '作品只讲数学，没有策略校验、备份恢复和威胁模型，工程岗面试官会认为你不懂托管。',
    ]
  },
  mock: { scene: '技术二面 · 75 分钟 · 托管钱包密钥组（协议深挖 + 系统设计）', turns: [
    ['面', '你简历写了 MPC 钱包。先说说，你们的私钥是怎么生成的？'],
    ['差', '服务器生成一把私钥，然后用 Shamir 拆成 3 份，分别存到 3 台机器上，签名的时候拿 2 份拼起来。', '这是秘密分享备份，不是 MPC。生成时那台服务器见过完整私钥，签名时又重组一次，单点风险两次出现。面试官会直接判定不懂核心概念。'],
    ['好', '用 DKG：3 个节点各自出一个随机多项式，点值私密发给对方，广播 Feldman 承诺，各自校验后把收到的点值相加作为分片。总公钥是各方常数项承诺之和，地址由它算出。私钥从头到尾没有在任何地方出现，签名也是协议直接出标准签名。', '一句话区分了 DKG 和“拆开备份”，并带出承诺校验和公钥的来源。'],
    ['面', '那为什么 ECDSA 的门限签名比 Schnorr 麻烦？'],
    ['好', 'Schnorr 的 s = k + c·x 对私钥是线性的，各方算自己的部分再相加就行。ECDSA 的 s = k⁻¹(z + r·d) 里有 k⁻¹ 和 d 的乘积，两个都是分享的秘密，必须用 MtA 把乘法分享转成加法分享，常用 Paillier 或 OT，还要配一堆零知识证明防止有人作弊。BitForge 就是有实现省掉了 Paillier 模数的证明，恶意方能从签名里抽出别人的分片。', '公式、子协议、真实漏洞三层都到位。'],
    ['面', '你们用预签名吗？节点签到一半崩溃了，那份预签名怎么处理？'],
    ['差', '重启后把这份预签名接着用，不然浪费了。', '预签名只能用一次。崩溃前它可能已经和某条消息结合过，再用于另一条消息就等于 k 重复，私钥可直接解出。这是会直接丢钱的答案。'],
    ['好', '作废。预签名生成后持久化，被领取时先原子地标记为“已用”再进入在线阶段；崩溃后凡是标记过的一律丢弃，宁可浪费也不重用。数据库对预签名 ID 加唯一约束，重复领取直接告警。', '先给结论，再给落地手段（先标记后使用、唯一约束、告警）。'],
    ['面', '好，换个方向。假设攻击者完全控制了你们的提币业务服务器，它有权调用签名服务。他能把热钱包转空吗？'],
    ['好', '我们的设计让他不能。签名接口只收结构化的交易意图和审批凭证，哈希由节点自己构造。每个分片节点里都有一份策略引擎，独立校验审批人签名、白名单、限额和频率。业务服务器只能伪造“已批准”这个状态，伪造不了审批人的签名；目标地址不在白名单里，任何一个节点拒绝，2-of-3 就凑不齐。剩余风险是白名单内、限额内的小额被反复提，所以还有日累计限额和频率熔断。', '没有说“绝对安全”，给出了机制和剩余风险，并用限额给损失设上限。'],
    ['面', '如果他攻破的是你说的协调者呢？'],
    ['好', '协调者只转发消息、组装结果，不持有分片。它能让签名失败、能挑选哪两个节点参与，但签不出节点策略不允许的交易。所以策略必须放在每个节点里，而不是协调者里。', '指出了协调者的能力边界，回答干净。'],
    ['面', '最后一个问题：员工离职，他是节点 C 的审批人，你们怎么处理？'],
    ['差', '换一个新地址，把钱转过去。', '可以但代价大：要动链上资金、通知所有对手方更新地址。没说出 MPC 的核心优势：重分片。'],
    ['好', '先吊销他的审批设备，然后做一次重分片：新审批人的设备加入，旧分片作废，公钥和地址不变。两阶段切换，确认新组合能签出测试签名后再删旧分片，同时作废旧备份并重做。如果怀疑他在离职前已经凑到了同一纪元的 2 个分片，那刷新来不及，只能立即转移资金。', '重分片 + 两阶段 + 备份 + 例外情况，四点都有。'],
  ] },
  ask: [
    '你们用的是自研协议实现，还是基于开源库（tss-lib、cb-mpc 等）或供应商？用的是哪个协议？——判断你入职后是写协议核心还是做集成。',
    '分片节点分布在哪些信任域？运维权限是怎么隔离的？——看“没有单点”是否真的落地。',
    '最近一次备份恢复演练和密钥刷新是什么时候？——看生命周期管理是不是只写在文档里。',
    '协议实现最近一次第三方审计是什么时候、哪家做的？审计发现怎么跟进？——看团队的安全文化。',
    '这个岗位要不要值班？签名服务出事时谁拍板暂停出款？——了解职责边界。',
    '团队接下来最想做的是什么：新曲线、新链、后量子、还是性能？——了解你的第一个项目。',
  ],
  red: [
    '所谓“MPC 钱包”其实是服务器生成私钥再拆开存，团队还认为这样没问题：岗位技术含量低，出事时你背锅。',
    '所有分片节点都在同一个云账号下、由同一个人管理，还拒绝讨论改进：这是 Multichain 式的风险。',
    '“面试作业”要求你实现一个完整的生产级签名服务，工作量以周计：可能在白嫖开发。',
    '要求你在自己的电脑上运行对方提供的程序或“测试项目”，或者让你连接钱包签名：典型求职诈骗手法，常用于植入木马盗币。',
    '无法说明公司主体、托管牌照或审计情况，却要求你接触客户资产的密钥。',
  ],
  check: [
    '能用两个 Shamir 分片手算出秘密，并说明一个分片为什么不泄露信息。',
    '能讲清 DKG 的流程、Feldman 承诺的作用，以及总公钥怎么算出来。',
    '能说明刷新为什么“分片全换、地址不变”，以及它不能补救什么。',
    '能写出 ECDSA 的签名式，指出 k⁻¹·d 为什么让门限化变难，说出 MtA 和预签名一次性使用。',
    '能说出 FROST 每人两个随机数和绑定因子的作用，以及门限 Ed25519 为什么不用确定性随机数。',
    '能说清 MPC 下非硬化 HD 派生怎么做、硬化派生为什么难、子私钥为什么不能导出。',
    '能列出至少 3 个“门限签名验签通过但链上被拒”的原因（low-s、v、签名哈希、Taproot tweak）。',
    '能画出 2-of-3 节点的信任域部署，说出每个节点签之前验什么。',
    '能讲完一把密钥从生成到销毁的完整流程，包括备份恢复演练。',
    '能在 60 分钟内写完本篇实操题并解释每一步校验。',
  ],
  sources: [
    ['RedotPay：Rust Cryptography Engineer（MPC/TSS，香港，已关闭）', 'https://jobs.accel.com/companies/redotpay-2/jobs/91525530-rust-cryptography-engineer'],
    ['Copper：Senior Cryptography Engineer（伦敦，已关闭）', 'https://jobs.dawncapital.com/companies/copper-2-99dce678-1341-4f2c-bd75-bfeae6af3000/jobs/36692412-senior-cryptography-engineer'],
    ['Fordefi：Backend Security Engineer（MPC 钱包密钥管理）', 'https://web.fordefi.com/careers/backend-security-engineer'],
    ['Zama：Software Engineer, MPC（含公开面试流程，已关闭）', 'https://www.welcometothejungle.com/en/companies/zama/jobs/software-engineer-zama-protocol_paris_ZAMA_omW3YkL'],
    ['Glassdoor：Fireblocks 面试评价（工程岗，非密码学岗）', 'https://www.glassdoor.co.in/Interview/Fireblocks-Senior-Software-Engineer-Interview-Questions-EI_IE3531358.0,10_KO11,35.htm'],
    ['Coinbase：Introducing Coinbase’s Open Source MPC Cryptography Library（cb-mpc）', 'https://www.coinbase.com/blog/introducing-coinbases-open-source-mpc-cryptography-library'],
    ['NIST IR 8214C：First Call for Multi-Party Threshold Schemes（2026 年 1 月定稿）', 'https://csrc.nist.gov/news/2026/nist-and-multi-party-threshold-schemes'],
    ['RFC 9591：FROST 门限 Schnorr 签名', 'https://www.rfc-editor.org/rfc/rfc9591'],
  ]
});
})();
