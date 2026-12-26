/* ---------- M15 应用实现 Demo（1/7）：M15 总览、M15.1 ---------- */
(() => {
CUR = 'm15';
addCh({ id: 'm15', nav: '工程方法与应用 Demo', title: 'M15 工程方法与应用 Demo', html: `
<h1>M15 工程方法与应用 Demo</h1><p>工程方法篇用一笔商户收款串联架构、对账、测试、发布、运维与权限。应用代码索引收录七个独立项目。目录按业务依赖排列，编号用于引用。</p>
${meta(['说清 M15 和第二部分各应用模块、和 <a href="#m16">M16 综合毕业项目</a>的关系：每个 Demo 是一个应用模块实战项目的最小可运行版本。', '一次装好 Foundry（含 anvil）、Go 和 Node.js，在本机跑通任意一个 Demo 的测试和演示脚本。', '按自己的求职方向挑出先做的 Demo，并知道怎样把它扩展成毕业项目的起点。'], '前置：至少读过一个应用模块（<a href="#m08">M08</a>–<a href="#m14">M14</a>）的实战设计篇；Foundry 用法见 <a href="#m02-4">M02.4 开发工具链</a>')}

${beginner(`<p><strong>Demo（演示工程）</strong>：一个缩小到能在一台电脑上运行的项目。它保留核心逻辑，省略数据库、多机部署、监控这类生产部件。</p>
<p><strong>anvil</strong>：Foundry 工具包里的本地以太坊链。启动后有 10 个预充值的测试账户，chain id 是 31337。链上的钱没有价值。</p>
<p><strong>chain id（链编号）</strong>：区分不同链的数字。本地 anvil 是 31337，Sepolia 测试网是 11155111。Demo 用它判断“现在是不是本地链”。</p>
<p><strong>环境变量（Environment Variable）</strong>：启动程序时从外部传入的配置，例如 <code>RPC_URL</code>（连哪个节点）和 <code>PRIVATE_KEY</code>（用哪把私钥）。私钥放在环境变量或 <code>.env</code> 文件里，不写进代码。</p>
<p><strong>forge-std</strong>：Foundry 的标准测试库。Solidity Demo 的测试依赖它，第一次运行前要装到 <code>lib/</code> 目录。</p>`)}

<h2>1. 一句话理解</h2>
${one('第二部分的每个应用模块（M08–M14）都以一个企业级实战项目收尾，但那里给的是设计文档和关键代码片段，不能直接运行。M15 把其中七个项目各缩成一个能在笔记本上跑的 Demo：有真实代码、测试和演示脚本，链上部分默认连本地 anvil。读完设计篇、跑通 Demo，再选一个扩展成 <a href="#m16">M16</a> 的毕业项目。')}
${call('analogy', `<p>应用模块的实战设计篇像建筑图纸，实现篇像施工要点；M15 的 Demo 像按比例做好的<strong>样板间</strong>：墙、门、水电走向都是真的，你可以走进去开关每一扇门；但它只有一间房，没有整栋楼的电梯、消防和物业。M16 毕业项目就是从一间样板间出发，盖出一栋能住人的楼。</p>
<p>类比的局限：样板间不能住人，Demo 也不能管真实资金。每篇文章最后都有一张“与生产系统的差距”表，列出缺了什么。</p>`)}
${art('一图看懂：每个 Demo 是一个应用模块实战项目的最小可运行版本', 660, 310, [
  S.zone(10, 24, 200, 196, { t: '第二部分 · 应用模块', k: 'info' }),
  S.box(25, 52, 170, 60, { k: 'info', icon: 'doc', t: '实战·设计篇', s: '需求 · 架构 · 数据模型' }),
  S.box(25, 138, 170, 60, { k: 'info', icon: 'code', t: '实战·实现篇', s: '生产级关键代码' }),
  S.box(270, 76, 160, 110, { k: 'key', icon: 'cpu', t: 'M15 Demo × 7', s: '能在笔记本上跑\n测试 + 演示脚本' }),
  S.box(490, 76, 160, 110, { k: 'ok', icon: 'flag', t: 'M16 毕业项目', s: '选一个 Demo 当起点\n补齐六层' }),
  S.arrow(212, 131, 266, 131, { label: '缩小' }),
  S.arrow(432, 131, 486, 131, { label: '扩展' }),
  S.pill(60, 236, 170, 30, 'Foundry + anvil', { k: 'tint' }),
  S.pill(245, 236, 170, 30, 'Go ≥ 1.22', { k: 'tint' }),
  S.pill(430, 236, 170, 30, 'Node.js ≥ 20', { k: 'tint' }),
  S.text(330, 294, '三套工具装一次，七个 Demo 的测试都能离线运行', { size: 13.5, anchor: 'middle', mw: 620 })
], [
  ['flow', '从左往右读：先读应用模块的设计篇和实现篇，再在 M15 跑通对应的 Demo，最后选一个 Demo 扩展成毕业项目。'],
  ['key', '中间的 Demo 是本模块的全部内容：七篇文章各讲一个 Demo，逐个文件读代码、算一个数值例子、说清每个测试证明了什么。'],
  ['limit', 'Demo 只保留核心逻辑。数据库、多机部署、监控、审计这些生产部件，看每篇最后的“与生产系统的差距”表。'],
  ['risk', '底部三套工具装一次即可。链上 Demo 默认连本地 anvil；连测试网时必须用自己的新私钥。']
], '左边是第二部分应用模块的设计篇和实现篇，箭头“缩小”指向中间的 M15 七个 Demo，再由箭头“扩展”指向右边的 M16 毕业项目。底部是三套工具：Foundry 和 anvil、Go 1.22 以上、Node.js 20 以上。', 'm15')}

<h2>2. 七个 Demo 一览</h2>
<p>代码都在仓库的 <a href="https://github.com/ocean-8848/web3-101/tree/main/examples" target="_blank" rel="noopener noreferrer">examples/</a> 目录，每个 Demo 一个子目录。下表的“首次跑通”指装好工具后，从克隆仓库到测试和演示脚本全部通过的时间（示例，不含读代码）。</p>
${tbl(['文章', '来自模块（实战项目）', '技术栈', '你会运行什么', '首次跑通（示例）'], [
  ['<a href="#m15-1">M15.1 托管钱包</a><br/><a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m08-custody-wallet" target="_blank" rel="noopener noreferrer">m08-custody-wallet</a>', '<a href="#m08">M08 钱包</a>：<a href="#m08-10">M08.10</a> 设计 / <a href="#m08-11">M08.11</a> 实现', 'TypeScript + viem', '<code>npm test</code>（25 个单元测试，离线）；anvil 上 <code>npm run e2e</code>：6 笔提币，含卡单与丢单', '约 20 分钟'],
  ['<a href="#m15-2">M15.2 迷你 CEX</a><br/><a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m09-mini-cex" target="_blank" rel="noopener noreferrer">m09-mini-cex</a>', '<a href="#m09">M09 中心化交易所</a>：<a href="#m09-11">M09.11</a> 设计 / <a href="#m09-12">M09.12</a> 实现', 'Go 标准库', '<code>go test ./...</code>；<code>go run .</code> 后用 curl 充值、下单成交、撤单、提币审批、对账', '约 20 分钟'],
  ['<a href="#m15-3">M15.3 AMM 池与拆单路由</a><br/><a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m10-dex-router" target="_blank" rel="noopener noreferrer">m10-dex-router</a>', '<a href="#m10">M10 去中心化交易所</a>：<a href="#m10-7">M10.7</a> 设计 / <a href="#m10-8">M10.8</a> 实现', 'Solidity + Foundry，Go', '<code>forge test</code> 和 <code>go test</code>；anvil 上部署两个池子，Go 路由器算出卖 100 tETH 的最优拆单', '约 30 分钟'],
  ['<a href="#m15-4">M15.4 二元预测市场</a><br/><a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m11-prediction-market" target="_blank" rel="noopener noreferrer">m11-prediction-market</a>', '<a href="#m11">M11 预测市场与衍生品</a>：<a href="#m11-11">M11.11</a> 设计 / <a href="#m11-12">M11.12</a> 实现', 'Solidity + Foundry', '<code>forge test</code>（27 个测试，含模糊和不变量）；anvil 上 <code>./demo.sh 0</code> 走完交易、提议、挑战期、赎回', '约 15 分钟'],
  ['<a href="#m15-5">M15.5 合规引擎</a><br/><a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m12-compliance-engine" target="_blank" rel="noopener noreferrer">m12-compliance-engine</a>', '<a href="#m12">M12 合规、风控与链上数据</a>：<a href="#m12-8">M12.8 ★ 实战</a>', 'Go 标准库', '<code>go test ./...</code>；命令行 <code>screen</code> 和 <code>POST /screen</code> 筛查地址；<code>verify</code> 校验审计日志', '约 20 分钟'],
  ['<a href="#m15-6">M15.6 带策略引擎的交易 Agent</a><br/><a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m13-policy-agent" target="_blank" rel="noopener noreferrer">m13-policy-agent</a>', '<a href="#m13">M13 Agent &amp; Web3</a>：<a href="#m13-9">M13.9</a> 设计 / <a href="#m13-10">M13.10</a> 实现', 'TypeScript + viem', '<code>npm test</code>（22 个离线测试）；anvil 上 <code>npm run scenario</code>：正常、注入、限额三个场景', '约 20 分钟'],
  ['<a href="#m15-7">M15.7 链上凭证与灵魂绑定徽章</a><br/><a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m14-credential-badge" target="_blank" rel="noopener noreferrer">m14-credential-badge</a>', '<a href="#m14">M14 更多应用赛道</a>：<a href="#m14-7">M14.7 ★ 实战</a>', 'Solidity + Foundry', '<code>forge test</code>（25 个测试）；anvil 上部署、领取徽章，再用 cast 快进时间、撤销凭证，看声誉分变化', '约 20 分钟']
])}
${call('info', '<p>七篇文章的结构相同：Demo 对应设计篇的哪一部分 → 代码结构 → 跑起来 → 关键代码导读 → 算一算 → 测试证明了什么 → 动手扩展 → 与生产系统的差距。设计篇里讲过的原理，Demo 文章不重复，只给链接。建议先读对应模块的实战设计篇，再打开 Demo。</p>')}

<h2>3. 一次性准备工具链</h2>
<p>七个 Demo 只用三套工具。每套装一次，之后所有 Demo 共用。</p>
${tbl(['工具', '版本要求', '哪些 Demo 用到'], [
  ['Foundry（<code>forge</code>、<code>cast</code>、<code>anvil</code>）', '最新稳定版；M15.4 用 forge 1.5 验证', 'M15.3、M15.4、M15.7 编译和测试合约；M15.1、M15.3、M15.4、M15.6、M15.7 用 anvil 跑演示；M15.5 的链上取数是可选项'],
  ['Go', '≥ 1.22（<code>go.mod</code> 写的是 <code>go 1.22</code>）', 'M15.2、M15.5，以及 M15.3 的路由器'],
  ['Node.js', '≥ 20（<code>package.json</code> 的 <code>engines</code>）', 'M15.1、M15.6']
])}
${steps([
  '<strong>安装 Foundry。</strong>运行官方安装脚本，再运行 <code>foundryup</code> 下载 forge、cast、anvil。',
  '<strong>安装 Go。</strong>从 go.dev 下载安装包，或用系统包管理器安装。运行 <code>go version</code>，确认版本号不低于 go1.22。',
  '<strong>安装 Node.js 20 或更高版本。</strong>推荐用 nvm 管理版本。运行 <code>node -v</code> 确认。',
  '<strong>克隆仓库。</strong>所有 Demo 都在 <code>examples/</code> 下。',
  '<strong>验证。</strong>启动一次 anvil，看到 10 个测试账户和 <code>Listening on 127.0.0.1:8545</code> 后按 Ctrl+C 退出。'
])}
${code('BASH', `
# 1. Foundry（含 anvil）
curl -L https://foundry.paradigm.xyz | bash
foundryup
forge --version && anvil --version

# 2. Go（macOS 示例；Linux 用 go.dev/dl 的安装包）
brew install go
go version            # 需要 go1.22 或更高

# 3. Node.js（用 nvm 示例）
nvm install 20
node -v               # 需要 v20 或更高

# 4. 仓库
git clone https://github.com/ocean-8848/web3-101.git
cd web3-101/examples
ls                    # m08-custody-wallet  m09-mini-cex  m10-dex-router …
`)}

<h2>4. 七个 Demo 共用的约定</h2>
${steps([
  '<strong>默认连本地 anvil。</strong>链上部分默认连 <code>http://127.0.0.1:8545</code>，chain id 31337。在一个终端运行 <code>anvil</code>，在另一个终端运行 Demo。8545 端口被占用时，换端口启动（<code>anvil --port 8546</code>），并用 <code>RPC_URL=http://127.0.0.1:8546</code> 告诉 Demo。',
  '<strong>测试不依赖链。</strong>Go 测试、TypeScript 单元测试和 Foundry 测试都离线运行，不需要 anvil，也不需要网络。只有演示脚本需要 anvil。M15.2 迷你 CEX 完全不连链；M15.5 只有可选的 <code>ingest</code> 子命令读链。',
  '<strong>连测试网用两个环境变量。</strong><code>RPC_URL</code> 填测试网节点地址，<code>PRIVATE_KEY</code> 填你自己新建、只放少量测试币的私钥（M15.1 也接受 <code>MNEMONIC</code>）。各目录有 <code>.env.example</code>，复制成 <code>.env</code> 再填；<code>.env</code> 已被 <code>.gitignore</code> 忽略。',
  '<strong>anvil 默认私钥只在 31337 上可用。</strong>anvil 的测试助记词和私钥是公开的。chain id 不是 31337 时，Demo 拒绝使用它们；没有设置 <code>PRIVATE_KEY</code> 也直接报错，不会退回到公开私钥。',
  '<strong>Foundry 依赖不进 git。</strong>M15.3、M15.4、M15.7 第一次运行前，在合约目录执行 <code>forge install foundry-rs/forge-std --no-git</code>，把 forge-std 装到 <code>lib/</code>。'
])}
${code('BASH', `
# 本地（默认）：终端 1
anvil
# 终端 2：例如 M15.6
cd web3-101/examples/m13-policy-agent && npm install && npm run scenario

# 测试网（示例）：只用新钱包和少量测试币
cp .env.example .env          # 填 RPC_URL 和 PRIVATE_KEY
set -a; . ./.env; set +a      # 导出到当前 shell
`)}
${call('warn', '<p>anvil 的默认私钥全世界都知道。任何公开网络上发给这些地址的币，都会被机器人立刻转走。不要把主网钱包的私钥或助记词写进 <code>.env</code>，提交前用 <code>git status</code> 确认 <code>.env</code> 没有被加入。</p>')}

<h2>5. 按方向选先做哪几个</h2>
<p>七个 Demo 不需要全做。按你在首页选的学习路线，先做下表里的两三个；其余的读一遍“一句话理解”和“与生产系统的差距”就够。</p>
${tbl(['学习路线', '先做', '理由'], [
  ['后端与钱包', '<a href="#m15-1">M15.1</a>、<a href="#m15-2">M15.2</a>、<a href="#m15-5">M15.5</a>', '提币状态机、nonce、双分录账本、充提对账、风控筛查，都是钱包和交易所后端每天写的代码'],
  ['交易所', '<a href="#m15-2">M15.2</a>、<a href="#m15-3">M15.3</a>、<a href="#m15-4">M15.4</a>', '覆盖 CEX 撮合与账本、DEX 报价与拆单、预测市场的铸造型撮合'],
  ['合约开发', '<a href="#m15-3">M15.3</a>、<a href="#m15-4">M15.4</a>、<a href="#m15-7">M15.7</a>', '三个 Foundry 工程：单元、负面、模糊、不变量测试的完整写法'],
  ['Agent', '<a href="#m15-6">M15.6</a>', '规划器、策略引擎、票据签名器和审计日志的完整闭环，并能复现提示注入'],
  ['研究与数据', '<a href="#m15-5">M15.5</a>', '沿转账图往回追的 KYT 评分，以及从链上拉 Transfer 事件'],
  ['安全', '<a href="#m15-1">M15.1</a>、<a href="#m15-5">M15.5</a>、<a href="#m15-6">M15.6</a>', '风控限额、默认拒绝的策略、哈希链审计日志、注入防护：都是“出事时谁来兜底”的问题']
])}

<h2>6. 从 Demo 到毕业项目</h2>
<p><a href="#m16">M16 综合毕业项目</a>要求把合约、前端、后端或索引、钱包与运维、安全、合规六层接成一个能上线的产品。Demo 只覆盖其中一两层，所以它是起点，不是答案。推荐的做法：</p>
${steps([
  '选一个和你方向一致的 Demo，跑通测试和演示脚本，能讲清每个测试证明了什么。',
  '做完这篇文章“动手扩展”里的至少两项，并让测试重新通过。',
  '对照文章最后的“与生产系统的差距”表，挑出毕业项目要补的部分（例如把内存存储换成 PostgreSQL、加前端、加监控）。',
  '回到来源模块的实战设计篇，按它的架构、数据模型和威胁模型写毕业项目的设计文档，再按 <a href="#m16-1">M16.1</a> 的交付物清单推进。'
])}
${call('info', '<p>Demo 文章里的数字（金额、额度、分数、Gas）都来自 Demo 的默认配置和真实运行输出，用来练习手算。它们是示例，不是生产参数。学习路线和作品集规划见 <a href="#m00-7">M00.7</a>。</p>')}
` });

const GH = 'https://github.com/ocean-8848/web3-101/tree/main/examples/m08-custody-wallet';
CUR = 'm15-1';
addCh({ id: 'm15-1', nav: '托管钱包', title: 'M15.1 托管钱包（TypeScript + viem）', desc: '本地跑通托管钱包：HD 地址、提币状态机、风控、nonce 与加速', html: `
<h1>M15.1 托管钱包（TypeScript + viem）</h1>
${meta(['在本地 anvil 链上跑通托管钱包 Demo，并读懂每一行输出。', '读懂 5 个核心文件：HD 派生、风控策略、提币状态机、nonce 管理器、EIP-1559 费用。', '用单元测试和端到端脚本验证自己的改动，并说出 Demo 和生产系统的差距。'], '<a href="#m08-10">M08.10 实战·设计</a>、<a href="#m08-11">M08.11 实战·实现</a>', ['hdpath', 'nonce', 'eip1559'])}
${beginner(`<p><strong>anvil</strong>：Foundry 工具包里的本地以太坊链。启动后立刻有 10 个各持 10000 ETH 的测试账户，chain id 是 31337。链上的钱没有价值，可以随便试。</p>
<p><strong>viem</strong>：TypeScript 的以太坊库。本 Demo 用它派生地址、签名交易、调用 JSON-RPC。</p>
<p><strong>tsx</strong>：直接运行 TypeScript 文件的工具，不需要先编译成 JavaScript。</p>
<p><strong>单元测试（Unit Test）</strong>：只测一小段纯逻辑的测试，不连网络、不连链。本 Demo 用 Node.js 自带的 <code>node:test</code>。</p>
<p><strong>端到端测试（End-to-End Test，e2e）</strong>：把整个流程连起来，对着一条真实运行的链从头跑到尾。</p>
<p><strong>交易池（Mempool）</strong>：节点里“已收到、还没打包”的交易队列。交易卡在这里，就叫卡单。</p>`)}

<h2>1. 一句话理解</h2>
${one('这个 Demo 把 <a href="#m08-10">M08.10</a> 设计的托管钱包缩小成约 400 行 TypeScript：从助记词派生充值地址，提币经过风控、nonce 分配、EIP-1559 定价、签名、广播和确认，卡单时用同一 nonce 加价替换。它在你电脑上的 anvil 链上跑完整个流程。')}
${call('analogy', `<p>把它想成<strong>飞行模拟器</strong>。驾驶舱的仪表、检查单和操作顺序都和真飞机一样：起飞前检查（风控）、申请跑道编号（nonce）、按天气定油量（费用）、起飞（广播）、落地确认（回执）。你可以故意制造故障（关掉自动出块、删掉交易），练习处理流程。</p>
<p>类比的局限：模拟器里没有乘客，也没有真实的钱。真实系统还要多人审批、独立签名域、数据库持久化和对账，这些在 <a href="#m08-11">M08.11</a> 里，本 Demo 故意省略（见第 10 节）。</p>`)}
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
], 'Demo 的五个源文件以提币服务为中心，私钥和存储用简化方案替代，审批、扫描、归集和对账被省略，整个流程跑在本地 anvil 链上', 'm15-1')}
<p>代码在 GitHub：<a href="${GH}" target="_blank" rel="noopener noreferrer">examples/m08-custody-wallet</a>。克隆仓库后，所有命令都在这个目录里执行。</p>

<h2>2. Demo 做了什么：和设计篇一一对应</h2>
<p>设计篇 <a href="#m08-10">M08.10</a> 定义了需求、状态机和数据表；实现篇 <a href="#m08-11">M08.11</a> 用 Go 给出了生产级的关键代码。本 Demo 不重复它们，只把其中<strong>能在一台电脑上验证</strong>的部分写成可运行代码。</p>
${tbl(['Demo 文件', '实现的内容', '对应的设计'], [
  ['<code>src/hd.ts</code>', '从 BIP-39 助记词按 <code>m/44′/60′/0′/0/i</code> 派生充值地址；同一用户永远同一地址', 'M08.10 第 2 节“功能：地址”；原理见 <a href="#m08-2">M08.2</a>'],
  ['<code>src/policy.ts</code>', '单笔限额、每日限额（按 UTC 日期）、地址白名单', 'M08.10 状态机的 RISK 步骤；M08.11 第 8.4 节签名域限额'],
  ['<code>src/withdrawal.ts</code>', '提币状态机；requestId 幂等；先保存签好的交易再广播；加速时记下同一 nonce 的所有哈希', 'M08.10 第 4 节状态机，<code>withdrawal</code> / <code>chain_tx</code> 表'],
  ['<code>src/nonce.ts</code>', '本地分配 nonce、归还与空洞、链上重新同步、卡单检测', '<a href="#m08-6">M08.6 Nonce 管理</a>；M08.11 第 8.3 节'],
  ['<code>src/fees.ts</code>', 'EIP-1559：建议费用、成交单价、最大手续费、加速时上调', '<a href="#m08-7">M08.7 Gas 策略</a>'],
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
], '代码结构图：e2e 脚本调用 config 和提币服务，提币服务依赖 policy、nonce、fees 和 ChainPort 接口，只有 chain.ts 通过 JSON-RPC 连接 anvil', 'm15-1')}
${code('TEXT', `
m11-custody-wallet/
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
…
== 2. 提币：正常、重复提交、超单笔限额、非白名单
w-001 0.5 → 冷钱包：confirmed  nonce 0  maxFee 4 gwei  tip 2 gwei
   区块 2  baseFee 0.875175 gwei  成交单价 2.875175 gwei  gasUsed 21000  手续费 0.000060378675 ETH
…
== 3. 卡单：关闭自动出块，交易停在交易池里
…
加速后 maxFee 4.50042 gwei  tip 2.4 gwei  新哈希 0x0bd2…
…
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
<p>下面的代码片段直接复制自仓库文件，没有改写；省略的部分用“…省略”注释标出。建议在编辑器里打开同一个文件对照着读。</p>

<h3>6.1 hd.ts：一个助记词，无数个充值地址</h3>
<p>派生路径的原理见 <a href="#m08-2">M08.2 助记词与 HD 钱包</a>。这里只需要知道：路径最后一段 <code>i</code> 不同，地址就不同；同样的助记词和同样的 <code>i</code>，永远得到同样的地址。</p>
${code('TYPESCRIPT', `
export const DEPOSIT_INDEX_BASE = 10;
// …省略 13 行：pathOf、deriveAddress
export function depositAddressOf(mnemonic: string, userNo: number): { index: number; path: string; address: Address } {
  const index = DEPOSIT_INDEX_BASE + userNo;
  return { index, path: pathOf(index), address: deriveAddress(mnemonic, index) };
}
`)}
<p>为什么从 index 10 开始？anvil 已经给 index 0–9 各充了 10000 ETH。如果用户 1 的充值地址是 index 1，它一开始就有 10000 ETH，你分不清哪些钱是“充值”进来的。生产系统用单独的 xpub（例如 <code>m/44′/60′/1′</code>）给充值地址，完全不和热钱包共用路径。</p>

<h3>6.2 policy.ts：三道风控检查</h3>
<p>检查顺序是：金额 → 白名单 → 单笔限额 → 每日限额。前面三项只读不写；最后一项通过时才占用额度，所以被拒绝的提币不会白占额度。</p>
${code('TYPESCRIPT', `
  check(id: string, to: Address, amount: bigint, now = new Date()): PolicyResult {
    if (amount <= 0n) return { ok: false, reason: '金额必须大于 0' };
    if (!this.allow.has(getAddress(to))) return { ok: false, reason: \`地址不在白名单: \${to}\` };
    if (amount > this.cfg.perTxLimit) return { ok: false, reason: '超过单笔限额' };
    if (!this.limiter.consume(id, amount, now)) return { ok: false, reason: '超过每日限额' };
    return { ok: true };
  }
`)}
<p>每日额度按提币 id 记账。同一个 id 重复检查只扣一次；提币在广播前失败时，用 <code>release</code> 退回额度。这对应 M08.11 签名域里的 <code>ConsumeOnce</code>。计数器 <code>DailyLimiter</code> 的完整实现见 <a href="https://github.com/ocean-8848/web3-101/blob/main/examples/m08-custody-wallet/src/policy.ts">src/policy.ts</a>。</p>

<h3>6.3 withdrawal.ts：状态机就是一张表</h3>
<p>状态机的全部规则写在 <code>NEXT</code> 这张表里。<code>transition</code> 只做一件事：查表，不合法就抛错。这样任何代码路径都不能把提币推到错误的状态。</p>
${code('TYPESCRIPT', `
// 合法的状态转换。不在表里的转换一律抛错。broadcast → broadcast 表示“加速替换”。
export const NEXT: Record<Status, Status[]> = {
  requested: ['risk_checked', 'failed'],
  risk_checked: ['signed', 'failed'],
  signed: ['broadcast'],            // 已签名不能回退，也不能直接作废：只能广播（或重播）
  broadcast: ['broadcast', 'confirmed', 'failed'],
  confirmed: [],
  failed: [],
};
// …省略 12 行：Withdrawal 记录的字段
export function transition(w: Withdrawal, to: Status, note?: string): void {
  if (!NEXT[w.status].includes(to)) throw new Error(\`非法状态转换: \${w.status} → \${to}\`);
  w.history.push({ from: w.status, to, note });
  w.status = to;
}
`)}
<p>生产系统里 <code>transition</code> 是一条数据库条件更新：<code>UPDATE withdrawal SET status = 新状态 WHERE id = ? AND status = 旧状态</code>（M08.11 第 8.3 节的 <code>Repo.transit</code>）。两个 worker 同时推进同一笔提币，只有一个能成功。</p>

<h3>6.4 签名与广播：先保存，再广播</h3>
${code('TYPESCRIPT', `
  async sign(w: Withdrawal): Promise<void> {
    const nonce = await this.nonces.allocate(this.chain.hotAddress);
    try {
      // …省略 2 行：算费用、签名得到 raw
      Object.assign(w, { nonce, fees, raw });
      w.hashes.push(keccak256(raw)); // 交易哈希 = keccak256(签好的交易字节)，广播前就能算出
      transition(w, 'signed', \`nonce \${nonce}\`);
    } catch (e) {
      if (!this.nonces.release(this.chain.hotAddress, nonce)) w.reason = \`nonce \${nonce} 留下空洞，需要填洞\`;
      // …省略 1 行：进入 failed
    }
  }

  // …省略 11 行：broadcast。发送失败时保持 signed，下次用同一份 raw 重播
`)}
<p>读这段代码时注意三点：</p>
${steps([
  '<strong>交易哈希在广播前就确定了。</strong>哈希是签好的交易字节的 keccak256。所以签名后马上记下哈希，广播超时也能用哈希查结果。',
  '<strong>签名失败要归还 nonce。</strong><code>release</code> 返回 false 表示这个 nonce 后面还有更大的 nonce 已经分配出去，退回会留下空洞，需要发一笔“0 转账给自己”来填。',
  '<strong>广播失败不改状态。</strong>停在 signed，下次用同一份 <code>raw</code> 重播。同一笔已签名交易重复广播是安全的：链上最多执行一次。'
])}

<h3>6.5 nonce.ts：本地分配，不每次问链</h3>
<p>为什么不每次都用 <code>eth_getTransactionCount(pending)</code>？因为两个并发请求可能同时读到同一个值，签出两笔 nonce 相同的交易，其中一笔会被替换掉（详见 <a href="#m08-6">M08.6</a>）。Demo 只在第一次读链，之后在本地递增，并让同一地址的分配排队执行。</p>
${code('TYPESCRIPT', `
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
`)}
<p>卡单检测只看两个条件：广播已经超过阈值时间；这个 nonce 还没被链上消耗（大于等于链上的 latest nonce）。被节点丢弃的交易和费用太低的交易，处理方法一样。代码见 <a href="https://github.com/ocean-8848/web3-101/blob/main/examples/m08-custody-wallet/src/nonce.ts">src/nonce.ts</a> 的 <code>stuck</code>。</p>

<h3>6.6 fees.ts：EIP-1559 的四个公式</h3>
<p>EIP-1559 交易有两个费用字段：<code>maxFeePerGas</code>（每单位 gas 最多付多少）和 <code>maxPriorityFeePerGas</code>（给出块者的小费）。原理见 <a href="#m08-7">M08.7 Gas 策略</a> 和 <a href="#lab-eip1559">EIP-1559 实验</a>。</p>
${code('TYPESCRIPT', `
// 经验公式：maxFee = 2 × baseFee + tip。
// …省略 1 行：2 倍约能扛连续 6 个满块
export function suggestFees(baseFee: bigint, tier: Tier = 'standard'): Fees {
  const tip = TIP_BY_TIER[tier];
  return { maxFeePerGas: 2n * baseFee + tip, maxPriorityFeePerGas: tip };
}
// …省略 14 行：effectiveGasPrice = min(maxFee, baseFee + tip)；maxFeeCost = gasLimit × maxFee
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
<p><code>speedUp</code> 用同一个 nonce、更高的费用重新签名并广播，然后把新哈希追加到 <code>hashes</code>（见 <a href="https://github.com/ocean-8848/web3-101/blob/main/examples/m08-custody-wallet/src/withdrawal.ts">src/withdrawal.ts</a>）。旧交易和新交易只有一笔能上链，因为它们的 nonce 相同。</p>
<p>e2e 脚本用 anvil 的测试接口制造卡单：先 <code>setAutomine(false)</code> 关闭自动出块，交易就停在交易池里；用 <code>nonces.stuck</code> 发现超时后调用 <code>speedUp</code>，再 <code>mine</code> 手动出一个块。代码见 <a href="https://github.com/ocean-8848/web3-101/blob/main/examples/m08-custody-wallet/scripts/e2e.ts">scripts/e2e.ts</a>，调用顺序见下图。</p>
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
const ANVIL_ADDRESSES = new Set(Array.from({ length: 10 }, (_, i) => deriveAddress(ANVIL_MNEMONIC, i)));
// …省略 12 行：Config 类型；读取 MNEMONIC、PRIVATE_KEY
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
  // …省略 8 行：提交、加速，断言 nonce 不变、费用变高、两个哈希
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
  ['服务器只持 xpub；私钥在独立签名域（MPC / HSM），签名域自己解码交易再校验', '进程内用助记词或私钥直接签名', '<a href="#m08-10">M08.10</a> 第 4 节、<a href="#m08-11">M08.11</a> 第 8.4 节、<a href="#m08-5">M08.5 MPC</a>'],
  ['PostgreSQL 持久化；状态推进用条件更新防并发；raw 交易落库后再广播', '内存 <code>Map</code>，进程退出全部丢失', 'M08.10 第 6 节、M08.11 第 8.3 节'],
  ['多级人工审批，审批凭证由签名域验证', '只有自动风控（限额 + 白名单）', 'M08.10 第 4 节'],
  ['ERC-20、BTC、Tron 等多链适配器', '只做 ETH 原生转账，gas 固定 21000', 'M08.11 第 8.1 节'],
  ['充值扫描、确认数、重组回滚、归集', '只派生地址和查余额', 'M08.11 第 8.2、8.5 节'],
  ['nonce 存数据库；空洞自动填补；取消交易；加速次数上限后转人工', '内存分配；只检测空洞；手动触发加速', '<a href="#m08-6">M08.6</a>'],
  ['费用来自 <code>eth_feeHistory</code> 分位数，有封顶和预算告警', '固定小费档位（示例值）', '<a href="#m08-7">M08.7</a>'],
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
  { q: 'w-004 加速后，节点先打包了旧交易（第一个哈希）。Demo 会怎样处理这笔提币？', o: ['标记为 failed，因为数据库只认最新的哈希，而最新的哈希没有上链，要重新提交', '再加速一次，直到最新的哈希被打包为止', '标记为 confirmed，因为 confirm 检查同一 nonce 的所有哈希', '重新分配一个 nonce 再发一次，保证用户能收到款'], a: 2, why: '旧交易和新交易转的是同一笔钱、同一个 nonce，哪个上链都代表提币完成。只盯最新哈希会误判失败；重新分配 nonce 会重复打款。' },
  { q: '限额：单笔 1 ETH、每日 2 ETH。今天已经成功提了 1.3 ETH。下一笔 0.9 ETH 被拒绝后，再提 0.7 ETH 会怎样？', o: ['通过，被拒绝的 0.9 不占额度，1.3 + 0.7 = 2.0 不超过 2', '拒绝，被拒绝的提币也占额度，1.3 + 0.9 + 0.7 &gt; 2', '拒绝，因为 0.7 ETH 超过了单笔限额', '通过，但要等第二天'], a: 0, why: '每日额度只在全部检查通过时才占用，被拒绝的提币不占额度。2.0 等于上限，不大于上限，所以通过。' },
  { q: '为什么 WithdrawalService 依赖 ChainPort 接口，而不是直接调用 viem？', o: ['viem 不支持 EIP-1559 交易，需要自己在接口后面实现手续费计算和签名', '单元测试可以换成内存假链，不需要 anvil；以后换链或签名域也不用改状态机', '多一层接口可以缓存链上结果，让每笔提币的确认速度更快', 'TypeScript 要求这样写'], a: 1, why: '接口把“和链打交道”的部分隔离出来。测试时换成假链，生产时可以换成调用签名域的实现，这和 M08.11 的 chain.Adapter 是同一个思路。' },
  { q: '在 Sepolia 上运行 e2e，并设置 MNEMONIC 为 anvil 的测试助记词，结果是？', o: ['正常运行，只是余额为 0，要先去水龙头领 Sepolia 测试币才能继续', '脚本拒绝运行，因为 chain id 不是 31337 却用了公开钥匙', '自动换成随机助记词，并把新地址打印出来等待充值', '只跳过卡单演示，其余步骤照常用这组助记词执行'], a: 1, why: 'config.ts 用地址识别 anvil 的 10 个公开账户。chain id 不是 31337 时，用这些账户一律抛错。' },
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
