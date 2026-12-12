// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {AttestationRegistry} from "../src/AttestationRegistry.sol";
import {SoulboundBadge} from "../src/SoulboundBadge.sol";

// 只用来在测试里“算出”接口 ID，和合约里写死的常量对照
interface IERC165 {
    function supportsInterface(bytes4 interfaceId) external view returns (bool);
}

interface IERC721 {
    function balanceOf(address owner) external view returns (uint256);
    function ownerOf(uint256 tokenId) external view returns (address);
    function safeTransferFrom(address from, address to, uint256 tokenId, bytes calldata data) external;
    function safeTransferFrom(address from, address to, uint256 tokenId) external;
    function transferFrom(address from, address to, uint256 tokenId) external;
    function approve(address to, uint256 tokenId) external;
    function setApprovalForAll(address operator, bool approved) external;
    function getApproved(uint256 tokenId) external view returns (address);
    function isApprovedForAll(address owner, address operator) external view returns (bool);
}

interface IERC5192 {
    function locked(uint256 tokenId) external view returns (bool);
}

contract CredentialBadgeTest is Test {
    AttestationRegistry reg;
    SoulboundBadge badge;

    address admin = makeAddr("admin"); // 组织管理员：登记 schema、管理签发方、设置权重
    address issuer; // 被授权的签发方（有私钥，用于 EIP-712 测试）
    uint256 issuerKey;
    address alice = makeAddr("alice"); // 学员
    address bob = makeAddr("bob");
    address mallory = makeAddr("mallory"); // 未授权的人

    bytes32 course; // 课程完成，权重 10
    bytes32 contrib; // 贡献，权重 5

    function setUp() public {
        (issuer, issuerKey) = makeAddrAndKey("issuer");
        reg = new AttestationRegistry();
        badge = new SoulboundBadge(reg, admin);

        vm.startPrank(admin);
        course = reg.registerSchema("string courseId,uint8 score", address(badge), true);
        contrib = reg.registerSchema("string project,uint32 points", address(badge), true);
        reg.setIssuer(course, issuer, true);
        reg.setIssuer(contrib, issuer, true);
        badge.setSchemaWeight(course, 10);
        badge.setSchemaWeight(contrib, 5);
        vm.stopPrank();
    }

    // 辅助：签发方签一条凭证
    function _attest(address to, bytes32 schemaId, uint64 expiry) internal returns (bytes32 uid) {
        vm.prank(issuer);
        uid = reg.attest(to, schemaId, abi.encode("sol-101", uint8(92)), expiry);
    }

    // ================= schema 与签发方授权 =================

    function test_RegisterSchemaTwiceReverts() public {
        vm.prank(admin);
        vm.expectRevert(AttestationRegistry.SchemaExists.selector);
        reg.registerSchema("string courseId,uint8 score", address(badge), true);
    }

    function test_UnauthorizedIssuerCannotAttest() public {
        vm.prank(mallory);
        vm.expectRevert(AttestationRegistry.NotIssuer.selector);
        reg.attest(alice, course, "", 0);
    }

    function test_OnlySchemaOwnerCanSetIssuer() public {
        vm.prank(mallory);
        vm.expectRevert(AttestationRegistry.NotSchemaOwner.selector);
        reg.setIssuer(course, mallory, true);
    }

    function test_RemovedIssuerCannotAttestAnymore() public {
        _attest(alice, course, 0); // 移除前能签
        vm.prank(admin);
        reg.setIssuer(course, issuer, false);
        vm.prank(issuer);
        vm.expectRevert(AttestationRegistry.NotIssuer.selector);
        reg.attest(bob, course, "", 0);
    }

    function test_AttestEmitsEventAndStoresData() public {
        vm.expectEmit(false, true, true, true, address(reg)); // uid 事先算不出，不比对第 1 个 topic
        emit AttestationRegistry.Attested(bytes32(0), course, alice, issuer, 0);
        bytes32 uid = _attest(alice, course, 0);
        AttestationRegistry.Attestation memory a = reg.getAttestation(uid);
        assertEq(a.recipient, alice);
        assertEq(a.issuer, issuer);
        (string memory courseId, uint8 score) = abi.decode(a.data, (string, uint8));
        assertEq(courseId, "sol-101");
        assertEq(score, 92);
        assertTrue(reg.isValid(uid));
    }

    // ================= 领取徽章 =================

    function test_ClaimMintsLockedBadgeToRecipient() public {
        bytes32 uid = _attest(alice, course, 0);
        vm.expectEmit(address(badge));
        emit SoulboundBadge.Locked(1);
        vm.prank(bob); // 任何人都能帮忙领取，但徽章只会给接收人 alice
        uint256 id = badge.claim(uid);
        assertEq(id, 1);
        assertEq(badge.ownerOf(id), alice);
        assertEq(badge.balanceOf(alice), 1);
        assertEq(badge.balanceOf(bob), 0);
        assertTrue(badge.locked(id));
        assertEq(badge.reputationOf(alice), 10);
    }

    function test_CannotClaimTwiceOrHoldTwoOfSameSchema() public {
        bytes32 uid = _attest(alice, course, 0);
        badge.claim(uid);
        vm.expectRevert(SoulboundBadge.AlreadyClaimed.selector);
        badge.claim(uid);
        bytes32 uid2 = _attest(alice, course, 0); // 同一种徽章的第二条凭证
        vm.expectRevert(SoulboundBadge.DuplicateBadge.selector);
        badge.claim(uid2);
    }

    function test_UnacceptedSchemaCannotMint() public {
        vm.startPrank(admin);
        bytes32 other = reg.registerSchema("string note", address(badge), true);
        reg.setIssuer(other, issuer, true);
        vm.stopPrank();
        vm.prank(issuer);
        bytes32 uid = reg.attest(alice, other, "", 0);
        vm.expectRevert(SoulboundBadge.SchemaNotAccepted.selector);
        badge.claim(uid);
        vm.expectRevert(SoulboundBadge.SchemaNotAccepted.selector);
        badge.claim(keccak256("no such uid"));
    }

    function test_CannotAcceptForeignSchema() public {
        // mallory 自己登记一个同名 schema，自己当签发方；管理员不能（也不该）接受它
        vm.prank(mallory);
        bytes32 fake = reg.registerSchema("string courseId,uint8 score", address(badge), true);
        vm.prank(admin);
        vm.expectRevert(SoulboundBadge.SchemaNotOurs.selector);
        badge.setSchemaWeight(fake, 10);
    }

    // ================= 过期 =================

    function test_CannotAttestAlreadyExpired() public {
        vm.prank(issuer);
        vm.expectRevert(AttestationRegistry.BadExpiry.selector);
        reg.attest(alice, course, "", uint64(block.timestamp));
    }

    function test_ExpiryStopsScoreAndAllowsCleanup() public {
        uint64 exp = uint64(block.timestamp + 1 days);
        bytes32 uid = _attest(alice, contrib, exp);
        uint256 id = badge.claim(uid);
        assertEq(badge.reputationOf(alice), 5);

        vm.expectRevert(SoulboundBadge.StillValid.selector); // 有效期内不能清理
        badge.burnInvalid(id);

        vm.warp(exp); // 到达过期时间（expiry > now 才有效）
        assertFalse(reg.isValid(uid));
        assertEq(badge.reputationOf(alice), 0); // 不等清理，分数先归零
        assertEq(badge.balanceOf(alice), 1); // 徽章还在

        vm.prank(bob); // 任何人都能清理
        badge.burnInvalid(id);
        assertEq(badge.balanceOf(alice), 0);
    }

    function test_CannotClaimExpiredAttestation() public {
        bytes32 uid = _attest(alice, course, uint64(block.timestamp + 60));
        vm.warp(block.timestamp + 61);
        vm.expectRevert(SoulboundBadge.InvalidAttestation.selector);
        badge.claim(uid);
    }

    // ================= 撤销级联 =================

    function test_RevokeBurnsBadge() public {
        bytes32 uid = _attest(alice, course, 0);
        uint256 id = badge.claim(uid);

        vm.expectEmit(address(badge));
        emit SoulboundBadge.Transfer(alice, address(0), id);
        vm.prank(issuer);
        reg.revoke(uid);

        assertFalse(reg.isValid(uid));
        assertEq(badge.balanceOf(alice), 0);
        assertEq(badge.reputationOf(alice), 0);
        vm.expectRevert(SoulboundBadge.NonexistentToken.selector);
        badge.ownerOf(id);

        // 重新考核后，新凭证可以再领一枚
        uint256 id2 = badge.claim(_attest(alice, course, 0));
        assertEq(badge.ownerOf(id2), alice);
    }

    function test_OnlyOriginalIssuerCanRevoke() public {
        bytes32 uid = _attest(alice, course, 0);
        vm.prank(admin); // 连 schema 登记人也不行
        vm.expectRevert(AttestationRegistry.NotOriginalIssuer.selector);
        reg.revoke(uid);
        vm.startPrank(issuer);
        reg.revoke(uid);
        vm.expectRevert(AttestationRegistry.AlreadyRevoked.selector);
        reg.revoke(uid);
        vm.stopPrank();
    }

    function test_IrrevocableSchema() public {
        vm.startPrank(admin);
        bytes32 diploma = reg.registerSchema("string degree", address(0), false);
        reg.setIssuer(diploma, issuer, true);
        vm.stopPrank();
        vm.startPrank(issuer);
        bytes32 uid = reg.attest(alice, diploma, "", 0);
        vm.expectRevert(AttestationRegistry.Irrevocable.selector);
        reg.revoke(uid);
        vm.stopPrank();
    }

    function test_OnlyRegistryCanCallOnRevoke() public {
        bytes32 uid = _attest(alice, course, 0);
        badge.claim(uid);
        vm.prank(mallory);
        vm.expectRevert(SoulboundBadge.NotRegistry.selector);
        badge.onRevoke(uid);
    }

    function test_ReputationAfterExpiryAndRevoke() public {
        // 算一算：课程 10 分（永不过期）+ 贡献 5 分（30 天后过期）
        bytes32 c = _attest(alice, course, 0);
        bytes32 k = _attest(alice, contrib, uint64(block.timestamp + 30 days));
        badge.claim(c);
        badge.claim(k);
        assertEq(badge.reputationOf(alice), 15);
        vm.warp(block.timestamp + 31 days);
        assertEq(badge.reputationOf(alice), 10); // 贡献凭证过期
        vm.prank(issuer);
        reg.revoke(c);
        assertEq(badge.reputationOf(alice), 0); // 课程凭证被撤销，徽章已销毁
        assertEq(badge.tokensOf(alice).length, 1); // 只剩那枚过期但未清理的贡献徽章
    }

    // ================= 不可转让 =================

    function test_TransfersAndApprovalsRevert() public {
        uint256 id = badge.claim(_attest(alice, course, 0));
        vm.startPrank(alice); // 连持有人自己也转不走
        vm.expectRevert(SoulboundBadge.Soulbound.selector);
        badge.transferFrom(alice, bob, id);
        vm.expectRevert(SoulboundBadge.Soulbound.selector);
        badge.safeTransferFrom(alice, bob, id);
        vm.expectRevert(SoulboundBadge.Soulbound.selector);
        badge.safeTransferFrom(alice, bob, id, "");
        vm.expectRevert(SoulboundBadge.Soulbound.selector);
        badge.approve(bob, id);
        vm.expectRevert(SoulboundBadge.Soulbound.selector);
        badge.setApprovalForAll(bob, true);
        vm.stopPrank();
        assertEq(badge.ownerOf(id), alice);
        assertEq(badge.getApproved(id), address(0));
        assertFalse(badge.isApprovedForAll(alice, bob));
    }

    function test_LockedRevertsForNonexistentToken() public {
        vm.expectRevert(SoulboundBadge.NonexistentToken.selector);
        badge.locked(42);
    }

    // ================= ERC-165 接口 ID =================

    function test_InterfaceIds() public view {
        // 用编译器算出的接口 ID 和标准里的常量对照
        assertEq(type(IERC165).interfaceId, bytes4(0x01ffc9a7));
        assertEq(type(IERC721).interfaceId, bytes4(0x80ac58cd));
        assertEq(type(IERC5192).interfaceId, bytes4(0xb45a3c0e));
        assertTrue(badge.supportsInterface(type(IERC165).interfaceId));
        assertTrue(badge.supportsInterface(type(IERC721).interfaceId));
        assertTrue(badge.supportsInterface(type(IERC5192).interfaceId));
        assertFalse(badge.supportsInterface(0x5b5e139f)); // 没实现 ERC721Metadata 的 tokenURI，就不声明
        assertFalse(badge.supportsInterface(0xffffffff)); // ERC-165 规定必须返回 false
    }

    // ================= EIP-712 链下签名 =================

    function _req(address to, uint64 expiry, uint256 deadline) internal view returns (AttestationRegistry.AttestRequest memory) {
        return AttestationRegistry.AttestRequest(course, to, expiry, abi.encode("sol-101", uint8(92)), deadline);
    }

    function _sign(uint256 key, AttestationRegistry.AttestRequest memory r, uint256 nonce)
        internal
        view
        returns (uint8 v, bytes32 rr, bytes32 s)
    {
        return vm.sign(key, reg.hashAttestRequest(r, nonce));
    }

    function test_ClaimWithIssuerSignature() public {
        AttestationRegistry.AttestRequest memory r = _req(alice, 0, block.timestamp + 1 hours);
        (uint8 v, bytes32 rr, bytes32 s) = _sign(issuerKey, r, reg.nonces(issuer));

        vm.prank(alice); // 学员自己提交、自己付 Gas
        uint256 id = badge.claimWithSig(r, issuer, v, rr, s);
        assertEq(badge.ownerOf(id), alice);
        assertEq(reg.getAttestation(badge.attestationOf(id)).issuer, issuer); // 链上记录的签发方是 issuer
        assertEq(reg.nonces(issuer), 1);

        // 同一个签名再交一次：nonce 已变，恢复出的地址对不上
        vm.expectRevert(AttestationRegistry.BadSignature.selector);
        badge.claimWithSig(r, issuer, v, rr, s);
    }

    function test_SignatureTamperExpiryAndNonIssuer() public {
        AttestationRegistry.AttestRequest memory r = _req(alice, 0, block.timestamp + 1 hours);
        (uint8 v, bytes32 rr, bytes32 s) = _sign(issuerKey, r, 0);

        r.recipient = bob; // 篡改接收人
        vm.expectRevert(AttestationRegistry.BadSignature.selector);
        badge.claimWithSig(r, issuer, v, rr, s);
        r.recipient = alice;

        vm.warp(block.timestamp + 2 hours); // 签名过期
        vm.expectRevert(AttestationRegistry.SignatureExpired.selector);
        badge.claimWithSig(r, issuer, v, rr, s);

        // 签名本身正确，但签名人不是授权签发方
        (address eve, uint256 eveKey) = makeAddrAndKey("eve");
        r.deadline = block.timestamp + 1 hours;
        (v, rr, s) = _sign(eveKey, r, 0);
        vm.expectRevert(AttestationRegistry.NotIssuer.selector);
        badge.claimWithSig(r, eve, v, rr, s);
    }

    // ================= 模糊测试 =================

    /// 任意签发时间偏移和经过时间：有效 ⇔ 经过时间 < 有效期
    function testFuzz_ExpiryBoundary(uint32 ttl, uint32 elapsed) public {
        vm.assume(ttl > 0);
        uint64 exp = uint64(block.timestamp) + ttl;
        bytes32 uid = _attest(alice, contrib, exp);
        badge.claim(uid);
        vm.warp(block.timestamp + elapsed);
        bool expected = elapsed < ttl;
        assertEq(reg.isValid(uid), expected);
        assertEq(badge.reputationOf(alice), expected ? 5 : 0);
    }

    /// 任意未授权地址都签不了凭证
    function testFuzz_NonIssuerAlwaysRejected(address who, address to) public {
        vm.assume(who != issuer && to != address(0));
        vm.prank(who);
        vm.expectRevert(AttestationRegistry.NotIssuer.selector);
        reg.attest(to, course, "", 0);
    }

    /// 任意持有人、任意接收人：徽章永远转不走
    function testFuzz_NeverTransferable(address to) public {
        uint256 id = badge.claim(_attest(alice, course, 0));
        vm.prank(alice);
        vm.expectRevert(SoulboundBadge.Soulbound.selector);
        badge.transferFrom(alice, to, id);
        assertEq(badge.ownerOf(id), alice);
    }
}
