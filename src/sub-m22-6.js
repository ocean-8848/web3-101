/* ---------- M22 基础设施与运维 · 区块链节点与数据平台：M22.6 RPC 平台后端工程师 ---------- */
(() => {
CUR = 'm22-6';
roleGuide({ id: 'm22-6', role: 'RPC 平台后端工程师', nav: 'RPC 平台后端工程师', title: 'M22.6 RPC 平台后端工程师：面试指导', desc: '区块标签与批量请求、Go 转发的超时和连接池、错误重试分类、按方法分池、缓存与重组、订阅、多租户 CU 限流与计量；11 道高频题',
  alias: ['Senior Software Engineer (Go), RPC Platform', 'Senior Software Engineer - Go（RPC Platform）', 'Backend Software Engineer', 'Product Engineer (Platform)', 'RPC 平台工程师'],
  week: ['看上周各链各方法的 P99 和错误率，挑一个最差的方法定位：是上游节点慢、缓存没命中，还是某个客户的批量请求太大。', '写或评审网关代码：新链接入的方法白名单、重试分类、熔断阈值、按计算单位（CU）计费的规则。', '和节点组对一次扩容：新节点池什么时候接流量、权重怎么给、怎么回滚。', '处理一两个客户工单，例如 <code>eth_getLogs</code> 超时、WebSocket 订阅断开后丢事件，改成产品规则或文档。', '轮值 on-call，处理网关层告警，写事故复盘。'],
  not: '不负责节点机器本身的部署、同步和升级，那是 <a href="#m22-7">M22.7 区块链节点 SRE（节点平台运维）</a>；不跑验证者，那是 <a href="#m22-8">M22.8 验证者与质押基础设施工程师</a>；不做历史数据索引和流式数据产品，那是 <a href="#m22-9">M22.9 链上数据平台后端工程师（索引与流式 API）</a>。和交易所的钱包后端也不同：这里的用户是外部开发者，要处理多租户隔离和计费，交易所节点只服务自家充提（见 <a href="#m18-1">M18.1 交易所钱包后端 / 充提开发工程师</a>）。JD 标题常只写“Senior Software Engineer - Go”，看团队名是不是 RPC Platform 或 Core API。',
  duties: [
    ['QuickNode：在 RPC Platform 团队用 Go 设计、构建和优化高吞吐、低延迟的后端服务，提升可用性、降低延迟', '按方法和区块号把请求分到 latest、archive、trace 池；加按链头高度的健康检查、按错误类型的重试、按方法的超时；每个改动带压测数字上线。', '现场写多上游选路或令牌桶限流；系统设计“一个服务几十条链的 RPC 网关”，追问重组、链头一致性和重方法隔离。', '本手册实操项目 <a href="#m04-9">M04.9</a> 的网关代码，附 P99 压测结果和故障注入记录'],
    ['Alchemy：负责高并发、低延迟 API 背后的分布式系统，用自动化测试和压测验证性能，跨服务追查生产问题', '给同一请求打 trace ID，从网关一路追到哪台节点；把慢请求按客户、方法、区块范围分桶；定位后改成缓存策略或限流规则。', '给一张延迟突增的面板截图，问你先看哪三个指标；追问批量 JSON-RPC 里一个子请求失败怎么返回。', '一份 RPC 网关 SLO 文档：按方法拆的 SLI、错误预算、告警阈值'],
    ['Chainstack：做开通、可靠性、扩容、可观测、计费这类平台功能，从需求到上线和度量全程负责；会用 NATS / Kafka 一类消息队列和 K8s', '把“开一个专属节点”从工单变成 API：下单、分配机器、拉快照、同步、接入网关，每一步发事件、可重试；上线后盯开通时长和失败率。', '问一次开通流程中途失败怎么恢复、怎么保证不重复扣费；追问按 CU 计费的数据从哪来、怎么对账。', '一个带状态机和幂等重试的开通服务 demo；参考 <a href="#m01-8">M01.8</a> 的幂等写法'],
    ['QuickNode：熟悉 RPC 服务、节点基础设施或数据流水线，能排查跨服务的复杂问题', '读懂节点返回的错误码和日志，区分“节点落后”“节点缺历史状态”“客户请求本身非法”；把这三类分别路由、重试或直接拒绝。', '给一段 <code>missing trie node</code> 报错，问请求该转到哪个池；追问 <code>safe</code>、<code>finalized</code> 标签的请求能不能缓存。', '能讲清 <a href="#m01-5">M01.5</a> 的 JSON-RPC 方法分类，以及 <a href="#m04-6">M04.6</a> 里全节点和归档节点的边界'],
  ],
  lv: ['初级 / 中级：Go 并发、超时和连接池写得对；会用 curl 调通核心 JSON-RPC 方法；能实现健康检查、重试和简单缓存，并给出压测数据。Chainstack 平台岗要求 5 年以上后端经验。', '资深（QuickNode Go 岗要 6–10 年）：多考多链网关的整体设计、多租户隔离和 CU 计费模型、重组时的缓存失效、跨团队推动 SLO，以及一次自己主导的性能或可用性改进的前后数字。'],
  rounds: [
    ['招聘方初筛（TA / HR）', '视频 30 分钟', '经历是否匹配：Go 后端年限、做过的服务规模（QPS、P99）、值班经历、时区与远程', '只调过服务商 API，却说自己“做过 RPC 平台”；说不出规模数字'],
    ['技术深挖（招聘经理）', '60 分钟', '过往项目：一个高并发服务的架构、一次性能或可用性改进的前后数字；穿插 JSON-RPC 和节点八股', '只讲架构不讲数字；说不清全节点和归档节点各能回答什么'],
    ['动手环节（在线编码或结对）', '60 分钟，共享屏幕', 'Go：多上游选路、错误重试分类、令牌桶限流，或评审一段网关代码', '不处理超时和取消；限流不考虑批量；不跑测试就说写完了'],
    ['系统设计', '60 分钟，白板或在线画图', '多链 RPC 网关：分池路由、缓存与重组、多租户限流与计量、WebSocket 订阅', '只画“负载均衡 + 一排节点”；不提链头一致性和重方法隔离'],
    ['创始人 / 主管面', '30–45 分钟', '动机、主人翁意识（ownership）、值班强度、成本意识', '对 on-call 没准备；不关心每百万请求的成本'],
  ],
  roundsNote: '<p>RPC 服务商（QuickNode、Alchemy、Chainstack 一类）的工程岗多是 4–5 轮，重排障和系统设计，很少考 LeetCode 难题。QuickNode 在 2026 年初另一个基础设施岗的 JD 里公开过流程：30 分钟招聘方沟通 → 60 分钟招聘经理技术深挖 → 60 分钟与团队成员动手 → 30 分钟创始人面（该岗位已下线，未能再次核对，也不保证 RPC 平台组相同）。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'JSON-RPC 基础：方法分类、区块标签、批量与通知；用 curl 调通核心方法，记下全节点和归档节点各能回答什么', ['m01-5', 'm04-6']],
      ['第 3–4 天', 'Go 转发层：context 超时与取消、连接池、并发上限；写一个单上游代理并压测', ['m01-6', 'm04-9']],
      ['第 5–7 天', '多上游网关：分池、参考高度、熔断、错误重试分类；做完本页实操题一', ['m04-8', 'm04-9']],
      ['第 8–9 天', '缓存与重组、WebSocket 订阅重订阅与补块；给网关加重组测试', ['m04-9', 'm01-8']],
      ['第 10–11 天', '多租户：CU 计量、令牌桶、批量与 <code>eth_getLogs</code> 限制；做完实操题二', ['m04-9']],
      ['第 12–14 天', '计量计费与开通流程；按本页 11 题和模拟面试自问自答，录音回听', ['m01-8', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '节点与 JSON-RPC：执行层和共识层、节点类型、区块标签；自建一台测试网节点，理解网关背后是什么', ['m01-5', 'm04-2', 'm04-6']],
      ['第 2 周', 'RPC 网关：用 Go 实现分池路由、参考高度、熔断、错误分类，压测出 P99', ['m04-8', 'm04-9', 'm01-6']],
      ['第 3 周', '一致性与订阅：缓存和重组、链头倒退、<code>eth_subscribe</code> 断线和重组；写故障注入测试', ['m04-9', 'm01-8']],
      ['第 4 周（前半）', '多租户与计费：CU 限流、并发上限、用量事件和对账、开通状态机', ['m04-9', 'm01-8']],
      ['第 4 周（后半）', '整理作品 README、压测和故障注入数据，按本页题目和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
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
    { sub: '多租户与计费', q: '一个业务方（或客户）上线一周后，RPC 账单暴涨，还频繁收到 429。你作为平台方怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先看请求从哪来：按 Key、方法、来源（Origin、IP）统计。常见原因是前端很多查询都随新区块刷新，每出一个块几十个查询同时发出。', '查 Key 泄露：写在 <code>NEXT_PUBLIC_</code> 变量里会被打进浏览器 JS，别人可以直接盗用。修法：给 Key 设允许的来源域名和 IP，或让业务经自己的后端代理转发；泄露的 Key 立即轮换。', '帮业务降请求：读调用用 multicall 合并；按数据变化频率设缓存时间；历史记录别用 getLogs 扫块，交给索引服务。', '平台侧：按 Key 的用量突增告警；429 带 <code>Retry-After</code>；文档写清每个方法的 CU；SDK 默认带退避。', '验证：修复前后按方法对比 CU 用量和 429 次数。'],
      fu: ['历史记录页用 getLogs 扫块，怎么改？（交给索引服务，后端分页。）', '429 应该按请求数还是按 CU 判断？'],
      trap: '只想着让客户升套餐或换服务商，不去看请求被放大和 Key 泄露的根因。', ref: ['m03-9', 'm03-3', 'm04-9'] },
    { sub: '多租户与计费', q: '平台按计算单位（CU）给客户计费，还支持“开一个专属节点”的自助下单。用量数据从哪来、怎么保证不多扣也不少扣？开通流程中途失败怎么恢复？', lv: '中', type: '系统设计',
      pts: ['计量：网关在请求完成时为每条请求（批量里的每一条都算）产生一条用量记录：Key、方法、CU、状态、时间。按 Key 和分钟在本地聚合后批量写入消息队列（Kafka、NATS），不要每个请求同步写数据库。', '不多扣不少扣：每个聚合批次带唯一 ID（网关实例 + 时间窗 + 序号），消费方按 ID 幂等入库；队列至少一次投递，重复的批次被唯一键挡掉。每天用网关访问日志抽样和账单汇总对账。', '计费规则要写清并带版本：例如上游 5xx 不收费、客户参数错误照收；规则改了，历史账单仍能按当时的版本解释。', '开通专属节点是长流程：下单 → 分配机器 → 拉快照 → 同步 → 健康检查 → 接入网关。做成持久化状态机，每一步以订单号为键幂等、可重试，失败停在那一步，自动或人工从该步继续；计费从“接入网关成功”开始。', '指标：开通时长 P50 / P95、各步骤失败率、计量记录积压和对账差异。'],
      fu: ['网关实例崩溃，内存里还没发出去的一分钟用量丢了，怎么办？业务上能接受吗？', '客户投诉账单比他自己统计的请求数多一倍，你先查什么？（批量里的每条和重试是否都算进去、CU 和请求数的差别。）'],
      trap: '每个请求同步写一行数据库做计费，高峰时把数据库打挂；或者开通失败后整单重来，重复分配机器、重复扣费。', ref: ['m01-8', 'm04-9'] },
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
      ['多上游 JSON-RPC 网关（Go）：方法分类路由、参考高度与健康检查、熔断、错误重试分类、WebSocket 重订阅，附压测报告', '你能把不可靠的节点组合成可靠的服务，并能用数字说明延迟、命中率和故障切换时间', ['m04-8', 'm04-9']],
      ['重组与一致性测试套件：用本地链制造重组，验证网关缓存作废、订阅 <code>removed</code> 事件和补块', '你理解“返回了错的数据”比“返回错误”更危险，并能用测试证明网关不会这样', ['m04-9', 'm01-8']],
      ['多租户计量与限流：按 CU 的令牌桶、并发上限、用量事件幂等入库和每日对账脚本', '你懂平台的生意怎么算，能防住“一个客户拖垮整池”和“账单算错”', ['m04-9', 'm01-8']],
    ],
    resume: '<ul><li>用 Go 重写多上游 RPC 网关：按方法分 latest / archive / trace 三个池，参考高度按法定数计算并加同高度哈希比对；latest 读 P99 从约 180 毫秒降到约 60 毫秒，因单个上游故障导致的客户可见错误从每月 6 次降到 1 次。</li><li>引入按 CU 的多租户限流、批量逐条计量和 <code>eth_getLogs</code> 范围限制，消除了“单个客户拖慢整池”类事故；用量事件按批次 ID 幂等入库，每日对账差异低于 0.1%。</li></ul><p>以上数字是写法示范，请换成你自己能被追问细节的真实数据，并写清测量口径（测量位置、方法范围、负载、是否含缓存命中）。</p>',
    avoid: [
      '写“熟悉 JSON-RPC”，却说不清批量请求的返回规则和哪些错误该重试。',
      '网关作品只有 Nginx 轮询配置，没有健康检查、方法路由和重组处理。',
      '只写平均延迟，不按方法拆，也不说缓存命中的请求有没有算进去。',
      '在仓库、截图或博客里暴露真实的 RPC Key 或节点地址。',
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
    ['面', '一个客户发了一个 500 条的批量，其中 3 条超时。你返回什么？'],
    ['好', '返回一个数组，497 条正常结果，3 条各自带超时错误，按 id 对应，HTTP 仍是 200。计费按规则：超时是我们这边的问题，这 3 条不收。批量条数也该有上限，500 条已经接近，我会看这个客户是不是该用索引服务。', '懂批量语义，把计费规则和产品建议一起考虑了。'],
    ['面', '最后一个：你简历写网关 P99 60 毫秒，怎么测的？'],
    ['好', '网关入口打点，用直方图统计，按方法分开看；这个数是 eth_call 和 eth_getBalance 这类 latest 读的 P99，不含 trace 和 getLogs。负载是回放一天的生产请求样本，大约 3,000 QPS。缓存命中的请求单独统计，不混在一起。', '说清了测量位置、方法范围、负载和缓存口径，面试官会相信这个数字。'],
  ] },
  ask: [
    '自建节点和外部上游的比例大概多少？覆盖多少条链？——判断网关要处理多少种上游差异。',
    '计费是按 CU 还是按请求？CU 的定价依据怎么来的、多久复核一次？——看平台对成本有没有量化。',
    '上一次因为重组或客户端 bug 返回错误数据是什么时候，怎么发现的？——看一致性监控是否到位。',
    'on-call 怎么排、几个人轮？网关层的告警一周大概几次？——判断真实工作强度。',
    'RPC 的 SLO 怎么定，对客户承诺 SLA 吗，违约怎么处理？——看可靠性有没有被量化。',
    '这个岗位入职后前三个月最想解决的问题是什么？——了解第一个项目。',
  ],
  red: [
    '公司对外卖“无限量 RPC”，却说不清成本模型和限流策略：要么很快烧完钱，要么靠超卖压垮节点，值班会很痛苦。',
    '网关就是一层 Nginx，没有人负责一致性和计量，“出事你看着办”。',
    '招聘方只在 Telegram 等私聊里沟通，让你下载运行一个“测试项目”或安装指定软件：这是针对 Web3 求职者的常见恶意软件投递手法，只在隔离环境里看代码，不要在自己的电脑上运行。',
    '面试中透露 RPC Key 或服务器密码在群聊里明文传。',
  ],
  check: [
    '能说出 latest、safe、finalized 的区别，以及不同数据能缓存多久。',
    '能讲清批量请求的返回规则：顺序、通知、部分失败、空数组。',
    '能说出 Go 转发层的超时、连接池和取消怎么配，默认配置的坑在哪。',
    '能写出 RPC 错误的重试分类，说清发交易超时为什么不能重签。',
    '能说出全节点和归档节点的边界，以及 latest / archive / trace 分池的理由。',
    '能讲清 2 块重组时哪些缓存要作废、代码里怎么发现。',
    '能画出多上游网关的请求流水线，解释参考高度为什么用法定数而不是最大值。',
    '能讲清 <code>eth_subscribe</code> 在断线和重组时的行为，以及网关怎么补块。',
    '能用 CU 令牌桶和并发上限解释多租户隔离，说出按请求数限流会被怎么绕过。',
    '能设计用量计量的幂等入库和开通流程的状态机。',
  ],
  sources: [
    ['QuickNode：Senior Software Engineer - Go（RPC Platform，Ashby）', 'https://jobs.ashbyhq.com/quicknode/f5d45c23-66d6-47bf-950c-d1ee1b3965da'],
    ['Alchemy：Backend Software Engineer（Bucharest，Ashby）', 'https://jobs.ashbyhq.com/alchemy/e9114029-c645-44f8-8f7e-9b718c10ad94'],
    ['Chainstack：Product Engineer (Platform)（已停招）', 'https://jobs.avax.network/companies/chainstack-2/jobs/83099386-product-engineer-platform'],
    ['QuickNode：Technical Operations Engineer, Validators & Rollups（Built In，2026-02 已下线，含面试流程）', 'https://builtin.com/job/technical-operations-engineer-validators-rollups/7479772'],
    ['JSON-RPC 2.0 规范（批量、通知与错误码）', 'https://www.jsonrpc.org/specification'],
    ['ethereum.org：JSON-RPC API（区块参数标签）', 'https://ethereum.org/en/developers/docs/apis/json-rpc/'],
  ]
});
})();
