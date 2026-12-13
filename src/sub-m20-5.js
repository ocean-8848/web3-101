/* ---------- M20 DeFi 协议与 DApp（5/5）：M20.5 交易前端工程师 ---------- */
(() => {
CUR = 'm20-5';
roleGuide({ id: 'm20-5', role: '交易前端工程师', nav: '交易前端工程师', title: 'M20.5 交易前端工程师：面试指导', desc: '订单簿快照加增量、每秒几百条行情不卡、TradingView 图表、永续和预测市场的数字算对、签名下单和成交对账；15 道高频题',
  jd: [
    ['React / TypeScript，做过高性能、实时的交易界面', '和普通前端一样考 React 基础，但会追问“每秒 500 条消息进来，哪些走 React state，哪些不走”', '一个接公开 WebSocket 的订单簿演示，附性能剖析截图（<a href="#m09-8">M09.8</a>）'],
    ['WebSocket 低延迟数据流和状态管理，高频交互下保持流畅', '订单簿快照和增量怎么对齐、序号断了怎么办；断线重连后怎么补数据；现场手写订单簿合并', '本篇实操题 1：带序号校验和重同步的订单簿，附测试'],
    ['集成 TradingView Charting Library 并深度二开：自定义指标、在图上画委托单', '问 datafeed 要实现哪几个方法；实时 K 线怎么和历史数据拼接；怎么在图上画委托线并支持拖动改单', '一个接了 Charting Library（或开源的 Lightweight Charts）的交易页演示'],
    ['懂永续机制：保证金、杠杆、标记价格、资金费率、强平', '手算强平价和未实现盈亏；问为什么用标记价格而不用最新成交价；资金费率谁付谁', '本篇实操题 2：强平价、盈亏、资金费的计算函数和单元测试（<a href="#m11-7">M11.7</a>）'],
    ['把 Solana 或 EVM 钱包接进交易界面；对接 Hyperliquid 等永续交易所的入金和下单', '问签名下单从点按钮到成交，界面每一步显示什么；EIP-712 订单签的是什么；代理钱包（API wallet）有什么风险', '一个对接 Hyperliquid 测试网 API 的下单演示（<a href="#m11-10">M11.10</a>）'],
    ['负责自己模块的可观测性和事故响应', '问行情暴涨的晚上流量涨 10 倍前端怎么扛；问你处理过的一次线上事故', '一份前端事故复盘：时间线、根因、改进项（<a href="#m09-10">M09.10</a>）'],
    ['加分：预测市场、移动端（React Native 或 Flutter）、做过 CEX 交易页', '问预测市场的价格为什么就是概率；问同一套行情数据层怎么给 Web 和 App 共用', '一个二元预测市场的下单页（<a href="#m11-12">M11.12</a>）'],
  ],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '动机、做过哪类实时界面、用过哪些交易产品、远程与时区、英文沟通、期望薪资（常见含代币）', '没在任何交易所真正下过单，说不出订单簿、K 线、持仓页之间的关系'],
    ['技术一面：前端基础 + 实时数据', '视频 45–60 分钟', 'React 渲染机制、WebSocket、性能手段；常见现场题是合并订单簿快照和增量', '把每条 WebSocket 消息都 setState；不知道序号是干什么用的'],
    ['在线编码或 take-home', '现场 60–90 分钟；或带回家 3–4 小时', '做一个订单簿 + 成交列表 + 下单表单的小页面，接公开行情 WebSocket；或给一个故意写卡的组件让你优化', '只做顺利路径：没有断线重连、没有序号校验、价格用浮点直接显示；没有测量就说“优化好了”'],
    ['技术二面：系统设计 + 项目深挖', '60–90 分钟', '设计一个永续交易页的前端：数据层、渲染、下单、签名、降级；深挖你简历上的性能数字', '说不清快照和增量的对齐；没有降级方案；性能数字说不出测量方法'],
    ['产品 / 团队负责人面', '30–45 分钟', '对交易产品的理解、和后端撮合团队的协作、行情剧烈时的值班和事故', '没用过永续或预测市场，或者把强平价、资金费率说反'],
  ],
  roundsNote: '<p>公开的交易前端面经比 DApp 前端还少，各公司的具体题目没有可靠来源。下面写的是招聘要求里反复出现的方向：WebSocket 和订单簿、渲染性能、TradingView 图表、永续机制、签名下单、可观测性。几个可核实的事实可以放心用来准备：TradingView Charting Library 的 datafeed 要实现 6 个方法（<code>onReady</code>、<code>searchSymbols</code>、<code>resolveSymbol</code>、<code>getBars</code>、<code>subscribeBars</code>、<code>unsubscribeBars</code>）；Hyperliquid 公开了下单价格和数量的取整规则、nonce 规则；Polymarket 的 CTF Exchange 合约公开说明自己是“运营方链下撮合、链上非托管结算”的混合模式。2025–2026 年这类岗位集中在永续 DEX 和预测市场，JD 普遍把“懂永续机制”列为明显加分，Web3 钱包和签名只占一部分，React 性能和实时数据才是主考点。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '订单簿和行情推送：快照加增量、序号、重同步；对照交易所公开文档接一个真实的深度 WebSocket', ['m09-8', 'm09-5']],
      ['第 3–4 天', '渲染性能：按帧批量更新、外部 store、虚拟列表、canvas；用 Performance 面板量一次优化前后；做完本篇实操题 1', ['m03-9']],
      ['第 5–6 天', '永续机制：保证金、强平价、标记价格、资金费率；做完本篇实操题 2', ['m11-7', 'm11-8', 'm11-9']],
      ['第 7–8 天', '图表：读 TradingView datafeed 文档，写一个 datafeed 适配器，历史 K 线加实时更新', ['m09-8', 'm09-2']],
      ['第 9–11 天', '签名下单：EIP-712、Hyperliquid 的代理钱包和 nonce、Polymarket 的链下撮合；乐观更新和成交回报对账', ['m03-6', 'm11-10', 'm11-5', 'm09-6']],
      ['第 12–14 天', '按本篇系统设计题讲一遍永续交易页；整理作品 README 和性能数字；按模拟面试自问自答', ['m11-10', 'm09-10']],
    ],
    w4: [
      ['第 1 周', '补前端分层和交易所业务：订单类型、订单簿、撮合和成交回报；React 和钱包连接基础', ['m03-1', 'm03-2', 'm09-2', 'm09-5', 'm09-6']],
      ['第 2 周', '行情系统和渲染性能：快照加增量、断线重连、按帧批量、虚拟列表、Web Worker；做出订单簿演示', ['m09-8', 'm03-9', 'm03-4']],
      ['第 3 周', '衍生品和永续：保证金、强平、资金费率、ADL；几种 Perp DEX 架构；签名下单', ['m11-6', 'm11-7', 'm11-8', 'm11-9', 'm11-10', 'm03-6']],
      ['第 4 周（前半）', '预测市场：价格即概率、订单簿做市、Polymarket 架构；做一个二元市场下单页', ['m11-1', 'm11-3', 'm11-5', 'm11-12']],
      ['第 4 周（后半）', '可观测性和事故复盘；整理简历和作品；按本页 15 题和模拟面试各过两遍', ['m09-10', 'm03-8']],
    ]
  },
  list: [
    /* ---------- 订单簿与实时数据 ---------- */
    { sub: '订单簿与实时数据', q: '订单簿 WebSocket 先推快照、再推带序号的增量。你在前端怎么把两者对齐？序号断了怎么办？', lv: '中', type: '手写代码',
      pts: ['顺序：先订阅增量并缓存，再拉快照。反过来做，快照和第一条增量之间的变化会永久丢失。', '快照带一个序号（如 <code>lastUpdateId</code>）。缓存里序号不大于它的增量全部丢弃；第一条要用的增量必须正好接上（它的起始序号 ≤ 快照序号 + 1 ≤ 结束序号），接不上说明快照太旧，重拉。', '之后每条增量的起始序号必须等于上一条的结束序号 + 1。发现缺口不要“跳过继续”，立刻把盘口标为失效、界面显示“同步中”，保持订阅并重拉快照。', '增量的含义是“这个价格档的新数量”，数量为 0 表示删除该档，不是“加减多少”。', '每次应用后做一次自检：买一价必须小于卖一价，出现交叉盘也触发重同步。'],
      fu: ['有的交易所（如 Hyperliquid 的 l2Book）每次都推完整的前 N 档而不是增量，前端逻辑有什么不同？', '重同步期间，下单表单还能用吗？'],
      trap: '只处理“增量到了就合并”，没有序号校验；或者断了就忽略，盘口从此悄悄出错。', ref: 'm09-8' },
    { sub: '订单簿与实时数据', q: '线上反馈：订单簿偶尔出现买一价高于卖一价，或者某个价格档“卡住”不消失，刷新页面就好了。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['刷新就好说明服务端数据没错，问题在前端本地状态：先怀疑丢了增量或用错了快照。', '查三处：有没有序号校验（没有的话，网络抖动丢的那条增量就永远丢了）；重连后是否重新拉了快照（很多实现只重新订阅）；快照和缓存增量的拼接是否丢了第一条或重复应用。', '再查价格档的键：如果用 number 做键，<code>0.1 + 0.2</code> 这类浮点误差会让“删除 100.30”删不掉“100.30000000000001”。价格用交易所给的字符串做键。', '修法：加序号校验和交叉盘自检，任何一项失败都重同步；重连流程固定为“订阅 → 缓存 → 拉快照 → 对齐”；上报重同步次数和原因。', '验证：在测试里人为丢一条增量、乱序两条、断线一次，断言盘口和服务端快照一致。'],
      fu: ['重同步太频繁，会不会把交易所的 REST 快照接口打到限流？怎么控制？', '订单簿的重同步次数，你会设什么告警阈值？'],
      trap: '定时每 30 秒全量刷新一次“兜底”。这只是把错误的时间缩短，根因（丢增量）还在，而且会把接口打满。', ref: 'm09-8' },
    { sub: '订单簿与实时数据', q: '交易页的 WebSocket 断线重连怎么做？行情服务整个挂了，前端怎么降级？', lv: '初', type: '八股',
      pts: ['发现断线：浏览器不一定及时触发 <code>close</code>，要有应用层心跳（定时 ping，超过几秒没收到任何消息就判定断开）。', '重连：指数退避加随机抖动（例如 0.5、1、2、4 秒，上限 30 秒），避免所有用户同一时刻一起重连把服务打垮。', '重连后：重新订阅所有频道，订单簿重新拉快照对齐，用 REST 补拉断线期间的订单状态和成交，再恢复界面。', '降级：断线期间显示明显的“连接中断”状态并把行情标为过期；超过一定时间切到 REST 轮询（频率降低）；行情过期时禁止市价单或要求二次确认。', '标签页切到后台时可以减少订阅或断开，回到前台再按上面流程恢复。'],
      fu: ['一个页面要订阅订单簿、成交、K 线、我的订单，开几个 WebSocket 连接？', '多个标签页同时打开，怎么避免每个标签页都建一组连接？（SharedWorker 或 BroadcastChannel 选一个标签页做主连接。）'],
      trap: '断线后只是静默重连，界面继续显示旧价格。用户会按过期的价格下单。', ref: 'm09-8' },
    { sub: '订单簿与实时数据', q: '订单簿上的“价格合并”（0.1、1、10 一档）怎么实现？买卖两边取整方向一样吗？累计深度怎么算？', lv: '中', type: '八股',
      pts: ['合并：把每个价格换成合并档的倍数，同一档的数量相加。', '方向不同：买盘向下取整，卖盘向上取整。这样合并后显示的价格不会比真实可成交的价格更好，用户不会被误导。', '浮点问题：<code>100.07 / 0.1</code> 在 JS 里不是精确的 1000.7。先换成整数最小单位（或用字符串做定点运算）再取整。', '累计深度：从最优价往外逐档累加数量或金额，画深度条的宽度用累计值除以可见档位里的最大累计值。', '合并在每帧渲染前做一次就够，不要每来一条增量就重算整本订单簿。'],
      fu: ['合并后价格档只显示 2 位小数，但最小价格单位是 0.001（Polymarket 部分市场就是这个精度），点击某一档填进下单表单时填哪个价格？', '订单簿只显示前 20 档，本地要不要保存全部档位？'],
      trap: '买卖两边都四舍五入。卖一价被显示得比真实价格低，用户按这个价格挂的买单不会成交。', ref: ['m09-8', 'm09-5'] },
    /* ---------- 渲染性能 ---------- */
    { sub: '渲染性能', q: '行情每秒几百条更新，交易页开始卡，输入框打字都有延迟。你先怎么定位，再用哪几种办法解决？', lv: '中', type: '场景排障',
      pts: ['先量：Chrome Performance 面板录 10 秒，看长任务（超过 50 ms）、脚本和渲染各占多少；React Profiler 看哪些组件每次都重渲染、为什么。', '最常见的根因：每条 WebSocket 消息都 setState，整棵组件树每秒重渲染几百次；订单簿和成交列表的每一行都重新创建。', '修法一：消息先进缓冲区（普通对象或外部 store），每帧用 <code>requestAnimationFrame</code> 最多刷新一次界面；组件用 <code>useSyncExternalStore</code> 加选择器只订阅自己需要的那一小块。', '修法二：长列表虚拟化（只渲染可见行）；行组件 memo，键用价格或订单 id；数字用等宽字体（<code>font-variant-numeric: tabular-nums</code>），避免数字变化引起布局抖动。', '修法三：解析和订单簿合并放进 Web Worker；最高频的部分（订单簿、深度图）改用 canvas 绘制。改完再录一次，用帧率和长任务数对比。'],
      fu: ['为什么不直接用 <code>setTimeout(fn, 100)</code> 做节流？和按帧刷新比各有什么问题？', 'React 18 的自动批处理能不能解决这个问题？'],
      trap: '不量就改，或者只给组件加 memo。消息频率不降下来，memo 的比较本身也会占满主线程。', ref: 'm03-9' },
    { sub: '渲染性能', q: 'Web Worker、canvas、WebGL 在交易页里各适合做什么？什么时候不值得用？', lv: '高', type: '八股',
      pts: ['Web Worker：放 WebSocket 消息解析、订单簿合并、指标计算这类纯计算，主线程只负责画。代价是消息要在线程间复制（结构化克隆），数据量大时传可转移对象（ArrayBuffer）或只传每帧的结果。', 'canvas 2D：订单簿、深度图、成交闪烁这类“每秒变很多次、结构简单”的区域。代价是要自己处理点击区域、文字清晰度（按 <code>devicePixelRatio</code> 放大画布）和无障碍。', 'WebGL：同屏几万个点以上，例如逐笔成交的热力图、多图表联动；普通交易页用不到。TradingView 等图表库内部已经用 canvas 画了。', 'OffscreenCanvas 可以把画图本身也放进 Worker；SharedArrayBuffer 能零复制共享内存，但要求页面开启跨源隔离（COOP / COEP 响应头），会影响嵌入第三方内容。', '不值得用的情况：更新频率不高、用 DOM 加按帧批量已经够流畅的列表。先用测量证明瓶颈在哪，再选。'],
      fu: ['Worker 里能直接开 WebSocket 吗？好处是什么？（可以，主线程卡住时也不丢消息。）', 'canvas 画的订单簿，怎么让用户点击某一档把价格填进下单表单？'],
      trap: '一上来就说“全部改成 WebGL”，说不出画布上的交互、无障碍和维护成本。', ref: 'm03-9' },
    { sub: '渲染性能', q: '“我的成交”和历史订单动辄上万行，还在实时增加。列表怎么做？', lv: '初', type: '八股',
      pts: ['虚拟列表：只渲染可见区域加上下少量缓冲的行，滚动时复用 DOM（如 TanStack Virtual、react-window）。行高固定最简单。', '实时追加：新成交插到顶部时，如果用户正在往下翻，保持他看的位置不跳；在顶部显示“有 N 条新成交”，点击再滚回去。', '历史数据分页从 REST 拉（按时间或 id 游标），实时部分从 WebSocket 来，两部分按成交 id 去重合并。', '数字列右对齐、等宽字体、固定小数位，扫一眼就能比较大小。', '超过一定数量的旧数据从内存里丢掉，需要时再拉，避免页面开几个小时后内存一直涨。'],
      fu: ['WebSocket 推来的成交和 REST 拉来的第一页有重叠，怎么去重？', '为什么列表的 key 不能用数组下标？'],
      trap: '一次把几万行全部渲染，或者用下标做 key，新成交插到顶部后每一行都重新渲染。', ref: 'm03-9' },
    /* ---------- 图表 ---------- */
    { sub: '图表', q: 'TradingView Charting Library 的 datafeed 要实现哪几个方法？历史 K 线和实时 K 线怎么拼接？', lv: '中', type: '八股',
      pts: ['6 个必须的方法：<code>onReady</code>（声明支持的周期等配置）、<code>searchSymbols</code>、<code>resolveSymbol</code>（品种信息：价格精度、交易时段）、<code>getBars</code>（历史 K 线）、<code>subscribeBars</code> 和 <code>unsubscribeBars</code>（实时更新）。', '<code>getBars</code>：按 <code>[from, to)</code> 返回（单位秒），而 K 线的 <code>time</code> 是毫秒；<code>countBack</code> 是要返回的根数，比时间范围更重要；没有更早的数据时设 <code>noData: true</code>，否则图表会一直往前请求。', '<code>subscribeBars</code> 的回调只能做两件事：time 等于最后一根时整根替换（不是字段合并，OHLCV 都要给全）；time 更新时追加一根新的。不能改更早的 K 线，否则报时间错误；真要改历史要调用 <code>resetCache</code> 再让图表重载。', '拼接：先订阅实时成交并缓存，再拉历史；用最后一根历史 K 线做起点，按成交时间决定更新这一根还是开新的一根，避免历史和实时之间缺一段或重复。', '切换品种或周期时，库会调 <code>unsubscribeBars</code>，要把对应的 WebSocket 订阅和定时器清掉。'],
      fu: ['K 线是用逐笔成交在前端自己聚合，还是用服务端推的 K 线？各有什么问题？', '怎么在 K 线上画委托单和强平线，并且拖动就改单？（库提供 order line、position line 这类绘图 API，具体以授权版本为准。）'],
      trap: '<code>getBars</code> 没数据时不设 <code>noData</code>，图表无限请求；或者把时间单位弄混，K 线全部挤在 1970 年。', ref: 'm09-8' },
    /* ---------- 永续与预测市场计算 ---------- */
    { sub: '永续与预测市场计算', q: '手算：10 倍杠杆逐仓做多 0.5 BTC，开仓价 60,000，维持保证金率 0.5%。强平价是多少？标记价格 61,000 时未实现盈亏多少？前端展示要注意什么？', lv: '初', type: '手写代码',
      pts: ['多头强平价 = 开仓价 × (1 − 1/杠杆) ÷ (1 − 维持保证金率) = 60,000 × 0.9 ÷ 0.995 ≈ 54,271.36；空头是 60,000 × 1.1 ÷ 1.005 ≈ 65,671.64。', '未实现盈亏 = 方向 × (标记价格 − 开仓价) × 数量 = (61,000 − 60,000) × 0.5 = 500。用标记价格，不用最新成交价，因为强平也按标记价格判断。', '这是简化公式：真实强平价还要算进平仓手续费和已付资金费，所以界面上写“预估强平价”，以交易所接口返回的为准。', '全仓模式下强平价随账户里其他仓位的盈亏和余额变化，前端要跟着整个账户实时重算，不能开仓时算一次就不动。', '展示：强平价离标记价格很近时（例如 5% 以内）高亮警告；杠杆滑块拖动时实时显示新的强平价。'],
      fu: ['用户追加保证金后，强平价往哪个方向移动？', '为什么“标记价格”和“最新成交价”可能差很多？什么时候差最大？'],
      trap: '用最新成交价算盈亏和强平距离，行情插针时界面会显示“即将强平”吓到用户，或者反过来漏掉真实风险。', ref: ['m11-7', 'm11-9'] },
    { sub: '永续与预测市场计算', q: '资金费率在交易页上怎么展示？“0.01%”对用户意味着什么？', lv: '中', type: '八股',
      pts: ['资金费率为正时多头付给空头，为负时空头付给多头。每期金额 = 仓位数量 × 标记价格 × 费率。', '周期各平台不同：常见每 8 小时一期，Hyperliquid、dYdX v4 等每小时结算。界面要写明周期和下次结算倒计时，不能只写一个百分比。', '年化换算按实际期数：8 小时一期时 0.01% × 3 × 365 ≈ 10.95%；每小时一期时同样的 0.01% 年化约 87.6%。只给百分比不说周期，用户会严重低估成本。', '区分“预估费率”（本期还在变）和“上期已结算费率”；持仓表里显示这个仓位累计付了或收了多少资金费。', '数字格式：费率保留到 4 位小数的百分比，正负用颜色区分但同时写清“你付 / 你收”，不要只靠颜色。'],
      fu: ['为什么永续需要资金费率？它是怎么把合约价格拉回现货价格的？', '倒计时归零那一刻，前端要不要立刻刷新持仓的保证金？'],
      trap: '把正费率说成“多头收钱”，或者不写周期就把不同平台的费率放在一起比较。', ref: 'm11-8' },
    { sub: '永续与预测市场计算', q: '下单表单的价格和数量精度怎么处理？用户输入了不符合最小价格单位（tick size）或最小数量单位（lot size）的值怎么办？', lv: '中', type: '手写代码',
      pts: ['每个品种都有价格和数量的精度规则，从交易所的元数据接口读取并缓存，不写死。例如 Hyperliquid 永续：价格最多 5 位有效数字、最多 (6 − szDecimals) 位小数，整数价格总是允许；数量按 szDecimals 取整。', '不合规的价格会被交易所拒单。前端在输入时就校验，并给出最近的合法价格；改动用户输入时要明确提示，不能悄悄改。', '取整方向：限价买单的价格向下取、卖单向上取（不比用户写的更差）；数量永远向下取，不超过可用保证金能开的量。', '全程用字符串或整数做运算，不用 <code>parseFloat</code> 再 <code>toFixed</code>：<code>(1.005).toFixed(2)</code> 得到的是 1.00。', '还要检查最小下单金额、最大杠杆对应的最大数量、价格偏离标记价格太远的限制（交易所通常会拒绝离谱的限价）。'],
      fu: ['预测市场的价格是 0 到 1 之间的小数，最小价格单位也会变吗？（会。Polymarket 每个市场有自己的 tickSize，常见 0.01，也有 0.001、0.0001 等，而且运行中可能调整：行情流会推 <code>tick_size_change</code> 事件，前端要更新缓存的值，否则下单会因价格不合规被拒。）', '“按金额下单”（输入 100 USDC）时，数量怎么换算和取整？'],
      trap: '用浮点数直接拼下单参数，偶尔出现 <code>0.30000000000000004</code> 被交易所拒单。', ref: ['m03-4', 'm09-2'] },
    { sub: '永续与预测市场计算', q: '预测市场里“Yes 价格 0.62”是什么意思？买 100 USDC 的 Yes，界面上要算出哪些数字？', lv: '初', type: '八股',
      pts: ['每份 Yes 在结果为“是”时兑付 1 USDC，否则为 0。所以 0.62 的价格可以读成“市场认为发生的概率约 62%”。', '买 100 USDC：约 100 ÷ 0.62 ≈ 161.29 份（实际以订单簿上逐档吃单的均价为准）；如果结果为是，到手约 161.29 USDC，盈利约 61.29，回报率约 61%。', '大单会吃掉多个价格档，界面要显示成交均价和价格影响，而不是只用最优价算。', 'Yes 和 No 的价格之和约等于 1。显示“概率”时，用买一卖一的中间价；价差很大时改用最近成交价，否则数字会误导。', '结算前还可以随时按当前价格卖出，持仓表里显示按当前价格估算的价值和盈亏。'],
      fu: ['Yes 价格 0.62、No 价格 0.40，加起来 1.02，多出来的 0.02 是什么？', '多选项市场（例如谁会当选）里，几个选项的价格加起来应该是多少？'],
      trap: '只用最优价算份数，大单的实际均价差很多；或者把价格显示成“赔率”让用户误解兑付金额。', ref: ['m11-1', 'm11-2', 'm11-5'] },
    /* ---------- 下单、签名与对账 ---------- */
    { sub: '下单、签名与对账', q: '链上订单簿和链下撮合的交易所，前端下单有什么不同？分别说说 Hyperliquid、dYdX v4、Polymarket。', lv: '高', type: '八股',
      pts: ['共同点：下单不是发一笔普通的合约调用，而是对一份订单数据签名后提交给撮合方；用户签名证明“我同意按这个价格买卖这么多”，撮合方不能改。', 'Hyperliquid：自有 L1 上的订单簿。前端用 EIP-712 对下单动作签名，nonce 推荐用毫秒时间戳（系统保存每个签名地址最近的 100 个 nonce，新的必须更大且没用过）。为了不每单弹钱包，主账户先授权一个“代理钱包”（API wallet），之后由前端保存的代理私钥签名。', 'dYdX v4：基于 Cosmos 的应用链，每个验证者在内存里维护订单簿。短期订单带 GoodTilBlock 过期区块高度，下单和撤单都很快；长期（条件）订单要上链，撤单要等被打包。', 'Polymarket：运营方链下撮合，结算在链上的 CTF Exchange 合约里原子完成，资产不托管。订单是 EIP-712 签名的结构化数据，下单时要带上该市场的 tickSize 和是否为 negRisk 市场。', '前端要做的：签名前把订单内容翻译成人话；代理私钥只存在本地、可撤销、权限只限交易；签名被拒、nonce 冲突、订单被拒都要有明确的界面。'],
      fu: ['代理钱包的私钥存在浏览器里，被 XSS 偷走会损失什么？怎么降低风险？', '为什么链下撮合的交易所还说自己“非托管”？用户要相信撮合方什么？'],
      trap: '把签名下单说成“发一笔交易”，等 txHash 和回执；或者认为签名“只是登录”，不需要给用户解释。', ref: ['m11-10', 'm11-5', 'm03-6'] },
    { sub: '下单、签名与对账', q: '用户点了“下单”。界面马上显示了挂单（乐观更新），但 WebSocket 推来的成交比 HTTP 下单响应先到，有时还出现一个订单显示两遍。你怎么设计、怎么修？', lv: '高', type: '场景排障',
      pts: ['根因：同一个订单有三个来源（本地乐观记录、下单响应、WebSocket 推送），到达顺序不固定，没有统一的键来合并。', '修法：下单前在前端生成客户端订单 id（如 Hyperliquid 的 cloid），三个来源都用它关联；收到交易所订单 id 后建立映射。', '状态只能往前走：待提交 → 已提交 → 挂单中 → 部分成交 → 全部成交 / 已撤销 / 被拒。晚到的旧状态（例如成交后才到的“挂单中”）直接忽略。', '乐观记录有超时：几秒内没有任何确认就标为“状态未知”，主动用客户端订单 id 查询，不能一直挂着。', '断线重连后用 REST 拉当前挂单和最近成交，以服务端为准整体对账一次；成交数量和均价以成交回报为准，不用本地估算。'],
      fu: ['下单请求超时了，用户再点一次，会不会下两单？（同一个客户端订单 id 重试，交易所会拒绝重复的。）', '部分成交后用户撤单，界面上剩余数量从哪里来？'],
      trap: '按到达顺序直接覆盖状态，或者用数组下标、价格加数量去匹配订单。', ref: ['m09-5', 'm09-6'] },
    { sub: '下单、签名与对账', q: '设计一个永续 DEX 交易页的前端：订单簿、K 线、下单、持仓都在一页，要扛住行情暴涨时 10 倍的流量。', lv: '高', type: '系统设计',
      pts: ['数据层：一个 WebSocket 连接多路复用所有频道，放在 Worker 里解析和合并；每类数据一个外部 store（订单簿、成交、K 线、我的订单和持仓），组件按选择器订阅；按帧刷新界面。', '一致性：订单簿快照加增量带序号校验；我的订单用客户端订单 id 对账；重连后 REST 补拉并整体对账；持仓的盈亏和强平价用标记价格实时重算，标为“预估”。', '下单：表单按品种元数据校验精度；签名下单（代理钱包或每单签名）；乐观更新加超时；行情过期或重同步中时禁止市价单。', '扛流量：前端侧减少订阅（只订阅当前品种、后台标签页降级）、退避重连带抖动防止重连风暴、静态资源走 CDN；服务端过载时降级到 REST 轮询并显示状态。', '可观测性：上报帧率和长任务、WebSocket 断线和重同步次数、下单成功率和延迟（点击到确认）、签名拒绝率；行情高峰值班看这些看板。'],
      fu: ['手机浏览器上同一个页面怎么取舍？哪些模块先砍？', '如果要同时支持预测市场，哪些部分可以复用？'],
      trap: '只画组件树，没有数据层、对账和降级；或者说“扛流量是后端的事”。', ref: ['m11-10', 'm09-8', 'm09-10'] },
  ],
  en: [
    { q: 'The order book WebSocket sends a snapshot and then sequenced deltas. How do you line them up on the client, and what do you do when there’s a sequence gap?', zh: '订单簿 WebSocket 先推快照、再推带序号的增量。你在前端怎么把两者对齐？序号断了怎么办？',
      pts: ['I subscribe to deltas and buffer them first, then fetch the snapshot; the other order loses whatever changed in between.', 'I drop buffered deltas at or below the snapshot’s lastUpdateId, and the first delta I apply must bridge snapshot ID plus one, otherwise I refetch.', 'After that each delta must start right after the previous one ends; on a gap I mark the book stale, show syncing, keep the subscription and resync.', 'A delta sets the new size at a price level, and size zero means remove the level; it’s not an add or subtract.', 'After every update I sanity-check that best bid is below best ask, and a crossed book also triggers a resync.'],
      fu: 'Some venues push the full top N levels every time instead of deltas. What changes in your logic?' },
    { q: 'With hundreds of market data updates per second, the trading page gets janky and even typing in inputs lags. How do you find the cause, and how do you fix it?', zh: '行情每秒几百条更新，交易页开始卡，输入框打字都有延迟。你先怎么定位，再用哪几种办法解决？',
      pts: ['I measure first: a Chrome Performance recording to find long tasks over 50 ms, and React Profiler to see what re-renders and why.', 'The usual root cause is calling setState on every WebSocket message, so the whole tree re-renders hundreds of times a second.', 'Fix one is buffering messages in an external store and flushing at most once per frame with requestAnimationFrame, with useSyncExternalStore selectors per component.', 'Fix two is virtualizing long lists, memoizing rows keyed by price or order ID, and using tabular numbers so digits don’t shift the layout.', 'Fix three is moving parsing and book merging into a Web Worker and drawing the hottest parts on canvas, then re-recording to compare frame rate and long tasks.'],
      fu: 'Why not just throttle with setTimeout at 100 ms instead of flushing per frame?' },
    { q: 'A user places an order and we show it optimistically, but the WebSocket fill arrives before the HTTP response, and sometimes the same order shows up twice. How would you design this so it can’t happen?', zh: '用户点了“下单”。界面马上显示了挂单（乐观更新），但 WebSocket 推来的成交比 HTTP 下单响应先到，有时还出现一个订单显示两遍。你怎么设计、怎么修？',
      pts: ['The root cause is three sources for one order, the optimistic record, the HTTP response and the WebSocket push, arriving in any order with no shared key.', 'I generate a client order ID before sending, like Hyperliquid’s cloid, link all three sources by it, and map it to the exchange order ID when that arrives.', 'Order state only moves forward, from pending to open to partially filled to filled, canceled or rejected, so a late older status is ignored.', 'Optimistic records time out: with no confirmation after a few seconds the order becomes unknown and I query it by client order ID.', 'After a reconnect I pull open orders and recent fills over REST and reconcile against the server, using fill reports for size and average price.'],
      fu: 'If the order request times out and the user clicks again, could we place two orders?' },
  ],
  hands: [
    { t: '手写：带序号校验和重同步的本地订单簿（TypeScript）', time: '45 分钟',
      prompt: '<p>交易前端最常见的现场题。不用任何库，实现一个 <code>OrderBook</code>：</p><ul><li><code>onDelta(d)</code>：增量带 <code>first</code>、<code>last</code> 两个序号；快照到达前先缓存；已过时的丢弃；出现缺口时调用 <code>onResync</code> 并停止接收。</li><li><code>onSnapshot(s)</code>：用快照重建盘口，再把缓存里接得上的增量依次应用；快照太旧（接不上）也要重同步。</li><li>数量为 <code>"0"</code> 表示删除该档；应用后出现买一 ≥ 卖一（交叉盘）也要重同步。</li><li><code>top(side, n, step)</code>：按 step 合并价格档，买盘向下取整、卖盘向上取整。</li><li>再写一个按帧刷新的调度函数：一帧内来 100 条消息，界面只画一次。</li></ul>',
      ans: () => `<p>思路：盘口用两个 Map，键是交易所给的价格字符串，避免浮点误差导致删不掉；用一个 <code>seq</code> 记录已应用到的序号，-1 表示“没有可用快照”，这时增量只进缓存。所有异常（缺口、快照太旧、交叉盘）都走同一个出口：标为失效、清缓存、通知调用方重拉快照。</p>${code('ts', `
// 本地订单簿：价格字符串做键，数量 "0" 表示删除该档
export type Level = [price: string, size: string];
export interface Snapshot { seq: number; bids: Level[]; asks: Level[] }
export interface Delta { first: number; last: number; bids: Level[]; asks: Level[] } // 本条覆盖的序号区间

export class OrderBook {
  bids = new Map<string, number>();
  asks = new Map<string, number>();
  seq = -1;                    // 已应用到的最后序号；-1 = 没有可用快照
  private buf: Delta[] = [];   // 快照到达前先缓存增量
  private onResync: (why: string) => void;
  constructor(onResync: (why: string) => void) { this.onResync = onResync; }

  // 先订阅、再拉快照：快照到之前的增量全部进缓存
  onDelta(d: Delta): void {
    if (this.seq < 0) { this.buf.push(d); return; }
    if (d.last <= this.seq) return;                         // 已包含在快照里的旧消息
    if (d.first > this.seq + 1) return this.resync('gap ' + (this.seq + 1) + '-' + (d.first - 1));
    this.apply(d.bids, this.bids); this.apply(d.asks, this.asks);
    this.seq = d.last;
    const b = this.best('bid'), a = this.best('ask');
    if (b != null && a != null && b >= a) this.resync('crossed ' + b + ' >= ' + a);
  }

  onSnapshot(s: Snapshot): void {
    this.bids.clear(); this.asks.clear();
    this.apply(s.bids, this.bids); this.apply(s.asks, this.asks);
    this.seq = s.seq;
    const pending = this.buf; this.buf = [];
    for (const d of pending) { this.onDelta(d); if (this.seq < 0) break; } // 快照太旧会在这里触发重同步
  }

  private apply(lv: Level[], side: Map<string, number>): void {
    for (const [p, q] of lv) { const n = Number(q); if (n === 0) side.delete(p); else side.set(p, n); }
  }
  private resync(why: string): void {
    this.seq = -1; this.buf = [];      // 盘口标记为失效，界面显示“同步中”，不再接受增量
    this.onResync(why);                // 调用方：保持订阅，重新拉快照
  }
  best(side: 'bid' | 'ask'): number | null {
    let x: number | null = null;
    for (const p of (side === 'bid' ? this.bids : this.asks).keys()) {
      const v = Number(p); if (x == null || (side === 'bid' ? v > x : v < x)) x = v;
    }
    return x;
  }
  // 按 step 合并价格档：买盘向下取整、卖盘向上取整，合并后的价格不会比真实价格更好
  // 先换成 1e-8 为单位的整数再取整，避免 100.07 / 0.1 这类浮点误差
  top(side: 'bid' | 'ask', n: number, step: string): [string, number][] {
    const U = 1e8, st = Math.round(Number(step) * U), dec = (step.split('.')[1] || '').length;
    const g = new Map<number, number>();
    for (const [p, q] of side === 'bid' ? this.bids : this.asks) {
      const u = Math.round(Number(p) * U);
      const k = side === 'bid' ? Math.floor(u / st) * st : Math.ceil(u / st) * st;
      g.set(k, (g.get(k) || 0) + q);
    }
    return [...g].sort((x, y) => side === 'bid' ? y[0] - x[0] : x[0] - y[0]).slice(0, n)
      .map(([k, q]) => [(k / U).toFixed(dec), q]);
  }
}

// 渲染：消息随时进来，界面每帧最多画一次
export function frameScheduler(draw: () => void, raf = requestAnimationFrame) {
  let queued = false;
  return () => { if (queued) return; queued = true; raf(() => { queued = false; draw(); }); };
}
`)}<p>测试用例（Node 22.6 以上可以直接运行 .ts 文件；Node 23.6 起默认开启类型擦除）：</p>${code('ts', `
import assert from 'node:assert/strict';
import { OrderBook, frameScheduler } from './book.ts';

const why: string[] = [];
const ob = new OrderBook(w => why.push(w));
// 先订阅：增量先到，进缓存
ob.onDelta({ first: 98, last: 100, bids: [['100.05', '9']], asks: [] });
ob.onDelta({ first: 101, last: 102, bids: [['100.07', '2']], asks: [['100.11', '1']] });
// 快照 seq=100：98–100 被丢弃，101–102 接上
ob.onSnapshot({ seq: 100, bids: [['100.03', '5'], ['99.90', '1']], asks: [['100.20', '3']] });
assert.equal(ob.seq, 102);
assert.equal(ob.bids.has('100.05'), false);
assert.deepEqual(ob.top('bid', 5, '0.1'), [['100.0', 7], ['99.9', 1]]);
assert.deepEqual(ob.top('ask', 5, '0.1'), [['100.2', 4]]);
// 数量 0 删除该档
ob.onDelta({ first: 103, last: 103, bids: [['99.90', '0']], asks: [] });
assert.equal(ob.bids.has('99.90'), false);
// 序号缺口：104 丢了
ob.onDelta({ first: 105, last: 105, bids: [], asks: [] });
assert.equal(ob.seq, -1); assert.match(why[0], /gap 104-104/);
// 快照太旧：缓存里第一条接不上
ob.onDelta({ first: 110, last: 111, bids: [], asks: [] });
ob.onSnapshot({ seq: 105, bids: [['100', '1']], asks: [['101', '1']] });
assert.equal(ob.seq, -1); assert.match(why[1], /gap 106-109/);
// 交叉盘
ob.onSnapshot({ seq: 200, bids: [['100', '1']], asks: [['101', '1']] });
ob.onDelta({ first: 201, last: 201, bids: [['101.5', '1']], asks: [] });
assert.match(why[2], /crossed/);
// 一帧内 100 条消息只画一次
let draws = 0; const cbs: (() => void)[] = [];
const schedule = frameScheduler(() => draws++, cb => { cbs.push(cb); return 0; });
for (let i = 0; i < 100; i++) schedule();
cbs.forEach(f => f());
assert.equal(draws, 1);
console.log('all passed');
`)}<p>接到页面上：WebSocket 的 onmessage 只调用 <code>onDelta</code> 和 <code>schedule()</code>，不碰 React state；<code>draw</code> 里取 <code>top()</code> 的结果写进外部 store，组件用 <code>useSyncExternalStore</code> 读取。<code>onResync</code> 里把盘口显示为“同步中”，带退避地重新拉 REST 快照。</p><p>还缺什么（面试时主动说出来加分）：<code>best()</code> 每次遍历整个 Map，档位多时换成有序结构或只维护前 N 档；解析和合并可以整块搬进 Web Worker，每帧只把前 N 档发回主线程；重同步要限流，避免网络差时反复打快照接口；数量用 number 只适合展示，下单参数不从这里取。</p>`,
      rubric: ['对齐正确：先缓存后快照，丢弃过时增量，能发现快照太旧。', '缺口处理：发现缺口立刻停止接收并重同步，而不是跳过继续；交叉盘自检。', '数值：价格用字符串做键，合并时避开浮点误差，买卖取整方向正确。', '性能：消息处理和渲染分开，一帧最多画一次，能说出 Worker 和有序结构的下一步。'] },
    { t: '手写：下单价格和数量取整 + 永续展示计算（TypeScript）', time: '30 分钟',
      prompt: '<p>考你对精度和永续机制的理解。以 Hyperliquid 永续公开的规则为准，实现：</p><ul><li><code>roundPx(px, szDecimals, side)</code>：价格最多 5 位有效数字、最多 (6 − szDecimals) 位小数，整数价格总是允许；买单向下取整，卖单向上取整。输入输出都是字符串，不经过浮点。</li><li><code>roundSz(sz, szDecimals)</code>：数量向下取整到 szDecimals 位。</li><li><code>liqPrice</code>（逐仓、忽略手续费）、<code>upnl</code>（用标记价格）、<code>funding</code>（本期资金费，正费率多头付）。</li><li>验收：BTC（szDecimals 5）价格 97123.45 买单取 97123、卖单取 97124；10 倍做多 60,000、维持保证金率 0.5%，强平价 54,271.36。</li></ul>',
      ans: () => `<p>思路：下单参数一律当十进制字符串处理，用 bigint 做截断和进位，保证发给交易所的值和界面显示的一模一样；展示用的估算（强平价、盈亏）用 number 即可，但只用于显示，并标为“预估”。</p>${code('ts', `
// 一、下单参数：价格和数量是字符串，取整用整数运算，不经过浮点
const NUM = /^\\d+(\\.\\d+)?$/;

// 把十进制字符串截到 dec 位小数；dir 为 up 时，被截掉的部分非零就进一位
export function snap(s: string, dec: number, dir: 'down' | 'up'): string {
  if (!NUM.test(s)) throw new Error('格式不对：' + s);
  const [i, f = ''] = s.split('.');
  let u = BigInt(i + f.slice(0, dec).padEnd(dec, '0'));
  if (dir === 'up' && /[1-9]/.test(f.slice(dec))) u += 1n;
  const t = u.toString().padStart(dec + 1, '0');
  const out = dec ? t.slice(0, -dec) + '.' + t.slice(-dec) : t;
  return out.includes('.') ? out.replace(/\\.?0+$/, '') : out;   // 去掉末尾的 0，和交易所的规范化一致
}

// Hyperliquid 永续的价格规则：最多 5 位有效数字，最多 (6 - szDecimals) 位小数；整数价格总是允许
export function pxDecimals(px: string, szDecimals: number): number {
  const [i, f = ''] = px.split('.');
  const intDigits = i.replace(/^0+/, '').length;
  const sig = intDigits > 0 ? 5 - intDigits : 5 + f.match(/^0*/)![0].length;
  return Math.max(0, Math.min(6 - szDecimals, sig));
}

// 限价买单向下取整（不多付），限价卖单向上取整（不少收）；改了价格要在界面上提示用户
export const roundPx = (px: string, szDecimals: number, side: 'buy' | 'sell') =>
  snap(px, pxDecimals(px, szDecimals), side === 'buy' ? 'down' : 'up');
// 数量永远向下取整：不超过可用保证金能开的量
export const roundSz = (sz: string, szDecimals: number) => snap(sz, szDecimals, 'down');

// 二、展示用估算：只用于显示，下单参数不从这里来
export interface Pos { side: 1 | -1; entry: number; size: number; lev: number; mmr: number }
// 逐仓、忽略手续费和资金费的强平价（推导见 M11.7）
export const liqPrice = (p: Pos) =>
  p.side === 1 ? p.entry * (1 - 1 / p.lev) / (1 - p.mmr) : p.entry * (1 + 1 / p.lev) / (1 + p.mmr);
// 未实现盈亏用标记价格，不用最新成交价
export const upnl = (p: Pos, mark: number) => p.side * (mark - p.entry) * p.size;
// 本期资金费：费率为正时多头付、空头收；返回值为负表示要付
export const funding = (p: Pos, mark: number, rate: number) => -p.side * p.size * mark * rate;
`)}<p>测试用例：</p>${code('ts', `
import assert from 'node:assert/strict';
import { snap, pxDecimals, roundPx, roundSz, liqPrice, upnl, funding } from './perp.ts';

assert.equal(pxDecimals('97123.45', 5), 0);        // BTC：5 位整数已用满有效数字
assert.equal(roundPx('97123.45', 5, 'buy'), '97123');
assert.equal(roundPx('97123.45', 5, 'sell'), '97124');
assert.equal(roundPx('123456.7', 5, 'buy'), '123456'); // 整数价格总是允许
assert.equal(roundPx('3456.789', 4, 'buy'), '3456.7'); // 4 位整数只剩 1 位小数
assert.equal(roundPx('0.0123456', 0, 'buy'), '0.012345');
assert.equal(roundPx('2.5', 2, 'sell'), '2.5');
assert.equal(roundSz('0.123456', 4), '0.1234');
assert.equal(snap('1.0', 2, 'up'), '1');
assert.throws(() => roundSz('1e-3', 4));

const long = { side: 1 as const, entry: 60000, size: 0.5, lev: 10, mmr: 0.005 };
assert.equal(liqPrice(long).toFixed(2), '54271.36');
assert.equal(liqPrice({ ...long, side: -1 }).toFixed(2), '65671.64');
assert.equal(upnl(long, 61000), 500);
assert.equal(funding(long, 61000, 0.0001).toFixed(2), '-3.05');
console.log('all passed');
`)}<p>接到表单上：品种切换时从元数据接口读 szDecimals 并缓存；输入框失焦时调用 <code>roundPx</code>，结果和用户输入不同就在输入框下方提示“已调整为最小价格单位”；下单参数直接用这两个函数返回的字符串。</p><p>还缺什么（面试时主动说出来加分）：其他交易所的规则不同（例如固定 tick size、Polymarket 按市场给 tickSize 且可能中途调整），把规则做成按品种注入的函数；全仓强平价要按整个账户算；真实强平价包含平仓手续费，以接口返回为准；市价单通常实现为带滑点上限的 IOC 限价单，滑点价格也要按同样规则取整。</p>`,
      rubric: ['精度：下单参数全程字符串和 bigint，没有 parseFloat / toFixed 拼参数。', '规则：有效数字、小数位上限、整数价格例外都处理对，买卖取整方向正确。', '永续：强平价公式方向正确，盈亏用标记价格，资金费正负方向正确。', '产品意识：能说出调整价格要提示用户、展示值标为预估、规则按品种注入。'] },
  ],
  proj: {
    best: [
      ['实时订单簿 + 成交 + K 线看板：接交易所公开 WebSocket，带序号校验、重连和性能数据', '你能处理高频实时数据，盘口不会悄悄出错，并且会量性能', ['m09-8', 'm03-9']],
      ['永续下单面板：对接 Hyperliquid 测试网，签名下单、持仓、强平价和资金费展示', '你懂永续机制，能把签名下单和订单状态对账做完整', ['m11-7', 'm11-8', 'm11-10']],
      ['二元预测市场下单页：概率、份额、均价和潜在收益', '你能把预测市场的定价讲清楚并做成界面', ['m11-11', 'm11-12']],
      ['一份性能剖析报告：优化前后的帧率、长任务、内存', '你解决性能问题靠测量，不靠猜', ['m03-9']],
    ],
    resume: '<ul><li>用 React + TypeScript 实现实时订单簿和成交列表：快照加增量按序号对齐，缺口和交叉盘自动重同步；WebSocket 解析放进 Web Worker，界面按帧刷新，在每秒约 400 条消息的回放压测下长任务从每 10 秒 37 个降到 2 个（本地 Chrome Performance 口径，数字以你自己的实测为准）。</li><li>对接 Hyperliquid 测试网：代理钱包签名下单，客户端订单 id 关联下单响应和 WebSocket 推送，断线重连后自动对账挂单和成交；价格和数量按品种规则取整并有单元测试。</li><li>集成 TradingView Charting Library，实现 datafeed 适配器，历史 K 线和实时成交无缝拼接，在图上显示委托线和预估强平线。</li></ul>',
    avoid: [
      '只写“熟悉 WebSocket”“做过行情页”，说不出消息频率、怎么对齐快照、性能数字怎么来的。',
      '作品是照着教程用图表库画了一张静态 K 线，没有实时数据，没有下单。',
      '代码里用 <code>parseFloat</code> 和 <code>toFixed</code> 拼下单参数，面试官看到就会扣分。',
      '把强平价、资金费率的方向写错，或者盈亏用最新成交价算。',
      '作品仓库里提交了私钥、代理钱包私钥或交易所 API Key。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · 永续 DEX 前端组', turns: [
    ['面', '我们从你简历上的订单簿开始。WebSocket 推的是快照加增量，你是怎么接的？'],
    ['差', '连上之后先拿快照，然后每来一条增量就更新对应价格的数量，再 setState 刷新组件。', '先拿快照再订阅会丢掉中间的变化；没有序号校验，丢一条增量盘口就一直错；每条消息 setState 会卡。'],
    ['好', '先订阅并把增量缓存起来，再拉快照。缓存里序号不大于快照的丢掉，第一条必须正好接上，接不上就重拉快照。之后每条增量的起始序号必须等于上一条的结束序号加一，断了就把盘口标成“同步中”并重同步；每次应用后还检查买一是否小于卖一。消息处理不碰 React state，写进外部 store，按帧刷新一次。', '顺序、序号、异常出口、渲染都讲到了，而且自己做了交叉盘自检。'],
    ['面', '你简历上写长任务从 37 个降到 2 个，怎么测的？主要靠什么？'],
    ['好', '用公开 WebSocket 录了一段大行情时的消息，本地按原速回放，每秒约 400 条；Chrome Performance 录 10 秒数长任务。优化前每条消息都触发重渲染；主要收益来自两步：按帧合并刷新，以及把解析和合并搬进 Worker，每帧只传前 20 档回主线程。虚拟列表和行组件 memo 是小头。', '说清测量方法和场景，能区分主要收益和次要收益，数字可信。'],
    ['面', '用户反馈：他看到的预估强平价是 54,300，结果价格到了 54,500 就被强平了。你怎么查？'],
    ['差', '可能是交易所的问题，我们前端只是显示接口给的价格。', '没有先确认前端自己算的是什么、用的哪个价格，把问题推给别人。'],
    ['好', '先确认三件事。第一，我们显示的是自己算的还是接口返回的；自己算的话有没有算进平仓手续费和已付资金费，简化公式会让强平价离开仓价更远。第二，他是不是全仓：全仓时其他仓位亏损会把强平价往上推，我们有没有跟着整个账户实时重算。第三，强平按标记价格判断，他说的 54,500 可能是最新成交价，当时标记价格可能更低。查完给界面加“预估”说明，全仓下改为用接口的强平价。', '从计算口径、保证金模式、价格类型三个方向排查，都是真实常见的原因。'],
    ['面', '下单这块，我们用的是代理钱包签名，不用每单弹钱包。你觉得有什么风险？'],
    ['好', '代理私钥存在浏览器里，XSS 或被篡改的前端能直接拿它下单。提现和向别的地址转账要主钱包自己签名，代理钥匙只用来签下单、撤单、改杠杆这类交易动作；但光靠下单，用很差的价格成交，照样能把账户里的钱亏给对手方。我会做几件事：私钥只放在内存或加密存储里，设过期时间；用户可以在设置里一键撤销；严格 CSP、依赖锁定，减少 XSS 和供应链风险；大额或离标记价格很远的订单仍然二次确认。', '准确说出代理钥匙的权限边界和真实的损失方式，防护分层且可执行。'],
    ['面', '最后一个：大选夜或者行情暴涨，流量是平时的 10 倍，前端这边你会做什么准备？'],
    ['差', '加服务器，这个主要是后端的事。', '前端可以主动减少负载、防止重连风暴、在服务降级时保护用户，这些都是前端的责任。'],
    ['好', '事前：重连用指数退避加随机抖动，防止一起重连；后台标签页降级或断开；静态资源都在 CDN；准备好“只读模式”和 REST 轮询降级的开关。当晚：看帧率、断线和重同步次数、下单成功率和延迟的看板。出问题时：行情过期就禁止市价单，界面明确显示连接状态，事后写复盘。', '既有预防也有值班和降级，考虑到了用户在异常状态下按过期价格下单的风险。'],
  ] },
  ask: [
    '行情数据是自建推送还是直接连撮合方（例如 Hyperliquid）的公开 WebSocket？消息频率大概多少？——判断性能问题的量级。',
    '图表用的是 TradingView Charting Library、Lightweight Charts 还是自研？二开到什么程度？——了解入职后的主要工作。',
    '下单签名用代理钱包还是每单签名？代理私钥怎么存？——看团队怎么权衡体验和安全。',
    '前端有哪些性能和可观测性指标？上一次线上事故是什么？——看工程成熟度。',
    '要不要同时做移动端、预测市场或现货？——了解未来半年的工作范围。',
    '前端和撮合、风控团队怎么对接口？消息格式改动怎么通知？——了解协作方式。',
  ],
  red: [
    '面试作业是“做一个完整交易所前端”、要几十小时且不付费，或者作业内容就是对方正在开发的功能。',
    '要求你在自己电脑上克隆运行对方的仓库或“交易机器人”，或者连接你自己的钱包签名、授权：这是针对开发者的常见诈骗手法。',
    '产品是不公开团队、不说明撮合和清算规则的“高杠杆合约”，或者要求你在前端隐藏手续费、强平规则。',
    '公司主体和发薪主体说不清，只用代币或 USDT 发工资，没有合同。',
    '前端生产发布不走 CI，任何人都能直接改线上文件；代理私钥或 API Key 明文写在前端代码里。',
  ],
  check: [
    '能不看资料讲清订单簿快照加增量的对齐步骤，以及序号断了、快照太旧时怎么办。',
    '能手写一个带序号校验的本地订单簿，并说出价格为什么用字符串做键。',
    '能说出断线重连的完整流程：心跳、退避加抖动、重新订阅、重拉快照、补拉订单。',
    '能说出高频行情卡顿的定位方法，以及按帧刷新、外部 store、虚拟列表、Worker、canvas 各解决什么。',
    '能说出 TradingView datafeed 的 6 个方法，以及 subscribeBars 只能更新最后一根或追加。',
    '能手算强平价和未实现盈亏，并说明为什么用标记价格、为什么叫“预估”。',
    '能讲清资金费率谁付谁、周期不同时怎么换算年化。',
    '能按 tick size 和 lot size 正确取整，说出买卖方向的区别。',
    '能讲清预测市场的价格为什么是概率，买入后潜在收益怎么算。',
    '能比较 Hyperliquid、dYdX v4、Polymarket 的下单方式，并用客户端订单 id 讲清乐观更新和对账。',
  ],
  sources: [
    ['Polymarket：Senior Web Engineer, Perpetuals', 'https://jobs.generalcatalyst.com/companies/polymarket/jobs/89947208-senior-web-engineer-perps'],
    ['Superis Labs：Software Engineer, Frontend（Solana Perp DEX）', 'https://jobs.solana.com/companies/ergonia/jobs/65168113-solana-perp-dex-superis-labs-software-engineer-frontend'],
    ['TradingView Charting Library：Datafeed 必须实现的方法', 'https://www.tradingview.com/charting-library-docs/latest/connecting_data/datafeed-api/required-methods'],
    ['Hyperliquid 文档：价格和数量的取整规则', 'https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/tick-and-lot-size'],
    ['Hyperliquid 文档：nonce 与 API 钱包', 'https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/nonces-and-api-wallets'],
    ['Polymarket 文档：下单精度与 tick_size_change', 'https://docs.polymarket.com/trading/place-orders'],
    ['dYdX 文档：短期订单、GoodTilBlock 与验证者内存订单簿', 'https://docs.dydx.xyz/concepts/onboarding-faqs'],
    ['Polymarket CTF Exchange V2（链下撮合、链上结算）', 'https://github.com/Polymarket/ctf-exchange-v2'],
  ]
});
})();
