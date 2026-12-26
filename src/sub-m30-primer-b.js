/* 补全：M30 工程方法后半部分（m15-12 发布、m15-13 可观测性、m15-14 权限、m30-8 事故）与 M16.6 任务书。
   正文中的合约、SQL、规则与脚本都在本地跑过；数字均为示例。 */
(() => {
CUR = 'm15-12';
enrich('m15-12', {
beginner: `<p><strong>部署（Deploy）</strong>：把程序放到运行环境。合约部署后得到一个链上地址，代码本身不能改。</p>
<p><strong>代理合约（Proxy）</strong>：一个地址固定的“前台”合约。它保存数据，把计算交给另一个“实现合约”。升级就是换掉实现合约。</p>
<p><strong>存储槽（Storage slot）</strong>：合约数据的编号格子，每格 32 字节。编译器按变量的声明顺序分配编号。</p>
<p><strong>时间锁（Timelock）</strong>：一个合约。操作要先公开排队，等够规定的时间才能执行。</p>
<p><strong>数据库迁移（Migration）</strong>：改表结构，并把旧数据整理成新格式。</p>
<p><strong>金丝雀发布（Canary release）</strong>：先让一小部分流量使用新版本，确认正常再放大。</p>`,
one: '发布不是“换上新版本”，而是让新旧版本安全地共存一段时间。链上靠排队和复核防止错误执行，链下靠兼容字段和小流量保留退路。',
analogy: `<p>发布像给一座通车的桥换桥面。你先在旁边搭好新车道，再放少量车辆试行，最后才拆旧车道。桥墩的位置不能动，因为所有车道都压在上面。合约的存储布局就是桥墩。</p>
<p>类比的局限：桥上的车可以掉头。链上已经确认的交易不能掉头，只能再发一笔新交易去补救。</p>`,
art: art('一图看懂：链上换实现不换存储，链下让两版并存', 660, 330, [
  S.zone(10, 10, 310, 272, { t: '链上 · 合约' }),
  S.zone(340, 10, 310, 272, { t: '链下 · 服务' }),
  S.box(30, 44, 118, 54, { k: 'info', t: '多签', s: '提出升级' }),
  S.box(182, 44, 118, 54, { k: 'warn', t: '时间锁', s: '排队等待' }),
  S.arrow(150, 71, 180, 71),
  S.box(30, 134, 270, 54, { k: 'key', icon: 'lock', t: '代理合约', s: '地址和存储都不变' }),
  S.arrow(241, 100, 241, 132),
  S.box(30, 220, 118, 48, { k: 'idle', dash: 1, t: '旧实现 v1' }),
  S.box(182, 220, 118, 48, { k: 'ok', t: '新实现 v2' }),
  S.arrow(241, 190, 241, 218, { k: 'ok' }),
  S.line(89, 190, 89, 218, { k: 'idle', dash: 1 }),
  S.box(360, 44, 270, 54, { k: 'warn', icon: 'gear', t: '流量开关', s: '新版先接 5%（示例）' }),
  S.box(360, 134, 118, 54, { k: 'idle', t: '旧服务 v1', s: '只认旧字段' }),
  S.box(512, 134, 118, 54, { k: 'ok', t: '新服务 v2', s: '新旧都认' }),
  S.arrow(419, 100, 419, 132), S.arrow(571, 100, 571, 132, { k: 'ok' }),
  S.box(360, 220, 270, 48, { k: 'info', icon: 'db', t: '数据库：新旧字段并存' }),
  S.arrow(419, 190, 419, 218), S.arrow(571, 190, 571, 218),
  S.text(330, 310, '链下可以切回旧版，前提是旧字段还在；链上只能再发一笔交易', { size: 13, anchor: 'middle', mw: 630 })
], [
  ['key', '代理合约是左边唯一不变的部分。新实现必须读得懂旧数据，所以升级前要检查存储布局。'],
  ['flow', '左边从多签到时间锁，再到代理。右边从流量开关到两版服务，再到同一个数据库。'],
  ['fail', '如果先删掉旧字段，旧服务立刻报错，流量开关也就失去了退路。'],
  ['limit', '时间锁只提供复核的机会。没有人在等待期内核对内容，它就挡不住错误。']
], '左侧链上区域中多签经过时间锁升级代理合约，代理从旧实现改指新实现；右侧链下区域中流量开关把请求分给新旧两版服务，两版服务读写同一个新旧字段并存的数据库', 'm15-12'),
sections: `<h2>合约怎样安全发布</h2>
<p>合约发布要回答四个问题。部署的是哪份源码？新代码读得懂旧数据吗？谁批准了这次升级？执行后的链上状态对吗？下图把四个问题排成一条流程。代理的种类和原理见 <a href="#m02-11">M02.11 可升级合约与代理架构</a>。</p>
${mm('合约升级的发布流程', `
flowchart TB
  A["固定提交<br/>与编译参数"] --> B{"存储布局兼容？"}
  B -->|"否"| X["退回修改"]:::risk
  B -->|"是"| C["部署新实现<br/>验证源码"]
  C --> D["多签提案<br/>进入时间锁"]
  D --> E{"等待期复核一致？"}
  E -->|"否"| Y["取消提案"]:::risk
  E -->|"是"| F["执行升级"]
  F --> G["读链核对<br/>实现地址与旧数据"]
`, [
  ['flow', '部署新实现不会影响用户。直到“执行升级”这一步，代理才改用新代码。'],
  ['key', '两个判断分别拦截两类错误：布局检查拦截代码错误，等待期复核拦截提案内容错误。'],
  ['fail', '提案里的实现地址必须等于刚刚验证过源码的地址。两者不一致就取消。'],
  ['risk', '如果升级权限只在一把私钥手里，私钥泄露后攻击者可以跳过整张图。']
])}
<h3>示例：插错一个变量，费率变成 1000</h3>
<p>旧合约 V1 有两个变量：槽 0 是 <code>owner</code>，槽 1 是 <code>totalGross</code>，当前值是 1000。新版要增加费率 <code>feeBps</code>。</p>
${tbl(['槽位', '链上旧数据', '错误写法读出的含义', '正确写法读出的含义'], [
  ['0', '管理员地址', 'owner ＝ 管理员地址', 'owner ＝ 管理员地址'],
  ['1', '1000', '<strong>feeBps ＝ 1000，即 10%</strong>', 'totalGross ＝ 1000'],
  ['2', '0（从未写过）', '<strong>totalGross ＝ 0</strong>', 'feeBps ＝ 0，等待设置']
])}
<p>错误写法把 <code>feeBps</code> 插在两个旧变量中间。链上的数据没有移动，变量的编号却移动了。合约不会报错，只会用错误的数字继续收费。OpenZeppelin 的升级文档因此禁止改变旧变量的顺序和类型，也禁止在旧变量之前插入新变量${cite('OpenZeppelin：Writing Upgradeable Contracts', 'https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable')}。</p>
<p>把检查写进 CI。下面的脚本比较 Foundry 导出的两份布局：</p>
${code('BASH', `
# 在合约仓库根目录运行；v1.json 应来自已上线版本的提交，不要用当前分支重新生成
forge inspect src/Fee.sol:FeeV1 storageLayout --json > v1.json
forge inspect src/Fee.sol:FeeV2 storageLayout --json > v2.json
node check-layout.mjs v1.json v2.json

# 部署后：验证源码，再读取代理当前指向的实现地址
forge verify-contract "$IMPL" src/Fee.sol:FeeV2 --chain "$CHAIN_ID" --verifier sourcify --watch
cast implementation "$PROXY" --rpc-url "$RPC_URL"`)}
${code('JAVASCRIPT', `
// 用法：node check-layout.mjs v1.json v2.json
// 规则：旧变量必须原样留在原来的槽位和偏移；新变量只能出现在末尾
import {readFileSync} from 'node:fs';
const load = f => {
  const {storage, types} = JSON.parse(readFileSync(f, 'utf8'));
  return storage.map(v => ({name: v.label, at: \`\${v.slot}:\${v.offset}\`,
    type: types[v.type].label, bytes: types[v.type].numberOfBytes}));
};
const [before, after] = process.argv.slice(2).map(load);
const errors = before.flatMap((o, i) => {
  const n = after[i];
  if (!n) return [\`删除了 \${o.name}\`];
  return ['name', 'at', 'type', 'bytes'].filter(k => o[k] !== n[k])
    .map(k => \`第 \${i} 项 \${k}：\${o[k]} → \${n[k]}\`);
});
console.log(errors.length ? errors.join('\\n') : \`OK：保留 \${before.length} 项，新增 \${after.length - before.length} 项\`);
process.exitCode = errors.length ? 1 : 0;`)}
<p>对上面的错误写法，脚本输出 <code>第 1 项 name：totalGross → feeBps</code> 并以退出码 1 结束。它有两个局限。它不展开结构体内部的字段，也看不到 ERC-7201 命名空间里的变量。正式项目应同时使用 OpenZeppelin Upgrades 插件。</p>
<h3>时间锁怎样排练</h3>
<p>OpenZeppelin 的 <code>TimelockController</code> 把“提案”和“执行”分成两个角色。提案人默认还拥有取消权。把执行角色授予零地址，表示任何人都能执行到期的操作${cite('OpenZeppelin：TimelockController API', 'https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController')}。升级前用测试排练一次：</p>
${code('SOLIDITY', `
// 每次升级都要排练：没到时间执行失败，到时间才成功
function test_upgradeWaitsForDelay() public {
    bytes memory call_ = abi.encodeCall(Fees.setFeeBps, (30));
    vm.prank(safe);                       // safe：多签地址，只有提案权
    lock.schedule(address(fees), 0, call_, 0, "release-42", 48 hours);

    vm.expectRevert();                    // 47 小时：还不能执行
    skip(47 hours);
    lock.execute(address(fees), 0, call_, 0, "release-42");

    skip(1 hours);                        // 满 48 小时：任何人都可以执行
    lock.execute(address(fees), 0, call_, 0, "release-42");
    assertEq(fees.feeBps(), 30);
}`)}
<h3>验证源码证明了什么</h3>
<p>验证服务用你提交的源码重新编译，再和链上字节码比较。Sourcify 区分两种结果：exact match 连元数据哈希都一致；match 只允许元数据哈希不同，注释和变量名可能被改过${cite('Sourcify：Exact Match vs Match', 'https://docs.sourcify.dev/docs/exact-match-vs-match/')}。源码验证说明“代码公开且对应”，不说明“代码安全”。</p>

<h2>服务与数据库怎样同时兼容两版</h2>
<p>滚动发布期间，新旧程序同时在线。所以每次改表都要让两版程序都能工作。常用做法叫 expand–contract，也叫 parallel change${cite('Martin Fowler：Parallel Change', 'https://martinfowler.com/bliki/ParallelChange.html')}：先扩展，再迁移，最后收缩。</p>
${steps2('expand–contract：每一步都能单独停下', [
  { t: '1. 扩展', d: '增加可空的新字段。旧程序不知道它存在，照常运行', kind: 'key' },
  { t: '2. 双写', d: '新程序同时写新旧字段，读取时允许新字段为空' },
  { t: '3. 回填', d: '旧程序全部下线后，按历史规则分批补齐旧行' },
  { t: '4. 切换读取', d: '逐单比对一致，再让查询使用新字段', kind: 'ok' },
  { t: '5. 收缩', d: '确认没有旧读者，再加约束、删除旧字段', kind: 'risk' }
], [
  ['key', '前四步都能停下或退回。第五步删除旧字段后，旧版本就不能再运行。'],
  ['fail', '回填早于旧程序下线时，旧程序会继续产生空值，所以最后要再扫一遍。'],
  ['limit', '这个方法解决结构兼容，不判断历史费率是否正确。规则缺失的行要人工核实。']
])}
<p>下面是 PostgreSQL 版本，沿用本篇“费率改成逐单费率”的例子：</p>
${code('SQL', `
-- 阶段一 扩展：只加可空字段，旧程序不受影响
SET lock_timeout = '2s';              -- 拿不到表锁就失败重试，不堵住线上写入
ALTER TABLE settled ADD COLUMN fee BIGINT, ADD COLUMN policy_version TEXT;

-- 阶段二 迁移：新程序双写；旧程序全部下线后，分批回填历史行（重复执行到 0 行）
WITH batch AS (
  SELECT id FROM settled WHERE fee IS NULL ORDER BY id LIMIT 1000 FOR UPDATE SKIP LOCKED
)
UPDATE settled s
SET fee = (s.gross * p.bps + 9999) / 10000,        -- 按当时的规则向上取整
    policy_version = p.version
FROM batch b, fee_policy p
WHERE s.id = b.id AND s.settled_at >= p.valid_from AND s.settled_at < p.valid_to;

-- 阶段三 收缩：先加不扫描旧行的约束，再单独验证，最后设非空
ALTER TABLE settled ADD CONSTRAINT fee_known
  CHECK (fee IS NOT NULL AND policy_version IS NOT NULL) NOT VALID;
ALTER TABLE settled VALIDATE CONSTRAINT fee_known; -- 有空值就报错，停下来核实
ALTER TABLE settled ALTER COLUMN fee SET NOT NULL, ALTER COLUMN policy_version SET NOT NULL;`)}
<p>普通约束会在加锁期间扫描全表。<code>NOT VALID</code> 跳过这次扫描，之后的 <code>VALIDATE CONSTRAINT</code> 只用较弱的锁，不阻塞并发更新。已有有效的非空检查时，<code>SET NOT NULL</code> 不再重复扫描${cite('PostgreSQL：ALTER TABLE', 'https://www.postgresql.org/docs/current/sql-altertable.html')}。注意顺序：约束会立即检查新写入，所以要等旧程序全部下线再加。</p>

<h2>金丝雀：用数字决定放大还是撤回</h2>
<p>金丝雀组和稳定组要在同一时段比较。只看金丝雀自己的错误率，分不清是新版本有问题，还是上游节点有问题。</p>
<p><strong>示例计算：</strong></p>
${steps([
  '总共 20,000 个请求，5% 进入新版，即 1,000 个；旧版处理 19,000 个。',
  '旧版错误 19 个，错误率 19 ÷ 19,000 ＝ 0.1%。新版错误 6 个，错误率 6 ÷ 1,000 ＝ 0.6%。',
  '差值 0.6% − 0.1% ＝ 0.5 个百分点。允许上限是 0.2 个百分点，所以撤回。',
  '合并统计的错误率只有 25 ÷ 20,000 ＝ 0.125%。只看总数会漏掉这个问题。'
])}
${code('JAVASCRIPT', `
// 三个结果：HOLD 继续观察，ROLLBACK 切回旧版，PROMOTE 可以放大
export function canaryGate(stable, canary, limit) {
  if (canary.ledgerDiffs > 0) return 'ROLLBACK';            // 账务差异：一条都不放过
  if (canary.requests < limit.minRequests) return 'HOLD';   // 样本太少，不下结论
  const rate = x => x.errors / x.requests;
  if (rate(canary) - rate(stable) > limit.maxErrorDelta) return 'ROLLBACK';
  if (canary.p99Ms > stable.p99Ms * limit.maxLatencyRatio) return 'ROLLBACK';
  return 'PROMOTE';
}
const limit = {minRequests: 1000, maxErrorDelta: 0.002, maxLatencyRatio: 1.2}; // 示例阈值
const stable = {requests: 19000, errors: 19, p99Ms: 300};
console.log(canaryGate(stable, {requests: 1000, errors: 6, p99Ms: 310, ledgerDiffs: 0}, limit)); // ROLLBACK`)}
<p>涉及资金的服务还要限制金额，不能只限制请求比例。5% 的请求可能包含最大的一笔提现。先只放入小额订单，并给金丝雀组设一个总金额上限。新旧版本也不能同时记账：影子版本只写独立结果集，由一条路径负责真实分录。</p>
${tryit(`<p>自己制造一次布局冲突，再让检查拦住它。</p>
${steps([
  '运行 <code>forge init layout-lab</code>。写 <code>FeeV1</code>，按顺序声明 <code>owner</code> 和 <code>totalGross</code>。',
  '写 <code>FeeV2</code>，在末尾追加 <code>feeBps</code>。再写 <code>FeeV2Bad</code>，把 <code>feeBps</code> 插在中间。',
  '用 <code>forge inspect</code> 导出三份布局，分别运行上面的脚本。',
  '把脚本放进 CI，确认错误版本让构建失败。'
])}
<p>预期结果：<code>FeeV2</code> 输出“保留 2 项，新增 1 项”，退出码为 0；<code>FeeV2Bad</code> 指出第 1 项改名，退出码为 1。</p>`)}
<h2>生产环境清单</h2>
${tbl(['检查项', '为什么', '怎么验证'], [
  ['构建产物绑定提交号、编译器版本和优化参数', '参数不同，字节码就不同', '在干净环境重新编译，比较字节码'],
  ['布局检查是合并的必要条件', '布局错误不会报错，只会读错数据', '提交一个故意插队的变量，CI 必须失败'],
  ['升级权限属于时间锁，提案权属于多签', '防止单把私钥直接升级', '读取代理管理员和时间锁角色，确认部署者没有权限'],
  ['等待期内有人独立解码提案', '排队的内容可能不是评审过的内容', '从链上读取 calldata，核对目标、函数和实现地址'],
  ['执行后核对实现地址和旧数据样本', '交易成功不等于升级正确', '运行 <code>cast implementation</code>，再抽查升级前记录的余额'],
  ['每次改表都通过“旧程序＋新表”测试', '滚动发布时两版并存', '用上一版程序对新表运行集成测试'],
  ['金丝雀有自动撤回条件和金额上限', '人工观察会犹豫，比例不等于风险', '注入错误，确认流量自动回到旧版']
])}`,
mistakes: [
  ['合约升级出错，切回旧实现就能恢复一切。', '切回旧实现只改变之后的执行。错误期间写入的数据和转出的资金仍在，需要单独处理。'],
  ['时间锁越长越安全。', '等待期只有在有人监控和复核时才有用。过长的延迟还会拖慢漏洞修复，所以暂停权限通常单独设置。'],
  ['源码已验证，说明合约安全。', '验证只证明公开源码与链上字节码对应。漏洞也可以是公开的。'],
  ['先改表、再发程序，中间停几秒没关系。', '滚动发布时旧程序仍在运行。删除或改名旧字段会让它立刻出错。'],
  ['5% 流量意味着最多影响 5% 的资金。', '请求比例不等于金额比例。要另设金额上限。']
],
recap: [
  '发布的核心是兼容：新代码读得懂旧数据，旧程序受得了新表。',
  '合约升级按布局检查、源码验证、多签提案、时间锁复核、读链核对的顺序进行。',
  '新的存储变量只能追加在末尾，或放进独立的命名空间。',
  '数据库按扩展、双写、回填、切换、收缩推进。删除旧字段之前都有退路。',
  '金丝雀与同时段的旧版比较，并用金额上限限制损失。'
],
quiz: [
  { q: '回退前端能否撤销一笔已确认的交易？', o: ['能，前端是交易的入口', '不能，回退只改变之后的交互', '能，只要在时间锁到期前回退', '能，只要合约使用代理'], a: 1, why: '已确认的交易已经改变链上状态。前端只是发起入口；时间锁只管尚未执行的操作；代理只影响之后的调用。' },
  { q: 'V1 按顺序声明 owner、totalGross。V2 怎样加入 feeBps 才兼容？', o: ['放在 owner 之前', '放在 owner 与 totalGross 之间', '用它替换 totalGross 的位置', '放在 totalGross 之后'], a: 3, why: '只有追加在末尾，旧变量才留在原来的槽位。前两种写法会让旧变量移位，第三种会把旧金额读成费率。' },
  { q: '什么时候可以给新字段加非空约束？', o: ['旧写入方全部下线，并且历史空值已核实补齐之后', '新字段刚创建时，趁表里还没有新数据，先把约束加上', '金丝雀开始接收流量时，新版本已经会写这个字段', '回填任务启动时'], a: 0, why: '约束会立即检查新写入。旧程序不认识新字段，只要它还在线，写入就会失败。其余三个时间点都仍有旧程序或空值。' },
  { q: '新版错误率 0.6%，同时段旧版 0.1%，允许差值 0.2 个百分点，样本数足够。应怎么做？', o: ['合计错误率不高，继续放大', '等到新版错误率超过 1% 再处理', '撤回新版流量并保留现场', '关闭旧版，减少变量'], a: 2, why: '差值 0.5 个百分点已超过上限。合计错误率被旧版的大流量稀释；临时提高阈值等于没有阈值；关闭旧版会失去退路。' }
],
terms: [
  ['存储布局', 'Storage layout', '编译器给每个状态变量分配的槽位和偏移。'],
  ['时间锁', 'Timelock', '强制操作先公开排队、到期后才能执行的合约。'],
  ['源码验证', 'Source verification', '重新编译公开源码，并与链上字节码比较的过程。'],
  ['扩展—收缩迁移', 'Expand–contract migration', '先增加新结构，两版并存，确认无人使用后再删除旧结构的迁移方法。'],
  ['双写', 'Dual write', '迁移期间程序同时写入新旧两种字段或存储。'],
  ['回填', 'Backfill', '按历史规则给旧数据补上新字段的值。'],
  ['金丝雀发布', 'Canary release', '先让小部分流量使用新版本，与旧版比较后再决定放大或撤回。']
]
});

CUR = 'm15-13';
enrich('m15-13', {
beginner: `<p><strong>指标（Metric）</strong>：随时间变化的数字，例如“每秒请求数”。</p>
<p><strong>SLI（服务水平指标）</strong>：衡量用户体验的一个比例。例如“拿到新鲜余额的请求占多少”。</p>
<p><strong>SLO（服务水平目标）</strong>：给这个比例定的目标。例如“30 天内至少 99.9%”。</p>
<p><strong>错误预算（Error budget）</strong>：目标允许的失败量。目标是 99.9%，预算就是 0.1%。</p>
<p><strong>Prometheus</strong>：一个开源监控系统。它定时抓取程序公开的指标，并按规则触发告警。</p>
<p><strong>恢复演练（Restore drill）</strong>：真的用备份恢复一次，并核对恢复出来的数据。</p>`,
one: '可观测性回答“用户现在看到的数据对不对、新不新”，恢复演练回答“数据丢了能不能找回来”。两个答案都要靠实测。',
analogy: `<p>监控像汽车仪表盘，备份像后备箱里的备胎。仪表盘告诉你胎压在下降，备胎让你能继续走。可是如果你从没取出过备胎，就不知道它有没有气。</p>
<p>类比的局限：换上备胎，车还是原来那辆车。数据库恢复后会少掉一段时间的数据，还要从链上和渠道记录里补回来。</p>`,
art: art('一图看懂：接口返回 200，余额仍可能是旧的', 660, 340, [
  S.text(330, 24, '同一时刻，每一层处理到哪个区块（示例）', { size: 13.5, b: 1, anchor: 'middle' }),
  S.box(15, 44, 120, 62, { k: 'info', t: '1000', s: '链头', mono: 1 }),
  S.box(185, 44, 120, 62, { k: 'ok', t: '998', s: '索引器', mono: 1 }),
  S.box(355, 44, 120, 62, { k: 'risk', t: '930', s: '缓存', mono: 1 }),
  S.box(525, 44, 120, 62, { k: 'risk', t: '930', s: '页面', mono: 1 }),
  S.arrow(137, 75, 183, 75), S.arrow(307, 75, 353, 75, { k: 'risk' }), S.arrow(477, 75, 523, 75),
  S.text(160, 126, '差 2 块', { size: 12, anchor: 'middle' }),
  S.text(330, 126, '差 68 块', { size: 12, b: 1, anchor: 'middle', k: 'risk' }),
  S.text(500, 126, '差 0 块', { size: 12, anchor: 'middle' }),
  S.box(15, 148, 300, 56, { k: 'idle', icon: 'check', t: 'HTTP 200', s: '只说明接口有回应' }),
  S.box(345, 148, 300, 56, { k: 'key', icon: 'eye', t: '数据高度', s: '说明内容有多旧' }),
  S.zone(15, 224, 630, 76, { t: '数据丢失时，从哪里找回' }),
  S.box(35, 250, 280, 40, { k: 'info', t: '链上事件 → 重新拉取' }),
  S.box(345, 250, 280, 40, { k: 'warn', t: '审批与地址归属 → 靠备份' }),
  S.text(330, 326, '监控内容是否正确，演练能否找回', { size: 13, anchor: 'middle' })
], [
  ['flow', '上排从左到右是数据的必经之路。相邻两层的差值直接指出哪一段落后。'],
  ['key', '把“数据高度”放进响应，监控才能分辨新鲜数据和旧数据。'],
  ['fail', '本例的问题在索引器与缓存之间。重启索引器没有用。'],
  ['risk', '链上数据丢了能重建。地址归属丢了，就不知道一笔充值属于谁。']
], '上排四个方框表示链头1000、索引器998、缓存930、页面930，最大落差在索引器和缓存之间；中间对比HTTP 200与数据高度；下方区分可从链上重拉的事件和必须依靠备份的审批与地址归属', 'm15-13'),
sections: `<h2>从用户体验定义 SLI 和 SLO</h2>
<p>先写一句用户能懂的话：“我打开页面，看到的余额是新的。”再把它变成比例：</p>
${code('TEXT', `
SLI = 成功且落后不超过 20 个区块的读请求 ÷ 全部有效读请求
SLO = 30 天内 SLI ≥ 99.9%          （20 块与 99.9% 都是示例）`)}
<p>分子必须包含“新鲜”这个条件。否则缓存停住时，SLI 仍然是 100%。分母要写清排除什么，例如只排除调用方参数错误，不能把超时排除掉。</p>
<h3>示例：错误预算还能用多久</h3>
${steps([
  '30 天共有 1,000,000 个有效请求。目标 99.9%，所以预算是 1,000,000 × 0.1% ＝ 1,000 个坏请求。',
  '缓存停住后，坏请求比例升到 2%。燃烧率 ＝ 2% ÷ 0.1% ＝ 20，即预算以 20 倍速度消耗。',
  '保持这个速度，整个预算可用 30 天 ÷ 20 ＝ 1.5 天，也就是 36 小时。',
  '1 小时消耗 20 ÷ 720 ≈ 2.8% 的预算。它超过了下文的 2% 告警线，应该叫醒值班人。'
])}
<p>Google SRE 手册给 99.9% 目标推荐了三档告警：1 小时窗口用 14.4 倍，消耗 2% 预算；6 小时窗口用 6 倍，消耗 5%；3 天窗口用 1 倍，消耗 10%。前两档呼叫值班人，第三档建工单${cite('Google SRE Workbook：Alerting on SLOs', 'https://sre.google/workbook/alerting-on-slos/')}。每一档再配一个短窗口，故障停止后告警就能尽快解除。</p>
<p>有些错误没有预算。账务差异、重复付款、未授权转账，出现一次就要处理。不要把它们放进 99.9% 里平均。</p>

<h2>用 Prometheus 采集指标和告警</h2>
${mm('从请求到处置的一条线', `
flowchart TB
  A["读接口"] --> M["指标接口"]
  B["索引器<br/>与对账任务"] --> M
  M --> P["Prometheus<br/>抓取并计算"]
  P --> Q{"满足告警规则？"}
  Q -->|"否"| K["保留趋势"]
  Q -->|"是"| L{"用户正在受影响？"}
  L -->|"是"| N["呼叫值班人<br/>附处置手册"]:::risk
  L -->|"否"| T["建工单"]
`, [
  ['flow', '程序只公开数字。抓取、计算和触发都在程序之外完成。'],
  ['key', '呼叫的条件是“用户正在受影响，并且人能做点什么”。其余问题建工单。'],
  ['fail', '任务崩溃后指标会消失。普通的大于小于规则遇到缺失数据不会触发，要另设缺失告警。'],
  ['limit', '指标说明“有多少”，不说明“是哪一单”。定位单笔要查日志。']
])}
${code('GO', `
package main

import (
	"log"
	"net/http"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

// 标签只放取值有限的维度；订单号、地址放日志，不放标签
var reads = promauto.NewCounterVec(prometheus.CounterOpts{
	Name: "read_requests_total", Help: "读请求数，按结果分类",
}, []string{"result"}) // fresh / stale / error

const maxLagBlocks = 20 // 示例：超过 20 块就算旧数据

func classify(head, served uint64, err error) string {
	if err != nil || served > head { // 高度倒挂说明口径不一致，按错误计
		return "error"
	}
	if head-served > maxLagBlocks {
		return "stale" // HTTP 200 也算坏请求
	}
	return "fresh"
}

func main() {
	for _, r := range []string{"fresh", "stale", "error"} {
		reads.WithLabelValues(r) // 预先创建，避免指标在第一次出错前不存在
	}
	http.HandleFunc("/balance", func(w http.ResponseWriter, _ *http.Request) {
		result := classify(1000, 930, nil) // 示例高度：差 70 块
		reads.WithLabelValues(result).Inc()
		w.Header().Set("X-Data-Block", "930") // 把数据高度告诉调用方
		w.Write([]byte(result + "\\n"))
	})
	http.Handle("/metrics", promhttp.Handler())
	log.Fatal(http.ListenAndServe("127.0.0.1:9108", nil))
}`)}
<p>计数器名称以 <code>_total</code> 结尾，时间单位用秒。每一种标签组合都是一条独立的时间序列，所以用户号、地址这类取值很多的内容不能做标签${cite('Prometheus：Metric and label naming', 'https://prometheus.io/docs/practices/naming/')}。</p>
${code('YAML', `
groups:
- name: read-slo
  rules:
  # 坏请求比例 = 1 − 新鲜且成功的请求 / 全部有效请求
  - record: job:read_bad:ratio_rate5m
    expr: 1 - sum by (job) (rate(read_requests_total{result="fresh"}[5m])) / sum by (job) (rate(read_requests_total[5m]))
  - record: job:read_bad:ratio_rate1h
    expr: 1 - sum by (job) (rate(read_requests_total{result="fresh"}[1h])) / sum by (job) (rate(read_requests_total[1h]))
  - alert: ReadBudgetFastBurn
    # SLO 99.9%：预算 0.001；14.4 倍燃烧，1 小时用掉 30 天预算的 2%
    expr: job:read_bad:ratio_rate1h > 14.4 * 0.001 and job:read_bad:ratio_rate5m > 14.4 * 0.001
    labels: {severity: page}
    annotations: {summary: "读接口预算快速消耗", runbook: "docs/runbooks/stale-read.md"}
- name: data-correctness
  rules:
  - alert: IndexerLagging
    expr: max by (chain) (chain_head_block) - max by (chain) (indexer_processed_block) > 20
    for: 5m
    labels: {severity: page}
  - alert: LedgerDifference
    expr: ledger_unresolved_diff_orders > 0
    for: 10m
    labels: {severity: page}
  - alert: BackupTooOld
    expr: time() - backup_last_success_timestamp_seconds > 26 * 3600
    labels: {severity: ticket}
  - alert: IndexerMetricMissing
    expr: absent(indexer_processed_block{chain="demo"})   # 指标消失不等于正常
    for: 5m
    labels: {severity: page}`)}
<p>告警规则也要测试。<code>promtool</code> 可以喂入假数据，再检查告警是否按预期触发${cite('Prometheus：Unit testing for rules', 'https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/')}：</p>
${code('YAML', `
rule_files: [rules.yml]
evaluation_interval: 1m
tests:
- interval: 1m
  input_series:
  - {series: 'read_requests_total{job="api",result="fresh"}', values: '0+980x120'}
  - {series: 'read_requests_total{job="api",result="stale"}', values: '0+20x120'}
  - {series: 'chain_head_block{chain="demo"}', values: '1000+1x120'}
  - {series: 'indexer_processed_block{chain="demo"}', values: '998+0x120'}
  alert_rule_test:
  - eval_time: 90m
    alertname: ReadBudgetFastBurn          # 坏请求 2%，燃烧 20 倍
    exp_alerts: [{exp_labels: {job: api, severity: page}, exp_annotations: {summary: "读接口预算快速消耗", runbook: "docs/runbooks/stale-read.md"}}]
  - eval_time: 20m
    alertname: IndexerLagging              # 差 22 块，但还没持续 5 分钟
    exp_alerts: []
  - eval_time: 30m
    alertname: IndexerLagging
    exp_alerts: [{exp_labels: {chain: demo, severity: page}}]`)}
<p>运行 <code>promtool check rules rules.yml</code> 和 <code>promtool test rules rules.test.yml</code>，两者都应输出 SUCCESS。流量很小时，一个坏请求就能让比例超标，这时要增加最低请求数条件。</p>

<h2>备份、恢复与演练</h2>
<p>先给数据分类。分类决定用什么方法找回。</p>
${compare('三类数据，三种找回方法', [
  { name: '可重建', tag: '从链上重放', kind: 'ok', points: ['区块、交易、事件日志', '余额汇总与报表', '前提：检查点可信，节点保留所需的历史'] },
  { name: '只能靠备份', tag: '丢了就没有', kind: 'risk', points: ['收款地址与用户的归属', '审批记录与费率版本', '链下账本分录'] },
  { name: '在别人那里', tag: '需要核对', kind: 'info', points: ['银行与支付渠道流水', '商户已收到的通知', '恢复后逐条查询，不重发付款'] }
], [
  ['key', '中间一列决定备份的频率。它丢失多少，业务就缺多少证据。'],
  ['risk', '恢复后的数据库不知道自己丢了什么。直接重跑付款任务，可能把已付的款再付一次。'],
  ['limit', '密钥不属于这三类。密钥有自己的备份与恢复流程，不能放进数据库备份。']
])}
<p>PostgreSQL 可以把基础备份和连续归档的预写日志（WAL）结合起来，恢复到两次备份之间的某个时刻。这叫时间点恢复${cite('PostgreSQL：Continuous Archiving and PITR', 'https://www.postgresql.org/docs/current/continuous-archiving.html')}。假设有人在 10:20 误删了数据，恢复目标就选 10:19：</p>
${code('TEXT', `
# 恢复库的 postgresql.conf（示例）。同时在数据目录创建空文件 recovery.signal
restore_command = 'cp /backup/wal/%f %p'
recovery_target_time = '2026-01-15 10:19:00+00'
recovery_target_action = 'pause'      # 到点后暂停，先检查，再决定是否提升为主库
archive_mode = off                    # 演练库不要写入生产的归档目录`)}
<p>恢复完成后，用业务查询验收。数据库能启动，只说明文件没有损坏：</p>
${code('SQL', `
-- 在隔离的恢复库执行；每条都应返回 0 行
SELECT id, SUM(amount) FROM journal GROUP BY id HAVING SUM(amount) <> 0;  -- 分录不平
SELECT s.id FROM settled s LEFT JOIN outbox o ON o.event = 'settle:' || s.id
 WHERE o.event IS NULL;                                                   -- 已结算却没有待发事件
SELECT d.address FROM deposit_seen d LEFT JOIN address_owner a USING (address)
 WHERE a.address IS NULL;                                                 -- 收到钱却不知道归谁`)}
<p>演练要记录两个实测值。实际丢失窗口 ＝ 故障时刻 − 恢复出的最后一笔提交时刻。实际恢复耗时 ＝ 业务可用时刻 − 故障时刻。再和目标 RPO、RTO 比较。计算例子见下方“进阶实践”和 <a href="#m30-8">M30.8 生产事故与恢复验收</a>。</p>
${tryit(`<p>让一条告警真的响一次。</p>
${steps([
  '从 Prometheus 官网下载发行包，里面包含 <code>promtool</code>。把上面两份 YAML 存进同一目录。',
  '运行 <code>promtool test rules rules.test.yml</code>，确认输出 SUCCESS。',
  '把测试里 stale 的 <code>20x120</code> 改成 <code>1x120</code>。坏请求比例降到约 0.1%。',
  '再次运行。测试应该失败，并指出预期的告警没有出现。'
])}
<p>预期结果：你能说出 14.4 × 0.1% ＝ 1.44% 这条线。2% 会触发，0.1% 不会触发。</p>`)}
<h2>生产环境清单</h2>
${tbl(['检查项', '为什么', '怎么验证'], [
  ['读接口返回数据高度', '没有它就分不清新旧', '停掉缓存刷新，坏请求比例应上升'],
  ['每条呼叫告警都链接处置手册', '值班人需要知道第一步做什么', '随机抽一条告警，让没写过它的人照做'],
  ['告警能送达真人', '规则正确不代表通知送得出去', '定期发送测试告警，记录确认时间'],
  ['关键指标有缺失告警', '任务崩溃后图表可能只是空白', '停掉导出进程，应触发缺失告警'],
  ['备份存放在独立账户，删除权限分开', '同一把钥匙能删主库和备份，备份就没有意义', '用生产应用的账号尝试删除备份，应被拒绝'],
  ['定期恢复到隔离环境', '备份任务成功不等于备份可用', '运行业务查询，记录实测 RPO 与 RTO'],
  ['演练库不能访问付款和通知接口', '恢复出的待发任务会再次执行', '检查网络规则，确认外部请求全部失败']
])}`,
mistakes: [
  ['HTTP 成功率 100%，说明服务健康。', '接口可以稳定地返回旧数据。SLI 要同时要求成功和新鲜。'],
  ['告警越多越安全。', '没有动作的告警会让人习惯忽略。只有用户受影响且需要人处理时才呼叫。'],
  ['没有告警就是没有问题。', '指标消失时，普通比较规则也不会触发。要单独监控指标缺失。'],
  ['备份任务每天显示成功，所以数据安全。', '只有恢复出来并通过业务核对，才能证明备份可用。'],
  ['链上数据都能重放，所以不需要备份。', '地址归属、审批和费率版本通常不在链上，丢失后无法从区块推断。']
],
recap: [
  'SLI 从用户体验出发，把“成功”和“新鲜”写进同一个比例。',
  '错误预算 ＝ 1 − SLO。燃烧率说明预算消耗得多快。',
  '账务差异和未授权转账没有错误预算，出现一次就处理。',
  '告警规则用 promtool 测试，关键指标另设缺失告警。',
  '数据分成可重建、只能靠备份、在外部系统三类，分别设计找回方法。',
  '恢复演练以业务查询和实测 RPO、RTO 为准。'
],
quiz: [
  { q: 'HTTP 成功率正常，能证明用户看到的余额正确吗？', o: ['能，返回成功表示服务端已经校验过数据', '能，只要延迟也正常，就说明数据是新的', '不能，还要核对数据高度和内容', '不能，必须先重启缓存'], a: 2, why: '状态码只描述请求过程。延迟正常说明返回得快，不说明内容新。重启是处置动作，不是证明方法。' },
  { q: 'SLO 是 99.9%，当前坏请求比例是 0.5%。燃烧率是多少？', o: ['5', '0.5', '50', '99.4'], a: 0, why: '预算是 0.1%。0.5% ÷ 0.1% ＝ 5。0.5 是没有除以预算的比例；50 多算了十倍；99.4 与燃烧率无关。' },
  { q: '索引器进程崩溃，indexer_processed_block 不再上报。哪条规则最直接地发现它？', o: ['落后块数 > 20，持续 5 分钟', '坏请求比例 > 1.44%，持续 1 小时', '备份时间超过 26 小时', '用 absent() 检查指标缺失'], a: 3, why: '序列消失后，落后块数的表达式没有结果，不会触发。坏请求比例可能稍后上升，但不直接。备份规则与它无关。' },
  { q: '数据库恢复到 10:14 的状态。10:14 之后的付款任务应怎样处理？', o: ['全部重新执行，因为恢复后的库里没有它们的付款记录', '按业务单号查询外部结果，再决定补记或重试', '全部标记为失败，通知用户重新发起付款', '删除这段时间的订单'], a: 1, why: '外部可能已经付款，恢复库却没有记录。直接重做会重复付款；标记失败或删除都会丢掉真实发生过的业务。' }
],
terms: [
  ['服务水平指标', 'SLI (Service Level Indicator)', '衡量服务质量的比例，通常是好事件除以有效事件。'],
  ['服务水平目标', 'SLO (Service Level Objective)', '在一段时间内 SLI 应达到的目标值。'],
  ['错误预算', 'Error budget', 'SLO 允许的失败量，等于 1 减去目标值。'],
  ['燃烧率', 'Burn rate', '当前错误比例除以预算比例，表示预算消耗的倍数。'],
  ['标签基数', 'Label cardinality', '一个指标的标签组合数量，过大会耗尽监控系统的资源。'],
  ['时间点恢复', 'PITR (Point-in-Time Recovery)', '用基础备份加预写日志恢复到指定时刻。'],
  ['恢复点目标', 'RPO (Recovery Point Objective)', '业务能接受的最大数据丢失时间窗口。'],
  ['恢复时间目标', 'RTO (Recovery Time Objective)', '业务能接受的最长恢复耗时。']
]
});

CUR = 'm15-14';
enrich('m15-14', {
beginner: `<p><strong>权限（Permission）</strong>：某个身份能做哪些动作。例如“能提交付款申请”。</p>
<p><strong>最小权限（Least privilege）</strong>：只给完成工作必需的权限。</p>
<p><strong>职责分离（Separation of duties）</strong>：把一件危险的事拆给不同的人，任何一人都不能单独完成。</p>
<p><strong>摘要（Digest）</strong>：把一段内容算成固定长度的“指纹”。内容改一个字，指纹就不同。</p>
<p><strong>EIP-712</strong>：以太坊的结构化签名标准。钱包可以把要签的字段逐项显示出来。</p>
<p><strong>多签（Multisig）</strong>：需要多把私钥共同批准才能执行的合约钱包。</p>`,
one: '保护资产靠三道相互独立的约束：不同的人分别提案、批准和执行；批准只对一份确定的内容有效；就算前两道失守，限额也能封住最大损失。',
analogy: `<p>公司开支票时，出纳填写，两位主管签字，银行再检查单日上限。主管签的是填好收款人和金额的支票。如果有人签了空白支票，后面的人想填什么就填什么。</p>
<p>类比的局限：银行有时可以止付支票。链上转账确认后没有止付，所以检查必须全部发生在执行之前。</p>`,
art: art('一图看懂：批准绑定的是内容，不是“同意”两个字', 660, 330, [
  S.box(15, 44, 135, 54, { k: 'info', icon: 'person', t: '提案人', s: '只能提案' }),
  S.box(15, 134, 135, 54, { k: 'info', icon: 'person', t: '批准人甲', s: '只能签名' }),
  S.box(15, 224, 135, 54, { k: 'info', icon: 'person', t: '批准人乙', s: '只能签名' }),
  S.box(215, 96, 170, 130, { k: 'key', t: '内容摘要', s: '网络 · 资产 · 金额\n收款方 · 版本 · 期限\n改一项，摘要就变' }),
  S.arrow(152, 71, 213, 116), S.arrow(152, 161, 213, 161), S.arrow(152, 251, 213, 206),
  S.box(460, 44, 185, 54, { k: 'info', icon: 'server', t: '执行服务', s: '不能改内容' }),
  S.box(460, 134, 185, 54, { k: 'warn', icon: 'shield', t: '限额', s: '单笔与单日上限' }),
  S.box(460, 224, 185, 54, { k: 'ok', icon: 'bank', t: '资产', s: '只付给已批准的收款方' }),
  S.arrow(387, 130, 458, 76), S.arrow(552, 100, 552, 132), S.arrow(552, 190, 552, 222),
  S.text(330, 312, '人员分离防单人作恶，摘要防内容调包，限额防前两者同时失效', { size: 13, anchor: 'middle', mw: 630 })
], [
  ['key', '中间的摘要把所有人连在一起。三个人看到的必须是同一份内容。'],
  ['flow', '提案先生成摘要，批准人对摘要签名，执行服务带着签名请求付款。'],
  ['risk', '批准人如果只看网页、不核对设备屏幕上的字段，就可能签下另一份内容。'],
  ['limit', '限额不能阻止盗窃，只能限制一次事故最多损失多少。']
], '左侧提案人和两名批准人都指向中间的内容摘要，摘要包含网络、资产、金额、收款方、版本和期限；右侧执行服务经过限额后才能动用资产', 'm15-14'),
sections: `<h2>把职责拆成互斥的角色</h2>
<p>美国 NIST 对职责分离的定义是：任何用户都不应拥有足以独自滥用系统的权限${cite('NIST CSRC：Separation of Duty', 'https://csrc.nist.gov/glossary/term/separation_of_duty')}。落地时，先写“谁不能做什么”，再写“谁能做什么”。</p>
${tbl(['角色', '能做', '不能做', '身份被盗后的最坏结果'], [
  ['提案人', '创建提案、生成新版本', '批准自己的提案、执行', '出现垃圾提案，需要清理'],
  ['批准人', '对确定的内容签名、拒绝', '修改内容、执行', '少一道防线，还差另一名批准人'],
  ['执行服务', '提交已获批准的内容', '批准、修改收款方', '只能执行已批准的提案，或拒绝执行'],
  ['暂停人', '停止新的付款', '转账、恢复付款', '服务被误停，资产不受损'],
  ['策略管理员', '通过时间锁修改限额与名单', '立即生效、批准付款', '恶意修改进入等待期，仍可取消']
])}
<p>表格最后一列最重要。如果某一行写着“全部资产被转走”，这个角色就还要继续拆。</p>

<h2>让批准绑定内容</h2>
<p>EIP-712 把结构化内容编码成 32 字节的摘要。编码里包含一个“域”：名称、版本、链 ID 和验证合约地址。所以同一份签名不能拿到另一条链或另一个合约去用${cite('EIP-712：Typed structured data hashing and signing', 'https://eips.ethereum.org/EIPS/eip-712')}。</p>
${code('TYPESCRIPT', `
import {hashTypedData} from 'viem';

const types = {Payout: [
  {name: 'proposalId', type: 'bytes32'}, {name: 'version', type: 'uint256'},
  {name: 'proposer', type: 'address'},   {name: 'token', type: 'address'},
  {name: 'to', type: 'address'},         {name: 'amount', type: 'uint256'},
  {name: 'deadline', type: 'uint256'},
]} as const;

// 域：同一份内容换一条链、换一个合约，摘要就不同
const domain = {name: 'ApprovedPayout', version: '1', chainId: 31337,
  verifyingContract: '0x1111111111111111111111111111111111111111'} as const;

const v1 = {proposalId: \`0x\${'0'.repeat(63)}a\`, version: 1n,
  proposer: '0x2222222222222222222222222222222222222222',
  token: '0x3333333333333333333333333333333333333333',
  to: '0x4444444444444444444444444444444444444444',
  amount: 60n, deadline: 2000000000n} as const;

const hash = (message: typeof v1) => hashTypedData({domain, types, primaryType: 'Payout', message});
const approved = hash(v1);
// 只改收款方，金额不变：摘要不同，旧批准自动失效
const changed = hash({...v1, to: '0x5555555555555555555555555555555555555555'} as unknown as typeof v1);
console.log(approved, approved === changed); // 0x… false`)}
<p>标准明确说明自己不包含重放保护。同一份签名能否用两次，由应用自己防止。下面的教学合约用提案号去重，并把职责分离、期限和限额放在同一个入口检查：</p>
${code('SOLIDITY', `
// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/// 教学合约，未经审计：两名批准人签同一份内容，执行人才能付款
contract ApprovedPayout is EIP712 {
    using SafeERC20 for IERC20;

    struct Payout {
        bytes32 proposalId; uint256 version; address proposer;
        address token; address to; uint256 amount; uint256 deadline;
    }
    bytes32 public constant PAYOUT_TYPEHASH = keccak256(
        "Payout(bytes32 proposalId,uint256 version,address proposer,address token,address to,uint256 amount,uint256 deadline)"
    );
    address public immutable executor;
    address public immutable token;
    uint256 public immutable dailyLimit;
    mapping(address => bool) public isApprover;
    mapping(bytes32 => bool) public executed;           // 按提案号去重：一个提案最多付一次
    mapping(uint256 => uint256) public spentOnDay;

    constructor(address executor_, address token_, uint256 limit_, address[] memory approvers)
        EIP712("ApprovedPayout", "1")
    {
        executor = executor_; token = token_; dailyLimit = limit_;
        for (uint256 i; i < approvers.length; ++i) {
            require(approvers[i] != executor_, "duty conflict"); // 执行人不能兼任批准人
            isApprover[approvers[i]] = true;
        }
    }

    function digest(Payout calldata p) public view returns (bytes32) {
        return _hashTypedDataV4(keccak256(abi.encode(
            PAYOUT_TYPEHASH, p.proposalId, p.version, p.proposer, p.token, p.to, p.amount, p.deadline
        )));
    }

    /// 签名按签名人地址升序传入，这样同一个人不能算两票
    function execute(Payout calldata p, bytes[] calldata sigs) external {
        require(msg.sender == executor, "not executor");
        require(block.timestamp <= p.deadline, "expired");
        require(p.token == token, "wrong token");
        require(!executed[p.proposalId], "already executed");
        require(sigs.length == 2, "need 2 approvals");
        bytes32 d = digest(p);
        address last;
        for (uint256 i; i < sigs.length; ++i) {
            address signer = ECDSA.recover(d, sigs[i]);
            require(signer > last && isApprover[signer] && signer != p.proposer, "bad approval");
            last = signer;
        }
        uint256 day = block.timestamp / 1 days;
        require(spentOnDay[day] + p.amount <= dailyLimit, "daily limit");
        executed[p.proposalId] = true;                  // 先改状态，再转账
        spentOnDay[day] += p.amount;
        IERC20(token).safeTransfer(p.to, p.amount);
    }
}`)}
${call('warn', '<p>这份合约未经审计，不能存放真实资产。它省略了暂停、批准人更换和撤回批准。它也只检查批准人与执行人、提案人不同，不能证明两个地址背后是两个人。</p>')}
<p>链下系统也能做到同样的绑定。让批准记录用外键引用“提案号＋版本＋摘要＋提案人”，数据库就会拒绝张冠李戴的批准：</p>
${code('SQL', `
CREATE TABLE proposal_version (
  proposal_id  TEXT   NOT NULL,
  version      BIGINT NOT NULL CHECK (version > 0),
  content_hash BYTEA  NOT NULL CHECK (octet_length(content_hash) = 32), -- EIP-712 摘要
  proposer     TEXT   NOT NULL,
  payload      JSONB  NOT NULL,          -- 供人阅读；执行前从它重算摘要并比对
  PRIMARY KEY (proposal_id, version),
  UNIQUE (proposal_id, version, content_hash, proposer)
);
CREATE TABLE approval (
  proposal_id  TEXT   NOT NULL,
  version      BIGINT NOT NULL,
  content_hash BYTEA  NOT NULL,
  proposer     TEXT   NOT NULL,
  approver     TEXT   NOT NULL,
  signature    BYTEA  NOT NULL,
  approved_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (proposal_id, version, approver),        -- 一人一票
  CHECK (approver <> proposer),                        -- 不能批准自己的提案
  FOREIGN KEY (proposal_id, version, content_hash, proposer)
    REFERENCES proposal_version (proposal_id, version, content_hash, proposer)
);`)}
<p>收款方改变时，新增一行版本 2，不修改版本 1。旧批准仍然指向版本 1，所以版本 2 从零开始收集批准。</p>
${mm('执行前的四道检查', `
flowchart TB
  A["收到执行请求"] --> B{"摘要与批准一致？"}
  B -->|"否"| R["拒绝并留痕"]:::risk
  B -->|"是"| C{"批准人数足够<br/>且互不重复？"}
  C -->|"否"| R
  C -->|"是"| D{"未过期<br/>且未执行过？"}
  D -->|"否"| R
  D -->|"是"| E{"在限额内？"}
  E -->|"否"| H["转人工复核"]
  E -->|"是"| F["先记录，再付款"]
`, [
  ['flow', '检查从内容开始，到限额结束。任何一步失败都不会产生付款。'],
  ['key', '摘要由执行方根据实际参数重新计算，不能直接相信请求里带来的摘要。'],
  ['fail', '付款超时后，先按提案号查询结果。直接重新提案会得到新的提案号，去重就失效了。'],
  ['risk', '超过限额时不要自动拆成多笔。拆单会让限额失去意义。']
])}

<h2>限额怎样设计</h2>
<p>限额回答一个问题：所有审批都被骗过时，最多损失多少？<strong>示例</strong>：日限额 1,000，按自然日清零。</p>
${steps([
  '攻击者在 23:59 转走 1,000。当天额度用完。',
  '00:01 额度清零，攻击者再转走 1,000。',
  '两分钟内损失 2,000，是限额的两倍。',
  '改用滚动 24 小时窗口。00:01 时，窗口内已用 1,000，剩余额度为 0，第二笔被拒绝。'
])}
<p>上面的教学合约用的是自然日，因为它只需要一个映射。它的真实最坏损失要按 2 倍限额估算。如果业务不能接受，就改用滚动窗口，或让额度随时间匀速恢复。</p>
<p>限额要叠加使用：单笔上限、单日上限、新收款地址的冷却期。热钱包余额本身也是一种限额，因为不在里面的钱拿不走。热钱包与冷钱包的分配见 <a href="#m08-9">M08.9 企业钱包系统设计</a>。</p>

<h2>密钥放在哪里：多签、HSM 与 MPC</h2>
${compare('三种方法保护的东西不同', [
  { name: '多签合约', tag: '规则在链上', kind: 'key', points: ['多把独立私钥，达到门限才执行', '门限和签名人公开可查', '换签名人不用换地址', '依赖合约，每条链要单独部署'] },
  { name: 'HSM', tag: '密钥在硬件里', kind: 'info', points: ['硬件安全模块保存私钥，设计上不让私钥明文导出', '适合自动化服务签名', '谁能调用它，谁就能要求签名', '必须在外面加策略检查'] },
  { name: 'MPC', tag: '密钥被分片', kind: 'ok', points: ['多方各持一份，共同算出签名', '过程中不还原完整私钥', '链上看起来是普通签名', '门限规则在链下，外界看不到'] }
], [
  ['key', '三者都不判断“这笔付款该不该付”。这个判断由提案、批准和限额完成。'],
  ['risk', 'HSM 保护私钥不被偷走，不保护它被合法调用者滥用。攻破业务服务器的人可以请求签名。'],
  ['limit', '多份分片如果由同一个人或同一个云账户管理，门限就只剩形式。']
])}
<p>三者可以组合。例如，多签的每个签名人各用一台硬件设备；自动化热钱包用 HSM 或 MPC，并设较低的余额上限。细节见 <a href="#m08-4">M08.4 多签钱包</a> 和 <a href="#m08-5">M08.5 MPC 与门限签名</a>。</p>
${tryit(`<p>亲手让一份批准失效。</p>
${steps([
  '新建目录，运行 <code>npm init -y</code> 和 <code>npm install viem</code>。',
  '把上面的 TypeScript 代码存成 <code>digest.mts</code>。Node.js 22.18 或更高版本可以直接运行 <code>node digest.mts</code>。',
  '记录第一个摘要。它应以 <code>0x130d91e5</code> 开头。',
  '分别只改 <code>amount</code>、<code>chainId</code> 和 <code>deadline</code>，每次重新运行。'
])}
<p>预期结果：每次改动都得到完全不同的摘要，所以旧签名都不能用于新内容。</p>`)}
<h2>生产环境清单</h2>
${tbl(['检查项', '为什么', '怎么验证'], [
  ['每个角色都写明被盗后的最坏结果', '看不出后果，就无法决定要不要拆分', '逐个角色演练“这个账号归攻击者所有”'],
  ['提案人不能批准自己的提案', '否则职责分离不存在', '用提案人身份提交批准，数据库和合约都应拒绝'],
  ['执行方重新计算摘要', '展示内容和执行内容可能不同', '保留旧摘要，只改收款方，执行应失败'],
  ['签名人在独立设备上核对字段', '网页可能被篡改', '用另一套工具计算摘要，与设备屏幕比较'],
  ['限额按最坏时间点计算', '自然日窗口在零点前后可用两倍', '在窗口边界两侧各发一笔，核对总额'],
  ['人员离岗时当天撤销权限', '遗留权限没有人看管', '定期导出链上与链下的角色名单，和在岗名单比对'],
  ['拒绝记录与通过记录同样保存', '连续的拒绝往往是攻击前兆', '制造一次拒绝，确认能查到原因、版本和操作人']
])}`,
mistakes: [
  ['用了多签就等于职责分离。', '如果多把私钥由一个人保管，或签名人不看内容，多签只是多点几次按钮。'],
  ['数据库里 approved = true 就可以付款。', '这个字段没有说明批准了什么。批准要绑定内容摘要、版本和期限。'],
  ['EIP-712 签名自带防重放。', '域能防止跨链和跨合约使用。同一合约内重复使用，要靠应用记录已执行的提案。'],
  ['私钥放进 HSM，资产就安全。', 'HSM 防止私钥被导出。攻击者只要能调用签名接口，就不需要私钥本身。'],
  ['日限额 1,000，最多一天损失 1,000。', '自然日窗口在零点前后几分钟内可能损失 2,000。']
],
recap: [
  '先问“这个身份被盗后最坏会怎样”，再决定怎样拆角色。',
  '批准绑定网络、资产、金额、收款方、版本和期限的摘要。',
  '执行方重新计算摘要，并检查人数、期限、是否已执行和限额。',
  'EIP-712 提供域隔离，不提供重放保护。',
  '限额决定最坏损失，要按窗口边界计算。',
  '多签、HSM、MPC 保护密钥，不替你判断付款是否合理。'
],
quiz: [
  { q: '两人批准后，操作员只改了收款方，金额不变。原批准还能用吗？', o: ['能，金额没有变化', '能，只要还没过期', '能，只要由同一执行服务提交', '不能，内容摘要已经不同'], a: 3, why: '收款方是摘要的一部分。金额相同、没有过期、执行者不变，都不能说明批准人同意了新的收款方。' },
  { q: '同一份 EIP-712 签名被第二次提交到同一个合约。靠什么拒绝？', o: ['EIP-712 自带的防重放', '合约记录的已执行提案号', '链 ID', '验证合约地址'], a: 1, why: 'EIP-712 明确不含重放保护。链 ID 和合约地址只能阻止跨链、跨合约使用，这里两者都没有变。' },
  { q: '日限额 1,000，按自然日清零。零点前后几分钟内最多能转走多少？', o: ['1,000', '1,500', '2,000', '没有上限'], a: 2, why: '零点前用完 1,000，零点后额度清零，又能转 1,000。自然日窗口仍有上限，只是边界处为两倍。' },
  { q: '签名私钥在 HSM 里，业务服务器被攻破。最直接的风险是什么？', o: ['攻击者以合法身份请求签名', '攻击者必然能导出私钥', '没有风险，私钥在硬件里', '链上历史交易会被修改'], a: 0, why: 'HSM 的目标是不让私钥离开硬件，但它会响应有权限的调用者。所以签名前还要有独立的策略检查。历史交易不受影响。' }
],
terms: [
  ['职责分离', 'Separation of duties', '把关键流程拆给不同角色，使任何一人都不能独自完成。'],
  ['最小权限', 'Least privilege', '每个身份只拥有完成工作所必需的权限。'],
  ['内容摘要', 'Content digest', '由规范化内容算出的固定长度指纹，内容改变则摘要改变。'],
  ['域分隔符', 'Domain separator', 'EIP-712 中标识应用、链和验证合约的哈希，用来隔离签名的使用范围。'],
  ['重放攻击', 'Replay attack', '把一份有效签名重复提交，或拿到别处使用。'],
  ['硬件安全模块', 'HSM (Hardware Security Module)', '在专用硬件里保存密钥并完成签名的设备。'],
  ['滚动窗口限额', 'Rolling-window limit', '按“过去一段时间内的累计金额”计算的限额，没有固定清零时刻。']
]
});

CUR = 'm30-8';
enrich('m30-8', {
beginner: `<p><strong>生产事故（Incident）</strong>：线上系统出现非计划的问题，影响了用户、资金或数据。</p>
<p><strong>分级（Severity）</strong>：按影响大小给事故定等级。等级决定叫醒谁、多久更新一次。</p>
<p><strong>止损（Mitigation）</strong>：先阻止损失扩大，例如停止写入。它不等于修好。</p>
<p><strong>事故指挥（Incident commander）</strong>：事故期间唯一负责分工和拍板的人。</p>
<p><strong>根因（Root cause）</strong>：让事故得以发生的条件，通常不止一个。</p>
<p><strong>无责复盘（Blameless postmortem）</strong>：事后分析系统和流程为什么允许错误发生，不追究个人。</p>`,
one: '事故处理要分开三个时刻：损失停止扩大、技术恢复、业务恢复。每个时刻都要有事先写好的判据和当场留下的证据。',
analogy: `<p>水管爆裂时，你先关总阀，再修水管，最后检查墙体和电路。关上总阀，水不再流，这是止损。水管修好，这是技术恢复。确认电路没有进水，才能恢复供电，这是业务恢复。</p>
<p>类比的局限：漏水看得见。账务错误可能很安静，所以要主动逐单核对，不能等人投诉。</p>`,
art: art('一图看懂：一次事故里有五个不同的时刻', 660, 310, [
  S.box(10, 50, 108, 66, { k: 'idle', t: '10:14', s: '最后可恢复点', mono: 1 }),
  S.box(143, 50, 108, 66, { k: 'risk', t: '10:20', s: '故障开始', mono: 1 }),
  S.box(276, 50, 108, 66, { k: 'warn', t: '10:26', s: '停止写入', mono: 1 }),
  S.box(409, 50, 108, 66, { k: 'info', t: '10:28', s: '数据库可读', mono: 1 }),
  S.box(542, 50, 108, 66, { k: 'key', t: '10:47', s: '业务恢复', mono: 1 }),
  S.arrow(120, 83, 141, 83), S.arrow(253, 83, 274, 83), S.arrow(386, 83, 407, 83), S.arrow(519, 83, 540, 83),
  S.text(330, 28, '五个时刻（示例，间距不按比例）', { size: 13, b: 1, anchor: 'middle' }),
  S.arrow(64, 146, 197, 146, { k: 'risk', both: 1 }),
  S.text(130, 170, '可能丢失 6 分钟', { size: 12, anchor: 'middle' }),
  S.arrow(203, 146, 330, 146, { k: 'warn', both: 1 }),
  S.text(266, 170, '止损 6 分钟', { size: 12, anchor: 'middle' }),
  S.arrow(203, 206, 463, 206, { k: 'info', both: 1 }),
  S.text(333, 230, '技术恢复 8 分钟', { size: 12, anchor: 'middle' }),
  S.arrow(203, 254, 596, 254, { k: 'key', both: 1 }),
  S.text(400, 278, '业务恢复 27 分钟', { size: 12.5, b: 1, anchor: 'middle' })
], [
  ['key', '对外承诺的恢复耗时应量到 10:47。数据库在 10:28 可读，用户还不能正常使用。'],
  ['flow', '第一段向左量，得到丢失窗口。其余三段都从故障开始向右量。'],
  ['fail', '从告警时间开始计时，会把发现得晚这件事藏起来。'],
  ['limit', '时间线只说明先后，不说明原因。原因要靠复现和证据。']
], '时间线上五个时刻依次是10:14最后可恢复点、10:20故障开始、10:26停止写入、10:28数据库可读、10:47业务恢复；下方标出可能丢失6分钟、止损6分钟、技术恢复8分钟和业务恢复27分钟', 'm30-8'),
sections: `<h2>先分级，再分工</h2>
<p>分级不需要知道原因，只看影响。拿不准时，先按更高一级处理，核实后再下调。</p>
${mm('按影响分级（示例标准）', `
flowchart TB
  A["发现异常"] --> B{"资产可能受损<br/>或已被盗？"}
  B -->|"是"| S1["SEV1<br/>立即止损"]:::risk
  B -->|"否"| C{"账务可能出错<br/>或核心流程不可用？"}
  C -->|"是"| S2["SEV2<br/>立即处理"]
  C -->|"否"| D{"有用户受影响？"}
  D -->|"是"| S3["SEV3<br/>当班处理"]
  D -->|"否"| T["建工单"]
`, [
  ['flow', '三个问题按损失大小排列。回答第一个“是”就停止，不用继续往下问。'],
  ['key', '账务可能出错时，即使接口全部正常，也属于 SEV2。'],
  ['fail', '等查清根因再定级，会错过止损时机。'],
  ['limit', '等级名称和标准由各团队自己约定。写进手册、所有人一致，比名称重要。']
])}
<p>Google SRE 书中的事故管理把工作分成指挥、操作、沟通和规划四种职责，并要求事故期间只有操作组能修改系统${cite('Google SRE：Managing Incidents', 'https://sre.google/sre-book/managing-incidents/')}。小团队可以一人兼任，但要当场说出“现在由谁指挥”。</p>
${tbl(['职责', '要做', '不要做'], [
  ['指挥', '定级、分工、决定何时止损和恢复', '自己埋头查日志'],
  ['操作', '执行变更，每一步先说明再动手', '未经指挥同意同时改多处'],
  ['沟通', '按约定间隔更新影响、可用功能和下次更新时间', '猜测原因或承诺恢复时间'],
  ['规划与记录', '维护时间线，记下临时改动，跟踪待办', '事后凭记忆补写']
])}

<h2>时间线怎样记，影响怎样算</h2>
<p>时间线是复盘的骨架。每条记录写两个时间：事情发生的时间，和记下来的时间。两者相差很大，说明这条是补记，可信度要打折。</p>
${code('SQL', `
CREATE TABLE incident (
  id           TEXT PRIMARY KEY,
  severity     TEXT NOT NULL CHECK (severity IN ('SEV1','SEV2','SEV3')),
  commander    TEXT NOT NULL,             -- 同一时刻只有一名指挥
  impact_start TIMESTAMPTZ NOT NULL       -- 影响开始，不是告警时间
);
CREATE TABLE incident_event (             -- 只追加；写错了就补一条更正
  incident_id TEXT NOT NULL REFERENCES incident(id),
  seq         BIGINT GENERATED ALWAYS AS IDENTITY,
  occurred_at TIMESTAMPTZ NOT NULL,       -- 事情发生的时间
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  kind        TEXT NOT NULL CHECK (kind IN ('fact','decision','action','mitigated','recovered')),
  note        TEXT NOT NULL,
  evidence    TEXT NOT NULL,              -- 交易哈希、查询编号或截图路径
  PRIMARY KEY (incident_id, seq)
);
CREATE TABLE recovery_item (              -- 每个受影响对象一行，不能只记总数
  incident_id TEXT NOT NULL REFERENCES incident(id),
  order_id    TEXT NOT NULL,
  result      TEXT NOT NULL CHECK (result IN ('matched','repaired','undecided')),
  frozen      BOOLEAN NOT NULL,           -- 未决订单必须冻结
  evidence    TEXT,
  PRIMARY KEY (incident_id, order_id),
  CHECK (result = 'undecided' OR evidence IS NOT NULL),
  CHECK (result <> 'undecided' OR frozen)
);`)}
<p>最后两个 <code>CHECK</code> 把规则写进了表里：已经有结论的订单必须带证据，没有结论的订单必须冻结。</p>
<h3>示例：受影响的有多少单</h3>
${steps([
  '平时每分钟产生 12 单。最后可恢复点是 10:14，故障开始于 10:20，停止写入在 10:26。',
  '10:14 到 10:20 的订单已经提交，但恢复库里没有：6 × 12 ＝ 72 单。它们是要找回的对象。',
  '用链上事件和渠道流水逐单核对：60 单能直接匹配，9 单依据回单补记，3 单证据不足。',
  '60 ＋ 9 ＋ 3 ＝ 72，全部有分类。3 单继续冻结，其余 69 单可以恢复。',
  '10:20 到 10:26 收到的 72 单要另列一张清单，因为它们可能只写了一半，不能和“丢失”混在一起。'
])}
<p>分母必须先写出来。“已修复 69 单”没有意义，“72 单中 69 单有结论”才能判断进度。</p>

<h2>用判据宣布恢复</h2>
<p>止损、技术恢复和业务恢复各有判据。判据要在事故之前写好，因为事故中的人会倾向于早点宣布结束。</p>
${layers('三个层次的恢复判据', [
  { name: '止损', sub: '损失不再扩大', chips: ['受影响的写入已停止', '没有新增错误订单', '现场与日志已保留'], kind: 'risk' },
  { name: '技术恢复', sub: '系统能运行', chips: ['恢复点已核对', '历史缺口为零', '各层高度对齐'] },
  { name: '业务恢复', sub: '用户能放心使用', chips: ['每个对象都有分类', '未决对象已冻结', '小流量样本逐笔相符'], kind: 'key' }
], [
  ['flow', '从上到下推进。上一层不成立时，不能宣布下一层。'],
  ['key', '允许带着未决项恢复，条件是它们已被逐个列出并冻结。'],
  ['fail', '最常见的错误是数据库一可读就开放全部写入。积压任务会同时涌出，重复付款也会在这时发生。'],
  ['limit', '判据只能覆盖预先想到的问题。开放后仍要继续观察。']
], ['保留现场后', '核对数据后'])}
${code('JAVASCRIPT', `
// 恢复判据：每一项都要有实测值；缺数据按不通过处理
const rules = [
  ['恢复点已核对',   m => m.checkpointVerified === true],
  ['历史缺口为零',   m => m.missingBlocks === 0],
  ['受影响对象全部分类', m => m.matched + m.repaired + m.undecided === m.affected],
  ['未决对象全部冻结', m => m.undecidedFrozen === m.undecided],
  ['积压已回到平时水平', m => m.oldestPendingSec <= 60],     // 示例阈值
  ['新样本逐笔相符', m => m.canaryOrders >= 20 && m.canaryDiffs === 0],
];
export const failed = m => rules.filter(([, ok]) => !ok(m)).map(([name]) => name);

const at1047 = {checkpointVerified: true, missingBlocks: 0, affected: 72, matched: 60, repaired: 9,
  undecided: 3, undecidedFrozen: 3, oldestPendingSec: 35, canaryOrders: 20, canaryDiffs: 0};
console.log(failed(at1047));                               // []：可以开放，3 单继续冻结
console.log(failed({...at1047, undecidedFrozen: 2}));      // [ '未决对象全部冻结' ]
console.log(failed({...at1047, oldestPendingSec: undefined})); // [ '积压已回到平时水平' ]`)}
<p>第三个输出很重要。没有测到的指标按“不通过”处理。把缺失当成零，会让最关键的问题悄悄放行。</p>
<p>开放时分批进行：先开放查询，再开放小额订单，最后开放全部写入。每一批都重新运行判据。出现新差异就退回上一批。</p>

<h2>无责复盘怎样写</h2>
<p>Google SRE 书把复盘定义为一份书面记录，内容包括事故、影响、处置措施、根因和防止再发的后续动作。它要求假定每个参与者都出于善意，把精力放在修系统和流程上${cite('Google SRE：Postmortem Culture', 'https://sre.google/sre-book/postmortem-culture/')}。</p>
${compare('同一件事，两种写法', [
  { name: '追责写法', tag: '学不到东西', kind: 'risk', points: ['“小王误删了主库”', '“以后要更小心”', '结果：下次没有人愿意说实话'] },
  { name: '无责写法', tag: '能改系统', kind: 'ok', points: ['“生产与演练终端的外观相同，删除命令不需要第二人确认”', '“删除前显示环境名，并要求双人确认”', '结果：换任何人都不容易再犯'] }
], [
  ['key', '检验方法：把人名换成另一个人，这句话还成立吗？成立，才是系统原因。'],
  ['limit', '无责不等于没有责任人。每个改进项都要有负责人和关闭条件。'],
  ['risk', '涉及恶意行为或违法时，走单独的调查流程，不放进技术复盘。']
])}
<p>下面是一份可以直接复制的模板，内容沿用上面的虚构示例：</p>
${code('MARKDOWN', `
# 复盘：恢复点落后导致 72 单缺失（模拟演练）
状态：评审中    等级：SEV2    指挥：角色 A    记录：角色 B

## 摘要
10:20 起主库写入时成时败，部分订单只写了一半。备份只到 10:14。10:26 停止写入，10:47 业务恢复。
72 单需要找回：60 单匹配，9 单补记，3 单冻结待查。

## 影响
- 用户：10:20–10:26 部分下单出错；10:26–10:47 无法创建订单
- 数据：72 单缺失；故障期间收到的 72 单可能不完整，单独核对
- 资金：已核实损失 0；3 单尚未得出结论
- 尚不清楚：渠道次日文件是否还有新差异

## 时间线（UTC）
| 发生时间 | 类型 | 内容 | 证据 |
| 10:14 | 事实 | 备份中最后一笔提交 | 恢复日志 R-1 |
| 10:20 | 事实 | 主库写入开始出错 | 指标截图 M-1 |
| 10:23 | 事实 | 告警送达值班人 | 告警编号 P-1 |
| 10:26 | 决定 | 停止全部写入 | 变更编号 C-1 |
| 10:28 | 事实 | 恢复库可读 | 查询 Q-1 |
| 10:47 | 决定 | 判据全部通过，开放写入 | 判据输出 G-1 |

## 原因分析
- 触发条件：主库磁盘写满
- 促成条件：日志归档已停止，没有“归档延迟”告警
- 为什么没有更早发现：备份任务的成功状态只代表命令退出码
- 为什么影响扩大：停止写入需要手工修改三处配置

## 做得好的 / 靠运气的
- 好：未决订单当场冻结，没有重复付款
- 运气：故障发生在低峰，高峰期的订单量会更大

## 改进项（每项都能判定是否完成）
| 编号 | 改动 | 负责人 | 关闭条件 |
| A-1 | 归档延迟告警 | 角色 C | 停掉归档后，告警在 5 分钟内送达 |
| A-2 | 一条命令停止写入 | 角色 D | 演练中一人能独立完成 |
| A-3 | 恢复后自动运行判据 | 角色 B | 故意留一单未冻结，脚本返回失败 |

## 剩余风险
订单 O-17、O-32、O-58 仍在冻结。负责人：角色 E。`)}
<p>“靠运气的”这一栏容易被省略，却很有价值。它列出了下次可能变成事故的条件。</p>
${tryit(`<p>用纸面演练检验判据，不需要真实系统。</p>
${steps([
  '把上面的 <code>gate.mjs</code> 存到本地，运行 <code>node gate.mjs</code>，核对三行输出。',
  '把 <code>matched</code> 改成 59，不改其他值。脚本应报告“受影响对象全部分类”未通过。',
  '选本篇的一份公开复盘，只看事实部分，按模板写出时间线。',
  '写一个改进项，再写出能让它“判定为未完成”的情况。写不出来，说明关闭条件还太模糊。'
])}
<p>预期结果：你得到一条时间线，和至少一个别人能独立判定的改进项。</p>`)}
<h2>生产环境清单</h2>
${tbl(['检查项', '为什么', '怎么验证'], [
  ['分级标准写进手册', '事故中没有时间讨论定义', '给两个人同一个场景，比较他们的定级'],
  ['值班人有权先止损再汇报', '等待审批会让损失扩大', '演练中不通知负责人，检查能否停止写入'],
  ['停止写入有独立开关', '发布系统本身也可能故障', '在发布系统不可用时执行一次'],
  ['沟通渠道有备用方案', '聊天工具可能与服务同时故障', '关闭主渠道，确认团队能在备用渠道集合'],
  ['恢复判据能自动运行', '人在压力下会漏项', '删除一项指标，判据必须返回失败'],
  ['恢复后分批开放', '积压任务会同时涌出', '回放积压队列，确认重复投递不产生新付款'],
  ['改进项有关闭条件并被复查', '写完不做，事故会再次发生', '抽查已关闭的改进项，重新运行它的验证方法']
])}`,
mistakes: [
  ['数据库能访问，就可以宣布恢复。', '这只是技术恢复的一部分。业务恢复还要求逐单分类、冻结未决项，并验证新样本。'],
  ['先查清原因，再决定是否止损。', '止损只需要知道影响在扩大。原因可以在止损之后查，前提是保留现场。'],
  ['恢复耗时从收到告警开始算。', '用户从故障开始就受影响。从告警算起，会掩盖发现太晚的问题。'],
  ['无责复盘就是没有人负责。', '无责是不惩罚说出事实的人。改进项仍要有负责人和关闭条件。'],
  ['根因只有一个。', '事故通常由触发条件和多个促成条件共同造成。只修触发条件，换个触发方式还会再发生。']
],
recap: [
  '分级只看影响。账务可能出错时，即使服务可用也要升级处理。',
  '区分五个时刻：最后可恢复点、故障开始、止损、技术恢复、业务恢复。',
  '先写出受影响对象的分母，再逐个分类。未决对象必须冻结。',
  '判据在事故前写好，缺少实测值按不通过处理。',
  '复盘写事实、影响、促成条件和可判定的改进项，不写个人过错。'
],
quiz: [
  { q: '数据库恢复可读，能否宣布全部订单已恢复？', o: ['能，可读说明数据完整，缺的记录会让查询报错', '能，只要恢复后一段时间内没有新告警', '不能，要先核对缺口、业务证据和未决订单', '不能，必须等根因完全查清'], a: 2, why: '可读只说明读取路径可用。没有告警可能是没有监控到缺口。根因可以在业务恢复后继续调查，它不是逐单核对的替代品。' },
  { q: '最后可恢复提交是 10:14，故障 10:20，数据库 10:28 可读，业务 10:47 恢复。实际丢失窗口与业务恢复耗时是多少？', o: ['6 分钟与 27 分钟', '8 分钟与 27 分钟', '6 分钟与 8 分钟', '14 分钟与 33 分钟'], a: 0, why: '丢失窗口 ＝ 10:20 − 10:14 ＝ 6 分钟。业务恢复 ＝ 10:47 − 10:20 ＝ 27 分钟。8 分钟是技术恢复耗时；14 和 33 是从 10:14 起算的错误结果。' },
  { q: '接口全部正常，但对账发现同一批订单可能重复入账。按本篇示例标准应怎样定级？', o: ['不算事故，接口正常说明用户没有受影响', '至少 SEV2，立即处理', 'SEV3，当班处理', '等找到原因、确认真的重复后再定级'], a: 1, why: '账务可能出错，就满足 SEV2 的条件。如果进一步发现资产可能受损，再升为 SEV1。接口状态和原因都不是定级的前提。' },
  { q: '哪个改进项写得合格？', o: ['大家操作归档时更加小心，避免再次误停', '优化备份系统，提升整体可靠性', '尽快完善监控', '停掉归档后，告警在 5 分钟内送达'], a: 3, why: '只有最后一项能让别人动手验证，并得出“是”或“否”。其余三项没有判定方法，也就无法关闭。' }
],
terms: [
  ['事故等级', 'Severity (SEV)', '按影响大小划分的级别，决定响应方式。'],
  ['止损', 'Mitigation', '在修复之前先阻止影响扩大的措施。'],
  ['事故指挥', 'Incident commander', '事故期间负责定级、分工和决策的唯一负责人。'],
  ['恢复判据', 'Recovery criteria', '宣布恢复前必须全部满足的、可测量的条件。'],
  ['未决项', 'Unresolved item', '证据不足、尚无结论的对象，必须单独列出并冻结。'],
  ['促成条件', 'Contributing factor', '不直接触发事故，但让事故发生或扩大的条件。'],
  ['无责复盘', 'Blameless postmortem', '聚焦系统与流程原因、不追究个人的事后分析。']
]
});

CUR = 'm16-6';
enrich('m16-6', {
beginner: `<p><strong>任务书（Project brief）</strong>：一份文件，写清要做什么、不做什么、怎样算完成。</p>
<p><strong>验收条件（Acceptance criteria）</strong>：一组能回答“是”或“否”的检查。全部为“是”才算完成。</p>
<p><strong>固定样本（Fixture）</strong>：提前写好的输入数据。每次测试都用同一份。</p>
<p><strong>期望值（Expected value）</strong>：按业务规则手算的正确答案，不能由被测程序生成。</p>
<p><strong>幂等（Idempotent）</strong>：同一个请求执行多次，效果和执行一次相同。</p>
<p><strong>最小单位（Minor unit）</strong>：金额用整数表示的最小刻度，例如把 1.00 记成 100。</p>`,
one: '一份好的任务书，能让没参加过讨论的人用同样的输入，独立判断“通过”或“不通过”。',
analogy: `<p>任务书像一道考试题的标准答案和评分说明。题目写清已知条件，答案事先算好，评分说明写清每一步怎样得分。换一位阅卷老师，结果应该相同。</p>
<p>类比的局限：考试只有一次输入。软件要面对重复、乱序和失败的输入，所以验收必须包含异常场景。</p>`,
art: art('一图看懂：期望和实测要走两条独立的路', 660, 320, [
  S.box(15, 122, 125, 64, { k: 'info', icon: 'file', t: '固定样本', s: '同一份输入' }),
  S.box(200, 44, 165, 64, { k: 'key', icon: 'scale', t: '业务规则手算', s: '得到期望值' }),
  S.box(200, 200, 165, 64, { k: 'info', icon: 'code', t: '被测程序', s: '得到实测值' }),
  S.route([[77, 120], [77, 76], [198, 76]]),
  S.route([[77, 188], [77, 232], [198, 232]]),
  S.box(425, 122, 115, 64, { k: 'warn', t: '逐键比对', s: '不只看总数' }),
  S.route([[367, 76], [482, 76], [482, 120]], { k: 'key' }),
  S.route([[367, 232], [482, 232], [482, 188]]),
  S.box(575, 60, 75, 52, { k: 'ok', t: '通过' }),
  S.box(575, 196, 75, 52, { k: 'risk', t: '差异\n清单' }),
  S.arrow(542, 140, 573, 104, { k: 'ok' }),
  S.arrow(542, 168, 573, 206, { k: 'risk' }),
  S.text(330, 300, '两条路共用一段代码，同一个错误就会出现在两边，比对永远通过', { size: 13, anchor: 'middle', mw: 630 })
], [
  ['key', '上面那条路不能调用被测程序。期望值来自规则和手算。'],
  ['flow', '同一份输入分成两路，在“逐键比对”处会合。'],
  ['fail', '只比较总数时，一笔多 5、另一笔少 5 会被判为通过。'],
  ['limit', '比对只能发现样本覆盖到的错误。所以样本要包含异常场景。']
], '固定样本分成两路：上路按业务规则手算得到期望值，下路经被测程序得到实测值；两路在逐键比对处会合，输出通过或差异清单', 'm16-6'),
sections: `<h2>怎样选题</h2>
<p>先看题目能不能被验收，再看它有不有趣。下面四个问题都回答“是”，题目就可以开始写任务书。毕业项目的交付物清单见 <a href="#m16-1">M16.1 毕业项目说明</a>。</p>
${mm('选题的四个检查', `
flowchart TB
  A["候选题目"] --> B{"能一句话说清<br/>谁遇到什么问题？"}
  B -->|"否"| X["改写题目"]
  B -->|"是"| C{"能准备固定输入<br/>并手算结果？"}
  C -->|"否"| Y["缩小范围"]
  C -->|"是"| D{"有会出错的<br/>真实场景？"}
  D -->|"否"| Z["补充异常场景"]
  D -->|"是"| E{"不用真实资金<br/>也能验收？"}
  E -->|"否"| Y
  E -->|"是"| F["写任务书"]
`, [
  ['flow', '四个问题依次检查价值、可验证性、难度和安全。'],
  ['key', '第二个问题最关键。算不出期望值，就无法判断程序对不对。'],
  ['fail', '“做一个 DEX”过不了第二关。“给定两个池的快照，算出拆单净输出”能过。'],
  ['risk', '需要真实资金才能演示的题目，要改成模拟数据或测试网。']
])}
${tbl(['原始想法', '问题', '缩小后的题目'], [
  ['做一个钱包', '范围没有边界', '多链资产看板：一条链超时时，旧余额标为过期，不显示为零'],
  ['做一个稳定币支付平台', '包含发行、合规、清算多个系统', '商户收款：两次付款合并成一次结算，重复事件不重复入账'],
  ['做一个会赚钱的交易 Agent', '收益无法验收', 'Agent 助手：批准后内容改变，执行必须被拒绝']
])}

<h2>把需求写成可判定的条件</h2>
<p>可判定的意思是：两个人各自检查，会得到同一个答案。每条验收条件写四部分：给定什么状态，做什么动作，得到什么结果，用什么证据证明。</p>
${compare('同一个需求的两种写法', [
  { name: '无法判定', tag: '要靠感觉', kind: 'risk', points: ['“系统应正确处理重复通知”', '“性能要好”', '“数据要准确”'] },
  { name: '可以判定', tag: '是或否', kind: 'ok', points: ['“同一事件投递 2 次，分录仍为 3 条，待发事件仍为 1 条”', '“固定 1,000 个事件，处理完成后积压为 0，丢失为 0”', '“按订单号比对，差异清单为空”'] }
], [
  ['key', '看到“正确、良好、合理、及时”这类词，就追问：用哪个数字判断？'],
  ['flow', '改写顺序：找出名词，确定唯一键；找出动词，确定输入；最后写期望值。'],
  ['fail', '只写成功场景的任务书，会让最难的部分留到联调时才发现。'],
  ['limit', '可判定不等于有价值。条件通过之后，仍要确认用户的问题真的解决了。']
])}
<h3>示例：从一句话到一条测试</h3>
<p>需求是“重复通知不能多记账”。应收 100，固定费用 2。</p>
${steps([
  '确定唯一键：一条付款事件由“区块哈希＋日志序号”标识，样本中写作 <code>x:0</code> 和 <code>y:0</code>。',
  '准备输入：<code>x:0</code> 到账 60，<code>y:0</code> 到账 40，<code>y:0</code> 再投递一次。',
  '手算期望：去重后收款 60 ＋ 40 ＝ 100。资产 ＋100，商户应付 −98，费用 −2，合计为 0。',
  '计算错误实现的结果：不去重得到 60 ＋ 40 ＋ 40 ＝ 140，与应收不符，订单会卡住。',
  '写成条件：重复投递后，三条分录逐条等于期望，差异清单为空。'
])}
${code('JAVASCRIPT', `
// node --test accept.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';

// 输入：同一订单收到 60 和 40，第二条事件重复投递一次
const events = [{key: 'x:0', order: 'A', units: 60}, {key: 'y:0', order: 'A', units: 40},
                {key: 'y:0', order: 'A', units: 40}];
// 期望：按任务书手算，不调用被测函数
const expected = {'A/asset': 100, 'A/payable': -98, 'A/fee': -2};

function settle(list, {dedupe = true} = {}) {              // 被测实现（最小示例）
  const used = dedupe ? new Map(list.map(e => [e.key, e])).values() : list;
  let paid = 0;
  for (const e of used) paid += e.units;
  if (paid !== 100) return {};                             // 应收 100，不符就不结算
  return {'A/asset': paid, 'A/payable': 2 - paid, 'A/fee': -2};
}
function diff(want, got) {                                 // 取键的并集：漏的、多的都要报
  return [...new Set([...Object.keys(want), ...Object.keys(got)])]
    .filter(k => want[k] !== got[k]).map(k => [k, want[k], got[k]]);
}

test('AC-2 重复投递只结算一次', () => assert.deepEqual(diff(expected, settle(events)), []));
test('AC-2 能抓住去掉去重的错误实现', () =>
  assert.equal(diff(expected, settle(events, {dedupe: false})).length, 3));
test('AC-4 总和为零但分配错误，仍要报差异', () =>
  assert.equal(diff(expected, {'A/asset': 100, 'A/payable': -97, 'A/fee': -3}).length, 2));`)}
<p>第二个测试检查“测试本身有没有用”。它故意换上错误实现，确认比对能报出差异。第三个测试说明为什么不能只看合计：97 ＋ 3 和 98 ＋ 2 都等于 100。</p>

<h2>评分维度：先过门槛，再算分</h2>
<p>权重沿用 <a href="#m16-1">M16.1</a> 的示例标准。本篇补充两件事：每个维度看什么证据，以及哪些问题会直接判为不通过。</p>
${tbl(['维度', '权重', '看什么证据', '没有证据时'], [
  ['功能', '25%', '每条验收条件的运行输出', '该条件按未实现计'],
  ['安全', '30%', '威胁模型的每一行对应一个测试编号', '该防护按不存在计'],
  ['工程质量', '20%', '在干净环境按 README 复现，CI 记录', '按无法复现计'],
  ['文档', '15%', '任务书、接口说明、已知限制与代码一致', '以代码的实际行为为准'],
  ['运维', '10%', '一次故障演练的记录', '按未演练计']
])}
<p><strong>门槛（一票否决）：</strong>资金类验收条件有任何一条失败；仓库里出现真实密钥；期望值由被测程序生成。</p>
<p><strong>示例计算：</strong>某项目功能 4、安全 3、工程 4、文档 3、运维 2，满分 5。</p>
${steps([
  '加权得分 ＝ 4×0.25 ＋ 3×0.30 ＋ 4×0.20 ＋ 3×0.15 ＋ 2×0.10 ＝ 1.00 ＋ 0.90 ＋ 0.80 ＋ 0.45 ＋ 0.20 ＝ 3.35。',
  '检查门槛。如果“重复事件只结算一次”这一条失败，结论是不通过，3.35 分只作参考。',
  '修复后重新运行全部条件，不能只补跑失败的一条，因为修复可能破坏别的功能。'
])}
<p>门槛要和分数分开。否则漂亮的界面可以用加分盖住重复付款。</p>

<h2>一份完整的示例任务书</h2>
<p>下面以“商户支付”为例。你可以复制结构，替换内容。所有数据都是虚构的。</p>
${code('MARKDOWN', `
# 任务书：稳定币商户收款（离线版）  版本 1

## 1. 问题与用户
商户用稳定币收款时，客户可能分几次付清，通知也可能重复。
商户需要知道：这一单收了多少，应结多少，凭什么这样算。

## 2. 范围
做：创建订单、接收付款事件、匹配金额、结算记账、投递通知、逐单对账
不做：真实资金、私钥管理、法币兑换、多资产订单、退款打款

## 3. 约定
- 金额：整数最小单位；禁止浮点数
- 订单唯一键：merchant_id + request_id
- 付款唯一键：chain_id + block_hash + log_index
- 资产标识：chain_id + 代币合约地址；不能只用代币符号
- 费用：每次结算固定 2；商户应结 = 应收 - 2
- 分录符号：借方为正，贷方为负；每单合计为 0

## 4. 状态
open → partial → matched → settled
partial 或 matched → excess（累计超过应收，转人工复核）
matched 只表示金额相符；确认条件满足后才能 settled
分支切换会让未结算订单的累计金额减少；已结算订单不删分录，转差异调查

## 5. 接口
POST /orders              新建返回 201；同键同内容返回 200；同键不同内容返回 409
POST /payment-events      首次返回 201；重复返回 200；同键不同内容返回 409
GET  /orders/{id}         返回状态、累计金额、应结金额、版本、最近观察高度
GET  /reconciliation      返回逐单差异；没有差异时返回空数组

## 6. 固定样本（fixtures/）
F-1 订单 A 应收 100；事件 x:0 = 60，y:0 = 40
F-2 在 F-1 之后重复投递 y:0
F-3 在 F-1 之后收到 y:1 = 20
F-4 事件 y:0 的重发金额变成 41
F-5 结算前，区块 y 被没有付款的区块 z 替换
F-6 同名但合约地址不同的代币到账 100

## 7. 验收条件
| 编号 | 给定与动作 | 期望结果 | 证据 |
| AC-1 | 输入 F-1 并满足确认条件 | settled；分录 +100 / -98 / -2 | 分录导出 |
| AC-2 | 输入 F-2 | 分录仍为 3 条，待发事件仍为 1 条 | 前后导出比对 |
| AC-3 | 结算前输入 F-3 | 累计 120，状态 excess，没有分录 | 订单与复核单 |
| AC-4 | 把分录改成 +100 / -97 / -3 | 对账报出 2 处差异 | 差异清单 |
| AC-5 | 输入 F-4 | 返回 409，累计仍为 100 | 响应与订单 |
| AC-6 | 输入 F-5 | 累计回到 60，状态 partial | 前后状态 |
| AC-7 | 输入 F-6 | 订单 A 累计仍为 0 | 订单与未归属清单 |
| AC-8 | 两个连接同时结算 | 一次成功，一次返回原结果 | 并发测试输出 |
| AC-9 | 写待发事件时强制失败 | 分录与结算记录都不存在；重试成功 | 故障注入输出 |
门槛条件：AC-2、AC-4、AC-8、AC-9 任一失败，整体不通过

## 8. 交付物
README.md      一条命令运行全部验收；列出工具版本
fixtures/      F-1 到 F-6 的原始输入
expected/      手算的期望值，附计算过程；不得由程序生成
src/ tests/    实现与测试；测试名称包含 AC 编号
docs/          数据模型、威胁模型、故障演练记录、已知限制

## 9. 完成顺序（只写依赖，不写日期）
约定与样本 → 期望值 → 数据表与唯一约束 → AC-1 → AC-2 至 AC-7 → AC-8、AC-9 → 干净环境复现

## 10. 假设与未决问题
- 假设：同一付款只属于一张订单；由样本直接给出归属
- 假设：确认条件由参数传入，本项目不实现共识判断
- 未决：订单过期后到账怎样处理？当前做法：保留到账证据，转人工复核`)}
<p>写完后做一次交叉检查。第 3 节的每条约定，至少要被一条验收条件用到。第 2 节“不做”的内容，不能出现在验收条件里。相关实现思路见 <a href="#m14-9">M29.2 稳定币商户收款与结算</a> 和 <a href="#m15-11">M30.4 测试设计与业务验收</a>。</p>
${tryit(`<p>给表格里的任意一个题目写一条验收条件，再让测试去抓错误实现。</p>
${steps([
  '把上面的代码存成 <code>accept.test.mjs</code>，运行 <code>node --test accept.test.mjs</code>，确认 3 项通过。',
  '把 <code>expected</code> 里的 −98 改成 −97。至少一项应该失败，说明期望值真的在起作用。',
  '改回原值。仿照 AC-3 加一条事件 <code>y:1 ＝ 20</code>，断言结果没有任何分录。',
  '把你写的条件交给另一个人，只给输入，让对方手算结果。答案不同，就继续修改条件。'
])}
<p>预期结果：你得到一条别人能独立判定的条件，以及一个会被它抓住的错误实现。</p>`)}
<h2>生产环境清单</h2>
${tbl(['检查项', '为什么', '怎么验证'], [
  ['每条需求都有验收编号', '没有编号的需求无法追踪', '从需求找测试，再从测试找需求，两边都不能有孤儿'],
  ['期望值独立得出', '共用代码会把同一个错误复制到两边', '检查 expected 目录的来源说明，手算抽查一条'],
  ['每个资金条件都有错误实现对照', '从不失败的测试没有价值', '去掉去重或约束，确认对应测试失败'],
  ['一条命令在干净环境复现', '作者的电脑里有隐藏依赖', '在新容器中按 README 执行，记录版本与退出码'],
  ['同一输入运行两次结果相同', '残留状态和随机数会掩盖问题', '连续运行两次，比较导出文件'],
  ['“不做”和“未决”写进 README', '读者会把没写的内容当成已实现', '让没参与的人复述范围，核对有没有误解'],
  ['仓库不含真实密钥和个人数据', '公开后无法收回', '扫描全部提交历史，不能只扫当前文件']
])}`,
mistakes: [
  ['功能越多，项目越好。', '没有验收证据的功能不能加分，还会增加出错的地方。先让一条主线和它的异常场景全部通过。'],
  ['测试全部通过，说明结果正确。', '如果期望值由同一段代码生成，测试只证明程序和自己一致。'],
  ['总金额相等，就可以验收。', '归属错误会互相抵消。必须按订单和账户逐键比对。'],
  ['任务书写完就不能改。', '可以改，但要升版本，并写明哪些条件受影响、需要重新验收。'],
  ['总分高就能通过。', '资金类门槛条件失败时，总分再高也不通过。']
],
recap: [
  '选题先看能否准备固定输入、手算结果并覆盖异常场景。',
  '验收条件写清给定、动作、期望和证据，让两个人得到同一结论。',
  '期望值与实测值走两条独立的路，再逐键比对。',
  '用错误实现检验测试，确认它真的会失败。',
  '评分先看门槛，再看加权得分。',
  '任务书写明范围、不做的内容、假设和未决问题。'
],
quiz: [
  { q: '哪份材料可以独立判断测试结果是否正确？', o: ['被测函数上一次的输出，两次一致就算正确', '依据业务规则手算的样本与逐项差异', '测试覆盖率报告，覆盖率达到 100%', '界面截图'], a: 1, why: '被测函数的旧输出可能带着同一个错误。覆盖率只说明代码执行过。截图不能证明每一笔的归属和金额。' },
  { q: '哪一条是可判定的验收条件？', o: ['系统应合理处理重复通知，不影响正常使用', '重复通知的处理要尽量快，不能让用户久等', '重复通知不应造成严重问题', '同一事件投递 2 次，分录仍为 3 条'], a: 3, why: '只有最后一条给出了输入和期望数字。“合理、尽量、严重”在不同人眼中标准不同。' },
  { q: '项目加权得分 4.6，但“两个连接同时结算”产生了两组分录。结论是什么？', o: ['不通过，资金类门槛条件失败', '通过，4.6 分已经足够高，可以抵消单项失败', '通过，但在文档里注明这是已知问题', '去掉这条测试后通过'], a: 0, why: '重复结算会直接造成资金差错，属于一票否决。得分和说明都不能抵消它，删除测试只是隐藏问题。' },
  { q: '期望 A＝60、B＝40，实测 A＝65、B＝35。怎样的检查能发现错误？', o: ['比较总额，两边都是 100', '比较订单数量，两边都是 2 张', '按订单号逐条比较金额', '检查程序退出码是否为 0'], a: 2, why: '总额都是 100，订单都是 2 张，程序也能正常退出。只有逐键比较能看到 A 多 5、B 少 5。' }
],
terms: [
  ['任务书', 'Project brief', '说明问题、范围、规则、验收条件和交付物的文件。'],
  ['验收条件', 'Acceptance criteria', '用来判定需求是否完成的一组可检查陈述。'],
  ['固定样本', 'Fixture', '内容固定、可重复使用的测试输入。'],
  ['逐键比对', 'Key-by-key comparison', '按唯一键连接期望与实测，逐条比较并列出缺失、多余和不同。'],
  ['错误实现对照', 'Mutation check', '故意引入错误，确认测试能够失败的检查方法。'],
  ['门槛条件', 'Gate', '不参与加权、失败即整体不通过的条件。']
]
});
})();
