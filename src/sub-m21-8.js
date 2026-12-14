/* ---------- M21 安全 · 应用安全：M21.8 应用安全 / 产品安全工程师 ---------- */
(() => {
CUR = 'm21-8';
roleGuide({ id: 'm21-8', uid: 'job-appsec', role: '应用安全 / 产品安全工程师', nav: '应用安全 / 产品安全工程师', title: 'M21.8 应用安全 / 产品安全工程师：面试指导', desc: '交易所业务逻辑与并发超扣、Java 和 Go 白盒审计、越权定级、账户接管与 API Key、SSRF、App 客户端、助记词熵与插件钱包消息通道、签名前风险检测、DApp 前端与 CI/CD 供应链、发布被投毒的应急、规则化；18 道高频题',
  alias: ['Application Security Engineer', 'AppSec Engineer', 'Senior Application Security Engineer', 'Application Security Architect', '应用安全工程师', '应用安全架构师', '应用安全工程师（DEX）', '安全工程师（Web3 Security Engineer）', '移动端安全工程师', 'Product Security Engineer', 'Staff Product Security Engineer', 'Senior Security Engineer, Product', 'Senior Security Engineer - Product Security', 'Senior Staff Security Engineer, Product Security', 'Senior Product Security Engineer', '产品安全工程师'],
  week: ['过新需求和技术方案评审，写威胁模型：动到资金、权限、用户数据的改动，以及新链接入、签名弹窗改版、交易模拟、登录与会话、第三方 RPC。', '人工审高风险服务和合并请求（可用 AI 辅助，但要人工复核）：提币、划转、下单、API Key、安全设置接口，插件消息通道、本地 vault、交易构造、部署脚本。', '复现本周公开的框架漏洞（Spring、Fastjson、Gin 中间件），判断自家是否受影响。', '跟进漏洞工单和赏金报告：复现、定级、和研发对修法，修完或发版后回归验证。', '查依赖和 CI/CD：新加的 npm 包、未固定版本的 GitHub Action、商店和网站的发布凭证、线上产物哈希。', '把反复出现的问题和新出现的钓鱼签名、drainer 手法写进编码规范、SAST 规则或回归用例。'],
  not: '不做长期红蓝对抗和钓鱼演练，那是 <a href="#m21-11">M21.11 渗透测试 / 红队工程师</a>；不管云账号、主机基线、员工电脑和告警值守，那是 <a href="#m21-14">M21.14 云安全工程师</a>、<a href="#m21-15">M21.15</a> 和 <a href="#m21-12">M21.12 安全运营 / 安全事件响应工程师</a>；不审智能合约、不负责合约放行，那是 <a href="#m21-1">M21.1</a> 和 <a href="#m21-5">M21.5 协议安全工程师</a>；不管托管密钥和签名系统，那是 <a href="#m21-6">M21.6</a>；不维护链上风险地址库、不写链上实时检测规则，那是 <a href="#m21-16">M21.16 安全研究员 / 检测开发工程师（链上威胁检测）</a>和 <a href="#m21-7">M21.7</a>；不写钱包或 DApp 功能，那是 <a href="#m20-4">M20.4 钱包前端 / 移动端工程师</a>和 <a href="#m20-1">M20.1 Web3 前端开发工程师（DApp 方向）</a>。也常和 <a href="#m21-9">M21.9 安全开发工程师（安全平台）</a>混：那边写扫描平台，这里用工具和人工找业务漏洞。真实招聘里两个叫法的区别：交易所（Bybit、币安、OKX）多招“应用安全”，按服务和漏洞类型分工，JD 偏 Java、Go 白盒审计和交易所业务逻辑；钱包公司和协议团队（Phantom、Jito Labs、Ondo、Ripple、Galaxy）多招“产品安全”，对一条产品线（钱包、DApp、钱包基础设施 API）从设计到发布整体负责，JD 偏威胁建模、客户端与签名安全、供应链和发布链路。JD 里写插件、移动钱包、CI/CD 和发布凭证的偏产品安全，写充提、划转、API Key 和代码审计报告的偏应用安全。交易所的移动端安全（App 逆向、加固）多数单独招，但面试套路和这里相同。Trust Wallet 同类岗位叫 Security Operations Engineer，内容偏漏洞挖掘，更接近 <a href="#m21-11">M21.11 渗透测试 / 红队工程师</a>。',
  duties: [
    ['Bybit：对 Java、Go、JS、C++ 业务代码做人工安全审计，写审计报告；跟踪并复现最新漏洞', '读服务的路由、鉴权中间件和金额处理代码；每个问题写位置、触发条件、复现步骤、修法', '现场给几十行提币或划转代码，限时找漏洞并写修复', '一份脱敏审计报告；本篇实操题 1 的作答；审 <a href="#m15-2">M15.2</a> 迷你 CEX 的报告'],
    ['Polymarket、Bybit：测扫描器看不到的业务逻辑：下单、充提、账户与 API Key 管理、限频', '给充值、提币、子账户、返佣画数据流，找并发超扣、越权、精度、流程绕过；用两个测试账号交叉调用测越权', '问交易所业务逻辑漏洞重点看哪几类，追问 Redis 账本怎么保证原子', '一张标好攻击点的资金流程图（<a href="#m09-3">M09.3</a>、<a href="#m09-7">M09.7</a>）'],
    ['币安（应用安全架构师）：做架构和安全需求评审，制定安全编码规范，指导研发', '参加新功能设计评审，写威胁模型；把高频问题整理成 Java 编码规范和检查清单', '给一个新功能（例如开放 API Key、提币白名单）做威胁建模并排优先级', '一份威胁模型文档（<a href="#m09-3">M09.3</a>）'],
    ['Phantom：主导新产品和重大架构变更的安全评审，重点看授权边界、敏感数据、交易完整性、密钥材料和第三方集成；覆盖移动端、Web、API 和后端', '给新功能画数据流：dApp 请求从内容脚本到后台、到签名弹窗、到私钥解密，每一跳标出信任边界；写清“哪一层被攻破会怎样”', '给一张插件钱包架构图让你找信任边界；追问内容脚本能不能直接触发签名、弹窗内容由谁渲染', '插件或移动钱包 Demo 的威胁模型（<a href="#m03-12">M03.12</a>、<a href="#m08-12">M08.12</a>）；本篇实操题 2 的作答'],
    ['Jito Labs、Ondo Finance：做产品与协议安全评审：威胁建模、安全设计评审、白盒代码审查；重点审认证、会话、加密、钱包和签名流程、RPC 与第三方集成', '在设计阶段指出问题，比上线后写报告便宜；每个新功能给一页威胁模型和必须修的清单', '给一个“用户签名后由后端代下单”的设计，让你找攻击面并排优先级', '一份 DApp 威胁模型：签名请求、RPC、前端托管、后端代签各一节（<a href="#m03-6">M03.6</a>）'],
    ['Mysten Labs、Phantom：负责软件供应链和发布安全：依赖和 CI/CD 防投毒、GitHub Actions 注入、构建来源与签名；包被劫持时数小时内响应', '锁版本、<code>npm ci --ignore-scripts</code>、固定 Action 的 commit；商店发布账号用硬件密钥加多人审批；出事时查哪些构建用过坏版本', '场景题：插件新版本被植入窃取助记词的代码，前两小时做什么；问 <code>pull_request_target</code> 为什么危险', '给自己的 DApp 配好 CSP、SRI、锁版本和产物哈希监控（<a href="#m03-8">M03.8</a>）'],
    ['国内 DEX 团队（应用安全工程师）、OneKey（安全工程师）、Ripple、Galaxy（产品安全）：主导 SDL 或作为业务线的专属安全伙伴，建立漏洞分级、修复 SLA 和复测机制；外部渗透测试和赏金的发现进风险登记册', '测 API Key 越权、限频绕过、返佣和积分滥用；每个高危问题跟到复测关闭；跟着产品路线图提前介入，把安全要求变成研发能执行的流程', '现场给一个下单或提现接口，问越权和业务滥用怎么测；问你怎么在不拖慢发版的前提下推动修复，给一份渗透测试报告让你排优先级', '一份脱敏的业务逻辑测试报告；一张漏洞分级和修复时限表；一次推动跨团队修复的经历；CTF 或 CVE、CNVD 记录'],
    ['交易所移动端安全工程师（Rebase 招聘帖）、OKX Mobile Security：评估客户端风险，做 App 渗透、逆向、加固，处理客户端漏洞和赏金报告', '用 Frida 和逆向工具看本地存储、证书校验、深链接；推动加固和服务端兜底', '问白帽绕过 root 检测、hook 签名函数算不算漏洞、怎么定级', '一份对开源交易 App 或钱包 App 的测试报告（<a href="#m03-12">M03.12</a>）'],
  ],
  lv: ['初级 / 中级：漏洞原理三连（原理、利用、修复），主语言框架的危险点，现场审一段代码；产品安全岗还要能读 TypeScript、Go 或 Rust 代码，讲清签名流程和本地密钥存储，能讲 Bybit、Ledger Connect Kit 两起供应链事件。Bybit 要求 3 年以上 Java 或 Go 开发或审计经验；Mysten Labs、Ondo 要 3 年以上；OneKey 要 2 年以上，也接受应届生。', '资深 / 架构师 / Staff：多考威胁建模和架构评审，整条产品线的供应链和发布完整性，怎么把一类漏洞变成规范和 CI 检查，怎么让研发愿意改，AI 辅助审查的结果怎么验证，以及在小团队里一人覆盖多条产品线。币安架构师岗要 6 年以上应用安全或开发经验；Polymarket 的 Staff 岗要求把 AI 代码审查和分诊做成平台；Phantom 为 Staff 级，Jito 要 5 年以上且有开发背景。'],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 20–30 分钟', '主语言、做过的审计或渗透项目、负责过哪条产品线（Web、移动端还是插件）、赏金或 SRC 记录；中英文；远程时区与地点', '简历只有工具名，没有发现过的漏洞和影响；说不出自己负责过的产品和在其中推动过的一项改变'],
    ['技术一面：漏洞原理与简历深挖', '视频 60 分钟', '漏洞原理三连（原理、利用、修复）；主语言框架的审计点；钱包岗加问助记词、本地存储、签名流程；深挖简历里一个漏洞或一次设计评审', '只会背 payload，讲不出根因和修复；应聘钱包公司却讲不清私钥在哪、签名请求怎么流转'],
    ['技术二面：现场代码审计或威胁建模', '60–90 分钟：现场审一段代码，或限时线上审计题', '交易所岗审一段提币、划转代码，钱包岗审一段插件钱包或 DApp 代码；按严重程度排序并写修复；或对一个新功能（API Key、提币白名单、签名弹窗、后端代签）做威胁建模', '只找出注入、日志、硬编码这类表面问题，漏掉并发超扣、越权、2FA 绕过、消息来源校验和熵来源；找到漏洞却给不出能落地的修法'],
    ['场景面：供应链与发布（产品安全岗常见）', '45–60 分钟', '前端被换、插件发布被投毒、CI 凭证泄露的处置和预防', '先查根因再止血；只想到依赖投毒，漏掉发布凭证和 DNS'],
    ['交叉面 / 负责人面', '45–60 分钟', '风险排序与推动能力：怎么让研发修、怎么定例外、怎么在不拖慢发版的前提下推动修复、怎么把一类问题变成规则；值班意愿', '不会用资金影响给风险排优先级；只会提工单不会推动；把安全说成发版的关卡，拿不出折中方案'],
    ['HR 面与背景调查', '30 分钟 + 背调', '动机、稳定性；安全岗背调通常更严，可能核实前雇主、学历和过往经历', '简历夸大被背调发现；对安全岗的保密和合规要求表现出抵触'],
  ],
  roundsNote: '<p>国内团队（币安、OKX、Bybit、Bitget、Gate 的华人技术团队）多为 2–3 轮技术面加 HR 面，一面考基础，二面考现场审计或场景；欧美公司多为“招聘方电话、技术电话、多轮现场”的结构；钱包公司和协议团队的产品安全岗多为 4–5 轮，资深岗常加一轮和工程负责人的设计讨论。Blind 上有候选人回忆 Coinbase 的 AppSec 环节是“代码审查加现场攻击一个加密钱包 App”，再做威胁建模，这是候选人自述，具体以招聘方告知为准。2026 年不少 JD 新增“会用 AI 做安全”的要求（Bybit、Polymarket、Phantom 都写了），面试里可能问你怎么验证 AI 审查的结果。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '业务与钱包基础：画出交易所注册、充值、划转、下单、提币五条流程并标出攻击点；写清插件和手机钱包的私钥分别存在哪里', ['m09-2', 'm09-3', 'm09-7', 'm08-1', 'm08-2']],
      ['第 3–4 天', '账本与并发：冻结、幂等、原子扣减；写一个并发超扣的复现和回归测试；审计 M15.2 迷你 CEX，做本篇实操题 1', ['m09-4', 'm09-12', 'm15-2']],
      ['第 5–7 天', '账户、API 与客户端：登录、2FA、Passkey、API Key 签名；插件消息通道、本地 vault、Keychain / Keystore；做“提币白名单”威胁建模和本篇实操题 2', ['m09-3', 'm00-3', 'm08-12', 'm03-12']],
      ['第 8–10 天', '签名与交易安全、SSRF：EIP-712、Permit、交易模拟及其局限；Java 和 Go 框架危险点；把一类漏洞写成 Semgrep 规则', ['m03-6', 'm08-8', 'm03-5', 'm09-12']],
      ['第 11–12 天', '前端与供应链：CSP、SRI、DNS、npm 投毒、GitHub Actions；复盘 Ledger Connect Kit、Bybit、Trust Wallet 插件三起事件', ['m03-8', 'm03-9', 'm02-12']],
      ['第 13–14 天', '刷本篇 18 题，准备 2 个自己的漏洞故事；对着模拟面试出声练两遍', ['m09-10', 'm00-6']],
    ],
    w4: [
      ['第 1 周', '补基础：签名与哈希、交易结构、钱包分类、助记词与 HD 派生；交易所业务与账户体系。产出：一张交易所资金流与权限图', ['m00-3', 'm00-6', 'm01-4', 'm08-1', 'm08-2', 'm09-2', 'm09-3']],
      ['第 2 周', '业务与代码：账本、提币链路、风控对账；动手跑一遍迷你 CEX，再按审计清单审一遍，产出第一份审计报告', ['m09-4', 'm09-7', 'm09-9', 'm09-12', 'm15-2']],
      ['第 3 周', '账户、API、DApp 与客户端：API Key、登录与 2FA、钱包连接与签名、插件和移动端存储与逆向。产出：一份 API Key 或提币白名单的威胁模型，加一份插件钱包威胁模型', ['m09-3', 'm03-2', 'm03-6', 'm03-12', 'm08-12', 'm08-8']],
      ['第 4 周', '供应链、发布与漏洞运营：前端安全、CI/CD、分级与修复时限、Semgrep 规则、事故复盘；刷题加两轮模拟面试', ['m03-8', 'm03-9', 'm02-12', 'm04-15', 'm16-4']],
    ]
  },
  list: [
    { sub: '业务逻辑', q: '交易所的业务逻辑漏洞，你会重点看哪几类？各举一个具体的攻击方式。', lv: '初', type: '八股',
      pts: ['并发超扣（竞态条件）：先查余额再扣款，两步不是原子操作；攻击者同时发几十个提币或划转请求，每个都通过了余额检查。', '金额与精度：负数、0、超长小数、科学计数法、NaN；用 float 存金额导致舍入可被反复利用（每次多拿一点零头，刷几百万次）。修法：服务端用定点数或整数最小单位，金额必须大于 0，精度按币种截断。', '越权（IDOR）：用户 ID、子账户 ID、订单 ID 从请求体读取而不是从登录态取，改一个数字就能操作别人的子账户或撤别人的单。', '流程绕过：跳过 2FA 或邮件确认步骤直接调最后一个接口；修改安全设置后应锁定提币一段时间（常见 24 小时），被绕过就等于没有。', '营销与返佣：体验金、邀请返佣、手续费返还被批量注册或自成交刷取。安全负责发现机制缺陷，规则和处置要和风控一起定。'],
      fu: ['账本在 Redis 里，怎么保证“检查加扣减”原子？（Lua 脚本一次执行，或所有写操作只走账本服务。）', '这些问题里，哪几类扫描器能扫出来？'],
      trap: '只盯注入和 XSS。交易所损失最大的往往是业务逻辑：扫描器扫不出并发超扣和越权，必须懂业务才能找到。', ref: ['m09-3', 'm09-4', 'm09-7'] },
    { sub: '业务逻辑', q: '划转接口先查余额后扣款。你怎么证明它有并发超扣？修完后怎么写回归测试？', lv: '中', type: '手写代码',
      pts: ['证明：用两个自己控制的测试账号，余额 100，同时发 20 个“划转 100”的请求。要让请求真正同时到达，用 HTTP/2 单包攻击或 HTTP/1.1 最后一个字节同步发送（Burp 的 Repeater 组发或 Turbo Intruder 都支持）。成功次数大于 1、对方账户收到超过 100，就是证据；记录请求时间、响应和前后余额，保证可复现。', '指出根因位置：读余额和扣款之间没有锁，也不是一条条件更新。', '修法：带条件的原子更新 <code>UPDATE balance SET available = available - ? WHERE uid = ? AND asset = ? AND available &gt;= ?</code>，并检查影响行数为 1；或者在事务里 <code>SELECT … FOR UPDATE</code> 锁行；或者由账本服务按账户串行处理。Redis 账本用 Lua 脚本。', '回归测试：用真实数据库跑集成测试，起 50 个 goroutine 或线程，用一个“发令”通道让它们同时开始扣款；断言成功次数等于余额除以金额的整数部分、最终余额不小于 0、流水合计和余额一致。在 CI 里重复跑多次（例如 Go 的 <code>-count=20</code>）；mock 掉数据库的单元测试测不出竞态。', '一次修一类：搜所有“先查后改”的写法，提币、兑换、领奖、红包往往有同样的问题。'],
      fu: ['用了 <code>SELECT … FOR UPDATE</code>，为什么有时还是会超扣？（没在同一个事务里、隔离级别或连接复用出错、查询没命中索引导致锁范围不对。）', '扣款成功但后续建单失败，怎么保证不丢钱？'],
      trap: '只发两个请求“试了一下没复现”就判定安全，或者回归测试用 mock 的数据库。竞态要靠真正的并发和多次重复才能稳定复现。', ref: ['m09-4', 'm09-12', 'm15-2'] },
    { sub: '业务逻辑', q: '漏洞赏金收到一份报告：“修改请求里的 subAccountId，可以查看其他用户子账户的资产余额。”你怎么处理、怎么定级？研发说“只能读余额，不用急”，你怎么说服他排进本周？顺带说说你会怎么设计漏洞分级和修复时限。', lv: '中', type: '场景排障',
      pts: ['先复现：用两个自己控制的测试账号验证，不碰真实用户数据；确认影响范围：只读还是能操作，能否遍历所有 ID，ID 是否可猜。', '定级看对资金和数据的影响，加上可利用性（要不要登录、要不要用户交互、能不能批量），CVSS 只作参考：能读余额是敏感数据泄露（中高）；能划转或提币就是严重；ID 是自增整数可遍历，比随机 UUID 更严重。分级表示例（以公司制度为准）：严重（可直接盗取或伪造资金、任意账户接管、远程代码执行）24 小时内修复或缓解；高（批量敏感数据泄露、绕过 2FA 等关键控制）7 天；中 30 天；低 90 天或随下个版本。赏金计划的公开定级标准要和内部一致，避免和白帽扯皮。', '说服研发：用具体后果讲。余额数据可以被批量爬取，用来筛选大户做定向钓鱼和社工；在多数法域属于需要上报的个人数据泄露；而且同一套代码风格下，“读”接口有越权，“写”接口大概率也有。给出修法和工作量估计，让排期变成一个小决定。', '修复：子账户 ID 必须和登录态的主账户做归属校验，放在统一的鉴权层；同时搜代码里所有用请求参数做主体的接口，一次修一类。', '闭环：查是否已被利用，按访问日志找“访问了不属于自己的子账户”的请求，有就按数据泄露流程通知和上报；回复报告人、发奖、记录；每个漏洞有负责人、截止时间、复测记录，超期自动升级，修不了的走例外审批并写明缓解措施和到期日；用各级平均修复时长、超期率、同类复发率衡量，复发率高就把这类问题加进自动化测试（两个账号交叉调用）。'],
      fu: ['报告人要求先付钱再给细节，怎么办？', '一个高危要改架构，7 天修不完怎么办？（先上缓解措施，再排期，记例外。）'],
      trap: '只修报告里的那一个接口，或者接受“只读不急”；或者完全照搬 CVSS 分数。越权通常是一类问题，读接口的越权常常是写接口越权的前兆；同样的越权，读公告和读余额的严重程度完全不同。', ref: ['m09-3', 'm16-4', 'm09-10'] },
    { sub: '代码审计', q: 'MyBatis 里 <code>${}</code> 和 <code>#{}</code> 有什么区别？审 Java 交易所代码时你还会搜哪些危险写法？', lv: '中', type: '八股',
      pts: ['<code>#{}</code> 生成预编译占位符，值作为参数传给数据库，不参与 SQL 解析；<code>${}</code> 是字符串直接拼接，用户输入会改变 SQL 结构，就是注入。', '<code>${}</code> 的“合理”用途是排序字段、表名、动态列，这些不能用占位符；正确做法是白名单映射（用户传 price，代码映射到固定列名），不能直接拼。LIKE 查询用 <code>CONCAT(\'%\', #{kw}, \'%\')</code>。', '搜索清单：mapper XML 和注解里的 <code>${</code>；拼接字符串的 JDBC、JPQL、HQL；Fastjson 开启 autoType、Jackson 开启默认类型（反序列化 RCE）；SpEL 解析用户输入；XML 解析器没关外部实体（XXE）；<code>ObjectInputStream.readObject</code>；<code>Runtime.exec</code>；Actuator 暴露 env、heapdump。', '批量赋值：<code>@RequestBody</code> 直接绑定到数据库实体，用户在请求里多带 role、balance、vipLevel 字段就被一起写进去。修法：每个接口用专门的请求对象，只含允许修改的字段。', '方法：先搜出可疑位置，再从危险函数倒追输入来源，确认用户是否可控，最后写复现。'],
      fu: ['排序字段必须由用户指定，怎么写才安全？', 'heapdump 端点泄露为什么严重？（内存里有密钥、会话、数据库口令。）'],
      trap: '以为“用了 MyBatis 就天然防注入”。只要出现 <code>${}</code> 拼接用户输入，框架帮不了你。', ref: ['m09-12'] },
    { sub: '代码审计', q: '白盒审计一个 Go（Gin）写的交易所后端服务，你的方法是什么？Go 里最常见的危险点有哪些？', lv: '初', type: '八股',
      pts: ['方法：先看路由表和鉴权中间件，列出所有入口和哪些没有鉴权；再从危险函数（sink）倒查用户输入能否到达；最后按业务流程过一遍关键接口（提币、划转、API Key、安全设置）。', 'Go 危险点：<code>fmt.Sprintf</code> 拼 SQL；用 <code>text/template</code> 渲染 HTML（不转义）；<code>filepath.Join</code> 拼用户路径导致目录穿越；goroutine 共享 map 或余额变量没加锁；忽略 <code>err</code> 返回值后继续执行。', 'Gin 特有：<code>BindJSON</code> 失败时已经写了 400 响应但代码没 return；路由分组的中间件挂错层级，部分接口没鉴权；信任 <code>c.ClientIP()</code> 而没有配置可信代理。', '通用检查：SSRF（回调 URL、Webhook）；日志打印密码、TOTP、API Secret；硬编码凭证；依赖里的已知漏洞（SCA）。', '产出：每个问题写清位置、触发条件、复现步骤、危害（能否动到资金或用户数据）、修复建议和修复后的验证方法。'],
      fu: ['扫描器（SAST）报了 300 个问题，你怎么排优先级？', 'Go 的 <code>-race</code> 检测器能帮你找到哪类问题？局限是什么？'],
      trap: '把“跑一遍 SAST”当成审计。SAST 只找已知模式，看不懂业务；鉴权缺失、越权和并发问题基本要靠人读代码。', ref: ['m09-12', 'm15-2', 'm01-6'] },
    { sub: '账户与 API 安全', q: '用户账户被盗（ATO，Account Takeover）有哪些常见入口？从认证和流程设计上怎么防？', lv: '初', type: '八股',
      pts: ['入口：撞库（其他网站泄露的密码）；钓鱼网站加中间人代理（AiTM）实时转发账号密码和短信或 TOTP 验证码；SIM 卡劫持接收短信；恶意浏览器插件或木马偷 Cookie；客服社工重置邮箱或 2FA。', '抗钓鱼认证：短信和 TOTP 都能被代理实时转发；Passkey（WebAuthn）把凭证绑定到域名，钓鱼域名拿不到有效签名。敏感操作优先用 Passkey 或硬件密钥。', '敏感操作加强验证（step-up）：提币、加白名单地址、改邮箱或 2FA、创建 API Key 要重新验证；改完安全设置后提币锁定一段时间（常见 24–48 小时）。', '提币侧兜底：新地址加入白名单后有冷却期；会话绑定设备，换设备或换 IP 地区要重新验证；邮件里带用户自设的“防钓鱼码”，让用户能辨认官方邮件。', '检测：异地登录、新设备、短时间内连续改安全设置再提币，这类组合信号交给风控评分，命中就延迟或人工审核。'],
      fu: ['用户说“我开了谷歌验证器还是被盗了”，最可能是哪种方式？', '客服重置 2FA 的流程要怎么设计才不被社工？'],
      trap: '认为“开了 2FA 就不会被盗”。短信和 TOTP 挡不住实时代理钓鱼，Cookie 被偷时甚至不需要 2FA。', ref: ['m09-3', 'm08-12', 'm00-6'] },
    { sub: '账户与 API 安全', q: '设计交易所开放 API Key 的安全方案：签名、防重放、权限和服务端存储分别怎么做？', lv: '高', type: '系统设计',
      pts: ['签名：客户端用 Secret 对“时间戳 + 方法 + 路径 + 参数”做 HMAC-SHA256；或者让用户注册 Ed25519 / RSA 公钥，服务端只存公钥（币安等已支持），数据库泄露也拿不到可签名的密钥。', '防重放：服务端校验时间戳在 <code>recvWindow</code>（例如 5 秒）内；下单类请求可要求客户端唯一 ID 做幂等，重放的请求不会重复成交。', '权限分级：只读、交易、提币分开授权，默认只读；开启提币权限必须绑定 IP 白名单；未绑定 IP 的 Key 设有效期，过期自动失效。', '服务端存储：HMAC 需要原始 Secret，只能可逆加密存储：用 KMS 做信封加密，只有验签服务有解密权限，日志里绝不打印。', '监控与止损：同一 Key 突然换 IP 或地区、交易行为异常（例如对敲低流动性币种）告警；用户一键吊销全部 Key。2022 年 12 月第三方交易机器人平台 3Commas 承认大量用户的交易所 API Key 泄露，被用于异常交易。'],
      fu: ['为什么 API Key 被盗后，攻击者不能直接提币也能造成损失？（用你的账户高价买入他控制的低流动性币，把钱“交易”走。）', 'HMAC 和 Ed25519 两种方案，服务端被入侵时差别在哪？'],
      trap: '认为“没开提币权限就安全”。交易权限可以通过对敲把资产转给攻击者，所以交易权限也要有 IP 绑定和异常检测。', ref: ['m09-3', 'm00-3'] },
    { sub: '账户与 API 安全', q: '产品要上线“提币地址白名单：向白名单地址提币免 2FA”。给这个功能做威胁建模，列出主要威胁并排优先级。', lv: '高', type: '系统设计',
      pts: ['方法：画数据流（客户端、网关、账户服务、白名单服务、提币服务、风控、签名），标出信任边界；以攻击者目标“把钱提到自己的地址”倒推路径。', '最高优先级：① 攻击者拿到会话后，把自己的地址加进白名单，再免 2FA 提币。控制：添加地址要强验证（Passkey 或 2FA 加邮件确认），加入后有冷却期（例如 24 小时）并通知用户。② 关闭白名单功能本身的验证强度不够，攻击者先关再提。控制：关闭和添加同等强度，关闭后同样有冷却期。', '高：③ 白名单接口越权，改别人的白名单。④ 提币时只校验白名单条目 ID，条目内容能被改。控制：条目不可修改、只能删除再添加，提币时比对地址字符串和 memo。', '中：⑤ 同一地址不同 memo 或 tag 没纳入白名单，资金进了别人的子账户；⑥ 冷却期能通过 API、旧版客户端或客服流程绕过。', '输出：每个威胁对应一条控制、负责人和测试用例，写进需求的验收标准；残余风险是用户自己被钓鱼加了地址，靠通知和冷却期给用户反应时间。'],
      fu: ['冷却期设多长？怎么平衡用户体验？', 'API 提币要不要也受白名单约束？'],
      trap: '只列 STRIDE 的六个字母，不落到具体的攻击路径和控制，也不排优先级。威胁模型的价值在于告诉研发先做什么。', ref: ['m09-3', 'm09-7'] },
    { sub: '服务端与客户端', q: '用户可以填一个 Webhook URL，交易所在订单成交时回调。你怎么审、怎么测？在云上最坏会造成什么？', lv: '高', type: '场景排障',
      pts: ['风险是 SSRF：服务端替用户发请求，攻击者让它请求内网服务、管理端点，或云元数据接口（169.254.169.254）拿临时凭证。', '常见绕过：十进制或八进制 IP、IPv6 写法；域名解析到内网；DNS 重绑定（校验时解析到公网，请求时解析到内网）；先请求公网再 302 跳到内网；URL 解析器差异（<code>user@host</code>、反斜杠）。', '修法：在真正发请求时校验解析后的目标 IP，并用同一个解析结果建连接，防重绑定；禁止重定向，或每一跳重新校验；只允许 https 和指定端口；回调由独立的出网代理发送，代理所在网段访问不了内网和元数据；云上强制 IMDSv2。', '测试：用自己控制的服务器和 DNS 观察回连；逐个试内网地址的各种写法和重定向；只在测试环境或授权范围内测。', '最坏后果：拿到实例角色的临时凭证，按角色权限读写存储桶、访问 KMS，甚至碰到签名或密钥配置。2019 年 Capital One 就是 SSRF 加元数据凭证，泄露约 1 亿条客户数据。'],
      fu: ['IMDSv2 为什么能挡住大部分 SSRF 取凭证？', '回调失败要重试，怎么防止被用来对第三方发起请求放大？'],
      trap: '只在保存 URL 时做一次字符串校验。DNS 重绑定和重定向会让“保存时合法”的 URL 在请求时指向内网。', ref: ['m09-12', 'm04-15'] },
    { sub: '服务端与客户端', q: '交易所或钱包 App 的客户端安全：攻击者会怎么逆向、Hook、重打包你的 App？客户端和服务端各做什么？如果白帽报告“用 Frida 能 hook 签名函数，root 检测也被绕过了”，你怎么定级、怎么回复？', lv: '中', type: '场景排障',
      pts: ['常见攻击：用 Frida 一类工具 Hook 关键函数，绕过 root / 越狱检测和证书固定，抓包改请求；逆向安装包找硬编码的密钥和隐藏接口；重打包植入木马后在非官方渠道分发假 App，骗用户登录。', '客户端：证书固定（certificate pinning）、root / 越狱 / Hook 检测、代码混淆与完整性校验；敏感页面防截屏、切后台遮挡；本地只存必要数据，令牌交给 Keychain / Keystore。服务端兜底：客户端的所有检测都能被绕过，只是提高成本。金额、权限、风控规则必须在服务端校验；用平台的设备证明（Android Play Integrity、iOS App Attest）和设备指纹给风控加信号，而不是当成门禁。', '定级先看前提：需要 root 或越狱、还要在用户手机上运行 Frida，等于攻击者已经控制了设备，hook 签名函数和绕过 root 检测都是预期内的，通常定为信息级或加固项。这条规则要事先写进赏金范围，避免逐案争论。', '但要追问有没有不需要 root 的路径：可调试的发布构建、导出的组件、深链接、WebView 的 JS 桥能不能触发签名；hook 时是否发现助记词明文长时间留在内存或被写进磁盘、日志；服务端是否信任了客户端的判断（例如客户端风控结果）。任何一条成立都是真漏洞，按影响定级。', '回复：感谢报告，引用范围条款说明定级理由；可改进点（签名后没清理内存、缺少调试检测）记为加固项，按规则可给小额奖励。渠道上只在官方商店和官网发布，官网公布签名证书指纹，监控仿冒 App 和钓鱼域名。'],
      fu: ['证书固定给证书轮换带来什么麻烦？怎么设计备用公钥？', '什么情况下“需要 root”的问题也应该修？（例如数据写进了其他 App 能读的共享存储。）', '报告人不接受定级，要公开披露，怎么办？'],
      trap: '把客户端检测当成安全边界（“检测到 root 就安全了”“密钥藏在 so 里就拿不到”）；或者一律回复“需要 root 不算漏洞”而不检查有没有不需要 root 的路径。安装包在攻击者手里，关键判断必须在服务端。', ref: ['m03-12', 'm09-3', 'm16-4'] },
    { sub: '钱包密钥与客户端', q: '钱包生成助记词时，随机数从哪来才算合格？举三起“随机数不够随机”导致资产被盗的真实事故。审计时你怎么查？', lv: '初', type: '八股',
      pts: ['熵必须来自操作系统的密码学安全随机数生成器（CSPRNG）：浏览器和 Node 用 <code>crypto.getRandomValues</code>，Go 用 <code>crypto/rand</code>，Rust 用 <code>OsRng</code>。不能用 <code>Math.random</code>、<code>mt19937</code> 或时间戳做种子。12 个词 = 128 位熵，24 个词 = 256 位。', 'Milk Sad（2023 年 8 月披露，CVE-2023-39910）：Libbitcoin Explorer 3.x 的 <code>bx seed</code> 用 mt19937，只用 32 位时间做种子，全部 2^32 种可能在普通电脑上几天就能穷举完；披露方估算被盗超过 90 万美元。', 'Trust Wallet 浏览器插件（Ledger Donjon 发现，CVE-2023-31290）：Wallet Core 的 WASM 版本同样用了 mt19937，2022 年 11 月 14–23 日创建的钱包只有 32 位熵；媒体报道用户损失约 17 万美元，官方做了赔付。', 'Profanity 靓号地址工具：用 32 位种子扩展出私钥，可以从公钥反推；2022 年 9 月 Wintermute 一个靓号地址因此被盗约 1.6 亿美元。', '审计方法：搜出所有生成密钥、熵和签名 nonce 的地方，一路追到底层随机源；重点看 WASM、React Native 这类跨平台层有没有把 CSPRNG 换成 polyfill；签名 nonce 应按 RFC 6979 确定性生成。'],
      fu: ['用户自己掷骰子生成助记词，比 CSPRNG 更安全吗？', '确认某个版本熵不足后，怎么通知和迁移受影响的用户？（只能让用户把资产转到新助记词。）'],
      trap: '说“把随机数再做一次 SHA-256 就安全了”。哈希不增加熵：32 位种子哈希之后仍然只有 2^32 种可能。', ref: ['m08-2', 'm00-3'] },
    { sub: '钱包密钥与客户端', q: '插件钱包的内容脚本、后台 Service Worker、签名弹窗之间怎么传消息？哪一层必须校验来源？如果网页能伪造 origin，会发生什么？', lv: '中', type: '八股',
      pts: ['链路（Chrome MV3）：网页用 <code>window.postMessage</code> 发给内容脚本；内容脚本和网页共享 DOM，但 JS 环境隔离，它再用 <code>chrome.runtime.sendMessage</code> 发给后台；签名弹窗和设置页是扩展自己的页面，地址以 <code>chrome-extension://扩展ID/</code> 开头。', '后台必须校验：用浏览器提供的 <code>sender</code>（<code>sender.id</code>、<code>sender.url</code> 或 <code>sender.origin</code>、<code>sender.tab</code>）区分“扩展自己的页面”和“内容脚本转发的网页请求”。dApp 的 origin 要取自 <code>sender</code>，绝不能取消息体里网页自己写的 origin 字段。', '内容脚本也要校验：只接收 <code>event.source === window</code> 的消息，只转发白名单里的方法；页面里任何脚本（包括嵌入的第三方脚本）都能 postMessage。', '能伪造 origin 的后果：钱包按 origin 记录“已连接站点”，伪造成已授权的知名 dApp 就能免弹窗读取账户；签名弹窗显示的是可信域名，用户会放松警惕签下钓鱼交易；如果有“对已授权站点免确认”的会话功能，后果直接是资产被转走。', '敏感操作（显示助记词、导出私钥、执行签名）只能由扩展自己的页面触发，并且要在扩展窗口里由用户确认；<code>externally_connectable</code> 也要限制。'],
      fu: ['dApp 被嵌在 iframe 里发起请求，弹窗上应该显示谁的域名？', '网页存在 XSS 时，插件钱包会受到什么影响？'],
      trap: '信任消息体里的 origin 字段，或者认为“内容脚本是我们自己的代码，所以它转发的消息可信”。内容脚本转发的内容来自网页，是不可信输入。', ref: ['m03-12', 'm03-2'] },
    { sub: '钱包密钥与客户端', q: '设计一个手机钱包的本地私钥存储方案。攻击者可能 root 或越狱手机、逆向 App、读剪贴板、截屏录屏，你怎么防？', lv: '中', type: '系统设计',
      pts: ['存储：助记词或私钥用随机数据密钥加密后存盘；数据密钥由 iOS Keychain / Android Keystore 保护，包装密钥放在 Secure Enclave / StrongBox 里不出芯片，访问策略要求设备解锁和生物识别。Secure Enclave 只支持 P-256，不能直接做 secp256k1 签名，所以通常用它包装主密钥，签名时短暂解密到内存，用完清零。', 'iOS 设 <code>kSecAttrAccessibleWhenUnlockedThisDeviceOnly</code>，不进 iCloud 钥匙串同步、不随备份迁移到其他设备。', 'root / 越狱与逆向：检测 root、越狱、调试器和 Frida 等 Hook 框架，命中后提示风险并限制大额操作（检测能被绕过，只是提高成本）；任何加密密钥都不能硬编码在安装包或 JS bundle 里，拆包几分钟就能找到。', '剪贴板与截屏：助记词页面禁止截屏录屏（Android 用 <code>FLAG_SECURE</code>；iOS 无法阻止截屏，只能检测录屏并遮挡、截屏后提醒），不提供“复制助记词”；粘贴收款地址后完整比对，防剪贴板劫持替换地址；切到后台时遮挡界面。', '纵深：签名前在 App 内解析和模拟交易；大额转账二次确认；分层账户（小额日常账户在手机，大额交给硬件钱包或多签）。上报 root、Hook 检测命中等安全事件，但绝不上报任何密钥相关数据。'],
      fu: ['用户换手机时怎么迁移？为什么不把助记词同步到云端？', 'MPC 钱包或 Passkey 钱包相比这个方案，改变了哪些风险？'],
      trap: '把加密后的助记词存在 AsyncStorage 或普通文件里，却把加密密钥写死在代码中。密钥必须由系统 Keychain / Keystore 的硬件保护，否则加密形同虚设。', ref: ['m03-12', 'm08-1', 'm08-12'] },
    { sub: '签名与交易安全', q: '什么是盲签？设计钱包的签名前风险检测（交易安全引擎）：dApp 发来交易或签名请求后，到用户点“确认”之前，系统怎么解析、判断风险、怎么展示，做到“所见即所签”？', lv: '高', type: '系统设计',
      pts: ['盲签：钱包或硬件设备只显示一串十六进制或一个哈希，用户看不懂自己在签什么。要做到所见即所签：交易解码出目标合约、函数和参数、金额和收款地址、链 ID，批量调用逐笔展示；EIP-712 显示 domain（名称、chainId、verifyingContract）和每个字段；Permit 一类签名用人话写出“允许谁、转走什么、多少、到什么时候”；无限授权、setApprovalForAll、7702 委托、多签里的 delegatecall 单独强提示。2024 年 10 月 Radiant Capital 和 2025 年 2 月 Bybit 都是界面被篡改加盲签，多签签名人要用独立工具重算 safeTxHash 和硬件钱包屏幕比对。', '链路：客户端解析请求（方法、calldata、EIP-712 类型数据、批量调用）→ 安全服务查域名信誉、地址与合约风险库 → 在最新区块状态上模拟，输出资产变化和授权变化 → 规则引擎分级（放行、警告、拦截）→ 客户端用人话展示，用户确认后才签名。', '模拟的局限要正面回答：恶意合约可以按 <code>block.number</code>、<code>block.coinbase</code>、gas 价格等判断“是不是在模拟”，模拟时表现正常、上链才作恶；模拟和上链之间状态会变；离线签名（Permit、挂单）根本模拟不到“谁在什么时候提交”。所以对离线签名要模拟“签名被提交后”的效果，对规避特征（读取 coinbase 后分支）单独出规则。', '失败策略：安全服务超时或不可用时，客户端用本地规则兜底（白名单、无限授权、地址投毒、chainId 不一致）；高风险类型（setApprovalForAll、Permit、7702 授权）失败即拦截，普通转账放行但提示。隐私：只发必要字段，不上传任何密钥，不绑定用户身份。', '规则运营：和风险库、检测团队对接；规则灰度发布、可回滚；监控误报率（例如“被拦截后用户仍坚持继续”的比例）和漏报（事后被盗却没拦的案例逐一复盘）。', '算一算（示例）：1,000 万日活 × 每人每天 3 次签名 = 每天 3,000 万次 ≈ 平均 350 次/秒，峰值按 10 倍约 3,500 次/秒；模拟依赖自建节点和状态缓存，P99 控制在几百毫秒内，否则用户会嫌慢而关掉保护。'],
      fu: ['drainer 合约在模拟时表现正常、上链后才转走资产，你怎么发现它？', '用户投诉“模拟显示只花 0.01 ETH 领空投，签完 USDC 全没了”，你怎么查？（拿原始请求和被转走的交易哈希；稍后被 <code>transferFrom</code> 转走就去找 Permit / Permit2 或夹带的 approve；同一笔交易里转走就用 <code>cast run</code> 重放并和模拟轨迹比对；再查是否只展示了批量调用的第一笔或代币符号被仿冒。）', '风险库误报拦了一个正规项目，怎么设计申诉和快速放行？'],
      trap: '把交易模拟当成真相，或认为“用了硬件钱包就不会被骗”（硬件钱包只能显示自己能解析的内容）。模拟只说明“在这个状态和环境下”会发生什么；攻击者会专门针对模拟器作恶，离线签名更是模拟不到。', ref: ['m03-8', 'm03-6', 'm08-8'] },
    { sub: '前端与发布链路', q: 'GitHub Actions 里的 <code>pull_request_target</code> 为什么危险？钱包公司的 CI/CD 还要注意哪些注入和凭证问题？', lv: '中', type: '八股',
      pts: ['<code>pull_request</code> 事件：来自 fork 的 PR 运行时只有只读 token，拿不到仓库 secrets。<code>pull_request_target</code> 在目标仓库的上下文里运行，有写权限的 token 和 secrets，本来是给打标签、发评论这类不需要运行 PR 代码的任务用的。', '危险组合：<code>pull_request_target</code> 加上 checkout PR 的代码并运行它（安装依赖时的 postinstall 脚本、构建、测试）。攻击者在 PR 里改一个脚本就能偷走 secrets、往仓库推代码或污染缓存，GitHub Security Lab 把这叫 “pwn request”。', '脚本注入：把 PR 标题、分支名这类攻击者可控的字符串用 <code>${{ github.event.pull_request.title }}</code> 直接插进 <code>run:</code> 脚本，就是命令注入。修法：先赋给环境变量，再在脚本里加引号引用。', '修法：要运行 PR 代码的用 <code>pull_request</code>；必须用 <code>pull_request_target</code> 时不 checkout PR 代码，或拆成两个 workflow（无权限构建 + <code>workflow_run</code> 带权限处理产物）；<code>permissions</code> 设最小权限；第三方 Action 固定到 commit SHA。', '钱包公司尤其要紧：CI 里有商店发布凭证、npm token、代码签名证书，泄露一次就可能变成恶意版本上架。发布凭证放在受保护的 environment 里，要求人工审批，不放在普通的仓库 secrets 里。'],
      fu: ['为什么 Action 要固定到 commit SHA，而不是版本 tag？（tag 可以被改指向；2025 年 3 月 tj-actions/changed-files 被篡改就是这样。）', '怎么发现仓库里已有的危险 workflow？'],
      trap: '认为“fork 来的 PR 拿不到 secrets，所以 CI 是安全的”。<code>pull_request_target</code> 恰恰是例外。', ref: ['m03-9', 'm03-8'] },
    { sub: '前端与发布链路', q: 'DApp 前端有哪几类攻击入口？官网前端被换成恶意 JS，合约没问题，你在构建、托管、DNS 三层各设什么防护和检测？多久能发现？', lv: '高', type: '系统设计',
      pts: ['攻击入口与真实案例：依赖投毒（2023 年 12 月 Ledger Connect Kit 恶意版本，约 60 万美元，媒体估算；2025 年 9 月多个 npm 常用包被劫持并注入换地址代码）；开发机或 CI 被入侵（2025 年 Bybit，入口是 Safe{Wallet} 开发者的电脑，被改的是托管的前端 JS）；托管内容被替换（2021 年 BadgerDAO，经 Cloudflare Workers 注入脚本诱导无限授权，约 1.2 亿美元）；DNS 劫持（2022 年 Curve 约 57 万美元、2023 年 Balancer 约 24 万美元）；XSS 与第三方脚本。', '构建层：lockfile 加 <code>npm ci --ignore-scripts</code>、依赖更新评审；CI 隔离构建、可复现构建；每次发布生成产物哈希清单并签名留档。检测：依赖变化报警，构建时扫描新出现的外连域名。', '托管层：部署凭证用硬件密钥、最小权限、多人审批；CDN 和边缘函数的配置变更报警。检测：外部探针每隔几分钟从多个地区、多种浏览器标识拉取线上 HTML 和 JS，和发布的哈希清单比对，不一致立即告警。这一层决定能不能做到分钟级发现。', 'DNS 层：注册商锁、注册商账号用硬件密钥、DNSSEC；监控 NS、A、CNAME 记录变化和证书透明度日志（有人给你的域名签了新证书就报警）。DNS 被劫持时线上内容哈希也会变，托管层的探针也能发现。', '浏览器侧：严格 CSP，<code>connect-src</code> 白名单加违规上报；恶意脚本向陌生域名发数据会被拦下并上报，是另一条独立的检测信号。第三方脚本用 SRI。', '发现之后：切维护页或回滚到已知干净的版本；公告让用户暂停操作，并引导用户撤销可疑授权；轮换托管、DNS、CI 的全部凭证。哈希探针加 CSP 上报能做到分钟级；只靠用户投诉往往是小时级，损失已经发生。'],
      fu: ['恶意脚本只对特定地区或持有大额资产的地址下发，你的探针怎么发现？', '部署到 IPFS 是不是就绝对安全？（CID 保证内容对应，但 ENS 记录或网关仍可能被篡改。）', '发现后前 30 分钟，你按什么顺序做事？'],
      trap: '只做一层，例如只加 CSP。BadgerDAO 出在托管层、Curve 出在 DNS 层、Ledger Connect Kit 出在依赖层，每层都要有防护和检测。', ref: ['m03-8', 'm03-9'] },
    { sub: '前端与发布链路', q: '凌晨收到情报：你们浏览器插件钱包刚发布的新版本里，有一段代码会把用户助记词发往一个陌生域名。你是安全负责人，前两小时做什么？之后怎么防？', lv: '高', type: '场景排障',
      pts: ['前 30 分钟：确认真伪，下载商店里的安装包，和源码仓库的构建产物做 diff，找到外发代码和目标域名；立刻在商店下架这个版本、推送干净版本；拉起作战室，指定总指挥。', '30–120 分钟：圈定影响，哪些用户装了这个版本、期间是否解锁过钱包；发公告，让受影响用户把资产转到新生成的助记词，而不是“升级就好”；监控受影响地址的转出，联系稳定币发行方和交易所冻结。', '查根因：发布链路哪里被攻破。2025 年 12 月 Trust Wallet 插件 2.68 版事件中，攻击者用泄露的 Chrome 应用商店发布密钥绕过内部审批直接上架（官方称密钥很可能是在 11 月 Shai-Hulud npm 供应链攻击中泄露的），约 2,500 个地址受影响，损失约 700 万–850 万美元（先后披露口径不同）；2023 年 12 月 Ledger Connect Kit 则是前员工的 npm 账号被钓鱼。', '长期防护：商店发布要多人审批，发布凭证不放在 CI 明文变量里；可复现构建，上架前比对源码构建产物和商店包；依赖锁定与更新评审；插件 CSP 限制只能连白名单域名，外连新域名在构建时就报警。', '事后：按“影响多少地址、多少资产、怎么证明”定赔付口径；公开复盘时间线。'],
      fu: ['如果恶意代码只在特定日期或特定地区才触发，你怎么确认影响范围？', '赔付需要哪些证据？怎么防止有人冒领？'],
      trap: '只推新版本覆盖，不让用户换助记词。助记词已经外泄，更新客户端不能让它重新变成秘密。', ref: ['m02-12', 'm03-8', 'm03-12'] },
    { sub: '漏洞运营与规则化', q: '审计中反复发现 Go 服务用 <code>fmt.Sprintf</code> 拼 SQL。写一条 Semgrep 规则把这类问题拦在 CI 里，并说说怎么上线这条规则。', lv: '中', type: '手写代码',
      pts: ['规则（已用 Semgrep 1.156 对正反例实测：两种写法都报出，占位符写法和无关的 Sprintf 不报）：<pre><code>rules:\n  - id: go-sql-built-with-sprintf\n    languages: [go]\n    severity: ERROR\n    message: SQL 由 fmt.Sprintf 拼接，改用占位符参数\n    patterns:\n      - pattern-either:\n          - pattern: $DB.$M(fmt.Sprintf(...), ...)\n          - pattern: |\n              $Q := fmt.Sprintf(...)\n              ...\n              $DB.$M(&lt;... $Q ...&gt;, ...)\n      - metavariable-regex:\n          metavariable: $M\n          regex: ^(Query|QueryRow|Exec)$</code></pre>', '覆盖两种写法：直接把 Sprintf 结果传进去，以及先赋值给变量、隔几行再用。<code>metavariable-regex</code> 限定方法名，避免把 <code>fmt.Println(q)</code> 一类调用也报出来。', '已知漏报：带 context 的 <code>QueryContext</code>、<code>ExecContext</code>（SQL 在第二个参数）、字符串用 <code>+</code> 拼接、SQL 在别的函数里构造再传进来。要么补规则，要么用 Semgrep 的污点模式（taint mode）从 HTTP 输入追到数据库调用。', '写正反例测试：规则仓库里放 <code>// ruleid:</code> 和 <code>// ok:</code> 标注的测试文件，改规则前后都跑一遍。', '上线：先只报告不阻断，跑一两周看误报；存量问题建工单，新代码命中才阻断合并；误报可以行内标注忽略，但要写理由并定期复查。'],
      fu: ['表名必须动态拼接的场景，规则会误报，怎么处理？', '规则多了以后，怎么知道哪些规则真的有用？'],
      trap: '规则写得过宽（例如所有 Sprintf 都报），上线第一天就几百条误报，研发从此无视安全告警。', ref: ['m04-15', 'm09-12'] },
  ],
  hands: [
    { t: '代码审计：一段 Go 提币接口', time: '45 分钟', prompt: `<p>下面是某交易所提币接口的简化代码（Gin 框架）。找出其中所有安全问题，按严重程度排序，说明利用方式，并给出修复后的代码。<code>totp</code>、<code>db</code>、<code>secretOf</code> 是已有的工具函数，假设它们本身没有问题。</p>${code('go', `
type WithdrawReq struct {
    UserID  int64   \`json:"user_id"\`
    Asset   string  \`json:"asset"\`
    Amount  float64 \`json:"amount"\`
    Address string  \`json:"address"\`
    TOTP    string  \`json:"totp"\`
}

func Withdraw(c *gin.Context) {
    var req WithdrawReq
    if err := c.BindJSON(&req); err != nil {
        c.JSON(400, err.Error())
        return
    }
    // 1. 校验 2FA
    if req.TOTP != "" && !totp.Validate(req.TOTP, secretOf(req.UserID)) {
        c.JSON(403, "bad 2fa")
        return
    }
    // 2. 检查余额
    bal := db.GetAvailable(req.UserID, req.Asset)
    if bal < req.Amount {
        c.JSON(400, "insufficient balance")
        return
    }
    // 3. 扣款并创建提币单
    db.Exec("UPDATE balance SET available = available - ? WHERE user_id = ? AND asset = ?",
        req.Amount, req.UserID, req.Asset)
    id := db.CreateWithdraw(req.UserID, req.Asset, req.Amount, req.Address)
    log.Printf("withdraw created id=%d req=%+v", id, req)
    c.JSON(200, gin.H{"id": id})
}`)}`,
      ans: () => `<p>至少有 7 个问题，按严重程度排序：</p>
<ol>
<li><strong>越权（严重）</strong>：<code>UserID</code> 从请求体读取。攻击者填别人的 ID，就能用别人的余额提币到自己的地址。用户身份只能从登录态（中间件写入的上下文）里取。</li>
<li><strong>2FA 可被跳过（严重）</strong>：<code>req.TOTP != ""</code> 时才校验，不传这个字段就直接通过。校验必须是无条件的；同一个验证码在有效期内只能用一次，防止被截获后重放。</li>
<li><strong>负数金额（严重）</strong>：<code>Amount</code> 为负数时余额检查必然通过，<code>available - (-100)</code> 反而给自己加钱。金额必须 &gt; 0，且不小于该币种的最小提币量。</li>
<li><strong>并发超扣（严重）</strong>：先查余额、后扣款，两步之间没有锁。同时发 20 个请求，每个都读到同一个余额，全部通过。扣款要用带条件的原子更新并检查影响行数。</li>
<li><strong>扣款和建单不在同一事务（高）</strong>：扣款成功、建单失败，用户的钱凭空消失；反过来也可能出现“有单无扣款”。<code>db.Exec</code> 的错误也被忽略了。</li>
<li><strong>用 float64 表示金额（中）</strong>：精度丢失，0.1 + 0.2 不等于 0.3；长期会让账本对不平，也可能被反复利用舍入误差。用定点数（例如 <code>shopspring/decimal</code>）或整数最小单位。</li>
<li><strong>日志泄露验证码（中）</strong>：<code>%+v</code> 把整个请求（含 TOTP）打进日志。只记录必要字段。</li>
</ol>
<p>另外值得一提（加分项）：没有校验地址格式和白名单、没有幂等键（客户端重试会产生两笔提币）、没有检查“刚改过安全设置后的提币锁定期”、没有调用风控。</p>
<p>修复后的核心逻辑：</p>
${code('go', `
type WithdrawReq struct {
    Asset     string          \`json:"asset" binding:"required"\`
    Amount    decimal.Decimal \`json:"amount" binding:"required"\`
    Address   string          \`json:"address" binding:"required"\`
    TOTP      string          \`json:"totp" binding:"required"\`
    RequestID string          \`json:"request_id" binding:"required"\` // 幂等键
}

func Withdraw(c *gin.Context) {
    uid := c.GetInt64("uid") // 只信任鉴权中间件写入的身份
    var req WithdrawReq
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(400, gin.H{"err": "bad request"})
        return
    }
    asset, ok := assets.Get(req.Asset)
    if !ok || !req.Amount.IsPositive() || req.Amount.LessThan(asset.MinWithdraw) ||
        req.Amount.Exponent() < -asset.Decimals {
        c.JSON(400, gin.H{"err": "bad amount"})
        return
    }
    if !totp.ValidateOnce(uid, req.TOTP) { // 无条件校验，且同一个码只能用一次
        c.JSON(403, gin.H{"err": "bad 2fa"})
        return
    }
    if !addrbook.Allowed(uid, asset, req.Address) || security.WithdrawLocked(uid) {
        c.JSON(403, gin.H{"err": "address or account not allowed"})
        return
    }
    id, err := db.Tx(func(tx *sql.Tx) (int64, error) {
        res, err := tx.Exec(
            "UPDATE balance SET available = available - ?, frozen = frozen + ? "+
                "WHERE user_id = ? AND asset = ? AND available >= ?",
            req.Amount, req.Amount, uid, req.Asset, req.Amount)
        if err != nil {
            return 0, err
        }
        if n, _ := res.RowsAffected(); n != 1 {
            return 0, ErrInsufficient
        }
        // (user_id, request_id) 上有唯一索引，重复请求在这里失败
        return createWithdraw(tx, uid, req.RequestID, req.Asset, req.Amount, req.Address)
    })
    if err != nil {
        c.JSON(400, gin.H{"err": "withdraw rejected"})
        return
    }
    log.Printf("withdraw created id=%d uid=%d asset=%s", id, uid, req.Asset)
    c.JSON(200, gin.H{"id": id})
}`)}
<p>要点：身份来自登录态；金额用定点数并校验正数、最小值和精度；2FA 无条件校验且一次性；扣款改为“可用转冻结”，和建单放在同一个事务里，用 <code>available &gt;= ?</code> 条件加影响行数防并发超扣；幂等键加唯一索引防重复提交；对外错误信息不暴露内部细节。真正的出金还要经过风控和签名服务的独立校验，这里只是第一道。</p>`,
      rubric: ['找全前 4 个严重问题（越权、2FA 跳过、负数、并发超扣），每漏一个扣分最多', '每个问题能说出具体的利用方式（发什么请求、得到什么结果），而不只是“这里不安全”', '修复代码正确：原子条件更新加影响行数检查、同一事务、定点数金额、身份取自登录态', '能补充业务层面的点：地址白名单、幂等、安全设置变更锁定期、风控与签名服务的后续校验', '按资金影响排序，并能说明为什么这样排'] },
    { t: '代码审计：浏览器插件钱包的助记词生成、加密存储与消息处理', time: '45 分钟',
      prompt: `<p>下面是某插件钱包（Chrome MV3）后台脚本的简化代码。找出所有安全问题，按严重程度排序，说清每个问题怎么利用，并给出修复后的代码。<code>loadAndDecrypt</code>、<code>signTx</code> 是已有函数，假设它们本身没问题。内容脚本会把网页发来的消息原样转发给后台。</p>${code('ts', `
// background.ts
import { entropyToMnemonic } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/english';
import { signTx, loadAndDecrypt } from './signer';

let unlocked: string | null = null; // 解锁后的助记词

export function createWallet(): string {
  const entropy = new Uint8Array(16);
  for (let i = 0; i < 16; i++) entropy[i] = Math.floor(Math.random() * 256);
  const mnemonic = entropyToMnemonic(entropy, wordlist);
  console.log('wallet created', mnemonic); // 线上日志会上报到错误监控
  return mnemonic;
}

const IV = new Uint8Array(12); // 全 0
const enc = new TextEncoder();

async function keyFrom(password: string) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('my-wallet'), iterations: 1000, hash: 'SHA-1' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function saveVault(mnemonic: string, password: string) {
  const key = await keyFrom(password);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: IV }, key, enc.encode(mnemonic));
  await chrome.storage.local.set({ vault: Array.from(new Uint8Array(ct)), hint: password.slice(0, 3) });
}

// 设置页和内容脚本（转发 dApp 请求）都发消息到这里
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type === 'unlock') loadAndDecrypt(msg.password).then(m => { unlocked = m; reply(true); });
  if (msg.type === 'getMnemonic') reply(unlocked);            // 设置页“显示助记词”
  if (msg.type === 'sign') reply(signTx(unlocked!, msg.tx));  // dApp 发起的签名
  return true;
});
`)}`,
      ans: () => `<p>按严重程度排列：</p><ol><li><b>严重：任何网页都能拿走助记词、免确认签名。</b>内容脚本原样转发网页消息，后台不检查 <code>sender</code>，任意网站发一条 <code>{type: 'getMnemonic'}</code> 就能读到已解锁的助记词；<code>sign</code> 不弹确认窗口，网页想签什么就签什么。修法：敏感操作只接受扩展自己页面的消息；网页请求只排队，必须在扩展自己的窗口里由用户确认。</li><li><b>严重：熵来自 <code>Math.random</code>。</b>它不是 CSPRNG，V8 的实现可以由若干输出推出内部状态，这和 Milk Sad、Trust Wallet 插件事故是同一类问题。改用 <code>crypto.getRandomValues</code>，生成 256 位熵。</li><li><b>高：助记词写进日志。</b>日志会被上报到错误监控，2022 年 Slope 钱包就是这样泄露的。删除，并在 CI 里扫描日志调用。</li><li><b>高：KDF 太弱。</b>PBKDF2-SHA1 只跑 1,000 次、全体用户用同一个固定盐。木马偷走 <code>chrome.storage</code> 里的 vault 后，可以用 GPU 极快地离线猜密码，固定盐还让攻击者能对所有用户预计算。改为每个钱包随机盐、PBKDF2-SHA256 600,000 次（OWASP 2023 年的建议值），条件允许用 scrypt 或 Argon2id。</li><li><b>中：AES-GCM 固定 IV。</b>同一密码加固定盐会得到同一把密钥，每次重新保存 vault 都在重用（密钥，IV）：两份密文异或就是两份明文异或，还能伪造认证标签。每次加密生成新的 12 字节随机 IV。</li><li><b>中：存了密码前 3 位做提示。</b>直接缩小穷举空间，删除。</li><li><b>低：解锁状态永不过期；未解锁时 <code>unlocked!</code> 会把 null 传给签名函数。</b>加自动锁定，未解锁直接拒绝。</li></ol><p>修复后的存储与鉴权代码（这一段已在 Node 26 下用 WebCrypto 实测：加解密往返一致、两次加密的盐和 IV 都不同、错误密码和被篡改的密文都会被拒绝、内容脚本来源的消息判定为非自己的页面）：</p>${code('ts', `
// vault.ts
const enc = new TextEncoder(), dec = new TextDecoder();
const KDF_ITER = 600_000; // OWASP 2023 对 PBKDF2-HMAC-SHA256 的建议值；能用 scrypt / Argon2id 更好
const AAD = enc.encode('vault:v1'); // 把格式版本绑进认证标签

const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));

export type Vault = { v: 1; iter: number; salt: string; iv: string; ct: string };

export function newEntropy(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32)); // CSPRNG，256 位 = 24 个词
}

async function deriveKey(password: string, salt: Uint8Array, iterations: number) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function sealVault(secret: string, password: string): Promise<Vault> {
  const salt = crypto.getRandomValues(new Uint8Array(16)); // 每个钱包不同
  const iv = crypto.getRandomValues(new Uint8Array(12));   // 每次加密都换
  const key = await deriveKey(password, salt, KDF_ITER);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: AAD }, key, enc.encode(secret));
  return { v: 1, iter: KDF_ITER, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}

export async function openVault(vault: Vault, password: string): Promise<string> {
  const key = await deriveKey(password, unb64(vault.salt), vault.iter);
  const pt = await crypto.subtle.decrypt( // 密码错或密文被改都会抛异常
    { name: 'AES-GCM', iv: unb64(vault.iv), additionalData: AAD }, key, unb64(vault.ct));
  return dec.decode(pt);
}

type Sender = { id?: string; url?: string };
// 只有扩展自己的页面（popup、设置页）能调用敏感操作；内容脚本的 sender.url 是网页地址
export function isOwnPage(sender: Sender, extId: string): boolean {
  return sender.id === extId && !!sender.url && sender.url.startsWith('chrome-extension://' + extId + '/');
}
`)}<p>消息处理改成“按来源分权”（这一段依赖 <code>chrome.*</code>，没有在浏览器里实测，面试时讲清结构即可）：</p>${code('ts', `
// background.ts（修复后）
let session: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const touch = () => { clearTimeout(timer); timer = setTimeout(() => { session = null; }, 15 * 60_000); }; // 15 分钟无操作自动锁定

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const own = isOwnPage(sender, chrome.runtime.id);
  if (msg.type === 'unlock' && own) {
    loadVault().then(v => openVault(v, msg.password))
      .then(s => { session = s; touch(); reply(true); }, () => reply(false));
    return true;
  }
  if (msg.type === 'revealMnemonic' && own) { // 显示助记词前必须重新输入密码
    loadVault().then(v => openVault(v, msg.password)).then(reply, () => reply(null));
    return true;
  }
  if (msg.type === 'dappRequest' && !own && sender.url) {
    // 来自网页：只排队，打开扩展自己的确认窗口；用户确认后由确认窗口发起签名
    enqueueApproval(new URL(sender.url).origin, msg.payload);
    reply({ queued: true });
    return false;
  }
  return false; // 其他消息一律拒绝
});
`)}<p>还可以主动补充：MV3 的后台 service worker 随时会被回收，解锁状态丢失后要求重新解锁是对的，不要为了体验把明文助记词写进 <code>chrome.storage.session</code> 以外的地方；签名时只在内存里短暂派生私钥，用完丢弃引用。</p>`,
      rubric: ['找全两个“严重”问题：消息通道不检查来源导致任意网页读助记词和免确认签名，以及 <code>Math.random</code> 熵。只找到日志和硬编码不算过关。', '能说清 KDF 参数、盐、IV 各自防的是什么攻击，而不是笼统地说“加密不够强”。', '每个问题都给出利用方式（谁、在什么前提下、能拿到什么）和严重程度依据。', '修复代码正确：CSPRNG、随机盐、每次新 IV、足够的迭代次数、按来源分权、敏感操作二次输入密码。', '能提到真实事故（Milk Sad、Trust Wallet 插件、Slope）作为定级依据。'] },
  ],
  proj: {
    best: [
      ['审计迷你 CEX 并提交修复', '你能在真实的交易所业务代码里找到逻辑漏洞（并发、越权、精度），并给出能合并的修复', ['m15-2', 'm09-12']],
      ['开源钱包（插件或手机 App）的安全测试报告：消息通道、本地存储、签名确认流程', '你能对钱包这类产品做威胁建模和代码审计，并写出可复现的 PoC', ['m03-12', 'm08-2']],
      ['一份新功能的威胁模型（API Key、提币白名单，或钱包签名请求、RPC、前端托管、后端代签）', '你能在设计阶段指出问题、排优先级，而不只是上线后找漏洞', ['m09-3', 'm09-7', 'm03-6']],
      ['DApp 发布链路加固：CSP、SRI、锁版本、产物哈希监控，附三起供应链事件的复盘', '你懂“合约之外”的攻击面，能把真实事件转成具体的防护和检测', ['m03-8', 'm02-12']],
      ['一组自定义 Semgrep 规则，附正反例测试和误报记录', '你能把一类漏洞变成研发每天都会跑的检查', ['m04-15', 'm09-12']],
    ],
    resume: '<ul><li>负责某支付平台（或交易所）核心交易链路的白盒审计：建立“入口、鉴权、金额、并发、日志”五项审计清单，半年内发现并推动修复 23 个中高危问题，其中 3 个并发超扣和越权问题可直接造成资金损失；把越权检测做成两账号交叉调用的自动化测试，接入 CI 后同类问题回归为 0（数字以你自己的实际为准）。</li><li>对一款开源插件钱包做安全测试：发现后台消息处理未校验来源，任意网页可触发签名请求；写出 PoC 并提交修复 PR，被维护者合并；把同类检查写成 Semgrep 规则，在另外两个开源钱包里各找到 1 处相同写法（以你自己的实际结果为准）。</li><li>为个人 DApp 配置 CSP、SRI、锁定依赖和 GitHub Actions 固定 commit；搭建线上产物哈希探针，每 5 分钟比对一次，模拟替换 JS 后 6 分钟内告警（数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '只列工具名（Burp、Xray、Semgrep、Frida），不写你用它找到了什么、影响多大。',
      '写“熟悉 OWASP Top 10”却没有一个自己发现或复现过的漏洞案例。',
      '应聘钱包公司，却讲不清签名、授权、助记词这些钱包最核心的资产风险。',
      '把未授权测试其他公司或钱包的经历写进简历，面试官会把它当成合规风险；测开源项目要按其安全政策负责任披露。',
      '泄露前雇主的漏洞细节或内部系统名称；要写就充分脱敏，只保留类型和影响。',
      '复盘供应链事件只复述新闻，说不出“我们的发布链路哪一步能拦住它”。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · 交易所应用安全组或钱包公司产品安全组', turns: [
    ['面', '先讲一个你发现过的、你觉得最有价值的漏洞。'],
    ['差', '我之前用 Xray 扫出过很多 SQL 注入，还有一些 XSS，大概几十个吧，都提给研发修了。', '只有数量和工具，没有一个具体漏洞的根因、影响和修复。面试官无法判断你是会找漏洞还是会跑扫描器。'],
    ['好', '印象最深的是积分兑换接口的并发超扣。代码先查积分再扣减，两步之间没有锁。我用 20 个并发请求，把 100 积分兑换了 1,900 积分的礼品卡。根因是“检查加扣减”不是原子操作；修法是改成带条件的原子更新并检查影响行数。之后我搜了全部带“先查后改”模式的接口，又找到 2 个同类问题。', '有具体场景、复现方法、量化影响、根因和修复，还主动把一个点扩展成一类问题。'],
    ['面', '如果余额不在 MySQL 里，在 Redis 里呢？你的修法还成立吗？'],
    ['好', '不成立，Redis 没有这种条件更新语句。可以用 Lua 脚本把“读取、比较、扣减”放在一次执行里，Redis 单线程执行脚本，中间不会插入别的命令。更好的做法是余额只允许账本服务写，业务方发扣款请求，由账本服务串行处理。', '理解原子性的本质，能迁移到不同存储，并提出架构层面的方案。'],
    ['面', '换个场景。攻击者偷到了一个用户的登录 Cookie，他能把这个用户的币提走吗？你会怎么设计让他提不走？'],
    ['差', '不能，我们有谷歌验证器，提币要输验证码。', '把 2FA 当成万能挡板，没考虑实时代理钓鱼能一起骗走验证码，也没提提币之外的路径（例如改白名单、建 API Key）。'],
    ['好', '只靠 TOTP 挡不住：如果他是通过钓鱼代理拿到的 Cookie，验证码也能实时转发。我会分几层：提币、加白名单地址、建 API Key 都要重新验证，大额优先用 Passkey，它绑定域名，钓鱼站拿不到；新地址加白名单后有冷却期；会话绑定设备，换设备或换地区要重新验证；最后还有风控评分兜底。', '先指出单一控制的缺陷，再给出多层防护，并覆盖了攻击者的替代路径。'],
    ['面', '你提到建 API Key。假设他建了一个只有交易权限、没有提币权限的 Key，还能造成损失吗？'],
    ['好', '能。他可以在一个流动性很差的币上挂高价卖单，再用受害者的 Key 高价买入，把钱“交易”到自己的账户。所以交易权限的 Key 也要能绑定 IP，新建 Key 要强验证并通知，交易行为上要检测“对低流动性币种的异常买入”。', '能想到攻击者的替代路径，并把控制落到 Key 的权限和检测上。'],
    ['面', '再换到钱包产品。我们要给插件钱包加一个功能：对已连接的 dApp，用户可以开启“30 分钟内小额交易免确认”。你做设计评审，最先问什么？'],
    ['差', '我会先看一下代码有没有注入和 XSS。', '设计评审阶段还没有代码；而且没抓住这个功能真正的风险：确认这一层被去掉了。'],
    ['好', '最先问“免确认”的边界由谁判断、在哪一层判断。dApp 的身份必须取自浏览器给的 sender，而不是消息里的 origin，否则伪造 origin 就能免确认转账；“小额”必须在后台按解码后的资产变化算，还要累计上限，不能信 dApp 声明的金额；授权、Permit、7702 委托这类签名一律不能免确认。dApp 前端今天可能被换成恶意代码，所以每笔免确认交易仍跑模拟和风险库检查，命中就退回弹窗确认；用户要能随时一键关闭。', '抓住了信任边界、累计限额、高风险签名类型三个关键点，也意识到“域名可信”会随时间变化。'],
    ['面', '最后：研发很赶，你怎么让他们愿意配合安全评审和修复？'],
    ['好', '把评审做轻、做早：每个功能一页威胁模型，只列必须修的三到五条，在设计阶段提出；能自动化的（依赖锁定、Action 固定 commit、CSP、Semgrep 规则）直接做进模板和 CI；和研发负责人对齐漏洞分级和修复时限，让后面的工作有共同标准；每季度用数据说话，比如评审提前拦下了几个高危问题。', '理解安全的工作方式：早介入、轻流程、自动化，也体现了推动和协作意识。'],
  ] },
  ask: [
    '安全团队现在几个人？按服务、按漏洞类型还是按产品线分？插件、移动端、Web 和后端是一个人负责还是分开？——判断工作范围，避免入职后发现方向不对。',
    '安全团队对上线有没有否决权？发现严重问题时，谁决定是否暂停发布？——判断安全是“有牙齿”还是只出报告。',
    '代码审查是全量还是抽样？新功能的设计评审是必经流程，还是研发自愿找安全？——看安全介入得早还是晚。',
    '商店发布和网站部署需要几个人批准？发布凭证放在哪里？——看发布链路的成熟度。',
    '漏洞赏金一年收到多少有效报告？从定级到修复平均多久？范围条款里怎么处理需要 root 的攻击？——看漏洞闭环是否成熟。',
    '团队在用 AI 做哪些安全工作？对 AI 产出的结果怎么验证？——了解实际落地程度。',
  ],
  red: [
    '招聘方通过 LinkedIn、Telegram 主动联系，要求你连接钱包签名、下载并运行一个“测试项目”或安装某个会议软件：这是针对加密从业者的常见手法，不明代码只在一次性虚拟机里运行。',
    '面试中要求你“演示一下能不能打进我们某个系统”，但没有任何书面授权：未授权测试有法律风险，正规公司会给授权范围和测试环境。',
    '安全团队只有一两个人，却要同时负责应用、钱包、DApp、云、办公网和合规：出事时责任会落到你身上。',
    '发布插件或 App 只需要一个人点按钮，发布凭证放在 CI 的普通变量里，团队觉得“没出过事”。',
    '对方回避“安全有没有否决权”“最近有没有安全事件”这类问题，或者说“我们从来没出过事”。',
  ],
  check: [
    '能对 SQL 注入、XSS、SSRF、反序列化、越权五类漏洞各讲清原理、利用到最大危害的方式和根本修法。',
    '能在 45 分钟内审完本篇实操题 1，找全 4 个严重问题并写出修复代码；实操题 2 找全两个严重问题。',
    '能现场说清怎么稳定复现并发超扣，以及怎么写回归测试。',
    '能画出交易所充值、提币、划转、API Key 四条流程，并在每一步标出攻击点。',
    '能说出短信和 TOTP 为什么挡不住实时代理钓鱼，以及 Passkey 为什么可以。',
    '能给一个新功能做威胁建模并排出优先级。',
    '能说出三起熵不足的事故，并讲清怎么审随机数来源。',
    '能画出插件钱包内容脚本、后台和弹窗之间的消息链路，说清哪一层必须校验来源。',
    '能说出交易模拟的三种局限和对应的失败策略。',
    '能按构建、托管、DNS 三层设计前端篡改的检测，讲清 <code>pull_request_target</code> 的风险，以及插件发布被投毒后前两小时的处置顺序。',
    '能写出一条带正反例测试的 Semgrep 规则，并说出它的漏报。',
    '准备好 2 个自己发现或复现过的漏洞案例，每个都有场景、复现、影响、根因、修复五部分。',
  ],
  sources: [
    ['Bybit：[Security] Senior Application Security Engineer（2026）', 'https://job-boards.eu.greenhouse.io/bybit/jobs/4941261101'],
    ['币安：Senior Application Security Architect（2026）', 'https://job-boards.eu.greenhouse.io/binance/jobs/5002487101'],
    ['Polymarket：Staff Security Engineer, Application Security（2026）', 'https://jobs.ashbyhq.com/polymarket/4c39c946-27cd-474b-bbc3-a6b21571a1f4'],
    ['Phantom：Staff Product Security Engineer（2026）', 'https://jobs.ashbyhq.com/phantom/7a9e300a-14bd-489f-aad8-7d1360941e80'],
    ['Jito Labs：Senior Security Engineer, Product（web3.career，2026）', 'https://web3.career/senior-security-engineer-product-jitolabs/154895'],
    ['Blind：Coinbase AppSec 面试讨论（2022）', 'https://www.teamblind.com/post/coinbase-appsec-interview-hvtwtf7e'],
    ['OWASP：Server-Side Request Forgery Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html'],
    ['GitHub Security Lab：Preventing pwn requests', 'https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/'],
    ['OWASP：Mobile Application Security Verification Standard（MASVS）', 'https://mas.owasp.org/MASVS/'],
    ['BleepingComputer：Bybit 事件经 Safe 开发者电脑入侵', 'https://www.bleepingcomputer.com/news/security/lazarus-hacked-bybit-via-a-breached-safe-wallet-developer-machine/'],
  ]
});
})();
