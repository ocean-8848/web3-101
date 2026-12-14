# 离线业务实验 · M11.15 / M12.9 / M14.9

Node.js 20+，无依赖。仓库根目录运行 ：
    node examples/workbench/demo.mjs
    node --test examples/workbench/test.mjs

- risk 使用线性合约、单一逐仓、整数计价。权益 60，维持要求 48。review 只表示需要复核，不下单。
- replay 从锚点 g 重建单链订单 A，区块 x、y 合计 100；改用 x、z 后只剩 60。区块内 index 取区块级日志序号，重复键内容冲突时拒绝输出。标识和资产映射由固定样本提供，金额为同币种最小单位。
- matched 只表示观察金额相符。外部系统负责决定有效分支、确认深度、收款归属及最终结算。没有连接 RPC、商户回调、真实账本或私钥。不要用于生产资金。
