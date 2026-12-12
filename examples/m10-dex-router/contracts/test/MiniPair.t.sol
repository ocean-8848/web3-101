// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {MiniPair} from "../src/MiniPair.sol";
import {TestToken} from "../src/TestToken.sol";

/// 恶意代币：在 transferFrom 里回调池子的 swap，用来证明重入锁有效
contract EvilToken is TestToken {
    MiniPair public pair;
    bool public armed;

    constructor() TestToken("Evil", "EVIL") {}

    function arm(MiniPair p) external {
        pair = p;
        armed = true;
    }

    function transferFrom(address from, address to, uint256 amount) public override returns (bool) {
        if (armed) {
            armed = false;
            pair.swap(address(this), 1e18, 0, address(this), block.timestamp); // 重入
        }
        return super.transferFrom(from, to, amount);
    }
}

contract MiniPairTest is Test {
    TestToken eth; // 测试用 “tETH”
    TestToken usd; // 测试用 “tUSD”
    MiniPair pair;
    address alice = makeAddr("alice"); // LP
    address bob = makeAddr("bob"); // 交易者

    uint256 constant E = 1e18;

    function setUp() public {
        eth = new TestToken("Test ETH", "tETH");
        usd = new TestToken("Test USD", "tUSD");
        pair = new MiniPair(address(eth), address(usd));

        eth.mint(alice, 10_000 * E);
        usd.mint(alice, 30_000_000 * E);
        eth.mint(bob, 1_000 * E);
        usd.mint(bob, 3_000_000 * E);

        vm.startPrank(alice);
        eth.approve(address(pair), type(uint256).max);
        usd.approve(address(pair), type(uint256).max);
        vm.stopPrank();
        vm.startPrank(bob);
        eth.approve(address(pair), type(uint256).max);
        usd.approve(address(pair), type(uint256).max);
        vm.stopPrank();
    }

    /// 按 token0 / token1 的顺序注入 ethAmt 和 usdAmt
    function _add(address who, uint256 ethAmt, uint256 usdAmt) internal returns (uint256 shares) {
        (uint256 a0, uint256 a1) = pair.token0() == address(eth) ? (ethAmt, usdAmt) : (usdAmt, ethAmt);
        vm.prank(who);
        (,, shares) = pair.addLiquidity(a0, a1, 0, who, block.timestamp);
    }

    function _reservesEthUsd() internal view returns (uint256 rEth, uint256 rUsd) {
        (uint256 r0, uint256 r1) = pair.getReserves();
        return pair.token0() == address(eth) ? (r0, r1) : (r1, r0);
    }

    // ---------- 流动性 ----------

    function test_FirstDepositMintsSqrtMinusLocked() public {
        uint256 shares = _add(alice, 1_000 * E, 3_000_000 * E);
        uint256 expected = _sqrtRef(1_000 * E * 3_000_000 * E) - pair.MINIMUM_LIQUIDITY();
        assertEq(shares, expected);
        assertEq(pair.sharesOf(alice), expected);
        assertEq(pair.totalShares(), expected + pair.MINIMUM_LIQUIDITY());
    }

    function test_SecondDepositTakesOnlyProportionalAmounts() public {
        _add(alice, 1_000 * E, 3_000_000 * E);
        uint256 usdBefore = usd.balanceOf(alice);
        // 按 1 : 3000 的比例只需要 300,000 tUSD，多给的 200,000 不会被收走
        _add(alice, 100 * E, 500_000 * E);
        assertEq(usdBefore - usd.balanceOf(alice), 300_000 * E);
        (uint256 rEth, uint256 rUsd) = _reservesEthUsd();
        assertEq(rEth, 1_100 * E);
        assertEq(rUsd, 3_300_000 * E);
    }

    function test_RemoveLiquidityReturnsProRata() public {
        uint256 shares = _add(alice, 1_000 * E, 3_000_000 * E);
        uint256 ethBefore = eth.balanceOf(alice);
        vm.prank(alice);
        pair.removeLiquidity(shares / 2, 0, 0, alice, block.timestamp);
        // 一半份额取回略少于一半储备（锁定的 MINIMUM_LIQUIDITY 份额永远留在池里）
        uint256 got = eth.balanceOf(alice) - ethBefore;
        assertApproxEqRel(got, 500 * E, 1e12);
        assertLt(got, 500 * E);
    }

    // ---------- 兑换 ----------

    function test_SwapMatchesFormulaAndGetAmountOut() public {
        _add(alice, 1_000 * E, 3_000_000 * E);
        uint256 quoted = pair.getAmountOut(100 * E, address(eth));
        // 100·0.997·3,000,000 / (1,000 + 100·0.997) = 271,983.268… tUSD（与 Go 路由器的测试用同一个数）
        assertEq(quoted, 271_983_268_164_044_739_474_402);

        uint256 usdBefore = usd.balanceOf(bob);
        vm.prank(bob);
        uint256 out = pair.swap(address(eth), 100 * E, quoted, bob, block.timestamp);
        assertEq(out, quoted);
        assertEq(usd.balanceOf(bob) - usdBefore, quoted);

        (uint256 rEth, uint256 rUsd) = _reservesEthUsd();
        assertEq(rEth, 1_100 * E);
        assertEq(rUsd, 3_000_000 * E - quoted);
    }

    function test_RevertWhen_OutputBelowMinAmountOut() public {
        _add(alice, 1_000 * E, 3_000_000 * E);
        uint256 quoted = pair.getAmountOut(100 * E, address(eth));
        // 用户要求比报价多 1 wei：池子给不出，整笔交易回滚
        vm.expectRevert(abi.encodeWithSelector(MiniPair.Slippage.selector, quoted, quoted + 1));
        vm.prank(bob);
        pair.swap(address(eth), 100 * E, quoted + 1, bob, block.timestamp);
    }

    function test_RevertWhen_SomeoneTradesFirst() public {
        _add(alice, 1_000 * E, 3_000_000 * E);
        uint256 quoted = pair.getAmountOut(10 * E, address(eth));
        uint256 minOut = quoted * 9950 / 10_000; // 用户设 0.5% 滑点
        // 另一笔大单先成交，把价格压低约 9%
        vm.prank(alice);
        pair.swap(address(eth), 50 * E, 0, alice, block.timestamp);
        uint256 actual = pair.getAmountOut(10 * E, address(eth));
        assertLt(actual, minOut);
        vm.expectRevert(abi.encodeWithSelector(MiniPair.Slippage.selector, actual, minOut));
        vm.prank(bob);
        pair.swap(address(eth), 10 * E, minOut, bob, block.timestamp);
    }

    function test_RevertWhen_DeadlinePassed() public {
        _add(alice, 1_000 * E, 3_000_000 * E);
        uint256 deadline = block.timestamp + 60;
        vm.warp(deadline + 1);
        vm.expectRevert(MiniPair.Expired.selector);
        vm.prank(bob);
        pair.swap(address(eth), 1 * E, 0, bob, deadline);
    }

    function test_RevertWhen_TokenNotInPair() public {
        _add(alice, 1_000 * E, 3_000_000 * E);
        vm.expectRevert(MiniPair.InvalidToken.selector);
        pair.getAmountOut(1 * E, address(0xBEEF));
    }

    function test_RevertWhen_Reentered() public {
        EvilToken evil = new EvilToken();
        MiniPair p = new MiniPair(address(evil), address(usd));
        evil.mint(address(this), 1_000 * E);
        usd.mint(address(this), 1_000 * E);
        evil.approve(address(p), type(uint256).max);
        usd.approve(address(p), type(uint256).max);
        p.addLiquidity(100 * E, 100 * E, 0, address(this), block.timestamp); // 两边数量相同，不用管顺序

        evil.arm(p); // 下一次 transferFrom 时回调 swap
        vm.expectRevert(MiniPair.Locked.selector);
        p.swap(address(evil), 1 * E, 0, address(this), block.timestamp);
    }

    // ---------- 模糊测试 ----------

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

    function _sqrtRef(uint256 y) internal pure returns (uint256 z) {
        if (y == 0) return 0;
        z = y;
        uint256 x = y / 2 + 1;
        while (x < z) {
            z = x;
            x = (y / x + x) / 2;
        }
    }
}
