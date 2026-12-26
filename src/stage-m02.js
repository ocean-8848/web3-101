/* ---------- M02 智能合约开发 本章总结与阶段测验 ---------- */
(() => {
chapterSummary('m02', {
  core: [
    ['EVM 与 Solidity 基础', [
      ['合约是存在链上的字节码，只在被交易调用时执行。交易是原子的：出错就撤销全部状态修改，但已用的 Gas 照付。', 'm02-1'],
      ['EVM 有四个数据区：栈做计算，内存放临时数据，存储永久保存且最贵，calldata 只读。数组、mapping、struct、string 必须标明 <code>storage</code> / <code>memory</code> / <code>calldata</code>。', ['m02-1', 'm02-2']],
      ['权限判断只用 <code>msg.sender</code>。事件写进日志，便宜且可被链外过滤，但合约自己读不到事件。', 'm02-2'],
      ['<code>require</code> 和自定义错误校验外部输入，<code>assert</code> 只检查内部不变量。0.8 起加减乘自动检查溢出，<code>unchecked</code> 只用在能证明安全的地方。', 'm02-3']
    ]],
    ['工具链与代币标准', [
      ['Foundry 是主力：单元测试、模糊测试、不变量测试和固定区块号的 fork 测试。部署用 keystore，不用明文私钥；主网操作走多签。', 'm02-4'],
      ['ERC-20 的数量都是最小单位整数，<code>decimals</code> 只用于显示。<code>approve</code> 是覆盖不是累加；授权额度就是风险上限；permit 签名的效果等于 approve。', 'm02-5'],
      ['NFT 的图片和属性大多在链外。<code>setApprovalForAll</code> 是 NFT 钓鱼的主要入口，<code>safeTransfer</code> 的回调是重入入口。', 'm02-6']
    ]],
    ['Gas 与存储', [
      ['状态变量按 32 字节槽存放，相邻小变量可以打包。冷读 2,100 Gas、热读 100 Gas，0 → 非 0 写入 20,000 Gas。链上遍历会变长的数组会让函数永久失效，用拉取模式或分页。', 'm02-7']
    ]],
    ['安全、升级与运营', [
      ['防重入 = 检查-生效-交互（CEI）顺序 + <code>nonReentrant</code> 锁，还要防只读重入。精度上先乘后除，舍入方向对协议有利。', 'm02-8'],
      ['估值不能用单笔交易就能推动的即时价格。签名防重放 = EIP-712 域分隔符（chainId、合约地址）+ nonce + deadline。', 'm02-9'],
      ['代理升级：新变量只在末尾追加或用 ERC-7201 命名空间；实现合约调用 <code>_disableInitializers()</code>；升级权限交给多签加时间锁。', ['m02-11', 'm02-9']],
      ['安全是一个生命周期：威胁模型 → 测试 → 审计 → 限额上线 → 监控 → 出事先暂停再调查。多签签名前在独立设备上核对内容，不盲签。', ['m02-10', 'm02-12']]
    ]]
  ],
  mistakes: [
    ['<code>private</code> 变量别人看不到。', '<code>private</code> 只限制其他合约调用。任何人都能用 <code>eth_getStorageAt</code> 读出存储槽里的原始数据。', 'm02-1'],
    ['用 <code>tx.origin</code> 判断调用者更安全。', '<code>tx.origin</code> 是最初签名的人。用户被诱导调用恶意合约时，<code>tx.origin</code> 仍是用户，鉴权被绕过。用 <code>msg.sender</code>。', 'm02-2'],
    ['<code>transfer</code> 只给 2,300 Gas，所以最安全。', '多签和智能合约钱包会收不到钱，Gas 重新定价后还可能失效。用 <code>call</code> + 检查返回值 + 先记账后转账 + 重入锁。', ['m02-3', 'm02-8']],
    ['Solidity 0.8 以后就不会有整数问题了。', '0.8 只检查算术运算（加减乘、乘方等）的溢出。<code>unchecked</code> 块、类型强转截断、除法截断、单位不一致仍然存在。', 'm02-8'],
    ['签名里放了 nonce 就不会被重放。', '还需要 chainId 和 verifyingContract（EIP-712 域分隔符），否则签名可以拿到其他链或同代码的其他部署上用。', 'm02-9'],
    ['撤销授权就能追回被盗的代币。', '撤销只阻止以后的 <code>transferFrom</code>。已经转走的代币追不回来。', 'm02-5'],
    ['测试覆盖率 100%、Slither 没告警、审计通过，就安全了。', '覆盖率只说明每行执行过；静态分析只找已知模式；审计只覆盖一个 commit 和审计员想到的场景。它们降低风险，不消除风险。', ['m02-4', 'm02-10']]
  ],
  pitfalls: [
    { t: '调用拼错的地址，却“成功”了', sym: '交易成功，返回值 ok = true，但目标上什么都没发生。', cause: '对没有代码的地址做底层 <code>call</code>，EVM 直接返回成功。Yul 里的 <code>call</code> 同样如此。', fix: '用 OpenZeppelin 的 <code>Address.functionCall</code>，或先检查 <code>target.code.length &gt; 0</code>。', ref: ['m02-1', 'm02-13'] },
    { t: '接入 USDT 后交易回滚，或金额差了 10<sup>12</sup> 倍', sym: '对主网 USDT 调 <code>transfer</code> 时整笔交易回滚；按 18 位小数计算 USDC 金额，结果差了 10<sup>12</sup> 倍。', cause: '主网 USDT 的 <code>transfer</code> 不返回 bool，按标准接口解码会失败；USDC 和 USDT 是 6 位小数。', fix: '统一用 <code>SafeERC20</code>，读取每个代币的 <code>decimals</code>，用 fork 测试接一遍真实代币。', ref: 'm02-5' },
    { t: '用户存入 100，合约里实际只有 98', sym: '账面余额大于合约真实余额，最后取款的用户取不出来。', cause: '收手续费的代币、rebase 代币到账数量不等于参数里的数量，合约却按参数记账。', fix: '按转账前后的余额差记账，或只支持白名单代币。', ref: 'm02-5' },
    { t: '余额校验突然永久失败', sym: '<code>require(address(this).balance == totalDeposits)</code> 某天开始总是失败，函数永久不可用。', cause: '任何人都能通过 <code>selfdestruct</code> 或把合约设为区块受益人，强行给合约塞 ETH，严格相等再也不成立。', fix: '用内部记账变量，不依赖合约的实际余额，也不写严格相等。', ref: 'm02-8' },
    { t: '人一多，分红函数就再也调不动', sym: '用户少时正常，用户多了以后，遍历所有用户的函数每次都 out of gas。', cause: '在链上循环一个会不断变长的数组，Gas 随人数增长，最终超过区块上限。', fix: '改成用户自己领取的拉取模式，或者分页处理；统计和列表交给链外索引器。', ref: ['m02-2', 'm02-7'] },
    { t: '升级之后，owner 和余额变成了奇怪的值', sym: '新版本上线后，旧变量读出的数据错乱。', cause: '在旧变量中间插入了新变量，或改了变量类型，存储槽整体错位。', fix: '只在末尾追加变量，或使用 ERC-7201 命名空间；在 CI 里自动比对新旧存储布局。', ref: 'm02-11' },
    { t: '实现合约被别人初始化', sym: '攻击者直接调用实现合约的 <code>initialize</code>，拿到了实现合约的管理员权限。', cause: '实现合约的状态只能用 <code>initialize</code> 设置，它自己没有被锁定。', fix: '在实现合约的构造函数里调用 <code>_disableInitializers()</code>；代理本身也要防抢先初始化：部署代理和调用 <code>initialize</code> 放在同一笔交易里完成。', ref: ['m02-11', 'm02-8'] },
    { t: '部署私钥出现在 Git 历史或 CI 日志里', sym: '仓库或日志公开后，部署地址里的资金和合约权限被人拿走。', cause: '把私钥写进 <code>.env</code>，再用 <code>--private-key</code> 明文传参，它会进入 shell 历史、日志，或被误提交。', fix: '用 <code>cast wallet</code> keystore 或硬件钱包；私钥不进 CI；主网的管理操作走多签。', ref: 'm02-4' }
  ],
  cando: [
    '不看资料，讲清一笔合约调用从 calldata 进入、读写存储、出错回滚到收取 Gas 的全过程。',
    '用 Foundry 给一个金库合约写单元测试、模糊测试和不变量测试，并用 keystore 部署到测试网、验证源码。',
    '拿到一份合约代码，按重入、访问控制、精度、外部调用、价格来源五项逐一检查，并写出发现的问题。',
    '说清 UUPS 和 Beacon 各适合什么场景，并能在不破坏存储布局的前提下给合约加一个新变量完成升级。'
  ]
});

stageQuiz('m02', [
  {
    "q": "一个猜数字合约把答案存在 <code>uint256 private answer</code> 里，猜中的人赢走奖池。问题在哪？",
    "o": ['没有问题，private 变量外部读不到，只有合约内部函数能访问', "任何人都能用 <code>eth_getStorageAt</code> 读出存储槽里的答案", "只有合约 owner 能读到答案", '答案在 memory 里，交易结束就消失，之后没人能猜中'],
    "a": 1,
    "why": "private 只限制其他合约调用，不隐藏数据。链上存储对所有人公开，任何人都能直接读存储槽。",
    "ref": "m02-1"
  },
  {
    "q": "金库合约用 <code>payable(to).transfer(amount)</code> 给用户退款。一个用 Safe 多签的用户总是退款失败。原因和推荐改法是？",
    "o": ['Safe 是合约，没有私钥，不能接收 ETH；用户只能换成普通钱包，金库代码不需要修改', "金库余额不足，充值即可", 'transfer 会转发全部 Gas，导致重入，所以被 Safe 拒绝；改用 send 限制 Gas，失败时忽略返回值继续执行', 'transfer 只转 2,300 Gas，合约钱包不够用；改用 call 并检查返回值，先记账后转账，加重入锁'],
    "a": 3,
    "why": "2,300 Gas 的限制让多签和 AA 钱包收不到钱。改用 call 后不再有 Gas 限制，所以必须配合检查-生效-交互顺序和重入锁。",
    "ref": "m02-3"
  },
  {
    "q": "你的协议把用户传入的 amount 直接记成存款。某代币每次转账收 2% 手续费。用户存入 100，会出什么问题？",
    "o": [
      "合约实际只收到 98 却记了 100，账目超发；应按转账前后的余额差记账",
      "没有问题，SafeERC20 会自动补足差额",
      "用户多付了 2，退回差额即可",
      "transferFrom 一定会 revert，所以不用担心"
    ],
    "a": 0,
    "why": "带手续费的代币让“参数金额”和“实际到账”不一致。SafeERC20 只处理返回值问题，不处理手续费，要用余额差记账，或只接受白名单代币。",
    "ref": "m02-5"
  },
  {
    "q": "一笔交易第一次访问某个存储槽，把值从 7 改成 8。按 EIP-2929 规则，这次 SSTORE 约花多少 Gas？",
    "o": [
      "2,900",
      "5,000",
      "20,000",
      "22,100"
    ],
    "a": 1,
    "why": "非 0 改成另一个非 0 是 2,900，冷访问再加 2,100，共 5,000。20,000 是从 0 写成非 0 的价格。",
    "ref": "m02-7"
  },
  {
    "q": "手续费 0.3%，amount = 9,999（最小单位）。<code>fee = amount / 10000 * 30</code> 的结果是？",
    "o": [
      "29",
      "30",
      "29.997",
      "0"
    ],
    "a": 3,
    "why": "整数除法先截断：9,999 / 10,000 = 0，再乘 30 还是 0。先乘后除：9,999 × 30 / 10,000 = 29。Solidity 没有小数，不会得到 29.997。",
    "ref": "m02-8"
  },
  {
    "q": "同一套金库代码在同一条链上部署了 V1 和 V2。提款签名包含 nonce 和 chainId，但域分隔符里没有合约地址。风险是？",
    "o": ['给 V1 的签名可以在 V2 上重放；域分隔符要包含 verifyingContract', '没有风险，chainId 已经防住所有重放，nonce 又保证签名在两份合约里总共只能用一次', "签名会被拿到其他链上重放", '两份合约会共享同一个 nonce 计数器，V1 提款后 V2 的签名全部失效'],
    "a": 0,
    "why": "chainId 只防跨链重放。V2 的 nonce 记录是独立的，同样的签名在 V2 上仍然有效。verifyingContract 把签名绑定到一个具体合约。",
    "ref": "m02-9"
  },
  {
    "q": "审计在 commit A 上完成。上线前团队又改了清算函数，部署的是 commit B。正确的判断是？",
    "o": ['审计报告覆盖 B，因为改动很小，而且用的是同一个代码仓库', '只要 Slither 对 B 没有新告警，B 就等于已审计，可以直接上线', '改动部分没有被审计；审计只对固定 commit 有效，要做修复复审或重新审计', "审计会覆盖项目以后的所有版本"],
    "a": 2,
    "why": "审计只覆盖一个 commit 和当时想到的场景。Slither 只找模式化问题，查不出清算逻辑里的业务错误。",
    "ref": "m02-10"
  },
  {
    "q": "一个合约用 <code>require(tx.origin == owner)</code> 保护提款函数。owner 被诱导调用了一个恶意合约，恶意合约再调用这个提款函数。结果是什么？",
    "o": [
      "提款失败，因为 tx.origin 是恶意合约地址",
      "提款成功，因为 tx.origin 仍是 owner 本人",
      "提款失败，因为跨合约调用不能转账",
      "取决于 Gas 是否足够"
    ],
    "a": 1,
    "why": "tx.origin 是交易最初的签名 EOA，中间经过多少合约都不变，所以钓鱼合约能绕过检查。权限判断应该用 msg.sender（直接调用者）。",
    "ref": "m02-2"
  },
  {
    "q": "你想验证“任何人提款都不能超过自己的存款余额”，并让工具自动尝试大量随机金额。在 Foundry 里最合适的写法是？",
    "o": ['写一个 testFuzz_ 开头、带参数的测试，由 forge test 生成随机输入', '在 Remix 里手动点击 100 次 withdraw，每次换一个金额并记录结果', "用 cast send 在主网上反复调用", '只写一个固定金额的单元测试，断言提款超过余额 1 wei 时会 revert'],
    "a": 0,
    "why": "带参数的测试函数就是模糊测试：Foundry 会为参数生成大量随机值并检查断言。固定金额的单元测试只覆盖一个点；主网调用既花钱又有风险。",
    "ref": "m02-4"
  },
  {
    "q": "某 UUPS 可升级金库 V1 把 <code>address owner</code> 和 <code>bool paused</code> 打包在 Slot 0，<code>uint256 totalAssets</code> 放在 Slot 1。V2 在两者之间插入了新变量 <code>address guardian</code>。升级后会发生什么，现代标准怎么避免？",
    "o": ['Solidity 编译器会自动迁移旧槽位数据，不会出错；只要 V1 和 V2 使用同一个编译器版本，并且都开启优化即可', 'Slot 1 的 totalAssets 会被错读成 guardian；应只在末尾追加变量或用 ERC-7201，并在 CI 比对布局', "只有新用户的余额会出错，老用户不受影响", '把 UUPS 换成 Transparent Proxy 就能随便插变量，因为它把管理员和业务变量分开存放，只有 UUPS 才会错位'],
    "a": 1,
    "why": "EVM 只按槽位编号寻址，不存变量名。无论 UUPS 还是 Transparent Proxy，打乱旧变量顺序都会引发存储槽冲突；ERC-7201 通过命名空间哈希隔离结构体槽位，再配合 CI 存储布局检查才能防住。",
    "ref": "m02-11"
  },
  {
    "q": "多签团队准备执行一次大额资金归集，网页前端显示为普通 USDC 转账，但硬件钱包屏幕上提示这是一笔 <code>operation = 1 (DELEGATECALL)</code> 交易且哈希与独立工具算出的不一致。最正确的操作是？",
    "o": ['网页界面显示正确就可以放心按确认，DELEGATECALL 只是硬件屏显示转账的格式差异', '立刻拒绝签名并停止流程：前端可能已被篡改，要用独立工具核对 calldata 与哈希', '先签完，再通过 Timelock 慢慢取消，反正执行前还有等待期', "让其他签名人先签，自己最后一个签"],
    "a": 1,
    "why": "Bybit 等巨额多签被盗案正是利用篡改前端诱骗签名人盲签 delegatecall。普通资金划转绝不该出现 DELEGATECALL，硬件屏哈希与独立仿真不一致时必须立即中止。",
    "ref": "m02-12"
  },
  {
    "q": "在 Solidity 的 Yul 内联汇编里手写低开销 ERC-20 转账时，为什么必须检查 <code>extcodesize(token) &gt; 0</code> 且不可无上限执行 <code>returndatacopy(0, 0, returndatasize())</code>？",
    "o": ['Solidity 编译器要求所有汇编块都写 extcodesize 检查，并限制 returndatacopy，否则无法编译', '向 EOA 发起 call 也会返回 1（静默成功）；恶意合约可返回超大数据，触发 Return Bomb 耗尽 Gas', "为了把转账改成跨链交易", '因为 EVM 内存 0x40 指针不允许读取，必须先用 extcodesize 解锁；returndatacopy 会清空整个内存'],
    "a": 1,
    "why": "EVM 中对无代码地址 call 会返回成功，必须验证目标有字节码；限制拷贝返回长度（如最多 32 字节）则可防 Return Bomb 攻击。",
    "ref": "m02-13"
  }
]);
})();
