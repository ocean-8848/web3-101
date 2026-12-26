/* 补全：m11-15 逐仓风险计算实验、m12-9 区块索引与回补、m14-9 稳定币商户收款。追加在原有正文之后，不改原样本。 */
(() => {
const A = (id, t) => `<a href="#${id}">${t}</a>`;

/* ---------------- m11-15 ---------------- */
CUR = 'm11-15'; // cite() 按当前文章编号
enrich('m11-15', {
beginner: `<p><b>多仓 / 空仓</b>：多仓在价格上涨时盈利，空仓在价格下跌时盈利。</p>
<p><b>标记价格（Mark Price）</b>：平台用来算风险的参考价。它不是最新成交价。</p>
<p><b>名义价值（Notional）</b>：仓位数量的绝对值乘标记价格。它表示仓位有多大，不表示你有多少钱。</p>
<p><b>权益（Equity）</b>：逐仓现金加上浮动盈亏。它才是这个仓位还剩的钱。</p>
<p><b>维持保证金（Maintenance Margin）</b>：权益必须高于的最低线。</p>
<p><b>基点（bp）</b>：万分之一。500 个基点就是 5%。</p>`,
one: '风险计算只比较两个数：权益和维持要求。价格同时改变这两个数，所以强平价要解方程，不能只看亏了多少。',
analogy: `<p>把逐仓想成一个单独的水桶。现金是桶里原有的水，浮亏让水变少。桶壁有一条最低水位线，水位碰到这条线，管理员就来处理。逐仓只看这一个桶。全仓把几个桶用水管连起来，一个桶缺水，其他桶会补给它。</p><p>类比的局限：水位线在真实仓位里会移动。标记价格上涨时，名义价值变大，维持要求也变高。</p>`,
art: art('一图看懂：标记价碰到强平价就要处理，此时权益还没归零', 660, 342, [
  S.text(330, 24, '示例：多仓 2 张，开仓 500，逐仓现金 100，维持率 5%', { size: 13, dim: 1, anchor: 'middle', mw: 620 }),
  S.line(40, 124, 630, 124, { k: 'plain' }),
  S.box(30, 46, 130, 56, { k: 'risk', t: '破产价 450', s: '权益归零' }),
  S.line(90, 104, 90, 130, { k: 'risk' }),
  S.box(325, 46, 130, 56, { k: 'info', t: '标记价 480', s: '当前位置' }),
  S.line(390, 104, 390, 130, { k: 'info' }),
  S.box(505, 46, 130, 56, { k: 'info', t: '开仓价 500', s: '浮盈亏为 0' }),
  S.line(590, 104, 590, 130, { k: 'info' }),
  S.line(327, 118, 327, 146, { k: 'key' }),
  S.box(242, 148, 170, 56, { k: 'key', t: '强平价 ≈ 473.68', s: '权益 ＝ 维持要求' }),
  S.box(30, 234, 160, 56, { k: 'info', t: '权益 60', s: '100 − 40' }),
  S.text(215, 268, '−', { size: 18, b: 1, anchor: 'middle' }),
  S.box(240, 234, 180, 56, { k: 'info', t: '维持要求 48', s: '960 × 5%' }),
  S.text(445, 268, '＝', { size: 18, b: 1, anchor: 'middle' }),
  S.box(470, 234, 165, 56, { k: 'key', t: '缓冲 12', s: '归零就触发复核' }),
  S.text(330, 322, '价格每跌 1，权益减 2，维持要求只减 0.1（示例）', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', '上半部分从右往左看：价格从开仓价跌到标记价，再跌就碰到强平价。'],
  ['key', '强平价在破产价之前。两者之间的距离用来承担平仓时的滑点。'],
  ['risk', '破产价以下，逐仓现金已经亏完。继续亏损会成为平台的坏账。'],
  ['limit', '图中没有手续费、资金费和阶梯档位，不能当作交易所的强平价。']
], '一个多仓的价格轴。开仓价 500，标记价 480，强平价约 473.68，破产价 450。标记价为 480 时权益 60，维持要求 48，缓冲 12。', 'm11-15'),
sections: `
<h2>强平价怎么推导</h2>
<p>设逐仓现金为 C，带方向的数量为 q，开仓价为 E，标记价为 P，维持率为 m。线性合约的盈亏随价格按固定比例变化，所以可以直接解方程。基础概念见 ${A('m11-7', 'M27.2 永续合约入门')}。</p>
${code('text', `权益 = C + q × (P − E)
维持要求 = |q| × P × m
令两者相等：
P = (q × E − C) ÷ (q − m × |q|)`)}
<p>代入本篇样本：C = 100，q = 2，E = 500，m = 5%。</p>
${steps([
  '分子：2 × 500 − 100 = 900。',
  '分母：2 − 5% × 2 = 1.9。',
  '强平价：900 ÷ 1.9 ≈ <strong>473.68</strong>。',
  '代回验算：权益 = 100 + 2 × (473.68 − 500) ≈ 47.37；维持要求 = 2 × 473.68 × 5% ≈ 47.37。两者相等。',
  '破产价让权益等于 0：500 − 100 ÷ 2 = <strong>450</strong>。'
])}
<p>前文把现金改成 88。此时 P = (1000 − 88) ÷ 1.9 = 480，正好等于当前标记价。这就是它触发复核的原因。空仓把 q 换成 −2：P = (−1000 − 100) ÷ (−2 − 0.1) ≈ <strong>523.81</strong>，位于开仓价上方。</p>

<h2>逐仓与全仓差在权益的范围</h2>
<p>逐仓只用这个仓位自己的现金。全仓把账户里的现金、全部浮盈亏和全部维持要求放在一起比较。</p>
<p>示例：账户现金共 180，其中 100 分给仓位甲，30 分给仓位乙，50 闲置。甲是本篇多仓。乙做空 1 张，开仓 300，标记 280，维持率也是 5%。</p>
${stackTbl(['口径', '权益', '维持要求', '缓冲'], [
  ['甲，逐仓', '100 − 40 = 60', '48', '12'],
  ['乙，逐仓', '30 + 20 = 50', '14', '36'],
  ['整个账户，全仓', '180 − 40 + 20 = 160', '48 + 14 = 62', '98']
])}
<p>全仓下，乙的价格不变时，甲的强平价约为 428.42。乙的标记价若涨到 360，乙浮亏 60、维持要求 18，甲的强平价就升到约 472.63。甲的市场没有变化，它的强平价却变了。所以全仓界面显示的强平价只在“其他仓位不动”的假设下成立。</p>

<h2>阶梯维持保证金的两种算法</h2>
<p>大仓位更难平掉，所以平台对它要求更高的维持率。示例档位：名义价值不超过 1000 用 5%，1000 到 3000 用 10%，3000 以上用 20%。</p>
${compare('名义价值 1500，两种规则差 50（示例）', [
  { name: '整仓套档', tag: '1500 × 10% = 150', kind: 'risk', points: ['整个仓位用同一个费率', '名义价值 1000 时要求 50', '名义价值 1001 时要求 101', '跨档时突然跳高'] },
  { name: '分段累加', tag: '50 + 50 = 100', kind: 'key', points: ['前 1000 用 5%，后 500 用 10%', '名义价值 1000 时要求 50', '名义价值 1001 时要求 51', '跨档时保持连续'] }
], [
  ['key', '先问清规则，再写代码。同一张档位表可以算出两个不同的结果。'],
  ['fail', '整仓套档会产生反常现象：现金 90 的同一多仓，标记价从 500 涨到 501，权益升到 92，要求却从 50 跳到 101，盈利反而触发复核。'],
  ['limit', '档位是示例。真实参数会调整，要按生效版本保存。']
])}
<p>分段累加可以写成一步公式：<strong>维持要求 = 名义价值 × 本档费率 − 速算额</strong>。第二档速算额 = 1000 × (10% − 5%) = 50，第三档 = 50 + 3000 × (20% − 10%) = 350。验算：1500 × 10% − 50 = 100。Hyperliquid${cite('Hyperliquid 文档：Margin tiers', 'https://hyperliquid.gitbook.io/hyperliquid-docs/trading/margin-tiers')} 和 Bybit${cite('Bybit 帮助中心：Maintenance Margin (USDT Contract)', 'https://www.bybit.com/en/help-center/article/Maintenance-Margin-USDT-Contract')} 的公开文档都用这种扣减写法。</p>
<p>有了阶梯，强平价要逐档试算。速算额为 D 时，多仓公式变为 P = (qE − C − D) ÷ (q − m|q|)。</p>
${mm('阶梯规则下怎样求强平价', `
flowchart TB
  A["读取仓位<br/>和规则版本"] --> B["取一个档位<br/>算候选价"]
  B --> C{"候选名义价值<br/>落在本档？"}
  C -->|"否"| D["换下一档"]
  D --> B
  C -->|"是"| E["按最小价位<br/>保守取整"]
  E --> F["代回原公式<br/>复核触发条件"]
`, [
  ['flow', '每一档都有自己的费率和速算额，所以每一档都算出一个候选价。'],
  ['key', '候选价算出的名义价值必须落在这一档，否则候选价无效。'],
  ['fail', '用开仓时的档位直接计算会出错。价格变化后，仓位可能已经换档。'],
  ['limit', '分段累加时结果连续。整仓套档可能有多个触发区间，不能只报一个价格。']
])}
<p>示例：多仓 4 张，开仓 500，现金 400。试第一档得到 1600 ÷ 3.8 ≈ 421.05，名义价值约 1684，超出第一档，作废。试第二档得到 (2000 − 400 − 50) ÷ 3.6 ≈ <strong>430.56</strong>，名义价值约 1722，落在第二档，有效。</p>

<h2>整数实现与取整方向</h2>
<p>账务不用浮点数。金额用最小单位整数，除法必须写明朝哪边取整。原则是：<strong>拿不准的那一个最小单位，不算作用户的安全垫</strong>。</p>
${stackTbl(['计算项', '取整方向', '本篇数字'], [
  ['维持要求', '向上', '474 × 2 × 5% = 47.4，记 48'],
  ['浮动盈亏、权益', '向下（朝负无穷）', '盈亏 −3.5 记 −4，不能记 −3'],
  ['用户应付的费用', '向上', '不足一个单位按一个单位收，需写入规则'],
  ['多仓强平价展示', '向上到最小价位', '473.68 展示为 474'],
  ['空仓强平价展示', '向下到最小价位', '523.81 展示为 523，比实际触发价 524 早一格']
])}
<p>取整会移动触发点。最小价位为 1 时，标记价 474 的权益是 48，精确要求是 47.4。维持要求向上取整为 48，474 就触发。若错误地向下取整为 47，474 会漏掉，要到 473 才触发。</p>
${call('warn', '<p>JavaScript 的 BigInt 和 Go 的整数除法都向零截断。<code>-7n / 2n</code> 得到 <code>-3n</code>，亏损被少算了。负数除法要单独处理。</p>')}
${code('javascript', `// tiered.mjs：金额全部是 BigInt 最小单位，费率用基点（1 bp = 1/10000）
const BPS = 10000n;
const ceilDiv = (a, b) => (a + b - 1n) / b;            // 只用于 a ≥ 0、b > 0
export const tiers = [                                 // 示例档位，不是任何平台的真实参数
  { cap: 1000n, bps: 500n },                           // 名义价值 ≤ 1000：5%
  { cap: 3000n, bps: 1000n },                          // 1000 以上到 3000：10%
  { cap: 1n << 60n, bps: 2000n },                      // 3000 以上：20%
];

// 整仓套档：找到所在档位，整个名义价值用同一费率
export const wholeTier = n => ceilDiv(n * tiers.find(t => n <= t.cap).bps, BPS);

// 分段累加：每一段只用自己的费率，最后统一向上取整一次
export function marginal(n) {
  let floor = 0n, sum = 0n;
  for (const { cap, bps } of tiers) {
    if (n <= floor) break;
    sum += ((n < cap ? n : cap) - floor) * bps;
    floor = cap;
  }
  return ceilDiv(sum, BPS);
}

export function check({ cash, size, entry }, mark, rule) {
  const equity = cash + size * (mark - entry);         // size 带方向，多正空负
  const maintenance = rule((size < 0n ? -size : size) * mark);
  return { equity, maintenance, review: equity <= maintenance };
}

// 多仓：从开仓价逐个最小价位向下扫描，返回第一个触发价（教学写法，便于核对公式）
export function firstTrigger(p, rule) {
  for (let m = p.entry; m > 0n; m--) if (check(p, m, rule).review) return m;
  return null;
}`)}
<p>风险判断要能事后重放，所以每次判断都保存输入和规则版本：</p>
${code('sql', `CREATE TABLE margin_tier (
  rule_ver  INTEGER NOT NULL,            -- 规则版本，只新增不修改
  symbol    TEXT    NOT NULL,
  tier_no   INTEGER NOT NULL,
  cap_units NUMERIC(38,0) NOT NULL,      -- 本档名义价值上限（含）
  mmr_bps   INTEGER NOT NULL CHECK (mmr_bps BETWEEN 0 AND 10000),
  PRIMARY KEY (rule_ver, symbol, tier_no)
);
CREATE TABLE risk_check (
  position_id  TEXT    NOT NULL,
  position_ver BIGINT  NOT NULL,         -- 判断时读到的仓位版本
  mark_seq     BIGINT  NOT NULL,         -- 标记价序号，不用本机时间
  rule_ver     INTEGER NOT NULL,
  mark_units   NUMERIC(38,0) NOT NULL,
  equity       NUMERIC(38,0) NOT NULL,   -- 可以为负
  maintenance  NUMERIC(38,0) NOT NULL,
  review       BOOLEAN NOT NULL,
  PRIMARY KEY (position_id, position_ver, mark_seq, rule_ver)
);`)}
<p>执行处置前，服务必须重读仓位版本。如果用户刚补了保证金，旧判断就作废。处置流程见 ${A('m11-9', 'M27.4 强平引擎')}。</p>
${tryit(`<p>把上面的代码存成 <code>tiered.mjs</code>，在同目录新建 <code>run.mjs</code>：</p>
${code('javascript', `import { marginal, wholeTier, check, firstTrigger } from './tiered.mjs';
const p = { cash: 100n, size: 2n, entry: 500n };
console.log(firstTrigger(p, marginal));                        // 474n
console.log(firstTrigger({ ...p, cash: 88n }, marginal));      // 480n
console.log(marginal(1500n), wholeTier(1500n));                // 100n 150n
console.log(check({ ...p, cash: 90n }, 501n, wholeTier));      // review: true
console.log(check({ ...p, cash: 90n }, 501n, marginal));       // review: false`)}
<p>运行 <code>node run.mjs</code>，结果应与注释一致。再把 <code>ceilDiv</code> 改成普通除法，第一行会从 474n 变成 473n。这说明取整方向改变了触发价。</p>`)}

<h2>生产环境清单</h2>
${stackTbl(['检查项', '为什么', '怎么验证'], [
  ['档位规则写明“整仓”或“分段”', '同一张表能算出两个结果', '每个档位边界取左、中、右三个输入，和手算值比对'],
  ['取整方向写进规则文档', '一个最小单位就能改变触发结果', '选有余数的输入，断言维持要求向上取整'],
  ['标记价带序号，并检查新鲜度', '过期价格会误触发或漏触发', '停掉价格源，确认系统暂停自动处置并告警'],
  ['处置前重读仓位版本', '用户可能刚补保证金或已平仓', '在判断和执行之间插入一次补保证金，旧判断应失效'],
  ['中间乘积不溢出', '数量乘价格乘基点会超过 64 位整数', '用允许的最大仓位和最高价格跑测试'],
  ['每次判断可重放', '用户申诉时需要证据', '随机抽取历史记录，用原规则版本重算，逐项一致']
])}`,
mistakes: [
  ['亏损等于保证金时才会被强平。', '权益碰到维持要求就触发。本篇样本在 473.68 触发，而保证金亏完要到 450。'],
  ['价格下跌时维持要求不变。', '维持要求随名义价值变化。标记价从 480 变为 481，要求从 48 变为 49。'],
  ['进入高档位后，一定整个仓位都用高费率。', '取决于规则。分段累加只对超出的部分用高费率。'],
  ['全仓总是比逐仓安全。', '全仓的缓冲更大，但亏损会消耗整个账户的资金，其他仓位也受牵连。'],
  ['取整只影响显示。', '取整会改变触发价。本篇样本中，向上与向下取整的触发价相差 1 个价位。']
],
recap: [
  '权益 = 逐仓现金 + 带方向数量 × (标记价 − 开仓价)。',
  '强平价由“权益 = 维持要求”解出。本篇多仓约 473.68，空仓约 523.81。',
  '全仓比较整个账户，一个仓位的强平价会随其他仓位移动。',
  '阶梯规则分为整仓套档和分段累加。分段累加可用速算额一步算出。',
  '维持要求向上取整，权益向下取整，负数除法单独处理。',
  '每次判断保存仓位版本、价格序号和规则版本。'
],
quiz: [
  { q: '现金 88，其余参数沿用多仓样本，标记价 480，模型输出什么？', o: ['无需复核', '自动完成平仓', '触发复核', '报错退出'], a: 2, why: '权益 88 − 40 = 48，维持要求也是 48，相等就触发复核。模型只做标记，不执行平仓，所以 B 错。输入合法，所以 D 错。' },
  { q: '多仓 2 张，开仓 500，逐仓现金 100，维持率 5%。强平价约是多少？', o: ['473.68', '450.00', '475.00', '480.00'], a: 0, why: '(1000 − 100) ÷ 1.9 ≈ 473.68。450 是权益归零的破产价。475 忽略了维持要求会随价格下降。480 是当前标记价。' },
  { q: '档位为 1000 以内 5%、1000 到 3000 用 10%。按分段累加，名义价值 2000 的维持要求是多少？', o: ['200', '100', '250', '150'], a: 3, why: '1000 × 5% + 1000 × 10% = 150。200 是整仓套档的结果。100 把整个仓位按 5% 计算。250 没有对应的算法。' },
  { q: '全仓账户里，仓位甲的市场价格没有变，甲的强平价却变了。最合理的解释是什么？', o: ['标记价格一定出错了，需要等待修正', '另一个仓位的盈亏或维持要求变了', '甲的开仓价被系统改了', '全仓不使用维持保证金，强平价是随机的'], a: 1, why: '全仓共享权益，其他仓位的变化会移动甲的强平价。A、C 没有依据。全仓同样要满足维持要求，所以 D 错。' },
  { q: '用 BigInt 计算亏损 −7 ÷ 2，直接写除法有什么问题？', o: ['结果是 −4，多算了亏损', '会抛出异常', '结果是 −3，少算了亏损', '没有问题'], a: 2, why: 'BigInt 除法向零截断，得到 −3，权益被高估。保守做法是朝负无穷取整，得到 −4。整除 0 才会抛出异常，所以 B 错。' }
],
terms: [
  ['线性合约', 'Linear Contract', '盈亏等于数量乘价差，并以计价币结算的合约'],
  ['缓冲', 'Margin Buffer', '权益减去维持要求后剩余的金额'],
  ['整仓套档', 'Whole-position Tiering', '整个仓位都使用所在档位费率的算法，跨档时会跳变'],
  ['分段累加', 'Marginal Tiering', '每段名义价值只使用本段费率的算法，跨档时连续'],
  ['速算额', 'Maintenance Deduction', '把分段累加改写成一步公式时减去的常数'],
  ['保守取整', 'Conservative Rounding', '除不尽时朝不高估用户权益的方向取整']
]
});

/* ---------------- m12-9 ---------------- */
CUR = 'm12-9';
enrich('m12-9', {
beginner: `<p><b>索引（Indexing）</b>：把链上的区块和日志抄进自己的数据库，方便按订单、日期查询。</p>
<p><b>事件日志（Log）</b>：合约执行时留下的记录。代币转账通常靠它识别。</p>
<p><b>父哈希（Parent Hash）</b>：每个区块都记着上一个区块的哈希。沿着它可以一路往回走。</p>
<p><b>链重组（Reorg）</b>：链尾的几个区块被另一组区块替换。旧区块里的付款可能消失，也可能换到新区块里。</p>
<p><b>回补（Backfill）</b>：补抓历史区块。<b>增量（Tail）</b>：跟着链头处理新区块。</p>
<p><b>幂等（Idempotent）</b>：同一份输入处理一次和处理多次，结果相同。</p>`,
one: '索引器先原样保存每个分支，再选出有效分支来解码和汇总，最后把整套结果当作一个版本发布。这样每个数字都能重算，也能解释它为什么变了。',
analogy: `<p>原始层像超市的小票存根，每张都留着。明细层像把小票录进表格。指标层像日报。发现某张小票作废时，你不会涂改旧日报。你会标记作废的小票，重算那几天，再发一份修订版。</p><p>类比的局限：小票由一家店开出，作废要走审批。区块由网络产生，链尾被替换是协议允许的正常现象，程序要自动处理。</p>`,
art: art('一图看懂：每个分支都留底，指标只算有效分支', 660, 352, [
  S.zone(10, 10, 640, 150, { t: '链上：高度 102 有两个区块' }),
  S.box(30, 72, 90, 46, { k: 'info', t: 'g', s: '100 · 锚点' }),
  S.box(160, 72, 90, 46, { k: 'info', t: 'x', s: '101 · 收 60' }),
  S.box(300, 38, 124, 46, { k: 'idle', dash: 1, t: 'y（被替换）', s: '102 · 收 40' }),
  S.box(300, 104, 124, 46, { k: 'ok', t: 'z', s: '102 · 收 0' }),
  S.box(470, 104, 150, 46, { k: 'ok', t: 'v', s: '103 · 次日 · 收 40' }),
  S.arrow(122, 95, 158, 95),
  S.arrow(252, 90, 298, 64, { k: 'idle', dash: 1 }),
  S.arrow(252, 100, 298, 124, { k: 'ok' }),
  S.arrow(426, 127, 468, 127, { k: 'ok' }),
  S.arrow(103, 162, 103, 188),
  S.box(10, 190, 187, 70, { k: 'info', icon: 'db', t: '原始层', s: '5 个块全保留' }),
  S.arrow(199, 225, 235, 225),
  S.box(237, 190, 187, 70, { k: 'info', icon: 'doc', t: '明细层', s: '3 笔付款\n带解码版本' }),
  S.arrow(426, 225, 461, 225),
  S.box(463, 190, 187, 70, { k: 'key', icon: 'chart', t: '指标层', s: 'v1：100 / 0\nv2：60 / 40' }),
  S.pill(463, 286, 187, 30, '发布指针 → v2', { k: 'ok' }),
  S.arrow(556, 284, 556, 262, { k: 'ok' }),
  S.text(10, 305, '查询方只读指针指向的版本', { size: 12.5, dim: 1, mw: 430 }),
  S.text(330, 342, '两天合计仍是 100，但两天的日报都变了（示例）', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', '先看上方的两条分支，再从左到右看三层数据。'],
  ['key', '指标层的“100 / 0”表示第一天和第二天的收款。v2 把 40 移到了第二天。'],
  ['fail', '若直接对明细层全部求和，会得到 140。必须先选有效分支。'],
  ['limit', '保留旧分支只能解释变化，不能判断哪条分支有效。有效分支来自节点。']
], '高度 102 的区块 y 被区块 z 替换，付款 40 改在次日的区块 v 中出现。原始层保留五个区块，指标层从版本一发布到版本二。', 'm12-9'),
sections: `
<h2>三层数据各守一条规则</h2>
${layers('原始层 → 明细层 → 指标层', [
  { name: '原始层 raw', sub: '只追加', chips: ['区块哈希和父哈希', '日志原文', '采集时间'] },
  { name: '明细层 decoded', sub: '可删掉重算', chips: ['解码版本', '资产合约地址', '最小单位整数'] },
  { name: '指标层 metric', sub: '按版本整体替换', kind: 'key', chips: ['业务日期', '有效链头', '发布版本'] }
], [
  ['flow', '下层只依赖上层。改了解码规则，就从原始层重算，不必重新抓链。'],
  ['key', '原始层是唯一不能靠本地重算的一层，要优先备份。'],
  ['fail', '在指标层直接做“+40”会失去来源。重跑一次就会多加一次。']
], ['按合约和版本解码', '按有效分支汇总'])}
<p>明细层必须是纯函数：输入相同的原始日志和解码版本，得到相同的结果。处理函数里不要读当前时间或调用实时价格接口。价格要先落表，再按时间点关联。</p>

<h2>重组：沿父哈希找到共同祖先</h2>
<p><b>共同祖先（Common Ancestor）</b>是新旧两条分支最后一个相同的区块。它之前的数据不变，之后的旧块要撤销，新块要应用。</p>
${mm('收到新链头后怎样处理', `
flowchart TB
  A["收到新链头"] --> B{"父哈希等于<br/>本地游标？"}
  B -->|"是"| C["直接应用新块"]
  B -->|"否"| D["两边沿父哈希<br/>往回走"]
  D --> E{"在保留范围内<br/>找到祖先？"}
  E -->|"否"| F["停止发布<br/>人工处理"]
  E -->|"是"| G["撤销旧块<br/>应用新块"]
  C --> H["同一事务<br/>写结果和游标"]
  G --> H
`, [
  ['flow', '多数区块走左边的直通路径。只有父哈希对不上时才回溯。'],
  ['fail', '只按高度跟块会漏掉重组。高度 102 仍然存在，但内容已经换了。'],
  ['risk', '找不到祖先时不要自动清库重来。旧结果可能已经用于结算。'],
  ['key', '结果和游标必须在同一个事务里提交，否则进程中断后会重复或遗漏。']
])}
<p>示例：本地游标在 y（高度 102），新链头是 v（高度 103）。</p>
${steps([
  'v 更高，先退 v 到父块 z。应用列表为 [v]。',
  'y 和 z 同高但哈希不同，两边各退一步，都到达 x。撤销列表为 [y]，应用列表为 [z, v]。',
  'x 相同，它就是共同祖先。',
  '旧结果：第一天 60 + 40 = 100，第二天 0。',
  '新结果：第一天 60，第二天 40。合计没变，两天的日报都要重算。'
])}
<p>付款 40 从 y 换到 v，交易哈希可以相同，区块哈希不同。这就是主键要包含区块哈希的原因。</p>
${code('typescript', `// fork.ts：沿父哈希找共同祖先，返回要撤销和要应用的区块
export type Block = { hash: string; parent: string; height: number };
type GetBlock = (hash: string) => Promise<Block | undefined>;

export async function planReorg(
  oldTip: Block,          // 本地游标指向的块
  newTip: Block,          // 上游给出的新链头
  local: GetBlock,        // 查本地 raw_block
  remote: GetBlock,       // 查节点：eth_getBlockByHash
  floor: number,          // 允许回退到的最低高度
) {
  const undo: Block[] = [], apply: Block[] = [];
  let a = oldTip, b = newTip;
  const up = async (get: GetBlock, x: Block) => {
    if (x.height <= floor) throw new Error('超过保留范围，停止发布');
    const p = await get(x.parent);
    if (!p || p.height !== x.height - 1) throw new Error('缺块：' + x.parent);
    return p;
  };
  while (a.hash !== b.hash) {
    // 谁更高谁先退；同高则两边一起退
    const h = Math.max(a.height, b.height);
    const stepA = a.height === h, stepB = b.height === h;
    if (stepA) { undo.push(a); a = await up(local, a); }
    if (stepB) { apply.unshift(b); b = await up(remote, b); }
  }
  return { ancestor: a, undo, apply };   // undo 从高到低，apply 从低到高
}`)}
<p>按高度范围取日志时，查询期间链尾可能变化。链尾的区块改用区块哈希查询更稳妥。<code>eth_getLogs</code> 支持 <code>blockHash</code> 参数；节点找不到这个哈希会报错，不会返回一个容易误解的空列表${cite('EIP-234：Add blockHash to JSON-RPC filter options', 'https://eips.ethereum.org/EIPS/eip-234')}。</p>

<h2>回补、增量与迟到数据</h2>
<p>回补和增量必须调用同一个处理函数。两套代码迟早会算出两个结果。它们只在调度上不同：</p>
${stackTbl(['项目', '回补', '增量'], [
  ['范围', '固定区间，例如高度 0 到 99,999', '从游标到链头'],
  ['并行', '按区间切片并行抓取', '按高度顺序提交'],
  ['重组', '只处理已最终确定的区块，基本不用考虑', '必须检查父哈希'],
  ['写入位置', '新的发布版本，核对后再切换', '当前版本，每块一个事务'],
  ['失败后', '重跑这个切片', '从游标继续']
])}
<p>示例：回补切片每片 1,000 块，共 100 片，其中第 37 片失败。任务表按片记录状态，只重跑第 37 片。如果只保存“最大已完成高度”，第 37 片就会成为看不见的缺口。</p>
<p>“迟到”有四种来源，处理方法不同：</p>
${stackTbl(['迟到的东西', '怎么发现', '重算什么'], [
  ['整个区块', '高度或父哈希不连续', '补块，再重算它所在的业务日'],
  ['区块里的某条日志', '日志数与同块回执不符', '补日志，再重算同一天'],
  ['价格、地址标签', '关联结果为空', '只重算引用它的指标'],
  ['解码规则修正', '解码版本变化', '从生效位置起重算明细和指标']
])}
<p>业务日期取区块时间，不取采集时间。否则今天补抓的旧付款会被算进今天。</p>

<h2>表结构与数据质量检查</h2>
${code('sql', `CREATE TABLE raw_block (                    -- 原始层：只追加，保留所有分支
  chain_id    BIGINT  NOT NULL,
  block_hash  TEXT    NOT NULL,
  parent_hash TEXT    NOT NULL,
  height      BIGINT  NOT NULL,
  block_time  BIGINT  NOT NULL,             -- 秒级 UTC 时间戳，决定业务日期
  log_count   INTEGER NOT NULL,             -- 由同块回执统计，用来发现漏日志
  fetched_at  BIGINT  NOT NULL,             -- 采集时间，只用来衡量延迟
  PRIMARY KEY (chain_id, block_hash)        -- 同一高度允许多个哈希
);
CREATE TABLE raw_log (
  chain_id   BIGINT  NOT NULL,
  block_hash TEXT    NOT NULL,
  log_index  INTEGER NOT NULL,
  tx_hash    TEXT    NOT NULL,
  address    TEXT    NOT NULL,              -- 发出日志的合约
  topics     TEXT    NOT NULL,
  data       TEXT    NOT NULL,
  PRIMARY KEY (chain_id, block_hash, log_index)
);
CREATE TABLE decoded_payment (              -- 明细层：可由原始层重算
  chain_id    BIGINT  NOT NULL,
  block_hash  TEXT    NOT NULL,
  log_index   INTEGER NOT NULL,
  decoder_ver INTEGER NOT NULL,             -- 解码规则版本
  asset       TEXT    NOT NULL,             -- 合约地址，不用代币符号
  order_id    TEXT,                         -- 未匹配时为空，不要猜
  units       NUMERIC(78,0) NOT NULL,       -- 最小单位整数
  PRIMARY KEY (chain_id, block_hash, log_index, decoder_ver)
);
CREATE TABLE canonical_block (              -- 每次发布所选的有效分支
  release_id BIGINT NOT NULL,
  chain_id   BIGINT NOT NULL,
  height     BIGINT NOT NULL,
  block_hash TEXT   NOT NULL,
  PRIMARY KEY (release_id, chain_id, height)
);
CREATE TABLE metric_daily (                 -- 指标层：按发布版本整体替换
  release_id BIGINT NOT NULL,
  biz_date   DATE   NOT NULL,               -- 固定时区，例如 UTC
  asset      TEXT   NOT NULL,
  units      NUMERIC(78,0) NOT NULL,
  PRIMARY KEY (release_id, biz_date, asset)
);
CREATE TABLE published (                    -- 查询入口只读这个指针
  name       TEXT PRIMARY KEY,
  release_id BIGINT NOT NULL
);`)}
<p>发布时，在一个事务里更新 <code>published.release_id</code>。查询方要么读到完整的旧版本，要么读到完整的新版本。以下三条检查都应返回零行，否则不切换：</p>
${code('sql', `-- 1. 断高度：有效分支上相邻两行的高度差必须是 1
SELECT height, next_height FROM (
  SELECT height, LEAD(height) OVER (ORDER BY height) AS next_height
  FROM canonical_block WHERE release_id = 2 AND chain_id = 1
) t WHERE next_height <> height + 1;

-- 2. 断父子：高度连续，父哈希也要接得上
SELECT c.height FROM canonical_block c
JOIN raw_block b ON b.chain_id = c.chain_id AND b.block_hash = c.block_hash
JOIN canonical_block p ON p.release_id = c.release_id
  AND p.chain_id = c.chain_id AND p.height = c.height - 1
WHERE c.release_id = 2 AND b.parent_hash <> p.block_hash;

-- 3. 漏日志：实存日志数要等于回执统计出的日志数
SELECT b.block_hash, b.log_count, COUNT(l.log_index) AS stored
FROM raw_block b LEFT JOIN raw_log l
  ON l.chain_id = b.chain_id AND l.block_hash = b.block_hash
GROUP BY b.chain_id, b.block_hash, b.log_count
HAVING COUNT(l.log_index) <> b.log_count;`)}
<p>第 3 条依赖 <code>log_count</code> 的来源。如果它从同一次日志查询得出，就查不出漏抓。应从同块回执独立统计。更强的检查是用全部回执重算 <code>receiptsRoot</code>，再与区块头比对。区块头包含这个字段${cite('ethereum.org：Blocks', 'https://ethereum.org/en/developers/docs/blocks/')}。</p>

<h2>现成工具各自适合什么</h2>
${stackTbl(['工具', '你写什么', '适合', '要留意'], [
  [`Subgraph${cite('The Graph 文档：Subgraphs Overview', 'https://thegraph.com/docs/en/subgraphs/overview/')}`, 'YAML 清单、GraphQL 模式、AssemblyScript 映射', '公开协议数据，前端直接用 GraphQL 查询', '映射语言受限，难以关联内部订单'],
  [`Ponder${cite('Ponder 文档：Why Ponder', 'https://ponder.sh/docs/why-ponder')}`, 'TypeScript 处理函数', '应用后端需要自定义 API 和 PostgreSQL，数据来自 EVM 链', `在配置的 <code>reorgWindow</code> 内自动处理重组${cite('Ponder 文档：Indexing overview', 'https://ponder.sh/docs/indexing/overview')}，窗口外要自己设计`],
  [`Substreams${cite('The Graph 文档：Introduction to Substreams', 'https://thegraph.com/docs/en/substreams/overview/')}`, 'Rust 模块，编译成 WASM', '大范围并行回补，写入 PostgreSQL、ClickHouse 等目标', '需要 Rust 能力和 Substreams 数据端点'],
  [`Dune（见 ${A('m12-4', 'M28.2 Dune 与链上 SQL')}）`, 'SQL', '分析、看板、临时核对', '不适合作为入账依据'],
  ['自建', '全部', '要与账本逐笔对账，或需要保留被替换的分支', '重组、回补、监控都要自己维护']
])}
<p>工具能替你处理数据库里的重组。它不能撤回已经发出的邮件、webhook 或账务分录。这些动作要等确认条件满足后再做。</p>
${tryit(`<p>把上面的 <code>fork.ts</code> 存到本地，在同目录新建 <code>run.ts</code>：</p>
${code('typescript', `import { planReorg, type Block } from './fork';
const b = (hash: string, parent: string, height: number): Block => ({ hash, parent, height });
const [x, y, z, v] = [b('x', 'g', 101), b('y', 'x', 102), b('z', 'x', 102), b('v', 'z', 103)];
const from = (...list: Block[]) => async (h: string) => list.find(i => i.hash === h);
planReorg(y, v, from(x, y), from(x, z, v), 100).then(r =>
  console.log(r.ancestor.hash, r.undo.map(i => i.hash), r.apply.map(i => i.hash)));
// 预期：x [ 'y' ] [ 'z', 'v' ]`)}
<p>运行 <code>npx tsx run.ts</code>。再从第二个 <code>from</code> 中删掉 z，程序应报“缺块”，不能返回一个不完整的结果。</p>`)}

<h2>生产环境清单</h2>
${stackTbl(['检查项', '为什么', '怎么验证'], [
  ['主键包含链和区块哈希', '同一交易可能先后出现在两个分支', '写入 y 和 v 中的同一笔交易，两行都能保留'],
  ['结果与游标同事务提交', '中断后不能重复或遗漏', '在提交前结束进程，重启后逐键比对'],
  ['回退深度有上限', '节点故障会伪装成很深的重组', '给出一条无共同祖先的链，确认停止发布并告警'],
  ['回补按切片记录状态', '最大高度掩盖中间缺口', '让一个切片失败，检查缺口报告'],
  ['发布前跑质量检查', '错误版本会被下游直接使用', '删掉一条日志，确认版本指针没有切换'],
  ['分别监控高度差和最老未处理块的年龄', '接口正常不代表数据新鲜', '暂停增量任务，确认告警触发']
])}`,
mistakes: [
  ['重组时删掉旧区块，数据库才干净。', '原始层要保留旧分支。删掉后就无法解释日报为什么从 100 变成 60。'],
  ['交易哈希加日志序号就能当全局主键。', '同一笔交易可能被两个分支先后打包。主键要带区块哈希，日志序号用区块内序号。'],
  ['总金额没变，就不用重算。', '本篇示例合计仍是 100，但付款从第一天移到了第二天。'],
  ['回补完成后，最大高度正确就没有缺口。', '最大高度看不出中间缺片。要检查连续性、父哈希和日志数。'],
  ['用了现成框架就不用管重组。', '框架回滚它自己管理的表。外部通知和账务分录要由你处理。']
],
recap: [
  '原始层只追加，明细层可重算，指标层按版本发布。',
  '父哈希对不上就往回走，找到共同祖先后撤销旧块、应用新块。',
  '回补与增量共用处理函数，只在调度方式上不同。',
  '业务日期取区块时间，采集时间只衡量延迟。',
  '发布前检查高度、父子关系和日志数，三项都通过才切换指针。',
  '选工具先看查询方式、链的类型和是否要与账本对账。'
],
quiz: [
  { q: '重算前后总行数相同，能否直接发布？', o: ['可以，行数相同说明内容相同', '只核对最新区块', '只要总金额也相同就可以', '还需要逐键比对'], a: 3, why: '一条消失和一条新增会互相抵消，行数和总额都可能不变。只看最新区块会漏掉更早的变化。' },
  { q: '本地游标是 y（102），新链头 v（103）的父块是 z，z 和 y 的父块都是 x。要撤销和应用哪些块？', o: ['撤销 x、y，应用 z、v', '撤销 y，应用 z、v', '只应用 v', '撤销 z，应用 v'], a: 1, why: 'x 是共同祖先，不能撤销，所以 A 错。只应用 v 会漏掉 z，并留下失效的 y。z 是新分支的块，本地从未应用，不需要撤销。' },
  { q: '今天补抓到一笔三天前的付款，它应算进哪一天？', o: ['三天前，并重算那天的日报', '今天，因为今天才采集到', '平均分到三天', '丢弃，因为已经迟到'], a: 0, why: '业务日期取区块时间。算进今天会让两天都不准确。平均分摊没有依据。丢弃会造成漏账。' },
  { q: '检查漏日志时，log_count 应从哪里来？', o: ['从 raw_log 表直接计数', '从上一个区块估算', '从同块回执独立统计', '固定写成 0'], a: 2, why: '两边来源独立，比对才有意义。从 raw_log 计数等于自己和自己比，永远相等。区块之间的日志数没有固定关系。' },
  { q: '需要把链上付款与内部订单逐笔对账，并保留被替换的分支。哪个方案最合适？', o: ['自建原始层和明细层', '只用 Dune 看板', '只用公开 Subgraph', '前端直接读链'], a: 0, why: '这个需求要控制保留策略，也要关联内部数据。看板适合分析。公开 Subgraph 难以关联内部订单。前端读链没有持久化证据。' }
],
terms: [
  ['共同祖先', 'Common Ancestor', '新旧两条分支上最后一个相同的区块'],
  ['有效分支', 'Canonical Chain', '节点当前认定的那一条区块链'],
  ['回补', 'Backfill', '补抓并处理一段历史区块'],
  ['迟到数据', 'Late-arriving Data', '业务时间较早、采集时间较晚的数据'],
  ['发布版本', 'Release Version', '一套可整体切换的明细与指标结果'],
  ['数据质量检查', 'Data Quality Check', '发布前运行的规则，用来发现断块、漏日志和冲突'],
  ['回执根', 'Receipts Root', '区块头里对全部交易回执的承诺，可用来核对回执是否完整']
]
});

/* ---------------- m14-9 ---------------- */
CUR = 'm14-9';
enrich('m14-9', {
beginner: `<p><b>稳定币（Stablecoin）</b>：价格锚定法币的代币。商户用它收款，可以避开大部分币价波动。</p>
<p><b>最小单位（Units）</b>：代币的整数记账单位。USDC 在以太坊上有 6 位小数，1 USDC 等于 1,000,000 个最小单位。</p>
<p><b>确认（Confirmation）</b>：付款所在区块被替换的可能性随着后续区块和投票增加而降低。</p>
<p><b>归集（Sweep）</b>：把分散在许多收款地址里的钱转到少数资金地址。</p>
<p><b>分录（Journal Entry）</b>：账本的一次记录。每次至少写两行，同一币种的合计为零。</p>
<p><b>Webhook</b>：支付系统主动向商户服务器发送的 HTTP 通知。</p>`,
one: '链上只能证明“某地址收到了某代币”。支付系统要补上另外三件事：这笔钱属于哪个订单、能不能放心入账、该给商户多少钱。',
analogy: `<p>每个订单像一个贴了订单号的快递柜格口。顾客把钱放进格口，管理员确认钱是真的、金额对、不会被拿走，再登记到商户名下。管理员定期把各格口的钱收进保险库，这就是归集。</p><p>类比的局限：格口能拒收，区块链地址不能。任何人都能向地址转任何代币，多少都行，过期也行。所以异常付款一定会出现，必须先写好处理规则。</p>`,
art: art('一图看懂：钱在链上走，应结金额由账本决定', 660, 352, [
  S.zone(10, 10, 640, 140, { t: '链上' }),
  S.box(30, 52, 134, 62, { k: 'info', icon: 'person', t: '付款人', s: '60 + 40' }),
  S.box(248, 52, 164, 62, { k: 'info', icon: 'wallet', t: '收款地址', s: '订单 A 专用' }),
  S.box(496, 52, 140, 62, { k: 'ok', icon: 'bank', t: '资金地址', s: '集中保管' }),
  S.arrow(166, 83, 246, 83, { label: '转账' }),
  S.arrow(414, 83, 494, 83, { label: '归集', k: 'ok' }),
  S.zone(10, 180, 640, 128, { t: '服务端' }),
  S.box(30, 220, 125, 64, { k: 'info', t: '订单 A', s: '应收 100' }),
  S.box(190, 220, 130, 64, { k: 'info', t: '付款记录', s: '到账 100' }),
  S.box(355, 220, 130, 64, { k: 'key', t: '账本', s: '应结 98 · 费 2' }),
  S.box(520, 220, 116, 64, { k: 'ok', t: '签名通知', s: '可重复投递' }),
  S.route([[330, 116], [330, 165], [255, 165], [255, 218]], { label: '监听到账' }),
  S.arrow(188, 252, 157, 252, { both: 1 }),
  S.arrow(322, 252, 353, 252),
  S.arrow(487, 252, 518, 252),
  S.text(330, 338, '归集不改变商户应结；通知重发也不改变（示例）', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', '上排是资金流，下排是信息流。两者只在“监听到账”处相连。'],
  ['key', '商户能拿多少由账本决定，不由收款地址的余额决定。'],
  ['fail', '归集交易也会产生转账日志。监听程序若把它当作新付款，就会重复入账。'],
  ['risk', '能修改收款地址的人就能改变资金去向。地址下发和变更都要留审计记录。']
], '付款人向订单 A 的专用地址转账，资金再归集到资金地址。服务端监听到账，把付款记录与订单匹配，写入账本，然后发送签名通知。', 'm14-9'),
sections: `
<h2>收款地址：怎样知道钱属于哪个订单</h2>
${compare('三种归属办法', [
  { name: '每单一个地址', tag: '看地址', kind: 'key', points: ['用户用任何钱包都能付', '付款与订单一一对应', '地址多，需要归集', '适合普通钱包和交易所付款'] },
  { name: '统一收款合约', tag: '看事件里的订单号', kind: 'info', points: ['合约收款并发出带订单号的事件', '资金集中，不必逐址归集', '用户必须连接钱包并调用合约', '合约漏洞影响全部资金'] },
  { name: '统一地址 + 备注', tag: '看备注或标签', kind: '', points: ['地址只有一个，便于管理', '用户漏填就无法自动归属', '普通 ERC-20 转账没有备注字段', '适合协议本身支持备注的链'] }
], [
  ['key', '面向普通用户的 EVM 收款，通常先考虑每单一个地址，因为它不要求用户填写任何东西。'],
  ['fail', '备注模式要预留“无主付款”队列。用户漏填是常见情况。'],
  ['risk', '不要用“金额加一个零头”区分订单。两个订单可能撞上同一金额。'],
  ['limit', '统一合约收不到归属信息的情况依然存在：有人会绕过合约函数，直接向合约地址转币。']
])}
<p>备注的例子是 XRP Ledger。它的付款可以带 destination tag，用来标明多用途地址里的具体收款对象${cite('XRPL 文档：Source and Destination Tags', 'https://xrpl.org/docs/concepts/transactions/source-and-destination-tags')}。</p>
<p>每单一址有两种生成方式。第一种由主公钥派生普通地址，归集时需要对应私钥签名，也需要 Gas。第二种用 CREATE2 预先算出合约地址。地址由部署者、salt 和初始化代码的哈希决定${cite('EIP-1014：Skinny CREATE2', 'https://eips.ethereum.org/EIPS/eip-1014')}，所以可以先收款，归集时再部署。salt 用商户号和订单号的哈希。资金去向要写死在初始化代码里，这样别人抢先部署也改不了收款人。</p>

<h2>订单状态机与异常付款</h2>
${mm('收款单的状态', `
stateDiagram-v2
  state "待付款" as Open
  state "部分到账" as Partial
  state "金额匹配" as Matched
  state "人工复核" as Review
  state "已结算" as Settled
  state "已过期" as Expired
  state "已退款关闭" as Closed
  [*] --> Open
  Open --> Partial: 到账不足
  Open --> Matched: 到账等于应收
  Open --> Expired: 过期且无到账
  Partial --> Matched: 补足差额
  Partial --> Review: 过期仍不足或超额
  Matched --> Partial: 付款所在区块被替换
  Matched --> Settled: 满足确认条件并入账
  Matched --> Review: 又收到付款
  Expired --> Review: 迟付到账
  Review --> Settled: 核准结算
  Review --> Closed: 全额退款
`, [
  ['flow', '主线是待付款、金额匹配、已结算。其余状态都用来承接异常。'],
  ['key', '金额匹配不等于已结算。中间还要满足确认条件。'],
  ['fail', '过期只停止展示付款页面，不能停止监听地址。迟付的钱仍会到账。'],
  ['limit', '结算后又收到付款或原付款失效时，不回退状态，另建差异单处理。']
])}
${stackTbl(['情况', '示例', '怎么处理'], [
  ['少付', '应收 100，到账 99', '显示还差 1。可以约定容差，但差额由谁承担要写进合同和账本'],
  ['多付', '两笔 60，合计 120', '结算 100，超出的 20 记为待退款，不能算作收入'],
  ['迟付', '过期后才上链', '按区块时间判断。若报价仍可接受就核准，否则退款'],
  ['付错币', '应付 USDC，收到其他代币', '单独记录，不折算、不计入到账'],
  ['付错链', '地址相同，网络不同', '只有在那条链上也能控制同一地址时，才可能取回；承诺前先验证'],
  ['重复付', '订单已结算又到一笔', '新建付款记录，进入待退款']
])}
<p>识别代币必须看网络和合约地址，不能看符号。任何人都能部署一个符号叫 USDC 的合约。同一网络上也可能同时有原生版本和桥接版本。Circle 公布了各网络的原生 USDC 地址${cite('Circle 文档：USDC contract addresses', 'https://developers.circle.com/stablecoins/usdc-contract-addresses')}。</p>

<h2>确认策略：何时可以放心入账</h2>
<p>“看到付款”和“可以入账”是两个时刻。以太坊节点提供 <code>latest</code>、<code>safe</code>、<code>finalized</code> 三种区块标签${cite('ethereum.org：JSON-RPC API', 'https://ethereum.org/en/developers/docs/apis/json-rpc/')}。<code>latest</code> 最快，也最容易被替换。<code>finalized</code> 最稳，要改变它，至少会有大量质押的 ETH 被销毁${cite('ethereum.org：Proof-of-stake', 'https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/')}。</p>
${stackTbl(['金额（示例）', '页面提示', '入账与发货条件'], [
  ['小额数字商品', '<code>latest</code> 出现就显示“已检测到”', '<code>safe</code>，商户接受少量损失'],
  ['一般订单', '同上', '<code>finalized</code>'],
  ['大额或实物', '同上', '<code>finalized</code>，加风险筛查和人工复核']
])}
<p>每条链要单独制定规则。L2 的交易先由排序器确认，之后数据才提交到 L1。只看 L2 的最新区块，得到的保证较弱。写账前要重新读取：交易回执成功、日志仍在有效分支、合约地址正确。找回分支的方法见 ${A('m12-9', 'M28.1 区块索引、回补与指标重算')}。</p>

<h2>归集、退款、结算与分录</h2>
<p>示例：订单 A 应收 100，服务费 2，用户付了两笔 60。借方为正，贷方为负，和上文一致。Gas 用原生币支付，单独记账，这里省略。</p>
${stackTbl(['步骤', '分录', '说明'], [
  ['1. 到账', '收款地址 +120；待分配 −120', '钱到了，但还没有决定归谁'],
  ['2. 结算', '待分配 +100；商户应付 −98；服务费 −2', '这时商户才有 98 的应结金额'],
  ['3. 登记超额', '待分配 +20；待退款 −20', '待退款是负债，不是收入'],
  ['4. 归集', '资金地址 +120；收款地址 −120', '只换位置，不影响商户'],
  ['5. 退款', '待退款 +20；资金地址 −20', '退款交易确认后再写'],
  ['6. 出款', '商户应付 +98；资金地址 −98', '出款交易确认后再写']
])}
<p>最后核对：资金地址 120 − 20 − 98 = 2，等于服务费 2。收款地址、待分配、待退款、商户应付都为 0。</p>
${call('warn', '<p>不要自动把退款打回付款来源地址。用户可能从交易所提币付款，来源地址是交易所的热钱包，退回去的钱未必能记到用户名下。让用户提交退款地址并核验身份，再次确认网络和币种。</p>')}
<p>归集也有成本。示例：一次归集的 Gas 折合 0.3，地址里只有 0.2，归集就亏 0.1。所以要设最低归集额，或等余额累积后再处理。普通地址归集代币时，还需要先有原生币付 Gas。商户结算不必等待归集，但资金地址要有足够的可用余额。</p>
${code('sql', `CREATE TABLE pay_order (
  merchant_id  TEXT   NOT NULL,
  order_id     TEXT   NOT NULL,
  chain_id     BIGINT NOT NULL,
  asset        TEXT   NOT NULL,             -- 代币合约地址，不存符号
  pay_address  TEXT   NOT NULL,
  due_units    NUMERIC(78,0) NOT NULL CHECK (due_units > 0),
  expires_at   BIGINT NOT NULL,             -- 秒级 UTC 时间戳
  status       TEXT   NOT NULL DEFAULT 'open',
  version      BIGINT NOT NULL DEFAULT 1,   -- 每次状态变化加 1
  PRIMARY KEY (merchant_id, order_id),
  UNIQUE (chain_id, pay_address)            -- 仅适用于每单一址
);
CREATE TABLE payment (                      -- 观察到的链上到账，含错币和无主付款
  chain_id    BIGINT  NOT NULL,
  block_hash  TEXT    NOT NULL,
  log_index   INTEGER NOT NULL,
  tx_hash     TEXT    NOT NULL,
  asset       TEXT    NOT NULL,
  to_address  TEXT    NOT NULL,
  units       NUMERIC(78,0) NOT NULL CHECK (units > 0),
  block_time  BIGINT  NOT NULL,             -- 用它判断是否迟付
  state       TEXT    NOT NULL,             -- seen / confirmed / orphaned
  merchant_id TEXT,                         -- 未认领时为空，进人工队列
  order_id    TEXT,
  PRIMARY KEY (chain_id, block_hash, log_index),
  FOREIGN KEY (merchant_id, order_id) REFERENCES pay_order (merchant_id, order_id)
);
CREATE TABLE journal_line (                 -- 只追加；借为正，贷为负
  entry_id TEXT    NOT NULL,                -- 例如 settle:A、refund:A:1
  line_no  INTEGER NOT NULL,
  account  TEXT    NOT NULL,
  asset    TEXT    NOT NULL,
  units    NUMERIC(78,0) NOT NULL,
  PRIMARY KEY (entry_id, line_no)
);
-- 每笔分录按币种必须平衡；这条查询应返回零行
SELECT entry_id, asset, SUM(units) FROM journal_line
GROUP BY entry_id, asset HAVING SUM(units) <> 0;`)}
<p>法币兑换和渠道对账见 ${A('m14-8', 'M29.3 法币出入金')}。写账与写待发通知要在同一个数据库事务里完成，做法见 ${A('m15-10', 'M30.3 链上链下一致性与对账')}。</p>

<h2>Webhook：让商户确认通知是真的</h2>
<p>通知地址是公开的 HTTP 接口，任何人都能向它发“已付款”。所以发送方要签名，商户要验签。Standard Webhooks 规范的对称签名对“事件号.时间戳.请求体”计算 HMAC-SHA256${cite('Standard Webhooks 规范', 'https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md')}。下面的 Go 代码采用这种签名内容。</p>
${code('go', `package webhook

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"strconv"
	"strings"
	"time"
)

// Sign 对「事件号.时间戳.原始请求体」做 HMAC-SHA256
func Sign(secret []byte, id string, ts int64, body []byte) string {
	m := hmac.New(sha256.New, secret)
	m.Write([]byte(id + "." + strconv.FormatInt(ts, 10) + "."))
	m.Write(body) // 必须是原始字节，不能先解析再序列化
	return "v1," + base64.StdEncoding.EncodeToString(m.Sum(nil))
}

// Verify 由商户侧调用；header 可含多个以空格分隔的签名，便于轮换密钥
func Verify(secret []byte, id, tsHeader, header string, body []byte, now time.Time) error {
	ts, err := strconv.ParseInt(tsHeader, 10, 64)
	if err != nil {
		return errors.New("bad timestamp")
	}
	age := now.Sub(time.Unix(ts, 0))
	if age > 5*time.Minute || age < -5*time.Minute {
		return errors.New("timestamp out of range") // 防止旧请求被重放
	}
	want := []byte(Sign(secret, id, ts, body))
	for _, got := range strings.Fields(header) {
		if hmac.Equal([]byte(got), want) { // 常数时间比较
			return nil
		}
	}
	return errors.New("signature mismatch")
}`)}
<p>商户收到通知后按顺序做五件事：</p>
${steps([
  '取原始请求体验签。验签失败返回 4xx，不处理内容。',
  '按事件号去重。处理过就直接返回 2xx。',
  '核对商户号、订单号、资产和金额。',
  '比较订单版本。旧版本晚到时忽略，不覆盖新状态。',
  '发货前用查询接口再读一次订单状态。'
])}
<p>Stripe 的文档同样说明：同一事件可能送达多次，也不保证按生成顺序送达；它的官方库默认只接受 5 分钟以内的时间戳${cite('Stripe 文档：Webhooks', 'https://docs.stripe.com/webhooks')}。每次重试要用新的时间戳重新签名，但事件号不变。</p>
${tryit(`<p>用上文的 Go 代码建一个目录，执行 <code>go mod init webhook</code>，再写测试文件 <code>webhook_test.go</code>：</p>
${code('go', `package webhook

import (
	"testing"
	"time"
)

func TestVerify(t *testing.T) {
	key, now := []byte("demo-secret-only-for-test"), time.Unix(1000000, 0)
	body := []byte(\`{"order":"A","net":"98"}\`)
	sig := Sign(key, "evt_1", 1000000, body)
	if err := Verify(key, "evt_1", "1000000", sig, body, now); err != nil {
		t.Fatal("正确签名应通过", err)
	}
	bad := []byte(\`{"order":"A","net":"980"}\`) // 篡改金额
	if Verify(key, "evt_1", "1000000", sig, bad, now) == nil {
		t.Fatal("篡改后必须失败")
	}
	if Verify(key, "evt_1", "1000000", sig, body, now.Add(6*time.Minute)) == nil {
		t.Fatal("过期后必须失败")
	}
}`)}
<p>运行 <code>go test ./...</code>，预期通过。再把请求体里多加一个空格，确认验签失败。这说明必须使用原始字节。</p>`)}

<h2>生产环境清单</h2>
${stackTbl(['检查项', '为什么', '怎么验证'], [
  ['按网络和合约地址识别代币', '符号可以伪造', '在测试网部署同名代币并付款，订单金额不变'],
  ['过期后继续监听收款地址', '迟付的钱也会到账', '过期后付款，确认进入复核队列'],
  ['排除自己的归集和补 Gas 交易', '内部转账会被误认成付款', '归集一次，确认没有新增付款记录'],
  ['分录按币种平衡，且逐账户核对', '合计为零时分配仍可能错误', '把应付和费用改成 97 和 3，确认对账报错'],
  ['退款有独立单号和审批', '重试会造成重复退款', '同一退款单提交两次，只产生一笔交易'],
  ['密钥可轮换', '密钥泄露后要能平滑更换', '过渡期同时发送新旧两个签名，商户能通过验签'],
  ['监控资金地址和未归集余额', '余额不足会导致出款失败', '调低测试余额，确认告警并暂停出款']
])}`,
mistakes: [
  ['收到代币符号为 USDC 的转账就能入账。', '符号可以随意设置。必须核对网络和合约地址。'],
  ['订单过期后，付款会自动失败。', '链上转账不知道订单何时过期。钱照样到账，需要迟付规则。'],
  ['用户多付的部分是商户的额外收入。', '它是待退款负债，在核准处理前不能确认为收入。'],
  ['归集完成后，商户才有应结金额。', '应结由账本在结算时产生。归集只改变资金的存放位置。'],
  ['收到 webhook 就可以发货。', '先验签、去重、核对金额和版本，再查询订单状态。']
],
recap: [
  '归属有三种办法：每单一个地址、统一合约事件、统一地址加备注。',
  '金额匹配、满足确认条件、写入分录是三个不同的步骤。',
  '少付、多付、迟付、错币和错链都要预先写好规则。',
  '到账、结算、归集、退款、出款各写一笔平衡分录。',
  '退款地址由用户提供并核验，不默认使用付款来源地址。',
  'Webhook 对原始请求体签名，商户按事件号去重。'
],
quiz: [
  { q: '付款总额匹配但尚未满足确认条件，如何处理？', o: ['金额已经匹配，直接结算', '等待并展示待确认', '删除订单，让用户重新下单', '立刻把款项原路退回'], a: 1, why: '金额匹配只是观察状态，区块仍可能被替换。直接结算会承担这个风险。删除或退款都没有依据。' },
  { q: '用户两次各付 60，应收 100，服务费 2。结算后，商户应付和待退款各是多少？', o: ['118 和 0', '120 和 0', '100 和 20', '98 和 20'], a: 3, why: '应收 100 减去费用 2，商户应付 98。多出的 20 是待退款。A、B 把超额给了商户。C 没有扣服务费。' },
  { q: '普通 ERC-20 转账进入统一收款地址，用户没有连接商户页面。最大的困难是什么？', o: ['没有连接钱包授权，转账一定会失败', '合约收到无法识别的代币会自动销毁', '转账本身没有订单号，难以归属', '商户收不到代币'], a: 2, why: '标准 transfer 只有收款地址和金额。转账会正常到账，所以 A、B、D 都错。困难在于不知道钱属于哪个订单。' },
  { q: '商户验签时，为什么要用原始请求体？', o: ['重新序列化可能改变空格或字段顺序，签名就对不上', '原始请求体更短，计算 HMAC 时速度更快', '原始请求体自带防重放能力，可以省去时间戳检查', 'HMAC 不支持 JSON，只能对纯文本格式做计算'], a: 0, why: '签名覆盖的是具体字节，一个空格的差别就会导致失败。长度不是原因。时间戳仍要检查，用来防重放。HMAC 可以处理任意字节。' },
  { q: '归集 120 从收款地址到资金地址，商户应付应怎样变化？', o: ['增加 120', '减少 120', '增加 98', '不变'], a: 3, why: '归集只在平台自己的两个资产账户之间移动。商户应付在结算时产生，在出款时减少。' }
],
terms: [
  ['收款单', 'Payment Order', '记录应收金额、网络、代币和过期条件的业务单'],
  ['付款归属', 'Payment Attribution', '判断一笔到账属于哪个订单的过程'],
  ['目的地标签', 'Destination Tag', '部分链的付款附带字段，用来区分同一地址下的收款对象'],
  ['迟付', 'Late Payment', '订单过期后才上链的付款'],
  ['待退款', 'Refund Payable', '已收到但应退还用户的金额，属于负债'],
  ['最低归集额', 'Minimum Sweep Amount', '低于它就暂不归集的余额门槛'],
  ['签名通知', 'Signed Webhook', '附带签名和时间戳的 HTTP 通知，接收方可以验证来源与内容']
]
});
})();
