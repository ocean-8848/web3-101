/* ---------- M12.9 动手：可运行 Demo——合规引擎（Go）（examples/m12-compliance-engine） ---------- */
(() => {
CUR = 'm11-70';
addCh({ id: 'm11-70', nav: '动手：合规引擎 Demo', title: 'M12.9 动手：可运行 Demo——合规引擎（Go）', desc: '跑通一个 Go 小引擎：KYT 污点追溯评分、旅行规则、地域限制与哈希链审计', html: `
<h1>M12.9 动手：可运行 Demo——合规引擎（Go）</h1>
${meta(['在本地跑通合规引擎 Demo：用命令行和 curl 筛查地址，读懂返回的决定、原因和证据路径。', '用 haircut 口径手算一条 2 跳路径的暴露和风险分，并说清环和跳数上限怎么处理。', '读懂“最严格者胜”的规则合成、旅行规则门槛和哈希链审计日志，并列出它和生产系统的差距。'], '前置：<a href="#m11-6">M12.8 ★ 实战：合规引擎</a>、<a href="#m05-67">M12.5 链上取证与资金追踪</a>', ['trace'])}
${beginner(`<p><strong>转账图（transfer graph）</strong>：把每个地址当作一个点，把每笔转账当作一条从付款地址指向收款地址的箭头。KYT 评分就是在这张图上往回找钱的来源。</p>
<p><strong>污点（taint）与 haircut 口径</strong>：一个地址收到的钱里，有多少比例来自风险来源。haircut（按比例稀释）口径是：脏钱和干净钱混在一起后，再转出去的每一块钱都按同样比例带着“污点”。</p>
<p><strong>跳（hop）</strong>：资金从一个地址到下一个地址的一次移动。直接转给你是 1 跳，中间隔一个地址是 2 跳。</p>
<p><strong>JSONL</strong>：每行一个 JSON 对象的文本文件。适合只追加写入的日志：写一行，追加一行。</p>
<p><strong>哈希链（hash chain）</strong>：每条记录都包含上一条记录的哈希，改动任何一条，后面所有哈希都对不上。</p>
<p><strong>eth_getLogs</strong>：以太坊节点的 JSON-RPC 方法，按区块范围、合约地址和事件主题（topic）查询合约发出的日志，例如 ERC-20 的 Transfer 事件。</p>`)}
${call('info', '<p><strong>本篇和 Demo 都是教学代码，不是合规方案、法律意见或真实制裁名单。</strong>Demo 里的地址形如 <code>0x000…bad00001</code>，标签全部虚构；阈值、国家代码列表和评分参数都是示例。</p>')}

<h2>1. 一句话理解</h2>
${one('这个 Demo 把 <a href="#m11-6">M12.8</a> 的设计缩成约 1,000 行 Go：一个请求进来，引擎同时跑地域限制、KYT 污点追溯和旅行规则三类检查，按“最严格者胜”合成 ALLOW / REVIEW / BLOCK，先把决定写进哈希链审计日志，再把决定和证据路径返回给调用方。')}
${call('analogy', `<p>它像银行柜台的大额汇款审核。柜员看三样东西：你的身份证是哪国的（地域限制）；这笔钱从哪来、上家是不是有问题（KYT）；汇款单上收付款人信息填全了没有（旅行规则）。三样里任何一样说“不行”，这笔就不办；只要有一样说“要主管看一下”，就交给主管。每一笔都在流水本上登记，流水本按页编号，撕掉一页就能看出来（哈希链）。</p>
<p>比喻的局限：柜员看钱的来源靠问；链上的来源是公开的，引擎可以真的沿着转账一跳一跳往回算。但“上家是谁”仍然靠标签，标签错了，算得再精确也没用。</p>`)}
${art('一图看懂：一个请求，三类检查，最严格者胜，先记账再回答', 660, 330, [
  S.box(10, 120, 140, 76, { k: 'tint', icon: 'doc', t: '筛查请求', s: 'address · amount\ncountry · 双方信息' }),
  S.box(200, 30, 200, 60, { k: 'tint', icon: 'globe', t: '地域限制', s: '国家代码列表' }),
  S.box(200, 124, 200, 70, { k: 'info', icon: 'link', t: 'KYT 评分', s: 'haircut 往回追 N 跳\n0–100 分 + 证据路径' }),
  S.box(200, 228, 200, 60, { k: 'tint', icon: 'users', t: '旅行规则', s: '≥ 1000 美元要双方信息' }),
  S.arrow(152, 140, 198, 64), S.arrow(152, 158, 198, 158), S.arrow(152, 176, 198, 252),
  S.box(450, 110, 200, 90, { k: 'key', icon: 'scale', t: '最严格者胜', s: 'BLOCK > REVIEW > ALLOW\n每条命中都写原因' }),
  S.arrow(402, 62, 448, 130), S.arrow(402, 158, 448, 158), S.arrow(402, 256, 448, 186),
  S.box(450, 238, 200, 54, { k: 'warn', icon: 'db', t: '审计日志 JSONL', s: '先落盘，再返回' }),
  S.arrow(550, 202, 550, 236),
  S.text(330, 318, 'b0b00001：地域正常 · KYT 27 分 · 小额免旅行规则 → REVIEW（示例）', { size: 13, anchor: 'middle', mw: 640 })
], [
  ['flow', '请求同时经过三类检查；每类检查只产出“命中的规则 + 建议动作”，由右侧统一合成。'],
  ['key', '合成规则只有一条：取最严格的动作。一条 BLOCK 能压过任何数量的 ALLOW。'],
  ['risk', '审计日志写失败时引擎直接报错，不返回决定；调用方要把报错当成“不放行”。'],
  ['limit', 'KYT 分数完全取决于标签数据；Demo 的标签是虚构的几条，只用来演示算法。']
], '左边是一个筛查请求，分成三路：地域限制、KYT 评分、旅行规则。三路的结果汇到右边的“最严格者胜”框，合成 ALLOW、REVIEW 或 BLOCK，再写入审计日志 JSONL。底部示例：b0b00001 得 27 分，结果 REVIEW。', 'm11-70')}

<h2>2. 这个 Demo 实现了 M12.8 的哪些部分</h2>
${recall('<p>完整的合规引擎设计（架构、数据模型、接口、威胁模型、里程碑）在 <a href="#m11-6">M12.8 ★ 实战：合规引擎</a>；KYC、AML 与制裁筛查的业务背景在 <a href="#m11-2">M12.2</a>；旅行规则的字段和协议在 <a href="#m11-3">M12.3</a>；污点口径（poison、haircut、FIFO）和资金追踪方法在 <a href="#m05-67">M12.5 链上取证与资金追踪</a>。本篇不重复这些内容，只讲代码。</p>')}
<p>代码在仓库的 <a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m12-compliance-engine" target="_blank" rel="noopener">examples/m12-compliance-engine</a>。它只用 Go 标准库（<code>go.mod</code> 写 <code>go 1.22</code>），不需要数据库、消息队列或第三方 SDK。</p>
${tbl(['M12.8 里的组件', 'Demo 里的实现', '简化了什么'], [
  ['KYT 地址风险分（外部供应商）', '<code>internal/kyt</code>：在本地转账图上往回追 N 跳，haircut 口径，按跳数衰减', '不调用供应商；标签是本地 JSON'],
  ['名单库（OFAC SDN、内部名单）', '<code>fixtures/labels.json</code>：5 类虚构标签', '没有名单同步、版本、原子切换'],
  ['旅行规则网关（IVMS101）', '<code>internal/policy</code>：金额 ≥ 门槛时检查双方姓名和账户 4 个字段', '不组装报文，不与对手方 VASP 交换'],
  ['地域判定', '<code>internal/policy</code>：居住国或 IP 所在国命中列表就 BLOCK；居住国缺失就 REVIEW', '不做 IP 定位'],
  ['规则引擎（版本化规则集）', '<code>internal/engine</code>：规则写在代码里，阈值来自 <code>policy.json</code>；最严格者胜', '四种决定缩成三种；没有 JSON 条件树'],
  ['审计日志（只追加 + 哈希链）', '<code>internal/audit</code>：JSONL 文件，<code>O_APPEND</code> 打开，每行带上一行哈希', '没有数据库权限隔离和外部锚定'],
  ['评估 API', '<code>internal/api</code>：<code>POST /screen</code>、<code>GET /healthz</code>；<code>cmd/compliance</code> 命令行', '没有鉴权、限流、幂等键'],
  ['案件管理', '不实现', 'REVIEW 只是一个返回值']
])}

<h2>3. 代码结构</h2>
${art('代码结构图：只有 engine 认识所有规则，其他包互不依赖', 660, 300, [
  S.box(10, 30, 180, 52, { k: 'idle', dash: 1, t: 'ethlogs（可选）', s: 'eth_getLogs → 转账', mono: 1 }),
  S.box(10, 110, 180, 52, { k: 'tint', icon: 'code', t: 'cmd/compliance', s: 'screen · serve · verify', mono: 1 }),
  S.box(10, 190, 180, 52, { k: 'tint', icon: 'server', t: 'api', s: 'POST /screen', mono: 1 }),
  S.box(240, 30, 180, 52, { k: 'info', icon: 'file', t: 'fixtures/*.json', s: '标签 · 转账 · 策略', mono: 1 }),
  S.box(240, 110, 180, 132, { k: 'key', icon: 'cpu', t: 'engine.Screen', s: 'Validate\n跑全部规则\n最严格者胜\n先写审计再返回', mono: 1 }),
  S.box(480, 30, 170, 52, { k: 'tint', t: 'kyt.Graph.Score', s: '追溯 + 评分', mono: 1 }),
  S.box(480, 110, 170, 52, { k: 'tint', t: 'policy', s: 'TravelRule · Geo', mono: 1 }),
  S.box(480, 190, 170, 52, { k: 'tint', t: 'audit.Log', s: 'Append · Verify', mono: 1 }),
  S.arrow(192, 56, 238, 56),
  S.arrow(422, 56, 478, 56),
  S.arrow(192, 136, 238, 136),
  S.arrow(192, 216, 238, 216),
  S.arrow(422, 128, 478, 76),
  S.arrow(422, 150, 478, 140),
  S.arrow(422, 216, 478, 216),
  S.text(330, 282, '约 970 行业务代码 + 约 500 行测试；只依赖 Go 标准库', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', '命令行和 HTTP 是两个入口，都调用同一个 engine.Screen；ingest 子命令用 ethlogs 把链上 Transfer 写成转账文件。'],
  ['key', 'kyt、policy、audit 三个包互相不知道对方存在；engine 是唯一把它们组合起来的地方，所以换评分算法不用动旅行规则。'],
  ['limit', '图是包级依赖关系；函数名和文件名以仓库代码为准。']
], '左列是入口：可选的 ethlogs、命令行 cmd/compliance、HTTP 的 api。中间上方是 fixtures 数据文件，下方是核心 engine.Screen。右列是 kyt 评分、policy 旅行规则与地域、audit 审计日志，都由 engine 调用。', 'm11-70')}
${code('TEXT', `
m12-compliance-engine/
├── go.mod                      # go 1.22，无第三方依赖
├── cmd/compliance/main.go      # 命令行：screen / serve / ingest / verify
├── internal/
│   ├── kyt/                    # 转账图 + 污点追溯评分（graph.go、score.go）
│   ├── policy/                 # 旅行规则 + 地域限制
│   ├── engine/                 # 合成决定，最严格者胜，写审计
│   ├── audit/                  # 只追加 JSONL + 哈希链 + 校验
│   ├── api/                    # HTTP：POST /screen、GET /healthz
│   └── ethlogs/                # eth_getLogs 拉 ERC-20 Transfer（net/http）
├── fixtures/                   # 虚构标签、转账、策略、示例请求
└── scripts/anvil-demo.sh       # 在本地 anvil 上制造 Transfer 事件
`)}
${mm('一次 POST /screen 的调用链', `
sequenceDiagram
  participant C as 调用方
  participant A as api
  participant E as engine
  participant P as policy
  participant K as kyt
  participant L as audit
  C->>A: POST /screen JSON
  A->>E: Screen 请求
  E->>E: Validate 方向 地址 金额
  E->>P: Geo.Check 居住国和 IP 国
  E->>K: Graph.Score 往回追 N 跳
  K-->>E: 分数 暴露 证据路径
  E->>P: TravelRule.Check 金额和双方信息
  E->>L: Append 决定
  L-->>E: seq 和 hash
  E-->>A: Decision
  A-->>C: 200 JSON 或 400 或 500
`, [
  ['flow', 'api 只做 JSON 解析和状态码映射；所有判断都在 engine 里，命令行走的是同一条路径。'],
  ['key', 'Append 在返回之前执行。调用方拿到的每个决定，审计日志里都已经有对应的一行。'],
  ['fail', '请求格式错误返回 400，不写审计；审计写失败返回 500，调用方必须按“不放行”处理。'],
  ['limit', '三类检查是顺序执行的同步调用；生产里 KYT 是外部服务，要单独设超时和降级规则（见 <a href="#m11-6">M12.8</a>）。']
])}
<p>输入数据是三个 JSON 文件。策略文件决定所有阈值，代码里不写具体数字：</p>
${code('JSON', `
{
  "version": "demo-2026-12",
  "kyt": {
    "max_hops": 4,
    "hop_decay": 0.7,
    "severity": {
      "sanctioned": 100,
      "scam": 90,
      "mixer": 80,
      "gambling": 30,
      "exchange": 0
    }
  },
  "review_score": 25,
  "block_score": 60,
  "travel_rule_threshold_usd": 1000,
  "blocked_countries": [
    "KP",
    "IR",
    "CU"
  ]
}
`)}

<h2>4. 跑起来</h2>
${steps([
  '安装 Go 1.22 或更高版本，克隆仓库，进入 <code>examples/m12-compliance-engine</code>。',
  '运行测试：<code>go vet ./...</code> 和 <code>go test ./...</code>，6 个包全部 <code>ok</code>。测试完全离线。',
  '编译命令行：<code>go build -o compliance ./cmd/compliance</code>。',
  '用 <code>screen</code> 子命令筛查 fixtures 里的地址；每次筛查都会往 <code>audit.jsonl</code> 追加一行。',
  '用 <code>serve</code> 启动 HTTP 服务，用 curl 调 <code>POST /screen</code>。',
  '用 <code>verify</code> 校验审计日志；手动改一行，再校验一次。'
])}
${code('BASH', `
go vet ./...
go test ./...
# ok  .../internal/api      0.111s
# ok  .../internal/audit    0.110s
# ok  .../internal/engine   0.044s
# ok  .../internal/ethlogs  0.060s
# ok  .../internal/kyt      0.080s
# ok  .../internal/policy   0.072s

go build -o compliance ./cmd/compliance
./compliance screen -direction withdrawal \\
  -address 0x00000000000000000000000000000000b0b00001 -amount 500 -country SG
`)}
<p>下面是这条命令的真实输出（完整 JSON）。注意 <code>evidence</code> 里的路径：钱从混币器出发，经过 <code>11110001</code>，到达目标地址。</p>
${code('JSON', `
{
  "request": {
    "direction": "withdrawal",
    "address": "0x00000000000000000000000000000000b0b00001",
    "amount_usd": 500,
    "country": "SG"
  },
  "action": "REVIEW",
  "reasons": [
    {
      "code": "KYT_SCORE_REVIEW",
      "action": "REVIEW",
      "detail": "风险分 27 >= 审核线 25"
    }
  ],
  "kyt": {
    "address": "0x00000000000000000000000000000000b0b00001",
    "score": 27,
    "direct_hit": false,
    "exposure": {
      "mixer": 0.48
    },
    "evidence": [
      {
        "category": "mixer",
        "source": "DemoMixer（虚构混币器）",
        "path": [
          "0x00000000000000000000000000000000f00d0001",
          "0x0000000000000000000000000000000011110001",
          "0x00000000000000000000000000000000b0b00001"
        ],
        "hops": 2,
        "exposure": 0.48,
        "points": 26.88
      }
    ],
    "cutoff": false,
    "cycles_skipped": 0
  },
  "travel_rule": {
    "required": false,
    "missing": []
  },
  "geo": {
    "blocked": [],
    "unknown": false
  },
  "policy_version": "demo-2026-12",
  "decided_at": "2026-12-12T13:55:05.817109Z",
  "audit_seq": 1,
  "audit_hash": "65396bfb7742d8c99be9a7c6ea7e65194e3c8352b790f37b261a155194dc86a1"
}
`)}
<p>fixtures 里准备了 6 个场景。下表是逐个运行 <code>screen</code> 的真实结果：</p>
${tbl(['目标地址后缀', '请求', '场景', '决定 · 分数 · 命中规则'], [
  ['<code>a11ce001</code>', '200 美元，SG', '钱全部来自交易所', 'ALLOW · 0 · 无'],
  ['<code>b0b00001</code>', '500 美元，SG', '混币器 → 中转 → 目标（2 跳）', 'REVIEW · 27 · KYT_SCORE_REVIEW'],
  ['<code>e7e70001</code>', '充值 500 美元，SG', '90% 直接来自诈骗地址', 'BLOCK · 81 · KYT_SCORE_BLOCK'],
  ['<code>bad00001</code>', '50 美元，SG', '目标自己是制裁地址', 'BLOCK · 100 · KYT_DIRECT_HIT'],
  ['<code>cafe0001</code>', '50 美元，SG', '上游两个地址成环，诈骗在第 2 跳', 'REVIEW · 25 · KYT_SCORE_REVIEW'],
  ['<code>d0000005</code>', '充值 50 美元，SG', '制裁来源在第 5 跳，超过 max_hops=4', 'ALLOW · 0 · KYT_TRACE_CUTOFF（仅提示）'],
  ['<code>a11ce001</code>', '1000 美元，SG，无双方信息', '旅行规则门槛边界', 'BLOCK · 0 · TRAVEL_RULE_MISSING'],
  ['<code>a11ce001</code>', '1000 美元，SG，4 个字段齐全', '旅行规则满足', 'ALLOW · 0 · 无'],
  ['<code>a11ce001</code>', '200 美元，KP', '地域命中', 'BLOCK · 0 · GEO_BLOCKED']
])}
<p>启动 HTTP 服务，在另一个终端用 curl 调用。这个请求故意只带发起人信息：</p>
${code('BASH', `
./compliance serve -listen 127.0.0.1:8080
# 合规引擎已启动：http://127.0.0.1:8080 （POST /screen，GET /healthz），审计日志：audit.jsonl

curl -s localhost:8080/healthz
# { "status": "ok" }

curl -s -X POST localhost:8080/screen -H 'Content-Type: application/json' -d '{
  "id": "wd-1001", "direction": "withdrawal",
  "address": "0x00000000000000000000000000000000cafe0001",
  "amount_usd": 2500, "country": "SG",
  "originator": {"name": "Demo Alice", "account": "uid-10001"}
}'
`)}
${code('JSON', `
  "action": "BLOCK",
  "reasons": [
    { "code": "KYT_SCORE_REVIEW", "action": "REVIEW", "detail": "风险分 25 >= 审核线 25" },
    { "code": "TRAVEL_RULE_MISSING", "action": "BLOCK",
      "detail": "金额 2500.00 >= 门槛 1000.00，缺少：beneficiary.name, beneficiary.account" }
  ],
  "kyt": { "score": 25, "exposure": { "scam": 0.4 }, "cycles_skipped": 1, ... },
  "audit_seq": 1,
  "audit_hash": "4c01c6b2357addde5578904b50be8767eba5a2f1f9a75e1d5488f5dfa5e5cde2"
`)}
<p>这是节选。两条规则命中：KYT 建议 REVIEW，旅行规则建议 BLOCK；最终取 BLOCK。错误请求的返回：</p>
${code('BASH', `
curl -s -i -X POST localhost:8080/screen -d '{"direction":"withdrawal","address":"0x1234","country":"SG"}'
# HTTP/1.1 400 Bad Request
# { "error": "invalid request: address 不是 0x 开头的 40 位十六进制地址" }

curl -s -o /dev/null -w '%{http_code}\\n' localhost:8080/screen   # 用 GET 调用
# 405
`)}

<h2>5. KYT 评分：沿转账图往回追</h2>
<p>先看数据长什么样。标签和转账是两种结构体；Go 结构体标签（反引号里的 <code>json:"…"</code>）决定 JSON 字段名：</p>
${code('GO', `
// Label 是一条地址标签：这个地址属于谁、属于哪一类。
// 本仓库 fixtures 里的标签全部是虚构的，不对应任何真实地址或实体。
type Label struct {
	Address  string \`json:"address"\`
	Category string \`json:"category"\` // sanctioned / mixer / scam / gambling / exchange ……
	Name     string \`json:"name"\`
}

// Transfer 是一笔转账（一条边）：From 把 Amount 转给 To。
// Amount 只用来算比例，所以单位不重要；fixtures 里用“美元（示例）”。
type Transfer struct {
	From   string  \`json:"from"\`
	To     string  \`json:"to"\`
	Amount float64 \`json:"amount"\`
	TxHash string  \`json:"tx_hash,omitempty"\`
	Block  uint64  \`json:"block,omitempty"\`
}
`)}
<p>建图时，<code>NewGraph</code> 按<strong>收款地址</strong>建索引：<code>in[X]</code> 是所有转给 X 的转账，<code>inTotal[X]</code> 是它们的金额之和。这样从目标地址出发，可以直接找到“谁给它转过钱”。地址统一转成小写，避免 EIP-55 大小写校验和造成漏匹配。</p>
${mm('fixtures 里的 2 跳场景：混币器的钱经过一个中转地址到达 b0b00001', `
flowchart LR
  MIX["DemoMixer<br/>mixer 严重度 80"]:::risk -->|"600"| R["11110001<br/>流入合计 1000"]
  EX["DemoEx 热钱包<br/>exchange 严重度 0"]:::ok -->|"400"| R
  R -->|"800"| B["b0b00001<br/>流入合计 1000"]:::key
  EX -->|"200"| B
`, [
  ['flow', '评分从 b0b00001 出发，逆着箭头走：先看谁转给它（11110001 和交易所），再看谁转给 11110001。'],
  ['key', '交易所带标签，是终点，严重度 0，不加分；混币器带标签，是终点，按比例加分。'],
  ['limit', '图里没有时间：如果 11110001 是在转给 b0b00001 之后才收到混币器的钱，haircut 口径仍然会算上，这是 Demo 的简化。']
])}
<p>核心是一个深度优先的递归函数 <code>walk</code>。下面是原样摘录：</p>
${code('GO', `
	// 情况 2：深度优先往回追。onPath 记录当前路径上的地址，用来识别环。
	onPath := map[string]bool{target: true}
	visits := 0
	var total float64
	var walk func(node string, path []string, share float64, hop int)
	walk = func(node string, path []string, share float64, hop int) {
		inTotal := g.inTotal[node]
		for _, t := range g.in[node] {
			if visits++; visits > maxVisits {
				res.Cutoff = true
				return
			}
			s := share * t.Amount / inTotal // haircut：按金额比例继承
			src := t.From
			p := append([]string{src}, path...) // 新切片：路径从来源指向目标

			if l, ok := g.labels[src]; ok { // 来源有标签：记证据，停止追溯
				sev := cfg.Severity[l.Category]
				if sev <= 0 {
					continue // 干净的已知实体（如交易所），不加分
				}
				pts := sev * s * math.Pow(cfg.HopDecay, float64(hop-1))
				total += pts
				res.Exposure[l.Category] += s
				res.Evidence = append(res.Evidence, Evidence{Category: l.Category, Source: l.Name,
					Path: p, Hops: hop, Exposure: round(s, 4), Points: round(pts, 2)})
				continue
			}
			if onPath[src] { // 环：这条钱已经在当前路径上算过，跳过
				res.CyclesSkipped++
				continue
			}
			if hop >= cfg.MaxHops { // 到达跳数上限：记下“还有没追完的钱”
				if g.inTotal[src] > 0 {
					res.Cutoff = true
				}
				continue
			}
			onPath[src] = true
			walk(src, p, s, hop+1)
			delete(onPath, src)
		}
	}
	walk(target, []string{target}, 1, 1)
`)}
${steps([
  '<strong>比例继承</strong>：<code>s := share * t.Amount / inTotal</code>。<code>share</code> 是“当前节点的钱占目标收到的钱的比例”，乘上这笔转账占当前节点流入的比例，得到这笔来源占目标的比例。',
  '<strong>带标签就停</strong>：来源有标签时，记一条证据并 <code>continue</code>，不再往上追。已知是谁，再往上追只会把“交易所的所有用户”都算进来。',
  '<strong>环</strong>：<code>onPath</code> 只记录<strong>当前路径</strong>上的地址。来源已经在路径上，说明钱绕了一圈，跳过这条边并计数。递归返回时 <code>delete(onPath, src)</code>，所以同一个地址可以出现在另一条不相交的路径上。',
  '<strong>跳数上限</strong>：到达 <code>MaxHops</code> 时不再展开；如果被丢下的来源还有流入，标记 <code>Cutoff</code>，告诉调用方“分数可能偏低”。',
  '<strong>资源上限</strong>：<code>maxVisits</code>（10 万条边）防止一个巨大的图或恶意构造的请求拖垮服务。'
])}
<p><strong>算一算（示例，数字取自 fixtures，结果就是上面 CLI 的输出）：</strong>计算 <code>b0b00001</code> 的风险分。</p>
${steps([
  '第 1 跳：b0b00001 流入合计 800 + 200 = 1000。来自 11110001 的比例 = 800 ÷ 1000 = <strong>0.8</strong>；来自交易所的 200 是干净终点，不加分。',
  '第 2 跳：11110001 流入合计 600 + 400 = 1000。来自混币器的比例 = 600 ÷ 1000 = <strong>0.6</strong>。',
  '暴露 = 0.8 × 0.6 = <strong>0.48</strong>。意思是：b0b00001 收到的钱里，按 haircut 口径有 48% 来自混币器。',
  '衰减：混币器在第 2 跳，衰减系数 = 0.7^(2 − 1) = <strong>0.7</strong>。',
  '本路径分数 = 严重度 80 × 0.48 × 0.7 = <strong>26.88</strong>；只有这一条风险路径，总分四舍五入为 <strong>27</strong>。',
  '27 ≥ 审核线 25，且 &lt; 拦截线 60，所以结果是 <strong>REVIEW</strong>，命中 <code>KYT_SCORE_REVIEW</code>。',
  '对比：如果同样 48% 的钱<strong>直接</strong>来自混币器（1 跳），分数 = 80 × 0.48 × 0.7^0 = 38.4。多隔一跳，分数乘 0.7。'
])}
${mm('环的处理：c1c10001 和 c1c10002 互相转账', `
flowchart LR
  SC["DemoScam<br/>scam 严重度 90"]:::risk -->|"200"| C1["c1c10001<br/>流入合计 500"]
  C2["c1c10002<br/>流入合计 400"] -->|"300"| C1
  C1 -->|"300"| C2
  EX["DemoEx 热钱包"]:::ok -->|"100"| C2
  C1 -->|"500"| T["cafe0001"]:::key
`, [
  ['flow', 'cafe0001 的钱 100% 来自 c1c10001（第 1 跳）；c1c10001 的 40% 来自诈骗地址（第 2 跳），60% 来自 c1c10002。'],
  ['fail', '如果不检查环，c1c10001 → c1c10002 → c1c10001 → … 会无限递归，服务卡死或栈溢出。'],
  ['key', '追到 c1c10002 时，它的上游 c1c10001 已经在当前路径上，这条边被跳过，cycles_skipped = 1。分数 = 90 × 0.4 × 0.7 = 25.2，取整为 25。'],
  ['limit', '跳过环边相当于把这部分资金当作“来源未知”。更精确的做法是按时间顺序展开，但成本更高。']
])}
${call('deep', '<p><strong>为什么用 haircut，而不是 poison 或 FIFO？</strong><a href="#m05-67">M12.5</a> 讲过三种口径：poison（只要沾过脏钱，整个地址都算脏）会让一笔小额脏钱污染大量无辜资金；FIFO（先进先出）需要按时间顺序逐笔匹配，要求交易有严格的时间和余额数据；haircut 只需要金额比例，最容易实现和解释。Demo 选 haircut，并在 JSON 里输出每条路径的 <code>exposure</code>，方便你换口径对比。生产报告里必须写明用了哪一种口径。</p>')}
${call('info', '<p><strong>分数和规则是两回事。</strong>一个 5 跳外的制裁来源，衰减后只剩 24 分，低于审核线。但“和制裁对象有资金往来”本身就需要人看，所以 engine 另有一条规则：只要有任何间接制裁暴露，就至少 REVIEW（<code>KYT_SANCTIONED_EXPOSURE</code>）。测试 <code>TestSanctionedExposureAlwaysReviewed</code> 验证了这一点。</p>')}

<h2>6. 规则合成：旅行规则、地域与“最严格者胜”</h2>
<p>旅行规则检查只看金额和 4 个字段。门槛用 <code>&lt;</code> 判断“不需要”，所以恰好等于门槛也要带信息：</p>
${code('GO', `
// Check 判断是否需要旅行规则信息，以及缺了哪些字段。
// 边界：恰好等于门槛也算“需要”（>=）。
func (tr TravelRule) Check(amountUSD float64, orig, benef *Party) TravelResult {
	res := TravelResult{Missing: []string{}}
	if amountUSD < tr.ThresholdUSD {
		return res
	}
	res.Required = true
	need := func(prefix string, p *Party) {
		if p == nil || strings.TrimSpace(p.Name) == "" {
			res.Missing = append(res.Missing, prefix+".name")
		}
		if p == nil || strings.TrimSpace(p.Account) == "" {
			res.Missing = append(res.Missing, prefix+".account")
		}
	}
	need("originator", orig)
	need("beneficiary", benef)
	return res
}
`)}
<p><code>Screen</code> 把所有检查串起来。每次命中都调用 <code>hit</code>，它记下原因，并把当前动作更新为更严格的那个。<code>Action</code> 是整数（ALLOW=0、REVIEW=1、BLOCK=2），所以“更严格”就是“数值更大”：</p>
${code('GO', `
// Screen 评估一次请求：所有规则都跑一遍，最严格者胜；写审计日志成功后才返回决定。
func (e *Engine) Screen(req Request) (Decision, audit.Record, error) {
	if err := req.Validate(); err != nil {
		return Decision{}, audit.Record{}, err
	}
	req.Address = kyt.Normalize(req.Address)
	d := Decision{Request: req, Reasons: []Reason{}, PolicyVersion: e.cfg.Version, DecidedAt: e.Now().UTC()}
	hit := func(code string, a Action, detail string) {
		d.Reasons = append(d.Reasons, Reason{Code: code, Action: a, Detail: detail})
		if a > d.Action {
			d.Action = a // 最严格者胜：BLOCK > REVIEW > ALLOW
		}
	}

	// 1) 地域限制
	d.Geo = e.geo.Check(req.Country, req.IPCountry)
	if len(d.Geo.Blocked) > 0 {
		hit("GEO_BLOCKED", Block, "命中受限地区："+strings.Join(d.Geo.Blocked, ", "))
	}
	if d.Geo.Unknown {
		hit("GEO_UNKNOWN", Review, "缺少客户居住国，无法判断地域限制")
	}

	// 2) KYT 评分
	d.KYT = e.graph.Score(req.Address, e.cfg.KYT)
	switch {
	case d.KYT.DirectHit:
		hit("KYT_DIRECT_HIT", Block, "地址本身带风险标签："+d.KYT.Evidence[0].Source)
	case d.KYT.Score >= e.cfg.BlockScore:
		hit("KYT_SCORE_BLOCK", Block, fmt.Sprintf("风险分 %d >= 拦截线 %d", d.KYT.Score, e.cfg.BlockScore))
	case d.KYT.Score >= e.cfg.ReviewScore:
		hit("KYT_SCORE_REVIEW", Review, fmt.Sprintf("风险分 %d >= 审核线 %d", d.KYT.Score, e.cfg.ReviewScore))
	}
	if x := d.KYT.Exposure["sanctioned"]; x > 0 && !d.KYT.DirectHit {
		// 制裁暴露不论多小都要人看：分数会被稀释，但“和制裁对象有资金往来”本身就是事实
		hit("KYT_SANCTIONED_EXPOSURE", Review, fmt.Sprintf("间接制裁暴露 %.2f%%", x*100))
	}
	if d.KYT.Cutoff {
		hit("KYT_TRACE_CUTOFF", Allow, fmt.Sprintf("追到 %d 跳上限，上游还有资金未追溯（仅提示）", e.cfg.KYT.MaxHops))
	}

	// 3) 旅行规则
	d.TravelRule = e.tr.Check(req.AmountUSD, req.Originator, req.Beneficiary)
	if len(d.TravelRule.Missing) > 0 {
		hit("TRAVEL_RULE_MISSING", Block, fmt.Sprintf("金额 %.2f >= 门槛 %.2f，缺少：%s",
			req.AmountUSD, e.cfg.TravelRuleThresholdUSD, strings.Join(d.TravelRule.Missing, ", ")))
	}

	// 4) 先落审计日志，再返回。写不进去就报错：没有记录的决定不能生效。
	rec, err := e.log.Append(d)
	if err != nil {
		return Decision{}, audit.Record{}, fmt.Errorf("写审计日志失败：%w", err)
	}
	return d, rec, nil
}
`)}
${tbl(['规则代码', '条件（示例阈值）', '动作'], [
  ['<code>GEO_BLOCKED</code>', '居住国或 IP 所在国在 <code>blocked_countries</code> 里', 'BLOCK'],
  ['<code>GEO_UNKNOWN</code>', '居住国为空', 'REVIEW'],
  ['<code>KYT_DIRECT_HIT</code>', '目标地址自己带风险标签', 'BLOCK'],
  ['<code>KYT_SCORE_BLOCK</code>', '风险分 ≥ 60', 'BLOCK'],
  ['<code>KYT_SCORE_REVIEW</code>', '25 ≤ 风险分 &lt; 60', 'REVIEW'],
  ['<code>KYT_SANCTIONED_EXPOSURE</code>', '有任何间接制裁暴露', 'REVIEW'],
  ['<code>KYT_TRACE_CUTOFF</code>', '到达跳数上限时上游还有钱', 'ALLOW（只提示）'],
  ['<code>TRAVEL_RULE_MISSING</code>', '金额 ≥ 1000 美元且 4 个字段有缺失', 'BLOCK']
])}
${call('warn', '<p><strong>不要“短路返回”。</strong>如果代码写成“地域命中就立即 return BLOCK”，审计日志里只会有一条原因，合规人员看不到这笔交易同时还有 KYT 风险。Demo 把每条规则都跑完，<code>reasons</code> 列出全部命中，动作取最严格的一个。</p>')}

<h2>7. 审计日志：只追加 + 哈希链</h2>
${code('GO', `
// hashOf = sha256(prev_hash | seq | body)
func hashOf(prev string, seq int64, body []byte) string {
	h := sha256.New()
	h.Write([]byte(prev))
	h.Write([]byte("|" + strconv.FormatInt(seq, 10) + "|"))
	h.Write(body)
	return hex.EncodeToString(h.Sum(nil))
}

// Log 是一个打开的审计日志文件。并发安全。
type Log struct {
	mu   sync.Mutex
	f    *os.File
	seq  int64
	last string
}

// Open 打开（或创建）日志文件。已有内容会先完整校验一遍，再接着往后写。
func Open(path string) (*Log, error) {
	n, last, err := scan(path)
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return nil, err
	}
	// O_APPEND：操作系统保证每次写都追加到文件末尾，程序没有“改中间某行”的路径
	f, err := os.OpenFile(path, os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o600)
	if err != nil {
		return nil, err
	}
	return &Log{f: f, seq: n, last: last}, nil
}

// Append 把 v 序列化后追加一行，并落盘（fsync）。返回写入的记录。
func (l *Log) Append(v any) (Record, error) {
	body, err := json.Marshal(v)
	if err != nil {
		return Record{}, err
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	r := Record{Seq: l.seq + 1, PrevHash: l.last, Body: body}
	r.Hash = hashOf(r.PrevHash, r.Seq, body)
	line, err := json.Marshal(r)
	if err != nil {
		return Record{}, err
	}
	if _, err := l.f.Write(append(line, '\\n')); err != nil {
		return Record{}, err
	}
	if err := l.f.Sync(); err != nil {
		return Record{}, err
	}
	l.seq, l.last = r.Seq, r.Hash
	return r, nil
}
`)}
${steps([
  '<code>Open</code> 先完整扫描一遍已有文件，校验通过才继续写；被改过的文件会让服务启动失败。',
  '文件用 <code>O_APPEND</code> 打开，每次写入都追加到末尾；程序里没有“修改第 N 行”的代码路径。',
  '每行的 <code>hash = sha256(prev_hash | seq | body)</code>。第 1 行的 <code>prev_hash</code> 是 64 个 0。',
  '<code>Sync</code> 把数据刷到磁盘后才返回；engine 拿到记录后才把决定交给调用方。',
  '互斥锁保证并发请求不会交错写出半行或拿到相同的 seq。'
])}
<p>真实演示：10 次筛查后校验通过；把第 3 行的 <code>"action":"BLOCK"</code> 改成 <code>"action":"ALLOW"</code> 再校验：</p>
${code('BASH', `
./compliance verify -audit audit.jsonl
# 审计日志完好：10 条记录，哈希链一致

# 手动改第 3 行之后
./compliance verify -audit audit.jsonl
# 错误： 校验失败（已通过 2 条）：第 3 行哈希链不一致（seq=3）
`)}
${call('info', '<p>哈希链只能<strong>发现</strong>篡改，不能<strong>阻止</strong>篡改。能写文件的人可以把第 3 行之后的哈希全部重算一遍。所以 <a href="#m11-6">M12.8</a> 要求把最新哈希定期锚定到外部的 WORM（一次写入、多次读取）存储：只要锚点对不上，重算也会被发现。</p>')}

<h2>8. 可选：从链上拉 Transfer 事件</h2>
<p><code>ingest</code> 子命令读取环境变量 <code>RPC_URL</code>（默认 <code>http://127.0.0.1:8545</code>，即本地 anvil），用 <code>eth_getLogs</code> 按 <code>Transfer(address,address,uint256)</code> 的 topic 拉事件，每次最多查 2000 个区块。JSON-RPC 的基础见 <a href="#m01-5">M01.5 节点与 JSON-RPC</a>，ERC-20 事件见 <a href="#m02-5">M02.5</a>。解析一条日志的代码：</p>
${code('GO', `
// parse 把一条日志转成转账。ERC-721 的 Transfer 有 4 个 topic（tokenId 也被索引），这里跳过。
func parse(l rpcLog, scale *big.Float) (kyt.Transfer, bool) {
	if l.Removed || len(l.Topics) != 3 || !strings.EqualFold(l.Topics[0], TransferTopic) {
		return kyt.Transfer{}, false
	}
	raw, ok := new(big.Int).SetString(strings.TrimPrefix(l.Data, "0x"), 16)
	if !ok {
		return kyt.Transfer{}, false
	}
	amt, _ := new(big.Float).Quo(new(big.Float).SetInt(raw), scale).Float64()
	blk, _ := strconv.ParseUint(strings.TrimPrefix(l.BlockNumber, "0x"), 16, 64)
	return kyt.Transfer{From: topicAddr(l.Topics[1]), To: topicAddr(l.Topics[2]), Amount: amt,
		TxHash: l.TxHash, Block: blk}, true
}

// topicAddr：地址在 topic 里左侧补零到 32 字节，取最后 20 字节（40 个十六进制字符）。
func topicAddr(t string) string {
	t = strings.TrimPrefix(strings.ToLower(t), "0x")
	if len(t) < 40 {
		return "0x" + t
	}
	return "0x" + t[len(t)-40:]
}
`)}
<p><code>scripts/anvil-demo.sh</code> 在 anvil 上部署 4 段很短的字节码，每段只在构造函数里执行一次 <code>LOG3</code>，发出一条和 fixtures 相同的 Transfer 事件，不需要编译 Solidity。真实运行结果（这次 anvil 跑在 18545 端口）：</p>
${code('BASH', `
anvil --port 18545                       # 终端 1
export RPC_URL=http://127.0.0.1:18545    # 终端 2
sh scripts/anvil-demo.sh
# Transfer f00d0001 -> 11110001 : 600
# Transfer ec000001 -> 11110001 : 400
# Transfer 11110001 -> b0b00001 : 800
# Transfer ec000001 -> b0b00001 : 200

./compliance ingest -from 0 -to latest -decimals 18 -out data/transfers.json
# 从 http://127.0.0.1:18545 拉取区块 0–4：4 笔 Transfer，已写入 data/transfers.json

./compliance screen -transfers data/transfers.json -audit data/audit-rpc.jsonl \\
  -address 0x00000000000000000000000000000000b0b00001 -amount 500 -country SG
# 结果：REVIEW，27 分，证据路径分数 26.88（与 fixtures 相同）
`)}
${call('warn', '<p>连测试网时，把 <code>RPC_URL</code> 设成你自己的节点地址，用 <code>-token</code> 限定合约、用 <code>-from</code> 限定小范围区块。<strong>不要把带 API 密钥的 RPC 地址写进代码或提交到仓库。</strong>标签文件仍是虚构的，对真实链上数据打分没有意义，这一步只演示数据通路。</p>')}

<h2>9. 测试证明了什么</h2>
<p>所有测试离线运行，没有网络依赖（<code>ethlogs</code> 用 <code>httptest</code> 起一个假的 JSON-RPC 节点）。评分测试是表驱动的，每一行写清输入和期望，例如 2 跳衰减这一行：</p>
${code('GO', `
		{name: "2 跳衰减：80 × 0.6 × 0.8 × 0.7 = 26.88", target: "b0b00001", cfg: cfg,
			transfers: []Transfer{
				tr("f00d0001", "11110001", 600), tr("ec000001", "11110001", 400),
				tr("11110001", "b0b00001", 800), tr("ec000001", "b0b00001", 200)},
			score: 27, points: 26.88, hops: 2},
`)}
${tbl(['测试', '证明了什么'], [
  ['<code>TestScore</code>：直接命中', '目标自己带制裁标签时，不追溯，直接 100 分，<code>hops = 0</code>'],
  ['<code>TestScore</code>：1 跳比例', '一半来自诈骗、一半来自交易所 → 90 × 0.5 = 45 分；交易所不加分'],
  ['<code>TestScore</code>：2 跳衰减', '上面算一算的 26.88 与代码一致，<code>hops = 2</code>'],
  ['<code>TestScore</code>：环', '两个地址互转不会死循环；<code>cycles_skipped = 1</code>，分数 25.2'],
  ['<code>TestScore</code>：跳数上限', '制裁来源在第 5 跳：<code>max_hops = 4</code> 时 0 分且 <code>cutoff = true</code>；<code>max_hops = 5</code> 时 100 × 0.7⁴ = 24.01'],
  ['<code>TestEvidencePathAndCase</code>', '大写地址能匹配；证据路径按“来源 → 中转 → 目标”排列'],
  ['<code>TestTravelRuleThreshold</code>', '999.99 不需要；1000 需要（≥）；1000.01 信息齐全通过；只有空格的姓名算缺失'],
  ['<code>TestGeo</code>', '居住国命中、小写代码、IP 所在国命中、居住国缺失'],
  ['<code>TestDecisionPrecedence</code>', '9 个场景：地域 BLOCK 压过 KYT REVIEW；KYT 干净但旅行规则缺信息仍 BLOCK；reasons 按顺序列出全部命中'],
  ['<code>TestSanctionedExposureAlwaysReviewed</code>', '24 分低于审核线，但有间接制裁暴露，仍然 REVIEW'],
  ['<code>TestInvalidAndAuditFailure</code>', '非法方向、地址、负金额返回 <code>ErrInvalid</code>；审计写失败时不返回决定'],
  ['<code>TestAppendReopenVerify</code> / <code>TestTamperDetected</code>', '重开文件后链能接上；改一个字就被发现，且 <code>Open</code> 拒绝继续写'],
  ['<code>TestScreenHTTP</code>', '200 / 400（非法地址、拼错字段名）/ 405（GET）；只有成功的请求写审计'],
  ['<code>TestTransfers</code>', '日志解析：地址取 topic 后 20 字节，金额按精度换算，ERC-721 被跳过；5000 个区块分 3 次查询']
])}
${tryit(`<p><strong>动手练习：</strong>在本地改数据、改参数，观察分数和决定怎么变。</p>
${steps([
  '在 <code>fixtures/policy.json</code> 里把 <code>hop_decay</code> 从 0.7 改成 0.9，再筛查 <code>b0b00001</code>。预期：分数 = 80 × 0.48 × 0.9 = 34.56，取整 35，仍然 REVIEW。',
  '把 <code>max_hops</code> 改成 5，筛查 <code>d0000005</code>。预期：分数 24，<code>cutoff</code> 变成 false，原因列表里出现 <code>KYT_SANCTIONED_EXPOSURE</code>，决定 REVIEW。',
  '在 <code>fixtures/transfers.json</code> 里加一笔 <code>ec000001 → 11110001</code>、金额 1000 的转账，再筛查 <code>b0b00001</code>。预期：11110001 的混币器比例从 0.6 降到 0.3，暴露 0.24，分数 = 80 × 0.24 × 0.7 = 13.44，取整 13，决定 ALLOW。',
  '用 curl 发一个 <code>amount_usd</code> 为 999.99、不带双方信息的请求，再发一个 1000 的请求。预期：前者 ALLOW，后者 BLOCK 并列出 4 个缺失字段。',
  '运行 <code>./compliance verify</code>，然后用编辑器删掉 <code>audit.jsonl</code> 的中间一行，再运行一次。预期：报告从被删位置开始哈希链不一致；再启动 <code>serve</code> 会失败。',
  '在浏览器里做一遍 <a href="#lab-trace">资金追踪练习</a>，对比实验里“每跳置信度连乘”和本 Demo 里“每跳衰减 0.7”的异同。'
])}
<p>做完后把 <code>policy.json</code> 和 <code>transfers.json</code> 改回原样（<code>git checkout fixtures/</code>），否则 <code>go test</code> 里依赖 fixtures 的用例会失败。</p>`)}

<h2>10. 与生产系统的差距</h2>
${tbl(['方面', '本 Demo', '生产系统需要'], [
  ['标签与名单', '几条虚构 JSON', '商业 KYT 供应商的归属数据 + 官方名单定时同步、版本化、原子切换'],
  ['转账图', '全部放在内存，深度优先逐条展开', '图数据库或预计算的暴露表；对交易所热钱包等超大节点剪枝；严格的时间和资源预算'],
  ['污点口径', '只有 haircut，不看时间顺序', '支持多种口径；只计入目标转出之前流入的钱；报告写明口径'],
  ['金额', 'float64，只用来算比例', '整数或十进制类型；不同代币按同一计价单位换算'],
  ['旅行规则', '检查 4 个字段是否为空', 'IVMS101 报文、与对手方 VASP 加密交换、VASP / 自托管地址判断、按法域的门槛'],
  ['地域', '国家代码列表写在 policy.json', '名单来源可追溯、变更走审批；IP 定位、VPN 识别'],
  ['决定', 'ALLOW / REVIEW / BLOCK，没有案件管理', 'REVIEW 进入案件队列，四眼审批、SLA、可疑交易报告'],
  ['规则', '写在代码里，阈值来自文件，启动时读一次', '规则集版本化、回测、第二人批准、灰度、回滚'],
  ['审计', '本地 JSONL + 哈希链', '数据库只授予 INSERT；哈希定期锚定到 WORM 存储；个人数据加密或只存特征'],
  ['服务', '无鉴权、无限流、无指标', '服务身份或 mTLS、限流、幂等键、延迟和决策分布指标、告警']
])}

${mistakes([
  ['风险分低于审核线，就说明地址没有问题。', '分数受稀释和衰减影响。远处的制裁来源分数很低，但仍要人看；Demo 用单独的 <code>KYT_SANCTIONED_EXPOSURE</code> 规则兜底。'],
  ['往回追的跳数越多越好。', '跳数越多，路径数量呈指数增长，误伤也越多（几乎所有地址在几跳内都能连到某个交易所或混币器）。要设上限、加衰减，并在 <code>cutoff</code> 时提示。'],
  ['遇到环可以不管，反正最后会算完。', '不检查环会无限递归。Demo 用“当前路径集合”识别环，并限制最多展开 10 万条边。'],
  ['规则一命中就立即返回，效率更高。', '短路返回会让审计记录缺失其他命中原因。应跑完全部规则，再取最严格的动作。'],
  ['先把决定返回给调用方，审计日志异步写就行。', '异步写可能丢记录，留下“没有记录的决定”。Demo 先 <code>fsync</code> 落盘再返回，写失败就报错。']
])}
${recap([
  'Demo 把 M12.8 的合规引擎缩成 Go 标准库实现：KYT 评分、旅行规则、地域限制、最严格者胜、哈希链审计，入口是命令行和 <code>POST /screen</code>。',
  'KYT 用 haircut 口径往回追：暴露 = 沿路径各跳金额比例的乘积；路径分数 = 严重度 × 暴露 × 0.7^(跳数 − 1)。',
  'b0b00001 的例子：0.8 × 0.6 = 0.48，80 × 0.48 × 0.7 = 26.88 → 27 分 → REVIEW。',
  '环用“当前路径集合”识别并跳过；到达跳数上限时标记 cutoff；带标签的地址是追溯终点。',
  '旅行规则门槛用 ≥ 判断；地域命中直接 BLOCK；所有规则都跑完，再取最严格的动作。',
  '审计日志先落盘再返回；哈希链能发现篡改，配合外部锚定才能防止整段重算。'
])}
${quiz([
  { q: 'b0b00001 收到 800（来自中转地址）和 200（来自交易所）；中转地址收到 600（来自混币器）和 400（来自交易所）。按 haircut 口径，b0b00001 对混币器的暴露是多少？', o: ['0.6', '0.48', '0.8', '1.0'], a: 1, why: '暴露是沿路径各跳比例的乘积：800/1000 × 600/1000 = 0.8 × 0.6 = 0.48。0.6 和 0.8 只是单跳比例；1.0 是 poison 口径（沾过就全算）的结果。' },
  { q: '一个请求同时命中 KYT_SCORE_REVIEW（REVIEW）和 TRAVEL_RULE_MISSING（BLOCK），引擎返回什么？', o: ['ALLOW，因为 KYT 分数不高', 'REVIEW，因为 KYT 规则先执行', '返回两个决定，由调用方选择', 'BLOCK，并在 reasons 里列出两条原因'], a: 3, why: '引擎跑完全部规则，动作取最严格的一个：BLOCK > REVIEW > ALLOW。执行顺序不影响结果，reasons 保留全部命中，方便审核。' },
  { q: '旅行规则门槛是 1000 美元。下面哪个请求会被判定为“需要旅行规则信息”？', o: ['金额恰好 1000 美元', '金额 999.99 美元', '金额 0 美元', '只有金额超过 1000 美元才需要，1000 本身不需要'], a: 0, why: '代码用 amountUSD &lt; ThresholdUSD 判断“不需要”，所以等于门槛也需要。测试 TestTravelRuleThreshold 专门覆盖了 999.99、1000、1000.01 三个边界。' },
  { q: '为什么 engine 在审计日志写入失败时返回错误，而不是照常返回决定？', o: ['因为 Go 不允许忽略错误', '为了让请求更快失败，减少延迟', '没有审计记录的决定无法事后证明，调用方应把错误当作“不放行”', '因为哈希链要求每个请求都成功'], a: 2, why: '合规决定必须可追溯。写失败时返回决定，会产生日志里不存在的放行记录；fail closed（失败即不放行）是更安全的默认。' }
])}
${terms([
  ['转账图', 'Transfer graph', '以地址为点、以转账为有向边的图，用来往回追溯资金来源。'],
  ['按比例稀释', 'Haircut', '一种污点口径：混合后的资金按各来源的金额比例继承污点。'],
  ['跳数衰减', 'Hop decay', '风险来源每远一跳，证据分数乘一次小于 1 的系数。'],
  ['追溯截断', 'Trace cutoff', '到达最大跳数时上游仍有未追溯的资金，分数可能偏低。'],
  ['最严格者胜', 'Strictest wins', '多条规则同时命中时，取最严格的动作作为最终决定。'],
  ['只追加日志', 'Append-only log', '只能在末尾追加、不能修改已有记录的日志。'],
  ['失败即拒绝', 'Fail closed', '依赖出错时按最安全的结果处理（不放行），而不是默认放行。']
])}
` });
})();
