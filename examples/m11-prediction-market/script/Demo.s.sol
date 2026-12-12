// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {BinaryMarket} from "../src/BinaryMarket.sol";
import {TestUSDC} from "../src/TestUSDC.sol";
import {IERC20} from "../src/IERC20.sol";

/// @notice 部署 + 演示脚本，分三个阶段（中间需要等时间过去）：
///   1. run()                    部署 tUSDC 与市场；alice split / merge；alice 0.62 买 YES、bob 0.38 买 NO 并撮合
///   2. resolve(market, outcome) 截止后：resolver 提议结果（0 YES / 1 NO / 2 INVALID）
///   3. settle(market)           挑战期后：finalize，alice 与 bob 赎回
/// 本地 anvil 用 demo.sh 一键跑完（它用 evm_increaseTime 快进时间）。
contract Demo is Script {
    // anvil 默认账户 #0 / #1 的私钥：公开的测试私钥，只在 chain id 31337 使用
    uint256 constant ANVIL_KEY_0 = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
    uint256 constant ANVIL_KEY_1 = 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d;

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

    function _show(string memory label, BinaryMarket m, address a, address b) internal view {
        IERC20 c = m.collateral();
        console.log(label);
        console.log("  alice tUSDC / YES / NO :", c.balanceOf(a), m.balanceOf(0, a), m.balanceOf(1, a));
        console.log("  bob   tUSDC / YES / NO :", c.balanceOf(b), m.balanceOf(0, b), m.balanceOf(1, b));
        console.log("  market collateral      :", c.balanceOf(address(m)));
        console.log("  YES supply / NO supply :", m.totalSupply(0), m.totalSupply(1));
    }

    /// 阶段 1：部署与交易
    function run() external {
        (uint256 aliceKey, uint256 bobKey) = _keys();
        address alice = vm.addr(aliceKey);
        address bob = vm.addr(bobKey);
        uint64 deadline = uint64(block.timestamp + vm.envOr("DEADLINE_SECS", uint256(3600)));
        uint64 window = uint64(vm.envOr("DISPUTE_WINDOW", uint256(3600)));

        // alice 同时是部署者、resolver、arbiter（演示用；生产中三者必须分开）
        vm.startBroadcast(aliceKey);
        TestUSDC usdc = new TestUSDC();
        BinaryMarket m = new BinaryMarket(
            IERC20(address(usdc)), "Will ETH close above 5000 USD on 2026-12-31?", deadline, window, 100e6, alice, alice
        );
        usdc.mint(alice, 1_000e6);
        usdc.mint(bob, 1_000e6);
        usdc.approve(address(m), type(uint256).max);
        m.split(100e6);                                  // 100 tUSDC -> 100 YES + 100 NO
        m.merge(30e6);                                   // 换回 30 tUSDC，剩 70 组
        uint256 yesBid = m.placeBid(0, 620_000, 100e6);  // 0.62 买 100 YES，托管 62
        vm.stopBroadcast();

        vm.startBroadcast(bobKey);
        if (bob != alice) usdc.approve(address(m), type(uint256).max);
        uint256 noBid = m.placeBid(1, 380_000, 100e6);   // 0.38 买 100 NO，托管 38
        vm.stopBroadcast();

        vm.broadcast(aliceKey);
        m.matchBids(yesBid, noBid);                      // 62 + 38 = 100 -> 铸 100 组完整集合

        console.log("TUSDC=%s", address(usdc));
        console.log("MARKET=%s", address(m));
        console.log("deadline (unix):", deadline);
        _show("after split/merge/match:", m, alice, bob);
    }

    /// 阶段 2：截止后提议结果
    function resolve(BinaryMarket m, uint8 outcome) external {
        (uint256 aliceKey,) = _keys();
        vm.broadcast(aliceKey);
        m.propose(outcome);
        console.log("proposed outcome:", outcome);
        console.log("finalize allowed after (unix):", uint256(m.proposedAt()) + m.disputeWindow());
    }

    /// 阶段 3：挑战期满，finalize 并赎回
    function settle(BinaryMarket m) external {
        (uint256 aliceKey, uint256 bobKey) = _keys();
        address alice = vm.addr(aliceKey);
        address bob = vm.addr(bobKey);
        vm.startBroadcast(aliceKey);
        m.finalize();
        m.redeem();
        vm.stopBroadcast();
        if (bob != alice) {
            vm.broadcast(bobKey);
            m.redeem();
        }
        console.log("final outcome:", m.finalOutcome());
        _show("after finalize/redeem:", m, alice, bob);
    }
}
