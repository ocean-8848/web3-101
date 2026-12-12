/* ---------- M08 子文章：动手 可运行 Demo 托管钱包（examples/m08-custody-wallet） ---------- */
(() => {
const GH = 'https://github.com/ocean-8848/web3-101/tree/main/examples/m08-custody-wallet';
CUR = 'm03-70';
addCh({ id: 'm03-70', nav: '动手：托管钱包 Demo', title: 'M08.13 动手：可运行 Demo——托管钱包（TypeScript + viem）', desc: '本地跑通托管钱包：HD 地址、提币状态机、风控、nonce 与加速', html: `
<h1>M08.13 动手：可运行 Demo——托管钱包（TypeScript + viem）</h1>
${meta(['在本地 anvil 链上跑通托管钱包 Demo，并读懂每一行输出。', '读懂 5 个核心文件：HD 派生、风控策略、提币状态机、nonce 管理器、EIP-1559 费用。', '用单元测试和端到端脚本验证自己的改动，并说出 Demo 和生产系统的差距。'], '<a href="#m03-9">M08.10 实战·设计</a>、<a href="#m03-50">M08.11 实战·实现</a>', ['hdpath', 'nonce', 'eip1559'])}
${beginner(`<p><strong>anvil</strong>：Foundry 工具包里的本地以太坊链。启动后立刻有 10 个各持 10000 ETH 的测试账户，chain id 是 31337。链上的钱没有价值，可以随便试。</p>
<p><strong>viem</strong>：TypeScript 的以太坊库。本 Demo 用它派生地址、签名交易、调用 JSON-RPC。</p>
<p><strong>tsx</strong>：直接运行 TypeScript 文件的工具，不需要先编译成 JavaScript。</p>
<p><strong>单元测试（Unit Test）</strong>：只测一小段纯逻辑的测试，不连网络、不连链。本 Demo 用 Node.js 自带的 <code>node:test</code>。</p>
<p><strong>端到端测试（End-to-End Test，e2e）</strong>：把整个流程连起来，对着一条真实运行的链从头跑到尾。</p>
<p><strong>交易池（Mempool）</strong>：节点里“已收到、还没打包”的交易队列。交易卡在这里，就叫卡单。</p>`)}

<h2>1. 一句话理解</h2>
${one('这个 Demo 把 <a href="#m03-9">M08.10</a> 设计的托管钱包缩小成约 400 行 TypeScript：从助记词派生充值地址，提币经过风控、nonce 分配、EIP-1559 定价、签名、广播和确认，卡单时用同一 nonce 加价替换。它在你电脑上的 anvil 链上跑完整个流程。')}
${call('analogy', `<p>把它想成<strong>飞行模拟器</strong>。驾驶舱的仪表、检查单和操作顺序都和真飞机一样：起飞前检查（风控）、申请跑道编号（nonce）、按天气定油量（费用）、起飞（广播）、落地确认（回执）。你可以故意制造故障（关掉自动出块、删掉交易），练习处理流程。</p>
<p>类比的局限：模拟器里没有乘客，也没有真实的钱。真实系统还要多人审批、独立签名域、数据库持久化和对账，这些在 <a href="#m03-50">M08.11</a> 里，本 Demo 故意省略（见第 10 节）。</p>`)}
${art('一图看懂：Demo 保留提币主干，其余部分简化或省略', 660, 340, [
  S.zone(10, 20, 400, 230, { t: 'Demo 实现（src/）', k: 'ok' }),
  S.box(30, 50, 360, 54, { k: 'key', mono: 1, t: 'withdrawal.ts', s: '状态机 · 幂等 · 加速替换' }),
  S.box(30, 122, 170, 50, { k: 'tint', mono: 1, t: 'policy.ts', s: '限额 · 白名单' }),
  S.box(220, 122, 170, 50, { k: 'tint', mono: 1, t: 'nonce.ts', s: '本地分配 · 卡单检测' }),
  S.box(30, 186, 170, 50, { k: 'tint', mono: 1, t: 'fees.ts', s: 'EIP-1559 费用' }),
  S.box(220, 186, 170, 50, { k: 'tint', mono: 1, t: 'hd.ts', s: '充值地址派生' }),
  S.zone(430, 20, 220, 140, { t: '简化替代', k: 'warn' }),
  S.box(444, 50, 192, 46, { k: 'warn', icon: 'key', t: '进程内私钥', s: '替代 MPC / HSM 签名域' }),
  S.box(444, 104, 192, 46, { k: 'warn', icon: 'db', t: '内存 Map', s: '替代 PostgreSQL' }),
  S.box(430, 180, 220, 70, { k: 'idle', dash: 1, t: '省略', s: '人工审批 · 充值扫描\n归集 · 对账 · ERC-20' }),
  S.arrow(210, 252, 210, 278),
  S.box(80, 280, 260, 40, { k: 'info', icon: 'block', t: 'anvil 本地链', s: 'chain id 31337' }),
  S.text(500, 300, '先读 withdrawal.ts\n其余 4 个是它的零件', { size: 12, anchor: 'middle', dim: 1 })
], [
  ['key', '提币服务 withdrawal.ts 是主干：它按顺序调用风控、nonce、费用和签名，并记录状态变化。'],
  ['flow', '只有签名和广播会碰链；hd.ts、policy.ts、nonce.ts、fees.ts 都是纯逻辑，可以离线测试。'],
  ['risk', '黄色两块是故意的简化：私钥在进程内、数据在内存里。真实资金绝不能这样做。'],
  ['limit', '灰色虚线框里的功能本 Demo 没有实现，设计见 M08.10，代码思路见 M08.11。']
], 'Demo 的五个源文件以提币服务为中心，私钥和存储用简化方案替代，审批、扫描、归集和对账被省略，整个流程跑在本地 anvil 链上', 'm03-70')}
<p>代码在 GitHub：<a href="${GH}" target="_blank" rel="noopener noreferrer">examples/m08-custody-wallet</a>。克隆仓库后，所有命令都在这个目录里执行。</p>

<h2>2. Demo 做了什么：和设计篇一一对应</h2>
<p>设计篇 <a href="#m03-9">M08.10</a> 定义了需求、状态机和数据表；实现篇 <a href="#m03-50">M08.11</a> 用 Go 给出了生产级的关键代码。本 Demo 不重复它们，只把其中<strong>能在一台电脑上验证</strong>的部分写成可运行代码。</p>
${tbl(['Demo 文件', '实现的内容', '对应的设计'], [
  ['<code>src/hd.ts</code>', '从 BIP-39 助记词按 <code>m/44′/60′/0′/0/i</code> 派生充值地址；同一用户永远同一地址', 'M08.10 第 2 节“功能：地址”；原理见 <a href="#m03-2">M08.2</a>'],
  ['<code>src/policy.ts</code>', '单笔限额、每日限额（按 UTC 日期）、地址白名单', 'M08.10 状态机的 RISK 步骤；M08.11 第 8.4 节签名域限额'],
  ['<code>src/withdrawal.ts</code>', '提币状态机；requestId 幂等；先保存签好的交易再广播；加速时记下同一 nonce 的所有哈希', 'M08.10 第 4 节状态机，<code>withdrawal</code> / <code>chain_tx</code> 表'],
  ['<code>src/nonce.ts</code>', '本地分配 nonce、归还与空洞、链上重新同步、卡单检测', '<a href="#m03-6">M08.6 Nonce 管理</a>；M08.11 第 8.3 节'],
  ['<code>src/fees.ts</code>', 'EIP-1559：建议费用、成交单价、最大手续费、加速时上调', '<a href="#m03-7">M08.7 Gas 策略</a>'],
  ['<code>src/config.ts</code>', '读取环境变量；anvil 公开钥匙只允许在 chain id 31337 上使用', 'M08.11 第 11 节安全清单'],
  ['<code>src/chain.ts</code>', '用 viem 实现链接口：读 baseFee、签名、广播、查回执', 'M08.11 第 8.1 节链适配器（只做 ETH）'],
  ['<code>scripts/e2e.ts</code>', '派生地址、模拟充值、6 笔提币（正常、重复、超限、非白名单、卡单、丢单）', 'M08.11 第 9 节测试策略']
])}
<p>Demo 的状态机比设计篇少了审批、签名中、人工处理三个状态，但保留了最重要的规则：<strong>签名之后不能回退</strong>。</p>
${mm('Demo 的提币状态机', `
stateDiagram-v2
  state "已接单" as requested
  state "风控通过" as risk_checked
  state "已签名" as signed
  state "已广播" as broadcast
  state "已确认" as confirmed
  state "失败" as failed
  [*] --> requested
  requested --> risk_checked: 白名单 单笔 每日限额都通过
  requested --> failed: 风控拒绝 不占 nonce
  risk_checked --> signed: 分配 nonce 定价 签名
  risk_checked --> failed: 签名失败 归还 nonce 和额度
  signed --> broadcast: 广播成功
  broadcast --> broadcast: 同 nonce 加价替换
  broadcast --> confirmed: 任一哈希回执 success
  broadcast --> failed: 回执 reverted
  confirmed --> [*]
  failed --> [*]
`, [
  ['flow', '正常路径是 requested → risk_checked → signed → broadcast → confirmed。e2e 里 w-001 就走这条路。'],
  ['key', 'signed 只有一条出路：broadcast。广播失败时停在 signed，下次用同一份签好的交易重播，不重新签名。'],
  ['fail', 'broadcast → broadcast 是加速：nonce 不变、费用更高、多一个哈希。确认时检查所有哈希，哪个上链都算。'],
  ['limit', 'Demo 没有 PENDING_APPROVAL 和 MANUAL 状态；生产系统在这两处接入人工审批和人工处理。']
])}

<h2>3. 代码结构</h2>
${art('代码结构：只有 chain.ts 连网络，其余都是纯逻辑', 660, 350, [
  S.zone(10, 20, 500, 300, { t: '一个 Node.js 进程', k: 'info' }),
  S.box(26, 44, 200, 44, { k: 'tint', mono: 1, t: 'scripts/e2e.ts', s: '编排 6 笔提币' }),
  S.box(270, 44, 200, 44, { k: 'warn', mono: 1, t: 'config.ts', s: '选钥匙 · 31337 检查' }),
  S.arrow(228, 66, 268, 66),
  S.box(26, 124, 200, 64, { k: 'key', mono: 1, t: 'WithdrawalService', s: 'withdrawal.ts' }),
  S.arrow(126, 90, 126, 122),
  S.box(270, 104, 200, 36, { k: 'tint', mono: 1, t: 'policy.ts' }),
  S.box(270, 150, 200, 36, { k: 'tint', mono: 1, t: 'nonce.ts' }),
  S.box(270, 196, 200, 36, { k: 'tint', mono: 1, t: 'fees.ts' }),
  S.arrow(228, 140, 268, 122), S.arrow(228, 156, 268, 168), S.arrow(228, 172, 268, 212),
  S.box(270, 250, 200, 40, { k: 'tint', mono: 1, t: 'hd.ts', s: 'e2e 和 config 调用' }),
  S.box(26, 240, 200, 40, { k: 'ok', mono: 1, t: 'chain.ts', s: 'viem 实现 ChainPort' }),
  S.arrow(126, 190, 126, 238, { label: 'ChainPort' }),
  S.box(530, 140, 120, 64, { k: 'idle', icon: 'block', t: 'anvil', s: 'JSON-RPC' }),
  S.route([[126, 282], [126, 304], [590, 304], [590, 206]], { k: 'ok' }),
  S.text(330, 342, '单元测试用内存假链替换 chain.ts，所以不需要 anvil', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', 'e2e.ts 先用 config.ts 选出热钱包，再组装 WithdrawalService；服务通过 ChainPort 接口签名和广播。'],
  ['key', 'WithdrawalService 不直接依赖 viem，只依赖 ChainPort 接口。这和 M08.11 的 chain.Adapter 是同一个思路。'],
  ['fail', '连不上 anvil 时，只有 chain.ts 的调用会失败；e2e 脚本在第一步就提示你先启动 anvil。'],
  ['limit', '一个进程、一个热钱包地址。生产系统是多个服务、多个热钱包地址并行。']
], '代码结构图：e2e 脚本调用 config 和提币服务，提币服务依赖 policy、nonce、fees 和 ChainPort 接口，只有 chain.ts 通过 JSON-RPC 连接 anvil', 'm03-70')}
${code('TEXT', `
m08-custody-wallet/
├── package.json / package-lock.json   依赖版本固定（viem 2.58.13、tsx 4.23.15）
├── .env.example                       测试网用的环境变量模板
├── src/
│   ├── hd.ts          HD 派生充值地址
│   ├── policy.ts      风控策略与每日限额
│   ├── fees.ts        EIP-1559 费用计算
│   ├── nonce.ts       nonce 管理器
│   ├── withdrawal.ts  提币状态机与服务
│   ├── chain.ts       viem 链接口
│   └── config.ts      环境变量与钥匙安全检查
├── scripts/e2e.ts     端到端演示
└── test/*.test.ts     25 个单元测试，离线运行
`)}

<h2>4. 在本地运行</h2>
<p>准备：Node.js 20 或更高版本；Foundry 的 <code>anvil</code>（安装方法见 <a href="#m02-4">M02.4 开发工具链</a>）。</p>
${steps([
  '安装依赖并运行单元测试。这一步不需要 anvil。',
  '在终端 1 启动 anvil。它会打印 10 个测试账户和私钥，然后等待请求。',
  '在终端 2 运行 e2e 脚本。脚本最后一行是 <code>E2E OK</code> 就表示全部通过。'
])}
${code('BASH', `
git clone https://github.com/ocean-8848/web3-101.git
cd web3-101/examples/m08-custody-wallet
npm ci          # 按 package-lock.json 安装固定版本
npm test        # 25 个单元测试，离线
npm run typecheck   # 可选：tsc 类型检查

# 终端 1
anvil

# 终端 2
npm run e2e
`)}
${code('BASH', `
# 8545 端口被占用时：换端口，并用 RPC_URL 告诉脚本
anvil --port 8555
RPC_URL=http://127.0.0.1:8555 npm run e2e
`)}
<p>下面是一次真实运行的输出（新启动的 anvil；哈希每次不同）：</p>
${code('TEXT', `
== 链 31337（本地 anvil）  RPC http://127.0.0.1:59450
热钱包 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266  余额 10000 ETH
冷钱包（白名单）0x70997970C51812dc3A010C7d01b50e0d17dc79C8

== 1. 为用户派生充值地址
用户 1  m/44'/60'/0'/0/11  0x71bE63f3384f5fb98995898A86B02Fb2426c5788
用户 2  m/44'/60'/0'/0/12  0xFABB0ac9d68B0B445fB7357272Ff202C5651694a
模拟充值 1 ETH → 用户 1，充值地址余额 1 ETH

== 2. 提币：正常、重复提交、超单笔限额、非白名单
w-001 0.5 → 冷钱包：confirmed  nonce 0  maxFee 4 gwei  tip 2 gwei
   区块 2  baseFee 0.875175 gwei  成交单价 2.875175 gwei  gasUsed 21000  手续费 0.000060378675 ETH
w-001 再次提交：同一条记录 true，链上交易数 1
w-002 5 → 冷钱包：failed（超过单笔限额）
w-003 0.1 → 陌生地址：failed（地址不在白名单: 0xFABB0ac9d68B0B445fB7357272Ff202C5651694a）

== 3. 卡单：关闭自动出块，交易停在交易池里
w-004 0.8 已广播 nonce 1  0x98b37309d8c4a4baa82e65e575befc01ac792462202185fdf79d76ae60a5690d
卡单检测：nonce 1 超时未上链 → 同 nonce 加速
加速后 maxFee 4.50042 gwei  tip 2.4 gwei  新哈希 0x0bd2fa4c8524dc0029c94c4afe2e1ee3249c73812af7b069e9be8b4f7776882f
w-004：confirmed，上链的是替换交易，原交易没有回执：true

== 4. 每日限额：已用 1.3，再提 0.9 会超过 2
w-005 0.9：failed（超过每日限额）

== 5. 丢单：交易被节点从交易池删除（anvil_dropTransaction）
w-006 0.7 nonce 2 已被丢弃；查回执：null
w-006 重发后：confirmed  0x7a033716c5232c17331824a8e909b346af6e3676137db6e08ceeab64fb5998db

== 汇总
w-001  confirmed nonce 0   尝试 1  requested → risk_checked → signed → broadcast → confirmed
w-002  failed    nonce -   尝试 0  requested → failed
w-003  failed    nonce -   尝试 0  requested → failed
w-004  confirmed nonce 1   尝试 2  requested → risk_checked → signed → broadcast → broadcast → confirmed
w-005  failed    nonce -   尝试 0  requested → failed
w-006  confirmed nonce 2   尝试 2  requested → risk_checked → signed → broadcast → broadcast → confirmed
今日已用额度 2 ETH / 2 ETH
E2E OK
`)}
${call('info', `<p>看汇总表时注意三件事：① 被风控拒绝的 w-002、w-003、w-005 没有 nonce，所以 nonce 0、1、2 连续，没有空洞。② w-004 和 w-006 各有 2 次尝试，但 nonce 只用了一个。③ 今日额度正好用满 2 ETH：0.5 + 0.8 + 0.7。</p>`)}

<h2>5. 可选：连测试网（Sepolia）</h2>
${call('warn', `<p>只用<strong>测试网专用、余额很小</strong>的钱包。不要把主网钱包的助记词或私钥写进 <code>.env</code>。<code>.env</code> 已被 <code>.gitignore</code> 忽略，提交前用 <code>git status</code> 再确认一次。</p>`)}
${steps([
  '从 Sepolia 水龙头领一点测试 ETH（0.01 ETH 就够）。',
  '复制模板：<code>cp .env.example .env</code>，填写 <code>RPC_URL</code>，以及 <code>MNEMONIC</code> 或 <code>PRIVATE_KEY</code>。',
  '导出变量并运行 e2e。确认要等真实出块，整个脚本约 1–3 分钟。'
])}
${code('BASH', `
cp .env.example .env      # 编辑 .env：RPC_URL、MNEMONIC 或 PRIVATE_KEY
set -a; . ./.env; set +a  # 把 .env 里的变量导出到当前 shell
npm run e2e
`)}
<p>测试网上脚本有三点不同：</p>
<ul>
<li>金额缩小 10000 倍。日志里的“0.5”实际是 0.00005 ETH，整个流程不到 0.001 ETH 加手续费。</li>
<li>你不能控制测试网出块，所以脚本跳过“卡单”和“丢单”两段，只走正常路径。</li>
<li>chain id 不是 31337 时，<code>config.ts</code> 拒绝运行三种情况：没填钥匙、填了 anvil 助记词、填了 anvil 私钥。第 6.8 节讲这段检查。</li>
</ul>

<h2>6. 逐个文件读代码</h2>
<p>下面的代码片段直接复制自仓库文件，没有改写。建议在编辑器里打开同一个文件对照着读。</p>

<h3>6.1 hd.ts：一个助记词，无数个充值地址</h3>
<p>派生路径的原理见 <a href="#m03-2">M08.2 助记词与 HD 钱包</a>。这里只需要知道：路径最后一段 <code>i</code> 不同，地址就不同；同样的助记词和同样的 <code>i</code>，永远得到同样的地址。</p>
${code('TYPESCRIPT', `
// 派生 m/44'/60'/0'/0/{index} 的地址。生产系统里服务器只持有 xpub，这里为了演示直接用助记词。
export function deriveAddress(mnemonic: string, index: number): Address {
  pathOf(index); // 先校验 index
  return mnemonicToAccount(mnemonic, { addressIndex: index }).address;
}

// 用户编号 → 充值地址。同一个用户永远得到同一个地址（幂等），不同用户地址不同。
export function depositAddressOf(mnemonic: string, userNo: number): { index: number; path: string; address: Address } {
  const index = DEPOSIT_INDEX_BASE + userNo;
  return { index, path: pathOf(index), address: deriveAddress(mnemonic, index) };
}
`)}
<p>为什么从 index 10 开始？anvil 已经给 index 0–9 各充了 10000 ETH。如果用户 1 的充值地址是 index 1，它一开始就有 10000 ETH，你分不清哪些钱是“充值”进来的。生产系统用单独的 xpub（例如 <code>m/44′/60′/1′</code>）给充值地址，完全不和热钱包共用路径。</p>

<h3>6.2 policy.ts：三道风控检查</h3>
<p>检查顺序是：金额 → 白名单 → 单笔限额 → 每日限额。前面三项只读不写；最后一项通过时才占用额度，所以被拒绝的提币不会白占额度。</p>
${code('TYPESCRIPT', `
  // 检查顺序：金额合法 → 白名单 → 单笔限额 → 每日限额（最后一步才占用额度）
  check(id: string, to: Address, amount: bigint, now = new Date()): PolicyResult {
    if (amount <= 0n) return { ok: false, reason: '金额必须大于 0' };
    if (!this.allow.has(getAddress(to))) return { ok: false, reason: \`地址不在白名单: \${to}\` };
    if (amount > this.cfg.perTxLimit) return { ok: false, reason: '超过单笔限额' };
    if (!this.limiter.consume(id, amount, now)) return { ok: false, reason: '超过每日限额' };
    return { ok: true };
  }
`)}
<p>每日额度按提币 id 记账。同一个 id 重复检查只扣一次；提币在广播前失败时，用 <code>release</code> 退回额度。这对应 M08.11 签名域里的 <code>ConsumeOnce</code>。</p>
${code('TYPESCRIPT', `
  // 额度够就占用并返回 true；同一 id 第二次调用直接返回 true
  consume(id: string, amount: bigint, now: Date): boolean {
    if (this.byId.has(id)) return true;
    const day = DailyLimiter.dayOf(now);
    const next = this.usedOn(day) + amount;
    if (next > this.limit) return false;
    this.used.set(day, next);
    this.byId.set(id, { day, amount });
    return true;
  }

  // 提币在广播前失败：退回额度。广播后失败不退（资金可能已经离开）。
  release(id: string): void {
    const r = this.byId.get(id);
    if (!r) return;
    this.used.set(r.day, this.usedOn(r.day) - r.amount);
    this.byId.delete(id);
  }
`)}

<h3>6.3 withdrawal.ts：状态机就是一张表</h3>
<p>状态机的全部规则写在 <code>NEXT</code> 这张表里。<code>transition</code> 只做一件事：查表，不合法就抛错。这样任何代码路径都不能把提币推到错误的状态。</p>
${code('TYPESCRIPT', `
export type Status = 'requested' | 'risk_checked' | 'signed' | 'broadcast' | 'confirmed' | 'failed';

// 合法的状态转换。不在表里的转换一律抛错。broadcast → broadcast 表示“加速替换”。
export const NEXT: Record<Status, Status[]> = {
  requested: ['risk_checked', 'failed'],
  risk_checked: ['signed', 'failed'],
  signed: ['broadcast'],            // 已签名不能回退，也不能直接作废：只能广播（或重播）
  broadcast: ['broadcast', 'confirmed', 'failed'],
  confirmed: [],
  failed: [],
};

export interface Withdrawal {
  id: string;            // 业务方的 requestId，同时是幂等键
  to: Address;
  amount: bigint;        // wei
  status: Status;
  nonce?: number;
  fees?: Fees;
  raw?: Hex;             // 最近一次签好的交易（先保存，再广播）
  hashes: Hash[];        // 同一 nonce 的所有尝试；任何一个上链都算这笔提币
  reason?: string;
  history: { from: Status | null; to: Status; note?: string }[];
}

export function transition(w: Withdrawal, to: Status, note?: string): void {
  if (!NEXT[w.status].includes(to)) throw new Error(\`非法状态转换: \${w.status} → \${to}\`);
  w.history.push({ from: w.status, to, note });
  w.status = to;
}
`)}
<p>生产系统里 <code>transition</code> 是一条数据库条件更新：<code>UPDATE withdrawal SET status = 新状态 WHERE id = ? AND status = 旧状态</code>（M08.11 第 8.3 节的 <code>Repo.transit</code>）。两个 worker 同时推进同一笔提币，只有一个能成功。</p>

<h3>6.4 签名与广播：先保存，再广播</h3>
${code('TYPESCRIPT', `
  // 3. 分配 nonce、算费用、签名。签名失败就归还 nonce 和每日额度。
  async sign(w: Withdrawal): Promise<void> {
    const nonce = await this.nonces.allocate(this.chain.hotAddress);
    try {
      const fees = suggestFees(await this.chain.baseFee(), this.tier);
      const raw = await this.chain.sign({ to: w.to, value: w.amount, nonce, gas: ETH_TRANSFER_GAS, fees });
      Object.assign(w, { nonce, fees, raw });
      w.hashes.push(keccak256(raw)); // 交易哈希 = keccak256(签好的交易字节)，广播前就能算出
      transition(w, 'signed', \`nonce \${nonce}\`);
    } catch (e) {
      if (!this.nonces.release(this.chain.hotAddress, nonce)) w.reason = \`nonce \${nonce} 留下空洞，需要填洞\`;
      this.fail(w, \`签名失败: \${(e as Error).message}\`);
    }
  }

  // 4. 广播。失败时保持 signed，稍后用同一份 raw 重播（同一笔交易重复广播是安全的）
  async broadcast(w: Withdrawal, now = Date.now()): Promise<void> {
    try {
      await this.chain.send(w.raw!);
    } catch (e) {
      w.reason = \`广播失败，稍后重播: \${(e as Error).message}\`;
      return; // 保持 signed，下次用同一份 raw 再试
    }
    this.nonces.track({ address: this.chain.hotAddress, nonce: w.nonce!, hash: w.hashes.at(-1)!, fees: w.fees!, sentAt: now });
    transition(w, 'broadcast', w.hashes.at(-1));
  }
`)}
<p>读这段代码时注意三点：</p>
${steps([
  '<strong>交易哈希在广播前就确定了。</strong>哈希是签好的交易字节的 keccak256。所以签名后马上记下哈希，广播超时也能用哈希查结果。',
  '<strong>签名失败要归还 nonce。</strong><code>release</code> 返回 false 表示这个 nonce 后面还有更大的 nonce 已经分配出去，退回会留下空洞，需要发一笔“0 转账给自己”来填。',
  '<strong>广播失败不改状态。</strong>停在 signed，下次用同一份 <code>raw</code> 重播。同一笔已签名交易重复广播是安全的：链上最多执行一次。'
])}

<h3>6.5 nonce.ts：本地分配，不每次问链</h3>
<p>为什么不每次都用 <code>eth_getTransactionCount(pending)</code>？因为两个并发请求可能同时读到同一个值，签出两笔 nonce 相同的交易，其中一笔会被替换掉（详见 <a href="#m03-6">M08.6</a>）。Demo 只在第一次读链，之后在本地递增，并让同一地址的分配排队执行。</p>
${code('TYPESCRIPT', `
  // 同一地址的分配串行执行：两个并发请求不会拿到同一个 nonce
  allocate(address: string): Promise<number> {
    const key = address.toLowerCase();
    const run = (this.queue.get(key) ?? Promise.resolve()).then(async () => {
      if (!this.next.has(key)) this.next.set(key, await this.chainNonce(address)); // 第一次：以链上为准
      const n = this.next.get(key)!;
      this.next.set(key, n + 1);
      return n;
    });
    this.queue.set(key, run.catch(() => undefined));
    return run;
  }

  // 签名或广播前失败，归还 nonce。只有最后一个能直接退回；中间的退回会留下空洞，返回 false，
  // 调用方要用这个 nonce 发一笔“0 转账给自己”来填洞（见 M08.6）。
  release(address: string, nonce: number): boolean {
    const key = address.toLowerCase();
    if (this.next.get(key) === nonce + 1) {
      this.next.set(key, nonce);
      return true;
    }
    return false;
  }
`)}
<p>卡单检测只看两个条件：广播已经超过阈值时间；这个 nonce 还没被链上消耗（大于等于链上的 latest nonce）。被节点丢弃的交易和费用太低的交易，处理方法一样。</p>
${code('TYPESCRIPT', `
  // 卡单：广播超过 timeoutMs 仍未上链，且 nonce 还没被链上消耗（≥ 链上 latest nonce）。
  // 交易被节点丢弃（dropped）和费用太低卡在池子里（stuck）处理方式相同：同 nonce、更高费用替换。
  stuck(address: string, latestNonce: number, now: number, timeoutMs: number): InFlight[] {
    return [...this.inflight.values()]
      .filter((t) => t.address.toLowerCase() === address.toLowerCase())
      .filter((t) => t.nonce >= latestNonce && now - t.sentAt >= timeoutMs)
      .sort((a, b) => a.nonce - b.nonce); // 先处理最小的 nonce：它不上链，后面的都上不了
  }
`)}

<h3>6.6 fees.ts：EIP-1559 的四个公式</h3>
<p>EIP-1559 交易有两个费用字段：<code>maxFeePerGas</code>（每单位 gas 最多付多少）和 <code>maxPriorityFeePerGas</code>（给出块者的小费）。原理见 <a href="#m03-7">M08.7 Gas 策略</a> 和 <a href="#lab-eip1559">EIP-1559 实验</a>。</p>
${code('TYPESCRIPT', `
// 经验公式：maxFee = 2 × baseFee + tip。
// baseFee 每块最多涨 12.5%，2 倍大约能扛连续 6 个满块，交易不会因 baseFee 上涨而卡住。
export function suggestFees(baseFee: bigint, tier: Tier = 'standard'): Fees {
  const tip = TIP_BY_TIER[tier];
  return { maxFeePerGas: 2n * baseFee + tip, maxPriorityFeePerGas: tip };
}

// 实际成交单价：min(maxFee, baseFee + tip)。baseFee 部分被销毁，tip 给出块者。
export function effectiveGasPrice(baseFee: bigint, f: Fees): bigint {
  const p = baseFee + f.maxPriorityFeePerGas;
  return p < f.maxFeePerGas ? p : f.maxFeePerGas;
}

// 签名前要准备的最大手续费：gasLimit × maxFee。热钱包余额必须 ≥ 金额 + 这个值。
export function maxFeeCost(gasLimit: bigint, f: Fees): bigint {
  return gasLimit * f.maxFeePerGas;
}

// 加速（同 nonce 替换）：tip 和 maxFee 都至少提高 bumpPct%（节点一般要求 ≥ 10%，这里默认 20%），
// 同时 maxFee 不低于 2 × 当前 baseFee + 新 tip。向上取整，避免差 1 wei 被拒。
export function bumpFees(prev: Fees, currentBaseFee: bigint, bumpPct = 20n): Fees {
  const up = (x: bigint) => (x * (100n + bumpPct) + 99n) / 100n;
  const tip = up(prev.maxPriorityFeePerGas);
  const floor = 2n * currentBaseFee + tip;
  const maxFee = up(prev.maxFeePerGas);
  return { maxPriorityFeePerGas: tip, maxFeePerGas: maxFee > floor ? maxFee : floor };
}
`)}
<p>全部金额用 <code>bigint</code>。JavaScript 的 <code>number</code> 只能精确表示到 2<sup>53</sup>，约 0.009 ETH 对应的 wei 数就超过了这个范围。</p>

<h3>6.7 卡单加速与丢单重发</h3>
<p><code>speedUp</code> 用同一个 nonce、更高的费用重新签名并广播，然后把新哈希追加到 <code>hashes</code>。旧交易和新交易只有一笔能上链，因为它们的 nonce 相同。</p>
${code('TYPESCRIPT', `
  // 加速：同一个 nonce、更高的费用，重新签名并广播。旧交易和新交易只有一笔会上链。
  async speedUp(w: Withdrawal, now = Date.now()): Promise<void> {
    if (w.status !== 'broadcast') throw new Error(\`只有 broadcast 状态可以加速，当前 \${w.status}\`);
    const fees = bumpFees(w.fees!, await this.chain.baseFee());
    const raw = await this.chain.sign({ to: w.to, value: w.amount, nonce: w.nonce!, gas: ETH_TRANSFER_GAS, fees });
    await this.chain.send(raw);
    Object.assign(w, { fees, raw });
    w.hashes.push(keccak256(raw));
    this.nonces.track({ address: this.chain.hotAddress, nonce: w.nonce!, hash: w.hashes.at(-1)!, fees, sentAt: now });
    transition(w, 'broadcast', \`加速 \${w.hashes.at(-1)}\`);
  }
`)}
<p>e2e 脚本用 anvil 的测试接口制造卡单：先关闭自动出块，交易就停在交易池里；加速后再手动出一个块。</p>
${code('TYPESCRIPT', `
  const test = createTestClient({ mode: 'anvil', transport: http(RPC_URL) });
  await test.setAutomine(false);
  try {
    const w4 = await svc.submit('w-004', cfg.cold, E(0.8));
    console.log(\`w-004 0.8 已广播 nonce \${w4.nonce}  \${w4.hashes[0]}\`);
    const latest = await client.getTransactionCount({ address: cfg.hot.address, blockTag: 'latest' });
    const stuck = nonces.stuck(cfg.hot.address, latest, Date.now() + 60_000, 30_000); // 假装过了 60 秒，超时阈值 30 秒
    console.log(\`卡单检测：\${stuck.map((s) => \`nonce \${s.nonce}\`).join(', ')} 超时未上链 → 同 nonce 加速\`);
    await svc.speedUp(w4);
    console.log(\`加速后 maxFee \${formatGwei(w4.fees!.maxFeePerGas)} gwei  tip \${formatGwei(w4.fees!.maxPriorityFeePerGas)} gwei  新哈希 \${w4.hashes[1]}\`);
    await test.mine({ blocks: 1 });
    await settle(w4);
    const oldGone = (await port.receipt(w4.hashes[0])) === null;
    console.log(\`w-004：\${w4.status}，上链的是替换交易，原交易没有回执：\${oldGone}\`);
`)}
${mm('卡单加速：w-004 的调用顺序', `
sequenceDiagram
  participant E as e2e 脚本
  participant S as WithdrawalService
  participant N as NonceManager
  participant A as anvil
  E->>A: setAutomine false
  E->>S: submit w-004 0.8 ETH
  S->>N: allocate 得到 nonce 1
  S->>A: 广播 交易 1 maxFee 3.75 gwei
  E->>N: stuck 发现 nonce 1 超时
  E->>S: speedUp w-004
  S->>A: 广播 交易 2 同 nonce maxFee 4.5 gwei
  E->>A: mine 1 个块
  A-->>S: 交易 2 回执 success
  S->>N: done nonce 1
`, [
  ['flow', '同一个 nonce 1 先后有两笔交易进入交易池。新交易费用更高，节点用它替换旧交易。'],
  ['key', '替换的前提是费用足够高。节点一般要求 tip 和 maxFee 都至少涨 10%，Demo 默认涨 20%。'],
  ['fail', '如果出块发生在加速之前，旧交易先上链。confirm 会检查所有哈希，旧哈希上链同样算完成，不会重复打款。'],
  ['limit', '测试网和主网不能关闭出块，这一段只在 anvil 上演示。丢单场景（w-006）用 anvil_dropTransaction 模拟交易被节点删除。']
])}

<h3>6.8 config.ts：公开钥匙只准用在本地链</h3>
<p>anvil 的测试助记词 <code>test test … junk</code> 是全世界公开的。有人把它用在测试网甚至主网，转进去的钱几秒内就被机器人转走。<code>config.ts</code> 用地址来识别 anvil 的 10 个公开账户，不管你填的是助记词还是私钥。</p>
${code('TYPESCRIPT', `
export function loadConfig(env: Record<string, string | undefined>, chainId: number): Config {
  const isLocal = chainId === ANVIL_CHAIN_ID;
  let mnemonic = env.MNEMONIC?.trim() || undefined;
  const pk = env.PRIVATE_KEY?.trim() || undefined;
  if (!mnemonic && !pk) {
    if (!isLocal) throw new Error(\`chain id \${chainId} 不是本地 anvil：请设置 MNEMONIC 或 PRIVATE_KEY（只用测试网小额钱包）\`);
    mnemonic = ANVIL_MNEMONIC;
  }
  const hot = mnemonic ? mnemonicToAccount(mnemonic, { addressIndex: 0 }) : privateKeyToAccount(pk as Hex);
  if (!isLocal && ANVIL_ADDRESSES.has(hot.address)) {
    throw new Error(\`拒绝在 chain id \${chainId} 上使用 anvil 公开的测试助记词或私钥\`);
  }
`)}

<h2>7. 算一算：w-001 的手续费</h2>
<p>用第 4 节真实输出里的数字（示例，你本地的数字可能略有不同）。anvil 的区块 gas 上限是 30,000,000，目标值是它的一半，15,000,000。</p>
${steps([
  '<strong>签名时的建议费用。</strong>签名时最新区块（区块 1）的 baseFee 是 1 gwei，档位 standard 的 tip 是 2 gwei。maxFee = 2 × 1 + 2 = <strong>4 gwei</strong>。和输出的 “maxFee 4 gwei” 一致。',
  '<strong>打包区块的 baseFee。</strong>区块 1 只装了一笔充值，用了 21,000 gas，远低于目标。新 baseFee = 1 × (1 − 1/8 × (15,000,000 − 21,000) ÷ 15,000,000) = 1 × (1 − 0.125 × 0.9986) = <strong>0.875175 gwei</strong>。和输出的区块 2 baseFee 一致。',
  '<strong>成交单价。</strong>min(maxFee, baseFee + tip) = min(4, 0.875175 + 2) = <strong>2.875175 gwei</strong>。',
  '<strong>实际手续费。</strong>21,000 × 2.875175 gwei = 60,378.675 gwei = <strong>0.000060378675 ETH</strong>。其中 21,000 × 0.875175 = 18,378.675 gwei 被销毁，21,000 × 2 = 42,000 gwei 给出块者。',
  '<strong>签名前要预留的最大手续费。</strong>21,000 × 4 gwei = 84,000 gwei = 0.000084 ETH。热钱包余额必须不少于 提币金额 + 0.000084 ETH，否则节点拒收。',
  '<strong>w-004 加速。</strong>原交易 maxFee = 2 × 0.875175 + 2 = 3.75035 gwei，tip 2 gwei。上调 20%：tip = 2.4 gwei，maxFee = 3.75035 × 1.2 = 4.50042 gwei；下限 = 2 × 0.875175 + 2.4 = 4.15035 gwei，4.50042 更大，所以取 <strong>4.50042 gwei</strong>。和输出一致。'
])}
${call('info', `<p>每日限额也可以算：限额 2 ETH。w-001 用 0.5，w-004 用 0.8，累计 1.3。w-005 要 0.9，1.3 + 0.9 = 2.2 &gt; 2，拒绝。w-006 要 0.7，1.3 + 0.7 = 2.0，不大于 2，通过。被拒绝的 w-005 没有占用额度，所以 w-006 能通过。</p>`)}

<h2>8. 测试：它们证明了什么</h2>
<p>25 个单元测试全部离线运行，约 2 秒跑完。它们用一个内存“假链”替换 <code>chain.ts</code>：签名就是把参数编码成字节，回执由测试代码决定。</p>
${tbl(['测试文件', '证明了什么'], [
  ['<code>hd.test.ts</code>', '派生结果等于 anvil 打印的账户（已知测试向量）；用户 n 在 index 10 + n；非法 index 被拒绝'],
  ['<code>policy.test.ts</code>', '白名单不区分大小写；单笔限额边界（等于通过，多 1 wei 拒绝）；每日限额按 UTC 日期重置、按 id 幂等、可退回'],
  ['<code>fees.test.ts</code>', '四个费用公式的具体数值；baseFee 暴涨时 maxFee 封顶；加速时向上取整'],
  ['<code>nonce.test.ts</code>', '5 个并发分配得到 5 个不同的 nonce 且只读链一次；空洞判断；外部使用后重新同步；卡单按 nonce 从小到大返回'],
  ['<code>withdrawal.test.ts</code>', '正常路径；幂等；风控拒绝不占 nonce；加速后旧哈希上链也算完成；广播失败重播同一份交易；签名失败退回额度；链上回滚不退额度；非法转换被拒绝'],
  ['<code>config.test.ts</code>', '本地链默认用 anvil 助记词；非本地链拒绝空钥匙、anvil 助记词和 anvil 私钥']
])}
<p>例如“加速”这条测试，它验证了不重复打款的关键：替换没赶上时，原交易上链也必须让提币完成。</p>
${code('TYPESCRIPT', `
test('加速：nonce 不变，费用更高，两个哈希都记下；旧哈希上链也算完成', async () => {
  const { svc, mined, sent } = setup();
  const w = await svc.submit('w1', COLD, parseEther('0.5'));
  const fee0 = w.fees!.maxFeePerGas;
  await svc.speedUp(w);
  assert.equal(w.nonce, 0);
  assert.ok(w.fees!.maxFeePerGas > fee0);
  assert.equal(w.hashes.length, 2);
  assert.equal(sent.length, 2);
  mined.set(w.hashes[0], 'success'); // 替换没赶上，原交易先上链
  await svc.confirm(w);
  assert.equal(w.status, 'confirmed');
});
`)}
${code('BASH', `
npm test
# ✔ 每日限额：0.5 + 0.8 + 0.9 超过 2，0.7 正好用满
# ✔ 加速：nonce 不变，费用更高，两个哈希都记下；旧哈希上链也算完成
# ...
# ℹ tests 25
# ℹ pass 25
# ℹ fail 0
`)}

<h2>9. 动手扩展</h2>
${tryit(`<ol>
<li><strong>改限额，看断言失败。</strong>把 <code>scripts/e2e.ts</code> 里的 <code>dailyLimit: E(2)</code> 改成 <code>E(3)</code>，运行 <code>npm run e2e</code>。预期：w-005 变成 confirmed，脚本最后打印 <code>E2E FAILED: w-005 期望 failed 实际 confirmed</code>。再把 <code>expect</code> 里的 w-005 改成 confirmed，重新通过。</li>
<li><strong>换费用档位。</strong>把 <code>new WithdrawalService(port, policy, nonces, 'standard')</code> 的档位改成 <code>'fast'</code>。预期：w-001 的 maxFee 变成 2 × 1 + 3 = 5 gwei，成交单价变成 0.875175 + 3 = 3.875175 gwei。</li>
<li><strong>用 cast 查替换交易。</strong>e2e 运行后，用输出里 w-004 的第一个哈希执行 <code>cast rpc eth_getTransactionReceipt &lt;哈希&gt; --rpc-url http://127.0.0.1:8545</code>。预期：<code>null</code>，这笔交易被替换，永远不会上链（不要用 <code>cast receipt</code> 查它，它会一直等回执）。再对“新哈希”执行 <code>cast receipt &lt;新哈希&gt; status</code> 和 <code>cast tx &lt;新哈希&gt; nonce</code>，预期：<code>1 (success)</code> 和 <code>1</code>。</li>
<li><strong>同一个 anvil 跑两次。</strong>不重启 anvil，再运行一次 e2e。预期：w-001 的 nonce 从 3 开始（第一次已用 0、1、2），因为 <code>NonceManager</code> 第一次分配时读了链上的 pending nonce；而每日额度又从 0 开始，因为它只存在内存里。想一想：生产系统为什么要把额度存进数据库？</li>
<li><strong>实现填洞。</strong>给 <code>WithdrawalService</code> 加一个 <code>fillGap(nonce)</code>：用这个 nonce 给热钱包自己转 0 ETH。在 <code>withdrawal.test.ts</code> 里写一个测试：先让第 2 笔提币签名失败（<code>release</code> 返回 false），再调用 <code>fillGap</code>，断言假链收到一笔 value 为 0、nonce 为该值的交易。</li>
<li><strong>加 ERC-20 提币。</strong>用 viem 的 <code>encodeFunctionData</code> 编码 <code>transfer(to, amount)</code>，把 <code>to</code> 改成代币合约、<code>value</code> 改成 0，用 <code>estimateGas</code> 代替固定的 21000。参考 M08.11 第 8.1 节的 Go 版本。</li>
</ol>`)}

<h2>10. 与生产系统的差距</h2>
<p>Demo 能跑通流程，不代表能管真实资金。下表列出故意省略的部分，以及手册里哪一篇讲了生产做法。</p>
${tbl(['生产系统要有', '本 Demo 的做法', '去哪里看'], [
  ['服务器只持 xpub；私钥在独立签名域（MPC / HSM），签名域自己解码交易再校验', '进程内用助记词或私钥直接签名', '<a href="#m03-9">M08.10</a> 第 4 节、<a href="#m03-50">M08.11</a> 第 8.4 节、<a href="#m03-5">M08.5 MPC</a>'],
  ['PostgreSQL 持久化；状态推进用条件更新防并发；raw 交易落库后再广播', '内存 <code>Map</code>，进程退出全部丢失', 'M08.10 第 6 节、M08.11 第 8.3 节'],
  ['多级人工审批，审批凭证由签名域验证', '只有自动风控（限额 + 白名单）', 'M08.10 第 4 节'],
  ['ERC-20、BTC、Tron 等多链适配器', '只做 ETH 原生转账，gas 固定 21000', 'M08.11 第 8.1 节'],
  ['充值扫描、确认数、重组回滚、归集', '只派生地址和查余额', 'M08.11 第 8.2、8.5 节'],
  ['nonce 存数据库；空洞自动填补；取消交易；加速次数上限后转人工', '内存分配；只检测空洞；手动触发加速', '<a href="#m03-6">M08.6</a>'],
  ['费用来自 <code>eth_feeHistory</code> 分位数，有封顶和预算告警', '固定小费档位（示例值）', '<a href="#m03-7">M08.7</a>'],
  ['三方对账、提币熔断、监控告警、哈希链审计日志', '没有', 'M08.11 第 8.5、10、11 节']
])}

${mistakes([
  ['Demo 跑通了，改改配置就能管真实资金', 'Demo 的私钥在进程内、数据在内存里，进程崩溃就丢失状态。真实资金必须有签名域、数据库和对账，见第 10 节。'],
  ['加速就是发一笔新交易', '加速必须用<strong>同一个 nonce</strong>。用新 nonce 会让两笔转账都上链，重复打款。'],
  ['加速后只需要盯新哈希', '旧交易仍可能先上链。必须检查同一 nonce 的所有哈希，任何一个上链都结束这笔提币。'],
  ['anvil 的测试助记词只是“测试用”，放到测试网也没关系', '它是公开的，任何链上的同一地址都会被机器人立刻清空。Demo 在 chain id 不是 31337 时直接拒绝它。'],
  ['风控拒绝的提币也要占一个 nonce', '风控在分配 nonce 之前执行。被拒绝的提币不占 nonce，所以不会留下空洞。']
])}
${recap([
  'Demo 用约 400 行 TypeScript 实现托管钱包的提币主干：HD 派生、风控、状态机、nonce、EIP-1559 费用。',
  '状态机写成一张表，非法转换直接抛错；签名之后只能广播或重播，不能回退。',
  '交易哈希在广播前就能算出；先保存签好的交易再广播，广播失败用同一份交易重播。',
  '卡单和丢单用同一 nonce、更高费用替换；确认时检查所有哈希。',
  '单元测试用内存假链离线运行；e2e 脚本在 anvil 上验证真实交易，并用断言检查每笔提币的最终状态。',
  'anvil 的公开钥匙只允许用在 chain id 31337 上。'
])}
${quiz([
  { q: 'w-004 加速后，节点先打包了旧交易（第一个哈希）。Demo 会怎样处理这笔提币？', o: ['标记为 failed，因为最新的哈希没有上链', '再加速一次', '标记为 confirmed，因为 confirm 检查同一 nonce 的所有哈希', '重新分配一个 nonce 再发一次'], a: 2, why: '旧交易和新交易转的是同一笔钱、同一个 nonce，哪个上链都代表提币完成。只盯最新哈希会误判失败；重新分配 nonce 会重复打款。' },
  { q: '限额：单笔 1 ETH、每日 2 ETH。今天已经成功提了 1.3 ETH。下一笔 0.9 ETH 被拒绝后，再提 0.7 ETH 会怎样？', o: ['通过，因为被拒绝的 0.9 没有占用额度，1.3 + 0.7 = 2.0 不超过 2', '拒绝，因为 1.3 + 0.9 + 0.7 &gt; 2', '拒绝，因为超过单笔限额', '通过，但要等第二天'], a: 0, why: '每日额度只在全部检查通过时才占用，被拒绝的提币不占额度。2.0 等于上限，不大于上限，所以通过。' },
  { q: '为什么 WithdrawalService 依赖 ChainPort 接口，而不是直接调用 viem？', o: ['viem 不支持 EIP-1559', '单元测试可以用内存假链替换它，不需要 anvil；以后接别的链或签名域也不用改状态机', '为了让代码运行更快', 'TypeScript 要求这样写'], a: 1, why: '接口把“和链打交道”的部分隔离出来。测试时换成假链，生产时可以换成调用签名域的实现，这和 M08.11 的 chain.Adapter 是同一个思路。' },
  { q: '在 Sepolia 上运行 e2e，并设置 MNEMONIC 为 anvil 的测试助记词，结果是？', o: ['正常运行，只是余额为 0', '脚本拒绝运行，因为 chain id 不是 31337 却用了公开钥匙', '自动换成随机助记词', '只跳过卡单演示'], a: 1, why: 'config.ts 用地址识别 anvil 的 10 个公开账户。chain id 不是 31337 时，用这些账户一律抛错。' },
  { q: '签名时 baseFee 为 10 gwei，档位 standard（tip 2 gwei），gasLimit 21000。热钱包除了提币金额，至少还要准备多少手续费？', o: ['21000 × 12 gwei', '21000 × 2 gwei', '21000 × 10 gwei', '21000 × 22 gwei'], a: 3, why: 'maxFee = 2 × 10 + 2 = 22 gwei，最大手续费 = gasLimit × maxFee = 21000 × 22 gwei = 0.000462 ETH。实际成交单价通常只有 baseFee + tip，但节点按最大值检查余额。' }
])}
${terms([
  ['anvil', 'Anvil', 'Foundry 自带的本地以太坊链，预置 10 个测试账户，chain id 为 31337'],
  ['端到端测试', 'End-to-End Test', '把整个流程连起来，对着真实运行的系统从头跑到尾的测试'],
  ['假链', 'Fake Chain', '在单元测试里用内存实现链接口，代替真实节点'],
  ['加速替换', 'Speed-up Replacement', '用同一 nonce、更高费用重新签名并广播，让新交易替换交易池里的旧交易'],
  ['丢单', 'Dropped Transaction', '交易被节点从交易池中删除，既不在池里也没有上链'],
  ['自动出块', 'Automine', 'anvil 收到交易后立即打包出块的模式；关闭后交易停在交易池里'],
  ['测试向量', 'Test Vector', '已知输入和正确输出的一组数据，用来验证实现是否正确']
])}
${checklist(['在本地跑通 <code>npm test</code>（25 个通过）和 <code>npm run e2e</code>（最后一行 E2E OK）。', '能对照输出说出 6 笔提币各自走了哪条状态路径。', '能手算 w-001 的 maxFee、成交单价和实际手续费。', '完成至少两个动手扩展，并让测试重新通过。', '能说出 Demo 和生产系统的至少 5 个差距。'])}
` });
})();
