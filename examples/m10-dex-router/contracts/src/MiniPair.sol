// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20Like {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

/// @title MiniPair：最小的恒定乘积池（x·y=k，手续费 0.3%）
/// @notice 教学用：储备记在合约状态里，LP 份额用内部账本记录（不是 ERC-20）。
///         不支持转账扣费代币、没有闪电贷、没有价格累加器（TWAP）。
contract MiniPair {
    uint256 public constant FEE_BPS = 30; // 手续费 0.3%（以万分之一为单位）
    uint256 public constant MINIMUM_LIQUIDITY = 1000; // 首次注入时永久锁定的份额，防止份额被操纵到极小

    address public immutable token0; // 地址较小的代币
    address public immutable token1; // 地址较大的代币

    uint256 public reserve0; // 池子记账的 token0 储备
    uint256 public reserve1; // 池子记账的 token1 储备

    uint256 public totalShares; // LP 份额总量
    mapping(address => uint256) public sharesOf; // 每个地址持有的 LP 份额

    uint256 private unlocked = 1; // 重入锁：1 = 空闲，2 = 正在执行

    event Mint(address indexed sender, address indexed to, uint256 amount0, uint256 amount1, uint256 shares);
    event Burn(address indexed sender, address indexed to, uint256 amount0, uint256 amount1, uint256 shares);
    event Swap(address indexed sender, address indexed to, address tokenIn, uint256 amountIn, uint256 amountOut);
    event Sync(uint256 reserve0, uint256 reserve1);

    error Expired(); // 超过 deadline
    error Slippage(uint256 amountOut, uint256 minAmountOut); // 实际输出低于用户的底线
    error InvalidToken();
    error ZeroAmount();
    error Locked();

    /// 重入锁：函数执行期间再次进入任何带 lock 的函数都会失败
    modifier lock() {
        if (unlocked != 1) revert Locked();
        unlocked = 2;
        _;
        unlocked = 1;
    }

    modifier ensure(uint256 deadline) {
        if (block.timestamp > deadline) revert Expired();
        _;
    }

    constructor(address tokenA, address tokenB) {
        require(tokenA != tokenB && tokenA != address(0) && tokenB != address(0), "MiniPair: bad tokens");
        // 和 Uniswap V2 一样按地址排序，同一对代币的所有池子 token0 都相同
        (token0, token1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
    }

    /// 读储备：链下路由器用 eth_call 调这个函数（选择器 0x0902f1ac）
    function getReserves() external view returns (uint256, uint256) {
        return (reserve0, reserve1);
    }

    /// 纯公式：输入 amountIn，按当前储备能换出多少（已扣 0.3% 手续费，向下取整）
    function getAmountOut(uint256 amountIn, address tokenIn) public view returns (uint256) {
        (uint256 rIn, uint256 rOut) = _orderedReserves(tokenIn);
        return _amountOut(amountIn, rIn, rOut);
    }

    /// 注入流动性：按当前比例只收下“配得上”的那部分，返回实际收下的数量和新份额
    function addLiquidity(uint256 amount0Desired, uint256 amount1Desired, uint256 minShares, address to, uint256 deadline)
        external
        lock
        ensure(deadline)
        returns (uint256 amount0, uint256 amount1, uint256 shares)
    {
        if (totalShares == 0) {
            // 首次注入：份额 = sqrt(x·y)，其中 MINIMUM_LIQUIDITY 份永久锁在 address(0)
            (amount0, amount1) = (amount0Desired, amount1Desired);
            shares = _sqrt(amount0 * amount1) - MINIMUM_LIQUIDITY;
            totalShares = MINIMUM_LIQUIDITY;
            sharesOf[address(0)] = MINIMUM_LIQUIDITY;
        } else {
            // 之后的注入：必须按现有比例，多出来的一边不收
            uint256 amount1Optimal = amount0Desired * reserve1 / reserve0;
            if (amount1Optimal <= amount1Desired) {
                (amount0, amount1) = (amount0Desired, amount1Optimal);
            } else {
                (amount0, amount1) = (amount1Desired * reserve0 / reserve1, amount1Desired);
            }
            shares = _min(amount0 * totalShares / reserve0, amount1 * totalShares / reserve1);
        }
        if (shares == 0 || shares < minShares) revert Slippage(shares, minShares);

        // 先改状态，再转账（检查-生效-交互）
        totalShares += shares;
        sharesOf[to] += shares;
        _update(reserve0 + amount0, reserve1 + amount1);

        _pull(token0, amount0);
        _pull(token1, amount1);
        emit Mint(msg.sender, to, amount0, amount1, shares);
    }

    /// 撤出流动性：按份额比例取回两种代币，min0 / min1 是撤出时的滑点底线
    function removeLiquidity(uint256 shares, uint256 min0, uint256 min1, address to, uint256 deadline)
        external
        lock
        ensure(deadline)
        returns (uint256 amount0, uint256 amount1)
    {
        if (shares == 0) revert ZeroAmount();
        amount0 = shares * reserve0 / totalShares;
        amount1 = shares * reserve1 / totalShares;
        if (amount0 < min0) revert Slippage(amount0, min0);
        if (amount1 < min1) revert Slippage(amount1, min1);

        sharesOf[msg.sender] -= shares; // 份额不足时这里会因下溢而 revert
        totalShares -= shares;
        _update(reserve0 - amount0, reserve1 - amount1);

        require(IERC20Like(token0).transfer(to, amount0), "MiniPair: transfer0");
        require(IERC20Like(token1).transfer(to, amount1), "MiniPair: transfer1");
        emit Burn(msg.sender, to, amount0, amount1, shares);
    }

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

    // ---------- 内部函数 ----------

    /// x·y=k 的输出公式（与 Uniswap V2 的 getAmountOut 相同）
    /// out = in·997·rOut / (rIn·1000 + in·997)
    function _amountOut(uint256 amountIn, uint256 rIn, uint256 rOut) internal pure returns (uint256) {
        if (amountIn == 0) revert ZeroAmount();
        require(rIn > 0 && rOut > 0, "MiniPair: no liquidity");
        uint256 inWithFee = amountIn * (10_000 - FEE_BPS);
        return inWithFee * rOut / (rIn * 10_000 + inWithFee);
    }

    function _orderedReserves(address tokenIn) internal view returns (uint256 rIn, uint256 rOut) {
        if (tokenIn == token0) return (reserve0, reserve1);
        if (tokenIn == token1) return (reserve1, reserve0);
        revert InvalidToken();
    }

    function _pull(address token, uint256 amount) internal {
        require(IERC20Like(token).transferFrom(msg.sender, address(this), amount), "MiniPair: transferFrom");
    }

    function _update(uint256 r0, uint256 r1) internal {
        reserve0 = r0;
        reserve1 = r1;
        emit Sync(r0, r1);
    }

    function _min(uint256 a, uint256 b) internal pure returns (uint256) {
        return a < b ? a : b;
    }

    /// 巴比伦法开平方（向下取整）
    function _sqrt(uint256 y) internal pure returns (uint256 z) {
        if (y > 3) {
            z = y;
            uint256 x = y / 2 + 1;
            while (x < z) {
                z = x;
                x = (y / x + x) / 2;
            }
        } else if (y != 0) {
            z = 1;
        }
    }
}
