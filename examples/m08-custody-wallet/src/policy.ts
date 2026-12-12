// 风控策略：单笔限额、每日限额、地址白名单（全部是示例值，见 M08.10 状态机中的 RISK 步骤）
import { getAddress, type Address } from 'viem';

export interface PolicyConfig {
  perTxLimit: bigint;      // 单笔上限（wei）
  dailyLimit: bigint;      // 每日（UTC）累计上限（wei）
  allowlist: Address[];    // 收款地址白名单
}

export type PolicyResult = { ok: true } | { ok: false; reason: string };

// 每日限额计数器：按提币 id 幂等扣减。同一笔提币重试风控，不会重复占用额度。
export class DailyLimiter {
  private used = new Map<string, bigint>();                       // 日期 → 已用额度
  private byId = new Map<string, { day: string; amount: bigint }>(); // 提币 id → 占用记录

  constructor(private limit: bigint) {}

  static dayOf(now: Date): string {
    return now.toISOString().slice(0, 10); // 2026-12-12（UTC）
  }

  usedOn(day: string): bigint {
    return this.used.get(day) ?? 0n;
  }

  // 额度够就占用并返回 true；同一 id 第二次调用直接返回 true
  consume(id: string, amount: bigint, now: Date): boolean {
    if (this.byId.has(id)) return true;
    const day = DailyLimiter.dayOf(now);
    const next = this.usedOn(day) + amount;
    if (next > this.limit) return false;
    this.used.set(day, next);
    this.byId.set(id, { day, amount });
    return true;
  }

  // 提币在广播前失败：退回额度。广播后失败不退（资金可能已经离开）。
  release(id: string): void {
    const r = this.byId.get(id);
    if (!r) return;
    this.used.set(r.day, this.usedOn(r.day) - r.amount);
    this.byId.delete(id);
  }
}

export class Policy {
  private allow: Set<string>;
  readonly limiter: DailyLimiter;

  constructor(private cfg: PolicyConfig) {
    this.allow = new Set(cfg.allowlist.map((a) => getAddress(a)));
    this.limiter = new DailyLimiter(cfg.dailyLimit);
  }

  // 检查顺序：金额合法 → 白名单 → 单笔限额 → 每日限额（最后一步才占用额度）
  check(id: string, to: Address, amount: bigint, now = new Date()): PolicyResult {
    if (amount <= 0n) return { ok: false, reason: '金额必须大于 0' };
    if (!this.allow.has(getAddress(to))) return { ok: false, reason: `地址不在白名单: ${to}` };
    if (amount > this.cfg.perTxLimit) return { ok: false, reason: '超过单笔限额' };
    if (!this.limiter.consume(id, amount, now)) return { ok: false, reason: '超过每日限额' };
    return { ok: true };
  }
}
