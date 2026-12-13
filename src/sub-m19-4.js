/* ---------- M19 中心化交易所（4/5）：M19.4 交易运维与 SRE ---------- */
(() => {
CUR = 'm19-4';
roleGuide({ id: 'm19-4', role: '交易运维与 SRE', nav: '交易运维与 SRE', title: 'M19.4 交易运维与 SRE：面试指导', desc: '帮你准备交易所 SRE 的事故处理、可观测性、发布变更和节点运维面试；15 道高频题',
  jd: [
    ['精通 Linux 和 TCP/IP 网络，能独立排查生产故障', '给一个症状（新连接超时、延迟抖动），一路追问到内核计数器和具体命令；只会说“重启试试”会被刷', '能按“LB → 内核 → 应用”分层讲一次真实排障，说出 <code>ss</code>、<code>nstat</code>、<code>dmesg</code> 各看什么；参考 <a href="#m04-6">M04.6</a> 的故障排查表'],
    ['熟悉 Kubernetes、Docker，用 Terraform 等做基础设施即代码（IaC）', 'Pod 反复重启怎么查、滚动发布怎么切、Terraform state 放哪、怎么防误删', '一个用 Terraform + K8s 部署节点和 RPC 网关的仓库，README 写清 state 后端和发布流程'],
    ['用 Prometheus/Grafana 搭监控告警，有 SLO 实践', '让你给下单链路定 SLI/SLO、写一条告警规则、说清告警为什么不该叫醒人', '一份 SLO 文档 + 告警规则文件（见本页实操题二）；参考 <a href="#m09-10">M09.10</a>'],
    ['7×24 值班，负责事故响应和复盘', '“讲一次你处理过的线上事故”几乎必问；外加大行情、节点落后等场景题', '一份按时间线写的复盘：影响、检测、止血、根因、改进项（带负责人和期限）'],
    ['区块链节点运维：全节点、归档节点、验证者，快照与升级', '节点不同步怎么判断是哪一层的问题；硬分叉前要做什么', '自建以太坊节点的 Grafana 面板截图 + 升级 runbook；参考 <a href="#m04-6">M04.6</a>、<a href="#m04-13">M04.13</a>'],
    ['会 Go、Python 或 Shell，能写自动化工具', '现场写脚本：日志统计、调 RPC 巡检、带超时和异常处理', 'GitHub 上一个节点高度巡检或 exporter 小工具（见本页实操题一）'],
    ['熟悉 Kafka、Redis、PostgreSQL 等中间件的运维', '消费积压、主从切换、脑裂；“能不能直接加分区”这类有坑的追问', '在 <a href="#m09-12">M09.12</a> 迷你 CEX 上做过一次主库切换或 Kafka 积压演练的记录'],
    ['混沌工程、容量管理（Bybit 的 SRE JD 中出现；OKX 2026 年的 SRE JD 更看重 AIOps 和成本可观测）', '怎么在生产安全地做故障注入；大流量活动前怎么做容量评估', '一个有假设、有爆炸半径、有终止条件的混沌实验设计'],
  ],
  titles: [
    { id: 'sre', n: 'SRE 工程师', en: 'Site Reliability Engineer', alias: ['站点可靠性工程师', 'SRE Engineer', 'Core Reliability Engineer', '稳定性架构师（Infrastructure Stability Architect）'],
      who: '为交易、账户、资金这些核心链路定可靠性目标，用 SLO、发布防护、混沌实验和事故复盘把故障率和恢复时间压下来。',
      week: ['周一看上周的 SLO 报表和错误预算消耗，挑出燃烧最快的两个服务，约服务负责人定改进项。', '评审一次核心服务的发布方案：灰度比例、观察指标、自动回滚条件写没写清。', '跑一次计划内的混沌实验，例如在测试网注入撮合依赖超时，记录告警是否按时触发、降级是否生效。', '轮到值班时处理告警，事后一天内写完复盘初稿，改进项挂到负责人名下。', '写或改一个自动化工具：容量巡检、告警去重、发布卡点。'],
      not: '不负责日常装机、扩容工单和中间件安装（那是 DevOps 或中间件运维）；不维护数据库内部参数（那是 DBA 或 DBRE）；不当事故协调员对外发公告（那是事件经理）。和 DevOps 最容易混：同一家公司两个名字可能挂同一段 JD，看职责里有没有 SLO、错误预算、混沌工程来区分。',
      duties: [
        ['定义并落地 SLO / SLI / 错误预算框架（Bybit Principal DevOps）', '给下单、撤单、充提各定 2–3 个 SLI，写进 Prometheus 规则；每周出错误预算报表；预算烧完时冻结该服务的非紧急发布。', '让你给一个具体接口定 SLO 和告警；追问预算烧完了谁来拍板停发布。', '一份 SLO 文档 + 燃烧率告警规则文件；参考 <a href="#m09-10">M09.10</a> 和本页实操题二'],
        ['建设混沌工程平台：Pod / 节点 / 可用区级故障注入，爆炸半径控制，一键终止（Bybit Senior Principal SRE）', '在 Chaos Mesh 或自研工具上编排实验：先在测试网注入网络延迟和依赖超时，观察告警和降级，再按审批流程上主网的低风险时段。', '设计一个主网混沌实验：假设、爆炸半径、终止条件、谁审批；问你实验打出真故障怎么办。', '一份混沌实验设计 + 在 <a href="#m09-12">M09.12</a> 迷你 CEX 上做过的演练记录'],
        ['改进金丝雀发布系统，支撑上千服务、每天数百次部署且减少事故（Coinbase Core Reliability）', '给发布系统加自动判定：新版本错误率或 P99 超过基线就停止放量并回滚；统计每月由变更引起的事故占比。', '系统设计题：设计一个自动金丝雀分析；追问指标噪音大时怎么避免误回滚。', '一个带自动回滚判定的发布流水线示例（GitHub Actions 或 Argo Rollouts）'],
        ['识别系统风险和单点，提升端到端性能与稳定性（OKX Infrastructure Stability Architect）', '按调用链梳理核心链路的依赖，标出单点、同步强依赖、无限重试；推动开发改成超时、熔断、降级。', '给一张架构图让你找单点和级联故障点；要求排优先级。', '一份核心链路依赖梳理表：依赖、失败模式、现有兜底、改进项'],
        ['构建流式监控工具和实时包、流量分析系统，深挖底层性能问题（Jump Trading SRE）', '写 Go 或 Python 服务消费指标流，做异常检测；遇到延迟抖动时用 perf、tcpdump 一路查到内核或网卡。', '现场排障：延迟偶发抖动但平均值正常，你先看什么、用什么命令。', '一个 exporter 或巡检小工具的仓库（见本页实操题一）'],
      ],
      lv: ['初级 / 中级：Linux 和网络排障、K8s 基本操作、写告警规则、讲清一次自己处理过的事故；脚本题要写出带超时和异常处理的代码。', '资深 / 负责人：多考 SLO 体系怎么推下去、错误预算和业务发布冲突时怎么谈、混沌工程的安全边界、变更事故占比怎么降；会让你讲一个跨团队推动的可靠性项目和量化结果。'],
      must: ['撮合服务这个月错误预算已经用完，产品要求周五照常上线新币。你怎么处理？谁做最终决定？', '设计一次主网混沌实验：验证行情推送网关单可用区故障时用户无感。写出假设、爆炸半径、终止条件和回滚步骤。', '你们 70% 的事故由变更引起。给出三项具体措施和衡量它们有没有用的指标。'],
      study: ['m04-15', 'm09-10', 'm09-12', 'm15-2', 'm16-4'],
      src: [['Bybit · Senior Principal Site Reliability Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4948647101', '2026-08'], ['Bybit · Principal DevOps Engineer（SLO 与 Istio 方向）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5008561101', '2026-11'], ['Coinbase · Senior Software Engineer, Core Reliability', 'https://www.coinbase.com/careers/positions/8237493', '2026-11'], ['OKX · Infrastructure Stability Architect（2026-12 仍在招）', 'https://job-boards.greenhouse.io/okx/jobs/6507075003', '2026-12'], ['Jump Trading · Site Reliability Engineer', 'https://www.jumptrading.com/hr/job?gh_jid=7564604', '2026-03'], ['Bitget · 高级SRE工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/8d2d39c0-ea34-44c9-8e14-8f065c9d04c4', '2026-10'], ['Top5 交易所（未具名）· 业务高级运维工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1196', '2026-06']] },

    { id: 'devops', n: 'DevOps 工程师', en: 'DevOps Engineer', alias: ['运维开发工程师', '云平台工程师', 'Kubernetes 工程师', 'Cloud Infrastructure Engineer', 'Platform Engineer'],
      who: '为研发团队维护云资源、K8s 集群、CI/CD 流水线和中间件，让服务能稳定地部署、扩容和回滚。',
      week: ['处理扩容、开权限、新建环境这类工单，能写成 Terraform 或流水线的就不手点控制台。', '升级一个 K8s 集群小版本或一组节点，按 runbook 先灰度一个节点池。', '排查一次流水线失败或镜像拉取慢，顺手把缓存和超时配置改好。', '看云账单，找出闲置实例和过大的规格，提交降本改动。', '值班时处理 Pod 重启、磁盘满、证书过期这类基础设施告警。'],
      not: '不定业务 SLO、不主导事故复盘（那是 SRE）；不调数据库参数和慢 SQL（那是 DBA）；不写业务功能。和 SRE 最容易混：很多交易所把两个名字混用，Bybit 甚至用同一段中间件运维 JD 同时挂了 SRE、DevOps、Cloud Network 三个职位名，投递前一定读职责原文。',
      duties: [
        ['大规模生产 K8s 集群的搭建、扩容、版本升级、故障诊断和性能调优（OKX Staff Kubernetes）', '规划节点池和资源配额；按小版本逐个升级控制面和节点；处理调度失败、IP 耗尽、etcd 变慢。', '排障题：升级后部分 Pod 一直 Pending；追问 PDB、节点亲和、资源碎片。', '一份 K8s 升级 runbook + 一次在 kind 或 minikube 上演练的记录'],
        ['阿里云与 AWS 双云运维：网络、存储、IAM、负载均衡、成本和容灾（OKX Staff Kubernetes）', '用 Terraform 管两朵云的 VPC、安全组、IAM；定期做跨云备份恢复演练；每月出成本报告。', '让你说 Terraform state 怎么存、怎么防误删；问两朵云网络怎么打通。', '一个用 Terraform 部署节点和 RPC 网关的仓库，README 写清 state 后端；参考 <a href="#m04-9">M04.9</a>'],
        ['维护研发基础设施（GitLab、Nexus、Sonar）和 CI/CD 工具链，管理多云监控与告警（OKX DevOps / SRE）', '维护 GitLab Runner 和制品库，优化构建缓存；把监控采集和告警路由统一到一套 Prometheus + Grafana。', '设计一条从提交到生产的流水线，问每一步卡什么、密钥放哪。', '一个带测试、镜像扫描、分环境发布的流水线配置文件'],
        ['ZooKeeper、etcd、Nacos、Kafka 等中间件的部署、升级、监控和排障（Bybit Principal DevOps）', '按 SOP 升级 Kafka 集群；监控 ZooKeeper 会话数和 etcd 延迟；写巡检脚本每天出报告。', '问 Kafka 加分区的影响、etcd 磁盘慢会怎样、Nacos 挂了服务还能不能调用。', '在 <a href="#m09-12">M09.12</a> 迷你 CEX 上做过一次 Kafka 积压或扩分区演练的记录'],
        ['开发运维自动化与平台：自助服务、消除重复手工操作（Fireblocks DevOps Team Leader、Ripple Senior DevOps）', '把建环境、开权限、扩容做成自助按钮或 PR 模板；统计每月省下的工单数。', '让你挑一个重复操作讲怎么自动化，追问失败回滚和审计。', '一个自动化小工具仓库，附使用前后的工单数对比'],
      ],
      lv: ['初级 / 中级：Linux、Docker、K8s 常用命令和排障；写 Shell 或 Python 脚本；讲清一条 CI/CD 流水线的每一步。', '资深 / 负责人：多考多云架构和成本、集群升级策略、IaC 规范和权限治理、平台化（让研发自助）；带团队的岗位还考任务拆分和值班排班。'],
      must: ['给交易所设计一条 CI/CD 流水线：从合并代码到生产，镜像怎么签名和扫描，生产密钥怎么注入，谁能按发布按钮。', 'K8s 集群从 1.29 升到 1.30，集群上跑着行情推送和订单网关。写出升级前检查、顺序和回退方案。', '一个月云账单涨了 40%。你用什么步骤找出原因，哪些降本动作对交易系统不能做？'],
      study: ['m04-15', 'm04-8', 'm04-9', 'm09-12', 'm15-2'],
      src: [['OKX · Staff/Senior Staff Engineer, Kubernetes', 'https://job-boards.greenhouse.io/okx/jobs/7767880003', '2026-06'], ['OKX · DevOps / Site Reliability Engineer', 'https://job-boards.greenhouse.io/okx/jobs/7767872003', '2026-06'], ['Bybit · Principal DevOps Engineer（中间件运维）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4905676101', '2026-06'], ['Ripple · Senior DevOps Engineer', 'https://ripple.com/careers/all-jobs/job/8330754', '2026-10'], ['Fireblocks · DevOps Team Leader', 'https://www.fireblocks.com/careers/position?gh_jid=4721467006', '2026-11'], ['Bitget · 资深SRE工程师（EKS 与容器平台）（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/5215c5a2-9cc6-416b-9ca5-97adcb0115cf', '2026-12'], ['RREX · 运维工程师（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1034', '2026-01']] },

    { id: 'dba', n: '数据库运维工程师（DBA）', en: 'Database Administrator', alias: ['DBA', 'DBRE（Database Reliability Engineer）', 'Database Development Engineer', 'Senior DBA', 'Datastores Infrastructure Engineer'],
      who: '保证账本、订单、资产这些数据库不丢数据、不停写、不变慢：备份恢复、高可用切换、慢 SQL、容量和变更审核。',
      week: ['每天看慢查询榜和复制延迟，挑出前三条慢 SQL，和开发一起改索引或改写法。', '审核本周的表结构变更：大表加字段走在线工具，安排在低峰并准备回退。', '做一次备份恢复演练，记录实际恢复时间，和 RTO 目标对比。', '大行情或上新币前做容量检查：连接数、IOPS、磁盘、热点行。', '值班时处理主从延迟、锁等待、连接打满这类告警。'],
      not: '不写业务代码，但要读懂业务 SQL；不管 K8s 和发布流水线（那是 DevOps）；不定全站 SLO（那是 SRE）。和数据开发、数仓工程师容易混：DBA 管在线库的稳定，不做报表和离线 ETL。Bybit 的 Principal Database Development Engineer 写明是架构岗，不是传统 DBA。',
      duties: [
        ['金融级存储组件的日常保障与 4 倍容量保障：SLA ≥ 99.99%，RTO ≤ 5 分钟，RPO = 0，延迟 &lt; 100ms（Bybit Database Development Engineer）', '按业务峰值的 4 倍做容量压测和扩容规划；对高风险变更提改进；把重复的人工操作做成工具。', '问 RPO = 0 要怎么配复制；RTO 5 分钟内切换要做哪些准备；追问同步复制拖慢写入怎么办。', '一份主库切换演练记录：切换耗时、数据核对结果；参考 <a href="#m09-10">M09.10</a>'],
        ['备份恢复与容灾：RPO/RTO 规划、恢复测试、跨区复制、故障切换演练（OKX DBA）', '每周抽一个库做真实恢复到临时实例；维护跨可用区和跨区域复制；季度做一次切换演练。', '场景题：有人误删了账本表的一批数据，你怎么恢复到误操作前一秒且不影响线上。', '一个用 pg_basebackup + WAL 或 xtrabackup + binlog 做时间点恢复的演示脚本'],
        ['撮合、用户资产和订单核心库的性能诊断：慢查询、执行计划、锁竞争（WOO X Senior DBA）', '分析执行计划，补索引或改分页；定位热点账户的行锁等待，和开发商量拆分或合并更新。', '给一条慢 SQL 和执行计划，现场说怎么优化；问余额扣减高并发下的锁问题。', '一份慢 SQL 优化前后对比记录；参考 <a href="#m09-4">M09.4</a> 热点账户'],
        ['MySQL 高可用和分片：MGR、GTID 复制、ProxySQL、Orchestrator、读写分离（WOO X Senior DBA、OKX DBA）', '维护复制拓扑和自动切换；按用户 ID 分库分表；读写分离时控制从库延迟对业务的影响。', '问半同步和 MGR 的区别、自动切换怎么防脑裂、读写分离读到旧数据怎么办。', '在本地用 Docker 搭一套主从 + 自动切换并写清切换步骤'],
        ['数据库安全与合规：权限审查、审计日志、加密、脱敏、密钥管理（OKX DBA、Coinbase Datastores）', '季度清理权限；开审计日志并接到安全平台；生产数据导出走审批和脱敏。', '问开发要查生产数据怎么办；审计员要证据你拿什么。', '一份数据库权限分级表和审批流程'],
      ],
      lv: ['初级 / 中级：MySQL 或 PostgreSQL 的复制、备份、索引和执行计划；现场优化慢 SQL；讲清一次故障处理。', '资深 / 负责人：多考 RPO = 0 的架构选型、分库分表与迁移方案、多云数据库治理、容量模型；架构岗还会考你懂不懂交易、资产、清算的数据流和一致性。'],
      must: ['账本库要求 RPO = 0、RTO ≤ 5 分钟。你选什么复制方案？主库所在可用区整体故障时，切换步骤是什么？', '开发要给 5 亿行的订单表加一列并建索引，业务不能停写。你怎么安排？', '大行情时账本库 CPU 打满，慢查询榜第一是同一个热点账户的余额更新。你现场怎么止血，事后怎么改？'],
      study: ['m04-15', 'm09-4', 'm09-10', 'm09-6', 'm09-12'],
      src: [['OKX · Database Administrator', 'https://job-boards.greenhouse.io/okx/jobs/7766919003', '2026-06'], ['Bybit · Database Development Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4948701101', '2026-11'], ['WOO X · Senior DBA（Framework Ventures 职位板）', 'https://jobs.framework.ventures/companies/swell-network/jobs/77372457-senior-dba', '2026-05'], ['Coinbase · Staff Software Engineer, Infrastructure (Datastores)', 'https://www.coinbase.com/careers/positions/8286487', '2026-11'], ['RREX · DBA（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/1034', '2026-01'], ['Bitget · DBA 平台开发工程师（Bitget 中文招聘页）', 'https://hire-r1.mokahr.com/social-recruitment/bitget/100000079#/job/23c85f68-0e6a-418c-b26a-5e05710d5888', '2026-11']] },

    { id: 'node-ops', n: '区块链节点运维工程师', en: 'Blockchain Node Operations Engineer', alias: ['节点运维', 'Blockchain DevOps Engineer', 'Blockchain Node Architect', 'Node Operations Engineer'],
      who: '为交易所的充值扫块、提币广播和质押业务维护几十条链的全节点、归档节点和验证者，保证节点同步、不落后、能按时升级。',
      week: ['看各链节点的高度落后、对等节点数、磁盘增长面板，处理落后或掉线的节点。', '跟踪各链的升级公告，排好本周要升级的节点和时间窗口，和钱包研发确认停充提的范围。', '给新上线的币部署节点：选客户端、拉快照、配监控和 RPC 网关路由。', '磁盘快满的链做裁剪或迁盘；每月演练一次从快照恢复节点。', '值班时处理节点不同步、RPC 超时、分叉告警。'],
      not: '不写充值入账和提币业务逻辑（那是钱包后端）；不管私钥和签名策略（那是钱包安全）；不对外卖 RPC 服务（那是 <a href="#m24-4">M24.4</a> 节点与 RPC 基础设施工程师）。和通用 DevOps 的区别是要懂链：同步模式、快照、硬分叉、验证者罚没。',
      duties: [
        ['部署和维护多条链的节点：BTC、LTC、DOGE 等 UTXO 链，ETH、Arbitrum、Optimism、BSC 等 EVM 链；配合研发及时完成升级（Bybit Lead DevOps）', '每条链写一份部署和升级 runbook；升级前在备用节点先跑；升级当天和钱包团队一起暂停对应币种的充提。', '问硬分叉前要做什么、升级失败怎么回退；追问 UTXO 链和 EVM 链节点运维差别。', '一份以太坊升级 runbook；参考 <a href="#m04-6">M04.6</a>'],
        ['会做 PoS 链质押（Ethereum、Solana）（Bybit Lead DevOps）', '运行验证者，配远程签名器和防双签保护；盯出块率和罚没风险。', '问验证者迁移机器时怎么避免双签；漏块和罚没的区别。', '在测试网跑过验证者的记录；参考 <a href="#m04-13">M04.13</a>'],
        ['全节点、验证者、归档节点的生命周期管理；处理同步错误和共识问题，优化快照导入和数据库恢复（V2EX 节点运维招聘）', '节点落后时按“对等节点 → 磁盘 IO → 客户端日志 → 链本身”分层查；用快照把新节点同步时间从几天压到几小时。', '排障题：一个 ETH 节点高度落后 200 块并且越落越多，你怎么查。', '一个节点高度巡检工具 + Grafana 面板截图（见本页实操题一）'],
        ['Web3 全节点 DevOps：容器化、自动化运维、告警监控、日志分析；高性能 RPC 和节点管理（OKX Blockchain Node Architect）', '把节点做成 K8s StatefulSet 或独立机器 + Ansible；前面加 RPC 网关做健康检查和故障切换。', '系统设计题：给 30 条链设计节点平台，单节点或单服务商故障不影响充提。', '一个高可用 RPC 网关的实现；参考 <a href="#m04-8">M04.8</a>、<a href="#m04-9">M04.9</a>'],
      ],
      lv: ['初级 / 中级：能独立部署和升级主流链节点，看懂同步日志，写巡检和告警；了解全节点、归档节点、验证者的区别。', '资深 / 负责人：多考多链节点平台设计、自建与服务商混用的取舍、快照和存储成本、验证者防双签架构；会问你经历过的分叉或链停摆事故。'],
      must: ['某条链明天要硬分叉，你的节点上跑着充值扫块和提币广播。写出前一天、当天、之后 24 小时的检查清单。', '新上一个币，要在一周内让充提上线。节点从选客户端到接入监控，你的步骤是什么？哪些地方会卡住？', '验证者节点所在机房要迁移。你怎么迁才不会双签？迁移期间漏块的代价怎么估？'],
      study: ['m04-15', 'm04-6', 'm04-8', 'm04-13', 'm09-7'],
      src: [['Bybit · Lead DevOps Engineer（多链节点与质押）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5020274101', '2026-10'], ['OKX · Blockchain Node Architect（Framework Ventures 职位板，已停招）', 'https://jobs.framework.ventures/companies/swell-network/jobs/75607498-blockchain-node-architect', '2026-04'], ['V2EX · 区块链节点运维工程师（DevOps / SRE）', 'https://www.v2ex.com/t/1210793', '2026-05']] },

    { id: 'trading-infra', n: '交易系统运维 / 低延迟基础设施工程师', en: 'Trading Systems Infrastructure Engineer', alias: ['Trading Systems DevOps Engineer', '交易运维', 'Trading Support Engineer', 'Network Engineer（低延迟）', 'Production Engineer'],
      who: '为撮合、做市、订单网关维护低延迟的机器、网络和发布流程，盯住下单到成交的每一微秒和每一次行情丢包。',
      week: ['看延迟面板：tick-to-trade、订单网关 P99、行情组播丢包和微突发，找出抖动的机器或链路。', '调一台新机器：CPU 隔离、中断绑核、网卡队列、大页内存，压测后再上线。', '配合交易团队接入一个新交易所或新做市场所：开专线或 VPC 对等、配 FIX 会话、做连通测试。', '安排一次交易引擎的零停机发布，准备好确定性的回滚。', '值班时处理会话断开、行情延迟、订单被拒，向交易员说明影响。'],
      not: '不写撮合和策略代码（那是交易引擎开发和量化开发）；不维护面向用户的 App 和 Web 后端；和普通 SRE 的区别是看微秒级延迟和网络，不靠扩容解决问题。多出现在做市商、机构交易平台和自营交易公司，交易所内部招得少。',
      duties: [
        ['为微秒级执行设计 AWS 与混合云基础设施：内核调优（isolcpus）、Placement Group、增强网络（ENA/ENI）（FalconX Trading Systems DevOps / Infrastructure Staff）', '给交易进程独占 CPU 核，绑中断；把 OMS、网关放进同一个 Placement Group；用 perf 和 bpftrace 量抖动来源。', '问 isolcpus 和 taskset 的区别、为什么要关节能、网卡中断怎么绑；让你解释一次 P99.9 抖动的排查过程。', '一份在自己机器上做绑核前后的延迟对比测试记录'],
        ['为核心交易引擎（OMS、EMS、网关）设计发布流水线，零停机部署和确定性回滚（FalconX Trading Systems DevOps）', '主备引擎轮换发布：先发备机并回放流量校验，再切主；回滚就是切回旧主。', '问撮合有状态，怎么做到零停机；切换期间在途订单怎么处理。', '一份交易引擎主备切换的发布 runbook；参考 <a href="#m09-5">M09.5</a>、<a href="#m09-10">M09.10</a>'],
        ['运维超低延迟网络和机房：路由、组播行情（BGP、PIM、IGMP）、Arista MLAG、延迟与丢包分析、微突发检测（Coinbase Senior Network Engineer、Jump Network Engineer）', '维护交换机和专线；排查组播行情丢包；用抓包和交换机计数器找微突发。', '网络排障题：一个机房的行情组播间歇丢包，你从哪一层查起。', '一份 TCP/IP 和组播排障笔记 + 用 tcpdump 分析过的一次真实抓包'],
        ['监控平台健康，在影响交易前发现问题；处理用户请求，管理日常生产事故（FalconX Senior Trading System Support）', '盯 FIX 会话、订单拒绝率、对账差异；把交易员的问题翻译成可排查的技术问题。', '场景题：交易员说某交易所的订单全部被拒，你前 10 分钟做什么。', '一份交易支持排障清单；参考 <a href="#m09-8">M09.8</a>'],
      ],
      lv: ['初级 / 中级：Linux 和 TCP/IP 基础要扎实，能用 tcpdump、ss、perf；懂 FIX 和订单生命周期；交易支持岗还考沟通。', '资深 / 负责人：多考内核与网卡调优、机房与专线架构、交易引擎发布策略、延迟预算怎么分到每一段；网络岗常要求 CCNP 或同等经验。'],
      must: ['订单网关平均延迟 20 微秒，但 P99.9 每隔几分钟跳到 2 毫秒。你按什么顺序查？会怀疑哪五个原因？', '交易引擎是有状态的单主进程。设计一次零停机发布，说清在途订单、序号和回滚。', '要接入一家新交易所做做市，从网络打通到第一笔实单，你要准备和测试哪些东西？'],
      study: ['m04-15', 'm09-5', 'm09-8', 'm09-10', 'm15-2'],
      src: [['FalconX · Senior Trading Systems DevOps Engineer', 'https://job-boards.greenhouse.io/falconx/jobs/4744168005', '2026-10'], ['FalconX · Trading Systems Infrastructure Staff Engineer', 'https://job-boards.greenhouse.io/falconx/jobs/4719441005', '2026-08'], ['FalconX · Senior Trading System Support Engineer', 'https://job-boards.greenhouse.io/falconx/jobs/4680827005', '2026-04'], ['Coinbase · Senior Network Engineer', 'https://www.coinbase.com/careers/positions/8179311', '2026-09'], ['Jump Trading · Network Engineer', 'https://www.jumptrading.com/hr/job?gh_jid=8398057', '2026-11']] },

    { id: 'incident-mgr', n: '事件经理（应急响应协调）', en: 'Incident Manager', alias: ['Incident Management Specialist', 'TechOps 事件管理', 'ICT Incident Manager', 'Incident Response Manager'],
      who: '大事故时当指挥官：定级、拉人、对齐信息、对管理层和监管同步进展；事后主持复盘并追踪改进项关闭。',
      week: ['值班时接重大告警，判断级别，开应急会议，把研发、SRE、安全、风控、客服拉进同一条时间线。', '按固定节奏向管理层和公关、客服同步：已确认什么、还不知道什么、下次更新时间。', '主持上周事故的复盘会，还原时间线，确认根因和改进项负责人。', '每周跟进改进项进度，逾期的升级到负责人上级。', '整理事故分级标准和通报模板；欧盟等受监管实体还要按 DORA 准备监管报告。'],
      not: '不亲自排查和改代码（那是 SRE 和研发）；不做安全事件的取证分析（那是安全应急）；和 SRE 最容易混：SRE 修系统，事件经理管流程、沟通和决策节奏。背景常来自交易所运营、券商控制台、支付的生产运营，不要求写代码。',
      duties: [
        ['参与 7×24 值班，作为事故协调中枢召集研发、SRE、安全、风控、公关、客服，主持应急会议推动业务恢复（Bybit Incident Management Specialist — TechOps）', '收到告警后几分钟内定级、开会、指定操作员和记录员；每 15 或 30 分钟发一次进展。', '让你按分钟复盘一次你指挥过的事故：看到什么、拉了谁、前 30 分钟做了什么决定。', '一份按时间线写的事故复盘；参考 <a href="#m09-10">M09.10</a>、<a href="#m02-12">M02.12</a>'],
        ['在信息不完整时统一事实口径，配合公关和客服对外沟通（Bybit TechOps、Crypto.com Operational Excellence &amp; Incident Response Manager）', '写对内对外两版通报：只写已确认的事实；把合作方的工程师拉到同一个会里。', '角色扮演：合作券商说他们的用户下单全部卡住，你还不知道是谁的问题，第一条通报怎么写。', '一套事故通报模板：首次通报、进展更新、恢复通报'],
        ['主持复盘，组织根因分析，找出监控、韧性、变更管理的缺口，推动定级、定责和改进项关闭（Bybit TechOps）', '复盘会只追事实和机制，不追个人；每个改进项都有负责人和期限，月底统计关闭率。', '问复盘改进项总没人做怎么办；怎么让复盘不变成追责会。', '一份带改进项追踪表的复盘文档'],
        ['ICT 事件检测、处置与通报，执行业务连续性和恢复计划，处理有监管影响的事件通报（Bybit EU ICT Incident Manager）', '按 DORA 的重大 ICT 事件标准判断是否要报监管；每年组织业务连续性演练。', '问哪些事故要报监管、报告时限从什么时候开始算。', '一份业务连续性演练方案；参考 <a href="#m16-4">M16.4</a>'],
      ],
      lv: ['初级 / 中级：讲清事故分级、IC 和各角色分工、通报怎么写；能说清交易所哪些功能停了影响最大。', '资深 / 负责人：多考跨公司事故（合作方、服务商）的协调、何时暂停交易或提币的决策、监管通报要求（欧盟 DORA，美国 CFTC 或 Reg SCI）、从零建立值班和复盘制度。'],
      must: ['周六晚上合作方报告他们的用户订单全部卡住，你不知道是网关、行情还是对方路由的问题。前 30 分钟你按什么顺序做什么？', '一次 P1 事故恢复后，三个团队都认为根因在别人那边。你怎么主持复盘，得出大家都认的根因和改进项？', '写一条重大事故的首次对外通报：提币延迟、原因未明、资金安全。哪些话不能说？'],
      study: ['m04-15', 'm09-10', 'm02-12', 'm16-4', 'm09-7'],
      src: [['Bybit · Incident Management Specialist — TechOps', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5044189101', '2026-12'], ['Bybit · [EU] ICT Incident Manager', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4970498101', '2026-09'], ['Crypto.com · Operational Excellence &amp; Incident Response Manager, Predictions', 'https://jobs.lever.co/crypto/2f728145-d821-4e28-9359-22f59632f049', '2026-11'], ['Ju.com · 运维工程师（故障与事件管理方向）（Rebase 招聘帖）', 'https://github.com/rebase-network/who-is-hiring/issues/972', '2025-12']] },
  ],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '过往系统规模、值班经历、能否接受 7×24 轮值、时区与远程、薪资', '说不清自己负责的系统有多大（QPS、节点数、链数）；对值班含糊其辞'],
    ['在线编码 / 脚本题', '在线平台或共享编辑器 45–60 分钟', '日志处理、调 HTTP/RPC 接口、简单数据结构；部分公司是 LeetCode 简单到中等题', '只会拼命令不会写可维护的脚本；不处理超时、异常和空输入'],
    ['技术一面：排障（Troubleshooting）', '60 分钟，面试官给症状、逐步追问', 'Linux、网络、K8s、数据库、节点同步；你先问什么、看什么指标', '不先收集证据就猜原因；第一反应是重启或扩容；说不出具体命令'],
    ['技术二面：可靠性系统设计', '60 分钟，白板或在线画图', '多机房、监控告警体系、发布流程、节点平台、容量规划', '只画框不说每个组件坏了怎么办；把撮合和账本当无状态服务'],
    ['主管面：事故复盘与协作', '45–60 分钟', '讲一次 P1 事故的全过程；和开发的分工；错误预算怎么落地', '把锅全甩给开发；没有数字；改进项停留在“加强监控”'],
    ['HR 终面 / 背调', '30 分钟 + 背调', '动机、稳定性、薪资结构（含值班补贴、代币）', '对加密行业的合规与风险毫无了解'],
  ],
  roundsNote: '<p>以上是常见结构，具体轮次因公司而异：国内团队多为 2–3 轮技术 + HR，海外团队常把排障单独设一轮，再加一轮系统设计。Blind 上的 SRE 面经讨论提到，排障轮多是“常规排障”（例如 Pod 反复重启、控制器不断拉起新 Pod），面试官会一直追问，直到能判断你在 Linux、K8s、云和 SRE 方法上的深度。JD 依据：Bybit、OKX、Kraken 的 SRE 岗位和国内节点运维招聘帖，见文末来源。</p><p><strong>看职责，不看岗位名</strong>：运维岗的名称很乱。2026 年 Bybit 把同一份中间件运维 JD 同时挂在 Principal SRE、Principal DevOps 和 Cloud Network 三个岗位名下。投递前逐条读职责，对照上面的岗位卡判断它实际是哪一类。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '读交易所高可用与事故流程，背熟事故分级和 RPO/RTO；写出自己最拿得出手的一次事故复盘（时间线 + 数字）', ['m09-10', 'm16-4']],
      ['第 3–5 天', '读节点运维与 RPC 网关，在本地起一个以太坊节点或接两家服务商，配好 Prometheus 高度落后告警', ['m04-6', 'm04-8', 'm04-9']],
      ['第 6–8 天', '跑通迷你 CEX，做两次演练：杀撮合主、制造 Kafka 积压；记录现象和恢复步骤', ['m09-12', 'm15-2', 'm09-5']],
      ['第 9–11 天', '刷本页 15 题，每题限时 5 分钟口述；Linux、K8s 排障题对着真机敲一遍命令', ['m09-8', 'm09-7']],
      ['第 12–14 天', '完成两道实操题；找人按本页模拟面试对练一次，重点练“先止血再定位”的表达', ['m02-12']],
    ],
    w4: [
      ['第 1 周', '补业务：交易所有哪些系统、资金怎么流动、哪些环节不能停；能画出下单到成交回报的完整链路', ['m09-2', 'm09-3', 'm09-5', 'm09-6']],
      ['第 2 周', '节点与链上基础设施：节点类型、同步、监控、硬分叉升级；实现 RPC 网关的健康检查和熔断', ['m04-2', 'm04-6', 'm04-8', 'm04-9', 'm01-8']],
      ['第 3 周', '高可用与可观测性：多机房、主备切换、SLO 与燃烧率告警；在迷你 CEX 上落地一套指标和告警', ['m09-10', 'm09-12', 'm15-2']],
      ['第 4 周', '事故与面试：写两份复盘、做一次混沌实验、刷题和模拟面试；准备反问清单', ['m02-12', 'm16-4', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 事故响应 ---------- */
    { sub: '事故响应与复盘', q: '大行情时（例如 BTC 十分钟内跌 10%），用户反馈下单卡、撤单不及时；监控显示下单到成交回报的 P99 延迟从毫秒级涨到秒级，行情推送也明显滞后。你怎么止血、怎么定位？', lv: '高', type: '场景排障',
      pts: ['先定级和止血：核心功能严重延迟按 P1 处理，拉应急群，指挥官统筹不亲自排查。网关按 UID/IP 限流、订单服务按交易对总量限流保护撮合；关闭历史账单导出、活动页等非核心功能，保下单、撤单、提币。必要时只暂停个别异常交易对，不全站停。', '沿链路分段看延迟，找第一个变慢的环节：网关入口 QPS 与排队 → 下单冻结余额的耗时 → 撮合输入队列积压（如 Kafka lag）和单交易对处理耗时 → 撮合输出到推送的延迟（消息带撮合时间戳，网关统计“现在 − 撮合时间”）。', '常见根因：热门交易对的单线程撮合被打满（同一交易对不能靠加机器并行）；账本热点行锁；同步调用的依赖（风控特征存储、KYT）变慢把链路拖住；推送网关被慢连接拖住，无界缓冲导致内存上涨。推送侧可临时把合并间隔调大（示例：100 ms → 250 ms）、只推前 N 档来降压。', '不能做的事：为了降延迟跳过余额冻结或风控；直接重启撮合主（要加载快照再重放日志，恢复期更长）；恢复时一次性放开全部积压请求，要分批、限速。', '复盘：写时间线、根因和改进项；按历史峰值的倍数压测；补齐分段延迟指标和告警（示例：推送延迟 P99 > 200 ms 告警）。'],
      fu: ['某个交易对的撮合线程打满了，能不能临时拆成多线程？（不能，同一交易对必须串行；只能限流、优化热路径，或事先让热门交易对独占资源。）', '恢复后积压的订单和请求怎么放？'],
      trap: '一上来扩容网关或重启撮合。瓶颈常在单交易对的串行撮合或某个同步依赖，加网关机器没用；重启撮合还要重放日志，延迟更久。', ref: ['m09-10', 'm09-8', 'm09-5'] },
    { sub: '事故响应与复盘', q: '线上事故怎么定级？应急指挥官（Incident Commander，IC）做什么？复盘（Postmortem）要写哪些内容？', lv: '初', type: '八股',
      pts: ['按影响定级：资金风险、账本不平、全站不可用为最高级；下单、撤单、充提等核心功能不可用或严重延迟次之；部分降级再次之。等级决定响应时间和升级路径（示例：最高级 5 分钟内响应并通知 CTO 和安全负责人）。', '角色分工：IC 统筹和拍板，不亲自排查；操作员执行变更；通讯负责人对内同步进展、对外更新状态页；记录员写时间线。人少时也要指定 IC，否则没人看全局。', '处理顺序是先止损再定位：资金类事故的第一动作是暂停相关资产提币或交易对；保留现场（日志、快照、核心转储），不要一上来重启。', '复盘五件套：影响（多少用户、多长时间、资金影响）；时间线（发现、响应、缓解、恢复的时间点）；根因与触发因素；做得好和做得不好的地方；改进项（每项有负责人和截止日期）。', '无责复盘（Blameless）：追问“系统为什么允许这个错误发生”，而不是追究个人；持续度量 MTTD（平均发现时间）和 MTTR（平均恢复时间）。'],
      fu: ['事故中开发说“我知道问题在哪，让我直接改线上配置”，你作为 IC 怎么处理？', '复盘的改进项总是没人做，怎么办？'],
      trap: '把复盘写成检讨书，或只写“已修复”；改进项没有负责人和期限，同样的事故下个月再来一次。', ref: ['m09-10', 'm02-12', 'm16-4'] },
    { sub: '事故响应与复盘', q: '账本 PostgreSQL 主库所在节点突然失联，Patroni 自动把同步从库提升为新主。切换后你要确认哪些事？怎么防止脑裂（Split-brain）？', lv: '高', type: '场景排障',
      pts: ['防脑裂靠租约和隔离：Patroni 的主库在 DCS（如 etcd）里持有带 TTL 的 leader 锁，续不上就把自己降为只读；再配看门狗（watchdog），进程卡死时直接重启机器，保证旧主不会继续接受写入。', '只能提升同步从库：开启 <code>synchronous_mode</code>，已提交事务一定在同步从库上，RPO = 0。提升异步从库会丢最后一段已提交事务，账本绝不能接受。', '切换后先查连接：应用是否都指向新主（经 HAProxy、PgBouncer 或 DNS），旧主上是否还有写连接；新主是否有了新的同步从库，否则写入会阻塞或被迫降为异步；复制延迟和 WAL 归档是否正常。', '再查业务：对切换窗口内的分录做借贷平衡和余额核对；切换时超时的请求会被重试，靠幂等键防止重复记账。', '旧主不能直接拉起：先用 <code>pg_rewind</code> 回退分叉的那段 WAL，或重建成从库再加入；事后复盘它为什么失联（网络、磁盘、内核）。'],
      fu: ['etcd 集群整体不可用，Patroni 会怎样？（默认主库无法续租会降为只读，宁可停写也不出双主；较新版本的 failsafe_mode 在成员互通时可保持主库，要清楚它的前提。）', '唯一的同步从库也挂了，主库写入会怎样？要不要临时改成异步复制？谁来拍板？'],
      trap: '只看到“新主起来了、服务恢复了”就收工，不核对旧主是否还在接受写入，也不核对切换窗口内的账。', ref: ['m09-10', 'm09-4'] },

    /* ---------- 可观测性 ---------- */
    { sub: '可观测性与告警', q: '给交易所的下单链路定 SLI 和 SLO，错误预算（Error Budget）怎么用？', lv: '中', type: '八股',
      pts: ['SLI 从用户视角量：下单接口成功率（排除余额不足等业务拒绝）、下单到成交回报的 P99 延迟、行情推送延迟（推送时刻 − 撮合时间戳）、充值入账时长、提币处理时长。', 'SLO 是 SLI 的目标，按 30 天滚动窗口统计，例如下单成功率 99.95%、P99 < 50 ms（示例，以实际基线定）。对内 SLO 要比对外承诺的 SLA 更严，留出余量。', '错误预算 = 1 − SLO。99.95% 在 30 天里约等于 21.6 分钟完全不可用（43,200 分钟 × 0.05%）。', '预算政策要提前和开发、产品约定：预算充足时正常发版、做混沌实验；快用完时冻结非紧急变更，工程资源转向稳定性。这不是 SRE 单方面说了算。', '不同链路不同目标：下单、撤单最严；历史账单导出、活动页可以宽松。大行情时段要单独看，30 天平均会掩盖它。'],
      fu: ['为什么不直接把 SLO 定成 100%？', '提币要人工审核，提币时长 SLI 怎么排除人工审核的时间？'],
      trap: '把 CPU、内存当成 SLI；或者把所有 4xx 都算错误，余额不足的拒单会把成功率拉低，告警天天响。', ref: ['m09-10', 'm09-8'] },
    { sub: '可观测性与告警', q: '值班一晚收到上百条告警，大部分不用处理。你怎么治理告警？什么是多窗口燃烧率（Burn Rate）告警？', lv: '中', type: '八股',
      pts: ['按症状告警、按原因诊断：会叫醒人的告警只针对用户能感知的症状（成功率、延迟、充提卡住）；CPU 高、单个 Pod 重启这类原因指标放看板或转工单。', '每条叫醒人的告警必须可行动：有负责人、有 runbook 链接、写明第一步做什么；连续几周没人处理的告警，降级或删除。', '降噪手段：Alertmanager 的分组（<code>group_by</code>）、抑制（inhibit，上游挂了就不再报下游）、静默（变更窗口内）；规则里用 <code>for</code> 持续时间过滤抖动。', '燃烧率 = 实际错误率 ÷ SLO 允许的错误率。30 天 SLO 常用两档呼叫：1 小时窗口燃烧率 > 14.4（烧掉 2% 预算）、6 小时窗口 > 6（烧掉 5%）；每档再配一个短窗口（5 分钟、30 分钟）确认问题还在，恢复后告警能及时消失。', '度量告警质量：每周告警数、可行动比例、误报率、平均确认时间（MTTA），定期评审。'],
      fu: ['低流量交易对（每分钟几单）用错误率告警会出什么问题？', '告警该发到哪里：电话、IM 还是工单？按什么区分？'],
      trap: '为了不漏报，把所有指标都配成电话告警。结果值班麻木，真正的告警被淹没。', ref: ['m04-6', 'm09-10'] },
    { sub: '可观测性与告警', q: '现场写命令：从 Nginx 访问日志里找出 5xx 最多的前 10 个接口，再算出全部请求耗时的 P99。', lv: '初', type: '手写代码',
      pts: ['先确认日志格式：combined 格式里第 7 列是请求路径、第 9 列是状态码；请求耗时 <code>$request_time</code> 要在 log_format 里自己加，这里假设它在最后一列。', `5xx 排名要先去掉查询串再聚合：<code>awk '$9 ~ /^5/ {split($7, p, "?"); c[p[1]]++} END {for (k in c) print c[k], k}' access.log | sort -rn | head -10</code>。`, `P99：<code>awk '{print $NF}' access.log | sort -n | awk '{v[NR]=$1} END {i=int(NR*0.99); if (i &lt; 1) i=1; print v[i]}'</code>。数字排序必须用 <code>sort -n</code>，默认是字典序。`, '在线上机器上处理大文件要克制：轮转后的 <code>.gz</code> 用 <code>zcat</code>；先按时间窗口过滤；用 <code>nice</code> 降优先级，或者把日志拷到分析机上跑，别把生产机的 CPU 和 IO 吃满。', '说出长期方案：日志进 Loki 或 ELK，延迟用 Prometheus 直方图（histogram）算分位数，排障时不再靠 grep。'],
      fu: ['日志有 20 GB，单机 sort 太慢怎么办？', '为什么平均耗时不能代替 P99？'],
      trap: '用默认字典序排数字（10 排在 9 前面），或者不去掉查询串，同一个接口被拆成上千行。', ref: ['m04-6', 'm04-9'] },

    /* ---------- 发布与基础设施 ---------- */
    { sub: '发布与基础设施', q: '交易核心系统（网关、撮合、账本）怎么做发布变更？灰度怎么切，出问题怎么回滚？', lv: '中', type: '八股',
      pts: ['无状态服务（网关、订单、行情推送）：按用户白名单 → 1% → 10% → 100% 灰度；Kubernetes 滚动发布，readiness 探针通过才接流量；每一步看错误率和 P99 延迟，正常再放量。', '撮合有状态，同一交易对不能两个版本同时撮合：先升级备机，让它消费同一份输入日志，把输出的成交和 seq 与主机逐条比对，一致后在确定的 seq 处主备切换；按交易对灰度，先冷门交易对。新版本有意改变撮合规则时，要约定从哪个 seq 起生效。', '数据库表结构“先扩展、再收缩”：先加新列或新表，新旧代码都兼容，再迁移数据，最后删旧字段。这样任何时候都能退回上一版代码。', '回滚：发布前写好回滚方案并演练；优先用功能开关和版本化配置回退。撮合回滚是切回未升级的节点，但已经输出的成交和账本分录不能撤销，只能冲正或前向修复。', '流程：低峰窗口发布，重大行情或大活动期间冻结变更；变更单双人复核；发布期间盯业务指标（对账差异、交叉盘、推送延迟），不只看 CPU 和内存。'],
      fu: ['为什么撮合的新版本可以用“重放同一份日志、比对输出”来验证？（撮合是确定性的：同样的输入序列得到同样的输出。）', '给账本表加字段，代码和表结构谁先上线？'],
      trap: '把撮合当成无状态服务滚动发布，或认为“回滚就是把代码换回去”。已经产生的成交和分录回滚不了，只能冲正或前向修复。', ref: ['m09-10', 'm09-5'] },
    { sub: '发布与基础设施', q: '大行情前临时扩容，行情推送服务的新 Pod 一直 CrashLoopBackOff，老 Pod 正常。你怎么排查？', lv: '初', type: '场景排障',
      pts: ['先看现象：<code>kubectl get pod</code> 看重启次数；<code>kubectl describe pod</code> 看 Last State 的退出码和 Events；<code>kubectl logs --previous</code> 看上一次崩溃前的日志（当前容器刚重启，日志可能是空的）。', '读退出码：137 表示被 SIGKILL，常见是 OOMKilled（超过内存 limit）；1 一般是应用自己报错退出；如果是探针失败被杀，Events 里会写 Liveness probe failed。', '对比新旧 Pod 差在哪：镜像版本、ConfigMap/Secret 是否已更新、调度到的新节点是否缺内核参数或存储挂载、启动时连 Redis/Kafka 是否因连接数上限被拒。', '常见根因：启动要加载全量订单簿快照，内存 limit 不够，或 liveness 探针的等待时间太短、还没加载完就被杀。改法：加 <code>startupProbe</code>，readiness 和 liveness 分开配置。', '止血：新 Pod 起不来就先保住老 Pod，暂停滚动替换；网关按连接数限流。改进：大行情前提前扩容，不要指望 HPA 在高峰时才拉起实例。'],
      fu: ['readiness 探针失败和 liveness 探针失败，后果有什么不同？', 'HPA 为什么跟不上大行情的突发流量？'],
      trap: '只看当前日志而不看 <code>--previous</code>；或把 liveness 探针指向会检查下游的健康接口，下游一抖，所有 Pod 被一起重启。', ref: ['m04-6', 'm09-8'] },
    { sub: '发布与基础设施', q: '你们用 Terraform 管理交易所的云资源。state 怎么存？怎么防止一次误操作删掉生产数据库？', lv: '中', type: '八股',
      pts: ['state 放远端并加锁：例如 S3（开启版本控制和加密）加锁（DynamoDB 表，或较新版本支持的 S3 原生锁），或 Terraform Cloud。不能放个人电脑，也不能提交到 Git，state 里可能有明文密码。', '按环境和爆炸半径拆分：生产和测试分开 state；数据库、网络这类“地基”和应用层分开，一次 apply 的影响范围有限。', '变更走评审：PR 里自动跑 <code>terraform plan</code> 并贴出结果（如用 Atlantis），评审重点看 destroy 和 replace（<code>-/+</code>）；生产 apply 只由 CI 用受限角色执行，个人没有直接写权限。', '防删两层都要有：代码里关键资源加 <code>lifecycle { prevent_destroy = true }</code>；云端开删除保护（如 RDS 的 deletion_protection）并保留备份。', '漂移（drift）：有人在控制台手改，代码就和现实不一致。定期跑 plan 检测漂移；紧急手改后要回写到代码。'],
      fu: ['plan 显示要 replace 一个数据库实例，可能是什么原因？你怎么处理？', '数据库密码怎么交给 Terraform？state 里会不会出现明文？'],
      trap: '只说“我们 apply 前会看一眼 plan”：没有远端锁、没有权限隔离、没有删除保护，一次手滑就能删库。', ref: ['m04-6', 'm04-12'] },
    { sub: '发布与基础设施', q: '大行情开始后，WebSocket 行情推送网关的新连接大量超时，已建立的连接基本正常，机器 CPU 只有 30%。你怎么查？', lv: '高', type: '场景排障',
      pts: ['分层看：负载均衡（LB）的新建连接数和后端健康状态 → 节点内核 → 应用。节点上用 <code>ss -s</code> 看连接总数和各状态数量，用 <code>nstat -az | grep -E "ListenOverflows|ListenDrops"</code> 看监听队列是否溢出。', '连接跟踪表满：<code>dmesg</code> 出现 <code>nf_conntrack: table full, dropping packet</code>，说明新包被内核丢掉；对比 <code>nf_conntrack_count</code> 和 <code>nf_conntrack_max</code>。', '句柄和队列：进程的打开文件上限（<code>cat /proc/PID/limits</code> 看 Max open files）；listen backlog 和 <code>net.core.somaxconn</code>；应用 accept 太慢也会让队列溢出。', '为什么偏偏大行情出事：少数实例变慢，客户端断开后不做退避、立刻重连，形成重连风暴（Thundering Herd），新建连接速率远高于平时。', '处置与改进：临时调大对应参数、扩实例、在 LB 上限制新建连接速率；长期让客户端做指数退避加随机抖动，把 conntrack 使用率和队列溢出计数加进告警，压测加入“全部客户端同时重连”场景。'],
      fu: ['K8s 节点上的 conntrack 上限是谁设置的？（kube-proxy 默认按 CPU 核数设置，也可以用 sysctl 改。）', '把 <code>nf_conntrack_max</code> 调得很大有什么代价？'],
      trap: '看 CPU 不高就说“不是机器的问题”，或者只加 Pod 不看内核计数器。重连风暴不解决，加多少实例都会被打满。', ref: ['m09-8', 'm09-10'] },

    /* ---------- 节点与链上基础设施 ---------- */
    { sub: '节点与链上基础设施', q: '以太坊要做硬分叉升级（例如 2025 年的 Pectra、Fusaka），交易所运维要怎么准备和执行？', lv: '中', type: '八股',
      pts: ['跟公告：关注以太坊基金会和各客户端团队的升级公告，记下激活的 epoch 和时间、各客户端的最低版本。执行层和共识层客户端都要升级，验证者节点还要单独确认。', '先测后上：在公共测试网和内部预发环境先升级，跑完充值、提币、余额查询全流程；检查签名库和交易构造是否要适配（新交易类型、gas 规则变化）。', '激活前全部完成：节点池分批滚动升级，每批确认同步正常、对等节点数正常再继续。分叉激活后，没升级的节点会停在分叉前或跟错链，所以“激活后再回滚”不是选项。', '业务配合：常见做法是在激活前后暂停该链充提，激活后确认正常出块、最终性（finality）正常、余额和入账抽查无误，再恢复。', '激活时盯盘：值班在线，盯区块高度、最终性、对等节点数和客户端日志；预案里写好某个客户端出 bug 时切到另一个客户端实现（客户端多样性）。'],
      fu: ['为什么客户端多样性对交易所也重要？', '分叉激活后发现有一台节点没升级，会出现什么现象？扫块服务会受什么影响？'],
      trap: '只升级执行层客户端，忘了共识层；或者以为“出问题再回滚旧版本”，激活后旧版本已经跟不上主网。', ref: ['m04-6', 'm04-3', 'm04-14'] },
    { sub: '节点与链上基础设施', q: '设计交易所的多链节点平台：支撑 30 多条链的充值扫块、提币广播和余额查询，要求单个节点或单家服务商故障不影响业务。', lv: '高', type: '系统设计',
      pts: ['分层：每条链“自建节点池 + 至少两家服务商”，前面是统一的 RPC 网关；业务服务只访问网关，不直连某台节点。', '网关职责：按高度落后和错误率做健康检查与熔断；按请求类型路由（历史查询去归档节点、最新读去健康池、发交易多路广播）；同一业务会话粘滞或按块号查询，避免读到“回退”的余额。', '节点生命周期：IaC 和统一镜像部署；定期做快照，新节点从快照启动，不从零同步；按链的数据增长预留磁盘并告警；升级有 runbook 和分批策略。', '统一监控：每条链同一套指标（高度落后、块时间戳延迟、对等节点数、RPC 延迟和错误率、扫块进度）；按链分级，主流链 7×24 呼叫，长尾链工作时间处理。', '成本取舍：充值量大的主流链自建，长尾链用服务商；归档节点很贵，只给需要历史状态的链建；每条链写清 RTO 和降级方式（例如暂停该链充提）。'],
      fu: ['扫块服务切换上游后，怎么保证不漏块、不重复入账？', '服务商按请求量计费，怎么控制成本？'],
      trap: '画一堆节点，却说不出健康判断依据和切换规则；或者让业务服务直连某一台节点，节点一挂业务就挂。', ref: ['m04-8', 'm04-9', 'm04-6', 'm01-8'] },

    /* ---------- 容量与中间件 ---------- */
    { sub: '容量与中间件', q: '成交消息的 Kafka 消费组积压（consumer lag）持续上涨，下游清算和行情推送都在延迟。你怎么处理？', lv: '中', type: '场景排障',
      pts: ['先看积压在哪：<code>kafka-consumer-groups.sh --describe --group &lt;组名&gt;</code> 看每个分区的 lag，区分是所有分区都在涨，还是少数热点分区在涨。', '区分原因：消费者处理变慢（下游数据库慢、GC 停顿）；消费组反复重平衡（rebalance），常因单批处理时间超过 <code>max.poll.interval.ms</code> 被踢出组；生产速率突增；分区倾斜（按交易对做 key，热门交易对集中在一个分区）。', '扩容有边界：一个分区同一时刻只能被组内一个消费者消费，消费者数超过分区数没用；临时加分区会改变 key 到分区的映射，破坏同一交易对的顺序，交易链路上不能随手加。', '处置分两类：行情推送这类只要最新数据的消费者，可以跳到最新位点；清算这类必须逐条处理的不能跳，只能修好慢的下游、调小每批条数后追，追的时候限速保护下游。', '改进：除了 lag 条数，再监控“最旧未消费消息的年龄”，它更直观；分区数按峰值的倍数提前规划。'],
      fu: ['清算消费者为什么不能跳过积压？跳过会发生什么？', '消费者处理完但提交位点前崩溃，重启后会怎样？下游怎么防重复？'],
      trap: '直接加消费者或加分区。消费者多于分区是白加；加分区会打乱同一交易对的消息顺序。', ref: ['m09-6', 'm09-8', 'm09-10'] },
    { sub: '容量与中间件', q: '运营说下周五 20:00 上线一个热门新币，预计开盘流量是平时峰值的 5–10 倍。你作为 SRE 怎么准备？', lv: '高', type: '系统设计',
      pts: ['先量化：参考历史上新币开盘的流量曲线，估算下单 QPS、WebSocket 连接数、行情消息量、充值入账量；确认是现货还是合约、上几个交易对。', '压测找瓶颈：录制真实流量按目标倍数回放，在类生产环境压到出问题，找出第一个扛不住的组件（常见是单交易对撮合、推送网关、账本热点）；只压网关没有意义。压测数据要和生产账本、风控模型隔离。', '预扩容与隔离：开盘前把无状态服务扩到位并预热（HPA 来不及）；热门交易对放独立撮合实例和独立推送分组，避免拖累其他交易对；开盘前后冻结其他变更。', '保护措施：网关限流、新建连接限速；准备好降级开关（关闭非核心功能）；开盘相关的撮合规则（如价格保护）由撮合团队负责，SRE 确认开关和回退路径可用。', '当天作战：开盘前跑检查清单、开作战室，明确 IC 和“暂停该交易对”的决策人；开盘后盯核心 SLI；事后对比预估和实际流量，修正容量模型。'],
      fu: ['压测发现瓶颈是单交易对撮合，SRE 能做什么？', '如果开盘后 5 分钟推送延迟超标，你会先动哪个开关？'],
      trap: '只说“多加机器”：没有量化，没有压测找瓶颈。单交易对撮合是串行的，加机器没用。', ref: ['m09-10', 'm09-5', 'm09-2'] },
  ],
  en: [
    { q: 'How would you define SLIs and SLOs for the order path, and how do you use the error budget?', zh: '给交易所的下单链路定 SLI 和 SLO，错误预算（Error Budget）怎么用？',
      pts: ['Measure SLIs from the user’s side: order success rate excluding business rejects like insufficient balance, order-to-fill P99 latency, and market data delay.', 'An SLO is the target over a rolling 30-day window, for example 99.95% success, and the internal SLO should be stricter than the external SLA.', 'The error budget is one minus the SLO; 99.95% over 30 days is about 21.6 minutes of full downtime.', 'Agree the budget policy with dev and product in advance: ship normally while there is budget, and freeze non-urgent changes when it runs low.', 'Set different targets per path, and look at high-volatility periods separately because a 30-day average hides them.'],
      fu: 'Why not just set the SLO to 100%?' },
    { q: 'You scale out before a big market move, and the new market data pods are stuck in CrashLoopBackOff while the old ones are fine. How do you debug it?', zh: '大行情前临时扩容，行情推送服务的新 Pod 一直 CrashLoopBackOff，老 Pod 正常。你怎么排查？',
      pts: ['Start with kubectl describe pod for the exit code and events, and kubectl logs --previous for the crash before the restart.', 'Read the exit code: 137 is SIGKILL, often OOMKilled; 1 is usually an app error; probe kills show up as Liveness probe failed in events.', 'Diff new and old pods: image version, ConfigMap or Secret changes, node differences, and connection limits on Redis or Kafka.', 'A common cause is loading a full order book snapshot at startup, so add a startupProbe and separate readiness from liveness.', 'To stop the bleeding, pause the rollout, keep the old pods serving, and rate limit connections at the gateway.'],
      fu: 'What’s the difference between a failed readiness probe and a failed liveness probe?' },
    { q: 'BTC drops 10% in ten minutes, users can’t place or cancel orders in time, and P99 order latency goes from milliseconds to seconds. Walk me through how you handle it.', zh: '大行情时（例如 BTC 十分钟内跌 10%），用户反馈下单卡、撤单不及时；监控显示下单到成交回报的 P99 延迟从毫秒级涨到秒级，行情推送也明显滞后。你怎么止血、怎么定位？',
      pts: ['Declare a P1, open the incident channel, and have an incident commander coordinate instead of debugging.', 'Stop the bleeding: rate limit by user and by trading pair, and turn off non-core features to protect order, cancel and withdrawal.', 'Break latency down by stage, from gateway queueing to fund freezing, matching input lag and push delay, and find the first stage that slowed down.', 'Common causes are a saturated single-threaded pair, hot ledger rows, a slow sync dependency, or slow WebSocket clients; don’t skip risk checks or restart the matching primary.', 'Release the backlog in batches, then write a postmortem with a timeline, root cause, load tests at peak multiples and per-stage latency alerts.'],
      fu: 'One pair’s matching thread is maxed out. Can you temporarily split it across threads?' }
  ],
  hands: [
    { t: '手写：多节点高度巡检脚本', time: '45 分钟', prompt: '<p>交易所的以太坊 RPC 池里有 2 台自建节点和 2 家服务商。用 Python（只用标准库）写一个巡检脚本：并发调用每个端点的 <code>eth_blockNumber</code>，以所有成功返回的最高高度为参考，输出每个端点的高度、落后块数、响应耗时和状态。落后 &gt; 3 块为 WARN，&gt; 10 块或请求失败为 CRIT。脚本退出码 0/1/2 分别表示 OK/WARN/CRIT，方便接入 cron 或告警系统。</p>',
      ans: () => `<p>思路：每个端点一个线程并发请求，单个请求有超时，任何异常都要被捕获成“失败”而不是让脚本崩溃。参考高度至少要两个来源回答才可信。</p>${code('PYTHON', `
import json, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

ENDPOINTS = {
    "self-geth-1": "http://10.0.1.11:8545",
    "self-geth-2": "http://10.0.1.12:8545",
    "provider-a": "https://rpc.provider-a.example/v1/KEY",
    "provider-b": "https://rpc.provider-b.example/v1/KEY",
}
WARN_LAG, CRIT_LAG = 3, 10

def block_number(url, timeout=3.0):
    body = json.dumps({"jsonrpc": "2.0", "id": 1,
                       "method": "eth_blockNumber", "params": []}).encode()
    req = urllib.request.Request(url, data=body,
                                 headers={"Content-Type": "application/json"})
    t0 = time.monotonic()
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = json.load(resp)
    if "error" in data:
        raise RuntimeError(data["error"])
    return int(data["result"], 16), time.monotonic() - t0

def probe(item):
    name, url = item
    try:
        height, rtt = block_number(url)
        return name, height, rtt, None
    except Exception as e:          # 超时、连接失败、JSON-RPC 错误都算失败
        return name, None, None, str(e)[:80]

def main():
    with ThreadPoolExecutor(max_workers=len(ENDPOINTS)) as pool:
        results = list(pool.map(probe, ENDPOINTS.items()))
    heights = [h for _, h, _, _ in results if h is not None]
    if len(heights) < 2:
        print("CRIT: fewer than 2 sources answered, no trusted reference")
        return 2
    ref = max(heights)
    worst = 0
    for name, h, rtt, err in sorted(results):
        if err:
            print(f"{name:12} CRIT  down: {err}")
            worst = 2
            continue
        lag = ref - h
        level = 2 if lag > CRIT_LAG else 1 if lag > WARN_LAG else 0
        worst = max(worst, level)
        status = ["OK", "WARN", "CRIT"][level]
        print(f"{name:12} {status:5} height={h} lag={lag} rtt={rtt * 1000:.0f}ms")
    return worst

if __name__ == "__main__":
    sys.exit(main())
`)}<p>复杂度：O(N) 次网络请求，并发执行，总耗时约等于最慢端点的耗时（上限是超时时间）。</p><p>面试官常追问的改进：① 用 <code>max</code> 做参考，一个返回错误高度的源会让所有节点“落后”，可改成取第二高或要求两个源相差不超过 1 块；② 只看高度不够，再加最新块时间戳延迟，能发现“整条链停止出块”；③ 长期运行应改成 exporter，暴露 <code>eth_node_head_block</code>、<code>eth_reference_head_block</code> 等指标给 Prometheus，由告警规则判断，而不是脚本自己判断；④ URL 里的 API Key 不能写进代码，要从环境变量或密钥管理系统读取，日志里也要脱敏。</p>`,
      rubric: ['正确性：十六进制高度正确转换；参考高度只用成功的结果；退出码与最严重状态一致', '健壮性：每个请求有超时；捕获全部异常，单个端点失败不影响其他端点；可信来源不足时明确报 CRIT', '并发：用线程池或 asyncio 并发请求，而不是串行逐个等待', '工程意识：能说出 max 作参考的缺陷、时间戳延迟指标、改造成 exporter，以及 API Key 不落代码'] },
    { t: '手写：下单接口的 SLO 燃烧率告警规则', time: '30 分钟', prompt: '<p>下单接口 <code>order-api</code> 的 SLO 是 30 天内 99.9% 的请求成功（5xx 算失败，余额不足等 4xx 不算）。指标是 <code>http_requests_total{service="order-api", code="..."}</code>。请写 Prometheus 规则：先写记录规则（recording rule）算出不同窗口的错误率，再写两档会呼叫值班的燃烧率告警，并解释阈值是怎么来的。</p>',
      ans: () => `<p>错误预算 = 1 − 99.9% = 0.1%。燃烧率 14.4 持续 1 小时，正好烧掉 30 天预算的 2%（14.4 × 1 ÷ 720）；燃烧率 6 持续 6 小时，烧掉 5%（6 × 6 ÷ 720）。每档再用一个短窗口确认问题仍在发生，恢复后告警会很快消失。</p>${code('YAML', `
groups:
- name: order-api-slo
  rules:
  # 各窗口错误率 = 5xx 请求速率 / 全部请求速率
  - record: order_api:error_ratio:rate5m
    expr: |
      sum(rate(http_requests_total{service="order-api",code=~"5.."}[5m]))
      / sum(rate(http_requests_total{service="order-api"}[5m]))
  - record: order_api:error_ratio:rate30m
    expr: |
      sum(rate(http_requests_total{service="order-api",code=~"5.."}[30m]))
      / sum(rate(http_requests_total{service="order-api"}[30m]))
  - record: order_api:error_ratio:rate1h
    expr: |
      sum(rate(http_requests_total{service="order-api",code=~"5.."}[1h]))
      / sum(rate(http_requests_total{service="order-api"}[1h]))
  - record: order_api:error_ratio:rate6h
    expr: |
      sum(rate(http_requests_total{service="order-api",code=~"5.."}[6h]))
      / sum(rate(http_requests_total{service="order-api"}[6h]))

  # 快烧：1 小时烧掉 2% 预算，立即呼叫
  - alert: OrderApiErrorBudgetFastBurn
    expr: |
      order_api:error_ratio:rate1h > (14.4 * 0.001)
      and
      order_api:error_ratio:rate5m > (14.4 * 0.001)
    for: 2m
    labels: { severity: page }
    annotations:
      summary: "order-api 错误预算快速燃烧（1h 燃烧率 > 14.4）"
      runbook: "https://wiki.example/runbooks/order-api-errors"

  # 慢烧：6 小时烧掉 5% 预算，也要呼叫
  - alert: OrderApiErrorBudgetSlowBurn
    expr: |
      order_api:error_ratio:rate6h > (6 * 0.001)
      and
      order_api:error_ratio:rate30m > (6 * 0.001)
    for: 15m
    labels: { severity: page }
    annotations:
      summary: "order-api 错误预算持续燃烧（6h 燃烧率 > 6）"
      runbook: "https://wiki.example/runbooks/order-api-errors"
`)}<p>要能主动说出的局限：① 交易所流量有明显波峰波谷，低峰时请求很少，几个错误就会让错误率跳很高，可以加最小请求量条件，或改用按请求数而不是比例的规则；② 这两条只管成功率，延迟 SLO 要另写一组（用直方图的 <code>_bucket</code> 算“超过阈值的请求占比”）；③ 更慢的燃烧（例如 3 天烧掉 10%）适合发工单，不要打电话。</p>`,
      rubric: ['正确性：错误率的分子分母标签一致；5xx 用正则匹配；阈值等于燃烧率 × 错误预算', '能算出 14.4 和 6 的来历（占 30 天预算的 2% 和 5%）', '每条告警都有长短两个窗口，并能解释短窗口的作用', '告警带 severity 和 runbook；能说出低流量、延迟 SLO 和工单级告警的处理方式'] }
  ],
  proj: {
    best: [
      ['多上游 RPC 网关 + Prometheus 监控：健康检查、熔断摘除、自动切换，带高度落后告警和 Grafana 面板', '你理解交易所为什么不能依赖单一节点，会做健康判断和切换，也会写告警', ['m04-8', 'm04-9', 'm04-6']],
      ['在迷你 CEX 上做 SLO 与混沌演练：定义下单 SLI/SLO，写燃烧率告警，演练杀撮合主、制造 Kafka 积压，并写成报告', '你能把可靠性方法落到交易系统上，知道有状态组件坏了怎么办', ['m09-12', 'm15-2', 'm09-10']],
      ['自建以太坊节点（执行层 + 共识层）的 IaC 仓库与升级 runbook：Terraform/Docker 部署、快照恢复、硬分叉升级步骤', '你真的运维过节点，而不只是调过服务商 API', ['m04-6', 'm04-13']],
      ['一份公开的事故复盘：可以是自己演练出来的事故，按时间线、根因、改进项完整写出', '你有清晰的事故处理思路和书面表达，这是主管面最看重的', ['m09-10', 'm16-4']],
    ],
    resume: '<ul><li>负责交易系统 7×24 值班与事故处理：主导制定 P0–P3 事故分级和 IC 流程，推动下单链路落地 SLO 与燃烧率告警，告警量从每周约 400 条降到约 60 条，可行动比例从约 20% 提升到约 85%，核心链路 MTTR 从 40 分钟降到 15 分钟。</li><li>搭建覆盖 12 条链的节点平台：自建节点 + 两家服务商经统一 RPC 网关接入，按高度落后自动摘除；新节点从快照启动，恢复时间从约 2 天缩短到约 3 小时；全年因节点问题导致的充值延迟事件从 9 次降到 2 次。</li></ul><p>以上数字是写法示范，请换成你自己能被追问细节的真实数据。</p>',
    avoid: ['只列工具清单（“熟悉 K8s、Prometheus、Terraform、Ansible……”），没有一个说明规模和结果的例子', '写“负责系统稳定性”却没有 SLO、MTTR、告警量等任何数字', '把团队的成果写成个人的，面试官一追问细节就露馅', '写了“运维过以太坊节点”，却说不清执行层和共识层的关系、节点落后怎么判断', '在简历或作品里贴出真实的内网地址、API Key 或服务器截图，安全意识直接扣分'],
  },
  mock: { scene: '技术一面 · 60 分钟 · 交易运维组（排障轮）', turns: [
    ['面', '假设你在值班。大行情刚开始，告警说 WebSocket 行情推送网关的新连接大量超时，已经连上的用户基本正常，网关机器 CPU 30% 左右。你第一步做什么？'],
    ['差', '先把网关的 Pod 扩一倍，然后滚动重启一下，一般就好了。', '没收集任何证据就动手。扩容可能有效，但不知道为什么有效；滚动重启会把已连接的正常用户也断开，引发更多重连，可能让情况更糟。'],
    ['好', '先确认影响面和定级：新连接失败但老连接正常，属于核心功能部分降级，我按 P1 处理，通知 IC。然后分层看：LB 上新建连接数和后端健康状态有没有异常；挑一台网关节点看 <code>ss -s</code> 的连接状态分布、<code>nstat</code> 里 ListenOverflows 有没有涨、<code>dmesg</code> 有没有内核丢包信息。在这之前我不会重启，因为会把正常连接也断掉。', '先定级、通知 IC，再按层收集证据；主动说明为什么不重启，体现了对副作用的判断。'],
    ['面', '好，dmesg 里刷屏 nf_conntrack: table full, dropping packet。怎么办？'],
    ['好', '这说明连接跟踪表满了，新连接的包被内核直接丢掉，所以新连接超时、老连接没事。止血：先在一台节点上调大 <code>nf_conntrack_max</code>，确认新连接恢复后再推到其他节点，同时扩实例分担连接；这是生产变更，我会在应急群里说明并记录。调大会多占内存，要按节点内存算一个上限，不是越大越好。', '解释了现象和根因的对应关系；先单台验证再推广；提到变更要记录和代价，符合交易所的变更纪律。'],
    ['面', '为什么平时没事，偏偏大行情出事？'],
    ['差', '因为大行情时用户多了。', '只是复述现象。用户多了是事实，但没解释为什么新建连接会多到把表打满，也提不出能防止下次再发生的措施。'],
    ['好', '我怀疑是重连风暴：行情一来消息量暴涨，有几个网关实例变慢，客户端心跳超时后断开，又没有退避、立刻重连，新建连接速率比平时高一两个数量级，conntrack 里堆满了半开和 TIME_WAIT 条目。我会用新建连接速率和 conntrack 计数的曲线去验证这个猜测，而不是直接当结论。', '给出了具体机制，并说明要用数据验证，而不是把猜测当结论。'],
    ['面', '假设猜对了，事后你会推动哪些改进？'],
    ['好', '分三类。客户端：重连加指数退避和随机抖动，交给客户端团队，写进复盘改进项并约定期限。服务端：LB 上限制新建连接速率，conntrack 使用率超过 80% 告警，ListenOverflows 增长告警。验证：压测里加“全部客户端同时重连”场景，大行情前做容量检查。复盘按时间线写，每项改进有负责人和截止日期。', '改进项分层、可落地、有负责人；把同类问题变成告警和压测场景，而不是只调一次参数。'],
    ['面', '最后一个问题：如果当时你没在 dmesg 里看到任何东西呢？'],
    ['好', '那就继续往上查：看进程的打开文件上限是不是到了，<code>/proc/PID/limits</code> 和当前句柄数对比；看 accept 队列和 <code>somaxconn</code>；再看应用自己的指标，比如 accept 循环是不是被慢连接拖住。每一步都先看数据，排除一层再查下一层。', '面对“假设不成立”时，能给出下一层的排查路径，体现了系统化的排障方法，而不是只背过一个答案。'],
  ] },
  ask: [
    '值班怎么排？一个月轮几次，有没有跨时区接力和值班补贴？（判断真实工作强度。）',
    '最近一次 P1 事故是什么，复盘后落地了哪些改进？（看团队有没有真正的复盘文化。）',
    'SRE 和开发怎么分工？服务的 SLO 谁负责，错误预算用完时 SRE 能不能叫停发布？（看 SRE 在团队里的话语权。）',
    '节点是自建为主还是服务商为主，大概覆盖多少条链？（决定你的日常工作是节点运维还是平台建设。）',
    '基础设施有多少是用 IaC 管的？生产变更走什么审批流程？（手工操作多意味着事故多、值班累。）',
    '这个岗位入职后前三个月最希望解决的问题是什么？（判断期望是否现实，也方便你准备入职计划。）',
  ],
  red: [
    '一个人包全部值班，没有轮换、没有补贴，面试官还说“出事了大家都会上”',
    '入职前就要求你用个人身份注册云账号或交易所账户、帮公司代收代付资金，或替公司保管私钥和助记词',
    '招聘方只在 Telegram 等私聊里沟通，要求你下载并运行一个“测试项目”或安装指定软件：这是针对 Web3 求职者的常见恶意软件投递手法，只在隔离环境里看代码，不要在自己的电脑上运行',
    '说不清公司主体和牌照所在地，面试官回避合规、审计相关问题',
    '面试中透露生产权限很随意：人人有 root、私钥或数据库密码以明文放在服务器或群聊里',
  ],
  check: [
    '能 3 分钟讲完自己的一次事故：影响、时间线、止血、根因、改进项，带数字',
    '能说出事故分级、IC 的职责，以及“资金类事故先暂停提币”的原因',
    '能给下单链路定 SLI/SLO，算出 99.9% 和 99.95% 的 30 天错误预算',
    '能写出一条带长短窗口的燃烧率告警，并解释 14.4 和 6 的来历',
    '能不查资料写出 awk 统计 5xx 接口和 P99 的命令',
    '能按退出码和 Events 排查 CrashLoopBackOff，说清 startup、readiness、liveness 探针的区别',
    '能用 ss、nstat、dmesg 分层排查“新连接超时”，并解释重连风暴',
    '能判断“节点落后”是链、节点还是扫块服务的问题，并说出切换上游的步骤',
    '能说清为什么撮合不能像无状态服务那样滚动发布，Kafka 为什么不能随手加分区',
    '手里有一个能演示的作品：RPC 网关监控、节点 IaC 仓库或迷你 CEX 演练报告',
  ],
  sources: [
    ['Bybit：Senior Principal SRE（混沌工程，Greenhouse）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4948647101'],
    ['OKX：Senior Engineer - SRE Engineer（Built In，2026-04 已下线）', 'https://builtin.com/job/senior-engineer-sre-engineer/7794453'],
    ['Kraken：Sr. Site Reliability Engineer - CIE（DCG 职位板）', 'https://jobs.dcg.co/companies/kraken/jobs/68054689-sr-site-reliability-engineer-cie'],
    ['V2EX：区块链节点运维工程师（DevOps / SRE）招聘帖', 'https://www.v2ex.com/t/1210793'],
    ['Blind：SRE 面试排障轮讨论', 'https://www.teamblind.com/post/coinbase-sre-interview-za5qrql7'],
    ['Google SRE Workbook：Alerting on SLOs（燃烧率告警）', 'https://sre.google/workbook/alerting-on-slos/'],
  ]
});
})();
