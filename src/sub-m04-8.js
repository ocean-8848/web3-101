/* ---------- M04 以太坊、扩容与链上基础设施（8/8）：M04.15 ---------- */
(() => {
CUR = 'm04-15';
addCh({ id: 'm04-15', nav: 'Web3 运维基础', title: 'M04.15 Web3 运维基础：从零到能值班', desc: '服务器、容器、监控告警、发布、值班与容灾，加上链上特有的运维风险', html: `
<h1>M04.15 Web3 运维基础：从零到能值班</h1>
${meta(['说清 Web3 运维和 Web2 运维的相同部分，以及节点、nonce、私钥、硬分叉这些链上特有的风险。', '用 Linux 命令、Prometheus 指标和 PromQL 判断一个服务或节点是否健康，并写出带持续时间和分级的告警规则。', '按 SLO 和错误预算设计告警，按 runbook 处理一次事故，并写出无责复盘。'], '前置：<a href="#m04-2">M04.2 以太坊架构</a>（知道节点由执行客户端和共识客户端组成即可）。本篇是 <a href="#m04-6">M04.6</a>、<a href="#m04-8">M04.8–9</a>、<a href="#m22-1">M22.1</a>、<a href="#m22-5">M22.5</a> 的运维入门。')}
${beginner(`<p>本篇写给没有做过运维的工程师。读完后，再读 <a href="#m04-6">M04.6 节点运维与 RPC</a> 和 <a href="#m04-8">M04.8 RPC 网关</a> 会轻松很多。</p>
<p><strong>运维（Operations，Ops）</strong>：让线上服务持续可用的工作，包括部署、监控、告警、值班、排障和容灾。</p>
<p><strong>SRE（Site Reliability Engineering，站点可靠性工程）</strong>：用软件工程的方法做运维。核心工具是 SLO 和错误预算。</p>
<p><strong>值班（On-call）</strong>：轮流负责接收告警、处理事故的制度。值班人员要在规定时间内响应。</p>
<p><strong>指标（Metric）</strong>：按时间记录的数字，例如“每秒请求数”“节点区块高度”。监控系统定时采集指标。</p>
<p><strong>RPC 服务商</strong>：替你运行节点、按量收费的公司，例如 Alchemy、Infura、QuickNode。</p>`)}

<h2>1. 一句话理解</h2>
${one('Web3 运维 = Web2 运维（服务器、容器、发布、监控、值班）+ 链上特有的风险（节点跟块、nonce、gas、私钥、硬分叉、不可回滚）；目标是故障先于用户被发现，出事时先止血、不丢钱。')}
${call('analogy', `<p>运维像机场的塔台和地勤。航班（请求）每分钟起降，塔台看雷达（监控），雷达报警时值班员按手册（runbook）处理，事后写事故报告（复盘）。Web3 机场多了两件事：跑道（区块链）不归你管，会按自己的时间表升级；有些航班起飞后不能召回（链上交易不可回滚）。</p>
<p>类比的局限：机场的跑道很少突然变化；区块链会发生重组，你以为已经确认的区块可能被替换。</p>`)}
${art('一图看懂：Web3 运维 = Web2 基本功 + 链上特有风险', 660, 340, [
  S.zone(10, 22, 300, 236, { t: '和 Web2 一样', k: 'tint' }),
  S.box(26, 52, 268, 56, { k: 'tint', icon: 'server', t: '服务器与容器', s: 'Linux · Docker · K8s' }),
  S.box(26, 122, 268, 56, { k: 'tint', icon: 'gear', t: '发布与回滚', s: 'CI/CD · 灰度 · 回滚' }),
  S.box(26, 192, 268, 56, { k: 'tint', icon: 'chart', t: '监控与告警', s: '指标 · 日志 · 链路追踪' }),
  S.zone(350, 22, 300, 236, { t: 'Web3 特有', k: 'info' }),
  S.box(366, 52, 268, 56, { k: 'info', icon: 'block', t: '节点跟块与重组', s: 'head lag · 硬分叉升级' }),
  S.box(366, 122, 268, 56, { k: 'info', icon: 'doc', t: '交易：nonce 与 gas', s: 'nonce 卡住 · gas 飙升' }),
  S.box(366, 192, 268, 56, { k: 'warn', icon: 'key', t: '私钥与热钱包', s: '签名服务 · 余额 · 不可回滚' }),
  S.arrow(160, 260, 250, 282),
  S.arrow(500, 260, 410, 282),
  S.box(170, 284, 320, 48, { k: 'key', icon: 'clock', t: '值班闭环', s: '发现 → 止血 → 恢复 → 复盘' })
], [
  ['flow', '左边的基本功在任何公司都通用；右边是链上业务额外要盯的东西。两边的告警都汇入同一套值班流程。'],
  ['key', '运维的产出不是“机器没坏”，而是“故障先于用户被发现，并被快速止血”。'],
  ['risk', '右下角的私钥和热钱包是唯一会直接丢钱的部分。链上转账发出后不能回滚，所以它的变更最严格。'],
  ['limit', '节点所在的区块链不归你控制：硬分叉时间、重组和 gas 价格都只能监控和应对，不能阻止。']
], '左侧区域列出与 Web2 相同的服务器、发布、监控三项工作，右侧区域列出节点跟块、交易 nonce 与 gas、私钥与热钱包三项 Web3 特有工作，两侧都指向底部的值班闭环', 'm04-15')}

<h2>2. 运维在 Web3 里管什么</h2>
${tbl(['类别', '管什么', 'Web3 里的典型故障'], [
  ['服务器与网络', 'CPU、内存、磁盘、带宽、防火墙', '磁盘写满，节点进程崩溃'],
  ['发布', '代码和配置怎样安全地上线、怎样回滚', '新版本索引器解析错误，充值漏入账'],
  ['监控与值班', '指标、日志、告警、轮值', '节点落后 50 个块，没有告警，用户看到旧余额'],
  ['节点跟块', '自建节点是否追上链头；重组时数据是否回滚', '<strong>head lag</strong>（链头落后）变大；重组后已入账的充值被撤销'],
  ['交易发送', 'nonce 顺序、gas 定价、待确认交易', '一笔低 gas 交易卡住，后面所有交易排队，见 <a href="#m08-6">M08.6 Nonce 管理</a>'],
  ['热钱包与签名', '热钱包余额、签名服务可用性、密钥权限', '热钱包余额耗尽，提现全部失败'],
  ['硬分叉升级', '客户端在升级区块前换到兼容版本', '没升级的节点停在旧链上'],
  ['RPC 服务商', '多家服务商故障切换', '单一服务商宕机或限流，服务全部不可用'],
  ['链上变更', '合约部署、参数修改、权限交接', '参数写错，交易上链后无法撤回']
])}
<p>最后一行最特殊。Web2 的发布出错可以回滚；链上交易一旦最终确定，就不能撤回。所以 Web3 运维把链上变更当作“单向门”：上线前演练，上线时多签加时间锁，见第 6 节。</p>

<h2>3. Linux 与服务器基础</h2>
<p>节点、网关、索引器都跑在 Linux 上。下面 5 个概念最常用。</p>
${steps([
  '<strong>进程与 systemd</strong>：systemd 是 Linux 的服务管理器。它启动进程、在进程崩溃后重启、收集日志。一个服务写成一个 unit 文件，用 <code>systemctl start / stop / status</code> 管理。',
  '<strong>磁盘与 IOPS</strong>：IOPS（每秒读写次数）决定节点能否跟上链头。节点每处理一个区块，要随机读写大量状态数据。普通云盘的 IOPS 通常只有几千，本地 NVMe SSD 可达几十万（示例量级）。所以节点要用 NVMe，见 <a href="#m04-6">M04.6</a>。',
  '<strong>文件描述符（File Descriptor，fd）</strong>：进程每打开一个文件或一个网络连接，就占用一个 fd。Linux 默认上限常是 1024。节点有大量对等连接和数据库文件，上限太低会报 too many open files。在 unit 文件里设 <code>LimitNOFILE=65535</code>（示例）。',
  '<strong>时间同步</strong>：以太坊 PoS 按 12 秒一个 slot 出块，验证者时钟偏差大就会错过投票；签名服务和 API 鉴权也常检查时间戳。用 chrony 或 NTP 同步时钟。2020 年 8 月 Medalla 测试网事故中，Prysm 客户端从时间服务器拿到错误时间，大量验证者时钟出错，测试网长时间无法最终确定。',
  '<strong>日志</strong>：systemd 管理的服务把日志写进 journal，用 <code>journalctl</code> 查看。容器的日志用 <code>docker logs</code> 查看。'
])}
${code('INI', `
# /etc/systemd/system/geth.service —— systemd unit 示例
# 注意：systemd 只认行首的 # 注释，不要把注释写在值的后面
[Unit]
Description=Geth execution client
After=network-online.target

[Service]
# 专用低权限用户，不用 root
User=eth
ExecStart=/usr/local/bin/geth --mainnet --datadir /data/geth --authrpc.jwtsecret /data/secrets/jwt.hex
# 崩溃后 5 秒自动重启
Restart=always
RestartSec=5
# 调高文件描述符上限
LimitNOFILE=65535
# 给足优雅退出时间，避免数据库损坏
TimeoutStopSec=300

[Install]
WantedBy=multi-user.target
`)}
<p><strong>排障命令速查</strong>：遇到“服务变慢”或“节点落后”，按下面的顺序查。</p>
${code('BASH', `
top                        # 或 htop：看 CPU、内存、负载，哪个进程占用最高
df -h /data                # 磁盘剩余空间；节点数据盘超过 80% 就要处理
iostat -x 1 5              # 磁盘繁忙度（sysstat 包提供）；%util 长期接近 100 说明磁盘是瓶颈
ss -tlnp                   # 哪些端口在监听、属于哪个进程；确认 8545 只绑定 127.0.0.1
ss -s                      # 连接总数
cat /proc/$(pgrep -x geth)/limits | grep "open files"   # 进程的 fd 上限
chronyc tracking           # 时钟偏差；System time 一行应在毫秒级
journalctl -u geth -f --since "10 min ago"               # 跟踪最近 10 分钟的服务日志

# 用 curl 调 RPC：查本节点区块高度（返回十六进制）
curl -s -X POST localhost:8545 -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_blockNumber","params":[]}'
`)}

<h2>4. 容器与 Kubernetes 入门</h2>
<p><strong>镜像（Image）</strong>是打包好的程序和依赖，像安装包。<strong>容器（Container）</strong>是镜像运行起来的进程，有自己隔离的文件系统和网络。<strong>Kubernetes（K8s）</strong>是容器编排系统：你声明“要运行什么、运行几份”，它负责调度、重启和扩缩容。</p>
${tbl(['K8s 对象', '作用', 'Web3 里用在哪'], [
  ['Deployment', '管理无状态服务：Pod 可以随意替换、扩缩容', 'RPC 网关、API 服务、前端'],
  ['StatefulSet', '管理有状态服务：每个 Pod 有固定名字和自己的存储卷', '区块链节点、数据库'],
  ['PVC（PersistentVolumeClaim）', '申请持久存储卷，Pod 重启后数据还在', '节点数据目录（数 TB）'],
  ['Service', '给一组 Pod 一个稳定的访问地址，并做负载均衡', '网关访问节点池'],
  ['ConfigMap / Secret', '保存配置 / 保存敏感配置', '客户端参数 / API Key、JWT 文件']
])}
<p><strong>节点为什么用 StatefulSet + PVC</strong>：节点同步一次要数小时到数天。如果用 Deployment，Pod 被重新调度后可能拿到一块空盘，要从头同步。StatefulSet 保证 <code>eth-node-0</code> 总是挂回自己的那块盘。</p>
${mm('K8s 里的节点：探针决定谁接流量', `
flowchart LR
  GW["RPC 网关<br/>Deployment"] --> SVC["Service<br/>只转发给 Ready 的 Pod"]
  SVC --> P0["eth-node-0<br/>Ready"]
  SVC -.->|"已摘除"| P1["eth-node-1<br/>落后 20 块 · NotReady"]
  P0 --- V0[("PVC 0<br/>NVMe 4 TB")]
  P1 --- V1[("PVC 1<br/>NVMe 4 TB")]
  RP["readiness 探针<br/>head lag ≤ 3"] -.-> P1
  LP["liveness 探针<br/>RPC 端口能连"] -.-> P0
`, [
  ['flow', 'Service 只把请求转给 readiness 通过的 Pod；落后的节点自动摘除流量，追上后自动恢复。'],
  ['fail', 'readiness 失败只摘流量，不重启；liveness 失败会重启容器。把“落后”写进 liveness，节点会被反复重启，永远追不上。'],
  ['limit', 'StatefulSet 的 Pod 绑定自己的盘，不能随意漂移到别的可用区；换机器要先迁移数据或重新同步。'],
  ['key', '探针要检查“业务是否可用”（跟上链头），而不只是“进程是否活着”。']
])}
${code('YAML', `
# StatefulSet 里节点容器的探针片段（示例）
readinessProbe:            # 失败：从 Service 摘除，不重启
  exec:
    command: ["/scripts/check-head-lag.sh", "3"]   # 自写脚本：本节点比参考源落后 > 3 块就返回非 0
  periodSeconds: 15
  failureThreshold: 2
livenessProbe:             # 失败：重启容器。只检查进程是否卡死
  tcpSocket:
    port: 8545
  periodSeconds: 30
  failureThreshold: 5
startupProbe:              # 启动慢的程序先用它，通过后才开始 liveness 检查
  tcpSocket:
    port: 8545
  periodSeconds: 10
  failureThreshold: 60     # 最多等 10 分钟
`)}
${call('warn', `<p><strong>私钥不要放进 K8s Secret。</strong>K8s Secret 默认只做 base64 编码，不是加密；能读 Secret 的人或程序都能拿到明文，etcd 备份里也有。热钱包私钥应放在 KMS、HSM 或 MPC 签名服务里，应用只拿到“请求签名”的权限，拿不到私钥本身。见 <a href="#m08-5">M08.5 MPC 与门限签名</a> 和 <a href="#m08-9">M08.9 企业钱包系统设计</a>。Secret 只放 API Key、数据库密码这类“泄露后可以轮换”的东西。</p>`)}

<h2>5. 可观测性：指标、日志、链路追踪</h2>
<p><strong>可观测性（Observability）</strong>指从外部数据判断系统内部状态的能力。它有三类数据：</p>
${tbl(['类型', '回答什么问题', '常用工具'], [
  ['指标（Metrics）', '有没有出问题、多严重：错误率、延迟、区块高度', 'Prometheus + Grafana'],
  ['日志（Logs）', '具体出了什么错：错误信息、交易哈希', 'Loki、ELK（Elasticsearch + Logstash + Kibana）'],
  ['链路追踪（Traces）', '慢在哪一步：一个请求经过网关、节点、数据库各花多少时间', 'OpenTelemetry + Jaeger / Tempo']
])}
${mm('监控数据怎么流动', `
flowchart LR
  subgraph SRC["被监控对象"]
    NE["node_exporter<br/>CPU 磁盘 网络"]
    EL["节点客户端<br/>/metrics"]
    APP["网关 / 充值服务<br/>业务指标"]
  end
  NE --> PR["Prometheus<br/>每 15 秒抓取"]
  EL --> PR
  APP --> PR
  APP -->|"日志"| LK["Loki / ELK"]
  PR --> GF["Grafana 面板"]
  LK --> GF
  PR -->|"规则触发"| AM["Alertmanager<br/>去重 分组 路由"]
  AM --> OC["值班人员<br/>IM / 电话"]
`, [
  ['flow', 'Prometheus 是“拉”模型：它主动访问每个目标的 /metrics 地址抓取指标；日志走另一条管道。'],
  ['fail', '目标挂了，Prometheus 抓不到数据，up 指标变成 0。一定要对 up == 0 告警，否则“没数据”会被误读成“没问题”。'],
  ['limit', 'Prometheus 单机存储适合短期数据（例如 15 天）；长期保存要接 Thanos、Mimir 这类远端存储。'],
  ['key', 'Grafana 只负责看图；真正叫醒人的是 Prometheus 规则 + Alertmanager 路由。']
])}
<p><strong>四种指标类型</strong>：</p>
${steps([
  '<strong>Counter（计数器）</strong>：只增不减，例如请求总数 <code>rpc_requests_total</code>。直接看数值没意义，要用 <code>rate()</code> 算每秒增量。',
  '<strong>Gauge（仪表）</strong>：可增可减，例如区块高度、对等节点数、热钱包余额。',
  '<strong>Histogram（直方图）</strong>：把观测值分到多个桶里，例如请求延迟落在 ≤ 50 ms、≤ 100 ms……的次数。用 <code>histogram_quantile()</code> 算 p99。',
  '<strong>Summary（摘要）</strong>：在客户端直接算分位数。它不能跨实例聚合，所以新服务一般优先用 Histogram。'
])}
${code('BASH', `
# PromQL 示例（指标名按你的 exporter 实际暴露为准）

# 1. head lag：参考源最高块 − 本节点块高
max(eth_reference_head_block) - on() eth_node_head_block{instance="node-0"}

# 2. RPC 错误率：最近 5 分钟错误请求占比
sum(rate(rpc_requests_total{status="error"}[5m])) / sum(rate(rpc_requests_total[5m]))

# 3. p99 延迟：99% 的请求在多少秒内完成
histogram_quantile(0.99, sum by (le) (rate(rpc_request_duration_seconds_bucket[5m])))

# 4. 热钱包余额（单位 ETH）低于 7 天预估消耗
hot_wallet_balance_eth < 7 * avg_over_time(hot_wallet_daily_spend_eth[7d])
`)}
<p><strong>Web3 业务指标</strong>：机器指标正常，业务也可能已经坏了。下面这些指标要自己写 exporter 暴露出来。</p>
${tbl(['指标', '含义', '告警示例'], [
  ['head lag', '本节点比参考源落后的区块数', '> 3 块持续 2 分钟'],
  ['peer 数', '节点连接的对等节点数', '执行层 < 10 持续 10 分钟'],
  ['待确认交易数', '已广播、还没上链的交易数量', '> 50 笔持续 10 分钟'],
  ['nonce gap', '链上已确认 nonce 与本地已分配 nonce 的差', '> 20 且 10 分钟不减少，说明有交易卡住'],
  ['最老待确认交易年龄', '最早一笔未上链交易已经等了多久', '> 10 分钟'],
  ['热钱包余额', '热钱包能支撑多久的提现', '低于 1 天提现量：P1'],
  ['充值入账延迟', '链上确认到用户余额增加的时间', 'p95 > 5 分钟']
])}

<h2>6. SLI、SLO、错误预算与告警设计</h2>
${steps([
  '<strong>SLI（服务水平指标）</strong>：衡量用户体验的一个数字，例如“成功请求 ÷ 总请求”。',
  '<strong>SLO（服务水平目标）</strong>：SLI 的目标值，例如“30 天内成功率 ≥ 99.9%”。',
  '<strong>错误预算（Error Budget）</strong>：1 − SLO。99.9% 的 SLO 允许 0.1% 的失败。预算没用完，可以放心发布；预算快用完，就冻结发布，先修稳定性。'
])}
<p><strong>算一算（示例）：99.9% 月度 SLO 允许多少不可用</strong></p>
${steps([
  '一个月按 30 天算：30 × 24 × 60 = 43,200 分钟。',
  '错误预算 = 1 − 99.9% = 0.1%。',
  '允许不可用时间 = 43,200 × 0.1% = <strong>43.2 分钟</strong>。对比：99.99% 只允许约 4.3 分钟，99% 允许 432 分钟（7.2 小时）。',
  '<strong>燃烧速率（Burn Rate）</strong> = 当前错误率 ÷ 预算错误率。当前错误率 1.44% 时，燃烧速率 = 1.44% ÷ 0.1% = 14.4。',
  '燃烧速率 14.4 持续 1 小时，消耗的预算 = 14.4 × 1 小时 ÷ 720 小时 = 2%。按这个速度，30 天的预算约 720 ÷ 14.4 = 50 小时就会用完。',
  '常用组合（来自 Google SRE Workbook）：1 小时燃烧速率 > 14.4 → 立即叫人（P1）；6 小时燃烧速率 > 6 → 叫人；3 天燃烧速率 > 1 → 发工单。'
])}
<p><strong>告警设计的 4 条规则</strong>：</p>
${steps([
  '<strong>优先症状告警</strong>：告“用户受影响了”（错误率高、充值延迟大），而不是只告“原因”（CPU 高）。CPU 90% 但用户无感，不应该半夜叫人；原因指标放在面板上辅助排查。',
  '<strong>阈值 + 持续时间</strong>：用 <code>for: 5m</code> 这类持续时间过滤抖动。节点偶尔落后 1–2 块是正常的。',
  '<strong>分级</strong>：P0 资金或全站受影响，立即电话；P1 核心功能降级，15 分钟内响应；P2 部分功能异常，工作时间处理；P3 隐患，发工单。',
  '<strong>防告警疲劳</strong>：每条告警都要“可行动”，并链接 runbook。一周内被忽略 3 次以上的告警，要么调整阈值，要么删除。'
])}
${code('YAML', `
# prometheus-rules.yml —— 燃烧速率告警与 Web3 业务告警（示例）
groups:
- name: rpc-slo
  rules:
  - record: rpc:error_ratio:rate1h          # 预先计算 1 小时错误率
    expr: sum(rate(rpc_requests_total{status="error"}[1h])) / sum(rate(rpc_requests_total[1h]))
  - record: rpc:error_ratio:rate5m
    expr: sum(rate(rpc_requests_total{status="error"}[5m])) / sum(rate(rpc_requests_total[5m]))
  - alert: RpcErrorBudgetFastBurn
    # 长窗口和短窗口同时超标：既证明问题严重，又证明问题还在发生
    expr: rpc:error_ratio:rate1h > (14.4 * 0.001) and rpc:error_ratio:rate5m > (14.4 * 0.001)
    for: 2m
    labels: { severity: P1 }
    annotations:
      summary: "RPC 错误预算快速燃烧（1 小时燃烧速率 > 14.4）"
      runbook: "https://wiki.example.com/runbook/rpc-errors"
- name: web3-business
  rules:
  - alert: NonceStuck
    expr: (local_nonce_assigned - chain_nonce_confirmed) > 20
    for: 10m
    labels: { severity: P1 }
    annotations:
      summary: "地址 {{ $labels.address }} 有交易卡住，nonce gap = {{ $value }}"
  - alert: HotWalletLow
    expr: hot_wallet_balance_eth < 50
    for: 5m
    labels: { severity: P1 }
`)}
${code('YAML', `
# alertmanager.yml —— 按级别路由（示例）
route:
  receiver: im-default
  group_by: ["alertname", "chain"]     # 同类告警合并成一条，避免刷屏
  group_wait: 30s
  repeat_interval: 4h
  routes:
  - matchers: ['severity=~"P0|P1"']
    receiver: phone-oncall             # 电话叫醒值班人员
  - matchers: ['severity="P3"']
    receiver: ticket
receivers:
- name: im-default
- name: phone-oncall
- name: ticket
`)}

<h2>7. 变更与发布</h2>
<p>多数事故由变更引起。所以变更要满足 3 点：小步、可观察、可回滚。</p>
${steps([
  '<strong>CI/CD</strong>：代码合并后自动跑测试、构建镜像、给镜像打版本号；部署只用带版本号的镜像，不用 latest。',
  '<strong>灰度 / 金丝雀发布（Canary）</strong>：新版本先接 5% 流量（示例），观察错误率和延迟 15 分钟；指标正常再放到 25%、100%。',
  '<strong>回滚</strong>：指标变坏就回到上一个镜像版本。回滚步骤要提前写好、演练过。',
  '<strong>节点不做无脑滚动</strong>：节点逐台升级，每台升级后等它追上链头、readiness 通过，再升级下一台。'
])}
<p><strong>链上变更不能回滚。</strong>合约部署、参数修改、权限交接一旦上链就是最终结果。对策是把检查前移：</p>
${steps([
  '在 fork 主网的本地环境（例如 Foundry 的 anvil --fork-url）演练完整流程。',
  '用多签（例如 Safe）执行，见 <a href="#m08-4">M08.4 多签钱包</a>；签名人逐字核对交易内容。2025 年 2 月 Bybit 事件中，签名界面被篡改，签名人批准了恶意交易，损失约 15 亿美元。团队签名纪律见 <a href="#m02-12">M02.12 团队级 OpSec</a>。',
  '关键参数修改经过时间锁（Timelock），给监控和用户留出发现问题的窗口，见 <a href="#m02-11">M02.11 可升级合约</a>。'
])}
<p><strong>客户端升级与硬分叉检查清单</strong>：硬分叉在预定的区块高度或时间点生效（例如 2025 年 12 月主网的 Fusaka 升级）。没在这个时间点前换成兼容版本的节点，会停在旧链上。2020 年 11 月，Infura 使用的旧版 Geth 受一个共识 bug 影响，与主链分叉，多家交易所暂停了 ETH 提现。</p>
${steps(['订阅执行客户端和共识客户端的发布频道，记录硬分叉激活时间。', '在测试网（如 Sepolia、Hoodi）的分叉时间点前先升级自己的测试节点，确认跟块正常。', '主网激活前至少 1 周完成升级，逐台进行，每台确认 readiness 通过。', '激活时安排值班人员在线，盯 head lag、peer 数和错误日志。', '确认依赖的 RPC 服务商、索引器、签名服务也已兼容新分叉。'])}

<h2>8. 值班与事故响应</h2>
${mm('事故响应：先止血，再查根因', `
flowchart TB
  A["告警触发"] --> B["值班确认<br/>P0/P1 在 5 分钟内"]
  B --> C{"定级"}
  C -->|"P0 / P1"| D["拉起事故频道<br/>指定指挥、沟通、记录"]
  C -->|"P2 / P3"| T["工单跟进"]
  D --> E["止血<br/>切换 RPC · 暂停提现 · 回滚"]
  E --> F["验证恢复<br/>指标回到正常"]
  F --> G["对外通告与关闭事故"]
  G --> H["无责复盘<br/>5 Whys · 行动项"]
`, [
  ['flow', '顺序是确认 → 定级 → 止血 → 验证 → 复盘。根因放在恢复之后再查。'],
  ['key', '止血优先：先让用户和资金不再受影响。Web3 常用的止血手段是切换 RPC 上游、暂停提现、暂停某条链的充值入账。'],
  ['risk', '涉及资金的操作（转移热钱包资金、调用合约暂停）也要两人确认，不要在慌乱中签名。'],
  ['fail', '没有指定指挥时，多人同时改配置，会让事故更复杂。']
])}
${tbl(['角色', '职责'], [
  ['事故指挥（Incident Commander）', '决定止血方案、分配任务；自己不动手改系统'],
  ['操作人员', '执行止血和修复，每一步在频道里说明'],
  ['沟通负责人', '每 30 分钟（示例）向客服、管理层、用户发状态更新'],
  ['记录人', '按时间线记录发现、决定和操作，供复盘使用']
])}
<p><strong>runbook（运行手册）</strong>：每条告警对应一页。内容包括：这条告警意味着什么、先看哪个面板、止血命令、升级给谁。值班人员凌晨 3 点被叫醒时，只要照着做。</p>
<p><strong>无责复盘（Blameless Postmortem）</strong>：复盘找系统的漏洞，不追究个人。人会犯错，系统要让错误难发生、易发现。常用方法是 <strong>5 Whys</strong>：连续问“为什么”，直到找到可修复的系统原因。例如：提现失败 → 热钱包余额为 0 → 归集任务没跑 → 归集服务的 RPC 地址指向已下线的节点 → 下线节点时没有检查依赖方。行动项：“节点下线前检查依赖清单”，并指定负责人和截止日期。交易所的真实事故案例见 <a href="#m09-10">M09.10 高可用与事故复盘</a>。</p>

<h2>9. 备份、容灾与成本</h2>
${steps([
  '<strong>RTO（恢复时间目标）</strong>：出事后多久必须恢复服务，例如 30 分钟。',
  '<strong>RPO（恢复点目标）</strong>：最多能丢失多久的数据，例如 5 分钟。账本数据库的 RPO 通常要求接近 0；节点数据可以从链上重新同步，RPO 要求低，但重同步时间长。',
  '<strong>节点快照</strong>：定期对节点数据盘做快照。从快照恢复只需追最近的区块；从零同步全节点要数小时到数天，归档节点更久。',
  '<strong>多区域与多上游</strong>：节点和网关分布在至少 2 个可用区或区域；RPC 上游是“自建 + 至少 2 家服务商”，由网关自动切换，见 <a href="#m04-8">M04.8</a>。'
])}
<p><strong>算一算（示例）：一套最小高可用节点的月成本</strong></p>
${steps([
  '2 台全节点服务器（不同区域），每台 4 TB NVMe，每台 400 美元/月：2 × 400 = 800 美元。',
  '快照存储：4 TB 快照，按 0.05 美元/GB·月（示例价格）：4,000 × 0.05 = 200 美元。',
  '2 家 RPC 服务商作备用，每家 200 美元/月的套餐：400 美元。',
  '监控（Prometheus、Grafana、日志存储）：约 200 美元。',
  '合计：800 + 200 + 400 + 200 = <strong>1,600 美元/月</strong>。还要加上值班人力，通常是更大的成本。',
  '对照 RTO：如果没有快照，单台节点损坏后重同步要 1 天，RTO 远超 30 分钟；有第二台节点和服务商兜底，切换只需几秒到几分钟。'
])}
${tryit(`<p>目标：在本机跑起 Prometheus + node_exporter，并用 curl 算一次 head lag。需要 Docker 和 jq。</p>
<ol><li>新建目录，写入下面两个文件，运行 <code>docker compose up -d</code>。</li>
<li>浏览器打开 http://localhost:9090，进入 Status → Targets，确认两个目标都是 UP。</li>
<li>在查询框输入 <code>100 * (1 - node_filesystem_avail_bytes / node_filesystem_size_bytes)</code>，看到各磁盘的使用率百分比。</li>
<li>运行最后的 bash 脚本，得到最新区块距今的秒数。</li></ol>
<p>预期结果：Targets 页两个目标为 UP；脚本输出的延迟在 0–24 秒之间（以太坊 12 秒一个 slot）。如果超过 60 秒，说明这个 RPC 落后了。</p>`)}
${code('YAML', `
# docker-compose.yml（练习用，镜像版本以官方最新发布为准）
services:
  node-exporter:
    image: prom/node-exporter:latest
    ports: ["127.0.0.1:9100:9100"]
  prometheus:
    image: prom/prometheus:latest
    ports: ["127.0.0.1:9090:9090"]
    volumes: ["./prometheus.yml:/etc/prometheus/prometheus.yml:ro"]

# prometheus.yml（放在同一目录，是另一个文件）
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: prometheus
    static_configs: [{ targets: ["localhost:9090"] }]
  - job_name: node
    static_configs: [{ targets: ["node-exporter:9100"] }]
`)}
${code('BASH', `
# head-lag.sh：最新区块时间戳距今多少秒
RPC=https://ethereum-rpc.publicnode.com
TS_HEX=$(curl -s -X POST "$RPC" -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getBlockByNumber","params":["latest",false]}' | jq -r .result.timestamp)
NOW=$(date +%s)
echo "block time lag: $(( NOW - TS_HEX )) s"     # bash 算术能直接识别 0x 开头的十六进制
`)}

<h2>生产环境清单</h2>
${tbl(['检查项', '为什么', '怎么验证'], [
  ['每个服务都有 up == 0 告警', '目标挂了会让其他指标“没数据”，看起来像正常', '停掉一个 exporter，确认 2 分钟内收到告警'],
  ['核心接口有 SLO 和燃烧速率告警', '按用户体验告警，不被 CPU 波动打扰', '压测时注入 2% 错误，确认 P1 告警触发'],
  ['head lag、nonce gap、热钱包余额、充值延迟已监控', '机器正常时业务也可能已经坏了', '面板上能看到这 4 个指标的实时值'],
  ['每条 P0/P1 告警都链接 runbook', '值班人员半夜能照着处理', '随机抽 3 条告警，新人能按 runbook 完成止血'],
  ['私钥不在 K8s Secret、环境变量或节点里', '能读配置的人就能拿到私钥', '审计 Secret 和环境变量；签名只能经 KMS/HSM/MPC'],
  ['时钟同步正常', '时钟偏差会导致漏投票、签名和鉴权失败', 'chronyc tracking 偏差在毫秒级，并有告警'],
  ['硬分叉前全部客户端已升级', '没升级的节点停在旧链上', '对照激活时间核对每台节点的版本号'],
  ['节点快照可恢复，并记录过恢复耗时', '没演练过的备份等于没有备份', '每季度从快照恢复一次，记录 RTO'],
  ['至少 2 个独立 RPC 上游可自动切换', '单一服务商故障不影响服务', '屏蔽主上游，确认流量切走、错误率不升高']
])}

<h2>接下来读什么</h2>
${steps([
  '<a href="#m04-6">M04.6 节点运维与 RPC</a>：节点类型、客户端端口、同步模式和节点排障。',
  '<a href="#m04-8">M04.8 实战·设计：高可用 RPC 网关</a>：把本篇的健康检查和故障切换做成系统。',
  '<a href="#m09-10">M09.10 高可用与事故复盘</a>：交易所的多机房、灾备和真实事故。',
  '<a href="#m16-4">M16.4 上线：测试、审计演练、监控与应急</a>：一个链上产品的上线流程。',
  '<a href="#m22-1">M22.1 SRE / DevOps 工程师</a>、<a href="#m22-5">M22.5 RPC 平台后端 / 节点 SRE 工程师</a>、<a href="#m21-12">M21.12 安全运营 / 安全事件响应工程师</a>：对应岗位的面试指导。'
])}

${mistakes([
  ['节点进程在运行，就说明服务健康。', '进程活着不等于跟上链头。要监控 head lag，并用 readiness 探针把落后的节点摘出流量。'],
  ['把“节点落后”写进 liveness 探针，落后就重启。', '重启会让节点更落后，形成循环。落后只该摘流量（readiness），liveness 只检查进程是否卡死。'],
  ['告警越多越安全。', '大量不可行动的告警会让值班人员忽略真正的告警。告警要按症状、带持续时间、分级，并链接 runbook。'],
  ['私钥放进 K8s Secret 就是加密保存。', 'K8s Secret 默认只是 base64 编码。私钥应放在 KMS、HSM 或 MPC 中，应用只拿签名权限。'],
  ['出了问题先找出根因再处理。', '先止血：切换上游、暂停提现、回滚。根因在恢复后通过无责复盘查找。']
])}
${recap([
  'Web3 运维 = Web2 基本功 + 节点跟块、nonce 与 gas、私钥与热钱包、硬分叉、多 RPC 上游、链上变更不可回滚。',
  'Linux 排障先看 CPU、磁盘空间、磁盘 IOPS、端口、fd 上限、时钟和日志；节点要用 NVMe。',
  '节点用 StatefulSet + PVC；readiness 管流量，liveness 管重启；私钥不进 K8s Secret。',
  '监控 = 指标 + 日志 + 链路追踪；除了机器指标，还要监控 head lag、nonce gap、热钱包余额和充值延迟。',
  '99.9% 月度 SLO 允许约 43.2 分钟不可用；用燃烧速率告警，按症状、持续时间和 P0–P3 分级。',
  '事故先止血再查根因；复盘无责，用 5 Whys 找到系统原因，并落实行动项。'
])}
${quiz([
  { q: '一个节点比参考源落后 30 个块，正在追赶。K8s 里应该怎样处理它？', o: ['liveness 探针失败，让容器重启，重启后节点会重新连接并更快追上', 'readiness 探针失败，把它从 Service 摘除，追上后自动恢复', '删除它的 PVC，从零同步，避免旧数据造成状态不一致', '不处理，继续接收流量，差 30 个块对查询没有影响'], a: 1, why: 'readiness 失败只摘流量不重启，节点可以继续追块。liveness 失败会重启，让节点更落后；删除 PVC 要从零同步，代价最大；继续接流量会让用户读到旧数据。' },
  { q: '某接口的月度 SLO 是 99.9%。过去 1 小时错误率是 1.44%，燃烧速率是多少？', o: ['1.44', '14.4', '144', '0.144'], a: 1, why: '燃烧速率 = 当前错误率 ÷ 预算错误率 = 1.44% ÷ 0.1% = 14.4。按这个速度，30 天的错误预算约 50 小时就会用完。' },
  { q: '下列哪一条最适合在凌晨叫醒值班人员？', o: ['某台机器 CPU 使用率 90% 持续 1 分钟', '日志里出现一条 warning', '提现成功率低于 SLO，且燃烧速率超标持续 5 分钟', '磁盘使用率达到 60%'], a: 2, why: '应该优先告警用户可感知的症状，并加持续时间。CPU 高和单条 warning 不一定影响用户；磁盘 60% 是隐患，发工单即可。' },
  { q: '热钱包私钥应该放在哪里？', o: ['K8s Secret，它默认就把内容加密保存', '容器的环境变量，进程退出后就会消失', '节点的 keystore 目录，由节点解锁后代为签名', 'KMS、HSM 或 MPC 签名服务，应用只拿签名权限'], a: 3, why: 'K8s Secret 默认只是 base64 编码；环境变量和节点目录都会被能读配置或进入机器的人拿到。签名服务让私钥不离开受保护的环境。' },
  { q: '主网硬分叉将在下周激活。下列做法哪一个正确？', o: ['先在测试网升级验证，再逐台升级主网节点，激活时安排值班', '等激活后看到节点报错再升级，避免新版本有 Bug', '激活前把所有节点同时升级，保证版本一致，节省时间', '只升级执行客户端，共识客户端与分叉无关，不用管'], a: 0, why: '没在激活前升级的节点会停在旧链上。逐台升级可以保留可用节点；执行客户端和共识客户端都要按公告升级。' }
])}
${terms([
  ['运维', 'Operations (Ops)', '让线上服务持续可用的工作：部署、监控、告警、值班、排障、容灾。'],
  ['IOPS', 'Input/Output Operations Per Second', '存储设备每秒能完成的读写次数，决定节点能否跟上链头。'],
  ['就绪探针', 'Readiness Probe', 'K8s 检查 Pod 能否接流量；失败时从 Service 摘除，不重启。'],
  ['存活探针', 'Liveness Probe', 'K8s 检查容器是否卡死；失败时重启容器。'],
  ['链头落后', 'Head Lag', '本节点最新区块比参考源落后的区块数或秒数。'],
  ['服务水平目标', 'SLO', '在一个时间窗口内，服务指标要达到的目标值，例如 30 天成功率 99.9%。'],
  ['错误预算', 'Error Budget', '1 − SLO，表示允许失败的比例或时间。'],
  ['燃烧速率', 'Burn Rate', '当前错误率除以预算错误率，表示错误预算被消耗的速度。'],
  ['运行手册', 'Runbook', '每条告警对应的处理步骤：看什么、怎么止血、升级给谁。'],
  ['恢复时间目标 / 恢复点目标', 'RTO / RPO', 'RTO：故障后多久要恢复；RPO：最多能丢多久的数据。']
])}
` });
})();
