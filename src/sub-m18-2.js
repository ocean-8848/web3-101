/* ---------- M18 后端开发 · 钱包与资金后端：M18.2 钱包后端开发工程师（Web3 钱包） ---------- */
(() => {
CUR = 'm18-2';
roleGuide({ id: 'm18-2', uid: 'job-web-wallet', role: '钱包后端开发工程师（Web3 钱包）', nav: '钱包后端开发工程师（Web3 钱包）', title: 'M18.2 钱包后端开发工程师（Web3 钱包）：面试指导', desc: '多供应商 RPC 网关、多链资产与交易历史、交易状态跟踪与 nonce 冲突、交易模拟与签名风险提示、账户抽象；12 道高频题',
  alias: ['Wallet Backend Engineer (Self-custody Wallet)', 'Staff/Senior Java Engineer, OKX Web3 Wallet', 'Backend Engineer, Java - Web3 Wallet', 'Senior Backend Engineer (Go)', 'Senior Backend Engineer, Cloud Wallet', 'Web3 研发工程师（钱包方向）', 'Web3 后端开发工程师（钱包方向）', '资深钱包后端开发工程师', 'Web3 钱包开发工程师'],
  week: [
    '接一个产品需求：新链开 Swap 入口、给某类 DApp 签名请求补解析、交易历史加一种类型。拆成接口和表结构，写设计说明。',
    '查两三单用户反馈：余额不对、交易一直“处理中”、链上成功但 App 没更新。查日志、节点数据和回执，给结论并修。',
    '跟一条新链或新 L2 的接入：地址格式、手续费、确认规则、节点供应商，配进资产同步和广播链路。',
    '看服务面板：上游 RPC 错误率、资产接口 P99、广播成功率，调限流、降级和缓存失效规则。',
    '做代码评审，补监控和告警；轮到值班就处理夜里的告警。',
  ],
  not: '不做交易所的充值、提币和热钱包，那是 <a href="#m18-1">M18.1 交易所钱包后端 / 公链接入开发工程师</a>；不写钱包 App 的界面和本地签名，那是 <a href="#m20-4">M20.4 钱包前端 / 移动端工程师</a>；不实现 MPC 签名协议，那是 <a href="#m23-7">M23.7 MPC / 密钥管理与签名平台工程师</a>。全链区块解析、代币价格和垃圾代币标签这些数据服务，大公司会单独招 <a href="#m25-2">M25.2 链上数据工程师 / 链上数据开发工程师</a>；小团队里也可能落在你身上。',
  duties: [
    ['OKX Web3 Wallet：负责地址管理、资产同步、交易构建、广播、上链确认、Gas 估算、nonce 管理和交易状态跟踪；Gate 钱包方向：资产管理、代币列表、交易历史、亿级数据存储', '每个模块一套接口和表。资产表按地址和链分区；交易表记下从构建到最终状态的每一步。日常就是改这些链路、加新资产类型。', '系统设计：钱包首页几十条链的资产 1 秒内出来；追问缓存什么时候失效、垃圾代币怎么不计入总资产。', '本页高频题“资产与交易历史服务”的口述稿，加 <a href="#m04-9">M04.9</a> RPC 网关的压测数字'],
    ['OKX Web3 Wallet：排查卡单、重复提交、状态不一致、链上成功但业务系统没反映；Gate 钱包方向：网络拥堵、Nonce 冲突时保持稳定', '按交易哈希和 (from, nonce) 查节点、交易池和回执，判断是 dropped、replaced 还是根本没广播出去；写补偿任务把状态补齐。', '场景排障：用户说转账 30 分钟还在处理中。面试官给出 nonce、Gas 和节点返回，让你说下一步查什么。', '<a href="#m08-6">M08.6</a> 和 <a href="#m08-7">M08.7</a> 的笔记'],
    ['OKX Web3 Wallet：已支持 EVM、Tron、Solana，持续接入新公链、L2 和资产标准；Gate 钱包方向：熟悉 EVM 与 Solana，Move / Sui 优先', '给新链补地址校验、余额和历史同步、交易构建、费用估算、确认判断。每条链留一份接入文档。', '问一条非 EVM 链从“能查余额”到“能发交易”要做哪些事；Solana blockhash 过期、Tron 能量是常考点。', '一份 EVM 和 Solana 的对照接入笔记（<a href="#m06-8">M06.8</a>、<a href="#m06-11">M06.11</a>）'],
    ['区块链基础设施公司“资深钱包后端开发工程师”（rebase 招聘帖）：钱包预执行，交易模拟、Gas 估算与错误检测，跟踪失败、替换、重组；Gate 加分项：EIP-4337 / EIP-7702 智能账户', '发交易前用 <code>eth_call</code> 或 trace 预执行，把失败原因翻成用户看得懂的话；把智能账户和普通账户接进同一套交易接口。', '问模拟成功、上链却失败的原因；问 UserOperation 和普通交易在状态跟踪上有什么不同。', '本页实操题；<a href="#m08-8">M08.8</a> 账户抽象笔记'],
    ['OKX、Binance：Java 5–10 年，并发、JVM、Spring，幂等、重试、补偿、缓存、消息队列；Gate、Trust Wallet：Go 微服务、Kafka、亿级数据存储', '国内团队 Java 和 Go 各半；海外多用 Go、TypeScript，Ledger 的 Cloud Wallet 团队用 Scala。面试先过语言和中间件，再考链上。', '一面：线程池参数、Redis 缓存一致性、Kafka 重复消费；手写一道 LRU 或限流。', '一个带压测数据的 Go 或 Java 服务，README 写清幂等和降级设计'],
  ],
  lv: ['考语言、MySQL、Redis、Kafka，再加交易结构、nonce、Gas 和一道卡单排障。能独立负责一个模块，例如交易历史或广播，就够了。', '多考多链资产平台怎么设计、新链接入怎么标准化、上游供应商出事怎么降级，以及你怎么推动产品、客户端、安全几方一起上线。OKX、Gate 2026 年的 JD 还写了用 AI 编程工具，资深面会问你怎么校验 AI 写的代码。'],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '动机、主语言、是否用过钱包和 DApp、工作地与远程、英文沟通（海外团队）', '没用过任何自托管钱包；说不清自托管和交易所账户的区别'],
    ['在线笔试（部分海外团队）', 'HackerRank / CodeSignal 一类平台，60–90 分钟', 'LeetCode 中等难度，偶尔有 API 设计小题', '只过样例不处理边界'],
    ['技术一面：语言与中间件', '视频 60 分钟', 'Java 或 Go 基础、Redis 缓存一致性、Kafka、MySQL 分库分表，1 道算法；穿插交易结构、nonce、Gas、区块标签', '缓存失效说不清；分不清 <code>latest</code>、<code>safe</code>、<code>finalized</code>'],
    ['技术二面：钱包业务与系统设计', '视频 60–90 分钟', '首页资产与交易历史、RPC 网关、交易状态跟踪、交易模拟与风险提示', '每次请求都直连节点；把模拟结果当成链上一定会发生的结果'],
    ['交叉面 / 主管面', '45–60 分钟', '项目深挖：支持多少条链、QPS 和数据量、上游出事时怎么降级、跨团队怎么推进', '讲不出数字；把供应商 SDK 的能力说成自己做的'],
    ['HR 终面', '30 分钟', '薪资结构（现金、奖金、代币）、入职时间', '不问清代币部分的锁仓和归属期'],
  ],
  roundsNote: '<p>国内钱包团队（OKX Wallet、Gate 钱包、imToken、Bitget Wallet 等）常见做法是不设笔试，两到三轮技术面加 HR 面；海外团队（Trust Wallet、Ledger、Phantom 一类）多有招聘方电话和一轮在线编码。和交易所钱包组相比，二面更常考“读”的一侧：多链资产怎么聚合、RPC 怎么扛量、状态怎么跟踪、模拟和风险提示怎么做。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '复习交易结构、JSON-RPC 和区块标签；装两个主流钱包，各发一笔转账、一笔 Swap，对照浏览器看回执和日志', ['m01-4', 'm01-5', 'm08-3']],
      ['第 3–5 天', 'RPC 网关：多供应商路由、块号钉住、按最终性缓存、限流；跑通并压测', ['m04-6', 'm04-8', 'm04-9']],
      ['第 6–7 天', '资产与历史：Transfer 日志索引、Multicall 批量余额、垃圾代币过滤', ['m01-8', 'm02-5', 'm03-3']],
      ['第 8–9 天', '交易状态与 Gas：nonce、加速与取消、dropped 和 replaced；EIP-1559 费用建议', ['m08-6', 'm08-7', 'm03-7']],
      ['第 10–12 天', '模拟与签名：做本页实操题；EIP-712 和 Permit 解码；账户抽象的状态跟踪', ['m13-5', 'm03-6', 'm08-8']],
      ['第 13–14 天', '本页 12 题逐题口述；按模拟面试对练一次，录音回听', ['m03-8', 'm09-10']],
    ],
    w4: [
      ['第 1 周', '链上基础：交易结构、节点与 JSON-RPC、HD 钱包、签名与广播；用 go-ethereum 读块、查回执、解码 Transfer', ['m01-4', 'm01-5', 'm01-7', 'm08-2', 'm08-3']],
      ['第 2 周', '作品一：多链资产与历史聚合服务，接在自己的多供应商 RPC 网关后面', ['m04-8', 'm04-9', 'm01-8', 'm02-5']],
      ['第 3 周', '作品二：交易构建、广播与状态跟踪（nonce、加速、replaced / dropped），加交易模拟与风险提示', ['m08-6', 'm08-7', 'm13-5', 'm03-8']],
      ['第 4 周前半', '多链与账户抽象：Solana 与 Tron 的差异；ERC-4337 与 EIP-7702；EIP-712 签名解码', ['m06-7', 'm06-11', 'm08-8', 'm03-6']],
      ['第 4 周后半', '本页 12 题口述、实操题计时、一次模拟面试；准备一段排障故事', ['m09-10', 'm16-5']],
    ]
  },
  list: [
    /* ---------- 基础 ---------- */
    { sub: '基础', q: '自托管钱包的后端和交易所钱包后端有什么不同？用户私钥不经过你，后端到底负责什么、不能做什么？', lv: '初', type: '八股',
      pts: ['私钥和助记词只在用户设备（或用户控制的硬件钱包）上，签名在客户端完成。后端拿不到私钥，也就不能替用户发交易、不能撤回用户已签的交易。', '后端负责读：多链资产、代币列表、价格估值、交易历史、NFT；负责辅助写：构建未签名交易、建议 Gas 和 nonce、广播转发、上链后的状态跟踪；负责安全：交易模拟、风险提示、钓鱼地址和合约名单。', '没有内部账本：余额全部以链上为准，后端只是索引和缓存。数据出错的后果是用户看错余额、按错误提示签名，而不是平台的钱被多付。', '交易所钱包后端相反：平台持有私钥，用户余额是内部账本，后端替用户出款，核心是不重不漏和止损。', '共用的底子是一样的：多链 RPC、扫块与重组、nonce 与 Gas。'],
      fu: ['用户说“钱包里的币被转走了”，后端能做什么？（查链上授权和交易、给出风险说明和撤销授权指引；不能冻结链上资产。）'],
      trap: '说“后端可以帮用户把被盗的交易回滚”或者“后端保存助记词方便恢复”。前者链上做不到，后者就不是自托管钱包了。', ref: ['m08-1', 'm08-3'] },
    { sub: '基础', q: '区块标签 <code>latest</code>、<code>pending</code>、<code>safe</code>、<code>finalized</code> 分别是什么意思？钱包后端的哪些接口该用哪个？', lv: '初', type: '八股',
      pts: ['<code>latest</code>：节点当前看到的最新块，可能被重组。<code>pending</code>：在 latest 基础上叠加节点自己交易池里的交易，各节点不一样。', '以太坊 PoS 下，<code>safe</code> 是已被多数验证者投票支持（justified）的块，重组概率很低；<code>finalized</code> 是已最终确定的检查点，撤销它需要大量质押被罚没。', '余额展示用 <code>latest</code>，但一个请求里先解析成具体块号再查，避免同一页面的数据来自不同块；交易历史把“已打包”和“已最终确认”分开显示。', 'nonce 建议常参考 <code>eth_getTransactionCount(addr, pending)</code>，但各节点交易池不同，要和自己记录的已广播交易合并判断。长期缓存只缓存 finalized 的数据（区块、回执）。', 'L2 上标签含义不同：OP Stack 链的 unsafe、safe、finalized 和 L1 的提交与最终性挂钩，接入时按每条链的文档定。'],
      fu: ['用户刚收到一笔转账，App 显示到账了，几秒后又消失了，最可能是什么？（短重组，或负载均衡到了落后的节点。）'],
      trap: '缓存 <code>latest</code> 的查询结果很长时间，或者以为以太坊 PoS 之后就不会重组。', ref: ['m01-5', 'm04-3', 'm04-6'] },
    { sub: '基础', q: '后端给钱包客户端返回“建议费用”时，gas limit 和 EIP-1559 的费用参数怎么定？', lv: '初', type: '八股',
      pts: ['gas limit = <code>eth_estimateGas</code> 结果 × 1.2–1.3。状态会变（例如存储槽从 0 变成非 0），要留缓冲。估算失败通常说明交易会回滚，要把回滚原因返回给用户，而不是硬发。', '费用：用 <code>eth_feeHistory</code> 取最近若干块的 base fee 和小费分位数（返回的 baseFeePerGas 比块数多一个，最后一个就是下一块的 base fee），按紧急程度给慢 / 标准 / 快三档，小费取中位数并跳过空块，再设封顶。', 'maxFee 常设为 2 × baseFee + 小费。算一算（示例）：base fee 每块最多涨 12.5%，1.125<sup>5</sup> ≈ 1.80，1.125<sup>6</sup> ≈ 2.03，所以 2 倍能完整扛住连续 5 个满块，第 6 个略超。', '实际只付 base fee + 小费，多出的不收；但余额必须覆盖 gas limit × maxFee + value，否则节点直接拒绝。界面上要分开显示“预计费用”和“最高费用”。'],
      fu: ['L2 上的费用怎么估？（L2 执行费 + L1 数据费；OP Stack 链可以调预部署合约 GasPriceOracle 的 <code>getL1Fee</code>，Arbitrum 用 NodeInterface 的 <code>gasEstimateComponents</code>。）', '用户要“转出全部 ETH”，金额怎么算？'],
      trap: '把 gas limit 设得很大“求保险”。余额要覆盖 gas limit × maxFee，设太大会被拒，也会掩盖合约异常。', ref: ['m08-7', 'm08-3'] },
    /* ---------- 读链与资产 ---------- */
    { sub: '读链与资产', q: '设计钱包后端的多链 RPC 网关：几十条链、每条链接两三家供应商加自建节点，既要扛住 App 的请求，又不能让用户看到前后矛盾的数据。', lv: '高', type: '系统设计',
      pts: ['路由：按链和方法分流。普通读走全节点池；<code>debug_*</code>、<code>trace_*</code> 和历史状态查询走归档节点；<code>eth_sendRawTransaction</code> 同时发给多家（按交易哈希天然幂等，“already known”当成功）。', '健康检查：每个上游定期取链头，落后最高链头超过 N 块（按出块时间设，如以太坊 3 块）就摘除；再按错误率、P99 延迟和 429 比例打分，配熔断和慢启动恢复。', '一致性：网关先把 <code>latest</code> 解析成具体块号，同一个用户请求里的后续调用都带这个块号，或粘在同一个上游；否则余额来自块 N+1、代币列表来自块 N，页面会跳变。', '缓存：已最终确认的数据（区块、回执、<code>eth_chainId</code>）长期缓存；<code>latest</code> 相关结果只缓存一个出块周期；发交易和 nonce 查询不缓存。后台回填任务和 App 实时请求分开配额。', '算一算（示例）：200 万日活 × 每天打开 5 次 × 每次刷新 8 条链 = 每天 8,000 万次余额请求，平均约 926 次/秒，峰值按 5 倍约 4,600 次/秒；每次约 2 个 RPC，峰值约 9,000 RPC/秒，缓存命中 80% 后打到供应商约 1,800 次/秒，再按各家配额分配。'],
      fu: ['某家供应商返回的数据是错的（不是报错，而是旧数据或错误结果），你怎么发现？（关键查询多源比对、链头哈希比对、抽样校验。）', 'JSON-RPC 批量请求有什么坑？（各家对批量大小有限制；一个元素报错不代表整批失败，要逐个检查。）'],
      trap: '只做“轮询 + 失败重试”的负载均衡。不钉住块号、不检查节点落后，用户刷新一次余额就可能看到更旧的数据。', ref: ['m04-8', 'm04-9', 'm04-6'] },
    { sub: '读链与资产', q: '设计钱包首页的“资产与交易历史”服务：几千万地址、二三十条链，用户打开 App 要在 1 秒左右看到所有代币余额、估值和最近的交易。', lv: '高', type: '系统设计',
      pts: ['发现“这个地址有哪些代币”：索引全链的 Transfer 日志（ERC-20 和 ERC-721 / 1155），按 (chain, address) 建一张转账表，from 和 to 各写一行；不能指望逐个合约问 <code>balanceOf</code>。', '查余额：原生币用 <code>eth_getBalance</code>，代币用 Multicall3 一次批量 <code>balanceOf</code>，同一请求钉在同一个块号；结果缓存，收到涉及该地址的新 Transfer 时失效。', '特殊资产：rebase 代币（如 stETH）和生息代币（如 aToken）余额变化不发 Transfer，要定时刷新；原生币的内部转账要靠 trace（callTracer）才能进历史。', '估值：价格来自聚合源或链上池子，只认流动性超过阈值的池子；没有可靠价格的代币显示“无报价”，不进总资产。', '分层和降级：热数据（最近 100 条历史、当前余额）放 Redis，冷历史放列式库或按地址分区的表；某条链的上游挂了就返回上次缓存并标“数据可能延迟”，不能让整页失败。'],
      fu: ['用户导入一个有 10 年历史、几十万笔交易的老地址，第一次打开怎么办？（异步回填，先给余额，历史分页懒加载。）', '为什么一个地址的代币余额，算“所有转入 − 所有转出”往往不对？（rebase、手续费代币、mint 和 burn 不走常规路径、索引有缺口。）'],
      trap: '首页每次打开都对每条链、每个代币实时调 RPC。几千万用户的扇出会把配额打光，而且延迟由最慢的那条链决定。', ref: ['m01-8', 'm04-8', 'm02-5', 'm03-3'] },
    { sub: '读链与资产', q: '产品要在交易历史里把一笔 Swap 显示成“用 100 USDC 换了 0.03 ETH”。从一份交易回执开始，你怎么解析出这两条资产变化？哪些情况会解析错？', lv: '中', type: '手写代码',
      pts: ['先确定“用户”是谁：普通交易是 tx.from；智能账户或代付交易里，tx.from 是 bundler 或中继，用户是那个账户合约地址。', '代币侧：遍历回执日志，只取 Transfer 事件里 from 或 to 等于用户的；按代币合约地址累加净变化（转出为负、转入为正），中间在池子之间流转的 Transfer 和用户无关，自然被过滤。金额用大整数，精度从（链，合约地址）的代币配置读。', '原生币侧：拿到的是 ETH 时，路由合约通常先从 WETH 合约取出（WETH 会发 Withdrawal 事件，但这是给路由的），再通过内部调用把 ETH 发给用户，这一步没有日志。要用 trace（callTracer）找出 value 大于 0、目标是用户的内部调用，或者用 <code>eth_getBalance</code> 比较前后块的余额，再把 Gas 费加回去。', '易错情况：输入没花完时会退回一部分，要算净额；转账收费代币到账少于转出；收款人被设成另一个地址，用户其实没收到；同一块里用户还有别的交易，按块比较余额会混在一起。', '展示：净变化为负的是“付出”，为正的是“得到”；只有一边或多于两边时，按“合约交互”展示资产变化列表，不强行套用 Swap 模板。'],
      fu: ['为什么不能从 calldata 里解出 amountIn 和 amountOutMin 来展示？（那是用户的意图和下限，不是实际结果。）'],
      trap: '只看 Transfer 日志，结果拿到 ETH 的 Swap 只显示“付出 100 USDC”；或者用 calldata 里的参数当成交结果。', ref: ['m03-3', 'm02-5', 'm01-7'] },
    { sub: '读链与资产', q: '用户的交易历史里出现了一堆“空投代币”和“首尾相同的陌生地址”转账。这些是怎么来的？后端怎么过滤和提示？', lv: '中', type: '八股',
      pts: ['垃圾代币：任何人都能部署代币合约，给大量地址“空投”，名字里常带钓鱼网址，诱导用户去授权或签名。', '零金额投毒：USDT 等代币允许 <code>transferFrom</code> 转 0，攻击者能造出一条“从受害者转给相似地址 0 USDT”的记录；也有用假代币发出一模一样的 Transfer 事件。', '相似地址投毒：攻击者生成首尾几位和受害者常用收款地址相同的地址，往受害者地址转小额，等用户从历史里复制地址。2024 年 5 月有用户因此转错 1,155 枚 WBTC（当时约 6,800 万美元），后来大部分被归还。', '过滤：代币按信誉分级（可信列表、流动性、持有人数、合约是否开源），未知代币默认折叠、不计入总资产；隐藏零金额转账；和用户历史对手方“首尾相同中间不同”的地址打上投毒标签。', '提示：转账页对新地址和疑似投毒地址做强提示，展示完整地址，建议用户从地址簿而不是历史记录复制。'],
      fu: ['过滤太狠把真代币藏了，用户投诉“我的币不见了”，怎么平衡？（允许用户手动显示，信誉分可解释。）'],
      trap: '按代币 symbol 判断真假，或者把所有链上转账原样展示。名字谁都能起，原样展示等于替攻击者把钓鱼信息送到用户眼前。', ref: ['m02-5', 'm03-8', 'm00-6'] },
    /* ---------- 交易状态跟踪 ---------- */
    { sub: '交易状态跟踪', q: '用户一笔 EVM 转账在 App 上显示“处理中”已经 30 分钟。列出你要查的 5 个数据（库里的字段和链上接口），说明每个能排除什么。', lv: '中', type: '场景排障',
      pts: ['库里的交易记录：tx_hash、from、nonce、maxFeePerGas、广播时间、广播到了哪几个节点和返回结果。能排除“根本没广播成功”。', '<code>eth_getTransactionReceipt</code>：有回执说明已上链，是我们的状态更新漏了（索引落后或补偿任务没跑），问题在后端。', '多家节点上的 <code>eth_getTransactionByHash</code>：都查不到，说明被逐出或没传播；能查到但 blockNumber 为空，说明还在交易池里。', '<code>eth_getTransactionCount(from, latest)</code> 和这笔的 nonce 比：链上 nonce 已经超过它、但回执不是这笔，说明被同 nonce 的另一笔替换了（用户在别的钱包加速或取消）；链上 nonce 还小于它，说明前面有更早的 nonce 卡着。', '当前 base fee（最新块的 baseFeePerGas）和这笔的 maxFeePerGas 比：maxFee 低于 base fee 的交易打包不了，只能加速。另外顺手看一下我们节点的链头高度，排除节点自己落后。'],
      fu: ['确认被替换后，App 上这笔交易该显示什么？（“已替换”或“已取消”，并关联到实际上链的那一笔。）'],
      trap: '只按 tx_hash 查，查不到就显示“失败”。交易可能被替换、可能还会被重新广播，按 (from, nonce) 才能判终态。', ref: ['m08-6', 'm08-7', 'm03-7'] },
    { sub: '交易状态跟踪', q: '同一用户在手机 App 和浏览器插件上几乎同时发交易，nonce 冲突，其中一笔被替换。后端能做什么？哪些只能交给客户端？', lv: '中', type: '场景排障',
      pts: ['原因：两端各自用 <code>pending</code> 查 nonce，拿到同一个值；费用高的那笔替换了另一笔，或者节点拒绝了后到的（nonce too low / replacement underpriced）。', '后端能做：nonce 建议不只看节点，还合并自己记录的、同一地址在所有设备上广播过的交易，返回 max(节点 pending, 已知最大 nonce + 1)；按 (from, nonce) 索引上链结果，把被替换的那笔标成“已替换”，两端同步显示；推送一条通知解释发生了什么。', '后端的局限：用户也可能用别的钱包或直接调 RPC 发交易，后端看不到，只能在交易池或链上发现后补状态。', '只能交给客户端：重新签名。私钥在设备上，后端不能替用户重发被替换掉的那笔；客户端要提示用户“这笔没有执行，是否重新发起”，由用户确认后用新 nonce 重签。', '产品上：同一地址有未确认交易时，在另一端发新交易前给出提示。'],
      fu: ['被替换的那笔如果是一次授权，用户以为授权成功了去 DApp 操作，会怎样？'],
      trap: '说“后端检测到冲突后自动用新 nonce 帮用户重发”。自托管钱包的后端没有私钥，也不应该替用户做签名决定。', ref: ['m08-6', 'm03-7'] },
    { sub: '交易状态跟踪', q: '钱包支持 ERC-4337 智能账户后，交易状态跟踪和普通 EOA 交易有什么不同？', lv: '中', type: '八股',
      pts: ['用户签的是 UserOperation，不是交易。它通过 <code>eth_sendUserOperation</code> 发给 bundler，返回的是 userOpHash，不是交易哈希。', 'bundler 把多个 UserOperation 打包进一笔调用 EntryPoint <code>handleOps</code> 的普通交易。状态要用 bundler 的 <code>eth_getUserOperationReceipt</code> 查，才能拿到实际上链的交易哈希。', '外层交易成功不代表用户操作成功：要看 EntryPoint 发出的 UserOperationEvent 里的 success 字段；执行失败时手续费照样扣（由账户或 paymaster 付）。', 'nonce 由 EntryPoint 管理，分成 key 和序号两部分，不同 key 可以并行，所以“卡在前一个 nonce”的判断方式和 EOA 不同。', '可能在 bundler 的内存池里被丢弃：验证失败、paymaster 押金不足、费用太低。要设超时并给出原因，而不是一直“处理中”。EIP-7702 的 EOA 发的是普通交易（类型 4 带授权列表），按普通交易跟踪，但历史里要能显示“委托给了哪个合约”。'],
      fu: ['交易历史里，一个智能账户的操作应该显示 from 是谁？（智能账户地址，而不是 bundler。）'],
      trap: '把 userOpHash 当交易哈希去节点查，或者看到外层交易成功就显示“成功”。', ref: ['m08-8', 'm08-6'] },
    /* ---------- 模拟与签名风险 ---------- */
    { sub: '模拟与签名风险', q: '设计钱包的“交易模拟与风险提示”服务：用户在 DApp 里点确认前，弹窗要显示这笔交易会让他得到什么、失去什么，以及有没有风险。', lv: '高', type: '系统设计',
      pts: ['模拟：用 <code>eth_simulateV1</code>（节点支持时，可带 <code>traceTransfers</code> 把原生币转账也变成日志）或 <code>debug_traceCall</code> 加 callTracer，在钉住的最新块上执行；不支持的链用分叉节点（如 Anvil）兜底。', '资产变化：从模拟日志解析 Transfer、Approval、ApprovalForAll，算出用户每种资产的净变化；原生币从 trace 或余额差得到。这就是本页实操题。', '风险规则：无限授权或 setApprovalForAll 给未知地址；收款或交互对象在钓鱼 / 盗币合约名单里；合约刚部署、未开源；Safe 交易里 <code>operation = 1</code>（delegatecall）；EIP-7702 授权给未知合约。命中的规则要能解释给用户听。', '独立解码：后端要自己从原始交易字节解码并模拟，不能信任 DApp 或前端传来的“描述”。2025 年 2 月 Bybit 被盗约 15 亿美元，签名人看到的是正常转账界面，实际签的是一笔 delegatecall，把 Safe 的实现合约换掉了。', '体验与兜底：延迟目标几百毫秒；模拟失败时明确显示“无法预估结果”并加强提示，不能静默放行；按 (chain, block, 交易参数哈希) 缓存。'],
      fu: ['为什么有些恶意合约在模拟里表现正常，上链后却把钱转走？（合约可以根据 <code>block.coinbase</code>、gas 价格、时间等判断自己是不是在被模拟。）', '用户投诉：模拟显示能拿到 1,000 USDC，上链只拿到 930。你第一步看什么？（模拟用的块号和上游节点是否落后；交易实际打包的位置，前面有没有人在同一个池子成交；改进是标注“基于块 N 的预估”，显示按滑点算的最差成交。）'],
      trap: '把模拟结果当成链上一定会发生的结果，或者只解码 calldata 的函数名就给用户展示。模拟依赖状态和环境，函数名也可以伪装。', ref: ['m13-5', 'm03-8', 'm02-12'] },
    { sub: '模拟与签名风险', q: 'DApp 请求用户签的不是交易，而是一条 EIP-712 消息（例如 Permit 或 Permit2）。模拟什么都看不出来，后端怎么解析和提示？', lv: '中', type: '八股',
      pts: ['链下签名不上链、不花 Gas，签名当下链上什么都不发生，所以交易模拟看不出后果。但拿到签名的人可以随时提交它，效果等同于一次授权。', '解析：读 EIP-712 的 domain（name、version、chainId、verifyingContract）和 primaryType。ERC-2612 Permit 的字段是 owner、spender、value、nonce、deadline；verifyingContract 就是代币合约。Permit2 的 PermitSingle、PermitBatch、PermitTransferFrom 各有自己的结构，verifyingContract 是 Permit2 合约，代币和金额在消息体里。', '展示后果：翻成“签名后，地址 X 可以从你这里转走最多 N 个 USDC，有效期到某时间”，而不是展示原始 JSON。', '风险规则：spender 未知或在黑名单里；value 是最大值；deadline 很远；chainId 和当前链不符；domain 里的合约不是知名代币或 Permit2。对 <code>eth_sign</code> 这种直接签原始哈希的请求，看不出内容，应强提示或拒绝。', '事后补救要分情况：签名已经被提交上链，额度就是普通授权，发一笔把额度改成 0 的授权交易即可；签名还没被提交，改授权没用（对方之后提交签名会重新写入额度），要让这个 nonce 失效，例如自己提交一个同 nonce 的 Permit，或等 deadline 过期。Permit2 有 lockdown 和 invalidateNonces 一类函数。授权管理页要把这些讲清楚。'],
      fu: ['同一个 Permit 签名能不能在另一条链上用？（domain 里有 chainId 和合约地址，正确实现的合约会拒绝。）'],
      trap: '认为“只是签名、不花 Gas，就没有风险”。大量钓鱼盗币靠的正是诱导用户签 Permit。', ref: ['m03-6', 'm02-5', 'm03-8'] },
  ],
  hands: [
    { t: '手写：从模拟日志算出资产变化并标出危险授权（Go）', time: '45 分钟',
      prompt: '<p>交易模拟服务已经返回了这笔交易执行后产生的日志（地址、topics、data）。请写 <code>Analyze(user, logs, known)</code>：</p><ul><li>算出 <code>user</code> 在每个 ERC-20 代币上的净变化（最小单位的整数），以及转入 / 转出了哪些 ERC-721。</li><li>对 user 发出的授权做风险判断：给未知地址的无限授权、对未知地址 <code>setApprovalForAll(true)</code> 标为高风险；给未知地址的有限授权标为中风险；授权归零（撤销）和给 <code>known</code> 里地址的授权不提示。</li><li>输出顺序必须固定（同样的输入，同样的输出）。</li><li>验收用例：用户先授权路由合约 1,000 USDC，再用 1,000 USDC 换到 0.3 WETH，同时这笔交易还偷偷把 USDC 无限授权给陌生地址、把整个 NFT 系列授权给它并转走一个 NFT。应输出 3 条变化（NFT −1、USDC −1,000,000,000、WETH +300,000,000,000,000,000）和 2 条高风险提示。</li></ul>',
      ans: () => `<p>思路：ERC-20 和 ERC-721 的 Transfer、Approval 事件签名相同，区别在 topics 个数：ERC-721 的 tokenId 也是 indexed，所以有 4 个 topics，ERC-20 只有 3 个、金额在 data 里。地址在 topic 的后 20 字节。金额用 <code>math/big</code>，ERC-20 的净变化先累加到 map，最后按代币地址排序输出，保证顺序固定。</p>${code('go', `
package simdiff

import (
	"math/big"
	"sort"
	"strings"
)

// 模拟结果里的一条日志（来自 eth_simulateV1 或 debug_traceCall 的 withLog）
type Log struct {
	Address string   // 发出事件的合约
	Topics  []string // topics[0] 是事件签名哈希
	Data    string
}

const (
	topicTransfer       = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"
	topicApproval       = "0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925"
	topicApprovalForAll = "0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31"
)

type Change struct {
	Token string
	Delta *big.Int // ERC-20：最小单位的净变化；ERC-721：+1 / -1
	NFTID *big.Int // 非 nil 表示 ERC-721
}

type Warning struct {
	Level string // "high" / "medium"
	Token string
	Msg   string
}

type Result struct {
	Changes  []Change
	Warnings []Warning
}

var maxUint256 = new(big.Int).Sub(new(big.Int).Lsh(big.NewInt(1), 256), big.NewInt(1))

func norm(s string) string { return strings.ToLower(strings.TrimPrefix(s, "0x")) }

// topic 是 32 字节，地址在后 20 字节
func topicAddr(t string) string {
	t = norm(t)
	if len(t) != 64 {
		return ""
	}
	return t[24:]
}

func word(hex string, i int) *big.Int {
	hex = norm(hex)
	if len(hex) < (i+1)*64 {
		return nil
	}
	v, ok := new(big.Int).SetString(hex[i*64:(i+1)*64], 16)
	if !ok {
		return nil
	}
	return v
}

// Analyze 只看与 user 有关的事件；known 是已知可信的 spender / operator（如主流路由合约）
func Analyze(user string, logs []Log, known map[string]bool) Result {
	u := norm(user)
	erc20 := map[string]*big.Int{}
	var res Result
	for _, l := range logs {
		if len(l.Topics) == 0 {
			continue
		}
		tok := norm(l.Address)
		switch norm(l.Topics[0]) {
		case norm(topicTransfer):
			if len(l.Topics) < 3 {
				continue
			}
			from, to := topicAddr(l.Topics[1]), topicAddr(l.Topics[2])
			if from != u && to != u {
				continue
			}
			if len(l.Topics) == 4 { // ERC-721：tokenId 也是 indexed
				if from == to {
					continue // 自己转给自己，净变化为 0
				}
				id, _ := new(big.Int).SetString(norm(l.Topics[3]), 16)
				d := big.NewInt(1)
				if from == u {
					d = big.NewInt(-1)
				}
				res.Changes = append(res.Changes, Change{Token: tok, Delta: d, NFTID: id})
				continue
			}
			v := word(l.Data, 0) // ERC-20：金额在 data
			if v == nil {
				continue
			}
			if erc20[tok] == nil {
				erc20[tok] = new(big.Int)
			}
			if to == u {
				erc20[tok].Add(erc20[tok], v)
			}
			if from == u {
				erc20[tok].Sub(erc20[tok], v)
			}
		case norm(topicApproval):
			if len(l.Topics) < 3 || topicAddr(l.Topics[1]) != u {
				continue
			}
			sp := topicAddr(l.Topics[2])
			if len(l.Topics) == 4 { // ERC-721 单个授权
				if !known[sp] {
					res.Warnings = append(res.Warnings, Warning{"medium", tok, "把一个 NFT 授权给未知地址 0x" + sp})
				}
				continue
			}
			v := word(l.Data, 0)
			if v == nil || v.Sign() == 0 || known[sp] {
				continue // 撤销授权、或授权给已知合约，不提示
			}
			lvl, msg := "medium", "授权给未知地址 0x"+sp
			if v.Cmp(maxUint256) == 0 {
				lvl, msg = "high", "无限授权给未知地址 0x"+sp
			}
			res.Warnings = append(res.Warnings, Warning{lvl, tok, msg})
		case norm(topicApprovalForAll):
			if len(l.Topics) < 3 || topicAddr(l.Topics[1]) != u {
				continue
			}
			on := word(l.Data, 0)
			if on != nil && on.Sign() != 0 && !known[topicAddr(l.Topics[2])] {
				res.Warnings = append(res.Warnings, Warning{"high", tok, "把整个 NFT 系列交给未知地址 0x" + topicAddr(l.Topics[2])})
			}
		}
	}
	keys := make([]string, 0, len(erc20))
	for k := range erc20 {
		keys = append(keys, k)
	}
	sort.Strings(keys) // 不直接遍历 map：Go 的 map 遍历顺序是随机的
	for _, k := range keys {
		if erc20[k].Sign() != 0 {
			res.Changes = append(res.Changes, Change{Token: k, Delta: erc20[k]})
		}
	}
	return res
}
`)}<p>按验收用例走一遍：授权给路由合约在 <code>known</code> 里，不提示；USDC 转出 1,000,000,000（6 位小数），WETH 转入 3×10<sup>17</sup>（18 位小数）；给陌生地址的 USDC 授权金额是 2<sup>256</sup> − 1，判高风险；<code>ApprovalForAll</code> 的 data 为 1，判高风险；NFT 的 Transfer 有 4 个 topics，记 −1。这段代码和测试用例在 Go 1.21+ 下实际跑通过。</p><p>还缺什么（面试时主动说出来加分）：原生币的变化不在日志里，要用 <code>eth_simulateV1</code> 的 <code>traceTransfers</code> 或 trace 补上；ERC-1155 的 <code>TransferSingle</code> / <code>TransferBatch</code> 没处理；Permit2 授权发的是 Permit2 合约自己的事件，要单独解析；代币地址最后要映射成符号和小数位，再按价格估值。</p>`,
      rubric: ['正确性：能区分 ERC-20 和 ERC-721（topics 个数），地址从 topic 后 20 字节取，金额全程大整数。', '净变化：同一代币多次转入转出要累加，只输出非零项；自己转给自己不算变化。', '风险规则：无限授权、setApprovalForAll 给未知地址判高风险；撤销授权和已知合约不误报。', '确定性：不直接遍历 map 输出，同样的输入得到同样的顺序。', '能说出局限：原生币、ERC-1155、Permit2、链下签名、恶意合约识别模拟环境。'] },
  ],
  proj: {
    best: [
      ['多链资产与历史聚合服务：多供应商 RPC 网关（块号钉住、按最终性缓存、限流）+ 转账表 + Multicall 余额 + 垃圾代币过滤', '你能把“读链”做成扛量、不跳变、能降级的产品接口，这是钱包公司后端的主业', ['m04-8', 'm04-9', 'm01-8', 'm02-5']],
      ['交易构建与状态跟踪服务：费用建议、广播、按 (from, nonce) 判 replaced / dropped', '你能处理交易“处理中”这类最常见的用户问题', ['m08-6', 'm08-7', 'm03-7']],
      ['交易模拟与风险提示 API：资产变化、危险授权、EIP-712 签名解码', '你理解签名前的“最后一道防线”，能接钱包安全相关的活', ['m13-5', 'm03-6', 'm03-8']],
    ],
    resume: '<ul><li>设计多链资产聚合服务（Go，6 条 EVM 链 + Solana）：Transfer 日志索引 + Multicall3 批量余额，同一请求钉住块号；冷启动 P99 约 800 毫秒、缓存命中时约 60 毫秒，单个上游故障时自动切换且页面不报错（压测数据，数字以你自己的实测为准，并注明口径）。</li><li>实现交易状态跟踪：按 (from, nonce) 识别替换和取消，状态补偿任务把“链上成功但 App 未更新”的比例降到某个可测的值（写清统计方法）。</li></ul>',
    avoid: [
      '写“参与钱包后端开发”或“支持 50 条链”，讲不出自己负责的模块和数据量。',
      '作品只是一个调用第三方 Token API 的脚本，没有缓存、没有降级、没有测试，一问上游故障就答不上来。',
      '性能数字不注明口径（冷启动还是命中缓存、几条链、什么机器），面试官会默认不可信。',
      '把 RPC 的 API key 提交到公开仓库。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · Web3 钱包后端组', turns: [
    ['面', '用户打开钱包，首页要显示他在 10 条链上的所有代币和总资产。你的后端怎么做？'],
    ['差', '客户端把地址传上来，后端对每条链调 RPC，查原生币余额，再对我们支持的代币列表逐个调 balanceOf，加起来返回。', '没有“这个地址有哪些代币”的发现机制；每次请求扇出几百个 RPC，没有缓存、没有块号一致性，也没想过某条链挂了怎么办。'],
    ['好', '分两块。发现：索引全链的 Transfer 日志，按链和地址建转账表，所以知道这个地址碰过哪些代币。取值：原生币用 getBalance，代币用 Multicall3 一次批量查，同一请求钉在同一个块号。结果按地址缓存，扫到涉及这个地址的新 Transfer 就失效。估值只用有足够流动性的价格源。某条链超时就返回上次缓存并标“可能延迟”。', '先讲发现再讲取值，一致性、缓存失效和降级都主动覆盖了。'],
    ['面', '有用户说他的 stETH 余额一直不变，但别的钱包显示在涨。'],
    ['好', 'stETH 是 rebase 代币，余额随收益变化，但不会发 Transfer 事件，我们“收到 Transfer 才失效缓存”的规则覆盖不到它。修法是维护一份 rebase 和生息代币名单，按固定间隔刷新或实时查。顺便排查类似的代币，比如 aToken。', '准确说出根因是“余额变化不发事件”，从个案推到一类代币。'],
    ['面', '另一个用户说，转账显示“处理中”半小时了。你先看什么？'],
    ['差', '查一下交易哈希，查不到就提示用户交易失败，让他重新发。', '查不到不等于失败：交易可能被替换，也可能还会被重新广播；让用户重发可能导致两笔都上链。'],
    ['好', '先看库里的记录有没有广播成功；再查回执，有回执就是我们状态没更新；没有的话看链上这个地址的 nonce：已经超过这笔，说明被替换了，找出实际上链的那笔；还没到，说明前面有交易卡着。最后比 maxFee 和当前 base fee，太低就提示用户加速。', '按能排除的范围排序，判断依据是 (from, nonce)。'],
    ['面', '我们想在用户签名前显示“你会得到什么、失去什么”。你怎么做？有什么做不到的？'],
    ['好', '后端从原始交易自己解码，在钉住的块上用 eth_simulateV1 或 debug_traceCall 跑一遍，从日志算资产净变化，原生币靠 trace。再跑风险规则：无限授权给未知地址、setApprovalForAll、delegatecall。做不到的有三类：链下签名（Permit）模拟不出后果，要单独解析消息；恶意合约能识别模拟环境；模拟和实际上链之间状态会变，所以要标注“基于块 N 的预估”。', '方法、规则和局限都讲到了，没有把模拟说成保证。'],
    ['面', '如果 DApp 前端已经把交易描述传给你了，比如“这是一笔 Swap”，你还要自己解码吗？'],
    ['差', '不用，DApp 传过来的描述更准确，直接展示就行。', '前端和 DApp 都可能被篡改。2025 年 Bybit 事件里，签名人看到的就是被篡改的界面。'],
    ['好', '要。展示给用户的内容只能来自我们自己对原始交易字节的解码和模拟。DApp 的描述最多当参考，两者不一致时要提示用户。', '守住了“独立解码”这条原则。'],
  ] },
  ask: [
    '团队支持多少条链？哪些是自建节点、哪些全靠供应商？——判断你会不会天天处理上游故障。',
    '首页资产、交易历史和交易模拟是自研还是买的数据服务？延迟和误报的目标是多少？——判断岗位是“做系统”还是“接 API”。',
    '后端和客户端在签名请求解析、风险提示上怎么分工？——看你会不会做安全相关的工作。',
    '最近一次线上问题是什么？后来改了什么？——看复盘文化。',
    '值班怎么排？用户量最大的时段有没有发布限制？——问清强度。',
  ],
  red: [
    '面试中让你下载不明安装包、运行陌生仓库的“测试项目”，或者让你连接自己的钱包签名。',
    '要求你用个人钱包“先垫付测试资金”或“帮忙收款转账”。',
    '公司说不清主体和注册地，只用 Telegram 联系，没有正式邮箱和合同。',
    '团队对“用户被钓鱼”的态度是“那是用户自己的事”，没有任何风险提示和应急流程。',
  ],
  check: [
    '能说清自托管钱包后端负责什么、不能做什么。',
    '能画出多供应商 RPC 网关，说出“块号钉住”和“按最终性缓存”两条规则。',
    '能画出首页资产服务的架构，说出 rebase 代币和内部转账两个坑。',
    '能从一份回执解析出 Swap 的两条资产变化，包括拿到原生 ETH 的情况。',
    '能按 (from, nonce) 判断 replaced、dropped 和卡在前一个 nonce。',
    '能说出 ERC-4337 UserOperation 和普通交易在状态跟踪上的三点不同。',
    '能在 45 分钟内写出本页实操题，并说出它的局限。',
    '能解释 Permit 为什么模拟看不出来，以及该怎么展示。',
  ],
  sources: [
    ['OKX：Staff/Senior Java Engineer, OKX Web3 Wallet（资产同步、交易构建、状态跟踪、新链接入）', 'https://job-boards.greenhouse.io/okx/jobs/7821268003'],
    ['Binance：Backend Engineer, Java - Web 3 Wallet', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002679101'],
    ['Gate：Web3 研发工程师（资深）— 钱包方向', 'https://jobs.lever.co/gate/895f9630-5b85-4785-88c8-40b5ff077ef0'],
    ['rebase 招聘帖：区块链基础设施公司招“资深钱包后端开发工程师”（交易模拟、状态管理、重组处理）', 'https://github.com/rebase-network/who-is-hiring/issues/1027'],
    ['imToken：Senior Backend Engineer（多链解析与索引、行情聚合、钱包 API）', 'https://careers.token.im/en/senior-backend-engineer'],
    ['Glassdoor：Binance 后端面经汇总', 'https://static.glassdoor.sg/Interview/Binance-Backend-Engineer-Interview-Questions-EI_IE1816824.0,7_KO8,24.htm'],
    ['Coinbase：How Coinbase interviews for engineering roles', 'https://www.coinbase.com/blog/how-coinbase-interviews-for-engineering-roles'],
  ]
});
})();
