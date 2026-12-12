// config.ts —— 读取策略配置（policy.config.json）。所有限额、白名单、价格都来自这里，不来自 Agent。
import { readFileSync } from "node:fs";
import { getAddress, type Address } from "viem";

export type PolicyConfig = {
  version: string;
  prices: Record<string, number>; // 资产 → 美元价格（示例，固定值；生产环境应来自可信预言机）
  allowedKinds: string[]; // 允许的写操作种类
  allowedTokens: string[]; // 允许转出的 ERC-20 符号
  recipients: Record<string, Address>; // 收款白名单：名字 → 地址
  limits: {
    perTxUsd: number; // 单笔上限
    dailyUsd: number; // 每日上限（UTC 自然日）
    approvalUsd: number; // 达到或超过这个金额需要人工审批
    maxSlippageBps: number; // 兑换允许的最大滑点（基点，100 = 1%）
  };
  rateLimit: { maxActions: number; windowSec: number }; // 滑动窗口内最多几次写操作提议
  approvalTtlSec: number; // 放行票据的有效期
  agent: { maxSteps: number }; // Agent 循环最多几步
};

export function loadPolicyConfig(path: string): PolicyConfig {
  const raw = JSON.parse(readFileSync(path, "utf8")) as PolicyConfig;
  return normalizeConfig(raw);
}

/** 校验并规范化：地址转成校验和格式；数值必须为正。配置写错时启动就失败，而不是运行时放行。 */
export function normalizeConfig(raw: PolicyConfig): PolicyConfig {
  const L = raw.limits;
  for (const [k, v] of Object.entries(L)) {
    if (typeof v !== "number" || !(v >= 0)) throw new Error("配置错误：limits." + k + " 必须是非负数");
  }
  if (L.approvalUsd > L.perTxUsd) throw new Error("配置错误：approvalUsd 不应大于 perTxUsd");
  const recipients: Record<string, Address> = {};
  for (const [name, addr] of Object.entries(raw.recipients)) recipients[name] = getAddress(addr);
  return { ...raw, recipients, agent: raw.agent ?? { maxSteps: 12 } };
}
