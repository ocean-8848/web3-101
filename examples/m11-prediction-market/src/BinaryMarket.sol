// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./IERC20.sol";

/// @title BinaryMarket：一个合约 = 一个二元预测市场（教学版）
/// @notice 对应手册 M11.11 / M11.12 的链上核心，做了三处简化：
///   1. 份额：合约内的 ERC-1155 式余额表 balanceOf[结果][地址]，不是完整的 ERC-1155；
///   2. 撮合：链上“互补出价”——YES 出价 p 与 NO 出价 ≥ 1-p 相加够 1，就铸造一组完整集合；
///   3. 结算：提议者（resolver）提议 → 挑战期 → 无人挑战则任何人可 finalize；有人挑战则仲裁者（arbiter）裁决。
/// 核心不变量：结算前，合约持有的抵押品 = 未赎回完整集合数 + 挂单托管 + 挑战保证金。
contract BinaryMarket {
    // ---------- 常量 ----------
    uint256 public constant ONE = 1e6; // 价格精度：1e6 = 1.00 USDC；份额与抵押品同精度，1 份 = 1e6
    uint8 public constant YES = 0;
    uint8 public constant NO = 1;
    uint8 public constant INVALID = 2; // 无效：YES、NO 各兑 0.5

    // Open：未提议（截止前是“交易中”，截止后是“已截止”）
    enum Status { Open, Proposed, Disputed, Finalized }

    struct Bid {
        address maker;   // 出价人
        uint8 outcome;   // 想买 YES 还是 NO
        uint256 price;   // 每份最高出价，(0, ONE)
        uint256 shares;  // 想买多少份
        uint256 escrow;  // 已托管的抵押品 = ceil(shares × price / ONE)
        bool open;       // 是否仍在挂单
    }

    // ---------- 不可变参数 ----------
    IERC20 public immutable collateral;
    uint64 public immutable deadline;      // 交易截止时间（unix 秒）
    uint64 public immutable disputeWindow; // 挑战期长度（秒）
    uint256 public immutable disputeBond;  // 挑战保证金
    address public immutable resolver;     // 提议结果的人（生产中换成 UMA 等乐观预言机）
    address public immutable arbiter;      // 有争议时的仲裁者（生产中是多签或代币投票）
    string public question;

    // ---------- 状态 ----------
    Status public status;
    uint8 public proposedOutcome;
    uint64 public proposedAt;
    address public disputer;
    uint8 public finalOutcome;

    mapping(uint8 => mapping(address => uint256)) public balanceOf; // 结果 => 地址 => 份额
    uint256[2] public totalSupply;  // [YES 总量, NO 总量]
    uint256 public escrowTotal;     // 所有挂单托管的抵押品
    uint256 public bondHeld;        // 正在托管的挑战保证金
    Bid[] public bids;

    // ---------- 事件 ----------
    event Split(address indexed user, uint256 amount);
    event Merge(address indexed user, uint256 amount);
    event OutcomeTransfer(uint8 indexed outcome, address indexed from, address indexed to, uint256 amount);
    event BidPlaced(uint256 indexed id, address indexed maker, uint8 outcome, uint256 price, uint256 shares);
    event BidCancelled(uint256 indexed id);
    event Matched(uint256 indexed yesId, uint256 indexed noId, uint256 shares, uint256 yesPaid, uint256 noPaid);
    event Proposed(uint8 outcome, uint64 at);
    event Disputed(address indexed disputer);
    event Finalized(uint8 outcome);
    event Redeemed(address indexed user, uint256 yesBurned, uint256 noBurned, uint256 paid);

    // ---------- 错误 ----------
    error TradingClosed();   // 已过截止时间，不能再 split / 出价 / 撮合
    error TooEarly();        // 还没到截止时间（不能提议）或挑战期还没结束（不能 finalize）
    error WindowOver();      // 挑战期已过，不能再挑战
    error BadStatus();       // 当前状态不允许这个操作
    error NotResolver();
    error NotArbiter();
    error NotMaker();
    error BadOutcome();
    error BadPrice();
    error ZeroAmount();
    error BidNotOpen();
    error NotCrossed();      // YES 出价 + NO 出价 < 1，无法凑成完整集合
    error SharesMismatch();  // 教学版只支持数量相同的两张出价整单成交
    error Insufficient();    // 份额不足
    error TransferFailed();

    constructor(
        IERC20 _collateral,
        string memory _question,
        uint64 _deadline,
        uint64 _disputeWindow,
        uint256 _disputeBond,
        address _resolver,
        address _arbiter
    ) {
        require(_deadline > block.timestamp, "deadline in past");
        collateral = _collateral;
        question = _question;
        deadline = _deadline;
        disputeWindow = _disputeWindow;
        disputeBond = _disputeBond;
        resolver = _resolver;
        arbiter = _arbiter;
    }

    modifier whileTrading() {
        if (block.timestamp >= deadline) revert TradingClosed();
        _;
    }

    // =====================================================================
    // 1. 份额：split / merge / transfer
    // =====================================================================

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

    /// @notice 点对点转让份额（场外交易、转给另一个钱包）
    function transfer(uint8 outcome, address to, uint256 amount) external {
        if (outcome > NO) revert BadOutcome();
        _burn(outcome, msg.sender, amount);
        balanceOf[outcome][to] += amount;
        totalSupply[outcome] += amount;            // _burn 减掉的总量加回来，总量不变
        emit OutcomeTransfer(outcome, msg.sender, to, amount);
    }

    // =====================================================================
    // 2. 极简链上撮合：YES 出价 + NO 出价 ≥ 1 → 铸造完整集合
    // =====================================================================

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

    /// @notice 撤单并退回托管。截止后也能撤，钱不会被锁住
    function cancelBid(uint256 id) external {
        Bid storage b = bids[id];
        if (b.maker != msg.sender) revert NotMaker();
        if (!b.open) revert BidNotOpen();
        b.open = false;                            // 先改状态（CEI）
        escrowTotal -= b.escrow;
        _push(b.maker, b.escrow);
        emit BidCancelled(id);
    }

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

    // =====================================================================
    // 3. 结算：提议 → 挑战期 →（无人挑战）finalize /（有人挑战）仲裁
    // =====================================================================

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

    // =====================================================================
    // 只读辅助
    // =====================================================================

    function tradingOpen() external view returns (bool) { return block.timestamp < deadline; }
    function bidsLength() external view returns (uint256) { return bids.length; }

    // =====================================================================
    // 内部函数
    // =====================================================================

    function _finalize(uint8 outcome) internal {
        status = Status.Finalized;
        finalOutcome = outcome;
        emit Finalized(outcome);
    }

    function _mint(uint8 o, address to, uint256 amt) internal {
        balanceOf[o][to] += amt;
        totalSupply[o] += amt;
    }

    function _burn(uint8 o, address from, uint256 amt) internal {
        uint256 bal = balanceOf[o][from];
        if (bal < amt) revert Insufficient();
        balanceOf[o][from] = bal - amt;
        totalSupply[o] -= amt;
    }

    function _pull(address from, uint256 amt) internal {
        if (!collateral.transferFrom(from, address(this), amt)) revert TransferFailed();
    }

    function _push(address to, uint256 amt) internal {
        if (!collateral.transfer(to, amt)) revert TransferFailed();
    }

    function _ceilDiv(uint256 a, uint256 b) internal pure returns (uint256) {
        return a == 0 ? 0 : (a - 1) / b + 1;
    }
}
