/* ---------- M22 基础设施与运维 · 区块链节点与数据平台：M22.5 RPC 平台后端 / 节点 SRE 工程师 ---------- */
(() => {
CUR = 'm22-5';
roleGuide({ id: 'm22-5', uid: 'job-rpc', role: 'RPC 平台后端 / 节点 SRE 工程师', nav: 'RPC 平台后端 / 节点 SRE 工程师', title: 'M22.5 RPC 平台后端 / 节点 SRE 工程师：面试指导', desc: '节点架构与同步方式、监控与“活着但错了”、区块标签与批量请求、Go 转发与错误重试分类、按方法分池、缓存与重组、订阅、多租户 CU 限流与计量、同步落后与客户端分叉、硬分叉升级、快照与多链节点平台、K8s 与裸金属、Solana 与 UTXO 链节点；18 道高频题',
  alias: ['Senior Software Engineer (Go), RPC Platform', 'Senior Software Engineer - Go（RPC Platform）', 'Backend Software Engineer', 'Product Engineer (Platform)', 'RPC 平台工程师', 'Blockchain SRE / DevOps Engineer (Node Infrastructure)', 'Technical Operations Engineer, Web3 Core Platform', 'Staff DevOps Engineer', 'Senior Platform Engineer, Infrastructure', 'Lead DevOps Engineer', '区块链节点 SRE（节点平台运维）', '区块链节点运维工程师', 'Web3 SRE'],
  week: ['看面板：各链各方法的 P99 和错误率，各节点的落后块数、对等节点数、磁盘增长和 IO 延迟；落后的节点先摘出流量，再查是上游节点慢、缓存没命中，还是某个客户的批量请求太大。', '写或评审网关代码：新链接入的方法白名单、重试分类、熔断阈值、按计算单位（CU）计费的规则。', '排本周的客户端升级和硬分叉：先在一台灰度，观察几小时同步和错误率，再滚动推广；新节点池什么时候接流量、权重怎么给、怎么回滚。', '维护快照流水线和自动化：定时打快照、校验能不能启动、上传到对象存储；装机、配置、硬件自检或自愈脚本，让同一台机器不用手工配第二次。', '处理一两个客户工单，例如 <code>eth_getLogs</code> 超时、WebSocket 订阅断开后丢事件，改成产品规则或文档。', '轮值 on-call，处理网关和节点告警、SLO 违约，写事故复盘。'],
  not: '不跑验证者、不负责出块率和防罚没，那是 <a href="#m22-6">M22.6 验证者与质押基础设施工程师</a>（小公司常由同一人兼）；不做历史数据索引和流式数据产品，那是 <a href="#m22-7">M22.7 链上数据平台后端工程师（索引与流式 API）</a>；不写充值入账和提币业务逻辑，那是 <a href="#m18-1">M18.1 交易所钱包后端 / 公链接入开发工程师</a>。也不同于通用 SRE（<a href="#m22-1">M22.1 SRE / DevOps 工程师</a>）：要懂 JSON-RPC、同步方式、快照、硬分叉和客户端差异。RPC 服务商的用户是外部开发者，节点数和链数比交易所多一个量级，对外有 SLA，要做多租户隔离和计费，裸金属和成本是日常话题；交易所只为自家充提跑节点，升级时要和钱包团队一起停对应币种的充提。实际招聘里，QuickNode、Alchemy 这类 RPC 服务商把这份工作拆成两种岗：偏后端的标题常只写“Senior Software Engineer - Go”或“Backend Software Engineer”，团队名是 RPC Platform 或 Core API，JD 重 Go、网关、多租户和计费；偏运维的叫 Staff DevOps、Technical Operations 或 Platform Engineer, Infrastructure，JD 重 K8s、Terraform / Ansible、裸金属、快照和硬分叉；交易所（如 Bybit）和小团队多是一个 DevOps 岗兼管节点。看 JD 里 Go 和 Helm / Terraform 哪个写得多，就知道偏哪一边。',
  duties: [
    ['QuickNode：在 RPC Platform 团队用 Go 设计、构建和优化高吞吐、低延迟的后端服务，提升可用性、降低延迟；熟悉 RPC 服务、节点基础设施或数据流水线', '按方法和区块号把请求分到 latest、archive、trace 池；加按链头高度的健康检查、按错误类型的重试、按方法的超时；读懂节点错误，区分“节点落后”“节点缺历史状态”“请求本身非法”，分别路由、重试或拒绝；每个改动带压测数字上线。', '现场写多上游选路或令牌桶限流；给一段 <code>missing trie node</code> 报错，问请求该转到哪个池；系统设计“一个服务几十条链的 RPC 网关”，追问重组、链头一致性和重方法隔离。', '本手册实操项目 <a href="#m04-9">M04.9</a> 的网关代码，附 P99 压测结果和故障注入记录；能讲清 <a href="#m01-5">M01.5</a> 的 JSON-RPC 方法分类'],
    ['Alchemy（后端）：负责高并发、低延迟 API 背后的分布式系统，用自动化测试和压测验证性能，跨服务追查生产问题', '给同一请求打 trace ID，从网关一路追到哪台节点；把慢请求按客户、方法、区块范围分桶；定位后改成缓存策略或限流规则。', '给一张延迟突增的面板截图，问你先看哪三个指标；追问批量 JSON-RPC 里一个子请求失败怎么返回。', '一份 RPC 网关 SLO 文档：按方法拆的 SLI、错误预算、告警阈值'],
    ['Chainstack：做开通、可靠性、扩容、可观测、计费这类平台功能，从需求到上线和度量全程负责；会用 NATS / Kafka 一类消息队列和 K8s', '把“开一个专属节点”从工单变成 API：下单、分配机器、拉快照、同步、接入网关，每一步发事件、可重试；上线后盯开通时长和失败率。', '问一次开通流程中途失败怎么恢复、怎么保证不重复扣费；追问按 CU 计费的数据从哪来、怎么对账。', '一个带状态机和幂等重试的开通服务 demo；参考 <a href="#m01-8">M01.8</a> 的幂等写法'],
    ['Alchemy（DevOps）：在多条链、多个地区部署和维护 RPC 节点，管理承载所有节点的 K8s 集群，为 EVM 和非 EVM 客户端做滚动升级和硬分叉迁移', '用 Helm + ArgoCD 管节点的 StatefulSet 和本地盘；升级按“灰度一台 → 一个地区 → 全部”推进，每步看落后块数和错误率。', '问 StatefulSet 配本地 NVMe 时 Pod 为什么不能随便漂移；给一个硬分叉日程，让你写升级和回退计划。', '一个用 Helm 部署测试网节点的仓库，readiness 按同步状态判断；参考 <a href="#m04-6">M04.6</a>'],
    ['QuickNode（技术运维）：负责链的上线和升级，包括新链部署、硬分叉、快照、裁剪和回滚；写快照、回放压测、状态同步校验工具，偶尔给客户端打补丁', '新链上线走清单：选客户端、定机型和磁盘、打首个快照、接监控和网关；写脚本比对两台节点同高度的区块哈希和状态根。', '排障题：新加的 6 个节点有 4 个越落越多，怎么查；追问快照损坏怎么发现。', '一份新链上线 runbook 和本页实操题三的一致性巡检工具'],
    ['Helius：自动化裸金属服务器全生命周期：装机、系统安装、配置、硬件验证、下线；做成本分析和硬件更新决策（PXE、IPMI/BMC、RAID）', '写 PXE 装机和 Ansible 配置，机器上架后自动跑磁盘和内存测试；定期按“每条链每台机器成本”比较供应商。', '问怎么区分是硬盘坏了还是客户端 bug；追问裸金属和云的成本怎么算、什么时候换硬件。', '一份按链和机型拆的成本表；裸金属装机自动化的 Ansible role'],
    ['V2EX 远程岗、Xprimz：管理全节点、验证节点、归档节点生命周期；处理同步异常、坏块、共识不一致；优化快照导入和数据库恢复；中英文都要流利', '用 <code>iostat</code>、客户端日志和 Beacon API 分层定位同步问题；把“从快照恢复一台归档节点”从几天压到几小时，并写成文档。', '问磁盘 IO、内核参数、文件系统怎么影响同步；追问 Cosmos 链升级提案通过后的操作步骤。', '一次节点同步故障的复盘：时间线、根因、改了什么；参考 <a href="#m04-15">M04.15</a>'],
    ['Bybit（交易所）：部署和维护多条链的节点，含 BTC、LTC、DOGE 等 UTXO 链和 ETH、Arbitrum、Optimism、BSC 等 EVM 链；配合区块链研发及时完成升级；会做 Ethereum、Solana 等 PoS 链的质押', '每条链写一份部署和升级 runbook；升级前在备用节点先跑；升级当天和钱包团队一起暂停对应币种的充提。', '问硬分叉前要做什么、升级失败怎么回退；追问 UTXO 链和 EVM 链节点运维的差别。', '一份以太坊升级 runbook；参考 <a href="#m04-6">M04.6</a>'],
  ],
  lv: ['初级 / 中级：Go 方向要并发、超时和连接池写得对，会用 curl 调通核心 JSON-RPC 方法，能实现健康检查、重试和简单缓存并给出压测数据（Chainstack 平台岗要求 5 年以上后端经验）；运维方向（Helius 平台岗要 3 年以上）要 Linux、网络、存储基本功，会写 Ansible / Terraform 和脚本，能独立部署和升级主流链节点并接监控，Helius 明确说不要求区块链背景。', '资深 / Staff（QuickNode Go 岗要 6–10 年）：多考多链网关或多链节点平台的整体设计、多租户隔离和 CU 计费模型、重组时的缓存失效、客户端多样性、快照和容量规划、成本模型，主导 SEV0–2 事故并推动根因修复，讲一次自己主导的性能或可用性改进的前后数字；QuickNode 节点岗要求熟悉 EVM、Cosmos、Solana 至少一类客户端的生产运维。'],
  rounds: [
    ['招聘方初筛（TA / HR）', '视频 30 分钟', '经历是否匹配：Go 后端年限或跑过哪些链、规模（QPS、P99、节点数、链数、机器数）、值班经历、时区与远程、语言', '说不出规模数字；只调过服务商 API，却说自己“做过 RPC 平台”或“运维过节点”'],
    ['技术深挖（招聘经理）', '60 分钟', '过往项目：一个高并发服务或节点平台的架构、一次性能改进的前后数字或一次事故的时间线；穿插 JSON-RPC、节点、Linux、存储和网络八股', '只讲架构不讲数字和故障；说不清全节点和归档节点各能回答什么、执行层和共识层是什么关系'],
    ['动手环节（在线编码或与团队成员结对）', '60 分钟，共享屏幕', '后端方向：Go 写多上游选路、错误重试分类、令牌桶限流，或评审一段网关代码；运维方向：写一个运维小工具、评审一段 Terraform / Helm / Ansible，或修一个脚本的 bug', '不处理超时和取消；限流不考虑批量；评审只挑格式，看不出 liveness 配错这类真问题；不跑测试就说写完了'],
    ['系统设计 / 排障', '60 分钟，白板或在线画图', '多链 RPC 网关（分池路由、缓存与重组、多租户限流与计量、订阅），或多链节点平台、快照与扩容、硬分叉升级计划；也可能现场排查“节点越落越多”', '只画“负载均衡 + 一排节点”；不提链头一致性和重方法隔离；只会“重启试试”；没有灰度和回退的概念'],
    ['创始人 / 主管面', '30–45 分钟', '动机、主人翁意识（ownership）、值班强度、成本意识', '对 7×24 on-call 没准备；不关心每百万请求的成本；对自动化没兴趣'],
  ],
  roundsNote: '<p>RPC 服务商（QuickNode、Alchemy、Chainstack 一类）、质押服务商和交易所的这类岗位多是 4–5 轮，重排障和系统设计，很少考 LeetCode 难题；国内团队多是 HR + 2–3 轮技术 + 主管，远程岗常要求中英文沟通。QuickNode 在 2026 年初的基础设施岗 JD 里公开过流程：30 分钟招聘方沟通 → 60 分钟招聘经理技术深挖 → 60 分钟与团队成员动手 → 30 分钟创始人面（该岗位已下线，未能再次核对，也不保证 RPC 平台组相同）。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '节点与 JSON-RPC 基础：执行层 + 共识层、Engine API、节点类型、同步方式；方法分类、区块标签、批量与通知，用 curl 调通核心方法', ['m01-5', 'm04-2', 'm04-6']],
      ['第 3–4 天', '用 Docker Compose 在测试网起一套节点，接 Prometheus / Grafana，记录同步耗时、磁盘增长和对等节点数；打一次快照并计时恢复', ['m04-6', 'm04-15']],
      ['第 5–7 天', 'Go 多上游网关：context 超时与取消、连接池、分池、参考高度、熔断、错误重试分类；做完本页实操题一', ['m01-6', 'm04-8', 'm04-9']],
      ['第 8–9 天', '缓存与重组、WebSocket 重订阅与补块；排障按“共识层 → 执行层 → 磁盘 → 网络 → 负载”练一遍，用 <code>iostat</code>、<code>fio</code> 测盘', ['m04-9', 'm01-8', 'm04-14']],
      ['第 10–11 天', '多租户 CU 计量与限流（实操题二）、一致性巡检（实操题三）；写一份硬分叉升级 runbook', ['m04-9', 'm04-6']],
      ['第 12–14 天', 'Solana 和 UTXO 链节点的差异；按本页 18 题和模拟面试自问自答，录音回听', ['m06-8', 'm09-10', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '节点与 JSON-RPC：架构、同步、存储、P2P、区块标签；自建一台测试网节点并接监控，写一份同步记录', ['m01-5', 'm04-2', 'm04-6', 'm04-14']],
      ['第 2 周', 'RPC 网关：用 Go 实现分池路由、参考高度、熔断、错误分类，压测出 P99；缓存和重组、<code>eth_subscribe</code> 断线和重组，写故障注入测试', ['m04-8', 'm04-9', 'm01-6']],
      ['第 3 周', '节点平台化：Kubernetes / Terraform / Ansible 部署节点（StatefulSet、探针、PDB）、快照流水线、灰度升级、一致性巡检、容量和成本表', ['m04-6', 'm04-15', 'm04-12']],
      ['第 4 周（前半）', '多租户与事故：CU 限流、用量事件和对账、开通状态机；客户端分叉、硬分叉、磁盘写满的 runbook，事故分级与复盘', ['m04-9', 'm01-8', 'm09-10']],
      ['第 4 周（后半）', 'Solana 与 UTXO 链节点的差异；整理作品 README、压测和恢复耗时数据，按本页题目和模拟面试各过两遍', ['m06-8', 'm16-5']],
    ]
  },
  list: [
    { sub: '节点基础', q: '自建以太坊节点给业务用：节点由哪几部分组成？新节点有哪几种方式追上链头（检查点同步、snap 同步、full 同步）？部署和安全上要注意什么？', lv: '初', type: '八股',
      pts: ['合并（The Merge）后的节点 = 执行客户端 + 共识客户端，两者通过 Engine API（默认 8551 端口）和 JWT 密钥通信；只跑 Geth 同步不了主网。', '同步方式：共识层用检查点同步，从一个可信来源拿最近的 finalized 状态起步，来源要自己选并核对 finalized 区块根；执行层 Geth 的 snap 同步先下载近期状态再补回区块，主网在 NVMe 上耗时以小时到天计（以你自己的实测为准）；full 同步从创世逐块执行，非常慢；Erigon、Reth 用自己的分阶段同步。生产上最快的是从自己的快照恢复数据目录，只追最后几小时的块。', '判断同步完成：执行层 <code>eth_syncing</code> 返回 false、共识层 <code>/eth/v1/node/syncing</code> 的 <code>is_syncing</code> 为 false，并且落后参考高度不超过几块。', '选型与磁盘：最新读写用全节点，查很早的历史状态要归档节点；磁盘用本地 NVMe 或高 IOPS 存储，普通云盘会让同步一直落后；预留 30% 以上空间。', '安全：RPC 只开放 <code>eth</code>、<code>net</code>、<code>web3</code> 等必要命名空间，8545 / 8546 / 8551 不对公网开放，远程访问走 VPN 或带鉴权的网关；P2P 端口（30303、9000）要放行；节点不存私钥，签名放在独立的签名服务里，节点只负责广播。'],
      fu: ['历史上公网暴露 8545 端口出过什么事？（2018 年 360 Netlab 报告，攻击者扫描解锁了账户的节点，盗走超过 2,000 万美元的 ETH。）', '检查点同步的来源被篡改会怎样？怎么防？（比对多个独立来源的 finalized 区块根。）'],
      trap: '把 8545 开到公网“方便调试”；或者只看执行层 <code>eth_syncing</code>、把“进程起来了”当成“节点可用”。', ref: ['m04-6', 'm04-2'] },
    { sub: '节点基础', q: '节点池要监控哪些指标？怎么发现“节点没挂，但返回的数据是旧的或错的”？', lv: '初', type: '八股',
      pts: ['资源：CPU、内存、磁盘使用率和增长速度、磁盘 IO 延迟（await）、网络带宽、文件句柄。', '同步：相对参考高度的落后块数、块处理耗时、共识层同步状态、对等节点数（peers）、finalized 是否前进。', '服务：按方法的请求量、错误率、P99，RPC 端口是否可达。', '数据正确性：同一高度的区块哈希和其他客户端、外部来源比对；对固定的历史查询（某地址在某块的余额）定期做金丝雀校验。这类检查最能发现“活着但错了”。', '告警分级：落后超阈值先自动摘流量再通知；按增长速度预测磁盘几天内写满并提前告警；哈希不一致直接最高级别。'],
      fu: ['磁盘还剩 20%，按什么判断今晚要不要处理？（按增长速度算剩余天数，再看裁剪或扩容要多久。）'],
      trap: '只监控进程存活和 CPU，把“端口通”当健康检查。节点落后或在分叉链上时，这些指标全是绿的。', ref: ['m04-6', 'm04-15'] },
    { sub: 'JSON-RPC 基础', q: '<code>latest</code>、<code>safe</code>、<code>finalized</code> 三个区块标签有什么区别？RPC 平台的缓存和下游业务应该怎么用它们？', lv: '初', type: '八股',
      pts: ['latest：节点看到的最新块，可能被重组（reorg）替换，主网多为 1–2 块的浅重组。', 'safe：共识层认为正常网络下不会被重组的块（基于 justified 检查点），一般比 latest 落后几十个块。', 'finalized：已最终确定，要回滚需要至少 1/3 质押被罚没；正常约 2 个 epoch，即 64 个 slot × 12 秒 ≈ 12.8 分钟。', '缓存：finalized 之前的数据按区块号长缓存；latest 只缓存 1–2 秒；按哈希查交易和回执也要看所在块够不够深。', '下游：充值入账、对账用 finalized 或足够确认数；页面展示可以用 latest。L2 的 safe / finalized 语义不同，要单独看。'],
      fu: ['finalized 好几分钟不前进，可能是什么原因？对 RPC 平台有什么影响？', '<code>pending</code> 标签的请求能缓存吗？'],
      trap: '把 latest 的结果长时间缓存，或者让入账逻辑直接读 latest。', ref: ['m01-5', 'm04-3', 'm04-9'] },
    { sub: 'JSON-RPC 基础', q: '客户发来一个 JSON-RPC 批量请求（数组），里面 20 条，其中 1 条参数错误、1 条是没有 id 的通知。网关应该返回什么？批量请求还要注意什么？', lv: '初', type: '八股',
      pts: ['按 JSON-RPC 2.0 规范，批量的返回是一个数组，每个有 id 的子请求对应一个响应对象，各自带 <code>result</code> 或 <code>error</code>；一条失败不影响其他条。这里应返回 19 个对象，参数错误那条是 -32602。', '返回数组的顺序可以和请求不同，客户端按 id 对应；网关把子请求并发发给不同上游再组装时，更不能假设顺序。', '没有 id 的是通知（notification），服务端不回复；整个批量都是通知时什么都不返回。空数组是非法请求，返回一个 -32600 错误。', '平台侧：批量要逐条计量、限制条数；拆给不同上游时设总超时，一部分超时就给那几条返回错误，而不是整个批量失败。', '哪些方法不允许放进批量（如订阅、重型 trace）要写进文档，并在网关上明确拒绝。'],
      fu: ['批量里有一条 <code>eth_sendRawTransaction</code> 超时，其余都成功，你怎么返回？客户该怎么处理？'],
      trap: '整个批量只要有一条出错就返回 HTTP 500，或者假设返回顺序和请求顺序一致。前者让客户把成功的也重试一遍。', ref: ['m01-5', 'm04-9'] },
    { sub: 'JSON-RPC 基础', q: '用 Go 写网关、把请求转发到上游节点时，HTTP 客户端要怎么配？超时、连接池、请求取消各有什么坑？', lv: '初', type: '八股',
      pts: ['不要直接用零值的 <code>http.Client{}</code>：它没有总超时，上游卡住时 goroutine 和连接会一直挂着。每次请求用 <code>context.WithTimeout</code>，按方法设不同超时（链头读短，trace 长）。', '连接池：默认 Transport 的 <code>MaxIdleConnsPerHost</code> 是 2，高并发打同一个上游会不停新建连接，TLS 握手和 TIME_WAIT 堆积。按上游调大空闲连接数和最大连接数，全程复用同一个 Transport。', '响应体要读完并 Close，否则连接不能复用；同时限制响应体大小，防止一个超大的 <code>eth_getLogs</code> 结果吃光内存。', '把客户请求的 <code>r.Context()</code> 一路传给上游：客户断开或网关超时，上游请求也一起取消，避免“客户已放弃、节点还在算”。', '每个上游设并发上限（信号量），一个慢上游占不满所有 goroutine；配合熔断。'],
      fu: ['上游返回了一个 200 MB 的结果，网关会怎样？你怎么处理？'],
      trap: '只设一个全局超时、所有方法共用；或者设了 <code>http.Client.Timeout</code> 却不把客户的取消传给上游。', ref: ['m01-6', 'm04-9'] },
    { sub: 'JSON-RPC 基础', q: '同一个方法，A 上游返回结果、B 上游返回错误。写一个函数：根据 HTTP 状态码和 JSON-RPC 错误，判断应该“换上游重试”“直接返回给调用方”还是“视为成功”。发交易超时怎么办？', lv: '中', type: '手写代码',
      pts: ['换上游重试：网络错误、超时、HTTP 5xx 和 429，以及“这台节点没有数据”的错误（如 <code>header not found</code>、<code>missing trie node</code>）。', '直接返回、不重试：<code>execution reverted</code>、<code>insufficient funds</code>、参数错误（-32602）。结果是确定的，换哪个上游都一样，重试只会放大流量。', '视为成功：广播返回 <code>already known</code>。同一笔字节重复广播时收到 <code>nonce too low</code>，可能是它已上链，要按哈希查回执确认，不能当失败。', '发交易超时不等于失败：上游可能已经广播了。交易哈希由签名后的字节算出，拿哈希查交易和回执；绝不能用新 nonce 重签一笔。', '重试要有预算：总超时、最多换 2 个上游、指数退避；读请求自动重试，写请求只做“同一笔字节”的重复广播。'],
      fu: ['为什么用 Nginx 轮询多个节点不算高可用？', '<code>missing trie node</code> 一般什么时候出现？（全节点被问了已裁剪的历史状态，应转到归档池。）'],
      trap: '所有失败一律重试，或者发交易超时就让用户重新提交。后者可能重复打款。', ref: ['m04-9', 'm04-8'] },
    { sub: '路由与缓存', q: 'RPC 平台要同时支持最新状态读、任意历史块的 <code>eth_call</code>、<code>debug_traceTransaction</code> 和全历史 <code>eth_getLogs</code>。节点怎么选型、网关怎么分池路由？', lv: '中', type: '八股',
      pts: ['全节点只保留近期状态（Geth 约最近 128 个块），问更早的状态会报缺数据（如 <code>missing trie node</code>）；任意历史状态要归档节点。', '归档存储差异大：Geth 传统哈希模式归档可超过 20 TB，Geth 路径模式归档和 Erigon、Reth 约 2–4 TB 量级（截至 2026 年公开资料，以客户端文档为准）。选型同时看 trace 支持和同步时间。', '分池：latest 池（全节点、多副本、低延迟）、archive 池（少量归档节点）、trace 池（单独限流，重请求不挤占 latest）；网关按方法和区块号分类路由。', '全历史 <code>eth_getLogs</code> 直接打节点很慢：限制区块范围和返回条数，或者把日志导入自建索引对外提供。', '每个池至少两种客户端：防单一客户端 bug，还能交叉比对结果。'],
      fu: ['一个 <code>eth_call</code> 指定了 <code>safe</code> 标签，该路由到哪个池？', '按区块号读，块号比某个上游当前高度还高，会返回什么？网关怎么避免？'],
      trap: '所有节点都跑归档“以防万一”。成本高几倍、同步慢，而大部分流量只读链头附近。', ref: ['m04-6', 'm01-5', 'm04-10'] },
    { sub: '路由与缓存', q: '网关缓存了某个区块号的 <code>eth_getBlockByNumber</code> 结果，链上随后发生 2 块重组。哪些缓存要作废？你怎么在代码里发现和判断？', lv: '中', type: '场景排障',
      pts: ['先界定范围：重组替换了最后两个高度。按这两个区块号缓存的块、交易列表、按区块号的 <code>eth_getLogs</code> 和 <code>eth_getBlockReceipts</code>，以及这两个块里交易的回执（按交易哈希缓存的也算）都可能变。按块哈希缓存的块数据本身没错，但它已不在规范链上。', '发现：健康检查器追链头时记下每个高度的哈希；新块的 <code>parentHash</code> 和记录的上一高度哈希对不上，就是重组，往回找到哈希一致的共同祖先，祖先之后的高度全部失效。', '作废：链头附近的缓存条目记下它对应的区块哈希，读缓存时和“高度 → 规范哈希”表比对，一致才算命中；或者重组时按高度范围批量删除。', '根本办法是不长缓存浅块：只有深于链头 − 64 或已 finalized 的数据才长缓存，链头附近 TTL 1–2 秒，重组的影响窗口最多几秒。', '监控：重组次数和深度、因重组作废的缓存条数。'],
      fu: ['交易被重组后重新打包进另一个块，回执里哪些字段会变？（blockHash、blockNumber、transactionIndex、日志位置，状态变化时连 status 和 gasUsed 都会变。）', '多个网关实例各有本地缓存，怎么让它们同时作废？'],
      trap: '认为“按区块号查到的数据永远不变，可以永久缓存”。链头附近的区块号对应的块会被替换。', ref: ['m04-9', 'm01-8'] },
    { sub: '路由与缓存', q: '设计一个以太坊 RPC 网关：背后有自建节点和两家服务商。请讲路由、缓存、限流、健康检查和一致性怎么做。', lv: '高', type: '系统设计',
      pts: ['架构：至少 2 个网关实例跨可用区。请求依次经过鉴权限流 → 方法分类（写、按哈希读、按区块号读、latest 读、重型）→ 缓存 → 路由 → 熔断重试 → 上游。缓存、限流计数和粘滞表放 Redis，API Key 和用量放 PostgreSQL；Redis 挂了退化成本地缓存和本地限流，服务不中断。', '健康检查与路由：健康检查器独立运行，每 2 秒探测各上游的 <code>eth_blockNumber</code>；参考高度取“至少 2 个上游都达到的最高高度”，按落后块数、错误率、延迟算健康分，落后超过 3 块不接 latest 请求。每个上游一个熔断器（闭合、断开、半开），设最少请求数防止低流量误判。debug 和 trace 只走有能力的上游；全部熔断时兜底选落后最少的并告警。', '一致性：只有不会变的数据才长缓存。按区块号读要等区块 ≤ 链头 − 64 才长缓存；交易和回执按哈希读也要看所在块够不够深；latest 只缓存 1–2 秒；错误和 null 永不缓存。发交易后按 txHash 把后续回执查询粘到同一上游，避免“交易消失”。后台定期比对各上游同一高度的区块哈希，不一致的上游结果不写长缓存。', '限流与写请求：按 API Key 用令牌桶，按计算单位计量（<code>eth_getLogs</code> 可能比 <code>eth_blockNumber</code> 贵几十倍），批量请求逐条计量。admin 类方法一律拒绝，debug 类只对授权 Key 开放。写请求先发写优先上游再异步广播；业务错误不重试。', '监控与验收：每个上游的落后块数、错误率、P99、熔断事件；缓存命中率；各 Key 用量和 429 数；一致性不匹配计数。算一算（示例）：月可用性目标 99.95%，30 天最多不可用 43,200 × 0.0005 = 21.6 分钟，所以要做故障注入演练：停掉自建节点、给服务商加延迟、重启 Redis。'],
      fu: ['某个上游返回了错误的、过高的区块高度，如果参考高度直接取最大值会怎样？', '应用先从 A 上游拿到块 N，下一次从 B 拿到 N − 2，怎么避免这种“链头倒退”？'],
      trap: '只追求缓存命中率，把链头附近的区块、回执和 null 都长时间缓存。重组之后网关会持续返回错误数据，所有调用方都受影响。', ref: ['m04-8', 'm04-9'] },
    { sub: '路由与缓存', q: '客户通过你们的网关用 <code>eth_subscribe</code> 订阅 newHeads 和 logs。上游断线或发生重组时会怎样？网关怎么做才能不丢、不重、不错？', lv: '高', type: '八股',
      pts: ['订阅绑在一条上游连接上，上游断了订阅就没了。网关维护“客户订阅 → 上游订阅”的映射，上游断线后在别的健康上游重订阅，对客户保持同一个订阅 ID。', '重组时，logs 订阅会把被移除区块里的日志再推一遍，带 <code>removed: true</code>；newHeads 会推新链的块，同一高度可能出现两次。客户端要按区块哈希处理，不能只看高度。', '换上游会漏块：新上游可能落后或领先。网关记住最后推给客户的块号和哈希，重订阅后用 newHeads 的 <code>parentHash</code> 检查衔接，缺的块用 <code>eth_getBlockByNumber</code> / <code>eth_getLogs</code> 补推。', '资源：每个连接有界发送缓冲，慢客户端断开而不是拖住网关；限制每个 Key 的连接数和订阅数；按推送量计费。', '给业务的建议：订阅只做低延迟通知；要求不丢的业务（如入账）以按区块号轮询加确认数为准，订阅只用来加速。'],
      fu: ['网关重启时上万条 WebSocket 连接同时重连怎么办？', '多个客户订阅相同的过滤条件，合并成一个上游订阅有什么好处和风险？'],
      trap: '认为订阅“推过来的就是对的”，不处理 <code>removed</code> 和断线重订阅，客户的索引里出现被重组掉的“幽灵事件”。', ref: ['m04-9', 'm01-5', 'm01-8'] },
    { sub: '多租户与计费', q: '周一上午，主网池的 <code>eth_call</code> P99 从约 100 毫秒涨到 4 秒，CPU 和磁盘 IO 打满。查下来是一个客户用批量请求一次发 1,000 个 <code>eth_getLogs</code>。你怎么止血？网关上加哪三道限制，才能让其他客户不受影响？', lv: '高', type: '场景排障',
      pts: ['先确认：按 Key 和方法拆流量，看 CU 占比突然上升的是不是这个客户、这个方法，排除节点自身问题（落后、磁盘故障）。', '止血：对这个 Key 临时降额，或只限它的重方法；把重方法挪到独立池。不要整池扩容了事：新节点要先同步，而且同样会被拖慢。', '第一道：批量条数上限，并且批量逐条计 CU，1,000 条 getLogs 按 1,000 条的成本扣，超过桶容量直接拒绝。', '第二道：<code>eth_getLogs</code> 的区块范围和返回条数上限，超限返回明确错误，让客户分页或改用索引服务。', '第三道：按 Key 的并发上限，加上按方法分池（getLogs、trace 不进 latest 池）；大客户用专用节点。网关超时后取消上游请求，避免客户已放弃、节点还在算。复盘时把每个 Key 的 CU/s、每个池按方法的 P99 和重方法排队长度写进告警。'],
      fu: ['按请求数限流和按 CU 限流，各自会被怎么绕过？', '网关已经超时返回了，节点还在执行 trace，怎么办？'],
      trap: '第一反应是扩容。重请求会把新节点一起拖慢，根因是缺少隔离和计量。', ref: ['m04-9', 'm04-6'] },
    { sub: '多租户与计费', q: '平台按计算单位（CU）给客户计费，还支持“开一个专属节点”的自助下单。用量数据从哪来、怎么保证不多扣也不少扣？开通流程中途失败怎么恢复？', lv: '中', type: '系统设计',
      pts: ['计量：网关在请求完成时为每条请求（批量里的每一条都算）产生一条用量记录：Key、方法、CU、状态、时间。按 Key 和分钟在本地聚合后批量写入消息队列（Kafka、NATS），不要每个请求同步写数据库。', '不多扣不少扣：每个聚合批次带唯一 ID（网关实例 + 时间窗 + 序号），消费方按 ID 幂等入库；队列至少一次投递，重复的批次被唯一键挡掉。每天用网关访问日志抽样和账单汇总对账。', '计费规则要写清并带版本：例如上游 5xx 不收费、客户参数错误照收；规则改了，历史账单仍能按当时的版本解释。', '开通专属节点是长流程：下单 → 分配机器 → 拉快照 → 同步 → 健康检查 → 接入网关。做成持久化状态机，每一步以订单号为键幂等、可重试，失败停在那一步，自动或人工从该步继续；计费从“接入网关成功”开始。', '指标：开通时长 P50 / P95、各步骤失败率、计量记录积压和对账差异。'],
      fu: ['网关实例崩溃，内存里还没发出去的一分钟用量丢了，怎么办？业务上能接受吗？', '客户投诉账单比他自己统计的请求数多一倍，你先查什么？（批量里的每条和重试是否都算进去、CU 和请求数的差别。）'],
      trap: '每个请求同步写一行数据库做计费，高峰时把数据库打挂；或者开通失败后整单重来，重复分配机器、重复扣费。', ref: ['m01-8', 'm04-9'] },
    { sub: '同步与排障', q: '扩容时新加了 6 个从快照启动的以太坊节点，同一客户端版本。接流量 2 小时后，其中 4 个的落后从 2 块涨到 200 块，另外 2 个正常。你怎么查？哪些数据能证明是网络、磁盘还是负载？', lv: '中', type: '场景排障',
      pts: ['先摘流量：把落后节点移出 latest 池（readiness 失败），别让用户读到旧数据；再查原因。', '先对比好坏两组，而不是盯着一台看：版本相同，差别只在环境。列出机型、卷类型、内核和文件系统参数、网络出口、对等节点数、宿主机负载。“4 坏 2 好”常见于机型或卷类型不同：网络盘 IOPS 不够、突发额度耗尽，或几台节点挤在同一台宿主机上抢盘。', '看是不是“收得晚”：坏节点收到新块的时间晚多少（客户端日志、共识层 gossip 延迟），对等节点数是否偏少，P2P 端口入站是否被防火墙或 NAT 挡住。共识层是否同步看 Beacon API <code>/eth/v1/node/syncing</code>，共识层落后会拖住执行层。块到得晚，问题在网络。', '看是不是“执行不动”：块按时到了，但块处理耗时远高于好节点，<code>iostat -x</code> 的 await 和利用率高，问题在磁盘或 CPU。再看负载：新节点一接流量就被重请求（trace、大范围 getLogs）打满 CPU 和 IO，对比摘流量后能不能追上。', '一次只改一个变量做交叉验证：在坏机器上用 <code>fio</code> 跑和好机器相同的基准；或者把好节点的一份快照放到坏机器上启动。', '修复：统一机型和本地 NVMe；追平链头后再接流量；重方法走独立池；把“落后块数”“块处理耗时”、上线前的磁盘基准测试和入站端口检查写进扩容验收和 runbook。'],
      fu: ['为什么“2 个正常、4 个不正常”是重要线索？', '云盘突发额度耗尽是什么现象？（前几个小时正常，之后 IOPS 掉到基线。）', '对等节点数正常，但全在同一个云厂商里，有什么风险？'],
      trap: '直接重启或重新同步。问题在磁盘、网络或负载时，重同步更慢，下次扩容还会重现。', ref: ['m04-6', 'm04-14'] },
    { sub: '同步与排障', q: '一致性巡检告警：同一高度上，你们 Geth 池返回的区块哈希和 Nethermind 池、两家服务商都不一样，Geth 池还在继续出新块。你怎么处理？', lv: '高', type: '场景排障',
      pts: ['先判断谁在少数派：和多个独立来源（其他客户端、服务商、区块浏览器）比哈希。不能按“我们的 Geth 节点多”来投票。', '止血：立刻把分叉的池摘出所有路由，通知网关组作废这段高度之后的缓存，暂停从这个池广播交易；交易所场景还要通知钱包团队暂停受影响链的充提。', '定位：查分叉高度的那个块、客户端版本和发布说明；客户端 bug 常只影响特定版本。2020 年 11 月 11 日 Infura 的部分组件锁在旧版 Geth 上，碰到一个已被悄悄修复的共识 bug，跟着少数链走了约 30 个块，多家交易所暂停 ETH 提币。', '恢复：升级到修复版本，必要时回滚数据库或从快照重同步；确认回到多数链再接流量；通知客户这段时间返回的数据可能是错的。', '预防：池内混用至少两种客户端；持续比对各池同高度哈希；客户端升级先灰度、再推广，不长期停在旧版本。'],
      fu: ['如果出 bug 的是占多数的客户端（例如超过 2/3 的验证者在用），会发生什么？', '2024 年 1 月 Nethermind 1.23–1.25 版把合法区块判成无效，对 RPC 服务商和验证者分别有什么影响？'],
      trap: '把“我们大部分节点都返回这个哈希”当成正确。节点数多不代表在规范链上，要和独立来源比。', ref: ['m04-6', 'm04-3', 'm04-2'] },
    { sub: '升级与容量', q: '某条 EVM 链 48 小时后硬分叉，你负责 300 台节点。写出前一天、当天和之后 24 小时的步骤，以及升级失败时怎么回退。', lv: '高', type: '系统设计',
      pts: ['提前：读发布说明，确认分叉高度或时间和要求的最低版本；确认新版本在测试网跑过分叉；在灰度机上用新版本跟主网，看块处理耗时和错误率；分叉前给每条池打一份快照。', '前一天：按池分批滚动升级，每批先摘流量、升级、等追平再接回，一次不超过池容量的一小部分；必须在分叉前全部完成，没升级的节点到分叉点后会停在旧链或拒绝新块。', '当天：冻结其他变更，值班在线；分叉前后盯落后块数、和外部来源的哈希比对、客户端错误日志、finalized 是否前进。交易所场景和钱包团队约好窗口，暂停受影响币种的充提，稳定后再恢复。', '回退：分叉激活后不能简单“装回旧版本”，旧版本不认新规则。能用的路线是客户端发布的修复版本、切到另一种客户端实现，或者从分叉前的快照恢复再用新版本同步。所以平时就要准备第二种客户端。', '之后 24 小时：观察 finality、对等节点数和错误率；统计每批升级耗时和问题，更新 runbook。'],
      fu: ['分叉后发现有 10 台节点停在旧链上，怎么处理？', '分叉前 6 小时客户端团队发了紧急修复版本，你怎么调整计划？'],
      trap: '计划“出问题就回滚到旧版本”。分叉激活后旧版本跟不上主网，回退只能靠修复版本、另一种客户端或快照。', ref: ['m04-6', 'm04-2'] },
    { sub: '升级与容量', q: '设计一个支持 30 多条链的节点平台：新链怎么定节点规格，新节点从申请到接流量尽量快，快照怎么证明能用，客户端升级可灰度，每条链的成本算得清。', lv: '高', type: '系统设计',
      pts: ['定规格：先读官方运营文档和社区节点的实际数据（推荐硬件、当前数据量、日增长），再在测试机上同步一遍拿到自己的数字。磁盘 = 当前数据量 + 日增长 × 规划周期，再留 30% 余量。算一算（示例）：当前 1.2 TB、日增 8 GB，按 12 个月规划 1.2 + 0.008 × 365 ≈ 4.12 TB，留余量约 5.4 TB。带宽算上 P2P 和 RPC 出流量，云上出流量按量计费。链之间差异很大：Agave 文档建议 Solana RPC 节点 512 GB 以上内存，以太坊全节点 32 GB 左右即可。', '快照工厂：每条链留一两台“快照源”节点，定时停写或用文件系统快照打包数据目录，上传对象存储，带链名、客户端版本、高度、区块哈希等元数据。频率由“新节点多久内可用”倒推：例如要求恢复后 2 小时内追平、追块速度约为出块速度的 10 倍，快照最多可以落后 20 小时，再扣掉下载和解压时间。每份快照要在临时机器上真正启动、追到链头并比对哈希，才标记可用。', '声明式编排：每条链一份规格（客户端组合、版本、磁盘、要进哪些池），由控制面（Kubernetes Operator 或 Ansible + 清单）生成部署；新节点从最近的快照启动，同步完成并通过哈希比对后，才自动挂到网关。', '灰度升级：先升一台，网关导少量流量，同时影子比对（同一请求发给新旧版本、比对结果）；结果一致、块处理耗时不退化，再按池分批升级。硬分叉有截止时间，先在测试网演练。', '容量与成本：按链、按池统计 QPS、P99 和机器成本，算出每百万请求成本；扩容看 CPU、IO 和落后块数。运维上每条链一份 runbook（同步失败、磁盘满、分叉）和告警分级，定期演练快照恢复并记录耗时。'],
      fu: ['快照本身被污染（来自分叉链或损坏的数据库）怎么防？', '快照放在对象存储里，跨区域下载要多久？要不要每个区域放一份？', '一条小链的客户端只有一种实现，怎么做一致性比对？'],
      trap: '按官方“最低配置”直接上生产；快照只校验文件完整性、从没真正用它启动过；每条链手工部署、靠“老师傅”记步骤，新节点从创世同步，扩容要好几天。', ref: ['m04-6', 'm04-12', 'm04-15', 'm04-8'] },
    { sub: '平台化与多链', q: '在 Kubernetes 上跑区块链节点要注意什么？什么时候该选裸金属？', lv: '中', type: '八股',
      pts: ['用 StatefulSet + 本地 NVMe 的 PersistentVolume；一个 Pod 放执行和共识两个容器，共享 JWT Secret。节点数据有状态、同步耗时长，不能像无状态服务一样随意漂移。', '探针：readiness 按“已同步且落后不超过 N 块”判断，没追上不接流量；liveness 要宽松，同步慢不等于进程死了，否则会被反复重启。', '发布：一次只滚一个，配 PodDisruptionBudget；优雅退出时间给足（例如 300 秒），让数据库刷盘，否则可能损坏。', '网络与存储：P2P 端口要能入站（hostNetwork 或 NodePort），否则对等节点少、同步慢；磁盘按增长速度预留 30% 以上。', '裸金属：规模大、对 IO 和带宽敏感、成本压力大时更划算（Helius 的 JD 写明其服务主要跑在裸金属上）；代价是要自己管 PXE 装机、IPMI、RAID 和硬件故障。'],
      fu: ['liveness 探针配成“<code>eth_syncing</code> 返回 false”会出什么事？', '节点容器被 OOM 杀掉后数据库损坏，怎么让恢复更快？'],
      trap: '用 Deployment + 网络盘跑节点，或把 liveness 绑在同步状态上：节点一落后就被重启，越重启越落后。', ref: ['m04-6', 'm04-12'] },
    { sub: '平台化与多链', q: '节点池里除了以太坊，还有 Solana，以及交易所充提要用的 BTC、LTC、DOGE 这类 UTXO 链。它们的节点运维和以太坊主要有哪些不同？升级时要和谁配合？', lv: '中', type: '八股',
      pts: ['Solana 硬件：Agave 文档建议 RPC 节点 512 GB 以上内存（开启全部账户索引时）、16 核 32 线程以上，账户和账本分开放在 NVMe 上；以太坊全节点 32 GB 内存左右就够。', 'Solana 重方法与历史：<code>getProgramAccounts</code>、<code>getTokenAccountsByOwner</code> 依赖账户索引（<code>--account-index</code>），不开索引极慢，开了就吃内存，要按方法限流或分池；RPC 节点通常只保留近期账本，完整历史常放在外部存储（如 Bigtable）。客户端版本更新频繁，集群有推荐版本，落后太多会出问题；发交易没有公共交易池，直接转给 leader。', 'UTXO 链客户端多是 Bitcoin Core 或它的分支（Litecoin Core、Dogecoin Core），配置相似，但各分支跟进上游的速度不同，版本和安全补丁要逐条链跟。', 'UTXO 数据与索引：要按交易哈希查任意历史交易，需要开 <code>txindex</code>；开了裁剪（prune）就不能再开 <code>txindex</code>，老区块也查不到，补扫历史充值前先确认节点配置。节点自带的钱包功能关闭或不放资金，RPC 只监听内网，不用默认凭据。', '升级配合：交易所场景升级或硬分叉前和钱包团队约好窗口，暂停对应币种的充提；升级后检查高度、对等节点数和最近区块哈希再恢复。L2 节点（Arbitrum、Optimism）依赖 L1 的执行层和信标节点，L1 出问题时 L2 也会受影响。'],
      fu: ['客户说 <code>getProgramAccounts</code> 经常超时，你会给什么建议？', '某条小币种链的节点对等节点全断了，进程还在，充值会怎样？你怎么发现？'],
      trap: '用以太坊节点的经验估算 Solana 节点的配置，机器一上线就内存不够；或者以为 UTXO 节点默认就能按哈希查任意交易，开了 prune 之后才发现没法补扫历史充值。', ref: ['m06-6', 'm06-8', 'm04-6', 'm01-10'] },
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
    { t: '手写：节点一致性巡检工具（落后、分叉、不可达）', time: '45 分钟',
      prompt: '<p>你管着一池以太坊节点，另有 3 个外部参考来源（两家服务商和一个区块浏览器 API）。用 Go 实现 <code>Check(ctx, cfg, nodes, refs)</code>，给每个节点一个状态：</p><ul><li>参考高度只看外部来源：至少 <code>Quorum</code> 个来源都达到的最高高度。不用自家节点投票。</li><li>在 <code>参考高度 − Depth</code> 处比区块哈希，避开链头的正常分叉；参考哈希要至少 <code>Quorum</code> 个外部来源一致。</li><li>状态：哈希不一致为 forked（优先级最高）；落后超过 <code>MaxLag</code> 为 lagging；超时或报错为 unreachable；外部来源不够时为 unknown，不下结论。</li><li>所有调用并发、单独超时，一个卡住的节点不能拖住整轮巡检。</li><li>验收：参考来源高度 100、101、100，98 号块哈希都是 0xaa；节点 geth-1 在 98 号块返回 0xbb，neth-1 返回 0xaa，geth-2 高度 80，geth-3 报错，geth-4 卡住。结果依次是 forked、ok、lagging（落后 20）、unreachable、unreachable。</li></ul>',
      ans: () => `<p>思路：先用外部来源定“真相”（参考高度和参考哈希），再逐个判断节点。分叉比落后严重：落后只是旧，分叉是错，所以先判分叉。来源不够时宁可报 unknown，也不能把自家节点当真相。</p>${code('go', `
package check

import (
	"context"
	"sort"
	"sync"
	"time"
)

// 节点和外部参考来源都实现这个接口（生产里是 eth_blockNumber 和 eth_getBlockByNumber）
type Source interface {
	Name() string
	Head(ctx context.Context) (uint64, error)
	HashAt(ctx context.Context, n uint64) (string, error)
}

type Status string

const (
	OK          Status = "ok"
	Lagging     Status = "lagging"     // 落后太多：摘流量
	Forked      Status = "forked"      // 同一高度哈希和参考来源不一致：最高级告警
	Unreachable Status = "unreachable" // 超时或报错
	Unknown     Status = "unknown"     // 参考来源不够，无法判断
)

type Result struct {
	Name   string
	Head   uint64
	Lag    uint64
	Status Status
}

type Config struct {
	Timeout time.Duration // 每次调用的超时
	MaxLag  uint64        // 落后超过它算 Lagging
	Depth   uint64        // 在 ref-Depth 高度比哈希，避开链头的正常分叉
	Quorum  int           // 参考哈希至少要几个外部来源一致
}

type probe struct {
	head uint64
	err  error
}

// 并发取所有来源的高度，每个调用单独超时，一个慢节点拖不住整轮巡检
func heads(ctx context.Context, cfg Config, srcs []Source) []probe {
	out := make([]probe, len(srcs))
	var wg sync.WaitGroup
	for i, s := range srcs {
		wg.Add(1)
		go func() {
			defer wg.Done()
			c, cancel := context.WithTimeout(ctx, cfg.Timeout)
			defer cancel()
			h, err := s.Head(c)
			out[i] = probe{h, err}
		}()
	}
	wg.Wait()
	return out
}

func hashAt(ctx context.Context, cfg Config, s Source, n uint64) (string, error) {
	c, cancel := context.WithTimeout(ctx, cfg.Timeout)
	defer cancel()
	return s.HashAt(c, n)
}

// Check：参考高度只看外部来源（法定数），参考哈希要 Quorum 个外部来源一致。
// 不用自家节点投票：自家节点再多，也可能一起跑在同一个有 bug 的客户端上。
func Check(ctx context.Context, cfg Config, nodes, refs []Source) []Result {
	rp := heads(ctx, cfg, refs)
	var hs []uint64
	for _, p := range rp {
		if p.err == nil {
			hs = append(hs, p.head)
		}
	}
	sort.Slice(hs, func(i, j int) bool { return hs[i] > hs[j] })
	var ref uint64
	haveRef := len(hs) >= cfg.Quorum && cfg.Quorum > 0
	if haveRef {
		ref = hs[cfg.Quorum-1]
	}

	// 在 ref-Depth 高度取外部来源的哈希，统计票数
	var at uint64
	canon := ""
	if haveRef && ref > cfg.Depth {
		at = ref - cfg.Depth
		votes := map[string]int{}
		for _, r := range refs {
			if h, err := hashAt(ctx, cfg, r, at); err == nil {
				votes[h]++
			}
		}
		for h, v := range votes {
			if v >= cfg.Quorum {
				canon = h
			}
		}
	}

	np := heads(ctx, cfg, nodes)
	res := make([]Result, len(nodes))
	for i, n := range nodes {
		r := Result{Name: n.Name(), Head: np[i].head}
		switch {
		case np[i].err != nil:
			r.Status = Unreachable
		case !haveRef:
			r.Status = Unknown
		default:
			r.Lag = ref - min(ref, r.Head)
			r.Status = OK
			if canon != "" && r.Head >= at {
				h, err := hashAt(ctx, cfg, n, at)
				if err != nil {
					r.Status = Unreachable
				} else if h != canon {
					r.Status = Forked // 优先级高于落后：先报分叉
				}
			}
			if r.Status == OK && r.Lag > cfg.MaxLag {
				r.Status = Lagging
			}
		}
		res[i] = r
	}
	return res
}
`)}<p>这段代码和验收用例（再加一组“外部来源只有 1 个时返回 unknown”）在本机用 <code>go test</code> 跑过并通过。</p><p>上生产还要补：</p><ul><li>巡检结果写成指标（每个节点的落后块数、分叉标记），由告警系统判断，而不是巡检脚本自己发消息。</li><li>forked 和 lagging 自动联动摘流量：调用网关或改 readiness，但要有保护，防止参考来源出错时把整池摘空（例如一次最多摘 30%）。</li><li>只比区块哈希发现不了“块对但状态错”的问题；可以加一组固定的 <code>eth_getBalance</code> / <code>eth_call</code> 金丝雀查询，比对结果。</li><li>Quorum 应大于外部来源数的一半，否则可能出现两个哈希都达到法定数的情况。</li></ul>`,
      rubric: ['正确性：参考高度和参考哈希只来自外部来源，用法定数；在链头以下若干块比哈希。', '状态判断：分叉优先于落后；来源不够时报 unknown 而不是 ok。', '并发与超时：每个调用单独超时，慢节点不拖住整轮。', '测试：覆盖分叉、落后、报错、卡住、来源不足。', '能说出联动摘流量的保护、金丝雀查询和法定数的取值。'] },
  ],
  proj: {
    best: [
      ['多上游 JSON-RPC 网关（Go）：方法分类路由、参考高度与健康检查、熔断、错误重试分类、WebSocket 重订阅，附压测报告和重组测试（用本地链制造重组，验证缓存作废、<code>removed</code> 事件和补块）', '你能把不可靠的节点组合成可靠的服务，用数字说明延迟、命中率和故障切换时间，并能证明网关不会返回被重组掉的数据', ['m04-8', 'm04-9', 'm01-8']],
      ['多租户计量与限流：按 CU 的令牌桶、并发上限、用量事件幂等入库和每日对账脚本', '你懂平台的生意怎么算，能防住“一个客户拖垮整池”和“账单算错”', ['m04-9', 'm01-8']],
      ['以太坊节点 IaC 仓库：Helm 或 Ansible 部署执行层 + 共识层，readiness 按同步状态，附从快照恢复的步骤和实测耗时', '你真的跑过节点，知道磁盘、同步、升级和恢复的坑', ['m04-6', 'm04-15']],
      ['一致性巡检工具：比对自家节点和多个外部来源在同一高度的区块哈希，输出落后和分叉，并接进 Prometheus', '你理解“节点活着但数据错了”这类最危险的故障，懂客户端多样性', ['m04-6', 'm04-2']],
      ['一份硬分叉升级 runbook 和演练记录：灰度、分批、监控项、回退路线，在测试网实际跑一遍', '你懂升级纪律，知道分叉后不能简单回滚', ['m04-6', 'm09-10']],
    ],
    resume: '<ul><li>用 Go 重写多上游 RPC 网关：按方法分 latest / archive / trace 三个池，参考高度按法定数计算并加同高度哈希比对；latest 读 P99 从约 180 毫秒降到约 60 毫秒，因单个上游故障导致的客户可见错误从每月 6 次降到 1 次。</li><li>引入按 CU 的多租户限流、批量逐条计量和 <code>eth_getLogs</code> 范围限制，消除了“单个客户拖慢整池”类事故；用量事件按批次 ID 幂等入库，每日对账差异低于 0.1%。</li><li>负责 12 条链、约 80 个节点的运维：建设快照流水线，每 6 小时为主要链生成快照并启动校验，新节点从申请到接流量从约 2 天缩短到约 3 小时。</li><li>引入执行层双客户端和同高度哈希巡检，一次客户端 bug 引起的分叉在 3 分钟内被发现并自动摘流量；全年完成 9 次硬分叉升级，无客户可见中断。</li></ul><p>以上数字是写法示范，按你投的方向挑两三条，换成你自己能被追问细节的真实数据，并写清测量口径（测量位置、方法范围、负载、是否含缓存命中）。</p>',
    avoid: [
      '写“熟悉 JSON-RPC”，却说不清批量请求的返回规则和哪些错误该重试。',
      '网关作品只有 Nginx 轮询配置，没有健康检查、方法路由和重组处理。',
      '只写平均延迟，不按方法拆，也不说缓存命中的请求有没有算进去；或者把服务商承诺的 SLA 当成自己做出来的可用性数字。',
      '只列“熟悉 K8s、Terraform、Prometheus”，没有链数、节点数、机器数这类规模数字；写“运维过以太坊节点”，却说不清执行层和共识层怎么通信。',
      '把“重启解决”写成事故处理经验，没有根因和改进。',
      '在仓库、截图或博客里暴露真实的 RPC Key、JWT 密钥、RPC 凭据或节点公网地址。',
    ]
  },
  mock: { scene: '技术深挖 + 排障 · 60 分钟 · RPC 平台 / 节点平台组', turns: [
    ['面', '我们的以太坊上游有自建 Geth、自建 Reth 和两家服务商。一个 latest 请求进来，你怎么决定发给谁？'],
    ['差', '轮询就行，或者哪个返回最快用哪个。', '没有“健康”和“高度”的概念：最快的上游可能落后好几个块，或者在分叉链上。也没区分方法，trace 请求可能被发到不支持的上游。'],
    ['好', '选路只读健康检查器的快照：它每 2 秒探测各上游的高度和延迟。先算参考高度，取至少两个上游都达到的最高高度；落后超过 3 块的不接 latest，领先太多的视为异常。剩下的按成本排，自建优先，再按延迟排。trace 和归档请求先按能力过滤。本次请求失败过的上游重试时排除。', '把“参考高度、落后阈值、能力过滤、成本、重试排除”都讲到了，结构清楚。'],
    ['面', '参考高度为什么不直接取最大值？'],
    ['好', '如果有一个上游报错高度，或者跑在分叉链上领先很多，取最大值会让所有正常上游都显得落后，整个池被摘空。用法定数，单个异常上游拉不高参考值，它自己还会因为领先太多被排除。不过只看高度不够，同一高度还要比区块哈希，才能发现“高度对但链不对”的上游。', '能说出取最大值的失败模式，还主动补上了哈希比对，说明想过分叉场景。'],
    ['面', '客户投诉：先查到块 N 的余额，下一次查询却变成了 N − 2 的数据。'],
    ['差', '这是区块链的特性，各节点高度不一样，让客户自己处理。', '把问题推给客户。这其实是网关能解决的“链头倒退”，而且客户据此做的判断（比如余额减少）会出错。'],
    ['好', '两次请求落到了高度不同的上游。几种修法：同一个 Key 或会话粘到一个上游；或者网关记住已经返回给这个客户的最高块号，只把请求发给高度不低于它的上游；或者网关把 latest 改写成具体块号再转发。我会先用第二种，它不影响负载均衡。', '准确说出根因，给出多个方案并说明取舍。'],
    ['面', '新加的 6 台节点有 4 台越落越多，你第一步做什么？'],
    ['差', '先重启，不行就删数据重新同步。', '没有先止血（摘流量），也没有收集证据。问题在磁盘或负载时，重新同步更慢，下次扩容还会重现。'],
    ['好', '先把这 4 台摘出流量，不让用户读到旧数据。然后分层看：共识层是否同步、执行层块处理耗时、对等节点数，再看 <code>iostat</code> 的 await。4 坏 2 好说明有差异，我会对比这几台的机型、卷类型和宿主机。最后看摘流量后能不能追上，判断是不是负载造成的。', '先止血、再分层、再找差异，顺序对。'],
    ['面', '下周有硬分叉。你说说回退计划。'],
    ['差', '如果新版本有问题，就装回旧版本。', '分叉激活后旧版本不认新规则，会停在旧链或拒绝新块，这个回退计划不可用。'],
    ['好', '分叉前回退可以装回旧版本；分叉激活后不行，只能等客户端的修复版本、切到另一种客户端，或者从分叉前的快照恢复再用新版本同步。所以我会在分叉前给每个池打快照，并确认第二种客户端在池里有足够的副本可以接流量。', '区分了分叉前后，回退路线可行。'],
    ['面', '你怎么知道一台节点“活着但数据错了”？'],
    ['好', '比哈希：每分钟在链头往下几块的高度，拿每台节点的区块哈希和至少两个外部来源一致的哈希比。不一致直接最高级告警并摘流量。另外有几条固定的历史查询做金丝雀，发现状态错误。不能用自家节点投票，它们可能跑在同一个有 bug 的客户端上。', '讲出了比对位置、真相来源和为什么不能自家投票。'],
  ] },
  ask: [
    '自建节点和外部上游的比例大概多少？覆盖多少条链、每条链几种客户端？新链上线一般多久？——判断网关要处理多少种上游差异、平台化程度如何。',
    '节点跑在云上还是裸金属？硬件故障和机房对接谁负责？——判断你需要补哪方面的技能。',
    '计费是按 CU 还是按请求？CU 的定价依据怎么来的、多久复核一次？——看平台对成本有没有量化。',
    '上一次因为重组或客户端 bug 返回错误数据是什么时候，怎么发现的？客户端升级和硬分叉现在怎么灰度？——看一致性监控和升级流程是否到位。',
    '快照多久打一次，恢复演练多久做一次？——看灾备是否真的被验证过。',
    'on-call 怎么排、几个人轮？网关和节点告警一周大概几次，SEV1 一个月几次？——判断真实工作强度。',
    'RPC 的 SLO 怎么定，对客户承诺 SLA 吗，违约怎么处理？——看可靠性有没有被量化。',
  ],
  red: [
    '公司对外卖“无限量 RPC”，却说不清成本模型和限流策略：要么很快烧完钱，要么靠超卖压垮节点，值班会很痛苦。',
    '网关就是一层 Nginx，或者一个人负责所有链的节点和值班，没有自动化和 runbook，“出事你看着办”。',
    '节点长期停在旧版本“因为稳定”，没人跟客户端发布说明：迟早碰上共识 bug 或硬分叉掉队。',
    '招聘方只在 Telegram 等私聊里沟通，让你下载运行一个“测试项目”或安装指定软件：这是针对 Web3 求职者的常见恶意软件投递手法，只在隔离环境里看代码，不要在自己的电脑上运行。',
    '面试中透露 RPC Key、JWT 密钥或服务器密码在群聊里明文传。',
  ],
  check: [
    '能说清执行层和共识层的分工、8551 端口和 JWT 的作用，以及检查点同步、snap 同步、full 同步和从快照恢复的区别。',
    '能说出 latest、safe、finalized 的区别，以及不同数据能缓存多久；能讲清批量请求的返回规则：顺序、通知、部分失败、空数组。',
    '能说出 Go 转发层的超时、连接池和取消怎么配，写出 RPC 错误的重试分类，说清发交易超时为什么不能重签。',
    '能说出全节点和归档节点的边界，以及 latest / archive / trace 分池的理由。',
    '能讲清 2 块重组时哪些缓存要作废，以及 <code>eth_subscribe</code> 在断线和重组时的行为、网关怎么补块。',
    '能画出多上游网关的请求流水线，解释参考高度为什么用法定数而不是最大值。',
    '能用 CU 令牌桶和并发上限解释多租户隔离，设计用量计量的幂等入库和开通流程的状态机。',
    '能列出节点池的监控指标，说清怎么发现“活着但错了”，并按“网络 → 磁盘 → 负载”的证据定位同步落后。',
    '能讲 2020 年 Infura 事故的根因和教训，写出硬分叉升级计划，解释分叉后为什么不能装回旧版本。',
    '能估算一条新链的磁盘规划，说清快照频率怎么倒推、怎么验证；能讲清 K8s 跑节点时 readiness 和 liveness 的区别，以及什么时候选裸金属。',
    '能说出 Solana RPC 节点和 UTXO 链节点各自和以太坊节点的不同。',
    '能在 45 分钟内写出本页任意一道实操题并通过验收用例。',
  ],
  sources: [
    ['QuickNode：Senior Software Engineer - Go（RPC Platform，Ashby）', 'https://jobs.ashbyhq.com/quicknode/f5d45c23-66d6-47bf-950c-d1ee1b3965da'],
    ['Alchemy：Backend Software Engineer（Bucharest，Ashby）', 'https://jobs.ashbyhq.com/alchemy/e9114029-c645-44f8-8f7e-9b718c10ad94'],
    ['Chainstack：Product Engineer (Platform)（已停招）', 'https://jobs.avax.network/companies/chainstack-2/jobs/83099386-product-engineer-platform'],
    ['Alchemy：Staff DevOps Engineer（web3.career）', 'https://web3.career/staff-devops-engineer-alchemy/150425'],
    ['Helius：Senior Platform Engineer, Infrastructure（裸金属，Ashby）', 'https://jobs.ashbyhq.com/helius/ef6939bf-2f91-44fb-ae32-df9ba9272dc3'],
    ['QuickNode：Technical Operations Engineer, Validators & Rollups（Built In，2026-02 已下线，含面试流程）', 'https://builtin.com/job/technical-operations-engineer-validators-rollups/7479772'],
    ['JSON-RPC 2.0 规范（批量、通知与错误码）', 'https://www.jsonrpc.org/specification'],
    ['ethereum.org：JSON-RPC API（区块参数标签）', 'https://ethereum.org/en/developers/docs/apis/json-rpc/'],
    ['Anza（Agave）文档：验证者与 RPC 节点硬件要求', 'https://docs.anza.xyz/operations/requirements'],
    ['Infura 状态页：2020-11-11 ETH1 主网服务降级', 'https://status.infura.io/incidents/syvkl4pr4mk2'],
  ]
});
})();
