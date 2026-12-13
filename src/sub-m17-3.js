/* ---------- M17 求职总览：M17.3 英文技术面试 ---------- */
(() => {
CUR = 'm17-3';
addCh({ id: 'm17-3', nav: '英文技术面试', title: 'M17.3 英文技术面试：答题骨架、常用表达与术语对照', desc: '英文面试的流程、自我介绍和技术题的答题骨架、卡壳时的说法、数字与单位的读法，以及 Web3 常用术语的中英对照和读音', html: `
<h1>M17.3 英文技术面试：答题骨架、常用表达与术语对照</h1>
${meta(['说清英文技术面试常见的几轮，以及行为题和技术题各用什么答题骨架。', '用固定句型做自我介绍、澄清问题、边想边说、承认不会和纠正自己。', '正确读出 Web3 常用的数字、单位和术语，例如 gwei、basis point、p99、nonce、Keccak。'], '前置：<a href="#m17">M17 求职总览</a>；各岗位篇的“英文面试：必会 3 题”')}
${beginner(`<p>本篇不教英语语法，只教技术面试里反复出现的“套路”。下面几个词会用到：</p>
<p><strong>行为面试（Behavioral Interview）</strong>：问你过去怎么处理某件事，例如“讲一次线上事故”。</p>
<p><strong>STAR</strong>：回答行为题的结构：情境（Situation）、任务（Task）、行动（Action）、结果（Result）。</p>
<p><strong>招聘初筛（Recruiter Screen）</strong>：招聘专员的第一通电话，确认背景、意向和时间安排。</p>
<p><strong>作业讲解（Take-home Walkthrough）</strong>：先做一份带回家的作业，面试时讲你的设计和取舍。</p>`)}
<h2>1. 一句话理解</h2>
${one('英文面试考的仍然是技术，不是口音：把答案按固定骨架说出来，用对术语，卡壳时用现成的句子争取时间，就能把会的东西完整地讲出来。')}
${call('analogy', `<p>英文面试像在国外开车：交通规则（技术）你都懂，难的是路牌换了语言。提前记住常见路牌（固定句型和术语），开起来就和在国内差不多。</p><p>类比的局限：路牌是固定的，面试官的追问不是。所以句型只帮你开头，后面要靠你对原理的理解。</p>`)}
<h2>2. 英文面试一般分几轮</h2>
${tbl(['轮次', '常见英文叫法', '考什么', '准备什么'], [
  ['招聘初筛', 'Recruiter screen / Intro call', '背景、为什么想来、远程和时区、入职时间', '60–90 秒的自我介绍；一句话说清你为什么申请这个岗位'],
  ['技术面', 'Technical interview / Deep dive', '岗位相关的原理和工程细节', '岗位篇的“英文面试：必会 3 题”，按骨架说出来'],
  ['编码或作业讲解', 'Live coding / Take-home walkthrough', '边写边讲思路；讲作业里的设计和取舍', '练习“边想边说”的句型（第 4 节）'],
  ['系统设计', 'System design', '开放需求下的架构、取舍和故障处理', '先澄清需求和规模，再画图，最后讲取舍'],
  ['行为面', 'Behavioral / Culture fit', '过去怎么处理事故、分歧和压力', '准备 3 个 STAR 故事：一次事故、一次分歧、一次你主动推动的改进']
])}
<h2>3. 自我介绍：现在 → 过去 → 为什么是这个岗位</h2>
<p>自我介绍控制在 60–90 秒。按三段说：现在在做什么，过去做过什么能证明你适合这个岗位，为什么申请这个岗位。不要从大学讲起。</p>
${code('TEXT', `
Present: I’m a backend engineer. For the past three years I’ve been building
payment and ledger services in Go.

Past (proof): Over the last few months I built an on-chain deposit service as
a side project. It handles chain reorgs and confirmation counts, and credits
each deposit exactly once. The repo and a short demo are linked in my resume.

Why this role: Your wallet team works on deposits and withdrawals across many
chains, which is the closest match to what I’ve built. I’d like to bring my
ledger experience to it.
`)}
<p>示例里的经历是讲解用的，换成你自己的。关键是第二段：一定要有一个能打开的作品，并且和 JD 里的一项要求直接对应。</p>
<h2>4. 技术题的答题骨架</h2>
${mm('技术题怎么答', `
flowchart LR
  A["澄清问题<br/>Clarify"] --> B["先说结论<br/>Answer first"]:::key
  B --> C["讲原理<br/>How it works"]
  C --> D["讲取舍<br/>Trade-offs"]
  D --> E["讲生产细节<br/>In production"]:::ok
`, [
  ['flow', '先说结论再展开：面试官在第一句话里就知道你答没答对。'],
  ['fail', '最常见的失分点：一开口就讲细节，两分钟后还没说到结论。'],
  ['key', '“讲取舍”和“讲生产细节”是区分初级和资深的地方。'],
  ['limit', '骨架只决定说的顺序；每一步的内容还是要靠你对原理的理解。']
])}
<p>例如面试官问 “What is a nonce, and what happens if two transactions use the same one?”，按骨架回答：</p>
${steps([
  '<strong>Answer first</strong>：A nonce is a per-account counter. Each transaction from an account must use the next nonce.',
  '<strong>How it works</strong>：The network accepts only one transaction per nonce, so if two transactions share a nonce, only one of them can be included.',
  '<strong>Trade-offs</strong>：This gives ordering and replay protection, but one stuck transaction blocks every later one from the same account.',
  '<strong>In production</strong>：In a wallet service we assign nonces from one place, and we replace a stuck transaction by resending the same nonce with a higher fee.'
])}
<h3>4.1 常用句型</h3>
${tbl(['场景', 'English', '说明'], [
  ['澄清问题', 'Just to make sure I understand: are we talking about an EVM chain, or any chain?', '先确认范围，避免答偏'],
  ['问规模', 'Roughly how many requests per second should this handle?', '系统设计题开头必问'],
  ['争取思考时间', 'Let me think about that for a second.', '比沉默好；可以停 5–10 秒'],
  ['边想边说', 'My first idea is X. The problem with that is Y, so I’d rather do Z.', '让面试官看到你的思路'],
  ['承认不会', 'I haven’t worked with that directly. Based on how X works, my guess would be…', '先承认，再给出推理'],
  ['纠正自己', 'Actually, let me correct that. What I meant was…', '说错了马上改，是加分项'],
  ['确认对方满意', 'Does that answer your question, or should I go deeper on any part?', '每道大题结束时用'],
  ['讲取舍', 'The trade-off here is latency versus safety.', '“trade-off” 是最常用的词之一'],
  ['反问', 'What does a typical on-call week look like for this team?', '最后的反问环节']
])}
<h2>5. 行为题：用 STAR 讲一个事故</h2>
<p>行为题最常见的问法是 “Tell me about a time when…”。按 STAR 说，行动部分占一半以上，并且用 “I” 而不是 “we” 说清你自己做了什么。</p>
${tbl(['部分', '说什么', 'English 示例（讲解用）'], [
  ['Situation', '背景，一两句', 'Our deposit service started crediting some deposits twice after a node upgrade.'],
  ['Task', '你负责什么', 'I was on call, so I owned the incident.'],
  ['Action', '你做了什么，按顺序', 'I paused crediting, found that a reorg was replayed without an idempotency check, and added a unique key on transaction hash and log index.'],
  ['Result', '结果和数字，以及之后改了什么', 'We fixed every affected balance within two hours and added a reorg test to CI.']
])}
<h2>6. 数字、单位和符号怎么读</h2>
${tbl(['写法', '读法', '说明'], [
  ['1 ETH = 10<sup>18</sup> wei', 'one ether equals ten to the eighteenth wei', '“ten to the power of eighteen” 也可以'],
  ['30 gwei', 'thirty gwei（读作 “g-way”）', 'Gas 价格常用单位'],
  ['2<sup>256</sup> − 1', 'two to the two-fifty-six, minus one', '无限授权的数值'],
  ['0x4a…', 'zero-x four-a…', '十六进制前缀读 “zero-x”'],
  ['50 bps', 'fifty basis points', '1 bp = 0.01%；手续费和利率常用'],
  ['p99 = 120 ms', 'p ninety-nine is a hundred and twenty milliseconds', '延迟分位数'],
  ['12 s block time', 'twelve-second block time', '以太坊的出块间隔'],
  ['3/5 multisig', 'three-of-five multisig', '多签门限'],
  ['T+0', 'T plus zero', '结算时间']
])}
${call('info', `<p>算一算（示例）：一笔转账用 21,000 gas，gas 价格 30 gwei。手续费 = 21,000 × 30 = 630,000 gwei = 0.00063 ETH。英文读作：“twenty-one thousand gas at thirty gwei is six hundred thirty thousand gwei, which is about zero point zero zero zero six three ether.” 面试时先说结果的数量级（“less than a thousandth of an ether”），再报精确数字。</p>`)}
<h2>7. 常用术语中英对照与读音</h2>
<p>下表只列面试里最常说、又最容易读错或说错的词。读音标注用的是英语母语者的常见读法。</p>
${tbl(['中文', 'English', '读音或用法提示'], [
  ['以太坊', 'Ethereum', 'ih-THEER-ee-um，重音在第二个音节'],
  ['随机数（交易序号）', 'nonce', '读 “nons”，一个音节'],
  ['链重组', 'reorg / chain reorganization', '读 “ree-org”'],
  ['最终性', 'finality', '“reach finality” = 达到最终性'],
  ['默克尔树', 'Merkle tree', '读 “MER-kul”'],
  ['Keccak 哈希', 'Keccak', '读 “KET-chak”'],
  ['零知识证明', 'zero-knowledge proof (ZK)', 'ZK 美式读 “zee-kay”，英式读 “zed-kay”'],
  ['预言机', 'oracle', '读 “OR-uh-kul”'],
  ['去中心化金融', 'DeFi', '读 “dee-fy”'],
  ['最大可提取价值', 'MEV', '可以逐字母读 “M-E-V”，也有人读 “mev”'],
  ['滑点', 'slippage', '“set a slippage tolerance”'],
  ['无常损失', 'impermanent loss', '缩写 IL'],
  ['清算 / 强平', 'liquidation', '“the position got liquidated”'],
  ['资金费率', 'funding rate', '永续合约用语'],
  ['标记价格', 'mark price', '和 index price、last price 区分'],
  ['撮合引擎', 'matching engine', '交易所核心组件'],
  ['订单簿', 'order book', '两个词'],
  ['冷钱包 / 热钱包', 'cold wallet / hot wallet', '“sweep funds to cold storage” = 归集到冷钱包'],
  ['助记词', 'seed phrase / mnemonic', 'mnemonic 的 m 不发音，读 “nih-MON-ik”'],
  ['门限签名', 'threshold signature (TSS)', 'MPC 钱包常用'],
  ['授权', 'approval / allowance', '“revoke an approval” = 撤销授权'],
  ['重入', 'reentrancy', '读 “ree-EN-tran-see”'],
  ['审计', 'audit', '“an audit finding” = 一条审计问题'],
  ['漏洞利用', 'exploit', '名词重音在前 “EX-ploit”'],
  ['事故复盘', 'postmortem / incident review', '“blameless postmortem” = 无责复盘'],
  ['值班', 'on-call', '“I was on call that week”'],
  ['幂等', 'idempotent', '读 “eye-dem-POH-tent”'],
  ['吞吐量 / 延迟', 'throughput / latency', '常和 p99 一起说'],
  ['取舍', 'trade-off', '面试里使用频率最高的词之一']
])}
${tryit(`<p>选你目标岗位篇里的“英文面试：必会 3 题”。每题按骨架用英文说一遍并录音，每题不超过 2 分钟。回放时检查三件事：第一句话是不是结论；有没有说 “trade-off”；术语读音是否和上表一致。</p><p>预期结果：3 段录音，每段都能在 2 分钟内说完骨架的每一步。</p>`)}
${mistakes([
  ['英文面试主要考口语和口音。', '主要考技术。结构清楚、术语正确的回答，比发音标准但没有结论的回答得分高。'],
  ['不会就先沉默想清楚。', '长时间沉默会被当成卡住。先说 “Let me think about that for a second.”，再边想边说。'],
  ['行为题用 “we” 显得有团队精神。', '面试官要判断你本人做了什么。行动部分用 “I”，团队的工作一句话带过。'],
  ['把中文答案逐字翻译成英文。', '先背骨架和术语，再用短句直接说。逐字翻译会让句子过长，自己也容易说乱。']
])}
${recap([
  '英文面试常见五类：招聘初筛、技术面、编码或作业讲解、系统设计、行为面。',
  '自我介绍按“现在 → 过去的证明 → 为什么是这个岗位”说，控制在 60–90 秒。',
  '技术题按“澄清 → 先说结论 → 原理 → 取舍 → 生产细节”回答。',
  '行为题用 STAR，行动部分占一半以上，用 “I” 说清自己做了什么。',
  '提前记住数字、单位和术语的读法：gwei、basis point、p99、nonce、Keccak、reorg。'
])}
${exercises([
  ['面试官问 “How would you prevent double crediting in a deposit service?”。按第 4 节的骨架，用英文写出每一步的第一句话。', '<p>Answer first: I’d make crediting idempotent, keyed on the transaction hash and log index. How it works: the ledger write and the key insert happen in one database transaction, so a replayed event is rejected. Trade-offs: we need to keep the keys and handle reorgs by reversing credits, not deleting them. In production: we only credit after N confirmations and run a daily reconciliation against the chain.</p>'],
  ['你被问到一个没做过的东西：“Have you used Jito bundles?”。用第 4.1 节的句型回答。', '<p>I haven’t used Jito bundles directly. Based on how bundles work on Ethereum with Flashbots, my understanding is that a bundle is a group of transactions that lands atomically in a block, with a tip to the block producer. If that’s right, I’d expect the main risks to be tip sizing and handling bundles that never land. Is that close to how your team uses them?</p>'],
  ['把这句话用英文读出来：“滑点设置为 50 个基点，p99 延迟 120 毫秒，3/5 多签。”', '<p>The slippage tolerance is fifty basis points, p ninety-nine latency is a hundred and twenty milliseconds, and it’s a three-of-five multisig.</p>']
])}
${terms([
  ['行为面试', 'Behavioral Interview', '问你过去怎么处理具体事件的面试，例如事故、分歧和压力。'],
  ['STAR 法则', 'Situation, Task, Action, Result', '回答行为题的结构：情境、任务、行动、结果。'],
  ['招聘初筛', 'Recruiter Screen', '招聘专员的第一轮沟通，确认背景、意向和时间安排。'],
  ['作业讲解', 'Take-home Walkthrough', '先完成带回家的作业，面试时讲解设计和取舍。'],
  ['基点', 'Basis Point (bp)', '万分之一，即 0.01%；常用于手续费和利率。'],
  ['无责复盘', 'Blameless Postmortem', '事故后只找系统原因、不追究个人责任的复盘方式。']
])}
` });
})();
