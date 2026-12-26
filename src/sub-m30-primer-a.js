/* 补全：M30.1–M30.4 工程化、系统边界、对账、测试（m15-8 … m15-11）。代码均在本地跑过。 */
(() => {
CUR = 'm15-8';
enrich('m15-8', {
 beginner: `<p><strong>依赖（dependency）</strong>：你的项目用到的、别人写的代码包。</p>
<p><strong>工具链（toolchain）</strong>：把源代码变成程序的一组工具，例如 Go 编译器、Node.js、Foundry 里的 forge。</p>
<p><strong>锁文件（lockfile）</strong>：一份清单，写明每个依赖的准确版本和校验值。npm 的锁文件叫 <code>package-lock.json</code>。</p>
<p><strong>容器镜像（container image）</strong>：把程序和它需要的系统文件打成一个包。换一台机器，包里的内容不变。</p>
<p><strong>持续集成（CI）</strong>：每次提交代码后，一台干净的机器自动构建并运行测试。</p>
<p><strong>摘要（digest）</strong>：由文件内容算出的一串字符。内容变了，摘要就变。</p>`,
 one: '把源代码、依赖、工具版本和构建命令全部写进仓库，让任何人在干净的机器上都得到同一个结果。',
 analogy: `<p>可复现构建像一张严格的烘焙配方。“适量面粉、中火烤熟”每次味道都不同。“某品牌面粉 200 克、180 度、25 分钟”才能让另一个厨房做出同样的蛋糕。锁文件是配料表，容器是同型号的烤箱，CI 是另一位照着配方试做的厨师。</p><p>类比的局限：蛋糕只能尝起来差不多。软件可以做到逐字节相同，用摘要就能验证。</p>`,
 art: art('一图看懂：固定四类输入，两台机器得到同一个摘要', 660, 330, [
  S.zone(10, 14, 212, 272, { t: '写进仓库的四类输入' }),
  S.box(26, 44, 180, 50, { k: 'info', icon: 'code', t: '源代码', s: '提交号' }),
  S.box(26, 104, 180, 50, { k: 'info', icon: 'file', t: '依赖', s: '锁文件' }),
  S.box(26, 164, 180, 50, { k: 'info', icon: 'gear', t: '工具链', s: '准确版本号' }),
  S.box(26, 224, 180, 50, { k: 'info', icon: 'server', t: '系统环境', s: '镜像摘要' }),
  S.box(262, 122, 134, 76, { k: 'key', t: '构建命令', s: '一条命令\n不靠手工步骤' }),
  S.arrow(224, 160, 260, 160),
  S.zone(438, 14, 212, 272, { t: '两台互不相干的机器' }),
  S.box(454, 44, 180, 56, { k: 'info', icon: 'person', t: '你的电脑', s: '70de70a5…' }),
  S.box(454, 118, 180, 56, { k: 'info', icon: 'cloud', t: 'CI 机器', s: '70de70a5…' }),
  S.arrow(398, 148, 452, 76), S.arrow(398, 166, 452, 146),
  S.arrow(544, 176, 544, 210),
  S.box(454, 212, 180, 56, { k: 'ok', icon: 'check', t: '摘要相同', s: '可以发布' }),
  S.text(330, 314, '少固定一类输入，摘要就可能不同（摘要为示例）', { size: 13.5, anchor: 'middle', mw: 620 })
 ], [['flow', '四类输入从左边进入同一条构建命令，两台机器各算一次摘要。'], ['key', '构建命令也要写进仓库。写在聊天记录里的步骤不算固定。'], ['fail', '摘要不同时，从左到右逐类比较，先查提交号，再查锁文件和工具版本。'], ['limit', '摘要相同只证明构建过程一致，不证明代码没有漏洞。']], '源代码、依赖、工具链和系统环境四类输入进入同一条构建命令，两台机器得到相同摘要后才发布', 'm15-8'),
 sections: `<h2>版本为什么会漂移</h2>
<p>很多配置写的是范围，不是准确版本。<code>package.json</code> 里的 <code>^2.1.0</code> 表示“2.1.0 或更高，但低于 3.0.0”。上游发布新版后，同一份配置会装出不同的代码。</p>
<p>按下面的顺序看一个示例。</p>
<ol><li>周一，你运行 <code>npm install</code>，当时最新的是 2.1.0。锁文件记下 2.1.0。</li><li>周三，上游发布 2.3.0，改了一个默认值。</li><li>周五，同事没有拿到锁文件，运行 <code>npm install</code>，装上 2.3.0。测试失败。</li><li>同事拿到锁文件，改用 <code>npm ci</code>。它安装 2.1.0，测试通过。</li></ol>
<p><code>npm ci</code> 只按锁文件安装。如果锁文件和 <code>package.json</code> 对不上，它会报错退出，不会悄悄改锁文件。${cite('npm 文档：npm ci', 'https://docs.npmjs.com/cli/v11/commands/npm-ci/')}所以 CI 里用 <code>npm ci</code>，升级依赖时才用 <code>npm install</code>。</p>
${compare('同一份代码，两种安装方式', [
 { name: '只写范围', tag: '会漂移', kind: 'risk', points: ['结果取决于安装那天的最新版', '出错后找不回当时的版本', '改动不出现在代码评审里'] },
 { name: '锁定准确版本', tag: '可重复', kind: 'ok', points: ['每次装出同一组文件', '升级是一次明确的提交', '校验值不符时安装失败'] }
], [['key', '锁文件必须提交到仓库。放进忽略列表就失去作用。'], ['fail', '锁定后不会自动得到安全修复，需要定期开升级提交。'], ['limit', '锁文件管不到编译器和操作系统，它们要另外固定。']])}
<h2>Node、Go、Foundry 各固定什么</h2>
${stackTbl(['技术栈', '写在哪里', 'CI 里怎么用', '常见的漏洞'], [
 ['Node.js / TypeScript', '<code>.nvmrc</code> 写 Node 版本，<code>package-lock.json</code> 锁依赖', '<code>npm ci</code>', '只提交 <code>package.json</code>，漏了锁文件'],
 ['Go', '<code>go.mod</code> 的 <code>go</code> 行写最低版本，<code>toolchain</code> 行写首选工具链，<code>go.sum</code> 存校验值', '<code>GOTOOLCHAIN=local go build</code>', '以为 <code>go 1.22</code> 就等于用 1.22 编译。它只是最低要求'],
 ['Foundry / Solidity', '<code>foundry.toml</code> 写 <code>solc_version</code>、<code>evm_version</code> 和优化参数', '安装指定版本的 forge', '只固定 solc，没有固定 forge-std 等库'],
 ['操作系统', '<code>Dockerfile</code> 的基础镜像写标签加摘要', '<code>docker build</code>', '使用 <code>latest</code>，标签内容随时会换']
])}
<p>Go 默认允许自动切换工具链：<code>go.mod</code> 要求更新的版本时，<code>go</code> 命令可以下载它。${cite('Go 文档：Go Toolchains', 'https://go.dev/doc/toolchain')}设置 <code>GOTOOLCHAIN=local</code> 后，它只用本机这一个。版本太旧就报错，不会偷偷下载。</p>
<p>用 git 仓库方式执行 <code>forge install</code> 时，依赖是 git 子模块，新版 forge 还会写一份 <code>foundry.lock</code>，记录标签和提交号。把这两者都提交。本仓库的示例用 <code>--no-git</code> 安装，没有子模块，所以在 <code>examples/Makefile</code> 里直接写死 <code>forge-std@v1.9.7</code>。</p>
${code('toml', `[profile.default]
solc_version = "0.8.24"      # 写死编译器，不让 forge 自动挑选
evm_version = "cancun"       # 目标链必须支持这一版指令
optimizer = true
optimizer_runs = 200         # 改这个数，字节码就会变`)}
<h2>动手比较：同一份 Go 代码构建两次</h2>
<p>下面的数字来自本仓库的 <code>m09-mini-cex</code>，在同一台机器的两个临时目录里构建（示例，你的摘要会随版本和系统不同）。</p>
${stackTbl(['步骤', '目录甲', '目录乙', '结论'], [
 ['1. 不加参数', '<code>8bb48433…</code>', '<code>a47b2ee3…</code>', '不同。源码目录的路径被写进了程序'],
 ['2. 加 <code>-trimpath</code>', '<code>70de70a5…</code>', '<code>70de70a5…</code>', '相同。路径信息已被去掉']
])}
<p>代码一个字没改，只是目录不同，摘要就变了。这就是“隐藏的输入”。常见的隐藏输入还有构建时间、随机数、文件遍历顺序和时区。</p>
<p>“可复现”的严格定义是：源代码、构建环境和构建指令都相同时，任何人都能得到逐字节相同的产物。${cite('Reproducible Builds：Definitions', 'https://reproducible-builds.org/docs/definition/')}这个脚本检查的就是这一点。</p>
${code('bash', `#!/usr/bin/env bash
# 保存为 repro.sh，在仓库根目录运行：同一提交、两个目录、各构建一次
set -euo pipefail
app=examples/m09-mini-cex
a=$(mktemp -d); b=$(mktemp -d)
trap 'rm -rf "$a" "$b"' EXIT
for d in "$a" "$b"; do
  git archive HEAD "$app" | tar -x -C "$d"      # 只取已提交的文件，漏提交会立刻暴露
  (cd "$d/$app" && CGO_ENABLED=0 GOTOOLCHAIN=local \\
    go build -trimpath -buildvcs=false -o "$d/app" .)
done
cmp "$a/app" "$b/app" && echo "PASS：逐字节相同"`)}
<p>合约也有隐藏输入。Solidity 编译器默认在字节码末尾附上元数据的哈希，而元数据里记录了每个源文件的哈希。${cite('Solidity 文档：Contract Metadata', 'https://docs.soliditylang.org/en/latest/metadata.html')}所以只改一行注释，部署用的字节码也会变。验证合约源码时，要用部署那一次的原始提交和编译参数。</p>
<h2>用容器和 CI 做第二台机器</h2>
<p>镜像标签可以被发布者改指向新内容，摘要不会。${cite('Docker 文档：Building best practices', 'https://docs.docker.com/build/building/best-practices/')}下面把两者都写上。代价是你不会自动得到安全更新，需要定期升级摘要。</p>
${code('dockerfile', `# 构建阶段：标签给人看，摘要给机器用
FROM golang:1.27.3-alpine@sha256:fa3d596898d9f126af7c01d14ee7597bab3f39cccf392ef36b69fe77cd681f18 AS build
WORKDIR /src
ENV CGO_ENABLED=0 GOTOOLCHAIN=local
COPY go.mod ./
# 有第三方依赖时改成 COPY go.mod go.sum ./，这一层可以缓存
RUN go mod download
COPY . .
RUN go test ./... && go build -trimpath -buildvcs=false -o /out/app .

# 运行阶段：只放程序，不带编译器，也不用 root
FROM gcr.io/distroless/static-debian12:nonroot@sha256:afa5c872c891853ca7fcf1f12c3edb23f7eeef36189728842dd51042ff57f7ab
COPY --from=build /out/app /app
ENTRYPOINT ["/app"]`)}
<p>CI 里引用的第三方动作也是依赖。GitHub 建议把它们钉在完整的提交号上，因为标签可以被移动。${cite('GitHub 文档：Secure use reference', 'https://docs.github.com/en/actions/reference/security/secure-use')}本仓库的 <code>examples.yml</code> 目前使用主版本标签，下面是更严格的写法。</p>
${code('yaml', `name: verify
on: [push, pull_request]
permissions:
  contents: read                 # 默认只读，需要写时再单独放开
jobs:
  verify:
    runs-on: ubuntu-24.04        # 不用 ubuntu-latest，它会随平台升级
    steps:
      # 钉完整提交号，注释里写人能读懂的版本
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with: { node-version: 22.12.0 }
      - uses: actions/setup-go@924ae3a1cded613372ab5595356fb5720e22ba16 # v6.5.0
        with: { go-version: 1.27.3, cache: false }
      - uses: foundry-rs/foundry-toolchain@dba66c27052e63476d886f22216e119ba7e615bf # v1.9.2
        with: { version: v1.5.1 }
      - run: make -C examples setup      # 内部用 npm ci 和固定标签的 forge-std
      - run: make -C examples check
      - run: git diff --exit-code        # 生成物忘了提交时，这里会失败`)}
${mm('一次提交怎样变成可以发布的产物', `
flowchart TB
  A["推送提交"] --> B["按锁文件安装"]
  B --> C{"锁文件一致？"}
  C -->|"否"| X["失败<br/>修复后重推"]
  C -->|"是"| D["构建并测试"]
  D --> E{"两次摘要相同？"}
  E -->|"否"| X
  E -->|"是"| F["保存产物和摘要"]
  F --> G["各环境部署<br/>同一个产物"]
`, [['flow', '产物只构建一次。测试环境和生产环境部署同一个摘要，不各自重新构建。'], ['fail', '“否”的分支都回到失败。不要在 CI 里加自动修锁文件的步骤，它会掩盖问题。'], ['key', '摘要要和提交号一起保存，事故时才能从线上程序找回源代码。'], ['risk', '私钥和令牌不属于构建输入。不要写进镜像，镜像的每一层都能被读出来。']])}
<h2>生产环境清单</h2>
${stackTbl(['检查项', '为什么', '怎么验证'], [
 ['锁文件已提交', '缺了它，每次安装的版本可能不同', '删掉 <code>node_modules</code>，运行 <code>npm ci</code> 和测试'],
 ['编译器和工具版本写成准确值', '小版本升级也可能改变输出', '在 CI 日志里打印 <code>go version</code>、<code>node -v</code>、<code>forge --version</code>，与仓库里的声明比较'],
 ['基础镜像带摘要', '标签内容会变', '搜索 <code>Dockerfile</code>，每个外部 <code>FROM</code> 都含 <code>@sha256:</code>'],
 ['生成物没有落后', 'ABI 过期会让前端解码出错', '重新生成后运行 <code>git diff --exit-code</code>'],
 ['固定测试不依赖外网', '外部服务抖动会让结果忽好忽坏', '断开网络，运行 <code>make -C examples offline</code>'],
 ['线上程序能追溯到提交', '事故时要知道跑的是哪份代码', '取线上产物的摘要，在发布记录里找到提交号'],
 ['有依赖升级流程', '锁定后不会自动修补漏洞', '查看最近一次升级提交，确认它附有测试结果']
])}
${tryit(`<ol><li>在仓库根目录保存上面的 <code>repro.sh</code>，运行 <code>bash repro.sh</code>。预期看到 <code>PASS：逐字节相同</code>。</li><li>删掉脚本里的 <code>-trimpath</code>，再运行一次。预期 <code>cmp</code> 报告两个文件不同，脚本以非零状态退出。</li><li>恢复参数。把一处改动留在工作区、不提交，再运行。观察结果没有包含这处改动，因为 <code>git archive</code> 只取已提交的内容。</li></ol>`)}`,
 mistakes: [
  ['“我电脑上能跑，说明代码没问题。”', '你的电脑可能装过没写进仓库的工具。只有干净环境通过，才说明依赖写全了。'],
  ['“用了 Docker 就可复现。”', 'Dockerfile 里写 <code>latest</code> 或不锁依赖，每次构建仍然可能不同。容器只固定你明确写下的部分。'],
  ['“<code>go.mod</code> 写 <code>go 1.22</code>，就会用 1.22 编译。”', '这一行是最低版本要求。本机工具链更新时，会直接用更新的那个。'],
  ['“锁定版本后就不用再管了。”', '锁定只让变化变得可控。仍要定期升级，并在升级提交里跑完整测试。'],
  ['“改注释不会影响合约字节码。”', '默认配置下，元数据哈希会变，部署字节码的末尾也会变。']
 ],
 recap: ['固定四类输入：源代码、依赖、工具链、系统环境。', '锁文件必须提交。CI 用 <code>npm ci</code>，不用会改锁文件的命令。', 'Go 的 <code>go</code> 行是最低版本。用 <code>GOTOOLCHAIN=local</code> 防止自动下载。', '合约要固定 solc、EVM 版本、优化参数和依赖库，四者都影响字节码。', '构建两次并比较摘要，能找出路径、时间这类隐藏输入。', '产物只构建一次，各环境部署同一个摘要。'],
 quiz: [
  { q: '测试只有连接个人钱包才能通过，首先改什么？', o: ['记录钱包余额，写进文档，余额变化后再更新断言', '让每个同事都导入同一个钱包，保证测试数据一致', '把链访问做成可替换的接口，并提供固定样本', '在 CI 里保存钱包私钥'], a: 2, why: '可重复的测试需要固定外部输入。记录余额不能阻止它变化。共享钱包和把私钥放进 CI 都会带来资产风险。' },
  { q: 'CI 里为什么用 npm ci，不用 npm install？', o: ['锁文件与 package.json 不一致时，它会报错，不会改锁文件', '它会自动安装每个依赖的最新版本，并把结果写回锁文件', '它不需要锁文件，直接按 package.json 的范围解析版本', '它会在安装时自动修复依赖里的已知漏洞'], a: 0, why: 'npm ci 严格按锁文件安装。它不找最新版，没有锁文件时直接失败，也不负责修复漏洞。' },
  { q: '两个目录构建同一份 Go 代码，摘要不同，加上 -trimpath 后相同。原因是什么？', o: ['编译器有随机错误', '两个目录的依赖版本不同', '代码里有数据竞争', '源码路径被写进了程序'], a: 3, why: '-trimpath 去掉的是文件路径。如果依赖版本不同，去掉路径后摘要仍会不同。数据竞争影响运行结果，不影响构建产物。' },
  { q: '基础镜像写成“标签@sha256:摘要”，要付出什么代价？', o: ['镜像会变大，因为要多保存一份摘要', '不会自动得到新的安全修复，需要主动升级', '每次构建必须联网两次，分别核对标签和摘要', '不能再使用多阶段构建'], a: 1, why: '摘要锁定了内容，上游更新标签后你仍用旧内容。它不影响镜像大小、联网次数和多阶段构建。' }
 ],
 terms: [
  ['可复现构建', 'Reproducible Build', '源代码、环境和指令相同时，任何人都能得到逐字节相同的产物。'],
  ['锁文件', 'Lockfile', '记录每个依赖准确版本和校验值的清单。'],
  ['工具链', 'Toolchain', '把源代码变成可运行产物的一组工具。'],
  ['镜像摘要', 'Image Digest', '由镜像内容算出的标识。内容不变，摘要就不变。'],
  ['持续集成', 'Continuous Integration, CI', '每次提交后，在干净环境里自动构建和测试。'],
  ['多阶段构建', 'Multi-stage Build', '在一个阶段编译，只把结果复制到另一个更小的运行镜像。'],
  ['合约元数据', 'Contract Metadata', '编译器生成的描述信息，默认把它的哈希附在字节码末尾。']
 ]
});

CUR = 'm15-9';
enrich('m15-9', {
 beginner: `<p><strong>模块（module）</strong>：一组只负责一件事的代码，例如“订单”或“账本”。别的代码只能通过它公开的函数使用它。</p>
<p><strong>单体（monolith）</strong>：所有模块编译成一个程序，一起部署。</p>
<p><strong>微服务（microservice）</strong>：把模块拆成多个独立程序，它们通过网络互相调用。</p>
<p><strong>事务（transaction）</strong>：数据库里的一组写入，要么全部成功，要么全部不生效。这里说的不是链上交易。</p>
<p><strong>幂等（idempotent）</strong>：同一个请求发一次和发很多次，最终效果相同。</p>
<p><strong>状态机（state machine）</strong>：一张规则表，写明现在是什么状态、发生什么事、可以变成什么状态。</p>`,
 one: '先在一个程序里把模块边界划清楚，等到有可测量的理由，再把某个模块拆成独立服务。',
 analogy: `<p>模块化单体像一间开放式厨房。切配、热炒、收银各有工位，递一张单子就能协作。拆成微服务，等于把收银搬到另一栋楼：两边互不打扰，但每张单子都要派人送，送信人还可能迟到或走丢。</p><p>类比的局限：厨房丢一张单子，客人会来催。程序之间丢了消息，没有人会主动提醒，必须靠重试和对账来发现。</p>`,
 art: art('一图看懂：先在一个进程里分好模块，只拆有硬理由的', 660, 350, [
  S.zone(10, 14, 440, 250, { t: '一个进程 · 模块化单体' }),
  S.box(26, 46, 120, 74, { k: 'info', t: '订单模块', s: '收请求\n管状态' }),
  S.box(170, 46, 120, 74, { k: 'key', t: '账本模块', s: '唯一能写\n分录的地方' }),
  S.box(314, 46, 120, 74, { k: 'info', t: '索引模块', s: '读链\n存事实' }),
  S.arrow(148, 83, 168, 83, { both: 1 }), S.arrow(292, 83, 312, 83, { both: 1 }),
  S.arrow(86, 122, 86, 180), S.arrow(230, 122, 230, 180), S.arrow(374, 122, 374, 180),
  S.box(26, 182, 120, 56, { k: 'tint', icon: 'db', t: '订单表' }),
  S.box(170, 182, 120, 56, { k: 'tint', icon: 'db', t: '账本表' }),
  S.box(314, 182, 120, 56, { k: 'tint', icon: 'db', t: '索引表' }),
  S.box(506, 46, 144, 74, { k: 'idle', dash: 1, icon: 'link', t: '链节点', s: '外部系统' }),
  S.arrow(436, 83, 504, 83, { both: 1 }),
  S.box(506, 174, 144, 74, { k: 'risk', icon: 'lock', t: '签名服务', s: '独立进程' }),
  S.arrow(452, 211, 504, 211),
  S.text(330, 296, '同一个数据库，各模块只写自己的表；要别人的数据，就调它的接口', { size: 13.5, anchor: 'middle', mw: 630 }),
  S.text(330, 324, '签名服务单独部署，因为私钥需要更小的攻击面', { size: 13.5, anchor: 'middle', mw: 630 })
 ], [['key', '只有账本模块能写分录。别的模块想记账，必须调用它。'], ['flow', '模块之间是函数调用，所以订单和分录可以放进同一个数据库事务。'], ['risk', '签名服务一开始就分开。它的理由是安全隔离，不是流量。'], ['fail', '如果订单模块直接修改账本表，边界就只剩名字，以后也拆不动。']], '订单、账本和索引三个模块在同一个进程里，各写各的表；链节点是外部系统，签名服务独立部署', 'm15-9'),
 sections: `<h2>模块化单体与微服务的取舍</h2>
<p>拆分服务会失去一样重要的东西：本地事务。在一个数据库里，“更新订单”和“写入分录”可以一起成功或一起失败。拆成两个服务、两个数据库后，中间任何一步都可能断开。</p>
<p>Martin Fowler 观察到，成功的微服务系统多数从单体演化而来。${cite('Martin Fowler：Monolith First', 'https://martinfowler.com/bliki/MonolithFirst.html')}业务刚开始时，你还不知道边界应该划在哪里。在单体里移动边界是改代码，在微服务里移动边界是改协议、搬数据和协调发布。</p>
${compare('同一条收款流程，两种部署', [
 { name: '模块化单体', tag: '默认选择', kind: 'ok', points: ['模块间是函数调用', '订单和分录同事务提交', '一次部署，一处日志', '某模块占满资源会拖累全部'] },
 { name: '独立服务', tag: '有理由才选', kind: 'warn', points: ['模块间是网络调用，会超时', '跨服务靠事件和重试达成一致', '可以单独扩容、单独发布', '需要版本兼容、链路追踪和对账'] }
], [['key', '两边都需要清楚的模块边界。拆分不会自动带来好设计。'], ['fail', '网络调用超时后，你不知道对方有没有执行。'], ['limit', '单体无法隔离权限。私钥这类资产要尽早分开。']])}
<h2>什么时候拆：先算，再试便宜的办法</h2>
<p>用一个示例走一遍。收款系统跑在一个进程里，数据库连接池上限是 20。平均占用的连接数 = 每秒请求数 × 每次占用秒数。</p>
<ol><li><strong>在线请求</strong>：每秒 200 次，每次占用 10 毫秒。200 × 0.01 = 2 个连接。</li><li><strong>索引回补</strong>：目标每秒写 400 条，每条占用 50 毫秒。400 × 0.05 = 20 个连接。</li><li><strong>合计</strong>：需要 22 个，池里只有 20 个。请求开始排队，用户感到变慢。</li><li><strong>第一招，分开连接池</strong>：在线 8 个，回补 12 个。在线不再受影响。回补上限是 12 ÷ 0.05 = 每秒 240 条。</li><li><strong>第二招，批量写入</strong>：每批 10 条，耗时 60 毫秒。回补上限变成 12 ÷ 0.06 × 10 = 每秒 2,000 条，超过目标。</li></ol>
<p>结论：这个问题不需要拆服务。如果第五步之后仍然不够，或者回补占满的是 CPU，再把索引模块改成独立进程。</p>
${mm('要不要把一个模块拆出去', `
flowchart TB
  A["某模块带来问题"] --> B{"需要隔离<br/>私钥或权限？"}
  B -->|"是"| S["拆成独立服务"]
  B -->|"否"| C{"测到资源争用？"}
  C -->|"否"| K["留在单体<br/>整理接口"]
  C -->|"是"| D["先限流、分池、批量"]
  D --> E{"仍不达标？"}
  E -->|"否"| K
  E -->|"是"| F["先拆成独立进程"]
`, [['key', '第一个问题是安全，不是性能。权限隔离是最硬的拆分理由。'], ['flow', '有性能问题时，先走便宜的办法，再考虑拆分。'], ['limit', '图里没有“代码太乱”。乱代码拆开后，会变成隔着网络的乱代码。'], ['fail', '没有测量数据就拆，拆完无法判断问题是否解决。']])}
<h2>幂等接口：让数据库裁决谁先到</h2>
<p>“进阶实践”一节给出了 201、200、409 三种响应。这里给出背后的表和语句。商户号加请求号是唯一键，请求摘要用来识别“同号不同内容”。Stripe 的接口也会比较参数，同一个幂等键配不同参数会报错。${cite('Stripe 文档：Idempotent requests', 'https://docs.stripe.com/api/idempotent_requests')}</p>
${code('sql', `CREATE TABLE orders (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  merchant_id  text   NOT NULL,
  request_key  text   NOT NULL,              -- 商户给的请求号
  request_hash text   NOT NULL,              -- 规范化内容的 SHA-256
  due_units    bigint NOT NULL CHECK (due_units > 0),   -- 最小单位
  state        text   NOT NULL DEFAULT 'created'
    CHECK (state IN ('created','observed','confirmed','settled','expired','review')),
  version      bigint NOT NULL DEFAULT 1,
  UNIQUE (merchant_id, request_key)          -- 并发时由它裁决谁先创建
);`)}
${code('sql', `-- 第 1 步：尝试创建。返回一行说明是新单，回 201
INSERT INTO orders (merchant_id, request_key, request_hash, due_units)
VALUES ('M', 'K', 'hash-100', 100)
ON CONFLICT (merchant_id, request_key) DO NOTHING
RETURNING id, state, version;

-- 第 2 步：上一步没有返回行时才执行。摘要相同回 200，不同回 409
SELECT id, state, version, request_hash = 'hash-100' AS same_request
FROM orders WHERE merchant_id = 'M' AND request_key = 'K';

-- 状态推进：同时核对旧状态和旧版本。影响 0 行就重读，不强行覆盖
UPDATE orders SET state = 'observed', version = version + 1
WHERE id = 1 AND state = 'created' AND version = 1;`)}
<p>不要先查询、再插入。两个请求可能同时查到“没有”，然后都去插入。让唯一约束做决定，应用只处理结果。</p>
<h2>状态机：把合法变化写成一张表</h2>
<p>如果状态判断散落在各处的 <code>if</code> 里，很容易漏掉一种情况。把规则集中到一张表，漏掉的情况会被默认拒绝。下面的程序只用 Go 标准库，可以直接运行。</p>
${code('go', `package main

import (
	"errors"
	"fmt"
)

type State string
type Event string

var ErrIllegal = errors.New("illegal transition")

// 全部合法转移写在一张表里。表里没有的一律拒绝。
// paid_full 表示观察到的金额已达到应收。
var next = map[State]map[Event]State{
	"created":   {"paid_full": "observed", "timeout": "expired"},
	"observed":  {"finalized": "confirmed", "reorged": "created"},
	"confirmed": {"posted": "settled", "mismatch": "review", "reorged": "created"},
	"settled":   {"reorged": "review"},   // 已入账：不自动退回，转人工复核
	"expired":   {"paid_full": "review"}, // 迟到付款：保留证据，按政策处理
}

type Order struct {
	State   State
	Version int64
}

// Apply 是纯函数：不读库、不发请求，所以容易测全。
func Apply(o Order, e Event) (Order, error) {
	to, ok := next[o.State][e]
	if !ok {
		return o, fmt.Errorf("%w: %s + %s", ErrIllegal, o.State, e)
	}
	return Order{State: to, Version: o.Version + 1}, nil
}

func main() {
	o := Order{State: "created", Version: 1}
	for _, e := range []Event{"paid_full", "finalized", "posted", "paid_full", "reorged"} {
		n, err := Apply(o, e)
		fmt.Println(o.State, "+", e, "→", n.State, n.Version, err)
		o = n
	}
}`)}
<p>输出的第四行会拒绝 <code>settled + paid_full</code>。拒绝状态变化不等于丢掉事件。这可能是客户重复付款，要保存事实并建立复核单。第五行把已入账的订单转为 <code>review</code>，不自动退回，处理办法见 <a href="#m15-10">M30.3 链上链下一致性与对账</a>。</p>
<h2>用 ADR 记下为什么</h2>
<p>架构决策记录（ADR）是一份短文档，一份只写一个决定。Michael Nygard 在 2011 年提出的格式包含标题、背景、决定、状态和后果。${cite('Michael Nygard：Documenting Architecture Decisions', 'https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions')}把它放在代码仓库里，和代码一起评审。下面的模板多加了一栏“重新评估的条件”。</p>
${code('markdown', `# ADR-007 索引模块留在单体内（示例）

状态：已接受（取代 ADR-003）

## 背景
回补历史区块时，在线接口变慢。连接池上限 20，回补单独就要 20。
订单和分录目前在同一个事务里提交。

## 决定
我们把索引模块留在同一个进程，给它独立的 12 个连接，并改成批量写入。

## 考虑过的其他方案
- 拆成独立服务：能隔离资源，但要新增事件协议、部署和监控。
- 只增大连接池：数据库会更忙，没有隔离在线请求。

## 后果
- 好处：在线请求不再与回补争连接；事务边界不变。
- 代价：索引模块的 CPU 峰值仍会影响在线请求。

## 重新评估的条件
- 批量写入后，回补速度连续低于链上新增速度。
- 或者索引模块需要不同的发布节奏。`)}
<p>决定被推翻时，不要改旧文件。新写一份，并把旧的标为“已被取代”。这样后来的人能看到当时的理由。</p>
<h2>生产环境清单</h2>
${stackTbl(['检查项', '为什么', '怎么验证'], [
 ['每张表只有一个写入模块', '多处写入会让规则不一致', '搜索代码里的 <code>INSERT</code> 和 <code>UPDATE</code>，核对所属模块'],
 ['创建接口有唯一约束', '应用层的先查后写挡不住并发', '同时发两次相同请求，断言只有一行'],
 ['同键不同内容返回冲突', '否则旧单会被改掉，或错误被掩盖', '只改金额再发一次，断言返回 409 且旧单不变'],
 ['状态更新带旧版本条件', '迟到的消息会覆盖新状态', '用旧版本号更新，断言影响 0 行'],
 ['外部调用不在数据库事务里', '远端变慢时会一直占着连接和锁', '让远端延迟 10 秒，观察在线请求是否受影响'],
 ['签名服务只接受结构化请求', '减少它被诱导签错内容的机会', '发送缺少批准记录的请求，断言被拒绝，见 <a href="#m15-14">M30.7 权限边界与资产保护</a>'],
 ['重要决定有 ADR', '避免反复争论，也避免盲目推翻', '抽一个模块边界，看能否找到对应记录']
])}
${tryit(`<ol><li>保存上面的 Go 程序为 <code>main.go</code>，运行 <code>go run main.go</code>。预期共五行，第四行出现 <code>illegal transition</code>。</li><li>从表里删掉 <code>settled</code> 那一行，再运行。预期第五行也被拒绝。</li><li>给你自己的项目画一张同样的表。对每个“状态 × 事件”的空格，写下一句：拒绝、忽略，还是转人工。</li></ol>`)}`,
 mistakes: [
  ['“微服务更先进，应该一开始就用。”', '拆分用复杂度换独立性。没有独立扩容、发布或权限隔离的需要，就只得到了复杂度。'],
  ['“单体就是一团乱代码。”', '单体说的是部署方式。模块边界清楚的单体，比边界混乱的微服务更容易修改。'],
  ['“先查一下有没有，再插入，就能防重复。”', '两个请求可以同时查到没有。要靠数据库唯一约束。'],
  ['“幂等就是永远返回成功。”', '同键不同内容必须报冲突。返回成功会让调用方误以为新内容已生效。'],
  ['“ADR 要写得很完整才有用。”', '一两页就够。关键是写清背景、决定和代价。']
 ],
 recap: ['默认从模块化单体开始。每张表只由一个模块写入。', '拆分的硬理由是权限隔离、独立扩容和独立发布。', '拆分前先测量，再试分池、限流和批量。', '幂等靠唯一约束加请求摘要。同键不同内容返回冲突。', '状态变化集中写在一张表里，更新时核对旧版本。', 'ADR 记录背景、决定和后果。推翻时新写一份。'],
 quiz: [
  { q: '通知服务不可用时，哪个说法成立？', o: ['订单从未存在', '分录必须回滚', '分录已提交，通知等待重试', '数据库事务会一直等到通知恢复'], a: 2, why: '远端通知和本地账本属于不同的提交边界。订单和分录已经落库，不因通知失败而消失，也不应回滚。让事务等待远端会耗尽连接。' },
  { q: '回补每条占用连接 50 毫秒，分到 12 个连接。不做批量时，每秒最多写多少条？', o: ['240 条', '600 条', '24 条', '2,400 条'], a: 0, why: '12 ÷ 0.05 = 240。600 是把 12 直接乘以 50。24 和 2,400 都是毫秒换算成秒时算错了位数。' },
  { q: '下面哪个是最充分的拆分理由？', o: ['单体的代码行数很多，新人看不过来', '同行都在用微服务，招聘时更有吸引力', '想试一门新语言', '签名私钥需要独立的权限和攻击面'], a: 3, why: '权限隔离在同一个进程里做不到。代码多可以整理模块。同行的选择和新语言都没有说明你要解决什么问题。' },
  { q: '更新语句带有“version = 3”条件，影响了 0 行。下一步做什么？', o: ['去掉条件再执行一次，保证更新写入', '重新读取当前状态，再决定', '当作成功返回，因为语句没有报错', '删除该订单后重建'], a: 1, why: '0 行说明别人已经改过，要基于新状态重新判断。去掉条件会覆盖别人的结果。当作成功会隐瞒没有写入的事实。删除重建会丢失历史。' }
 ],
 terms: [
  ['模块化单体', 'Modular Monolith', '一起部署、但内部模块边界清楚的单个程序。'],
  ['系统边界', 'System Boundary', '划分谁负责什么、谁能写什么数据的界线。'],
  ['幂等键', 'Idempotency Key', '调用方提供的标识，用来识别同一个请求的重试。'],
  ['乐观锁', 'Optimistic Locking', '更新时核对旧版本号，版本不符就不写入。'],
  ['状态机', 'State Machine', '用状态、事件和转移规则描述对象怎样变化。'],
  ['架构决策记录', 'Architecture Decision Record, ADR', '记录一个架构决定的背景、内容和后果的短文档。']
 ]
});

CUR = 'm15-10';
enrich('m15-10', {
 beginner: `<p><strong>链上 / 链下</strong>：链上指写进区块链的记录。链下指你自己数据库里的记录。</p>
<p><strong>重组（reorg）</strong>：链的最新几个区块被另一组区块替换。被替换的区块里的收款可能消失。</p>
<p><strong>分录（journal entry）</strong>：账本里的一行，写明哪个账户增加或减少多少。一组分录的合计必须为零。</p>
<p><strong>对账（reconciliation）</strong>：把两份独立的记录逐笔比较，找出不一致的地方。</p>
<p><strong>消息投递</strong>：一个程序把“发生了什么”告诉另一个程序。网络会断，所以同一条消息可能送到两次。</p>`,
 one: '本地数据库用一个事务保证“记账和待发消息”同时成立，跨系统的部分靠重试、去重和对账来补齐。',
 analogy: `<p>出站表像公司前台的“待寄登记簿”。你办完一件事，就在同一页上写下“要寄一封信”。快递员按登记簿寄信，寄到才划掉。如果回执丢了，快递员会再寄一次。收信人看信封编号，发现已经收过，就不重复办理。对账像月底把登记簿、银行流水和对方的回函摆在一起逐行核对。</p><p>类比的局限：寄出的信不会自己消失。链上的最新区块却可能被替换，所以还要处理“事实被撤回”的情况。</p>`,
 art: art('一图看懂：同一笔收款有三本账，消息从出站表发出', 660, 340, [
  S.box(10, 24, 190, 72, { k: 'info', icon: 'block', t: '链上事实', s: '收到 100' }),
  S.box(235, 24, 190, 72, { k: 'info', icon: 'doc', t: '内部账本', s: '应付 98 + 费用 2' }),
  S.box(460, 24, 190, 72, { k: 'info', icon: 'bank', t: '出款记录', s: '付出 98' }),
  S.line(105, 98, 170, 122), S.line(320, 98, 270, 122),
  S.line(345, 98, 390, 122), S.line(555, 98, 490, 122),
  S.pill(120, 122, 200, 30, '核对一：100 = 98 + 2', { k: 'ok' }),
  S.pill(345, 122, 200, 30, '核对二：98 = 98', { k: 'ok' }),
  S.zone(10, 176, 380, 108, { t: '账本数据库 · 同一个事务' }),
  S.box(26, 208, 150, 58, { k: 'info', icon: 'scale', t: '分录', s: '合计为零' }),
  S.box(212, 208, 162, 58, { k: 'key', icon: 'mail', t: 'outbox', s: '待发消息' }),
  S.line(178, 237, 210, 237),
  S.arrow(376, 237, 484, 237, { label: '可能重复' }),
  S.box(486, 208, 164, 58, { k: 'ok', icon: 'check', t: 'inbox', s: '按事件号去重' }),
  S.text(330, 316, '三本账逐笔相等，消息重复也只生效一次（示例金额）', { size: 13.5, anchor: 'middle', mw: 620 })
 ], [['key', '分录和 outbox 在同一个虚线框里，表示它们同时提交或同时回滚。'], ['flow', '上半部分是事后核对，下半部分是实时投递。两者都需要。'], ['fail', '从 outbox 到 inbox 的箭头可能走两次，所以接收方必须去重。'], ['limit', '对账只能发现差异，不能自动判断哪一方正确。']], '链上事实、内部账本和出款记录两两核对；账本数据库在同一事务里写分录和出站消息，接收方按事件号去重', 'm15-10'),
 sections: `<h2>两次写入之间总有缝隙</h2>
<p>程序要做两件事：写数据库，发消息。它们不在同一个事务里，所以无论先做哪件，中间都可能断电。</p>
${stackTbl(['做法', '断在中间时', '后果'], [
 ['先写库，再发消息', '库已写，消息没发', '商户永远收不到通知'],
 ['先发消息，再写库', '消息已发，库没写', '商户发了货，账上却没有这笔钱'],
 ['在事务里发消息', '消息已发，事务回滚', '与上一行相同，还会长时间占用连接']
])}
<p>事务性出站表（transactional outbox）去掉了这条缝。业务数据和“要发的消息”写进同一个数据库、同一个事务。另一个后台任务再把消息发出去。</p>
<p>这个模式有一个明确的代价：后台任务可能在发送成功后、标记完成前崩溃，于是同一条消息会再发一次。所以消费者必须幂等。${cite('microservices.io：Transactional outbox', 'https://microservices.io/patterns/data/transactional-outbox.html')}收件表（inbox）就是用来做这件事的。</p>
<h2>出站表、收件表和投递程序</h2>
<p>下面的 DDL 适用于 PostgreSQL。部分索引只包含未送达的行，历史数据再多，扫描也不会变慢。</p>
${code('sql', `CREATE TABLE outbox (
  event_id     text PRIMARY KEY,             -- 例：settle:A:v1，重投时不变
  topic        text NOT NULL,
  payload      jsonb NOT NULL,
  attempts     int  NOT NULL DEFAULT 0,
  next_try_at  timestamptz NOT NULL DEFAULT now(),
  sent_at      timestamptz                   -- NULL 表示还没确认送达
);
CREATE INDEX outbox_due ON outbox (next_try_at) WHERE sent_at IS NULL;

CREATE TABLE inbox (
  consumer     text NOT NULL,                -- 同一事件可以有多个消费者
  event_id     text NOT NULL,
  payload_hash text NOT NULL,                -- 同号不同内容要报警
  received_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (consumer, event_id)
);`)}
<p>投递程序用 <code>FOR UPDATE SKIP LOCKED</code> 认领任务。它跳过已被别的进程锁住的行，多个投递进程可以同时工作。PostgreSQL 文档说明，它读到的数据可能不一致，只适合这类队列表。${cite('PostgreSQL 文档：SELECT', 'https://www.postgresql.org/docs/current/sql-select.html')}</p>
${code('go', `package relay

import (
	"context"
	"database/sql"
)

// Send 把事件发给下游，必须带上 eventID，让对方去重。
type Send func(ctx context.Context, eventID string, payload []byte) error

// RelayOne 处理一条到期事件。返回 false 表示暂时没有可发的事件。
func RelayOne(ctx context.Context, db *sql.DB, send Send) (bool, error) {
	// 第 1 步：短事务里认领。把下次重试时间推后，相当于租约，别的进程不会同时拿到它。
	var id string
	var payload []byte
	err := db.QueryRowContext(ctx, \`
		UPDATE outbox SET attempts = attempts + 1,
		       next_try_at = now() + interval '5 seconds' * power(2, least(attempts, 6))
		WHERE event_id = (
		  SELECT event_id FROM outbox
		  WHERE sent_at IS NULL AND next_try_at <= now()
		  ORDER BY next_try_at LIMIT 1
		  FOR UPDATE SKIP LOCKED)
		RETURNING event_id, payload\`).Scan(&id, &payload)
	if err == sql.ErrNoRows {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	// 第 2 步：事务外发送。超时必须短于上面的租约（最短 5 秒）。
	if err := send(ctx, id, payload); err != nil {
		return true, err // 不标记送达，到期后自动重试
	}
	// 第 3 步：标记送达。如果进程死在这一步之前，事件会再发一次。
	_, err = db.ExecContext(ctx, \`UPDATE outbox SET sent_at = now() WHERE event_id = $1\`, id)
	return true, err
}`)}
<p>消费者在自己的事务里做两件事：插入收件记录，执行业务效果。插入成功才执行。如果事件号已存在，比较内容摘要：相同就返回原结果，不同就报警。</p>
${mm('一条通知从记账到生效', `
flowchart TB
  A["同事务写入<br/>分录和 outbox"] --> B["投递程序认领"]
  B --> C["发送，带事件号"]
  C --> D{"收到应答？"}
  D -->|"否"| B
  D -->|"是"| E["标记已送达"]
  C --> F{"inbox 已有此号？"}
  F -->|"否"| G["同事务写入<br/>inbox 和业务效果"]
  F -->|"是"| H["返回原结果"]
`, [['flow', '“收到应答”由发送方判断，“inbox 已有此号”由接收方判断。两边各用自己的事务。'], ['fail', '“否”的重试不能无限次。超过上限要转人工，并保留事件。'], ['key', '重试时事件号不变。换一个新号，接收方就认不出重复。'], ['limit', '它做不到消息只送一次。它做到的是业务效果只发生一次。']])}
<h2>三方对账：总额相等也可能全错</h2>
<p>三份数据是链上收款、内部账本和出款记录。对账前先对齐四项口径：网络、币种、截止高度、单位。口径不同，差异就没有意义。</p>
<p>下面的示例可以直接在 PostgreSQL 里运行，不需要建表。</p>
${code('sql', `-- 示例数据：三方各导出一份，截止高度相同，单位为最小单位
WITH chain(order_id, gross) AS (VALUES ('A',100),('B',50),('C',70)),
ledger(order_id, gross, fee, payable) AS (VALUES ('A',100,2,98),('B',55,2,53),('C',65,2,63)),
payout(order_id, paid) AS (VALUES ('A',98),('B',53),('D',63))
SELECT order_id, c.gross AS chain, l.gross AS ledger, l.payable, p.paid,
  CASE
    WHEN c.gross IS NULL AND l.gross IS NULL THEN '只有出款'
    WHEN l.gross IS NULL                     THEN '漏记账'
    WHEN c.gross IS NULL                     THEN '无链上依据'
    WHEN c.gross <> l.gross                  THEN '入账金额不符'
    WHEN p.paid IS NULL                      THEN '待出款'
    WHEN p.paid <> l.payable                 THEN '出款金额不符'
    ELSE '一致'
  END AS result
FROM chain c
FULL JOIN ledger l USING (order_id)
FULL JOIN payout p USING (order_id)
ORDER BY order_id;`)}
${stackTbl(['订单', '链上', '账本', '应付', '出款', '结果'], [
 ['A', '100', '100', '98', '98', '一致'],
 ['B', '50', '55', '53', '53', '入账金额不符，多记 5'],
 ['C', '70', '65', '63', '空', '入账金额不符，少记 5，且未出款'],
 ['D', '空', '空', '空', '63', '只有出款'],
 ['<strong>合计</strong>', '220', '220', '214', '214', '<strong>总额全部相等</strong>']
])}
<p>逐步核算：链上 100 + 50 + 70 = 220，账本 100 + 55 + 65 = 220。应付 98 + 53 + 63 = 214，出款 98 + 53 + 63 = 214。如果只比总额，这份报告会显示正常。逐单比较后，四单里有三单出错。D 很可能是 C 的款付到了错误的订单号，但这只是线索，要查出款指令才能确认。</p>
<p>这里必须用 <code>FULL JOIN</code>。用 <code>LEFT JOIN</code> 从账本出发，D 这一行会直接消失，而它恰好是最危险的一类。</p>
<p>有些差异会自己消失，例如出款还在路上。给每类差异设一个等待期限。期限内标为“未达项”，超过期限再升级处理。</p>
<h2>重组之后怎么处理</h2>
<p>先降低发生的机会。以太坊节点支持 <code>safe</code> 和 <code>finalized</code> 区块标签，可以只对已最终确定的区块入账。${cite('ethereum.org：JSON-RPC API', 'https://ethereum.org/developers/docs/apis/json-rpc/')}其他链的规则不同，要逐链配置。然后按“钱走到哪一步”决定动作。</p>
${steps2('重组发生时，按订单所处阶段处理', [
 { t: '只观察到，还没入账', d: '从共同祖先重新计算。页面退回“待确认”。账本没有变化。' },
 { t: '已入账，还没出款', d: '立即冻结出款，建立差异单。查清后，经审批追加冲正分录。', kind: 'warn' },
 { t: '已出款', d: '钱已离开。暂停同类出款，计算缺口，按合同向商户追回或由准备金承担。', kind: 'risk' },
 { t: '新分支又出现同一笔付款', d: '它的区块哈希不同，是一条新证据。按新版本重新入账，不改旧记录。', kind: 'ok' }
], [['key', '阶段越靠后，能自动处理的越少。这就是要等待确认的原因。'], ['fail', '节点落后或漏数据也会产生类似的差额。先用第二个来源核实，再动账。'], ['risk', '第三步的缺口是真实损失，不能用改余额的方式隐藏。']])}
<p>以第二步为例。订单 A 已按 100 入账，之后重组使链上只剩 60。不要把 100 改成 60。先整组冲正，等有效金额重新满足 100，再用新的编号入账。</p>
${code('sql', `CREATE TABLE journal (
  entry_id text NOT NULL,                    -- 一组分录共用一个编号
  account  text NOT NULL,
  amount   bigint NOT NULL,                  -- 借方为正，贷方为负
  reverses text,                             -- 冲正时填原编号
  PRIMARY KEY (entry_id, account)
);
INSERT INTO journal VALUES
  ('settle:A:v1','asset',100,NULL),
  ('settle:A:v1','payable',-98,NULL),
  ('settle:A:v1','fee',-2,NULL);

-- 审批通过后执行。重复执行不会冲两次，原分录一行不改
INSERT INTO journal (entry_id, account, amount, reverses)
SELECT 'reverse:' || entry_id, account, -amount, entry_id
FROM journal WHERE entry_id = 'settle:A:v1'
ON CONFLICT (entry_id, account) DO NOTHING;

SELECT account, sum(amount) FROM journal GROUP BY account ORDER BY account;`)}
<p>查询结果中三个账户都是 0，而六行分录全部保留。审计人员能看到先记了什么、为什么冲掉。</p>
<p>再看第三步的数字。如果 98 已经付给商户，链上只收到 60，平台垫付了 98 − 60 = 38。这 38 要记成对商户的应收款或损失，由谁承担取决于合同。</p>
<h2>生产环境清单</h2>
${stackTbl(['检查项', '为什么', '怎么验证'], [
 ['分录和 outbox 同事务', '否则会出现有账无通知', '让 outbox 写入失败，断言分录也不存在'],
 ['事件号由业务决定', '随机号会让重试变成新事件', '重启投递程序，断言重发的事件号相同'],
 ['租约长于发送超时', '租约先到期会让两个进程同时发送', '把下游延迟调到接近超时，统计发送次数'],
 ['监控最老未送达事件的年龄', '只看条数，会漏掉一条卡住很久的事件', '插入一条旧事件，确认触发告警'],
 ['对账用全外连接并逐键比较', '总额会互相抵消', '注入一笔 +5 和一笔 −5，断言报告两处差异'],
 ['对账程序不复用入账代码', '同一个错误会让两边一起错', '检查它是否直接读取链上回执和渠道文件'],
 ['已入账记录只能追加', '改历史会丢失证据', '用应用账号执行 <code>UPDATE journal</code>，断言权限不足'],
 ['每类差异有负责人和期限', '无人处理的报告没有用', '抽查超期差异，确认有处理记录']
])}
${tryit(`<ol><li>准备一个空的 PostgreSQL 测试库，把对账 SQL 粘进去运行。预期得到四行，只有 A 的结果是“一致”。</li><li>把第一个 <code>FULL JOIN</code> 和第二个都改成 <code>LEFT JOIN</code>。预期 D 消失。写下这个错误会漏掉什么风险。</li><li>运行冲正 SQL，再把其中的冲正语句单独执行一次。预期显示插入 0 行，三个账户仍为 0。</li></ol>`)}`,
 mistakes: [
  ['“消息队列保证只送一次，所以不用去重。”', '应答可能丢失，发送方只能重发。消费者必须按事件号去重。'],
  ['“用交易哈希做唯一键就够了。”', '一笔交易可以有多条转账日志。收款事件至少要用网络、区块哈希和日志序号区分。'],
  ['“总额对上了，账就没问题。”', '一笔多记、一笔少记会互相抵消。要逐单比较。'],
  ['“重组后把余额改回来就好。”', '直接改余额会破坏审计记录。已入账的要追加冲正分录。'],
  ['“发现差异后，以链上为准自动改账。”', '差异也可能来自节点落后或解析错误。先核实来源，再按审批流程调整。']
 ],
 recap: ['写库和发消息之间有缝隙。outbox 把两者放进同一个事务。', 'outbox 会重复投递，inbox 让业务效果只发生一次。', '重试时事件号保持不变，同号不同内容要报警。', '三方对账先对齐口径，再用全外连接逐单比较。', '重组的处理取决于阶段：未入账就重算，已入账就冲正，已出款就追偿。', '账本只追加，不修改历史。'],
 quiz: [
  { q: '商户收到两条事件号相同、内容相同的通知，该怎么处理？', o: ['增加两次余额', '按事件号查到原结果并返回', '拒绝，并关闭该订单', '等待第三条通知再决定'], a: 1, why: '投递可能重复，业务效果只应发生一次。增加两次会多记账。内容相同不是异常，不需要关闭订单。再等一条没有依据。' },
  { q: '投递程序发送成功，但在标记送达前崩溃。重启后会怎样？', o: ['消息丢失', '分录被回滚', '数据库自动知道已送达', '同一事件再发一次'], a: 3, why: 'sent_at 仍为空，到期后会再次认领。消息没有丢。分录早已提交，不受影响。数据库无法知道远端发生了什么。' },
  { q: '示例里链上和账本合计都是 220，为什么仍有问题？', o: ['B 多记 5，C 少记 5，互相抵消', 'B 和 C 用了不同的货币单位，合计没有意义', '手续费没有计算，账本应比链上少', '区块还没有确认'], a: 0, why: '逐单比较才能看到 B 和 C 的差异。示例里单位、手续费和截止高度都已对齐，它们不是原因。' },
  { q: '订单已入账、未出款，核实后确认重组使收款减少。正确的做法是？', o: ['直接修改原分录的金额，让账本与链上一致', '删除原分录，等重新收款后再记一次', '冻结出款，经审批后追加冲正分录', '不处理，等下次重组把收款恢复'], a: 2, why: '冲正保留了完整历史，冻结能防止钱继续流出。修改和删除都会丢失审计证据。等待会让账实不符持续存在。' }
 ],
 terms: [
  ['事务性出站表', 'Transactional Outbox', '与业务数据同事务写入的待发消息表。'],
  ['收件表', 'Inbox', '消费者记录已处理事件号的表，用来去重。'],
  ['至少一次投递', 'At-least-once Delivery', '消息会送达，但可能送多次。'],
  ['三方对账', 'Three-way Reconciliation', '逐笔比较三份独立记录，例如链上收款、内部账本和出款记录。'],
  ['未达项', 'Item in Transit', '一方已记录、另一方因时间差还没记录的项目。'],
  ['冲正', 'Reversal', '追加一组方向相反的分录，抵消之前的入账。'],
  ['租约', 'Lease', '限时占用一个任务的权利。到期未完成，别人可以接手。']
 ]
});

CUR = 'm15-11';
enrich('m15-11', {
 beginner: `<p><strong>断言（assertion）</strong>：测试里的一句检查，例如“费用必须等于 2”。不成立，测试就失败。</p>
<p><strong>单元测试（unit test）</strong>：只测一个函数，不连数据库，也不连网络。</p>
<p><strong>集成测试（integration test）</strong>：把几个真实部件接在一起测，例如程序加数据库。</p>
<p><strong>模糊测试（fuzzing）</strong>：让工具自动生成大量输入，寻找让程序出错的那一个。</p>
<p><strong>不变量（invariant）</strong>：无论怎么操作都必须成立的规则，例如“合约里的钱不少于欠用户的钱”。</p>
<p><strong>分叉测试（fork test）</strong>：在本地复制某个区块高度的主网状态，对着真实合约做试验，不花真钱。</p>`,
 one: '用大量快速的小测试守住计算，用随机测试守住规则，用少量真实环境测试守住连接处，再主动制造故障检查恢复。',
 analogy: `<p>测试像检查一架飞机。先逐个检查螺丝，这是单元测试。再让机翼承受各种随机的风，看它是否始终不断，这是模糊和不变量测试。然后在真实机场的模拟环境里试飞，这是分叉测试。最后故意关掉一台引擎，看机组能否安全降落，这是故障注入。</p><p>类比的局限：飞机不会被人蓄意寻找弱点。合约上线后会遇到主动的攻击者，所以测试通过之后仍需要审计和监控。</p>`,
 art: art('一图看懂：测试金字塔，底层多而快，顶层少而真', 660, 336, [
  S.box(150, 16, 200, 58, { k: 'warn', icon: 'bolt', t: '故障注入', s: '断网、崩溃、重放' }),
  S.box(100, 86, 300, 58, { k: 'info', icon: 'link', t: '集成与分叉测试', s: '真实数据库、真实合约状态' }),
  S.box(50, 156, 400, 58, { k: 'key', icon: 'chart', t: '模糊与不变量测试', s: '随机输入和随机操作顺序，检查规则' }),
  S.box(10, 226, 480, 58, { k: 'ok', icon: 'check', t: '单元测试', s: '手算的固定样本，覆盖边界两侧' }),
  S.text(585, 42, '慢、贵、少', { size: 13.5, b: 1, anchor: 'middle' }),
  S.arrow(585, 250, 585, 56, { label: '越来越接近真实' }),
  S.text(585, 274, '快、便宜、多', { size: 13.5, b: 1, anchor: 'middle' }),
  S.text(330, 318, '能在下层发现的错误，不要留给上层', { size: 13.5, anchor: 'middle', mw: 620 })
 ], [['key', '中间的强调层最适合合约和账务。它检查的是规则，不是某个固定答案。'], ['flow', '每次提交先跑底部两层，再跑集成。故障演练可以定时运行。'], ['fail', '如果大部分测试都在顶部，一次失败很难定位原因。'], ['limit', '四层全部通过，也只说明没有发现已设想的错误。']], '测试金字塔从下到上依次是单元测试、模糊与不变量测试、集成与分叉测试、故障注入，越往上越慢也越接近真实', 'm15-11'),
 sections: `<h2>每一层抓不同的错误</h2>
<p>测试金字塔的核心意思是：底层的单元测试应该远多于从界面走到底的大测试。${cite('Martin Fowler：Test Pyramid', 'https://martinfowler.com/bliki/TestPyramid.html')}底层测试快，失败时能直接指出哪个函数错了。</p>
${stackTbl(['层', '擅长发现', '发现不了', '什么时候运行'], [
 ['单元', '算错、取整错、边界的等号写错', '部件之间的误解', '每次保存或提交'],
 ['模糊与不变量', '没想到的输入、奇怪的操作顺序', '规则本身写错', '每次提交跑短的，定时跑长的'],
 ['集成与分叉', 'SQL 错误、并发冲突、外部合约的特殊行为', '外部系统将来的变化', '合并前'],
 ['故障注入', '重复执行、半途而废、无法恢复', '没有设想到的故障', '定时，以及大版本发布前']
])}
<h2>模糊测试：把答案换成性质</h2>
<p>随机输入没有现成的答案，所以要写“性质”。以手续费为例，有三条性质：费用加净额等于总额，两者都不为负，费用不低于按比例计算的精确值。</p>
${code('go', `package fee

import "errors"

// Split 按基点收费，费用向上取整。返回 费用、商户净额。
func Split(gross, bps int64) (feeAmt, net int64, err error) {
	if gross <= 0 || gross > 1_000_000_000_000 || bps < 0 || bps > 10_000 {
		return 0, 0, errors.New("out of range")
	}
	feeAmt = (gross*bps + 9_999) / 10_000
	return feeAmt, gross - feeAmt, nil
}`)}
${code('go', `package fee

import "testing"

func FuzzSplit(f *testing.F) {
	// 种子：手挑的边界。普通 go test 也会跑它们
	f.Add(int64(1), int64(1))
	f.Add(int64(100), int64(200))
	f.Add(int64(101), int64(25))
	f.Add(int64(1_000_000_000_000), int64(10_000))
	f.Fuzz(func(t *testing.T, gross, bps int64) {
		feeAmt, net, err := Split(gross, bps)
		if err != nil {
			return // 非法输入被拒绝，符合预期
		}
		if feeAmt+net != gross { // 性质 1：一个单位都不丢
			t.Fatalf("lost units: %d + %d != %d", feeAmt, net, gross)
		}
		if feeAmt < 0 || net < 0 { // 性质 2：不出现负数
			t.Fatalf("negative: fee=%d net=%d", feeAmt, net)
		}
		if feeAmt*10_000 < gross*bps { // 性质 3：向上取整，平台不少收
			t.Fatalf("fee too small: %d", feeAmt)
		}
	})
}`)}
<p>把两个文件放在同一目录，运行 <code>go mod init fee</code>。普通的 <code>go test</code> 只跑种子。加上 <code>-fuzz=FuzzSplit -fuzztime=30s</code> 才会生成新输入。发现失败时，Go 会把那组输入存进 <code>testdata/fuzz</code>，以后每次测试都会重跑它。${cite('Go 文档：Go Fuzzing', 'https://go.dev/doc/security/fuzz/')}把这个文件提交到仓库，它就成了回归测试。</p>
<h3>算一算：随机测试碰到边界的机会</h3>
<p>示例：输入有 10,000 个可能值，只有 1 个会触发错误。工具每次均匀随机取一个，共取 1,000 次。</p>
<ol><li>一次没碰到的概率：1 − 1/10,000 = 0.9999。</li><li>一千次都没碰到：0.9999 的 1,000 次方，约为 0.905。</li><li>至少碰到一次：1 − 0.905 = 0.095，约 9.5%。</li></ol>
<p>也就是说，十次里约有九次会漏掉它。真实工具会用覆盖率或特殊值来改进搜索，不是纯随机，但道理不变：已知的边界要写成种子，不要指望运气。</p>
<h2>不变量测试：随机的操作顺序</h2>
<p>很多合约漏洞不在单个函数里，而在“先存、再转、再取”的某种顺序里。不变量测试随机组合调用顺序，并反复检查规则。${cite('Foundry 文档：Invariant testing', 'https://www.getfoundry.sh/guides/invariant-testing')}先看被测合约。</p>
${code('solidity', `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// 教学合约：买家付款进来，商户提走。不要用于真实资金。
contract Escrow {
    mapping(address => uint256) public owed; // 每个商户待提金额
    uint256 public totalOwed;

    function pay(address merchant) external payable {
        owed[merchant] += msg.value;
        totalOwed += msg.value;
    }

    function withdraw() external {
        uint256 amount = owed[msg.sender];
        owed[msg.sender] = 0; // 先改账，再转钱，防重入
        totalOwed -= amount;
        (bool ok,) = msg.sender.call{value: amount}("");
        require(ok, "transfer failed");
    }
}`)}
<p>测试里的 Handler 有两个作用。它把随机数整理成合理的操作。它还维护一份影子账本，独立记录收进和付出的金额。</p>
${code('solidity', `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {Escrow} from "../src/Escrow.sol";

/// Handler 把随机输入整理成有意义的操作，否则多数调用会白白回滚
contract Handler is Test {
    Escrow public escrow;
    address[3] internal merchants = [address(0xA1), address(0xB2), address(0xC3)];
    uint256 public paidIn; // 影子账本：独立记录，不读被测合约
    uint256 public paidOut;

    constructor(Escrow e) {
        escrow = e;
    }

    function pay(uint256 seed, uint256 amount) external {
        amount = bound(amount, 1, 100 ether);
        vm.deal(address(this), amount);
        escrow.pay{value: amount}(merchants[seed % 3]);
        paidIn += amount;
    }

    function withdraw(uint256 seed) external {
        address m = merchants[seed % 3];
        uint256 before = m.balance;
        vm.prank(m);
        escrow.withdraw();
        paidOut += m.balance - before;
    }
}

contract EscrowInvariantTest is Test {
    Escrow internal escrow;
    Handler internal handler;

    function setUp() public {
        escrow = new Escrow();
        handler = new Handler(escrow);
        targetContract(address(handler)); // 只随机调用 handler
    }

    /// 每一步之后都成立：合约里的钱 = 欠商户的钱 = 收进 − 付出
    function invariant_solvent() public view {
        assertEq(address(escrow).balance, escrow.totalOwed());
        assertEq(escrow.totalOwed(), handler.paidIn() - handler.paidOut());
    }
}`)}
${layers('不变量测试由四部分组成', [
 { name: '随机引擎', sub: 'forge', chips: ['选函数', '选参数', '排顺序'], kind: 'l1' },
 { name: 'Handler', sub: '整理输入', chips: ['限定金额范围', '切换调用者', '更新影子账本'], kind: 'key' },
 { name: '被测合约', sub: 'Escrow', chips: ['pay', 'withdraw'], kind: 'l2' },
 { name: '不变量', sub: '反复检查', chips: ['余额 = 欠款合计', '欠款 = 收进 − 付出'], kind: '' }
], [['flow', '引擎只调用 Handler，Handler 再调用合约。每次调用后检查不变量。'], ['key', '影子账本不读合约的数据，所以合约记错时能被发现。'], ['fail', '若大多数调用都回滚，测试虽然通过，却几乎没测到东西。运行后要看输出里的回滚数。'], ['limit', '只能探索 Handler 提供的操作。漏写一个函数，就漏测一类路径。']], ['随机调用', '有效调用', '读取状态'])}
<p>用 forge 1.5.1 的默认配置实测，它跑了 256 轮、共 128,000 次调用，回滚数为 0（示例）。把 <code>withdraw</code> 里的 <code>totalOwed -= amount;</code> 删掉再运行，测试应当失败，并给出缩减后的操作顺序。实测只需两步：付款一次，提款一次。</p>
<h2>分叉测试：对着真实合约试</h2>
<p>自己写的模拟代币总是按你的想象工作。真实代币可能有转账扣费、黑名单或不返回结果。分叉测试直接使用主网上的代码和状态。务必写死区块号，否则主网状态每天在变，测试会时好时坏。${cite('Foundry 文档：Fork testing', 'https://www.getfoundry.sh/guides/fork-testing')}</p>
${code('solidity', `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";

interface IERC20 {
    function decimals() external view returns (uint8);
    function balanceOf(address) external view returns (uint256);
    function transfer(address, uint256) external returns (bool);
}

contract UsdcForkTest is Test {
    // 以太坊主网 USDC
    IERC20 internal constant USDC = IERC20(0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48);

    function setUp() public {
        // 地址从环境变量读，区块号写死，结果才能重复
        vm.createSelectFork(vm.envString("MAINNET_RPC_URL"), 20_000_000);
    }

    function test_transferDeliversFullAmount() public {
        address payer = makeAddr("payer");
        address merchant = makeAddr("merchant");
        deal(address(USDC), payer, 100e6); // 只改本地分叉，不动真实主网
        vm.prank(payer);
        assertTrue(USDC.transfer(merchant, 100e6));
        assertEq(USDC.decimals(), 6);
        assertEq(USDC.balanceOf(merchant), 100e6); // 没有转账扣费
    }
}`)}
${code('bash', `# 节点需要能提供历史状态（归档节点）
export MAINNET_RPC_URL=你的节点地址
forge test --match-contract UsdcForkTest -vv`)}
<p>把分叉测试与单元测试分开运行。节点限流时，不应阻塞每一次提交。</p>
<h2>故障注入：主动制造坏情况</h2>
<p>“进阶实践”一节用触发器让出站写入失败。那是进程内的故障。跨系统时，最常见的故障是“对方做了，但应答丢了”。下面的测试针对 <a href="#m15-10">M30.3</a> 的 <code>RelayOne</code>，第一次发送后故意返回错误。运行前执行 <code>go get github.com/jackc/pgx/v5</code>，在测试库里建好出站表，并设置 <code>TEST_DSN</code>。</p>
${code('go', `package relay

import (
	"context"
	"database/sql"
	"errors"
	"os"
	"testing"

	_ "github.com/jackc/pgx/v5/stdlib"
)

// 故障：下游已经处理，但应答在路上丢了
func TestAckLost(t *testing.T) {
	db, err := sql.Open("pgx", os.Getenv("TEST_DSN")) // 只连一次性的测试库
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	ctx := context.Background()
	exec := func(q string) {
		t.Helper()
		if _, err := db.ExecContext(ctx, q); err != nil {
			t.Fatal(err)
		}
	}
	exec(\`TRUNCATE outbox\`)
	exec(\`INSERT INTO outbox (event_id, topic, payload)
	      VALUES ('settle:A:v1', 'settled', '{"net":98}')\`)

	seen := map[string]bool{} // 模拟下游的 inbox
	credited, calls := 0, 0
	send := func(_ context.Context, id string, _ []byte) error {
		calls++
		if !seen[id] {
			seen[id] = true
			credited += 98
		}
		if calls == 1 {
			return errors.New("ack lost") // 注入故障
		}
		return nil
	}

	if _, err := RelayOne(ctx, db, send); err == nil {
		t.Fatal("第一次应当报错")
	}
	exec(\`UPDATE outbox SET next_try_at = now()\`) // 不等待，直接让租约到期
	if _, err := RelayOne(ctx, db, send); err != nil {
		t.Fatal(err)
	}
	if calls != 2 || credited != 98 { // 发了两次，只生效一次
		t.Fatalf("calls=%d credited=%d", calls, credited)
	}
}`)}
${stackTbl(['注入的故障', '怎么制造', '应当看到'], [
 ['应答丢失', '下游处理后返回错误', '发送两次，生效一次'],
 ['提交前崩溃', '在提交前结束进程', '分录和出站表都为空，重跑成功'],
 ['提交后崩溃', '提交后、投递前结束进程', '重启后自动补发'],
 ['重组', '把样本链头从 y 换成 z', '报告差额 −40，历史分录不变'],
 ['节点落后', '让备用节点返回旧高度', '拒绝用旧数据覆盖新状态'],
 ['数据库变慢', '另开连接持有行锁', '请求超时退出，没有部分写入']
])}
<h2>业务验收：把需求写成可判定的句子</h2>
<p>测试通过不等于需求满足。验收条件要让不写代码的人也能判断。使用“给定、当、那么”三段式。</p>
${code('text', `给定  订单 A 应收 100，费率 200 个基点（2%），已收到 60
当    又收到 40，并且同一条通知投递两次
那么  订单状态为 settled，只有一条结算记录
并且  分录恰好三行：资产 +100，应付 −98，费用 −2
并且  出站事件恰好一条，重复通知没有产生新分录`)}
<h2>生产环境清单</h2>
${stackTbl(['检查项', '为什么', '怎么验证'], [
 ['预期值由人独立计算', '用被测函数算预期，会一起错', '检查测试里有没有调用被测函数生成预期值'],
 ['测试能抓到故意的错误', '从未失败的测试可能什么都没测', '改错一个符号，确认测试变红，再恢复'],
 ['边界两侧都有用例', '等号写错只在边界上暴露', '对每个阈值列出“小一、相等、大一”'],
 ['模糊测试的失败样本已提交', '否则同一错误会再次出现', '查看 <code>testdata/fuzz</code> 是否在仓库里'],
 ['不变量测试的回滚率可接受', '回滚太多等于没有执行', '查看 forge 输出的 Calls 和 Reverts 两列'],
 ['分叉测试固定区块号', '否则结果随主网变化', '搜索 <code>createSelectFork</code>，确认有第二个参数'],
 ['故障测试检查最终数据', '只看返回值会漏掉部分写入', '断言分录、出站表和余额的具体行数与金额'],
 ['报告写明未覆盖项', '让发布者知道剩余风险', '发布前评审未覆盖清单']
])}
${tryit(`<ol><li>保存手续费的两个文件，运行 <code>go test</code>。预期通过。</li><li>删掉 <code>+ 9_999</code>，把向上取整变成向下取整。预期种子 0 和种子 2 失败，提示 <code>fee too small: 0</code>。</li><li>恢复代码，运行 <code>go test -fuzz=FuzzSplit -fuzztime=10s</code>。预期没有失败。</li><li>思考：种子 1（总额 100，200 个基点）为什么没有抓到这个错误？因为 100 × 200 ÷ 10,000 正好等于 2，没有余数。</li></ol>`)}`,
 mistakes: [
  ['“覆盖率 100% 就没有漏洞。”', '覆盖率只说明代码被执行过，不说明结果被检查过，也不说明顺序都试过。'],
  ['“模糊测试跑得够久，就不用手写边界。”', '罕见边界很难随机碰到。已知边界要写成种子。'],
  ['“不变量测试通过，合约就是安全的。”', '它只检查你写下的规则和 Handler 提供的操作。没写的规则不会被检查。'],
  ['“分叉测试会花真钱。”', '它只在本地修改状态，不向主网发送交易。但不要在测试里使用真实私钥。'],
  ['“借贷平衡就说明分录正确。”', '97 + 3 和 98 + 2 都等于 100。要逐个账户核对。']
 ],
 recap: ['底层测试多而快，顶层测试少而真。能在下层发现的错误不要留给上层。', '模糊测试检查性质，不检查固定答案。已知边界写成种子。', '不变量测试随机组合操作顺序，并用影子账本独立核对。', '分叉测试固定区块号，验证真实合约的行为。', '故障注入要断言最终数据，不只看返回值。', '故意改错代码，确认测试会失败。'],
 quiz: [
  { q: '去重测试除了“同一条日志送两次”，还应包含什么？', o: ['空列表输入，确认程序不会报错', '测试日志的打印格式', '换更大的服务器再跑一遍', '同一交易内两条不同的日志'], a: 3, why: '去重过度会丢掉真实付款，所以要证明不同日志都被保留。空列表太弱，打印格式和服务器大小与去重规则无关。' },
  { q: '10,000 个值里只有 1 个会出错，均匀随机取 1,000 次，至少碰到一次的概率约为多少？', o: ['约 9.5%', '约 50%', '约 90.5%', '100%'], a: 0, why: '1 − 0.9999 的 1,000 次方 ≈ 9.5%。90.5% 是一次都没碰到的概率。取样次数远小于可能值个数时，不可能必中。' },
  { q: '不变量测试通过了，但输出显示 99% 的调用都回滚。应该怎么看？', o: ['合约非常安全，绝大多数非法操作都被正确挡住了', '应该把轮数减半，回滚的比例就会降下来', '有效操作太少，需要改进 Handler 的输入', '回滚说明不变量写错了，应先放宽断言条件'], a: 2, why: '回滚的调用没有改变状态，等于没有测试。减少轮数会更差。不变量写错会表现为断言失败，不是调用回滚。' },
  { q: '分叉测试为什么要写死区块号？', o: ['固定区块的 gas 价格，可以少付手续费', '让每次运行面对相同的链上状态', '让测试交易更快被主网打包', '状态写死在本地，避免使用 RPC 节点'], a: 1, why: '固定高度后，状态不再变化，结果才能重复。分叉测试不发送主网交易，没有手续费和上链速度的问题。它仍需要节点提供数据。' },
  { q: '注入“应答丢失”故障后，最有说服力的断言是哪一个？', o: ['函数返回了超时错误，没有直接崩溃', '日志里出现了重试字样，且只出现一次', '下游生效金额仍为 98，且发送了两次', '测试在规定时间内结束，没有卡住'], a: 2, why: '它同时证明故障真的发生过，并且业务效果没有重复。返回错误、日志和耗时都不能证明金额正确。' }
 ],
 terms: [
  ['测试金字塔', 'Test Pyramid', '底层小测试多、顶层大测试少的测试组合方式。'],
  ['模糊测试', 'Fuzz Testing', '自动生成大量输入，检查性质是否始终成立。'],
  ['种子', 'Seed Corpus', '手工提供给模糊测试的初始输入，常用来放边界值。'],
  ['不变量', 'Invariant', '任何操作顺序之后都必须成立的规则。'],
  ['处理器', 'Handler', '不变量测试里的中间合约，把随机输入整理成有效操作。'],
  ['影子账本', 'Ghost Accounting', '测试自己维护的独立记录，用来与被测系统对照。'],
  ['分叉测试', 'Fork Testing', '在本地复制某一高度的链上状态并进行测试。'],
  ['故障注入', 'Fault Injection', '主动制造断网、崩溃或重复，检查系统能否正确恢复。']
 ]
});
})();
