/* ---------- M14 可运行 Demo：链上凭证与灵魂绑定徽章（examples/m14-credential-badge） ---------- */
(() => {
const REPO = 'https://github.com/ocean-8848/web3-101/tree/main/examples/m14-credential-badge';

CUR = 'm09-70';
addCh({ id: 'm09-70', nav: '动手：凭证徽章 Demo', title: 'M14.9 动手：可运行 Demo——链上凭证与灵魂绑定徽章（Solidity + Foundry）', desc: '本地跑通凭证登记、徽章领取、撤销级联、过期与声誉分，读懂 25 个测试', html: `
<h1>M14.9 动手：可运行 Demo——链上凭证与灵魂绑定徽章（Solidity + Foundry）</h1>
${meta(['在本地用 Foundry 跑通“登记 schema → 授权签发方 → 签发凭证 → 领取徽章 → 过期 / 撤销 → 声誉分变化”的完整流程。', '读懂两份合约的关键代码：签发方授权、有效性判断、撤销回调、灵魂绑定、EIP-712 链下签名。', '说清 25 个测试各自证明了什么，以及这个 Demo 和 M14.7 生产方案之间还差什么。'], '前置：<a href="#m09-6">M14.7 ★ 实战：链上凭证与声誉 DApp</a>、<a href="#m02-4">M02.4 开发工具链</a>')}
${beginner(`<p><strong>凭证（Attestation）</strong>：签发方对接收人做的一条链上声明，例如“0x7099… 完成了 sol-101 课程，成绩 92”。本 Demo 里它是注册表合约中的一条记录，用 32 字节的 <code>uid</code> 标识。</p>
<p><strong>Schema</strong>：凭证的数据格式，例如 <code>string courseId,uint8 score</code>。登记后得到 <code>schemaId</code>。</p>
<p><strong>灵魂绑定徽章（Soulbound Token，SBT）</strong>：不能转让的 NFT。ERC-5192 规定用 <code>locked(tokenId)</code> 返回 true 表示锁定。</p>
<p><strong>Foundry</strong>：Solidity 开发工具集。<code>forge</code> 编译、测试、跑脚本；<code>anvil</code> 启动本地链；<code>cast</code> 在命令行读写合约。</p>
<p><strong>EIP-712</strong>：对结构化数据签名的标准。钱包能把要签的字段逐项显示出来，合约能用 <code>ecrecover</code> 还原签名人。</p>
<p><strong>撤销级联（Revocation cascade）</strong>：凭证被撤销时，依赖它的东西（这里是徽章）自动一起失效。</p>`)}

<h2>1. 一句话理解</h2>
${one('这个 Demo 用两份合约、约 400 行 Solidity，把 <a href="#m09-6">M14.7</a> 的链上核心做成可以在笔记本上运行的工程：注册表只接受授权签发方的凭证；徽章合约只给持有有效凭证的人发不可转让的徽章；凭证被撤销时徽章同步销毁；声誉分只统计凭证仍有效的徽章。')}
${call('analogy', `<p>像<strong>驾校的考试登记册 + 别在胸前的结业徽章</strong>：教练（签发方）只有被驾校授权后才能在登记册上写“某某考试通过”；学员拿登记册上的记录去前台换一枚别针焊死的徽章（灵魂绑定）；如果驾校发现作弊并划掉那条记录（撤销），前台立刻收回徽章；学员的“荣誉分”只数登记册上还有效的那几条。</p>
<p>比喻的局限：真实的登记册可以涂改，链上记录不能删除。撤销只是在记录上标一个撤销时间，原始数据仍在链上历史里。</p>`)}
${art('一图看懂：凭证在登记处，徽章跟着凭证走，分数只数有效的', 660, 320, [
  S.box(10, 40, 180, 56, { k: 'warn', icon: 'key', t: '签发方', s: '由 schema 登记人授权' }),
  S.box(10, 132, 180, 60, { k: 'idle', dash: 1, icon: 'doc', t: 'EIP-712 签名', s: '链下签好，持有人提交' }),
  S.box(240, 40, 190, 152, { k: 'key', left: 1, icon: 'db', t: 'AttestationRegistry', s: 'schema 与签发方名单\n凭证：接收人与数据\n过期时间、撤销时间\nisValid = 存在\n且未撤销、未过期', mono: 1 }),
  S.box(480, 40, 170, 152, { k: 'ok', left: 1, icon: 'lock', t: 'SoulboundBadge', s: '有效凭证才能领\n每人每种一枚\n转让授权全回滚\nlocked() 为 true', mono: 1 }),
  S.box(480, 226, 170, 50, { k: 'tint', icon: 'person', t: '持有人', s: '分数 = 有效权重和' }),
  S.arrow(192, 68, 238, 68, { k: 'plain', label: 'attest' }),
  S.arrow(192, 162, 238, 162, { k: 'plain', dash: 1, label: 'bySig' }),
  S.arrow(432, 80, 478, 80, { k: 'plain', label: '查有效' }),
  S.arrow(432, 160, 478, 160, { k: 'risk', label: '撤销' }),
  S.arrow(565, 194, 565, 224, { k: 'plain' }),
  S.text(330, 306, '示例：课程 10 分 + 贡献 5 分 = 15；贡献过期后 10；课程撤销后 0', { size: 13.5, anchor: 'middle', mw: 630 })
], [
  ['flow', '签发方把凭证写进注册表；持有人（或任何人）拿凭证 uid 去徽章合约领取徽章；徽章只铸给凭证的接收人。'],
  ['key', '注册表是唯一的事实来源：徽章合约每次领取和每次算分都回头问 isValid。'],
  ['risk', '红色箭头是撤销回调：签发方撤销凭证时，注册表同步调用徽章合约销毁徽章。'],
  ['limit', '过期不会触发任何回调，过期徽章要靠 burnInvalid 清理；分数在过期那一刻就已经不计入。']
], '签发方直接签发或通过 EIP-712 签名签发凭证到 AttestationRegistry；SoulboundBadge 查询凭证有效后给持有人铸徽章；撤销时注册表回调徽章合约销毁徽章；持有人声誉分是有效徽章权重之和。', 'm09-70')}
${recall('<p>为什么用凭证而不是直接发 NFT、EAS 的 schema 和 Resolver 是什么，见 <a href="#m09-1">M14.1 链上身份</a> 和 <a href="#m09-6">M14.7</a>。Foundry 的测试、作弊码和脚本见 <a href="#m02-4">M02.4 开发工具链</a>。EIP-712 签名的原理见 <a href="#m07-6">M03.6 签名与登录</a> 和 <a href="#lab-eip712">EIP-712 实验</a>。本篇只讲“这份代码怎么跑、怎么读”。</p>')}

<h2>2. Demo 和 M14.7 的对应关系</h2>
<p>源码在仓库的 <a href="${REPO}" target="_blank" rel="noopener">examples/m14-credential-badge</a>。M14.7 的生产方案用已部署的 EAS，再写一个 Resolver 合约把关。Demo 为了能离线运行、逐行读懂，自己写了一个<strong>仿 EAS 的</strong>注册表（不是真正的 EAS），把 Resolver 的职责拆到注册表（签发方白名单）和徽章合约（发徽章、撤销时销毁）里。</p>
${tbl(['Demo 里的函数', 'M14.7 里的对应物', '做什么'], [
  ['<code>registerSchema</code>', 'EAS SchemaRegistry', '登记格式；<code>schemaId = keccak256(格式, resolver, 可撤销, 登记人)</code>'],
  ['<code>setIssuer</code>', '<code>CredResolver.setIssuer</code>', '每个 schema 的登记人管理自己的签发方名单'],
  ['<code>attest</code> / <code>revoke</code>', 'EAS 的 attest / revoke', '只有授权签发方能签；只有原签发方能撤销'],
  ['<code>isValid</code>', '<code>CredGate</code> 的撤销、过期检查', '存在 + 未撤销 + 未过期'],
  ['<code>attestBySig</code>', 'EAS 链下凭证（EIP-712）', '签发方链下签名，任何人提交上链'],
  ['<code>claim</code> / <code>claimWithSig</code>', '<code>CredBadge.mintFor</code>', '凭有效凭证领徽章'],
  ['<code>onRevoke</code>', '<code>CredResolver.onRevoke</code> → <code>burnFor</code>', '撤销级联：徽章同步销毁'],
  ['<code>reputationOf</code>', '第 12 节扩展“声誉评分”', '有效徽章的权重之和']
])}
${call('info', '<p>一个设计差别：M14.7 里徽章在签发时由 Resolver <strong>自动</strong>铸造；Demo 改成签发后由任何人调用 <code>claim(uid)</code> <strong>领取</strong>。这样注册表不需要知道徽章的存在，签发和发徽章可以分开测试。撤销方向仍然是自动的（注册表回调徽章合约）。</p>')}

<h2>3. 代码结构</h2>
${art('代码结构：两份合约互相调用，测试和脚本只调用公开函数', 660, 330, [
  S.zone(10, 26, 640, 180, { t: 'src/ · 链上合约', k: 'info' }),
  S.zone(10, 222, 640, 84, { t: 'test/ 与 script/', k: 'tint' }),
  S.box(24, 56, 282, 134, { k: 'key', left: 1, t: 'AttestationRegistry.sol', s: 'registerSchema · setIssuer\nattest · attestBySig\nrevoke（回调 onRevoke）\nisValid · getAttestation', mono: 1 }),
  S.box(354, 56, 282, 134, { k: 'ok', left: 1, t: 'SoulboundBadge.sol', s: 'claim · claimWithSig\nonRevoke · burnInvalid\nreputationOf · tokensOf\nERC-721 子集 + locked()', mono: 1 }),
  S.arrow(352, 92, 308, 92, { k: 'plain', label: '查有效' }),
  S.arrow(308, 160, 352, 160, { k: 'risk', label: '撤销' }),
  S.box(24, 246, 282, 50, { k: 'tint', t: 'CredentialBadge.t.sol', s: '25 个测试，含模糊与签名', mono: 1 }),
  S.box(354, 246, 282, 50, { k: 'tint', t: 'Deploy.s.sol', s: '部署、签发两条、领两枚', mono: 1 }),
  S.arrow(165, 244, 165, 192, { k: 'plain' }),
  S.arrow(495, 244, 495, 192, { k: 'plain' }),
  S.text(330, 322, '徽章合约依赖注册表；注册表只通过 IRevocationHook 接口回调，不依赖徽章', { size: 13, anchor: 'middle', mw: 630 })
], [
  ['flow', '徽章合约在 claim、burnInvalid、reputationOf 里读注册表；注册表只在 revoke 时回调一次。'],
  ['key', '注册表只认识 IRevocationHook 接口，换一个徽章合约或别的回调合约都不用改注册表。'],
  ['limit', '测试和脚本都是从外部调用公开函数，和真实用户的路径一致；没有前端和链下服务。']
], '链上两个合约 AttestationRegistry 与 SoulboundBadge：徽章合约读注册表判断有效性，注册表撤销时回调徽章合约；测试文件和部署脚本都调用这两个合约。', 'm09-70')}
${code('BASH', `
m14-credential-badge/
├── foundry.toml               # solc 0.8.24，模糊测试 512 轮
├── remappings.txt             # forge-std/=lib/forge-std/src/
├── .env.example               # RPC_URL / PRIVATE_KEY / RECIPIENT（复制为 .env，不要提交）
├── src/
│   ├── AttestationRegistry.sol   # 凭证登记处：schema、签发方、签发、撤销、EIP-712
│   └── SoulboundBadge.sol        # 灵魂绑定徽章（ERC-721 子集 + ERC-5192）+ 声誉分
├── test/CredentialBadge.t.sol    # 25 个测试
└── script/Deploy.s.sol           # 部署 + 登记 schema + 签发 + 领取
`)}
<p>Demo 不依赖 OpenZeppelin，只依赖测试库 forge-std。徽章合约手写了 ERC-721 接口的一个子集，这样每一行都能看到“转让为什么会失败”。</p>

<h2>4. 一次完整流程：从签发到撤销</h2>
${mm('签发、领取、撤销的调用链', `
sequenceDiagram
  participant A as 管理员
  participant I as 签发方
  participant R as AttestationRegistry
  participant B as SoulboundBadge
  participant H as 持有人
  A->>R: registerSchema 格式 resolver=徽章合约
  A->>R: setIssuer schemaId 签发方 true
  A->>B: setSchemaWeight schemaId 10
  I->>R: attest 持有人 schemaId 数据 过期时间
  R-->>I: 返回 uid 并发出 Attested 事件
  H->>B: claim uid
  B->>R: getAttestation 与 isValid
  B-->>H: 铸造 tokenId 发出 Transfer 和 Locked
  I->>R: revoke uid
  R->>B: onRevoke uid
  B-->>H: 销毁徽章 发出 Transfer 到零地址
`, [
  ['flow', '前三步是一次性配置；之后每条凭证走“attest → claim”，撤销时走“revoke → onRevoke”。'],
  ['key', 'claim 时徽章合约回头读注册表：schema 有没有权重、凭证是否有效、这条凭证和这种徽章是否已经领过。'],
  ['fail', 'onRevoke 回滚会让整个 revoke 回滚。所以 setSchemaWeight 只接受管理员自己登记、回调指向本合约的 schema。'],
  ['risk', 'claim 任何人都能调用，但徽章只铸给凭证里的接收人，代领的人拿不到徽章。']
])}
${mm('一枚徽章的生命周期', `
stateDiagram-v2
  state "凭证有效，未领取" as Attested
  state "已持有徽章" as Held
  state "凭证过期，徽章未清理" as Stale
  state "已销毁" as Burned
  [*] --> Attested: attest
  Attested --> Held: claim
  Held --> Burned: 签发方 revoke 触发 onRevoke
  Held --> Stale: 时间到达 expiry
  Stale --> Burned: 任何人 burnInvalid
  Burned --> Attested: 新签一条凭证
`, [
  ['flow', '正常路径是 有效 → 持有；撤销直接进入已销毁；过期先进入“未清理”，再由任何人清理。'],
  ['key', '“凭证过期，徽章未清理”这一状态里，徽章还在钱包里，但 reputationOf 已经不再计分。'],
  ['limit', '销毁后 hasBadgeOfSchema 被清零，持有人拿到新凭证可以重新领取；旧的 uid 不能再领（已撤销或已过期）。']
])}

<h2>5. 跑起来</h2>
${steps([
  '安装 Foundry（<code>curl -L https://foundry.paradigm.xyz | bash</code>，再运行 <code>foundryup</code>）。',
  '进入目录并安装 forge-std（不用 git 子模块）。',
  '运行测试，预期 25 个全部通过。',
  '另开一个终端启动 anvil，再运行部署脚本。',
  '用 cast 读徽章、快进时间、撤销凭证，观察声誉分变化。'
])}
${code('BASH', `
cd examples/m14-credential-badge
forge install foundry-rs/forge-std --no-git
forge test
# Ran 25 tests for test/CredentialBadge.t.sol:CredentialBadgeTest
# [PASS] testFuzz_ExpiryBoundary(uint32,uint32) (runs: 512, ...)
# ...
# Suite result: ok. 25 passed; 0 failed; 0 skipped

# 终端 A
anvil
# 终端 B：不填 PRIVATE_KEY 时，脚本只在 chain id 31337 上使用 anvil 默认账户 #0
forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
#   registry       0x5FbDB2315678afecb367f032d93F642f64180aa3
#   badge          0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
#   recipient      0x70997970C51812dc3A010C7d01b50e0d17dc79C8
#   token ids      1 2
#   reputation     15
# ONCHAIN EXECUTION COMPLETE & SUCCESSFUL.
`)}
<p>在全新的 anvil 上，部署者 nonce 从 0 开始，所以两个合约地址每次都一样。脚本签发了两条凭证：课程凭证（权重 10，永不过期）和贡献凭证（权重 5，1 小时后过期），并替接收人领取了两枚徽章。两条凭证的 uid 打印在日志的 <code>course uid</code> 和 <code>contrib uid</code> 下面。</p>
${code('BASH', `
RPC=http://127.0.0.1:8545
REG=0x5FbDB2315678afecb367f032d93F642f64180aa3
BADGE=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
ALICE=0x70997970C51812dc3A010C7d01b50e0d17dc79C8
ALICE_KEY=0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d   # anvil 账户 #1，公开测试私钥
ISSUER_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80  # anvil 账户 #0，公开测试私钥
COURSE_UID=0x...   # 换成日志里的 course uid

cast call $BADGE "balanceOf(address)(uint256)" $ALICE --rpc-url $RPC          # 2
cast call $BADGE "locked(uint256)(bool)" 1 --rpc-url $RPC                     # true
cast call $BADGE "supportsInterface(bytes4)(bool)" 0xb45a3c0e --rpc-url $RPC  # true
cast call $BADGE "reputationOf(address)(uint256)" $ALICE --rpc-url $RPC       # 15

# 持有人自己转让：估算 Gas 时就失败，错误名 Soulbound
cast send $BADGE "transferFrom(address,address,uint256)" $ALICE 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC 1 --private-key $ALICE_KEY --rpc-url $RPC

# 快进 1 小时：贡献凭证过期
cast rpc evm_increaseTime 3601 --rpc-url $RPC && cast rpc evm_mine --rpc-url $RPC
cast call $BADGE "reputationOf(address)(uint256)" $ALICE --rpc-url $RPC       # 10

# 签发方撤销课程凭证：徽章 1 被同步销毁
cast send $REG "revoke(bytes32)" $COURSE_UID --private-key $ISSUER_KEY --rpc-url $RPC
cast call $BADGE "reputationOf(address)(uint256)" $ALICE --rpc-url $RPC       # 0
cast call $BADGE "balanceOf(address)(uint256)" $ALICE --rpc-url $RPC          # 1（过期徽章 2 还没清理）

# 任何人都能清理过期徽章
cast send $BADGE "burnInvalid(uint256)" 2 --private-key $ALICE_KEY --rpc-url $RPC
cast call $BADGE "balanceOf(address)(uint256)" $ALICE --rpc-url $RPC          # 0
`)}
${call('warn', '<p>上面两把私钥是 anvil 内置的<strong>公开测试私钥</strong>，全世界都知道。往这些地址的主网或测试网账户里转钱，会被机器人立刻转走。部署脚本只在 chain id 31337 上使用默认私钥；在别的链上没有 <code>PRIVATE_KEY</code> 环境变量时，会以 <code>PRIVATE_KEY is required outside anvil</code> 失败。</p>')}
${code('SOLIDITY', `
        uint256 pk = vm.envOr("PRIVATE_KEY", uint256(0));
        if (pk == 0) {
            require(block.chainid == 31337, "PRIVATE_KEY is required outside anvil");
            pk = ANVIL_KEY_0;
        }
        address deployer = vm.addr(pk); // 演示里同一个地址兼任管理员和签发方
        address recipient = vm.envOr("RECIPIENT", ANVIL_ACCOUNT_1);
`)}
<p>测试网（可选）：新建一个只装测试币的钱包，<code>cp .env.example .env</code> 填入 <code>PRIVATE_KEY</code> 和 <code>RPC_URL</code>，执行 <code>source .env</code> 后把 <code>--rpc-url</code> 换成 <code>$RPC_URL</code>。<code>.env</code> 已被仓库忽略，不要提交。</p>

<h2>6. 关键代码导读</h2>
<h3>6.1 签发：四道检查，然后写入</h3>
${code('SOLIDITY', `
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
`)}
<p>读这段代码时注意三点：</p>
${steps([
  '<code>isIssuer</code> 按 schema 分开存。登记人 A 授权的签发方，不能给登记人 B 的 schema 签凭证。',
  '<code>++_count</code> 是全局序号，保证两条内容完全相同的凭证也有不同的 uid。',
  'uid 故意不含 <code>block.timestamp</code>。这是开发时踩到的真实坑：第一版含时间戳，<code>forge script</code> 先在本地模拟、再把交易发上链，两次的区块时间不同，脚本模拟时算出的 uid 和链上真实的 uid 不一致，后面两笔 <code>claim</code> 交易在链上失败（<code>SchemaNotAccepted</code>，因为传入的 uid 不存在）。'
])}
<h3>6.2 撤销和有效性</h3>
${code('SOLIDITY', `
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

    /// @notice 有效 = 存在 + 未撤销 + 未过期
    function isValid(bytes32 uid) public view returns (bool) {
        Attestation storage a = _attestations[uid];
        return a.issuer != address(0) && a.revokedAt == 0 && (a.expiry == 0 || a.expiry > block.timestamp);
    }
`)}
<p><code>revoke</code> 遵守“检查 → 修改状态 → 外部调用”的顺序（见 <a href="#m02-7">M02.8 合约安全 I</a>）：先写 <code>revokedAt</code>，再回调徽章合约。即使回调里再调用 <code>revoke</code>，也会因为 <code>AlreadyRevoked</code> 失败。和 EAS 一样，只有<strong>原签发方</strong>能撤销，连 schema 登记人也不行。</p>
${call('info', '<p><code>isValid</code> 不检查“签发方现在是否仍被授权”。签发方被 <code>setIssuer(false)</code> 移除后，它<strong>新签</strong>的凭证会被拒，但<strong>已签</strong>的凭证仍然有效。这对应 M14.7 第 9 节说的“退役”语义；如果需要“吊销”（私钥泄露，所有老凭证作废），要在 <code>isValid</code> 或验证方里再加一项签发方检查。</p>')}

<h3>6.3 领取徽章：五道检查</h3>
${code('SOLIDITY', `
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
`)}
<p>第一道检查 <code>weight == 0</code> 很关键。任何人都能在注册表登记一个“看起来一样”的 schema 并自己当签发方。徽章合约只对管理员通过 <code>setSchemaWeight</code> 接受的 schemaId 发徽章，而 <code>setSchemaWeight</code> 又要求这个 schema 由管理员本人登记、撤销回调指向本合约。所以“谁能签出有效徽章”最终由管理员的签发方名单决定。徽章永远铸给 <code>a.recipient</code>，不是 <code>msg.sender</code>。</p>

<h3>6.4 撤销级联与过期清理</h3>
${code('SOLIDITY', `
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
`)}
<p><code>onRevoke</code> 只接受注册表调用，否则任何人都能传一个 uid 进来销毁别人的徽章。区块链没有定时器：到了过期时间，没有任何交易会自动执行，所以过期徽章要靠 <code>burnInvalid</code> 清理。清理前，<code>reputationOf</code> 已经不计算它（见下一节）。</p>

<h3>6.5 声誉分与灵魂绑定</h3>
${code('SOLIDITY', `
    function reputationOf(address holder) external view returns (uint256 score) {
        uint256[] storage list = _tokensOf[holder];
        for (uint256 i = 0; i < list.length; i++) {
            if (registry.isValid(attestationOf[list[i]])) score += weightOf[list[i]];
        }
    }

    function transferFrom(address, address, uint256) external pure {
        revert Soulbound();
    }

    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == 0x01ffc9a7 // ERC-165
            || interfaceId == 0x80ac58cd // ERC-721
            || interfaceId == 0xb45a3c0e; // ERC-5192
    }
`)}
<p><code>approve</code>、<code>setApprovalForAll</code>、两个 <code>safeTransferFrom</code> 也都直接 <code>revert Soulbound()</code>；<code>getApproved</code> 永远返回零地址，<code>isApprovedForAll</code> 永远返回 false。合约声明支持 ERC-721，就必须实现 ERC-721 的全部 9 个函数，所以这些函数不能省略，只能“实现成回滚”。合约没有 <code>tokenURI</code>，所以不声明 ERC721Metadata（<code>0x5b5e139f</code>）。</p>

<h3>6.6 EIP-712：签发方链下签名，持有人自己上链</h3>
${code('SOLIDITY', `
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
`)}
<p>签名的结构体是 <code>Attest(bytes32 schemaId,address recipient,uint64 expiry,bytes data,uint256 nonce,uint256 deadline)</code>，域（domain）包含名字 <code>MiniAttest</code>、版本、chainId 和注册表地址。四个字段共同防重放：<code>nonce</code> 防同一签名交两次；<code>deadline</code> 限制有效期；chainId 防跨链重放；合约地址防跨合约重放。接收人写在签名里，所以截获签名的人只能帮持有人上链，改不了接收人。持有人调用 <code>badge.claimWithSig(...)</code>，一笔交易完成“凭证上链 + 领徽章”，签发方不用付 Gas。</p>

<h2>7. 算一算：一枚过期、一枚撤销后的声誉分</h2>
<p>示例数据和测试 <code>test_ReputationAfterExpiryAndRevoke</code> 一致：课程徽章权重 10（永不过期），贡献徽章权重 5（30 天后过期）。</p>
${steps([
  '第 0 天：两条凭证都有效。声誉分 = 10 + 5 = <strong>15</strong>。',
  '第 31 天：贡献凭证的 expiry 早于当前时间，<code>isValid</code> 返回 false。徽章 2 仍在钱包里（余额 2），但不计分。声誉分 = 10 + 0 = <strong>10</strong>。',
  '签发方撤销课程凭证：注册表写入 revokedAt，再回调 <code>onRevoke</code>，徽章 1 被销毁。声誉分 = 0（徽章 1 已不在列表里）+ 0（徽章 2 已过期）= <strong>0</strong>。',
  '此时 <code>tokensOf(alice)</code> 只剩 1 个元素（过期的徽章 2）。任何人调用 <code>burnInvalid(2)</code> 后，余额变为 0。'
])}
${code('SOLIDITY', `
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
`)}
${call('deep', '<p><code>reputationOf</code> 是循环，成本随徽章数线性增长。示例：每次循环约有一次跨合约 <code>isValid</code> 调用和几次存储读取，徽章到几百枚时，一次链上调用的 Gas 可能达到数十万到上百万。view 函数被链下调用时不花钱，但如果别的合约要在交易里读它，就要设上限。生产方案（M14.7 第 12 节）是链下计算分数，定期把 Merkle 根上链。</p>')}

<h2>8. 测试：25 个用例各自证明什么</h2>
${tbl(['分组', '测试名（节选）', '证明了什么'], [
  ['签发方授权', '<code>test_UnauthorizedIssuerCannotAttest</code>、<code>test_OnlySchemaOwnerCanSetIssuer</code>、<code>test_RemovedIssuerCannotAttestAnymore</code>', '未授权的地址签不了；只有登记人能管名单；移除后立即不能再签'],
  ['领取', '<code>test_ClaimMintsLockedBadgeToRecipient</code>、<code>test_CannotClaimTwiceOrHoldTwoOfSameSchema</code>、<code>test_UnacceptedSchemaCannotMint</code>、<code>test_CannotAcceptForeignSchema</code>', 'bob 代领，徽章归 alice；不能重复领；陌生 schema 和伪造的同名 schema 发不出徽章'],
  ['过期', '<code>test_CannotAttestAlreadyExpired</code>、<code>test_ExpiryStopsScoreAndAllowsCleanup</code>、<code>test_CannotClaimExpiredAttestation</code>', '不能签已过期的凭证；到期瞬间分数归零；有效期内不能清理，过期后任何人能清理'],
  ['撤销级联', '<code>test_RevokeBurnsBadge</code>、<code>test_OnlyOriginalIssuerCanRevoke</code>、<code>test_IrrevocableSchema</code>、<code>test_OnlyRegistryCanCallOnRevoke</code>', '撤销后徽章销毁、可重新领取；只有原签发方能撤销；不可撤销的 schema 拒绝撤销；外人不能冒充注册表'],
  ['不可转让', '<code>test_TransfersAndApprovalsRevert</code>、<code>test_LockedRevertsForNonexistentToken</code>', '持有人自己调用 5 个转让 / 授权函数都回滚；不存在的 tokenId 查询 locked 回滚'],
  ['ERC-165', '<code>test_InterfaceIds</code>', '用 <code>type(IERC721).interfaceId</code> 让编译器算出接口 ID，和合约里写死的常量对照'],
  ['EIP-712', '<code>test_ClaimWithIssuerSignature</code>、<code>test_SignatureTamperExpiryAndNonIssuer</code>', '<code>vm.sign</code> 签名后领取成功；重放、改接收人、过期、非签发方签名都被拒'],
  ['模糊测试', '<code>testFuzz_ExpiryBoundary</code>、<code>testFuzz_NonIssuerAlwaysRejected</code>、<code>testFuzz_NeverTransferable</code>', '各 512 组随机输入：有效 ⇔ 经过时间 < 有效期；任意地址都签不了；转给任意地址都失败']
])}
${code('SOLIDITY', `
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
`)}
<p>测试里的签发方由 <code>makeAddrAndKey("issuer")</code> 生成，同时拿到地址和私钥；<code>_sign</code> 先调用注册表的 <code>hashAttestRequest</code> 得到 EIP-712 摘要，再用 <code>vm.sign(私钥, 摘要)</code> 得到 v、r、s。重放失败的原因是 nonce 已经从 0 变成 1：合约按新 nonce 算出另一个摘要，<code>ecrecover</code> 恢复出的地址就不再是签发方。</p>

${tryit(`<p>按顺序完成下面四个练习，每个都写了预期结果。</p>
${steps([
  '<strong>让测试失败：</strong>把 <code>_attest</code> 里 <code>if (!isIssuer[schemaId][issuer]) revert NotIssuer();</code> 这一行注释掉，运行 <code>forge test</code>。预期：<code>test_UnauthorizedIssuerCannotAttest</code>、<code>test_RemovedIssuerCannotAttestAnymore</code>、<code>testFuzz_NonIssuerAlwaysRejected</code>、<code>test_SignatureTamperExpiryAndNonIssuer</code> 失败。改回来，再运行一次，预期 25 个全部通过。',
  '<strong>看一次撤销级联的调用栈：</strong>运行 <code>forge test -vvvv --match-test test_RevokeBurnsBadge</code>。预期：在 trace 里看到 <code>AttestationRegistry::revoke</code> 下面嵌套 <code>SoulboundBadge::onRevoke</code>，再下面是 <code>emit Transfer(from: alice: [0x…], to: 0x0000…0000, tokenId: 1)</code>（forge 会把 <code>makeAddr</code> 生成的地址显示成名字）。',
  '<strong>本地链上走一遍“算一算”：</strong>按第 5 节启动 anvil、运行脚本，依次执行 cast 命令。预期声誉分依次为 15 → 10 → 0，余额依次为 2 → 1 → 0。',
  '<strong>加一种新徽章：</strong>在第 5 节的 anvil 上继续，管理员是 anvil 账户 #0（<code>ADMIN=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</code>，私钥即 <code>ISSUER_KEY</code>）。先用 <code>cast call … --from $ADMIN</code> 预览返回值（schemaId、uid），再用同样的参数 <code>cast send</code>：<br/><code>SID=$(cast call $REG "registerSchema(string,address,bool)(bytes32)" "string talk,uint16 year" $BADGE true --from $ADMIN --rpc-url $RPC)</code>，然后 send 同一个 registerSchema；接着 send <code>setIssuer(bytes32,address,bool)</code>（$SID $ADMIN true）和 <code>setSchemaWeight(bytes32,uint256)</code>（$SID 20）；数据用 <code>cast abi-encode "f(string,uint16)" devcon 2026</code> 生成；再预览并发送 <code>attest(address,bytes32,bytes,uint64)</code>，最后 <code>claim(bytes32)</code>。预期 <code>reputationOf</code> 比原来多 20（刚部署时 15 → 35）。注意 zsh 里 <code>UID</code> 是只读变量，不要用它存 uid。'
])}`)}

<h2>9. 与生产系统的差距</h2>
${tbl(['方面', '本 Demo', '生产系统（见 M14.7）'], [
  ['凭证协议', '自写的 <code>AttestationRegistry</code>，接口仿 EAS', '直接用已部署的 EAS + SchemaRegistry，写继承 <code>SchemaResolver</code> 的 Resolver，复用 easscan、GraphQL 和 SDK'],
  ['发徽章时机', '签发后由任何人调用 <code>claim</code>', 'Resolver 在 onAttest 里自动铸造，少一笔交易'],
  ['签发方状态', '只在签发时检查；移除签发方不影响老凭证', '区分“退役”和“吊销”；访问控制按需检查签发方当前状态'],
  ['声誉分', '链上遍历，徽章越多越贵', '链下计算（可加时间衰减），定期把 Merkle 根上链'],
  ['数据隐私', '数据明文 <code>abi.encode</code> 上链', '最少字段 + 加盐哈希；敏感凭证用链下凭证或 PrivateData'],
  ['权限与密钥', '一个地址兼任管理员和签发方', '管理员是 Safe 多签 + 时间锁；签发私钥放 KMS'],
  ['身份展示', '没有 ENS', 'viem 反向解析 + 正向校验，展示 ENS 名字和头像'],
  ['链下系统', '没有签发服务、索引器、前端', '幂等签发 Worker、GraphQL / 自建索引、Next.js 档案页与访问控制'],
  ['元数据', '没有 tokenURI', '徽章图片与元数据（IPFS 或链上 SVG）'],
  ['安全', '未审计，只有单元与模糊测试', '审计、slither、不变量测试、分叉测试、监控告警']
])}

${mistakes([
  ['徽章合约声明了 ERC-721，就可以只实现查询函数。', '声明接口 ID 就要实现接口的全部函数。灵魂绑定的做法是：转让和授权函数照样存在，但一律回滚。'],
  ['凭证过期后，链上会自动把徽章删掉。', '链上没有定时器。过期只是让 isValid 返回 false；徽章要等有人调用 burnInvalid 才会销毁。分数则在过期那一刻就不再计入。'],
  ['任何人都能调用 claim，所以别人能抢走我的徽章。', 'claim 把徽章铸给凭证里的接收人，不是调用者。代领的人只是帮你付了 Gas。'],
  ['签名里有 nonce 就够了，deadline 和 chainId 可有可无。', 'nonce 只防同一合约上的重放。deadline 防止旧签名多年后被拿出来用，chainId 和合约地址防止签名被拿到别的链或别的合约上用。'],
  ['uid 用 block.timestamp 参与计算更安全。', '时间戳不增加安全性，序号已经保证唯一。含时间戳还会让 forge script 模拟时算出的 uid 和链上不一致，后续交易失败。']
])}
${recap([
  'Demo 由两份合约组成：AttestationRegistry（schema、签发方、签发、撤销、EIP-712）和 SoulboundBadge（领取、撤销级联、过期清理、声誉分、灵魂绑定）。',
  '有效 = 存在 + 未撤销 + 未过期；徽章合约每次领取和算分都回头问注册表。',
  '撤销走回调，徽章立即销毁；过期没有回调，分数立即不计，徽章靠 burnInvalid 清理。',
  '灵魂绑定 = 转让和授权函数全部回滚 + locked() 返回 true + 声明 ERC-5192 接口 ID 0xb45a3c0e。',
  'EIP-712 签名用 nonce、deadline、chainId、合约地址四重防重放，接收人写进签名里。',
  '25 个测试覆盖授权、过期、撤销级联、不可转让、接口 ID、签名和模糊输入；离生产还差真实 EAS、隐私、多签与 KMS、链下服务。'
])}
${quiz([
  { q: '贡献凭证已经过期，但还没有人调用 <code>burnInvalid</code>。此时 <code>balanceOf(alice)</code> 和 <code>reputationOf(alice)</code> 会怎样？', o: ['余额减 1，分数不变', '余额不变，分数减去这枚徽章的权重', '余额和分数都不变', '余额和分数都减少'], a: 1, why: '过期没有回调，徽章还在，余额不变；reputationOf 每次都查 isValid，所以分数已经不计入。只有撤销会立即销毁徽章。' },
  { q: 'mallory 在注册表里登记了一个和课程 schema 格式完全相同的 schema，并把自己设为签发方。她能给自己签出一枚有效的课程徽章吗？', o: ['能，格式相同就是同一个 schema', '能，只要她付 Gas', '不能，只是因为她没有 ETH', '不能，她的 schemaId 不同，徽章合约没有给它设权重，而且 setSchemaWeight 只接受管理员自己登记的 schema'], a: 3, why: 'schemaId 包含登记人地址，所以她的 schemaId 和管理员的不同。claim 第一道检查 schemaWeight 为 0 就回滚；管理员也无法给不是自己登记的 schema 设权重。' },
  { q: '签发方被管理员 <code>setIssuer(false)</code> 移除。在这个 Demo 里，它以前签过的、未撤销未过期的凭证会怎样？', o: ['仍然有效，对应的徽章仍计分', '立即失效', '自动被撤销', '管理员可以撤销它们'], a: 0, why: 'isValid 只看存在、撤销、过期，不看签发方当前状态；撤销也只有原签发方能做。这是“退役”语义；需要“吊销”时要额外加签发方检查。' },
  { q: '为什么 <code>onRevoke</code> 要检查 <code>msg.sender == address(registry)</code>？', o: ['为了节省 Gas', '否则任何人都能传入别人的凭证 uid，销毁别人的徽章', 'ERC-5192 要求这样做', '为了让 revoke 更快'], a: 1, why: 'onRevoke 是外部函数，不加检查谁都能调用。它会销毁 uid 对应的徽章，所以只能由注册表在真正撤销时调用。' },
  { q: '在 <code>test_ClaimWithIssuerSignature</code> 里，同一个签名第二次提交为什么报 <code>BadSignature</code> 而不是 <code>AlreadyClaimed</code>？', o: ['因为 deadline 已过', '因为徽章不能转让', '因为 nonce 从 0 变成 1，合约算出的摘要变了，ecrecover 恢复出的地址不再是签发方', '因为 alice 已经有徽章'], a: 2, why: 'attestBySig 用当前 nonce 计算摘要。第一次成功后 nonce 加 1，旧签名对应的是旧摘要，恢复出的地址对不上，在签发前就被拒。' }
])}
${terms([
  ['撤销级联', 'Revocation cascade', '凭证被撤销时，注册表回调依赖方，使依赖它的徽章同步失效。'],
  ['撤销回调', 'Revocation hook', 'schema 登记时指定的合约，在凭证撤销时被注册表调用。'],
  ['接口 ID', 'Interface ID (ERC-165)', '接口所有函数选择器异或得到的 4 字节标识，用 supportsInterface 查询。'],
  ['可延展签名', 'Signature malleability', '同一消息存在两个都有效的 s 值；只接受低位 s 可以排除另一个。'],
  ['作弊码', 'Cheatcode', 'Foundry 测试里的 vm.prank、vm.warp、vm.sign 等函数，用来伪造调用者、时间和签名。'],
  ['模糊测试', 'Fuzz testing', '框架自动生成大量随机输入，检查某个性质对所有输入都成立。']
])}
` });

})();
