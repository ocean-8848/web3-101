/* ---------- M24 公链与基础设施（4/4）：M24.4 节点与 RPC 基础设施工程师 ---------- */
(() => {
CUR = 'm24-4';
roleGuide({ id: 'm24-4', role: '节点与 RPC 基础设施工程师', nav: '节点与 RPC 基础设施工程师', title: 'M24.4 节点与 RPC 基础设施工程师：面试指导', desc: '帮你准备 RPC 服务商和基础设施公司的节点平台面试：节点选型与同步、多上游网关、重组与订阅、多租户限流、客户端分叉、验证者防罚没；15 道高频题',
  jd: [
    ['熟悉以太坊、Solana 等主流链的节点、RPC 与索引架构（QuickNode、Helius 一类 JD 的原话方向）', '问执行层和共识层怎么配合、全节点和归档节点各能回答什么、Solana RPC 为什么要几百 GB 内存；再给一个“新节点追不上链头”的现场', '能讲清自己跑过的节点：客户端和版本、磁盘大小、同步耗时、踩过的坑；参考 <a href="#m04-6">M04.6</a>'],
    ['用 Go（部分团队 Go + Rust）写高吞吐、低延迟的 RPC 服务', '现场写多上游选路、错误重试分类或按计算单位的限流；追问并发、超时、批量请求', '一个 Go 写的多上游 JSON-RPC 网关，带健康检查、熔断、缓存和压测数字；参考 <a href="#m04-8">M04.8</a>、<a href="#m04-9">M04.9</a>'],
    ['Kubernetes、Terraform / Ansible，运维大规模有状态服务；部分公司主力跑在裸金属（bare metal）上', '问 StatefulSet 和本地 NVMe、探针怎么配、节点为什么不能随意漂移；裸金属岗还会问 PXE、IPMI、RAID 和硬件故障判断', '节点的 IaC 仓库：Helm chart 或 Ansible role，readiness 按同步状态判断，README 写清磁盘规划和快照恢复流程'],
    ['Prometheus / Grafana / Datadog，定义 SLO，7×24 值班，主导 SEV0–2 事故与复盘', '问 RPC 的 SLI 怎么按方法拆、“节点没挂但数据错了”怎么发现、讲一次你处理过的节点事故', '一份 RPC 网关 SLO 文档和面板截图：落后块数、各方法 P99、一致性比对失败数'],
    ['多租户 API 平台：限流、计量计费、防滥用', '给一个“某个客户把整个节点池拖慢”的现场，问隔离、计算单位（CU）、批量请求和 <code>eth_getLogs</code> 范围限制', '本页实操题二的 CU 限流器，加一份“每个方法多少 CU”的压测依据'],
    ['验证者运维：远程签名、防罚没、快照与状态同步（QuickNode 验证者岗原话方向）', '问双签怎么发生、迁移验证者的步骤、Web3Signer 和 DVT 怎么选', '测试网验证者的迁移 runbook：停旧、导出导入 EIP-3076 数据、等待、开 doppelganger 检测；参考 <a href="#m04-13">M04.13</a>'],
    ['加分：给客户端提过 PR；多链经验（EVM、Solana、Cosmos、Rollup 排序器）', '问客户端多样性、一次客户端 bug 引起的分叉你怎么发现和处理', '能讲 2020 年 Infura 事故和 2024 年 Nethermind bug 的根因与教训，读过所用客户端的发布说明'],
  ],
  titles: [
    { id: 'rpc-platform', n: 'RPC 平台后端工程师', en: 'Senior Software Engineer (Go), RPC Platform', alias: ['Backend Software Engineer', 'Senior Go Engineer, RPC Platform', 'Product Engineer (Platform)', 'RPC 平台工程师'],
      who: '在 RPC 服务商写节点前面的那层服务：网关、选路、缓存、限流计费和开通流程，产出对外的 RPC 接口和它的延迟、可用性数字。',
      week: ['看上周各链各方法的 P99 和错误率，挑一个最差的方法定位：是上游节点慢、缓存没命中，还是某个客户的批量请求太大。', '写或评审网关代码：新链接入的方法白名单、重试分类、熔断阈值、按计算单位（CU）计费的规则。', '和基础设施组对一次扩容：新节点池什么时候接流量、权重怎么给、怎么回滚。', '处理一两个客户工单，例如 <code>eth_getLogs</code> 超时、WebSocket 订阅断开后丢事件，改成产品规则或文档。', '轮值 on-call，处理网关层告警，写事故复盘。'],
      not: '不负责节点机器本身的部署、同步和升级，那是节点 SRE；不跑验证者；不做链上数据分析。和交易所的钱包后端也不同：这里的用户是外部开发者，要处理多租户隔离和计费，交易所节点只服务自家充提（见 <a href="#m19-4">M19.4</a>）。JD 标题常只写“Senior Software Engineer - Go”，看团队名是不是 RPC Platform 或 Core API。',
      duties: [
        ['QuickNode：在 RPC Platform 团队用 Go 设计、构建和优化高吞吐、低延迟的后端服务，提升可用性、降低延迟', '按方法和区块号把请求分到 latest、archive、trace 池；加按链头高度的健康检查、按错误类型的重试、按方法的超时；每个改动带压测数字上线。', '现场写多上游选路或令牌桶限流；系统设计“一个服务 80 条链的 RPC 网关”，追问重组、链头一致性和重方法隔离。', '本手册实操项目 <a href="#m04-9">M04.9</a> 的网关代码，附 P99 压测结果和故障注入记录'],
        ['Alchemy：负责高并发、低延迟 API 背后的分布式系统，用自动化测试和压测验证性能，跨服务追查生产问题', '给同一请求打 trace ID，从网关一路追到哪台节点；把慢请求按客户、方法、区块范围分桶；定位后改成缓存策略或限流规则。', '给一张延迟突增的面板截图，问你先看哪三个指标；追问批量 JSON-RPC 里一个子请求失败怎么返回。', '一份 RPC 网关 SLO 文档：按方法拆的 SLI、错误预算、告警阈值'],
        ['Chainstack：做开通、可靠性、扩容、可观测、计费这类平台功能，从需求到上线和度量全程负责；会用 NATS / Kafka 一类消息队列和 K8s', '把“开一个专属节点”从工单变成 API：下单、分配机器、拉快照、同步、接入网关，每一步发事件、可重试；上线后盯开通时长和失败率。', '问一次开通流程中途失败怎么恢复、怎么保证不重复扣费；追问按 CU 计费的数据从哪来、怎么对账。', '一个带状态机和幂等重试的开通服务 demo；参考 <a href="#m01-8">M01.8</a> 的幂等写法'],
        ['QuickNode：熟悉 RPC 服务、节点基础设施或数据流水线，能排查跨服务的复杂问题', '读懂节点返回的错误码和日志，区分“节点落后”“节点缺历史状态”“客户请求本身非法”；把这三类分别路由、重试或直接拒绝。', '给一段 <code>missing trie node</code> 报错，问请求该转到哪个池；追问 <code>safe</code>、<code>finalized</code> 标签的请求能不能缓存。', '能讲清 <a href="#m01-5">M01.5</a> 的 JSON-RPC 方法分类，以及 <a href="#m04-6">M04.6</a> 里全节点和归档节点的边界'],
      ],
      lv: ['初级 / 中级：Go 并发、超时和连接池写得对；会用 curl 调通核心 JSON-RPC 方法；能实现健康检查、重试和简单缓存，并给出压测数据。Chainstack 平台岗要求 5 年以上后端经验。', '资深（QuickNode Go 岗要 6–10 年）：多考多链网关的整体设计、多租户隔离和 CU 计费模型、重组时的缓存失效、跨团队推动 SLO，以及一次自己主导的性能或可用性改进的前后数字。'],
      must: ['一个客户用批量请求一次发 1000 个 <code>eth_getLogs</code>，整个 archive 池变慢。你在网关上加哪三道限制？怎么让其他客户不受影响？', '网关缓存了某个区块号的 <code>eth_getBlockByNumber</code> 结果，链上随后发生 2 块重组。哪些缓存要作废？你怎么在代码里判断？', '同一个方法，A 上游返回结果、B 上游返回错误。什么错误应该换上游重试，什么错误应该直接返回给客户？'],
      study: ['m04-8', 'm04-9', 'm01-5', 'm04-6', 'm01-8'],
      src: [['QuickNode · Senior Software Engineer - Go（RPC Platform）', 'https://jobs.ashbyhq.com/quicknode/f5d45c23-66d6-47bf-950c-d1ee1b3965da', '2026-09'], ['Alchemy · Backend Software Engineer（Bucharest）', 'https://jobs.ashbyhq.com/alchemy/e9114029-c645-44f8-8f7e-9b718c10ad94', '2026-07'], ['Chainstack · Product Engineer (Platform)（已停招）', 'https://jobs.avax.network/companies/chainstack-2/jobs/83099386-product-engineer-platform', '2026-06']] },
    { id: 'node-sre', n: '区块链节点 SRE（节点平台运维）', en: 'Blockchain SRE / DevOps Engineer (Node Infrastructure)', alias: ['Technical Operations Engineer, Web3 Core Platform', 'Staff DevOps Engineer', 'Platform Engineer, Infrastructure', '区块链节点运维工程师', 'Web3 SRE'],
      who: '给 RPC 服务商运维成百上千台多链节点：部署、快照、升级、硬分叉、裸金属和 K8s，产出“节点不落后、升级不出事”的节点池和自动化工具。',
      week: ['看节点池面板：各链落后块数、对等节点数、磁盘增长、IO 延迟；把落后的节点摘出流量再查原因。', '排本周的客户端升级和硬分叉：先在一台灰度，观察几小时同步和错误率，再滚动推广。', '维护快照流水线：定时打快照、校验能不能启动、上传到对象存储；新节点从快照启动的时长写进验收标准。', '做一项自动化：装机、配置、硬件自检或自愈脚本，让同一台机器不用手工配第二次。', '轮值 on-call，处理节点宕机和 SLO 违约，写复盘。'],
      not: '不写网关、计费这类面向客户的业务代码，那是 RPC 平台后端；不负责验证者出块率和防罚没，那是验证者岗（小公司常由同一人兼）。和交易所节点运维（<a href="#m19-4">M19.4</a>）比，这里节点数和链数多一个量级，对外有 SLA，裸金属和成本是日常话题；交易所只为自家充提跑节点。也不同于通用 SRE：要懂同步模式、快照、硬分叉和客户端差异。',
      duties: [
        ['Alchemy：在多条链、多个地区部署和维护 RPC 节点，管理承载所有节点的 K8s 集群，为 EVM 和非 EVM 客户端做滚动升级和硬分叉迁移', '用 Helm + ArgoCD 管节点的 StatefulSet 和本地盘；升级按“灰度一台 → 一个地区 → 全部”推进，每步看落后块数和错误率。', '问 StatefulSet 配本地 NVMe 时 Pod 为什么不能随便漂移；给一个硬分叉日程，让你写升级和回滚计划。', '一个用 Helm 部署测试网节点的仓库，readiness 按同步状态判断；参考 <a href="#m04-6">M04.6</a>'],
        ['QuickNode：负责链的上线和升级，包括新链部署、硬分叉、快照、裁剪和回滚；写快照、回放压测、状态同步校验工具，偶尔给客户端打补丁', '新链上线走清单：选客户端、定机型和磁盘、打首个快照、接监控和网关；写脚本比对两台节点同高度的状态根。', '排障题：新加的 6 个节点有 4 个越落越多，怎么查（本页题库同款）；追问快照损坏怎么发现。', '一份新链上线 runbook 和一个快照校验脚本'],
        ['Helius：自动化裸金属服务器全生命周期：装机、系统安装、配置、硬件验证、下线；做成本分析和硬件更新决策（PXE、IPMI/BMC、RAID）', '写 PXE 装机和 Ansible 配置，机器上架后自动跑磁盘和内存测试；每季度按“每条链每台机器成本”比较供应商。', '问怎么区分是硬盘坏了还是客户端 bug；追问裸金属和云的成本怎么算、什么时候换硬件。', '一份按链和机型拆的成本表；裸金属装机自动化的 Ansible role'],
        ['V2EX 远程岗、Xprimz：管理全节点、验证节点、归档节点生命周期；处理同步异常、坏块、共识不一致；优化快照导入和数据库恢复；中英文都要流利', '用 <code>iostat</code>、客户端日志和 Beacon API 分层定位同步问题；把“从快照恢复一台归档节点”从几天压到几小时，并写成文档。', '问磁盘 IO、内核参数、文件系统怎么影响同步；追问 Cosmos 链升级提案通过后的操作步骤。', '一次节点同步故障的复盘：时间线、根因、改了什么；参考 <a href="#m04-15">M04.15</a>'],
      ],
      lv: ['初级 / 中级（Helius 平台岗要 3 年以上）：Linux、网络、存储基本功，会写 Ansible / Terraform 和脚本，能独立部署和升级主流链节点并接监控；Helius 明确说不要求区块链背景。', '资深 / Staff：多考多链节点平台的整体设计、客户端多样性、快照和容量规划、成本模型，主导 SEV0–2 事故并推动根因修复；QuickNode 要求熟悉 EVM、Cosmos、Solana 至少一类客户端的生产运维。'],
      must: ['某条 EVM 链 48 小时后硬分叉，你负责 300 台节点。写出前一天、当天、之后 24 小时的步骤，以及升级失败的回滚方法。', '同一机型的节点，A 机房的同步正常，B 机房的越落越多。你按什么顺序查？哪些数据能证明是磁盘还是网络？', '给一条新链定节点规格：怎么估磁盘增长、内存和带宽？快照多久打一次，怎么验证快照能用？'],
      study: ['m04-6', 'm04-15', 'm04-14', 'm04-2', 'm09-10'],
      src: [['Alchemy · Staff DevOps Engineer（Bucharest，web3.career）', 'https://web3.career/staff-devops-engineer-alchemy/150425', '2026-06'], ['QuickNode · Technical Operations Engineer, Web3 Core Platform（2026-04 已停招）', 'https://builtin.com/job/technical-operations-engineer-web3-core-platform/8472407', '2026-02'], ['Helius · Senior Platform Engineer, Infrastructure', 'https://jobs.ashbyhq.com/helius/ef6939bf-2f91-44fb-ae32-df9ba9272dc3', '2026-11'], ['V2EX · [远程] AWS 区块链节点运维工程师（DevOps / SRE）', 'https://www.v2ex.com/t/1210793', '2026-05'], ['Xprimz · DevOps Engineer（新马远程，要求中英文，HackQuest）', 'https://hackquest.io/jobs/539684', '2026-08']] },
    { id: 'validator', n: '验证者与质押基础设施工程师', en: 'Validator Engineer · Staking Infrastructure Engineer', alias: ['Infrastructure Engineer (Staking)', 'Technical Operations Engineer, Validators & Rollups', 'Senior SRE (blockchain networks)', 'Software Engineer, Blockchain Platform (Staking Validators)', '质押运维工程师'],
      who: '在质押服务商、托管机构和新公链团队运行验证者，负责出块率、防罚没、签名安全和新网络上线，产出更高的收益率和零罚没记录。',
      week: ['看验证者面板：证明（attestation）成功率、漏块、同步委员会参与、MEV-Boost 收益；跌了就查是客户端、网络还是中继的问题。', '处理一次升级或新网络上线：先测试网，再主网；写好停旧、等待、启新的步骤。', '检查签名链路：远程签名器（Web3Signer、TMKMS / Horcrux）的防罚没数据库、密钥备份和轮换演练。', '跟协议团队和社区对接：读升级提案、在 Discord 回答运营方问题、给客户端提 issue。', '轮值 on-call，复盘漏块和接近罚没的事件。'],
      not: '不卖 RPC，不写网关和计费；不设计质押合约和流动性质押代币，那是合约或协议工程师（<a href="#m20-1">M20.1</a>）。和交易所节点运维（<a href="#m19-4">M19.4</a>）的区别：这里验证者就是产品，出块率和罚没直接写进客户合同。和 MPC 钱包签名也不同：验证者签名要防的是双签，不是盗币。',
      duties: [
        ['QuickNode：部署、升级、调优 EVM、Cosmos、Solana 验证者，含客户端多样性和 MEV-Boost / 中继接入；用远程签名器和防罚没数据库保护签名，演练密钥轮换、备份和故障切换', '每条链写验证者部署模板：执行层、共识层、验证者客户端、远程签名器分开；迁移时导出 EIP-3076 数据、等两个 epoch、开 doppelganger 检测。', '问迁移验证者的完整步骤；追问 Cosmos 哨兵节点架构、Horcrux 门限签名怎么防双签。', '测试网验证者迁移 runbook 和演练记录（<a href="#m04-13">M04.13</a>）'],
        ['P2P.org：主导新区块链网络从测试网到主网的上线，设计验证者、全节点、RPC 的部署架构，满足监控、备份、故障切换和安全要求；支持 SOC 2 和验证者密钥管理', '新网络先读白皮书和运营文档，列出罚没条件和升级方式；做成标准模板（Terraform + Helm），下一条链复用。', '给一条没见过的 PoS 链，问你上线前要弄清哪几件事；追问高可用验证者为什么不能简单双活。', '一份新网络上线检查表：罚没条件、密钥方案、监控项、回滚方式'],
        ['ChainSafe：在多个生态构建、部署、监控验证者基础设施；负责升级、验证者密钥安全、罚没风险和质押收益；裸金属（Hetzner、OVH）和云都要会', '给每个验证者配告警：漏块、余额下降、对等节点数、签名器不可达；按链统计收益和成本，决定跑在云上还是裸金属。', '问漏块（惩罚）和罚没（slashing）的区别和代价；追问裸金属机器宕机时怎么切换才不双签。', '在测试网跑过的验证者和它的收益面板；参考 <a href="#m04-3">M04.3</a>'],
        ['Ritual：负责验证者的可用性和性能，管理升级、快照、同步；协调客户端升级和硬分叉；能读、调试、改执行层和共识层客户端代码（Go、Rust），理解分叉选择、证据处理和罚没条件', '用 profiling 找客户端慢在哪；给外部运营方写部署工具和文档，在 Discord 答疑；升级窗口内盯出块。', '问分叉选择规则怎么工作、双签证据怎么提交；可能给一段客户端代码让你找性能问题。', '给客户端提过的 issue 或 PR；一次升级协调的时间线'],
        ['Figment：在零信任网络下管理和保护 L1、L2 验证者节点；负责密钥、证书、密钥库（Vault）的生命周期；按 CIS、NIST 审计基础设施', '把签名器放在隔离网段，只允许验证者客户端访问；密钥进 Vault 或 HSM，审批后才能导出；每季度做一次合规检查。', '问验证者密钥和提款密钥分别放哪、谁能碰；追问一台验证者机器被入侵后的处置顺序。', '一张验证者签名链路的网络隔离图和密钥权限表'],
      ],
      lv: ['初级 / 中级（ChainSafe 要 2 年以上 Web3 和 3 年以上云经验）：至少在一条链上跑过验证者，讲得清罚没条件、远程签名和迁移步骤；会 Linux、IaC 和监控。', '资深（P2P.org 要 5 年以上 SRE、Ritual 要 4 年以上）：多考多链验证者平台的标准化、高可用和防双签的取舍、DVT、MEV 收益、SOC 2 合规，以及能不能读客户端代码定位问题。'],
      must: ['你要把 500 个以太坊验证者从 A 机房迁到 B 机房。写出步骤，说清哪一步出错会双签、哪一步只会漏块。', '证明成功率从 99.5% 掉到 97%，只发生在一个客户端上。你怎么查？什么时候决定切换客户端？', '客户问：你们的验证者做了高可用吗？用 Web3Signer、DVT 和主备切换三种方案分别回答，并说各自的风险。'],
      study: ['m04-13', 'm04-3', 'm04-2', 'm04-7', 'm06-10'],
      src: [['QuickNode · Technical Operations Engineer, Validators & Rollups（2026-02 已停招）', 'https://builtin.com/job/technical-operations-engineer-validators-rollups/7479772', '2026-02'], ['P2P.org · Senior SRE (blockchain networks)（2026-05 已停招）', 'https://builtin.com/job/senior-sre-blockchain-networks/9066583', '2026-05'], ['ChainSafe · Infrastructure Engineer (Staking)（freehire，2026-11 已停招）', 'https://freehire.me/jobs/infrastructure-engineer-staking-chainsafe-systems-o5cokevv', '2026-01'], ['Ritual · Validator Engineer', 'https://job-boards.greenhouse.io/ritual/jobs/4815356007', '2026-12'], ['Figment · Senior DevOps Engineer（验证者安全方向，2026-01 已停招）', 'https://builtin.com/job/senior-devops-engineer/8018188', '2026-01'], ['Solana Company · 技术负责人 Tech Lead (Solana Infrastructure)（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1048', '2026-02']] },
    { id: 'data-infra', n: '链上数据平台后端工程师（索引与流式 API）', en: 'Backend Engineer, Data Platform', alias: ['Product Engineer (Data Indexing)', 'Senior Software Engineer - Go & Rust, Blockchain Infrastructure', 'Staff Backend Engineer, Data Platform', '链上索引工程师'],
      who: '在 RPC 服务商把节点数据加工成更好用的产品：历史查询 API、实时流（Streams、Webhooks）、账户索引，产出 PB 级、低延迟、数据正确的数据服务。',
      week: ['盯数据流水线：从节点或 Geyser 插件取块、解析、写库，看积压、延迟和重组回滚次数。', '做一项性能改进：用火焰图找热点，改存储布局或批量写入，前后对比 P99 和吞吐。', '处理一次数据不一致：客户说某笔交易查不到，追到是漏块、重组没回滚，还是解析 bug；修完补数据。', '和产品一起定新 API 的数据模型和分页、过滤规则。', '参与 on-call，复盘流处理事故。'],
      not: '不做 Dune / SQL 看板和业务分析，那是链上数据分析与数据工程（<a href="#m22-1">M22.1</a>）；不管节点机器，那是节点 SRE。Alchemy 的“Senior Data Engineer”是内部数仓岗（Snowflake、dbt），不属于这一类。和通用后端比，要处理重组、漏块、回填和 PB 级历史数据。',
      duties: [
        ['Helius：在数据流（Data Streaming）、历史 API（Historical APIs）或账户索引（Account Index）团队工作，处理 Solana 实时状态变化和 PB 级历史数据；用 Rust（首选）、C++ 或 Go 做性能分析和优化', '把 Solana 账户更新从 Geyser 插件推到下游，按程序和账户过滤；历史数据按 slot 分区存储，冷热分层。', '问一个 PB 级历史交易查询怎么设计存储和索引；追问 Solana 的 slot 跳过和分叉对数据流有什么影响。', '一个 Solana 数据流 demo：订阅、过滤、落库，附延迟数字；参考 <a href="#m06-8">M06.8</a>'],
        ['QuickNode：用 Go 和 Rust 设计、构建分布式系统，摄取、处理、校验并提供区块链数据，保证一致性、容错和可用性；支撑 Core RPC、Streams、Webhooks', '给 Streams 写“至少一次投递 + 按块号幂等”的推送服务；重组时先发回滚事件，再发新块数据。', '系统设计：给客户推送某合约的全部事件，要求不丢、不重、能回放；追问下游宕机一小时后怎么补。', '一个带重组回滚和幂等的索引器（<a href="#m01-8">M01.8</a>、<a href="#m01-10">M01.10</a>）'],
        ['Chainstack：为大规模链上数据集设计索引、缓存、校验、基准测试和修复流程；用 Go 或 Rust 构建数据系统；跟踪延迟、准确率和可靠性', '写一个校验任务：抽样比对索引结果和节点原始数据；发现缺口就自动回填，并记录修复量。', '问怎么证明索引数据是对的；追问回填 1 亿条历史数据时怎么不影响线上查询。', '一份数据正确性校验方案和一次回填的记录；参考 <a href="#m04-10">M04.10</a>'],
        ['Helius Staff 岗：和创始人一起做架构决策，提升可观测性和事故响应，让系统更好运维', '为每条流水线定义 SLO：端到端延迟、积压块数、数据缺口数；给告警配 runbook。', '问你主导过的一次架构改动和它的数据；追问为什么选这个存储引擎。', '一份流水线 SLO 文档和面板截图'],
      ],
      lv: ['初级 / 中级（Helius、Chainstack 要 5 年以上后端经验）：Rust 或 Go 写过生产服务，懂数据库和并发，会用 perf、火焰图做性能分析，能讲清索引器怎么处理重组。', '资深 / Staff：多考 PB 级存储和查询的架构、流处理的投递语义、跨团队的架构决策，以及一次可量化的延迟或成本优化。'],
      must: ['给客户提供“某地址的全部历史交易”API，链上已有 30 亿笔交易。你怎么建索引、怎么分页？新块进来时怎么保证不重复也不遗漏？', '流式推送服务把一个块的事件推给了客户，几秒后这个块被重组掉了。协议上你怎么通知客户？客户端要怎么处理？', '索引器漏了 200 个块的数据，三天后才被客户发现。你怎么回填？以后怎么更早发现？'],
      study: ['m01-8', 'm01-10', 'm04-10', 'm06-8', 'm01-7'],
      src: [['Helius · Senior Backend Engineer, Data Platform', 'https://jobs.ashbyhq.com/helius/fff1e597-ca3c-48aa-a171-d68c624419da', '2026-08'], ['Helius · Staff Backend Engineer, Data Platform', 'https://jobs.ashbyhq.com/helius/2548cac4-348b-4103-8f8c-79c510fbd009', '2026-08'], ['QuickNode · Senior Software Engineer - Go & Rust, Blockchain Infrastructure', 'https://jobs.ashbyhq.com/quicknode/b81545ab-8cb3-44d2-b98b-b29a8d4c15ea', '2026-09'], ['Chainstack · Product Engineer (Data Indexing)（已停招）', 'https://jobs.avax.network/companies/chainstack/jobs/77769135', '2026-05'], ['EVEDEX · 链上数据开发工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1403', '2026-12'], ['未具名链上头部交易平台 · 链上数据开发工程师（登链社区招聘）', 'https://learnblockchain.cn/job/952', '2026-10']] },
  ],
  rounds: [
    ['招聘方初筛（TA / HR）', '视频 30 分钟', '经历是否匹配：跑过哪些链、多大规模（节点数、QPS、链数）、值班经历、时区与远程', '说不出规模数字；只调过服务商 API，却说自己“运维过节点”'],
    ['技术深挖（招聘经理）', '60 分钟', '过往项目：节点平台架构、一次事故的时间线；穿插节点和 JSON-RPC 八股', '只讲架构不讲故障；说不清执行层、共识层和 RPC 的关系'],
    ['动手环节（与团队成员结对）', '60 分钟，共享屏幕', '写一个小工具、评审一段 Terraform / Helm，或修一个脚本的 bug；有的公司换成在线编码题', '不跑测试就说写完了；不处理超时、重试和边界；代码评审只挑格式'],
    ['系统设计', '60 分钟，白板或在线画图', 'RPC 网关、多链节点平台、快照与扩容、多租户限流', '只画“负载均衡 + 一排节点”；不提重组、链头一致性和重方法隔离'],
    ['创始人 / 主管面', '30–45 分钟', '动机、主人翁意识（ownership）、值班强度、成本意识', '对 7×24 值班和自动化没兴趣，只想做业务开发'],
  ],
  roundsNote: '<p>QuickNode 在 2026 年初的“验证者与 Rollup 技术运维”岗 JD 里公开过流程（该岗位已下线，以下内容未能再次核对）：30 分钟招聘方沟通 → 60 分钟招聘经理技术深挖 → 60 分钟与团队成员动手（结对做一个小计划、代码评审或修工具）→ 30 分钟创始人面。其他基础设施公司（Alchemy、Helius、Blockdaemon 一类）没有可靠的公开流程，常见做法是 3–5 轮，以排障和系统设计为主，很少考 LeetCode 难题；国内团队多是 HR + 2–3 轮技术 + 主管。下面的题目是 JD 和公开资料里反复出现的方向，不是某家公司的原题。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '节点基础：执行层 + 共识层、节点类型、同步模式、JSON-RPC 与区块标签；用 curl 调通核心方法', ['m01-5', 'm04-2', 'm04-6']],
      ['第 3–4 天', '用 Docker Compose 在测试网起一套节点，接 Prometheus / Grafana，记录同步耗时、磁盘增长和对等节点数', ['m04-6', 'm04-14']],
      ['第 5–7 天', '多上游网关：方法分类、健康检查、参考高度、熔断、缓存与重组；做完本页实操题一', ['m04-8', 'm04-9']],
      ['第 8–9 天', '多租户：CU 计量、令牌桶、批量与 eth_getLogs 限制、WebSocket 重订阅；做完实操题二并压测', ['m04-9', 'm01-5']],
      ['第 10–11 天', '验证者：密钥、罚没条件、Web3Signer、DVT；写一份迁移 runbook', ['m04-3', 'm04-13']],
      ['第 12–14 天', 'Solana RPC 的差异；事故复盘写法；按本页 15 题和模拟面试自问自答，录音回听', ['m06-6', 'm06-8', 'm09-10']],
    ],
    w4: [
      ['第 1 周', '节点与客户端：架构、同步、存储、P2P；自建节点并接监控，写一份同步与故障记录', ['m01-5', 'm04-2', 'm04-6', 'm04-14']],
      ['第 2 周', 'RPC 网关：用 Go 实现多上游选路、熔断、缓存、CU 限流、WebSocket 重订阅，压测出 P99', ['m04-8', 'm04-9', 'm01-6']],
      ['第 3 周', '平台化与多链：Kubernetes / Terraform 部署节点、快照流水线、灰度升级；Solana 与 Rollup 节点的差异', ['m04-6', 'm04-12', 'm06-8']],
      ['第 4 周（前半）', '验证者运维与事故：防罚没、迁移演练、事故分级与复盘', ['m04-3', 'm04-13', 'm09-10']],
      ['第 4 周（后半）', '整理作品 README、面板截图和压测数据，按本页题目和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 节点与客户端 ---------- */
    { sub: '节点与客户端', q: '自建以太坊节点给业务用，部署和安全上要注意什么？', lv: '初', type: '八股',
      pts: ['合并（The Merge）后的节点 = 执行客户端 + 共识客户端，两者通过 Engine API（默认 8551 端口）和 JWT 密钥通信；只跑 Geth 同步不了主网。', '按需求选：最新读写用全节点；查很早的历史状态要归档节点。磁盘用本地 NVMe 或高 IOPS 存储，普通云盘会让同步一直落后；预留 30% 以上空间。', 'RPC 只开放 <code>eth</code>、<code>net</code>、<code>web3</code> 等必要命名空间，8545 / 8546 / 8551 不对公网开放；远程访问走 VPN 或带鉴权的网关；P2P 端口（30303、9000）要放行。', '节点不存私钥；签名放在独立的签名服务里，节点只负责广播。', '监控高度落后、对等节点数、磁盘、RPC 延迟和错误率；生产上“自建 + 多家服务商”冗余。'],
      fu: ['历史上公网暴露 8545 端口出过什么事？（2018 年 360 Netlab 报告，攻击者扫描解锁了账户的节点，盗走超过 2,000 万美元的 ETH。）', '为什么 P2P 端口不放行，节点也能同步，但质量很差？'],
      trap: '把 8545 开到公网“方便调试”，或认为用一家大服务商就足够可靠。', ref: 'm04-6' },
    { sub: '节点与客户端', q: 'RPC 平台要同时支持最新状态读、任意历史块的 <code>eth_call</code>、<code>debug_traceTransaction</code> 和全历史 <code>eth_getLogs</code>。节点怎么选型、怎么分池？', lv: '中', type: '八股',
      pts: ['全节点只保留近期状态（Geth 约最近 128 个块），问更早的状态会报缺数据（如 <code>missing trie node</code>）；任意历史状态要归档节点。', '归档存储差异大：Geth 传统哈希模式归档可超过 20 TB，Geth 路径模式归档和 Erigon、Reth 约 2–4 TB 量级（截至 2026 年公开资料，以客户端文档为准）。选型同时看 trace 支持和同步时间。', '分池：latest 池（全节点、多副本、低延迟）、archive 池（少量归档节点）、trace 池（单独限流，重请求不挤占 latest）；网关按方法和区块号分类路由。', '全历史 <code>eth_getLogs</code> 直接打节点很慢：限制区块范围和返回条数，或者把日志导入自建索引（如 ClickHouse）对外提供。', '每个池至少两种客户端：防单一客户端 bug，还能交叉比对结果。'],
      fu: ['一个 <code>eth_call</code> 指定了 <code>safe</code> 标签，该路由到哪个池？', '归档节点数据库坏了，重新同步要很久，怎么缩短？（从快照恢复，而不是从创世同步。）'],
      trap: '所有节点都跑归档“以防万一”。成本高几倍、同步慢，而大部分流量只读链头附近。', ref: ['m04-6', 'm01-5', 'm04-10'] },
    { sub: '节点与客户端', q: '扩容时新加了 6 个从快照启动的以太坊节点。接流量 2 小时后，其中 4 个的落后从 2 块涨到 200 块，另外 2 个正常。你怎么查？', lv: '中', type: '场景排障',
      pts: ['先摘流量：把落后节点移出 latest 池（readiness 失败），别让用户读到旧数据；再查原因。', '分层看：共识客户端是否同步（Beacon API <code>/eth/v1/node/syncing</code>），执行客户端日志里区块处理耗时，两边的对等节点数。共识层落后会拖住执行层。', '看磁盘：<code>iostat -x</code> 的 await 和利用率。“4 坏 2 好”常见于机型或卷类型不同：网络盘 IOPS 不够、突发额度耗尽，或几台节点挤在同一台宿主机上抢盘。', '看负载：新节点一接流量就被重请求（trace、大范围 getLogs）打满 CPU 和 IO，处理区块的速度赶不上出块。对比摘流量后能不能追上。', '修复：统一机型和本地 NVMe；追平链头后再接流量；重方法走独立池；把“落后块数”和“块处理耗时”写进扩容验收。'],
      fu: ['为什么“2 个正常、4 个不正常”是重要线索？', '云盘突发额度耗尽是什么现象？（前几个小时正常，之后 IOPS 掉到基线。）'],
      trap: '直接重启或重新同步。问题在磁盘或负载时，重同步更慢，下次扩容还会重现。', ref: ['m04-6', 'm04-14'] },
    { sub: '节点与客户端', q: '一致性巡检告警：同一高度上，你们 Geth 池返回的区块哈希和 Nethermind 池、两家服务商都不一样，Geth 池还在继续出新块。你怎么处理？', lv: '高', type: '场景排障',
      pts: ['先判断谁在少数派：和多个独立来源（其他客户端、服务商、区块浏览器）比哈希。不能按“我们的 Geth 节点多”来投票。', '止血：立刻把分叉的池摘出所有路由，作废缓存里这段高度之后的数据，暂停从这个池广播交易。', '定位：查分叉高度的那个块、客户端版本和发布说明；客户端 bug 常只影响特定版本。2020 年 11 月 11 日 Infura 的部分组件锁在旧版 Geth 上，碰到一个已被悄悄修复的共识 bug，跟着少数链走了约 30 个块，多家交易所暂停 ETH 提币。', '恢复：升级到修复版本，必要时回滚数据库或从快照重同步；确认回到多数链再接流量；通知客户这段时间返回的数据可能是错的。', '预防：池内混用至少两种客户端；持续比对各池同高度哈希；客户端升级先灰度、再推广，不长期停在旧版本。'],
      fu: ['如果出 bug 的是占多数的客户端（例如超过 2/3 的验证者在用），会发生什么？', '2024 年 1 月 Nethermind 1.23–1.25 版把合法区块判成无效，对 RPC 服务商和验证者分别有什么影响？'],
      trap: '把“我们大部分节点都返回这个哈希”当成正确。节点数多不代表在规范链上，要和独立来源比。', ref: ['m04-6', 'm04-3', 'm04-2'] },
    /* ---------- JSON-RPC 与网关 ---------- */
    { sub: 'JSON-RPC 与网关', q: '<code>latest</code>、<code>safe</code>、<code>finalized</code> 三个区块标签有什么区别？RPC 平台的缓存和下游业务应该怎么用它们？', lv: '初', type: '八股',
      pts: ['latest：节点看到的最新块，可能被重组（reorg）替换，主网多为 1–2 块的浅重组。', 'safe：共识层认为正常网络下不会被重组的块（基于 justified 检查点），一般比 latest 落后几十个块。', 'finalized：已最终确定，要回滚需要至少 1/3 质押被罚没；正常约 2 个 epoch，即 64 个 slot × 12 秒 ≈ 12.8 分钟。', '缓存：finalized 之前的数据按区块号长缓存；latest 只缓存 1–2 秒；按哈希查交易和回执也要看所在块够不够深。', '下游：充值入账、对账用 finalized 或足够确认数；页面展示可以用 latest。L2 的 safe / finalized 语义不同，要单独看。'],
      fu: ['finalized 好几分钟不前进，可能是什么原因？对 RPC 平台有什么影响？'],
      trap: '把 latest 的结果长时间缓存，或者让入账逻辑直接读 latest。', ref: ['m01-5', 'm04-3', 'm04-9'] },
    { sub: 'JSON-RPC 与网关', q: '写一个函数：根据上游返回的 HTTP 状态码和 JSON-RPC 错误，判断应该“换上游重试”“直接返回给调用方”还是“视为成功”。发交易超时怎么办？', lv: '中', type: '手写代码',
      pts: ['换上游重试：网络错误、超时、HTTP 5xx 和 429，以及“这台节点没有数据”的错误（如 <code>header not found</code>、<code>missing trie node</code>）。', '直接返回、不重试：<code>execution reverted</code>、<code>insufficient funds</code>、参数错误（-32602）。结果是确定的，换哪个上游都一样，重试只会放大流量。', '视为成功：广播返回 <code>already known</code>。同一笔字节重复广播时收到 <code>nonce too low</code>，可能是它已上链，要按哈希查回执确认，不能当失败。', '发交易超时不等于失败：上游可能已经广播了。交易哈希由签名后的字节算出，拿哈希查交易和回执；绝不能用新 nonce 重签一笔。', '重试要有预算：总超时、最多换 2 个上游、指数退避；读请求自动重试，写请求只做“同一笔字节”的重复广播。'],
      fu: ['为什么用 Nginx 轮询多个节点不算高可用？', '<code>missing trie node</code> 一般什么时候出现？（全节点被问了已裁剪的历史状态，应转到归档池。）'],
      trap: '所有失败一律重试，或者发交易超时就让用户重新提交。后者可能重复打款。', ref: ['m04-9', 'm04-8'] },
    { sub: 'JSON-RPC 与网关', q: '一个业务方（或客户）上线一周后，RPC 账单暴涨，还频繁收到 429。你作为平台方怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先看请求从哪来：按 Key、方法、来源（Origin、IP）统计。常见原因是前端很多查询都随新区块刷新，每出一个块几十个查询同时发出。', '查 Key 泄露：写在 <code>NEXT_PUBLIC_</code> 变量里会被打进浏览器 JS，别人可以直接盗用。修法：给 Key 设允许的来源域名和 IP，或让业务经自己的后端代理转发；泄露的 Key 立即轮换。', '帮业务降请求：读调用用 multicall 合并；按数据变化频率设缓存时间；历史记录别用 getLogs 扫块，交给索引服务。', '平台侧：按 Key 的用量突增告警；429 带 <code>Retry-After</code>；文档写清每个方法的 CU；SDK 默认带退避。', '验证：修复前后按方法对比 CU 用量和 429 次数。'],
      fu: ['历史记录页用 getLogs 扫块，怎么改？（交给索引服务，后端分页。）', '429 应该按请求数还是按 CU 判断？'],
      trap: '只想着让客户升套餐或换服务商，不去看请求被放大和 Key 泄露的根因。', ref: ['m03-9', 'm03-3', 'm04-9'] },
    { sub: 'JSON-RPC 与网关', q: '设计一个以太坊 RPC 网关：背后有自建节点和两家服务商。请讲路由、缓存、限流、健康检查和一致性怎么做。', lv: '高', type: '系统设计',
      pts: ['架构：至少 2 个网关实例跨可用区。请求依次经过鉴权限流 → 方法分类（写、按哈希读、按区块号读、latest 读、重型）→ 缓存 → 路由 → 熔断重试 → 上游。缓存、限流计数和粘滞表放 Redis，API Key 和用量放 PostgreSQL；Redis 挂了退化成本地缓存和本地限流，服务不中断。', '健康检查与路由：健康检查器独立运行，每 2 秒探测各上游的 <code>eth_blockNumber</code>；参考高度取“至少 2 个上游都达到的最高高度”，按落后块数、错误率、延迟算健康分，落后超过 3 块不接 latest 请求。每个上游一个熔断器（闭合、断开、半开），设最少请求数防止低流量误判。debug 和 trace 只走有能力的上游；全部熔断时兜底选落后最少的并告警。', '一致性：只有不会变的数据才长缓存。按区块号读要等区块 ≤ 链头 − 64 才长缓存；交易和回执按哈希读也要看所在块够不够深；latest 只缓存 1–2 秒；错误和 null 永不缓存。发交易后按 txHash 把后续回执查询粘到同一上游，避免“交易消失”。后台定期比对各上游同一高度的区块哈希，不一致的上游结果不写长缓存。', '限流与写请求：按 API Key 用令牌桶，按计算单位计量（<code>eth_getLogs</code> 可能比 <code>eth_blockNumber</code> 贵几十倍），批量请求逐条计量。admin 类方法一律拒绝，debug 类只对授权 Key 开放。写请求先发写优先上游再异步广播；业务错误不重试。', '监控与验收：每个上游的落后块数、错误率、P99、熔断事件；缓存命中率；各 Key 用量和 429 数；一致性不匹配计数。算一算（示例）：月可用性目标 99.95%，30 天最多不可用 43,200 × 0.0005 = 21.6 分钟，所以要做故障注入演练：停掉自建节点、给服务商加延迟、重启 Redis。'],
      fu: ['某个上游返回了错误的、过高的区块高度，如果参考高度直接取最大值会怎样？', '为什么交易回执不能拿到就长缓存？', '应用先从 A 上游拿到块 N，下一次从 B 拿到 N − 2，怎么避免这种“链头倒退”？'],
      trap: '只追求缓存命中率，把链头附近的区块、回执和 null 都长时间缓存。重组之后网关会持续返回错误数据，所有调用方都受影响。', ref: ['m04-8', 'm04-9'] },
    { sub: 'JSON-RPC 与网关', q: '客户通过你们的网关用 <code>eth_subscribe</code> 订阅 newHeads 和 logs。上游断线或发生重组时会怎样？网关怎么做才能不丢、不重、不错？', lv: '高', type: '八股',
      pts: ['订阅绑在一条上游连接上，上游断了订阅就没了。网关维护“客户订阅 → 上游订阅”的映射，上游断线后在别的健康上游重订阅，对客户保持同一个订阅 ID。', '重组时，logs 订阅会把被移除区块里的日志再推一遍，带 <code>removed: true</code>；newHeads 会推新链的块，同一高度可能出现两次。客户端要按区块哈希处理，不能只看高度。', '换上游会漏块：新上游可能落后或领先。网关记住最后推给客户的块号和哈希，重订阅后用 newHeads 的 <code>parentHash</code> 检查衔接，缺的块用 <code>eth_getBlockByNumber</code> / <code>eth_getLogs</code> 补推。', '资源：每个连接有界发送缓冲，慢客户端断开而不是拖住网关；限制每个 Key 的连接数和订阅数；按推送量计费。', '给业务的建议：订阅只做低延迟通知；要求不丢的业务（如入账）以按区块号轮询加确认数为准，订阅只用来加速。'],
      fu: ['网关重启时上万条 WebSocket 连接同时重连怎么办？', '多个客户订阅相同的过滤条件，合并成一个上游订阅有什么好处和风险？'],
      trap: '认为订阅“推过来的就是对的”，不处理 <code>removed</code> 和断线重订阅，客户的索引里出现被重组掉的“幽灵事件”。', ref: ['m04-9', 'm01-5', 'm01-8'] },
    { sub: 'JSON-RPC 与网关', q: '周一上午，以太坊主网池的 <code>eth_call</code> P99 从约 100 毫秒涨到 4 秒，所有客户都在报慢。节点高度正常，CPU 和磁盘 IO 打满。你怎么查、怎么止血、以后怎么防？', lv: '高', type: '场景排障',
      pts: ['先按 Key 和方法拆流量：找出 CU 占比突然上升的客户和方法。常见是某个客户在跑大范围 <code>eth_getLogs</code>、<code>debug_trace*</code>，或在一个批量里塞了几百条 <code>eth_call</code>。', '止血：对这个 Key 临时降额，或只限它的重方法；把重方法挪到独立池。不要整池扩容了事：新节点要先同步，而且同样会被拖慢。', '查计量有没有漏洞：批量请求是否逐条计量；getLogs 有没有限制区块范围和返回条数；没登记的方法是不是按 0 CU 算了。', '长期隔离：按方法分池；按 Key 的 CU 令牌桶加并发上限；大客户用专用节点；网关超时后要取消上游请求，避免客户已放弃、节点还在算。', '复盘指标：每个池按方法的 P99、每个 Key 的 CU/s、重方法排队长度，写进告警。'],
      fu: ['按请求数限流和按 CU 限流，各自会被怎么绕过？', '网关已经超时返回了，节点还在执行 trace，怎么办？'],
      trap: '第一反应是扩容。重请求会把新节点一起拖慢，根因是缺少隔离和计量。', ref: ['m04-9', 'm04-6'] },
    /* ---------- 节点平台与多链 ---------- */
    { sub: '节点平台与多链', q: '在 Kubernetes 上跑区块链节点要注意什么？什么时候该选裸金属？', lv: '中', type: '八股',
      pts: ['用 StatefulSet + 本地 NVMe 的 PersistentVolume；一个 Pod 放执行和共识两个容器，共享 JWT Secret。节点数据有状态、同步耗时长，不能像无状态服务一样随意漂移。', '探针：readiness 按“已同步且落后不超过 N 块”判断，没追上不接流量；liveness 要宽松，同步慢不等于进程死了，否则会被反复重启。', '发布：一次只滚一个，配 PodDisruptionBudget；优雅退出时间给足（例如 300 秒），让数据库刷盘，否则可能损坏。', '网络与存储：P2P 端口要能入站（hostNetwork 或 NodePort），否则对等节点少、同步慢；磁盘按增长速度预留 30% 以上。', '裸金属：规模大、对 IO 和带宽敏感、成本压力大时更划算（Helius 的 JD 写明其服务主要跑在裸金属上）；代价是要自己管 PXE 装机、IPMI、RAID 和硬件故障。'],
      fu: ['liveness 探针配成“<code>eth_syncing</code> 返回 false”会出什么事？', '节点容器被 OOM 杀掉后数据库损坏，怎么让恢复更快？'],
      trap: '用 Deployment + 网络盘跑节点，或把 liveness 绑在同步状态上：节点一落后就被重启，越重启越落后。', ref: ['m04-6', 'm04-12'] },
    { sub: '节点平台与多链', q: '设计一个支持 30 多条链的节点平台：新节点从申请到接流量尽量快，客户端升级可灰度，每条链的成本算得清。', lv: '高', type: '系统设计',
      pts: ['快照工厂：每条链留一两台“快照源”节点，定时停写或用文件系统快照打包数据目录，校验后上传对象存储，带链名、客户端版本、高度、区块哈希等元数据。新节点从最近的快照启动，只追最后几小时的块。', '声明式编排：每条链一份规格（客户端组合、版本、磁盘、要进哪些池），由控制面（Kubernetes Operator 或 Ansible + 清单）生成部署；同步完成并通过哈希比对后，才自动挂到网关。', '灰度升级：先升一台，网关导少量流量，同时影子比对（同一请求发给新旧版本、比对结果）；结果一致、块处理耗时不退化，再按池分批升级。硬分叉有截止时间，先在测试网演练。', '容量与成本：按链、按池统计 QPS、CU、P99 和机器成本，算出每百万 CU 成本；扩容看 CPU、IO 和落后块数。链之间差异很大：Agave 文档建议 Solana RPC 节点 512 GB 以上内存，以太坊全节点 32 GB 左右即可。', '运维：每条链一份 runbook（同步失败、磁盘满、分叉）和告警分级；定期演练快照恢复并记录耗时。'],
      fu: ['快照本身被污染（来自分叉链或损坏的数据库）怎么防？', '一条小链的客户端只有一种实现，怎么做一致性比对？'],
      trap: '每条链手工部署、靠“老师傅”记步骤；或者新节点从创世同步，扩容要好几天。', ref: ['m04-6', 'm04-12', 'm04-8'] },
    { sub: '节点平台与多链', q: '运维 Solana RPC 节点和以太坊节点，主要有哪些不同？', lv: '中', type: '八股',
      pts: ['硬件：Agave 文档建议 RPC 节点 512 GB 以上内存（开启全部账户索引时）、16 核 32 线程以上，账户和账本分开放在 NVMe 上。以太坊全节点 32 GB 内存左右就够。', '重方法：<code>getProgramAccounts</code>、<code>getTokenAccountsByOwner</code> 依赖账户索引（<code>--account-index</code>），不开索引极慢，开了就吃内存；要按方法限流或分池。', '历史数据：RPC 节点通常只保留近期账本，完整历史常放在外部存储（如 Bigtable），查老交易走另一条路径。', '实时数据：高频场景用 Geyser 插件（如 Yellowstone gRPC）推流，不轮询 JSON-RPC；确认级别分 processed、confirmed、finalized。', '发交易：Solana 没有以太坊那样的公共交易池，交易直接转给 leader，拥堵时有质押加权的通道（SWQOS）更容易落地。'],
      fu: ['客户说 <code>getProgramAccounts</code> 经常超时，你会给什么建议？'],
      trap: '用以太坊节点的经验估算 Solana 节点的配置，机器一上线就内存不够。', ref: ['m06-6', 'm06-8'] },
    /* ---------- 验证者运维 ---------- */
    { sub: '验证者运维', q: '跑一个以太坊验证者需要哪几个组件、哪两类密钥？收益从哪来？离线会被罚没吗？', lv: '初', type: '八股',
      pts: ['组件：执行客户端 + 共识（信标）客户端 + 验证者客户端。验证者客户端持有 BLS 签名密钥，每个 epoch 投一次票，被选中时提议区块。多数验证者还接 MEV-Boost 连多家中继，中继全部超时或出价太低时回退到本地出块。', '两类密钥：签名密钥在线使用，负责投票和出块；提款凭证决定钱提到哪里（0x01 指向一个执行层地址，0x02 是 Pectra 引入的复利型），设定后只能升级，不能改到别的地址。机构常用 Web3Signer 把签名密钥和验证者客户端分开。', '收益：共识层奖励由协议新发行，与“有效余额 ÷ √全网总质押”成正比；执行层收入是出块时的小费和 MEV。算一算（示例，全网质押 3,400 万 ETH）：共识层年化约 2.8%，32 × 2.8% ≈ 0.90 ETH；每年平均提议约 2.5 个块，每块小费 + MEV 0.05 ETH，约 0.125 ETH；合计约 1.03 ETH，年化约 3.2%。', '惩罚：错过证明只扣掉约等于本该得到的那份奖励，网络正常时离线一天的代价约等于一天的收入。罚没只针对双重提议、双重投票、环绕投票三种签名行为。', '监控：两层客户端是否同步、对等节点数、证明是否按时上链、提议是否成功、余额变化；客户端优先选占比低于 1/3 的少数派组合。'],
      fu: ['为什么不能为了 100% 在线，把同一把密钥同时跑在主备两台机器上？', '验证者有 1 个、100 个、1 万个时，运维方式有什么不同？'],
      trap: '以为离线会被罚没、所以拼命做主备双开。离线只是小额惩罚，两台机器同时签名才会触发罚没。', ref: ['m04-3', 'm04-13'] },
    { sub: '验证者运维', q: '线上告警：你运维的一个以太坊验证者被罚没了。你怎么查、怎么修，以后怎么避免？', lv: '高', type: '场景排障',
      pts: ['先止损：立刻停掉所有可能持有同一密钥的验证者进程（旧机器、备用机、容器副本），确认没有第二个实例在签名。', '确认事实：在信标链浏览器查罚没记录和类型（双重提议、双重投票还是环绕投票），对照这段时间有几台机器加载了这把密钥。', '常见根因：主备同时在线；迁移时新机器先启动、旧进程没停；迁移没有导入 EIP-3076 格式的防罚没数据；容器编排自动拉起了第二个副本。', '修复与预防：同一时刻只有一个实例持钥；迁移时先停旧进程，导出导入防罚没数据，至少等 2 个 epoch 再启动并开启 doppelganger 检测；机构场景用 Web3Signer + 防双签数据库，或 DVT 门限集群。', '评估影响：被罚验证者立即被踢出，约 36 天后才能提款；同时检查同一运营方的其他验证者是否同期受影响（相关性罚金）。'],
      fu: ['验证者的 BLS 签名密钥被盗，攻击者能直接提走质押吗？', 'DVT 为什么能同时做到高可用和不双签？'],
      trap: '为了“恢复在线”再拉起一个备份实例。漏签的损失远小于双签，排查清楚之前宁可离线。', ref: ['m04-3', 'm04-13'] },
  ],
  en: [
    { q: 'What’s the difference between the latest, safe and finalized block tags, and how should an RPC platform and its downstream apps use them?', zh: '<code>latest</code>、<code>safe</code>、<code>finalized</code> 三个区块标签有什么区别？RPC 平台的缓存和下游业务应该怎么用它们？',
      pts: ['Latest is the newest block the node has seen, and it can still be replaced by a reorg, usually a shallow one of one or two blocks on mainnet.', 'Safe is a block the consensus layer expects not to be reorged under normal network conditions, based on the justified checkpoint.', 'Finalized means reverting it would require slashing at least one third of the stake; it normally takes two epochs, about 12.8 minutes.', 'For caching, data at or below finalized can be cached for a long time, while latest should only be cached for a second or two.', 'Deposit crediting and reconciliation should use finalized or enough confirmations; a UI can show latest. L2s have different semantics, so I check them separately.'],
      fu: 'If finalized stops advancing for several minutes, what could cause it and how does it affect the RPC platform?' },
    { q: 'Monday morning, eth_call P99 on the mainnet pool jumps from about 100 ms to 4 seconds. Nodes are in sync, but CPU and disk IO are maxed out. How do you investigate and stop the bleeding?', zh: '周一上午，以太坊主网池的 <code>eth_call</code> P99 从约 100 毫秒涨到 4 秒，所有客户都在报慢。节点高度正常，CPU 和磁盘 IO 打满。你怎么查、怎么止血、以后怎么防？',
      pts: ['First I break traffic down by API key and method to find whose compute-unit share suddenly went up, often a wide eth_getLogs range, debug_trace calls, or a batch with hundreds of eth_call requests.', 'To stop the bleeding, I temporarily lower that key’s limit or only throttle its heavy methods, and move heavy methods to a separate pool; just adding nodes doesn’t help because new nodes need to sync and get slowed down too.', 'Then I check the metering for gaps: batch requests must be metered per call, getLogs needs block range and result limits, and unknown methods must not cost zero CU.', 'Long term: pools per method class, a CU token bucket plus a concurrency cap per key, dedicated nodes for big customers, and cancelling upstream work when the gateway times out.'],
      fu: 'The gateway already timed out, but the node is still running the trace. What do you do?' },
    { q: 'Design an Ethereum RPC gateway in front of your own nodes and two third-party providers. Cover routing, caching, rate limiting, health checks and consistency.', zh: '设计一个以太坊 RPC 网关：背后有自建节点和两家服务商。请讲路由、缓存、限流、健康检查和一致性怎么做。',
      pts: ['The request path is auth and rate limit, then method classification, then cache, routing, circuit breaker and retry, then upstream; at least two gateway instances across zones, with Redis for shared state and a local fallback if Redis is down.', 'A separate health checker polls eth_blockNumber every couple of seconds; the reference height is the highest height reached by at least two upstreams, and an upstream more than three blocks behind doesn’t serve latest requests.', 'Only immutable data gets long caching: blocks at least 64 below head, never errors or nulls; after sending a transaction I pin receipt lookups for that hash to the same upstream.', 'Rate limiting is a token bucket per API key, metered in compute units, with each call in a batch counted; admin methods are blocked and debug methods only open to authorized keys.', 'I monitor lag, error rate and P99 per upstream, cache hit rate, 429s per key, and hash mismatches, and run failure drills.'],
      fu: 'What goes wrong if the reference height is simply the maximum height reported by any upstream?' },
  ],
  hands: [
    { t: '手写：多上游选路（参考高度 + 能力匹配 + 降级兜底）', time: '45 分钟',
      prompt: '<p>网关有 4 个以太坊上游：自建 self-a（全节点）、self-b（归档 + trace），服务商 prov-x（归档）、prov-y（归档 + trace）。健康检查器每 2 秒写入每个上游的探测结果（是否成功、高度、延迟）。用 Go 实现 <code>Select(cfg, ups, probes, req)</code>：</p><ul><li>参考高度：至少 2 个上游都达到的最高高度；单个上游报虚高不能拉高它。</li><li>领先参考高度超过 5 块的上游视为异常；latest 请求只发给落后不超过 3 块的上游。</li><li>按区块号读要求上游高度 ≥ 请求的块号；归档和 trace 请求只发给有能力的上游。</li><li>候选按成本、延迟排序，结果必须确定；本次请求已失败过的上游要排除。</li><li>没有健康候选时，兜底选高度最高的存活上游，并标记降级。</li><li>验收：self-a 100、self-b 99、prov-x 100、prov-y 150 时，参考高度为 100；latest 选 self-a，trace 选 self-b。</li></ul>',
      ans: () => `<p>思路：选路只读健康检查器写好的快照，不在请求路径上探测。先算参考高度，再按“能力 → 健康 → 成本和延迟”过滤排序。参考高度不取最大值：一个上游报错高度或跑在分叉链上，会让所有正常上游都显得落后，整个池被摘空。</p>${code('go', `
package pool

import (
	"sort"
	"time"
)

// 请求按“需要上游具备什么”分类，而不是按方法名逐个写规则
type Class int8

const (
	Latest   Class = iota // 链头附近的读：eth_blockNumber、eth_call("latest")
	ByNumber              // 按区块号读近期数据：上游高度必须 >= Block
	Archive               // 历史状态：eth_call / eth_getBalance 指定很早的块
	Trace                 // debug_* / trace_*
)

type Upstream struct {
	Name    string
	Archive bool // 能回答任意历史状态
	Trace   bool // 开放了 debug / trace
	Cost    int  // 成本权重：自建 1，按量计费的服务商 3
}

// 健康检查器每 2 秒写一次，选路时只读
type Probe struct {
	OK      bool // 最近一次 eth_blockNumber 成功
	Height  uint64
	Latency time.Duration
}

type Config struct {
	Quorum   int    // 参考高度至少要几个上游达到
	MaxLag   uint64 // 落后参考高度超过它就不接 Latest 请求
	MaxAhead uint64 // 领先参考高度超过它视为异常（报错高度或在分叉链上）
}

type Req struct {
	Class Class
	Block uint64          // ByNumber / Archive 时有效
	Tried map[string]bool // 本次请求已失败过的上游，重试时排除
}

type Pick struct {
	Name     string
	Degraded bool // 没有健康候选，按“最不坏”兜底，调用方要打点告警
}

// RefHead：成功的高度从高到低排序，取第 Quorum 个，
// 即至少 Quorum 个上游都到达的最高高度。
func RefHead(cfg Config, probes map[string]Probe) (uint64, bool) {
	var hs []uint64
	for _, p := range probes {
		if p.OK {
			hs = append(hs, p.Height)
		}
	}
	if len(hs) == 0 {
		return 0, false
	}
	sort.Slice(hs, func(i, j int) bool { return hs[i] > hs[j] })
	if len(hs) < cfg.Quorum {
		return hs[len(hs)-1], false // 不够法定数：取最低的，宁可保守
	}
	return hs[cfg.Quorum-1], true
}

func capable(u Upstream, r Req) bool {
	switch r.Class {
	case Archive:
		return u.Archive
	case Trace:
		return u.Trace
	}
	return true
}

func healthy(cfg Config, p Probe, ref uint64, r Req) bool {
	if !p.OK || p.Height > ref+cfg.MaxAhead {
		return false
	}
	if r.Class == ByNumber || r.Class == Archive {
		return p.Height >= r.Block // 还没同步到这个块，回答会是 null
	}
	return ref-min(ref, p.Height) <= cfg.MaxLag
}

func Select(cfg Config, ups []Upstream, probes map[string]Probe, r Req) (Pick, bool) {
	ref, _ := RefHead(cfg, probes)
	var good, fallback []Upstream
	for _, u := range ups {
		p := probes[u.Name]
		if r.Tried[u.Name] || !capable(u, r) {
			continue
		}
		if healthy(cfg, p, ref, r) {
			good = append(good, u)
		} else if p.OK && p.Height <= ref+cfg.MaxAhead {
			fallback = append(fallback, u) // 落后但活着，只在没有健康候选时用
		}
	}
	// 按“成本、延迟、名字”排序：名字兜底保证结果确定，方便排查
	sort.Slice(good, func(i, j int) bool {
		a, b := good[i], good[j]
		if a.Cost != b.Cost {
			return a.Cost < b.Cost
		}
		if la, lb := probes[a.Name].Latency, probes[b.Name].Latency; la != lb {
			return la < lb
		}
		return a.Name < b.Name
	})
	if len(good) > 0 {
		return Pick{Name: good[0].Name}, true
	}
	// 兜底：选高度最高（落后最少）的
	sort.Slice(fallback, func(i, j int) bool {
		hi, hj := probes[fallback[i].Name].Height, probes[fallback[j].Name].Height
		if hi != hj {
			return hi > hj
		}
		return fallback[i].Name < fallback[j].Name
	})
	if len(fallback) > 0 {
		return Pick{Name: fallback[0].Name, Degraded: true}, true
	}
	return Pick{}, false
}
`)}<p>按验收用例走一遍：成功的高度排序后是 150、100、100、99，取第 2 个，参考高度 100。prov-y 领先 50 块，被判异常。latest 请求：self-a（落后 0）、self-b（落后 1）、prov-x（落后 0）都健康，按成本先选自建，再按延迟选 self-a。trace 请求：只有 self-b 和 prov-y 有能力，prov-y 已被排除，选 self-b。按区块号读块 100：self-b 只到 99，回答会是 null，被排除，选 self-a。</p><p>这段代码和测试（含虚高、排除已失败上游、降级兜底共 4 组用例）已在本机用 Go 1.27 跑过 <code>go test</code> 并通过。</p><p>还缺什么（面试时主动说出来加分）：</p><ul><li>熔断器状态没有纳入，生产上要把“断开”的上游从候选里去掉。</li><li>只看高度会漏掉“高度对但在分叉链上”的上游，要配合同高度哈希比对。</li><li>粘滞：同一 Key 或同一笔交易的后续查询最好粘到同一上游，或者记住已返回的最高块号，防止链头倒退。</li><li>上游很多时，同成本同延迟的候选可以加权随机，避免流量全压在一个上游上。</li></ul>`,
      rubric: ['正确性：参考高度用法定数而不是最大值，能解释为什么；领先过多的上游被排除。', '路由：按区块号读检查上游高度，归档和 trace 检查能力；排除本次已失败的上游。', '确定性：排序有兜底键，同样的输入得到同样的结果。', '降级：没有健康候选时给出“最不坏”的选择并标记，而不是直接报错或随机选。', '工程意识：主动提到熔断、哈希比对、粘滞和负载分散。'] },
    { t: '手写：按计算单位（CU）的多租户令牌桶', time: '30 分钟',
      prompt: '<p>用 Go 实现一个按 API Key 的限流器 <code>Allow(key, methods, now)</code>：</p><ul><li>每个方法有不同的 CU（如 <code>eth_blockNumber</code> 10、<code>eth_getLogs</code> 75、<code>debug_traceTransaction</code> 300）；没登记的方法也要收费。</li><li>一次 HTTP 请求可能是批量：整体计量，要么全部放行，要么全部拒绝。</li><li>批量超过 50 条直接拒绝；<code>admin_</code> 开头的方法一律拒绝。</li><li>拒绝时返回还要等多久，网关据此设置 <code>Retry-After</code>。</li><li>时间由调用方传入，方便测试。</li></ul>',
      ans: () => `<p>思路：每个 Key 一个桶，桶里装 CU。每次请求先算总成本，再按经过的时间补充令牌，够就扣，不够就算出需要等多久。总成本超过桶容量的请求，等多久都过不去，直接拒绝。</p>${code('go', `
package limit

import (
	"errors"
	"sync"
	"time"
)

// 每个方法的计算单位（CU）。数值是示例：按你压测得到的上游耗时来定
var CU = map[string]int{
	"eth_chainId":            1,
	"eth_blockNumber":        10,
	"eth_getBalance":         20,
	"eth_call":               26,
	"eth_getLogs":            75,
	"eth_sendRawTransaction": 250,
	"debug_traceTransaction": 300,
}

const unknownCU = 50 // 没登记的方法也要计费，不能当 0

var (
	ErrBatchTooBig = errors.New("batch too large")
	ErrForbidden   = errors.New("method not allowed")
)

type bucket struct {
	tokens float64
	last   time.Time
}

type Limiter struct {
	mu       sync.Mutex
	rate     float64 // 每秒补充的 CU
	burst    float64 // 桶容量
	maxBatch int
	buckets  map[string]*bucket
}

func New(ratePerSec, burst float64, maxBatch int) *Limiter {
	return &Limiter{rate: ratePerSec, burst: burst, maxBatch: maxBatch, buckets: map[string]*bucket{}}
}

func cost(method string) (int, error) {
	if len(method) >= 6 && method[:6] == "admin_" {
		return 0, ErrForbidden
	}
	if c, ok := CU[method]; ok {
		return c, nil
	}
	return unknownCU, nil
}

// Allow 对一次 HTTP 请求（单条或批量）整体计量：要么全部放行，要么全部拒绝。
// 拒绝时返回还要等多久，网关据此设置 Retry-After。
func (l *Limiter) Allow(key string, methods []string, now time.Time) (ok bool, total int, wait time.Duration, err error) {
	if len(methods) > l.maxBatch {
		return false, 0, 0, ErrBatchTooBig
	}
	for _, m := range methods {
		c, err := cost(m)
		if err != nil {
			return false, 0, 0, err
		}
		total += c
	}
	if float64(total) > l.burst {
		return false, total, 0, ErrBatchTooBig // 桶再满也装不下，等多久都没用
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	b, found := l.buckets[key]
	if !found {
		b = &bucket{tokens: l.burst, last: now}
		l.buckets[key] = b
	}
	if el := now.Sub(b.last).Seconds(); el > 0 { // 时钟回拨时不补也不扣
		b.tokens = min(l.burst, b.tokens+el*l.rate)
		b.last = now
	}
	if b.tokens >= float64(total) {
		b.tokens -= float64(total)
		return true, total, 0, nil
	}
	need := float64(total) - b.tokens
	return false, total, time.Duration(need / l.rate * float64(time.Second)), nil
}
`)}<p>算一算（示例）：每秒补 100 CU、桶容量 300。先来 3 条 getLogs 的批量，扣 225，剩 75；紧接着一个“getLogs + eth_call”批量要 101 CU，差 26，返回等待 0.26 秒；0.26 秒后再来正好放行。这组用例和“批量 51 条”“两条 trace 共 600 CU 超过桶容量”“admin_peers 被拒”已写成测试，在本机用 <code>go test</code> 跑过并通过。</p><p>上生产还要补：</p><ul><li>网关多实例时桶要放到 Redis，用 Lua 脚本原子地“补充 + 扣减”；Redis 不可用时退化成本地桶（按实例数分摊额度）。</li><li>只限 CU 速率不够：还要限每个 Key 的并发数，防止一个客户用大量慢请求占满节点。</li><li>map 会无限增长：长时间不活跃的 Key 要定期清理。</li><li>CU 定价要有依据：按压测得到的上游平均耗时定，并定期复核；getLogs 还要单独限制区块范围和返回条数。</li></ul>`,
      rubric: ['正确性：按经过时间补充令牌，不超过桶容量；批量整体放行或整体拒绝。', '计量完整：批量逐条累加，未登记的方法不按 0 计，admin 方法拒绝。', '可用性：返回准确的等待时间；成本超过桶容量时直接拒绝，而不是让客户无限重试。', '并发安全：对桶的读改写加锁；时间由调用方传入，便于测试。', '能说出分布式实现（Redis + Lua）、并发上限和 Key 清理。'] },
  ],
  proj: {
    best: [
      ['多上游 JSON-RPC 网关（Go）：方法分类路由、参考高度与健康检查、熔断、CU 限流、WebSocket 重订阅，附压测报告', '你能把不可靠的节点组合成可靠的服务，并能用数字说明延迟、命中率和故障切换时间', ['m04-8', 'm04-9']],
      ['以太坊节点 IaC 仓库：Helm 或 Ansible 部署执行层 + 共识层，readiness 按同步状态，附从快照恢复的步骤和实测耗时', '你真的跑过节点，知道磁盘、同步、升级和恢复的坑', ['m04-6', 'm04-12']],
      ['一致性巡检工具：比对多个客户端和服务商在同一高度的区块哈希，并对新版本客户端做影子比对', '你理解“节点活着但数据错了”这类最危险的故障，懂客户端多样性', ['m04-6', 'm04-2']],
      ['测试网验证者迁移演练记录：停旧、导出导入 EIP-3076、等待 2 个 epoch、doppelganger 检测，附监控截图', '你懂防罚没的操作纪律，能接验证者运维的活', ['m04-13', 'm04-3']],
    ],
    resume: '<ul><li>负责 12 条链、约 80 个节点的 RPC 平台：用 Go 重写多上游网关，按方法分 latest / archive / trace 三个池，参考高度按法定数计算并加同高度哈希比对；网关 P99 从约 180 毫秒降到约 60 毫秒，因单个上游故障导致的客户可见错误从每月 6 次降到 1 次。</li><li>建设快照流水线：每 6 小时为主要链生成并校验快照，新节点从申请到接流量从约 2 天缩短到约 3 小时；引入按 CU 的多租户限流和重方法独立池，消除了“单个客户拖慢整池”类事故。</li></ul><p>以上数字是写法示范，请换成你自己能被追问细节的真实数据，并写清测量口径。</p>',
    avoid: [
      '只列“熟悉 K8s、Terraform、Prometheus”，没有链数、节点数、QPS 这类规模数字。',
      '写“运维过以太坊节点”，却说不清执行层和共识层怎么通信、全节点能回答多早的状态。',
      '网关作品只有 Nginx 轮询配置，没有健康检查、方法路由和重组处理。',
      '在仓库、截图或博客里暴露真实的 RPC Key、JWT 密钥或节点公网地址。',
      '把服务商承诺的 SLA 当成自己做出来的可用性数字写进简历。',
    ]
  },
  mock: { scene: '技术深挖 + 系统设计 · 60 分钟 · RPC 平台组', turns: [
    ['面', '我们的以太坊上游有自建 Geth、自建 Reth 和两家服务商。一个 latest 请求进来，你怎么决定发给谁？'],
    ['差', '轮询就行，或者哪个返回最快用哪个。', '没有“健康”和“高度”的概念：最快的上游可能落后好几个块，或者在分叉链上。也没区分方法，trace 请求可能被发到不支持的上游。'],
    ['好', '选路只读健康检查器的快照：它每 2 秒探测各上游的高度和延迟。先算参考高度，取至少两个上游都达到的最高高度；落后超过 3 块的不接 latest，领先太多的视为异常。剩下的按成本排，自建优先，再按延迟排。trace 和归档请求先按能力过滤。本次请求失败过的上游重试时排除。', '把“参考高度、落后阈值、能力过滤、成本、重试排除”都讲到了，结构清楚。'],
    ['面', '参考高度为什么不直接取最大值？'],
    ['好', '如果有一个上游报错高度，或者跑在分叉链上领先很多，取最大值会让所有正常上游都显得落后，整个池被摘空。用法定数，单个异常上游拉不高参考值，它自己还会因为领先太多被排除。不过只看高度不够，同一高度还要比区块哈希，才能发现“高度对但链不对”的上游。', '能说出取最大值的失败模式，还主动补上了哈希比对，说明想过分叉场景。'],
    ['面', '客户投诉：先查到块 N 的余额，下一次查询却变成了 N − 2 的数据。'],
    ['差', '这是区块链的特性，各节点高度不一样，让客户自己处理。', '把问题推给客户。这其实是网关能解决的“链头倒退”，而且客户据此做的判断（比如余额减少）会出错。'],
    ['好', '两次请求落到了高度不同的上游。几种修法：同一个 Key 或会话粘到一个上游；或者网关记住已经返回给这个客户的最高块号，只把请求发给高度不低于它的上游；或者网关把 latest 改写成具体块号再转发。我会先用第二种，它不影响负载均衡。', '准确说出根因，给出多个方案并说明取舍。'],
    ['面', '你们缓存 <code>eth_getTransactionReceipt</code> 吗？'],
    ['差', '缓存，回执不会变，拿到就缓存一天。', '忽略了重组：交易被重组掉后可能进了另一个区块，回执里的区块号、日志甚至成功或失败都会变。长缓存会让所有客户持续拿到错的回执。'],
    ['好', '缓存，但要看所在区块的深度。回执所在块已经 finalized，或者在链头 − 64 之前，才长缓存；链头附近只缓存几秒，或者不缓存。null 和错误永远不缓存，否则交易刚上链时客户会一直查不到。', '把缓存策略和重组、finality 联系起来，还提到了 null 的坑。'],
    ['面', '最后一个：你简历写网关 P99 60 毫秒，怎么测的？'],
    ['好', '网关入口打点，用直方图统计，按方法分开看；这个数是 eth_call 和 eth_getBalance 这类 latest 读的 P99，不含 trace 和 getLogs。负载是回放一天的生产请求样本，大约 3,000 QPS，上游是同机房的自建节点加一家服务商。缓存命中的请求单独统计，不混在一起。', '说清了测量位置、方法范围、负载和缓存口径，面试官会相信这个数字。'],
  ] },
  ask: [
    '自建节点和外部上游的比例大概多少？覆盖多少条链？——决定你入职后主要做节点运维还是平台开发。',
    '节点跑在云上还是裸金属？硬件故障和机房对接谁负责？——判断你需要补哪方面的技能。',
    '客户端升级和硬分叉现在怎么灰度？上一次因为客户端 bug 出事是什么时候，怎么发现的？——看平台成熟度。',
    'on-call 怎么排、几个人轮？SEV1 一个月大概几次？——判断真实工作强度。',
    'RPC 的 SLO 怎么定，对客户承诺 SLA 吗，违约怎么处理？——看可靠性有没有被量化。',
    '这个岗位入职后前三个月最想解决的问题是什么？——了解第一个项目，也方便准备入职计划。',
  ],
  red: [
    '一个人负责所有链的节点和值班，没有自动化和 runbook，“出事你看着办”。',
    '要求把同一把验证者密钥放在多台机器上“热备”保证在线：这是双签罚没的典型成因，说明团队缺基本的防罚没意识。',
    '招聘方只在 Telegram 等私聊里沟通，让你下载运行一个“测试项目”或安装指定软件：这是针对 Web3 求职者的常见恶意软件投递手法，只在隔离环境里看代码，不要在自己的电脑上运行。',
    '公司对外卖“无限量 RPC”，却说不清成本模型和限流策略：要么很快烧完钱，要么靠超卖压垮节点，值班会很痛苦。',
    '面试中透露 RPC Key、JWT 密钥或服务器密码在群聊里明文传。',
  ],
  check: [
    '能说清执行层和共识层的分工、8551 端口和 JWT 的作用，以及全节点能回答多早的状态。',
    '能估算一台以太坊全节点的磁盘和内存，并说出 Solana RPC 节点为什么要 512 GB 以上内存。',
    '能按“共识层 → 执行层 → 磁盘 → 负载”排查新节点追不上链头。',
    '能说出 latest、safe、finalized 的区别，以及不同数据能缓存多久。',
    '能写出 RPC 错误的重试分类，说清发交易超时为什么不能重签。',
    '能画出多上游网关的请求流水线，解释参考高度为什么用法定数而不是最大值。',
    '能讲清 <code>eth_subscribe</code> 在断线和重组时的行为，以及网关怎么补块。',
    '能用 CU 令牌桶解释多租户隔离，说出按请求数限流会被怎么绕过。',
    '能讲 2020 年 Infura 事故的根因和教训，说清客户端多样性对 RPC 平台的意义。',
    '能说出验证者双签的常见成因和安全迁移验证者的步骤。',
  ],
  sources: [
    ['QuickNode：Senior Software Engineer - Go（RPC Platform，Ashby）', 'https://jobs.ashbyhq.com/quicknode/f5d45c23-66d6-47bf-950c-d1ee1b3965da'],
    ['QuickNode：Senior Software Engineer - Go & Rust, Blockchain Infrastructure（Ashby）', 'https://jobs.ashbyhq.com/quicknode/b81545ab-8cb3-44d2-b98b-b29a8d4c15ea'],
    ['Helius：Senior Platform Engineer, Infrastructure（裸金属，Ashby）', 'https://jobs.ashbyhq.com/helius/ef6939bf-2f91-44fb-ae32-df9ba9272dc3'],
    ['QuickNode：Technical Operations Engineer, Validators & Rollups（Built In，2026-02 已下线，含面试流程）', 'https://builtin.com/job/technical-operations-engineer-validators-rollups/7479772'],
    ['Chainlink Labs：Senior SRE, Node Platform（已关闭）', 'https://jobs.framework.ventures/companies/chainlink/jobs/72058353-senior-site-reliability-engineer-node-platform'],
    ['V2EX：区块链节点运维工程师（DevOps / SRE）招聘帖', 'https://www.v2ex.com/t/1210793'],
    ['Anza（Agave）文档：验证者与 RPC 节点硬件要求', 'https://docs.anza.xyz/operations/requirements'],
    ['Infura 状态页：2020-11-11 ETH1 主网服务降级', 'https://status.infura.io/incidents/syvkl4pr4mk2'],
  ]
});
})();
