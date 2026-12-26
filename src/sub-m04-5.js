/* ---------- M04 以太坊、扩容与链上基础设施（5/7）：M04.11 ---------- */
(() => {
CUR = 'm04-11';
addCh({ id: 'm04-11', nav: '预言机与链下自动化', title: 'M04.11 预言机与链下自动化工程：Push/Pull、VRF、OEV 与 Keeper', desc: 'Chainlink 推模式与 Pyth/RedStone 拉模式对比、L2 排序器宕机检测、VRF、OEV 与去中心化 Keeper 架构', html: `
<h1>M04.11 预言机与链下自动化工程：Push/Pull、VRF、OEV 与 Keeper</h1>
${meta([
  '对比 Push（Chainlink）与 Pull（Pyth/RedStone）预言机的数据流、延迟、Gas 归属与适用场景。',
  '写出生产级价格校验代码，包含陈旧度检查、负值/零值检查与 L2 排序器宕机宽限期校验。',
  '解释 VRF 可验证随机数与 OEV（预言机可提取价值）的机理及协议截留方案。',
  '设计去中心化 Keeper / Automation 任务，解决链上合约无法自触发与抢跑博弈问题。'
], '前置：<a href="#m04-10">M04.10 数据基础设施</a>、<a href="#m02-9">M02.9 合约安全 II</a>', ['oracle'])}
${beginner(`<p><strong>预言机（Oracle）</strong>：把链外世界的数据（如 ETH/USD 价格、随机数、比赛结果）安全搬运到智能合约里的桥梁。智能合约自己无法发 HTTP 请求。</p>
<p><strong>心跳（Heartbeat）与偏差阈值（Deviation Threshold）</strong>：推模式预言机更新链上价格的两个触发条件——例如“每 1 小时至少更一次，或价格波动超过 0.5% 立刻更新”。</p>
<p><strong>Keeper / Automation</strong>：链上合约像一台不会自己按开关的机器，需要链下机器人定期检查条件并在满足时发交易触发清算、复投或结算。</p>`)}

<h2>1. 一句话理解</h2>
${one('预言机解决“合约看不见链外数据”，Keeper 解决“合约不会自己定闹钟”；生产环境接入预言机绝不是读一个数字那么简单，而是围绕延迟、新鲜度、L2 宕机和价格操纵设计多层校验防线。')}
${call('analogy', `<p>Push 预言机像挂在交易所大厅的电子大屏，运营商定期刷新价格，所有人免费抬头看；Pull 预言机像机场值机柜台的登机牌，价格由签名机构实时签好放在链下，谁要下单交易，谁顺手把最新签名带进合约验真并付一点验签 Gas。</p>
<p>比喻的局限：现实中电子屏坏了大家肉眼能看出来，但合约里如果没写“超过心跳时间就拒绝交易”和“L2 排序器刚恢复要冷静 1 小时”，套利机器人会在第一秒按旧价格搬空协议资金。</p>`)}
${art('一图看懂：Push 推模式 vs Pull 拉模式预言机数据流', 660, 320, [
  S.zone(15, 18, 630, 118, { t: 'Push 推模式（如 Chainlink Price Feeds）', k: 'info' }),
  S.box(30, 48, 150, 70, { k: 'info', icon: 'globe', t: '多家数据源', s: 'CEX / DEX 聚合\n节点网络签名' }),
  S.box(245, 48, 165, 70, { k: 'key', icon: 'db', t: '链上 Feed 合约', s: '超偏差或超心跳\n主动写链（节点付 Gas）' }),
  S.box(475, 48, 155, 70, { k: 'ok', icon: 'code', t: 'DeFi 协议', s: '同步只读\nlatestRoundData()' }),
  S.arrow(182, 83, 243, 83),
  S.arrow(412, 83, 473, 83),
  S.zone(15, 152, 630, 124, { t: 'Pull 拉模式（如 Pyth / RedStone）', k: 'warn' }),
  S.box(30, 184, 150, 74, { k: 'warn', icon: 'server', t: '链下签名网络', s: '亚秒级持续签名\n不上链省 Gas' }),
  S.box(245, 184, 165, 74, { k: 'info', icon: 'person', t: '用户 / 机器人', s: '下单时顺手拉取\n把价格证明塞进 calldata' }),
  S.box(475, 184, 155, 74, { k: 'ok', icon: 'shield', t: '目标合约验签', s: '验签通过即用\n用户付 Gas' }),
  S.arrow(182, 221, 243, 221),
  S.arrow(412, 221, 473, 221),
  S.text(330, 302, '选型核心：低频稳健借贷常用 Push，高频永续/期权多用 Pull；复杂协议常做主备双源', { size: 13, anchor: 'middle', mw: 630 })
], [
  ['flow', 'Push 模式由预言机网络持续为链上更新买单；Pull 模式只在真正成交时由交易发起方顺带把签名价格带上链。'],
  ['key', 'Pull 模式可以实现 400ms 级别高频报价且覆盖上千种长尾资产，因为不交易就不花链上 Gas。'],
  ['risk', '无论 Push 还是 Pull，都必须检查时间戳新鲜度、价格非负，并在 L2 上叠加排序器状态检查。']
], '上方展示 Push 推模式由节点主动更新链上 Feed 合约供 DeFi 同步读取；下方展示 Pull 拉模式由链下持续签名、用户下单时携带价格证明进合约验签', 'm04-11')}

<h2>2. Push、Pull 与链上 TWAP 工程对比</h2>
${tbl(['维度', 'Push 模式（Chainlink 等）', 'Pull 模式（Pyth / RedStone）', '链上 TWAP（Uniswap V3 等）'], [
  ['<strong>更新频率</strong>', '偏差 0.1%–1% 或心跳 1h–24h', '亚秒级链下签发，按需上链', '随区块时间加权平滑更新'],
  ['<strong>Gas 谁承担</strong>', '预言机网络 / 协议赞助', '发起交易的用户或清算机器人；除 Gas 外可能还要付更新费（如 Pyth 先调 <code>getUpdateFee</code>，再随 <code>updatePriceFeeds</code> 附上 ETH），费用规则以各家文档为准', '读取方付少量历史观测槽 Gas'],
  ['<strong>接口侵入性</strong>', '极低（只读 <code>view</code> 函数）', '需改写入口函数接收 <code>bytes[] updateData</code>', '只读，无需额外参数'],
  ['<strong>典型风险</strong>', '网络拥堵时喂价滞后、L2 排序器宕机后陈旧报价', '用户可挑对自己最有利的近期有效签名（需严格限制过期秒数）', '低流动性池子易被多块操纵；剧烈暴跌时滞后严重'],
  ['<strong>最佳场景</strong>', '主流资产借贷、抵押稳定币', '永续合约、期权、高频衍生品与长尾币', '作为主预言机的熔断校验辅助源']
])}
<p>应用见：用即时价格当预言机被闪电贷操纵的攻击推演见 <a href="#m02-9">M02.9 合约安全 II</a>；借贷清算如何依赖喂价见 <a href="#m05-3">M05.3 借贷协议深入</a>；“谁来宣布比赛结果”这类非价格数据的乐观预言机结算见 <a href="#m11-4">M11.4 结算与预言机</a>。</p>

<h2>3. 生产级价格校验与 L2 排序器宕机防线</h2>
<p>在 Arbitrum、Optimism、Base 等 Rollup 上（见 <a href="#m04-5">M04.5 Rollup 深入</a>），如果排序器（Sequencer）宕机 2 小时后突然恢复，恢复瞬间链上价格仍停留在 2 小时前，普通用户还没来得及补仓，机器人就能瞬间以旧价发起清算或无风险套利。因此 L2 协议<strong>必须接入 Sequencer Uptime Feed 并设置恢复后的宽限期（如 3,600 秒）</strong>。</p>
${code('SOLIDITY', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface AggregatorV3Interface {
    function latestRoundData() external view returns (
        uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound
    );
}

contract SafeOracleConsumer {
    AggregatorV3Interface public immutable priceFeed;
    AggregatorV3Interface public immutable sequencerFeed; // L2 排序器状态源
    uint256 public constant MAX_STALENESS = 3600;         // 心跳上限（示例：1 小时）
    uint256 public constant GRACE_PERIOD = 3600;          // 排序器恢复后宽限期（示例：1 小时）
    // 业务合理区间（自己的熔断器）。多数 Chainlink 价格源已不再使用聚合器的 minAnswer/maxAnswer，
    // 不能指望它们兜底，所以在自己的合约里设上下限
    int256 public immutable minPrice;
    int256 public immutable maxPrice;

    error SequencerDown();
    error SequencerFeedNotReady();
    error GracePeriodNotOver();
    error InvalidPrice();
    error StalePrice();
    error PriceOutOfRange();

    constructor(address _priceFeed, address _sequencerFeed, int256 _minPrice, int256 _maxPrice) {
        priceFeed = AggregatorV3Interface(_priceFeed);
        sequencerFeed = AggregatorV3Interface(_sequencerFeed);
        minPrice = _minPrice;
        maxPrice = _maxPrice;
    }

    function getSafePrice() external view returns (uint256) {
        // 1. 检查 L2 排序器是否在线且已过宽限期
        if (address(sequencerFeed) != address(0)) {
            (, int256 seqStatus, uint256 startedAt,,) = sequencerFeed.latestRoundData();
            // startedAt == 0：状态源还没初始化（官方文档说明只在 Arbitrum 上可能出现）。
            // 不拦住的话，下面 block.timestamp - 0 会远大于宽限期，检查被直接绕过
            if (startedAt == 0) revert SequencerFeedNotReady();
            if (seqStatus != 0) revert SequencerDown(); // 0 = 在线, 1 = 宕机
            if (block.timestamp - startedAt <= GRACE_PERIOD) revert GracePeriodNotOver();
        }
        // 2. 读取价格并做完整防御校验
        // answeredInRound 在官方接口文档中已标为 Deprecated，不再拿它判断过期
        (, int256 answer,, uint256 updatedAt,) = priceFeed.latestRoundData();
        if (answer <= 0) revert InvalidPrice();
        if (updatedAt == 0 || block.timestamp - updatedAt > MAX_STALENESS) revert StalePrice();
        if (answer < minPrice || answer > maxPrice) revert PriceOutOfRange(); // 触发后暂停业务、人工介入
        return uint256(answer);
    }
}
`)}
${call('info', `<p><strong>两处常见旧写法要更新（截至 2026 年 11 月，以 Chainlink 官方文档为准）。</strong>① 很多旧教程用 <code>answeredInRound &lt; roundId</code> 判断过期。官方 API 文档已把 <code>answeredInRound</code> 标为 Deprecated，判断过期要看 <code>updatedAt</code> 与心跳。② 很多旧教程让你比对聚合器的 <code>minAnswer</code>/<code>maxAnswer</code>（LUNA 事件里价格卡在 minAnswer 下限）。官方文档说明这组值在多数价格源上已不再使用。接入前先查你用的价格源是否还设了上下限；没有就像上面一样，在自己的合约里设业务合理区间。来源：docs.chain.link/data-feeds/api-reference、docs.chain.link/data-feeds/l2-sequencer-feeds。</p>`)}
<p>用下面的交互实验调整价格波动、偏差阈值与 L2 排序器恢复时间，观察不同参数下何时会出现套利窗口。</p>
${lab('oracle')}

<h2>4. VRF 可验证随机数与 OEV 预言机价值捕获</h2>
<ul>
<li><strong>VRF（Verifiable Random Function）</strong>：区块链是确定性状态机，绝不能用 <code>block.timestamp</code> 或 <code>blockhash</code> 生成抽奖或盲盒随机数（验证者可操纵或挑区块）。VRF 采用“请求-回调”两笔交易：合约发请求 → 链下节点用私钥对种子算出随机数与密码学证明 → 链上验证合约验真后再回调业务合约。完整的 VRF 时序图与消费者合约代码见 <a href="#m04-10">M04.10 数据基础设施</a> §5.1。</li>
<li><strong>OEV（Oracle Extractable Value）</strong>：MEV 的重要子类（见 <a href="#m04-7">M04.7 MEV</a>）。当抵押品下跌触发借贷清算时，谁先打包到预言机更新交易之后，谁就赚走 5%–10% 的清算奖金。传统模式下这笔钱大部分流向了区块构建者和验证者。OEV 方案让清算搜索者为“紧跟价格更新执行清算的权利”竞拍，再把大部分拍卖收入返还给借贷协议。例如 Chainlink SVR（Smart Value Recapture）2024 年 12 月推出，2025 年 3 月起在 Aave 以太坊主网启用；API3 等预言机也有自己的 OEV 拍卖方案。这类产品的名称、架构和分成比例变化很快，截至 2026 年 11 月的情况以各家官方文档为准。</li>
</ul>

<h2>5. 链下自动化：去中心化 Keeper 与防抢跑</h2>
<p>借贷清算、收益金库定时复投（Harvest）、限价单触发都需要外部账号发交易。生产环境有三种常见做法：</p>
<ol>
<li><strong>自建机器人</strong>：团队自己跑脚本监听条件并发交易。完全可控，但要自己做多活、RPC 备份和 Gas 管理，单点宕机就会漏执行。</li>
<li><strong>去中心化 Keeper 网络</strong>：合约暴露 <code>checkUpkeep</code> / <code>performUpkeep</code>，由 Chainlink Automation、Gelato 这类网络的节点模拟和执行（下图）。</li>
<li><strong>无许可激励</strong>：函数对任何人开放，执行者拿奖励（例如清算奖金、复投分成）。搜索者会互相竞争，但奖励要覆盖 Gas，且要防抢跑。</li>
</ol>
${mm('去中心化 Keeper / Automation 执行流程', `
flowchart LR
  C["目标协议合约<br/>暴露 checkUpkeep 视图"] -->|"链下节点每块模拟"| K["Keeper 网络<br/>Chainlink Automation / Gelato"]
  K -->|"条件满足"| TX["发交易调用 performUpkeep"]
  TX --> C
  C -->|"链上二次复核条件<br/>防重放与防抢跑"| OK["执行复投/结算并付 Gas 补贴"]
`, [
  ['flow', '链下网络不断免费模拟调用 view 函数检查触发条件，只有返回 true 时才花 Gas 上链执行。'],
  ['risk', '不要盲信 checkUpkeep 传进来的 calldata！performUpkeep 必须在链上重新校验全部前置条件。'],
  ['key', '高价值任务（如大额清算）可以做成“无许可竞争 + 激励”，而风控暂停或参数调整应限定白名单 Keeper。']
])}

<h2>6. 生产环境清单</h2>
${tbl(['检查项', '为什么', '怎么验证'], [
  ['校验 <code>answer > 0</code>、<code>updatedAt</code> 与心跳超时', '防止预言机停更或返回异常零值导致误清算', '在 Foundry 中用 <code>vm.warp</code> 快进超时，确认合约 revert'],
  ['在自己的合约里设价格合理区间（自定义熔断）', '旧聚合器的 minAnswer 下限曾让报价卡死（LUNA 事件）；而多数价格源现在已不再使用 minAnswer/maxAnswer，不能指望它们兜底', '先查所用价格源是否设了上下限；单测：mock 价格超出 minPrice/maxPrice 时必须 revert 并暂停借贷'],
  ['L2 排序器状态源未初始化（startedAt == 0）时拒绝', '否则宽限期检查被绕过', '单测：mock startedAt = 0，确认 revert'],
  ['L2 接入 Sequencer Uptime Feed + 宽限期', '避免排序器恢复瞬间用户来不及补仓而被抢清算', '模拟 sequencerFeed 返回 1 或刚恢复 60 秒，验证清算被拒绝'],
  ['主备预言机或偏差熔断（如 Push + TWAP）', '单源故障或被操纵时自动进入保护模式', '设定主备偏差超过 3%–5% 自动告警并暂停大额借出']
])}

${exercises([
  ['某 L2 借贷协议接入了 ETH/USD Push 预言机（心跳 1 小时，偏差 0.5%）。若开发团队忘记接入 Sequencer Uptime Feed，排序器宕机 90 分钟期间现货跌了 15%，恢复后第一秒会发生什么？', '<p>排序器刚恢复时，预言机更新交易与海量清算机器人会同时涌入。若旧价刚好未超宽松心跳，机器人可能按旧价借出超额资产；若预言机立刻更新了 -15% 的新价，正常用户在宕机期间根本无法充值补仓，会在恢复第一秒被直接清算，引发协议声誉与坏账风险。</p>'],
  ['为什么说「Pull 模式预言机」更适合 50 倍杠杆的链上永续合约，而不是 Push 模式？', '<p>50 倍杠杆下 2% 的波动就触发强平。Push 模式 0.5% 偏差加链上打包延迟会制造巨大的“前置抢跑（Latency Arbitrage）”空间，让套利者看着 CEX 价格打爆永续协议流动性池；Pull 模式把亚秒级签名直接塞进开平仓交易，大幅压缩延迟套利窗口。</p>']
])}
${checklist([
  '能说出 Push、Pull 与 TWAP 三类预言机的核心取舍与适用协议类型。',
  '能手写出安全读价函数：排序器状态源已初始化、排序器在线、宽限期已过、价格大于 0、未过期、在业务合理区间内。',
  '能解释为什么链上不能用区块哈希做抽奖，以及 VRF 的两阶段回调流程。',
  '能为自动化任务设计链下 check + 链上二次复核的 Keeper 接口。'
])}
${mistakes([
  ['只要用了 Chainlink，直接读 latestAnswer() 就绝对安全', '必须用 latestRoundData() 同时检查 updatedAt 新鲜度、answer > 0、L2 排序器状态，并在自己的合约里设业务合理区间（多数价格源已不再使用 minAnswer/maxAnswer）。'],
  ['Pull 预言机因为链下签发，所以比 Push 不安全', 'Pull 预言机同样由多节点门限签名或聚合签名背书并在链上验签，安全边界取决于验证者集合与价格过期窗口，而不是推拉形态。'],
  ['Keeper 脚本跑在自己一台云服务器上就够了', '单点服务器宕机、RPC 断线或 Gas 估算偏低都会导致清算延迟引发穿仓；核心任务应采用去中心化 Keeper 网络或自建多活备份。']
])}
${recap([
  'Push 适合低频稳健借贷，Pull 适合高频衍生品与长尾资产，TWAP 适合做交叉校验辅助源。',
  '安全接入预言机必备：非负校验、心跳新鲜度、自设的业务合理区间与 L2 排序器宽限期；不再依赖已弃用的 answeredInRound。',
  'VRF 提供可验证链上随机性；OEV 通过拍卖清算优先权把原本流失的 MEV 返还给协议。',
  '去中心化 Keeper 解决链上自触发难题，且 performUpkeep 必须在链上复核全部安全条件。'
])}
${quiz([
  { q: '在 L2 借贷协议中接入 Sequencer Uptime Feed 并设置 1 小时宽限期（Grace Period）的主要目的是什么？', o: ['在宕机恢复后让协议继续用旧价格一小时，降低每次读取预言机的 Gas 费', '排序器恢复后给借款人留出补仓或还款时间，防止一恢复就被清算', '让排序器有时间补齐漏掉的区块，提高 L2 的出块速度', '替代价格预言机，直接提供宕机期间的 ETH 价格'], a: 1, why: '排序器宕机期间用户无法发送补仓交易，恢复后设置宽限期可避免用户在恢复第一秒就被清算机器人打爆。' },
  { q: '对比 Push（Chainlink）与 Pull（Pyth）预言机，下列哪项描述准确？', o: ['Push 模式由每笔交易的用户承担喂价 Gas，所以调用方要在交易里附带更新费', 'Pull 模式在链下高频报价，由调用方在交易中附带签名数据，上链验签后更新', 'Pull 模式与 Push 接口完全相同，合约不需要修改任何函数签名', 'Push 模式由节点主动推送，完全不存在陈旧报价风险'], a: 1, why: 'Pull 模式在链下高频签发，仅在用户交互时随交易带入 calldata 验签，因此能以极低成本覆盖高频率和多资产。' },
  { q: '为什么不能用 keccak256(abi.encodePacked(block.timestamp, block.prevrandao)) 来做高价值链上抽奖？', o: ['Solidity 编译器不支持把 block.prevrandao 传入 encodePacked，会直接报错', '出块验证者可以提前算出结果，并通过放弃出块来影响中奖结果', '计算该哈希的 Gas 费太高，参与人数一多就会超过区块上限', '不同节点的本地时间不同，算出的哈希会不一致'], a: 1, why: '区块属性对出块者并非不可预测，高价值奖池会激励验证者通过选择性出块操纵随机数，应使用 VRF。' },
  { q: '关于 OEV（预言机可提取价值），下列哪项最准确？', o: ['它是协议按月付给预言机节点的固定费用，价格更新越频繁费用越高', '它指价格更新触发清算或套利产生的 MEV，协议可通过拍卖收回一部分', '它只存在于比特币网络，指矿工打包铭文得到的额外收益', '它是一种替代 ERC-20 的代币标准，把价格写进代币合约'], a: 1, why: '预言机更新往往直接触发高额清算奖金，OEV 机制通过拍卖价格更新后的首笔执行权，把价值返还给协议与用户。' }
])}
${terms([
  ['推模式预言机', 'Push Oracle', '由链下节点网络按心跳或价格偏差阈值主动把最新价格写入链上合约的预言机架构。'],
  ['拉模式预言机', 'Pull Oracle', '链下高频签发价格证明，由用户在发起交易时按需附带证明到链上验签使用的架构。'],
  ['排序器在线源', 'Sequencer Uptime Feed', 'L2 上用于查询 Rollup 排序器当前在线状态及最近恢复时间戳的专用预言机。'],
  ['可验证随机函数', 'VRF (Verifiable Random Function)', '能同时输出随机数及其密码学证明的算法，使合约可验证随机数未被篡改。'],
  ['OEV', 'Oracle Extractable Value', '因预言机价格更新而产生的 MEV（主要是借贷清算收益）。'],
  ['Keeper / Automation', 'Decentralized Keeper Network', '监听链上条件并在满足时自动提交交易触发合约执行的去中心化机器人网络。']
])}
` });
})();
