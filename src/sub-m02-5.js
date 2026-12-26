/* ---------- M02 智能合约开发（5/8）：M02.10 ---------- */
(() => {
CUR = 'm02-10';
addCh({ id: 'm02-10', nav: '审计方法与工具链', title: 'M02.10 审计方法与安全工具链：从威胁建模到应急响应', desc: '一次审计怎么做、每种工具抓什么问题、上线后怎样监控和处置事故', html: `
<h1>M02.10 审计方法与安全工具链：从威胁建模到应急响应</h1>
${meta(['按步骤完成一次审计：定范围、写威胁模型、人工审阅、按影响 × 可能性定级、写报告、复审修复。', '为同一个合约分别写出 Foundry 不变量测试、Echidna / Medusa 属性、Halmos 符号测试和 Certora 规则，并说出它们各自能证明什么。', '为上线后的协议设计监控规则和应急预案，包括暂停、作战室、白帽救援与披露。'], '前置：<a href="#m02-9">M02.9 合约安全 II</a>、<a href="#m02-4">M02.4 开发工具链</a>')}
${beginner(`<p><strong>审计（Audit）</strong>：安全研究员在固定时间内审阅一份固定版本的代码，找出漏洞并写成报告。它不是保险，也不是“证明没有漏洞”。</p>
<p><strong>威胁模型（Threat model）</strong>：一张表，写清系统要保护什么资产、谁可能攻击、攻击者能做什么、系统信任谁。</p>
<p><strong>不变量（Invariant）</strong>：无论用户按什么顺序调用什么函数，都必须一直成立的性质。例如“合约余额 ≥ 所有用户存款之和”。</p>
<p><strong>符号执行（Symbolic execution）</strong>：不用具体数字，而是把输入当成未知数，一次推理所有可能的输入。</p>
<p><strong>形式化验证（Formal verification）</strong>：用数学方法证明代码在所有情况下满足某条规则，或者给出反例。</p>
<p><strong>漏洞赏金（Bug bounty）</strong>：协议公开承诺，谁报告漏洞就按严重程度付钱。</p>`)}

<h2>1. 一句话理解</h2>
${one('漏洞分类告诉你“找什么”，审计方法告诉你“怎么系统地找”，工具链帮你“用机器找得更多”，监控和应急决定“漏掉的那一个造成多大损失”。安全不是上线前的一次检查，而是贯穿设计到运营的流程。')}
${call('analogy', `<p>像飞机的安全体系：设计时做故障分析（威胁模型），出厂前做各种测试（模糊、形式化验证），第三方适航审查（审计），投入运营后有黑匣子和塔台（监控），出事有应急程序（应急响应）。</p>
<p>比喻的局限：飞机出事后可以停飞整个机型；合约一旦部署，攻击者和用户同时都能调用，而且很多合约不能停、不能改。所以“上线前”和“能暂停”都格外重要。</p>`)}
${art('一图看懂：审计从威胁模型开始，把“必须永远成立的事”写下来', 660, 380, [
  S.zone(10, 24, 180, 216, { t: '角色' }),
  S.zone(470, 24, 180, 216, { t: '外部依赖', k: 'idle' }),
  S.box(20, 52, 160, 50, { k: 'info', icon: 'person', t: '普通用户', s: '存入 / 提取 USDC' }),
  S.box(20, 112, 160, 50, { k: 'warn', icon: 'key', t: '管理员（多签）', s: '可改费率，上限 5%' }),
  S.box(20, 172, 160, 50, { k: 'ok', icon: 'shield', t: '守护者', s: '只能暂停' }),
  S.box(480, 52, 160, 50, { k: 'idle', dash: 1, icon: 'coin', t: 'USDC', s: '可冻结地址' }),
  S.box(480, 112, 160, 50, { k: 'idle', dash: 1, icon: 'eye', t: 'Chainlink 预言机', s: '1 小时内更新' }),
  S.box(480, 172, 160, 50, { k: 'idle', dash: 1, icon: 'chart', t: 'Uniswap 池', s: '只报价，不结算' }),
  S.box(250, 98, 160, 92, { k: 'key', icon: 'db', t: 'Vault 金库', s: '用户的 USDC\n份额代币\n协议手续费' }),
  S.arrow(182, 77, 248, 125, { k: 'plain' }),
  S.arrow(182, 137, 248, 144, { k: 'plain' }),
  S.arrow(182, 197, 248, 165, { k: 'plain' }),
  S.arrow(478, 77, 412, 125, { k: 'plain', dash: 1 }),
  S.arrow(478, 137, 412, 144, { k: 'plain', dash: 1 }),
  S.arrow(478, 197, 412, 165, { k: 'plain', dash: 1 }),
  S.box(10, 256, 640, 62, { k: 'ok', icon: 'check', t: '不变量：无论怎么操作都必须成立', s: 'I1 金库余额 ≥ 可赎回总额　I2 份额总量 ＝ 用户份额之和\nI3 费率 ≤ 5%　I4 暂停后存入与提取都失败' }),
  S.box(10, 328, 640, 42, { k: 'risk', icon: 'warn', t: '攻击面', s: '首个存款人捐赠操纵汇率 · 预言机过期 · 管理员私钥被盗后把费率设为上限' })
], [
  ['flow', '先列资产、角色和依赖，再写出不变量；审阅就是逐条找有没有路径能打破它。'],
  ['key', '不变量清单是主线：人工审阅逐条检查，工具链把它写成可执行的测试和规则。'],
  ['risk', '没有威胁模型的审计，容易只找到模式化漏洞，漏掉业务逻辑问题。'],
  ['limit', '这是一个示例金库的威胁模型；每个项目的角色、依赖和不变量都不同。']
], '中间是存款金库，左侧是三个角色：普通用户、多签管理员、只能暂停的守护者，右侧是三个外部依赖：USDC、预言机和 Uniswap 池；下方绿框列出四条必须永远成立的不变量，红框列出三种攻击面。', 'm02-10')}

<p>审计报告只是项目尽调的一环，完整的研究框架见 <a href="#m05-8">M05.8 项目研究与尽调</a>。</p>
<h2>2. 安全生命周期</h2>
${recall('<p>重入、访问控制、精度、外部调用、DoS 见 <a href="#m02-8">M02.8 合约安全 I</a>；预言机、闪电贷、签名、升级、治理攻击以及审计流程的概览图、事件响应状态机见 <a href="#m02-9">M02.9 合约安全 II</a>；Foundry 的模糊、不变量测试和 Slither 的基本用法见 <a href="#m02-4">M02.4 开发工具链</a>。本篇只讲方法和工具的深入用法。想系统学习漏洞原理与攻防实战，可读姊妹手册 <a href="https://claude.ai/artifact/AuMf2iv5HSYVzvQiBEE6pA" target="_blank" rel="noopener noreferrer">《Web3 安全手册》</a>。</p>')}
${layers('从设计到运营的安全层', [
  { name: '设计', sub: '上线前最便宜的修复点', chips: ['威胁模型', '不变量清单', '权限图'], kind: 'key' },
  { name: '开发', sub: '团队自己负责', chips: ['单元测试', '模糊 / 不变量测试', 'Slither 进 CI'] },
  { name: '外部审查', sub: '冻结一个 commit', chips: ['私有审计', '审计竞赛', '形式化验证'] },
  { name: '上线', sub: '限额逐步放开', chips: ['存款上限', '暂停开关', '漏洞赏金'] },
  { name: '运营', sub: '漏掉的问题在这里暴露', chips: ['实时监控', '应急预案', '复盘与披露'], kind: 'risk' }
], [
  ['flow', '每一层都假设上一层会漏掉问题。审计不是第一道防线，而是第三道。'],
  ['key', '同一个漏洞，在设计阶段修复只是改一行文档；上线后修复可能要暂停协议、迁移资金。'],
  ['limit', '没有任何一层能单独保证安全。审计过的协议仍然被攻击，原因常常是审计范围之外的代码、配置或升级。'],
  ['risk', '最常见的缺口在运营层：没有监控、没有暂停权限，或者暂停权限只在一个人手里。']
], ['冻结代码', '审计通过', '部署', '持续'])}

<h2>3. 一次审计怎么做</h2>
${steps2('审计项目的六个阶段', [
  { t: '① 定范围（Scoping）', d: '确定 commit 哈希、文件列表、代码行数（nSLOC）、外部依赖、部署链；确定时间和人数' },
  { t: '② 威胁模型', d: '列出资产、角色、信任假设、外部依赖、必须成立的不变量', kind: 'key' },
  { t: '③ 自动化扫描', d: 'Slither 打印器建立全局视图；检测器告警逐条确认或排除' },
  { t: '④ 人工审阅', d: '按入口函数逐个推演：谁能调用、改了什么状态、调用了谁、能否被重入或操纵', kind: 'risk' },
  { t: '⑤ 定级与报告', d: '每个问题写影响、可能性、复现步骤（最好是 Foundry PoC）、修复建议' },
  { t: '⑥ 修复复审', d: '只审修复提交的差异，确认没有引入新问题；报告注明最终审阅的 commit' }
], [
  ['flow', '范围定义的输出是一个固定 commit。之后任何改动都不在本次审计范围内。'],
  ['key', '威胁模型决定审阅的重点。没有威胁模型的审计，容易只找到“模式化”漏洞，漏掉业务逻辑问题。'],
  ['fail', '最常见的失败：审计后又改了代码直接上线，或者部署脚本、初始化参数不在审计范围。'],
  ['risk', '人工审阅是找到严重漏洞的主要来源，工具只能辅助。']
])}
<h3>3.1 威胁模型模板</h3>
<p>以一个“存款金库 + 管理员可调费率”的合约为例：</p>
${tbl(['项目', '内容（示例）'], [
  ['资产', '用户存入的 USDC；份额代币；协议累计的手续费'],
  ['角色', '普通用户；管理员（多签，可改费率，上限 5%）；守护者（只能暂停）；任何外部合约'],
  ['信任假设', '管理员不作恶但可能私钥泄露；USDC 合约行为正确；价格预言机在 1 小时内更新'],
  ['外部依赖', 'USDC（可能被冻结地址）、Chainlink 预言机、Uniswap 池（只用于报价，不用于结算）'],
  ['不变量', 'I1 金库 USDC 余额 ≥ 所有份额按当前汇率可赎回的总额；I2 份额总量 = 所有用户份额之和；I3 费率 ≤ 5%；I4 暂停后存入与提取都失败'],
  ['攻击面', '首个存款人通过捐赠操纵汇率；预言机过期；管理员私钥被盗后把费率设为上限']
])}
<p>不变量清单是整个流程的“主线”：人工审阅逐条检查有没有路径能打破它，工具链则把它写成可执行的测试和规则（第 4 节）。</p>
<h3>3.2 定级：影响 × 可能性</h3>
${tbl(['影响 ＼ 可能性', '高（任何人随时可触发）', '中（需要特定条件）', '低（需要特权或极端条件）'], [
  ['高（资金被盗或永久冻结）', '<b>Critical</b>', 'High', 'Medium'],
  ['中（部分资金损失、临时冻结）', 'High', 'Medium', 'Low'],
  ['低（功能异常、无资金损失）', 'Medium', 'Low', 'Low / Info']
])}
<p>这张矩阵是行业惯例，各家措辞不同。${tag('惯例')}漏洞赏金平台 Immunefi 的 v2.3 分级按影响定级：直接盗取用户资金、永久冻结资金、篡改治理投票结果、协议资不抵债属于 Critical；盗取未领取收益、临时冻结资金属于 High。${cite('Immunefi Vulnerability Severity Classification System v2.3', 'https://immunefi.com/immunefi-vulnerability-severity-classification-system-v2-3/')}</p>
<p><strong>算一算（示例）：</strong>估算一次私有审计的工作量。代码 1,800 nSLOC，复杂度中等，计划 2 名审计员。</p>
${steps([
  '假设每名审计员每天能深入审阅约 200–300 nSLOC（示例经验值，复杂代码会更低）' + tag('惯例') + '。',
  '单人需要 1,800 ÷ 250 ≈ 7.2 人天；审计强调两人独立覆盖同一代码，总量 ≈ 7.2 × 2 ≈ 14.4 人天。',
  '加上威胁建模、写 PoC、写报告约 20%：14.4 × 1.2 ≈ 17.3 人天。',
  '2 人并行 ≈ 8.6 个工作日，即约 2 周。修复复审另计 1–3 天。',
  '结论：在合约冻结前至少 3–4 周预约审计，并把修复复审时间排进上线计划。'
])}

<h2>4. 工具链：每种工具抓什么</h2>
${compare('四类自动化方法', [
  { name: '静态分析', tag: 'Slither', kind: 'info', points: ['不运行代码，分析语法树和数据流', '秒级出结果，适合进 CI', '擅长模式化问题', '误报多，要人工过滤'] },
  { name: '模糊 / 不变量测试', tag: 'Foundry、Echidna、Medusa', kind: 'key', points: ['随机生成输入和调用序列', '找到反例时给出最小复现', '覆盖“意想不到的调用顺序”', '跑得再久也只是抽样'] },
  { name: '符号测试', tag: 'Halmos', kind: 'info', points: ['把参数当未知数，覆盖所有取值', '复用 Foundry 风格的测试', '循环和调用深度受限', '路径爆炸时会超时'] },
  { name: '形式化验证', tag: 'Certora', kind: 'warn', points: ['用规范语言写规则，证明或给反例', '能对关键性质给出“全部情况”的结论', '写规则需要专门训练', '证明的只是你写下的规则'] }
], [
  ['flow', '从左到右，覆盖面越来越完整，成本也越来越高。常见组合：Slither 进 CI，不变量测试作为日常，核心模块用符号测试或形式化验证。'],
  ['limit', '所有工具都只检查你告诉它的性质。威胁模型漏掉的不变量，工具也不会去检查。'],
  ['key', '同一组不变量，最好在多种工具里各写一遍：模糊测试找反例快，形式化验证给出完整结论。'],
  ['risk', '“工具没有告警”不等于“没有漏洞”。经济攻击和跨协议组合问题通常需要人工分析。']
])}
<p>审计 ZK 电路要另查“欠约束”（约束少写、证明者可伪造见证）这类漏洞，见 <a href="#m07-3">M07.3 第一个电路 Circom</a>。</p>
<h3>4.1 Slither：先建立全局视图</h3>
<p>Slither 是 Trail of Bits 开源的静态分析框架，内置约 100 个检测器，还有一组“打印器”帮助审计员快速理解代码结构。${cite('crytic/slither（GitHub）', 'https://github.com/crytic/slither')}</p>
${code('BASH', `
slither . --print human-summary      # 合约数量、复杂度、各严重级别告警数
slither . --print vars-and-auth      # 每个函数写哪些状态变量、有哪些权限检查（审访问控制最有用）
slither . --print function-summary   # 函数可见性、修饰器、读写变量、外部调用
slither . --print entry-points       # 所有可从外部调用的状态修改函数 = 攻击面清单
slither . --triage-mode              # 逐条标记误报，结果写入 slither.db.json，下次不再出现
slither-check-upgradeability . MyVaultV1 --new-contract-name MyVaultV2   # 升级前检查存储布局
`)}
<h3>4.2 不变量测试：把威胁模型变成代码</h3>
<p>以 3.1 节的 I1、I3 为例，在 Foundry 的 Handler 模式里写成不变量（Handler 的基本结构见 <a href="#m02-4">M02.4</a>）：</p>
${code('SOLIDITY', `
// test/invariant/VaultInvariant.t.sol
contract VaultInvariantTest is Test {
    Vault vault; MockUSDC usdc; Handler handler;

    function setUp() public {
        usdc = new MockUSDC();
        vault = new Vault(usdc, admin);
        handler = new Handler(vault, usdc);      // Handler 里用 bound() 约束参数，并记录幽灵变量
        targetContract(address(handler));
    }

    // I1：金库持有的 USDC 足以按当前汇率赎回全部份额
    function invariant_solvent() public view {
        assertGe(usdc.balanceOf(address(vault)), vault.convertToAssets(vault.totalSupply()));
    }

    // I3：任何调用序列后，费率都不超过上限
    function invariant_feeCapped() public view {
        assertLe(vault.feeBps(), 500);
    }
}
// foundry.toml 中可调：[invariant] runs = 256, depth = 100, fail_on_revert = false
`)}
<h3>4.3 Echidna 与 Medusa：另一种随机引擎</h3>
<p>Echidna 和 Medusa 都来自 Trail of Bits。Echidna 用 <code>echidna_</code> 前缀、无参数、返回 bool 的函数表示属性；Medusa 基于 go-ethereum，受 Echidna 启发，默认识别 <code>fuzz_</code> 前缀，Trail of Bits 表示今后主要精力放在 Medusa。${cite('Trail of Bits：Unleashing Medusa: Fast and scalable smart contract fuzzing（2025-02）', 'https://blog.trailofbits.com/2025/02/14/unleashing-medusa-fast-and-scalable-smart-contract-fuzzing/')}换一个随机引擎跑同一组不变量，常常能找到 Foundry 没碰到的调用顺序。</p>
${code('SOLIDITY', `
// test/echidna/VaultEchidna.sol —— 运行：echidna test/echidna/VaultEchidna.sol --contract VaultEchidna
contract VaultEchidna {
    MockUSDC usdc = new MockUSDC();
    Vault vault = new Vault(usdc, address(this));

    constructor() { usdc.mint(address(this), 1e30); usdc.approve(address(vault), type(uint256).max); }

    // 引擎会随机调用下面这些公开函数，参数随机
    function deposit(uint256 a) public { vault.deposit(a % 1e24, address(this)); }
    function withdraw(uint256 a) public { vault.withdraw(a % 1e24, address(this), address(this)); }
    function donate(uint256 a) public { usdc.transfer(address(vault), a % 1e24); } // 模拟捐赠攻击

    // 属性：无参数、返回 bool、以 echidna_ 开头
    function echidna_solvent() public view returns (bool) {
        return usdc.balanceOf(address(vault)) >= vault.convertToAssets(vault.totalSupply());
    }
}
`)}
<h3>4.4 Halmos 与 Certora：覆盖所有输入</h3>
<p>Halmos 是 a16z 开源的符号测试工具，复用 Foundry 风格的测试合约，默认运行 <code>check_</code> 前缀的函数，参数被当成覆盖全部取值的符号变量。${cite('a16z crypto：Halmos v0.1.0 release highlights', 'https://a16zcrypto.com/posts/article/release-notes-halmos-v0-1-0')}Certora Prover 用 CVL 规范语言写规则和不变量，对每条规则给出“通过”或反例。${cite('Certora 文档：Rules', 'https://docs.certora.com/en/latest/docs/cvl/rules.html')}</p>
${code('SOLIDITY', `
// Halmos：pip install halmos，然后在项目根目录运行 halmos --function check_fee
function check_feeNeverExceedsCap(uint256 newFee) public {
    vm.prank(admin);
    try vault.setFeeBps(newFee) {} catch {}
    assert(vault.feeBps() <= 500);   // 对 newFee 的全部 2^256 种取值成立，否则给出反例
}
`)}
${code('CVL', `
// Certora CVL 规则（specs/Vault.spec），运行：certoraRun src/Vault.sol --verify Vault:specs/Vault.spec
methods {
    function totalSupply() external returns (uint256) envfree;
    function balanceOf(address) external returns (uint256) envfree;
}

// 规则：任何人的 transfer 都不改变份额总量
rule transferKeepsTotalSupply(address to, uint256 amount) {
    env e;
    uint256 before = totalSupply();
    transfer(e, to, amount);
    assert totalSupply() == before, "transfer must not change totalSupply";
}
`)}
${call('info', '<p>“形式化验证通过”的意思是：<strong>你写下的规则</strong>在模型假设下对所有输入成立。规则写错、写少，或者模型假设（例如外部合约的行为）与真实不符，证明就没有覆盖真实风险。读审计报告时要看它验证了哪些规则。</p>')}

<h2>5. 审计竞赛与漏洞赏金</h2>
${tbl(['形式', '怎么运作', '优点', '局限'], [
  ['私有审计', '协议付费请一家公司，固定团队、固定时间', '深度、可沟通、能做设计评审', '覆盖面取决于少数几个人'],
  ['审计竞赛', '协议出奖金池，大量独立研究员在固定时间内竞赛找漏洞，评审确定有效性和严重程度。以 Code4rena 为例（2026 年 5 月宣布停运，赏金客户由 Immunefi 接手），流程是提交期 → 评审期 → 48 小时评审后问答，之后可邀请优胜者做修复复审。' + cite('Code4rena 文档', 'https://docs.code4rena.com/'), '视角多、覆盖广', '提交质量参差，重复报告多；需要协议团队投入大量时间回应'],
  ['带首席的竞赛', 'Sherlock 会为比赛指派一名“首席高级研究员”做完整审阅，并在修复不超过一天工作量时负责修复复审。' + cite('Sherlock 文档：Lead Senior Watson selection process', 'https://docs.sherlock.xyz/audits/watsons/lead-senior-watson-selection-process'), '兼顾深度和广度', '成本高于单纯竞赛'],
  ['漏洞赏金', '上线后长期开放，按严重程度付钱；Immunefi 是最常见的平台', '覆盖运营期，攻击者也可能选择报告', '只有赏金足够有吸引力才有效']
])}
<p>Cantina 等平台同时提供私有审计、竞赛和赏金。选择的经验：核心新代码先做私有审计，再做竞赛扩大覆盖；上线后保持赏金，赏金上限与协议锁仓量挂钩。${tag('惯例')}</p>

<h2>6. 上线后的监控</h2>
<p>监控回答一个问题：<strong>攻击发生的第一分钟，团队能不能知道</strong>。两个变化要注意：OpenZeppelin 在 2025 年 6 月 30 日停止 Defender 新用户注册，并宣布托管平台在 2026 年 7 月 1 日停止服务（截至 2026 年 11 月，这一日期已过，新项目不要再选 Defender），替代方案是开源、可自托管的 Monitor 和 Relayer。${cite('OpenZeppelin：Doubling Down on Open Source and Phasing Out Defender', 'https://www.openzeppelin.com/news/doubling-down-on-open-source-and-phasing-out-defender')}Forta 网络由“检测机器人”和“扫描节点”组成，任何人都可以编写机器人监控链上活动。${cite('Forta 文档：Getting started', 'https://docs.forta.network/en/latest/getting-started/')}</p>
${tbl(['监控规则（示例）', '阈值（示例）', '触发后动作'], [
  ['单笔或 10 分钟内金库净流出', '> TVL 的 5%', '高优先级告警，值班人 5 分钟内确认'],
  ['特权函数被调用', 'setFee、upgradeTo、grantRole 任意一次', '告警到安全频道；核对是否有对应的治理提案'],
  ['预言机价格偏离', '与第二来源偏差 > 3%，或超过心跳时间未更新', '告警；必要时暂停借款'],
  ['不变量链上检查', '定时读 totalAssets 与 totalSupply，偿付比 < 1', '立即升级为事故'],
  ['异常合约交互', '新部署的合约在同一区块内调用闪电贷 + 本协议', '告警并人工研判（可能是攻击准备）']
])}

<h2>7. 应急响应预案</h2>
${recall('<p>“告警 → 暂停 → 调查 → 时间锁修复 → 恢复 → 复盘”的状态机，以及“暂停权限只能停不能转钱”的原则，见 <a href="#m02-9">M02.9 合约安全 II</a> 第 6.3 节。本节给出可以直接放进团队文档的执行清单。</p>')}
${mm('事故发生后的第一小时', `
flowchart TB
  A["告警触发"] --> B{"5 分钟内确认<br/>是否真实攻击"}
  B -->|"误报"| Z["记录并调优规则"]
  B -->|"真实"| C["拉起作战室<br/>指定指挥人与记录人"]
  C --> D["守护者多签调用 pause<br/>覆盖所有入口"]
  C --> E["联系 SEAL 911<br/>与交易所 稳定币发行方"]
  D --> F{"剩余资金<br/>仍有风险吗"}
  F -->|"是"| G["白帽救援<br/>按 Safe Harbor 转入指定地址"]
  F -->|"否"| H["定位根因<br/>准备修复"]
  G --> H
  H --> I["对外公告<br/>只说已确认的事实"]
`, [
  ['flow', '暂停和联络并行进行。暂停越快，损失越小；联络越早，交易所和稳定币发行方越有机会冻结赃款。'],
  ['key', 'SEAL 911 是安全联盟（SEAL）运营的免费 Telegram 紧急求助通道，由白帽志愿者响应正在发生的安全事件。' + cite('Security Alliance：SEAL 911', 'https://securityalliance.org/seal-911')],
  ['risk', '白帽救援要事先授权。SEAL 的 Safe Harbor 框架让协议预先声明：白帽可以抢先转移有风险的资金，72 小时内归还到指定地址，默认奖励为救回资产的 10%、上限 100 万美元，具体条款由各协议设定。' + cite('Security Alliance：Safe Harbor', 'https://securityalliance.org/safe-harbor')],
  ['fail', '常见失误：暂停只覆盖存款没覆盖提取；作战室在公开频道讨论，攻击者实时看到；公告里猜测原因，之后又改口。']
])}
<p>追踪被盗资金流向的方法见 <a href="#m12-5">M12.5 链上取证</a>，在一个完整项目里写出上线清单和应急手册见 <a href="#m16-4">M16.4 上线与应急</a>。</p>
${tbl(['预案条目', '事前准备', '验收方式'], [
  ['暂停权限', '守护者多签 + 覆盖所有入口的 pause；签名人分布在不同时区', '每季度在测试网演练一次，记录从告警到暂停的分钟数'],
  ['联络清单', '安全团队、审计方、主要交易所、稳定币发行方、SEAL 911 的联系方式', '每季度核对一次是否过期'],
  ['作战室', '预先建好私密频道，规定指挥人、记录人、对外发言人', '演练时检查角色是否明确'],
  ['白帽与赏金', '采用 Safe Harbor 并公布救援地址；赏金页面写清范围', '在协议文档能找到这两项'],
  ['披露', '复盘模板：时间线、根因、损失、修复、补偿方案', '事故后 7 天内发布初步复盘（示例目标）']
])}
${cases([
  ['Euler Finance：被盗后通过谈判追回', '2023-03-13', '<p>Euler 被闪电贷攻击，损失约 1.97 亿美元。协议公开提出 10% 的赏金并悬赏线索；攻击者从 3 月 18 日起分批归还，到 4 月 4 日 Euler 宣布所有可追回的资金已全部归还。</p><p>启示：应急响应不止“暂停”，还包括与攻击者沟通、与链上分析机构和执法合作。可追回性取决于资金是否已经混币。</p>', [['The Block：Euler hacker returns $31 million, marking end to recoverable funds', 'https://www.theblock.co/post/224705/euler-hacker-returns-funds'], ['The Block：Euler exploiter returns $5.4 million in ETH', 'https://www.theblock.co/post/220983/euler-exploiter-returns-5-4-million-in-eth-to-defi-protocol']]]
], 'h3')}

${tryit(`<p><strong>动手练习：</strong>对同一个小金库跑三种工具。</p>
${steps([
  '在 Foundry 项目里写一个简单的 ERC-4626 风格金库（或用 <a href="#m02-3">M02.3</a> 的 ETH 金库），先为它写 3 条不变量（偿付、份额守恒、费率上限）。',
  '运行 <code>slither . --print vars-and-auth</code>，核对每个修改费率或权限的函数都有权限检查。',
  '运行 <code>forge test --match-contract Invariant</code>，把 <code>depth</code> 从 15 调到 100，观察运行时间和是否出现反例。',
  '<code>pip install halmos</code>，为费率上限写一个 <code>check_</code> 函数并运行 <code>halmos --function check_</code>。',
  '故意删掉 <code>setFeeBps</code> 里的上限检查，再跑一遍三种工具，记录哪个工具最先报告问题。'
])}
<p>预期结果：Slither 的 vars-and-auth 显示函数写了 feeBps；不变量测试和 Halmos 都给出反例，Halmos 的反例通常是一个大于 500 的具体数值。</p>`)}

${exercises([
  ['为一个借贷池写出 4 条不变量，并说出每条适合用哪种工具检查。', '<p>例：① 总借款 ≤ 总存款（不变量测试）；② 任何用户的健康因子 < 1 时可被清算（不变量测试 + 人工）；③ 利率模型输出单调不减（Halmos 对利用率参数做符号测试）；④ 存款再取出不会多于存入加利息（Certora 规则或不变量测试）。</p>'],
  ['审计报告里一个问题被评为 Medium：“管理员可以把费率设为 100%”。你作为项目方，会怎么回应和修复？', '<p>先确认影响：费率 100% 意味着用户收益全部归管理员，属于有条件的价值损失。修复：在 setFee 里加硬上限（例如 5%）；修改费率走时间锁；把管理员换成多签。然后请审计方复审修复提交。</p>'],
  ['监控显示 10 分钟内金库流出 8% 的 TVL，但交易看起来是正常提取。你的处理步骤是什么？', '<p>按预案：5 分钟内确认是否攻击（看提取地址是否集中、是否新合约、是否伴随闪电贷或价格异常）；不确定时先暂停，因为暂停的成本远小于继续被盗；拉作战室；确认是正常挤兑后恢复，并公告原因。</p>'],
  ['为什么“审计过”的协议仍然会被攻击？列出三个原因。', '<p>① 审计后改过代码或升级了实现，新代码不在范围内；② 漏洞在审计范围之外（部署脚本、初始化参数、外部依赖、前端）；③ 经济或组合攻击超出了威胁模型的假设。</p>']
])}
${checklist([
  '能为一个合约写出威胁模型表：资产、角色、信任假设、外部依赖、不变量。',
  '能按影响 × 可能性给一个问题定级，并写出带 Foundry PoC 的报告条目。',
  '能用 Slither 打印器列出攻击面和每个函数的权限检查。',
  '能把同一条不变量分别写成 Foundry 不变量、Echidna 属性和 Halmos check 函数。',
  '能为上线协议写出 5 条监控规则和第一小时的应急步骤。'
])}
${mistakes([
  ['审计过就安全了。', '审计只覆盖一个 commit、一段时间和审计员想到的场景。它降低风险，不消除风险。'],
  ['Slither 没有告警就没有漏洞。', '静态分析只找模式化问题，业务逻辑和经济攻击要靠不变量和人工。'],
  ['模糊测试跑了一晚上没出错，就证明了性质。', '模糊测试是抽样。要“所有输入”的结论，用符号测试或形式化验证。'],
  ['形式化验证通过就绝对安全。', '它只证明你写下的规则；规则少写或模型假设不对，证明就没有覆盖真实风险。'],
  ['出事后先查清原因再暂停。', '先暂停再调查。暂停的成本远小于继续被盗。']
])}
${recap([
  '安全是生命周期：设计（威胁模型）→ 开发（测试）→ 外部审查 → 限额上线 → 监控与应急。',
  '审计六步：定范围、威胁模型、自动化扫描、人工审阅、定级报告、修复复审；输入永远是一个固定 commit。',
  '工具各有分工：Slither 建立视图并抓模式化问题；Foundry / Echidna / Medusa 随机找反例；Halmos 和 Certora 覆盖全部输入。',
  '审计竞赛扩大覆盖，漏洞赏金覆盖运营期；Immunefi 按影响定级。',
  '监控决定发现速度，预案决定处置速度：先暂停、拉作战室、联络 SEAL 911，按 Safe Harbor 救援，按事实披露。'
])}
${quiz([
  { q: '审计范围定义阶段最重要的输出是什么？', o: ['审计报价', '一个固定的 commit 哈希和文件清单', '漏洞赏金金额，以及各等级漏洞的定级标准', '上线日期，以及审计必须完成的最后期限'], a: 1, why: '审计结论只对那个 commit 有效。之后的任何改动都需要复审。' },
  { q: '下面哪种工具能对一个函数参数的全部取值给出结论？', o: ['Slither 检测器', 'Foundry 模糊测试', 'Halmos 符号测试', '人工抽查'], a: 2, why: 'Halmos 把参数当符号变量，覆盖全部取值；模糊测试只是随机抽样。' },
  { q: 'Echidna 的属性函数需要满足什么条件？', o: ['以 test_ 开头，且至少有一个参数用来接收随机输入', '以 echidna_ 开头、无参数、返回 bool', '以 check_ 开头，用 assert 断言，不需要返回值', '必须是 external payable'], a: 1, why: 'Echidna 调用无参数、返回 bool、以 echidna_ 开头的函数检查属性；check_ 是 Halmos 的约定。' },
  { q: '按 Immunefi v2.3，下面哪项属于 Critical？', o: ['临时冻结资金', '盗取未领取的收益', '直接盗取用户资金', 'Gas 优化建议'], a: 2, why: '直接盗取用户资金、永久冻结资金、篡改治理结果等属于 Critical；临时冻结和盗取未领取收益属于 High。' },
  { q: '监控发现疑似攻击、但还不能确认时，预案的第一步通常是？', o: ['等待更多数据，确认是攻击后再决定', '发布公告说明原因，提醒用户自行提款', '由守护者多签暂停协议并拉起作战室', '联系攻击者谈判'], a: 2, why: '暂停只影响可用性，继续被盗影响资金。先暂停，再调查。' }
])}
${terms([
  ['威胁模型', 'Threat model', '列出资产、角色、信任假设、外部依赖和不变量的分析文档。'],
  ['代码行数（不含注释空行）', 'nSLOC', '审计范围和报价常用的代码规模指标。'],
  ['概念验证', 'PoC (Proof of Concept)', '能复现漏洞的最小测试或脚本。'],
  ['符号测试', 'Symbolic testing', '把输入当作符号变量、一次覆盖所有取值的测试方法。'],
  ['形式化验证', 'Formal verification', '用数学方法证明代码满足规则或给出反例。'],
  ['审计竞赛', 'Audit contest', '由奖金池吸引大量独立研究员在固定时间内竞赛找漏洞。'],
  ['漏洞赏金', 'Bug bounty', '按严重程度向漏洞报告者付费的长期计划。'],
  ['作战室', 'War room', '事故期间由指挥人、记录人、技术与对外人员组成的私密协作频道。'],
  ['白帽安全港', 'Safe Harbor', '协议预先授权白帽在攻击中抢救资金并约定归还与奖励的框架。']
])}
` });
})();
