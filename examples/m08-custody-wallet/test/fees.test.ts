import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GWEI, bumpFees, effectiveGasPrice, maxFeeCost, suggestFees } from '../src/fees.ts';

test('maxFee = 2 × baseFee + tip', () => {
  assert.deepEqual(suggestFees(30n * GWEI, 'standard'), { maxFeePerGas: 62n * GWEI, maxPriorityFeePerGas: 2n * GWEI });
  assert.equal(suggestFees(30n * GWEI, 'fast').maxPriorityFeePerGas, 3n * GWEI);
});

test('成交单价 = min(maxFee, baseFee + tip)；最大手续费 = gas × maxFee', () => {
  const f = suggestFees(30n * GWEI); // 62 / 2
  assert.equal(effectiveGasPrice(30n * GWEI, f), 32n * GWEI);
  assert.equal(effectiveGasPrice(61n * GWEI, f), 62n * GWEI); // baseFee 涨太多，被 maxFee 封顶
  assert.equal(maxFeeCost(21_000n, f), 1_302_000n * GWEI);    // 0.001302 ETH
});

test('加速：tip 和 maxFee 都至少 +20%，且 maxFee ≥ 2 × 新 baseFee + 新 tip', () => {
  const prev = suggestFees(30n * GWEI); // 62 / 2
  assert.deepEqual(bumpFees(prev, 30n * GWEI), { maxPriorityFeePerGas: 2_400_000_000n, maxFeePerGas: 74_400_000_000n });
  // baseFee 涨到 50：下限 2×50 + 2.4 = 102.4 > 74.4
  assert.equal(bumpFees(prev, 50n * GWEI).maxFeePerGas, 102_400_000_000n);
  // 向上取整：1 wei 也要涨到 2 wei，满足“严格更高”
  assert.deepEqual(bumpFees({ maxFeePerGas: 1n, maxPriorityFeePerGas: 1n }, 0n), { maxFeePerGas: 2n, maxPriorityFeePerGas: 2n });
});
