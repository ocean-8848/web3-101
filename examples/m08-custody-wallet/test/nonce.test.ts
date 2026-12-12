import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NonceManager } from '../src/nonce.ts';

const A = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const fees = { maxFeePerGas: 3n, maxPriorityFeePerGas: 1n };

test('第一次从链上读，之后本地递增；并发分配不重复', async () => {
  let reads = 0;
  const m = new NonceManager(async () => { reads++; return 7; });
  const got = await Promise.all(Array.from({ length: 5 }, () => m.allocate(A)));
  assert.deepEqual(got.sort((a, b) => a - b), [7, 8, 9, 10, 11]);
  assert.equal(reads, 1);
});

test('release：只有最后一个能退回，中间的留下空洞', async () => {
  const m = new NonceManager(async () => 0);
  await m.allocate(A); await m.allocate(A); await m.allocate(A); // 0 1 2
  assert.equal(m.release(A, 1), false); // 空洞，要填
  assert.equal(m.release(A, 2), true);
  assert.equal(await m.allocate(A), 2);
});

test('resync：链上被外部用掉的 nonce，本地跳过去', async () => {
  let chain = 0;
  const m = new NonceManager(async () => chain);
  await m.allocate(A); // 0
  chain = 5;           // 有人在系统外用这个地址发了交易
  await m.resync(A);
  assert.equal(await m.allocate(A), 5);
});

test('stuck：超时且未被链上消耗的 nonce 按从小到大返回；done 后不再返回', () => {
  const m = new NonceManager(async () => 0);
  m.track({ address: A, nonce: 4, hash: '0x04', fees, sentAt: 1_000 });
  m.track({ address: A, nonce: 3, hash: '0x03', fees, sentAt: 1_000 });
  m.track({ address: A, nonce: 5, hash: '0x05', fees, sentAt: 50_000 }); // 刚发，没超时
  m.track({ address: A, nonce: 2, hash: '0x02', fees, sentAt: 1_000 });  // 已被链上消耗
  assert.deepEqual(m.stuck(A, 3, 40_000, 30_000).map((t) => t.nonce), [3, 4]);
  m.done(A, 3);
  // 加速：同一 nonce 再 track 一次，覆盖旧哈希，重新计时
  m.track({ address: A, nonce: 4, hash: '0x44', fees, sentAt: 40_000 });
  assert.deepEqual(m.stuck(A, 3, 40_000, 30_000), []);
});
