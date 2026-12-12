// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice 撤销回调接口：schema 登记了 resolver 时，撤销凭证会同步通知它（例如销毁徽章）。
interface IRevocationHook {
    function onRevoke(bytes32 uid) external;
}

/// @title AttestationRegistry：教学版凭证登记处（仿 EAS，不是真正的 EAS）
/// @notice 四件事：登记 schema、授权签发方、签发 / 撤销凭证、查询凭证是否有效。
///         另外支持签发方在链下做 EIP-712 签名，由任何人代为提交上链（attestBySig）。
contract AttestationRegistry {
    // ---------- 数据结构 ----------

    struct Schema {
        address owner; // 登记人：只有他能授权 / 移除这个 schema 的签发方
        address resolver; // 可选：撤销时回调的合约（徽章合约），0 表示不回调
        bool revocable; // 这个 schema 的凭证能不能撤销
        string definition; // 字段格式说明，例如 "string courseId,uint8 score"
    }

    struct Attestation {
        bytes32 schemaId;
        address issuer; // 签发方
        address recipient; // 接收人
        uint64 time; // 签发时间
        uint64 expiry; // 过期时间，0 表示永不过期
        uint64 revokedAt; // 撤销时间，0 表示未撤销
        bytes data; // 按 schema 编码的数据（abi.encode）
    }

    /// @notice 链下签名的签发请求（EIP-712 结构体）
    struct AttestRequest {
        bytes32 schemaId;
        address recipient;
        uint64 expiry;
        bytes data;
        uint256 deadline; // 签名的有效期，过了就不能再提交
    }

    // ---------- 存储 ----------

    mapping(bytes32 => Schema) private _schemas;
    mapping(bytes32 => mapping(address => bool)) public isIssuer; // schemaId => 签发方 => 是否授权
    mapping(bytes32 => Attestation) private _attestations;
    mapping(address => uint256) public nonces; // 每个签发方的签名 nonce，防重放
    uint256 private _count; // 全局序号，参与 uid 计算，保证两条内容相同的凭证 uid 也不同

    bytes32 public constant ATTEST_TYPEHASH = keccak256(
        "Attest(bytes32 schemaId,address recipient,uint64 expiry,bytes data,uint256 nonce,uint256 deadline)"
    );
    bytes32 private constant DOMAIN_TYPEHASH =
        keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)");

    // ---------- 事件 ----------

    event SchemaRegistered(bytes32 indexed schemaId, address indexed owner, address resolver, bool revocable, string definition);
    event IssuerSet(bytes32 indexed schemaId, address indexed issuer, bool allowed);
    event Attested(bytes32 indexed uid, bytes32 indexed schemaId, address indexed recipient, address issuer, uint64 expiry);
    event Revoked(bytes32 indexed uid, bytes32 indexed schemaId, address indexed recipient, address issuer);

    // ---------- 错误 ----------

    error SchemaExists();
    error UnknownSchema();
    error NotSchemaOwner();
    error NotIssuer();
    error ZeroRecipient();
    error BadExpiry();
    error UnknownAttestation();
    error NotOriginalIssuer();
    error Irrevocable();
    error AlreadyRevoked();
    error SignatureExpired();
    error BadSignature();

    // ---------- schema 与签发方 ----------

    /// @notice 登记一个 schema。schemaId 由“格式 + resolver + 是否可撤销 + 登记人”算出，同样的输入只能登记一次。
    function registerSchema(string calldata definition, address resolver, bool revocable)
        external
        returns (bytes32 schemaId)
    {
        schemaId = keccak256(abi.encode(definition, resolver, revocable, msg.sender));
        if (_schemas[schemaId].owner != address(0)) revert SchemaExists();
        _schemas[schemaId] = Schema(msg.sender, resolver, revocable, definition);
        emit SchemaRegistered(schemaId, msg.sender, resolver, revocable, definition);
    }

    /// @notice schema 登记人授权或移除签发方
    function setIssuer(bytes32 schemaId, address issuer, bool allowed) external {
        if (_schemas[schemaId].owner != msg.sender) revert NotSchemaOwner();
        isIssuer[schemaId][issuer] = allowed;
        emit IssuerSet(schemaId, issuer, allowed);
    }

    // ---------- 签发 ----------

    /// @notice 签发方直接上链签发
    function attest(address recipient, bytes32 schemaId, bytes calldata data, uint64 expiry)
        external
        returns (bytes32 uid)
    {
        return _attest(msg.sender, recipient, schemaId, data, expiry);
    }

    /// @notice 任何人提交签发方的 EIP-712 签名，代签发方上链（签发方不用付 Gas）
    function attestBySig(AttestRequest calldata req, address issuer, uint8 v, bytes32 r, bytes32 s)
        external
        returns (bytes32 uid)
    {
        if (block.timestamp > req.deadline) revert SignatureExpired();
        bytes32 digest = hashAttestRequest(req, nonces[issuer]);
        // 只接受低位 s，拒绝可延展签名；ecrecover 失败返回 0 地址
        if (uint256(s) > 0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0) revert BadSignature();
        address signer = ecrecover(digest, v, r, s);
        if (signer == address(0) || signer != issuer) revert BadSignature();
        nonces[issuer]++; // 用过即作废：同一个签名不能提交第二次
        return _attest(issuer, req.recipient, req.schemaId, req.data, req.expiry);
    }

    function _attest(address issuer, address recipient, bytes32 schemaId, bytes calldata data, uint64 expiry)
        internal
        returns (bytes32 uid)
    {
        if (_schemas[schemaId].owner == address(0)) revert UnknownSchema();
        if (!isIssuer[schemaId][issuer]) revert NotIssuer(); // 核心规则：只有被授权的签发方能签
        if (recipient == address(0)) revert ZeroRecipient();
        if (expiry != 0 && expiry <= block.timestamp) revert BadExpiry(); // 不能签一条已经过期的凭证

        // uid 不含 block.timestamp：forge script 先模拟、后上链，两次时间不同，含时间会让脚本里算出的 uid 对不上
        uid = keccak256(abi.encode(schemaId, issuer, recipient, expiry, data, ++_count));
        _attestations[uid] = Attestation(schemaId, issuer, recipient, uint64(block.timestamp), expiry, 0, data);
        emit Attested(uid, schemaId, recipient, issuer, expiry);
    }

    // ---------- 撤销 ----------

    /// @notice 只有原签发方能撤销；schema 登记了 resolver 时，同步回调它（徽章随之销毁）
    function revoke(bytes32 uid) external {
        Attestation storage a = _attestations[uid];
        if (a.issuer == address(0)) revert UnknownAttestation();
        if (a.issuer != msg.sender) revert NotOriginalIssuer();
        Schema storage sc = _schemas[a.schemaId];
        if (!sc.revocable) revert Irrevocable();
        if (a.revokedAt != 0) revert AlreadyRevoked();

        a.revokedAt = uint64(block.timestamp); // 先改状态，再调用外部合约
        emit Revoked(uid, a.schemaId, a.recipient, msg.sender);
        if (sc.resolver != address(0)) IRevocationHook(sc.resolver).onRevoke(uid);
    }

    // ---------- 查询 ----------

    /// @notice 有效 = 存在 + 未撤销 + 未过期
    function isValid(bytes32 uid) public view returns (bool) {
        Attestation storage a = _attestations[uid];
        return a.issuer != address(0) && a.revokedAt == 0 && (a.expiry == 0 || a.expiry > block.timestamp);
    }

    function getAttestation(bytes32 uid) external view returns (Attestation memory) {
        return _attestations[uid];
    }

    function getSchema(bytes32 schemaId) external view returns (Schema memory) {
        return _schemas[schemaId];
    }

    // ---------- EIP-712 ----------

    function domainSeparator() public view returns (bytes32) {
        // 每次现算：分叉后 chainId 变了，旧链上的签名自动失效
        return keccak256(
            abi.encode(DOMAIN_TYPEHASH, keccak256("MiniAttest"), keccak256("1"), block.chainid, address(this))
        );
    }

    /// @notice 签发方钱包要签的摘要（测试和链下工具都用它）
    function hashAttestRequest(AttestRequest calldata req, uint256 nonce) public view returns (bytes32) {
        bytes32 structHash = keccak256(
            abi.encode(
                ATTEST_TYPEHASH, req.schemaId, req.recipient, req.expiry, keccak256(req.data), nonce, req.deadline
            )
        );
        return keccak256(abi.encodePacked("\x19\x01", domainSeparator(), structHash));
    }
}
