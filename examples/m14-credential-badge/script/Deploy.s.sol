// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {AttestationRegistry} from "../src/AttestationRegistry.sol";
import {SoulboundBadge} from "../src/SoulboundBadge.sol";

/// @notice 部署注册表和徽章合约，登记两种 schema，签发两条示例凭证并领取徽章。
///   本地：forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
///   测试网：在环境变量里提供 PRIVATE_KEY（只装测试币的新钱包），--rpc-url 换成测试网 RPC
contract Deploy is Script {
    // anvil 默认账户 #0 的私钥：公开的测试私钥，只允许在 chain id 31337 上使用
    uint256 constant ANVIL_KEY_0 = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
    address constant ANVIL_ACCOUNT_1 = 0x70997970C51812dc3A010C7d01b50e0d17dc79C8;

    function run() external {
        uint256 pk = vm.envOr("PRIVATE_KEY", uint256(0));
        if (pk == 0) {
            require(block.chainid == 31337, "PRIVATE_KEY is required outside anvil");
            pk = ANVIL_KEY_0;
        }
        address deployer = vm.addr(pk); // 演示里同一个地址兼任管理员和签发方
        address recipient = vm.envOr("RECIPIENT", ANVIL_ACCOUNT_1);

        vm.startBroadcast(pk);

        // 1. 部署：先注册表，再徽章（徽章要知道注册表地址）
        AttestationRegistry reg = new AttestationRegistry();
        SoulboundBadge badge = new SoulboundBadge(reg, deployer);

        // 2. 登记 schema（撤销回调指向徽章），授权签发方，设置权重
        bytes32 course = reg.registerSchema("string courseId,uint8 score", address(badge), true);
        bytes32 contrib = reg.registerSchema("string project,uint32 points", address(badge), true);
        reg.setIssuer(course, deployer, true);
        reg.setIssuer(contrib, deployer, true);
        badge.setSchemaWeight(course, 10);
        badge.setSchemaWeight(contrib, 5);

        // 3. 签发：课程凭证永不过期；贡献凭证 1 小时后过期（方便用 anvil 快进时间观察）
        bytes32 uidCourse = reg.attest(recipient, course, abi.encode("sol-101", uint8(92)), 0);
        bytes32 uidContrib =
            reg.attest(recipient, contrib, abi.encode("web3-101", uint32(120)), uint64(block.timestamp + 1 hours));

        // 4. 领取徽章（任何人都能代领，徽章只会铸给接收人）
        uint256 t1 = badge.claim(uidCourse);
        uint256 t2 = badge.claim(uidContrib);

        vm.stopBroadcast();

        console2.log("registry      ", address(reg));
        console2.log("badge         ", address(badge));
        console2.log("recipient     ", recipient);
        console2.log("course schema ");
        console2.logBytes32(course);
        console2.log("course uid    ");
        console2.logBytes32(uidCourse);
        console2.log("contrib uid   ");
        console2.logBytes32(uidContrib);
        console2.log("token ids     ", t1, t2);
        console2.log("reputation    ", badge.reputationOf(recipient));
    }
}
