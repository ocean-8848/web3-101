import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANVIL_MNEMONIC, loadConfig } from '../src/config.ts';

const SEPOLIA = 11155111;
const ANVIL_KEY_0 = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'; // anvil 公开私钥

test('本地链不填变量：使用 anvil 测试助记词', () => {
  const c = loadConfig({}, 31337);
  assert.equal(c.isLocal, true);
  assert.equal(c.hot.address, '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266');
});

test('非本地链：不填钥匙、填 anvil 助记词或 anvil 私钥都被拒绝', () => {
  assert.throws(() => loadConfig({}, SEPOLIA), /MNEMONIC/);
  assert.throws(() => loadConfig({ MNEMONIC: ANVIL_MNEMONIC }, SEPOLIA), /拒绝/);
  assert.throws(() => loadConfig({ PRIVATE_KEY: ANVIL_KEY_0 }, SEPOLIA), /拒绝/);
});

test('非本地链：自己的私钥可以用，冷钱包默认是热钱包自己', () => {
  const pk = '0x' + '11'.repeat(32);
  const c = loadConfig({ PRIVATE_KEY: pk }, SEPOLIA);
  assert.equal(c.isLocal, false);
  assert.equal(c.cold, c.hot.address);
});
