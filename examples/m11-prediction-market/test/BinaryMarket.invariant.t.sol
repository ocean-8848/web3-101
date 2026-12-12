// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {StdInvariant} from "forge-std/StdInvariant.sol";
import {BinaryMarket} from "../src/BinaryMarket.sol";
import {TestUSDC} from "../src/TestUSDC.sol";
import {IERC20} from "../src/IERC20.sol";

/// @notice Handler：模糊器只通过这里的函数和市场交互，每个函数先把随机参数约束到合理范围
contract Handler is Test {
    BinaryMarket public market;
    TestUSDC public usdc;
    address[3] public actors;
    uint256 public matches; // 统计成功撮合次数，确认模糊器真的走到了撮合路径

    constructor(BinaryMarket _m, TestUSDC _u) {
        market = _m;
        usdc = _u;
        actors = [makeAddr("a"), makeAddr("b"), makeAddr("c")];
        for (uint256 i; i < 3; i++) {
            vm.prank(actors[i]);
            usdc.approve(address(market), type(uint256).max);
        }
    }

    function split(uint256 who, uint256 amt) external {
        address a = actors[who % 3];
        amt = bound(amt, 1, 1e12);
        usdc.mint(a, amt);
        vm.prank(a);
        market.split(amt);
    }

    function merge(uint256 who, uint256 amt) external {
        address a = actors[who % 3];
        uint256 y = market.balanceOf(0, a);
        uint256 n = market.balanceOf(1, a);
        uint256 maxAmt = y < n ? y : n;
        if (maxAmt == 0) return;
        amt = bound(amt, 1, maxAmt);
        vm.prank(a);
        market.merge(amt);
    }

    /// @dev 转让一种份额：模拟二级市场，让 YES/NO 持仓分布不对称
    function transfer(uint256 from, uint256 to, uint256 outcome, uint256 amt) external {
        address f = actors[from % 3];
        // forge-lint: disable-next-line(unsafe-typecast)
        uint8 o = uint8(outcome % 2); // 取模后只可能是 0 或 1
        uint256 bal = market.balanceOf(o, f);
        if (bal == 0) return;
        amt = bound(amt, 1, bal);
        vm.prank(f);
        market.transfer(o, actors[to % 3], amt);
    }

    function placeBid(uint256 who, uint256 outcome, uint256 price, uint256 shares) external {
        address a = actors[who % 3];
        price = bound(price, 1, 1e6 - 1);
        shares = bound(shares, 1, 1e12);
        usdc.mint(a, shares); // 至少够托管
        vm.prank(a);
        // forge-lint: disable-next-line(unsafe-typecast)
        market.placeBid(uint8(outcome % 2), price, shares);
    }

    /// @dev 先挂一对一定交叉的出价，再撮合：保证撮合路径被频繁覆盖
    function placeCrossedAndMatch(uint256 yp, uint256 extra, uint256 shares, uint256 w1, uint256 w2) external {
        yp = bound(yp, 1, 1e6 - 1);
        uint256 np = 1e6 - yp + bound(extra, 0, yp - 1); // NO 出价 ∈ [1 - yp, 1)，一定交叉
        shares = bound(shares, 1, 1e12);
        address y = actors[w1 % 3];
        address n = actors[w2 % 3];
        usdc.mint(y, shares);
        usdc.mint(n, shares);
        vm.prank(y);
        uint256 yid = market.placeBid(0, yp, shares);
        vm.prank(n);
        uint256 nid = market.placeBid(1, np, shares);
        market.matchBids(yid, nid);
        matches++;
    }

    function cancel(uint256 idSeed) external {
        uint256 len = market.bidsLength();
        if (len == 0) return;
        uint256 id = idSeed % len;
        (address maker,,,,, bool open) = market.bids(id);
        if (!open) return;
        vm.prank(maker);
        market.cancelBid(id);
    }
}

/// @notice forge 不变量测试：任意调用序列之后，抵押品都必须刚好背书所有完整集合
contract BinaryMarketInvariantTest is StdInvariant, Test {
    BinaryMarket market;
    TestUSDC usdc;
    Handler handler;

    function setUp() public {
        usdc = new TestUSDC();
        market = new BinaryMarket(
            IERC20(address(usdc)), "invariant", uint64(block.timestamp + 365 days), 1 hours, 100e6, address(1), address(2)
        );
        handler = new Handler(market, usdc);
        targetContract(address(handler)); // 只随机调用 Handler
    }

    /// 不变量 1：YES 总量 = NO 总量（结算前份额只能成对产生、成对销毁）
    function invariant_SuppliesEqual() public view {
        assertEq(market.totalSupply(0), market.totalSupply(1));
    }

    /// 不变量 2：抵押品 = 未赎回完整集合 + 挂单托管 + 保证金
    function invariant_CollateralBacksSets() public view {
        assertEq(
            usdc.balanceOf(address(market)),
            market.totalSupply(0) + market.escrowTotal() + market.bondHeld()
        );
    }

    /// 不变量 3：托管总额 = 所有未成交出价的托管之和
    function invariant_EscrowMatchesOpenBids() public view {
        uint256 sum;
        uint256 len = market.bidsLength();
        for (uint256 i; i < len; i++) {
            (,,,, uint256 escrow, bool open) = market.bids(i);
            if (open) sum += escrow;
        }
        assertEq(sum, market.escrowTotal());
    }
}
