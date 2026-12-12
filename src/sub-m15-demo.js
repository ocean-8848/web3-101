/* ---------- M10 子文章（9）：m04-79 动手 Demo：AMM 池与拆单路由（Solidity + Go） ---------- */
(() => {

const REPO = 'https://github.com/ocean-8848/web3-101/tree/main/examples/m10-dex-router';

CUR = 'm04-79';
addCh({ id: 'm04-79', nav: '动手：池与拆单路由', title: 'M10.9 动手：可运行 Demo——AMM 池与拆单路由（Solidity + Go）', desc: '两个恒定乘积池上链，Go 路由器读储备算最优拆单，本地 anvil 跑通', html: `
<h1>M10.9 动手：可运行 Demo——AMM 池与拆单路由（Solidity + Go）</h1>
${meta(['在本地 anvil 上部署两个同交易对、不同深度的恒定乘积池，并用 Foundry 测试证明滑点保护、截止时间、重入锁和“k 不减”。', '读懂一个只用 Go 标准库的路由器：手工编码 eth_call、在同一区块读储备、用三分搜索求最优拆单、按净输出选方案。', '亲手算出“全给一个池子”和“按 2 : 1 拆单”的差距，并说清这个 Demo 和生产级聚合器还差什么。'], '前置：<a href="#m04-77">M10.7 实战·设计</a>、<a href="#m04-78">M10.8 实战·实现</a>、<a href="#m02-10">M05.2 AMM 深入</a>', ['route'])}
${beginner(`<p><strong>Foundry</strong>：一套 Solidity 开发工具。<code>forge</code> 编译、测试、运行部署脚本；<code>anvil</code> 在本机启动一条私有测试链；<code>cast</code> 在命令行里发交易、读合约。</p>
<p><strong>anvil 默认账户</strong>：anvil 启动时自带 10 个有余额的账户，私钥是公开的。它们只能用在本地链（chain id 31337），放到任何公开网络都会被立刻盗空。</p>
<p><strong>eth_call</strong>：JSON-RPC 方法，让节点在某个区块的状态上“假装执行”一次调用并返回结果，不上链、不花 gas。</p>
<p><strong>函数选择器（Function Selector）</strong>：函数签名（如 <code>getReserves()</code>）做 Keccak-256 哈希后的前 4 个字节。调用合约时，calldata 的开头就是它。</p>
<p><strong>wei 与 18 位小数</strong>：链上没有小数。1 个 tETH 在合约里记作 1 后面 18 个 0，Go 里用 <code>math/big</code> 的整数保存。</p>
<p><strong>三分搜索（Ternary Search）</strong>：在一个“只有一个山顶”的函数上找最大值的方法：每轮比较两个三等分点，丢掉较差的三分之一。</p>`)}

<h2>1. 一句话理解</h2>
${one('本篇把 M10.7/M10.8 的聚合器缩成一个能在笔记本上跑的小项目：链上部署两个同交易对、深度 2 : 1 的 x·y=k 池子；链下的 Go 路由器在同一个区块上读两池储备，算出“给 A 多少、给 B 多少”能换到最多，再让池子合约自己算一遍来核对，最后给出每一腿的最少收到数量。')}
${call('analogy', `<p>像两个同价的加油站：大站有 2 个油罐，小站有 1 个。你要加满一整辆油罐车。全在大站加，越加油价涨得越快；按油罐数 2 : 1 分开加，两边的价格涨得一样慢，总花费最少。路由器就是那个先打电话问清两站存量（读储备），再算出分配比例的调度员。</p>
<p>类比的局限：加油站的价格不会在你开车过去的路上被别人改掉；链上池子的价格每个区块都可能变，所以每一腿都要写进最少收到数量（minAmountOut）和截止时间（deadline）。</p>`)}
${art('一图看懂：两个池子在链上，路由器在链下只读，拆单比全给一池多换 8,470 tUSD', 660, 340, [
  S.zone(10, 28, 270, 250, { t: '链上：anvil 本地链' }),
  S.zone(380, 28, 270, 250, { t: '链下：Go 路由器（只读）' }),
  S.box(24, 62, 242, 62, { k: 'info', icon: 'db', t: '池 A（深）', s: '1,000 tETH · 3,000,000 tUSD', mono: 1 }),
  S.box(24, 152, 242, 62, { k: 'info', icon: 'db', t: '池 B（浅）', s: '500 tETH · 1,500,000 tUSD', mono: 1 }),
  S.text(145, 246, '现价都是 3,000，深度 2 : 1', { size: 12.5, anchor: 'middle', dim: 1 }),
  S.box(394, 62, 242, 52, { k: 'tint', icon: 'server', t: 'eth_call 读储备', s: '两个池子都读区块 #3' }),
  S.box(394, 136, 242, 60, { k: 'key', icon: 'cpu', t: 'BestSplit', s: '三分搜索给 A 的数量\n按净输出选方案' }),
  S.box(394, 216, 242, 50, { k: 'ok', icon: 'shield', t: 'minAmountOut', s: '每一腿留 0.5% 滑点底线' }),
  S.arrow(268, 93, 392, 86, { label: '读储备' }),
  S.arrow(268, 183, 392, 100),
  S.arrow(515, 116, 515, 134),
  S.arrow(515, 198, 515, 214),
  S.text(330, 306, '卖 100 tETH：全给 A 得 271,983 tUSD；A 66.67 / B 33.33 得 280,459 tUSD（示例）', { size: 13, anchor: 'middle', mw: 630 }),
  S.text(330, 328, '路由器不签名、不发交易，执行交给用户的钱包', { size: 12, anchor: 'middle', dim: 1 })
], [
  ['flow', '左边是链上状态，右边是链下计算；两条箭头都是只读的 eth_call，固定在同一个区块号上。'],
  ['key', 'BestSplit 是核心：在 0 到 100 tETH 之间找“给 A 多少”使两池总输出最大，再扣掉每次兑换的 gas 比较。'],
  ['risk', '报价在区块 #3 上算出，交易在之后的区块执行；如果有人先成交，minAmountOut 让交易回滚而不是少给钱。'],
  ['limit', '只有一个交易对、两个池子、一跳。多跳路径和 V3 池子见 M10.8。']
], '左侧链上区域有两个池子：池 A 有 1000 tETH 和 300 万 tUSD，池 B 有一半。右侧链下 Go 路由器在同一区块读取两池储备，用三分搜索找最优拆单，输出每一腿的最少收到数量。卖 100 tETH 时拆单比全给池 A 多换约 8470 tUSD。', 'm04-79')}
${recall(`<p>x·y=k 的公式和 0.3% 手续费的推导见 <a href="#m02-10">M05.2 AMM 深入</a>；为什么拆单能多换、为什么要“扣 gas 比净输出”见 <a href="#m04-72">M10.2 报价与路由</a> 第 5、6 节；完整的聚合器架构（索引器、快照、多跳、/swap-tx 模拟）见 <a href="#m04-77">M10.7</a> 和 <a href="#m04-78">M10.8</a>。本篇不重复这些推导，只带你把最小版本跑起来、读懂每一行。</p>`)}
${call('info', `<p>完整代码在仓库的 <a href="${REPO}" target="_blank" rel="noopener"><code>examples/m10-dex-router</code></a>。下文的代码片段都是从这些文件里原样摘出来的，命令输出是在全新 anvil 上真实运行的结果。</p>`)}

<h2>2. 这个 Demo 对应设计篇的哪一部分</h2>
<p>M10.7 设计了一个生产级聚合器后端。本 Demo 保留它的“骨架”：链上池子、链下读状态、本地复刻公式、拆单、扣 gas、写 minOut。其余部分全部省略，省略了什么写在第 8 节。</p>
${tbl(['设计篇（M10.7 / M10.8）', '本 Demo 里的文件', '简化了什么'], [
  ['V2 风格的池子（链上）', '<code>contracts/src/MiniPair.sol</code>', '储备记在状态里；LP 份额是内部账本，不是 ERC-20'],
  ['索引器：按区块跟 Sync 日志，维护快照', '<code>router/rpc.go</code>：在同一区块号上 eth_call <code>getReserves()</code>', '每次报价现读，不订阅日志，不处理重组'],
  ['<code>amm.GetAmountOut</code>（big.Int）', '<code>router/amm.go</code>', '只有 V2 公式'],
  ['路径搜索 + 贪心拆单', '<code>router/split.go</code>：两池之间三分搜索', '只有一跳、两个池子'],
  ['按扣 gas 后的净输出选方案', '<code>BestSplit</code> 比较 Net = 总输出 − 兑换次数 × gas', 'gas 由命令行参数给出'],
  ['/swap-tx 构造并模拟', '打印每一腿的 <code>swap(...)</code> 参数，并用链上 <code>getAmountOut</code> 核对', '没有 HTTP 接口，没有路由合约']
])}

<h2>3. 代码结构</h2>
${art('一图看懂：两个工程，合约管钱，路由器只算账', 660, 330, [
  S.zone(10, 28, 640, 120, { t: 'contracts/（Solidity + Foundry）' }),
  S.zone(10, 178, 640, 120, { t: 'router/（Go 标准库）' }),
  S.box(24, 56, 180, 72, { k: 'tint', mono: 1, icon: 'code', t: 'DeployPools.s.sol', s: '部署 2 种币 + 2 个池\n注入流动性' }),
  S.box(236, 56, 190, 72, { k: 'key', mono: 1, icon: 'lock', t: 'MiniPair.sol', s: 'swap · getAmountOut\n加减流动性 · 重入锁' }),
  S.box(458, 56, 178, 72, { k: 'tint', mono: 1, icon: 'coin', t: 'TestToken.sol', s: '最小 ERC-20\n只有部署者能增发' }),
  S.arrow(206, 92, 234, 92),
  S.arrow(428, 92, 456, 92),
  S.box(24, 206, 140, 72, { k: 'info', mono: 1, icon: 'globe', t: 'rpc.go', s: 'JSON-RPC\n手工 ABI 编解码' }),
  S.box(186, 206, 140, 72, { k: 'tint', mono: 1, icon: 'gear', t: 'main.go', s: '读参数 · 打印\n链上核对' }),
  S.box(348, 206, 140, 72, { k: 'key', mono: 1, icon: 'cpu', t: 'split.go', s: 'BestSplit\n三分搜索' }),
  S.box(510, 206, 126, 72, { k: 'info', mono: 1, icon: 'hash', t: 'amm.go', s: 'GetAmountOut\n与合约逐位相同' }),
  S.arrow(184, 242, 166, 242),
  S.arrow(328, 242, 346, 242),
  S.arrow(490, 242, 508, 242),
  S.route([[94, 204], [94, 160], [300, 160], [300, 130]], { k: 'info', dash: 1, label: 'eth_call' }),
  S.text(330, 318, 'MiniPair.t.sol 与 router_test.go 各测一边：同一个数 271,983.268… 出现在两边的测试里', { size: 12.5, anchor: 'middle', mw: 630 })
], [
  ['flow', 'main.go 通过 rpc.go 读链上的 MiniPair，再把储备交给 split.go；split.go 每试一个比例都调用 amm.go。'],
  ['key', 'amm.go 的整数公式必须和 MiniPair 的 _amountOut 逐位相同，否则报价和成交对不上。'],
  ['risk', '资金只在 MiniPair 里流动。路由器没有私钥，最坏情况是报错，不会丢钱。'],
  ['limit', '没有路由合约：拆单的两腿是两笔独立交易，第二笔可能在第一笔之后失败。']
], '上方是 contracts 工程：部署脚本创建 MiniPair 池子，池子调用 TestToken 转账。下方是 router 工程：rpc.go 用 eth_call 读池子，main.go 调用 split.go，split.go 调用 amm.go。两边的测试使用同一个数核对公式。', 'm04-79')}
${code('TEXT', `
m10-dex-router/
├── .env.example                 # RPC_URL、池子地址、测试网私钥（留空）
├── contracts/                   # Foundry 工程
│   ├── foundry.toml
│   ├── src/MiniPair.sol         # 恒定乘积池
│   ├── src/TestToken.sol        # 测试用最小 ERC-20
│   ├── test/MiniPair.t.sol      # 单元测试 + 模糊测试
│   └── script/DeployPools.s.sol # 部署两个池子
└── router/                      # Go 路由器，只用标准库（go 1.22）
    ├── main.go  rpc.go  amm.go  split.go  units.go
    └── router_test.go           # 离线测试
`)}

<h2>4. 跑起来：从测试到端到端报价</h2>
<p>需要先装好 Foundry（<code>forge</code> <code>anvil</code> <code>cast</code>）和 Go 1.22 以上。所有命令都在本机运行，不需要任何测试币。</p>
${steps([
  '<strong>安装 forge-std 并跑合约测试。</strong> <code>lib/</code> 不进 git，第一次要自己装。',
  '<strong>跑 Go 测试。</strong> 用固定储备和本机的假 RPC，不需要 anvil，也不需要网络。',
  '<strong>另开终端启动 anvil。</strong> 默认地址 <code>http://127.0.0.1:8545</code>，chain id 31337。',
  '<strong>运行部署脚本。</strong> 它部署 tETH、tUSD 和两个池子，并打印地址。在全新的 anvil 上地址总是相同的。',
  '<strong>运行路由器。</strong> 传入两个池子地址和卖出数量。'
])}
${code('BASH', `
# 1. 合约测试
cd examples/m10-dex-router/contracts
forge install foundry-rs/forge-std --no-git
forge test -vv

# 2. 路由器离线测试
cd ../router
go test ./... -v

# 3. 另一个终端
anvil

# 4. 部署（本地链自动使用 anvil 公开测试私钥）
cd ../contracts
forge script script/DeployPools.s.sol --rpc-url http://127.0.0.1:8545 --broadcast

# 5. 报价：卖 100 tETH
cd ../router
go run . -pool-a 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0 \\
         -pool-b 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9 \\
         -sell tETH -amount 100
`)}
<p>第 4 步的日志和第 5 步的完整输出如下（真实运行结果）：</p>
${code('TEXT', `
== Logs ==
  tETH   0x5FbDB2315678afecb367f032d93F642f64180aa3
  tUSD   0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
  POOL_A 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
  POOL_B 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9

链 ID 31337 · 区块 #3 · RPC http://127.0.0.1:8545
池 A 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0  储备 1,000.00 tETH / 3,000,000.00 tUSD  现价 3000.00 tUSD/tETH
池 B 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9  储备 500.00 tETH / 1,500,000.00 tUSD  现价 3000.00 tUSD/tETH

卖出 100.0000 tETH，每次 swap 的 gas 折合 6.00 tUSD

方案               给 A (tETH)       给 B (tETH)           总输出 (tUSD)              扣 gas 后
全给 A               100.0000           0.0000         271,983.2681         271,977.2681
全给 B                 0.0000         100.0000         249,374.6873         249,368.6873
最优拆单                66.6666          33.3333         280,458.8360         280,446.8360

选中：最优拆单（A 占 66.66%）。比最好的单池（全给 A）多得 8,469.5678 tUSD
链上核对 池 A getAmountOut = 186972557354114114100461 wei，本地 = 186972557354114114100461 wei → 一致
链上核对 池 B getAmountOut = 93486278677641840140959 wei，本地 = 93486278677641840140959 wei → 一致

滑点 50 bps，交易参数：
  池 A swap(tokenIn=tETH, amountIn=66666666666518421103, minAmountOut=186037694567343543529958)
  池 B swap(tokenIn=tETH, amountIn=33333333333481578897, minAmountOut=93018847284253630940254)
`)}
${mm('一次报价的调用链：所有读取都固定在区块 3', `
sequenceDiagram
  participant R as Go 路由器
  participant N as anvil 节点
  participant P as 池子合约 A 和 B
  R->>N: eth_chainId 和 eth_blockNumber
  N-->>R: 31337 与区块 3
  R->>N: eth_call token0 token1 getReserves 区块 3
  N->>P: 在区块 3 的状态上执行只读调用
  P-->>N: 储备 按 32 字节一个 word 编码
  N-->>R: 返回十六进制字节
  Note over R: 本地 BestSplit 三分搜索 约 100 轮
  R->>N: eth_call getAmountOut 两腿 区块 3
  N-->>R: 链上结果 与本地逐位比较
  Note over R: 打印每一腿的 minAmountOut
`, [
  ['flow', '路由器先拿到区块号，之后的每一次 eth_call 都带上这个区块号，而不是 latest。'],
  ['key', '两个池子必须在同一个区块上读。用 latest 分两次读，中间可能出了新区块，两池状态就不是同一时刻的。'],
  ['fail', '池子地址写错、RPC 不通或返回字节太短时，路由器直接报错退出，不会用残缺的数据报价。'],
  ['limit', '每次报价都要 7 次以上 RPC 往返。生产系统改用索引器维护内存快照，报价时不再访问节点。']
])}
${tryit(`<p><strong>亲手执行这两腿，再看滑点保护生效。</strong></p>
<ol>
<li>用 README 里的 <code>cast send</code> 命令，按上面打印的参数先后在池 A、池 B 执行 <code>swap</code>（本地链用 anvil 公开私钥）。</li>
<li>预期：两笔都 <code>status 1 (success)</code>；钱包收到的 tUSD 增加 186,972.557… 和 93,486.278…，与报价逐位相同。</li>
<li>把池 A 那条命令原样再发一次。预期：交易被拒绝，错误是 <code>Slippage(165004904413275545572910, 186037694567343543529958)</code>。第一笔已经把池 A 的价格压低，同样 66.67 tETH 只能换 165,004.90 tUSD，低于底线。</li>
<li>再运行一次路由器。预期：两个池子的现价都显示 <code>2637.21</code>。最优拆单让两池成交后的价格相等。</li>
</ol>`)}

<h2>5. 合约关键代码：MiniPair</h2>
<p>MiniPair 只有一个职责：保管两种代币的储备，按 x·y=k 兑换。下面三段代码分别是公式、重入锁和 swap 本身。</p>
<h3>5.1 公式：与 Uniswap V2 相同，向下取整</h3>
${code('SOLIDITY', `
    /// x·y=k 的输出公式（与 Uniswap V2 的 getAmountOut 相同）
    /// out = in·997·rOut / (rIn·1000 + in·997)
    function _amountOut(uint256 amountIn, uint256 rIn, uint256 rOut) internal pure returns (uint256) {
        if (amountIn == 0) revert ZeroAmount();
        require(rIn > 0 && rOut > 0, "MiniPair: no liquidity");
        uint256 inWithFee = amountIn * (10_000 - FEE_BPS);
        return inWithFee * rOut / (rIn * 10_000 + inWithFee);
    }
`)}
<p>代码用万分之一（<code>FEE_BPS = 30</code>）表示 0.3%。分子分母同时乘以 10，结果和注释里的 997/1000 写法逐位相同。整数除法向下取整，舍掉的零头留在池子里，对 LP 有利。</p>
<h3>5.2 重入锁与 swap</h3>
${code('SOLIDITY', `
    /// 重入锁：函数执行期间再次进入任何带 lock 的函数都会失败
    modifier lock() {
        if (unlocked != 1) revert Locked();
        unlocked = 2;
        _;
        unlocked = 1;
    }
`)}
${code('SOLIDITY', `
    /// 兑换：卖出 amountIn 个 tokenIn，至少拿回 minAmountOut 个另一种代币，否则整笔回滚
    function swap(address tokenIn, uint256 amountIn, uint256 minAmountOut, address to, uint256 deadline)
        external
        lock
        ensure(deadline)
        returns (uint256 amountOut)
    {
        if (amountIn == 0) revert ZeroAmount();
        bool zeroForOne = tokenIn == token0;
        (uint256 rIn, uint256 rOut) = _orderedReserves(tokenIn);

        amountOut = _amountOut(amountIn, rIn, rOut);
        if (amountOut < minAmountOut) revert Slippage(amountOut, minAmountOut); // 滑点保护

        uint256 kBefore = reserve0 * reserve1;
        if (zeroForOne) _update(reserve0 + amountIn, reserve1 - amountOut);
        else _update(reserve0 - amountOut, reserve1 + amountIn);
        assert(reserve0 * reserve1 >= kBefore); // 不变量：每次兑换后 k 不会变小（手续费留在池里）

        _pull(tokenIn, amountIn);
        address tokenOut = zeroForOne ? token1 : token0;
        require(IERC20Like(tokenOut).transfer(to, amountOut), "MiniPair: transfer out");
        emit Swap(msg.sender, to, tokenIn, amountIn, amountOut);
    }
`)}
${mm('swap 的检查顺序：任何一步不通过，整笔交易回滚', `
flowchart TB
  A["调用 swap"] --> L{"重入锁空闲？"}
  L -->|"否"| X1["回滚 Locked"]:::risk
  L -->|"是"| D{"已过 deadline？"}
  D -->|"是"| X2["回滚 Expired"]:::risk
  D -->|"否"| C["按 x·y=k 算 amountOut"]
  C --> M{"amountOut ≥ minAmountOut？"}
  M -->|"否"| X3["回滚 Slippage"]:::risk
  M -->|"是"| U["先更新储备<br/>assert k 不变小"]
  U --> T["收 tokenIn 再发 tokenOut"]:::ok
`, [
  ['flow', '修饰器先执行：lock 在 ensure 前面，所以先检查重入，再检查截止时间。'],
  ['key', '先改储备、后转账（检查-生效-交互）。就算转账时被回调，储备也已经是新值，而且锁还没打开。'],
  ['risk', 'minAmountOut 是用户唯一的价格保护。设成 0 等于接受任何价格，夹子机器人（MEV）最喜欢这种交易。'],
  ['limit', '储备按合约记账，不读 balanceOf。转账扣费代币会让记账和真实余额不一致，本 Demo 不支持。']
])}
<p>addLiquidity 和 removeLiquidity 用同样的 lock 和 ensure。首次注入时份额 = √(x·y) − 1000，那 1000 份永久锁在 <code>address(0)</code>，防止第一个 LP 把单份额价格操纵到极端值；之后的注入只按现有比例收下“配得上”的那部分代币。</p>

<h2>6. 路由器关键代码（Go 标准库）</h2>
<h3>6.1 GetAmountOut：用 big.Int 逐位复刻合约</h3>
${code('GO', `
// GetAmountOut 复刻合约 MiniPair._amountOut，结果与链上逐位相同：
//
//	out = in·9970·rOut / (rIn·10000 + in·9970)   （整数除法向下取整）
//
// 只用 math/big 的整数运算，不用浮点数：浮点数会在第 16 位左右丢精度。
func GetAmountOut(amountIn, rIn, rOut *big.Int) *big.Int {
	if amountIn.Sign() <= 0 || rIn.Sign() <= 0 || rOut.Sign() <= 0 {
		return new(big.Int)
	}
	inWithFee := new(big.Int).Mul(amountIn, big.NewInt(10_000-feeBps))
	num := new(big.Int).Mul(inWithFee, rOut)
	den := new(big.Int).Mul(rIn, bpsDenom)
	den.Add(den, inWithFee)
	return num.Quo(num, den)
}
`)}
<p><code>Quo</code> 是向零取整的除法，对非负数等于 Solidity 的向下取整。<code>float64</code> 只有约 15–16 位有效数字，而 100 tETH 已经是 21 位整数，用浮点数会算出与链上不同的结果。</p>
<h3>6.2 BestSplit：三分搜索找山顶</h3>
${code('GO', `
	gross := func(x *big.Int) *big.Int {
		rest := new(big.Int).Sub(amountIn, x)
		return new(big.Int).Add(GetAmountOut(x, a.RIn, a.ROut), GetAmountOut(rest, b.RIn, b.ROut))
	}
	lo, hi := new(big.Int), new(big.Int).Set(amountIn)
	three, two := big.NewInt(3), big.NewInt(2)
	for new(big.Int).Sub(hi, lo).Cmp(two) > 0 {
		third := new(big.Int).Quo(new(big.Int).Sub(hi, lo), three)
		m1 := new(big.Int).Add(lo, third)
		m2 := new(big.Int).Sub(hi, third)
		if gross(m1).Cmp(gross(m2)) < 0 {
			lo = m1 // 山顶在 m1 右边
		} else {
			hi = m2 // 山顶在 m2 左边（相等时也收缩右侧，不影响结果）
		}
	}
`)}
<p>为什么三分搜索可行：每个池子的输出 out(x) 随投入增加，但每多投 1 个 tETH 换到的越来越少（凹函数）。两个凹函数相加还是凹函数，所以“总输出 − 给 A 的数量”的曲线只有一个山顶。每轮丢掉 1/3 区间，100 tETH = 10<sup>20</sup> wei 的区间约 115 轮就缩到 2 wei。</p>
<p>搜索只看总输出（Gross）。拆单固定多付一次 gas，所以搜索结束后，<code>BestSplit</code> 再把“全给 A”“全给 B”“最优拆单”三个方案按 <code>Net</code> 比较：</p>
${code('GO', `
	split = Evaluate("最优拆单", a, b, amountIn, bestX, gasPerSwap)

	best = allA
	for _, p := range []Plan{allB, split} {
		if p.Net.Cmp(best.Net) > 0 {
			best = p
		}
	}
	return allA, allB, split, best
`)}
<h3>6.3 手工编码 eth_call：不用 go-ethereum</h3>
<p>调用无参数的 view 函数时，calldata 只有 4 字节选择器。返回值按 32 字节一个 word 排列：<code>getReserves()</code> 返回两个 word，第 0 个是 reserve0，第 1 个是 reserve1。带参数时，每个参数补齐到 32 字节后接在选择器后面。</p>
${code('GO', `
// EthCall 在指定区块上“假装执行”一次只读调用，返回原始字节
func (c *RPC) EthCall(to, dataHex, block string) ([]byte, error) {
	var h string
	tx := map[string]string{"to": to, "data": "0x" + dataHex}
	if err := c.Call("eth_call", &h, tx, block); err != nil {
		return nil, err
	}
	return hex.DecodeString(strings.TrimPrefix(h, "0x"))
}

// ---------- ABI 手工编解码：每个参数占 32 字节（一个 word） ----------

// encUint 把整数编码成 32 字节、左侧补 0 的十六进制
func encUint(v *big.Int) string { return fmt.Sprintf("%064x", v) }

// encAddr 把 20 字节地址编码成 32 字节（左侧补 12 个 0 字节）
func encAddr(addr string) string {
	return strings.Repeat("0", 24) + strings.ToLower(strings.TrimPrefix(addr, "0x"))
}
`)}
${code('GO', `
// ChainAmountOut 让链上合约自己算 getAmountOut，用来核对本地计算
func ChainAmountOut(c *RPC, pair, tokenIn string, amountIn *big.Int, block string) (*big.Int, error) {
	b, err := c.EthCall(pair, selGetAmountOut+encUint(amountIn)+encAddr(tokenIn), block)
	if err != nil {
		return nil, err
	}
	return decUint(b, 0)
}
`)}
${call('warn', `<p>选择器在代码里是写死的常量（<code>getReserves()</code> = <code>0x0902f1ac</code>，<code>getAmountOut(uint256,address)</code> = <code>0xf140a35a</code>），因为 Go 标准库只有 SHA-3，没有以太坊用的 Keccak-256，两者结果不同。写死常量一定要用 <code>cast sig "getAmountOut(uint256,address)"</code> 核对。写错一个字节，调用会落到合约的 fallback 或直接回滚。</p>`)}

<h2>7. 算一算：全给一池 vs 最优拆单（示例）</h2>
<p>条件：池 A 有 1,000 tETH / 3,000,000 tUSD，池 B 有 500 tETH / 1,500,000 tUSD，手续费 0.3%，卖出 100 tETH，每次兑换的 gas 折合 6 tUSD。公式：out = rOut × in×0.997 ÷ (rIn + in×0.997)。</p>
${steps([
  '<strong>全给 A。</strong> 有效投入 100 × 0.997 = 99.7。输出 = 3,000,000 × 99.7 ÷ (1,000 + 99.7) = 299,100,000 ÷ 1,099.7 = <strong>271,983.27 tUSD</strong>。扣 1 次 gas，净 271,977.27。',
  '<strong>全给 B。</strong> 输出 = 1,500,000 × 99.7 ÷ (500 + 99.7) = <strong>249,374.69 tUSD</strong>。池子浅一半，同样的单子少拿 22,608 tUSD。',
  '<strong>按 2 : 1 拆单。</strong> 两池现价相同，按深度分配：A 得 66.667 tETH，B 得 33.333 tETH。A 输出 = 3,000,000 × 66.467 ÷ 1,066.467 = 186,972.56；B 输出 = 1,500,000 × 33.233 ÷ 533.233 = 93,486.28；合计 <strong>280,458.84 tUSD</strong>。',
  '<strong>扣 gas 比较。</strong> 拆单做 2 次兑换，净 280,458.84 − 12 = 280,446.84。比全给 A 的净输出多 280,446.84 − 271,977.27 = <strong>8,469.57 tUSD</strong>，约 3.1%。',
  '<strong>验证最优。</strong> 拆单后池 A 现价 = (3,000,000 − 186,972.56) ÷ 1,066.667 = 2,637.21；池 B = (1,500,000 − 93,486.28) ÷ 533.333 = 2,637.21。两池边际价格相等，再从一个池挪一点到另一个池都不会更好。',
  '<strong>小单不拆。</strong> 只卖 1 tETH：全给 A 得 2,988.02，2 : 1 拆单得 2,989.01，只多 0.99 tUSD，不够付第二次兑换的 6 tUSD gas。路由器选“全给 A”。'
])}
<p>这些数字就是第 4 节程序的输出，也被 <code>TestBestSplitBeatsSinglePool</code> 和 <code>TestSmallTradeDoesNotSplit</code> 两个 Go 测试检查。路由器打印的是 66.6666 而不是 66.6667，因为它截断显示 4 位小数；实际数量是 66,666,666,666,518,421,103 wei，比理论值 200/3 tETH 少约 1.5 × 10<sup>-10</sup> tETH。凹函数在山顶附近非常平，这点偏差对总输出的影响不到 1 wei。</p>
<p>下面是 <a href="#m04-72">M10.2</a> 的拆单实验，默认参数正好就是本 Demo 的两个池子。先确认最优比例约 67%、多得约 8,470 USDC；再把交易量拖到 1 ETH，观察最优方案变成“不拆”。</p>
${lab('route')}

<h2>8. 测试：每个测试证明了什么</h2>
${tbl(['测试', '在哪', '证明了什么'], [
  ['<code>test_SwapMatchesFormulaAndGetAmountOut</code>', 'Foundry', '100 tETH 换出 271,983,268,164,044,739,474,402 wei，与 getAmountOut 和 Go 测试是同一个数'],
  ['<code>test_RevertWhen_OutputBelowMinAmountOut</code>', 'Foundry', '要求比报价多 1 wei，交易就以 Slippage(报价, 报价+1) 回滚'],
  ['<code>test_RevertWhen_SomeoneTradesFirst</code>', 'Foundry', '别人先卖 50 tETH 压低价格后，0.5% 滑点的交易回滚，用户不会按坏价格成交'],
  ['<code>test_RevertWhen_DeadlinePassed</code>', 'Foundry', '区块时间超过 deadline，交易以 Expired 回滚'],
  ['<code>test_RevertWhen_Reentered</code>', 'Foundry', '恶意代币在 transferFrom 里回调 swap，被重入锁以 Locked 拒绝'],
  ['首次 / 第二次注入、撤出流动性', 'Foundry', '份额 = √(x·y) − 1000；多给的一边不会被收走；撤出按份额比例'],
  ['<code>testFuzz_SwapNeverDecreasesK</code>', 'Foundry 模糊测试 512 轮', '任意金额、任意方向兑换后 k 不变小，储备等于合约真实余额'],
  ['<code>TestGetAmountOutMatchesSolidity</code>', 'Go', 'Go 的整数公式与合约逐位相同'],
  ['<code>TestBestSplitNotWorseThanGrid</code>', 'Go 性质测试', '对 1、10、100、400 tETH，三分搜索的结果不差于每 0.1% 一格的暴力网格'],
  ['<code>TestReadPairOverFakeRPC</code>', 'Go + httptest', '手工 ABI 解码正确，而且每次 eth_call 都带着固定的区块号']
])}
<p>模糊测试的核心只有几行：Foundry 随机生成 <code>amountIn</code> 和方向，<code>bound</code> 把金额限制在交易者余额以内，然后检查不变量。</p>
${code('SOLIDITY', `
    /// 性质：任意金额、任意方向的兑换之后，k = reserve0 · reserve1 不会变小
    function testFuzz_SwapNeverDecreasesK(uint256 amountIn, bool sellEth) public {
        _add(alice, 1_000 * E, 3_000_000 * E);
        address tokenIn = sellEth ? address(eth) : address(usd);
        uint256 cap = sellEth ? 1_000 * E : 3_000_000 * E; // bob 的余额上限
        amountIn = bound(amountIn, 1, cap);
        if (pair.getAmountOut(amountIn, tokenIn) == 0) return; // 金额太小换不出 1 wei，跳过

        (uint256 r0, uint256 r1) = pair.getReserves();
        uint256 kBefore = r0 * r1;
        vm.prank(bob);
        pair.swap(tokenIn, amountIn, 0, bob, block.timestamp);
        (r0, r1) = pair.getReserves();
        assertGe(r0 * r1, kBefore);
        // 储备与合约真实余额一致
        assertEq(r0, TestToken(pair.token0()).balanceOf(address(pair)));
        assertEq(r1, TestToken(pair.token1()).balanceOf(address(pair)));
    }
`)}
<p>本机实测：<code>forge test</code> 10 个用例全部通过（模糊测试 512 轮），<code>go test ./...</code> 8 个测试全部通过，耗时都在 1 秒以内。</p>
${tryit(`<p><strong>故意改坏代码，看测试能不能抓到。</strong></p>
<ol>
<li>在 <code>MiniPair.sol</code> 的 <code>_amountOut</code> 里把 <code>10_000 - FEE_BPS</code> 改成 <code>10_000</code>（去掉手续费），运行 <code>forge test</code>。预期：<code>test_SwapMatchesFormulaAndGetAmountOut</code> 失败，输出变大。模糊测试仍会通过，因为无手续费时 k 也不会变小（只是不再增长）。</li>
<li>在 <code>split.go</code> 里把 <code>if gross(m1).Cmp(gross(m2)) &lt; 0</code> 改成 <code>&gt; 0</code>（搜索方向反了），运行 <code>go test ./...</code>。预期：<code>TestBestSplitBeatsSinglePool</code> 和 <code>TestBestSplitNotWorseThanGrid</code> 失败。</li>
<li>把 <code>rpc.go</code> 里的 <code>selGetAmountOut</code> 改错一位，再对 anvil 运行路由器。预期：链上核对那一步报 RPC 错误（execution reverted），路由器退出，不会打印交易参数。</li>
</ol>`)}
${tryit(`<p><strong>换一组池子。</strong> 在全新部署的池子上，用 <code>cast send</code> 先在池 B 卖出 20 tETH（<code>amountIn</code> 填 <code>20000000000000000000</code>），池 B 的现价降到约 2,774，再运行 <code>go run . -amount 100</code>。预期：最优比例约 80% 给池 A，拆单比全给 A 多得约 2,890 tUSD。再试一次：池 B 先卖 50 tETH，现价降到约 2,480，这时最优方案变成“全给 A”，因为池 A 被 100 tETH 压到的价格也只有约 2,480，池 B 已经没有更好的价格可给。在 <a href="#lab-route">拆单实验</a> 里把池 B 的 USDC 储备调低，可以看到同样的方向变化。</p>`)}

<h2>9. 与生产系统的差距</h2>
<p>这个 Demo 能跑、能测，但离 M10.7 的验收标准还很远。下表列出每一处简化，以及生产系统要怎么做。</p>
${tbl(['本 Demo', '生产系统需要', '在哪里讲'], [
  ['每次报价现读两个池子（7 次以上 RPC 往返）', '索引器按区块跟 Sync 日志，维护内存快照，处理重组', '<a href="#m04-78">M10.8</a> 8.1 节'],
  ['一个交易对、两个池子、一跳', '代币图、多跳路径搜索、V3 / V4 池子和其他曲线', '<a href="#m04-72">M10.2</a>、<a href="#m04-73">M10.3</a>'],
  ['两份之间的三分搜索', '多条路线的贪心或凸优化拆单，路线之间不能共享池子', '<a href="#m04-78">M10.8</a>'],
  ['gas 是命令行参数', '读链上 gas 价格，按路线估算 gas，换算成输出代币', '<a href="#m04-77">M10.7</a>'],
  ['两腿是两笔独立交易', '路由合约在一笔交易里执行所有腿，只检查总 minOut，失败整体回滚', '<a href="#m04-76">M10.6</a>'],
  ['只打印参数', '/swap-tx 构造 calldata，以用户身份 eth_call 模拟整笔交易后再返回', '<a href="#m04-78">M10.8</a>'],
  ['LP 份额是内部账本', 'LP 代币（ERC-20）、TWAP 价格累加器、协议费、闪电贷', '<a href="#m02-10">M05.2</a>'],
  ['只支持标准 ERC-20', 'SafeERC20 处理返回值不规范的代币；拒绝或单独处理转账扣费代币', '<a href="#m04-76">M10.6</a>'],
  ['没有 HTTP 接口和监控', 'REST 接口、缓存、限流、head lag 告警、RPC 故障切换', '<a href="#m04-78">M10.8</a> 10 节'],
  ['没有审计', '审计、模糊测试和不变量测试长期运行、漏洞赏金', '<a href="#m02-62">M02.10</a>']
])}
${call('warn', `<p>代码只用于学习，没有经过审计。不要部署到主网，不要放入真实资金。测试网部署要用一个只放少量测试币的新私钥，并通过环境变量 <code>PRIVATE_KEY</code> 传入；链 ID 不是 31337 时，部署脚本不会退回到 anvil 的公开私钥，没有设置就直接失败。</p>`)}

${mistakes([
  ['路由器用 latest 分别读两个池子就行。', '两次读取之间可能出了新区块。先取一次区块号，所有 eth_call 都固定在这个区块上，两池状态才来自同一时刻。'],
  ['报价用 float64 算，差一点没关系。', '100 tETH 是 21 位整数，float64 只有约 16 位有效数字。报价必须用 big.Int 复刻合约的整数公式，否则和链上结果对不上。'],
  ['同价的两个池子，拆单没有意义。', '同价不等于同深度。浅池吃单时价格跌得更快；按深度 2 : 1 拆单让两池的价格影响相同，示例里多得 8,469.57 tUSD。'],
  ['路由器算出了最优方案，所以 minAmountOut 可以设成 0。', '报价和成交不在同一个区块。minAmountOut 是合约里唯一的价格保护，设成 0 等于把交易送给夹子机器人。'],
  ['anvil 的默认私钥很方便，测试网也用它。', 'anvil 默认私钥是公开的。任何公开网络上发给它的币都会被立刻转走。测试网要用自己的新私钥，且不进 git。']
])}
${recap([
  'Demo 由两部分组成：链上 MiniPair（x·y=k、0.3% 手续费、lock、deadline、minAmountOut），链下 Go 路由器（标准库、math/big、手工 ABI）。',
  '路由器先取区块号，再在这个区块上 eth_call 读两池的 token0、token1 和 getReserves，保证状态来自同一时刻。',
  'BestSplit 用三分搜索在凹的总输出曲线上找山顶，再按扣 gas 后的净输出在“全给 A / 全给 B / 拆单”中选择。',
  '示例：卖 100 tETH，全给深池得 271,983.27 tUSD，按 2 : 1 拆单得 280,458.84 tUSD，净多 8,469.57；成交后两池现价都是 2,637.21。',
  'Foundry 测试证明滑点、截止时间、重入锁和“k 不减”；Go 测试证明公式与合约逐位相同、三分搜索不差于暴力网格。',
  '和生产系统相比，缺索引器快照、多跳、路由合约、/swap-tx 模拟、监控和审计。'
])}
${quiz([
  { q: '路由器在读两个池子的储备之前先调用 eth_blockNumber，然后所有 eth_call 都带上这个区块号。主要目的是？', o: ['减少 RPC 调用次数', '让 eth_call 不花 gas', '保证两个池子的储备来自同一个区块，报价基于一致的状态', '让交易在这个区块上链'], a: 2, why: '分两次用 latest 读，中间可能出了新区块，两池状态就不是同一时刻的。固定区块号不会减少调用次数；eth_call 本来就不花 gas；报价时固定区块号也不能决定交易在哪个区块上链。' },
  { q: '两个池子同价、深度 2 : 1（不计 gas），卖出 90 tETH，最优拆单大约是？', o: ['A 60、B 30', 'A 45、B 45', 'A 90、B 0', 'A 30、B 60'], a: 0, why: '同价时按深度分配，两池成交后价格仍相等：深池 A 拿 2/3，即 60 tETH。平分会让浅池 B 的价格跌得更多；全给 A 浪费了 B 的流动性；A 30 / B 60 方向反了。' },
  { q: 'Go 路由器为什么把 getReserves() 的选择器写成常量 0x0902f1ac，而不是在运行时计算？', o: ['常量比函数调用快', '以太坊禁止在链下计算选择器', 'Solidity 编译器会随机生成选择器', 'Go 标准库没有 Keccak-256，而 crypto/sha3 的 SHA-3 结果与 Keccak-256 不同'], a: 3, why: '选择器是 Keccak-256 的前 4 字节。Go 标准库的 SHA-3 与以太坊用的 Keccak-256 填充规则不同，结果不同；为了不引入第三方库，只能写死常量并用 cast sig 核对。选择器是确定的，不是随机的，也可以在链下计算。' },
  { q: '卖 1 tETH 时，2 : 1 拆单比全给 A 多换 0.99 tUSD，每次兑换的 gas 折合 6 tUSD。BestSplit 选什么？', o: ['最优拆单，因为总输出更大', '全给 A，因为拆单多付的 6 tUSD gas 大于多换到的 0.99 tUSD', '全给 B，因为 B 的手续费更低', '报错，因为数量太小'], a: 1, why: 'BestSplit 比较的是净输出：拆单净值 = 2,989.01 − 12 = 2,977.01，全给 A = 2,988.02 − 6 = 2,982.02。两池手续费相同；1 tETH 不会报错。' },
  { q: '恶意代币在 transferFrom 里回调同一个池子的 swap。MiniPair 会怎样？', o: ['回调成功，攻击者多拿一份输出', '回调成功，但 assert 检查 k 时回滚', '回调被 lock 修饰器以 Locked 拒绝，整笔交易回滚', '合约没有防护，取决于代币实现'], a: 2, why: 'swap 带 lock 修饰器，外层调用期间 unlocked = 2，内层再进入任何带 lock 的函数都会以 Locked 回滚。test_RevertWhen_Reentered 证明了这一点。回调不会成功，也轮不到 assert。' }
])}
${terms([
  ['恒定乘积池', 'Constant Product Pool', '按 x·y=k 定价的 AMM 池子，每次兑换后两种储备的乘积不变小'],
  ['函数选择器', 'Function Selector', '函数签名的 Keccak-256 哈希的前 4 字节，calldata 的开头'],
  ['三分搜索', 'Ternary Search', '在单峰函数上每轮丢掉三分之一区间来找最大值的方法'],
  ['重入锁', 'Reentrancy Guard', '函数执行期间禁止再次进入同组函数的状态开关'],
  ['最少收到', 'minAmountOut', '交易里写明的最低输出数量，链上实际输出低于它就整笔回滚'],
  ['截止时间', 'Deadline', '交易里写明的最晚执行时间，超过后合约拒绝执行'],
  ['模糊测试', 'Fuzz Testing', '用大量随机输入反复调用代码，检查不变量始终成立的测试方法'],
  ['本地开发链', 'anvil', 'Foundry 自带的本机以太坊节点，默认 chain id 31337，自带公开私钥的测试账户']
])}
` });

})();
