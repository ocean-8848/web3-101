/* ---------- M09 子文章：m04-80 可运行 Demo（examples/m09-mini-cex） ---------- */
(() => {

CUR = 'm04-80';
addCh({ id: 'm04-80', nav: '动手：迷你 CEX Demo', title: 'M09.13 动手：可运行 Demo——迷你 CEX（Go 标准库版）', desc: '在本机跑通撮合、双分录账本、充提与对账，逐段读懂真实代码', html: `
<h1>M09.13 动手：可运行 Demo——迷你 CEX（Go 标准库版）</h1>
${meta(['在本机运行迷你 CEX：用 curl 完成充值、下单成交、撤单、提币审批和对账。', '读懂撮合、账本、结算、充提四段核心代码，并能手算一笔带手续费的部分成交。', '说出每个测试证明了什么，以及这个 Demo 和生产系统还差哪些部分。'], '<a href="#m04-10">M09.11 实战·设计</a>、<a href="#m04-50">M09.12 实战·实现</a>')}
${beginner(`<p><b>最小单位（Base Unit）</b>：把金额换成整数来存。BTC 的最小单位是“聪”（0.00000001 BTC），USDT 在本 Demo 里的最小单位是 0.000001 USDT。整数没有浮点误差。</p>
<p><b>tick 和 lot</b>：tick 是价格的最小变动单位，lot 是数量的最小单位。交易所规定价格和数量必须是它们的整数倍。</p>
<p><b>冻结（Freeze）</b>：下单时把要花的钱从“可用”移到“冻结”。冻结的钱不能再用于别的订单或提币。</p>
<p><b>双分录（Double-entry）</b>：每笔记账至少有两条分录，一边借（减少），一边贷（增加），两边金额相等。</p>
<p><b>表格测试（Table-driven Test）</b>：把多组“输入 + 期望输出”写成一张表，用同一段代码逐行检查。Go 社区常用这种写法。</p>
<p><b>模糊测试（Fuzzing）</b>：让工具自动生成大量随机输入，检查程序在所有输入下都不违反规则。</p>`)}

<h2>1. 一句话理解</h2>
${one('这个 Demo 是 <a href="#m04-10">M09.11</a> 设计的“单进程缩小版”：一个 Go 程序、只用标准库、数据放内存，但撮合规则、双分录账本、冻结与结算、充提状态机和对账这几件核心的事，全部真实运行，并且有测试证明它们正确。')}
${call('analogy', `<p>设计篇画的是一整家餐馆：前台、后厨、收银、仓库分开，用对讲机（Kafka）联系。这个 Demo 是一辆餐车：一个人在一个小空间里完成点单、做菜、收钱、记账。规模小，但每一步的规矩和大餐馆一样：先收钱再做菜（先冻结再撮合），每一笔钱都进账本，打烊时现金和账本必须对得上（对账）。</p>
<p>类比的局限：餐车只有一个人，所以不会有“两个人同时改账本”的问题。真实交易所多个服务并发运行，需要数据库事务、幂等消费和消息队列，这些在本 Demo 里被一把互斥锁代替了。</p>`)}
${art('一图看懂：一笔买单的钱，先冻结，成交时一次记账分给三方（示例）', 660, 320, [
  S.zone(430, 20, 225, 250, { t: '② 成交：一次 Post', k: 'tint' }),
  S.box(10, 60, 170, 64, { k: 'tint', icon: 'wallet', t: 'alice 可用', s: '10,000 USDT' }),
  S.arrow(182, 92, 232, 92, { label: '① 冻结' }),
  S.box(234, 60, 170, 64, { k: 'key', icon: 'lock', t: 'alice 冻结', s: '1,202 USDT' }),
  S.box(442, 46, 200, 56, { k: 'ok', icon: 'person', t: 'bob 可用', s: '+1,199.04 USDT' }),
  S.box(442, 116, 200, 56, { k: 'info', icon: 'bank', t: 'fee 手续费账户', s: '+0.96 USDT' }),
  S.box(442, 186, 200, 56, { k: 'tint', icon: 'wallet', t: 'alice 可用', s: '+2 USDT 价格改善' }),
  S.arrow(406, 84, 440, 74), S.arrow(406, 96, 440, 144), S.arrow(406, 108, 440, 212),
  S.box(10, 170, 394, 72, { k: 'tint', icon: 'shield', t: 'Post 先检查，再写入', s: '借方合计 = 贷方合计；账户不为负\n任何一条不满足，整笔拒绝' }),
  S.text(330, 300, '借 1,202 ＝ 贷 1,199.04 + 0.96 + 2（单位 USDT，示例）', { size: 13.5, anchor: 'middle', mw: 620 })
], [
  ['flow', '钱只在账户之间移动：可用 → 冻结 → 对手方、手续费账户和退款，没有凭空出现或消失。'],
  ['key', '冻结额按 alice 自己的限价 60,100 计算；成交价是 bob 的挂单价 60,000，多冻结的 2 USDT 在同一笔记账里退回。'],
  ['risk', '如果先撮合再冻结，alice 可能用同一笔钱同时下两张单，账本会出现负数。'],
  ['limit', '图里只画了 USDT 一侧；同一笔记账里还有 BTC 一侧：bob 冻结的 0.02 BTC 分给 alice 和手续费账户。']
], 'alice 可用 USDT 先移到冻结桶，成交时一次记账把冻结的 1,202 USDT 分给 bob、手续费账户和 alice 自己的退款', 'm04-80')}

<h2>2. Demo 做了什么：和设计篇的对应</h2>
<p>代码在仓库的 <a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m09-mini-cex" target="_blank" rel="noopener noreferrer">examples/m09-mini-cex</a>。它只依赖 Go 标准库（<code>go.mod</code> 写 <code>go 1.22</code>），不需要数据库、Kafka、Docker，也不需要区块链节点。</p>
${tbl(['设计篇里的部分', 'Demo 里的实现', '简化了什么'], [
  ['matching 服务（<a href="#m04-10">M09.11</a> 第 4 节）', '<code>internal/matching</code>：价格优先、时间优先的订单簿；限价单、市价单、部分成交、撤单、自成交保护', '不读 Kafka，不做快照；只有 GTC 限价和市价'],
  ['ledger 服务与三张账本表（第 6 节）', '<code>internal/ledger</code>：账户 =（所有者, 资产, 桶）；每笔记账借贷平衡；业务号幂等；余额不为负', '数据在内存 map 里，不落 PostgreSQL'],
  ['order + settlement 服务（实现篇 8.2）', '<code>internal/exchange</code>：冻结 → 撮合 → 逐笔结算 → 剩余解冻', '同步执行，用一把互斥锁代替单线程消费'],
  ['wallet 服务（第 4、6 节）', '<code>internal/wallet</code>：充值按确认数入账；提币 申请 → 冻结 → 审批', '充值由接口模拟推送，不扫链；审批通过即完成'],
  ['对账（第 2 节“正确性”、实现篇第 9 节）', '<code>GET /reconcile</code>：账本自校验 + 账本合计对比充提累计', '手动触发，没有定时任务和告警'],
  ['REST 接口（第 7 节）', '<code>internal/httpapi</code>：Go 1.22 <code>ServeMux</code> 路由', '没有登录、API Key 和签名']
])}
<p>Demo 的单位约定需要先记住。所有金额和价格都是 <code>int64</code> 整数：</p>
${tbl(['量', '单位', '例子'], [
  ['BTC 余额', '1 = 1 聪 = 0.00000001 BTC', '1 BTC = <code>100000000</code>'],
  ['USDT 余额', '1 = 0.000001 USDT', '10,000 USDT = <code>10000000000</code>'],
  ['价格 <code>price</code>', '1 tick = 0.01 USDT/BTC', '60,000 USDT/BTC = <code>6000000</code>'],
  ['数量 <code>qty</code>', '1 lot = 0.0001 BTC = 10,000 聪', '0.02 BTC = <code>200</code>']
])}
${call('info', '<p>为什么这样选：1 tick × 1 lot = 0.01 × 0.0001 = 0.000001 USDT，正好是 1 个 USDT 最小单位。所以成交额 = <code>price × qty</code>，结果直接是 USDT 最小单位，不需要除法，也就没有舍入误差。真实交易所也用“价格精度 + 数量精度”保证这一点。</p>')}

<h2>3. 代码结构</h2>
${art('代码结构图：5 个包，只有 ledger 改余额', 660, 360, [
  S.zone(10, 24, 640, 300, { t: '一个 Go 进程（main.go 组装）', k: 'tint' }),
  S.box(230, 48, 200, 52, { k: 'tint', icon: 'globe', t: 'httpapi', s: 'server.go · 路由', mono: 1 }),
  S.box(40, 140, 220, 60, { k: 'tint', icon: 'gear', t: 'exchange', s: '冻结 → 撮合 → 结算', mono: 1 }),
  S.box(400, 140, 220, 60, { k: 'tint', icon: 'wallet', t: 'wallet', s: '充值 · 提币 · 对账', mono: 1 }),
  S.box(40, 244, 220, 60, { k: 'info', icon: 'cpu', t: 'matching', s: '订单簿 · 不碰余额', mono: 1 }),
  S.box(400, 244, 220, 60, { k: 'key', icon: 'db', t: 'ledger', s: '唯一能改余额的包', mono: 1 }),
  S.arrow(300, 102, 180, 138), S.arrow(360, 102, 480, 138),
  S.arrow(150, 202, 150, 242, { label: 'Submit' }),
  S.arrow(262, 190, 398, 262),
  S.arrow(510, 202, 510, 242, { label: 'Post' }),
  S.text(330, 346, 'matching 决定谁和谁成交；ledger 决定钱怎么动', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', 'httpapi 只做参数解析和错误码映射；业务逻辑在 exchange 和 wallet 里。'],
  ['key', 'exchange 和 wallet 都只能通过 ledger.Post 改余额，和设计篇“只有 ledger 写余额表”一致。'],
  ['limit', 'matching 包完全不知道余额。它能单独测试，也能在以后拆成独立的撮合服务。']
], 'httpapi 调用 exchange 和 wallet；exchange 调用 matching 撮合并调用 ledger 记账；wallet 调用 ledger 记账', 'm04-80')}
${tbl(['文件', '行数', '职责'], [
  ['<code>main.go</code>', '45', '读环境变量 <code>ADDR</code>、<code>CONFIRMATIONS</code>，组装组件，启动 HTTP 服务'],
  ['<code>internal/matching/book.go</code>', '228', '订单簿、撮合、撤单、深度、市价买单成本估算'],
  ['<code>internal/ledger/ledger.go</code>', '231', '账户、分录、<code>Post</code>、余额查询、<code>Verify</code>'],
  ['<code>internal/exchange/exchange.go</code>', '258', '下单冻结、结算、解冻、撤单、成交列表'],
  ['<code>internal/wallet/wallet.go</code>', '187', '充值确认、提币审批、对账报告'],
  ['<code>internal/httpapi/server.go</code>', '193', '11 个路由与错误码映射']
])}
<p>下面这张时序图是一次 <code>POST /orders</code> 在代码里经过的路径。第 5 节会按这个顺序读代码。</p>
${mm('一次下单在代码里的路径', `
sequenceDiagram
  autonumber
  participant C as curl
  participant H as httpapi
  participant X as exchange
  participant L as ledger
  participant M as matching
  C->>H: POST /orders JSON
  H->>X: Place 下单请求
  X->>L: Post order-freeze 冻结
  L-->>X: 成功 或 余额不足
  X->>M: Submit 订单
  M-->>X: 成交列表 与 是否挂单
  loop 每笔成交
    X->>L: Post trade 结算 7 条分录
  end
  X->>L: Post order-release 解冻剩余 仅在未挂单时
  X-->>H: 订单状态
  H-->>C: 200 与订单 JSON
`, [
  ['flow', '冻结在撮合之前。冻结失败（第 4 步返回余额不足）时，订单不会进入订单簿。'],
  ['key', '每笔成交是一次独立的 Post，业务号是 trade:成交序号。同一成交不会被记两次。'],
  ['fail', '结算时账本拒绝记账，说明代码有 bug。Demo 选择 panic 停下，而不是带着错误继续撮合。'],
  ['limit', '整个过程在一把互斥锁内完成，所以客户端拿到响应时成交已经结算完。生产系统是异步的，见 M09.11 的调用链图。']
])}

<h2>4. 在本机运行</h2>
${steps(['安装 Go 1.22 或更新版本，运行 <code>go version</code> 确认。', '克隆仓库，进入 <code>examples/m09-mini-cex</code>。', '运行测试，确认全部通过。', '启动服务，另开一个终端用 curl 调用。'])}
${code('BASH', `
git clone https://github.com/ocean-8848/web3-101.git
cd web3-101/examples/m09-mini-cex
go vet ./...
go test ./...
# ?   	github.com/ocean-8848/web3-101/examples/m09-mini-cex	[no test files]
# ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/exchange	0.654s
# ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/httpapi	0.022s
# ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/ledger	0.337s
# ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/matching	0.016s
# ok  	github.com/ocean-8848/web3-101/examples/m09-mini-cex/internal/wallet	0.011s

go run .
# 2026/12/12 17:55:39 mini-cex listening on http://127.0.0.1:8080 (BTC/USDT, deposits need 3 confirmations)
`)}
<p>服务默认监听 <code>127.0.0.1:8080</code>，充值需要 3 个确认。可以用环境变量改：<code>ADDR=127.0.0.1:9090 CONFIRMATIONS=12 go run .</code>。</p>
<p>在另一个终端里按顺序执行下面的命令。注释里是真实输出。</p>
${code('BASH', `
B=http://127.0.0.1:8080

# 1. 充值：1 个确认时只记录，不入账
curl -s -X POST $B/deposits -d '{"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":1}'
# {"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":1,"status":"confirming"}

# 2. 同一笔充值确认数到 3：入账 10,000 USDT；再给 bob 充 1 BTC
curl -s -X POST $B/deposits -d '{"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":3}'
# {"txId":"0xa1:0","user":"alice","asset":"USDT","amount":10000000000,"confirmations":3,"status":"credited"}
curl -s -X POST $B/deposits -d '{"txId":"0xb1:0","user":"bob","asset":"BTC","amount":100000000,"confirmations":3}'
# {"txId":"0xb1:0","user":"bob","asset":"BTC","amount":100000000,"confirmations":3,"status":"credited"}

# 3. bob 挂卖 0.05 BTC @ 60,000：冻结 5,000,000 聪
curl -s -X POST $B/orders -d '{"user":"bob","side":"sell","type":"limit","price":6000000,"qty":500}'
# {"id":1,"user":"bob","side":"sell","type":"limit","price":6000000,"qty":500,"filled":0,"frozenAsset":"BTC","frozen":5000000,"status":"new"}

# 4. alice 限价 60,100 买 0.02 BTC：按 bob 的价格 60,000 成交
curl -s -X POST $B/orders -d '{"user":"alice","side":"buy","type":"limit","price":6010000,"qty":200}'
# {"id":2,"user":"alice","side":"buy","type":"limit","price":6010000,"qty":200,"filled":200,"frozenAsset":"USDT","frozen":0,"status":"filled"}

# 5. 看深度、成交和余额
curl -s "$B/depth?levels=5"
# {"asks":[{"price":6000000,"qty":300}],"bids":[]}
curl -s $B/trades
# [{"seq":1,"price":6000000,"qty":200,"takerSide":"buy","buyFee":2000,"sellFee":960000}]
curl -s "$B/balances?user=alice"
# {"balances":[{"asset":"BTC","available":1998000,"frozen":0},{"asset":"USDT","available":8800000000,"frozen":0}],"user":"alice"}
curl -s "$B/balances?user=bob"
# {"balances":[{"asset":"BTC","available":95000000,"frozen":3000000},{"asset":"USDT","available":1199040000,"frozen":0}],"user":"bob"}
curl -s "$B/balances?user=fee"
# {"balances":[{"asset":"BTC","available":2000,"frozen":0},{"asset":"USDT","available":960000,"frozen":0}],"user":"fee"}

# 6. bob 撤掉剩余 0.03 BTC
curl -s -X DELETE "$B/orders/1?user=bob"
# {"id":1,"user":"bob","side":"sell","type":"limit","price":6000000,"qty":500,"filled":200,"frozenAsset":"BTC","frozen":0,"status":"canceled"}

# 7. 提币：申请（冻结）→ 审批通过 → 重复审批被拒绝
curl -s -X POST $B/withdrawals -d '{"user":"alice","asset":"BTC","amount":1000000,"address":"0x00000000000000000000000000000000000000aa"}'
# {"id":1,"user":"alice","asset":"BTC","amount":1000000,"address":"0x00000000000000000000000000000000000000aa","status":"pending_review"}
curl -s -X POST $B/withdrawals/1/approve
# {"id":1,"user":"alice","asset":"BTC","amount":1000000,"address":"0x00000000000000000000000000000000000000aa","status":"done"}
curl -s -X POST $B/withdrawals/1/approve
# {"error":"withdrawal is not pending review"}

# 8. 对账
curl -s $B/reconcile
# {"assets":[{"asset":"BTC","ledgerTotal":99000000,"deposited":100000000,"withdrawn":1000000,"diff":0,"ok":true},{"asset":"USDT","ledgerTotal":10000000000,"deposited":10000000000,"withdrawn":0,"diff":0,"ok":true}],"ledgerVerify":"ok"}
`)}
${call('info', '<p>服务把数据放在内存里。停止进程后，全部余额和订单都会消失。重新启动后，从第 1 步重新执行即可得到同样的输出。</p>')}

<h2>5. 代码导读</h2>
<h3>5.1 撮合：Submit（internal/matching/book.go）</h3>
<p>订单簿用两个切片保存价格档位：<code>bids</code> 从高到低，<code>asks</code> 从低到高，下标 0 是最优价。每个档位里的订单按到达顺序排队。<code>Submit</code> 让新订单（taker）不断和对手方最优档的第一张订单（maker）成交：</p>
${code('GO', `
// Submit 撮合一张新订单（taker），剩余部分按规则挂单或取消。
func (b *Book) Submit(o *Order) Result {
	var res Result
	opp := &b.asks // 买单去吃卖盘
	if o.Side == Sell {
		opp = &b.bids // 卖单去吃买盘
	}
	for o.Qty > 0 && len(*opp) > 0 {
		best := (*opp)[0] // 价格优先：永远先看最优档
		if !crosses(o, best.price) {
			break
		}
		maker := best.orders[0] // 时间优先：同价先到先成交
		if maker.User == o.User {
			// 自成交保护（EXPIRE_TAKER）：不和自己成交，taker 剩余部分取消
			res.SelfTrade = true
			break
		}
		q := min(o.Qty, maker.Qty)
		b.seq++
		res.Trades = append(res.Trades, Trade{
			Seq: b.seq, Price: best.price, Qty: q,
			TakerID: o.ID, MakerID: maker.ID,
			TakerUser: o.User, MakerUser: maker.User, TakerSide: o.Side,
		})
		o.Qty -= q
		maker.Qty -= q
		if maker.Qty == 0 { // maker 完全成交：出队；档位空了就删档
			best.orders = best.orders[1:]
			delete(b.index, maker.ID)
			if len(best.orders) == 0 {
				*opp = (*opp)[1:]
			}
		}
	}
	res.Remaining = o.Qty
	if o.Qty > 0 && !o.Market && !res.SelfTrade {
		b.rest(o)
		res.Rested = true
	}
	return res
}
`)}
${steps(['价格优先：循环每次都取 <code>(*opp)[0]</code>，也就是对手方最优档。', '时间优先：在同一档里取 <code>best.orders[0]</code>，也就是最早挂上的订单。', '成交价用 <code>best.price</code>，即 maker 的挂单价。taker 愿意付更高的价，也按 maker 价成交。', '自成交保护：taker 碰到同一用户的挂单就停止，剩余部分不挂单（相当于 Binance 等交易所的 EXPIRE_TAKER 模式）。', '只有限价单、且没有触发自成交保护时，剩余部分才挂进订单簿。'])}
<p>这个包不知道余额，也不知道手续费。它只回答一个问题：谁和谁、以什么价格、成交多少。</p>

<h3>5.2 账本：Post 与借贷平衡（internal/ledger/ledger.go）</h3>
<p>账户由三部分确定：所有者（<code>alice</code>、<code>fee</code>、<code>external</code>）、资产（<code>BTC</code>、<code>USDT</code>）、桶（<code>available</code> 或 <code>frozen</code>）。一条分录 <code>Line</code> 的 <code>Amount</code> 大于 0 表示贷记（余额增加），小于 0 表示借记（余额减少）。</p>
${code('GO', `
// Post 原子地记一笔账：全部分录一起生效，或者一条都不生效。
func (l *Ledger) Post(bizID string, lines ...Line) error {
	l.mu.Lock()
	defer l.mu.Unlock()
	if l.seen[bizID] {
		return fmt.Errorf("%w: %s", ErrDuplicate, bizID) // 幂等：重复请求不重复记账
	}
	kept := make([]Line, 0, len(lines))
	for _, ln := range lines {
		if ln.Amount != 0 { // 0 元分录（例如手续费舍入为 0）不记
			kept = append(kept, ln)
		}
	}
	if err := checkBalanced(kept); err != nil {
		return fmt.Errorf("%s: %w", bizID, err)
	}
	// 先在副本上算出新余额并检查，全部通过后才写回：不会只记一半
	next := map[Account]int64{}
	for _, ln := range kept {
		cur, ok := next[ln.Account]
		if !ok {
			cur = l.bal[ln.Account]
		}
		next[ln.Account] = cur + ln.Amount
	}
	for a, v := range next {
		if v < 0 && a.Owner != External {
			return fmt.Errorf("%w: %s %s %s needs %d more", ErrInsufficient, a.Owner, a.Asset, a.Bucket, -v)
		}
	}
	for a, v := range next {
		l.bal[a] = v
	}
	l.seen[bizID] = true
	l.journal = append(l.journal, Txn{BizID: bizID, Lines: kept})
	return nil
}

// checkBalanced 检查每种资产：借方合计 = 贷方合计。
func checkBalanced(lines []Line) error {
	debit, credit := map[string]int64{}, map[string]int64{}
	for _, ln := range lines {
		if ln.Amount > 0 {
			credit[ln.Account.Asset] += ln.Amount
		} else {
			debit[ln.Account.Asset] += -ln.Amount
		}
	}
	for _, m := range []map[string]int64{debit, credit} {
		for asset := range m {
			if debit[asset] != credit[asset] {
				return fmt.Errorf("%w: %s debit %d != credit %d", ErrUnbalanced, asset, debit[asset], credit[asset])
			}
		}
	}
	return nil
}
`)}
${tbl(['检查', '代码位置', '防止什么'], [
  ['业务号去重', '<code>l.seen[bizID]</code>', '同一笔充值或成交被重复记账'],
  ['借贷平衡', '<code>checkBalanced</code>', '钱凭空出现或消失；不同资产互相抵消'],
  ['余额不为负', '<code>v &lt; 0 &amp;&amp; a.Owner != External</code>', '超卖：同一笔钱被花两次'],
  ['先算后写', '<code>next</code> 副本', '一笔记账只生效一半']
])}
${call('info', '<p>充值和提币也走借贷平衡：钱的另一边记在特殊账户 <code>external</code>（代表链上托管资产）。充值时借 <code>external</code>、贷用户；提币完成时借用户冻结、贷 <code>external</code>。所以全账本每种资产的余额之和永远是 0，而“用户 + 平台”的合计等于 <code>−external</code>，也就是累计充值 − 累计提币。<code>external</code> 是唯一允许为负的账户。</p>')}

<h3>5.3 下单：先冻结，再撮合（internal/exchange/exchange.go）</h3>
${code('GO', `
// Place 下单。返回下单后的订单状态（可能已经部分或全部成交）。
func (x *Exchange) Place(r PlaceRequest) (Order, error) {
	side := map[string]matching.Side{"buy": matching.Buy, "sell": matching.Sell}[r.Side]
	market := r.Type == "market"
	if r.User == "" || side == 0 || (!market && r.Type != "limit") || r.Qty <= 0 || r.Qty > MaxQty || (!market && (r.Price <= 0 || r.Price > MaxPrice)) {
		return Order{}, ErrBadRequest
	}
	if market {
		r.Price = 0
	}
	x.mu.Lock()
	defer x.mu.Unlock()
	id := x.nextID + 1

	// ① 计算并冻结：卖单冻结 BTC；限价买单按限价冻结 USDT；市价买单按当前卖盘算出精确成本冻结 USDT
	asset, amt := Base, r.Qty*LotSize
	if side == matching.Buy {
		asset, amt = Quote, r.Price*r.Qty
		if market {
			amt, _ = x.book.MarketBuyCost(r.User, r.Qty)
			if amt == 0 {
				return Order{}, ErrNoLiquidity
			}
		}
	}
	if err := x.led.Post(fmt.Sprintf("order-freeze:%d", id), ledger.Move(ledger.Avail(r.User, asset), ledger.Hold(r.User, asset), amt)...); err != nil {
		return Order{}, err
	}
	x.nextID = id
	o := &Order{ID: id, User: r.User, Side: r.Side, Type: r.Type, Price: r.Price, Qty: r.Qty,
		FrozenAsset: asset, Frozen: amt, Status: StatusNew}
	x.orders[id] = o

	// ② 撮合
	res := x.book.Submit(&matching.Order{ID: id, User: r.User, Side: side, Price: r.Price, Qty: r.Qty, Market: market})

	// ③ 逐笔结算。账本拒绝结算说明代码有 bug：宁可停，不可错
	for _, t := range res.Trades {
		if err := x.settle(t); err != nil {
			panic(fmt.Sprintf("settle trade %d: %v", t.Seq, err))
		}
	}

	// ④ 剩余部分没有挂单（市价单、自成交保护）：订单结束，解冻剩余
	if !res.Rested && res.Remaining > 0 {
		if err := x.release(o, fmt.Sprintf("order-release:%d", id)); err != nil {
			panic(err)
		}
	}
	return *o, nil
}
`)}
<p>冻结额的三种算法：</p>
${tbl(['订单', '冻结资产', '冻结额'], [
  ['卖单（限价或市价）', 'BTC', '<code>qty × LotSize</code>'],
  ['限价买单', 'USDT', '<code>price × qty</code>，按自己的限价算'],
  ['市价买单', 'USDT', '<code>MarketBuyCost</code>：沿卖盘逐档累加 价格 × 数量。因为在同一把锁内，估算值等于实际花费']
])}

<h3>5.4 结算：一笔成交 = 一次 Post、7 条分录</h3>
${code('GO', `
// settle 把一笔成交变成一笔记账：7 条分录，两种资产各自借贷平衡。
func (x *Exchange) settle(t matching.Trade) error {
	taker, maker := x.orders[t.TakerID], x.orders[t.MakerID]
	buy, sell := taker, maker
	if t.TakerSide == matching.Sell {
		buy, sell = maker, taker
	}
	buyBps, sellBps := int64(TakerFeeBps), int64(MakerFeeBps)
	if buy == maker {
		buyBps, sellBps = MakerFeeBps, TakerFeeBps
	}
	base := t.Qty * LotSize        // 成交的 BTC（聪）
	quote := t.Price * t.Qty       // 成交额 USDT（最小单位）
	buyFee := fee(base, buyBps)    // 买方收到 BTC，手续费从 BTC 里扣
	sellFee := fee(quote, sellBps) // 卖方收到 USDT，手续费从 USDT 里扣
	var refund int64               // 价格改善：限价买单按自己的限价冻结，成交价更低时差额退回
	if buy.Type == "limit" {
		refund = (buy.Price - t.Price) * t.Qty
	}
	lines := []ledger.Line{
		{Account: ledger.Hold(buy.User, Quote), Amount: -(quote + refund)}, // 借：买方冻结的 USDT
		{Account: ledger.Avail(buy.User, Quote), Amount: refund},           // 贷：价格改善退回买方
		{Account: ledger.Avail(sell.User, Quote), Amount: quote - sellFee}, // 贷：卖方收到 USDT
		{Account: ledger.Avail(ledger.Fee, Quote), Amount: sellFee},        // 贷：平台收 USDT 手续费
		{Account: ledger.Hold(sell.User, Base), Amount: -base},             // 借：卖方冻结的 BTC
		{Account: ledger.Avail(buy.User, Base), Amount: base - buyFee},     // 贷：买方收到 BTC
		{Account: ledger.Avail(ledger.Fee, Base), Amount: buyFee},          // 贷：平台收 BTC 手续费
	}
	if err := x.led.Post(fmt.Sprintf("trade:%d", t.Seq), lines...); err != nil {
		return err
	}
	buy.Frozen -= quote + refund
	sell.Frozen -= base
	for _, o := range []*Order{buy, sell} {
		o.Filled += t.Qty
		o.Status = StatusPartial
		if o.Filled == o.Qty {
			o.Status = StatusFilled
		}
	}
	x.fills = append(x.fills, Fill{Seq: t.Seq, Price: t.Price, Qty: t.Qty, TakerSide: t.TakerSide.String(), BuyFee: buyFee, SellFee: sellFee})
	return nil
}
`)}
<p>对照 <a href="#m04-50">M09.12</a> 8.2 节的 <code>SettleLegs</code>：思路相同，这里多了一条“价格改善退回”分录。限价买单按自己的限价冻结，成交价更低时，差额在同一笔记账里退回可用。这样做之后，任何时刻订单的 <code>Frozen</code> 都等于“剩余数量 × 限价”，订单完全成交时冻结额正好归零。</p>

<h3>5.5 充值与提币（internal/wallet/wallet.go）</h3>
${code('GO', `
// ObserveDeposit 记录（或更新）一笔链上充值。可以对同一 txID 调用多次，确认数只增不减。
func (w *Wallet) ObserveDeposit(txID, user, asset string, amount int64, confs int) (Deposit, error) {
	if txID == "" || user == "" || asset == "" || amount <= 0 || confs < 0 {
		return Deposit{}, ErrBadRequest
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	d, ok := w.deposits[txID]
	if !ok {
		d = &Deposit{TxID: txID, User: user, Asset: asset, Amount: amount, Status: Confirming}
		w.deposits[txID] = d
	} else if d.User != user || d.Asset != asset || d.Amount != amount {
		return *d, ErrMismatch // 同一笔链上交易，内容不能变
	}
	if confs > d.Confirmations {
		d.Confirmations = confs
	}
	if d.Status == Confirming && d.Confirmations >= w.required {
		// 入账：借 External（链上托管资产增加），贷用户可用余额。biz 用 txID 保证只入账一次
		err := w.led.Post("deposit:"+txID, ledger.Move(ledger.Avail(ledger.External, asset), ledger.Avail(user, asset), amount)...)
		if err != nil {
			return *d, err
		}
		d.Status = Credited
		w.deposited[asset] += amount
	}
	return *d, nil
}

func (w *Wallet) decide(id uint64, approve bool) (Withdrawal, error) {
	w.mu.Lock()
	defer w.mu.Unlock()
	wd, ok := w.withdrawals[id]
	if !ok {
		return Withdrawal{}, ErrNotFound
	}
	if wd.Status != PendingReview {
		return *wd, ErrNotPending // 状态机：只有待审批的单子能被决定一次
	}
	frozen := ledger.Hold(wd.User, wd.Asset)
	if approve {
		if err := w.led.Post(fmt.Sprintf("withdraw-done:%d", id), ledger.Move(frozen, ledger.Avail(ledger.External, wd.Asset), wd.Amount)...); err != nil {
			return *wd, err
		}
		wd.Status = Done
		w.withdrawn[wd.Asset] += wd.Amount
	} else {
		if err := w.led.Post(fmt.Sprintf("withdraw-refund:%d", id), ledger.Move(frozen, ledger.Avail(wd.User, wd.Asset), wd.Amount)...); err != nil {
			return *wd, err
		}
		wd.Status = Rejected
	}
	return *wd, nil
}
`)}
${mm('提币状态机（Demo 版）', `
stateDiagram-v2
  state "待审批 pending_review" as Pending
  state "已完成 done" as Done
  state "已拒绝 rejected" as Rejected
  [*] --> Pending: 申请成功 冻结金额
  Pending --> Done: approve 借冻结 贷 external
  Pending --> Rejected: reject 冻结退回可用
  Done --> [*]
  Rejected --> [*]
`, [
  ['key', '只有 pending_review 能被决定，而且只能决定一次。重复审批返回 409，账本不会被扣两次。'],
  ['flow', '申请时就冻结。审批期间，这笔钱不能再下单或提第二次。'],
  ['limit', '生产系统在“通过”和“完成”之间还有风控、签名、广播、链上确认和失败退回，见 M09.11 的提币状态。'],
  ['risk', '审批接口在 Demo 里没有鉴权。生产环境必须只对管理员开放，并要求双人复核。']
])}
<p>充值的关键点有三个：确认数只增不减；同一个 <code>txId</code> 的用户、资产、金额不能变（防止伪造推送改金额）；入账用业务号 <code>deposit:txId</code>，即使确认数推送很多次，也只入账一次。</p>

<h3>5.6 对账（Reconcile）</h3>
${code('GO', `
// Reconcile 用两份独立的记录互相核对：账本余额 vs 钱包的充提累计。
func (w *Wallet) Reconcile() []Report {
	w.mu.Lock() // 持锁期间没有充提能改变合计；撮合只在账户之间移动，不改变合计
	defer w.mu.Unlock()
	total, _ := w.led.Totals()
	assets := map[string]bool{}
	for a := range total {
		assets[a] = true
	}
	for a := range w.deposited {
		assets[a] = true
	}
	out := []Report{}
	for a := range assets {
		r := Report{Asset: a, LedgerTotal: total[a], Deposited: w.deposited[a], Withdrawn: w.withdrawn[a]}
		r.Diff = r.LedgerTotal - (r.Deposited - r.Withdrawn)
		r.OK = r.Diff == 0
		out = append(out, r)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Asset < out[j].Asset })
	return out
}
`)}
<p><code>GET /reconcile</code> 做两层检查：<code>ledger.Verify()</code> 从流水重算全部余额，检查每笔借贷平衡、每种资产全账本合计为 0；<code>Reconcile()</code> 用钱包自己记录的充提累计核对账本合计。两份记录由不同代码维护，任何一边出 bug，<code>diff</code> 都不为 0。</p>

<h2>6. 算一算：一笔带手续费的部分成交</h2>
<p><b>算一算（示例，就是第 4 节 curl 的第 3、4 步）</b>：bob 挂卖 0.05 BTC @ 60,000（<code>price=6000000, qty=500</code>）。alice 用限价 60,100 买 0.02 BTC（<code>price=6010000, qty=200</code>）。maker 费率 0.08%，taker 费率 0.10%，手续费向上取整。</p>
${steps([
  'alice 下单冻结：6,010,000 × 200 = 1,202,000,000，即 1,202 USDT。alice USDT 可用 = 10,000 − 1,202 = 8,798 USDT。',
  '撮合：alice 是 taker，bob 是 maker。成交价是 bob 的价格 6,000,000，成交 200 lot。bob 的订单剩余 300 lot，状态 partially_filled。',
  '成交额：6,000,000 × 200 = 1,200,000,000，即 1,200 USDT。BTC 数量：200 × 10,000 = 2,000,000 聪，即 0.02 BTC。',
  '价格改善退回 alice：(6,010,000 − 6,000,000) × 200 = 2,000,000，即 2 USDT。alice USDT 可用 = 8,798 + 2 = 8,800 USDT。',
  'alice（taker，买方）手续费从收到的 BTC 里扣：⌈2,000,000 × 10 ÷ 10,000⌉ = 2,000 聪。alice 收到 1,998,000 聪。',
  'bob（maker，卖方）手续费从收到的 USDT 里扣：⌈1,200,000,000 × 8 ÷ 10,000⌉ = 960,000，即 0.96 USDT。bob 收到 1,199,040,000，即 1,199.04 USDT。',
  'bob BTC：可用 = 100,000,000 − 5,000,000 = 95,000,000；冻结 = 5,000,000 − 2,000,000 = 3,000,000（剩余 300 lot 的冻结）。',
  '检查借贷平衡。USDT：借 1,202,000,000 = 贷 2,000,000 + 1,199,040,000 + 960,000。BTC：借 2,000,000 = 贷 1,998,000 + 2,000。两边都相等。'
])}
<p>测试 <code>TestPartialFillWithFees</code> 把上面每个账户的结果写成了断言：</p>
${code('GO', `
want := []struct {
	owner, asset  string
	avail, frozen int64
}{
	{"alice", Quote, 8_800_000_000, 0}, // 10,000 − 1,202 冻结 + 2 退回 = 8,800 USDT
	{"alice", Base, 1_998_000, 0},      // 0.02 BTC − 0.00002 BTC 手续费
	{"bob", Base, 95_000_000, 3_000_000},
	{"bob", Quote, 1_199_040_000, 0}, // 1,200 USDT − 0.96 USDT 手续费
	{ledger.Fee, Base, 2_000, 0},     // 2,000 聪
	{ledger.Fee, Quote, 960_000, 0},  // 0.96 USDT
}
`)}

<h2>7. 测试：证明了什么</h2>
${tbl(['测试', '类型', '证明什么'], [
  ['<code>matching.TestMatchingTable</code>', '表格测试', '部分成交（两种）、价格优先、时间优先、不交叉时挂单、自成交保护、市价单深度不足，共 7 个用例'],
  ['<code>matching.TestRandomBookNeverCrossed</code>', '随机测试', '5,000 步随机下单撤单后，最优买价始终小于最优卖价；深度总量 = 挂单剩余量之和'],
  ['<code>ledger.TestPostRules</code>', '表格测试', '重复业务号、借贷不平、跨资产抵消、余额不足都被拒绝，失败的记账不留下痕迹'],
  ['<code>ledger.TestRandomOpsKeepInvariants</code>、<code>FuzzLedger</code>', '随机 / 模糊测试', '20 组随机操作，每步后 <code>Verify()</code> 通过；全部流水借方合计 = 贷方合计'],
  ['<code>exchange.TestPartialFillWithFees</code>', '示例测试', '第 6 节的算一算，逐账户断言'],
  ['<code>exchange.TestRandomTradingKeepsInvariants</code>', '随机测试', '10 组 × 2,000 步随机交易：总额不变；未结束订单冻结额 = 账本冻结桶合计；结束的订单冻结额为 0'],
  ['<code>wallet.TestDepositNeedsConfirmations</code>', '步骤测试', '确认数不够不入账；够了只入账一次；同一 txId 改金额被拒绝'],
  ['<code>wallet.TestWithdrawalFlow</code>、<code>TestWithdrawalDecidedOnce</code>', '表格测试', '待审批、通过、拒绝、余额不足四种情况；每张提币单只能决定一次'],
  ['<code>httpapi.TestEndToEnd</code>', '端到端', '全部经过 HTTP：充值 → 成交 → 提币 → 对账，并检查错误码']
])}
<p>表格测试的一行长这样。读法：先把 <code>resting</code> 里的订单挂进订单簿，再提交 <code>taker</code>，最后比较成交、剩余和深度：</p>
${code('GO', `
{
	name: "自成交：撞到自己的挂单就停，taker 剩余取消，不挂单",
	resting: []Order{
		{ID: 1, User: "bob", Side: Sell, Price: 100, Qty: 1},
		{ID: 2, User: "alice", Side: Sell, Price: 101, Qty: 1},
	},
	taker:     Order{ID: 3, User: "alice", Side: Buy, Price: 101, Qty: 3},
	fills:     []fill{{1, 100, 1}},
	remaining: 2, selfTrade: true,
	bids: []PriceLevel{},
	asks: []PriceLevel{{101, 1}},
},
`)}
${code('BASH', `
# 看每个用例的名字和结果
go test -v -run TestMatchingTable ./internal/matching
# --- PASS: TestMatchingTable (0.00s)
#     --- PASS: TestMatchingTable/部分成交：taker_吃掉_maker_的一部分，maker_剩余继续挂着 (0.00s)
#     --- PASS: TestMatchingTable/价格优先：先吃更便宜的卖单，即使它后到 (0.00s)
#     --- PASS: TestMatchingTable/时间优先：同价先到先成交 (0.00s)
#     --- PASS: TestMatchingTable/自成交：撞到自己的挂单就停，taker_剩余取消，不挂单 (0.00s)
#     ……

# 让模糊测试持续生成输入 30 秒
go test -fuzz=FuzzLedger -fuzztime=30s ./internal/ledger
`)}
${call('deep', '<p>随机测试检查的是<b>不变量</b>，不是某个具体结果。<code>TestRandomTradingKeepsInvariants</code> 的第三条检查“未结束订单的冻结额之和 = 账本所有冻结桶之和”，对应 <a href="#m04-10">M09.11</a> 订单状态机里的“终态订单 remaining_frozen 必须为 0”。如果你在 <code>settle</code> 里删掉价格改善退回那一行，这条检查会在几十步内失败。可以亲手试一次。</p>')}

<h2>8. 动手扩展</h2>
${tryit(`<p>下面 4 个练习从易到难。每做完一个，运行 <code>go test ./...</code>，确认原有测试仍然通过，再为新功能加测试。</p>
<ol>
<li><b>故意引入 bug</b>：在 <code>settle</code> 里把 <code>{Account: ledger.Avail(buy.User, Quote), Amount: refund}</code> 这一行删掉。运行 <code>go test ./internal/exchange</code>。预期结果：账本拒绝这笔不平的记账，<code>settle</code> 触发 panic，<code>TestPartialFillWithFees</code> 和随机测试失败。恢复代码。</li>
<li><b>IOC 订单</b>：给 <code>PlaceRequest</code> 加 <code>tif</code> 字段。<code>tif=IOC</code> 时，剩余部分不挂单，走 <code>release</code> 解冻。加一个表格用例：卖盘只有 1 lot，IOC 买 3 lot，预期成交 1 lot，冻结归零，订单状态 canceled。</li>
<li><b>Post-only 订单</b>：下单前检查最优对手价，会立即成交就拒绝，返回 409。预期：拒绝时账本没有任何冻结记录（先检查，再冻结）。</li>
<li><b>从本地链读确认数</b>：写一个 <code>internal/chain</code> 包，用 <code>net/http</code> 向 <code>RPC_URL</code>（默认 <code>http://127.0.0.1:8545</code>，先运行 <code>anvil</code>）发送 <code>eth_blockNumber</code> 请求，用“当前高度 − 交易所在高度 + 1”算确认数，再调用 <code>ObserveDeposit</code>。预期：用 <code>cast rpc anvil_mine 3</code> 出 3 个块后，充值状态从 confirming 变为 credited。</li>
</ol>`)}

<h2>9. 与生产系统的差距</h2>
${tbl(['方面', 'Demo', '生产系统（见 M09.11 / M09.12）'], [
  ['鉴权', '用户名写在请求里', 'API Key + HMAC 签名 + recvWindow；提币要 2FA 和白名单地址'],
  ['持久化', '内存，重启即清空', 'PostgreSQL 账本表 + 唯一约束；撮合快照 + 命令日志重放'],
  ['并发模型', '一把互斥锁串行处理全部请求', '撮合单线程消费 Kafka；账本按事务和行锁并发；outbox 与幂等消费'],
  ['充值', '接口模拟推送确认数', '扫块或订阅日志，合约地址白名单，处理链重组'],
  ['提币', '审批通过即完成', '风控评分、双人审批、MPC 或 HSM 签名、广播、确认、失败退回'],
  ['订单类型', 'GTC 限价、按数量的市价单', 'IOC、FOK、Post-only、条件单、按金额的市价单'],
  ['交易对与费率', '一个交易对，固定 8 / 10 bps', '多交易对配置表，VIP 费率与返佣'],
  ['行情', '<code>GET /depth</code>、<code>GET /trades</code>', 'WebSocket 推送深度快照 + 增量 + seq、K 线、Ticker'],
  ['监控与对账', '手动调用 <code>/reconcile</code>', '定时对账，差额非 0 立即告警并自动暂停提币'],
  ['溢出保护', '只限制了 price 和 qty 的上限', 'NUMERIC 或大整数，所有累加都做溢出检查']
])}
<p>想把 Demo 推进成作品集项目，按 <a href="#m04-50">M09.12</a> 第 12 节的 6 周里程碑走：先把这里的 ledger 换成 PostgreSQL，再把 matching 拆成读 Kafka 的独立服务。交互实验 <a href="#lab-orderbook">撮合实验</a> 和 <a href="#lab-ledger">账本实验</a> 可以帮你在浏览器里先看清规则。</p>

${mistakes([
  ['Demo 的测试都通过了，就可以上生产。', '测试证明的是规则正确。生产还需要持久化、鉴权、并发、监控和故障恢复，这些 Demo 都没有，见第 9 节。'],
  ['金额用 float64 更简单，误差很小。', '0.1 + 0.2 在浮点数里不等于 0.3。账本必须用整数最小单位（或精确小数），否则对账永远对不平。'],
  ['成交后再从可用余额扣钱就行，不用冻结。', '不冻结时，同一笔钱可以同时下多张单或下单后再提币。冻结让“已承诺的钱”不能被再次使用。'],
  ['手续费四舍五入就好。', '舍入方向要固定并写进规则。Demo 向上取整，保证平台账户收到的金额和用户少收到的金额完全相等，借贷仍然平衡。'],
  ['充值通知来一次就入账一次。', '同一笔链上转账会被推送多次。必须用 txId 做业务号去重，并等确认数达到要求再入账。']
])}
${recap([
  'Demo 用 5 个包实现设计篇的核心：matching 撮合、ledger 记账、exchange 冻结与结算、wallet 充提与对账、httpapi 接口。',
  '金额全部是整数：价格以 tick 计、数量以 lot 计，1 tick × 1 lot = 1 个 USDT 最小单位，所以成交额 = price × qty。',
  '只有 ledger.Post 能改余额；每笔记账每种资产借贷平衡、业务号幂等、余额不为负，失败则整笔不生效。',
  '下单先冻结再撮合；一笔成交是一次 7 条分录的记账，包含双方手续费和价格改善退回。',
  '充值按确认数入账且只入账一次；提币 申请即冻结，审批只能决定一次；对账核对账本合计 = 充值 − 提币。',
  '表格测试覆盖撮合规则，随机和模糊测试覆盖账本不变量，端到端测试覆盖 HTTP 流程。'
])}
${quiz([
  { q: 'alice 限价 60,100 买 0.02 BTC，成交价 60,000。成交后 alice 的 USDT 冻结桶里还剩多少？', o: ['2 USDT，等订单结束再退', '0：差额 2 USDT 在同一笔成交记账里退回可用', '1,202 USDT', '1,200 USDT'], a: 1, why: 'settle 的第二条分录把 (限价 − 成交价) × 数量 = 2 USDT 退回可用，所以完全成交时冻结为 0。冻结的 1,202 USDT 已经全部分给 bob、手续费账户和退款。' },
  { q: 'Demo 里哪个账户的余额允许为负？', o: ['fee 手续费账户', '任何用户的冻结桶', 'external 外部账户', '没有任何账户允许为负'], a: 2, why: 'external 代表链上托管资产的另一边：充值时借记它，所以它的余额是 −(充值 − 提币)。其他账户为负就意味着超卖，Post 会拒绝。' },
  { q: '同一笔充值的确认数被推送了 3、4、5 三次（要求 3 个确认）。账本会怎样？', o: ['入账 3 次', '入账 1 次：业务号 deposit:txId 去重，而且状态已经是 credited', '一次也不入账，因为确认数变了', '第三次推送时报错并回滚前两次'], a: 1, why: '第一次达到 3 个确认时入账并改为 credited。之后的推送只更新确认数；即使再次调用 Post，相同业务号也会被拒绝。' },
  { q: 'alice 挂了一张卖单 @ 101，又提交一张买单 @ 101，前面没有别人的卖单。会发生什么？', o: ['alice 自己和自己成交', '买单挂进订单簿，和卖单同价共存', '自成交保护触发：不成交，买单剩余部分取消并解冻', '卖单被自动撤销'], a: 2, why: 'Submit 碰到同一用户的 maker 就停止，并把 taker 剩余取消（EXPIRE_TAKER）。买单不能挂单，否则订单簿会出现买价 ≥ 卖价的交叉状态。' },
  { q: '下列哪个检查最能发现“结算时漏记了一条分录”这类 bug？', o: ['HTTP 返回码是 200', '订单状态变成 filled', '深度里少了对应数量', 'Post 的借贷平衡检查和随机测试里的不变量检查'], a: 3, why: '漏记分录会让某种资产借贷不平，Post 直接拒绝；随机测试还会比较订单冻结额和账本冻结桶。返回码、订单状态和深度都只反映撮合结果，不检查钱。' }
])}
${terms([
  ['价格档位', 'Price Level', '订单簿里同一价格的全部挂单，按到达顺序排队'],
  ['自成交保护', 'Self-Trade Prevention, STP', '阻止同一用户的买单和卖单互相成交的规则；Demo 采用取消 taker 剩余的方式'],
  ['价格改善', 'Price Improvement', '成交价比下单限价更有利；多冻结的差额需要退回'],
  ['外部账户', 'External Account', '代表交易所之外（链上托管）资产的账户，让充值和提币也能借贷平衡'],
  ['业务幂等键', 'Business Idempotency Key', '标识一笔业务的唯一编号，例如 trade:1，用来防止重复记账'],
  ['表格测试', 'Table-driven Test', '把多组输入和期望输出写成表，用同一段代码逐行检查的测试写法'],
  ['模糊测试', 'Fuzz Testing', '自动生成大量随机输入，检查程序始终满足规则的测试方法']
])}
` });

})();
