// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {BinaryMarket} from "../src/BinaryMarket.sol";
import {TestUSDC} from "../src/TestUSDC.sol";
import {IERC20} from "../src/IERC20.sol";

/// @notice 单元测试 + 负面测试 + 模糊测试
contract BinaryMarketTest is Test {
    TestUSDC usdc;
    BinaryMarket market;

    address resolver = makeAddr("resolver");
    address arbiter = makeAddr("arbiter");
    address alice = makeAddr("alice"); // 看好 YES
    address bob = makeAddr("bob");     // 看好 NO
    address carol = makeAddr("carol"); // 挑战者

    uint256 constant ONE = 1e6;
    uint64 constant WINDOW = 1 hours;
    uint256 constant BOND = 100e6;
    uint64 deadline;

    function setUp() public {
        usdc = new TestUSDC();
        deadline = uint64(block.timestamp + 1 days);
        market = new BinaryMarket(IERC20(address(usdc)), "Will it rain tomorrow?", deadline, WINDOW, BOND, resolver, arbiter);
        address[3] memory users = [alice, bob, carol];
        for (uint256 i; i < 3; i++) {
            usdc.mint(users[i], 10_000e6);
            vm.prank(users[i]);
            usdc.approve(address(market), type(uint256).max);
        }
    }

    // ---------- 辅助 ----------

    /// @dev 不变量：结算前，合约里的抵押品 = 完整集合数 + 挂单托管 + 保证金
    function _assertBacked() internal view {
        assertEq(market.totalSupply(0), market.totalSupply(1), "YES supply != NO supply");
        assertEq(
            usdc.balanceOf(address(market)),
            market.totalSupply(0) + market.escrowTotal() + market.bondHeld(),
            "collateral != sets + escrow + bond"
        );
    }

    function _resolve(uint8 outcome) internal {
        vm.warp(deadline);
        vm.prank(resolver);
        market.propose(outcome);
        vm.warp(deadline + WINDOW);
        market.finalize();
    }

    // =====================================================================
    // split / merge / transfer
    // =====================================================================

    function test_SplitMintsCompleteSet() public {
        vm.prank(alice);
        market.split(100e6);
        assertEq(market.balanceOf(0, alice), 100e6);
        assertEq(market.balanceOf(1, alice), 100e6);
        assertEq(usdc.balanceOf(alice), 9_900e6);
        _assertBacked();
    }

    function test_MergeReturnsCollateral() public {
        vm.startPrank(alice);
        market.split(100e6);
        market.merge(40e6);
        vm.stopPrank();
        assertEq(market.balanceOf(0, alice), 60e6);
        assertEq(market.balanceOf(1, alice), 60e6);
        assertEq(usdc.balanceOf(alice), 9_940e6);
        _assertBacked();
    }

    function test_RevertWhen_MergeWithoutFullPair() public {
        vm.startPrank(alice);
        market.split(100e6);
        market.transfer(0, bob, 40e6); // 卖掉 40 YES，只剩 60 YES + 100 NO
        vm.expectRevert(BinaryMarket.Insufficient.selector);
        market.merge(61e6);
        market.merge(60e6); // 最多 merge 60 组
        vm.stopPrank();
        _assertBacked();
    }

    // =====================================================================
    // 链上撮合
    // =====================================================================

    function test_MatchYesAt62WithNoAt38() public {
        vm.prank(alice);
        uint256 y = market.placeBid(0, 620_000, 100e6); // 0.62 买 100 YES，托管 62
        vm.prank(bob);
        uint256 n = market.placeBid(1, 380_000, 100e6); // 0.38 买 100 NO，托管 38
        _assertBacked();
        market.matchBids(y, n);
        assertEq(market.balanceOf(0, alice), 100e6);
        assertEq(market.balanceOf(1, bob), 100e6);
        assertEq(usdc.balanceOf(alice), 10_000e6 - 62e6);
        assertEq(usdc.balanceOf(bob), 10_000e6 - 38e6);
        assertEq(market.escrowTotal(), 0);
        _assertBacked();
    }

    function test_MatchGivesNoSidePriceImprovement() public {
        vm.prank(alice);
        uint256 y = market.placeBid(0, 620_000, 100e6);
        vm.prank(bob);
        uint256 n = market.placeBid(1, 400_000, 100e6); // 愿付 0.40，实际只付 0.38
        market.matchBids(y, n);
        assertEq(usdc.balanceOf(bob), 10_000e6 - 38e6); // 多托管的 2 退回
        _assertBacked();
    }

    function test_RevertWhen_PricesDoNotCross() public {
        vm.prank(alice);
        uint256 y = market.placeBid(0, 600_000, 100e6);
        vm.prank(bob);
        uint256 n = market.placeBid(1, 380_000, 100e6); // 0.60 + 0.38 = 0.98 < 1
        vm.expectRevert(BinaryMarket.NotCrossed.selector);
        market.matchBids(y, n);
    }

    function test_CancelBidRefunds() public {
        vm.prank(alice);
        uint256 y = market.placeBid(0, 620_000, 100e6);
        vm.prank(bob);
        vm.expectRevert(BinaryMarket.NotMaker.selector); // 不能撤别人的单
        market.cancelBid(y);
        vm.prank(alice);
        market.cancelBid(y);
        assertEq(usdc.balanceOf(alice), 10_000e6);
        _assertBacked();
    }

    // =====================================================================
    // 结算与赎回
    // =====================================================================

    function _tradeAt62() internal {
        vm.prank(alice);
        uint256 y = market.placeBid(0, 620_000, 100e6);
        vm.prank(bob);
        uint256 n = market.placeBid(1, 380_000, 100e6);
        market.matchBids(y, n);
    }

    function test_ResolveYesAndRedeem() public {
        _tradeAt62();
        _resolve(0);
        vm.prank(alice);
        assertEq(market.redeem(), 100e6); // 100 YES 兑 100
        vm.prank(bob);
        assertEq(market.redeem(), 0);     // NO 归零
        assertEq(usdc.balanceOf(alice), 10_000e6 + 38e6); // 净赚 38
        assertEq(usdc.balanceOf(address(market)), 0);
    }

    function test_ResolveNoAndRedeem() public {
        _tradeAt62();
        _resolve(1);
        vm.prank(bob);
        assertEq(market.redeem(), 100e6);
        assertEq(usdc.balanceOf(bob), 10_000e6 + 62e6);   // 净赚 62
        assertEq(usdc.balanceOf(alice), 10_000e6 - 62e6); // 亏 62
    }

    function test_InvalidRedeemsHalf() public {
        _tradeAt62();
        _resolve(2);
        vm.prank(alice);
        assertEq(market.redeem(), 50e6); // 100 YES × 0.5
        vm.prank(bob);
        assertEq(market.redeem(), 50e6); // 100 NO × 0.5
        assertEq(usdc.balanceOf(alice), 10_000e6 - 12e6); // 0.62 买入，0.5 兑付
        assertEq(usdc.balanceOf(bob), 10_000e6 + 12e6);
        assertEq(usdc.balanceOf(address(market)), 0);
    }

    function test_DisputeOverturnedRefundsBond() public {
        _tradeAt62();
        vm.warp(deadline);
        vm.prank(resolver);
        market.propose(0);                 // 提议 YES（错误）
        vm.prank(carol);
        market.dispute();                  // carol 押 100 挑战
        _assertBacked();
        vm.prank(arbiter);
        market.arbitrate(1);               // 仲裁改判 NO
        assertEq(market.finalOutcome(), 1);
        assertEq(usdc.balanceOf(carol), 10_000e6); // 保证金退回
        assertEq(market.bondHeld(), 0);
    }

    function test_DisputeRejectedPaysResolver() public {
        _tradeAt62();
        vm.warp(deadline);
        vm.prank(resolver);
        market.propose(0);
        vm.prank(carol);
        market.dispute();
        vm.prank(arbiter);
        market.arbitrate(0);               // 维持原判
        assertEq(usdc.balanceOf(carol), 10_000e6 - BOND);
        assertEq(usdc.balanceOf(resolver), BOND);
    }

    // =====================================================================
    // 负面测试：时间、权限、状态
    // =====================================================================

    function test_RevertWhen_RedeemBeforeFinalize() public {
        _tradeAt62();
        vm.prank(alice);
        vm.expectRevert(BinaryMarket.BadStatus.selector);
        market.redeem();
        vm.warp(deadline);
        vm.prank(resolver);
        market.propose(0);
        vm.prank(alice);
        vm.expectRevert(BinaryMarket.BadStatus.selector); // 提议了但还没 finalize
        market.redeem();
    }

    function test_RevertWhen_SplitAfterDeadline() public {
        vm.warp(deadline);
        vm.prank(alice);
        vm.expectRevert(BinaryMarket.TradingClosed.selector);
        market.split(1e6);
    }

    function test_RevertWhen_BidOrMatchAfterDeadline() public {
        vm.prank(alice);
        uint256 y = market.placeBid(0, 620_000, 100e6);
        vm.prank(bob);
        uint256 n = market.placeBid(1, 380_000, 100e6);
        vm.warp(deadline);
        vm.expectRevert(BinaryMarket.TradingClosed.selector);
        market.matchBids(y, n);
        vm.prank(alice);
        vm.expectRevert(BinaryMarket.TradingClosed.selector);
        market.placeBid(0, 500_000, 1e6);
        vm.prank(alice);
        market.cancelBid(y);               // 截止后撤单仍然可以
        assertEq(usdc.balanceOf(alice), 10_000e6);
    }

    function test_RevertWhen_NonResolverProposes() public {
        vm.warp(deadline);
        vm.prank(alice);
        vm.expectRevert(BinaryMarket.NotResolver.selector);
        market.propose(0);
    }

    function test_RevertWhen_ProposeBeforeDeadline() public {
        vm.prank(resolver);
        vm.expectRevert(BinaryMarket.TooEarly.selector);
        market.propose(0);
    }

    function test_RevertWhen_FinalizeDuringWindow() public {
        vm.warp(deadline);
        vm.prank(resolver);
        market.propose(0);
        vm.warp(deadline + WINDOW - 1);
        vm.expectRevert(BinaryMarket.TooEarly.selector);
        market.finalize();
    }

    function test_RevertWhen_DisputeAfterWindow() public {
        vm.warp(deadline);
        vm.prank(resolver);
        market.propose(0);
        vm.warp(deadline + WINDOW);
        vm.prank(carol);
        vm.expectRevert(BinaryMarket.WindowOver.selector);
        market.dispute();
    }

    function test_RevertWhen_NonArbiterArbitrates() public {
        vm.warp(deadline);
        vm.prank(resolver);
        market.propose(0);
        vm.prank(carol);
        market.dispute();
        vm.prank(resolver);
        vm.expectRevert(BinaryMarket.NotArbiter.selector);
        market.arbitrate(1);
    }

    function test_RevertWhen_ProposeBadOutcome() public {
        vm.warp(deadline);
        vm.prank(resolver);
        vm.expectRevert(BinaryMarket.BadOutcome.selector);
        market.propose(3);
    }

    // =====================================================================
    // 模糊测试
    // =====================================================================

    /// @notice 任意金额 split 再 merge 任意一部分：抵押品始终等于完整集合数
    function testFuzz_SplitMergeKeepsBacking(uint256 a, uint256 m) public {
        a = bound(a, 1, 10_000e6);
        m = bound(m, 1, a);
        vm.startPrank(alice);
        market.split(a);
        market.merge(m);
        vm.stopPrank();
        assertEq(market.totalSupply(0), a - m);
        _assertBacked();
    }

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

    /// @notice 任意持仓 + 任意结果：所有人赎回后，合约不欠钱，剩下的只是取整零头
    function testFuzz_RedeemIsSolvent(uint256 a, uint256 b, uint256 t, uint8 outcome) public {
        a = bound(a, 1, 5_000e6);
        b = bound(b, 1, 5_000e6);
        t = bound(t, 0, a);
        outcome = uint8(bound(outcome, 0, 2));
        vm.prank(alice);
        market.split(a);
        vm.prank(bob);
        market.split(b);
        vm.prank(alice);
        market.transfer(0, carol, t);      // 让持仓变得不对称
        _resolve(outcome);
        address[3] memory users = [alice, bob, carol];
        for (uint256 i; i < 3; i++) {
            vm.prank(users[i]);
            market.redeem();               // 余额不够付会回滚，测试就会失败
        }
        assertLe(usdc.balanceOf(address(market)), 3, "dust <= number of redeemers");
        assertEq(market.totalSupply(0) + market.totalSupply(1), 0);
    }
}
