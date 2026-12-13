/* ---------- M22 基础设施与运维 · 基础设施与 SRE：M22.2 DevOps 工程师 ---------- */
(() => {
CUR = 'm22-2';
roleGuide({ id: 'm22-2', role: 'DevOps 工程师', nav: 'DevOps 工程师', title: 'M22.2 DevOps 工程师：面试指导', desc: 'CI/CD 流水线与镜像签名、密钥注入、Kubernetes 排障与版本升级、Terraform state、Kafka 与 etcd 中间件、云成本；12 道高频题',
  alias: ['DevOps Engineer', '运维开发工程师', '云平台工程师', 'Kubernetes 工程师', 'Cloud Infrastructure Engineer', 'Platform Engineer', '运维工程师'],
  week: ['处理扩容、开权限、新建环境这类工单，能写成 Terraform 或流水线的就不手点控制台。', '升级一个 Kubernetes 集群小版本或一组节点，按 runbook 先灰度一个节点池。', '排查一次流水线失败或镜像拉取慢，顺手把缓存和超时配置改好。', '看云账单，找出闲置实例和过大的规格，提交降本改动。', '值班时处理 Pod 重启、磁盘满、证书过期这类基础设施告警。'],
  not: '不定业务 SLO、不主导事故复盘，那是 <a href="#m22-1">M22.1 SRE 工程师</a>；不调数据库参数和慢 SQL，那是 <a href="#m22-3">M22.3 数据库运维工程师（DBA）</a>；不写业务功能。专管区块链节点集群和 RPC 的岗位见 <a href="#m22-7">M22.7 区块链节点 SRE（节点平台运维）</a>。和 SRE 最容易混：很多交易所把两个名字混用，Bybit 甚至用同一段中间件运维 JD 同时挂了 SRE、DevOps、Cloud Network 几个职位名，投递前一定读职责原文。',
  duties: [
    ['OKX Staff Kubernetes：大规模生产 Kubernetes 集群的搭建、扩容、版本升级、故障诊断和性能调优', '规划节点池和资源配额；按小版本逐个升级控制面和节点；处理调度失败、IP 耗尽、etcd 变慢', '排障题：升级后部分 Pod 一直 Pending；追问污点、亲和性、资源碎片、存储所在可用区', '一份 Kubernetes 升级 runbook + 一次在 kind 或 minikube 上演练的记录'],
    ['OKX Staff Kubernetes：阿里云与 AWS 双云运维，覆盖网络、存储、IAM、负载均衡、成本和容灾', '用 Terraform 管两朵云的 VPC、安全组、IAM；定期做跨云备份恢复演练；每月出成本报告', '问 Terraform state 怎么存、怎么防误删；问一个月账单涨了 40% 怎么查', '一个用 Terraform 部署 RPC 网关的仓库，README 写清 state 后端；参考 <a href="#m04-9">M04.9</a>'],
    ['OKX DevOps / SRE：维护研发基础设施（GitLab、Nexus、Sonar）和 CI/CD 工具链，管理多云监控与告警', '维护 GitLab Runner 和制品库，优化构建缓存；把监控采集和告警路由统一到一套 Prometheus + Grafana', '设计一条从提交到生产的流水线，问每一步卡什么、镜像怎么签名、密钥放哪', '一个带测试、镜像扫描、签名和分环境发布的流水线配置文件'],
    ['Bybit Principal DevOps：ZooKeeper、etcd、Nacos、Kafka 等中间件的部署、升级、监控和排障', '按 SOP 升级 Kafka 集群；监控 etcd 延迟和数据库大小；写巡检脚本每天出报告', '问 Kafka 加分区的影响、etcd 磁盘慢会怎样、消费积压怎么处理', '在 <a href="#m09-12">M09.12</a> 迷你 CEX 上做过一次 Kafka 积压演练的记录'],
    ['Fireblocks DevOps Team Leader、Ripple Senior DevOps：开发运维自动化与平台，提供自助服务，消除重复手工操作', '把建环境、开权限、扩容做成自助流程或 PR 模板；统计每月省下的工单数', '让你挑一个重复操作讲怎么自动化，追问失败回滚和审计', '一个自动化小工具仓库，附使用前后的工单数对比'],
  ],
  lv: ['Linux、Docker、Kubernetes 常用命令和排障；写 Shell 或 Python 脚本；讲清一条 CI/CD 流水线的每一步。RREX、Bitget 这类岗位一般写 3 年以上运维经验。', '多考多云架构和成本、集群升级策略、IaC 规范和权限治理、平台化（让研发自助）；OKX 的 Staff 岗和 Fireblocks 的团队负责人岗还考任务拆分、值班排班和跨团队推动。'],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '管过的集群规模、云平台、值班经历、工作地与远程、期望薪资', '说不清集群有多少节点、多少服务；只用过控制台没写过 IaC'],
    ['在线编码 / 脚本题', '在线平台或共享编辑器 45–60 分钟', 'Shell 或 Python：日志统计、调接口巡检、批量处理文件', '不处理超时和异常；数字用字典序排序'],
    ['技术一面：Kubernetes 与 Linux 排障', '60 分钟，给症状逐步追问', 'CrashLoopBackOff、Pending、镜像拉取失败、节点 NotReady、磁盘满', '只会删 Pod 重来；说不出 <code>describe</code> 和 <code>logs --previous</code> 各看什么'],
    ['技术二面：流水线与基础设施设计', '60 分钟，白板或在线画图', 'CI/CD 全流程、密钥管理、Terraform 组织方式、集群升级方案', '生产密钥写在 CI 变量里；没有回滚方案'],
    ['主管面 / HR 终面', '45–60 分钟', '讲一次你推动的自动化或平台化项目；值班与协作；薪资结构', '成果没有数字；把“写过几个脚本”说成“做了平台”'],
  ],
  roundsNote: '<p>国内团队多为 2–3 轮技术 + HR；海外团队常有一轮在线编码或带回家的小作业（例如写一个 Terraform 模块或修一个 Helm Chart）。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p><p>岗位名很乱：“运维工程师”“云平台工程师”“Kubernetes 工程师”经常就是本篇的岗位；如果职责里写的是 SLO、错误预算、混沌工程，去看 <a href="#m22-1">M22.1</a>。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '运维基础：Linux、容器、监控告警、发布与值班；把本页三道初级题对着真机做一遍', ['m04-15']],
      ['第 3–5 天', '在本地 kind 集群上部署 RPC 网关：写 Dockerfile、Helm 或 Kustomize、探针，演练 CrashLoopBackOff 和 Pending', ['m04-8', 'm04-9', 'm04-15']],
      ['第 6–8 天', '写一条完整流水线：测试、构建、扫描、签名、分环境发布、回滚；生产密钥改成运行时注入', ['m04-15', 'm16-4']],
      ['第 9–10 天', 'Terraform：远端 state 与锁、按环境拆分、防删除；Kafka 积压演练', ['m04-12', 'm09-12']],
      ['第 11–12 天', '完成本页实操题，把巡检脚本改成 cron 任务并接告警', ['m04-6', 'm04-8']],
      ['第 13–14 天', '按本页 12 题限时口述，找人按模拟面试对练一次', ['m16-5']],
    ],
    w4: [
      ['第 1 周', '运维基础与交易所业务：容器、监控、发布；交易所有哪些服务、哪些不能停', ['m04-15', 'm09-2', 'm09-10']],
      ['第 2 周', 'Kubernetes 实操：部署、探针、资源配额、升级演练；把 RPC 网关跑在集群上', ['m04-8', 'm04-9']],
      ['第 3 周', 'CI/CD 与密钥：流水线、镜像签名、运行时注入密钥、权限审批；读企业钱包的权限设计', ['m16-4', 'm08-9']],
      ['第 4 周（前半）', 'IaC 与中间件：Terraform 仓库、Kafka 与 etcd 的监控和排障；在迷你 CEX 上做演练', ['m04-12', 'm09-12', 'm15-2']],
      ['第 4 周（后半）', '整理作品 README，按本页 12 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    { sub: '容器与镜像', q: '写交易所服务的 Dockerfile 时，你会注意哪些事？怎么让镜像又小、构建又快、还安全？', lv: '初', type: '八股',
      pts: ['多阶段构建：在构建镜像里编译，只把产物拷到精简的运行镜像（如 distroless 或 slim），运行镜像里不带编译器和包管理器。', '利用层缓存：先拷依赖清单（<code>go.mod</code>、<code>package.json</code>）并安装依赖，再拷源码。源码改动时依赖层不必重建。', '不把密钥写进镜像：<code>ARG</code> 和 <code>ENV</code> 的值能从镜像历史里看到；构建时需要的凭据用 BuildKit 的 secret 挂载，运行时的密钥由平台注入。', '用非 root 用户运行；基础镜像固定到具体版本或摘要（digest），不用 <code>latest</code>；配好 <code>.dockerignore</code>，别把 <code>.git</code> 和本地配置打进去。', '流水线里扫描镜像漏洞，生成软件物料清单（SBOM），按严重程度卡发布。'],
      fu: ['alpine 基础镜像有什么坑？（使用 musl libc，个别依赖 glibc 的程序会出问题。）', '同一个 commit 构建两次，镜像摘要为什么可能不同？'],
      trap: '在 Dockerfile 里用 <code>ENV</code> 写数据库密码，或者以为“后面一层删掉文件”就能把前面层里的密钥去掉。', ref: ['m04-15'] },
    { sub: '容器与镜像', q: '大行情前临时扩容，行情推送服务的新 Pod 一直 CrashLoopBackOff，老 Pod 正常。你怎么排查？', lv: '初', type: '场景排障',
      pts: ['先看现象：<code>kubectl get pod</code> 看重启次数；<code>kubectl describe pod</code> 看 Last State 的退出码和 Events；<code>kubectl logs --previous</code> 看上一次崩溃前的日志（当前容器刚重启，日志可能是空的）。', '读退出码：137 表示被 SIGKILL，常见是 OOMKilled（超过内存 limit）；1 一般是应用自己报错退出；探针失败被杀时 Events 里会写 Liveness probe failed。', '对比新旧 Pod 差在哪：镜像版本、ConfigMap 和 Secret 是否已更新、调度到的新节点是否缺内核参数或存储挂载、启动时连 Redis 或 Kafka 是否因连接数上限被拒。', '常见根因：启动要加载全量订单簿快照，内存 limit 不够，或 liveness 探针等待时间太短、还没加载完就被杀。改法：加 <code>startupProbe</code>，readiness 和 liveness 分开配置。', '止血：新 Pod 起不来就先保住老 Pod，暂停滚动替换；改进：大行情前提前扩容，不要指望自动扩容在高峰时才拉起实例。'],
      fu: ['readiness 探针失败和 liveness 探针失败，后果有什么不同？', 'HPA 为什么跟不上大行情的突发流量？'],
      trap: '只看当前日志而不看 <code>--previous</code>；或把 liveness 探针指向会检查下游的健康接口，下游一抖，所有 Pod 被一起重启。', ref: ['m04-15', 'm09-8'] },
    { sub: '容器与镜像', q: '现场写命令：从 Nginx 访问日志里找出 5xx 最多的前 10 个接口，再算出全部请求耗时的 P99。', lv: '初', type: '手写代码',
      pts: ['先确认日志格式：combined 格式里第 7 列是请求路径、第 9 列是状态码；请求耗时 <code>$request_time</code> 要在 log_format 里自己加，这里假设它在最后一列。', `5xx 排名要先去掉查询串再聚合：<code>awk '$9 ~ /^5/ {split($7, p, "?"); c[p[1]]++} END {for (k in c) print c[k], k}' access.log | sort -rn | head -10</code>。`, `P99：<code>awk '{print $NF}' access.log | sort -n | awk '{v[NR]=$1} END {i=int(NR*0.99); if (i &lt; 1) i=1; print v[i]}'</code>。数字排序必须用 <code>sort -n</code>，默认是字典序。`, '在线上机器上处理大文件要克制：轮转后的 <code>.gz</code> 用 <code>zcat</code>；先按时间窗口过滤；用 <code>nice</code> 降优先级，或者把日志拷到分析机上跑。', '说出长期方案：日志进 Loki 或 ELK，延迟用 Prometheus 直方图算分位数，排障时不再靠 grep。'],
      fu: ['日志有 20 GB，单机 sort 太慢怎么办？', '为什么平均耗时不能代替 P99？'],
      trap: '用默认字典序排数字（10 排在 9 前面），或者不去掉查询串，同一个接口被拆成上千行。', ref: ['m04-15', 'm04-9'] },
    { sub: 'CI/CD 与密钥', q: '给交易所设计一条 CI/CD 流水线：从合并代码到生产，镜像怎么签名和扫描，生产密钥怎么注入，谁能按发布按钮？', lv: '高', type: '系统设计',
      pts: ['构建一次、处处部署：合并后跑单测和静态检查，构建一次镜像，用 commit 对应的不可变标签或摘要标识；测试、预发、生产用同一个镜像，只换配置。', '供应链：扫描镜像和依赖漏洞，生成 SBOM，用 cosign 一类工具签名；集群的准入策略（如 Kyverno）只放行签过名、来自自家仓库的镜像。', '密钥：CI 访问云用 OIDC 换短期凭证，不存长期 AK；生产密钥不进 CI 变量，由运行时从 Vault 或云 KMS 注入，按服务最小授权。签名私钥这类资产根本不进流水线，走 HSM 或 MPC 签名服务。', '发布：预发自动部署并跑集成测试；生产需要审批（发布人和审批人不是同一人），走金丝雀放量，失败自动回滚；回滚就是重新部署上一个摘要。交易时段的大变更和冻结期由流程卡住。', '审计：谁在什么时候发了哪个摘要到哪个环境，全部留记录；保护主分支，禁止绕过流水线直接改生产。'],
      fu: ['有人在流水线里加了一步 <code>curl | bash</code> 下载第三方脚本，你怎么看？', '紧急修复要跳过审批怎么办？'],
      trap: '把生产数据库密码和云的长期密钥放在 CI 的环境变量里，任何能改流水线的人都能把它们打印出来。', ref: ['m16-4', 'm08-9', 'm04-15'] },
    { sub: 'CI/CD 与密钥', q: 'Kubernetes 的 Secret 安全吗？交易所的服务该怎么拿到数据库密码和 API 密钥？', lv: '中', type: '八股',
      pts: ['Secret 默认只是 base64 编码，不是加密。要开 etcd 静态加密（EncryptionConfiguration，最好接云 KMS），并用 RBAC 严格限制谁能 get 和 list Secret。', '更好的做法是把密钥放在外部密钥管理（Vault、AWS Secrets Manager 等），通过 External Secrets Operator 或 CSI 驱动在运行时注入，集群里只留引用。', '能用短期凭证就不用长期密码：Pod 通过工作负载身份（如 EKS 的 IRSA）拿云权限；Vault 可以给数据库签发有效期很短的动态账号。', '挂载成文件比环境变量更好：环境变量容易出现在崩溃转储、调试输出和子进程里。', '定期轮换，并演练轮换流程；签名私钥这类高价值资产不放在通用集群里。'],
      fu: ['开发需要在本地连测试库，密码怎么给？', '密钥轮换时，正在运行的服务怎么拿到新值？'],
      trap: '说“Secret 是加密的所以安全”，或者把密钥写进 ConfigMap 和 Helm values 再提交到 Git。', ref: ['m08-9', 'm04-15'] },
    { sub: 'Kubernetes 运维', q: '节点池升级后，有一批 Pod 一直 Pending。你按什么顺序查？', lv: '中', type: '场景排障',
      pts: ['第一步永远是 <code>kubectl describe pod</code> 看 Events，调度器会写明原因，例如 <code>Insufficient cpu</code>、<code>node(s) had untolerated taint</code>、<code>didn\'t match Pod\'s node affinity</code>。', '资源不够或碎片：集群总空闲够，但没有一台节点同时满足这个 Pod 的 CPU 和内存请求；新节点池规格变小也会这样。', '污点和亲和性：新节点池带了新的污点，或者标签变了，Pod 的 nodeSelector 和亲和性匹配不上。', '存储：Pod 用的持久卷绑定在某个可用区，而那个可用区已经没有可用节点，Pod 就调度不上去。', '网络：AWS VPC CNI 这类按子网分配 IP 的插件，子网 IP 耗尽或节点达到 max pods 时，新 Pod 起不来。处理：扩子网、开前缀委派或调整节点规格。'],
      fu: ['Pending 和 ContainerCreating 卡住，排查方向有什么不同？', 'PodDisruptionBudget 在升级时起什么作用？'],
      trap: '直接加节点碰运气。如果原因是污点、亲和性或持久卷所在可用区，加多少节点都调度不上去。', ref: ['m04-15'] },
    { sub: 'Kubernetes 运维', q: 'Kubernetes 集群从 1.29 升到 1.30，集群上跑着行情推送和订单网关。写出升级前检查、顺序和回退方案。', lv: '高', type: '系统设计',
      pts: ['一次只升一个小版本，先读发布说明：哪些 API 被移除，用工具扫一遍集群里的清单有没有用到；CNI、CSI、Ingress 控制器、CoreDNS 等组件和新版本是否兼容。', '准备：备份 etcd（自建集群）；核心服务都有 PodDisruptionBudget 和足够副本，排空节点时不会同时少掉太多；集群有余量能承接被驱逐的 Pod。', '顺序：先控制面，再节点。节点按节点池分批：新建一个新版本节点池，把旧节点逐台 cordon、drain，观察无误再继续。kubelet 版本可以暂时落后控制面，但不能超前。', '业务配合：行情推送是长连接，排空节点会让客户端集体重连，要在低峰做、放慢节奏，客户端要有退避；订单网关要优雅退出，处理完在途请求再停。避开大行情和冻结期。', '回退：托管集群（如 EKS）的控制面一般不支持降级，所以回退靠“节点池保留旧版本、出问题把流量切回旧节点池”，最坏情况靠另一套蓝绿集群。升级前就要确认回退路径真的可用。'],
      fu: ['升级后某个 Helm Chart 用到的 API 版本被移除了，怎么补救？', '为什么不建议跳两个小版本一起升？'],
      trap: '把升级说成“点一下控制台”；不检查废弃 API、不设 PDB，或者以为控制面升坏了可以随时降回去。', ref: ['m04-15', 'm09-8'] },
    { sub: '基础设施即代码', q: '你们用 Terraform 管理交易所的云资源。state 怎么存？怎么防止一次误操作删掉生产数据库？', lv: '中', type: '八股',
      pts: ['state 放远端并加锁：例如 S3（开版本控制和加密）加锁，新版本的 S3 后端用 <code>use_lockfile</code> 原生加锁，旧的 DynamoDB 加锁方式已标为废弃；也可以用 Terraform Cloud。不能放个人电脑，也不能提交到 Git，state 里可能有明文密码。', '按环境和爆炸半径拆分：生产和测试分开 state；数据库、网络这类“地基”和应用层分开，一次 apply 的影响范围有限。', '变更走评审：PR 里自动跑 <code>terraform plan</code> 并贴出结果，评审重点看 destroy 和 replace（<code>-/+</code>）；生产 apply 只由 CI 用受限角色执行，个人没有直接写权限。', '防删两层都要有：代码里关键资源加 <code>lifecycle { prevent_destroy = true }</code>；云端开删除保护（如 RDS 的 deletion_protection）并保留备份。', '漂移：有人在控制台手改，代码就和现实不一致。定期跑 plan 检测漂移；紧急手改后要回写到代码。'],
      fu: ['plan 显示要 replace 一个数据库实例，可能是什么原因？你怎么处理？', '数据库密码怎么交给 Terraform？state 里会不会出现明文？'],
      trap: '只说“我们 apply 前会看一眼 plan”：没有远端锁、没有权限隔离、没有删除保护，一次手滑就能删库。', ref: ['m04-12', 'm04-15'] },
    { sub: '中间件', q: '成交消息的 Kafka 消费组积压（consumer lag）持续上涨，下游清算和行情推送都在延迟。你怎么处理？', lv: '中', type: '场景排障',
      pts: ['先看积压在哪：<code>kafka-consumer-groups.sh --describe --group &lt;组名&gt;</code> 看每个分区的 lag，区分所有分区都在涨，还是少数热点分区在涨。', '区分原因：消费者处理变慢（下游数据库慢、GC 停顿）；消费组反复重平衡，常因单批处理时间超过 <code>max.poll.interval.ms</code> 被踢出组；生产速率突增；分区倾斜（按交易对做 key，热门交易对集中在一个分区）。', '扩容有边界：一个分区同一时刻只能被组内一个消费者消费，消费者数超过分区数没用；临时加分区会改变 key 到分区的映射，破坏同一交易对的顺序。', '处置分两类：行情推送这类只要最新数据的消费者，可以跳到最新位点；清算这类必须逐条处理的不能跳，只能修好慢的下游、调小每批条数后追，追的时候限速保护下游。', '改进：除了 lag 条数，再监控“最旧未消费消息的年龄”；分区数按峰值的倍数提前规划。'],
      fu: ['清算消费者为什么不能跳过积压？', '消费者处理完但提交位点前崩溃，重启后会怎样？下游怎么防重复？'],
      trap: '直接加消费者或加分区。消费者多于分区是白加；加分区会打乱同一交易对的消息顺序。', ref: ['m09-6', 'm09-8'] },
    { sub: '中间件', q: '告警说 Kubernetes 控制面响应变慢，<code>kubectl</code> 偶尔超时，etcd 日志里出现 “apply request took too long”。你怎么查？对线上业务有什么影响？', lv: '高', type: '场景排障',
      pts: ['影响先说清：已经在跑的 Pod 一般不受影响，继续服务；受影响的是所有需要控制面的动作，例如调度新 Pod、扩容、发布、服务端点更新。大行情前要扩容时出这个问题最危险。', 'etcd 对磁盘写延迟非常敏感：看 <code>etcd_disk_wal_fsync_duration_seconds</code> 和 <code>etcd_disk_backend_commit_duration_seconds</code> 的 P99，官方建议 WAL fsync 的 P99 保持在 10 毫秒以内；同时看 leader 切换次数和节点间网络延迟。', '常见原因：etcd 和其他高 IO 进程共用磁盘；云盘性能档次不够或突发额度用完；数据库太大（默认配额约 2 GB，超过会触发 NOSPACE 告警，etcd 变成只读）；大量对象频繁更新（例如事件、租约）。', '处置：把 etcd 放到独立的高性能盘；定期压缩（compaction）和碎片整理（defrag，要逐个成员做，避免同时做）；找出写入最多的对象类型，从源头减少。', '托管集群的 etcd 由云厂商负责，你能做的是减少对 API Server 的压力（控制器的 list/watch 频率、过多的 CRD 对象），并在升级和大规模发布时控制并发。'],
      fu: ['etcd 三个成员挂了一个，集群还能写吗？挂两个呢？', '为什么 etcd 成员数一般是奇数？'],
      trap: '只看 API Server 的 CPU，不看 etcd 磁盘延迟；或者为了“快一点”在业务高峰同时对所有成员做碎片整理。', ref: ['m04-15'] },
    { sub: '成本与平台化', q: '一个月云账单涨了 40%。你用什么步骤找出原因？哪些降本动作对交易系统不能做？', lv: '中', type: '场景排障',
      pts: ['先拆账：按服务类型、账号、标签和区域看费用变化，找出涨得最多的几项；没有打标签的资源先补标签，否则永远说不清是谁的。', '常见原因：跨可用区和出公网的流量费、NAT 网关流量；日志采集量暴涨；大活动后扩容没缩回来；闲置的磁盘、快照、负载均衡；有人开了大规格实例做测试忘了关。', '降本动作：缩回闲置容量、清理孤儿资源、给日志设采样和保留期、给稳定负载买预留或节省计划、用竞价实例跑可中断的批处理和 CI。', '不能做的：把撮合、订单网关、账本数据库放到可被随时回收的竞价实例上；为了省跨可用区流量把多可用区冗余砍成单可用区；大活动前把数据库降配；删掉合规或审计要求保留的日志。', '长期：每月成本报告按团队分摊，设预算告警，新资源必须带负责人标签。'],
      fu: ['怎么判断流量费是跨可用区还是出公网产生的？', '研发说“这台机器以后可能会用”，不让删，你怎么办？'],
      trap: '一上来就砍实例规格或切竞价实例，不先拆账找原因，也不区分哪些系统动不得。', ref: ['m04-15', 'm09-10'] },
    { sub: '成本与平台化', q: '研发每周提几十个“开测试环境”“申请某个云权限”的工单。设计一个自助流程，既省人力，又满足审计。', lv: '中', type: '系统设计',
      pts: ['把请求变成代码：开环境用模板化的 Terraform 模块或 Helm Chart，研发填参数提 PR；权限申请也写成 PR，修改一份声明式的权限清单。', '自动检查：流水线跑 plan 和策略检查（例如禁止开放公网的安全组、禁止给生产写权限、费用超阈值需要额外审批）。', '分级审批：测试环境和只读权限自动通过；生产权限需要负责人审批，审批人和申请人不能是同一人。', '自动过期：临时权限和测试环境设有效期，到期自动回收或销毁，避免权限和资源越积越多。', '审计和度量：所有申请、审批、执行都有记录；统计每月工单数、平均交付时间、过期回收的数量，用数字证明平台的价值。'],
      fu: ['自动化执行失败了一半，资源处于中间状态，怎么处理？', '有人绕过平台直接在控制台开资源，怎么发现？'],
      trap: '只做一个“点按钮就执行”的脚本，没有审批、过期和审计，等于把生产权限发给了所有人。', ref: ['m08-9', 'm04-12'] },
  ],
  hands: [
    { t: '手写：多节点高度巡检脚本', time: '45 分钟', prompt: '<p>交易所的以太坊 RPC 池里有 2 台自建节点和 2 家服务商。用 Python（只用标准库）写一个巡检脚本：并发调用每个端点的 <code>eth_blockNumber</code>，以所有成功返回的最高高度为参考，输出每个端点的高度、落后块数、响应耗时和状态。落后大于 3 块为 WARN，大于 10 块或请求失败为 CRIT。脚本退出码 0、1、2 分别表示 OK、WARN、CRIT，方便接入 cron 或告警系统。</p>',
      ans: () => `<p>思路：每个端点一个线程并发请求，单个请求有超时，任何异常都要被捕获成“失败”而不是让脚本崩溃。参考高度至少要两个来源回答才可信。</p>${code('PYTHON', `
import json, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

# 服务商地址里的 API Key 从环境变量读，不写进代码
ENDPOINTS = {
    "self-geth-1": "http://10.0.1.11:8545",
    "self-geth-2": "http://10.0.1.12:8545",
    "provider-a": os.environ.get("PROVIDER_A_URL", ""),
    "provider-b": os.environ.get("PROVIDER_B_URL", ""),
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
        if not url:
            raise RuntimeError("url not configured")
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
    for name, h, rtt, err in sorted(results, key=lambda r: r[0]):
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
`)}<p>复杂度：N 次网络请求并发执行，总耗时约等于最慢端点的耗时（上限是超时时间）。</p><p>面试官常追问的改进：① 用 <code>max</code> 做参考，一个返回错误高度的源会让所有节点“落后”，可改成取第二高或要求两个源相差不超过 1 块；② 只看高度不够，再加最新块时间戳延迟，能发现“整条链停止出块”；③ 长期运行应改成 exporter，把高度暴露给 Prometheus，由告警规则判断；④ 错误信息里可能带上完整 URL，打印前要把 API Key 脱敏。</p>`,
      rubric: ['十六进制高度正确转换；参考高度只用成功的结果；退出码与最严重状态一致。', '每个请求有超时；捕获全部异常，单个端点失败不影响其他端点；可信来源不足时明确报 CRIT。', '用线程池或 asyncio 并发请求，而不是串行逐个等待。', '能说出 max 作参考的缺陷、时间戳延迟指标、改造成 exporter，以及 API Key 不落代码、日志脱敏。'] },
  ],
  proj: {
    best: [
      ['RPC 网关的 IaC 与流水线仓库：Terraform 远端 state、Helm 部署、镜像扫描与签名、分环境发布和一键回滚', '你能把一个服务从代码到生产的全过程做成可审计、可回滚的代码', ['m04-8', 'm04-9', 'm04-12']],
      ['Kubernetes 升级与故障演练记录：在 kind 集群上演练小版本升级、CrashLoopBackOff、Pending，写成 runbook', '你真的排过集群故障，而不是只会写 YAML', ['m04-15']],
      ['在迷你 CEX 上做 Kafka 积压演练：制造积压、定位原因、按“能跳和不能跳”分别恢复', '你理解中间件在交易系统里的约束', ['m09-12', 'm15-2']],
    ],
    resume: '<ul><li>负责 3 个 Kubernetes 集群（约 120 个节点、400 多个服务）的运维与升级：建立按节点池分批升级的 runbook，完成两次小版本升级，期间核心服务无中断。</li><li>把 CI 访问云的长期密钥全部换成 OIDC 短期凭证，生产密钥改为运行时从 Vault 注入；流水线加入镜像签名和准入校验，未签名镜像无法进入生产。</li><li>建立月度成本报告和标签规范，清理闲置资源并调整日志保留期，云账单月均下降约 25%（以你自己的实测为准）。</li></ul><p>以上数字是写法示范，请换成你自己能被追问细节的真实数据。</p>',
    avoid: ['只列工具清单，没有一个说明规模和结果的例子。', '写“精通 Kubernetes”却说不出自己集群的节点数、版本和升级方式。', '在公开仓库里留下真实的 state 文件、云账号 ID 或密钥。', '把“维护了一个 Jenkins”写成“搭建了 DevOps 平台”，一追问就露馅。'],
  },
  mock: { scene: '技术二面 · 60 分钟 · 交易所基础设施组', turns: [
    ['面', '我们要把 Kubernetes 从 1.29 升到 1.30，集群上有行情推送网关和订单网关。你会怎么安排？'],
    ['差', '在控制台点升级，等它跑完，然后看看服务有没有问题。', '没有升级前检查、没有分批、没有回退方案，也没考虑长连接服务被驱逐的影响。'],
    ['好', '先读发布说明，扫一遍集群里有没有用到被移除的 API，确认 CNI、CSI、Ingress 控制器兼容新版本。然后检查核心服务的副本数和 PDB、集群余量。顺序是先控制面、再节点池；节点按节点池分批，新建 1.30 节点池，旧节点逐台 cordon、drain。', '检查项和顺序都对，提到了 PDB 和余量。'],
    ['面', '行情推送网关的 Pod 被驱逐时会发生什么？'],
    ['好', '它是长连接，Pod 一停，上面的客户端全部断开重连。所以要在低峰做，一次只驱逐少量 Pod，给优雅退出留足时间，让网关先通知客户端再断开；客户端要有退避重连，否则几百个 Pod 一起滚动会形成重连风暴。', '理解长连接服务的特殊性，并给出具体做法。'],
    ['面', '控制面升完后发现有问题，能降回 1.29 吗？'],
    ['差', '可以，控制台应该有回滚按钮。', '托管集群的控制面一般不支持降级，这种想当然会让升级失去退路。'],
    ['好', '托管集群的控制面一般不能降级，所以我不会把回退寄托在这上面。回退靠两点：旧版本节点池先保留，出问题把工作负载切回去；关键服务如果风险很高，就准备一套蓝绿集群，在新集群验证后再切流量。升级前我会把这些写进 runbook 并演练一次。', '清楚升级的不可逆性，回退路径具体。'],
    ['面', '换个话题。流水线要部署到生产，数据库密码现在放在 CI 的环境变量里，你怎么看？'],
    ['好', '任何能改流水线的人都可以把它打印出来，而且是长期有效的密码。我会改成：CI 用 OIDC 换短期云凭证，只负责部署；服务运行时用工作负载身份从 Vault 或云的密钥服务取密码，最好是有效期很短的动态账号。生产发布要审批，发布人和审批人分开，所有操作留审计。', '指出了风险的本质，并给出分层的改法。'],
  ] },
  ask: [
    '基础设施有多少是用 IaC 管的？生产变更走什么审批流程？——手工操作多意味着事故多、值班累。',
    '集群规模和云平台是什么？多久升级一次 Kubernetes？——判断你会接触到的技术深度。',
    'DevOps 和 SRE、开发之间怎么分工？谁负责服务的告警？——避免入职后什么都管。',
    '值班怎么排，一个月轮几次？——判断真实工作强度。',
    '这个岗位入职后前三个月最希望解决的问题是什么？——判断期望是否现实。',
  ],
  red: [
    '生产权限很随意：人人有集群管理员权限，密钥明文放在仓库或群聊里，而且团队觉得没问题。',
    '要求你用个人身份注册云账号或交易所账户，替公司付费或收款。',
    '招聘方只在 Telegram 等私聊里沟通，要求你克隆并运行一个“测试项目”：这是针对 Web3 求职者的常见恶意软件投递手法。',
    '说不清公司主体和牌照所在地，回避合规、审计相关问题。',
  ],
  check: [
    '能写出一个多阶段构建、非 root 运行、不含密钥的 Dockerfile。',
    '能按退出码和 Events 排查 CrashLoopBackOff，说清 startup、readiness、liveness 探针的区别。',
    '能按 Events 给出 Pending 的四类原因：资源碎片、污点与亲和性、存储所在可用区、IP 耗尽。',
    '能写出 Kubernetes 小版本升级的检查项、顺序和真实可行的回退方案。',
    '能画出一条带扫描、签名、审批、金丝雀和回滚的流水线，说清密钥在哪一步注入。',
    '能说清 Terraform 远端 state、加锁、防删除和漂移检测。',
    '能处理 Kafka 积压，说清为什么不能随手加分区、哪些消费者不能跳过积压。',
    '能说出 etcd 变慢的影响和排查指标。',
    '能不查资料写出 awk 统计 5xx 接口和 P99 的命令。',
  ],
  sources: [
    ['OKX：Staff/Senior Staff Engineer, Kubernetes', 'https://job-boards.greenhouse.io/okx/jobs/7767880003'],
    ['Bybit：Principal DevOps Engineer（中间件运维）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4905676101'],
    ['V2EX：区块链节点运维工程师（DevOps / SRE）招聘帖', 'https://www.v2ex.com/t/1210793'],
    ['Kubernetes 文档：Upgrading kubeadm clusters', 'https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/'],
    ['Kubernetes 文档：Configure Liveness, Readiness and Startup Probes', 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/'],
    ['Terraform 文档：S3 backend（state 锁）', 'https://developer.hashicorp.com/terraform/language/backend/s3'],
  ]
});
})();
