# 离线业务实验 · M27.8 / M28 / M29 / M30

## 订单 A · Python 3.10+ 和 SQLite 3.24+

仓库根目录运行，无第三方依赖。演示用内存库，测试用独立临时文件。

    python3 -B examples/workbench/settlement.py
    python3 -B examples/workbench/test_settlement.py -v

从 total 的父哈希查询开始，再看 post 的写事务和 receive 的收件去重。分支 y、z、w 分别合计 100、60、120。首次入账成功，同一请求重试复用原结果。切换到 z 后，gap 返回 −40，只报告差异，不修改历史分录。audit 另行核对账户分配。

样本只含单资产、单商户、单订单。confirmed 为教学输入；没有实现共识、真实转账、消息代理或多币种汇兑。正文中标明为示意的扩展 SQL 需要相应业务表。

## Node.js 业务模型

Node.js 20+，无依赖。仓库根目录运行：
    node examples/workbench/demo.mjs
    node --test examples/workbench/test.mjs

- risk 使用线性合约、单一逐仓、整数计价。权益 60，维持要求 48。review 只表示需要复核，不下单。
- replay 从锚点 g 重建单链订单 A，区块 x、y 合计 100；改用 x、z 后只剩 60。区块内 index 取区块级日志序号，重复键内容冲突时拒绝输出。标识和资产映射由固定样本提供，金额为同币种最小单位。
- matched 只表示观察金额相符。外部系统负责决定有效分支、确认深度、收款归属及最终结算。没有连接 RPC、商户回调、真实账本或私钥。不要用于生产资金。
