// HD 派生：用 anvil 公开助记词的已知地址做测试向量（cast wallet address --mnemonic-index 也能复现）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANVIL_MNEMONIC } from '../src/config.ts';
import { depositAddressOf, deriveAddress, pathOf } from '../src/hd.ts';

test('m/44\'/60\'/0\'/0/i 派生结果等于 anvil 打印的账户', () => {
  assert.equal(deriveAddress(ANVIL_MNEMONIC, 0), '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266');
  assert.equal(deriveAddress(ANVIL_MNEMONIC, 1), '0x70997970C51812dc3A010C7d01b50e0d17dc79C8');
  assert.equal(deriveAddress(ANVIL_MNEMONIC, 2), '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC');
});

test('用户 n 的充值地址在 index 10+n，同一用户每次相同', () => {
  const u0 = depositAddressOf(ANVIL_MNEMONIC, 0);
  assert.equal(u0.path, "m/44'/60'/0'/0/10");
  assert.equal(u0.address, '0xBcd4042DE499D14e55001CcbB24a551F3b954096');
  assert.equal(depositAddressOf(ANVIL_MNEMONIC, 1).address, '0x71bE63f3384f5fb98995898A86B02Fb2426c5788');
  assert.deepEqual(depositAddressOf(ANVIL_MNEMONIC, 0), u0);
});

test('非法 index 被拒绝', () => {
  assert.throws(() => pathOf(-1));
  assert.throws(() => pathOf(2 ** 31)); // ≥ 2^31 是硬化派生的范围
  assert.throws(() => pathOf(1.5));
});
