/* ---------- M24 公链与基础设施（2/4）：M24.2 ZK 与密码学工程师 ---------- */
(() => {
CUR = 'm24-2';
roleGuide({ id: 'm24-2', role: 'ZK 与密码学工程师', nav: 'ZK 与密码学工程师', title: 'M24.2 ZK 与密码学工程师：面试指导', desc: '讲清证明系统和承诺方案的取舍、写出约束充分的电路并估算成本、用 Rust 实现 NTT、排查证明器性能和链上验证失败；12 道高频题',
  jd: [
    ['Rust 为主（部分团队用 C++、Go 或 CUDA），能写生产级的高性能代码', '现场写有限域运算、NTT 或多项式运算；追问所有权、并行（rayon）、<code>unsafe</code> 和性能剖析', '本篇实操题 1 的 NTT 实现 + 随机对拍测试 + 一份 criterion 基准报告'],
    ['深入理解 SNARK、多项式承诺（KZG、FRI）和查找参数（lookup）', '问 Groth16、PLONK、STARK 的取舍，KZG 和 FRI 的信任假设，lookup 为什么能省约束', '能在白板上推一遍 KZG 打开和 FRI 折叠；把 <a href="#m07-2">M07.2</a> 读透'],
    ['设计和实现 ZK 电路，或维护电路工具（Circom、Noir、Halo2、gnark）', '手写一个小电路并估算约束数；问每个提示信号是怎么被约束绑死的、负面测试怎么写', '<a href="#m07-7">M07.7</a> 的成员证明，附约束数统计和“篡改见证必须失败”的测试'],
    ['有 zkVM 或证明系统开发经验，熟悉 STARK / FRI（Succinct、Axiom 这类 zkVM 团队）', '问 zkVM 怎么证明 RISC-V 程序的执行、分片与递归、预编译（precompile）；让你讲一个 zkVM 的架构', '跑通 SP1 或 RISC Zero 的示例，读懂它的证明流水线，写一页架构笔记（<a href="#m07-4">M07.4</a>）'],
    ['在 CPU、GPU 或 FPGA 上优化计算；GPU 证明器岗要求 CUDA 和 Nsight 一类剖析工具', '问 MSM、NTT 怎么并行，显存带宽，证明器的时间都花在哪', '给自己的 NTT 加多线程版本，测加速比，并能讲清为什么达不到线性加速'],
    ['熟悉有限域、多项式、哈希函数和纠错码', '问为什么用 BabyBear、M31 这类小域，挑战为什么要从扩域取，Reed–Solomon 编码在 FRI 里起什么作用', '能讲清 NTT、低度扩展（LDE）和 Reed–Solomon 编码的关系'],
    ['数学、密码学或计算机硕博优先；有论文或开源 ZK 库贡献', '研究型岗位会让你讲一篇论文；工程岗位更看开源 PR 和作品', '给 Circom、Noir、arkworks、Plonky3 一类项目提过的 PR，哪怕是文档和测试'],
  ],
  titles: [
    { id: 'gpu-accel', n: 'GPU 证明加速工程师', en: 'Senior Software Engineer, CUDA', alias: ['Senior GPU Performance Engineer', 'GPU Engineer', 'Cryptographic Engineer（GPU / FHE 加速）'],
      who: '把证明器和同态加密里最慢的几步（MSM、NTT、多项式乘法、哈希）搬到 GPU 上，产出 CUDA 内核、基准报告和能接进主系统的加速库。',
      week: ['用 Nsight Systems 跑一遍完整证明，列出耗时最长的 5 个内核。', '改 1–2 个内核：调线程块大小、合并访存、用共享内存，或重写 256 位大数乘法。', '每次改动都跑对拍测试（GPU 结果和 CPU 参考实现逐项比对）和基准，数字贴进 PR。', '和证明器、基础设施同事对接口：数据怎么从内存拷到显存，多卡怎么分任务，GPU 出错怎么退回 CPU。', '跟进新显卡和新证明系统（小域 STARK、sumcheck），评估哪些内核要重写。'],
      not: '不设计证明系统，也不写电路，那是密码学研究员和电路工程师的事；不管 GPU 集群的采购和运维，Tether、Impossible Cloud 招的 GPU Infrastructure 岗属于基础设施。最容易和 AI 方向的 CUDA 工程师混：技能重合最多，区别是这里要懂有限域和大整数运算。证明器的安全问题（约束不足、Fiat–Shamir 漏洞）看 <a href="#m25-5">M25.5</a>。',
      duties: [
        ['Provable：用 CUDA 设计、实现、优化核心服务里的高性能计算，代码要有完整测试', '把 Aleo 证明里的 MSM、NTT 写成 CUDA 内核；每个内核配 CPU 参考实现和随机对拍测试', '现场写或讲一个并行归约内核；追问线程束分化、bank conflict、访存合并', '本篇实操题 1 的 NTT：先写 CPU 版，再写 CUDA 版，附对拍测试和加速比'],
        ['Provable、Snarkify：用剖析工具找出计算流程的性能瓶颈并解决（Snarkify 点名 NVIDIA Nsight）', '用 Nsight 判断每个内核是算力受限还是带宽受限；先改耗时占比最大的，再测整体证明时间', '给一组内核耗时或一张 Nsight 截图，让你判断瓶颈在哪、先改什么', '一份改前改后的基准报告：显卡型号、输入规模、测量口径都写清楚'],
        ['Snarkify：为 ZKP 证明系统设计 GPU 算法和数据结构，适配多代 GPU 架构', 'MSM 用 Pippenger 分桶，按显卡的 SM 数和显存调窗口大小；多项式太大放不进显存时分块做 NTT', '问 MSM 在 GPU 上怎么并行、桶冲突怎么处理；问 2²⁶ 规模的多项式放不进显存怎么办', '能讲清 MSM 和 NTT 各自的并行方式和瓶颈（本篇“实时证明 40 秒”场景题）'],
        ['Fhenix：在 GPU 上实现和优化全同态加密方案；能读懂密码学论文并实现成 C/C++ 和 CUDA', '把 TFHE 一类方案的多项式乘法和自举（bootstrapping）放到 GPU 上；对照论文核对参数', '给一段论文里的算法让你讲怎么并行；问 FHE 和 ZK 加速为什么都卡在 NTT', '读一篇 GPU 加速论文写一页笔记；对照 <a href="#m07-6">M07.6</a> 讲清 FHE 为什么慢'],
        ['Provable：和开发者服务、基础设施团队一起，把 GPU 加速算法接进现有系统', '封装成 Rust 能调用的库；处理显存分配、多卡调度、出错时退回 CPU', '问一张卡显存溢出（OOM）时证明服务怎么办，多卡加速比为什么上不去', '一个 Rust 能调用的 CUDA 小库，CI 里跑对拍测试'],
      ],
      lv: ['初级 / 中级（Snarkify 要 2 年以上 GPU 经验）：CUDA 基本功（线程层级、访存合并、共享内存），会用 Nsight，能先把算法写对再写快；懂 ZK 是加分项。', '资深（Provable 要 5 年以上开发、2–3 年 CUDA）：多考整条证明流水线的取舍、多卡和显存规划、跨代显卡适配，以及把加速库稳定接进生产。'],
      must: ['MSM 在 GPU 上怎么并行？Pippenger 的窗口大小怎么按显卡调？为什么加卡达不到线性加速？', '你的 NTT 内核比 CPU 快 20 倍，整体证明只快了 3 倍。时间花在哪了？你怎么查？', '256 位有限域乘法在 GPU 上怎么写？换成 BabyBear 这种 31 位小域，内核设计会怎么变？'],
      study: ['m07-2', 'm06-5', 'm07-4', 'm07-6'],
      src: [['Provable · Senior Software Engineer, CUDA', 'https://jobs.ashbyhq.com/provable/a2553878-9523-44a4-810a-6e30b0c128f5', '2026-08'], ['Snarkify · Senior Software Engineer - CUDA', 'https://builtin.com/job/senior-software-engineer-cuda/4715535', '2026-08'], ['Fhenix · Cryptographic Engineer（GPU / FHE）', 'https://www.fhenix.io/jobs/cryptographic-engineer', '2026-12']] },
    { id: 'cryptographer', n: '密码学研究员', en: 'Cryptographer', alias: ['Cryptography Researcher', 'Post-Quantum Cryptography Researcher', 'Cryptography and Systems Researcher', 'Software Engineer (Cryptography)', 'ZK Research Engineer'],
      who: '为协议设计和分析密码学方案（证明系统、证明聚合、后量子签名、签名聚合），产出规范、安全证明、原型代码和论文。',
      week: ['读 2–3 篇 ePrint 新论文，挑出能用在自家协议上的构造，写一页评估。', '推进一个方案的安全证明或攻击分析，写进设计文档。', '用 Rust 或 C++ 写原型并做基准，和工程师商量要不要进生产。', '评审工程实现：参数、随机数、Fiat–Shamir transcript 是否和规范一致。', '准备论文、博客或标准讨论（例如 NIST 后量子签名）的材料。'],
      not: '不长期维护生产代码，原型交给证明器或协议工程师落地；不做外部审计，找 ZK 漏洞是 <a href="#m25-5">M25.5</a>；钱包门限签名的工程实现是 <a href="#m18-3">M18.3</a>。常和“密码学工程师”混用：看 JD 是否要求写安全证明、发表论文，要求的就是研究岗。',
      duties: [
        ['LayerZero：设计和分析密码学协议，重点是 SNARK / STARK、证明聚合和递归组合', '为跨链消息验证设计聚合方案：比较递归、折叠和批量验证的成本，写成规范', '白板推一个协议（KZG 打开或 FRI 折叠），追问每一步的安全假设', '能推一遍 KZG 和 FRI（<a href="#m07-2">M07.2</a>）；一份方案对比文档'],
        ['LayerZero、Binance：评估密码学假设和原语的安全性；读懂并形式化论文里的安全证明', '读新构造的安全证明，列出依赖的假设和参数，判断能不能用在自家场景', '给一篇论文让你讲主定理和证明思路；问 Fiat–Shamir 转换的坑', '一篇论文或 ePrint 预印本；或一份读论文笔记，讲清假设和归约'],
        ['Binance（台北）：研究后量子签名、门限签名、签名聚合和证明系统，评测 NIST 后量子签名标准', '在 Rust 里跑 ML-DSA、SLH-DSA 等方案的基准，测签名大小、验签时间，估算链上验签成本', '问哈希签名和格签名的取舍、后量子签名为什么大、链上验签贵在哪', '一张后量子签名基准表：签名大小、公钥大小、签名和验签时间'],
        ['LayerZero、Char Network Labs：把理论构造变成实现，用 Rust 或 C++ 写原型和对抗模拟', '写原型，加对抗测试和模糊测试；和底层工程师一起优化性能关键代码', '现场写一个原语（有限域运算或 Merkle 证明）并做基准', '本篇实操题 1、2 的代码和测试；给开源 ZK 库提过的 PR'],
        ['Char Network Labs：形式化共识和协议性质，做威胁建模，对照规范审实现', '把协议写成可检查的性质（安全性、活性），用模拟或模型检查验证；审实现是否和规范一致', '给一个协议让你做威胁建模，列出攻击和假设', '一份协议威胁模型和一份对规范的审阅记录'],
      ],
      lv: ['初级 / 实习（Binance Accelerator 招在读博士）：能复述论文的安全证明，会用 Rust、C++ 或 Python 写原型，有一个明确的研究方向。', '资深（LayerZero 要博士或同等研究经历）：要有论文或开源研究成果，能独立设计方案、写安全证明、实现并做基准，还要把取舍讲给工程团队听。'],
      must: ['讲一篇你最熟的论文：解决什么问题、依赖什么假设、证明的关键一步是什么、工程落地难在哪？', '要给链上账户换成后量子签名，你怎么选方案？签名大小、验签 Gas 和能否聚合怎么权衡？', '团队要把 1000 个证明聚合成一个上链。递归、折叠和批量验证你怎么选？各自的安全假设是什么？'],
      study: ['m07-1', 'm07-2', 'm07-4', 'm08-5'],
      src: [['LayerZero Labs · Cryptographer', 'https://web3.career/cryptographer-layerzerolabs/149178', '2026-05'], ['Binance · Binance Accelerator Program - Post-Quantum Cryptography Researcher', 'https://web3.career/binance-accelerator-program-post-quantum-cryptography-researcher-binance/148526', '2026-04'], ['Binance · Binance Accelerator Program - Software Engineer (Cryptography)', 'https://web3.career/binance-accelerator-program-software-engineer-cryptography-binance/151809', '2026-07'], ['Char Network Labs · Cryptography and Systems Researcher', 'https://web3.career/cryptography-and-systems-researcher-charnetworklabs/149309', '2026-04'], ['Logos · ZK Research Engineer (Blockchain - Zones team)', 'https://web3.career/zk-research-engineer-blockchain-zones-team-logos/147520', '2026-03']] },
  ],
  rounds: [
    ['招聘方初筛', '视频 30 分钟', '方向（电路、证明器、zkVM、GPU 加速、协议研究）是否对口；远程与时区；能否接受代币薪酬', '说不清自己想做电路还是证明器；简历只写“熟悉 ZK”，没有一个能打开的作品'],
    ['用人经理面', '视频 45–60 分钟', '证明系统基础 + 深挖你做过的一个 ZK 项目：约束数、证明时间、为什么这样选型', '项目数字说不出来；把教程示例当成项目'],
    ['Take-home 与讲解', '几小时到几天的作业，之后 30–60 分钟讲给团队听', '写或优化一个电路、实现一个密码学原语，或给证明器的某个阶段提速；讲解时被追问取舍和安全假设', '只交代码不写说明；说不清方案的安全假设和测量口径'],
    ['技术深挖 / 全轮', '多轮共 3–5 小时', '白板推导（KZG、FRI、置换参数）、Rust 编码、系统设计（证明服务、递归流水线）、与核心成员和高管面谈', '一个概念卡住就整轮失分；系统设计只讲密码学，不讲调度、失败处理和成本'],
    ['Offer 沟通', '30 分钟', '薪资结构（常含代币或期权）、归属与锁仓、远程政策', '对代币的归属和锁仓规则毫无了解就签字'],
  ],
  roundsNote: '<p>Succinct 在 2025 年 11 月公开了流程：招聘方面 30 分钟 → 用人经理面 45 分钟 → 带讲解的 take-home 案例（部分岗位）→ 与核心成员和高管的 4–5 小时全轮，整体 3–4 周。其他 ZK 团队的公开面经很少，常见做法和它类似：一轮基础、一份作业、一轮深挖。ZK 岗位总量少，招聘方很依赖作品和开源贡献；2025–2026 年不少岗位挂出几个月就关闭，看到合适的要尽快投。各公司的具体题目没有可靠公开来源，下面写的是 JD 和公开资料里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'ZK 直觉与三种证明系统：完整性、可靠性、零知识；默写 Groth16 / PLONK / STARK 对照表', ['m07-1', 'm07-2']],
      ['第 3–4 天', '算术化：手工把 x³ + x + 5 拍平成 R1CS 并写检查器（本篇实操题 2）；读懂 Plonkish 表格、复制约束和 lookup', ['m07-2', 'm07-3']],
      ['第 5–7 天', '多项式承诺：推一遍 KZG 打开和 FRI 折叠；用 Rust 写 NTT 并对拍（本篇实操题 1）', ['m07-2', 'm06-5']],
      ['第 8–10 天', '电路：Circom 写 IsZero、Num2Bits、LessThan，再做成员证明；统计约束数、写负面测试、部署 verifier 到测试网', ['m07-3', 'm07-7']],
      ['第 11–12 天', 'zkVM 与 zkEVM：跑通一个 zkVM 示例，画出“执行 → 分片证明 → 递归 → 包装 → 上链”流水线', ['m07-4', 'm04-5']],
      ['第 13–14 天', 'MPC / FHE / TEE 对照与隐私协议；按本篇 12 题和模拟面试自问自答，录音回听', ['m07-6', 'm07-5']],
    ],
    w4: [
      ['第 1 周', '基础：ZK 直觉、R1CS 与 Plonkish、Groth16 / PLONK / STARK；复习 Rust', ['m07-1', 'm07-2', 'm06-5']],
      ['第 2 周', '电路工程：Circom 小电路、约束计数、负面测试；完成成员证明作品并在链上验证', ['m07-3', 'm07-7']],
      ['第 3 周', '证明器工程：NTT、KZG、FRI、递归与包装；给 NTT 加并行和基准；读 zkVM / zkEVM 架构', ['m07-2', 'm07-4', 'm04-5']],
      ['第 4 周（前半）', '应用与选型：隐私协议、MPC / FHE / TEE；设计一个 Rollup 的证明生成服务', ['m07-5', 'm07-6', 'm04-12']],
      ['第 4 周（后半）', '整理作品 README（约束数、证明时间、测量口径），按本篇题目和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 证明系统与选型 ---------- */
    { sub: '证明系统与选型', q: 'Groth16、PLONK 和 STARK 有什么区别？怎么选？', lv: '初', type: '八股',
      pts: ['共同流程：程序拍平成算术电路（R1CS 每条约束形如 (A·w)×(B·w)=(C·w)，只有乘法产生约束），再用多项式承诺证明约束成立。', 'Groth16：证明最小、链上验证最便宜，但每个电路都要一次专门的可信设置。PLONK：一次通用设置，电路改了不用重做。STARK：基于 FRI，透明（无需可信设置）、被认为抗量子，但证明大、链上验证贵。', '可信设置是多方仪式，只要一个参与者诚实销毁秘密就安全（1-of-N）。', '算一算（示例）：一次 Groth16 链上验证约 21 万 Gas（1 个公开输入），每多一个公开输入约 +7 千 Gas。', '常见组合：用 STARK 证明大计算，再包装成 Groth16 或 PLONK 上链；这时整条链路继承了椭圆曲线假设，不再抗量子。'],
      fu: ['把 out = x⁴ 拍平，最少要几条乘法约束？（2 条：先算 x²，再算 (x²)²。）', '团队说“可信设置是 CTO 一个人在笔记本上做的”，你会追问什么？'],
      trap: '说“SNARK 都需要可信设置”或“STARK 全面优于 SNARK”。Halo2（IPA 版）就是无可信设置的 SNARK；STARK 的代价是证明大、验证贵。', ref: ['m07-2', 'm07-3'] },
    { sub: '证明系统与选型', q: 'MPC、FHE、TEE 和零知识证明各解决什么问题、信任什么？什么场景选哪个？', lv: '初', type: '八股',
      pts: ['ZK 解决“证明”：证明自己的数据满足条件而不泄露数据，但不能直接在多方的私有数据上计算共享状态。', 'MPC：几方各持一份秘密、共同计算，信任“合谋的参与方不超过门限”；钱包门限签名是最成熟的用途。', 'FHE：直接在密文上计算，计算方始终只见到密文；难点是性能和解密密钥保管。Zama 用门限 MPC 的 KMS 保管密钥，用 ACL 管理谁能解密。', 'TEE：在芯片隔离区里以明文运算，接近原生速度，但信任芯片厂商和物理安全；SGX.Fail、TEE.Fail 都提取出过关键密钥。', '选型：先问“证明还是计算”，再看参与方是否固定、性能要求；用 TEE 时默认加 MPC 或 ZK 作为第二道防线。'],
      fu: ['TEE 的远程证明能证明什么、不能证明什么？', 'FHE 合约里写错 FHE.allow 会怎样？'],
      trap: '说“TEE 和 FHE 一样安全，只是更快”。TEE 里数据以明文运算，两者的信任假设完全不同。', ref: 'm07-6' },
    { sub: '证明系统与选型', q: '多项式承诺 KZG 和 FRI 分别怎么工作？证明大小、验证成本、信任假设有什么不同？为什么 STARK 系证明器爱用 BabyBear、M31 这种 31 位小域？', lv: '中', type: '八股',
      pts: ['多项式承诺（PCS）：证明者先把多项式“锁住”，再在验证者挑的随机点 z 打开，证明 p(z) = y。证明系统 ≈ 算术化 + 多项式承诺，换承诺方案就换了信任假设和性能。', 'KZG：承诺是 [p(τ)]₁ 一个群元素；打开证明是商多项式 q(X) = (p(X) − y) ÷ (X − z) 的承诺；验证做一次配对检查 e(C − [y]₁, [1]₂) = e(π, [τ − z]₂)。证明常数大小、验证便宜，但需要 powers-of-tau 可信设置。EIP-4844 的 blob 就用 BLS12-381 上的 KZG。', 'FRI：对多项式做 Reed–Solomon 编码（低度扩展，blowup 倍放大），用 Merkle 树承诺，再反复随机折叠、每轮次数减半，最后随机抽查。只依赖哈希，透明、被认为抗量子；证明在几十到几百 KB，验证要做大量哈希。', '安全参数：FRI 的安全位数大致由查询次数 × log₂(blowup) 再加工作量证明（grinding）位数决定。blowup 越大，证明越慢、查询越少、证明越小。', '小域：KZG 绑在配对友好曲线的约 254 位大域上；FRI 只要哈希，可以用 BabyBear（2³¹ − 2²⁷ + 1）、M31（2³¹ − 1）、Goldilocks（2⁶⁴ − 2³² + 1），机器字长内就能做乘法，CPU / GPU 快很多。代价是随机挑战必须从扩域里取（如 BabyBear 的 4 次扩域约 124 位），否则作弊者猜中挑战的概率太高。'],
      fu: ['FRI 的 blowup 从 2 调到 8，证明时间和证明大小分别怎么变？', 'Fiat–Shamir 转成非交互证明时，transcript 里漏掉了公开输入会怎样？'],
      trap: '说“KZG 的可信设置每个电路都要做一次”。KZG 用的 powers of tau 是通用的，只和最大次数有关；每个电路一次的是 Groth16 的第二阶段。', ref: 'm07-2' },
    { sub: '证明系统与选型', q: 'R1CS、Plonkish 和 AIR 三种算术化有什么不同？查找参数（lookup）为什么能大幅减少约束？', lv: '中', type: '八股',
      pts: ['R1CS：每条约束一个乘法，加法免费；Circom、Groth16 用它，成本就是乘法约束的条数。', 'Plonkish：一张“行 × 列”的表，每行满足门方程，如 q_L·a + q_R·b + q_M·a·b + q_O·c + q_C = 0，可以写高次自定义门，用选择子（selector）开关；不同格子相等靠复制约束（copy constraint），用置换参数证明。Halo2、PLONK 系用它。AIR（STARK 用）：执行轨迹表 + 相邻行之间的转移约束。', '查找参数（plookup、logUp 等）证明“这一列的每个值都在一张固定表里”。范围检查 x < 2¹⁶：位分解要 16 条布尔约束 + 1 条求和约束；查一张 0..2¹⁶−1 的表，每个值只要一次查找。8 位的 AND、XOR 同理，zkEVM 和 zkVM 大量依赖。', '成本模型因此不同：Plonkish 看行数、列数和门的次数。行数要向上取整到 2ᵏ，刚超过 2²⁰ 一行，域就翻倍到 2²¹，证明时间接近翻倍。', '工程取舍：加列能减行，但每列都要承诺；高次门省行，但商多项式变大。先用框架的成本工具（如 Halo2 的 MockProver 和 cost model）量，再优化。'],
      fu: ['把电路从 2²⁰ 行优化到 2²⁰ + 5 行，会发生什么？', '复制约束为什么要用置换参数，而不是直接写等式？'],
      trap: '拿 R1CS 的“乘法个数”去衡量 Plonkish 电路，或认为“查表是免费的”。表本身也占行数，表比电路还大时反而更贵。', ref: ['m07-2', 'm07-3'] },
    { sub: '证明系统与选型', q: '为什么要做递归证明和证明聚合？在 SNARK 电路里验证另一个证明贵在哪里？折叠（folding，如 Nova）和递归有什么不同？', lv: '高', type: '八股',
      pts: ['为什么：单个大计算的电路放不进内存，要分片并行，再合成一个；多个证明合成一个上链，节省 Gas；增量计算（IVC），每一步证明“上一步的证明有效 + 这一步算对了”。', '递归 = 在电路 B 里实现 A 的验证器。贵在非原生运算：BN254 上的 Groth16 电路去验证另一个 BN254 上的 Groth16，要在标量域里模拟基域上的配对，约束数巨大。解法：曲线循环（Pallas / Vesta，Halo2 和 Mina 用），或 STARK 里用 Poseidon2 这类 ZK 友好哈希做 Merkle 校验，让验证器在同一个域里便宜。', 'zkVM 常见流水线：分片 STARK → 递归压缩（shrink）→ 换成 BN254 友好的参数 → 包装成 Groth16 或 PLONK 上链。最后一层的可信设置和曲线假设，就是整条链路的假设。', '折叠：每一步不做完整验证，而是把两个约束实例随机线性组合成一个“松弛”实例，最后只证明一次。每步成本很低，适合大量重复的同构计算。', '聚合不等于批量验证：聚合生成一个新证明；批量验证只是验证方把多次配对检查合起来做，链上仍要提交每个证明的数据。'],
      fu: ['为什么不直接在 BN254 上的 Groth16 电路里验证另一个 Groth16 证明？', '包装成 Groth16 之后，原来 STARK 的“透明、抗量子”还剩什么？'],
      trap: '认为“递归之后安全性和原证明一样”。每一层都有自己的假设和参数，整条链路的安全位数取最弱的一层；最后一层 Groth16 还引入了可信设置。', ref: ['m07-2', 'm07-4'] },
    /* ---------- 电路工程 ---------- */
    { sub: '电路工程', q: '用 Circom 写一个 IsZero 电路（in 为 0 时 out = 1，否则 out = 0），说明 <code>&lt;--</code>、<code>&lt;==</code> 和 <code>===</code> 的区别；再说说 LessThan(n) 怎么用 Num2Bits 拼出来，各要几条约束。', lv: '中', type: '手写代码',
      pts: ['<code>&lt;==</code> 赋值并加约束；<code>===</code> 只加约束；<code>&lt;--</code> 只在生成见证时赋值，不进入 R1CS。', 'IsZero：先给提示 <code>inv &lt;-- in != 0 ? 1/in : 0;</code>，再用两条约束绑死 <code>out &lt;== -in * inv + 1;</code> 和 <code>in * out === 0;</code>。in ≠ 0 时第二条迫使 out = 0；in = 0 时第一条迫使 out = 1，填任何 inv 都改变不了结果。共 2 条约束。', 'Num2Bits(n)：每一位 b·(b − 1) = 0 共 n 条，加一条 Σ bᵢ·2ⁱ = in，共 n + 1 条；它同时是“in < 2ⁿ”的范围检查。', 'LessThan(n)：对 in[0] + 2ⁿ − in[1] 做 Num2Bits(n + 1)，out = 1 − 最高位，约 n + 2 条。前提是两个输入已经被约束在 n 位以内，否则域上回绕会得到错误结果。', '工程习惯：优先用 circomlib 的成熟组件；每个 <code>&lt;--</code> 信号都要能指出是哪条约束绑死了它；用 Circomspect 静态扫描，写“篡改见证必须失败”的负面测试。'],
      fu: ['LessThan 的输入如果没有先做位数约束，会出什么问题？', '同样的 IsZero 用 Noir 写，为什么不需要你手写 inv 提示？'],
      trap: '认为“测试都通过了，电路就对了”。诚实的见证生成器总能算对，约束漏了只有负面测试或静态分析才能发现。', ref: 'm07-3' },
    { sub: '电路工程', q: '要在电路里证明“我知道一棵深度 20 的 Merkle 树里的某个叶子”。哈希选 SHA-256 还是 Poseidon？约束数和证明时间大概差多少？如果还要在电路里验证一个以太坊 ECDSA 签名呢？', lv: '中', type: '八股',
      pts: ['成本来自域不匹配：SHA-256、Keccak 是 32 / 64 位的位运算，在大素数域里要把每个字拆成比特，异或和循环移位都要约束；Poseidon 只用域上的加法和乘法，天然便宜。', '量级（Circom / R1CS，以实测为准）：两输入 Poseidon 约 240 条约束，SHA-256 每个 64 字节块约 3 万条。深度 20：Poseidon ≈ 20 × 240 ≈ 5 千条，SHA-256 ≈ 20 × 3 万 ≈ 60 万条，差两个数量级，证明时间大致同比。', '选型：树由自己定义（成员组、状态树）就用 Poseidon 或 Poseidon2；必须兼容外部数据（比特币区块头用 SHA-256，以太坊 MPT 用 Keccak）就只能付成本，或用查表、zkVM 预编译加速。', 'ECDSA（secp256k1）：曲线的基域和 BN254 标量域不同，要做非原生域运算，把大整数拆成多个 limb 再约束进位，Circom 里一次验证在百万条约束量级。替代：用 BN254 上原生的 BabyJubJub EdDSA，或交给 zkVM 的 secp256k1 预编译。', '先量再定：用 <code>circom --r1cs</code> 查真实约束数，再选 powers-of-tau 文件的规模（约束数要小于 2ᵏ）。'],
      fu: ['为什么不能在电路外先算好哈希，只把结果作为输入？', 'Poseidon2 相比 Poseidon 主要省在哪？'],
      trap: '只按“哈希次数”估算成本，不考虑域是否匹配；或者以为在电路外预先算好就能省约束。电路只保证被约束过的计算，外面算的结果不受保护。', ref: ['m07-3', 'm07-2', 'm01-2'] },
    { sub: '电路工程', q: '你用 Circom + snarkjs 做的成员证明，本地 <code>snarkjs groth16 verify</code> 通过，部署到测试网后 verifier 合约一直返回 false。你怎么查？', lv: '中', type: '场景排障',
      pts: ['先确认是同一套参数：合约是不是用当前这份 zkey 导出的？电路改过、重做了第二阶段设置却忘了重新导出 <code>Verifier.sol</code>，是最常见的原因。比对验证密钥（vkey）的哈希。', '再查公开输入：顺序必须和 <code>public.json</code> 一致（Circom 先排输出信号，再排公开输入）；每个值必须小于标量域 r，地址、keccak 哈希这类 256 位的值要先取模或拆成两半。', '再查编码：G2 点在 EIP-197 预编译里按（虚部，实部）排列，snarkjs 的 <code>zkey export soliditycalldata</code> 已经交换了顺序，自己写序列化时最容易弄反；还要查十进制和十六进制、字节序是否一致。', '缩小范围：在 Foundry 测试里直接把 snarkjs 导出的 calldata 喂给合约。通过，说明是前端或后端组装 calldata 有问题；不通过，说明是密钥或合约的问题。', '修完加流水线：电路、zkey、<code>Verifier.sol</code> 三者一起打版本号，CI 从电路一路生成到合约，跑一次端到端验证。'],
      fu: ['公开输入里放了一个 256 位的哈希，有时验证通过、有时失败，可能是什么原因？（值大于 r 时会被取模，合约和电路看到的不是同一个数。）'],
      trap: '一上来怀疑 snarkjs 或预编译有 bug，或者改合约让它跳过检查。绝大多数是参数版本或编码不一致。', ref: ['m07-3', 'm07-7'] },
    { sub: '电路工程', q: '设计一个链上匿名投票系统：只有成员能投，每人每个提案只能投一次，但不暴露是谁投的。', lv: '高', type: '系统设计',
      pts: ['架构：身份承诺 = Poseidon(secret)，放进 Merkle 组，链上存根；电路证明“我知道组里某个承诺的 secret”；公开 nullifier = Poseidon(scope, secret)，scope 是提案 ID；投票选项作为公开输入绑进证明。', '数据一致性：合约检查根在历史窗口内、nullifier 未使用且小于域大小、公开信号顺序与电路一致，先记 nullifier 再计票；成员列表公开，任何人都能复核根。', '隐私：浏览器本地下载成员列表、建树、生成证明；通过中继提交，中继垫付 Gas 但改不了证明绑定的内容；日志不记 IP。匿名集太小、提交时间有规律都会缩小隐私。', '故障与风险：可信设置、约束不足、管理员偷偷加入假成员、根更新后旧证明失效（前端提示重新生成）。生产环境优先用 Semaphore V4 这类成熟实现。', '监控：入组事件与根更新、nullifier 使用量、证明验证失败率及原因、中继余额。'],
      fu: ['怎样防止一个人注册多个身份（女巫）？', '为什么合约要接受最近若干个历史根，而不只是最新的根？'],
      trap: '以为零知识证明能防女巫，或以为它隐藏了投票内容。它只隐藏“组内哪一个成员”，反女巫要在入组环节解决。', ref: ['m07-7', 'm07-5'] },
    /* ---------- zkVM 与证明器工程 ---------- */
    { sub: 'zkVM 与证明器工程', q: 'zkVM（如 SP1、RISC Zero 一类）是怎么证明一段普通程序被正确执行的？和手写电路比有什么取舍？', lv: '中', type: '八股',
      pts: ['思路：不为每个程序写电路，而是为一个通用指令集（如 RISC-V）写一次电路。开发者用 Rust 等普通语言写程序，编译成 RISC-V，zkVM 执行时记录每条指令的寄存器、内存和系统调用，得到执行轨迹，再证明这份轨迹符合指令集规则。', '公开什么：程序 ID（程序哈希）和程序输出的公开值是公开输入，私有输入是见证。链上合约调用类似 <code>verifyProof(programId, publicValues, proof)</code> 的接口，必须把 programId 固定死，否则攻击者可以拿另一个程序的证明来过关。', '上链流水线：轨迹太长时切片，分别做 STARK 证明（可并行上 GPU）→ 递归压缩成一个 → 最后包装成 Groth16 或 PLONK。包装后约 260–868 字节，链上验证约 27–30 万 Gas。', '取舍：zkVM 开发快、能复用现有 Rust 库、改业务只改代码；代价是每条指令都要证明，比手写电路慢、成本高，常用的哈希和椭圆曲线运算要靠预编译加速。手写电路（Circom、Noir 等）约束少、证明快，但难写、容易漏约束，业务一改电路就要改。', '选型：逻辑复杂、经常变的大计算（Rollup 状态转换、证明 reth 这类执行客户端）选 zkVM；逻辑小、调用频繁、要在用户设备上本地生成证明的隐私场景（成员证明、匿名投票）选手写电路。'],
      fu: ['验证合约只检查 proof 和 publicValues、不检查 programId，会出什么问题？', '为什么 zkVM 的大规模证明用 STARK，上链前却要包装成 SNARK？'],
      trap: '以为“用了 zkVM 就不会有电路漏洞”，或以为证明了“程序是对的”。zkVM 只证明这段程序在这组输入上被正确执行；程序自己的业务 bug 会被如实证明，zkVM 电路本身也可能有漏洞。', ref: ['m07-2', 'm07-4'] },
    { sub: 'zkVM 与证明器工程', q: '团队目标是以太坊 L1 区块“实时证明”（P99 ≤ 10 秒）。现在 8 张 GPU 证明一个区块平均要 40 秒，偶尔还显存溢出（OOM）。你怎么定位、怎么优化？', lv: '高', type: '场景排障',
      pts: ['先拆时间：执行并生成轨迹（CPU）→ 插值与低度扩展（NTT）→ 承诺（Merkle 哈希或 MSM）→ 约束求值与商多项式 → FRI 与打开 → 递归压缩。逐阶段打点，看瓶颈是算力、显存带宽、PCIe 拷贝，还是 CPU 上的串行段。', '再看负载形态：按指令和预编译统计周期数。常见是 Keccak、签名恢复、MPT 哈希占大头，对策是补预编译或专用子电路（chip）；大区块轨迹太长，就把分片切细，多卡并行。', 'GPU 侧：NTT 和 Merkle 哈希多是显存带宽受限。减少主机与设备之间的拷贝，把多步融合成一个 kernel，用多个 stream 重叠计算和传输。OOM 多因一次放下整个轨迹和 LDE（按 blowup 倍放大），改成按分片流式处理。', '流水线与尾延迟：执行和证明重叠，分片证明和递归聚合流水化。P99 由最慢的分片决定，要做负载均衡、慢节点检测和快速重试。', '不能拿安全换速度：降 blowup、减少查询次数、换更小的域都会改变安全位数，必须重新算参数并评审。以太坊基金会 2025 年给实时证明定的标准，除了 P99 ≤ 10 秒，还要求 ≥ 128 位安全、证明 ≤ 300 KiB、无可信设置、硬件约 10 万美元和 10 kW 以内。'],
      fu: ['NTT 为什么常常是显存带宽受限，而不是算力受限？', '分片越细越好吗？代价在哪？（递归聚合的层数和开销会增加。）'],
      trap: '只看平均证明时间，或为了达标悄悄调低安全参数。实时证明看 P99，安全位数是硬约束。', ref: ['m07-2', 'm07-4'] },
    { sub: 'zkVM 与证明器工程', q: '设计一个 ZK Rollup 的证明生成服务（证明者集群）：每个批次要生成证明并提交到 L1。说清任务切分、调度、失败处理和成本。', lv: '高', type: '系统设计',
      pts: ['链路：排序器出块 → 执行器生成见证或轨迹 → 切成分片证明任务 → GPU 节点并行证明 → 递归聚合树 → 最终包装（Groth16 或 PLONK）→ 提交 L1 验证合约。', '任务模型：每个任务带 (batch_id, shard_id, 输入哈希)，幂等、可重试；结果写对象存储并记录证明哈希；协调器用租约分配任务，节点失联就超时重派；同一任务被做了两次，取先完成且本地验证通过的那份。', '失败分类：约束不满足说明见证或执行器有 bug，要告警并停住这个批次，绝不跳过；OOM、GPU 掉卡是机器问题，换机重试。L1 提交失败按 nonce 重发，提交前查链上是否已经接受过该批次。', '容量与成本（示例）：所需 GPU 数 ≈ 分片数 × 每片 GPU 秒数 ÷ 目标延迟；聚合层数 ≈ log₂(分片数)。分片证明可以用竞价实例，最终包装放稳定实例。监控各阶段 P50 / P99、排队长度、失败率、每批次成本。', '正确性与安全：验证合约固定 programId 或 vkey；提交前本地先验证一遍；可升级的 verifier 加时间锁；外包给证明者网络时，用质押和交付截止时间约束证明者。'],
      fu: ['用 Succinct Prover Network、Boundless 这类证明市场，还是自建集群？怎么选？', 'L1 Gas 很贵时，多少个批次聚合成一个证明合适？'],
      trap: '把证明失败当普通任务失败无限重试。约束不满足说明见证或执行器有 bug，重试只会浪费 GPU，还会掩盖问题。', ref: ['m07-4', 'm04-5', 'm04-12'] },
  ],
  en: [
    { q: 'How do Groth16, PLONK and STARKs differ, and how do you choose between them?', zh: 'Groth16、PLONK 和 STARK 有什么区别？怎么选？',
      pts: ['All of them turn a program into an arithmetic circuit and prove the constraints with a polynomial commitment.', 'Groth16 has the smallest proofs and the cheapest on-chain verification, but needs a circuit-specific trusted setup.', 'PLONK uses one universal setup, so changing the circuit doesn’t need a new ceremony.', 'STARKs use FRI, are transparent and believed to be post-quantum, but have bigger proofs and costlier on-chain verification.', 'A common pattern is to prove big computations with a STARK and wrap it in Groth16 or PLONK for L1, which gives up post-quantum security.'],
      fu: 'Your team says the trusted setup was done by the CTO on a laptop. What do you ask?' },
    { q: 'Your Circom and snarkjs proof verifies locally, but the deployed verifier contract keeps returning false. How do you debug it?', zh: '你用 Circom + snarkjs 做的成员证明，本地 <code>snarkjs groth16 verify</code> 通过，部署到测试网后 verifier 合约一直返回 false。你怎么查？',
      pts: ['First make sure the keys match: was <code>Verifier.sol</code> exported from the current zkey? Compare the vkey hashes.', 'Then check public inputs: the order must match <code>public.json</code>, and every value must be smaller than the scalar field r.', 'Then check encoding: G2 points go in imaginary-then-real order for the EIP-197 precompile, plus hex versus decimal and byte order.', 'Narrow it down with a Foundry test using snarkjs calldata: if it passes, the bug is in how the app builds calldata; if not, it’s the key or the contract.', 'Fix the process: version the circuit, zkey and verifier together, and run an end-to-end proof in CI.'],
      fu: 'A 256-bit hash in the public inputs sometimes verifies and sometimes doesn’t. Why?' },
    { q: 'Design a proving service for a ZK rollup that proves each batch and submits it to L1. Cover task splitting, scheduling, failure handling and cost.', zh: '设计一个 ZK Rollup 的证明生成服务（证明者集群）：每个批次要生成证明并提交到 L1。说清任务切分、调度、失败处理和成本。',
      pts: ['Pipeline: execute and generate the trace, split it into shard proofs, prove on GPUs in parallel, aggregate recursively, wrap in Groth16 or PLONK, and submit to the L1 verifier.', 'Each task is keyed by batch, shard and input hash, so it’s idempotent; a coordinator hands out leases and reassigns tasks on timeout.', 'Classify failures: an unsatisfied constraint means a witness or executor bug, so halt the batch and alert; OOM or a lost GPU just means retry on another machine.', 'Size the fleet as shards times GPU-seconds per shard divided by target latency; use spot instances for shards and stable ones for the final wrap.', 'Verify locally before submitting, pin the vkey or program ID in the contract, and put verifier upgrades behind a timelock.'],
      fu: 'Would you use a prover marketplace or run your own cluster? How do you decide?' },
  ],
  hands: [
    { t: '手写：素域上的 NTT 与多项式乘法（Rust）', time: '40 分钟',
      prompt: '<p>在素域 p = 998244353（= 119 · 2²³ + 1，3 是原根）上实现：</p><ul><li><code>ntt(a, invert)</code>：原地数论变换（NTT）和逆变换，长度为 2 的幂。</li><li><code>mul(a, b)</code>：用 NTT 做多项式乘法，复杂度 O(n log n)。</li><li>验收：(1 + 2x + 3x²)(4 + 5x) = 4 + 13x + 22x² + 15x³；NTT 后再逆 NTT 回到原值；和朴素 O(n²) 乘法随机对拍。</li></ul><p>写完回答：证明器里的 NTT 用在哪？它和 Reed–Solomon 编码、低度扩展是什么关系？真实证明器的域换成 BabyBear 或 BN254 标量域时要改什么？</p>',
      ans: () => `<p>思路：NTT 就是有限域上的 FFT。先按位反转重排，再做 log n 层蝶形运算，每层用对应长度的单位根。系数表示和点值表示之间来回转换，点值相乘就是多项式相乘。下面的代码已用 rustc 1.99 编译运行，三组验收全部通过。</p>${code('rust', `
// 素域 p = 998244353 = 119·2^23 + 1，3 是原根，所以有 2^23 次单位根
const P: u64 = 998_244_353;
const G: u64 = 3;

fn pow_mod(mut b: u64, mut e: u64) -> u64 {
    let mut r = 1;
    b %= P;
    while e > 0 {
        if e & 1 == 1 { r = r * b % P; }
        b = b * b % P;
        e >>= 1;
    }
    r
}

// 原地 NTT；invert = true 时做逆变换。n 必须是 2 的幂且整除 p - 1
fn ntt(a: &mut [u64], invert: bool) {
    let n = a.len();
    assert!(n.is_power_of_two() && (P - 1) % n as u64 == 0);
    // 1. 位反转重排：之后每一层蝶形都只合并相邻的块
    let mut j = 0;
    for i in 1..n {
        let mut bit = n >> 1;
        while j & bit != 0 { j ^= bit; bit >>= 1; }
        j |= bit;
        if i < j { a.swap(i, j); }
    }
    // 2. log n 层蝶形，每层用 len 次单位根
    let mut len = 2;
    while len <= n {
        let mut w_len = pow_mod(G, (P - 1) / len as u64);
        if invert { w_len = pow_mod(w_len, P - 2); }
        for start in (0..n).step_by(len) {
            let mut w = 1;
            for k in 0..len / 2 {
                let u = a[start + k];
                let v = a[start + k + len / 2] * w % P;
                a[start + k] = (u + v) % P;
                a[start + k + len / 2] = (u + P - v) % P;
                w = w * w_len % P;
            }
        }
        len <<= 1;
    }
    // 3. 逆变换要乘 n 的逆元
    if invert {
        let n_inv = pow_mod(n as u64, P - 2);
        for x in a.iter_mut() { *x = *x * n_inv % P; }
    }
}

// 用 NTT 做多项式乘法：O(n log n)
fn mul(a: &[u64], b: &[u64]) -> Vec<u64> {
    let need = a.len() + b.len() - 1;
    let n = need.next_power_of_two();
    let (mut fa, mut fb) = (a.to_vec(), b.to_vec());
    fa.resize(n, 0);
    fb.resize(n, 0);
    ntt(&mut fa, false);
    ntt(&mut fb, false);
    for i in 0..n { fa[i] = fa[i] * fb[i] % P; } // 点值相乘
    ntt(&mut fa, true);
    fa.truncate(need);
    fa
}

// 朴素 O(n^2) 乘法，用来对拍
fn mul_naive(a: &[u64], b: &[u64]) -> Vec<u64> {
    let mut r = vec![0; a.len() + b.len() - 1];
    for (i, x) in a.iter().enumerate() {
        for (j, y) in b.iter().enumerate() {
            r[i + j] = (r[i + j] + x * y) % P;
        }
    }
    r
}

fn main() {
    // 验收 1：(1 + 2x + 3x^2)(4 + 5x) = 4 + 13x + 22x^2 + 15x^3
    assert_eq!(mul(&[1, 2, 3], &[4, 5]), vec![4, 13, 22, 15]);
    // 验收 2：NTT 后再逆 NTT 回到原值
    let orig: Vec<u64> = (0..8).map(|i| i * i + 7).collect();
    let mut t = orig.clone();
    ntt(&mut t, false);
    ntt(&mut t, true);
    assert_eq!(t, orig);
    // 验收 3：随机对拍（线性同余生成器，避免引入依赖）
    let mut s: u64 = 42;
    let mut rnd = || { s = s.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407); (s >> 33) % P };
    for len in [1usize, 3, 17, 100, 257] {
        let a: Vec<u64> = (0..len).map(|_| rnd()).collect();
        let b: Vec<u64> = (0..len + 5).map(|_| rnd()).collect();
        assert_eq!(mul(&a, &b), mul_naive(&a, &b));
    }
    println!("all ok");
}
`)}<p>为什么不会溢出：元素都小于 p < 2³⁰，两数相乘小于 2⁶⁰，放得进 u64。换成 BN254 标量域（约 254 位）就要用多 limb 大整数和 Montgomery 乘法；换成 BabyBear（31 位）可以直接用 u32 / u64，这正是小域快的原因。</p><p>它在证明器里的位置：轨迹的每一列先用逆 NTT 插值成多项式，再在 blowup 倍大的陪集上做 NTT 求值，这一步叫低度扩展（LDE），得到的就是 Reed–Solomon 码字，随后用 Merkle 树承诺、交给 FRI。商多项式的计算也靠 NTT。</p><p>面试时主动说出来加分的改进：预计算旋转因子表；按层分块（如四步 NTT）改善缓存局部性；用 rayon 并行最外层的块；Montgomery 形式避免每次取模；GPU 上 NTT 通常受显存带宽限制。</p>`,
      rubric: ['正确性：位反转、蝶形、逆变换乘 n⁻¹ 都对，三组验收通过。', '有对拍：和朴素乘法随机比对，而不是只测一个手算例子。', '能说清溢出边界，以及换成大域或小域时要改什么。', '能把 NTT 放进证明器流水线：插值、LDE、Reed–Solomon、商多项式。', '能提出至少两条性能改进，并说出瓶颈多在访存而不是乘法。'] },
    { t: '白板：把 x³ + x + 5 = out 拍平成 R1CS，并写一个约束检查器', time: '20 分钟',
      prompt: '<p>公开输入 out = 35，私有输入 x = 3。要求：</p><ul><li>把表达式拍平成 R1CS，写出见证向量的布局和每条约束的 A、B、C。</li><li>写一个检查器：诚实见证必须通过；把任何一个中间值改掉，或换一个 x，都必须失败。</li><li>回答：为什么加法和乘常数不占约束？x⁵ 最少要几条约束？对 n 位数做位分解要几条？</li></ul>',
      ans: () => `<p>思路：每条 R1CS 约束只能有一次“变量 × 变量”。x³ 需要两次乘法（v1 = x·x，v2 = v1·x）；加法和乘常数可以并进线性组合，最后一条约束写成 (v2 + x + 5) × 1 = out。见证向量 w = [1, out, x, v1, v2]，第一个槽固定为常数 1。下面的 Python 已在 BN254 标量域上运行通过。</p>${code('python', `
# BN254 标量域；电路：公开 out，私有 x，约束 x^3 + x + 5 == out
P = 21888242871839275222246186994225500285828803226126602850300808918244595470337

# 见证向量 w = [1, out, x, v1, v2]；1 是常数槽，out 是公开输入
IDX = {"one": 0, "out": 1, "x": 2, "v1": 3, "v2": 4}

def vec(**kw):
    v = [0] * len(IDX)
    for k, c in kw.items():
        v[IDX[k]] = c % P
    return v

# 每条约束 (A·w) * (B·w) = (C·w)，只有乘法占约束
R1CS = [
    (vec(x=1), vec(x=1), vec(v1=1)),                 # v1 = x * x
    (vec(v1=1), vec(x=1), vec(v2=1)),                # v2 = v1 * x
    (vec(v2=1, x=1, one=5), vec(one=1), vec(out=1)), # (v2 + x + 5) * 1 = out，加法免费，并进线性组合
]

dot = lambda a, w: sum(x * y for x, y in zip(a, w)) % P

def check(w):
    return all(dot(a, w) * dot(b, w) % P == dot(c, w) for a, b, c in R1CS)

def witness(x):
    v1 = x * x % P
    v2 = v1 * x % P
    return [1, (v2 + x + 5) % P, x, v1, v2]

w = witness(3)
assert w[1] == 35 and check(w)            # 诚实见证通过
bad = list(w); bad[IDX["v2"]] += 1
assert not check(bad)                     # 改任何一个中间值都会失败
assert not check([1, 35, 4] + w[3:])      # 换一个 x 也不行
print("constraints:", len(R1CS), "ok")
`)}<p>追问答案：x⁵ 最少 3 条（x²、x⁴ = (x²)²、x⁵ = x⁴·x）；n 位位分解要 n 条布尔约束 b·(b − 1) = 0，加 1 条求和约束，共 n + 1 条。Circom 编译器开了优化后，第三条这种“乘 1”的线性约束会被合并掉，所以 <code>circom --r1cs</code> 报出的数可能是 2。</p><p>这道题的真正考点是负面测试：检查器能拒绝错误见证，才说明约束是充分的。把这个习惯带到每一个你写的电路里。</p>`,
      rubric: ['拍平正确：两条乘法约束 + 一条线性约束，见证布局清楚，常数槽在第一位。', '检查器对诚实见证返回通过，对篡改的中间值和错误的 x 返回失败。', '能说清为什么加法免费、为什么只数乘法。', '能答出 x⁵ 和位分解的约束数，并提到编译器会优化线性约束。'] },
  ],
  proj: {
    best: [
      ['Circom 或 Noir 成员证明 + 链上验证，附约束统计和负面测试', '你能写出约束充分的电路，并一路打通到合约', ['m07-3', 'm07-7']],
      ['Rust 的 NTT / 多项式库 + 对拍测试 + 并行基准', '你能实现证明器最核心的算子，并会量化性能', ['m07-2', 'm06-5']],
      ['同一电路在两种证明系统下的对比报告（如 Groth16 与 PLONK，或 Circom 与 Noir）', '你会做选型：约束数、证明时间、证明大小、验证 Gas、可信设置，一张表说清', ['m07-2', 'm07-3']],
      ['zkVM 小应用：用 SP1 或 RISC Zero 证明一段 Rust 程序，在链上验证并固定 programId', '你理解 zkVM 的公开值、程序 ID 和上链流水线', ['m07-4']],
    ],
    resume: '<ul><li>用 Circom 实现深度 20 的 Poseidon Merkle 成员证明 + nullifier（约 5 千条约束，以 <code>circom --r1cs</code> 实测为准）；浏览器端生成 Groth16 证明约 2 秒（M2 笔记本，含见证生成），链上验证约 23 万 Gas；为每个提示信号写了“篡改见证必须失败”的负面测试（数字以你自己的实测为准）。</li><li>用 Rust 实现素域 NTT 与多项式乘法，与朴素算法随机对拍；用 rayon 并行后，2²⁰ 点 NTT 在 8 核上提速约 5 倍，并用火焰图定位到后几层蝶形的访存是瓶颈（数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '只写“熟悉 Groth16、PLONK、STARK”，却没有一个自己写的电路或证明器代码。',
      '作品照搬教程（如 Circom 官方的乘法器示例），面试一问约束数和设计取舍就答不上来。',
      '证明时间、约束数不写测量口径：哪台机器、哪个证明系统、是否包含见证生成。',
      '只有正向测试。ZK 面试官一定会问：“你怎么知道电路的约束是充分的？”',
      '堆砌“抗量子、递归、折叠”等名词，却说不清自己的项目用了哪种承诺方案、安全假设是什么。',
    ]
  },
  mock: { scene: '技术深挖 · 60 分钟 · zkVM 证明器团队', turns: [
    ['面', '先热身：PLONK 和 Groth16 都是 SNARK，为什么很多团队从 Groth16 换成了 PLONK 系？'],
    ['差', 'PLONK 更新，性能更好，证明也更小。', '事实错误：Groth16 的证明更小、验证更便宜。也没抓住真正的差异：通用可信设置和电路升级的成本。'],
    ['好', '核心是可信设置和灵活性。Groth16 证明最小、验证最便宜，但每个电路要一次专门的第二阶段仪式，电路一改就得重做。PLONK 用通用的 powers of tau，电路改了只要重新预处理；还能写自定义门和查表，复杂电路的行数少很多。代价是证明稍大、验证稍贵。电路要频繁迭代的选 PLONK 系；电路固定、对链上成本极敏感的选 Groth16。', '先给结论再给选择条件，正好覆盖面试官想听的“什么时候选哪个”。'],
    ['面', '好。KZG 和 FRI，你们这种 zkVM 会用哪个？为什么？'],
    ['好', '分片证明阶段用 FRI：只靠哈希，能用 BabyBear 这种 31 位小域，GPU 上乘法和哈希都快，也不需要可信设置。但 FRI 证明大、链上验证贵，所以递归压缩之后，再包一层 BN254 上的 Groth16 或 PLONK。代价是最终证明继承了椭圆曲线假设，不再抗量子；如果用 Groth16，还多了一次可信设置。', '把两种承诺放在流水线的不同位置，并主动说出包装带来的假设变化。'],
    ['面', '你说小域快。可 31 位的域，随机挑战只有大约 2³¹ 种取值，安全吗？'],
    ['差', '域小一点没关系，FRI 本身是安全的。', '回避了问题。直接在小域上取挑战，作弊者猜中的概率约 2⁻³¹，远达不到 100 位以上的安全目标。'],
    ['好', '不安全，所以挑战要从扩域里取，比如 BabyBear 的 4 次扩域，大约 124 位。运算主要在基域做，只有挑战和相关计算在扩域做，性能和安全兼顾。最终安全位数还取决于 FRI 的查询次数、blowup 和 grinding，要按目标位数倒推参数。', '知道问题的本质是可靠性误差和域大小有关，并给出业界通用的解法和参数考量。'],
    ['面', '线上有个区块证明时显存溢出了。你第一步看什么？'],
    ['差', '换显存更大的卡，或者加机器。', '没有定位就花钱。如果是某类交易让轨迹异常变长，换卡也只是推迟下一次溢出。'],
    ['好', '先看是哪个阶段爆的，通常在低度扩展之后：轨迹按 blowup 倍放大，再加 Merkle 树，显存一下涨好几倍。然后看这个区块的周期数是不是异常，比如大量 Keccak 让某个分片过大。短期把分片切细或改成流式处理；长期给热点运算加预编译。同时要确认不是执行器送进来一条错误的超长轨迹。', '沿数据流定位到具体阶段，分清短期止血和长期修复，还考虑了异常输入。'],
    ['面', '最后，你简历上写 2²⁰ 点 NTT 并行提速 5 倍。8 核为什么不是 8 倍？'],
    ['好', '我用火焰图看过：前几层蝶形访问相邻元素，缓存友好；后几层跨度大，访存不连续，变成内存带宽受限，8 个线程在抢同一条内存通道。另外位反转重排我是单线程做的。改进方向是分块的四步 NTT。测量口径是 2²⁰ 点、M2 8 核、不含内存分配，跑 20 次取中位数。', '能解释数字背后的原因，也说清了测量口径，面试官会相信这个数字。'],
  ] },
  ask: [
    '团队现在主要投入在电路、证明器性能还是协议研究？这个岗位第一年最可能做什么？——判断方向是否对口。',
    '你们用哪个证明系统和承诺方案？有没有迁移计划（换小域、换哈希、做实时证明）？——看技术路线是否稳定。',
    '电路和证明器的正确性怎么保证：负面测试、形式化验证、外部审计各做到什么程度？——看工程成熟度。',
    '现在每个批次的证明成本和延迟是多少？谁对这两个指标负责？——了解你入职后要背什么指标。',
    '代币或期权的归属和锁仓规则是什么？——ZK 团队薪酬里代币的占比往往不小。',
    '研究员和工程师怎么分工？一个论文里的想法通常多久能进生产代码？——看你的成长空间。',
  ],
  red: [
    '声称“自研证明系统比所有人快 100 倍”，却拿不出开源代码、基准测试方法或审计报告。',
    'Take-home 要求实现他们路线图上的完整功能、预计几周工作量，而且不付费。',
    '对可信设置、安全参数和审计的问题含糊其辞，说“先上线再说”。',
    '要求你在自己的电脑上运行对方给的“测试工程”或“证明器二进制”，或者连接钱包签名：这是常见的求职诈骗和投毒手法。',
    '薪酬几乎全是还没发行的代币，说不清归属规则和发薪主体。',
  ],
  check: [
    '能默写 Groth16、PLONK、STARK 在证明大小、验证成本、可信设置、抗量子四项上的对比。',
    '能在白板上推一遍 KZG 的承诺、打开和配对验证等式。',
    '能讲清 FRI 折叠在做什么，以及 blowup 和查询次数怎样影响安全位数和证明大小。',
    '能把一个多项式表达式拍平成 R1CS，并数出约束条数。',
    '能写出 IsZero 和 Num2Bits，并指出每个 <code>&lt;--</code> 信号是被哪条约束绑死的。',
    '能估算 SHA-256 和 Poseidon 在电路里的成本差，并说出原因。',
    '能在 30 分钟内用 Rust 写出 NTT 并对拍通过。',
    '能画出 zkVM 的“执行 → 分片 → 递归 → 包装 → 上链”流水线，并说出 programId 为什么必须固定。',
    '能列出本地验证通过、链上验证失败的 4 个常见原因。',
    '能用一个带测量口径的数字介绍自己的作品。',
  ],
  sources: [
    ['Consensys：Core ZK Engineer - Linea（2026 年 1 月已下架）', 'https://builtin.com/job/core-zk-engineer-linea/7821615'],
    ['Succinct：Senior Cryptography Engineer（2025 年 12 月已下架）', 'https://builtin.com/job/senior-cryptography-engineer/4468865'],
    ['Axiom：ZK Proof Engineer', 'https://www.jobsincrypto.xyz/jobs/axiom_zk-proof-engineer_d5d651ec'],
    ['Snarkify：Senior Software Engineer - CUDA', 'https://builtin.com/job/senior-software-engineer-cuda/4715535'],
    ['Succinct：Interviewing at Succinct（2025 年 11 月，存档）', 'https://web.archive.org/web/20251216053725/https://blog.succinct.xyz/interviewing-at-succinct/'],
    ['Ethereum Foundation：Shipping an L1 zkEVM #1: Realtime Proving', 'https://blog.ethereum.org/2025/07/10/realtime-proving'],
    ['Trail of Bits：A deep dive into Axiom’s Halo2 circuits', 'https://blog.trailofbits.com/2025/05/30/a-deep-dive-into-axioms-halo2-circuits/'],
  ]
});
})();
