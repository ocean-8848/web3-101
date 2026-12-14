/* ---------- M19 智能合约开发 · EVM 合约：M19.3 钱包与账户抽象合约工程师 ---------- */
(() => {
CUR = 'm19-3';
roleGuide({ id: 'm19-3', uid: 'job-aa-contract', role: '钱包与账户抽象合约工程师', nav: '钱包与账户抽象合约工程师', title: 'M19.3 钱包与账户抽象合约工程师：面试指导', desc: 'UserOperation 全流程、ERC-1271 与 ERC-7562 验证规则、反事实地址、EIP-7702 委托与初始化抢跑、Paymaster 防白嫖、会话密钥越权、失败 UserOperation 排查；9 道高频题',
  alias: ['Smart Contract Engineer (Account Abstraction)', 'Senior Blockchain Engineer (Smart Accounts)', 'Smart Contract Engineer, Wallet', 'Developer Experience (Account Abstraction)', '智能合约开发工程师（钱包 / AA 方向）'],
  week: ['写或改一个账户模块：会话密钥、消费额度或社交恢复。', '在本地部署 EntryPoint，测 UserOperation 的验证和执行，盯验证阶段的 Gas。', '和 Rust 或 Go 同事对齐 Bundler、Paymaster 签名服务的接口。', '跟进 EIP-7702、ERC-7579 和 EntryPoint 新版本的变化，评估对自家账户的影响。', '准备审计或形式化验证材料。'],
  not: '不做钱包 App 界面，那是 <a href="#m20-4">M20.4 钱包前端 / 移动端工程师</a>；不写 Bundler、Paymaster 签名服务和交易广播后端，那是 <a href="#m18-4">M18.4 嵌入式钱包 / 钱包基础设施后端工程师</a>；不做 MPC 签名算法，那是 <a href="#m23-7">M23.7 MPC / 密钥管理与签名平台工程师</a>。DeFi 协议合约见 <a href="#m19-1">M19.1</a>。标题多数只写“Smart Contract Engineer”或“Blockchain Engineer”，要看 JD 里有没有 ERC-4337、ERC-7579、EIP-7702 才能认出来。',
  duties: [
    ['Trust Wallet：开发以账户抽象为重点的合约，团队负责 EIP-7702 合约、ERC-4337 Bundler 和 Paymaster；要求理解 ERC-4337、ERC-6900、ERC-7579、EIP-7702', '实现账户的 <code>validateUserOp</code>、签名校验和 nonce；写 Paymaster 的押金和额度逻辑', '问 UserOperation 从签名到上链经过哪些合约；问验证阶段为什么限制读外部存储', '一个最小 ERC-4337 账户 + Paymaster，附 fork 测试（<a href="#m08-8">M08.8</a>）'],
    ['Rhinestone：编写、部署、测试和维护协议组件、开发工具和智能账户模块；要兼容 Safe、Biconomy、ZeroDev Kernel', '写 ERC-7579 验证器和执行器模块；在多家账户实现上跑同一套测试', '让你设计一个“每天最多花 100 USDC”的会话密钥模块，并说出绕过方式', '一个带完整测试的 ERC-7579 模块，在两种账户实现上都能跑'],
    ['Trust Wallet、国内基础设施团队：写单元、集成、模糊测试和形式化验证（Certora）；熟练用 Foundry trace、gas profile、Tenderly 调试', '给账户写不变量：只有所有者或已授权模块能转出资产；用 <code>cast run</code> 复现失败交易', '给一笔失败的 UserOperation，让你判断是验证失败还是执行失败', '一次用 trace 定位失败交易的记录；一条 Halmos 或 Certora 规则'],
    ['国内基础设施团队（Rebase 帖）：钱包、AA、多签项目经验优先；有基于 EIP-7702 的原生 AA 钱包研发经验加分', '让普通 EOA 通过 7702 委托到账户合约；处理委托合约的存储冲突和初始化抢跑', '问 7702 委托之后原来的授权和 nonce 会怎样；问初始化函数怎么防抢跑', '一个 7702 委托合约演示和初始化抢跑测试（<a href="#m08-12">M08.12</a>）'],
  ],
  lv: ['Trust Wallet 只要 1 年以上合约经验，但要熟悉四个 ERC/EIP；常考 EntryPoint 流程、签名校验、ERC-1271、EIP-712 和 nonce。', '多考模块在不同账户实现之间的兼容、Gas 赞助的风控、链抽象、形式化验证。Rhinestone 要 6 年以上工程经验、2 年以上生产合约经验，并要求会 Rust。'],
  rounds: [
    ['招聘方初筛', '电话或视频 20–30 分钟', '做过哪些钱包或账户合约、熟悉哪几个标准、远程时区', '只用过 SDK 调账户，没写过账户合约'],
    ['技术面：账户与标准', '视频 60 分钟', 'UserOperation 全流程、验证与执行的分离、ERC-1271、EIP-7702 与 4337 的区别', '说不清验证阶段为什么受限；把 7702 当成“另一种 4337”'],
    ['编码：账户或模块', '共享编辑器或 take-home 2–4 小时', '写一个 <code>validateUserOp</code>、会话密钥或额度模块，并附失败用例', '签名哈希没绑定 chainId 和 EntryPoint；会话密钥能调用账户自己'],
    ['安全设计深挖', '60 分钟', 'Paymaster 被白嫖、会话密钥越权、7702 初始化抢跑、跨账户签名重放', '只想正常路径，说不出攻击者怎么绕'],
    ['团队 / 文化面', '30–45 分钟', '和 Bundler、钱包前端团队怎么协作，跟进标准变化的方式', '对标准讨论（Ethereum Magicians、EIP 仓库）完全不关注'],
  ],
  roundsNote: '<p>这类岗位招聘量小，多在钱包公司和账户基础设施团队，面试常由合约负责人直接主持，技术面会紧扣 ERC-4337、ERC-7579 和 EIP-7702 的细节。EntryPoint 有多个版本（v0.6、v0.7、v0.8、v0.9），回答时先说明你以哪个版本为准。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '钱包分类和智能合约钱包；UserOperation 字段和 EntryPoint 流程，画一遍时序图', ['m08-1', 'm08-8']],
      ['第 3–4 天', '签名：EIP-712、ERC-1271；签名绑定 chainId、EntryPoint 和账户地址', ['m02-9', 'm03-6']],
      ['第 5–7 天', '写本页实操题的账户：validateUserOp、execute、会话密钥白名单，附测试', ['m08-8', 'm02-4']],
      ['第 8–9 天', 'EIP-7702：委托、初始化、存储冲突、撤销；和 4337 账户对比', ['m08-8', 'm08-12']],
      ['第 10–12 天', 'Paymaster 风控、ERC-7562 验证规则、ERC-7579 模块；Safe 模块和守卫', ['m08-8', 'm08-4']],
      ['第 13–14 天', '排障：读 AAxx 错误码、用 trace 看 handleOps；按本页 9 题和模拟面试自问自答', ['m08-8', 'm02-4']],
    ],
    w4: [
      ['第 1 周', 'Solidity 与安全基础：调用语义、CREATE2、签名与重放', ['m02-2', 'm02-3', 'm02-8', 'm02-9']],
      ['第 2 周', '钱包：助记词与签名、多签、Nonce、Gas 策略', ['m08-2', 'm08-3', 'm08-4', 'm08-6', 'm08-7']],
      ['第 3 周', '账户抽象：ERC-4337 全流程、Paymaster、模块化账户、EIP-7702、Passkey', ['m08-8', 'm08-12']],
      ['第 4 周（前半）', '作品：账户 + 会话密钥模块 + Paymaster，附失败用例和 fork 测试', ['m08-8', 'm02-4']],
      ['第 4 周（后半）', '按本页 9 题和模拟面试各过两遍，准备一个“攻击者怎么绕过你的模块”的讲法', ['m02-10']],
    ]
  },
  list: [
    { sub: 'ERC-4337 基础', q: '一个 UserOperation 从用户签名到上链，经过哪些角色和合约？每一步在做什么？', lv: '初', type: '八股',
      pts: ['用户（或钱包 SDK）构造 UserOperation：sender、nonce、callData、Gas 参数、可选的工厂和 Paymaster 字段，然后对 userOpHash 签名。userOpHash 绑定了 EntryPoint 地址和 chainId。', '发给 Bundler（<code>eth_sendUserOperation</code>）。Bundler 在本地模拟验证，遵守 ERC-7562 规则，通过后放进自己的内存池。', 'Bundler 把一批 UserOperation 打包成一笔普通交易，调用 EntryPoint 的 <code>handleOps</code>，自己先付 Gas。', 'EntryPoint 先跑验证循环：账户未部署就用工厂部署；调用账户的 <code>validateUserOp</code>（验签、付预付款）；有 Paymaster 就调用 <code>validatePaymasterUserOp</code>。再跑执行循环：用 callData 调用账户，最后调用 Paymaster 的 <code>postOp</code>。', '结算：按实际用量从账户或 Paymaster 的押金里扣费，付给 Bundler 指定的受益地址；发 <code>UserOperationEvent</code>，里面有成功与否和实际费用。nonce 由 EntryPoint 管理，是“192 位 key + 64 位序号”的二维 nonce。'],
      fu: ['二维 nonce 有什么用？（不同 key 的操作可以并行，不互相阻塞。）'],
      trap: '以为 Bundler 是“帮用户签名的服务”。Bundler 只负责打包和垫付 Gas，签名仍由账户的所有者或授权密钥完成。', ref: ['m08-8'] },
    { sub: 'ERC-4337 基础', q: 'DApp 要验证一个智能合约账户的签名（例如 SIWE 登录），为什么不能用 ecrecover？ERC-1271 怎么做？有什么坑？', lv: '初', type: '八股',
      pts: ['合约账户没有私钥，签名可能来自多签、Passkey 或模块，ecrecover 恢复出来的不是账户地址。', 'ERC-1271：调用账户的 <code>isValidSignature(hash, signature)</code>，返回魔数 <code>0x1626ba7e</code> 表示有效。验证逻辑由账户自己决定。', '账户还没部署（反事实地址）时，合约上没有代码，调用会失败；ERC-6492 约定把“部署信息 + 签名”包在一起，验证方先模拟部署再验。', '跨账户重放：同一个所有者控制多个账户时，签给 A 账户的消息可能被拿到 B 账户上用。账户在验签前应把自己的地址和 chainId 绑进哈希（ERC-7739 一类做法）。', '验签结果依赖账户当前状态：所有者换了，旧签名可能失效；后端不要把“验过一次”永久缓存。'],
      fu: ['为什么后端验签最好用库里同时支持 EOA 和 ERC-1271 的函数？'],
      trap: '后端只写了 ecrecover，智能账户用户永远登录不上；或者只比对魔数，不处理未部署账户。', ref: ['m03-6', 'm08-8'] },
    { sub: 'ERC-4337 基础', q: '为什么 ERC-4337 的验证阶段不能读 block.timestamp、不能随便读别的合约的存储？这些规则对你写账户和模块有什么影响？', lv: '中', type: '八股',
      pts: ['Bundler 先在链下模拟验证，再把操作打包上链。如果验证结果依赖会变的状态，模拟通过、上链时却失败，Gas 由 Bundler 承担；攻击者可以批量制造这种操作拖垮 Bundler。', 'ERC-7562 因此限制验证阶段：禁用 TIMESTAMP、NUMBER、BLOCKHASH 等环境操作码；存储访问限于账户自己的存储，以及其他合约里和账户地址“关联”的槽（例如代币合约里以账户地址为键的余额）。', '工厂和 Paymaster 如果要访问更多存储，需要在 EntryPoint 质押（stake），Bundler 还会按信誉值限制频繁导致失败的实体。', '对写合约的影响：有效期不能在验证里读时间判断，而是通过返回值的 validUntil / validAfter 交给 EntryPoint 检查；额度、白名单这类状态放在账户自己的存储里；复杂检查放到执行阶段。', '验证阶段的 Gas 也受 verificationGasLimit 约束，签名方案（如链上验 Passkey 的 P-256）要算好 Gas。'],
      fu: ['会话密钥的“每日额度”需要知道“今天”是哪天，怎么在这些限制下实现？'],
      trap: '在 validateUserOp 里写 <code>require(block.timestamp &lt; expiry)</code>。本地测试能过，主流 Bundler 会直接拒绝。', ref: ['m08-8'] },
    { sub: 'ERC-4337 基础', q: '智能账户的地址在部署前就能告诉用户，怎么做到的？写工厂合约的 createAccount 有哪些坑？', lv: '中', type: '八股',
      pts: ['用 CREATE2：地址 = keccak256(0xff ++ 工厂地址 ++ salt ++ keccak256(initcode)) 的后 20 字节，部署前就能算出来；用户可以先往这个地址收钱，第一笔 UserOperation 再通过 initCode 部署。', '坑一：salt 必须绑定所有者。很多账户用“代理 + 初始化”部署，代理的 initcode 不包含所有者；如果 salt 只是一个序号，攻击者可以抢先用同一个 salt 部署、把自己设成所有者，占走用户已经收过钱的地址。常见做法是 salt = keccak256(所有者, 序号)。', '坑二：createAccount 要幂等，地址已有代码时直接返回，否则重复部署会 revert；EntryPoint 在账户已存在时还带着 initCode 会报错（AA10）。', '坑三：多链同址要求工厂地址、实现地址和 initcode 在每条链上都一致；工厂自己也要用确定性部署。', '工厂要在 EntryPoint 质押，才能在验证阶段被 Bundler 接受访问额外存储。'],
      fu: ['用户在 A 链上的反事实地址收了钱，B 链上同一个地址能控制吗？什么情况下不能？'],
      trap: '说“CREATE2 地址只由 salt 决定”；或者 salt 不含所有者，留下抢注地址的漏洞。', ref: ['m08-8', 'm02-1'] },
    { sub: 'EIP-7702', q: 'ERC-4337 账户和 EIP-7702 委托后的 EOA 有什么区别？用户私钥泄露后，两者各能怎么补救？', lv: '高', type: '八股',
      pts: ['4337 账户是一个合约，地址是新的；所有者由合约逻辑定义，可以更换。7702 是 EOA 用一种新交易类型（type 4）里的授权，把自己的代码指向某个合约实现，地址不变，原来的资产和历史都在。', '7702 下 EOA 的私钥仍然是最高权限：它可以随时签一个新授权换掉委托（或委托到零地址撤销），也可以直接发普通交易转走资产。委托合约里的任何“所有者”“恢复人”都管不住这把私钥。', '私钥泄露时：4337 账户可以由恢复人或多签换掉所有者（前提是比攻击者先操作，且泄露的不是唯一的所有者）；7702 账户无法“换钥匙”，只能抢在攻击者前把资产转到新地址。', '其他差别：7702 不需要部署，可以和 4337 结合（委托到兼容 4337 的实现，EntryPoint v0.8 起支持）；委托合约在 EOA 自己的存储上运行，换委托合约时可能撞到旧合约留下的存储，要用 ERC-7201 命名空间。', '对合约的影响：<code>tx.origin == msg.sender</code> 不再意味着“调用者没有代码”，依赖这个判断的合约要重新审视。'],
      fu: ['用户把 EOA 委托给了一个恶意合约，会发生什么？钱包应该怎么防？'],
      trap: '说“7702 之后就有社交恢复了，私钥丢了也不怕”。7702 不改变 EOA 私钥的最高权限。', ref: ['m08-8', 'm08-12'] },
    { sub: 'EIP-7702', q: 'EOA 委托到一个账户合约后，要初始化（例如设置恢复人和每日额度）。初始化函数怎么防抢跑？原来的代币授权和 nonce 会怎样？', lv: '中', type: '八股',
      pts: ['7702 没有构造函数，委托合约的状态要靠一次单独的初始化调用写入。如果初始化函数谁都能调，攻击者可以在委托生效后、用户初始化之前先调，把自己设成恢复人。', '防法一：只允许账户自己调用，<code>require(msg.sender == address(this))</code>，由 EOA 发给自己的交易完成初始化；同一笔 type 4 交易可以既设置委托又调用初始化。', '防法二：初始化参数要求带 EOA 私钥对这些参数的签名，合约里验签（签名绑定 chainId 和账户地址，防重放）。', '原来的 ERC-20 授权存在代币合约里，委托前后不变，旧的无限授权仍然有效；EOA 的 nonce 照常递增，处理授权本身也会消耗 nonce。', '换委托合约前要清理或兼容旧合约写下的存储，否则新合约可能读到“已初始化”标记而跳过初始化。'],
      fu: ['用户撤销委托（指向零地址）后，委托合约写下的存储还在吗？再次委托时会有什么问题？'],
      trap: '照搬可升级合约的 <code>initializer</code> 修饰器就以为安全。修饰器只防重复初始化，不防别人抢先初始化。', ref: ['m08-8', 'm02-11'] },
    { sub: 'Paymaster 与模块', q: 'Paymaster 替用户付 Gas。攻击者怎么白嫖或耗光押金？你在验证阶段做哪些检查？', lv: '高', type: '系统设计',
      pts: ['常见做法是“签名型 Paymaster”：链下服务按业务规则审批，给 UserOperation 签一个带有效期的赞助签名；合约在 <code>validatePaymasterUserOp</code> 里验签，签名要覆盖 sender、nonce、callData、Gas 字段、chainId 和 Paymaster 地址。', '白嫖：签名没覆盖 callData 或 Gas 字段，攻击者拿一张赞助签名去做别的事或把 Gas 上限调到很大。必须把这些字段都签进去，并在合约里限制 Gas 上限和费用上限。', '耗光押金：大量小额操作、执行阶段故意失败（验证通过后执行失败，Gas 照样由 Paymaster 付）。链下按用户、按应用做额度和频率限制，只赞助白名单合约和函数，失败率高的用户降级。', 'ERC-20 Paymaster（用户用代币付 Gas）：如果只在 <code>postOp</code> 里扣代币，用户可以在执行阶段把代币转走或撤销授权，postOp 扣不到钱。安全做法是在验证阶段先预扣，postOp 再退多余部分；代币价格要有可靠来源和上限。', '运营：监控押金余额和消耗速度，低于阈值告警并自动补充；Paymaster 的签名钥匙按热钱包管理，能快速轮换。'],
      fu: ['验证阶段受 ERC-7562 限制，Paymaster 要读用户的代币余额，怎么才合规？'],
      trap: '只想到“验证签名”，不知道签名要覆盖哪些字段；或者 ERC-20 Paymaster 只在 postOp 收费。', ref: ['m08-8', 'm08-7'] },
    { sub: 'Paymaster 与模块', q: '一个会话密钥只被授权“调用某个 DEX 的 swap”。攻击者拿到这把密钥后，还能怎么转走账户里的资产？你怎么堵？', lv: '高', type: '系统设计',
      pts: ['改收款人：swap 的参数里有接收地址，设成攻击者地址就直接换走资产。要在模块里解析参数，限定接收方只能是账户自己。', '坏价格：把 amountOutMin 设成 0，走一个攻击者自己控制的池子或先夹一次价，账户以极差价格成交，价值转给攻击者。要限定交易路径或池子，并设滑点上限或用预言机价格核对。', '额度：每一笔看起来都合规，但次数不限就能慢慢掏空。要有单笔和每日额度，按代币计。', '越权：如果会话密钥能调用账户自己（安装模块、改所有者、设置新会话），或者能发 delegatecall、带 ETH 的调用，就能提升权限。白名单只能是外部目标 + 函数选择器，value 必须为 0。', '有效期和撤销：密钥要短期有效（通过 validUntil 交给 EntryPoint 检查），所有者能一键撤销；撤销和使用都发事件。'],
      fu: ['DEX 的 swap 通过一个通用路由（参数是编码过的指令序列），你还能解析接收方吗？做不到时怎么办？'],
      trap: '以为“限定了目标合约和函数”就安全。函数参数才是攻击面。', ref: ['m08-8', 'm10-6'] },
    { sub: '排障', q: '用户反馈两笔操作失败：一笔 Bundler 直接返回 AA23 reverted，另一笔已经上链但 UserOperationEvent 的 success 是 false。怎么区分、怎么查？', lv: '中', type: '场景排障',
      pts: ['第一笔是验证阶段失败，没有上链，用户也没付钱。AAxx 错误码由 EntryPoint 给出：AA1x 和账户创建有关（工厂、initCode），AA2x 和账户验证有关（如 AA21 预付不足、AA23 validateUserOp 自己 revert、AA24 签名错误、AA25 nonce 不对），AA3x 和 Paymaster 有关。具体含义以所用 EntryPoint 版本源码里的错误字符串为准。', 'AA23 要看账户 revert 的原因：在 fork 上用相同参数模拟验证（Bundler 的估算接口或直接调用），看 trace；常见是签名哈希算错（用错 EntryPoint 版本或 chainId）、模块配置不对、验证阶段 Gas 不够。', '第二笔是执行阶段失败：验证通过、Gas 已扣，账户调用目标合约时 revert。EntryPoint 会发一个 <code>UserOperationRevertReason</code> 事件带 revert 数据；用 <code>cast run</code> 跑那笔 handleOps 交易，看内部调用在哪一层失败。', '执行失败的常见原因：callGasLimit 估低、目标合约状态变了（余额、授权、滑点）、批量调用里某一步失败。', '改进：钱包在发送前模拟执行；把 AA 错误码翻译成用户看得懂的提示；在测试里覆盖这些失败路径。'],
      fu: ['为什么执行失败了用户还要付 Gas，而验证失败不用？'],
      trap: '两种失败混为一谈，让用户“多给点 Gas 重试”。验证失败多是签名或配置问题，重试没用。', ref: ['m08-8', 'm02-4'] },
  ],
  hands: [
    { t: '手写：带会话密钥的最小 ERC-4337 账户 + 测试', time: '45 分钟',
      prompt: '<p>以 EntryPoint v0.7 为准，实现一个最小账户（不依赖外部库）：</p><ul><li><code>validateUserOp</code>：所有者签名直接通过；会话密钥签名时，只允许 callData 是 <code>execute(target, 0, data)</code>，且 target 和 data 的函数选择器在白名单里；有效期通过返回值的 validUntil 交给 EntryPoint。</li><li>验证阶段只读账户自己的存储，不读 <code>block.timestamp</code>。</li><li>只有 EntryPoint 能调用 <code>execute</code>；会话只能由所有者设置。</li><li>写 3 个测试：所有者签名通过；会话密钥只能做被允许的调用；会话密钥不能通过调用账户自己来提升权限。</li></ul><p>下面的参考解已在 Foundry 1.5（solc 0.8.33）下编译并通过测试。签名按 v0.7 SimpleAccount 的做法，对 userOpHash 加以太坊消息前缀后签名。</p>',
      ans: () => `<p>思路：验证阶段只做一件事，判断“这把签名的钥匙能不能做这件事”，失败时返回 1 而不是 revert（签名错误要返回 SIG_VALIDATION_FAILED，Bundler 才能正确处理）。有效期编码进返回值的第 160–207 位，由 EntryPoint 判断。</p>${code('solidity', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

// EntryPoint v0.7 的链上结构
struct PackedUserOperation {
    address sender;
    uint256 nonce;
    bytes initCode;
    bytes callData;
    bytes32 accountGasLimits;
    uint256 preVerificationGas;
    bytes32 gasFees;
    bytes paymasterAndData;
    bytes signature;
}

contract SessionKeyAccount {
    struct Session {
        address target;   // 只能调用这个合约
        bytes4 selector;  // 的这个函数
        uint48 validUntil;
    }

    uint256 internal constant SIG_VALIDATION_FAILED = 1;

    address public immutable entryPoint;
    address public owner;
    mapping(address => Session) public sessions;

    error NotEntryPoint();
    error NotSelfOrOwner();

    event SessionSet(address indexed key, address target, bytes4 selector, uint48 validUntil);

    constructor(address _entryPoint, address _owner) {
        entryPoint = _entryPoint;
        owner = _owner;
    }

    function validateUserOp(PackedUserOperation calldata op, bytes32 userOpHash, uint256 missingAccountFunds)
        external returns (uint256 validationData)
    {
        if (msg.sender != entryPoint) revert NotEntryPoint();
        address signer = _recover(_toEthSigned(userOpHash), op.signature);
        if (signer != address(0) && signer == owner) {
            validationData = 0;
        } else {
            validationData = _validateSession(signer, op.callData);
        }
        if (missingAccountFunds > 0) {
            // 失败与否由 EntryPoint 检查，这里不 revert
            (bool ok,) = payable(msg.sender).call{value: missingAccountFunds}("");
            ok;
        }
    }

    // 只读本账户自己的存储，不读 block.timestamp，符合 ERC-7562 对验证阶段的限制
    function _validateSession(address key, bytes calldata cd) internal view returns (uint256) {
        Session memory s = sessions[key];
        if (key == address(0) || s.target == address(0)) return SIG_VALIDATION_FAILED;
        if (cd.length < 4 || bytes4(cd[:4]) != this.execute.selector) return SIG_VALIDATION_FAILED;
        (address dest, uint256 value, bytes memory data) = abi.decode(cd[4:], (address, uint256, bytes));
        if (dest != s.target || value != 0 || data.length < 4 || bytes4(data) != s.selector) {
            return SIG_VALIDATION_FAILED;
        }
        // 有效期交给 EntryPoint 判断：validUntil 放在第 160–207 位，validAfter 为 0
        return uint256(s.validUntil) << 160;
    }

    function execute(address dest, uint256 value, bytes calldata func) external {
        if (msg.sender != entryPoint) revert NotEntryPoint();
        (bool ok, bytes memory ret) = dest.call{value: value}(func);
        if (!ok) {
            assembly { revert(add(ret, 32), mload(ret)) }
        }
    }

    // 只能由所有者直接调用，或由所有者签名的 UserOperation 经 execute 调用自己
    function setSession(address key, address target, bytes4 selector, uint48 validUntil) external {
        if (msg.sender != address(this) && msg.sender != owner) revert NotSelfOrOwner();
        sessions[key] = Session(target, selector, validUntil);
        emit SessionSet(key, target, selector, validUntil);
    }

    receive() external payable {}

    function _toEthSigned(bytes32 h) private pure returns (bytes32) {
        return keccak256(abi.encodePacked("\\x19Ethereum Signed Message:\\n32", h));
    }

    function _recover(bytes32 digest, bytes calldata sig) private pure returns (address) {
        if (sig.length != 65) return address(0);
        bytes32 r = bytes32(sig[0:32]);
        bytes32 s = bytes32(sig[32:64]);
        uint8 v = uint8(sig[64]);
        // 拒绝高 s 值，防签名延展
        if (uint256(s) > 0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0) return address(0);
        return ecrecover(digest, v, r, s);
    }
}
`)}<p>测试（直接以 EntryPoint 的身份调用 <code>validateUserOp</code>，不需要部署真实的 EntryPoint）：</p>${code('solidity', `
contract Dex { function swap(uint256) external {} function setFee(uint256) external {} }

contract SessionKeyAccountTest is Test {
    SessionKeyAccount acct;
    Dex dex;
    address ep = makeAddr("entryPoint");
    uint256 ownerPk = 0xA11CE;
    uint256 keyPk = 0xB0B;
    bytes32 opHash = keccak256("userOpHash");

    function setUp() public {
        dex = new Dex();
        acct = new SessionKeyAccount(ep, vm.addr(ownerPk));
        vm.prank(vm.addr(ownerPk));
        acct.setSession(vm.addr(keyPk), address(dex), Dex.swap.selector, uint48(block.timestamp + 1 days));
    }

    function _op(uint256 pk, bytes memory callData) internal view returns (PackedUserOperation memory op) {
        bytes32 d = keccak256(abi.encodePacked("\\x19Ethereum Signed Message:\\n32", opHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(pk, d);
        op.sender = address(acct);
        op.callData = callData;
        op.signature = abi.encodePacked(r, s, v);
    }

    function _exec(address to, bytes memory data) internal pure returns (bytes memory) {
        return abi.encodeCall(SessionKeyAccount.execute, (to, 0, data));
    }

    function test_OwnerCanDoAnything() public {
        PackedUserOperation memory op = _op(ownerPk, _exec(address(acct), abi.encodeCall(acct.setSession, (address(1), address(1), bytes4(0), 0))));
        vm.prank(ep);
        assertEq(acct.validateUserOp(op, opHash, 0), 0);
    }

    function test_SessionKeyOnlyAllowedCall() public {
        PackedUserOperation memory ok = _op(keyPk, _exec(address(dex), abi.encodeCall(Dex.swap, (1))));
        vm.prank(ep);
        assertEq(acct.validateUserOp(ok, opHash, 0), uint256(block.timestamp + 1 days) << 160);

        PackedUserOperation memory bad = _op(keyPk, _exec(address(dex), abi.encodeCall(Dex.setFee, (1))));
        vm.prank(ep);
        assertEq(acct.validateUserOp(bad, opHash, 0), 1);
    }

    function test_SessionKeyCannotEscalate() public {
        // 会话密钥想给自己换一个更宽的授权：目标是账户自己，不在白名单里
        PackedUserOperation memory op = _op(keyPk, _exec(address(acct), abi.encodeCall(acct.setSession, (vm.addr(keyPk), address(0xdead), bytes4(0), type(uint48).max))));
        vm.prank(ep);
        assertEq(acct.validateUserOp(op, opHash, 0), 1);
    }
}
`)}<p>已知简化（面试时主动说出来加分）：</p><ul><li>只检查了目标和函数选择器，没有检查参数。真实的 swap 还要限定接收方是账户自己、限定池子和滑点，并加单笔和每日额度（见本页会话密钥那道题）。</li><li>没有 ERC-1271 的 <code>isValidSignature</code>，DApp 登录会失败；也没有批量执行和模块安装。</li><li>所有者是单个 EOA。生产账户会支持多个签名方案（Passkey、多签）和恢复流程。</li><li>签名方式要和所用 EntryPoint 版本一致：v0.8 起 userOpHash 本身是 EIP-712 哈希，常见实现不再加消息前缀。</li></ul>`,
      rubric: ['验证失败返回 1，不 revert；所有者和会话密钥分开处理。', '会话密钥的检查覆盖 execute 选择器、目标、value 为 0、内层函数选择器；不能调用账户自己。', '有效期放进 validUntil 返回，不在验证阶段读 block.timestamp。', '只有 EntryPoint 能调 execute 和 validateUserOp；会话只能由所有者设置。', '能说出缺了哪些检查（参数、额度、ERC-1271），以及不同 EntryPoint 版本的签名差异。'] },
  ],
  proj: {
    best: [
      ['最小 ERC-4337 账户 + 会话密钥（本篇实操题），补上参数检查和每日额度', '你懂验证与执行的分离、ERC-7562 限制和会话密钥的攻击面', ['m08-8', 'm02-4']],
      ['签名型 Paymaster：链下签名服务 + 合约验签 + Gas 上限 + 押金监控', '你能把 Gas 赞助做得不被白嫖', ['m08-8', 'm08-7']],
      ['EIP-7702 委托合约演示：初始化防抢跑、ERC-7201 命名空间存储、撤销后再委托的测试', '你跟得上最新标准，并知道它的坑', ['m08-8', 'm08-12']],
    ],
    resume: '<ul><li>实现兼容 EntryPoint v0.7 的智能账户：所有者签名 + 会话密钥（目标、函数、接收方、每日额度限制），19 个测试覆盖越权和过期场景；在 Base Sepolia 上通过公共 Bundler 发出 UserOperation（数字以你自己的实测为准）。</li><li>实现签名型 Paymaster 与配套签名服务：签名覆盖 callData 与 Gas 字段，按用户限额；压测中拦截 100% 的篡改 callData 请求，押金低于阈值自动告警。</li></ul>',
    avoid: [
      '只用 SDK 创建过账户，却写“精通账户抽象”。面试官会让你现场写 validateUserOp。',
      '不说明 EntryPoint 版本，代码里混用 v0.6 和 v0.7 的结构。',
      '会话密钥只限目标合约和函数，没有参数检查和额度。',
      '把 7702 写成“给 EOA 加上了社交恢复”，没有提私钥仍是最高权限。',
    ]
  },
  mock: { scene: '技术面 · 60 分钟 · 钱包团队（账户合约组）', turns: [
    ['面', '先说说 validateUserOp 里你会做什么。'],
    ['好', '验签：用 userOpHash 恢复签名者，判断是所有者还是某个授权密钥；授权密钥要检查它被允许做的事情；然后把预付款付给 EntryPoint。签名不对返回 1，不 revert；有效期编码到返回值里交给 EntryPoint 判断。', '要点齐全，知道失败要返回值而不是 revert。'],
    ['面', '为什么有效期不直接在函数里判断 block.timestamp？'],
    ['差', '直接判断也可以，只是多花一点 Gas。', '不知道 ERC-7562 禁止验证阶段读时间，这样的账户主流 Bundler 不接受。'],
    ['好', 'Bundler 是先模拟再上链的，验证结果如果依赖时间，模拟和上链时可能不一样，Bundler 会白付 Gas。所以 ERC-7562 禁用了 TIMESTAMP 这类操作码，有效期要通过 validUntil 返回，让 EntryPoint 在链上判断。', '从 Bundler 的风险讲到规则，再讲到写法。'],
    ['面', '我们想做一个会话密钥，只能调 DEX 的 swap。你觉得安全吗？'],
    ['差', '安全，因为目标合约和函数都限死了。', '没有想到参数：接收方、滑点和次数都能被利用。'],
    ['好', '不够。攻击者可以把 swap 的接收方设成自己，或者把最小输出设成 0 再走一个自己控制的池子。我会解析参数，限定接收方是账户自己，限定池子和滑点，再加单笔和每日额度；会话密钥绝不能调用账户自己，value 必须为 0。', '从“函数”深入到“参数”，并给出额度这一层兜底。'],
    ['面', '用户问能不能直接把他现在的 EOA 升级成智能账户，不换地址。'],
    ['好', '可以用 EIP-7702 委托到我们的账户实现。但我会告诉他两点：第一，原来的私钥仍然有最高权限，泄露了无法通过恢复人补救，只能转移资产；第二，初始化要在同一笔交易里完成，或要求带 EOA 的签名，防止别人抢先初始化。', '既给方案又讲清风险。'],
    ['面', '我们的 Paymaster 押金上周被刷掉了不少，你第一步看什么？'],
    ['好', '先按 sender 和目标合约统计这周被赞助的操作，看是不是集中在少数账户、是不是执行阶段大量失败。再看签名是否覆盖了 callData 和 Gas 字段、有没有 Gas 上限。止血可以先收紧链下签名服务的额度和白名单，不必等合约升级。', '先用数据定位，再给出不用改合约的止血办法。'],
  ] },
  ask: [
    '我们的账户实现兼容哪个 EntryPoint 版本？升级 EntryPoint 的计划是什么？——了解技术债。',
    '账户合约和模块由谁审计？有形式化验证吗？——看安全投入。',
    'Bundler 和 Paymaster 是自建还是用第三方？合约组要参与多少？——判断岗位范围。',
    'EIP-7702 在产品里怎么用？用户的 EOA 委托到谁的实现？——看团队对 7702 风险的态度。',
    '团队参与标准讨论吗（EIP、ERC 提案）？——看技术影响力和成长空间。',
  ],
  red: [
    '产品让用户把 EOA 委托给一个未经审计、可随意升级的合约：用户资产的风险极高。',
    '面试中让你克隆仓库在本机运行脚本，或连接钱包签名“验证身份”：常见诈骗手法。',
    'Paymaster 或会话密钥的设计里，链下服务能代替用户签任意操作，团队却说“反正是自己的服务”。',
    '只用加密货币发薪、说不清公司主体。',
  ],
  check: [
    '能画出 UserOperation 从签名到结算的完整时序，说出 EntryPoint 的验证循环和执行循环。',
    '能在 45 分钟内写出本页实操题的账户，并通过 3 个测试。',
    '能解释 ERC-7562 为什么禁止验证阶段读时间，有效期该怎么实现。',
    '能说出 ERC-1271 的魔数、未部署账户和跨账户重放的处理。',
    '能讲清工厂合约 salt 为什么要绑定所有者。',
    '能对比 4337 账户和 7702 委托 EOA，在私钥泄露时各能怎么补救。',
    '能说出 Paymaster 被白嫖的三种方式和对应检查。',
    '能列出会话密钥越权的四种方式。',
    '能区分验证失败（AAxx）和执行失败，并说出各自的排查方法。',
  ],
  sources: [
    ['Trust Wallet：Smart Contract Engineer', 'https://jobs.bnbchain.org/companies/trust-wallet/jobs/70584265-smart-contract-engineer'],
    ['ERC-4337：Account Abstraction Using Alt Mempool', 'https://eips.ethereum.org/EIPS/eip-4337'],
    ['ERC-7562：Account Abstraction Validation Scope Rules', 'https://eips.ethereum.org/EIPS/eip-7562'],
    ['EIP-7702：Set Code for EOAs', 'https://eips.ethereum.org/EIPS/eip-7702'],
    ['ERC-7579：Minimal Modular Smart Accounts', 'https://eips.ethereum.org/EIPS/eip-7579'],
    ['ERC-1271：Standard Signature Validation Method for Contracts', 'https://eips.ethereum.org/EIPS/eip-1271'],
    ['eth-infinitism/account-abstraction v0.9.0 发布说明', 'https://github.com/eth-infinitism/account-abstraction/releases/tag/v0.9.0'],
  ]
});
})();
