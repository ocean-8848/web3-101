/* ---------- M21 安全 · 安全运营与响应：M21.17 云安全工程师 ---------- */
(() => {
CUR = 'm21-17';
roleGuide({ id: 'm21-17', role: '云安全工程师', nav: '云安全工程师', title: 'M21.17 云安全工程师：面试指导', desc: 'AWS 与 K8s 配置风险、IAM 过宽权限与提权路径、SSRF 打元数据、AK 泄露处置、长期凭证收口、Pod 横向隔离、零常驻权限与 JIT、CI/CD 发布护栏、CSPM 排优先级；10 道高频题',
  alias: ['Cloud Security Engineer', 'Infrastructure Security Engineer', 'Senior Infrastructure Security Engineer (DevSecOps)', 'Senior Security Engineer, Infrastructure &amp; Reliability', '基础设施安全工程师', 'DevSecOps 工程师'],
  week: ['看 CSPM（云安全态势管理）和配置扫描结果，把新冒出的公开存储桶、过宽 IAM 策略派给负责团队并跟到关闭。', '评审一两个架构变更：新 VPC、新 K8s 集群、新的第三方接入。', '写或改 Terraform 模块和策略即代码规则，让错误配置在合并前就被拦下。', '做一轮 AK/SK、API Key 的权限复核和轮换；跟进新内核或容器漏洞的修补顺序。', '轮值处理云上安全告警。'],
  not: '不审业务代码，那是 <a href="#m21-8">M21.8 应用安全工程师（代码审计）</a>；不管员工电脑和办公 SaaS，那是 <a href="#m21-18">M21.18 终端安全工程师（办公网与零信任）</a>；不负责全公司的检测规则体系和告警分诊，那是 <a href="#m21-14">M21.14 安全运营工程师（检测与响应 / SOC）</a>。和 SRE、DevOps 的边界最模糊：云安全定规则和护栏，SRE 管可用性和发布（<a href="#m22-1">M22.1 SRE 工程师</a>、<a href="#m22-2">M22.2 DevOps 工程师</a>）。小团队里云安全和 SOC 常由同一组人兼任，Bybit 云安全 JD 就同时要求做云上检测和事件响应。',
  duties: [
    ['Bybit Cloud Security Engineer：在 AWS、腾讯云、华为云、阿里云上设计和加固安全架构（容器隔离、IAM、网络分段）；建设云上 SIEM 和 CSPM 监控，主导事件检测、响应和根因分析', '按 CIS 基线检查每个云账号，出合规报告；把生产、测试、签名服务所在网段隔开；云上告警接进 SIEM。', '问 GitHub 上发现公司 AK 已泄露 3 小时怎么处理；问 SSRF、元数据服务滥用、横向移动这些云上攻击路径。', 'AK 泄露应急步骤；一份 CIS 基线检查报告'],
    ['Bybit：设计 IAM / CAM 权限框架，管凭证生命周期，做最小权限和定期权限复核', '把长期 Key 换成角色和短期凭证；每季度拉权限清单，收回不用的权限。', '给一段 IAM 策略让你找过宽权限；问 IMDSv2 和 SSRF 的关系。', '一次凭证收口的数据：长期 Key 从多少个降到多少个'],
    ['币安 Senior Infrastructure Security Engineer (DevSecOps)：建设堡垒机、CVE 检测与管理、基础设施监控告警；自动化漏洞发现和修复；分析日志和流量发现入侵；保护内部 AI 应用和 Agent', '维护堡垒机和 CVE 管理系统；新内核漏洞出来后评估影响、排补丁顺序；给 K8s 配 RBAC、网络策略和密钥管理。', '问堡垒机和临时授权（JIT）怎么设计；问 Docker 和 K8s 的 RBAC。', '一份 JIT 访问方案和签名服务网段访问路径图（<a href="#m08-9">M08.9</a>）'],
    ['Blockchain.com Infrastructure Security Engineer：用 Terraform、策略即代码和 CI/CD 建护栏，强制最小权限、发现错误配置；和 SRE 一起做 CI/CD 审批和制品来源校验；给 SOC 写内部工具', '在流水线里加审批、制品来源、构建安全检查；用 Go 或 Python 写安全服务。', '现场写一条策略：禁止公开存储桶或 <code>0.0.0.0/0</code> 安全组。', 'GitHub 上一组带测试的 Terraform 和策略规则（本页实操题）'],
  ],
  lv: ['初级 / 中级（Blockchain.com 要 4 年以上安全工程、平台安全或 SRE 经验）：一朵云的 IAM、网络和日志细节，Terraform，能独立处理凭证泄露。', '资深（Bybit 申请表问 5 年以上信息安全经验）：多考多云统一管控、零常驻权限、自建安全平台的编码能力，以及怎么让研发自愿走“默认安全”的路径。'],
  rounds: [
    ['HR / 猎头初筛', '电话或视频 20–30 分钟', '熟悉哪几朵云；做过的账号和集群规模；能否参与轮值；中英文沟通', '只列证书和工具名，说不出自己管过多少账号、收口过什么'],
    ['技术一面：云与身份基础', '视频 60 分钟', 'IAM 策略评估逻辑、元数据服务、VPC 与安全组、K8s RBAC；深挖简历上一次加固或收口', '分不清身份策略和资源策略；讲不出 IMDSv2 为什么能挡 SSRF'],
    ['技术二面：实操', '60–90 分钟现场题', '读一段 IAM 策略找提权路径，或现场写一条策略即代码规则；有的公司给一段 CloudTrail 让你判断发生了什么', '规则没有测试用例；只看 <code>Action: *</code>，漏掉 <code>iam:PassRole</code> 这类组合'],
    ['场景 / 架构面', '45–60 分钟', 'AK 泄露、Pod 被拿下、CI/CD 被投毒、签名服务网段隔离；结合 2025 年 Bybit 事件追问', '先查根因不先止血；设计里人能长期直接访问生产'],
    ['HR 面与背调', '30 分钟 + 背调', '动机、稳定性；安全岗背调通常更严', '对轮值和保密要求表现出抵触'],
  ],
  roundsNote: '<p>云安全岗位在交易所和托管机构里招聘量中等，标题也常写成 Infrastructure Security 或 DevSecOps。各公司的具体题目没有可靠公开来源，下面写的是面经和招聘要求里反复出现的方向：IAM 与凭证、元数据和 SSRF、K8s 隔离、策略即代码、CI/CD 护栏。交易所的云安全面试几乎都会把话题引到“能不能碰到钱”：签名服务、热钱包和生产数据库所在的网段和身份是怎么隔开的。</p>',
  plan: {
    w2: [
      ['第 1–2 天', '交易所的资金和权限链路：充值、提币、签名服务分别跑在哪、靠什么身份访问', ['m09-7', 'm08-9']],
      ['第 3–4 天', 'IAM：策略评估顺序、角色与短期凭证、常见提权组合；把一个测试账号的长期 Key 全换成角色', ['m04-15']],
      ['第 5–6 天', '元数据服务与 SSRF、VPC 与安全组、日志（CloudTrail 全区域）；做本页实操题', ['m04-15', 'm09-10']],
      ['第 7–9 天', 'K8s：RBAC、ServiceAccount、Pod Security Standards、NetworkPolicy；给一个小集群加上“只有签名客户端能访问签名服务”的网络策略', ['m04-15', 'm08-10']],
      ['第 10–11 天', 'CI/CD 与供应链：OIDC 联合身份、制品签名、发布审批；复盘 2025 年 Bybit 事件里前端被篡改这一段', ['m02-12', 'm03-8']],
      ['第 12–14 天', '应急：AK 泄露处置手册；按本页 10 题和模拟面试自问自答', ['m16-4', 'm16-5']],
    ],
    w4: [
      ['第 1 周', '基础：交易所资金流与权限、企业钱包架构；画出一张“谁能碰到钱”的身份与网络图', ['m09-3', 'm09-7', 'm08-9', 'm08-10']],
      ['第 2 周', 'IAM 与云日志：角色、短期凭证、权限边界；接 CloudTrail 并写 3 条云上检测', ['m04-15', 'm09-10']],
      ['第 3 周', 'K8s 与网络隔离：RBAC、Pod 安全、网络策略；JIT 访问和堡垒机方案', ['m04-15', 'm08-9']],
      ['第 4 周（前半）', '策略即代码与 CI/CD 护栏：完成本页实操题并补测试；设计发布审批和制品校验', ['m02-12', 'm03-8']],
      ['第 4 周（后半）', '写两份处置手册（AK 泄露、Pod 被拿下），整理作品 README，按本页题目和模拟面试各过两遍', ['m16-4', 'm16-5']],
    ]
  },
  list: [
    { sub: '基线与配置', q: '在 AWS 和 Kubernetes 上，云安全日常要盯哪几类配置风险？各举一个能自动检查的例子。', lv: '初', type: '八股',
      pts: ['身份：长期 Access Key、长期不用的用户和角色、带 <code>*</code> 的策略、根账号被使用。可以自动查“90 天没轮换的 Key”和“根账号登录”。', '暴露面：公开的 S3 存储桶、对 <code>0.0.0.0/0</code> 开放的安全组、公网可访问的数据库和 K8s API。', '元数据服务：EC2 要强制 IMDSv2，降低 SSRF 打到元数据接口拿临时凭证的风险；Pod 默认不应能访问节点的元数据接口。', 'K8s：特权容器、挂载宿主机目录、默认服务账号带高权限、没有网络策略（任何 Pod 都能访问签名服务）。', '工具：CSPM 或开源扫描器定期扫；更好的是在 Terraform 合并前用策略即代码拦下，而不是上线后再扫。'],
      fu: ['CloudTrail 只开了一个区域，会漏掉什么？（攻击者常在不用的区域开机器挖矿或藏资源。）', 'CSPM 报的问题很多是手工在控制台改出来的，怎么减少？'],
      trap: '只靠上线后的扫描报告追问题。错误配置应该在合并前被拦住，扫描只用来兜底和发现手工改动。', ref: ['m04-15', 'm08-9'] },
    { sub: '基线与配置', q: 'K8s 里的 ServiceAccount、RBAC、Pod Security Standards、NetworkPolicy 各管什么？哪一个能阻止一个 Pod 连到签名服务？', lv: '初', type: '八股',
      pts: ['ServiceAccount：Pod 的身份。Pod 拿着它的令牌去调 K8s API。', 'RBAC：这个身份能对 K8s API 做什么（读 Secret、建 Pod、改 Deployment）。它管的是 API 操作，不管网络。', 'Pod Security Standards：Pod 的配置允许到什么程度，分 Privileged、Baseline、Restricted 三级，由 Pod Security Admission 在命名空间上强制执行，能挡住特权容器、挂宿主机目录这类配置。', 'NetworkPolicy：哪些 Pod 能和哪些 Pod 通信。只有它（或者服务网格的授权策略）能挡住“一个 Pod 连到签名服务”；而且要 CNI 插件支持，否则写了也不生效。', '常见加固：不需要调 API 的 Pod 关掉令牌自动挂载；默认拒绝所有入站，再按需放行。'],
      fu: ['写了 NetworkPolicy 却没生效，可能是什么原因？', 'ServiceAccount 令牌被偷了，攻击者能做什么？'],
      trap: '以为 RBAC 能限制网络访问。RBAC 只管 K8s API，Pod 之间的网络默认全通。', ref: ['m04-15', 'm08-9'] },
    { sub: '身份与凭证', q: '下面这段 IAM 策略挂在 CI 用的角色上：<code>{"Effect": "Allow", "Action": ["iam:PassRole", "ec2:RunInstances", "s3:*"], "Resource": "*"}</code>。有什么问题？攻击者拿到这个角色能做到什么？', lv: '中', type: '八股',
      pts: ['<code>s3:*</code> 加 <code>Resource: *</code>：能读写、删除所有存储桶，包括日志桶和前端静态资源桶，还能改桶策略把数据公开。', '<code>iam:PassRole</code> 加 <code>ec2:RunInstances</code> 是经典提权组合：攻击者开一台机器，把账号里权限最大的角色挂上去，再从这台机器的元数据拿到那个角色的凭证。实际权限等于“账号里任何可被 EC2 使用的角色”。', '修法：PassRole 的 Resource 限定到具体角色 ARN，并加 <code>iam:PassedToService</code> 条件；S3 限定到具体桶和动作；CI 角色用 OIDC 联合身份，只允许特定仓库、特定分支来扮演。', '验证：用 IAM Access Analyzer 一类工具做策略检查；用策略模拟器测试“能不能 PassRole 到管理员角色”。', '同类提权组合还要会认：<code>iam:CreatePolicyVersion</code>、<code>iam:AttachRolePolicy</code>、<code>lambda:CreateFunction</code> 加 PassRole、<code>sts:AssumeRole</code> 到 <code>*</code>。'],
      fu: ['为什么 <code>Allow</code> 搭配 <code>NotAction</code> 很危险？', '权限边界（permissions boundary）和 SCP 能怎么帮你兜底？'],
      trap: '只盯着 <code>Action: "*"</code>。真正的提权往往来自几个单独看起来不大的权限组合在一起。', ref: ['m04-15'] },
    { sub: '身份与凭证', q: '公司里有几百把长期 Access Key，散落在 CI、第三方服务和个人电脑上。给一个收口方案，并说明怎么衡量进度。', lv: '中', type: '八股',
      pts: ['先盘点：用凭证报告拉出每把 Key 的所属用户、创建时间、最后使用时间和最后调用的服务；按“人、AWS 内工作负载、CI、第三方”分类。', '按类替换：人改用 SSO 登录拿短期凭证；EC2、ECS、Lambda、EKS 上的工作负载改用角色（EKS 用 IRSA 或 Pod Identity）；CI 改用 OIDC 联合身份；第三方用跨账号角色加 External ID。', '清理顺序：先禁用 90 天没用过的 Key，观察一两周没人报错再删除；高权限的先处理。', '防回潮：用 SCP 禁止新建 Access Key，确需例外的走审批并设到期；在代码仓库和 CI 上开密钥扫描。', '衡量：长期 Key 总数、其中高权限的数量、最老一把 Key 的年龄，按周画趋势；目标是除少数登记过的例外外归零。'],
      fu: ['一个老系统只支持 Access Key，换不掉怎么办？', '禁用一把 Key 导致线上故障，怎么避免？'],
      trap: '一次性全部删除。没人知道哪把 Key 在跑关键任务，删错一把就是线上事故，安全团队会失去研发的信任。', ref: ['m04-15', 'm02-12'] },
    { sub: '身份与凭证', q: '外部有人提醒：公司一个 AWS Access Key 出现在 GitHub 公开仓库里，已经暴露了 3 小时。你怎么处理？', lv: '中', type: '场景排障',
      pts: ['先止血：立刻禁用（不是删除）这个 Key，并检查同一个 IAM 用户或角色是否还有别的 Key；如果它有创建凭证的权限，同时检查攻击者有没有新建用户、Key 或角色。', '查影响：用 CloudTrail 拉出这个 Key 3 小时内的全部调用；重点看 <code>CreateAccessKey</code>、<code>CreateUser</code>、<code>AttachUserPolicy</code>、S3 读写、开 EC2（挖矿）、Secrets Manager 和 KMS 调用；所有区域都要查。', '判断是否触及资金：这个 Key 能不能读到钱包相关的密钥、配置或数据库凭证？能读到就按资产风险升级，通知事件指挥，必要时建议暂停提币并轮换下游所有凭证。', '清理代码：只在 Git 历史里删除不够，已经被爬走，一律视为泄露；在仓库和 CI 上加密钥扫描，提交时就拦截。', '根治：业务用 IAM 角色和短期凭证，不发长期 Key；复盘为什么一个能访问敏感资源的 Key 会出现在开发者的代码里。'],
      fu: ['为什么是“禁用”而不是直接删除？（保留以便取证，确认无误后再删。）', '攻击者已经用这把 Key 建了一个新角色并设了信任关系，禁用原 Key 够不够？'],
      trap: '先删掉 GitHub 上的提交就算处理完。Key 已经被抓取过，必须吊销；还要查这 3 小时里它被用来做了什么、留下了什么后门。', ref: ['m16-4', 'm09-10'] },
    { sub: '云上攻击路径', q: '业务服务器被 SSRF 打到云元数据接口，攻击者最多拿到什么？你在 IAM 和网络上各加哪道防线？', lv: '中', type: '八股',
      pts: ['能拿到什么：在只启用 IMDSv1 的 EC2 上，SSRF 只要发一个 GET 到 <code>169.254.169.254</code> 的凭证路径，就能拿到实例角色的临时凭证；攻击者把它带到外面用，权限等于这台机器的角色，直到凭证过期。2019 年 Capital One 数据泄露就是这条路径。', '元数据层：强制 IMDSv2。它要求先用 PUT 请求拿会话令牌，再带令牌发 GET，普通 SSRF 只能让服务器发 GET，拿不到令牌；令牌响应默认跳数限制为 1，容器里的请求默认也拿不到。', 'IAM 层：实例角色只给这台机器真正需要的权限；用条件键限制实例凭证只能从本 VPC 使用（AWS 提供了 <code>aws:ec2InstanceSourceVPC</code> 等条件键）；敏感数据的资源策略只信任指定角色。', '网络层：应用出站走代理并做白名单；元数据地址在应用层就拒绝；VPC 端点策略只允许访问自己账号的资源。', '检测：实例凭证在 AWS 外部被使用、同一角色突然从新 IP 调用敏感接口，都要告警。'],
      fu: ['容器里的应用要访问元数据，跳数限制改成 2 会带来什么风险？', 'K8s 里 Pod 用的是节点的实例角色，问题在哪？（所有 Pod 共享节点权限，应改用每个工作负载自己的身份。）'],
      trap: '只说“修好 SSRF 漏洞就行”。应用漏洞总会有，云上的防线要保证 SSRF 出现时拿不到凭证，拿到了也用不出去。', ref: ['m04-15', 'm09-10'] },
    { sub: '云上攻击路径', q: 'K8s 里一个对外的业务 Pod 被拿下了。怎么设计，才能让它横向不到签名服务？', lv: '高', type: '系统设计',
      pts: ['物理隔离优先：签名服务不和业务跑在同一个集群，最好在单独的云账号和网段；只通过一个明确的内网入口暴露，其他路径一律不通。', '网络：业务命名空间默认拒绝所有出站，只放行它真正要访问的服务；签名服务所在一侧默认拒绝所有入站，只允许签名客户端的身份访问。', '身份：服务之间用 mTLS 或服务网格的身份认证，签名服务按调用方身份授权；业务 Pod 关闭 ServiceAccount 令牌自动挂载，拿不到 K8s API 权限；Pod 用自己的云身份，访问不到节点的元数据。', '运行时：Restricted 级别的 Pod 安全配置（非 root、只读根文件系统、无特权、无 hostPath）；敏感工作负载放在打了污点的专用节点上；运行时检测异常进程和外连。', '最后一道：签名服务自己校验每个请求（金额、地址、对应的提币单号、额度），即使有人能连上它，也签不出对不上业务单据的交易。'],
      fu: ['攻击者从 Pod 逃逸到了节点，上面这些还有哪些有效？', '签名服务必须被多个业务调用，怎么避免授权规则越来越宽？'],
      trap: '只靠 NetworkPolicy。网络隔离挡的是“连得上”，挡不住“拿到了合法调用方的身份”；签名服务自身的请求校验才是兜底。', ref: ['m08-9', 'm08-10', 'm04-15'] },
    { sub: '访问与发布', q: '设计生产访问：怎么做到“零常驻权限”，运维仍然能在出事时进得去？', lv: '高', type: '系统设计',
      pts: ['默认无权限：工程师平时在生产账号里没有任何长期权限，需要时提申请，写清原因和工单号。', '临时授权（JIT）：申请由另一人批准，权限按时间自动收回（例如 1–4 小时）；高风险操作要两人在场。', '统一入口：只通过堡垒机或会话管理服务（例如 AWS Systems Manager Session Manager）进入，不开公网 SSH；会话全程录像并写入独立日志账号。', '应急通道（break-glass）：少量应急账号绑定硬件密钥，物理保管；一旦使用立即告警到安全团队和管理层，事后必须复盘。', '签名服务和热钱包是例外中的例外：没有人工进入路径，所有变更只能走发布流水线；需要人工操作时走多人审批的专用流程。'],
      fu: ['审批人深夜不在线，事故时谁来批？', '怎么证明零常驻权限真的生效了？（定期拉权限清单，统计常驻高权限人数和 JIT 使用记录。）'],
      trap: '用“所有人都有只读权限”来折中。生产的只读权限往往包括读 Secret、读数据库和日志里的敏感数据，攻击者拿到它已经足够。', ref: ['m08-9', 'm02-12'] },
    { sub: '访问与发布', q: '怎么设计 CI/CD，让任何人都不能从自己电脑直接把代码或前端文件推到生产？', lv: '高', type: '系统设计',
      pts: ['代码侧：受保护分支，合并必须有他人审查；发布只从受保护分支或签名标签触发。', '构建侧：只在隔离的 CI 环境构建；CI 用 OIDC 联合身份拿短期部署凭证，信任条件绑定到具体仓库和分支，个人账号没有部署权限。', '制品侧：构建产物签名（例如 Sigstore cosign），部署时由准入控制或部署脚本验证签名和来源；镜像按摘要引用，不用可变标签。', '前端静态资源：存放桶只允许部署角色写入，人没有写权限；上线后持续比对线上文件的哈希和构建产物，不一致就告警。据公开分析，2025 年 Bybit 事件中攻击者正是用盗来的 AWS 会话改了 Safe{Wallet} 托管在 S3 上的前端脚本。', '例外：应急发布也走同一条流水线，只是审批更快；所有绕过行为留痕并告警。'],
      fu: ['CI 本身被攻破（例如依赖投毒）怎么办？', '为什么镜像要按摘要而不是标签部署？'],
      trap: '只在代码仓库加审查。构建机、制品仓库和静态资源桶如果人能直接写，审查就被绕过了。', ref: ['m02-12', 'm03-8'] },
    { sub: '态势管理', q: 'CSPM 一次报出 2,000 个问题，研发说根本修不完。你怎么排优先级、怎么推动？', lv: '中', type: '场景排障',
      pts: ['先去重：很多问题来自同一个 Terraform 模块或同一个默认配置，修一处能关掉几百条。按根因而不是按资源统计。', '按“能不能被利用”排序：公网可达、并且有高权限身份或敏感数据的组合排最前；纯内部、无敏感数据的排后。', '按资产重要性加权：给账号和资源打标签（签名服务、热钱包、生产数据库、用户数据），这些上面的问题单独设更短的修复时限。', '自动修复安全的那一类：例如账号级开启 S3 公开访问拦截、默认加密，这类改动几乎没有业务风险，直接批量做掉。', '推动：每个问题有负责人和时限；例外要写理由并设到期时间；每周给各团队发一张自己名下的问题趋势表，而不是一份全量报告。'],
      fu: ['某个团队的问题一直不修，你怎么办？', '扫描器的规则和你们的实际风险不一致（误报），怎么处理？'],
      trap: '按扫描器给的严重级别从上往下修。扫描器不知道哪个账号里放着签名服务，单看级别会把时间花在不重要的地方。', ref: ['m04-15', 'm09-10'] },
  ],
  hands: [
    { t: '手写：用 Python 检查 Terraform plan，拦下公网端口、过宽 IAM、未强制 IMDSv2 和公开存储桶', time: '45 分钟',
      prompt: '<p>CI 里会运行 <code>terraform show -json plan.out</code>，得到 plan 的 JSON。其中 <code>resource_changes</code> 是数组，每项有 <code>address</code>、<code>type</code>、<code>change.actions</code>（如 <code>["create"]</code>）和 <code>change.after</code>（变更后的属性）。用 Python 写 <code>check(plan)</code>，返回 <code>(address, 级别, 说明)</code> 列表：</p><ul><li>安全组（<code>aws_security_group</code> 的 <code>ingress</code> 列表，或 <code>type</code> 为 <code>ingress</code> 的 <code>aws_security_group_rule</code>）对 <code>0.0.0.0/0</code> 或 <code>::/0</code> 开放了 80、443 以外的端口；协议 <code>-1</code> 表示全部端口。</li><li>IAM 策略（<code>aws_iam_policy</code> 等，<code>policy</code> 是 JSON 字符串）里 <code>Allow</code> 搭配 <code>NotAction</code> 或 <code>NotResource</code>；或者对 <code>Resource: "*"</code> 授予了 <code>iam:PassRole</code> 这类高危动作或某个服务的 <code>*</code>。</li><li><code>aws_instance</code> 的 <code>metadata_options.http_tokens</code> 不是 <code>required</code>。</li><li><code>aws_s3_bucket_public_access_block</code> 的四个开关没有全开。</li><li>只删除或无变化的资源不检查。</li><li>验收：只开 443 给公网不报；开 22 给公网报；IPv6 全端口报；内网 5432 不报；<code>iam:PassRole</code> + <code>ec2:RunInstances</code> 对 <code>*</code> 报；只读某个桶不报；IMDSv1 实例报；删除的资源不报。</li></ul>',
      ans: () => `<p>思路：按资源类型分发到几个小函数，每个函数只回答“这一项违规吗”。规则写成数据（端口白名单、高危动作集合），方便以后加。下面的代码和验收用例已在本机用 Python 3 跑通。</p>${code('python', `
import json

OPEN = {"0.0.0.0/0", "::/0"}
WEB_PORTS = {80, 443}
DANGEROUS_IAM = {"*", "iam:*", "iam:PassRole", "iam:CreatePolicyVersion",
                 "iam:AttachUserPolicy", "iam:AttachRolePolicy", "sts:AssumeRole"}


def as_list(x):
    return x if isinstance(x, list) else ([] if x is None else [x])


def check_sg_rule(addr, r):
    cidrs = set(as_list(r.get("cidr_blocks"))) | set(as_list(r.get("ipv6_cidr_blocks")))
    if not cidrs & OPEN:
        return []
    lo, hi = r.get("from_port", 0), r.get("to_port", 65535)
    if r.get("protocol") in ("-1", "all"):
        lo, hi = 0, 65535
    ports = set(range(lo, hi + 1))
    if ports <= WEB_PORTS:
        return []  # 只开 80/443 给公网，交给人工确认是不是对外的负载均衡
    return [(addr, "HIGH", "安全组对公网开放了 %d-%d 端口" % (lo, hi))]


def check_policy(addr, doc):
    out = []
    for st in as_list(json.loads(doc).get("Statement")):
        if st.get("Effect") != "Allow":
            continue
        if "NotAction" in st or "NotResource" in st:
            out.append((addr, "HIGH", "Allow 搭配 NotAction / NotResource，实际权限很难看清"))
            continue
        acts = set(as_list(st.get("Action")))
        res = set(as_list(st.get("Resource")))
        bad = acts & DANGEROUS_IAM
        if "*" in res and (bad or any(a.endswith(":*") for a in acts)):
            out.append((addr, "HIGH", "对所有资源授予 %s" % ", ".join(sorted(acts))))
    return out


def check(plan):
    findings = []
    for rc in plan.get("resource_changes", []):
        actions = rc["change"]["actions"]
        if actions == ["delete"] or actions == ["no-op"]:
            continue
        a, t, after = rc["address"], rc["type"], rc["change"].get("after") or {}
        if t == "aws_security_group":
            for r in as_list(after.get("ingress")):
                findings += check_sg_rule(a, r)
        elif t == "aws_security_group_rule" and after.get("type") == "ingress":
            findings += check_sg_rule(a, after)
        elif t in ("aws_iam_policy", "aws_iam_role_policy", "aws_iam_user_policy"):
            findings += check_policy(a, after["policy"])
        elif t == "aws_instance":
            mo = as_list(after.get("metadata_options"))
            if not mo or mo[0].get("http_tokens") != "required":
                findings.append((a, "MEDIUM", "未强制 IMDSv2（metadata_options.http_tokens 不是 required）"))
        elif t == "aws_s3_bucket_public_access_block":
            flags = ["block_public_acls", "block_public_policy", "ignore_public_acls", "restrict_public_buckets"]
            off = [f for f in flags if not after.get(f)]
            if off:
                findings.append((a, "HIGH", "公开访问拦截未全开：" + ", ".join(off)))
    return findings
`)}<p>面试时主动说出这些取舍和上生产要补的部分：</p><ul><li>只开 80、443 也只是“不报”，不等于安全：生产上应再查这个安全组挂在哪，是不是对外的负载均衡。</li><li>plan 阶段有些值是“上线后才知道”（例如策略里引用了别的资源的 ARN），<code>after</code> 里可能缺字段；要读 <code>after_unknown</code>，缺值时按“需人工确认”处理，不能当成通过。</li><li>IAM 判断只是关键词匹配。完整的判断要考虑条件、权限边界和 SCP；生产上可以用 OPA / Conftest、Checkov 这类工具，自己写的规则补公司特有的要求（例如签名服务账号里禁止任何 <code>0.0.0.0/0</code>）。</li><li>例外要有登记：带理由和到期时间的豁免清单，而不是在代码里写死跳过。</li><li>规则本身要有测试：每加一条规则，至少一个该报的用例和一个不该报的用例，防止误报把研发拖垮。</li></ul>`,
      rubric: ['正确性：验收用例全部符合预期，删除和无变化的资源被跳过。', '能识别 <code>iam:PassRole</code> 加 <code>RunInstances</code> 的提权组合，以及 <code>NotAction</code> 的风险。', '处理了 IPv6、协议 -1、单条安全组规则资源这些容易漏的形态。', '规则写成数据，便于扩展；结果带地址和说明，研发拿到就能改。', '能说出 plan 中未知值、豁免清单、成熟工具和规则测试这些上生产要补的部分。'] },
  ],
  proj: {
    best: [
      ['策略即代码仓库：本页实操题扩展到 15 条规则，每条附该报和不该报的测试用例，接进 CI', '你能把基线做成合并前的护栏，并控制误报', ['m04-15', 'm02-12']],
      ['一次凭证收口的完整记录：盘点、分类替换、SCP 防回潮，附前后数字', '你能推动一件跨团队的事，而不只是出报告', ['m04-15']],
      ['一个小 K8s 集群的隔离演示：默认拒绝的网络策略、Restricted Pod 安全、签名服务只接受指定身份，附攻击演练记录', '你知道怎么让一个 Pod 失守不扩散到钱', ['m08-9', 'm08-10']],
    ],
    resume: '<ul><li>为 12 个 AWS 账号建立策略即代码护栏：用 Python 编写 18 条 Terraform plan 检查（公网端口、过宽 IAM、IMDSv2、公开存储桶等），每条附测试用例，接入 CI 后同类配置问题在合并前被拦下。</li><li>推动长期 Access Key 收口：盘点 230 把，CI 改用 OIDC、工作负载改用角色，三个月后降到 9 把登记过的例外，并用 SCP 禁止新建（数字以你自己的实测为准）。</li></ul>',
    avoid: [
      '只列 AWS、K8s、Terraform、CSPM 等工具名，不写你用它们拦下或收口了什么。',
      '写“负责云安全”，却说不出自己管的账号、集群规模和一次具体的加固前后对比。',
      '把在别人的云账号上做的未授权测试写进简历。',
      '泄露前雇主的账号结构、内部系统名或真实配置；要写就充分脱敏。',
    ]
  },
  mock: { scene: '技术二面 · 60 分钟 · 交易所云安全', turns: [
    ['面', '我们的签名服务跑在 EKS 上，和一部分业务共用一个集群。你第一周会看什么？'],
    ['差', '先装一个 CSPM 扫一下，看报了什么问题。', '扫描器不知道哪个工作负载最重要，第一周应该先弄清“谁能碰到签名服务”。'],
    ['好', '先画访问路径：哪些 Pod、哪些人、哪些 CI 角色能连到签名服务或改它的部署；再看网络策略是不是默认拒绝，签名服务的 Pod 是否在专用节点上，它的云身份是谁、能读哪些 Secret 和 KMS 密钥。', '从资金路径出发，问题问得准。'],
    ['面', '查下来，所有业务 Pod 都用节点的实例角色，这个角色能读 Secrets Manager 里所有密钥。'],
    ['好', '这意味着任何一个业务 Pod 被拿下，都能读到所有密钥，包括签名相关的配置。短期先把节点角色的 Secrets Manager 权限收到最小，强制 IMDSv2 且跳数为 1，让 Pod 拿不到节点凭证；中期给每个工作负载单独的身份（IRSA 或 Pod Identity），按服务授权具体的密钥；长期把签名服务迁到单独的账号和集群。', '分了短中长期，先做风险最大、代价最小的事。'],
    ['面', '研发说改跳数会导致某些老服务拿不到凭证，挂掉。'],
    ['差', '安全优先，挂就挂了，让他们自己改。', '会直接引发线上故障，安全团队也会失去配合。'],
    ['好', '先列出依赖节点角色的服务，优先给它们配上自己的身份，再分批改跳数；改之前在测试环境验证，改的时候准备回滚。对不能马上改的服务，先收窄节点角色的权限，降低风险。', '在安全和可用性之间给出可执行的顺序。'],
    ['面', '有人在 GitHub 上提醒我们，一个 CI 用的 Access Key 泄露了。'],
    ['好', '先禁用这把 Key，查同一用户下还有没有别的 Key；然后在所有区域的 CloudTrail 里拉出这把 Key 最近的全部调用，重点看新建身份、改策略、读密钥和开机器。如果它能碰到钱包相关的资源，马上通知事件指挥。处理完后把这条 CI 改成 OIDC，不再发长期 Key。', '止血、查影响、升级、根治的顺序完整。'],
    ['面', '最后，怎么保证没人能从自己电脑直接改线上的前端文件？'],
    ['好', '静态资源桶只允许 CI 的部署角色写入，人的账号没有写权限；CI 用 OIDC 拿短期凭证，绑定仓库和分支；再加一个持续比对：线上文件哈希和构建产物不一致就告警。Bybit 事件里前端脚本被改，就是这几道防线缺了。', '护栏和检测都有，还联系到了真实事件。'],
  ] },
  ask: [
    '云安全团队和 SRE、DevOps 的分工是怎样的？护栏由谁维护？——判断你是能改流水线，还是只能提建议。',
    '现在有多少云账号、多少集群？签名服务和业务在一个集群吗？——了解规模和隔离现状。',
    '长期 Access Key 还有多少？——一个数字就能看出身份治理的成熟度。',
    '这个岗位要不要参加安全轮值？一个月大概有几次夜间事件？——了解工作强度。',
    '最近一次云上安全事件是什么？复盘后改了什么？——看改进项是否落地。',
  ],
  red: [
    '面试作业要求你登录对方真实的生产云账号“看看问题”：权限和责任都不清楚。',
    '团队里只有你一个人负责所有云账号、K8s 和轮值：出事时责任会落到你身上。',
    '对方说不清签名服务部署在哪、谁有权限，或者说“这些都是运维的事”：说明你很难推动隔离。',
    '招聘方要求你运行一个“环境检测脚本”或安装来路不明的软件：这是针对加密从业者的常见攻击手法。',
  ],
  check: [
    '能说出 K8s 里 RBAC、Pod 安全、NetworkPolicy 各管什么，以及哪个能挡住 Pod 之间的连接。',
    '能读一段 IAM 策略，指出 <code>iam:PassRole</code> 这类提权组合。',
    '能讲清 IMDSv2 为什么能挡住普通 SSRF，以及 IAM 和网络上的另外两道防线。',
    '能按止血、查影响、升级、根治讲完 AK 泄露 3 小时的处置。',
    '能给出长期 Access Key 收口方案和衡量指标。',
    '能设计让业务 Pod 失守也碰不到签名服务的隔离方案。',
    '能讲清零常驻权限、JIT 和应急通道的设计。',
    '能设计 CI/CD 护栏，并联系 2025 年 Bybit 事件说明前端文件为什么要防篡改。',
    '能在 45 分钟内写完本页实操题并通过验收用例。',
  ],
  sources: [
    ['Bybit：Cloud Security Engineer', 'https://job-boards.eu.greenhouse.io/bybit/jobs/5019139101'],
    ['币安：Senior Infrastructure Security Engineer (DevSecOps) - APAC Remote', 'https://job-boards.eu.greenhouse.io/binance/jobs/5041041101'],
    ['Blockchain.com：Infrastructure Security Engineer', 'https://job-boards.greenhouse.io/blockchain/jobs/7792540'],
    ['AWS 文档：Use the Instance Metadata Service（IMDSv2 的会话令牌与跳数限制）', 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html'],
    ['Kubernetes 文档：Pod Security Standards', 'https://kubernetes.io/docs/concepts/security/pod-security-standards/'],
    ['Elastic Security Labs：Bit ByBit，复现 Bybit 事件中 Safe 开发者电脑与 AWS 会话令牌被盗用的攻击链', 'https://www.elastic.co/security-labs/bit-bybit'],
    ['GitHub 文档：Secret scanning', 'https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning'],
  ]
});
})();
