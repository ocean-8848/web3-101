// EIP-1559 费用计算（对应 M08.7 Gas 策略）。全部用 bigint，单位 wei，不用浮点。
export const GWEI = 1_000_000_000n;

export type Tier = 'slow' | 'standard' | 'fast';

export interface Fees {
  maxFeePerGas: bigint;          // 愿意付的每单位 gas 最高总价
  maxPriorityFeePerGas: bigint;  // 给出块者的小费（tip）
}

// 每档小费（示例值）。主网上应参考最近区块的小费分布（eth_feeHistory）。
export const TIP_BY_TIER: Record<Tier, bigint> = { slow: 1n * GWEI, standard: 2n * GWEI, fast: 3n * GWEI };

// 经验公式：maxFee = 2 × baseFee + tip。
// baseFee 每块最多涨 12.5%，2 倍大约能扛连续 6 个满块，交易不会因 baseFee 上涨而卡住。
export function suggestFees(baseFee: bigint, tier: Tier = 'standard'): Fees {
  const tip = TIP_BY_TIER[tier];
  return { maxFeePerGas: 2n * baseFee + tip, maxPriorityFeePerGas: tip };
}

// 实际成交单价：min(maxFee, baseFee + tip)。baseFee 部分被销毁，tip 给出块者。
export function effectiveGasPrice(baseFee: bigint, f: Fees): bigint {
  const p = baseFee + f.maxPriorityFeePerGas;
  return p < f.maxFeePerGas ? p : f.maxFeePerGas;
}

// 签名前要准备的最大手续费：gasLimit × maxFee。热钱包余额必须 ≥ 金额 + 这个值。
export function maxFeeCost(gasLimit: bigint, f: Fees): bigint {
  return gasLimit * f.maxFeePerGas;
}

// 加速（同 nonce 替换）：tip 和 maxFee 都至少提高 bumpPct%（节点一般要求 ≥ 10%，这里默认 20%），
// 同时 maxFee 不低于 2 × 当前 baseFee + 新 tip。向上取整，避免差 1 wei 被拒。
export function bumpFees(prev: Fees, currentBaseFee: bigint, bumpPct = 20n): Fees {
  const up = (x: bigint) => (x * (100n + bumpPct) + 99n) / 100n;
  const tip = up(prev.maxPriorityFeePerGas);
  const floor = 2n * currentBaseFee + tip;
  const maxFee = up(prev.maxFeePerGas);
  return { maxPriorityFeePerGas: tip, maxFeePerGas: maxFee > floor ? maxFee : floor };
}
