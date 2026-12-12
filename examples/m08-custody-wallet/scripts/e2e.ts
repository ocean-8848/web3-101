// 端到端演示：HD 充值地址 → 风控 → 签名 → 广播 → 确认 → 卡单加速 → 丢单重发
// 默认连本地 anvil：  anvil   然后   npm run e2e
import { createTestClient, createWalletClient, formatEther, formatGwei, http, parseEther, type Hash } from 'viem';
import { mnemonicToAccount } from 'viem/accounts';
import { ANVIL_MNEMONIC, loadConfig } from '../src/config.ts';
import { makeClient, viemChain } from '../src/chain.ts';
import { depositAddressOf } from '../src/hd.ts';
import { NonceManager } from '../src/nonce.ts';
import { Policy } from '../src/policy.ts';
import { WithdrawalService, type Status, type Withdrawal } from '../src/withdrawal.ts';

const RPC_URL = process.env.RPC_URL ?? 'http://127.0.0.1:8545';
const client = makeClient(RPC_URL);
const chainId = await client.getChainId().catch(() => {
  console.error(`连不上 ${RPC_URL}。本地运行请先在另一个终端执行：anvil`);
  process.exit(1);
});
const cfg = loadConfig(process.env, chainId);
// 金额单位：本地 1 = 1 ETH；测试网缩小 10000 倍（1 = 0.0001 ETH），省测试币
const unit = cfg.isLocal ? parseEther('1') : parseEther('0.0001');
const E = (x: number) => (unit * BigInt(Math.round(x * 1000))) / 1000n;
const fmt = (wei: bigint) => `${formatEther(wei)} ETH`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

console.log(`== 链 ${chainId}（${cfg.isLocal ? '本地 anvil' : '测试网'}）  RPC ${RPC_URL}`);
console.log(`热钱包 ${cfg.hot.address}  余额 ${fmt(await client.getBalance({ address: cfg.hot.address }))}`);
console.log(`冷钱包（白名单）${cfg.cold}`);

// ---------- 1. HD 派生充值地址 ----------
console.log('\n== 1. 为用户派生充值地址');
const users = [1, 2].map((n) => ({ n, ...depositAddressOf(cfg.depositMnemonic, n) }));
for (const u of users) console.log(`用户 ${u.n}  ${u.path}  ${u.address}`);

if (cfg.isLocal) {
  // 本地：用 anvil 第 9 个账户扮演“外部用户”，往用户 1 的充值地址转 1 ETH
  const payer = mnemonicToAccount(ANVIL_MNEMONIC, { addressIndex: 9 });
  const wallet = createWalletClient({ account: payer, transport: http(RPC_URL) });
  const h = await wallet.sendTransaction({ to: users[0].address, value: E(1), chain: null });
  await client.waitForTransactionReceipt({ hash: h });
  console.log(`模拟充值 1 ETH → 用户 1，充值地址余额 ${fmt(await client.getBalance({ address: users[0].address }))}`);
}

// ---------- 2. 组装服务 ----------
const policy = new Policy({ perTxLimit: E(1), dailyLimit: E(2), allowlist: [cfg.cold] }); // 示例值
const nonces = new NonceManager((a) => client.getTransactionCount({ address: a as `0x${string}`, blockTag: 'pending' }));
const port = viemChain(client, cfg.hot, chainId);
const svc = new WithdrawalService(port, policy, nonces, 'standard');

// 轮询直到这笔提币离开 broadcast 状态
async function settle(w: Withdrawal, timeoutMs = cfg.isLocal ? 10_000 : 300_000): Promise<void> {
  const end = Date.now() + timeoutMs;
  while (w.status === 'broadcast' && Date.now() < end) {
    await svc.confirm(w);
    if (w.status === 'broadcast') await sleep(cfg.isLocal ? 200 : 4_000);
  }
}
async function printFee(hash: Hash): Promise<void> {
  const r = await client.getTransactionReceipt({ hash });
  const blk = await client.getBlock({ blockNumber: r.blockNumber });
  console.log(`   区块 ${r.blockNumber}  baseFee ${formatGwei(blk.baseFeePerGas!)} gwei  成交单价 ${formatGwei(r.effectiveGasPrice)} gwei  gasUsed ${r.gasUsed}  手续费 ${fmt(r.gasUsed * r.effectiveGasPrice)}`);
}

