// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AttestationRegistry, IRevocationHook} from "./AttestationRegistry.sol";

/// @title SoulboundBadge：凭证驱动的灵魂绑定徽章 + 声誉分
/// @notice 不依赖 OpenZeppelin，手写 ERC-721 接口的一个子集：
///         - 可以查询（balanceOf / ownerOf / getApproved / isApprovedForAll）；
///         - 所有转让和授权都回滚（ERC-5192：locked() 永远返回 true）；
///         - 只有持有“有效凭证”的地址才能得到徽章；凭证被撤销时徽章同步销毁。
contract SoulboundBadge is IRevocationHook {
    // ---------- 存储 ----------

    AttestationRegistry public immutable registry;
    address public owner; // 徽章管理员：决定接受哪些 schema、每种徽章的权重

    string public constant name = "Web3-101 Credential Badge";
    string public constant symbol = "W3CB";

    uint256 private _nextId = 1; // tokenId 从 1 开始，0 表示“没有”
    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;

    mapping(bytes32 => uint256) public schemaWeight; // schemaId => 权重，0 表示不发徽章
    mapping(uint256 => bytes32) public attestationOf; // tokenId => 凭证 uid
    mapping(bytes32 => uint256) public tokenOfAttestation; // 凭证 uid => tokenId
    mapping(uint256 => uint256) public weightOf; // tokenId => 铸造时的权重（之后改权重不影响已发的徽章）
    mapping(address => mapping(bytes32 => bool)) public hasBadgeOfSchema; // 每人每种徽章最多一枚

    mapping(address => uint256[]) private _tokensOf; // 持有人的徽章列表，用于算声誉分
    mapping(uint256 => uint256) private _indexInOwner; // tokenId 在 _tokensOf 里的下标

    // ---------- 事件（ERC-721 / ERC-5192） ----------

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);
    event Locked(uint256 tokenId); // ERC-5192：铸造时发出，表示这枚徽章锁定
    event SchemaWeightSet(bytes32 indexed schemaId, uint256 weight);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    // ---------- 错误 ----------

    error Soulbound();
    error NotOwner();
    error NotRegistry();
    error SchemaNotAccepted();
    error SchemaNotOurs();
    error InvalidAttestation();
    error AlreadyClaimed();
    error DuplicateBadge();
    error StillValid();
    error NonexistentToken();
    error ZeroAddress();

    constructor(AttestationRegistry registry_, address owner_) {
        registry = registry_;
        owner = owner_;
        emit OwnershipTransferred(address(0), owner_);
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    // ---------- 管理 ----------

    /// @notice 接受一种 schema 并设定权重。只接受“由管理员登记、撤销回调指向本合约”的 schema，
    ///         这样撤销凭证一定会销毁徽章，签发方名单也由管理员控制。
    function setSchemaWeight(bytes32 schemaId, uint256 weight) external onlyOwner {
        AttestationRegistry.Schema memory sc = registry.getSchema(schemaId);
        if (sc.owner != owner || sc.resolver != address(this)) revert SchemaNotOurs();
        schemaWeight[schemaId] = weight;
        emit SchemaWeightSet(schemaId, weight);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    // ---------- 领取徽章 ----------

    /// @notice 凭一条有效凭证领取徽章。任何人都能调用，但徽章只会铸给凭证的接收人。
    function claim(bytes32 uid) external returns (uint256) {
        return _claim(uid);
    }

    /// @notice 持有人拿着签发方的链下 EIP-712 签名，一笔交易完成“凭证上链 + 领取徽章”
    function claimWithSig(
        AttestationRegistry.AttestRequest calldata req,
        address issuer,
        uint8 v,
        bytes32 r,
        bytes32 s
    ) external returns (uint256) {
        bytes32 uid = registry.attestBySig(req, issuer, v, r, s);
        return _claim(uid);
    }

    function _claim(bytes32 uid) internal returns (uint256 tokenId) {
        AttestationRegistry.Attestation memory a = registry.getAttestation(uid);
        uint256 weight = schemaWeight[a.schemaId];
        if (weight == 0) revert SchemaNotAccepted(); // 不认的 schema（也包括不存在的 uid）
        if (!registry.isValid(uid)) revert InvalidAttestation(); // 已撤销或已过期
        if (tokenOfAttestation[uid] != 0) revert AlreadyClaimed(); // 一条凭证只换一枚徽章
        if (hasBadgeOfSchema[a.recipient][a.schemaId]) revert DuplicateBadge(); // 防止刷分

        tokenId = _nextId++;
        _owners[tokenId] = a.recipient;
        _balances[a.recipient]++;
        attestationOf[tokenId] = uid;
        tokenOfAttestation[uid] = tokenId;
        weightOf[tokenId] = weight;
        hasBadgeOfSchema[a.recipient][a.schemaId] = true;
        _indexInOwner[tokenId] = _tokensOf[a.recipient].length;
        _tokensOf[a.recipient].push(tokenId);

        // 直接写存储、不回调接收方（不用 _safeMint），避免铸造过程被重入
        emit Transfer(address(0), a.recipient, tokenId);
        emit Locked(tokenId);
    }

    // ---------- 销毁 ----------

    /// @notice 注册表在凭证被撤销时回调这里（撤销级联）
    function onRevoke(bytes32 uid) external {
        if (msg.sender != address(registry)) revert NotRegistry();
        uint256 tokenId = tokenOfAttestation[uid];
        if (tokenId != 0) _burn(tokenId);
    }

    /// @notice 凭证过期不会触发回调；任何人都可以清理已失效凭证对应的徽章
    function burnInvalid(uint256 tokenId) external {
        if (_owners[tokenId] == address(0)) revert NonexistentToken();
        if (registry.isValid(attestationOf[tokenId])) revert StillValid();
        _burn(tokenId);
    }

    function _burn(uint256 tokenId) internal {
        address holder = _owners[tokenId];
        bytes32 uid = attestationOf[tokenId];
        bytes32 schemaId = registry.getAttestation(uid).schemaId;

        // 从持有人列表里删除：和最后一个交换后 pop，O(1)
        uint256 i = _indexInOwner[tokenId];
        uint256[] storage list = _tokensOf[holder];
        uint256 last = list[list.length - 1];
        list[i] = last;
        _indexInOwner[last] = i;
        list.pop();

        delete _owners[tokenId];
        delete attestationOf[tokenId];
        delete tokenOfAttestation[uid];
        delete weightOf[tokenId];
        delete _indexInOwner[tokenId];
        hasBadgeOfSchema[holder][schemaId] = false; // 以后拿到新凭证可以重新领取
        _balances[holder]--;
        emit Transfer(holder, address(0), tokenId);
    }

    // ---------- 声誉分 ----------

    /// @notice 声誉分 = 持有人所有“凭证仍有效”的徽章的权重之和。
    ///         已过期但还没被 burnInvalid 清理的徽章，这里已经不计分。
    function reputationOf(address holder) external view returns (uint256 score) {
        uint256[] storage list = _tokensOf[holder];
        for (uint256 i = 0; i < list.length; i++) {
            if (registry.isValid(attestationOf[list[i]])) score += weightOf[list[i]];
        }
    }

    function tokensOf(address holder) external view returns (uint256[] memory) {
        return _tokensOf[holder];
    }

    // ---------- ERC-5192 ----------

    function locked(uint256 tokenId) external view returns (bool) {
        if (_owners[tokenId] == address(0)) revert NonexistentToken(); // 标准要求：不存在的 token 回滚
        return true;
    }

    // ---------- ERC-721 只读部分 ----------

    function balanceOf(address holder) external view returns (uint256) {
        if (holder == address(0)) revert ZeroAddress();
        return _balances[holder];
    }

    function ownerOf(uint256 tokenId) public view returns (address holder) {
        holder = _owners[tokenId];
        if (holder == address(0)) revert NonexistentToken();
    }

    function getApproved(uint256 tokenId) external view returns (address) {
        ownerOf(tokenId); // 不存在就回滚
        return address(0); // 永远没有被授权人
    }

    function isApprovedForAll(address, address) external pure returns (bool) {
        return false;
    }

    // ---------- ERC-721 写入部分：全部回滚 ----------

    function approve(address, uint256) external pure {
        revert Soulbound();
    }

    function setApprovalForAll(address, bool) external pure {
        revert Soulbound();
    }

    function transferFrom(address, address, uint256) external pure {
        revert Soulbound();
    }

    function safeTransferFrom(address, address, uint256) external pure {
        revert Soulbound();
    }

    function safeTransferFrom(address, address, uint256, bytes calldata) external pure {
        revert Soulbound();
    }

    // ---------- ERC-165 ----------

    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == 0x01ffc9a7 // ERC-165
            || interfaceId == 0x80ac58cd // ERC-721
            || interfaceId == 0xb45a3c0e; // ERC-5192
    }
}
