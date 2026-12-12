/* ---------- M11 动手：可运行 Demo——二元预测市场合约（examples/m11-prediction-market） ---------- */
(() => {
CUR = 'm08-70';
addCh({ id: 'm08-70', nav: '动手：预测市场 Demo', title: 'M11.15 动手：可运行 Demo——二元预测市场合约（Solidity + Foundry）', desc: '在本机跑通拆分、撮合、结算与赎回，用模糊和不变量测试守住偿付能力', html: `
<h1>M11.15 动手：可运行 Demo——二元预测市场合约（Solidity + Foundry）</h1>
${meta(['在本机用 Foundry 编译、测试并在 anvil 上跑通一个二元预测市场：split、merge、撮合、提议、挑战期、finalize、redeem。', '读懂约 300 行合约的每个关键函数，并能说出它对应 M11.11 / M11.12 设计里的哪个部件。', '理解单元、负面、模糊、不变量四类测试各自证明了什么，并会用“改坏代码看测试报错”的方法验证测试有效。'], '<a href="#m08-11">M11.11 实战·设计</a>、<a href="#m08-50">M11.12 实战·实现</a>、<a href="#m02-4">M02.4 开发工具链：Foundry</a>')}
${beginner(`<p><strong>Foundry</strong>：Solidity 开发工具箱。<code>forge</code> 编译和测试合约，<code>anvil</code> 在本机启动一条测试链，<code>cast</code> 在命令行读写链上数据。</p>
<p><strong>anvil</strong>：本地测试链，默认地址 <code>http://127.0.0.1:8545</code>，chain id 是 31337。它自带 10 个有测试 ETH 的账户，私钥公开，只能用于本地。</p>
<p><strong>forge script</strong>：用 Solidity 写的部署脚本。加 <code>--broadcast</code> 后，脚本里 <code>vm.startBroadcast</code> 之间的调用会变成真实交易发到链上。</p>
<p><strong>模糊测试（Fuzz Test）</strong>：测试函数带参数，Foundry 自动生成上千组随机参数去调用它，找出让断言失败的输入。</p>
<p><strong>不变量测试（Invariant Test）</strong>：Foundry 随机组合调用一串函数，每一步之后都检查一个“永远应该成立”的等式。</p>
<p><strong>完整集合（Complete Set）</strong>：1 YES + 1 NO。不论结果如何，它都值 1 份抵押品（见 <a href="#m08-2">M11.2 交易与套利</a>）。</p>`)}

<h2>1. 一句话理解</h2>
${one('一个合约托管抵押品：存 1 个 tUSDC 得到 1 YES + 1 NO；两张互补的出价可以直接凑出新的完整集合；截止后经过“提议 → 挑战期 → 生效”确定结果，赢方每份兑 1，无效时每份兑 0.5。')}
${call('analogy', `<p>这像一个透明的存钱罐。你往罐里投 1 元，罐子吐出两张票：“下雨兑 1 元”和“不下雨兑 1 元”。两张票一起交回去，罐子退你 1 元。如果有人只想要“下雨”票、出 0.62 元，另一个人只想要“不下雨”票、出 0.38 元，两人的钱加起来正好 1 元，罐子收下这 1 元，给两人各发一张票。到了日子，有人宣布结果，大家有一段时间可以反对；没人反对，结果生效，赢的票兑 1 元。</p>
<p>类比的局限：真实存钱罐可以被砸开；这个“罐子”是合约，它的规则只能按代码执行。所以本篇的重点是用测试证明“罐里的钱永远够兑付”。</p>`)}
${art('一图看懂：1 tUSDC 进合约，换出 1 YES + 1 NO；结算后按结果兑付', 660, 330, [
  S.box(10, 104, 150, 72, { k: 'tint', icon: 'person', t: '交易者', s: '存入 1 tUSDC' }),
  S.box(230, 84, 200, 112, { k: 'key', icon: 'lock', t: 'BinaryMarket', s: '托管全部抵押品\n抵押品 = 完整集合数', mono: 1 }),
  S.box(500, 40, 150, 64, { k: 'ok', t: '1 YES', s: '“会发生”票', mono: 1 }),
  S.box(500, 176, 150, 64, { k: 'info', t: '1 NO', s: '“不会发生”票', mono: 1 }),
  S.arrow(162, 140, 228, 140, { k: 'key', label: 'split' }),
  S.arrow(432, 110, 498, 76, { k: 'ok' }),
  S.arrow(432, 170, 498, 206, { k: 'info' }),
  S.pill(10, 262, 200, 32, 'YES 赢：YES 兑 1，NO 兑 0', { k: 'ok' }),
  S.pill(230, 262, 200, 32, 'NO 赢：NO 兑 1，YES 兑 0', { k: 'info' }),
  S.pill(450, 262, 200, 32, 'INVALID：各兑 0.5', { k: 'key' }),
  S.text(330, 318, '1 YES + 1 NO 永远值 1 tUSDC，所以 YES 价格 + NO 价格 ≈ 1（示例）', { size: 13.5, anchor: 'middle', mw: 620 })
], [
  ['flow', '抵押品只进出 BinaryMarket 一个合约；YES 和 NO 永远成对产生（split 或撮合），也成对销毁（merge）。'],
  ['key', '结算前，合约里的抵押品必须等于完整集合数加上挂单托管和保证金，测试就是在守这个等式。'],
  ['risk', '如果 YES 和 NO 能单独铸造，或者赎回多付一分，合约就会欠钱，最后赎回的人拿不到钱。'],
  ['limit', '本图只画了一个市场；生产系统用一个合约管理很多市场，用 marketId 区分。']
], '交易者把 1 tUSDC 存入 BinaryMarket 合约，合约铸出 1 YES 和 1 NO。结算后，YES 赢时 YES 兑 1；NO 赢时 NO 兑 1；无效时两者各兑 0.5。', 'm08-70')}

<h2>2. Demo 做了什么，和设计文章怎么对应</h2>
<p>代码在仓库的 <a href="https://github.com/ocean-8848/web3-101/tree/main/examples/m11-prediction-market" target="_blank" rel="noopener noreferrer">examples/m11-prediction-market</a>。<a href="#m08-11">M11.11 设计篇</a>有四个合约、一个撮合服务和一个前端；本 Demo 只保留<strong>链上核心</strong>，压缩成一个 <code>BinaryMarket</code> 合约，让你能在 10 分钟内跑通整个生命周期。</p>
${tbl(['设计篇的部件', '本 Demo 的对应', '简化了什么'], [
  ['ConditionalTokens（ERC-1155 份额 + USDC 托管）', '<code>split</code> / <code>merge</code> / <code>transfer</code> / <code>redeem</code>，余额表 <code>balanceOf[结果][地址]</code>', '不实现完整 ERC-1155；一个合约只管一个市场'],
  ['Exchange（EIP-712 签名订单，链下撮合）', '<code>placeBid</code> / <code>cancelBid</code> / <code>matchBids</code>：链上互补出价', '整单成交、数量相等；没有签名订单和部分成交'],
  ['OptimisticResolver（提议 / 挑战 / 仲裁）', '<code>propose</code> / <code>dispute</code> / <code>finalize</code> / <code>arbitrate</code>', '提议者固定为 resolver，不押保证金'],
  ['MarketFactory', '构造函数参数：问题、截止时间、挑战期、保证金、resolver、arbiter', '每个市场单独部署一个合约'],
  ['USDC', '<code>TestUSDC</code>：6 位小数，任何人都能 mint', '没有冻结、没有 permit'],
  ['Foundry 不变量测试', '<code>BinaryMarket.invariant.t.sol</code>：Handler + 3 个不变量', '与设计篇同一思路']
])}
${art('代码结构图：谁调用谁', 660, 344, [
  S.zone(10, 24, 210, 296, { t: '驱动：脚本与测试' }),
  S.zone(250, 24, 400, 296, { t: 'src/ 合约' }),
  S.box(24, 50, 182, 52, { k: 'idle', t: 'demo.sh', s: '快进时间 · 串起三阶段', mono: 1 }),
  S.box(24, 128, 182, 52, { k: 'tint', t: 'Demo.s.sol', s: 'run · resolve · settle', mono: 1 }),
  S.box(24, 202, 182, 48, { k: 'info', t: 'BinaryMarket.t.sol', s: '单元 · 负面 · 模糊', mono: 1, ts: 12 }),
  S.box(24, 262, 182, 48, { k: 'info', t: 'invariant.t.sol', s: 'Handler 随机调用', mono: 1, ts: 12 }),
  S.box(266, 50, 368, 150, { k: 'key', t: 'BinaryMarket.sol', s: 'split · merge · transfer\nplaceBid · cancelBid · matchBids\npropose · dispute · finalize · arbitrate\nredeem', mono: 1 }),
  S.box(266, 246, 160, 60, { k: 'tint', t: 'TestUSDC.sol', s: '6 位小数 · 可 mint', mono: 1 }),
  S.box(474, 246, 160, 60, { k: 'idle', t: 'IERC20.sol', s: '最小接口', mono: 1 }),
  S.arrow(115, 104, 115, 126, { k: 'plain' }),
  S.arrow(208, 154, 264, 140, { k: 'plain', label: '广播交易', ls: 11 }),
  S.arrow(208, 226, 264, 180, { k: 'info' }),
  S.arrow(208, 286, 264, 280, { k: 'info' }),
  S.arrow(554, 202, 554, 244, { k: 'plain', label: '调用', ls: 11 }),
  S.arrow(472, 276, 428, 276, { k: 'plain', dash: 1 }),
  S.text(330, 336, '只有 BinaryMarket 持有抵押品；脚本和测试都只是它的调用者', { size: 13.5, anchor: 'middle', mw: 620 })
], [
  ['flow', 'demo.sh 依次调用 Demo.s.sol 的三个入口；两个测试文件直接部署 TestUSDC 和 BinaryMarket 并调用它们。'],
  ['key', 'BinaryMarket.sol 是唯一的业务合约，所有资金规则都在这一个文件里。'],
  ['limit', 'BinaryMarket 只通过 IERC20 接口转账，所以换成真实 USDC 不用改业务代码，但要重新评估冻结和授权风险。']
], '左边是驱动：demo.sh 调用 Demo.s.sol，两个测试文件调用合约；右边是 src 目录：BinaryMarket.sol 包含全部业务函数，通过 IERC20 接口调用 TestUSDC。', 'm08-70')}

<h2>3. 先跑起来</h2>
${steps([
  '安装 Foundry（<code>curl -L https://foundry.paradigm.xyz | bash</code>，然后运行 <code>foundryup</code>）。本 Demo 用 forge 1.5 验证。',
  '克隆仓库，进入 <code>examples/m11-prediction-market</code>，安装测试库 forge-std。',
  '运行 <code>forge test</code>：编译并跑全部 27 个测试。',
  '在另一个终端启动 <code>anvil</code>，回到 Demo 目录运行 <code>./demo.sh 0</code>（参数是结果：0 YES，1 NO，2 INVALID）。'
])}
${code('BASH', `
cd examples/m11-prediction-market
forge install foundry-rs/forge-std --no-git   # 装到 lib/，已被 .gitignore 忽略
forge test                                    # 单元 + 负面 + 模糊 + 不变量

# 终端 A
anvil
# 终端 B（端口被占用时：anvil --port 8546，再加 RPC_URL=http://127.0.0.1:8546）
./demo.sh 0
`)}
<p>作者本机运行 <code>forge test</code> 的结果（节选）：</p>
${code('BASH', `
[PASS] invariant_CollateralBacksSets() (runs: 256, calls: 12800, reverts: 0)
[PASS] invariant_EscrowMatchesOpenBids() (runs: 256, calls: 12800, reverts: 0)
[PASS] invariant_SuppliesEqual() (runs: 256, calls: 12800, reverts: 0)
[PASS] testFuzz_MatchConservesCollateral(uint256,uint256,uint256) (runs: 1000, μ: 389749, ~: 391793)
[PASS] testFuzz_RedeemIsSolvent(uint256,uint256,uint256,uint8) (runs: 1000, μ: 232738, ~: 236160)
[PASS] test_InvalidRedeemsHalf() (gas: 387314)
[PASS] test_RevertWhen_RedeemBeforeFinalize() (gas: 405593)
Ran 2 test suites in 11.56s (23.11s CPU time): 27 tests passed, 0 failed, 0 skipped (27 total tests)
`)}
<p><code>./demo.sh 0</code> 在 anvil 上的真实输出（金额单位是最小单位，1,000,000 = 1 tUSDC）：</p>
${code('BASH', `
== 阶段 1：部署与交易 ==
  MARKET=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
  after split/merge/match:
    alice tUSDC / YES / NO : 868000000 170000000 70000000
    bob   tUSDC / YES / NO : 962000000 0 100000000
    market collateral      : 170000000
    YES supply / NO supply : 170000000 170000000
== 阶段 2：提议结果 0 ==
  proposed outcome: 0
== 阶段 3：finalize 与赎回 ==
  final outcome: 0
  after finalize/redeem:
    alice tUSDC / YES / NO : 1038000000 0 0
    bob   tUSDC / YES / NO : 962000000 0 0
    market collateral      : 0
链上读一次：status=3（3 = Finalized）
`)}
${mm('demo.sh 的三个阶段', `
sequenceDiagram
  participant D as demo.sh
  participant F as forge script
  participant A as anvil
  participant M as BinaryMarket
  D->>F: 阶段 1 run()
  F->>A: 部署 tUSDC 与市场
  F->>M: split 100 再 merge 30
  F->>M: placeBid YES 0.62 与 NO 0.38
  F->>M: matchBids 铸出 100 组
  D->>A: evm_increaseTime 3600 与 evm_mine
  D->>F: 阶段 2 resolve(market, 0)
  F->>M: propose YES
  D->>A: 再快进 3600 秒
  D->>F: 阶段 3 settle(market)
  F->>M: finalize 与两次 redeem
`, [
  ['flow', '每个阶段是一次独立的 forge script 调用，脚本把交易广播到 anvil；阶段之间由 demo.sh 用 evm_increaseTime 快进时间。'],
  ['key', '时间是合约的输入：截止前才能交易，截止后才能提议，挑战期满才能 finalize。所以脚本必须分阶段。'],
  ['fail', '如果不快进就运行阶段 2，propose 会以 TooEarly 回滚；测试网上没有快进，只能真实等待。'],
  ['limit', 'demo.sh 检查 chain id，只在 31337（anvil）上运行；测试网请按 README 手动分三步执行。']
])}
${call('warn', `<p>脚本只在 chain id 31337 时才会使用 anvil 的公开测试私钥。在其他链上，没有设置 <code>PRIVATE_KEY</code> 会直接报错。测试网部署请用只存少量测试币的新钱包，把私钥写在 <code>.env</code>（已被 .gitignore 忽略），<strong>永远不要提交私钥</strong>。</p>`)}
<p class="muted small">摘自 <code>script/Demo.s.sol</code></p>
${code('SOLIDITY', `
    function _keys() internal view returns (uint256 aliceKey, uint256 bobKey) {
        if (block.chainid == 31337) {
            aliceKey = vm.envOr("PRIVATE_KEY", ANVIL_KEY_0);
            bobKey = vm.envOr("BOB_PRIVATE_KEY", ANVIL_KEY_1);
        } else {
            // 测试网：必须显式提供私钥，绝不回退到公开的 anvil 私钥
            aliceKey = vm.envUint("PRIVATE_KEY");
            bobKey = vm.envOr("BOB_PRIVATE_KEY", aliceKey);
        }
    }
`)}

<h2>4. 读代码：四组函数</h2>
<h3>4.1 份额：split 与 merge</h3>
<p>split 先收钱，再铸 YES 和 NO；merge 先销毁两种份额，再退钱。<code>whileTrading</code> 修饰器让 split 在截止后回滚；merge 没有这个限制，因为完整集合在任何时候都值 1。</p>
<p class="muted small">摘自 <code>src/BinaryMarket.sol</code></p>
${code('SOLIDITY', `
    /// @notice 存入 amount 抵押品，得到 amount YES + amount NO（一组完整集合）
    function split(uint256 amount) external whileTrading {
        if (amount == 0) revert ZeroAmount();
        _pull(msg.sender, amount);                 // 1. 先收钱
        _mint(YES, msg.sender, amount);            // 2. 再铸 YES
        _mint(NO, msg.sender, amount);             // 3. 再铸 NO
        emit Split(msg.sender, amount);
    }

    /// @notice 销毁 amount YES + amount NO，取回 amount 抵押品。任何时候都允许：完整集合永远值 1
    function merge(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        _burn(YES, msg.sender, amount);            // 份额不足会回滚
        _burn(NO, msg.sender, amount);
        _push(msg.sender, amount);
        emit Merge(msg.sender, amount);
    }
`)}
<h3>4.2 极简链上撮合：互补出价凑出完整集合</h3>
<p>“买 YES”和“买 NO”看起来是两笔买单，没有卖方。为什么能成交？因为两人合计付 1，正好够合约铸一组完整集合：YES 给第一个人，NO 给第二个人。这就是 Polymarket 一类 CLOB 里的“铸造型撮合”（见 <a href="#m08-5">M11.5 Polymarket 架构</a>）。</p>
<p class="muted small">摘自 <code>src/BinaryMarket.sol</code></p>
${code('SOLIDITY', `
    /// @notice 挂一张买单：按 price 买 shares 份 outcome，先托管最多要付的抵押品
    function placeBid(uint8 outcome, uint256 price, uint256 shares) external whileTrading returns (uint256 id) {
        if (outcome > NO) revert BadOutcome();
        if (price == 0 || price >= ONE) revert BadPrice();
        if (shares == 0) revert ZeroAmount();
        uint256 escrow = _ceilDiv(shares * price, ONE); // 向上取整：托管宁多勿少
        _pull(msg.sender, escrow);
        escrowTotal += escrow;
        id = bids.length;
        bids.push(Bid({maker: msg.sender, outcome: outcome, price: price, shares: shares, escrow: escrow, open: true}));
        emit BidPlaced(id, msg.sender, outcome, price, shares);
    }
`)}
<p class="muted small">摘自 <code>src/BinaryMarket.sol</code></p>
${code('SOLIDITY', `
    /// @notice 任何人都能撮合一张 YES 出价和一张 NO 出价（链上 keeper 角色）
    /// @dev 成交价按 YES 出价：YES 付 shares×yesPrice，NO 付剩下的部分；
    ///      两边合计正好 shares 抵押品，铸出 shares 组完整集合。NO 方多托管的部分退回（价格改善）。
    function matchBids(uint256 yesId, uint256 noId) external whileTrading {
        Bid storage y = bids[yesId];
        Bid storage n = bids[noId];
        if (!y.open || !n.open) revert BidNotOpen();
        if (y.outcome != YES || n.outcome != NO) revert BadOutcome();
        if (y.shares != n.shares) revert SharesMismatch();
        if (y.price + n.price < ONE) revert NotCrossed();

        uint256 s = y.shares;
        uint256 yesPay = (s * y.price) / ONE;      // 向下取整
        uint256 noPay = s - yesPay;                // 两边合计 = s，一分不多一分不少
        uint256 yesRefund = y.escrow - yesPay;
        uint256 noRefund = n.escrow - noPay;       // n.price ≥ ONE - y.price，所以不会下溢

        y.open = false;
        n.open = false;
        escrowTotal -= y.escrow + n.escrow;
        _mint(YES, y.maker, s);                    // 托管里的 s 抵押品转为完整集合的背书
        _mint(NO, n.maker, s);
        if (yesRefund > 0) _push(y.maker, yesRefund);
        if (noRefund > 0) _push(n.maker, noRefund);
        emit Matched(yesId, noId, s, yesPay, noPay);
    }
`)}
${call('info', `<p>托管用<strong>向上取整</strong>，成交用<strong>向下取整</strong>，而且 NO 方支付的是 <code>s - yesPay</code> 而不是自己算一遍。这样两边合计永远正好等于 <code>s</code>，一个最小单位都不差。第 6 节的“改坏代码”练习会证明这一行有多重要。</p>`)}
<h3>4.3 结算：提议、挑战期、生效</h3>
${mm('市场生命周期（BinaryMarket.status 与 deadline 共同决定）', `
stateDiagram-v2
  state "交易中" as Trading
  state "已截止" as Closed
  state "已提议" as Proposed
  state "争议中" as Disputed
  state "已结算" as Finalized
  [*] --> Trading
  Trading --> Closed: 到达 deadline
  Closed --> Proposed: resolver 调用 propose
  Proposed --> Finalized: 挑战期满，任何人调用 finalize
  Proposed --> Disputed: 有人押保证金调用 dispute
  Disputed --> Finalized: arbiter 调用 arbitrate
  Finalized --> [*]
`, [
  ['key', '“交易中”和“已截止”在合约里都是 Status.Open，区别只看 block.timestamp 是否到达 deadline。'],
  ['flow', 'split、placeBid、matchBids 只在交易中允许；merge、cancelBid 任何时候都允许；redeem 只在已结算后允许。'],
  ['fail', '截止后没人提议，市场会停在“已截止”。生产系统要有兜底提议机器人和超时告警。'],
  ['risk', 'resolver 和 arbiter 是信任点。挑战期给了别人纠错的时间，但仲裁者本身作恶时，Demo 没有更高一层的保护。']
])}
<p class="muted small">摘自 <code>src/BinaryMarket.sol</code></p>
${code('SOLIDITY', `
    /// @notice 截止后，resolver 提议结果：0 YES，1 NO，2 INVALID
    function propose(uint8 outcome) external {
        if (msg.sender != resolver) revert NotResolver();
        if (status != Status.Open) revert BadStatus();
        if (block.timestamp < deadline) revert TooEarly();
        if (outcome > INVALID) revert BadOutcome();
        status = Status.Proposed;
        proposedOutcome = outcome;
        proposedAt = uint64(block.timestamp);
        emit Proposed(outcome, proposedAt);
    }

    /// @notice 挑战期内，任何人押 disputeBond 挑战提议，市场转入仲裁
    function dispute() external {
        if (status != Status.Proposed) revert BadStatus();
        if (block.timestamp >= proposedAt + disputeWindow) revert WindowOver();
        _pull(msg.sender, disputeBond);
        bondHeld += disputeBond;
        status = Status.Disputed;
        disputer = msg.sender;
        emit Disputed(msg.sender);
    }

    /// @notice 挑战期满且无人挑战：任何人都能调用，提议结果生效
    function finalize() external {
        if (status != Status.Proposed) revert BadStatus();
        if (block.timestamp < proposedAt + disputeWindow) revert TooEarly();
        _finalize(proposedOutcome);
    }

    /// @notice 仲裁者裁决。改判 → 保证金退还挑战者；维持原判 → 保证金归提议者
    function arbitrate(uint8 outcome) external {
        if (msg.sender != arbiter) revert NotArbiter();
        if (status != Status.Disputed) revert BadStatus();
        if (outcome > INVALID) revert BadOutcome();
        address to = outcome != proposedOutcome ? disputer : resolver;
        uint256 bond = bondHeld;
        bondHeld = 0;
        _finalize(outcome);                        // 先改状态，再转账
        _push(to, bond);
    }
`)}
<p>挑战保证金的规则：仲裁结果和提议不同，说明挑战者是对的，保证金退还挑战者；仲裁维持原判，保证金归提议者，作为对“恶意拖延”的惩罚。更完整的乐观预言机经济设计（提议者也押保证金、奖励、代币投票）见 <a href="#m08-4">M11.4 结算与预言机</a>，这里不重复。</p>
<h3>4.4 赎回：赢方 1，无效 0.5</h3>
<p class="muted small">摘自 <code>src/BinaryMarket.sol</code></p>
${code('SOLIDITY', `
    /// @notice 结算后赎回：赢方每份兑 1；INVALID 时 YES、NO 每份各兑 0.5（向下取整，合约永不欠钱）
    function redeem() external returns (uint256 paid) {
        if (status != Status.Finalized) revert BadStatus();
        uint256 y = balanceOf[YES][msg.sender];
        uint256 n = balanceOf[NO][msg.sender];
        if (finalOutcome == YES) paid = y;
        else if (finalOutcome == NO) paid = n;
        else paid = (y + n) / 2;
        if (y > 0) _burn(YES, msg.sender, y);      // 输方份额也一起销毁
        if (n > 0) _burn(NO, msg.sender, n);
        if (paid > 0) _push(msg.sender, paid);
        emit Redeemed(msg.sender, y, n, paid);
    }
`)}
<p>INVALID 时用 <code>(y + n) / 2</code> 向下取整。每个用户最多少拿 1 个最小单位（0.000001 tUSDC），这些零头留在合约里。规则是：<strong>宁可合约多留零头，也不能少付一个人</strong>。</p>

<h2>5. 算一算：0.62 买 YES，三种结果的盈亏</h2>
<p>示例：alice 以 0.62 出价买 100 YES，bob 以 0.38 出价买 100 NO，撮合成交。单位：tUSDC。</p>
${steps([
  '托管：alice 托管 ⌈100 × 0.62⌉ = 62；bob 托管 ⌈100 × 0.38⌉ = 38。合约收到 100。',
  '撮合：yesPay = ⌊100 × 0.62⌋ = 62，noPay = 100 − 62 = 38。退款都是 0。合约铸 100 YES 给 alice、100 NO 给 bob。合约余额 100 = 完整集合 100。',
  '如果 bob 出价 0.40：托管 40，noPay 仍是 38，退回 2。bob 得到 0.02 × 100 = 2 的价格改善。',
  '结算后按下表兑付。'
])}
${tbl(['结果', 'alice 兑付', 'alice 盈亏', 'bob 兑付', 'bob 盈亏'], [
  ['YES', '100 × 1 = 100', '100 − 62 = <strong>+38</strong>（+61.3%）', '0', '<strong>−38</strong>'],
  ['NO', '0', '<strong>−62</strong>', '100 × 1 = 100', '100 − 38 = <strong>+62</strong>（+163.2%）'],
  ['INVALID', '100 × 0.5 = 50', '50 − 62 = <strong>−12</strong>', '100 × 0.5 = 50', '50 − 38 = <strong>+12</strong>']
])}
<p>三行里两人盈亏之和都是 0：合约不赚不赔，只是把 100 从输方转给赢方。注意 INVALID 行：买“贵”的一方（0.62）亏，买“便宜”的一方（0.38）赚。所以价格远离 0.5 时，INVALID 本身就是一种风险，交易前要读清楚规则里什么情况会判无效。</p>
<p>再核对 demo.sh 的输出：alice 从 1000 开始，split 100、merge 30、托管 62，余额 1000 − 100 + 30 − 62 = <strong>868</strong>；手里 70 + 100 = 170 YES、70 NO。结果 YES，赎回 170，余额 868 + 170 = <strong>1038</strong>。bob 余额 1000 − 38 = <strong>962</strong>，NO 归零。两人合计 2000，等于两人领取的测试币总数。</p>

<h2>6. 测试：它们证明了什么</h2>
${tbl(['类别', '代表测试', '证明了什么'], [
  ['单元', '<code>test_SplitMintsCompleteSet</code>、<code>test_MatchYesAt62WithNoAt38</code>、<code>test_InvalidRedeemsHalf</code>', '每个函数在给定输入下余额变化正确，三种结果的兑付都对'],
  ['负面', '<code>test_RevertWhen_RedeemBeforeFinalize</code>、<code>test_RevertWhen_BidOrMatchAfterDeadline</code>、<code>test_RevertWhen_NonResolverProposes</code> 等 11 个', '时间、权限、状态不对时一定回滚，并且回滚的是预期的自定义错误'],
  ['模糊', '<code>testFuzz_MatchConservesCollateral</code> 等 3 个，各 1000 组输入', '任意交叉价格和数量的撮合，两边合计正好付 shares；任意持仓和结果，所有人都能赎回'],
  ['不变量', '<code>invariant_CollateralBacksSets</code> 等 3 个，各 256 轮 × 50 次调用', '任意顺序的 split、merge、转让、挂单、撮合、撤单之后，抵押品 = 集合 + 托管 + 保证金']
])}
<p class="muted small">摘自 <code>test/BinaryMarket.t.sol</code></p>
${code('SOLIDITY', `
    /// @notice 任意交叉价格与数量：成交后两边合计正好付 shares，抵押品始终等于完整集合数
    function testFuzz_MatchConservesCollateral(uint256 yp, uint256 np, uint256 s) public {
        yp = bound(yp, 1, ONE - 1);
        np = bound(np, ONE - yp, ONE - 1);   // 保证交叉
        s = bound(s, 1, 5_000e6);
        vm.prank(alice);
        uint256 y = market.placeBid(0, yp, s);
        vm.prank(bob);
        uint256 n = market.placeBid(1, np, s);
        market.matchBids(y, n);
        uint256 paid = (20_000e6) - usdc.balanceOf(alice) - usdc.balanceOf(bob);
        assertEq(paid, s, "two sides must pay exactly one per set");
        _assertBacked();
    }
`)}
<p>不变量测试由 Handler 驱动：Handler 把随机参数约束到合理范围（例如数量不超过余额），再调用市场合约。模糊器随机挑选 Handler 的函数、随机排序，每一步之后检查下面的等式。</p>
<p class="muted small">摘自 <code>test/BinaryMarket.invariant.t.sol</code></p>
${code('SOLIDITY', `
    /// 不变量 2：抵押品 = 未赎回完整集合 + 挂单托管 + 保证金
    function invariant_CollateralBacksSets() public view {
        assertEq(
            usdc.balanceOf(address(market)),
            market.totalSupply(0) + market.escrowTotal() + market.bondHeld()
        );
    }
`)}
${call('deep', `<p>为什么要专门写一个 <code>placeCrossedAndMatch</code>？如果只提供独立的 placeBid 和 matchBids，随机参数几乎不可能刚好凑出“一张 YES 一张 NO、数量相等、价格交叉”的组合，撮合路径就很少被测到。Handler 先挂一对一定交叉的出价再撮合，保证这条最关键的资金路径每轮都被覆盖。Foundry 输出表格里每个函数的 Calls 和 Reverts 列可以帮你确认这一点。</p>`)}
${tryit(`<p><strong>练习 1：预测再验证。</strong>先在纸上算 <code>./demo.sh 1</code>（结果 NO）之后 alice 和 bob 的 tUSDC 余额，再运行验证。预期：alice 868 + 70 = 938，bob 962 + 100 = 1062，合计仍是 2000。再试 <code>./demo.sh 2</code>，预期 alice 988、bob 1012。</p>
<p><strong>练习 2：改坏代码，看测试抓住它。</strong>把 <code>matchBids</code> 里的 <code>uint256 noPay = s - yesPay;</code> 改成 <code>uint256 noPay = (s * n.price) / ONE;</code>（NO 方按自己的出价付钱），运行 <code>forge test</code>。预期：<code>test_MatchGivesNoSidePriceImprovement</code>、<code>testFuzz_MatchConservesCollateral</code>、<code>invariant_CollateralBacksSets</code> 失败，并给出反例。原因：两边合计不再等于 shares，合约里的抵押品多于完整集合，多出来的钱没有任何份额对应。改回后重新运行，全部通过。</p>
<p><strong>练习 3：用 cast 读链上状态。</strong>运行 <code>demo.sh</code> 前先在另一个终端开着 anvil，阶段 1 之后用日志里的地址执行 <code>cast call $MARKET "totalSupply(uint256)(uint256)" 0</code> 和 <code>cast call $MARKET "deadline()(uint64)"</code>，对照第 3 节的输出。</p>
<p><strong>练习 4：补一个负面测试。</strong>在 <code>BinaryMarket.t.sol</code> 里写 <code>test_RevertWhen_ProposeTwice</code>：截止后 resolver 提议一次，再提议一次，用 <code>vm.expectRevert(BinaryMarket.BadStatus.selector)</code> 断言第二次回滚。运行 <code>forge test --match-test ProposeTwice -vv</code>，预期 PASS。</p>`)}

<h2>7. 与生产系统的差距</h2>
${tbl(['方面', '本 Demo', '生产系统（见 M11.11 / M11.12）'], [
  ['撮合', '链上挂单，整单成交，数量必须相等；没有卖单', '链下 CLOB 价格时间优先撮合 + EIP-712 签名订单 + 链上原子结算；部分成交、nonce、撤单签名、手续费'],
  ['份额', '合约内余额表', 'ERC-1155 条件代币（或 Gnosis CTF），钱包、索引器、其他协议都能识别'],
  ['市场管理', '一个合约 = 一个市场', '工厂 + marketId，一个合约管理成千上万个市场'],
  ['结算', '固定 resolver 提议，固定 arbiter 仲裁', 'UMA 式乐观预言机：任何人押保证金提议、奖励机制、争议升级到代币持有人投票'],
  ['抵押品', 'tUSDC，任何人都能 mint', '真实 USDC：可冻结地址、6 位小数、授权与 permit 的 UX'],
  ['链下系统', '无', '撮合服务、索引器、PostgreSQL、前端（Next.js + wagmi）、监控告警'],
  ['安全', '27 个测试', '外部审计、形式化验证、暂停开关、多签与时间锁管理、漏洞赏金']
])}
${call('warn', `<p>本 Demo 只用于学习。它没有经过审计，resolver 和 arbiter 是单个地址，tUSDC 谁都能 mint。不要把它部署到主网接收真实资金。</p>`)}

${mistakes([
  ['“买 YES”必须有人卖 YES 才能成交。', '一张 YES 买单和一张 NO 买单只要价格之和 ≥ 1，就能直接铸出新的完整集合成交，不需要任何人事先持有份额。'],
  ['挑战期结束说明结果一定正确。', '挑战期结束只说明没人挑战。安全依赖有人监督并愿意押保证金挑战；见 M11.4。'],
  ['市场截止后，钱会被锁到结算为止。', '截止后仍能 merge 完整集合、撤回未成交的出价；只有 split 和撮合被禁止。'],
  ['INVALID 时大家都拿回本金。', 'INVALID 时 YES 和 NO 每份各兑 0.5。以 0.62 买入 YES 的人每份亏 0.12，以 0.38 买入 NO 的人每份赚 0.12。'],
  ['测试全部通过就说明测试有效。', '要故意改坏关键代码，确认测试会失败。第 6 节练习 2 就是这种“变异测试”的手工版本。']
])}
${recap([
  'BinaryMarket 一个合约包含份额（split / merge / transfer / redeem）、撮合（placeBid / matchBids / cancelBid）和结算（propose / dispute / finalize / arbitrate）。',
  'YES 出价 + NO 出价 ≥ 1 时，两笔买单合计付出 shares，正好铸出 shares 组完整集合；托管向上取整、成交向下取整，NO 付差额。',
  '时间是合约的输入：截止前交易，截止后提议，挑战期满生效；本地用 evm_increaseTime 快进，测试里用 vm.warp。',
  '核心不变量：结算前抵押品 = 完整集合 + 挂单托管 + 保证金；赎回向下取整，合约只会多留零头，不会欠钱。',
  '单元测试验证具体数值，负面测试验证拒绝路径，模糊和不变量测试验证“任意输入下都成立”。'
])}
${quiz([
  { q: 'alice 以 0.62 出价买 100 YES，bob 以 0.40 出价买 100 NO，matchBids 成交。bob 实际付了多少 tUSDC？', o: ['40', '38', '0.38', '62'], a: 1, why: '成交按 YES 出价：yesPay = 62，noPay = 100 − 62 = 38。bob 托管了 40，多出的 2 退回。0.38 是每份价格，不是总额。' },
  { q: '市场已到截止时间但还没提议结果。下面哪个操作会成功？', o: ['split 10', 'placeBid 买 YES', 'matchBids', 'merge 10（手里有 10 YES 和 10 NO）'], a: 3, why: 'split、placeBid、matchBids 都带 whileTrading 修饰器，截止后以 TradingClosed 回滚。merge 任何时候都允许，因为完整集合永远值 1。' },
  { q: '结果为 INVALID。carol 持有 3 个最小单位的 YES，没有 NO。她 redeem 能拿到多少最小单位？', o: ['3', '1.5', '1', '0'], a: 2, why: '赔付 = (y + n) / 2 = (3 + 0) / 2，整数除法向下取整得 1。合约宁可留下零头，也不能多付。' },
  { q: '不变量测试 invariant_CollateralBacksSets 检查的等式是什么？', o: ['抵押品余额 = YES 总量 + 挂单托管 + 保证金', '抵押品余额 = YES 总量 + NO 总量', '抵押品余额 ≥ 所有用户的 tUSDC 余额', 'YES 总量 = 挂单数量'], a: 0, why: '结算前 YES 总量 = NO 总量 = 完整集合数，每组集合背后锁 1 份抵押品；另外合约还托管未成交出价和挑战保证金。B 把每组集合算了两次。' }
])}
${terms([
  ['铸造型撮合', 'Mint Match', '一张 YES 买单和一张 NO 买单价格之和 ≥ 1 时，合约收下双方的钱铸造新的完整集合来成交。'],
  ['挑战期', 'Dispute Window', '结果被提议后，允许任何人押保证金提出异议的一段时间；期满无异议则结果生效。'],
  ['挑战保证金', 'Dispute Bond', '发起挑战时押入的抵押品；挑战成功退回，失败归提议者。'],
  ['无效结果', 'INVALID Outcome', '问题无法按规则判定时的结果；YES 和 NO 每份各兑 0.5。'],
  ['不变量测试', 'Invariant Test', '随机组合调用一串函数，每一步后检查一个必须永远成立的等式。'],
  ['Handler', 'Invariant Handler', '不变量测试中的包装合约，把随机参数约束到合理范围后再调用被测合约。'],
  ['时间快进', 'evm_increaseTime', 'anvil 的 RPC 方法，把链上时间向前拨，用于本地测试截止时间和挑战期。']
])}
` });
})();
