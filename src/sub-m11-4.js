/* ---------- M11 预测市场与衍生品（4/10）：M11.4 ---------- */
(() => {
CUR = 'm11-4';
addCh({ id: 'm11-4', nav: '结算与预言机', title: 'M11.4 结算与预言机：谁来宣布结果', desc: '中心化裁决、Augur 投票、UMA 乐观预言机，以及规则措辞的坑', html: `
<h1>M11.4 结算与预言机：谁来宣布结果</h1>
${meta(['说出结算的核心难题，并比较中心化裁决、去中心化投票、乐观预言机三种方案。', '画出 UMA 乐观预言机“提议 → 挑战期 → 争议 → DVM 投票”的状态机，并算出保证金奖惩。', '写出一份没有歧义的结算规则，并设计结算监控与自动争议服务。'], '<a href="#m11-1">M11.1 预测市场入门</a>、<a href="#m11-2">M11.2 交易与套利</a>')}
${beginner(`<p><strong>预言机（Oracle）</strong>：把链外世界的信息（比赛比分、选举结果、价格）写进区块链的机制。合约自己看不到现实世界，只能信任预言机。</p>
<p><strong>保证金（Bond）</strong>：提出结果或提出质疑时必须押上的一笔钱。说错了就会被罚没，用来让说谎变得昂贵。</p>
<p><strong>挑战期（Liveness / Challenge Period）</strong>：一个结果被提出后，允许任何人质疑的时间窗口。窗口结束没人质疑，结果就生效。</p>
<p><strong>治理代币（Governance Token）</strong>：持有者可以参与投票的代币。在 Augur 里是 REP，在 UMA 里是 UMA。</p>
<p><strong>谢林点（Schelling Point）</strong>：在无法沟通时，人们会自然选择的那个共同答案。投票型预言机假设“诚实答案”就是谢林点。</p>`)}

<h2>1. 一句话理解</h2>
${one('预测市场的合约能托管资金、能自动兑付，但它不知道现实中发生了什么；结算机制的全部任务，就是用尽量低的信任成本，让“谁说了算”这件事难以被收买、难以被误判。')}
${call('analogy', `<p>结算像足球比赛的裁判系统：主裁判当场判罚（提议结果）；有争议时可以申请视频回看（挑战）；回看还有分歧就交给更高一级的委员会（投票裁决）。绝大多数判罚没有争议，只有少数需要升级。</p>
<p><strong>类比的局限</strong>：足球裁判由联赛任命并承担职业责任；去中心化预言机的“裁判”是匿名的代币持有人，他们可能同时在市场里下注。激励设计必须让他们说真话比说谎更赚钱。</p>`)}
${art('一图看懂：乐观预言机默认接受提议，有人争议才升级到投票', 660, 352, [
  S.box(10, 126, 150, 84, { k: 'warn', icon: 'person', t: '提议者', s: '押保证金\n750 USDC' }),
  S.arrow(162, 168, 198, 168, { k: 'plain' }),
  S.box(200, 114, 172, 108, { k: 'key', icon: 'clock', t: '挑战期', s: '示例 2 小时\n任何人可以争议' }),
  S.box(426, 28, 224, 80, { k: 'ok', icon: 'check', t: '无人争议：结果生效', s: '取回 750 + 奖励 5\n绝大多数市场走这条' }),
  S.route([[374, 150], [400, 150], [400, 68], [424, 68]], { k: 'ok' }),
  S.box(426, 134, 224, 70, { k: 'warn', icon: 'warn', t: '有人争议', s: '争议者押等额 750 USDC' }),
  S.arrow(374, 169, 424, 169, { k: 'warn' }),
  S.box(426, 236, 224, 76, { k: 'risk', icon: 'users', t: 'DVM：UMA 持有人投票', s: '败方保证金被罚没\n一半给胜方（示例）' }),
  S.arrow(538, 206, 538, 234, { k: 'risk' }),
  S.text(330, 340, '诚实提议者净赚 5，说谎要赔 750；安全靠“至少一个诚实且在线的监督者”（示例）', { size: 13.5, anchor: 'middle', mw: 620 })
], [
  ['flow', '提议者押保证金提交结果，挑战期内没人反对就生效；有人反对才进入 DVM 投票。'],
  ['key', '保证金让说谎变得昂贵：说错的一方损失保证金，说对的一方拿奖励。'],
  ['fail', '挑战期内没人盯着，错误结果就会生效；所以要有机器人或人工监控。'],
  ['risk', 'DVM 最终由 UMA 持有人投票，持币集中时大户可能左右结果。']
], '提议者押保证金提交结果，进入挑战期。无人争议则结果生效并取回保证金加奖励；有人争议则双方押等额保证金，升级到 UMA 持有人投票，败方保证金被罚没。', 'm11-4')}

<h2>2. 结算的核心难题与三种方案</h2>
<p>任何结算方案都要回答四个问题：<strong>谁</strong>提出结果？<strong>何时</strong>结果生效？<strong>怎样</strong>纠错？纠错的<strong>最终仲裁者</strong>是谁？</p>
${tbl(['方案', '谁说了算', '代表', '优点', '缺点'], [
  ['中心化裁决', '平台或其指定的委员会', 'Kalshi 等持牌平台、传统博彩', '快、便宜、可以处理复杂语义；受监管约束', '单点信任；平台可能犯错或有利益冲突'],
  ['去中心化投票', '治理代币持有人质押投票', 'Augur（REP）', '无需信任单一方；有分叉作为最终手段', '慢（数天到数周）；每个市场都要投票时成本高'],
  ['乐观预言机', '提议者提议（UMA 通用版任何人可提议；Polymarket 2025-08 起限白名单提议者，争议仍任何人可发起），默认接受，有争议才投票', 'UMA（Polymarket 的事件类市场使用；2025-09 起价格类市场改用 Chainlink；2026 年起新协议合约加了聚合层，可接多源，以官方为准）', '大多数市场几小时内结算，成本低；争议有升级路径', '依赖“有人盯着并愿意质疑”；最终仍取决于代币投票'],
])}
<h3>2.1 Augur：报告、争议轮与分叉</h3>
${steps(['<strong>指定报告人</strong>：市场创建者指定一个报告人，在事件结束后的规定时间内（v1 中为 3 天）报告结果，并质押 REP。', '<strong>公开报告</strong>：指定报告人没有按时报告，任何人都可以报告，并获得对方被罚没的质押。', '<strong>争议轮</strong>：任何人都可以质押 REP 支持另一个结果。推翻当前结果所需的质押每一轮大约翻倍。', '<strong>分叉（Fork）</strong>：争议质押累计超过 REP 总量的一定比例（v1 设计约 2.5%），整个系统分叉成多个“宇宙”。' + cite('Augur.Guide（v1）：报告流程', 'https://crystalballbe.github.io/version1-english/4-reporters/1-reporting-process.html') + 'REP 持有人必须把代币迁移到自己认为正确的宇宙；错误宇宙里的 REP 预期会失去价值。', '<strong>结论</strong>：说谎者要么在争议轮里输掉质押，要么在分叉后持有一文不值的代币。'])}
<h3>2.2 UMA 乐观预言机：完整流程</h3>
<p><strong>乐观预言机（Optimistic Oracle）</strong>的思路是：“先假设提议者说的是真的；如果不对，任何人都可以拿钱出来质疑。”只有被质疑的少数请求才进入昂贵的投票。</p>
${call('info', `<p><strong>现状（截至 2026 年 11 月，以官方为准）</strong>：2025 年 8 月 UMA 治理提案 UMIP-189 通过后，Polymarket 的市场改用托管版乐观预言机（MOOV2）：<strong>提议</strong>限白名单提议者，<strong>争议</strong>仍然任何人都可以发起。2025 年 9 月起，Polymarket 的价格类市场改用 Chainlink 结算；2026 年推出的 Protocol V2 新增结算聚合层（OracleAggregator），可以接 UMA、Chainlink 等数据源，新市场 2026 年 11 月起分批迁入，旧持仓不转换。下面的流程讲的是 UMA 乐观预言机本身的机制。${cite('The Block：UMA 将 Polymarket 提议限于白名单（2025-08）', 'https://www.theblock.co/post/366507/polymarket-uma-oracle-update')}${cite('Polymarket 文档：Protocol V2 合约迁移', 'https://docs.polymarket.com/migrate/polymarket-v2/contract-integrations')}</p>`)}
${mm('UMA 乐观预言机的结算流程（以 Polymarket 为例）', `
flowchart TB
  RQ["市场到期<br/>适配器合约发起价格请求"] --> PR["提议者提交结果<br/>并押上保证金"]
  PR --> LV{"挑战期内<br/>有人争议？<br/>示例 2 小时"}
  LV -->|"否"| ST["结果生效<br/>提议者取回保证金并获奖励"]
  LV -->|"是：第一次争议"| RS["请求重置<br/>重新等待新提议"]
  RS --> PR2["新提议 + 新挑战期"]
  PR2 --> LV2{"再次被争议？"}
  LV2 -->|"否"| ST
  LV2 -->|"是"| DVM["升级到 DVM<br/>UMA 持有人投票"]
  DVM --> CR["提交加密投票<br/>commit"]
  CR --> RV["公开投票<br/>reveal"]
  RV --> FN["多数结果生效<br/>败方保证金被罚没"]
  ST --> PAY["适配器调用 reportPayouts<br/>赢方份额可赎回"]
  FN --> PAY
`, [
  ['flow', '正常路径只有“请求 → 提议 → 挑战期结束 → 生效”四步，通常几小时完成。绝大多数市场走这条路。'],
  ['key', 'Polymarket 的适配器对第一次争议做“重置”而不是直接投票，给提议者一次纠正的机会，减少进入 DVM 的数量（截至 2026 年 11 月公开资料）。另外，2025-08 起 Polymarket 的提议限白名单提议者，争议不限；价格类市场 2025-09 起用 Chainlink，2026 年起新协议市场经聚合层接多源，以官方为准。' + cite('Polymarket 文档：市场结算', 'https://docs.polymarket.com/concepts/resolution')],
  ['fail', '挑战期内没人盯着，错误提议就会生效。乐观预言机的安全性依赖“至少一个诚实且在线的监督者”。'],
  ['risk', 'DVM 投票的最终结果取决于 UMA 代币持有人。持币集中时，大户可能左右结果，并且他们可能同时持有市场仓位。'],
  ['limit', '进入 DVM 后，结算需要额外数天（commit 和 reveal 各约 1 天的投票轮次，示例）。资金在此期间被锁定。']
])}
${mm('乐观预言机请求的状态机', `
stateDiagram-v2
  state "已请求" as Requested
  state "已提议" as Proposed
  state "已争议" as Disputed
  state "DVM 投票中" as Voting
  state "可结算" as Resolvable
  state "已结算" as Settled
  [*] --> Requested
  Requested --> Proposed: 提议者押保证金提交结果
  Proposed --> Resolvable: 挑战期结束且无人争议
  Proposed --> Disputed: 争议者押等额保证金
  Disputed --> Voting: 提交 DVM
  Voting --> Resolvable: 投票揭晓
  Resolvable --> Settled: 任何人调用 settle
  Settled --> [*]
`, [
  ['key', '每个状态只能沿箭头前进，没有回退。工程上要把这个状态机原样建模在你的数据库里，方便监控。'],
  ['flow', 'settle 可以由任何人调用；生效后适配器再把结果写入条件代币合约。'],
  ['fail', '如果没有人调用 settle，结果虽然已确定，但链上不会更新。生产系统需要一个自动调用 settle 的守护进程。'],
  ['risk', 'Disputed 状态持续期间，市场价格会剧烈波动。做市商应该在进入此状态时自动撤单。']
])}
<h3>2.3 保证金与奖惩</h3>
<p><strong>算一算（示例，简化模型）</strong>：提议保证金 750 美元稳定币（示例），提议奖励 5，争议者押等额保证金。假设败方保证金的一半奖励给胜方，另一半归协议（具体比例以 UMA 合约参数为准）。<strong>简化模型</strong>：奖励只记给正确的提议者，忽略最终费用。真实的 UMA OOV2 合约里，胜方（提议者或争议者）拿回自己的保证金 + 对方保证金扣除焚烧部分 + 请求奖励，另外还有一笔固定的最终费用，所以情形二争议者实际约为 375 + 奖励（本例 380），以合约参数为准。</p>
${steps(['情形一：提议正确，无人争议。提议者取回 750，再得 5 奖励，净赚 5。', '情形二：提议错误，被争议，DVM 判争议者胜。争议者取回 750，再得 375；提议者损失 750。', '情形三：提议正确，却被恶意争议，DVM 判提议者胜。提议者取回 750，得 375 和奖励；争议者损失 750。', '结论：保证金让“随意提议”和“恶意争议”都有成本。但 750 USDC 相对一个数百万美元的市场很小，真正的防线是 DVM 投票的诚实性。'])}
${call('deep', `<p><strong>腐败成本 vs 腐败收益</strong>：一个预言机安全的必要条件是“收买投票的成本 > 通过错误结算能获得的收益”。UMA 的设计假设：收买多数投票需要大量 UMA 代币，而错误结算一旦被发现会打压 UMA 价格，攻击者自己持有的代币会贬值。这个假设在持币集中、或单个市场金额巨大时会变弱。</p>`)}

<h2>3. 规则措辞与边界案例</h2>
<p>多数结算争议不是预言机“坏了”，而是规则可以有两种读法。一份好的结算规则必须写清以下要素：</p>
${tbl(['要素', '含糊写法（示例）', '清晰写法（示例）'], [
  ['判定主体', '“X 宣布……”', '“X 的官方网站或官方社交账号发布……”'],
  ['数据源', '“根据官方数据”', '“以某机构首次公布的数值为准，后续修订不影响结算”'],
  ['时间与时区', '“年底前”', '“2026-12-31 23:59:59 UTC 前”'],
  ['程度门槛', '“达成协议”', '“双方签署具有法律约束力的文件；口头同意或框架性声明不算”'],
  ['推迟 / 取消', '未提及', '“事件推迟到截止时间之后，按 NO 结算；事件取消，按 50-50 结算”'],
  ['数据源失效', '未提及', '“首选数据源不可用时，依次使用备用源 A、B”'],
  ['最终解释权', '未提及', '“规则未覆盖的情况，以预言机投票结果为准”']
])}
<h3>3.1 历史争议的常见类型</h3>
${tbl(['争议类型', '结构性例子', '教训'], [
  ['“宣布”还是“完成”', '规则写“达成协议”，现实中只有口头表态或框架声明，未签署正式文件', '规则要定义“完成”的最低证据标准'],
  ['数据修订', '统计数据首次公布后被修订，两个数值落在区间两侧', '写明使用首次公布值还是最终值'],
  ['定义模糊', '问题问某人是否“穿了西装”，对“西装”的定义产生分歧', '避免依赖主观判断的措辞'],
  ['时区与截止点', '事件发生在 UTC 与当地时间的跨日边界', '统一使用 UTC 并写到秒'],
  ['投票者利益冲突', '持有大量投票代币的一方同时持有市场仓位', '限制单一投票权重、增加独立仲裁层'],
  ['事件被撤销或推翻', '比赛结果事后因违规被改判', '写明以“比赛结束时官方结果”还是“最终裁定”为准']
])}
${call('warn', `<p><strong>真实案例（截至 2026 年公开资料）</strong>：2025 年 3 月，Polymarket 上一个关于“乌克兰是否在规定日期前同意与美国的矿产协议”的市场，在协议尚未正式签署时被 UMA 投票结算为 YES，市场规模约 700 万美元。社区广泛质疑少数 UMA 大户的投票左右了结果；平台表示这不属于平台故障，不予退款。${cite('The Block：Polymarket 称 UMA 大户治理攻击前所未有', 'https://www.theblock.co/post/348171/polymarket-says-governance-attack-by-uma-whale-to-hijack-a-bets-resolution-is-unprecedented')}这个案例同时暴露了“规则措辞”和“投票权集中”两个问题。</p>`)}

<h2>4. 多预言机、仲裁与系统设计启示</h2>
<p>单一预言机有单点风险。常见的加固方式：</p>
${steps(['<strong>多源校验</strong>：结算前比对多个独立数据源（例如两家体育数据商）。一致才自动提议，不一致转人工。', '<strong>保证金递增</strong>：每次争议，所需保证金翻倍（Reality.eth 采用这种“保证金升级”博弈）。愿意押更多钱的一方更可能是对的。', '<strong>外部仲裁</strong>：争议升级到独立仲裁机构（例如 Kleros 这类去中心化仲裁协议，或平台指定的仲裁委员会）。', '<strong>紧急暂停与人工兜底</strong>：发现明显错误时，由多签治理暂停结算，经过时间锁后修正。必须公开透明，否则会变成新的中心化风险。', '<strong>无效结算（Void / 50-50）</strong>：规则无法判定时，按 50-50 或退款结算，避免强行判一方赢。'])}
${mm('结算系统的分层防线', `
flowchart LR
  D1["数据源 A"] --> AG["结果聚合器<br/>比对多源"]
  D2["数据源 B"] --> AG
  AG -->|"一致"| AP["自动提议<br/>押保证金"]
  AG -->|"不一致"| HM["人工审核"]
  HM --> AP
  AP --> OO["乐观预言机<br/>挑战期"]
  W["监督机器人<br/>独立数据源"] -->|"发现不符则争议"| OO
  OO -->|"有争议"| VT["投票或仲裁"]
  OO -->|"无争议"| FIN["最终结果"]
  VT --> FIN
  FIN --> CT["条件代币合约<br/>reportPayouts"]
`, [
  ['flow', '提议方和监督方使用不同的数据源，避免“同一个错误数据源”同时骗过两边。'],
  ['key', '每一层都假设上一层可能出错：聚合器防数据源错误，挑战期防提议错误，投票防恶意争议。'],
  ['limit', '层数越多越安全，但结算越慢。资金锁定时间是用户体验和资本效率的成本。'],
  ['risk', '人工审核和紧急暂停是中心化权力。必须用多签、时间锁和公开日志约束。']
])}
<h3>4.1 对系统设计的启示</h3>
${tbl(['原则', '具体做法'], [
  ['规则先于市场', '上线前由第二人审核规则，检查表覆盖：数据源、时区、门槛、推迟、取消、数据修订'],
  ['保证金与市场规模挂钩', '大市场使用更高的提议保证金和更长的挑战期（示例：未平仓量 > 100 万美元时挑战期 ≥ 2 小时）'],
  ['监控挑战期', '每个进入 Proposed 状态的请求，都由独立机器人比对结果，异常即告警'],
  ['结算中的市场暂停交易', 'Disputed 状态下暂停新订单或扩大价差，保护不知情的用户'],
  ['公开所有结算记录', '提议、争议、投票结果全部可查，便于社区监督']
])}

<h2>5. 工程层：接入乐观预言机与结算监控</h2>
<p>UMA 的乐观预言机 V3（Optimistic Oracle V3）提供“断言”（assertion）接口：你提交一句关于现实世界的声明，挑战期内无人争议即视为真。下面是一个简化的接入合约（示意，接口名参考 UMA 公开文档，生产前请核对版本）：</p>
${code('SOLIDITY', `
pragma solidity ^0.8.20;
import "@uma/core/contracts/optimistic-oracle-v3/interfaces/OptimisticOracleV3Interface.sol";

contract SimpleResolver {
    OptimisticOracleV3Interface public immutable oo;
    mapping(bytes32 => uint256) public assertionToMarket; // 断言 ID → 市场 ID
    mapping(uint256 => bool) public resolvedYes;
    mapping(uint256 => bool) public resolved;

    IERC20 public immutable bondToken;                     // 保证金代币（须在 UMA 白名单内，如 USDC）

    constructor(address _oo, IERC20 _bondToken) { oo = OptimisticOracleV3Interface(_oo); bondToken = _bondToken; }

    // 提议者调用：断言“市场 marketId 的结果为 YES”
    // 调用前提议者需 approve 保证金代币给本合约，本合约再 approve 给 oo（此处省略）
    // 注意：assertTruthWithDefaults 会把 callbackRecipient 设为 address(0)，不会回调本合约，
    // 所以要用完整版 assertTruth 并把 callbackRecipient 设为 address(this)
    function assertYes(uint256 marketId, bytes calldata claim) external returns (bytes32 id) {
        id = oo.assertTruth(
            claim,
            msg.sender,                                    // asserter：结算后取回保证金的地址
            address(this),                                 // callbackRecipient：接收下面两个回调
            address(0),                                    // escalationManager：不用
            7200,                                          // liveness：挑战期 2 小时（示例）
            bondToken,
            oo.getMinimumBond(address(bondToken)),         // 最低保证金
            oo.defaultIdentifier(),                        // ASSERT_TRUTH
            bytes32(0)                                     // domainId
        );
        assertionToMarket[id] = marketId;
    }

    // 挑战期结束或 DVM 投票后，由预言机回调
    function assertionResolvedCallback(bytes32 assertionId, bool assertedTruthfully) external {
        require(msg.sender == address(oo), "only oracle");
        uint256 m = assertionToMarket[assertionId];
        if (assertedTruthfully) { resolved[m] = true; resolvedYes[m] = true; }
        // 断言被判为假：不结算，等待新的断言
    }

    function assertionDisputedCallback(bytes32 assertionId) external {
        require(msg.sender == address(oo), "only oracle");
        // 进入争议：链下服务应据此暂停该市场的做市
    }
}
`)}
<p>链下需要一个<strong>结算监控服务</strong>，记录每个请求的状态（示例表结构）：</p>
${code('SQL', `
CREATE TABLE resolution_requests (
  id             BIGSERIAL PRIMARY KEY,
  market_id      BIGINT NOT NULL,
  oracle         TEXT NOT NULL,                 -- uma_oo_v2 / uma_oo_v3 / manual
  request_key    BYTEA NOT NULL UNIQUE,         -- 链上请求或断言 ID
  state          TEXT NOT NULL,                 -- requested / proposed / disputed / voting / resolvable / settled
  proposed_value TEXT,                          -- YES / NO / 50-50
  our_value      TEXT,                          -- 我们独立数据源得出的结果
  proposer       BYTEA,
  liveness_end   TIMESTAMPTZ,                   -- 挑战期结束时间
  dispute_count  SMALLINT NOT NULL DEFAULT 0,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON resolution_requests (state, liveness_end);
`)}
${tbl(['指标（示例）', '含义', '告警阈值（示例）'], [
  ['resolution_mismatch', '提议结果 ≠ 我们独立得出的结果', '出现即 P1 告警，人工在挑战期内决定是否争议'],
  ['liveness_remaining_sec', '挑战期剩余时间', '不匹配的请求剩余 < 30 分钟仍未处理'],
  ['unsettled_after_liveness', '挑战期已过但无人调用 settle', '> 10 分钟，守护进程自动调用'],
  ['disputed_markets_open_orders', '处于争议中的市场仍有挂单', '> 0，自动撤单']
])}
${tryit(`<p><strong>任务：追踪一个真实市场的结算记录。</strong></p>
<ol><li>在一个已结算的 Polymarket 市场页面找到结算信息（通常有指向 UMA 的链接）。</li>
<li>打开 UMA 的预言机浏览页面（oracle.uma.xyz），用市场标题搜索对应的请求。</li>
<li>记录：提议结果、提议时间、挑战期长度、是否被争议、最终结果。</li>
<li>预期结果：多数市场显示“无争议，挑战期结束后结算”；如果找到有争议的市场，阅读争议理由，判断是规则措辞问题还是数据问题。</li></ol>`)}
${mistakes([
  ['链上预测市场是完全去信任的', '合约托管和兑付是去信任的，结果判定仍依赖预言机。乐观预言机最终依赖代币持有人投票。'],
  ['挑战期结束就一定是正确结果', '挑战期结束只说明没人争议。没人盯着时，错误结果也会生效。'],
  ['保证金越高越安全', '保证金太高会让诚实的争议者也无力质疑。保证金要和市场规模、争议者资金能力平衡。'],
  ['结算争议大多是预言机被黑客攻击', '大多数争议来自规则措辞模糊和边界情况，不是技术攻击。'],
  ['规则写得越短越好', '规则必须覆盖数据源、时区、门槛、推迟、取消、数据修订。短而含糊的规则是争议之源。']
])}
${recap([
  '结算要回答：谁提议、何时生效、怎样纠错、谁是最终仲裁者。',
  '三种方案：中心化裁决（快但单点信任）、去中心化投票（Augur，有分叉兜底）、乐观预言机（UMA，默认接受、有争议才投票）。',
  'UMA 流程：请求 → 提议（押保证金）→ 挑战期 → 争议 → DVM commit / reveal 投票 → settle。',
  '保证金让随意提议和恶意争议有成本；真正的防线是“腐败成本 > 腐败收益”。',
  '多数争议来自规则措辞。规则要写清判定主体、数据源、时区、门槛、推迟和取消处理。',
  '工程上要建模请求状态机，独立比对结果，挑战期内告警，争议中自动撤单，挑战期后自动 settle。'
])}
${quiz([
  { q: '乐观预言机的安全性最依赖下面哪一项？', o: ['每个市场都由全体代币持有人投票决定结果', '提议者的身份经过 KYC，提交错误结果会被追责', '挑战期内至少有一个诚实且在线的监督者愿意争议', '结算规则写得越短越好，减少误读'], a: 2, why: '乐观预言机默认接受提议。没有人争议，错误结果也会生效。它不要求每次投票，也不依赖 KYC。' },
  { q: '按本文示例的简化模型（保证金 750，败方保证金一半归胜方，奖励只记给提议者），错误提议被成功争议后，争议者净赚多少？', o: ['375 USDC', '750 USDC', '0', '1,500 USDC'], a: 0, why: '争议者取回自己的 750，并获得提议者保证金的一半 375。另一半归协议。真实合约里胜方还会拿到请求奖励（本例约 380），并有固定最终费用，以合约参数为准。' },
  { q: 'Augur 在争议质押累计超过阈值时会发生什么？', o: ['平台管理员介入，查看双方证据后直接裁决', '系统分叉，REP 持有人迁移到自己认为正确的宇宙', '市场自动按 50-50 结算，争议双方的质押原路退回', '所有 REP 被销毁，系统重新发行新代币'], a: 1, why: '分叉是 Augur 的最终手段：错误宇宙的 REP 预期失去价值，让说谎者付出代价。' },
  { q: '规则写“某统计数据超过 3%”。下面哪一条补充最能减少争议？', o: ['加上“请大家诚实判断，以多数人的理解为准”', '把 3% 改成 3.0%，精确到一位小数', '删除数据来源，以免不同机构的数字互相混淆，由提议者自行选择', '写明“以某机构首次公布值为准，后续修订不影响结算”'], a: 3, why: '数据修订是常见争议类型。明确首次值还是最终值，可以消除两种读法。' }
])}
${exercises([["计算题（示例，简化模型，忽略最终费用）：提议保证金 1,000 USDC，提议奖励 10 USDC，争议者押等额保证金，败方保证金一半归胜方、一半归协议。一个正确的提议被恶意争议，DVM 判提议者胜。双方各盈亏多少？", "<p>提议者取回自己的 1,000，再得到争议者保证金的一半 500，加上奖励 10，<strong>净赚 510 USDC</strong>。争议者<strong>损失 1,000 USDC</strong>。另外 500 归协议。保证金让恶意争议有成本，但最终防线仍是 DVM 投票的诚实性。</p>"], ["设计题：一条规则写着“某公司年底前发布新产品吗？”。按结算规则的要素，把它改写成没有歧义的版本。", "<p>判定主体：以该公司官方网站或官方社交账号的公告为准。时间：写明“2026-12-31 23:59:59 UTC 前”。门槛：定义“发布”为正式开放购买或下载，预告和发布会演示不算。推迟或取消：写明按 NO 结算或按 50-50 结算。数据源失效时依次使用备用源；规则未覆盖的情况以预言机投票结果为准。</p>"], ["设计题：一个请求刚进入 Proposed 状态。你的结算监控服务在挑战期内和挑战期后分别要做哪些检查？", "<p>挑战期内：用独立数据源算出 <code>our_value</code>，与提议结果比对；不一致时立即发 P1 告警，由人工决定是否争议。剩余时间少于 30 分钟仍未处理，再次告警。进入 Disputed 状态时，自动撤掉该市场的挂单。挑战期结束超过 10 分钟仍无人调用 settle，守护进程自动调用。</p>"]])}
${checklist(["能画出乐观预言机从请求、提议、挑战期、争议到 settle 的状态机，并标出第一次争议会重置请求。", "能按给定保证金和分配比例，算出三种情形下提议者与争议者的盈亏。", "能对照判定主体、数据源、时区、门槛、推迟取消等要素检查一份结算规则，并改写含糊措辞。", "能比较中心化裁决、Augur 投票、乐观预言机的信任假设和结算速度。", "能列出结算监控服务的关键告警，例如结果不匹配、挑战期后未 settle、争议中仍有挂单。"])}
${terms([
  ['预言机', 'Oracle', '把链外信息写入区块链的机制'],
  ['乐观预言机', 'Optimistic Oracle', '默认接受提议、只有被争议时才升级投票的预言机'],
  ['挑战期', 'Liveness Period', '提议后允许任何人争议的时间窗口'],
  ['保证金', 'Bond', '提议或争议时押上、出错会被罚没的资金'],
  ['DVM', 'Data Verification Mechanism', 'UMA 的代币持有人投票裁决机制，采用 commit-reveal 两阶段投票'],
  ['分叉', 'Fork（Augur）', '争议过大时系统拆分成多个宇宙，由 REP 持有人选择迁移'],
  ['断言', 'Assertion', 'UMA 乐观预言机 V3 中，关于现实世界的一条可被争议的声明'],
  ['无效结算', 'Void / 50-50 Resolution', '规则无法判定时按退款或各兑 0.5 结算的方式'],
  ['腐败成本', 'Cost of Corruption', '攻击者为操纵结果需要付出的成本，必须高于操纵带来的收益']
])}
` });
})();
