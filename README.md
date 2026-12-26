# Web3 101

面向零基础工程师的 Web3 学习站。它是一个单页 HTML 应用，分四部分（公共基础、应用领域、工程实践、求职面试），包含 31 个模块、336 篇文章（31 篇模块总览、184 篇子文章、21 篇本章总结、21 套阶段测验和 79 篇求职面试篇）和 60 个交互实验。M00–M16、M27–M30 每个模块末尾都有本章总结（核心内容、常见误区、易踩坑点）和阶段测验；第四部分求职面试由 M17 总览（通用题、求职实操、行业地图、面试技巧）和 M18–M26 九个岗位方向模块组成，每个真实招聘岗位一篇面试指导，职责相近的两个岗位合为一篇，篇名用真实招聘中使用的岗位名（共 75 篇，其中安全 18 篇），合计 1053 道面试题。并配套 `examples/` 可运行代码：每个应用领域一个 Demo，讲解文章集中在 M15 应用实现 Demo。在浏览器里打开就能读、能做实验、能记录进度，不需要服务器。

在线地址：<https://ocean-8848.github.io/web3-101/> （Slides：<https://ocean-8848.github.io/web3-101/slides.html>）

视频课程：[B 站合集「Web3 101」](https://space.bilibili.com/356738950/lists/9684384?type=season)（补充系列大纲见 [VIDEO_OUTLINES.md](VIDEO_OUTLINES.md)）

## 课程模块

| 部分 | 模块 | 主题 |
|---|---|---|
| 第一部分 · 公共基础 | M00 | Web3 是什么：所有权从账号转到私钥 |
| | M01 | 区块链基础 & Go 后端 |
| | M02 | 智能合约开发：EVM、Solidity、代理架构与合约安全 |
| | M03 | Web3 大前端 |
| | M04 | 以太坊、扩容与链上基础设施 |
| | M05 | DeFi 协议：稳定币、AMM、借贷（必修）与代币经济、增长工程（选修） |
| | M06 | 多链生态与跨链互操作：比特币、Rust 与 Solana、其他公链、跨链 |
| | M07 | 零知识证明与隐私计算 |
| 第二部分 · 应用领域 | M08 | 钱包：从助记词、嵌入式 Passkey 到企业级托管 |
| | M09 | 中心化交易所（CEX）：撮合、账本、充提与风控 |
| | M10 | 去中心化交易所（DEX）：AMM、聚合器、意图与 Hooks |
| | M11 | 预测市场 |
| | M27 | 衍生品与永续合约（期权、做市与强平） |
| | M12 | 合规与业务风控 |
| | M28 | 链上数据与分析：索引、SQL 与取证 |
| | M13 | Agent & Web3 |
| | M14 | 身份、社交与数字应用（存储、DePIN、游戏与 NFT） |
| | M29 | 稳定币支付与 RWA：收款、结算与法币出入金 |
| 第三部分 · 工程实践 | M15 | 应用实现 Demo：七个应用领域的最小可运行实现（钱包、CEX、DEX、预测市场、合规引擎、交易 Agent、链上凭证） |
| | M30 | 工程实践与生产复盘：构建、对账、测试、发布、观测、权限与事故恢复 |
| | M16 | 综合毕业项目：从零交付一个链上产品 |
| 第四部分 · 求职面试 | M17–M26 | M17 求职总览、通用题、求职实操与行业地图；M18 后端开发、M19 智能合约开发、M20 前端与客户端、M21 安全、M22 基础设施与运维、M23 协议与密码学、M24 交易系统与量化、M25 数据、风控与研究、M26 AI Agent，每个模块是方向总览加每个岗位一篇面试指导 |

## 本地阅读

```bash
./build.sh          # 把 src/ 拼成单文件 index.html
open index.html
```

`index.html` 是构建产物，不入库。它把全部文章放进一个文件，可以离线打开。改完 `src/` 后重新运行 `build.sh` 即可。

改完源码后，可以跑一遍冒烟测试。它会加载全部文章，检查交叉引用和插图：

```bash
node tools/smoke.js
node tools/jobcheck.js --links   # 每季度：检查招聘样例是否过旧、哪些已下线（标注“已下线”即可）
```

## 在线发布

推送到 `main` 后，GitHub Actions（`.github/workflows/pages.yml`）会运行 `build.sh`，把 `dist/` 发布到 GitHub Pages。`dist/` 是完整站点，由 `tools/split_site.js` 拆成按需加载：首页只加载 `index.html` 和 `app.js`（目录、实验和程序），每篇文章在 `c/<id>.js`，全文搜索用的 `search.js` 在第一次搜索时加载，Mermaid 和 GSAP 从 `vendor/` 加载，不依赖公共 CDN。Slides 仍是 `slides.html` 和 `slides/`。全部使用相对路径，所以放在 `/<repo>/` 子路径下也能正常工作。需要在仓库 Settings → Pages 里把 Source 设为 GitHub Actions（只需设置一次）。

## 目录结构

```
web3-101/
├── README.md
├── LICENSE          MIT 许可证
├── SPEC.md          子文章写作规范：结构、助手函数、编号规则
├── FIGURES.md       主视觉图（art kit）写作指南
├── build.sh         把 src/ 拼成 index.html
├── src/
│   ├── head.html    页面骨架与样式
│   ├── core.js      内容助手函数与实验助手函数
│   ├── ch-intro.js  首页
│   ├── sub-mNN-K.js 各模块总览与文章（id 即显示编号：mNN-K 是 MNN.K）
│   ├── labs-*.js    交互实验
│   ├── stage-*.js   各模块本章总结与阶段测验
│   └── tail.js      实验室页、术语表页与启动代码
├── vendor/          Mermaid 11.6.0（MIT）、GSAP 3.12.5，随 dist/ 发布
└── tools/           按需加载构建、冒烟测试、插图检查、插图预览
```

## 许可证

本项目使用 [MIT 许可证](LICENSE)。
