/* ---------- M20 前端与客户端 · DApp 前端：M20.2 Web3 全栈工程师 ---------- */
(() => {
CUR = 'm20-2';
roleGuide({ id: 'm20-2', uid: 'job-web-full', role: 'Web3 全栈工程师', nav: 'Web3 全栈工程师', title: 'M20.2 Web3 全栈工程师：面试指导', desc: '从合约事件做到页面：选索引方案、处理重组和索引延迟、划分“读链”和“读 API”、uint256 跨层存储、合约钱包验签；11 道高频题',
  alias: ['Full Stack Engineer (Web3)', 'Staff Fullstack Engineer', 'Senior Full Stack Software Engineer', '全栈工程师（偏前端）', 'Web3 Full Stack Developer'],
  week: ['拿一个产品需求，自己拆成合约读写、索引表、API 和页面四块。', '给索引服务加一个新事件，补数据库表和回填脚本。', '写 GraphQL 或 REST 接口，让前端用它替换直接打 RPC 的历史和统计类读请求。', '查一次“页面数字和链上对不上”：比对索引延迟、重组和缓存。', '轮值看 Sentry 和 Grafana，修前后端报错。'],
  not: '不以合约为主，只读懂并调用，写和审合约是 <a href="#m19-1">M19.1 DeFi 协议合约工程师</a>；不做清算机器人和报价路由，那是 <a href="#m18-5">M18.5 DEX 聚合交易与路由后端工程师</a>；比 <a href="#m20-1">M20.1 Web3 前端开发工程师（DApp 方向）</a> 多管后端和数据，比 <a href="#m25-2">M25.2 链上数据工程师 / 链上数据开发工程师</a> 多管页面。交易所里叫“Node.js 全栈”的岗位多数做运营活动和后台，不碰链。',
  duties: [
    ['Morpho：负责从 React / Next.js 前端、GraphQL / REST API 到链上数据索引器的端到端交付，保证亚秒级响应', '给借贷市场页面设计 API；索引器按事件更新仓位表；加缓存把 p95 压下来', '系统设计：给借贷协议做一个“我的仓位”页面，哪些数据读链、哪些走 API，怎么保证新鲜', '一个 Ponder 或 The Graph 索引加 Next.js 页面的完整作品（<a href="#m16-3">M16.3</a>）'],
    ['Morpho：设计给集成方用的 API 和 SDK，处理 15 条以上链的数百万事件', '定 API 版本规则；多链事件进同一套表；重组时回滚已写数据', '问重组后索引怎么回滚；问多链同一个合约地址怎么区分；问 <code>eth_getLogs</code> 回填怎么分段', '本篇实操题 2：能处理重组的区块跟随器，附测试'],
    ['VanEck：开发并集成 Solidity 合约和 Web3 API，用 Subgraph 等方式索引合约事件，Node.js 后端', '读懂合约后写部署脚本和前端调用层；写子图映射；后端存 PostgreSQL', '现场读一段 Solidity，说前端要调哪些函数、要监听哪些事件；问 uint256 在数据库和 JSON 里怎么存', '一个带子图和测试的 ERC-20 或金库小项目（<a href="#m04-10">M04.10</a>）'],
    ['ether.fi：端到端交付产品功能：链上资产报表、DApp 界面、转账、通知系统', '从需求到上线一个人负责；和设计对范围；上线后看采用率和错误率', '问你独立上线过的一个功能：拆解、取舍、指标；系统设计“到账通知”', '一个有真实用户的上线作品和它的数据'],
    ['中文团队全栈（偏前端）：主导 Chrome 扩展和多链（Solana、EVM）接入，用 Node.js 做链上数据同步、交易解析、API 聚合', '写扩展的内容脚本和后台脚本；Node 服务解析交易并推给前端', '问交易构造和签名流程；问 SIWE 登录后端怎么验签，合约钱包为什么失败', '本篇实操题 1：同时支持 EOA 和合约钱包的 SIWE 验签'],
  ],
  lv: ['中级（ether.fi、VanEck 要 5 年以上，VanEck 其中 2 年 Web3）：React / Next.js 加一门后端语言，SQL，能读 Solidity，会用一种索引方案。', '资深 / Staff（Morpho 要 8–10 年以上）：多考整条链路的架构和性能（API p95、缓存、查询优化）、多链和重组、SDK 设计、可观测性和事故处理，以及带 5–10 个工程师定标准。'],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 15–30 分钟', '动机、前后端各占多少、有没有独立上线过功能、远程与时区、英文沟通', '说不清自己前端和后端各做了什么；没有一个能打开的作品'],
    ['技术一面：全栈基础', '视频 60 分钟', 'React / Next.js、Node.js 或 Go、SQL 与索引、HTTP 缓存；Web3 部分问 bigint、事件和日志', '数据库里用 <code>bigint</code> / <code>double</code> 存代币金额；说不清事件和日志的关系'],
    ['在线编码或 take-home', '现场 60–90 分钟；或带回家半天', '索引一个合约的事件写进数据库，再出一个接口和页面；或读一段合约写调用层', '只做顺利路径：没有回填、没有重组处理、没有幂等写入'],
    ['技术二面：系统设计 + 项目深挖', '60–90 分钟', '“我的仓位”页面、到账通知、多链 API；索引延迟和重组；p95 和缓存', '把所有数据都塞进 API 或都直接读链，说不出划分标准；没有监控'],
    ['负责人 / 文化面', '30–45 分钟', '端到端负责的经历、和合约及设计的协作、一次线上事故', '事故复盘只讲“修好了”，讲不出影响面和预防'],
  ],
  roundsNote: '<p>Web3 全栈岗的公开面经很少，各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向：索引与重组、读链和读 API 的划分、API 性能、能读懂 Solidity、签名登录。Morpho 这类协议团队的全栈岗偏数据和 API，常把“处理多少条链、多少事件、亚秒级响应”写进 JD；ether.fi 这类产品团队更看重从需求到上线的端到端交付。资深岗普遍会深挖你写过的索引器和一次线上事故。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '复习 DApp 前端分层、读写合约和交易状态，确认前端部分没有短板', ['m03-1', 'm03-3', 'm03-5']],
      ['第 3–4 天', '事件与日志、索引方案对比；用 Ponder 或 The Graph 索引一个金库合约的存取事件', ['m04-10', 'm16-3']],
      ['第 5–6 天', '重组与确认：区块哈希链、回滚、确认数；做完本篇实操题 2', ['m01-4', 'm04-10']],
      ['第 7–8 天', 'API：多链键设计、游标分页、缓存与 p95；把页面的历史和统计改为读自己的 API', ['m03-9', 'm10-7']],
      ['第 9–10 天', '签名登录后端：nonce、域名校验、ERC-1271 / 6492；做完本篇实操题 1', ['m03-6', 'm08-8']],
      ['第 11–14 天', '把以上串成一个作品（合约 + 索引 + API + 页面）；按本页 11 题和模拟面试自问自答', ['m16-2', 'm16-3', 'm16-4']],
    ],
    w4: [
      ['第 1 周', '链上基础和合约阅读：交易、事件、ERC-20 / ERC-4626；能读懂一份金库合约', ['m01-4', 'm02-1', 'm02-3', 'm03-3']],
      ['第 2 周', 'DApp 前端：连接、读写、精度、交易状态、签名', ['m03-2', 'm03-4', 'm03-5', 'm03-6', 'm03-7']],
      ['第 3 周', '索引与数据：索引方案、重组、回填、API 和缓存；做出“我的仓位”页面', ['m04-10', 'm16-3', 'm03-9']],
      ['第 4 周（前半）', '毕业项目式的完整作品：设计、实现、上线和监控', ['m16-1', 'm16-2', 'm16-4']],
      ['第 4 周（后半）', '整理作品 README 和简历；按本页 11 题和模拟面试各过两遍', ['m16-5']],
    ]
  },
  list: [
    /* ---------- 合约与索引基础 ---------- */
    { sub: '合约与索引基础', q: '页面要展示一个金库的历史存取记录和每日 TVL。直接读链、The Graph 子图、Ponder 这类自托管索引框架、完全自建索引，怎么选？', lv: '初', type: '八股',
      pts: ['直接读链（<code>eth_call</code>）只适合“当前状态”：余额、份额价格、授权。历史记录和聚合统计靠前端扫 <code>eth_getLogs</code> 既慢又贵，还受 RPC 的范围限制。', 'The Graph 子图：用 AssemblyScript 写事件映射，平台负责同步、重组处理和 GraphQL 查询；上手快，适合查询模式简单的场景，但映射逻辑受限，复杂聚合和跨数据源关联不方便。', 'Ponder 这类框架：用 TypeScript 写处理函数，数据进你自己的 PostgreSQL，自带重组处理和回填；可以直接写 SQL 和自定义 API，代价是要自己运维。', '完全自建：自己跟块、解码日志、处理重组，灵活度最高，适合多链、高吞吐或要和链下数据深度关联的团队；工作量和出错面也最大。', '选型标准：查询复杂度、链的数量、延迟要求、团队能不能运维；写面试答案时讲清“为什么不选另外几种”。'],
      fu: ['托管的索引服务挂了，页面怎么降级？（关键操作仍直接读链；历史区域显示“暂时无法加载”，不要显示空列表。）', '同一个金库部署在 3 条链上，子图怎么组织？'],
      trap: '让前端在浏览器里从部署区块开始扫 <code>eth_getLogs</code> 拼出历史记录。用户多了 RPC 必然被限流，换一台设备还要重扫。', ref: ['m04-10', 'm03-3'] },
    { sub: '合约与索引基础', q: '现场给你一个 ERC-4626 金库合约。前端要调哪些函数？要索引哪些事件？哪些数字前端能自己算、哪些必须问合约？', lv: '初', type: '八股',
      pts: ['读：<code>asset()</code>、<code>totalAssets()</code>、<code>balanceOf(user)</code>（份额）、<code>convertToAssets(shares)</code>；下单前用 <code>previewDeposit</code> / <code>previewRedeem</code> 预估，用 <code>maxDeposit</code> / <code>maxWithdraw</code> 做上限校验。', '写：<code>deposit(assets, receiver)</code>、<code>mint</code>、<code>withdraw(assets, receiver, owner)</code>、<code>redeem(shares, receiver, owner)</code>；存入前要先对底层资产 approve 金库。', '事件：标准定义了 <code>Deposit(sender, owner, assets, shares)</code> 和 <code>Withdraw(sender, receiver, owner, assets, shares)</code>，份额本身是 ERC-20，转让走 <code>Transfer</code>。索引用户份额要同时处理这三种事件，否则用户转走份额后数据就错了。', '必须问合约的：preview 系列包含了手续费和取整规则，前端不要用 <code>totalAssets / totalSupply</code> 自己算后直接当成交结果；能自己算的只是展示用的近似值，例如份额价格走势。', '再看非标准部分：有没有暂停、存款上限、提款冷却期、自定义错误，这些决定了页面要有哪些状态。'],
      fu: ['为什么 ERC-4626 规定 <code>previewDeposit</code> 要向下取整、<code>previewMint</code> 要向上取整？（舍入总是对金库有利，防止被反复存取套利。）', '金库刚部署、份额很少时有什么已知攻击？前端要不要管？（通胀攻击：首个存款人捐赠资产抬高份额价格；主要靠合约防，前端可以对极小的预估份额给出警告。）'],
      trap: '只索引 Deposit 和 Withdraw，忽略份额的 Transfer；或者用 <code>totalAssets / totalSupply</code> 乘以输入金额，当作用户会拿到的份额。', ref: ['m03-3', 'm03-5'] },
    { sub: '合约与索引基础', q: '一个 uint256 的代币金额，要从合约事件一路走到数据库、API 的 JSON 和页面。每一层用什么类型存？', lv: '初', type: '八股',
      pts: ['uint256 最大约 1.16 × 10<sup>77</sup>，十进制 78 位。JS 的 number 只有 53 位有效精度，数据库的 <code>bigint</code> 只有 64 位，都装不下。', '数据库：PostgreSQL 用 <code>NUMERIC(78, 0)</code> 存原始整数，不存换算后的小数；decimals 单独存在代币表里。', 'API：JSON 里用十进制字符串（<code>"1500000"</code>）；JS 的 <code>JSON.stringify</code> 遇到 bigint 会直接抛 TypeError，要显式转字符串；GraphQL 用自定义的 BigInt 标量，序列化成字符串。', '前端：拿到字符串后 <code>BigInt()</code>，计算全程 bigint，只在显示时按 decimals 格式化。', '聚合：SQL 里对 NUMERIC 求和是精确的；如果要算美元价值，用 NUMERIC 或者在应用层用定点运算，最后再四舍五入显示。'],
      fu: ['ORM 默认把 NUMERIC 映射成 JS number，会发生什么？怎么配？', '要按金额排序和分页，字符串类型的金额能排序吗？（数据库里是 NUMERIC 就能；JSON 里的字符串只用于传输。）'],
      trap: '数据库字段用 <code>double precision</code> 或 <code>bigint</code>，测试数据都是小额所以没发现；第一笔 18 位精度的大额存款进来就溢出或丢精度。', ref: ['m03-4', 'm04-10'] },
    /* ---------- 读链与读 API ---------- */
    { sub: '读链与读 API', q: '给借贷协议做“我的仓位”页面。哪些数据直接读链、哪些走自己的 API？说出你的划分标准。', lv: '中', type: '系统设计',
      pts: ['标准一：会直接驱动用户签名操作的数字，读链。健康因子、可借额度、余额、授权、当前抵押和负债，这些在用户点按钮前要是最新区块的值，提交前还要再模拟一次。', '标准二：历史、聚合和跨实体的数据，走 API。用户在哪些市场有仓位（要扫全部市场才知道）、历史存取、利率曲线、累计收益、美元估值，前端读链做不了或代价太大。', '标准三：两边都有的数字，以链为准。API 返回时带上 <code>indexedBlock</code>，前端发现它落后于当前区块太多时标注“数据更新中”。', '组合方式：API 先给出“用户有仓位的市场列表”，前端再对这几个市场 multicall 读实时数据；API 不可用时，关键操作仍能用（读链 + 本地缓存的市场列表）。', '缓存：读链数据按区块失效；API 数据带 <code>Cache-Control</code> 和较短的 <code>stale-while-revalidate</code>；用户自己的交易确认后两边都要失效。'],
      fu: ['如果 API 和链上的健康因子不一致，用户以哪个为准？界面怎么提示？', '用户有 40 个市场的仓位，前端读链要多少个请求？怎么压？'],
      trap: '为了“快”把健康因子也走 API。索引器落后几个区块时，用户会按过期的数字去借款或提款，最坏情况被清算。', ref: ['m03-3', 'm04-10', 'm16-3'] },
    { sub: '读链与读 API', q: '索引器落后链上 30 个区块，页面却显示“存款已确认”，用户去看自己的余额却没变。你怎么设计，让用户看到的状态既快又不出错？', lv: '高', type: '系统设计',
      pts: ['把“状态”分开定义：已广播（拿到 hash）、已上链（有回执，1 个确认）、已确认（达到 N 个确认，或所在区块不晚于链的 finalized 区块）、已入库（索引器已处理到这个区块）。页面只能对用户说真话。', '快：交易状态由前端自己追回执，不等索引器；回执一到就显示“已上链”，并用乐观记录把这笔存款插到历史列表顶部，标注“处理中”。', '准：余额和仓位数字以读链为准，不从索引数据推导；历史列表里乐观记录在索引器处理到该区块后被真实记录替换（按 chainId + txHash + logIndex 去重）。', '“已确认”的口径要写清：以太坊主网可以用 <code>finalized</code> 区块标签（正常情况下约 2 个 epoch，十几分钟）；OP Stack 这类 L2 的 finalized 要等 L1 最终确认，更慢，产品上常用“若干确认”作为展示口径。', '监控：索引延迟（链头 − 已索引区块）按链设告警，例如超过 1 分钟；API 响应带 <code>indexedBlock</code>，前端据此显示“数据更新中”。'],
      fu: ['用户关掉页面再打开，乐观记录还在吗？存哪？（localStorage，按 chainId + 账户为键；或后端记录用户提交的 hash。）', '为什么不能等索引器处理完再告诉用户“已上链”？'],
      trap: '前端只看 API：API 里没有这笔交易就显示“处理中”，有了就显示“已确认”。这把索引延迟直接暴露给用户，还把“入库”和“确认”混为一谈。', ref: ['m03-7', 'm04-10'] },
    { sub: '读链与读 API', q: '上线一周后，RPC 服务商账单涨了 8 倍，高峰时开始返回 429。前端和你的索引服务都在用同一个 RPC Key。你怎么查、怎么修？', lv: '中', type: '场景排障',
      pts: ['先拆来源：给前端和后端分别用不同的 Key 或项目，按方法统计请求量（<code>eth_call</code>、<code>eth_getLogs</code>、<code>eth_blockNumber</code>）。很多时候大头是索引器的回填或者前端的轮询，而不是用户真实操作。', '前端：同一区块的读合并成 multicall；不变的数据长缓存；不可见标签页停止轮询；历史和统计改读自己的 API，不在浏览器里扫日志。', '索引服务：回填按区块范围分段并限速，和实时跟块分开配额；跟块用 <code>newHeads</code> 订阅或按出块间隔轮询，不要每秒打 <code>eth_blockNumber</code>；能用 <code>blockHash</code> 精确取日志就不要反复扫范围。', 'API 层：热门接口按区块缓存，多个用户同时请求同一市场数据时只查一次（请求合并）。', '容错：transport 配多个 RPC 做 fallback，429 时指数退避；RPC 全挂时页面显示“网络异常”，不要显示余额为 0。'],
      fu: ['为什么回填和实时跟块要用不同的 RPC 配额？', '前端的 RPC Key 被别人拿去用了，怎么发现、怎么限制？'],
      trap: '只想着“换个更贵的 RPC 套餐”，不拆来源。前后端共用一个 Key 时，回填一跑起来就把用户的请求一起挤掉。', ref: ['m03-9', 'm03-3', 'm04-10'] },
    /* ---------- 索引、重组与 API ---------- */
    { sub: '索引、重组与 API', q: '遇到 2 个区块的重组，你的数据库里已经写了被回滚的存款记录，还给用户发了“到账”通知。怎么发现？怎么修正？以后怎么防？', lv: '高', type: '场景排障',
      pts: ['发现：索引器每处理一个区块都存（区块号，区块哈希）；处理下一个区块时比对它的 <code>parentHash</code> 和本地上一个区块的哈希，不一致就是发生了重组。只按区块号跟块的索引器发现不了。', '修正：从本地最新区块往回找，直到某个区块的哈希和链上一致（分叉点）；在一个数据库事务里删除分叉点之后写入的所有记录和区块头，再从分叉点之后重新处理。每条事件记录都要带 block_number 和 block_hash，才能精确删除。', '派生数据：累计 TVL、用户余额这类聚合表，要么按区块存增量、回滚时一起删，要么回滚后从明细重新计算；不要只改明细不改聚合。', '通知：已经发出的“到账”要发更正；根本上，到账类通知应该等到确认数达到阈值（或 finalized）再发，未确认时界面只显示“已上链”。', '框架：Ponder、The Graph 自带重组处理，但仍要确认你的自定义逻辑（外部 API 调用、通知、缓存）有没有在回滚时撤销。'],
      fu: ['以太坊主网合并后还会有重组吗？L2 上呢？（主网偶有 1–2 个区块的重组，finalized 之后不会；L2 的排序器在提交到 L1 前也可能重排。）', '重组深度超过你保留的区块哈希窗口怎么办？（停止索引并告警，人工介入；窗口至少覆盖到 finalized。）'],
      trap: '用 <code>(txHash)</code> 做唯一键就以为“重复写不了”。重组后同一笔交易可能被打包进另一个区块，旧记录的区块号和哈希都是错的；而被丢弃的交易记录根本不会被覆盖。', ref: ['m04-10', 'm01-4'] },
    { sub: '索引、重组与 API', q: '新接一个合约，要从它两年前的部署区块开始回填事件。<code>eth_getLogs</code> 一次请求整个范围直接报错。你怎么写回填？', lv: '中', type: '场景排障',
      pts: ['原因：RPC 服务商普遍限制单次 <code>eth_getLogs</code> 的区块范围或返回条数（具体数字各家不同，常见是几千个区块或 1 万条日志），超过就报错或超时。', '分段：按固定区块数切片（例如 2,000），遇到“结果太多”的错误就把这一段对半再试，成功后再逐步放大；每段之间限速。', '断点续跑：每条链、每个合约存一个 checkpoint（已完成到的区块），每段写入成功后更新；进程重启从 checkpoint 继续。', '幂等写入：以（chainId，txHash，logIndex）为唯一键做 upsert，某一段重跑不会产生重复记录。', '和实时跟块衔接：回填只跑到“当前 finalized 区块”，之后交给实时跟块逻辑（它负责重组）；两部分共用同一套解码和写入代码。'],
      fu: ['回填期间页面要怎么显示？（显示“历史数据同步中，已到某日期”，不要显示成“没有记录”。）', '只关心某个用户的事件，能不能让 RPC 帮你过滤？（indexed 参数可以作为 topic 过滤。）'],
      trap: '把分段大小写死，遇到一段事件特别密集（例如空投那天）就一直失败；或者没有 checkpoint，跑到 80% 崩了只能从头再来。', ref: ['m04-10', 'm03-3'] },
    { sub: '索引、重组与 API', q: '给集成方设计一个多链的仓位 API（GraphQL 或 REST），要支持 15 条以上的链，p95 在 1 秒以内。你怎么设计键、分页、版本和缓存？', lv: '中', type: '八股',
      pts: ['键：所有实体都带 chainId，合约和用户的标识是（chainId，address），地址统一存小写或统一存校验和格式。同一个地址在不同链上是不同实体，同一个合约地址在两条链上也可能是两份不同的代码。', '分页：用游标而不是 offset。按（block_number，log_index）或自增 id 作为游标，新数据插入时翻页不会错位、不会重复。', '版本：URL 或 schema 带版本（<code>/v1</code>）；字段只增不删，废弃字段先标记，给集成方迁移期；GraphQL 用 <code>@deprecated</code>。', '性能：热点查询加合适的复合索引；GraphQL 的嵌套字段用 DataLoader 合并查询，避免 N+1；响应按“最新已索引区块”缓存，区块推进时失效。先测 p95，找到最慢的几个查询再优化。', '可观测：每个响应带 <code>indexedBlock</code> 和链 id；按接口和链统计 p95、错误率、索引延迟。'],
      fu: ['SDK 应该直接封装这个 API，还是也提供读链的方法？各有什么好处？', 'GraphQL 被人写了一个深度嵌套的查询把数据库打满，怎么防？（限制查询深度和复杂度、超时、持久化查询。）'],
      trap: '表里只用 address 做主键，第二条链上线后数据互相覆盖；或者用 offset 分页，数据实时插入时集成方翻页拿到重复或漏掉的记录。', ref: ['m10-7', 'm03-9'] },
    { sub: '索引、重组与 API', q: '设计一个“到账通知”系统：用户的地址收到存款或转账时，推送 App 通知和邮件。', lv: '中', type: '系统设计',
      pts: ['数据来源：索引器处理事件时，在同一个数据库事务里写一条待通知记录（outbox），保证“记录入库”和“要发通知”同时成功或同时失败。', '确认后再发：通知 worker 只发送确认数达到阈值（或所在区块已 finalized）的记录；重组时索引器删除对应区块的记录，待通知记录跟着删掉，不会发出错误通知。', '幂等：以（chainId，txHash，logIndex，userId，渠道）为幂等键，worker 重启或重试不会重复推送。', '用户侧：订阅哪些地址、哪些事件、金额下限、语言和渠道；垃圾代币和极小额转账默认不推，避免地址投毒类骚扰。', '运营：发送失败重试加退避；按渠道统计送达率和延迟；第三方推送服务故障时排队等待，不丢消息。'],
      fu: ['用户想要“秒级到账提醒”，又不想收到被重组的假通知，怎么取舍？（先发“已上链，等待确认”，确认后再更新为“已到账”。）', '同一个用户在 5 条链上都有地址，通知怎么合并？'],
      trap: '索引器收到事件就直接调推送接口：推送失败就丢了，重组了也收不回来，重启时还会重复推送。', ref: ['m04-10', 'm16-4'] },
    /* ---------- 签名登录 ---------- */
    { sub: '签名登录', q: '线上出现：EOA 用户登录正常，用 Safe 等合约钱包的用户签名总是验证失败。你怎么查、怎么修？', lv: '高', type: '场景排障',
      pts: ['先看后端验签方式：如果用 <code>ecrecover</code> 或只恢复地址比对，合约钱包没有私钥，恢复出来的地址永远对不上。', '修法：用 ERC-1271，调合约钱包的 <code>isValidSignature</code>；viem 的 <code>publicClient.verifyMessage</code> / <code>verifySiweMessage</code> 已封装好，同时支持 EOA 和合约钱包。', '还没部署的智能账户（反事实地址）用 ERC-6492 包装签名，验签库要支持。', 'ERC-1271 验签要读链：后端的 publicClient 要连到 SIWE 消息里 Chain ID 对应的那条链，链不对就查不到合约。', '补测试：EOA、已部署合约钱包、未部署智能账户三类签名都要有用例。'],
      fu: ['EIP-7702 让 EOA 也能带代码，验签逻辑要不要变？', '合约钱包的签名为什么比 EOA 签名更“贵”？（验签要发 eth_call 读链。）'],
      trap: '认为“ecrecover 能覆盖所有用户”。合约钱包要用 ERC-1271。', ref: ['m03-6', 'm08-8'] },
  ],
  hands: [
    { t: '手写：SIWE 登录的后端验签（同时支持 EOA 和合约钱包）', time: '30 分钟',
      prompt: '<p>前端岗常被要求补上登录的后端部分，或者在二面讲清楚它。用 viem 写两个函数：</p><ul><li><code>issueNonce()</code>：生成一次性 nonce，5 分钟过期。</li><li><code>login(message, signature)</code>：校验 nonce（一次性）、域名、链、过期时间，然后验签，返回登录的地址和链。</li><li>必须同时支持 EOA、已部署的合约钱包（ERC-1271）。验收：同一签名第二次登录失败；钓鱼域名、过期消息失败；合约钱包的主人签名成功，别人签名失败。</li></ul>',
      ans: () => `<p>思路：先把 nonce 删掉再验证，保证同一签名不能用两次；字段校验用 <code>validateSiweMessage</code>；验签交给 <code>publicClient.verifySiweMessage</code>，它对 EOA 走签名恢复，对合约钱包调 <code>isValidSignature</code>（ERC-1271），对未部署的智能账户支持 ERC-6492。因为要读链，每条支持的链都要有自己的 publicClient。</p>${code('ts', `
import { createPublicClient, http, type Hex, type PublicClient } from 'viem';
import { generateSiweNonce, parseSiweMessage, validateSiweMessage } from 'viem/siwe';

const DOMAIN = process.env.SIWE_DOMAIN ?? 'app.example.com';
// 每条支持的链一个 publicClient：ERC-1271 / 6492 验签要在消息里写的那条链上读合约
const clients: Record<number, PublicClient> = {
  31337: createPublicClient({ transport: http(process.env.RPC_31337 ?? 'http://127.0.0.1:8545') }),
};

// 生产用 Redis 并设 TTL；这里用 Map 演示
const nonces = new Map<string, number>(); // nonce -> 过期时间(ms)
const NONCE_TTL = 5 * 60_000;

export function issueNonce(now = Date.now()): string {
  const n = generateSiweNonce();
  nonces.set(n, now + NONCE_TTL);
  return n;
}

export async function login(message: string, signature: Hex, now = new Date()) {
  const m = parseSiweMessage(message);
  if (!m.nonce || !m.address || !m.chainId) throw new Error('消息字段不全');

  // 1. nonce 一次性：先删再验，同一条签名重放第二次一定失败
  const exp = nonces.get(m.nonce);
  nonces.delete(m.nonce);
  if (!exp || exp < now.getTime()) throw new Error('nonce 无效或已过期');

  // 2. 校验消息内容：域名必须是自己，链必须支持，必须带过期时间
  const client = clients[m.chainId];
  if (!client) throw new Error('不支持的链');
  if (!m.expirationTime) throw new Error('消息必须带 Expiration Time');
  if (!validateSiweMessage({ message: m, domain: DOMAIN, nonce: m.nonce, time: now }))
    throw new Error('域名、nonce 或时间不符');

  // 3. 验签：EOA 走签名恢复；合约钱包走 ERC-1271；未部署的智能账户走 ERC-6492
  const ok = await client.verifySiweMessage({ message, signature, domain: DOMAIN, nonce: m.nonce, time: now });
  if (!ok) throw new Error('签名无效');

  return { address: m.address, chainId: m.chainId }; // 之后签发 HttpOnly 会话 Cookie
}
`)}<p>怎么验证：本地起 <code>anvil</code>，用默认账户签 EOA 消息；再部署一个最小的 ERC-1271 合约钱包（<code>isValidSignature</code> 里用 <code>ecrecover</code> 比对 owner），以合约地址为 address 拼消息、由 owner 签名。四组断言：EOA 成功且重放失败；域名写成 <code>app-example.com</code> 失败；过期消息失败；合约钱包 owner 签名成功、其他账户签名失败。注意 SIWE 消息里的地址要用 EIP-55 校验和格式（viem 的 <code>getAddress</code>）。</p><p>还缺什么（面试时主动说出来加分）：nonce 存 Redis 要用原子的“取出并删除”（如 <code>GETDEL</code>），否则并发请求可能同时通过；会话 Cookie 设 HttpOnly、Secure、SameSite；钱包里切换账户后，前端要主动登出；按 IP 和地址限流，防止有人刷 nonce。</p>`,
      rubric: ['防重放：nonce 由后端生成、一次性、先删后验，并能说出并发下的原子性问题。', '字段校验：domain、chainId、过期时间都校验，并能解释为什么要校验 domain。', '覆盖合约钱包：知道 ERC-1271 和 ERC-6492，知道验签要连到消息里那条链。', '会话安全：登录后用 HttpOnly Cookie，而不是把签名或地址存在 localStorage 当凭证。'] },
    { t: '手写：能处理重组的区块跟随器（TypeScript + viem）', time: '40 分钟',
      prompt: '<p>为一个金库合约的 <code>Deposit</code> 事件写实时索引的核心一步 <code>step()</code>：</p><ul><li>每次调用最多处理一个新区块，把区块头（号、哈希、父哈希）和这个区块里的 Deposit 事件在一个事务里写入。</li><li>发现新区块的 <code>parentHash</code> 和本地最新区块的哈希不一致时，判定为重组：回退本地最新区块（删除它的区块头和事件），下一轮再比。</li><li>存储层只给接口，不用真的连数据库。再写一个函数，按确认数给出一笔存款的展示状态。</li></ul>',
      ans: () => `<p>思路：本地保存一条“区块哈希链”，每处理一个新区块都检查它是否接在本地最新区块后面。接不上说明本地最新区块已经不在主链上，回退一个再比，直到接上为止；回退和写入都按区块整块进行，所以事件表永远和区块表一致。取日志时用 <code>blockHash</code> 而不是区块号范围，保证拿到的就是这个区块的日志，不会混入重组后另一个同号区块的日志。</p>${code('ts', `
import { createPublicClient, http, parseAbiItem, type Address, type Hash } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http(process.env.RPC_URL) });
const Deposit = parseAbiItem('event Deposit(address indexed sender, address indexed owner, uint256 assets, uint256 shares)');

export type Row = {
  chainId: number; blockNumber: bigint; blockHash: Hash;
  txHash: Hash; logIndex: number; owner: Address;
  assets: string; shares: string; // uint256 存十进制字符串，数据库里是 NUMERIC(78, 0)
};
export interface Store {
  tip(): Promise<{ number: bigint; hash: Hash } | null>;
  // 一个事务：写区块头 + 该区块的全部事件；事件以 (chainId, txHash, logIndex) 为唯一键
  saveBlock(b: { number: bigint; hash: Hash; parentHash: Hash }, rows: Row[]): Promise<void>;
  // 一个事务：删除该区块头和它写入的全部事件（以及由它派生的聚合增量）
  dropBlock(number: bigint): Promise<void>;
}

export async function step(store: Store, vault: Address, start: bigint): Promise<'idle' | 'advanced' | 'reorg'> {
  const head = await client.getBlockNumber();
  const tip = await store.tip();
  const next = tip ? tip.number + 1n : start;
  if (next > head) return 'idle';

  const block = await client.getBlock({ blockNumber: next });
  if (tip && block.parentHash !== tip.hash) {
    await store.dropBlock(tip.number); // 本地最新块已不在主链：回退一个，下一轮继续比
    return 'reorg';
  }
  // 按 blockHash 取日志：只拿这个区块的，不会混入同号的另一个区块
  const logs = await client.getLogs({ address: vault, event: Deposit, blockHash: block.hash });
  const rows: Row[] = logs.map(l => ({
    chainId: base.id, blockNumber: block.number, blockHash: block.hash,
    txHash: l.transactionHash!, logIndex: l.logIndex!, owner: l.args.owner!,
    assets: l.args.assets!.toString(), shares: l.args.shares!.toString(),
  }));
  await store.saveBlock({ number: block.number, hash: block.hash, parentHash: block.parentHash }, rows);
  return 'advanced';
}

// 展示状态：确认数够了才叫“已确认”；N 按链和金额定，大额可以改为等 finalized
export function depositStatus(head: bigint, blockNumber: bigint, need = 12n): '已上链' | '已确认' {
  return head - blockNumber + 1n >= need ? '已确认' : '已上链';
}
`)}<p>运行方式：外层循环反复调用 <code>step()</code>，返回 idle 时等待一个出块间隔，advanced 和 reorg 时立刻继续。启动时如果本地为空，从合约部署区块开始；历史部分最好先用分段回填跑到 finalized 区块，再交给它跟块。</p><p>怎么测重组：本地起 <code>anvil</code>，部署金库，用 <code>evm_snapshot</code> 记下某个高度，挖两个带存款的区块并让索引器处理；再 <code>evm_revert</code> 回到快照，挖两个不同内容的区块。断言：索引器返回两次 reorg，旧的两笔存款被删除，新区块的存款被写入，区块表的哈希和链上一致。</p><p>还缺什么（面试时主动说出来加分）：回退要有上限，超过保留窗口（至少到 finalized）就停止并告警，不能无限往回删；每次只前进一个区块太慢，追块时可以批量取区块头、先校验哈希链再批量取日志；<code>getBlock</code> 和 <code>getLogs</code> 之间如果节点切换导致数据不一致，要能重试；同一套逻辑跑多条链时，每条链一份 checkpoint 和配置。</p>`,
      rubric: ['重组检测：比较 parentHash 和本地最新区块哈希，而不是只看区块号是否连续。', '一致性：区块头和事件在同一个事务里写入和删除；事件带区块号和区块哈希。', '取日志的方式：用 blockHash 精确取，能解释为什么不用区块号范围。', '数值：uint256 以字符串或 NUMERIC 存储，没有经过 number。', '能说出回退上限、批量追块、多链 checkpoint 等下一步。'] },
  ],
  proj: {
    best: [
      ['金库全栈作品：合约 + Ponder / 子图索引 + API + Next.js 页面，附重组测试', '你能把一条功能从合约事件做到页面，并且处理了重组和索引延迟', ['m16-2', 'm16-3', 'm16-4']],
      ['“我的仓位”页面：读链和读 API 分工明确，API 带 indexedBlock，页面会提示数据延迟', '你有清楚的数据划分标准，不会让用户按过期数字操作', ['m03-3', 'm04-10']],
      ['SIWE 登录 + 合约钱包验签的小全栈', '你懂签名标准，知道 EOA 之外还有合约钱包和智能账户', ['m03-6', 'm08-8']],
    ],
    resume: '<ul><li>独立完成一个 ERC-4626 金库产品的全栈实现：Ponder 索引存取和份额转让事件进 PostgreSQL（金额 NUMERIC(78,0)），REST API 带 indexedBlock 与游标分页，Next.js 页面实时数据读链、历史和统计读 API；重组用 anvil 快照回滚测试覆盖。</li><li>为多链回填实现自适应分段（遇到范围超限自动对半）和断点续跑，30 万个区块的回填从多次中断变为一次跑完，耗时约 40 分钟（本地 RPC 口径，数字以你自己的实测为准）。</li><li>实现 SIWE 登录后端：一次性 nonce、域名与过期校验，用 ERC-1271 / ERC-6492 支持 Safe 和未部署的智能账户。</li></ul>',
    avoid: [
      '写“全栈”，但作品的后端只是一个转发 RPC 的代理，没有自己的数据和接口。',
      '数据库里用 double 或 64 位整数存代币金额。',
      '索引器没有任何重组处理，README 也不提；面试官一问就露底。',
      '把 The Graph、Ponder、Subsquid、Goldsky 全列为“精通”，说不清各自的取舍。',
      '作品仓库里提交了私钥、RPC Key 或数据库密码。',
    ]
  },
  mock: { scene: '技术二面 · 75 分钟 · DeFi 协议全栈组', turns: [
    ['面', '说说你简历上的金库项目，数据是怎么从链上到页面的？'],
    ['差', '前端用 wagmi 读合约，历史记录也是前端用 getLogs 扫出来的，没有后端。', '这是 DApp 前端，不是全栈；前端扫日志在用户多时会被限流，换设备还要重扫。'],
    ['好', '分两路。实时状态（余额、份额价格、可提额度）前端直接 multicall 读链，按区块失效。历史和统计走自己的 API：Ponder 索引 Deposit、Withdraw 和份额的 Transfer 写进 PostgreSQL，API 返回时带 indexedBlock。页面发现 indexedBlock 落后太多就提示“数据更新中”。', '分工清楚，提到了份额 Transfer 这个容易漏的事件，以及数据延迟的提示。'],
    ['面', '为什么份额的 Transfer 也要索引？'],
    ['好', '份额本身是 ERC-20，用户可以把份额转给别人。只看 Deposit 和 Withdraw，转出去的份额还算在原用户名下，持仓和收益都会错。', '理解 ERC-4626 份额可转让带来的数据问题。'],
    ['面', '假设链上发生了 2 个区块的重组，你的索引会怎样？'],
    ['差', 'Ponder 会处理的，我们不用管。', '框架确实处理了自己的表，但你的自定义逻辑（通知、外部缓存、派生的聚合）它管不到；而且面试官想听你是否理解机制。'],
    ['好', 'Ponder 会按区块哈希链检测重组并回滚它管理的表，我验证过：用 anvil 的快照回滚造了一次重组，旧记录被删、新记录写入。但我们的到账通知是自己写的，所以通知只在确认数够了以后才发，未确认时只显示“已上链”；API 的缓存按区块号做键，回滚后自然失效。', '知道框架做了什么、没做什么，并且做过测试。'],
    ['面', 'p95 你们是多少？最慢的接口是什么，怎么优化的？'],
    ['好', '用户历史接口一开始 p95 约 1.8 秒，原因是按 offset 分页加上没有（owner，block_number）复合索引。改成游标分页并加索引后降到约 200 毫秒。市场统计接口按最新已索引区块缓存，区块推进才失效。这些是本地压测的数字，我在 README 里写了测试数据量和并发数。', '有数字、有根因、有口径。'],
    ['面', '最后，有 Safe 用户说登录不了，你会先看哪里？'],
    ['好', '先看后端验签。如果用的是 ecrecover 比对地址，合约钱包一定失败，要改成 ERC-1271 调 <code>isValidSignature</code>，未部署的智能账户还要支持 ERC-6492。viem 的 <code>verifySiweMessage</code> 已经封装好，但后端的 publicClient 要连到消息里那条链。', '直接定位根因并给出修法。'],
  ] },
  ask: [
    '索引是用 The Graph、Ponder 还是自建？有几条链、多少事件量？——判断入职后数据侧的工作量。',
    '前端和后端是同一个人负责一条功能，还是按层分工？——了解“全栈”的真实含义。',
    '数据出过“页面和链上对不上”的事故吗？是怎么发现和修的？——看监控和对账是否成熟。',
    'API 有外部集成方吗？版本和兼容怎么管？——了解接口变更的约束。',
    '合约是团队自己写的吗？前端和后端能不能参与合约接口的评审？——看协作方式。',
    '入职后前三个月最可能做的功能是什么？——判断岗位是否和你的方向一致。',
  ],
  red: [
    '“全栈”实际是一个人包揽合约、前端、后端、运维和社区支持，且没有任何代码评审。',
    '要求你在自己电脑上克隆运行对方的仓库或“测试脚本”，或者连接你自己的钱包签名：这是针对开发者的常见诈骗手法。',
    '公司主体和发薪主体说不清，只用代币或 USDT 发工资，没有合同。',
    '带回家作业要求做一个完整的产品功能并部署上线，时间以周计且不付费。',
  ],
  check: [
    '能说出直接读链、子图、Ponder、自建索引各适合什么，以及你会怎么选。',
    '能对着一个 ERC-4626 合约说出要调的函数和要索引的事件，包括份额的 Transfer。',
    '能说出 uint256 在数据库、JSON、前端三层分别用什么类型。',
    '能讲清“我的仓位”页面里读链和读 API 的划分标准。',
    '能区分已广播、已上链、已确认、已入库四种状态，并说出页面怎么展示。',
    '能讲清重组的检测和回滚，以及派生数据和通知怎么处理。',
    '能写出 <code>eth_getLogs</code> 的分段回填，包括自适应分段、断点和幂等。',
    '能说出多链 API 的键、分页和缓存设计。',
    '能讲清 SIWE 后端的校验项和合约钱包验签。',
  ],
  sources: [
    ['Morpho：Staff Fullstack Engineer', 'https://jobs.ashbyhq.com/morpho/c3f651fe-5df8-4aba-8db2-e936f2cdbcf6'],
    ['ether.fi：Senior Full Stack Software Engineer', 'https://jobs.ashbyhq.com/ether.fi/187143a7-922b-4622-a0d2-e5b6f4b59e4c'],
    ['Rebase 招聘帖：AI+DEX 公司全栈工程师（偏前端）', 'https://github.com/rebase-network/who-is-hiring/issues/1159'],
    ['Colony 公开的 Web App Developer take-home 题', 'https://github.com/iamsamgibbs/coding-challenge-transactions-list'],
    ['Coinbase：How Coinbase interviews for engineering roles', 'https://www.coinbase.com/blog/how-coinbase-interviews-for-engineering-roles'],
  ]
});
})();
