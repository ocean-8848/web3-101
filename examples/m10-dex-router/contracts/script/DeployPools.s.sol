// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {MiniPair} from "../src/MiniPair.sol";
import {TestToken} from "../src/TestToken.sol";

/// 部署两种测试代币，以及同一交易对、深度不同的两个池子：
///   池 A（深）：1,000 tETH + 3,000,000 tUSD
///   池 B（浅）：  500 tETH + 1,500,000 tUSD
/// 两个池子现价相同（3,000 tUSD / tETH），深度 2 : 1，和 M10.2 的拆单实验默认值一致。
contract DeployPools is Script {
    /// anvil 默认账户 #0 的私钥：公开的测试私钥，只能在本地链（chain id 31337）使用
    uint256 constant ANVIL_KEY0 = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
    uint256 constant E = 1e18;

    function run() external {
        uint256 pk;
        if (block.chainid == 31337) {
            pk = vm.envOr("PRIVATE_KEY", ANVIL_KEY0);
        } else {
            pk = vm.envUint("PRIVATE_KEY"); // 测试网必须显式提供私钥，没有就直接失败
        }
        address me = vm.addr(pk);

        vm.startBroadcast(pk);
        TestToken eth = new TestToken("Test ETH", "tETH");
        TestToken usd = new TestToken("Test USD", "tUSD");
        MiniPair poolA = new MiniPair(address(eth), address(usd));
        MiniPair poolB = new MiniPair(address(eth), address(usd));

        // 部署者拿到注入流动性所需的代币，外加 1,000 tETH 用来做兑换
        eth.mint(me, 2_500 * E);
        usd.mint(me, 4_500_000 * E);
        eth.approve(address(poolA), type(uint256).max);
        usd.approve(address(poolA), type(uint256).max);
        eth.approve(address(poolB), type(uint256).max);
        usd.approve(address(poolB), type(uint256).max);

        _seed(poolA, address(eth), 1_000 * E, 3_000_000 * E, me);
        _seed(poolB, address(eth), 500 * E, 1_500_000 * E, me);
        vm.stopBroadcast();

        console2.log("tETH  ", address(eth));
        console2.log("tUSD  ", address(usd));
        console2.log("POOL_A", address(poolA));
        console2.log("POOL_B", address(poolB));
    }

    /// 按 token0 / token1 的顺序注入
    function _seed(MiniPair pool, address eth, uint256 ethAmt, uint256 usdAmt, address to) internal {
        (uint256 a0, uint256 a1) = pool.token0() == eth ? (ethAmt, usdAmt) : (usdAmt, ethAmt);
        pool.addLiquidity(a0, a1, 0, to, block.timestamp + 600);
    }
}
