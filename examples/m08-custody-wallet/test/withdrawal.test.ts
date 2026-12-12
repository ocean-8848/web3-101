// 提币服务：用内存假链测试，不需要 anvil
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keccak256, parseEther, type Address, type Hash, type Hex } from 'viem';
import { NonceManager } from '../src/nonce.ts';
import { Policy } from '../src/policy.ts';
import { WithdrawalService, transition, type ChainPort, type Withdrawal } from '../src/withdrawal.ts';

const HOT = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const COLD = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8';

// 假链：签名就是把参数编码成字节；mined 里的哈希视为已上链
function fakeChain() {
  const sent: Hex[] = [];
  const mined = new Map<Hash, 'success' | 'reverted'>();
  let n = 0;
  const port: ChainPort = {
    hotAddress: HOT,
    baseFee: async () => 10n,
    sign: async (tx) => `0x${(++n).toString(16).padStart(2, '0')}${tx.nonce.toString(16).padStart(4, '0')}${tx.fees.maxFeePerGas.toString(16)}` as Hex,
    send: async (raw) => { sent.push(raw); return keccak256(raw); },
    receipt: async (h) => mined.get(h) ?? null,
  };
  return { port, sent, mined };
}
function setup() {
  const c = fakeChain();
  const policy = new Policy({ perTxLimit: parseEther('1'), dailyLimit: parseEther('2'), allowlist: [COLD] });
  const svc = new WithdrawalService(c.port, policy, new NonceManager(async () => 0));
  return { ...c, policy, svc };
}

test('正常路径：requested → risk_checked → signed → broadcast → confirmed', async () => {
  const { svc, mined } = setup();
  const w = await svc.submit('w1', COLD, parseEther('0.5'));
  assert.equal(w.status, 'broadcast');
  assert.equal(w.nonce, 0);
  mined.set(w.hashes[0], 'success');
  await svc.confirm(w);
  assert.deepEqual(w.history.map((h) => h.to), ['requested', 'risk_checked', 'signed', 'broadcast', 'confirmed']);
});

test('幂等：同一 requestId 提交两次只广播一笔', async () => {
  const { svc, sent } = setup();
  const a = await svc.submit('w1', COLD, parseEther('0.5'));
  const b = await svc.submit('w1', COLD, parseEther('0.5'));
  assert.equal(a, b);
  assert.equal(sent.length, 1);
});

test('风控拒绝：进入 failed，不占用 nonce', async () => {
  const { svc } = setup();
  const bad = await svc.submit('w2', COLD, parseEther('5'));
  assert.equal(bad.status, 'failed');
  assert.equal(bad.nonce, undefined);
  const ok = await svc.submit('w3', COLD, parseEther('0.1'));
  assert.equal(ok.nonce, 0); // 下一笔仍然拿到 0
});

test('加速：nonce 不变，费用更高，两个哈希都记下；旧哈希上链也算完成', async () => {
  const { svc, mined, sent } = setup();
  const w = await svc.submit('w1', COLD, parseEther('0.5'));
  const fee0 = w.fees!.maxFeePerGas;
  await svc.speedUp(w);
  assert.equal(w.nonce, 0);
  assert.ok(w.fees!.maxFeePerGas > fee0);
  assert.equal(w.hashes.length, 2);
  assert.equal(sent.length, 2);
  mined.set(w.hashes[0], 'success'); // 替换没赶上，原交易先上链
  await svc.confirm(w);
  assert.equal(w.status, 'confirmed');
});

test('广播失败：保持 signed，重播用同一份 raw', async () => {
  const { svc, port, sent } = setup();
  const send = port.send;
  port.send = async () => { throw new Error('RPC 超时'); };
  const w = await svc.submit('w1', COLD, parseEther('0.5'));
  assert.equal(w.status, 'signed');
  port.send = send;
  const raw = w.raw;
  await svc.broadcast(w);
  assert.equal(w.status, 'broadcast');
  assert.equal(sent[0], raw);
});

test('签名失败：归还 nonce 和每日额度', async () => {
  const { svc, port, policy } = setup();
  port.sign = async () => { throw new Error('签名服务不可用'); };
  const w = await svc.submit('w1', COLD, parseEther('0.5'));
  assert.equal(w.status, 'failed');
  assert.equal(policy.limiter.usedOn(new Date().toISOString().slice(0, 10)), 0n);
});

test('链上回滚（status 0）：failed，额度不退', async () => {
  const { svc, mined, policy } = setup();
  const w = await svc.submit('w1', COLD, parseEther('0.5'));
  mined.set(w.hashes[0], 'reverted');
  await svc.confirm(w);
  assert.equal(w.status, 'failed');
  assert.equal(policy.limiter.usedOn(new Date().toISOString().slice(0, 10)), parseEther('0.5'));
});

test('非法转换被拒绝：signed 不能回到 risk_checked，终态不能再变', () => {
  const w: Withdrawal = { id: 'x', to: COLD as Address, amount: 1n, status: 'signed', hashes: [], history: [] };
  assert.throws(() => transition(w, 'risk_checked'), /非法状态转换/);
  w.status = 'confirmed';
  assert.throws(() => transition(w, 'failed'), /非法状态转换/);
});
