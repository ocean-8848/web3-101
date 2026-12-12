import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEther } from 'viem';
import { DailyLimiter, Policy } from '../src/policy.ts';

const COLD = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8';
const STRANGER = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC';
const now = new Date('2026-12-12T08:00:00Z');
const mk = () => new Policy({ perTxLimit: parseEther('1'), dailyLimit: parseEther('2'), allowlist: [COLD] });

test('白名单：大小写不同也能匹配；陌生地址被拒', () => {
  const p = mk();
  assert.deepEqual(p.check('a', COLD.toLowerCase() as `0x${string}`, parseEther('0.1'), now), { ok: true });
  const r = p.check('b', STRANGER, parseEther('0.1'), now);
  assert.equal(r.ok, false);
});

test('单笔限额：等于上限通过，超过 1 wei 拒绝', () => {
  const p = mk();
  assert.equal(p.check('a', COLD, parseEther('1'), now).ok, true);
  assert.deepEqual(p.check('b', COLD, parseEther('1') + 1n, now), { ok: false, reason: '超过单笔限额' });
});

test('每日限额：0.5 + 0.8 + 0.9 超过 2，0.7 正好用满', () => {
  const p = mk();
  assert.equal(p.check('w1', COLD, parseEther('0.5'), now).ok, true);
  assert.equal(p.check('w4', COLD, parseEther('0.8'), now).ok, true);
  assert.deepEqual(p.check('w5', COLD, parseEther('0.9'), now), { ok: false, reason: '超过每日限额' });
  assert.equal(p.check('w6', COLD, parseEther('0.7'), now).ok, true);
  assert.equal(p.limiter.usedOn('2026-12-12'), parseEther('2'));
});

test('每日限额按 UTC 日期重置；同一 id 不重复扣；release 退回额度', () => {
  const l = new DailyLimiter(100n);
  assert.equal(l.consume('x', 60n, now), true);
  assert.equal(l.consume('x', 60n, now), true); // 幂等
  assert.equal(l.usedOn('2026-12-12'), 60n);
  assert.equal(l.consume('y', 60n, now), false);
  assert.equal(l.consume('y', 60n, new Date('2026-12-13T00:00:00Z')), true); // 第二天
  l.release('x');
  assert.equal(l.usedOn('2026-12-12'), 0n);
});
