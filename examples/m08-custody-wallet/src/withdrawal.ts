// 提币服务：状态机 + 风控 + nonce + 费用 + 签名 + 广播 + 确认（对应 M08.10 第 4 节、M08.11 第 8.3 节）
import { keccak256, type Address, type Hash, type Hex } from 'viem';
import { bumpFees, suggestFees, type Fees, type Tier } from './fees.ts';
import type { NonceManager } from './nonce.ts';
import type { Policy } from './policy.ts';

export type Status = 'requested' | 'risk_checked' | 'signed' | 'broadcast' | 'confirmed' | 'failed';

// 合法的状态转换。不在表里的转换一律抛错。broadcast → broadcast 表示“加速替换”。
export const NEXT: Record<Status, Status[]> = {
  requested: ['risk_checked', 'failed'],
  risk_checked: ['signed', 'failed'],
  signed: ['broadcast'],            // 已签名不能回退，也不能直接作废：只能广播（或重播）
  broadcast: ['broadcast', 'confirmed', 'failed'],
  confirmed: [],
  failed: [],
};

export interface Withdrawal {
  id: string;            // 业务方的 requestId，同时是幂等键
  to: Address;
  amount: bigint;        // wei
  status: Status;
  nonce?: number;
  fees?: Fees;
  raw?: Hex;             // 最近一次签好的交易（先保存，再广播）
  hashes: Hash[];        // 同一 nonce 的所有尝试；任何一个上链都算这笔提币
  reason?: string;
  history: { from: Status | null; to: Status; note?: string }[];
}

export function transition(w: Withdrawal, to: Status, note?: string): void {
  if (!NEXT[w.status].includes(to)) throw new Error(`非法状态转换: ${w.status} → ${to}`);
  w.history.push({ from: w.status, to, note });
  w.status = to;
}

// 链的接口。e2e 用 viem 实现（src/chain.ts），单元测试用内存假链实现。
export interface ChainPort {
  hotAddress: Address;
  baseFee(): Promise<bigint>;
  sign(tx: { to: Address; value: bigint; nonce: number; gas: bigint; fees: Fees }): Promise<Hex>;
  send(raw: Hex): Promise<Hash>;
  receipt(hash: Hash): Promise<'success' | 'reverted' | null>;
}

export const ETH_TRANSFER_GAS = 21_000n;

export class WithdrawalService {
  readonly all = new Map<string, Withdrawal>();

  constructor(private chain: ChainPort, private policy: Policy, private nonces: NonceManager, private tier: Tier = 'standard') {}

  // 1. 接单：同一个 id 重复提交，返回同一条记录，不会打两次款
  request(id: string, to: Address, amount: bigint): Withdrawal {
    const old = this.all.get(id);
    if (old) return old;
    const w: Withdrawal = { id, to, amount, status: 'requested', hashes: [], history: [{ from: null, to: 'requested' }] };
    this.all.set(id, w);
    return w;
  }

  // 2. 风控：不通过直接进入 failed，不会占用 nonce
  riskCheck(w: Withdrawal, now = new Date()): void {
    const r = this.policy.check(w.id, w.to, w.amount, now);
    if (r.ok) transition(w, 'risk_checked');
    else this.fail(w, r.reason);
  }

  // 3. 分配 nonce、算费用、签名。签名失败就归还 nonce 和每日额度。
  async sign(w: Withdrawal): Promise<void> {
    const nonce = await this.nonces.allocate(this.chain.hotAddress);
    try {
      const fees = suggestFees(await this.chain.baseFee(), this.tier);
      const raw = await this.chain.sign({ to: w.to, value: w.amount, nonce, gas: ETH_TRANSFER_GAS, fees });
      Object.assign(w, { nonce, fees, raw });
      w.hashes.push(keccak256(raw)); // 交易哈希 = keccak256(签好的交易字节)，广播前就能算出
      transition(w, 'signed', `nonce ${nonce}`);
    } catch (e) {
      if (!this.nonces.release(this.chain.hotAddress, nonce)) w.reason = `nonce ${nonce} 留下空洞，需要填洞`;
      this.fail(w, `签名失败: ${(e as Error).message}`);
    }
  }

  // 4. 广播。失败时保持 signed，稍后用同一份 raw 重播（同一笔交易重复广播是安全的）
  async broadcast(w: Withdrawal, now = Date.now()): Promise<void> {
    try {
      await this.chain.send(w.raw!);
    } catch (e) {
      w.reason = `广播失败，稍后重播: ${(e as Error).message}`;
      return; // 保持 signed，下次用同一份 raw 再试
    }
    this.nonces.track({ address: this.chain.hotAddress, nonce: w.nonce!, hash: w.hashes.at(-1)!, fees: w.fees!, sentAt: now });
    transition(w, 'broadcast', w.hashes.at(-1));
  }

  // 5. 确认：同一 nonce 的任何一次尝试上链，都结束这笔提币
  async confirm(w: Withdrawal): Promise<void> {
    for (const h of w.hashes) {
      const r = await this.chain.receipt(h);
      if (r === null) continue;
      this.nonces.done(this.chain.hotAddress, w.nonce!);
      if (r === 'success') transition(w, 'confirmed', h);
      else this.fail(w, `链上执行失败 ${h}`); // nonce 和 gas 已经消耗，额度不退
      return;
    }
  }

  // 加速：同一个 nonce、更高的费用，重新签名并广播。旧交易和新交易只有一笔会上链。
  async speedUp(w: Withdrawal, now = Date.now()): Promise<void> {
    if (w.status !== 'broadcast') throw new Error(`只有 broadcast 状态可以加速，当前 ${w.status}`);
    const fees = bumpFees(w.fees!, await this.chain.baseFee());
    const raw = await this.chain.sign({ to: w.to, value: w.amount, nonce: w.nonce!, gas: ETH_TRANSFER_GAS, fees });
    await this.chain.send(raw);
    Object.assign(w, { fees, raw });
    w.hashes.push(keccak256(raw));
    this.nonces.track({ address: this.chain.hotAddress, nonce: w.nonce!, hash: w.hashes.at(-1)!, fees, sentAt: now });
    transition(w, 'broadcast', `加速 ${w.hashes.at(-1)}`);
  }

  // 一次走完 requested → risk_checked → signed → broadcast
  async submit(id: string, to: Address, amount: bigint): Promise<Withdrawal> {
    const w = this.request(id, to, amount);
    if (w.status === 'requested') this.riskCheck(w);
    if (w.status === 'risk_checked') await this.sign(w);
    if (w.status === 'signed') await this.broadcast(w);
    return w;
  }

  private fail(w: Withdrawal, reason: string): void {
    const beforeBroadcast = w.status !== 'broadcast';
    transition(w, 'failed', reason);
    w.reason = w.reason ? `${reason}；${w.reason}` : reason;
    if (beforeBroadcast) this.policy.limiter.release(w.id); // 钱没离开热钱包：退回每日额度
  }
}
