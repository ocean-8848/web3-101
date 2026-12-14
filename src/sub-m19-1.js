/* ---------- M19 智能合约开发 · EVM 合约：M19.1 DeFi 协议合约工程师 ---------- */
(() => {
CUR = 'm19-1';
roleGuide({ id: 'm19-1', uid: 'job-defi-contract', role: 'DeFi 协议合约工程师', nav: 'DeFi 协议合约工程师', title: 'M19.1 DeFi 协议合约工程师：面试指导', desc: 'Solidity 与 EVM 细节、非标准代币、Foundry 不变量测试与 Gas 退化排查、金库舍入、预言机与清算参数、ERC-4626 和质押奖励设计；14 道高频题',
  alias: ['Smart Contract Engineer', 'Senior Smart Contract Engineer', 'Protocol Engineer', 'Solidity Engineer', 'Smart Contract Lead', '智能合约开发工程师', 'Solidity 工程师'],
  week: ['写一个新功能的合约和测试：一条新清算路径、一个新金库策略或一个新交易场所接入。', '跑 fork 测试和不变量测试，对比 Gas 快照有没有退化。', '审同事的合并请求，重点看舍入方向、权限检查和外部调用顺序。', '和审计方开会，逐条回复审计发现；修完补回归测试。', '参加协议设计会，讨论新机制的攻击面、参数和失败模式。'],
  not: '不做独立审计和漏洞赏金，那是 <a href="#m21-1">M21.1 智能合约审计师（安全研究员）</a>；不写前端和数据接口，那是 <a href="#m20-1">M20.1 Web3 前端开发工程师（DApp 方向）</a> 和 <a href="#m18-6">M18.6 DeFi 协议后端工程师（数据 API）</a>；稳定币和代币化资产的发行合约见 <a href="#m19-2">M19.2 稳定币与 RWA 合约工程师</a>；小团队里合约和链下服务一起管的见 <a href="#m19-4">M19.4 区块链开发工程师（合约 + 链下服务）</a>；Solana 程序见 <a href="#m19-5">M19.5</a>。“Protocol Engineer”这个标题要看公司：Morpho 的协议工程师从研究和机制设计做起，仍写 Solidity，属于本篇；OP Labs、Offchain Labs 的协议工程师写 Go 和 Rust 节点，属于 <a href="#m23-2">M23.2 执行层 / EVM 客户端工程师</a>。',
  duties: [
    ['Uniswap Labs：设计并实现下一代 Uniswap 协议和外围机制；要求 4 年以上生产级 Solidity 经验，有主网部署复杂合约系统的经历', '写 Hook、路由和外围合约；把定点数学和 tick 计算写进合约，每个公式配模糊测试', '读一段池子或 Hook 代码，说执行结果和 Gas；追问你在主网部署过什么、上线后出过什么问题', '一个带模糊测试的 AMM 或 V4 Hook 作品（<a href="#m10-3">M10.3</a>、<a href="#m05-2">M05.2</a>）'],
    ['Morpho：研究并设计借贷、清算和预言机接入机制，写原型和生产 Solidity，带合约走完审计；要求 2 年以上管理大额 TVL 的合约经验', '先写机制设计文档：利率、清算激励、坏账处理，列出攻击向量和边界情况；评审通过后再写代码', '白板设计一个借贷市场的清算；追问预言机失效、坏账怎么分摊', '一份借贷或金库设计文档，含威胁模型和不变量（<a href="#m05-3">M05.3</a>、<a href="#m16-2">M16.2</a>）'],
    ['0x：维护 Settler 结算合约，接入新交易场所，上新链，不牺牲安全、Gas 和合约大小；代码评审是这个岗的核心工作', '接一个新 DEX 的兑换路径；把同一套合约部署到多条 EVM 链；盯住字节码不超过 24KB 上限', '问定点数、舍入和精度损失；给一段代码让你做 Gas 优化，并说出安全代价', '一份 <code>forge snapshot</code> 优化前后对比和等价性模糊测试（<a href="#m02-7">M02.7</a>、<a href="#m02-13">M02.13</a>）'],
    ['Aave Labs、Crypto.com：响应安全漏洞，模拟攻击场景并评估应对；配合第三方审计并跟进审计发现；排查已上线合约的问题', '收到漏洞报告后在 fork 上复现，判断要不要暂停；把审计问题逐条修复，每条加一个回归测试', '问“审计报告来了 12 个问题，你怎么排序、怎么回复”；问出事后第一小时做什么', '一个按审计问题修复的 PR 记录；一次战时室演练记录（<a href="#m02-12">M02.12</a>、<a href="#m16-4">M16.4</a>）'],
  ],
  lv: ['Solidity 与 EVM 基础、Foundry 四类测试、能讲清 Uniswap 或 Aave 的一个核心合约；国内团队（CIAN、SynFutures）的 JD 多写 3 年以上 Solidity 经验。', '多考机制设计和取舍、主网事故经历、主导审计流程、带人评审。Uniswap 要 4 年以上；Morpho 要 5 年以上软件经验加 2 年以上大额 TVL 合约经验；0x 明说 ERC-20 部署和 Uniswap V3 分叉不算数。'],
  rounds: [
    ['招聘方 / 猎头初筛', '电话或视频 20–45 分钟', '写过哪些上线合约、管理多大 TVL、远程时区、英语', '说不出自己合约的主网地址或 TVL 量级；只做过教程级合约'],
    ['用人经理初聊', '视频 30–45 分钟', '最得意的一个协议项目：架构、你负责哪部分、测试怎么做、审计发现了什么', '只讲功能不讲取舍；说不清项目里谁负责安全'],
    ['技术面：Solidity 现场编码或读代码', '共享编辑器或 Foundry 60 分钟', '手写一个小合约或测试；读一段带问题的合约说出 bug 和修法；EVM 和 Gas 细节追问', '写出 CEI 顺序错误、舍入方向错误；测试只测正常路径'],
    ['take-home + 讲解', '2–4 小时的小协议，或给几天时间；之后讲解 45–60 分钟', '实现金库、质押、拍卖或锁仓并附测试；讲解时被追问边界、攻击和不变量', '没有不变量测试；README 不写假设和已知风险；说不出为什么这样设计'],
    ['协议设计 / 深挖', '60–90 分钟', '白板设计金库、借贷清算或奖励分发；预言机失效、坏账、暂停策略；一次线上事故复盘', '设计里没有权限、暂停、上限和监控；不提失败时怎么办'],
    ['价值观 / 创始人面', '30–45 分钟', '为什么做这个协议、远程协作方式、对安全和速度的取舍', '把“快速上线”说得比安全更重要；对协议本身一无所知'],
  ],
  roundsNote: '<p>Kiln 在公开职位里写明的流程是：招聘方面试 45 分钟 → 经理 30 分钟 → 技术面 60 分钟 → 价值观 45 分钟 → 创始人 30 分钟。国内和亚洲团队的帖子常写成“简历筛选 → 线上测试 → 2–3 轮线上面试”。take-home 是 DeFi 合约岗最常见的刷人环节，面试官看重测试和 README 胜过功能多少。各公司的具体题目没有可靠公开来源，下面写的是职位要求和公开面经里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', 'EVM 与 Solidity 基础：数据位置、调用语义、整数与精度、瞬态存储；每个点写一个小测试验证', ['m02-1', 'm02-2', 'm02-3', 'm02-8']],
      ['第 3–4 天', '代币与 AMM：SafeERC20、非标准代币；手算恒定乘积兑换，读 Uniswap V2 的 swap', ['m02-5', 'm05-2']],
      ['第 5–7 天', 'Foundry 全套：单元、模糊、不变量、fork；Gas 快照进 CI；完成本页实操题 1 和 2', ['m02-4', 'm02-7', 'm05-9']],
      ['第 8–10 天', '金库与借贷：ERC-4626 的四个舍入方向、通胀攻击；清算激励、预言机检查、L2 排序器检查', ['m05-5', 'm05-3', 'm04-11']],
      ['第 11–12 天', '设计题：ERC-4626 收益金库和质押奖励，各写一页威胁模型、权限和暂停设计', ['m16-2', 'm16-4']],
      ['第 13–14 天', '准备项目深挖的讲法（地址、TVL、改动和原因），按本页 14 题和模拟面试自问自答', ['m16-5', 'm02-12']],
    ],
    w4: [
      ['第 1 周', 'Solidity 与 EVM 深入：存储布局、调用、Gas、汇编入门；代币标准与非标准代币', ['m02-1', 'm02-2', 'm02-3', 'm02-5', 'm02-7', 'm02-13']],
      ['第 2 周', '测试与安全：Foundry 四类测试，常见漏洞的防御写法；完成质押合约 + 不变量测试', ['m02-4', 'm02-8', 'm02-9', 'm05-9']],
      ['第 3 周', 'DeFi 机制：AMM、借贷与清算、金库、预言机；读一遍 Uniswap 或 Aave 的核心合约', ['m05-2', 'm05-3', 'm05-5', 'm04-11', 'm10-3']],
      ['第 4 周（前半）', '毕业项目：金库的合约、升级、部署脚本、上线清单与应急预案', ['m16-2', 'm16-3', 'm16-4', 'm02-11']],
      ['第 4 周（后半）', '整理作品 README（假设、不变量、已知风险），按本页 14 题和模拟面试各过两遍', ['m16-5', 'm02-12']],
    ]
  },
  list: [
    { sub: 'Solidity 与 EVM', q: 'storage、memory、calldata 有什么区别？在函数里修改一个 memory 结构体，链上状态会变吗？', lv: '初', type: '八股',
      pts: ['storage：合约的永久状态，按 32 字节槽存放，读写最贵。', 'memory：函数执行期间的临时区域，调用结束就丢弃；修改 memory 副本不会写回状态。', 'calldata：外部调用传入的只读数据，external 函数的数组、字符串参数用 calldata 最省 Gas，因为不用拷贝。', '引用类型（数组、struct、mapping、string）必须标数据位置。<code>Item storage it = items[i]</code> 是指针，改它就改状态；<code>Item memory it = items[i]</code> 是拷贝。'],
      fu: ['private 状态变量别人能读到吗？（能，用 <code>eth_getStorageAt</code> 直接读槽。）', '为什么 mapping 不能遍历、也取不到长度？'],
      trap: '以为修改 memory 变量会自动保存到链上，或者以为 private 变量是保密的。', ref: ['m02-2', 'm02-1'] },
    { sub: 'Solidity 与 EVM', q: 'Solidity 0.8 已经自动检查溢出，还会有哪些整数和精度问题？', lv: '初', type: '八股',
      pts: ['<code>unchecked</code> 块里加减乘照样回绕；内联汇编里的 add、sub、mul 也不检查。', '类型强转会截断：<code>uint128(x)</code> 在 x 太大时直接丢高位，要用 SafeCast。', '除法向下取整：先除后乘会丢精度。要先乘后除，大数相乘用 mulDiv 防中间溢出。', '舍入方向要对协议有利：存入时少给份额，取出时多收份额；不同代币的 decimals 要先统一。', '算一算（示例）：手续费 0.3%，amount = 9,999。写成 <code>amount / 10000 * 30</code> 得 0；写成 <code>amount * 30 / 10000</code> 得 29。'],
      fu: ['mulDiv 是怎样避免 a × b 的中间结果溢出的？', '两个 decimals 不同的代币（6 位和 18 位）相乘相除时，先统一精度还是先算？'],
      trap: '回答“0.8 以后就没有整数问题了”。0.8 只管加减乘溢出，截断、除法和单位错误都还在。', ref: ['m02-8', 'm02-3'] },
    { sub: 'Solidity 与 EVM', q: 'EIP-1153 瞬态存储（transient storage）是什么？适合用在哪里？Uniswap V4 怎么用它？有什么坑？', lv: '高', type: '八股',
      pts: ['<code>TSTORE</code> / <code>TLOAD</code> 是 2024 年 3 月 Cancun 升级加入的操作码，各约 100 Gas；数据只在当前交易内有效，交易结束自动清零，不写入状态。', '典型用途：重入锁（不用为了退款来回写 SSTORE）、同一笔交易里的临时记账、回调之间传值。Solidity 0.8.24 起可在汇编里用，0.8.28 起支持 <code>transient</code> 值类型状态变量。', 'Uniswap V4 的闪电记账（flash accounting）：<code>unlock</code> 后，各次 swap、加减流动性只在瞬态存储里记每种代币的欠款差额（delta），回调结束时要求所有差额归零，最后才真正结算转账。', '坑一：它的作用域是整笔交易，不是一次调用。同一交易里第二次调用会看到上一次留下的值，用完必须手动清零，否则 multicall、批量交易里会出错。', '坑二：部署到不支持 Cancun 的链会失败；代理合约里瞬态存储同样属于代理的上下文（delegatecall 下读写的是代理的瞬态存储）。'],
      fu: ['为什么用瞬态存储做重入锁比 SSTORE 版本便宜？便宜多少量级？', '如果一个函数用瞬态变量记“本交易已领取”，攻击者在同一笔交易里调用两次会怎样？'],
      trap: '把瞬态存储当成“函数内的临时变量”，不清零；或者以为它能跨交易保存数据。', ref: ['m02-7', 'm10-3'] },
    /* ---------- 代币与签名 ---------- */
    { sub: '代币与 AMM', q: '恒定乘积池里有 100 ETH 和 300,000 USDC，手续费 0.3%。用 1 ETH 能换出多少 USDC？写出 Uniswap V2 的 getAmountOut，并说说价格影响和滑点保护。', lv: '初', type: '手写代码',
      pts: ['公式：扣费后的输入 x′ = 1 × 0.997 = 0.997；输出 = 300,000 × 0.997 ÷ (100 + 0.997) ≈ 2,961.47 USDC。', '合约写法（整数）：<code>amountInWithFee = amountIn * 997; amountOut = amountInWithFee * reserveOut / (reserveIn * 1000 + amountInWithFee);</code> 先乘后除，结果向下取整，对池子有利。', '价格影响：池子现价 3,000，实际成交均价约 2,961.47，比现价低约 1.28%，其中 0.3% 是手续费，其余是交易量相对储备造成的价格移动。不收手续费时输出是 300,000 ÷ 101 ≈ 2,970.30。', '滑点保护：调用方传 <code>amountOutMin</code> 和 <code>deadline</code>，合约检查输出不低于下限；下限要在链下按报价算好，链上用即时储备算下限没有意义（攻击者先移动价格，下限跟着变）。', '兑换后 k 只能变大不能变小：V2 的检查是扣费后余额乘积不小于原来的 k。'],
      fu: ['输入 10 ETH 时价格影响大约多少？为什么不是 10 倍？', '为什么 amountOutMin 不能在合约里用当前储备现算？'],
      trap: '用现价直接乘（1 × 3,000），忘了手续费和储备变化；或者把滑点下限写在合约里按即时价格计算，等于没有保护。', ref: ['m05-2', 'm10-2'] },
    { sub: '代币与 AMM', q: '协议要支持“任意 ERC-20”存入，需要防哪些非标准行为？', lv: '中', type: '八股',
      pts: ['不返回 bool：主网 USDT 的 transfer 没有返回值，直接按接口调用会 revert。用 SafeERC20。', '转账扣手续费：到账少于 amount。按“转账前后余额差”记账，不按入参记账。', 'rebase 代币（如 stETH）：余额会自己变，不能当固定数值存。优先只收 wstETH 这类汇率型代币。', '带回调的代币（如 ERC-777 的 tokensReceived 钩子）会交出控制权，是重入入口；2020 年 4 月 Lendf.Me 因此损失约 2,500 万美元。', '黑名单和暂停：USDC 等可以冻结地址，转账会失败；decimals 不一定是 18。生产上通常用代币白名单。'],
      fu: ['为什么改主网 USDT 的授权额度要先设为 0？OpenZeppelin 的 forceApprove 解决了什么？'],
      trap: '按用户传入的 amount 直接记账。遇到扣手续费的代币，账面会比实际持有多，最后一个取款人取不出钱。', ref: ['m02-5', 'm05-4', 'm05-1'] },
    { sub: '测试与 Gas', q: '为一个 ETH 金库写不变量测试：Handler、幽灵变量和不变量怎么组织？', lv: '中', type: '手写代码',
      pts: ['Handler 合约封装随机动作（deposit、withdraw），用 <code>bound</code> 把金额限制在合理范围，并在多个固定 actor 之间切换调用者。', '幽灵变量（ghost）在测试侧记账：每次成功存入加到 ghostDeposited，成功取出加到 ghostWithdrawn。', 'setUp 里 <code>targetContract(address(handler))</code>，只让模糊器随机调用 Handler，而不是直接调被测合约。', '不变量一：合约 ETH 余额 ≥ 所有 actor 的 balanceOf 之和（偿付能力）。不变量二：合约余额 == ghostDeposited − ghostWithdrawn（记账对得上）。', '<code>fail_on_revert</code> 先关；Handler 把无效输入过滤干净后再考虑打开。'],
      fu: ['不变量测试和模糊测试的区别是什么？', '调大 depth 和 runs 分别影响什么？'],
      trap: '直接把被测合约设为目标，结果大部分随机调用都 revert，测试看似通过，实际几乎没覆盖有效路径。', ref: ['m02-4', 'm16-3'] },
    { sub: '测试与 Gas', q: '说出几个关键操作的 Gas 成本，并解释存储槽打包和“缓存存储变量”为什么省 Gas。', lv: '中', type: '八股',
      pts: ['EIP-2929：冷 SLOAD 2,100，热 SLOAD 100。SSTORE 从 0 改成非 0 是 20,000，非 0 改非 0 是 2,900，冷访问再加 2,100。', 'EIP-3529：清零存储退款 4,800，退款总额不超过 gasUsed 的 1/5。', '打包：状态变量按声明顺序放进 32 字节槽，相邻的小类型可以共用一个槽；constant 和 immutable 不占槽。', '算一算（示例）：循环 100 次读同一个状态变量，约 2,100 + 99 × 100 = 12,000 Gas；先读到局部变量再循环，约 2,100 + 100 × 3 ≈ 2,400 Gas。', '先用 <code>forge test --gas-report</code> 和 <code>forge snapshot</code> 找热点，再优化。'],
      fu: ['单独一个 uint8 局部变量比 uint256 省 Gas 吗？', 'EIP-1153 瞬态存储适合用在哪里？（重入锁、同一笔交易内的临时记账。）'],
      trap: '说“uint8 一定比 uint256 省 Gas”。EVM 按 32 字节处理，单独的小类型还要额外掩码，只有在存储中打包时才省。', ref: ['m02-7', 'm02-13'] },
    { sub: '测试与 Gas', q: '一次重构后，CI 报警：<code>deposit</code> 的 Gas 从约 8 万涨到约 20 万，功能测试全过。你怎么定位、怎么防止再发生？', lv: '中', type: '场景排障',
      pts: ['先确认测量：<code>forge snapshot --diff</code> 看是哪几个测试变了；<code>forge test --gas-report</code> 看是 deposit 本身变贵还是它调用的外部合约变贵；确认编译器版本、optimizer runs、<code>via_ir</code> 设置没变。', '用 <code>forge test --mt 某测试 -vvvv</code> 看 trace，对比两个版本每次外部调用和 SLOAD / SSTORE 的次数。', '常见根因：把 <code>Struct storage s</code> 改成了 <code>Struct memory s</code>，一次拷贝读出整个结构体的所有槽；在循环里反复读状态变量；新增状态变量插在中间，破坏了原来的槽打包；多了一次对冷地址的外部调用（2,600 起）。', '另一类根因是“0 → 非 0”的写入：新增了一个每次都从 0 写成非 0 的存储（20,000），比如每个用户第一次触发的记账字段。', '防复发：把 <code>.gas-snapshot</code> 提交进仓库，CI 跑 <code>forge snapshot --check</code>（可设容差），超出就失败；关键函数在 PR 描述里写 Gas 变化。'],
      fu: ['optimizer runs 调大一定更省 Gas 吗？（runs 越大越偏向优化运行时 Gas，部署字节码可能更大。）', '只读函数的 Gas 涨了重要吗？'],
      trap: '功能测试都过就忽略 Gas 变化，或者直接把 optimizer runs 调大“碰运气”，不找具体是哪次存储访问变多了。', ref: ['m02-7', 'm02-4'] },
    /* ---------- 可升级架构 ---------- */
    { sub: '金库与借贷', q: '金库的 deposit、mint、withdraw、redeem 四个函数里，每一次除法该向上还是向下取整？取反了会被怎样利用？', lv: '中', type: '八股',
      pts: ['总原则：取整永远对金库（也就是已有份额持有人）有利，用户吃掉误差。', 'deposit(资产 → 份额)：给出的份额向下取整；mint(份额 → 资产)：用户要付的资产向上取整。', 'withdraw(资产 → 份额)：要烧掉的份额向上取整；redeem(份额 → 资产)：给出的资产向下取整。EIP-4626 规范对这四个方向有明确要求，preview 函数要和实际执行一致。', '取反的例子（示例）：每份额值 1,000 个最小单位的资产。withdraw(999) 时如果份额向下取整，999 ÷ 1,000 = 0，烧 0 份额却拿走 999 单位；循环调用就能把金库掏空。正确做法向上取整，烧 1 份额。', '相关攻击：首个存款人通过直接转账抬高份额价格，让后来者的份额被取整成 0（通胀攻击）。防法是虚拟份额 / 偏移量（OpenZeppelin 的 decimals offset）加部署时的种子存款。'],
      fu: ['为什么 previewDeposit 和 previewMint 的舍入方向不同？', '用 mulDiv 时怎么指定向上取整？'],
      trap: '四个函数统一用 mulDiv 向下取整。其中 mint 和 withdraw 两个必须向上取整，否则用户每次都占金库一点便宜，小额循环就能放大。', ref: ['m05-5', 'm16-2'] },
    { sub: '金库与借贷', q: '借贷协议要接入 Chainlink 价格做抵押估值。读价格时合约里必须做哪些检查？部署在 L2 上还要多做什么？', lv: '中', type: '八股',
      pts: ['用 <code>latestRoundData()</code>，检查 <code>answer &gt; 0</code>，并检查 <code>updatedAt</code> 距今不超过该喂价的心跳（heartbeat）加一点余量；每个喂价的心跳不同，要按喂价配置，不能全局写死。', '精度：用喂价自己的 <code>decimals()</code> 换算（很多 USD 喂价是 8 位），再和代币的 decimals 统一，乘除顺序用 mulDiv 防溢出和截断。', 'L2：Arbitrum、Optimism、Base 等要先查 Sequencer Uptime Feed。排序器宕机时价格可能不更新、用户无法补仓；恢复后要等一段宽限期再允许清算。', '失败策略：价格无效时，借款和提取抵押品要暂停，还款和补仓要放行；可配置备用预言机，但切换规则要提前写死在合约里。', '不要用 DEX 池子的即时价格做估值，它可以在一笔交易内被闪电贷操纵；TWAP 也要评估操纵成本和延迟。'],
      fu: ['价格过期时，清算应该停还是继续？两种选择各有什么风险？'],
      trap: '只调用 <code>latestAnswer()</code> 或只读 answer，不检查更新时间；或把所有喂价都当成 18 位精度。', ref: ['m04-11', 'm05-3'] },
    { sub: '金库与借贷', q: '借贷协议里，清算奖励设太高和太低各会出什么问题？如果预言机停更 2 小时，你的合约会怎样？', lv: '高', type: '系统设计',
      pts: ['太低：清算人的收益覆盖不了 Gas、兑换滑点和价格风险，行情剧烈时没人清算，抵押不足的仓位变成坏账，最后由存款人或保险金承担。', '太高：被清算的借款人损失过大；更危险的是在抵押率接近 100% 时，清算会让仓位越清越差。算一算（示例）：抵押 105、债务 100，奖励 10%，清算人还 50 债拿走 55 抵押，剩下抵押 50、债务 50，抵押率从 1.05 降到 1.00。', '所以奖励要和清算阈值一起定：阈值和 100% 之间要留出足够空间容纳奖励；单次可清算比例（close factor，如 Aave V3 默认 50%）防止一次清光；也有协议用随健康度上升的荷兰拍式奖励。', '预言机停更：如果合约只读 answer 不查 updatedAt，会按 2 小时前的价格放贷和清算。价格已经下跌时，该清算的仓位清不掉、用户还能按高估的抵押借出更多；这是攻击者的窗口。', '加了过期检查后要想清楚“检查失败时哪些操作停”：借款、提取抵押品停；还款、补充抵押品放行；清算停下会积累坏账风险，所以要提前定好备用价格源和切换规则，恢复后给借款人一段补仓宽限期再开清算。'],
      fu: ['清算奖励由谁出？如果抵押品本身已经不够付奖励怎么办？', '备用预言机和主预言机价格差 5%，以谁为准？'],
      trap: '只说“奖励高一点清算人更积极”，不知道奖励过高会让临界仓位越清越不健康；预言机部分只说“加个时间检查”，不说检查失败后哪些操作停、哪些放行。', ref: ['m05-3', 'm04-11', 'm02-9'] },
    { sub: '协议设计', q: '设计一个 ERC-4626 收益金库：用户存 USDC，策略去生息，团队收业绩费。', lv: '高', type: '系统设计',
      pts: ['架构：前端、API 与索引器、keeper 与监控、金库、策略、治理权限六层；只有金库和策略托管资金。份额价格 = totalAssets ÷ totalSupply，不引入预言机。', '记账与一致性：虚拟份额 offset 加部署时的种子存款防通胀攻击；业绩费以给国库铸份额的方式收取，不转 USDC；所有取整对金库有利。', '权限：守护者能暂停新存款和策略操作，保留取出；改费率、上限、策略走多签加时间锁；keeper 只有 harvest 和 rebalance，不能转出资金。', '故障处理：harvest 发现亏损超限时“记录亏损并暂停”，然后正常返回，不能 revert（revert 会撤销 pause）；上线初期设存款上限。', '监控：份额价格单次下跌超过阈值告警、harvest 亏损、暂停与权限事件、时间锁排队事件、keeper 健康。测试按威胁模型编号写单元、模糊和不变量测试。'],
      fu: ['为什么不把预言机价格写进 totalAssets？', '前端显示的份额价格从 API 读，还是从合约读？'],
      trap: '亏损分支写成 <code>revert LossTooHigh()</code>。交易回滚会把同一笔交易里的暂停一起撤销，熔断失效。', ref: ['m16-2', 'm16-3', 'm16-4', 'm05-5'] },
    { sub: '协议设计', q: '设计一个质押挖矿合约：用户质押代币，按时间和份额线性获得奖励，Gas 要是常数级。', lv: '高', type: '系统设计',
      pts: ['核心是累加器：rewardPerToken = 已存值 + (min(now, periodFinish) − lastUpdateTime) × rewardRate × 1e18 ÷ totalSupply；用户应得 = 余额 × (rewardPerToken − 个人快照) ÷ 1e18 + 已结算未领取。', '一致性：updateReward 修饰器必须覆盖所有改变份额和领奖的函数（stake、withdraw、getReward、notifyRewardAmount），漏一个就算错账。', 'notifyRewardAmount：先转入奖励再通知；校验余额能覆盖整个周期的发放（还要扣掉已欠用户未领的部分）；周期未结束时把剩余奖励滚入新周期。', '安全：SafeERC20、nonReentrant、CEI；暂停只停质押和领奖，不冻本金；奖励代币和质押代币最好不同，救援函数禁止取走这两种代币。', '监控与测试：奖励池余额是否覆盖欠款、暂停与权限事件；不变量“已发奖励 ≤ 已注入奖励”。算一算（示例）：rewardRate = 1 个/秒，totalSupply = 1,000，过 100 秒累加器加 0.1；质押 100 的用户得 10 个。'],
      fu: ['totalSupply 为 0 的那段时间，奖励去哪了？', '为什么要先转币再调用 notifyRewardAmount？'],
      trap: '在发奖时遍历所有质押者给每人加奖励。人数一多就超出区块 Gas 上限，函数永久失效。', ref: 'm05-9' },
    { sub: '项目深挖', q: '你写的哪个合约上过主网？管多少资金？上线后改过什么，为什么改？', lv: '中', type: '八股',
      pts: ['先给能核实的事实：链、合约地址（或审计报告链接）、上线时间、TVL 或交易量的量级、你负责的合约和你没负责的部分。', '讲上线后的改动时分清三类：调参数（费率、上限、预言机地址，走多签或时间锁）、升级实现（代理升级，要讲存储布局和审计）、部署新版本并迁移用户。说清你选哪种、为什么。', '讲原因：审计复查、线上事故或险情、Gas 太高、产品需求。有事故就按时间线讲：怎么发现、第一小时做了什么、损失多少、事后加了什么测试和监控。', '讲证据：改动前后的 Gas 快照、新加的不变量、回归测试。面试官会挑一个细节追问到代码层面。', '没有主网经历时不要硬编：讲测试网部署、审计竞赛的有效提交、主网 fork 上的升级演练，并直接说明哪些是演练。'],
      fu: ['如果重来一次，这个问题你会在上线前用什么方法发现？', '这次改动谁审批的？用户提前多久知道？'],
      trap: '把团队的项目说成自己写的，或者说不出地址和数字。面试官会当场在区块浏览器上查。', ref: ['m16-4', 'm16-5'] },
  ],
  hands: [
    { t: '手写：带权限、可暂停的质押奖励合约 + 单元测试', time: '45 分钟',
      prompt: '<p>实现一个质押奖励合约：用户质押 A 代币，按时间和份额线性获得 B 代币奖励，每期 7 天。要求：</p><ul><li><code>stake</code>、<code>withdraw</code>、<code>getReward</code>、<code>notifyRewardAmount</code>，每个操作 Gas 是常数级，不遍历用户。</li><li>owner 注入奖励；guardian 可以暂停。暂停只停质押和领奖，不能冻结本金。</li><li>兼容不返回 bool 的代币；按实际到账数量记账。</li><li><code>notifyRewardAmount</code> 必须保证合约里的奖励代币够付：既要覆盖新一期的发放，也不能挪用用户已经产生、还没领走的奖励。</li><li>写 3 个 Foundry 测试：按份额和时间分配正确；奖励没转够时拒绝开期；暂停后仍能取回本金。</li></ul><p>面试时常不允许查 OpenZeppelin，所以下面的参考解不依赖外部库。这段代码已在 Foundry 1.5 下编译并通过测试。</p>',
      ans: () => `<p>思路：用累加器 <code>rewardPerToken</code> 代替遍历用户。每次份额变化前先结算（<code>updateReward</code>），把“从上次更新到现在”的奖励按当前总份额摊进累加器，再给当前用户结清。另外记两笔总账：<code>totalAccrued</code> 是已经产生的奖励，<code>totalPaid</code> 是已经领走的奖励，两者之差就是欠用户的钱，开新一期时不能动它。</p>${code('solidity', `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract StakingRewards {
    IERC20 public immutable stakingToken;
    IERC20 public immutable rewardsToken;
    uint256 public constant DURATION = 7 days;

    address public owner;
    address public guardian;
    bool public paused;

    uint256 public periodFinish;
    uint256 public rewardRate;           // 每秒发放的奖励（最小单位）
    uint256 public lastUpdateTime;
    uint256 public rewardPerTokenStored; // 放大 1e18
    uint256 public totalSupply;
    uint256 public totalAccrued;         // 已产生的奖励总额（含未领取）
    uint256 public totalPaid;            // 已领走的奖励总额
    uint256 private locked = 1;

    mapping(address => uint256) public balanceOf;
    mapping(address => uint256) public userRewardPerTokenPaid;
    mapping(address => uint256) public rewards;

    error NotOwner();
    error NotGuardian();
    error IsPaused();
    error ZeroAmount();
    error Reentrant();
    error SameToken();
    error RewardTooHigh();
    error TransferFailed();

    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardPaid(address indexed user, uint256 reward);
    event RewardAdded(uint256 reward, uint256 rate, uint256 periodFinish);
    event PausedSet(bool paused);

    constructor(IERC20 _staking, IERC20 _rewards, address _owner, address _guardian) {
        if (address(_staking) == address(_rewards)) revert SameToken();
        stakingToken = _staking;
        rewardsToken = _rewards;
        owner = _owner;
        guardian = _guardian;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier nonReentrant() {
        if (locked != 1) revert Reentrant();
        locked = 2;
        _;
        locked = 1;
    }

    modifier whenNotPaused() {
        if (paused) revert IsPaused();
        _;
    }

    // 所有改变份额、领奖、改奖励速率的函数都必须先结算
    modifier updateReward(address account) {
        uint256 applicable = lastTimeRewardApplicable();
        if (totalSupply > 0) totalAccrued += (applicable - lastUpdateTime) * rewardRate;
        rewardPerTokenStored = rewardPerToken();
        lastUpdateTime = applicable;
        if (account != address(0)) {
            rewards[account] = earned(account);
            userRewardPerTokenPaid[account] = rewardPerTokenStored;
        }
        _;
    }

    function lastTimeRewardApplicable() public view returns (uint256) {
        return block.timestamp < periodFinish ? block.timestamp : periodFinish;
    }

    function rewardPerToken() public view returns (uint256) {
        if (totalSupply == 0) return rewardPerTokenStored;
        return rewardPerTokenStored + (lastTimeRewardApplicable() - lastUpdateTime) * rewardRate * 1e18 / totalSupply;
    }

    function earned(address account) public view returns (uint256) {
        return balanceOf[account] * (rewardPerToken() - userRewardPerTokenPaid[account]) / 1e18 + rewards[account];
    }

    function stake(uint256 amount) external nonReentrant whenNotPaused updateReward(msg.sender) {
        if (amount == 0) revert ZeroAmount();
        uint256 before = stakingToken.balanceOf(address(this));
        _safeTransferFrom(stakingToken, msg.sender, address(this), amount);
        uint256 received = stakingToken.balanceOf(address(this)) - before; // 按实际到账记账
        totalSupply += received;
        balanceOf[msg.sender] += received;
        emit Staked(msg.sender, received);
    }

    // 暂停不影响取回本金
    function withdraw(uint256 amount) external nonReentrant updateReward(msg.sender) {
        if (amount == 0) revert ZeroAmount();
        balanceOf[msg.sender] -= amount; // 余额不足时下溢 revert
        totalSupply -= amount;
        _safeTransfer(stakingToken, msg.sender, amount);
        emit Withdrawn(msg.sender, amount);
    }

    function getReward() external nonReentrant whenNotPaused updateReward(msg.sender) {
        uint256 reward = rewards[msg.sender];
        if (reward == 0) return;
        rewards[msg.sender] = 0; // 先改状态，再转账（CEI）
        totalPaid += reward;
        _safeTransfer(rewardsToken, msg.sender, reward);
        emit RewardPaid(msg.sender, reward);
    }

    // 先把奖励转进合约，再调用
    function notifyRewardAmount(uint256 reward) external onlyOwner updateReward(address(0)) {
        uint256 total = reward;
        if (block.timestamp < periodFinish) total += (periodFinish - block.timestamp) * rewardRate;
        uint256 rate = total / DURATION;
        // 可用余额 = 合约余额 − 已产生但未领取的奖励
        uint256 free = rewardsToken.balanceOf(address(this)) - (totalAccrued - totalPaid);
        if (rate == 0 || rate * DURATION > free) revert RewardTooHigh();
        rewardRate = rate;
        lastUpdateTime = block.timestamp;
        periodFinish = block.timestamp + DURATION;
        emit RewardAdded(reward, rate, periodFinish);
    }

    function setPaused(bool p) external {
        if (msg.sender != guardian && msg.sender != owner) revert NotGuardian();
        paused = p;
        emit PausedSet(p);
    }

    // 兼容不返回 bool 的代币（如主网 USDT）
    function _safeTransfer(IERC20 token, address to, uint256 amount) private {
        (bool ok, bytes memory data) = address(token).call(abi.encodeCall(IERC20.transfer, (to, amount)));
        if (!ok || (data.length != 0 && !abi.decode(data, (bool)))) revert TransferFailed();
    }

    function _safeTransferFrom(IERC20 token, address from, address to, uint256 amount) private {
        (bool ok, bytes memory data) = address(token).call(abi.encodeCall(IERC20.transferFrom, (from, to, amount)));
        if (!ok || (data.length != 0 && !abi.decode(data, (bool)))) revert TransferFailed();
    }
}
`)}<p>测试（MockERC20 是一个最简单的可铸造代币，略）：</p>${code('solidity', `
contract StakingRewardsTest is Test {
    MockERC20 stk;
    MockERC20 rwd;
    StakingRewards sr;
    address owner = makeAddr("owner");
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function setUp() public {
        stk = new MockERC20();
        rwd = new MockERC20();
        sr = new StakingRewards(IERC20(address(stk)), IERC20(address(rwd)), owner, owner);
        for (uint256 i; i < 2; i++) {
            address u = i == 0 ? alice : bob;
            stk.mint(u, 1_000e18);
            vm.prank(u);
            stk.approve(address(sr), type(uint256).max);
        }
    }

    function _fund(uint256 amount) internal {
        rwd.mint(address(sr), amount);
        vm.prank(owner);
        sr.notifyRewardAmount(amount);
    }

    function test_SplitByShareAndTime() public {
        vm.prank(alice);
        sr.stake(100e18);
        _fund(604_800e18);              // 7 天，每秒 1 个
        vm.warp(block.timestamp + 100);
        vm.prank(bob);
        sr.stake(300e18);               // 前 100 秒 alice 独得 100 个
        vm.warp(block.timestamp + 100); // 后 100 秒按 1:3 分
        assertApproxEqAbs(sr.earned(alice), 125e18, 1e6);
        assertApproxEqAbs(sr.earned(bob), 75e18, 1e6);
    }

    function test_RevertWhen_RewardNotFunded() public {
        rwd.mint(address(sr), 1e18);
        vm.prank(owner);
        vm.expectRevert(StakingRewards.RewardTooHigh.selector);
        sr.notifyRewardAmount(604_800e18);
    }

    function test_PauseKeepsWithdrawOpen() public {
        vm.prank(alice);
        sr.stake(100e18);
        vm.prank(owner);
        sr.setPaused(true);
        vm.prank(alice);
        sr.withdraw(100e18);
        assertEq(stk.balanceOf(alice), 1_000e18);
    }
}
`)}<p>按第一个测试走一遍：前 100 秒只有 alice 的 100 份，累加器加 100 × 1 ÷ 100 = 1，alice 得 100 个；bob 质押后总份额 400，再过 100 秒累加器加 0.25，alice 再得 25、bob 得 75。断言留了极小的误差，是因为整除会向下取整。</p><p>已知简化（面试时主动说出来加分）：奖励代币和质押代币必须不同（构造函数里检查），否则余额会混在一起；没有救援函数；owner 是单个地址，生产上应交给多签和时间锁；没处理 rebase 代币。</p>`,
      rubric: ['正确性：累加器公式对；updateReward 覆盖 stake、withdraw、getReward、notifyRewardAmount 全部四个函数；周期结束后不再发放。', '资金安全：getReward 先清零再转账；有重入锁；按实际到账记账；兼容不返回 bool 的代币。', '偿付能力：notifyRewardAmount 检查余额，并扣除已产生未领取的奖励，而不是只看合约余额。', '权限：暂停不冻本金；owner 和 guardian 分工清楚，能说出生产上为什么要多签 + 时间锁。', '测试：覆盖正常分配、失败路径（<code>vm.expectRevert</code>）和暂停场景；能解释为什么断言要留取整误差。'] },
    { t: '手写：为质押奖励合约写不变量测试，并用它抓一个真 bug', time: '30 分钟',
      prompt: '<p>为实操题 1 的合约写 Foundry 不变量测试。要求：</p><ul><li>写一个 Handler，封装质押、取出、领奖、注入奖励、时间流逝，并在 3 个固定地址之间切换调用者。</li><li>至少 3 条不变量：份额记账一致、奖励偿付能力、发出的奖励不超过注入的奖励。</li><li>加一个“运营误操作”动作：不转钱，直接用合约现有余额开一期新奖励。</li><li>回答：如果把 <code>notifyRewardAmount</code> 的余额检查改成只看 <code>balanceOf(address(this))</code>，你的哪条不变量会失败？</li></ul>',
      ans: () => `<p>思路：模糊器只调用 Handler；Handler 用 <code>bound</code> 把输入限制在有效范围，无效动作直接返回，保证大部分调用都走到被测合约的有效路径。幽灵变量 <code>ghostFunded</code> 在测试侧记录一共注入了多少奖励。</p>${code('solidity', `
contract Handler is Test {
    StakingRewards public sr;
    MockERC20 public stk;
    MockERC20 public rwd;
    address public owner;
    address[] public actors;
    uint256 public ghostFunded; // 测试侧记账：一共注入了多少奖励

    constructor(StakingRewards _sr, MockERC20 _stk, MockERC20 _rwd, address _owner) {
        sr = _sr; stk = _stk; rwd = _rwd; owner = _owner;
        for (uint256 i; i < 3; i++) {
            address a = address(uint160(0xA000 + i));
            actors.push(a);
            stk.mint(a, 1e30);
            vm.prank(a);
            stk.approve(address(sr), type(uint256).max);
        }
    }

    function actorCount() external view returns (uint256) { return actors.length; }

    function stake(uint256 who, uint256 amt) external {
        address a = actors[who % actors.length];
        amt = bound(amt, 1, 1e24);
        vm.prank(a);
        sr.stake(amt);
    }

    function withdraw(uint256 who, uint256 amt) external {
        address a = actors[who % actors.length];
        uint256 bal = sr.balanceOf(a);
        if (bal == 0) return;
        amt = bound(amt, 1, bal);
        vm.prank(a);
        sr.withdraw(amt);
    }

    function claim(uint256 who) external {
        vm.prank(actors[who % actors.length]);
        sr.getReward();
    }

    function fund(uint256 amt) external {
        amt = bound(amt, 1e18, 1e24);
        rwd.mint(address(sr), amt);
        ghostFunded += amt;
        vm.prank(owner);
        sr.notifyRewardAmount(amt);
    }

    // 运营方误操作：不转钱，直接按合约现有余额再开一期
    function notifyFromBalance(uint256 amt) external {
        uint256 bal = rwd.balanceOf(address(sr));
        if (bal < 1e18) return;
        amt = bound(amt, 1e18, bal);
        vm.prank(owner);
        try sr.notifyRewardAmount(amt) {} catch {}
    }

    function skipTime(uint256 dt) external {
        vm.warp(block.timestamp + bound(dt, 1, 3 days));
    }
}

contract StakingInvariantTest is Test {
    StakingRewards sr;
    MockERC20 stk;
    MockERC20 rwd;
    Handler h;

    function setUp() public {
        stk = new MockERC20();
        rwd = new MockERC20();
        address owner = makeAddr("owner");
        sr = new StakingRewards(IERC20(address(stk)), IERC20(address(rwd)), owner, owner);
        h = new Handler(sr, stk, rwd, owner);
        targetContract(address(h)); // 只让模糊器调用 Handler
    }

    // 1. 份额记账：各人余额之和 == totalSupply，且合约真的持有这么多质押代币
    function invariant_StakeAccounting() public view {
        uint256 sum;
        for (uint256 i; i < h.actorCount(); i++) sum += sr.balanceOf(h.actors(i));
        assertEq(sum, sr.totalSupply());
        assertGe(stk.balanceOf(address(sr)), sr.totalSupply());
    }

    // 2. 偿付能力：合约里的奖励代币够付所有人当前应得的奖励
    function invariant_RewardSolvency() public view {
        uint256 owed;
        for (uint256 i; i < h.actorCount(); i++) owed += sr.earned(h.actors(i));
        assertGe(rwd.balanceOf(address(sr)), owed);
    }

    // 3. 发出去的奖励不超过注入的奖励
    function invariant_PaidLeFunded() public view {
        assertLe(sr.totalPaid(), h.ghostFunded());
    }
}
`)}<p>实测结果（Foundry 1.5，默认 256 轮 × 500 次调用）：参考实现 3 条不变量全部通过。把余额检查改成只看 <code>balanceOf(address(this))</code> 后，<code>invariant_RewardSolvency</code> 在 1 秒左右就失败：运营方用“欠用户的钱”又开了一期，合约承诺的奖励超过了手里的代币，最后领奖的人取不到钱。这正是不变量测试比单元测试强的地方：单元测试很少会想到“先产生欠款、再用欠款开新一期”这样的顺序。</p><p>为什么第 2 条不直接写成 <code>totalAccrued − totalPaid ≤ 余额</code>：那样只是在测合约自己的记账，合约记错了测试也跟着错。用 <code>earned</code> 逐个加总，是从用户视角独立核对。</p>`,
      rubric: ['结构：Handler + <code>targetContract</code>，输入用 <code>bound</code> 约束，无效动作提前返回；固定的几个 actor 轮流调用。', '不变量选得对：覆盖份额记账、偿付能力、发放上限三类；至少一条从外部视角独立核对，而不是复述合约变量。', '幽灵变量：在 Handler 里只记成功的动作。', '能说出哪条不变量抓哪类 bug，并解释 runs、depth 和 <code>fail_on_revert</code> 的影响。'] },
  ],
  proj: {
    best: [
      ['质押奖励合约 + 不变量测试套件（本篇实操题 1、2）', '你会写常数 Gas 的奖励分发，并能用不变量测试证明偿付能力', ['m05-9', 'm02-4']],
      ['ERC-4626 收益金库：合约、测试、UUPS 升级、部署脚本、上线清单', '你能把一个协议从设计做到上线，知道权限、暂停、上限和监控怎么配', ['m16-2', 'm16-3', 'm16-4']],
      ['V1 → V2 升级演练：存储布局校验 + 主网 fork 上执行升级交易 + 升级后状态检查', '你不只会写合约，还能安全地改一个已上线的合约', ['m02-11', 'm02-12']],
      ['Gas 优化报告：同一个合约三处优化前后的 <code>forge snapshot</code> 对比，每处说明原理', '你懂 EVM 成本模型，优化有数据支撑', ['m02-7', 'm02-13']],
    ],
    resume: '<ul><li>用 Solidity 0.8 + Foundry 实现 ERC-4626 收益金库（UUPS 可升级，多签 + 48 小时时间锁管理）：62 个单元测试、12 个模糊测试、5 条不变量（Handler 驱动，256 轮 × 500 次调用），不变量测试发现并修复 1 个舍入方向导致的份额超发问题；部署到 Sepolia 和 Base Sepolia，地址一致（数字以你自己的项目为准）。</li><li>为质押奖励合约编写部署脚本与部署后检查脚本，自动比对 owner、角色、费率与配置文件；把 <code>forge snapshot --check</code> 接入 CI，重构中拦截一次 deposit Gas 上涨约 2.5 倍的退化。</li></ul>',
    avoid: [
      '作品只有合约没有测试，或测试只覆盖正常路径。面试官打开仓库第一眼就看 test 目录。',
      '把 OpenZeppelin 或教程项目原样搬过来当作品，被问到“为什么这样写”答不上来。',
      '简历写“精通 Gas 优化”却没有一个前后对比数字。',
      'README 不写假设、不变量和已知风险。审计和协议团队最看重这三样。',
      '演示时 owner 还是个人 EOA，没有任何暂停或权限设计。',
    ]
  },
  mock: { scene: '技术面 · 60 分钟 · DeFi 协议团队（合约组）', turns: [
    ['面', '你简历上的质押合约，奖励是怎么分给每个人的？'],
    ['差', '每次有人领奖时，遍历所有质押者，按各自占比算一遍。', '遍历用户的 Gas 随人数线性增长，人多了交易超出区块 Gas 上限，函数永久失效。说明没理解这类合约的核心设计。'],
    ['好', '用累加器。全局记一个 rewardPerToken，表示每一份质押到现在累计应得多少奖励；每个用户记一个快照。份额变化之前先结算：用户应得 = 余额 × (当前累加器 − 快照) + 已结算未领。这样每个操作都是常数 Gas。', '直接说出累加器和“变化前先结算”，这是面试官想听的核心。'],
    ['面', 'notifyRewardAmount 你怎么防止承诺的奖励比合约里的币多？'],
    ['差', '检查一下 balanceOf(this) 大于等于 rewardRate 乘以周期就行。', '漏掉了“已产生但还没领走”的奖励。运营方可以用欠用户的钱开新一期，最后领奖的人取不到。'],
    ['好', '可用余额要扣掉已经产生、还没领走的奖励。我记两笔总账，已产生和已领走，两者之差是欠款，开新一期时只能用剩下的部分。我还写了一条不变量：合约余额大于等于所有人 earned 之和。去掉这个扣减后，不变量测试一秒内就失败。', '答出了边界，还用不变量测试给出证据，可信度高。'],
    ['面', '等一下，你说 earned 之和，加起来会不会因为取整比实际欠款多？'],
    ['好', '不会多，只会少。累加器增量和每个人的 earned 都向下取整，所以用户拿到的总和小于等于实际产生的奖励，差额是灰尘，留在合约里。舍入方向是有意对协议有利的。', '能对追问给出方向明确的回答，并说出舍入原则。'],
    ['面', '这个合约上线半年后要加一个功能：提现冷却期。你怎么做？'],
    ['差', '在合约里加一个 cooldown 变量，写一个构造函数设初始值，然后升级。', '代理模式下构造函数写的是实现合约的存储，代理读不到；也没提存储布局和升级流程。'],
    ['好', '如果是 UUPS 代理：新变量追加在布局末尾，或放进 ERC-7201 命名空间结构体末尾；用 reinitializer(2) 写初始化函数，通过 upgradeToAndCall 一笔交易完成升级和初始化。上线前用升级校验工具对比布局，在主网 fork 上执行真实升级交易，检查老用户的余额和奖励不变。升级走多签和时间锁，等待期内公开。如果原合约不可升级，就部署新合约，引导用户迁移。', '覆盖了布局、初始化、验证和治理流程，还考虑了不可升级的情况。'],
    ['面', '最后一个问题：你为什么在 withdraw 上不加 whenNotPaused？'],
    ['好', '暂停是为了在出问题时止损，停的是会扩大风险的操作，比如新存入和领奖。本金是用户的钱，冻结本金会让用户在出事时无法自救，也会被看作中心化风险。如果漏洞恰好在 withdraw 里，那需要单独的应急方案，比如升级修复，而不是默认冻结所有人。', '能讲清暂停设计背后的原则，而不是只说“我照着模板写的”。'],
  ] },
  ask: [
    '合约现在由谁升级？多签几签几、时间锁多长？上一次升级是什么时候？——看治理是否成熟，你会不会成为单点。',
    '一次合约发布从开发到主网上线大概多久？审计排期、内部评审、形式化验证各占多少？——看工程节奏和对安全的投入。',
    '测试套件里有多少不变量测试？CI 会跑 fork 测试和 Gas 快照检查吗？——看你入职后是否要从零补测试。',
    '出现安全事件时谁有权暂停？有没有演练过？——了解你在应急中的角色和值班要求。',
    '这个岗位更偏新协议设计，还是维护和集成现有合约？——判断成长方向。',
    '薪酬里代币占多少，锁仓和归属（vesting）怎么安排？——避免只看到总包数字。',
  ],
  red: [
    '面试中让你克隆一个仓库并在本机运行“测试脚本”，或连接钱包签名“验证身份”：这是针对开发者的常见诈骗，用来植入木马或盗币。只在虚拟机或一次性环境里看代码。',
    'take-home 要求你实现一个完整的、明显能直接上线的产品，工作量几周且无报酬：可能在白嫖开发。',
    '团队说“我们不需要审计，测试够了”，或合约 owner 是创始人个人钱包：资金风险最后可能落到你身上。',
    '只用加密货币发薪、说不清公司主体和合同，项目方匿名且无法核实：维权困难。',
    '对你提出的安全问题回答“上线后再说”，或者产品目标明显是发币割韭菜：职业和法律风险都很高。',
  ],
  check: [
    '能在 45 分钟内不看资料写出质押奖励合约，并通过“按份额和时间分配”的测试。',
    '能写出 Handler 驱动的不变量测试，说出你的 3 条不变量各防什么 bug。',
    '能手算一次恒定乘积兑换（含 0.3% 手续费），写出 getAmountOut。',
    '能说出 ERC-4626 四个函数各自的舍入方向，并举出取反后的攻击例子。',
    '能说出 3 种非标准 ERC-20 行为和对应防御。',
    '能背出冷热 SLOAD、SSTORE 0 → 非 0 的 Gas 量级，并用 <code>forge snapshot</code> 定位一次 Gas 退化。',
    '能列出读 Chainlink 价格时的检查，以及 L2 上的排序器检查。',
    '能用一个算例说明清算奖励过高为什么会让临界仓位越清越差。',
    '能用 3 分钟讲完一个自己的合约项目：地址、资金量级、改动和原因、测试证据。',
  ],
  sources: [
    ['Uniswap Labs：Senior Smart Contract Engineer（2026）', 'https://jobs.a16z.com/jobs/uniswap-protocol/9a047e27-54dd-44df-9c0c-4ca6bc2d57bf--senior-smart-contract-engineer'],
    ['Aave Labs：Staff Smart Contract Engineer', 'https://jobs.eu.lever.co/aavelabs/a3f47e26-ab0a-403d-8e59-ca2d7e5b4fe7'],
    ['Morpho：Senior Protocol Engineer（2026）', 'https://jobs.a16z.com/jobs/morpho-labs/4d0d5b42-caca-47cc-8131-12cccd5691a5--senior-protocol-engineer'],
    ['Kiln：Senior II / Staff Smart Contract Engineer（已关闭，含面试流程）', 'https://jobs.theblockchainassociation.org/companies/kiln/jobs/70564785-senior-ii-staff-smart-contract-engineer'],
    ['EIP-4626：Tokenized Vaults（舍入方向要求）', 'https://eips.ethereum.org/EIPS/eip-4626'],
    ['Foundry：Invariant Testing 指南', 'https://www.getfoundry.sh/guides/invariant-testing'],
    ['Chainlink：L2 Sequencer Uptime Feeds', 'https://docs.chain.link/data-feeds/l2-sequencer-feeds'],
  ]
});
})();
