/* ---------- M03 Web3 大前端 本章总结与阶段测验 ---------- */
(() => {
chapterSummary('m03', {
  core: [
    ['技术栈与连接钱包', [
      ['DApp 分五层：UI、钱包连接、链交互、数据索引、可选后端。前端永远不碰私钥：前端构造交易，钱包签名。新项目统一用 viem + wagmi + TanStack Query；只有用到状态、事件或钱包的组件才写 <code>use client</code>。', 'm03-1'],
      ['<code>NEXT_PUBLIC_</code> 开头的环境变量会打进浏览器 JS，人人可见。RPC Key 要设“允许的来源域名”或走后端代理；RPC 要配置 fallback。', 'm03-1'],
      ['EIP-1193 是一个 <code>request</code> 方法加一组事件，最常用的是 <code>accountsChanged</code>、<code>chainChanged</code>、<code>disconnect</code>。错误码 4001 是用户拒绝，4902 是未知链，-32002 是请求已在等待。EIP-6963 解决多个扩展钱包冲突，手机钱包仍靠 WalletConnect。用户随时能切链，每次发交易前都要确认 chainId。', 'm03-2']
    ]],
    ['读链、单位与写链', [
      ['view / pure 函数走 <code>eth_call</code>，不花 Gas。<code>useReadContracts</code> 用 Multicall3 合并请求。刷新靠三件套：staleTime、refetchInterval、交易确认后 invalidate。历史、列表、统计交给索引服务，不从创世区块 <code>getLogs</code>。', 'm03-3'],
      ['金额只用 bigint：输入用 <code>parseUnits</code>，显示用 <code>formatUnits</code>。decimals 从合约读取，以 (chainId, address) 为键缓存。余额和“至少收到”向下截断，支付向上；先乘后除，滑点和费率用基点。', 'm03-4'],
      ['写流程五步：参数校验 → <code>simulateContract</code> → <code>writeContract</code> → 等回执且 status 为 success → invalidate 刷新。txHash 只代表已广播。默认精确授权；Permit 只适用于实现了 EIP-2612 的代币。', 'm03-5']
    ]],
    ['签名、交易体验与安全', [
      ['SIWE 登录：后端发 nonce → 钱包签名 → 后端验签并作废 nonce → httpOnly 会话 Cookie。验签用 <code>publicClient.verifyMessage</code>，它支持 ERC-1271 合约钱包。Permit、Permit2、挂单签名能让他人转走资产，前端要把 spender、amount、deadline 翻译成人话。', 'm03-6'],
      ['每个交易状态都要有文案、按钮状态和出口；一个 Toast 原地更新整笔进度。加速和取消都是同 nonce 替换，用 <code>onReplaced</code> 区分 repriced、cancelled、replaced。Gas 费同时显示预计值和最高值；跨链等长时任务写入 localStorage 和后端，重开页面后恢复追踪。', 'm03-7'],
      ['前端威胁有五个入口：依赖投毒、开发机/CI 入侵、托管文件被替换、DNS 劫持、恶意脚本。防护：精确版本 + lockfile + <code>npm ci</code>、外部脚本加 SRI、严格 CSP、地址硬编码并完整比对、线上产物哈希监控。', 'm03-8']
    ]],
    ['工程化与实战', [
      ['当前状态走 RPC，历史走索引服务，价格和静态配置走 CDN 缓存的 REST，统一由 TanStack Query 缓存。测试分三层：vitest 单元、mock 连接器组件测试、Playwright + anvil 分叉主网 E2E。告警看 revert 率和模拟失败率，不看拒签数。', 'm03-9'],
      ['DEX 兑换前端：前端直连 RPC 报价和兑换，后端只做代币列表、聚合器代理、历史记录。按钮状态由报价、余额、授权三份数据派生。地址只在一个文件里硬编码；提交前重新报价，minOut 按基点算并写进交易。', ['m03-10', 'm03-11']],
      ['移动端原生 App 没有注入的 provider，要跨 App 跳转，切后台会断连。用 Universal Links / App Links 唤起钱包，回到前台主动重连 WalletConnect；密钥存进 Keychain / Secure Enclave 或 StrongBox。', 'm03-12']
    ]]
  ],
  mistakes: [
    ['读合约也要付 Gas。', 'view / pure 函数通过 <code>eth_call</code> 在节点本地执行，不上链，不花 Gas。', 'm03-3'],
    ['WalletConnect 的中继服务器能看到交易内容。', '消息端到端加密，中继只转发密文。但加密不能证明对方网站可信。', 'm03-2'],
    ['模拟成功，上链就一定成功。', '从模拟到打包之间，价格、余额、他人的交易都会改变链上状态，交易仍可能 revert。模拟的价值是在签名前拦住大部分必然失败的交易。', 'm03-5'],
    ['签名不花 Gas，所以签名没有风险。', 'Permit、Permit2、NFT 挂单签名可以被他人提交上链，转走你的资产。钱包里甚至不会出现一笔你发出的交易。', 'm03-6'],
    ['签过的 Permit 可以在钱包里撤销。', '签名无法撤销。EIP-2612 permit 只能等 deadline 过期，或发链上交易消耗掉它的 nonce；单独把授权改为 0 不够，攻击者之后仍能提交这张签名。Permit2 的签名可以通过撤销代币对 Permit2 合约的授权来作废。', 'm03-6'],
    ['SIWE 登录成功，就说明这个用户是管理员。', 'SIWE 只证明对方控制这个地址。权限要另外按地址查询。', 'm03-6'],
    ['合约审计过、用了多签，前端就无所谓。', '前端被篡改后，用户会把钱签给攻击者，合约完全按规则执行。2025 年 Bybit 事件中，所有签名人看到的是同一个被篡改的界面。大额操作要用独立渠道核对原始交易数据。', 'm03-8'],
    ['滑点设大一点，交易更容易成功。', '滑点越大，夹子攻击能拿走的价值越多。默认 0.5%，超过 5% 要强警告。', 'm03-11']
  ],
  pitfalls: [
    { t: '刷新页面，钱包按钮闪一下“未连接”', sym: '每次刷新，按钮先显示“连接钱包”再变成地址；控制台出现 Hydration 警告。', cause: '服务器不知道钱包状态，渲染了“未连接”；浏览器恢复连接后渲染“已连接”，两次结果不一致。reconnecting 阶段也被当成了未连接。', fix: 'wagmi 配置 <code>ssr: true</code> + <code>cookieStorage</code>；把 reconnecting 当加载态显示骨架屏。', ref: ['m03-1', 'm03-2'] },
    { t: '用户点“最大”，交易却余额不足', sym: '界面显示余额 1.24，用户点“最大”后交易失败。', cause: '余额被向上舍入显示，实际只有 1.2345。', fix: '余额和“至少收到”一律向下截断，支付向上；用快照测试锁住舍入方向。', ref: 'm03-4' },
    { t: '同一个 USDC，在某条链上显示错了 10<sup>12</sup> 倍', sym: '一条链上金额正常，换到另一条链，同名代币的余额大得离谱。', cause: '代码把“USDC 是 6 位”写死，而这条链上的桥接版本是 18 位。', fix: '代币配置以 (chainId, address) 为键，decimals 从合约读取后缓存，<code>staleTime: Infinity</code>。', ref: 'm03-4' },
    { t: '页面上线后 RPC 请求量暴涨', sym: '每出一个新区块，RPC 就收到几十个请求，很快被限流或账单超标。', cause: '每个组件都用 <code>useBlockNumber({ watch: true })</code> 驱动刷新，一个新区块让 50 个查询同时失效。', fix: '高频刷新只给价格等关键数据；余额用 staleTime + 交易确认后 invalidate；代币元数据只读一次。', ref: 'm03-3' },
    { t: '切链后，余额先显示另一条链的数值', sym: '从 Base 切到 Arbitrum，余额区域短暂显示 Base 上的数字。', cause: '自定义查询的 queryKey 没有包含 chainId，两条链共用一份缓存。', fix: 'queryKey 包含所有影响结果的变量：chainId、地址、合约、参数；组件测试里切换 mock 账户和链，检查数据刷新。', ref: 'm03-9' },
    { t: '给 USDT 改授权额度时 approve 直接 revert', sym: '用户已有一笔非 0 授权，再次授权新金额时交易失败。', cause: 'USDT 等少数代币要求先把授权改为 0，才能改成新值。', fix: '授权前读取当前 allowance；非 0 时先授权为 0，再授权目标金额；授权确认后重新读取 allowance。', ref: 'm03-5' },
    { t: '合约 revert 了，界面只能显示“未知错误”', sym: '错误提示里拿不到错误名，无法告诉用户是余额不足还是滑点超限。', cause: '前端 ABI 里没有合约的自定义 error 定义，viem 无法解码 revert 数据。', fix: '把 error 定义放进 ABI（<code>as const</code> 或 @wagmi/cli 生成）；用 <code>BaseError.walk</code> 找到 <code>ContractFunctionRevertedError</code>，按 errorName 翻译。', ref: 'm03-5' },
    { t: 'iOS 上签完名切回 DApp，一直转圈', sym: '用户跳到钱包 App 签名，回到 DApp 后收不到签名结果。', cause: 'DApp 切到后台后被 iOS 挂起，WalletConnect 的 WebSocket 断开。', fix: '监听 AppState，回到 active 时立即重连 Relay，拉取离线暂存的响应。', ref: 'm03-12' }
  ],
  cando: [
    '用 Next.js + wagmi 从零搭一个 DApp，接入扩展钱包和 WalletConnect，刷新不闪烁，切链切账户后数据正确。',
    '实现一次 approve + 兑换的完整写流程：模拟、发送、等回执、刷新，并把 4001、revert、自定义错误分别翻译成用户能懂的文案。',
    '实现 SIWE 登录（后端发放并作废 nonce、支持 ERC-1271 验签），并能逐字段读懂一条 EIP-712 签名请求、指出其中的风险。',
    '给一个 DApp 列出前端安全清单（lockfile、SRI、CSP、地址硬编码、产物哈希监控），并搭出单元、组件、anvil E2E 三层测试。'
  ]
});

stageQuiz('m03', [
  { q: '报价 amountOut = 3,000,000,000n（USDC 6 位，即 3,000 USDC），滑点设为 50 基点。minOut 是多少？', o: ['2,850,000,000n', '2,985,000,000n', '2,999,850,000n', '3,015,000,000n'], a: 1, why: 'minOut = amountOut × (10,000 − 50) / 10,000 = 2,985,000,000n，即 2,985 USDC。2,850,000,000n 是按 5% 算的；minOut 是下限，不能比报价高。', ref: 'm03-11' },
  { q: '用户连点三次“连接钱包”，第二次起收到错误码 -32002。前端应该怎么做？', o: ['当作用户拒绝，安静恢复按钮', '改用 wallet_addEthereumChain 添加网络', '弹出红色错误并上报 Sentry', '提示“请打开钱包处理待确认请求”，不再重复发起'], a: 3, why: '-32002 表示已有相同请求在等待。4001 才是用户拒绝；wallet_addEthereumChain 对应的是 4902 未知链。', ref: 'm03-2' },
  { q: '兑换交易的回执 status 为 success，但页面上的余额 1 分钟后还是旧值。最可能缺了哪一步？', o: ['确认后没有 invalidate 余额查询，缓存还没过 staleTime', 'RPC 节点同步太慢，前端无法处理，只能提示用户过几分钟手动刷新', '交易其实失败了，status 为 success 只表示交易已被打包，不代表执行成功', '没有给页面上所有数据都设置按区块刷新'], a: 0, why: '写流程的最后一步是确认后 invalidate 相关查询。每个区块都刷新所有数据，会把 RPC 请求放大几十倍。', ref: 'm03-3' },
  { q: '用户在 WBTC（8 位小数）输入框里输入 0.015。<code>parseUnits</code> 之后的链上整数是？', o: ['15000000000000000n', '15n', '1500000n', '150000n'], a: 2, why: '0.015 × 10⁸ = 1,500,000。15000000000000000n 是按 18 位解析的结果，decimals 必须从合约读取。', ref: 'm03-4' },
  { q: 'simulateContract 成功了，用户签名后交易却在链上 revert。最合理的解释是？', o: ['模拟有 bug，应该关掉模拟', '从模拟到打包之间链上状态变了，例如价格、余额或他人的交易', '钱包签名出错', '拿到 txHash 就说明成功，revert 是浏览器显示错误'], a: 1, why: '模拟只反映当时的状态，打包前状态还会变。模拟仍然有用，它在签名前就能拦住大部分必然失败的交易。', ref: 'm03-5' },
  { q: 'SIWE 登录的实现里，nonce 由前端用 <code>crypto.randomUUID()</code> 生成。风险是？', o: ['没有风险，UUID 足够随机，攻击者猜不到下一个 nonce 就无法重放', 'UUID 带连字符且太长，钱包无法显示完整的 SIWE 消息，用户会拒绝签名', '只影响合约钱包用户', '后端无法判断 nonce 是否用过，旧签名可以被重放登录'], a: 3, why: '问题不在随机性，而在谁发放、谁作废。只有后端发放并记录的 nonce 才能防止重放。', ref: 'm03-6' },
  { q: '一笔交易估算 Gas 150,000，baseFee 20 gwei，小费 1 gwei，maxFee 41 gwei。界面应该怎样显示费用？', o: ['预计约 0.00315 ETH，最高 0.00615 ETH', '只显示最高 0.00615 ETH，用户按最坏情况准备，最安全', '只显示 0.003 ETH，按 baseFee 算，小费忽略不计', '预计约 0.0315 ETH，最高 0.0615 ETH'], a: 0, why: '预计 = 150,000 × (20 + 1) gwei = 0.00315 ETH；最高 = 150,000 × 41 gwei = 0.00615 ETH。只显示最高值会误导用户，所以两者都要显示。', ref: 'm03-7' },
  { q: '一个间接依赖发布了带恶意代码的新补丁版本。你的 CI 第二天构建时自动装上了它。哪组做法最能防止这种“悄悄升级”？', o: ['依赖都用 ^ 版本范围，每次构建自动获得安全补丁，再定期运行 npm audit 检查', '上线前找审计公司审计合约，并公开审计报告', '精确版本 + 提交 lockfile + CI 用 npm ci + 依赖更新走评审', '把前端构建产物部署到 IPFS，用 CID 保证用户拿到的文件没被改过'], a: 2, why: 'lockfile 和 npm ci 让每次构建装的是同一组版本，更新要经过评审。^ 范围正是自动装上新补丁的原因；IPFS 只保证发布后的文件不变，不管构建时装了什么。', ref: 'm03-8' },
  { q: '用户从 Base 切到 Arbitrum 后，余额区域短暂显示了 Base 上的数值。最可能的原因是？', o: ['Arbitrum 的 RPC 节点还没同步，把 Base 上的余额返回给了前端', '余额查询的 queryKey 没有包含 chainId，两条链共用了一份缓存', 'staleTime 设得太短，缓存过期太快，页面只好回退显示上一条链的旧数值', '钱包没有发出 chainChanged 事件'], a: 1, why: 'queryKey 必须包含所有影响结果的变量，包括 chainId 和地址。staleTime 太短只会多发请求，不会显示另一条链的数据。', ref: 'm03-9' },
  { q: 'DEX 前端要调用一个需要 API Key 的聚合器接口。Key 应该放在哪里？', o: ['写进 NEXT_PUBLIC_AGG_KEY 环境变量，前端直接调用；环境变量不进代码仓库，所以不会泄露', '写死在前端代码里，打包时做混淆和压缩，让别人读不出来', '存进用户浏览器的 localStorage', '放在后端的聚合器代理里，前端只调用自己的后端接口'], a: 3, why: '后端只做代币列表、聚合器代理和历史记录，代理的作用之一就是隐藏 API Key。前端代码和 NEXT_PUBLIC_ 变量都会发到用户浏览器，混淆不能保密。', ref: 'm03-10' },
  { q: '开发 iOS / Android 原生 Web3 App 接入外部钱包与本地密钥存储时，以下哪组实践最符合安全与体验规范？', o: ['用自定义 URL Scheme 唤起钱包，断线后等 WalletConnect 在后台自动恢复，并把助记词存在 AsyncStorage，方便 App 重启后直接读写', '用 Universal Links / App Links 唤起钱包，回到前台主动重连 WalletConnect，密钥锁定在 Secure Enclave / StrongBox', '把所有逻辑套进 WebView，密钥存在网页 localStorage，并引导用户在外部网页买 App 内会员以绕过商店抽成', '在手机后台持续跑 PoW 挖矿赚取 Gas'], a: 1, why: 'Universal Links 防 Scheme 劫持，回到前台主动重连解决系统杀后台断连，安全芯片 + ThisDeviceOnly 防密钥外泄，同时规避商店 3.1.1 拒审红线。', ref: 'm03-12' }
]);
})();