// ---------- 3. 正常提币 + 幂等 + 风控拒绝 ----------
console.log('\n== 2. 提币：正常、重复提交、超单笔限额、非白名单');
const w1 = await svc.submit('w-001', cfg.cold, E(0.5));
await settle(w1);
console.log(`w-001 0.5 → 冷钱包：${w1.status}  nonce ${w1.nonce}  maxFee ${formatGwei(w1.fees!.maxFeePerGas)} gwei  tip ${formatGwei(w1.fees!.maxPriorityFeePerGas)} gwei`);
await printFee(w1.hashes[0]);
const again = await svc.submit('w-001', cfg.cold, E(0.5));
console.log(`w-001 再次提交：同一条记录 ${again === w1}，链上交易数 ${w1.hashes.length}`);
const w2 = await svc.submit('w-002', cfg.cold, E(5));
console.log(`w-002 5 → 冷钱包：${w2.status}（${w2.reason}）`);
const w3 = await svc.submit('w-003', users[1].address, E(0.1));
console.log(`w-003 0.1 → 陌生地址：${w3.status}（${w3.reason}）`);

// ---------- 4. 卡单加速、丢单重发（只在本地 anvil 上演示） ----------
const w5Amount = E(0.9);
if (cfg.isLocal) {
  console.log('\n== 3. 卡单：关闭自动出块，交易停在交易池里');
  const test = createTestClient({ mode: 'anvil', transport: http(RPC_URL) });
  await test.setAutomine(false);
  try {
    const w4 = await svc.submit('w-004', cfg.cold, E(0.8));
    console.log(`w-004 0.8 已广播 nonce ${w4.nonce}  ${w4.hashes[0]}`);
    const latest = await client.getTransactionCount({ address: cfg.hot.address, blockTag: 'latest' });
    const stuck = nonces.stuck(cfg.hot.address, latest, Date.now() + 60_000, 30_000); // 假装过了 60 秒，超时阈值 30 秒
    console.log(`卡单检测：${stuck.map((s) => `nonce ${s.nonce}`).join(', ')} 超时未上链 → 同 nonce 加速`);
    await svc.speedUp(w4);
    console.log(`加速后 maxFee ${formatGwei(w4.fees!.maxFeePerGas)} gwei  tip ${formatGwei(w4.fees!.maxPriorityFeePerGas)} gwei  新哈希 ${w4.hashes[1]}`);
    await test.mine({ blocks: 1 });
    await settle(w4);
    const oldGone = (await port.receipt(w4.hashes[0])) === null;
    console.log(`w-004：${w4.status}，上链的是替换交易，原交易没有回执：${oldGone}`);

    console.log('\n== 4. 每日限额：已用 1.3，再提 0.9 会超过 2');
    const w5 = await svc.submit('w-005', cfg.cold, w5Amount);
    console.log(`w-005 0.9：${w5.status}（${w5.reason}）`);

    console.log('\n== 5. 丢单：交易被节点从交易池删除（anvil_dropTransaction）');
    const w6 = await svc.submit('w-006', cfg.cold, E(0.7));
    await test.dropTransaction({ hash: w6.hashes[0] });
    console.log(`w-006 0.7 nonce ${w6.nonce} 已被丢弃；查回执：${await port.receipt(w6.hashes[0])}`);
    await svc.speedUp(w6); // 同 nonce、更高费用重新签名并广播
    await test.mine({ blocks: 1 });
    await settle(w6);
    console.log(`w-006 重发后：${w6.status}  ${w6.hashes.at(-1)}`);
  } finally {
    await test.setAutomine(true);
  }
} else {
  // 测试网：不能控制出块，只走正常路径
  const w4 = await svc.submit('w-004', cfg.cold, E(0.8));
  await settle(w4);
  const w5 = await svc.submit('w-005', cfg.cold, w5Amount);
  console.log(`w-004：${w4.status}；w-005：${w5.status}（${w5.reason}）`);
  const w6 = await svc.submit('w-006', cfg.cold, E(0.7));
  await settle(w6);
}

// ---------- 5. 汇总与断言 ----------
console.log('\n== 汇总');
for (const w of svc.all.values()) {
  console.log(`${w.id}  ${w.status.padEnd(9)} nonce ${String(w.nonce ?? '-').padEnd(3)} 尝试 ${w.hashes.length}  ${w.history.map((h) => h.to).join(' → ')}`);
}
const today = new Date().toISOString().slice(0, 10);
console.log(`今日已用额度 ${fmt(policy.limiter.usedOn(today))} / ${fmt(E(2))}`);
const expect: Record<string, Status> = { 'w-001': 'confirmed', 'w-002': 'failed', 'w-003': 'failed', 'w-004': 'confirmed', 'w-005': 'failed', 'w-006': 'confirmed' };
const bad = Object.entries(expect).filter(([id, s]) => svc.all.get(id)?.status !== s);
if (bad.length) {
  console.error('E2E FAILED:', bad.map(([id, s]) => `${id} 期望 ${s} 实际 ${svc.all.get(id)?.status}`).join('; '));
  process.exit(1);
}
console.log('E2E OK');
