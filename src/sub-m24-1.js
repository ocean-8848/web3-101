/* ---------- M24 公链与基础设施（1/4）：M24.1 公链核心与客户端工程师 ---------- */
(() => {
CUR = 'm24-1';
roleGuide({ id: 'm24-1', role: '公链核心与客户端工程师', nav: '公链核心与客户端工程师', title: 'M24.1 公链核心与客户端工程师：面试指导', desc: '讲清最终性、罚没与不活跃泄漏，手写 LMD-GHOST 分叉选择，说清区块导入与 Engine API，排查升级后的客户端分叉；15 道高频题',
  jd: [
    ['Go 或 Rust 系统编程，熟悉并发与分布式系统（2026 年不少新岗位写明 Rust 优先）', '现场写代码：一道数据结构题，或直接手写分叉选择、Merkle 证明校验；追问 goroutine / async 运行时、锁竞争、内存占用', '一个带测试和基准的 Go 或 Rust 项目；最好是给 Geth、Reth、Lighthouse、Prysm 这类客户端合入的 PR'],
    ['深入理解 EVM 与执行层：交易执行、Gas 计量、状态访问', '问状态怎么存、冷热存储槽、快照同步凭什么可信；给一个区块问你怎么复现它的执行结果', '用 <code>debug_traceBlockByHash</code> 跑一个真实区块，能讲清某笔交易的 Gas 花在哪（<a href="#m02-1">M02.1</a>、<a href="#m04-2">M04.2</a>）'],
    ['理解共识机制（PoS、BFT）与最终性', '问 slot / epoch / justified / finalized、罚没条件、不活跃泄漏；常让你手写或讲解 LMD-GHOST 分叉选择', '本篇实操题：LMD-GHOST 带测试，能讲清提议者加成和 proto-array 增量更新（<a href="#m04-3">M04.3</a>）'],
    ['P2P 网络：libp2p、devp2p、Kademlia、GossipSub', '问节点发现、gossip 前的校验、日蚀攻击、带宽和消息放大', '读懂 <a href="#m04-14">M04.14</a>，能画出一个区块从提议者到全网的传播路径和每一步的校验'],
    ['能读懂并实现 EIP 和协议规范，参与测试网与硬分叉', '问最近一次升级（如 2025 年的 Pectra、Fusaka）里某个 EIP 你会怎么实现、怎么测；问 hive、spec tests 这类测试套件', '一份 EIP 实现笔记：改了哪些模块、加了哪些测试；或参加以太坊协议学者计划（EPF）的项目报告'],
    ['排查同步、状态管理和交易处理里的复杂问题；性能分析与调优', '场景题：升级后节点分叉、同步卡住、内存暴涨，你先看什么', '一份 pprof 或火焰图分析：区块导入延迟从多少降到多少，瓶颈在哪'],
    ['L2 节点与排序器经验（OP Stack、Arbitrum Nitro、Reth 定制）加分', '问 unsafe / safe / finalized 怎么推导、排序器宕机怎么办、DA 怎么选', '本地起一条 OP Stack devnet，测出 unsafe 与 safe 的高度差，停掉 batcher 观察现象（<a href="#m04-12">M04.12</a>）'],
  ],
  titles: [
    { id: 'consensus', n: '区块链底层开发工程师（共识与网络）', en: 'Protocol Engineer, Consensus', alias: ['Software Engineer, Consensus', 'Blockchain Core Developer', 'Software Engineer, Node', 'Staff Engineer, AvalancheGo', '区块链开发工程师（共识算法方向）', '高级区块链协议工程师'],
      who: '给一条链的节点写共识、P2P 和同步代码，产出能上主网的客户端版本、协议改动和测试。',
      week: ['实现或评审一个协议改动，例如 Anza 的 Alpenglow 共识、Avalanche 的网络升级：从规范到代码到测试。', '在本地或测试网起多节点集群做故障注入：断网、加延迟、一半节点重启，看链能不能继续出块和最终确定。', '查一个测试网或主网问题：节点分叉、同步卡住、peer 数掉光；读日志和指标，写出复现用例。', '审同事和社区的 PR，重点看确定性、边界条件和升级兼容。', '升级周值班：盯激活高度前后的出块、投票和分叉选择。'],
      not: '不写合约和 DApp。不运维 RPC 集群和验证者，那是 <a href="#m24-4">M24.4</a>；OKX 的“区块链节点开发工程师”偏这一类，主要改 Geth、Bitcoin Core 支持业务 RPC。不做证明系统，那是 <a href="#m24-2">M24.2</a>；不做跨链桥，那是 <a href="#m24-3">M24.3</a>。和协议研究员的区别：研究员写论文和规范，这个岗位把规范写成能上主网的代码。',
      duties: [
        ['Anza：设计、实现、优化 Solana 的共识机制，提升吞吐和稳定性；写压力测试、故障注入和性能基准', '改 Agave 客户端的投票、出块和最终确定路径；每个改动配多节点仿真和基准，对比改动前后的出块延迟', '讲一种 BFT 协议（Tendermint、HotStuff）的安全性和活性条件；追问网络分区时会发生什么', '一个带故障注入测试的共识实现：本篇 LMD-GHOST 实操题，或一个最小 Tendermint（<a href="#m01-3">M01.3</a>、<a href="#m04-3">M04.3</a>）'],
        ['Matter Labs：负责节点的一个核心系统（P2P、共识、RPC、排序器或存储）；把协议改动从规范做到运行中的系统，不破坏升级路径', '读规范、写设计文档、实现、加属性测试和模糊测试；保证新旧版本节点能共存到激活高度', '给一个协议改动，问怎么灰度和回滚；问怎么用类型系统让非法状态写不出来', '一份 EIP 或协议改动的实现笔记：改了哪些模块、加了哪些测试、激活怎么切换'],
        ['Ava Labs：做 AvalancheGo 的全职维护者，负责共识、P2P、状态同步、VM 插件接口和 C-Chain EVM 集成；网络升级时任技术负责人', '合并团队和社区的贡献；排协调升级的时间表；处理同步和网络层的线上问题', '场景题：升级后一批节点停在同一高度；资深岗追问怎么管外部贡献和发布节奏', '给 Geth、Lighthouse、Agave、AvalancheGo 这类客户端合入的 PR（<a href="#m04-14">M04.14</a>）'],
        ['国内交易所公链团队：负责 P2P 网络、虚拟机、节点、存储模块；做治理、质押、验证人选举和奖惩；优化出块速度、TPS 和同步性能', '在 Cosmos SDK 或 Geth 分叉上改模块；写 libp2p / Kademlia 的节点发现和 gossip 传播；压测 TPS 和同步速度', '问 Kademlia 怎么找节点、gossip 怎么防消息放大；问 MPT 和 LevelDB / RocksDB 的状态快照与裁剪', '本地起一条 4 节点链，测出块时间和同步速度，写一页瓶颈分析'],
      ],
      lv: ['初级 / 中级（BNB Chain 写 2–3 年）：Go 或 Rust 基本功、并发和网络编程；能讲清 PoS 和一种 BFT；现场写一个带边界处理的小模块。', '资深 / Staff（Sei、Arch Network 写 5 年以上）：多考协议改动的设计取舍、带一次升级、当维护者（审外部 PR、排发布）、性能调优，以及主网分叉事故怎么处置。'],
      must: ['节点收到一个父块未知的新区块，你的同步代码怎么处理？怎么防止被大量无效区块拖垮？', '把共识从概率最终性换成确定性最终性（例如 Solana 的 Alpenglow），节点哪些模块要改？升级当天怎么切换？', '主网上你的 gossip 层出现消息放大，带宽突然翻倍。你怎么定位，先改哪一层？'],
      study: ['m01-3', 'm04-3', 'm04-14', 'm04-2', 'm06-5'],
      src: [['Anza · Senior Software Engineer, Consensus', 'https://apply.workable.com/anza-xyz/j/D7974B0A15', '2026-01'], ['Ava Labs · Staff Engineer, AvalancheGo', 'https://jobs.ashbyhq.com/ava-labs/ca82ab76-549e-4002-8b3a-d7dc87437651', '2026-08'], ['Matter Labs · Software Engineer, Node', 'https://jobs.ashbyhq.com/matter-labs/23235c26-230f-42fe-a538-1a82dc18ca92', '2026-11'], ['Sei Labs · Protocol Software Engineer - Consensus（2025-05 发布，2026-12 仍在招）', 'https://jobs.ashbyhq.com/sei-labs/72cd8b10-46a3-4eff-a7ec-209843640ecc', '2026-12'], ['BNB Chain · BlockChain Core Developer（已截止）', 'https://jobs.bnbchain.org/companies/bnb-chain/jobs/84546177-blockchain-core-developer', '2026-06'], ['CMC 前 15 交易所 · 区块链开发工程师（共识算法方向）', 'https://github.com/rebase-network/who-is-hiring/issues/998', '2025-12'], ['Arch Network · 高级区块链协议工程师（Go / Rust，中国大陆远程）', 'https://github.com/rebase-network/who-is-hiring/issues/1347', '2026-11']] },
    { id: 'execution', n: '执行层 / EVM 客户端工程师', en: 'Core Protocol Engineer (Execution Client)', alias: ['Reth Engineer', 'Rust Engineer for Reth', 'Golang/Blockchain Engineer', 'EVM 协议工程师', '区块链高级开发工程师（执行引擎）'],
      who: '改造和扩展 Geth、Reth 这类执行客户端，产出新预编译、交易处理流水线、定制链的执行层和对应测试。',
      week: ['在 Reth 或 Geth 分叉上实现一个改动：新预编译、新交易类型或 Gas 规则调整。', '写测试：执行规范测试、差分测试（同一区块在两个客户端上结果一致）、模糊测试。', '跑基准：区块导入耗时、状态读写次数、内存峰值；用火焰图找热点。', '跟上游：rebase 上游新版本，解决冲突，把通用修复提回上游。', '和研究或产品团队对规范：新功能先写成 EIP 风格的文档再动手。'],
      not: '不写 Solidity 业务合约，那是合约工程师；不运维节点集群，那是 <a href="#m24-4">M24.4</a>。和共识工程师的分工：执行层管“一个区块执行完状态是什么”，共识层管“哪个区块算数”，两边通过 Engine API 对接。L2 团队的排序器工程师（如 OP Labs 的 Sequencing Protocol Engineer）也多是执行层出身，但 2025-12 以后能查到的公开 JD 不到 3 个，本页不单列。',
      duties: [
        ['Ritual：扩展 Geth / Reth 支持有状态预编译；实现并行执行；解决状态访问冲突；实现 EIP', '写一个新预编译：定输入输出、Gas 计价和失败语义；给并行执行加冲突检测，冲突的交易回退重跑', '问 EVM 的调用栈、存储读写和 Gas 计量；问一个预编译怎么定价才不被 DoS', '一个在 Reth 或 revm 上加自定义预编译的仓库，带测试和 Gas 基准（<a href="#m02-1">M02.1</a>、<a href="#m02-7">M02.7</a>）'],
        ['Conduit：设计、构建、扩展基于 Reth 的执行客户端；给 Reth 上游贡献 PR、SDK 和库；按客户需求定制 Reth', '给托管的 L2 链改 Reth：接内部云设施、加 tracer、调内存和网络；把通用修复提回上游', '读一段 Reth 代码讲数据流；问 debug / trace 接口怎么实现', '一个合入 Reth 的 PR。Conduit 把“对 Reth 有实际贡献”写成必须项'],
        ['Injective：开发 Cosmos SDK 链的核心模块（订单簿、撮合、L2 执行环境）；要求熟悉 Geth 或 Erigon', '在链的状态机里写模块：每个区块里撮合订单、更新状态；保证所有节点算出的结果完全一致', '问链上代码为什么必须确定性：map 遍历、浮点数、本地时间各会出什么问题', '一个 Cosmos SDK 自定义模块，或一份 Geth 区块处理流程的读码笔记（<a href="#m06-10">M06.10</a>）'],
        ['deltaping labs（深圳）：参与自研底层平台的网络通信、数据同步、任务调度和执行引擎；用并行化执行提升吞吐', '设计执行引擎的并行调度：哪些交易能同时跑，冲突怎么检测；压测吞吐和延迟', '问乐观并行执行（Block-STM）和预先声明读写集各有什么取舍', '一个小型并行执行 demo：同一批交易串行和并行结果一致，附吞吐对比'],
      ],
      lv: ['初级 / 中级（Conduit 写 3–5 年）：Rust 或 Go 熟练，能读懂 EVM 和客户端代码，会写测试和基准；有合入上游的 PR 很加分。', '资深：多考执行层的设计取舍（并行执行、状态访问、Gas 定价）、怎么长期维护一个分叉并跟住上游、怎么证明改动不会让节点分叉。'],
      must: ['你给 Reth 加了一个新预编译。Gas 怎么定？怎么证明它在所有节点上结果一致？', '你维护的 Geth 分叉落后上游三个版本，其中一个是硬分叉版本。你的合并计划是什么？', '同一个区块在你的客户端和 Geth 上算出的状态根不同。你怎么定位到第一笔出错的交易？'],
      study: ['m02-1', 'm04-2', 'm02-7', 'm02-13', 'm06-5'],
      src: [['Ritual · Core Protocol Engineer（2025-01 发布，2026-12 仍在招）', 'https://job-boards.greenhouse.io/ritual/jobs/4614221007', '2026-12'], ['Conduit · Reth Engineer（2026-05 下架）', 'https://builtin.com/job/reth-engineer/7213388', '2026-05'], ['Injective Labs · Golang/Blockchain Engineer', 'https://jobs.ashbyhq.com/injective/d6d572f0-dab6-4045-826a-aa5cbc78c9c8', '2026-11'], ['deltaping labs · 区块链高级开发工程师（深圳）', 'https://github.com/rebase-network/who-is-hiring/issues/1166', '2026-05']] },
    { id: 'storage', n: '存储与性能工程师（公链客户端）', en: 'Software Engineer, Storage', alias: ['Protocol Software Engineer - Storage', 'AccountsDB Engineer', 'Senior Software Engineer (Zig/Rust)', '公链性能优化工程师'],
      who: '负责节点里存状态的那一层和整机性能，产出更快的读写路径、更小的内存和磁盘占用、可复现的基准。',
      week: ['看基准看板：区块处理耗时、写放大、内存峰值；哪项回退了就查哪项。', '改一条存储路径：账户索引、读写缓存、快照生成或加载。', '调后台任务：刷盘、清理、压缩、裁剪，让高负载下资源占用仍然平稳。', '用 perf 和火焰图找热点；每个优化附前后对比数据。', '和执行层、共识层同事对接口：状态读写怎么批量，快照什么时候拍。'],
      not: '不当 DBA 调数据库参数；不做 RPC 和索引服务扩容，那是 <a href="#m24-4">M24.4</a>；不做链上数据分析。常和执行层工程师同组：执行层关心“算对”，这个岗位关心“算得快、存得下”。',
      duties: [
        ['Anza：设计、实现、优化 AccountsDB 的核心存储路径（账户文件布局、账户索引、读写缓存）；降低内存和磁盘占用；优化快照生成和加载', '改账户文件格式和索引结构；缩短启动时重建索引的时间；控制刷盘和清理带来的写放大', '问 LSM 树和追加写存储的取舍；问快照怎么做才能让新节点启动快又可信', '一个存储小项目：键值存储加快照和崩溃恢复，附写放大测量（<a href="#m01-2">M01.2</a>）'],
        ['Sei Labs：存储团队的 EVM 协议工程师，负责 Sei EVM 端到端性能；要求 2 年以上 EVM 专项和 L1 性能经验', '从交易执行一路追到落盘：哪里多读了状态、哪里写放大；改状态存储把 TPS 提上去', '问以太坊 MPT 为什么慢、扁平化存储和快照怎么帮忙；问并行 EVM 下状态冲突怎么处理', '一份 MPT 与扁平 KV 的读写次数对比；或一份火焰图分析：区块导入从多少毫秒降到多少（<a href="#m04-2">M04.2</a>）'],
        ['Syndica：用 Zig 从零写 Solana 验证者客户端 Sig；读懂 Agave 的 Rust 实现再翻译和优化；用 SIMD 等手段做性能研究', '对照 Agave 读代码，写同等功能的 Zig 模块；每个组件配基准和测试', '现场读一段 Rust 代码讲它做了什么；问内存分配、缓存局部性、SIMD 能用在哪里', '一个带基准的系统级项目（Rust、Zig 或 C++），能讲清一次两倍以上的提速是怎么来的（<a href="#m06-8">M06.8</a>）'],
      ],
      lv: ['初级 / 中级：数据结构和操作系统基本功（页缓存、mmap、fsync），会用 profiler；能讲清 LSM 树和 B 树。', '资深（Sei 写 5 年以上）：多考存储引擎设计、状态增长的长期方案（裁剪、过期、无状态）、怎么拆性能目标、怎么保证优化不破坏共识确定性。'],
      must: ['账户状态持续增长，验证者硬件快扛不住。你会从哪几条路降内存和磁盘？各有什么代价？', '节点重启后重建账户索引太慢。你怎么缩短？怎么证明重建结果和重启前一致？', '一次存储优化让 TPS 涨了 30%，但测试网有一个节点状态根不一致。你先怀疑什么？'],
      study: ['m01-2', 'm04-2', 'm06-6', 'm06-8', 'm02-7'],
      src: [['Anza · Software Engineer, Storage', 'https://apply.workable.com/anza-xyz/j/F834647187', '2026-11'], ['Sei Labs · Protocol Software Engineer - Storage', 'https://jobs.ashbyhq.com/sei-labs/765a0eca-f868-4ed2-a1ac-98911e1e2b7b', '2026-05'], ['Syndica · Senior Software Engineer (Zig/Rust)（Solana Jobs 2026-11 重新上架）', 'https://jobs.solana.com/companies/syndica/jobs/99283452-senior-software-engineer-zig-rust', '2026-11']] },
  ],
  rounds: [
    ['招聘方 / 猎头初筛', '电话或视频 20–30 分钟', '主语言（Go、Rust）、做过哪层（执行、共识、P2P、L2 节点）、开源贡献、远程时区', '只做过 DApp 或合约，却说不出自己读过哪个客户端的代码'],
    ['技术面：协议知识', '视频 45–60 分钟', '共识与最终性、罚没、分叉选择、Engine API、状态存储与同步、Rollup 安全前提', '概念对但没有数量级：说不出最终确定大约多久、多少质押被罚才会扣光'],
    ['编码：在线测评、现场编码或 take-home', '在线测评约 90–120 分钟，或现场 60 分钟，或 take-home 若干小时', '数据结构与并发题；或贴近客户端的题：分叉选择、Merkle 证明、消息去重、限速', '只写主路径，不处理未知父块、重复消息、平票这类边界；没有测试'],
    ['团队面：项目与开源深挖', '60 分钟，常有 2–3 位客户端工程师', '讲一个你改过的模块或 PR；一次线上事故或升级；代码评审的习惯', '贡献说不清是自己做的哪一部分；不熟悉公开协作（规范讨论、ACD 会议、发布流程）'],
    ['负责人 / 文化面', '30–45 分钟', '远程异步协作、硬分叉前后的值班强度、开源与公司利益冲突时怎么取舍', '对“升级当天全员在线、事故时公开写复盘”没有准备'],
  ],
  roundsNote: '<p>客户端团队人少、招人慢，很多人是先当开源贡献者再被招进去。以太坊协议学者计划（EPF）每期约 5 个月（第 7 期为 2026 年 6–11 月），以太坊基金会的公告说往期学员有人加入了客户端团队。海外团队的流程在 Glassdoor 上能看到的多是候选人自述：例如有 Nethermind 分布式系统岗候选人回忆“Codility 3 题共 120 分钟，再加一轮和工程师的现场编码”，有 Offchain Labs 候选人回忆“初筛、take-home、技术面”。国内公链团队的常见做法是 3–4 轮：算法题 + Go 或 Rust 基础，再深挖共识和项目。各公司的具体题目没有可靠的公开来源，下面写的是 JD 和面经里反复出现的方向。年限要求差别很大：BNB Chain 2026 年的核心开发岗写 2–3 年，资深岗常写 5 年以上。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '区块、交易、默克尔树、共识机制补基础；手算一次“区块从出块到最终确定要多久”', ['m01-1', 'm01-2', 'm01-3']],
      ['第 3–5 天', '以太坊两层架构、Engine API、状态存储；PoS 的奖惩、罚没、不活跃泄漏；做本篇实操题', ['m04-2', 'm04-3']],
      ['第 6–7 天', 'P2P：devp2p、libp2p / GossipSub、节点发现、PeerDAS；画一个区块的传播与校验路径', ['m04-14', 'm04-6']],
      ['第 8–10 天', 'Rollup 与 DA：派生规则、欺诈证明、排序器故障、应用链方案', ['m04-4', 'm04-5', 'm04-12']],
      ['第 11–12 天', '比特币：UTXO、SegWit / Taproot、闪电网络（非比特币团队可压缩到 1 天）', ['m06-1', 'm06-2', 'm06-3']],
      ['第 13–14 天', '复盘 2024 年 Nethermind、2025 年 Holesky、2025 年 Prysm 三次客户端事故；按本页模拟面试出声练两遍', ['m04-3', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '基础与语言：区块、默克尔树、共识；用 Go 或 Rust 写一个带测试的小项目（Merkle 证明校验）', ['m01-1', 'm01-2', 'm01-3', 'm01-6', 'm06-5']],
      ['第 2 周', '以太坊客户端：两层架构、Engine API、EVM 执行、状态存储与同步；本地跑一对执行层 + 共识层客户端并读日志', ['m02-1', 'm04-2', 'm04-6']],
      ['第 3 周', '共识与网络：PoS、分叉选择、罚没、不活跃泄漏、P2P；完成 LMD-GHOST 实操题，再挑一个客户端的 good first issue 提 PR', ['m04-3', 'm04-13', 'm04-14']],
      ['第 4 周（前半）', 'L2 与扩容：Rollup、DA、OP Stack devnet、欺诈证明；比特币三篇快速过一遍', ['m04-4', 'm04-5', 'm04-12', 'm06-1', 'm06-2']],
      ['第 4 周（后半）', '整理作品 README 和 PR 链接，按本页 15 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 共识、分叉选择与最终性 ---------- */
    { sub: '共识、分叉选择与最终性', q: '以太坊 PoS 里 slot、epoch、justified、finalized 分别是什么？一个区块从产生到最终确定大约要多久？', lv: '初', type: '八股',
      pts: ['1 个 slot = 12 秒，最多出一个块；32 个 slot = 1 个 epoch ≈ 6.4 分钟。每个 epoch 的第一个 slot 是检查点。', '检查点获得 2/3 质押的证明投票，变为 justified；下一个检查点也被 justified 后，前一个变为 finalized。', '算一算（示例）：区块在 epoch N 的第 6 个 slot 产生，到 epoch N 结束还剩 26 × 12 = 312 秒；再过两个 epoch（2 × 384 秒），它的后代检查点被最终确定，累计 1,080 秒 = 18 分钟。实践中常见观测值约 13–15 分钟。', '要推翻已最终确定的区块，至少 1/3 的质押要因冲突投票被罚没，这就是“经济最终性”。', '链头由 LMD-GHOST 分叉选择决定，最终性由 Casper FFG 决定；客户端对外用 <code>finalized</code> / <code>safe</code> 区块标签暴露这两层结果。'],
      fu: ['为什么门槛是 2/3，而不是过半？', '超过 1/3 的验证者离线时，链还会出块吗？最终性会怎样？'],
      trap: '以为“出块即不可逆”或“等 6 个确认就够”。finalized 之前的块都可能被重组。', ref: ['m01-3', 'm04-2'] },
    { sub: '共识、分叉选择与最终性', q: '以太坊 PoS 有哪几种可罚没的行为？为什么说罚没惩罚的是“协同作恶”，而不是孤立事故？', lv: '中', type: '八股',
      pts: ['三种行为：双重提议（同一 slot 签两个块）、双重投票（同一目标 epoch 投两票）、环绕投票（一票的区间包住另一票的区间）。', '被罚没的验证者立即被踢出，约 36 天后才能提款，期间还要承担离线惩罚。', '相关性罚金与同一时期被罚没的总质押占比成正比。算一算（示例，全网质押 3,400 万 ETH）：单独一个验证者被罚，相关性罚金 ≈ 32 × 3 × 32 ÷ 34,000,000 ≈ 0.00009 ETH；1% 的质押同时被罚，每个验证者约损失 0.96 ETH；1/3 同时被罚，有效余额被全部扣光。', '对客户端工程师的含义：客户端 bug 是最典型的“相关性”来源。占比超过 1/3 的客户端出错会让链失去最终性；超过 2/3 且接受了无效块，错误的链可能被最终确定，运营者切回正确链时会因环绕投票被罚。所以客户端多样性是安全问题，不是口号。'],
      fu: ['偶尔离线和被罚没，哪个损失更大？为什么不该为了在线率做主备双开？', '客户端的防罚没数据库（slashing protection DB）记录什么？为什么迁移验证者时不能丢？'],
      trap: '说“被罚没就会丢掉全部 32 ETH”。孤立事故的损失通常很小，只有大规模同时罚没才会扣光。', ref: ['m04-3', 'm04-13'] },
    { sub: '共识、分叉选择与最终性', q: 'Tendermint 类 BFT 链和以太坊在网络分裂时表现有什么不同？以太坊的“不活跃泄漏”是怎么让链恢复最终性的？', lv: '中', type: '八股',
      pts: ['投票型 BFT 要求 n ≥ 3f + 1，法定人数超过 2/3，两个冲突的决定不可能同时拿到法定人数。算一算（示例）：100 个等权验证者，f ≤ 33，确认一个块至少要 67 票；攻击者控制 34 个就能让链停下，控制 67 个就能确认任意块。', 'Tendermint（CometBFT）提交即最终；凑不齐 2/3 时停链而不是分叉，选择的是安全优先。', '以太坊凑不齐 2/3 时继续出块但不最终确定，选择的是可用性优先。连续超过 4 个 epoch 无法最终确定时，启动不活跃泄漏。', '泄漏按“不活跃分数 × 有效余额”扣没有正确投票的验证者，离线越久扣得越快，直到在线质押重新超过 2/3，恢复最终确定。', '工程代价：长时间不最终确定时，客户端要保存大量未最终确定的分支和状态。2025 年 2 月 Holesky 测试网近两周无法最终确定，Lighthouse 的复盘提到磁盘从约 20 GB 涨到超过 1 TB、多次内存溢出，事后专门做了修复。'],
      fu: ['对交易所充值来说，“停链”和“不最终确定”分别意味着什么？', '长期不最终确定时，客户端的数据库和内存为什么会膨胀？'],
      trap: '说“BFT 能容忍一半节点作恶”。投票型 BFT 只能容忍少于 1/3 的拜占庭权重。', ref: ['m01-3', 'm04-3', 'm06-10'] },
    { sub: '共识、分叉选择与最终性', q: '实现 LMD-GHOST 分叉选择：给出区块树和每个验证者的最新投票，求链头。说明提议者加成和 justified 检查点各起什么作用。', lv: '高', type: '手写代码',
      pts: ['LMD（Latest Message Driven）：每个验证者只算最新一票，按有效余额加权；更旧 epoch 的票不能覆盖新票。', 'GHOST：从最新的 justified 检查点出发，每一层走向子树权重最大的孩子，直到叶子；平票取 root 较大者，保证所有节点算出同一个结果。', '子树权重 = 直接得票 + 所有子孙的得票。朴素实现每次 O(区块数 + 验证者数)；Lighthouse、Prysm 用 proto-array：把投票变化算成增量（delta），按数组从叶到根回传一次，只更新变化的部分。', '提议者加成（proposer boost）：当前 slot 内按时（前 4 秒）到达的区块临时获得一个 slot 委员会权重 40% 的加成，用来抵御平衡攻击和事后揭示的短程重组；slot 结束清零。', '边界：投给未知区块的证明先排队；父块未知的区块先缓存并向对等节点请求；被证明双重投票的验证者，权重从分叉选择里移除。'],
      fu: ['proto-array 为什么用数组而不是指针树？投票变化时怎么增量更新？', '没有提议者加成时，攻击者怎么用少量验证者让诚实节点长期分成两半（平衡攻击）？'],
      trap: '按“最长链”或“区块数最多”选链头，或者把每个验证者的历史投票全部累加。以太坊按最新投票的质押权重选。', ref: ['m04-3', 'm01-3'] },
    /* ---------- 客户端工程 ---------- */
    { sub: '客户端工程', q: '一个新区块从 P2P 网络到成为链头，共识层和执行层各做了什么？执行层返回 SYNCING 时共识层怎么办？', lv: '中', type: '八股',
      pts: ['共识层通过 GossipSub 的区块主题收到区块，先做便宜的 gossip 校验再转发：slot 不在未来、提议者签名正确、该提议者本 slot 第一个块、父块已知。完整的状态转换不阻塞转发，否则传播会慢一拍；不合格的消息不转发，并给发送方扣分。', '共识层运行状态转换，把执行负载通过 <code>engine_newPayload</code> 交给执行层；执行层执行全部交易，核对 stateRoot、receiptsRoot、gasUsed 和 blockHash，返回 <code>VALID</code>、<code>INVALID</code>、<code>SYNCING</code> 或 <code>ACCEPTED</code>。', '共识层更新分叉选择，再调用 <code>engine_forkchoiceUpdated</code> 告诉执行层 head、safe、finalized；带出块参数时，执行层开始构建下一个块。合并后执行层不自己选链头。', '乐观同步：执行层还在同步时返回 <code>SYNCING</code>，共识层先“乐观地”导入，但不能基于乐观链头出块或证明；之后执行层判定 <code>INVALID</code>，要把这个块和所有后代标为无效，按 <code>latestValidHash</code> 回退并重算链头。', '时间预算：证明者在 slot 第 4 秒投票，区块必须在这之前到达并验证完，否则大家投给父块，这个块很可能被重组。区块导入延迟是客户端最重要的性能指标之一。'],
      fu: ['为什么 gossip 校验不做完整执行？做了会有什么后果？', '执行层返回 INVALID 时，<code>latestValidHash</code> 用来做什么？'],
      trap: '说“执行层收到区块后自己决定链头”。合并后链头完全由共识层的分叉选择决定，通过 forkchoiceUpdated 告诉执行层。', ref: ['m04-2', 'm04-14'] },
    { sub: '客户端工程', q: '以太坊执行客户端是怎么存状态的？为什么“状态增长”是公链的难题？同步一个新节点有哪几种方式？', lv: '高', type: '八股',
      pts: ['逻辑结构：世界状态是“地址 → 账户（nonce、balance、storageRoot、codeHash）”的 MPT，每个合约另有一棵存储树；stateRoot 写进区块头，两个节点比一个 32 字节哈希就知道状态是否一致。', '物理存储：树节点存进键值数据库。沿 MPT 逐层查要多次随机读盘，所以主流客户端另存一份“地址 / 槽位 → 值”的扁平数据加速读取（如 Geth 的快照层、Erigon 和 Reth 的扁平表），树只用来算根和出证明。全节点只保留最近一段的状态，任意历史状态要归档节点。', '状态增长难：合约存储写进去就长期占着，没有租金；每个全节点都要存，每笔交易都要随机读。状态越大，对磁盘随机读 IOPS 要求越高，慢盘会一直追不上链头。提高 Gas 上限也会加快增长，所以每次提 Gas 上限都要先看客户端的状态访问性能。', '同步方式：执行层有全量同步（从创世重放，数天到数周）、快照同步（Geth 的 snap，先下载近期状态再补齐校验，几小时到一天）；共识层用检查点同步，从可信的已最终确定检查点开始，几分钟完成。轻客户端（如 Helios）只跟踪同步委员会签过的区块头，数据靠证明自己验证。', '路线：EIP-4444 删的是历史（2025 年 7 月起执行客户端已支持删除合并前的区块历史），不会让当前状态变小；无状态客户端（区块附带见证，用 Verkle 树或二叉树替换 MPT）仍在研究中。'],
      fu: ['快照同步没有重放历史交易，它凭什么相信下载来的状态是对的？', '无状态客户端为什么要先换掉 MPT？（MPT 是十六叉树，见证太大。）'],
      trap: '把“状态”和“历史”混为一谈。EIP-4444 删的是旧区块和收据，不会让当前状态变小；全节点也回答不了任意历史区块的状态查询。', ref: ['m04-2', 'm04-14', 'm01-2'] },
    { sub: '客户端工程', q: '主网升级激活 20 分钟后，你维护的执行客户端有一批节点报“invalid block”并停在同一高度，其他客户端正常出块。你是这个客户端的工程师，怎么处理？', lv: '高', type: '场景排障',
      pts: ['先判断是哪种错：你的客户端“拒绝了有效块”（2024 年 1 月 Nethermind 1.23.0–1.25.1 那样，只有自己的用户卡住），还是其他客户端“接受了无效块”（2025 年 2 月 Holesky 上 Geth、Nethermind、Besu 因 depositContractAddress 配置错误接受了无效块，Erigon 和 Reth 拒绝）。对错只看协议规范，不看多数。', '定位：拿到出问题的区块，在你的客户端和一个参考客户端上分别跑 <code>debug_traceBlockByHash</code>，逐交易比状态差异，找到第一笔结果不同的交易，再逐个 opcode 对比 trace。同时查本次升级的链配置：激活时间、系统合约地址、新预编译、新交易类型。', '止血：尽快在客户端团队的公开渠道和运营者渠道发公告：临时切换到另一个执行客户端，或回滚到上一个支持本次升级的版本；修复后发 hotfix，说明是否需要重新同步。绝不能建议验证者删除防罚没数据库。', '评估影响：看你的客户端在验证者里的占比。超过 1/3 出错会让链失去最终性；如果是“接受了无效块”且超过 2/3，错误的链可能被最终确定。已经跟上无效链的共识层节点，可能需要标记坏区块才能回到正确的链（Holesky 之后 Lighthouse 加了排除指定区块根的选项）。', '复盘：把这个区块做成回归用例（如 execution-spec-tests 或 hive），给新 EIP 加差分模糊测试；公开写事故报告：时间线、根因、影响、改进。'],
      fu: ['为什么“接受了无效块”比“拒绝了有效块”危险得多？', '为什么测试网跑了一个月没有触发的 bug，上主网后触发了？（2025 年 12 月 Prysm 的事故就是这样。）'],
      trap: '只看自己节点的日志就下结论，或者认为“多数客户端接受了就是对的”。也不要一上来让所有用户重新同步，那会让问题持续更久。', ref: ['m04-2', 'm04-3', 'm04-6'] },
    /* ---------- Rollup 与数据可用性 ---------- */
    { sub: 'Rollup 与数据可用性', q: '什么是数据可用性（DA）？Rollup、Validium 和 Optimium 有什么区别？EIP-4844 的 blob 为什么能让 L2 变便宜？', lv: '初', type: '八股',
      pts: ['DA 回答的是：重建状态所需的交易数据，是不是任何人都拿得到。', '没有数据，挑战者无法构造欺诈证明，用户也算不出自己的余额、无法自行提款。所以 DA 和证明同样重要。', 'Rollup 把数据发布到 L1；Validium 是 ZK 证明 + 数据放链下；Optimium 是欺诈证明 + 数据放外部 DA 委员会。后两者更便宜，但安全取决于外部 DA。', 'blob 是独立计价的数据空间，每个 128 KB、按整块收费，约 18 天后被共识节点删除。算一算（示例，blob gas 1 gwei、ETH = 3,000 美元）：一个 blob ≈ 0.39 美元，装约 3,276 笔压缩交易，每笔约 0.00012 美元；只装 300 笔时每笔约 0.0013 美元，贵约 10 倍。', '模块化区块链把执行、结算、共识、DA 拆开，整体安全取决于最弱的一层。'],
      fu: ['有 ZK 证明的 Validium，链下数据丢了会怎样？', '2025 年 12 月 Fusaka 升级引入 PeerDAS 后，节点不再下载全部 blob，为什么还能确认数据可用？'],
      trap: '认为“有 ZK 证明就绝对安全”。证明只保证计算正确，数据不可得时用户仍可能无法退出。', ref: ['m04-4', 'm04-5', 'm04-14'] },
    { sub: 'Rollup 与数据可用性', q: 'OP Stack 节点怎么推导出 unsafe、safe、finalized 三个链头？下游系统入账应该看哪一层？', lv: '中', type: '八股',
      pts: ['unsafe：排序器出块后通过 P2P 直接广播给其他节点，数据还没上 L1，顺序仍可能改变。', 'safe：节点从 L1 读到这批交易数据（calldata 或 blob），按派生规则（derivation）独立推出同样的 L2 区块。', 'finalized：推出这个 L2 块所用的 L1 数据所在的 L1 区块已经最终确定，此后顺序不可更改。', '排序器广播的 unsafe 块和从 L1 推出来的不一致时，以 L1 派生结果为准，unsafe 链被重组。这就是 L2 的“真相在 L1”。', '入账规则：不用 unsafe；至少等 safe，大额等 finalized。乐观 Rollup 约 7 天的挑战期只影响通过官方桥从 L2 提款到 L1，不影响 L2 内部到账。'],
      fu: ['排序器能偷用户的钱吗？它能做哪些坏事？', 'ZK Rollup 的 L1 合约为什么分“提交、证明、执行”几步？'],
      trap: '把 L2 回执里的 status = 1 当作已到账。那只是排序器的软确认。', ref: ['m04-5', 'm04-12'] },
    { sub: 'Rollup 与数据可用性', q: '乐观 Rollup 的交互式欺诈证明是怎么工作的？它的安全前提是什么？', lv: '中', type: '八股',
      pts: ['提议者把状态根提交到 L1；挑战期内，任何人都可以对它发起挑战。', '双方对执行轨迹做二分：每轮把有分歧的区间砍半，最后缩到一条指令，由 L1 合约执行这一步来裁决。算一算（示例）：20 亿步的轨迹需要 ⌈log₂(2×10⁹)⌉ = 31 轮；每方每轮用 1 小时，最多约 62 小时，远小于 7 天。', '安全前提是“至少一个诚实挑战者”在挑战期内在线，并且拿得到数据（又回到 DA）。', '工程现实：要看欺诈证明是否已上线、是否无需许可、谁能升级合约。OP Mainnet 2024 年 6 月上线无需许可的故障证明，Arbitrum One 2025 年 2 月启用 BoLD；L2BEAT 的 Stage 0/1/2 评估的就是这些。'],
      fu: ['欺诈证明还没开放的“乐观 Rollup”，实际上在信任谁？', '为什么要把执行轨迹编译到一个简单的虚拟机（如 MIPS、RISC-V、WASM）里再二分？'],
      trap: '说“乐观 Rollup 每笔交易都要等 7 天”，或者忽略“证明系统未上线时，安全实际依赖运营者诚实”。', ref: ['m04-5', 'm04-4'] },
    { sub: 'Rollup 与数据可用性', q: '你在一条 OP Stack 链的核心团队值班：排序器已经 2 小时没出块，用户急着提款。你怎么查、怎么恢复、怎么告诉用户？', lv: '中', type: '场景排障',
      pts: ['先分层定位：unsafe head 不涨，问题在排序器本身（排序节点或执行引擎）；unsafe 在涨但 safe 不涨，问题在 batcher（L1 账户余额、blob 费用、L1 RPC）；排序器选 L1 origin 依赖 L1 节点，L1 RPC 故障也会让出块停滞或只能出空块。', '高可用：如果用了多排序器加领导选举（OP 的 op-conductor 基于 Raft），查领导切换是否卡住；恢复时保证同一高度不会出现两个不同的 unsafe 块。', '告诉用户逃生通道：强制包含。把交易直接提交到 L1 上的 Rollup 合约（OP Stack 的 OptimismPortal、Arbitrum 的 Delayed Inbox），超过窗口后必须被纳入（示例：OP Stack 约 12 小时、Arbitrum 约 24 小时，以官方文档为准）。', '保护下游：依赖价格的协议要读排序器状态，恢复后设宽限期，避免恢复瞬间用陈旧价格清算用户；软确认交易可能被重排，下游按 safe 或 finalized 重新核对。', '复盘：给每一层加告警（unsafe 出块间隔、unsafe 与 safe 高度差、batcher 余额、L1 RPC 健康），写进应急手册。'],
      fu: ['排序器是在审查某些地址而不是宕机，你怎么判断？', '为什么预言机价格在 L2 上要额外检查排序器状态？'],
      trap: '回答“只能等官方恢复”。强制包含是设计好的逃生通道，排序器只能拖延，不能永久审查。', ref: ['m04-5', 'm04-12', 'm04-11'] },
    { sub: 'Rollup 与数据可用性', q: '公司要为一款应用发一条自己的 Rollup 应用链。请设计整体方案。', lv: '高', type: '系统设计',
      pts: ['架构：选框架（OP Stack、Arbitrum Orbit、ZK Stack，自建或 RaaS）；组件包括排序器、批次提交者（batcher）、状态根提交者（proposer）、证明系统、L1 桥合约、RPC 与索引。', 'DA 选型：以太坊 blob 是真正的 Rollup，安全最好；外部 DA 委员会是 Optimium 或 Validium，更便宜但安全降级，要写进用户文档。', '数据一致性：下游服务（充值、索引、跨链）按 safe 或 finalized 推进，不用软确认；把挑战期或证明延迟写进提款产品流程。', '故障处理：保留强制包含通道；batcher、proposer 的 L1 余额耗尽会让数据停止上链，要设余额告警；L1 桥的升级权交给多签 + 时间锁。', '监控：unsafe 与 safe 的高度差、批次提交间隔、L1 余额、状态根或证明延迟、排序器出块间隔；对照 L2BEAT 阶段自评。'],
      fu: ['把自己的代币设为 Gas 币有什么问题？', '主网每月的固定运营成本主要来自哪里？', 'blob 费用暴涨时，批次策略怎么调？'],
      trap: '以为用了 OP Stack 就自动继承以太坊的全部安全。DA 换成外部委员会、或桥升级权在项目方单签手里，安全等级会大幅下降。', ref: ['m04-12', 'm04-5', 'm04-4'] },
    /* ---------- 比特币 ---------- */
    { sub: '比特币', q: '比特币的 UTXO 模型和以太坊的账户模型有什么区别？比特币交易的手续费怎么算？', lv: '初', type: '八股',
      pts: ['比特币链上只有 UTXO：交易整枚消耗旧 UTXO、创建新 UTXO。“地址余额”是钱包把属于这个地址的 UTXO 加起来得到的。', 'UTXO 由 outpoint（txid:vout）唯一标识；节点维护的是 UTXO 集合（Bitcoin Core 的 chainstate），校验交易只需查输入是否在集合里、脚本是否通过。', '交易里没有手续费字段：手续费 = 输入合计 − 输出合计，按体积（sat/vB）竞价，和金额无关。漏写找零，差额全给矿工。', '算一算（示例，12 sat/vB，一个输入、两个输出）：P2TR 钱包约 10.5 + 57.5 + 31 + 43 = 142 vB，手续费 1,704 sat；P2PKH 钱包约 10 + 148 + 31 + 34 = 223 vB，手续费 2,676 sat，多付约 57%。'],
      fu: ['UTXO 模型为什么更容易并行校验？', '为什么 txid 不包含 witness 这么重要？'],
      trap: '说“手续费写在交易的某个字段里”，或者“手续费和转账金额成正比”。', ref: 'm06-1' },
    { sub: '比特币', q: 'SegWit 和 Taproot 分别解决了什么问题？Taproot 的密钥路径和脚本路径有什么区别？', lv: '中', type: '八股',
      pts: ['SegWit：签名移进 witness，txid 不含签名，修复了交易延展性；权重 = 非见证字节 × 4 + 见证字节，区块上限 400 万 WU；BIP143 让签名覆盖输入金额。', 'Taproot：输出公钥 Q = P + H(P‖m)·G。密钥路径只要一个 Schnorr 签名，链上看起来像单签；脚本路径只公开用到的那片叶子和默克尔路径。2021 年 11 月在区块 709,632 激活。', 'Schnorr 支持 MuSig2 和 FROST，把多签合成一个签名，既省空间，又不暴露“这是多签”。', '算一算（示例）：P2WSH 2-of-3 输入约 104.5 vB，P2TR 密钥路径（FROST 门限签名）约 57.5 vB，每个输入少约 45%。', '两者都是软分叉：老节点仍认为新交易有效（只是看不懂），这是比特币升级的基本约束。'],
      fu: ['为什么 P2TR 不一定在所有场景都更便宜？', '软分叉和硬分叉对节点升级的要求有什么不同？'],
      trap: '说“SegWit 就是把区块从 1 MB 扩到 4 MB”。上限是 400 万权重单位，只有见证数据打折。', ref: 'm06-2' },
    { sub: '比特币', q: '闪电网络怎么防止对方广播旧的通道状态？多跳付款里，中间节点为什么扣不下钱？', lv: '中', type: '八股',
      pts: ['通道是一个 2-of-2 注资输出加上不断更新的承诺交易；先签好退款交易，再广播注资交易。', '每次更新都把旧状态的撤销秘密交给对方。对方广播旧状态时，他的输出被锁 to_self_delay 个区块，你在窗口内用撤销私钥拿走全部资金。', '算一算（示例）：容量 1,000,000 sat，最新状态 Alice 300,000 / Bob 700,000。Alice 广播旧状态（800,000 / 200,000），Bob 在 144 个区块内发惩罚交易，拿走全部 1,000,000 sat（减链上手续费），Alice 比诚实关闭多损失 300,000 sat。', 'HTLC：同一个 payment_hash 串起每一跳，“出示 r 就付款，否则到期退回”，到期高度从终点往发送方递增。中间节点只有拿到下游给的 r 才能领上游的钱，扣着不放只会让自己的 HTLC 超时退回。', '能付多少看出站余额，能收多少看入站余额，不是看通道容量。'],
      fu: ['手机钱包长期离线有什么风险？瞭望塔解决什么问题？', '节点硬盘坏了，为什么不能从昨天的数据库备份恢复？'],
      trap: '说“通道容量 1 BTC 就能收 1 BTC”。能收多少取决于对方那一侧的余额。', ref: 'm06-3' },
  ],
  en: [
    { q: 'In Ethereum proof of stake, what are slots, epochs, justified and finalized? Roughly how long does a block take to finalize?', zh: '以太坊 PoS 里 slot、epoch、justified、finalized 分别是什么？一个区块从产生到最终确定大约要多久？',
      pts: ['A slot is 12 seconds with at most one block; 32 slots make an epoch, about 6.4 minutes, and the first slot of each epoch is a checkpoint.', 'A checkpoint with attestations from two thirds of the stake becomes justified; when the next checkpoint is justified, the previous one is finalized.', 'So a block finalizes after roughly two to three epochs, commonly observed at around 13 to 15 minutes.', 'Reverting a finalized block requires at least one third of the stake to be slashed, which is economic finality.', 'LMD-GHOST picks the head and Casper FFG gives finality, and clients expose them as the safe and finalized block tags.'],
      fu: 'If more than a third of validators go offline, does the chain keep producing blocks?' },
    { q: 'Twenty minutes after a mainnet fork, a group of nodes running your execution client report invalid block and stall at the same height, while other clients keep going. What do you do?', zh: '主网升级激活 20 分钟后，你维护的执行客户端有一批节点报“invalid block”并停在同一高度，其他客户端正常出块。你是这个客户端的工程师，怎么处理？',
      pts: ['First decide which failure it is: my client rejecting a valid block, or other clients accepting an invalid one; the spec decides, not the majority.', 'Localize it: trace the block with <code>debug_traceBlockByHash</code> on my client and a reference client, find the first diverging transaction, and check the fork config like activation time and system contract addresses.', 'Limit the damage: tell operators to switch execution clients or roll back to an earlier fork-ready version, ship a hotfix, and never tell validators to delete their slashing protection database.', 'Assess impact by client share: more than a third broken means loss of finality, and an invalid chain with over two thirds could get finalized.', 'Afterwards, turn the block into a regression test, add differential fuzzing for new EIPs, and publish a postmortem.'],
      fu: 'Why is accepting an invalid block much more dangerous than rejecting a valid one?' },
    { q: 'The company wants to launch its own rollup appchain. Walk me through your design.', zh: '公司要为一款应用发一条自己的 Rollup 应用链。请设计整体方案。',
      pts: ['Pick a framework like OP Stack, Arbitrum Orbit or ZK Stack, and list the parts: sequencer, batcher, proposer, proof system, L1 bridge, RPC and indexing.', 'Choose DA: Ethereum blobs give a real rollup; an external DA committee makes it an optimium or validium, cheaper but less secure, and users must be told.', 'Downstream services like deposits and indexers advance on safe or finalized heads, never on soft confirmations, and withdrawals account for the challenge or proving delay.', 'Keep forced inclusion, alert on batcher and proposer L1 balances, and put bridge upgrades behind a multisig and timelock.', 'Monitor the unsafe-to-safe gap, batch intervals, proof latency and sequencer block times, and self-assess against L2BEAT stages.'],
      fu: 'When blob fees spike, how do you adjust your batching strategy?' },
  ],
  hands: [
    { t: '手写：LMD-GHOST 分叉选择（最新投票、子树权重、平票规则、提议者加成）', time: '45 分钟',
      prompt: '<p>用 Go（或 Rust）实现一个简化的以太坊分叉选择存储。区块用字符串 root 表示。要求：</p><ul><li><code>OnBlock(b)</code>：父块未知时返回错误；子块的 slot 必须大于父块。</li><li><code>OnAttestation(validator, vote)</code>：每个验证者只保留最新一票，按 epoch 判断新旧；投给未知区块返回错误。</li><li><code>Head()</code>：从 justified 检查点出发，每层选子树权重（按有效余额）最大的孩子；平票取 root 较大者。</li><li>支持提议者加成：被加成的区块额外获得“总有效余额 ÷ 32 × 40%”的权重。</li><li>验收用例：G 下有 A、D，A 下有 B、C；5 个各 32 ETH 的验证者，2 票投 B、1 票投 C、2 票投 D。链头应为 B；把投 B 的一票在更新的 epoch 改投 C 后，链头变为 C。</li></ul><p>面试里 Go 和 Rust 都常见；下面用 Go 给参考解，已用 <code>go test</code> 跑过验收用例。</p>',
      ans: () => `<p>思路：投票只记最新一票；算权重时先给每个区块记直接得票，再按 slot 从大到小把权重加到父块（子块 slot 一定大于父块，所以一次遍历就够）；最后从 justified 往下贪心选最重的孩子。为了结果确定，排序和平票都用 root 做最后的比较键，从不依赖 map 的遍历顺序。</p>${code('go', `
package forkchoice

import (
	"errors"
	"sort"
)

type Block struct {
	Root, Parent string
	Slot         uint64
}

// 每个验证者只保留“最新”的一票（LMD：Latest Message Driven）
type Vote struct {
	Root  string // 投给哪个区块（它认为的链头）
	Epoch uint64 // 投票的目标 epoch，用来判断新旧
}

type Store struct {
	blocks    map[string]Block
	children  map[string][]string
	votes     map[uint64]Vote   // 验证者编号 -> 最新投票
	balances  map[uint64]uint64 // 验证者编号 -> 有效余额（Gwei）
	justified string            // 从最新的 justified 检查点往下找链头
	boostRoot string            // 本 slot 按时到达的提议区块，空表示没有
}

var (
	ErrUnknownBlock = errors.New("unknown block")
	ErrBadSlot      = errors.New("slot not after parent")
)

func New(genesis string, balances map[uint64]uint64) *Store {
	return &Store{
		blocks:    map[string]Block{genesis: {Root: genesis}},
		children:  map[string][]string{},
		votes:     map[uint64]Vote{},
		balances:  balances,
		justified: genesis,
	}
}

func (s *Store) OnBlock(b Block) error {
	p, ok := s.blocks[b.Parent]
	if !ok {
		return ErrUnknownBlock // 真实客户端会先缓存，向对等节点请求父块
	}
	if b.Slot <= p.Slot {
		return ErrBadSlot // 子块的 slot 必须大于父块，weights() 的排序依赖这一点
	}
	if _, dup := s.blocks[b.Root]; dup {
		return nil
	}
	s.blocks[b.Root] = b
	s.children[b.Parent] = append(s.children[b.Parent], b.Root)
	return nil
}

func (s *Store) OnAttestation(validator uint64, v Vote) error {
	if _, ok := s.blocks[v.Root]; !ok {
		return ErrUnknownBlock // 投给未知区块：先排队，等区块到了再处理
	}
	if old, ok := s.votes[validator]; ok && v.Epoch <= old.Epoch {
		return nil // 只有更新的 epoch 才能覆盖旧票
	}
	s.votes[validator] = v
	return nil
}

func (s *Store) SetJustified(root string) { s.justified = root }
func (s *Store) SetBoost(root string)     { s.boostRoot = root } // 新 slot 开始时清空

// 提议者加成：一个 slot 委员会总权重的 40%
func (s *Store) boost() uint64 {
	var total uint64
	for _, b := range s.balances {
		total += b
	}
	return total / 32 * 40 / 100
}

// 子树权重：先给每个区块记直接得票，再按 slot 从大到小把权重加到父块
func (s *Store) weights() map[string]uint64 {
	w := make(map[string]uint64, len(s.blocks))
	for val, v := range s.votes { // 求和与遍历顺序无关，结果确定
		w[v.Root] += s.balances[val]
	}
	if s.boostRoot != "" {
		w[s.boostRoot] += s.boost()
	}
	order := make([]Block, 0, len(s.blocks))
	for _, b := range s.blocks {
		order = append(order, b)
	}
	sort.Slice(order, func(i, j int) bool {
		if order[i].Slot != order[j].Slot {
			return order[i].Slot > order[j].Slot
		}
		return order[i].Root > order[j].Root
	})
	for _, b := range order {
		if b.Root != b.Parent && b.Parent != "" {
			w[b.Parent] += w[b.Root]
		}
	}
	return w
}

// Head：从 justified 检查点出发，每一步走向子树权重最大的孩子；
// 权重相同时取 root 较大的一个，保证所有节点算出同一个结果
func (s *Store) Head() string {
	w := s.weights()
	head := s.justified
	for {
		kids := s.children[head]
		if len(kids) == 0 {
			return head
		}
		best := kids[0]
		for _, c := range kids[1:] {
			if w[c] > w[best] || (w[c] == w[best] && c > best) {
				best = c
			}
		}
		head = best
	}
}
`)}<p>按验收用例走一遍：直接得票 B 64、C 32、D 64 ETH；A 的子树 = 96，D = 64，从 G 走向 A；A 下 B 64 &gt; C 32，链头 B。验证者 0 在 epoch 2 改投 C 后，B 32、C 64，链头 C。同一 epoch 的重复投票不会覆盖旧票。</p><p>复杂度：每次 <code>Head()</code> 是 O(B log B + V)，B 为区块数、V 为验证者数。主网有上百万验证者、每个 slot 都要算链头，所以生产客户端用 proto-array：区块按插入顺序放进数组，父块下标一定小于子块；投票变化时只记“哪个区块加减了多少”，从数组尾部往前一次回传，同时维护每个节点的“最佳孩子”和“最佳后代”，求链头接近 O(1)。</p><p>已知简化（面试时主动说出来加分）：没有过滤“不在 justified / finalized 检查点之后”的分支（规范里的 <code>filter_block_tree</code>）；没有移除双重投票验证者的权重；提议者加成没有检查区块是否按时到达，也没有在新 slot 开始时自动清零；投给未知区块的投票应该排队重试，而不是直接丢弃。</p>`,
      rubric: ['正确性：只计最新一票且旧 epoch 不能覆盖新票；子树权重包含所有子孙；从 justified 出发而不是从创世出发。', '确定性：平票规则明确；不依赖哈希表遍历顺序；不同节点输入相同，链头一定相同。', '边界：父块未知、子块 slot 不大于父块、投给未知区块、重复区块都有处理。', '能说出提议者加成防的是什么（平衡攻击、事后揭示的重组），以及加成值怎么算。', '能讲清朴素实现的复杂度，以及 proto-array 为什么能做增量更新。'] },
  ],
  proj: {
    best: [
      ['LMD-GHOST + proto-array 实现，用共识规范测试（consensus-spec-tests 的 fork_choice 用例）验证', '你能把规范翻译成正确、确定的代码，这是客户端工程的日常', ['m04-3', 'm01-3']],
      ['给一个以太坊客户端合入的 PR，或一期 EPF 项目报告', '你能在大型开源代码库里协作，读得懂规范讨论，经得起代码评审', ['m04-2', 'm04-14']],
      ['本地多客户端 devnet（如 Kurtosis 的 ethereum-package）：故意让一部分节点离线，记录最终性丢失和不活跃泄漏的过程', '你见过共识在异常情况下的真实行为，而不只是背过定义', ['m04-3', 'm04-6']],
      ['本地 OP Stack devnet：测 unsafe 与 safe 的高度差，停掉 batcher 和 L1 RPC 观察排序器表现', '你懂 L2 节点的派生规则和故障模式，能接 L2 客户端的活', ['m04-12', 'm04-5']],
    ],
    resume: '<ul><li>用 Go 实现以太坊 LMD-GHOST 分叉选择与 proto-array 增量版，通过 consensus-spec-tests 中的 fork_choice 用例；在 10 万区块、100 万验证者的模拟数据上，单次求链头从约 180 毫秒降到约 0.3 毫秒（数字以你自己的实测为准，注明机器和数据规模）。</li><li>向某以太坊客户端提交 3 个 PR（已合入 2 个）：修复 P2P 层重复消息的计数错误、为 Engine API 增加一项超时指标；PR 链接附后。</li><li>用 Kurtosis 搭建 4 客户端 devnet，模拟 40% 验证者离线，记录 epoch 级别的参与率、不活跃分数和恢复最终确定所需时间，整理成一篇技术博客。</li></ul>',
    avoid: [
      '简历写“精通共识算法”，但只做过 DApp 或合约，说不出自己读过哪个客户端的哪个模块。',
      '只罗列 PoW、PoS、PBFT、Raft 的定义，没有一个自己写过、测过的共识或网络组件。',
      '把 fork 一个开源链、改改参数当成“自研公链”，面试一问共识和状态存储的细节就答不上来。',
      'PR 链接里全是改文档错别字，却在简历里写成“核心贡献者”。',
      '性能数字不写测量方法（什么机器、多少数据、测的是哪一段），面试官会直接认为不可信。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · 以太坊客户端团队（共识与区块导入方向）', turns: [
    ['面', '先说说，一个区块在你的节点里被认为是“链头”，需要满足什么？'],
    ['差', '它是最长链的最后一个块。', '以太坊 PoS 不用最长链规则。没提投票权重、justified 检查点，说明没读过分叉选择。'],
    ['好', '分叉选择从最新的 justified 检查点开始，每层选子树里最新投票质押权重最大的孩子，这是 LMD-GHOST。这个块本身还要通过共识层的状态转换，执行负载也被执行层判为 VALID；如果执行层还在同步，只能乐观导入，这时节点不能基于它出块或投票。', '把分叉选择、状态转换和执行层校验三件事分开讲，还主动提到了乐观同步的限制。'],
    ['面', '为什么要加提议者加成？去掉会怎样？'],
    ['差', '为了奖励按时出块的提议者，多给他一点收益。', '把分叉选择权重和奖励混为一谈。提议者加成不产生任何收益，只影响分叉选择。'],
    ['好', '去掉以后，攻击者可以控制少量验证者，选择性地在 slot 边界附近发投票，让诚实节点看到不同的视图，长期在两个分支之间摇摆，这是平衡攻击；还可以事后揭示投票，把刚出的块重组掉。加成让当前 slot 按时到达的块临时多出一个委员会 40% 的权重，诚实节点在这个 slot 内会一致地站在它这边。', '说出了攻击方式和加成的量级，理解它是一个“临时、只在本 slot 有效”的权重。'],
    ['面', '好。主网上有上百万验证者，每个 slot 都要算链头，你会怎么实现得快一点？'],
    ['好', '不每次从头算。用 proto-array：区块按插入顺序放进数组，父块下标一定比子块小。每次只收集投票变化，算出每个区块的权重增量，从数组尾部往前回传一次，同时更新每个节点的最佳孩子和最佳后代。求链头就是从 justified 节点读它的最佳后代。最终确定后把数组前面的部分裁掉。', '具体到数据结构和更新顺序，还提到了裁剪，面试官会相信你读过真实客户端的实现。'],
    ['面', '假设升级后，你的客户端有 15% 的节点卡在一个区块上，说它无效。你第一件事做什么？'],
    ['差', '先让用户都重新同步一遍，可能是数据库坏了。', '没有先判断是谁错，重新同步不仅浪费几小时，还可能把问题带到更多节点。'],
    ['好', '先判断是我们错拒了有效块，还是别人接受了无效块。拿到那个区块，用 debug_traceBlockByHash 在我们和一个参考客户端上分别跑，比到第一笔状态不同的交易，再比 opcode。同时查这次升级的链配置。如果确认是我们的 bug，马上在运营者渠道发公告：临时切换客户端或回滚版本，同时提醒不要动防罚没数据库，然后出 hotfix 和回归测试。', '顺序清楚：先判断、再定位、再止血，并且记得防罚没这个最容易出大事的点。'],
    ['面', '如果反过来，是别的客户端接受了无效块，而它们占了 70% 的质押呢？'],
    ['好', '那正确的链只有不到 1/3 的质押，没法最终确定，无效链有可能被最终确定。已经在无效链上投过票的验证者，切回正确链时可能触发环绕投票，被罚没。这时需要所有客户端团队协调：修复版本、标记坏区块，让节点回到正确的链。Holesky 2025 年 2 月就接近这种情况，花了近两周才恢复最终确定。这也是为什么任何一个客户端都不该超过 2/3。', '能推到罚没和社会层协调，并用真实事件佐证，体现了客户端工程师对“正确性高于可用性”的理解。'],
  ] },
  ask: [
    '团队现在主要在做哪次升级的哪些 EIP？我入职后第一个模块是什么？——判断你是做核心路径还是外围工具。',
    '客户端的测试体系是什么样的：spec tests、hive、模糊测试、devnet 分别覆盖什么？——看工程成熟度。',
    '上一次线上事故或测试网事故是怎么发现、怎么处理的？有没有公开复盘？——看团队对事故的态度。',
    '工作里多少时间花在规范讨论和 ACD 会议上，多少花在写代码上？——了解岗位的实际节奏。',
    '团队的资金来自哪里（基金会资助、公司业务、代币）？未来两年的预算稳定吗？——客户端团队的存续很依赖这一点。',
    '升级当天和事故时的值班怎么安排？跨时区怎么协作？——了解工作强度。',
  ],
  red: [
    '所谓“自研公链”只是 fork 一个开源链改名发币，团队说不出共识和状态存储改了什么：岗位技术含量低，项目存续风险高。',
    '薪资主要用项目代币支付，又说不清解锁时间表和发薪主体，或者要求用个人钱包收款且没有合同。',
    '面试作业要求你实现一个完整模块、工作量以周计，却没有报酬：可能在白嫖开发。',
    '面试中要求你在自己的电脑上运行对方给的程序、脚本或“测试节点”，或者让你连接钱包签名：典型求职诈骗手法，常用于植入木马或盗币。',
    '团队对升级、回滚、事故复盘没有流程，“出了事大家一起扛”：意味着高压，且风险由个人承担。',
  ],
  check: [
    '能算出一个区块从产生到最终确定大约要多久，并说清 justified 和 finalized 的区别。',
    '能说出三种可罚没行为，以及相关性罚金为什么让“客户端占比超过 1/3”成为安全问题。',
    '能解释不活跃泄漏怎么让链恢复最终性，以及 BFT 链在同样情况下为什么会停链。',
    '能在 45 分钟内写出 LMD-GHOST 并通过验收用例，说出提议者加成和 proto-array 的作用。',
    '能画出一个区块从 gossip 校验、状态转换、newPayload 到 forkchoiceUpdated 的完整路径。',
    '能说出 Engine API 的四种返回状态和乐观同步的限制。',
    '能区分“状态”和“历史”，并解释快照同步为什么可信。',
    '能按“判断谁错、定位、止血、评估影响、复盘”五步处理一次升级后的客户端分叉。',
    '能说出 OP Stack 的 unsafe、safe、finalized 怎么来的，以及排序器宕机时用户的逃生通道。',
    '能拿出一个 PR 链接或一个可运行的作品，并用带测量口径的数字介绍它。',
  ],
  sources: [
    ['Ritual：Core Protocol Engineer（Geth / Reth 执行客户端）', 'https://job-boards.greenhouse.io/ritual/jobs/4614221007'],
    ['BNB Chain：Blockchain Core Developer（2026 年 6 月发布，已截止）', 'https://jobs.bnbchain.org/companies/bnb-chain/jobs/84546177-blockchain-core-developer'],
    ['Conduit：Reth Engineer（已截止）', 'https://builtin.com/job/reth-engineer/7213388'],
    ['V2EX：Cryptape 招聘区块链底层研发工程师（Rust，2025 年 11 月）', 'https://v2ex.com/t/1171258'],
    ['Ethereum Foundation Blog：Ethereum Protocol Fellowship Cohort 7', 'https://blog.ethereum.org/2026/04/30/epf-7'],
    ['Sigma Prime：The Pectra Holesky Incident', 'https://sigmaprime.io/blog/pectra-holesky-incident/'],
    ['Cointelegraph：Prysm 主网事故复盘（2025 年 12 月）', 'https://cointelegraph.com/news/month-old-ethereum-client-bug-blamed-prysm-outage'],
    ['Cointelegraph：Nethermind 1.23–1.25 无法处理主网区块后发布热修复（2024 年 1 月）', 'https://cointelegraph.com/news/nethermind-hotfix-after-client-versions-caused-invalid-blocks-ethereum'],
  ]
});
})();
