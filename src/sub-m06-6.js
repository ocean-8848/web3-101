/* ---------- M06 多链生态与跨链互操作（6/9）：M06.9–10 ---------- */
(() => {
CUR = 'm06-9';
addCh({ id: 'm06-9', nav: 'Move 链', title: 'M06.9 Move 链：Sui 与 Aptos', desc: '资源不能复制也不能丢：Move 的能力系统、Sui 对象模型与 Aptos 并行执行', html: `
<h1>M06.9 Move 链：Sui 与 Aptos</h1>
${meta(['用 copy、drop、key、store 四种能力解释 Move 为什么能在语言层面防止“凭空复制资产”和“资产丢失”。', '说清 Sui 的独占对象、共享对象、不可变对象分别走哪条执行路径，以及 PTB 为什么能把多步操作合成一笔原子交易。', '对比 Aptos 的“账户下存资源 + Block-STM 并行”与 EVM、Solana 的状态模型，并在 Sui 本地网络上发布一个 Move 模块。'], '前置：<a href="#m04-1">M04.1 公链全景</a>、<a href="#m06-6">M06.6 Solana 概念</a>、<a href="#m02-1">M02.1 智能合约与 EVM</a>')}
${beginner(`<p><strong>Move</strong>：一种智能合约语言，最早由 Meta（原 Facebook）的 Diem 项目设计。现在 Sui 和 Aptos 两条公链使用它的两个方言。</p>
<p><strong>结构体（struct）</strong>：把几个字段打包成一个自定义类型，例如“一枚徽章 = 编号 + 等级”。</p>
<p><strong>能力（ability）</strong>：写在结构体类型上的标签，规定这个类型的值能不能被复制、丢弃、存进链上。</p>
<p><strong>对象（object）</strong>：Sui 上的一切状态单位。每个对象有全局唯一 ID、版本号和所有者。</p>
<p><strong>并行执行（parallel execution）</strong>：多个 CPU 核同时执行同一个区块里的多笔交易，结果必须和按顺序执行完全一样。</p>`)}

<h2>1. 一句话理解</h2>
${one('Move 把资产写成“不能复制、不能随手丢掉、只能移动”的资源类型，由编译器和字节码校验器强制执行；Sui 把状态切成一个个有主人的对象，只碰自己对象的交易不用全局排队；Aptos 把资源存在账户下面，用 Block-STM 先乐观并行、冲突再重算。')}
${call('analogy', `<p>EVM 的 ERC-20 像银行的一本总账：你的余额只是账本里的一个数字，转账就是改两个数字，写错一个加减号就可能凭空多出钱。Move 的资源像实体钞票：钞票只能从一个口袋拿到另一个口袋，不能复印，也不能扔进垃圾桶后当没发生。</p>
<p>比喻的局限：Move 只保证“钞票”这个类型不被复制或丢弃，<strong>不保证你写的数学是对的</strong>。2025 年 Cetus 被盗就发生在一段整数溢出检查里，见第 6 节。</p>`)}
${art('一图看懂：资产不能复制也不能丢，对象按所有权分路', 660, 302, [
  S.zone(10, 30, 316, 226, { t: '编译器强制：Badge has key, store' }),
  S.zone(346, 30, 304, 226, { t: 'Sui：按所有权走不同路径' }),
  S.box(24, 60, 140, 66, { k: 'risk', icon: 'cross', t: 'copy', s: '不给：防增发', mono: 1 }),
  S.box(172, 60, 140, 66, { k: 'risk', icon: 'cross', t: 'drop', s: '不给：不丢失', mono: 1 }),
  S.box(24, 136, 140, 66, { k: 'ok', icon: 'check', t: 'key', s: '链上独立对象', mono: 1 }),
  S.box(172, 136, 140, 66, { k: 'ok', icon: 'check', t: 'store', s: '可转让', mono: 1 }),
  S.text(168, 232, '没有 copy 和 drop：只能移动，不能复印或随手扔', { size: 12, anchor: 'middle', dim: 1, mw: 276 }),
  S.box(360, 60, 276, 52, { k: 'ok', icon: 'person', t: '独占对象', s: '只碰自己的：快速路径，不等全局排序' }),
  S.box(360, 120, 276, 52, { k: 'warn', icon: 'users', t: '共享对象', s: '共识排序：延迟更高，热门对象会排队' }),
  S.box(360, 180, 276, 52, { k: 'tint', icon: 'lock', t: '不可变对象', s: '任何人只读：可以同时读' }),
  S.text(330, 286, '语言层：资产不能复制也不能丢；链层：只碰自己对象的交易不用全局排队', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['key', '四个能力就是四张许可证。资产类型不给 copy 和 drop，编译器就拒绝复制和随手丢弃。'],
  ['flow', 'Sui 里带 key 的结构体就是对象，所有权类型决定交易走快速路径还是共识排序。'],
  ['risk', '热门共享对象（例如大池子）是排队点。DeFi 交易多半碰共享对象，享受不到快速路径。'],
  ['limit', '这些只保护“类型不被复制或丢弃”，不保证你写的数学是对的。Aptos 则把资源存在账户下，用 Block-STM 并行。']
], '左边是 Move 的四种能力：资产类型不给 copy 和 drop，给 key 和 store。右边是 Sui 的三种对象所有权：独占对象走快速路径，共享对象走共识排序，不可变对象任何人只读。', 'm06-9')}

<h2>2. Move 的核心：资源与四种能力</h2>
${recall('<p><a href="#m04-1">M04.1 公链全景</a> 第 3.6 节已经用一张表对比过 Aptos 与 Sui 的共识和最终性。本篇不重复共识，只讲 Move 语言和两条链的状态模型、执行模型。</p>')}
<p>在 Solidity 里，代币余额是 <code>mapping(address =&gt; uint256)</code> 里的一个整数。整数可以随意复制、相加、覆盖，安全全靠开发者写对逻辑。Move 换了一个思路：给每个类型声明它“能做什么”。没有声明的事，编译器直接拒绝。${cite('The Move Book：Abilities 介绍', 'https://move-book.com/move-basics/abilities-introduction')}</p>
${tbl(['能力', '允许做什么', '资产类型通常怎么选'], [
  ['<code>copy</code>', '值可以被复制（隐式或用 <code>copy</code> 关键字）', '<strong>不给</strong>。币和 NFT 被复制就等于增发'],
  ['<code>drop</code>', '值可以被丢弃：赋给未使用变量、离开作用域时自动销毁', '<strong>不给</strong>。没有 drop 的值必须被存起来、转走或显式拆开，不会“悄悄丢失”'],
  ['<code>key</code>', '值可以作为顶层记录存进链上全局存储。在 Sui 上，带 key 的结构体就是对象，第一个字段必须是 <code>id: UID</code>', '需要独立存在、能被查到的资产要给'],
  ['<code>store</code>', '值可以被放进其他存储在链上的结构体里', '想让它能被自由转让、放进容器时给']
])}
${code('MOVE', `
// Sui Move（2024 版）：一个“徽章”对象和一个“热土豆”凭证
module hello::badge {
    // 有 key + store：是对象，可以被任何人用 public_transfer 转让
    // 没有 copy、没有 drop：不能复制，也不能被随手丢弃
    public struct Badge has key, store {
        id: UID,
        level: u8,
    }

    // 没有任何能力的“热土豆”（hot potato）：
    // 既不能存、也不能丢，创建它的那笔交易必须在结束前把它交回给 finish()
    public struct Receipt { amount: u64 }

    public fun mint(level: u8, ctx: &mut TxContext): Badge {
        Badge { id: object::new(ctx), level }
    }

    public fun start(amount: u64): Receipt { Receipt { amount } }

    public fun finish(r: Receipt) {
        let Receipt { amount: _ } = r; // 显式拆开，才算“用掉”
    }
}
`)}
<p>“热土豆”是 Move 特有的模式：闪电贷合约把一个没有能力的凭证交给借款人，借款人在同一笔交易里不还款就拿不到 <code>finish</code> 的调用机会，凭证无法丢弃，交易无法通过校验。EVM 要靠“回调结束后检查余额”实现同样的约束（对比 <a href="#m05-3">M05.3 借贷协议深入</a> 里的闪电贷）。</p>
${call('info', '<p>Move 的检查发生在两层：编译器检查源代码；链上的<strong>字节码校验器（bytecode verifier）</strong>在发布模块时再检查一遍。所以绕过编译器、手写字节码也不能复制一个没有 copy 能力的值。</p>')}

<h2>3. Sui：一切都是对象</h2>
<p>Sui 不用“账户 → 存储槽”的结构。链上状态是一个个<strong>对象</strong>，每个对象有 ID、版本号和所有权类型。所有权类型决定交易走哪条路径：${cite('Sui 文档：Object Ownership', 'https://docs.sui.io/concepts/object-ownership')}</p>
${tbl(['所有权类型', '谁能用', '版本怎么确定', '典型场景'], [
  ['地址独占（address-owned）', '只有所有者地址签名的交易', '发送方在交易里直接写出对象版本，不等共识分配，走<strong>快速路径（fastpath）</strong>', '个人钱包里的币、NFT、游戏道具'],
  ['共享（shared）', '任何地址（再受 Move 代码约束）', '由<strong>共识</strong>排序后分配版本，延迟更高，但允许并发访问', 'AMM 池子、订单簿、计数器'],
  ['不可变（immutable）', '任何人只读', '冻结后版本不再变化，任意多笔交易可同时读', '已发布的包、配置常量'],
  ['被包装（wrapped）', '只能通过外层对象访问', '跟随外层对象', '把道具放进背包对象'],
  ['党派对象（party）', '单个地址拥有，但由共识排序', '共识', '需要排序保证的个人对象']
])}
${mm('Sui 交易按所触碰的对象分流', `
flowchart LR
  TX["用户签名的交易<br/>列出要用的对象及版本"] --> Q{"是否触碰共享对象"}
  Q -->|"否 只用自己的独占对象"| FP["快速路径<br/>无需等待全局排序"]
  Q -->|"是 例如 AMM 池子"| CS["共识排序<br/>为共享对象分配版本"]
  FP --> EX["执行 Move 代码"]
  CS --> EX
  EX --> EF["交易效果<br/>对象新版本 + 事件 + Gas"]
  EF --> CK["写入检查点"]
  class FP ok
  class CS warn
`, [
  ['flow', '交易在提交时就声明了要用哪些对象。系统据此判断能否跳过全局排序。'],
  ['key', '两笔交易只要不碰同一个对象，就互不影响，可以同时执行。这是 Sui 并行的来源，和 Solana“提前声明账户”是同一类思想。'],
  ['fail', '热门共享对象（例如一个大池子）会成为排队点：所有碰它的交易都要经过共识，并按顺序写它。'],
  ['limit', '“独占对象走快速路径”只对简单转账、个人资产操作有利。DeFi 交易大多碰共享对象，享受不到这个好处。'],
  ['risk', '同一个独占对象（尤其是 Gas 币）被两个并发程序同时使用，会造成版本冲突、交易失败。后端发交易要为每个并发任务准备单独的 Gas 币，或使用地址余额（address balances，SIP-58）直接扣 Gas，避免争用' + cite('Sui 文档', 'https://docs.sui.io/') + '。']
])}
<h3>3.1 可编程交易块（PTB）</h3>
<p>Sui 上每一笔用户交易都是一个<strong>可编程交易块（Programmable Transaction Block，PTB）</strong>：一串命令，前一个命令的输出可以直接作为后一个命令的输入。命令类型有 <code>SplitCoins</code>、<code>MergeCoins</code>、<code>TransferObjects</code>、<code>MoveCall</code>、<code>MakeMoveVec</code>、<code>Publish</code>、<code>Upgrade</code>。整个块是原子的：一个命令失败，全部效果都不生效。PTB 不支持循环，需要循环的逻辑要写进 Move 包。${cite('Sui 文档：Programmable Transaction Blocks', 'https://docs.sui.io/concepts/transactions/prog-txn-blocks')}</p>
<p><strong>算一算（示例）</strong>：用户要“从 10 SUI 里拆出 2 SUI → 在池子里换成 USDC → 把 USDC 和一枚 NFT 一起转给朋友”。</p>
${steps([
  'EVM 的常见做法：先 approve，再 swap，再分别转 USDC 和 NFT，共 4 笔交易、4 次签名。中途任何一步失败，前面几步已经生效，用户处于“换了一半”的状态。也可以专门部署一个路由合约把它们合成一笔，但那要额外开发和审计。',
  'Sui 的做法：一个 PTB 写 3 条命令：<code>SplitCoins(gas, [2 SUI])</code> → <code>MoveCall(pool::swap, 拆出的币)</code> → <code>TransferObjects([USDC, NFT], 朋友)</code>。1 次签名、1 笔交易。',
  '结论：PTB 把“前端拼流程”变成“链上原子执行”。交易数从 4 降到 1，失败只有“全成功”或“全没发生”两种结果。'
])}

<h2>4. Aptos：资源放在账户下，Block-STM 并行</h2>
<p>Aptos 保留了“账户”的概念。带 <code>key</code> 能力的结构体是<strong>资源</strong>，存放在某个地址的全局存储下；只带 <code>store</code> 的结构体只能嵌在资源里。例如 <code>Coin</code> 存在 <code>CoinStore</code> 这个资源里。定义类型的模块控制字段，别的模块不能直接改私有字段。这和以太坊“每个合约拥有自己私有存储”的方式不同。${cite('Aptos 文档：Resources', 'https://aptos.dev/network/blockchain/resources')}</p>
${code('MOVE', `
// Aptos Move：每个用户在自己的地址下存一个计数器资源
module my_addr::counter {
    use std::signer;

    struct Counter has key { value: u64 }

    // move_to：把资源发布到签名者自己的地址下
    public entry fun init(account: &signer) {
        move_to(account, Counter { value: 0 });
    }

    // acquires 声明本函数会借用全局存储里的 Counter
    public entry fun increment(account: &signer) acquires Counter {
        let c = borrow_global_mut<Counter>(signer::address_of(account));
        c.value = c.value + 1;
    }
}
`)}
<p>Aptos 文档还指出：把每个用户的数据放在各自账户（或各自的对象地址）下，并行效果更好；所有人都写同一个全局资源，写入就会被串行化。这条设计原则和 Sui 的“热门共享对象是排队点”完全一致。</p>
<p><strong>Block-STM</strong> 是 Aptos 的并行执行引擎，基于软件事务内存（Software Transactional Memory）的思想：区块里的交易有一个预设顺序，执行器先<strong>乐观地</strong>并行执行所有交易，记录每笔读了什么、写了什么；再校验，发现某笔交易读到了“排在它前面的交易后来改掉的值”，就重新执行它。论文报告在 32 线程下，Aptos 基准测试最高约 17 万 TPS，比顺序执行快约 17 倍；高冲突负载下约 8 万 TPS。${cite('Block-STM 论文（arXiv:2203.06871）', 'https://arxiv.org/abs/2203.06871')}</p>
${steps2('Block-STM 处理一个区块的四步', [
  { t: '预设顺序', d: '区块内交易排好序 T1…Tn。最终结果必须等于按这个顺序逐笔执行的结果。' },
  { t: '乐观并行执行', d: '多线程同时执行，不加锁。每笔交易记录读集（读了哪些值、来自哪个版本）和写集。', kind: 'key' },
  { t: '校验', d: '检查每笔交易的读集：读到的值是否仍是“排在它前面的最新写入”。不是就标记失效。' },
  { t: '重新执行', d: '只重算失效的交易及受它影响的后续交易，直到全部通过校验后提交。', kind: 'warn' }
], [
  ['flow', '开发者不需要声明读写哪些数据。并行是执行器自动发现的，这一点和 Solana、Sui 的“提前声明”不同。'],
  ['fail', '冲突越多，重算越多。所有交易都写同一个热门资源时，性能退化接近顺序执行。'],
  ['key', '结果是确定的：无论有多少线程，所有验证者对同一区块算出相同的状态。']
])}
<p><strong>算一算（示例）</strong>：一个区块有 8 笔转账，4 个线程。只有 T3 和 T6 都改账户 X 的余额。</p>
${steps([
  '第一轮：8 笔并行执行，按 4 线程算约需 2 个“时间片”。',
  '校验：T6 读到的 X 余额是 T3 写入之前的旧值，T6 失效；其他 7 笔通过。',
  '第二轮：只重算 T6，1 个时间片。总执行次数 9 次，总耗时约 3 个时间片。',
  '对比顺序执行：8 个时间片。加速约 8 / 3 ≈ 2.7 倍。冲突对越多，这个倍数越低。'
])}

<h2>5. 四种状态模型对比</h2>
${recall('<p>Solana 的“程序无状态、数据放账户、交易先声明账户”在 <a href="#m06-6">M06.6 Solana 概念</a> 讲过，这里只把它放进对比。</p>')}
${compare('EVM、Solana、Sui、Aptos：状态放在哪里、并行从哪来', [
  { name: 'EVM', tag: '合约私有存储', kind: 'info', points: ['余额是合约 mapping 里的整数', '交易不声明读写集合', '主流实现顺序执行', '资产安全靠开发者逻辑'] },
  { name: 'Solana', tag: '账户 + 无状态程序', points: ['数据放在独立账户里', '交易提前声明要读写的账户', '运行时按账户冲突并行调度', '账户校验是安全第一课'] },
  { name: 'Sui', tag: '对象模型', kind: 'key', points: ['状态是带 ID 与所有者的对象', '交易列出对象及版本', '独占对象走快速路径，共享对象走共识', '资产是没有 copy/drop 的 Move 类型'] },
  { name: 'Aptos', tag: '账户下的资源', kind: 'key', points: ['资源存放在地址的全局存储下', '交易不需要声明读写集合', 'Block-STM 乐观并行、冲突重算', '同样使用 Move 能力系统'] }
], [
  ['flow', '从左到右看“谁负责发现并行”：EVM 不并行，Solana 和 Sui 靠交易声明，Aptos 靠执行器自动检测。'],
  ['key', '三条高性能链殊途同归：把状态切细，避免所有交易都写同一块数据。'],
  ['limit', '这张对比只讲状态与执行模型。共识、费用和生态的差异见 M04.1。'],
  ['risk', '从 EVM 迁移来的团队最常犯的错：把所有用户数据放进一个全局共享对象或全局资源，结果失去并行能力。']
])}
${tbl(['对照点', 'Sui Move', 'Aptos Move'], [
  ['全局存储操作', '没有 <code>move_to</code> / <code>borrow_global</code>；对象通过 <code>transfer::transfer</code>、<code>share_object</code>、<code>freeze_object</code> 改变所有权', '用 <code>move_to</code>、<code>borrow_global</code>、<code>borrow_global_mut</code>、<code>move_from</code> 操作地址下的资源'],
  ['入口函数', '交易通过 PTB 调用 public 函数', '交易调用 <code>entry</code> 函数'],
  ['资产标准', '<code>Coin&lt;T&gt;</code> 对象；2026 年起也可存为地址余额（SIP-58）', '早期 Coin 标准；新资产多用 Fungible Asset 与 Object'],
  ['CLI', '<code>sui move</code>、<code>sui client</code>', '<code>aptos move</code>']
])}

<h2>6. 安全：语言保护什么，不保护什么</h2>
<p>Move 的能力系统消灭了一类 bug：复制资产、丢失资产、伪造别的模块的类型。它<strong>不能</strong>消灭以下几类：</p>
${steps([
  '<strong>算术与精度错误</strong>：溢出检查写错、取整方向错，Move 照样执行。',
  '<strong>访问控制错误</strong>：本该只有管理员能调用的函数写成了 public。Sui 常用“能力对象”（例如 <code>AdminCap</code>）做权限：谁持有这个对象，谁就能调用。忘记要求传入 AdminCap，等于把管理员权限公开。',
  '<strong>共享对象的业务逻辑错误</strong>：池子、金库是共享对象，任何人都能在交易里引用它们，逻辑必须自己防御。',
  '<strong>升级权限</strong>：Sui 发布包时会返回一个 <code>UpgradeCap</code>。谁持有它，谁就能升级这个包。'
])}
${cases([
  ['Cetus：整数溢出检查写错，约 2.23 亿美元被盗', '2025-05-22', '<p>Cetus 是 Sui 上最大的集中流动性 DEX 之一。攻击者利用开源数学库 inter_mate 中 <code>checked_shlw</code> 函数的溢出检查错误：它按 256 位上限校验，而本该按 192 位校验。攻击者用极少的代币换到了巨额流动性份额，约 30 分钟内抽走约 2.23 亿美元，其中约 6,000 万美元换成 USDC 后跨到以太坊。</p><p>事后 Sui 验证者投票拒绝处理攻击者地址的交易，投票超过总质押的 33% 后，约 1.62 亿美元被“冻结”在 Sui 上；之后社区治理投票通过，把这部分资金转回。这次冻结也引发了“验证者能否审查交易”的中心化争议。</p><p>启示：Move 的资源安全不覆盖数学库；依赖的第三方库同样要审计。验证者层面的冻结是一次性的社会共识行为，不是协议保证。资金追踪与冻结的一般方法见 <a href="#m12-5">M12.5 链上取证与资金追踪</a>。</p>', [['The Block：Cetus 称开源库缺陷导致 2.23 亿美元被盗', 'https://www.theblock.co/post/355795/sui-dex-cetus-open-source-library-flaw-smart-contract-223-million-usd-exploit'], ['The Block：Sui 社区投票通过追回被冻结资金', 'https://www.theblock.co/post/356347/sui-community-passes-governance-vote-to-recover-stolen-cetus-funds-blocked-by-validators-in-223m-heist']]]
], 'h3')}

<h2>7. 动手：在 Sui 本地网络发布第一个模块</h2>
${tryit(`<p><strong>目标：</strong>写一个共享计数器，发布到本地网络（localnet），再用 PTB 调用它。需要先按 Sui 官方文档安装 <code>sui</code> CLI。${cite('Sui 文档：本地网络', 'https://docs.sui.io/guides/developer/getting-started/local-network')}</p>
${code('BASH', `
# 1) 启动带水龙头的本地网络（另开一个终端运行；--force-regenesis 每次都从新创世开始）
RUST_LOG="off,sui_node=info" sui start --with-faucet --force-regenesis

# 2) 配置并切换到本地环境，领测试币
sui client new-env --alias local --rpc http://127.0.0.1:9000
sui client switch --env local
sui client faucet
sui client gas            # 约 1 分钟后应看到若干个 Gas 币对象

# 3) 新建 Move 包
sui move new hello
cd hello
`)}
<p>把 <code>sources/hello.move</code> 换成下面的代码：</p>
${code('MOVE', `
module hello::counter {
    // 共享对象：任何人都能 increment
    public struct Counter has key {
        id: UID,
        owner: address,
        value: u64,
    }

    public fun create(ctx: &mut TxContext) {
        let c = Counter { id: object::new(ctx), owner: ctx.sender(), value: 0 };
        transfer::share_object(c); // 交出所有权，变成共享对象
    }

    public fun increment(c: &mut Counter) {
        c.value = c.value + 1;
    }
}
`)}
${code('BASH', `
# 4) 编译、测试、发布
sui move build
sui move test
sui client publish          # 旧版 CLI 需要加 --gas-budget 100000000
# 输出的 Object Changes 里记下 Published 的 PackageID，以及 UpgradeCap 对象

# 5) 调用：创建计数器，再用 PTB 加一
export PKG=0x你的包ID
sui client call --package $PKG --module counter --function create
# 输出里找到类型为 ...::counter::Counter 的共享对象 ID
export CTR=0x计数器对象ID
sui client ptb --move-call $PKG::counter::increment @$CTR
sui client object $CTR      # 查看 value 字段变成 1，version 增加
`)}
<p>预期结果：<code>sui client object</code> 显示 Owner 为 Shared，<code>value</code> 为 1。再练一步：把 <code>share_object</code> 改成 <code>transfer::transfer(c, ctx.sender())</code>，重新发布，观察 Owner 变成你的地址，以及别的地址无法再调用 increment。也可以在 devnet / testnet 上做同样的步骤，只需切换环境并从官方水龙头领币。</p>`)}
${call('warn', '<p>发布后返回的 <code>UpgradeCap</code> 是这个包的升级权限。生产环境要把它转给多签或时间锁，或者调用 <code>make_immutable</code> 让包永远不可升级。把 UpgradeCap 留在一个热钱包里，等于把所有用户资金的控制权交给这把私钥。</p>')}

${mistakes([
  ['Move 写的合约不会被黑。', 'Move 只防止复制、丢弃、伪造资源。算术、权限、业务逻辑错误照样会丢钱，Cetus 就是数学库溢出检查写错。'],
  ['Sui 所有交易都走快速路径，所以 DeFi 也一样快。', '只有只碰独占对象的交易走快速路径。AMM 池子、订单簿是共享对象，要经过共识排序。'],
  ['Aptos 和 Sui 用同一种 Move，代码可以直接搬。', '两者是不同方言：Aptos 用 move_to 与 borrow_global 操作账户下的资源，Sui 用对象和 transfer 模块，没有全局存储操作。'],
  ['Block-STM 需要开发者声明读写集合。', 'Block-STM 自动检测冲突：先乐观并行，再校验并重算失效交易。需要提前声明的是 Solana 和 Sui。'],
  ['把所有用户数据放进一个全局对象最简单，也没坏处。', '一个热门共享对象或全局资源会把所有写交易串行化，失去并行能力。用户数据应放在各自的对象或地址下。']
])}
${recap([
  'Move 用 copy、drop、key、store 四种能力约束类型；资产类型不给 copy 和 drop，所以不能被复制或悄悄丢失。',
  '没有任何能力的“热土豆”结构体能强制同一笔交易内完成某个流程，例如闪电贷还款。',
  'Sui 的状态是对象：独占对象走快速路径，共享对象经共识排序，不可变对象可任意并发读。',
  'PTB 把多条命令合成一笔原子交易，前一条命令的输出可直接作为下一条的输入。',
  'Aptos 把资源存在地址下，Block-STM 乐观并行、冲突重算；结果与按预设顺序执行一致。',
  '语言安全不等于协议安全：数学库、权限对象、UpgradeCap 都要单独审查。'
])}
${quiz([
  { q: '一个代表“代币”的 Move 结构体，最不应该拥有哪种能力？', o: ['key', 'store', 'copy', '以上都应该有'], a: 2, why: '有 copy 就能复制值，等于凭空增发。key 和 store 让它能存进链上、能被嵌套或转让，是资产常用的能力。' },
  { q: 'Sui 上 Alice 把自己钱包里的一枚 NFT 转给 Bob。这笔交易通常走哪条路径？', o: ['必须等全局共识排序，所有转账都要先排队', '快速路径：只碰 Alice 的独占对象', '必须先把 NFT 变成共享对象，Bob 才能接收', '由 Bob 签名确认接收后才能执行'], a: 1, why: '只涉及发送方独占对象的交易，发送方直接写出对象版本，不需要共识分配版本。共享对象才需要共识。' },
  { q: '关于 Block-STM，哪项说法正确？', o: ['交易必须提前声明读写的账户，调度器据此分组并行', '所有交易加锁后顺序执行，只有签名验证是并行的', '先乐观并行执行，校验发现读到过期值的交易再重算', '不同线程数会得到不同的状态，所以要统一线程数'], a: 2, why: 'Block-STM 不要求声明读写集合，它记录读写、校验并重算失效交易，结果确定，与线程数无关。提前声明是 Solana 和 Sui 的做法。' },
  { q: 'Sui 的一个 PTB 里第 3 条命令失败了，会怎样？', o: ['前 2 条命令的效果保留', '整个 PTB 的效果都不生效', '只有失败的命令被跳过', '由验证者投票决定'], a: 1, why: 'PTB 是原子的：任何一条命令失败，整笔交易的效果都不生效（Gas 照常扣除）。' },
  { q: 'Cetus 2025 年事件给 Move 开发者最重要的启示是？', o: ['Move 的资源模型有漏洞，代币可以被凭空复制', '应该改用 Solidity，它的数学库更成熟，不会溢出', '验证者一定会冻结被盗资金，协议不必自己准备应急方案', '语言保证不覆盖数学库和业务逻辑，依赖库同样要审计'], a: 3, why: '漏洞在开源数学库的溢出检查，不在 Move 的资源规则。验证者冻结是一次性社会共识行为，不是协议保证。' }
])}
${exercises([
  ['你要在 Sui 上做一个“每个用户一份积分”的应用。方案 A：一个共享对象里放 <code>Table&lt;address, u64&gt;</code>；方案 B：给每个用户发一个独占的 Points 对象。比较两者的并发性能和权限风险。', '<p>方案 A 所有加分交易都写同一个共享对象，必须经共识排序且互相冲突，高峰期会排队；好处是管理员可以集中查询、统一修改。方案 B 每个用户的交易只碰自己的对象，可以走快速路径、互不冲突；但“加分”必须由有权限的一方完成，通常让用户在 PTB 里同时传入自己的 Points 对象和一个证明（例如管理员签发的凭证或活动的共享对象），防止用户自己给自己加分。积分要不要 store 能力也要想清：给了 store 就能被自由转让。</p>'],
  ['写出一个 Move 闪电贷的类型设计，说明它怎样保证借款人必须在同一笔交易里还款。', '<p>定义 <code>public struct FlashReceipt { amount: u64 }</code>，不给任何能力。<code>borrow</code> 返回借出的 <code>Coin</code> 和一个 FlashReceipt；<code>repay(receipt, coin)</code> 检查 coin 的金额 ≥ amount + 手续费，然后拆开 receipt。因为 receipt 不能存、不能丢、不能复制，交易结束时它若还存在，字节码校验就不通过，整笔交易失败。所以借款人只能在同一个 PTB 里调用 repay。</p>'],
  ['（算一算）Block-STM 区块里有 100 笔交易，其中 20 笔都给同一个热门资源加 1，其余 80 笔互不冲突。估算最坏情况下需要的执行次数，并解释为什么热门资源会拖慢并行。', '<p>80 笔无冲突交易各执行 1 次。20 笔冲突交易如果全部在第一轮并行执行，校验后只有排在最前面的一笔有效，其余 19 笔要重算；最坏情况下每轮只多确认一笔，总执行次数约 20 + 19 + … + 1 = 210 次，加上 80 次共约 290 次，而顺序执行只需 100 次。实际实现会通过依赖估计减少无效重算，但热门资源仍然迫使这 20 笔交易基本按顺序完成。这就是“把用户数据拆开存”的原因。</p>']
])}
${checklist([
  '能说出 copy、drop、key、store 各允许什么，并为一个资产类型选对能力。',
  '能解释 Sui 独占对象、共享对象、不可变对象分别走哪条路径。',
  '能用一个 PTB 把拆币、调用、转账合成一笔交易，并说明它的原子性。',
  '能画出 Block-STM 的四步，并解释冲突为什么会降低加速比。',
  '能在 Sui localnet 上完成 move new、build、test、publish、call 全流程。',
  '能说出发布后 UpgradeCap 的风险和三种处理方式。'
])}
${terms([
  ['Move 语言', 'Move', '以资源为核心、由字节码校验器强制类型规则的智能合约语言，用于 Sui 和 Aptos。'],
  ['能力', 'Ability', '写在 Move 类型上的标签，包括 copy、drop、key、store，决定值能否复制、丢弃、存储。'],
  ['资源', 'Resource', '不能复制、不能隐式丢弃、只能移动的值；在 Aptos 上特指存放在地址下、带 key 的结构体。'],
  ['热土豆模式', 'Hot potato', '没有任何能力的结构体，强制调用方在同一笔交易内把它交给指定函数处理。'],
  ['独占对象', 'Address-owned object', 'Sui 上由单个地址拥有的对象，交易可走不经全局排序的快速路径。'],
  ['共享对象', 'Shared object', 'Sui 上任何地址都能在交易中使用的对象，版本由共识分配。'],
  ['可编程交易块', 'Programmable Transaction Block (PTB)', 'Sui 的交易格式：一串可传递结果的命令，整体原子执行。'],
  ['Block-STM', 'Block-STM', 'Aptos 的并行执行引擎：按预设顺序乐观并行执行，校验后重算冲突交易。'],
  ['升级权限对象', 'UpgradeCap', 'Sui 发布包时返回的对象，持有者可以升级该包。']
])}
` });

CUR = 'm06-10';
addCh({ id: 'm06-10', nav: 'Cosmos 与 IBC', title: 'M06.10 Cosmos SDK 与 IBC', desc: '应用链怎么搭、IBC 怎样用轻客户端跨链，以及它和普通跨链桥的信任差别', html: `
<h1>M06.10 Cosmos SDK 与 IBC</h1>
${meta(['说清“应用链”的取舍：为什么 dYdX 这类项目要自己做一条链，代价是什么。', '画出 CometBFT、ABCI、Cosmos SDK 模块三层结构，并说出常用模块的职责。', '按“发送 → 中继 → 证明 → 确认或超时”的顺序讲清 IBC 一个数据包的生命周期，解释 ICS-20 的托管、铸造和 ibc/ 前缀代币。'], '前置：<a href="#m01-3">M01.3 共识机制</a>、<a href="#m04-1">M04.1 公链全景</a>')}
${beginner(`<p><strong>应用链（app-chain）</strong>：只为一个应用服务的区块链。规则、手续费、出块参数都按这个应用定制。</p>
<p><strong>轻客户端（light client）</strong>：不下载完整区块、只跟踪区块头和验证者签名，就能验证“某条数据确实在那条链上”的程序。</p>
<p><strong>中继者（relayer）</strong>：链下运行的程序，把一条链上的数据包和证明搬到另一条链上。</p>
<p><strong>默克尔证明（Merkle proof）</strong>：证明某个键值存在（或不存在）于某个状态根之下的一串哈希。原理见 <a href="#m01-2">M01.2 默克尔树与轻节点</a>。</p>
<p><strong>托管（escrow）</strong>：代币被锁在一个模块账户里，不能被普通转账动用。</p>`)}

<h2>1. 一句话理解</h2>
${one('Cosmos 的思路是“每个应用一条链”：用 CometBFT 做共识、Cosmos SDK 拼业务模块；链和链之间用 IBC 通信，每条链在自己的状态里运行对方的轻客户端，自己验证对方的默克尔证明，中继者只负责搬运，不需要被信任。')}
${call('analogy', `<p>以太坊像一座大商场，所有店铺共用一套保安、电梯和收银规则。Cosmos 像一片独立小镇：每个店铺自己建楼、自己雇保安、自己定营业时间。小镇之间的快递（IBC）有个特点：收件方自己核对寄件方的公章（轻客户端验证），快递员（中继者）只能送、不能改，改了公章就对不上。</p>
<p>比喻的局限：自己雇保安很贵，保安少的小镇容易被攻破。应用链的安全取决于它自己的验证者和质押价值，这正是“链间安全”要解决的问题。</p>`)}
${art('一图看懂：每条链自己验证对方，中继者只负责搬运', 660, 282, [
  S.zone(10, 32, 230, 174, { t: 'Cosmos Hub（源链）' }),
  S.zone(420, 32, 230, 174, { t: 'Osmosis（目标链）' }),
  S.box(24, 62, 202, 52, { k: 'tint', icon: 'lock', t: '托管 1 ATOM', s: 'transfer 模块账户' }),
  S.box(24, 138, 202, 52, { k: 'info', icon: 'shield', t: 'Osmosis 轻客户端', s: '验证对方区块头' }),
  S.box(434, 62, 202, 52, { k: 'ok', icon: 'coin', t: '铸造凭证币', s: 'ibc/27394F…' }),
  S.box(434, 138, 202, 52, { k: 'key', icon: 'shield', t: 'Hub 轻客户端', s: '验默克尔证明，才铸币' }),
  S.box(253, 62, 154, 52, { k: 'idle', dash: 1, icon: 'bot', t: '中继者', s: '只搬运不被信任' }),
  S.arrow(226, 88, 251, 88),
  S.arrow(409, 88, 434, 88),
  S.arrow(535, 138, 535, 116, { k: 'key' }),
  S.text(330, 152, '改了证明\n对方验不过', { size: 11.5, anchor: 'middle', dim: 1, mw: 120 }),
  S.text(330, 238, '多签桥信任 M 个签名者；IBC 只信任对方链本身。\n示例：1 ATOM 经 channel-0 到 Osmosis，哈希取自第 5 节', { size: 13, anchor: 'middle', mw: 620 })
], [
  ['flow', '源链托管代币并发出数据包，中继者搬运数据包和证明，目标链验证后铸造凭证币。'],
  ['key', '验证发生在目标链自己的状态里：它运行着对方的轻客户端，自己核对默克尔证明。'],
  ['risk', '对方链若有超过 2/3 质押合谋，能签出虚假区块头，IBC 看不出来。'],
  ['limit', '同一个币走不同路径，ibc/ 哈希就不同，不能 1:1 互换，只能沿原路径退回。']
], '左边源链 Cosmos Hub 托管一枚 ATOM 并运行 Osmosis 的轻客户端。中间的中继者只搬运数据包和证明。右边目标链 Osmosis 运行 Hub 的轻客户端，验证证明后铸造以 ibc 开头的凭证币。', 'm06-10')}

<h2>2. 应用链论点：为什么自己做一条链</h2>
${recall('<p>Tendermint（现名 CometBFT）的“提议 → 预投票 → 预提交”两阶段投票和即时最终性，在 <a href="#m01-3">M01.3 共识机制</a> 第 5 节讲过。本篇直接使用这个结论：一个区块被提交后就不会回滚，超过 1/3 验证者故障时链会停而不会分叉。</p>')}
${compare('部署在通用链上 vs 做一条应用链', [
  { name: '通用链上的合约', tag: '以太坊 L1 / L2', kind: 'info', points: ['直接继承底层链的安全', '和其他协议同链组合，流动性集中', '与所有应用争抢区块空间，Gas 由市场决定', '不能改共识、手续费、出块规则'] },
  { name: '应用链', tag: 'Cosmos SDK 链', kind: 'key', points: ['可定制：手续费代币、出块时间、交易排序、内存撮合', '区块空间独享，不受别的应用拥堵影响', '必须自己招募验证者、自己承担安全', '流动性和用户要通过跨链引入'] }
], [
  ['key', '应用链用“主权”换“安全与流动性”。业务对吞吐、排序或费用模型有特殊要求时，这个交换才划算。'],
  ['risk', '小市值应用链的质押总价值低，攻击者买下超过 1/3 或 2/3 的质押权就能停链或作恶。'],
  ['limit', 'L2 也在提供“专属区块空间”（见 M04.4），所以今天选应用链的理由更多是定制共识层或执行层。']
])}
<p>典型例子是 dYdX v4：它把永续合约交易所做成一条独立的 Cosmos SDK 链，验证者在内存里维护订单簿（不提交到共识），只把撮合结果写进区块提议。这种“链下订单簿 + 链上结算”的设计在通用智能合约链上很难实现。${cite('dYdX 文档：架构概览', 'https://docs.dydx.xyz/concepts/architecture/overview')} 永续合约机制本身见 <a href="#m11-7">M11.7 永续合约入门</a>。</p>

<h2>3. 技术栈：CometBFT + ABCI + Cosmos SDK</h2>
${layers('一条 Cosmos SDK 链的三层', [
  { name: '应用层：Cosmos SDK 模块', sub: '业务状态机', chips: ['x/auth 账户与签名', 'x/bank 转账', 'x/staking 质押', 'x/slashing 罚没', 'x/gov 治理', 'x/upgrade 升级', 'ibc 跨链'], kind: 'key' },
  { name: 'ABCI 接口', sub: '共识与应用之间的标准接口', chips: ['检查交易', '提议与处理区块', '执行交易', '提交状态'] },
  { name: '共识与网络层：CometBFT', sub: 'BFT 状态机复制', chips: ['P2P 广播', '内存池', '提议与投票', '即时最终性'] }
], [
  ['flow', 'CometBFT 只管“所有节点对交易顺序达成一致”，不懂交易内容；交易内容由上层应用通过 ABCI 执行。'],
  ['key', '这种分层让开发者只写业务模块，不用自己实现共识。CometBFT 官方把自己定义为对任意确定性状态机做拜占庭容错复制的平台。' + cite('CometBFT 文档', 'https://docs.cosmos.network/cometbft')],
  ['fail', '应用层必须完全确定：用了浮点数、本地时间、遍历无序 map，不同节点算出不同状态根，链会停。'],
  ['risk', '模块之间通过 keeper 互相调用。给某个模块错误授予铸币或转账权限，是 Cosmos 链常见的高危漏洞。']
], ['ABCI 调用', '共识确认后执行'])}
<p>Cosmos SDK 自称是“构建应用专用区块链的开源框架”。${cite('Cosmos SDK 文档：概览', 'https://docs.cosmos.network/sdk/next/learn/intro/overview')} 开发者用 Go 写模块，每个模块包含：消息类型（Msg，用户发起的操作）、keeper（读写本模块状态的对象）、查询服务、创世状态。一笔交易里可以包含多条 Msg，按顺序执行，任何一条失败则整笔回滚。</p>
${tbl(['模块', '职责', '和以太坊的对应物'], [
  ['<code>x/auth</code>', '账户、序号（nonce）、签名校验、手续费扣除', '协议层的 EOA 与 nonce'],
  ['<code>x/bank</code>', '多币种余额与转账，原生支持任意 denom', '没有直接对应；ERC-20 需要每个代币一个合约'],
  ['<code>x/staking</code> / <code>x/slashing</code> / <code>x/distribution</code>', '委托、验证者集合、作恶罚没、奖励分配', '信标链的质押与罚没（见 M04.3）'],
  ['<code>x/gov</code> / <code>x/upgrade</code>', '链上提案、投票；按提案在指定高度升级', '以太坊靠社区协调硬分叉，没有链上治理'],
  ['<code>ibc</code>（ibc-go）', '轻客户端、连接、通道、数据包；ICS-20 转账应用', '没有原生对应；靠第三方桥']
])}

<h2>4. IBC：两条链互相运行对方的轻客户端</h2>
<p><strong>IBC（Inter-Blockchain Communication）</strong>分两层：下层是<strong>传输层</strong>，负责“证明一个数据包确实在对方链上被提交了”；上层是<strong>应用层</strong>，例如 ICS-20 代币转账、跨链账户。传输层的关键对象：</p>
${steps([
  '<strong>客户端（client）</strong>：链 B 上运行的“链 A 轻客户端”，保存链 A 的验证者集合和已验证的区块头（含状态根）。',
  '<strong>连接（connection）与通道（channel）</strong>：经典 IBC 通过握手在两个客户端之上建立连接，再在连接上为某个应用建立通道（如 <code>transfer</code> 端口的 <code>channel-0</code>）。',
  '<strong>数据包（packet）</strong>：包含序号、源与目标标识、超时时间和应用数据。源链只在状态里写一个“承诺”（数据包内容的哈希）。',
  '<strong>中继者</strong>：读取源链上的承诺和默克尔证明，提交给目标链。目标链用自己保存的源链客户端校验证明。'
])}
<p>官方文档强调：中继者只影响<strong>活性</strong>（包裹会不会被送到），不影响<strong>安全</strong>；它改动包内任何内容，证明就对不上。双方都不信任中继者，也不直接相信对方的说法。${cite('IBC 文档：How IBC works', 'https://ibcprotocol.dev/docs/ibc/02-how-ibc-works/01-overview')}</p>
${mm('一个 IBC 数据包的生命周期', `
sequenceDiagram
  participant A as 链 A 源链
  participant R as 中继者
  participant B as 链 B 目标链
  A->>A: 用户发送 MsgTransfer 写入数据包承诺 序号 42
  R->>A: 读取承诺和默克尔证明
  R->>B: 先更新链 B 上的 A 轻客户端 提交新区块头
  R->>B: MsgRecvPacket 数据包加证明
  B->>B: 用 A 的状态根验证证明 执行应用逻辑 写入回执和确认
  R->>B: 读取确认和证明
  R->>A: MsgAcknowledgement
  A->>A: 验证后删除承诺 成功则结束 失败则退款
  Note over A,B: 若超时前未送达 中继者在 A 上提交 MsgTimeout 并证明 B 上没有回执 A 退款
`, [
  ['flow', '每一步都是“提交数据 + 证明”，接收方用自己保存的对方轻客户端校验。没有任何一方签名“担保”。'],
  ['key', '一个数据包只有两种结局：被送达（随后确认）或超时（随后退款）。送达的包不会再超时，超时的包也不会再被送达。'],
  ['fail', '中继者全部停工时，包裹不会丢，但会一直停在半路，直到超时退款。这是活性问题，不是资金安全问题。'],
  ['risk', '安全的前提是轻客户端和证明校验代码没有漏洞，并且源链共识本身诚实（超过 2/3 质押诚实）。'],
  ['limit', '轻客户端要求对方链有快速、确定的最终性。概率最终性的链（如比特币）不能直接接入经典 IBC。']
])}
${call('info', `<p><strong>经典 IBC 与 IBC v2</strong>：ibc-go v10 起增加了 IBC v2 的转账栈，链需要单独接入。${cite('ibc-go 迁移指南：v8.1 到 v10', 'https://ibcprotocol.dev/docs/ibc-go/latest/migrations/v8_1-to-v10')} 新版文档把连接描述为“一对互相镜像的客户端”，数据包直接写明源与目标客户端标识，省去了经典 IBC 的连接、通道握手，目标之一是更容易接入以太坊等非 Cosmos 链。本篇以经典 IBC 讲解，因为目前大部分通道仍是它。</p>`)}
<p><strong>算一算（示例）</strong>：轻客户端为什么会“过期”。</p>
${steps([
  '轻客户端信任一组验证者，是因为它们质押着资金，作恶会被罚没。但验证者解绑后就不怕罚没了。',
  '所以轻客户端设置<strong>信任期（trusting period）</strong>，必须短于对方链的解绑期。假设对方链解绑期 21 天，常见配置是取约 2/3，即 14 天 ' + tag('惯例') + '。',
  '如果 14 天内没有任何中继者提交新的区块头，客户端过期，通道上的转账全部卡住。恢复需要链上治理提案替换客户端。',
  '工程结论：运营方要监控“客户端最后更新时间”，在例如第 7 天还没更新时告警（阈值为示例），并准备备用中继者。'
])}

<h2>5. ICS-20：跨链转账的托管与铸造</h2>
<p>ICS-20 是 IBC 上的同质化代币转账标准。数据包里有 5 个字段：<code>denom</code>、<code>amount</code>、<code>sender</code>、<code>receiver</code>、<code>memo</code>，用 JSON 编码。资产的处理分两种情况：${cite('ICS-20 规范', 'https://github.com/cosmos/ibc/blob/main/spec/app/ics-020-fungible-token-transfer/README.md')}</p>
${tbl(['情况', '判断方式', '发送链做什么', '接收链做什么'], [
  ['源区（代币第一次离开原生链）', 'denom 不带“本端口/本通道”前缀', '把代币<strong>托管</strong>在 transfer 模块账户', '<strong>铸造</strong>凭证代币，denom 加上前缀 <code>transfer/channel-x/</code>'],
  ['汇区（凭证代币回家）', 'denom 带有本端口/本通道前缀', '<strong>销毁</strong>凭证代币', '去掉最后一段前缀，<strong>释放</strong>托管的原生代币'],
  ['超时或错误确认', '—', '源区退回托管的代币；汇区重新铸造凭证还给发送者', '不做任何事']
])}
<p>凭证代币在链上显示为 <code>ibc/</code> 加一串十六进制哈希。哈希的输入就是完整路径。<strong>算一算</strong>：ATOM 从 Cosmos Hub 经过 Osmosis 一侧的 <code>channel-0</code> 到达 Osmosis，路径是 <code>transfer/channel-0/uatom</code>。</p>
${code('BASH', `
echo -n "transfer/channel-0/uatom" | shasum -a 256
# 27394fb092d2eccd56123c74f36e4c1f926001ceada9ca97ea622b25f41e5eb2
# 转成大写，加 ibc/ 前缀，就是 Osmosis 上 ATOM 的 denom：
# ibc/27394FB092D2ECCD56123C74F36E4C1F926001CEADA9CA97EA622B25F41E5EB2
`)}
${call('warn', '<p><strong>同一个币，不同路径就是不同的币。</strong>ATOM 经过 Osmosis 再到链 C，和直接从 Hub 到链 C，得到的是两个不同的 <code>ibc/</code> 哈希，不能 1:1 互换，也只能沿原路径退回。交易所和钱包做充值时，必须按完整的 denom（而不是代币符号）判断资产，否则会把假冒或路径不同的凭证当成真 ATOM 入账。</p>')}
${code('BASH', `
# 用 gaiad 从 Cosmos Hub 发起一次 ICS-20 转账（通道号为示例，以浏览器或 chain-registry 为准）
gaiad tx ibc-transfer transfer transfer channel-141 osmo1接收地址 1000000uatom \\
  --from mykey --chain-id cosmoshub-4 --gas auto --fees 5000uatom

# 本地用 Hermes 中继者在两条测试链之间建立 transfer 通道
hermes create channel --a-chain ibc-0 --b-chain ibc-1 \\
  --a-port transfer --b-port transfer --new-client-connection
`)}

<h2>6. IBC 与普通跨链桥：信任从哪里来</h2>
${recall('<p>跨链桥的四种验证模型（外部多签、乐观、轻客户端、ZK）和 Ronin、Wormhole、Nomad 三起事故，会在 <a href="#m06-12">M06.12 跨链桥</a> 里详细讲。IBC 是其中“轻客户端验证”的代表，本节只比较它和多签桥的信任差别。</p>')}
${compare('多签桥 vs IBC：谁说了算', [
  { name: '多签 / MPC 桥', tag: '外部验证', kind: 'risk', points: ['M of N 个签名者证明“链 A 发生了某事件”', '安全 = 签名者多数诚实且私钥安全', '拿到 M 把私钥即可伪造任意提款', '接入任何链都容易，速度快'] },
  { name: 'IBC', tag: '轻客户端验证', kind: 'key', points: ['链 B 自己验证链 A 的区块头和默克尔证明', '安全 = 链 A 共识诚实 + 验证代码无漏洞', '中继者作恶只能拖延，不能伪造', '要求对方链有确定最终性，接入异构链成本高'] }
], [
  ['key', 'IBC 没有额外的信任方，信任最小化到“对方链本身”。所以它常被当作“信任最小化跨链”的样板。'],
  ['risk', '对方链的验证者若有超过 2/3 质押合谋，可以签出虚假区块头，IBC 无法识别。连接到一条小市值链，就继承了它的弱点。'],
  ['fail', '证明校验代码本身也会出错，见下面两起案例。'],
  ['limit', '跨不同类型的链时，要在目标链上验证源链的签名算法和证明格式，Gas 与开发成本都高。']
])}
${cases([
  ['Dragonberry：ICS-23 证明库漏洞（未造成损失）', '2022-10', '<p>Cosmos 团队在审计 IBC 时发现，IBC 使用的默克尔证明库 ICS-23 可以被构造出虚假的“不存在证明”，在某些链的实现中可升级为 ICS-20 转账双花：让协议同时认为一笔转账成功又失败。团队私下协调各链验证者升级，补丁随 Cosmos SDK v0.45.9 发布，没有资金损失。</p><p>启示：轻客户端模型的安全上限，是证明校验代码的正确性。</p>', [['Cosmos 论坛：Dragonberry 与 Elderflower 漏洞复盘', 'https://forum.cosmos.network/t/cosmos-sdk-ibc-vulnerability-retrospective-security-advisories-dragonberry-and-elderflower-october-2022/8735'], ['Cosmos 论坛：IBC 安全公告 Dragonberry', 'https://forum.cosmos.network/t/ibc-security-advisory-dragonberry/7702']]],
  ['BNB Chain Token Hub：伪造 IAVL 证明铸出 200 万 BNB', '2022-10-06', '<p>BNB Beacon Chain 与 BNB Smart Chain 之间的跨链合约用 IAVL 默克尔证明（Cosmos 系常用的树结构）校验跨链消息。攻击者利用证明校验的缺陷，伪造证明，两次各铸造 100 万 BNB。BNB Chain 随后协调验证者暂停链并升级，实际被转出的资金远少于铸造量。</p><p>启示：“用证明代替签名”不等于自动安全；证明格式的每个字段都要严格校验。</p>', [['Immunefi：Binance Bridge 攻击分析', 'https://immunefi.com/blog/bug-fix-reviews/hack-analysis-binance-bridge-october-2022/'], ['SlowMist：BNB 跨链桥攻击分析', 'https://slowmist.medium.com/slowmist-an-analysis-of-the-attack-on-bnb-cross-chain-bridge-f7411f33bb2']]]
], 'h3')}

<h2>7. 共享安全：链间安全与网状安全（简述）</h2>
<p>应用链最大的短板是“自己的安全自己买”。Cosmos 生态有两条补救思路：</p>
${tbl(['方案', '做法', '代价'], [
  ['链间安全（Interchain Security，ICS）', '提供者链（如 Cosmos Hub）的验证者同时为消费者链出块；消费者链上作恶的证据通过 IBC 传回提供者链执行罚没。后来的“部分集合安全”（Partial Set Security）允许验证者自愿选择是否加入某条消费者链' + cite('Interchain Security 文档', 'https://cosmos.github.io/interchain-security/'), '消费者链要向提供者链的验证者付费；主权降低；验证者运维负担增加。现状：ICS 在 Cosmos Hub 上正逐步移除——Gaia v27 起不再接纳新的消费者链，v28 计划在现有消费者链离开后移除 ICS 模块（Neutron 已于 2025 年离开），以官方治理提案为准'],
  ['网状安全（Mesh Security）' + tag('待核实'), '设想多条链互相用质押代币为对方提供安全，而不是单向“大链保小链”', '设计更复杂，截至本文资料仍以提案和实验为主，生产使用情况请以项目官方资料为准']
])}
<p>以太坊生态的对应思路是“再质押”（restaking）和 L2 直接继承 L1 安全。比较这些方案时，看三个问题：谁在出块、作恶证据怎样传回、罚没的资产价值有多大。</p>

${tryit(`<p><strong>动手练习：</strong>在区块浏览器里追踪一次真实的 IBC 转账，并亲手算出凭证代币的 denom。</p>
${steps([
  '打开 Mintscan（mintscan.io），进入 Cosmos Hub，在交易列表里筛选类型为 <code>MsgTransfer</code> 的交易，选一笔发往 Osmosis 的 ATOM 转账。',
  '在交易详情里记下：<code>source_channel</code>、<code>sequence</code>（数据包序号）、<code>timeout_timestamp</code>，以及事件 <code>send_packet</code> 的内容。',
  '切换到 Osmosis，用同一个 sequence 和目标通道找到对应的 <code>MsgRecvPacket</code>；注意这笔交易由中继者地址签名，而不是用户。再回到 Hub 找到 <code>MsgAcknowledgement</code>。',
  '用本篇第 5 节的 shasum 命令计算 <code>transfer/目标通道/uatom</code> 的哈希，和接收地址余额里 ATOM 的 <code>ibc/</code> denom 对比。'
])}
<p>预期结果：你能指出同一个数据包在两条链上的三笔交易（发送、接收、确认），说出每一笔是谁签名的，并验证 denom 哈希一致。进阶：在本地用 Hermes 和两条测试链跑通一次转账，然后停掉 Hermes、设置很短的超时，观察 <code>MsgTimeout</code> 退款。</p>`)}

${mistakes([
  ['IBC 的中继者像多签桥的签名者，必须被信任。', '中继者只搬运数据和证明。改动任何内容，目标链的轻客户端校验就会失败。中继者作恶最多导致延迟。'],
  ['IBC 转账不可能出安全问题。', 'IBC 的安全依赖对方链共识诚实和证明校验代码正确。Dragonberry 和 BNB Token Hub 事件都出在证明校验层。'],
  ['链 C 上的两种 ibc/ ATOM 是同一种币。', '凭证代币的 denom 由完整路径决定。路径不同就是不同资产，只能沿原路径退回。'],
  ['中继者都停了，转账的钱就丢了。', '数据包会在超时后由任何人提交超时证明，源链把托管的代币退回发送者。资金卡住但不丢。'],
  ['做应用链就自动获得高性能和安全。', '应用链获得的是定制能力和独享区块空间；安全要靠自己的验证者和质押价值，小链很容易被低成本攻击。']
])}
${recap([
  '应用链用主权换安全与流动性：可定制共识、费用、排序，但要自己承担验证者和安全。',
  'Cosmos 链三层：CometBFT 负责共识与网络，ABCI 是接口，Cosmos SDK 模块实现业务状态机。',
  'IBC 让每条链运行对方的轻客户端，用默克尔证明验证数据包；中继者只影响活性。',
  '数据包要么送达并确认，要么超时并退款；轻客户端的信任期必须短于对方链解绑期，过期要靠治理恢复。',
  'ICS-20 在源区托管、在接收链铸造凭证；凭证 denom 是完整路径的哈希，不同路径是不同资产。',
  '与多签桥相比，IBC 的信任最小化到对方链共识本身，但证明校验代码的漏洞同样致命。'
])}
${quiz([
  { q: 'IBC 中一个中继者把数据包里的金额从 1 ATOM 改成 1,000 ATOM 后提交，会发生什么？', o: ['目标链照常铸造 1,000 ATOM 凭证', '目标链用源链轻客户端校验证明失败，拒绝这笔提交', '源链会罚没中继者的质押', '需要其他中继者投票'], a: 1, why: '目标链用自己保存的源链状态根校验数据包承诺，内容被改动后证明不成立。中继者不需要质押，也没有投票。' },
  { q: '用户的 IBC 转账因为中继者长时间离线，一直没送达。最终结果是？', o: ['代币已在源链锁定，没人中继就永久丢失', '超时后目标链自动铸造代币给接收者', '超时后提交超时证明，源链把代币退回发送者', '只能找中继者运营方赔偿，因为代币由它保管'], a: 2, why: '超时机制保证包裹不会永远悬空：证明目标链上没有回执后，源链退款。' },
  { q: '在 ICS-20 中，原生代币第一次从链 A 发往链 B，链 A 怎样处理这批代币？', o: ['直接销毁，等返回时再重新铸造', '托管在 transfer 模块账户', '直接转给中继者，由它带到链 B', '发送给链 B 的验证者多签地址保管'], a: 1, why: '源区发送时托管原生代币，接收链铸造凭证；凭证回家时才在汇区销毁并在源链释放。' },
  { q: '下面哪项<strong>不是</strong>做应用链的典型理由？', o: ['定制手续费代币与出块参数', '独享区块空间', '自动继承以太坊的安全', '实现链下内存撮合等定制排序'], a: 2, why: 'Cosmos 应用链默认要自己负责安全，不会自动继承以太坊或其他链的安全。前三项以外的都是常见理由。' },
  { q: '轻客户端的信任期为什么必须短于对方链的解绑期？', o: ['信任期越短，更新客户端时要验证的签名越少，可以节省 Gas', '超过解绑期的验证者已取回质押，不再怕罚没，签名不可信', '解绑期一过，对方链会删除旧区块头，无法再验证', '因为 ICS-20 要求'], a: 1, why: '轻客户端信任验证者签名，是因为作恶可被罚没。验证者解绑后作恶无代价，所以信任必须在解绑期内被刷新。' }
])}
${exercises([
  ['交易所要支持“用户从 Osmosis 把 ATOM 充值到我们的 Cosmos Hub 地址”，也支持“充值 Osmosis 上的 ATOM 凭证”。入账逻辑应该按什么字段识别资产？列出至少三条风控检查。', '<p>按完整 denom 识别：Hub 上原生 ATOM 是 <code>uatom</code>；凭证资产要用 <code>ibc/哈希</code> 并维护一张“denom → 路径 → 资产”白名单，路径可以通过链上 denom trace 查询核对。风控：① 只接受白名单内的 denom 和路径；② 等交易所在区块提交后再入账（CometBFT 链一个区块即最终，但仍要处理节点回放和查询一致性）；③ 校验 memo 或子地址与用户匹配；④ 监控对应 IBC 客户端是否接近过期、通道是否被关闭，异常时暂停该资产充提。</p>'],
  ['（算一算）你的应用链质押总价值 4,000 万美元，验证者质押均匀分布。攻击者想让链停止出块，至少要控制多少质押？想签出能骗过 IBC 轻客户端的虚假区块头呢？', '<p>停链：控制超过 1/3 的质押拒绝投票即可，约 1,333 万美元以上。签出有效的虚假区块头：需要超过 2/3 质押签名，约 2,667 万美元以上。如果这条链通过 IBC 托管了价值 1 亿美元的外部资产，攻击收益高于成本，安全不足。结论：IBC 接入的风险敞口要和对方链的质押价值匹配，可以设置单通道转账限额。</p>'],
  ['解释为什么比特币不能直接通过经典 IBC 连接 Cosmos 链，有哪些替代方式？', '<p>经典 IBC 需要对方链有确定的最终性和可被轻客户端高效验证的状态证明。比特币是 PoW 概率最终性，没有通用的状态承诺，难以写成 IBC 轻客户端。替代方式：多签或门限签名托管桥（信任外部签名者）、由跨链网络中继的 BTC 跨链方案，或者在 ZK 证明成熟后用证明验证比特币区块头。比特币本身的结构见 <a href="#m06-1">M06.1 比特币：UTXO 与脚本</a>。</p>']
])}
${checklist([
  '能解释应用链的收益与代价，并举出一个应用链案例。',
  '能画出 CometBFT、ABCI、Cosmos SDK 三层，说出 5 个常用模块的职责。',
  '能画出 IBC 数据包从发送到确认或超时的全过程，说出每一步谁签名、谁验证。',
  '能计算一个 ibc/ 凭证代币的 denom，并解释不同路径为什么是不同资产。',
  '能说清 IBC 与多签桥在信任假设上的差别，以及 IBC 仍可能出错的地方。',
  '能为交易所设计 IBC 资产的入账识别规则与监控告警。'
])}
${terms([
  ['应用链', 'App-chain', '只为一个应用服务、可定制共识与费用参数的区块链。'],
  ['CometBFT', 'CometBFT', '原名 Tendermint Core 的 BFT 共识与网络引擎，为任意确定性状态机提供复制。'],
  ['ABCI', 'Application Blockchain Interface', 'CometBFT 与上层应用之间的标准接口。'],
  ['Cosmos SDK', 'Cosmos SDK', '用 Go 编写应用专用区块链的模块化框架。'],
  ['IBC', 'Inter-Blockchain Communication', '基于轻客户端和默克尔证明的跨链通信协议。'],
  ['中继者', 'Relayer', '在链之间搬运数据包与证明的链下程序，只影响活性，不需要被信任。'],
  ['ICS-20', 'ICS-20 Fungible Token Transfer', 'IBC 上的同质化代币转账标准：源区托管、接收链铸造凭证。'],
  ['信任期', 'Trusting period', '轻客户端在没有新区块头时仍信任当前验证者集合的期限，必须短于解绑期。'],
  ['链间安全', 'Interchain Security', '提供者链的验证者为消费者链出块，并通过 IBC 执行罚没的共享安全方案。']
])}
` });
})();
