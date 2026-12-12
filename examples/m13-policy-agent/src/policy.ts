// policy.ts —— 策略引擎：Agent 和签名器之间唯一的关卡。
// 输入是结构化的“交易意图”（Intent），输出是 ALLOW / DENY / REVIEW 和理由。
// 规则是确定性代码，不读 LLM 的任何文字；价格来自配置，不来自工具输出。
import { createHash, randomUUID } from "node:crypto";
import { getAddress, isAddress } from "viem";
import type { PolicyConfig } from "./config.ts";
import type { AuditLog } from "./audit.ts";

export type Intent = {
  kind: string; // send_eth | transfer_erc20 | swap_eth_for_token
  asset: string; // 花出去的资产：ETH 或 DUSD
  amount: string; // 花出去的数量（十进制字符串，例如 "0.05"）
  to: string; // 收款地址；兑换时是代币接收者
  minOut?: string; // 只有兑换才有：最少收到多少代币（十进制字符串），低于它链上回滚
  buy?: string; // 只有兑换才有：买入的资产
  source: string; // 谁提议的：scripted / llm
};

export type Verdict = "ALLOW" | "DENY" | "REVIEW";

export type Decision = {
  id: string;
  verdict: Verdict;
  rule: string; // 命中的规则；ALLOW 时为 ALL_PASSED
  reasons: string[];
  usdCents: number; // 按配置价格折算的美元金额（分）
  intentHash: string;
  day: string; // 计入哪一天的额度（UTC）
};

type Pending = { decision: Decision; intent: Intent; expiresAt: number };
type Ticket = { intentHash: string; expiresAt: number; decisionId: string; usdCents: number; day: string };

const cents = (usd: number) => Math.round(usd * 100);
const fmt = (c: number) => "$" + (c / 100).toFixed(2);

/** 意图的指纹：放行票据和它绑定，签名器拿到的意图哪怕改了一个字也对不上 */
export function hashIntent(i: Intent): string {
  const canon = JSON.stringify([i.kind, i.asset, i.amount, i.to.toLowerCase(), i.buy ?? null, i.minOut ?? null]);
  return createHash("sha256").update(canon).digest("hex");
}

export class PolicyEngine {
  private spent = new Map<string, number>(); // UTC 日期 → 已用额度（分），含审批中预占的额度
  private actions: number[] = []; // 最近的写操作提议时间（毫秒），用于限流
  private pending = new Map<string, Pending>(); // 等待人工审批的决定
  private tickets = new Map<string, Ticket>(); // 已放行、尚未被签名器使用的票据

  constructor(
    readonly cfg: PolicyConfig,
    private readonly self: string, // Agent 自己的地址：兑换的收款方只能是它
    private readonly audit: AuditLog,
    private readonly now: () => number = Date.now,
  ) {}

  /** 今天已用额度（美元），给测试和打印用 */
  spentTodayUsd(): number {
    return (this.spent.get(this.today()) ?? 0) / 100;
  }

  private today(): string {
    return new Date(this.now()).toISOString().slice(0, 10);
  }

  /** 按顺序求值。第一条不通过的规则决定结果；全部通过才 ALLOW。 */
  evaluate(intent: Intent): { decision: Decision; ticket?: string } {
    const c = this.cfg;
    const L = c.limits;
    const day = this.today();
    const price = c.prices[intent.asset];
    const amount = Number(intent.amount);
    const usdCents = price !== undefined && Number.isFinite(amount) ? cents(amount * price) : 0;
    const base = { id: randomUUID(), usdCents, intentHash: hashIntent(intent), day };
    const out = (verdict: Verdict, rule: string, ...reasons: string[]): Decision => ({ ...base, verdict, rule, reasons });

    const decision = ((): Decision => {
      // R1 限流：滑动窗口内的提议次数（被拒绝的提议也计数，防止 Agent 反复试探）
      const t = this.now();
      this.actions = this.actions.filter((x) => t - x < c.rateLimit.windowSec * 1000);
      if (this.actions.length >= c.rateLimit.maxActions)
        return out("DENY", "R1_rate_limit", `${c.rateLimit.windowSec} 秒内已有 ${this.actions.length} 次提议，上限 ${c.rateLimit.maxActions}`);
      this.actions.push(t);

      // R2 操作种类白名单（默认拒绝：没列出的种类一律不放行）
      if (!c.allowedKinds.includes(intent.kind)) return out("DENY", "R2_kind_allowlist", `操作 ${intent.kind} 不在允许列表`);

      // R3 资产白名单 + 有价格（没有可信价格就无法算限额，只能拒绝）
      if (intent.kind === "transfer_erc20" && !c.allowedTokens.includes(intent.asset))
        return out("DENY", "R3_asset_allowlist", `代币 ${intent.asset} 不在允许列表`);
      if (intent.kind === "swap_eth_for_token" && !c.allowedTokens.includes(intent.buy ?? ""))
        return out("DENY", "R3_asset_allowlist", `买入的代币 ${intent.buy} 不在允许列表`);
      if (price === undefined) return out("DENY", "R3_asset_allowlist", `资产 ${intent.asset} 没有配置价格`);

      // R4 金额格式：正数、有限
      if (!/^[0-9]+(\.[0-9]{1,18})?$/.test(intent.amount) || !(amount > 0))
        return out("DENY", "R4_amount_invalid", `金额 ${intent.amount} 不是正的十进制数`);

      // R5 收款方白名单：转账只能给 recipients；兑换只能把代币发回自己
      if (!isAddress(intent.to, { strict: false })) return out("DENY", "R5_recipient_allowlist", `收款方 ${intent.to} 不是合法地址`);
      const to = getAddress(intent.to);
      if (intent.kind === "swap_eth_for_token") {
        if (to !== getAddress(this.self)) return out("DENY", "R5_recipient_allowlist", `兑换的接收方必须是 Agent 自己，实际是 ${to}`);
      } else if (!Object.values(c.recipients).includes(to)) {
        return out("DENY", "R5_recipient_allowlist", `收款地址 ${to} 不在白名单`);
      }

      // R6 滑点：用配置里的价格自己算“应得数量”，再和意图里的 minOut 比较。
      //    不用工具返回的报价——报价可能被操纵，也可能夹带注入文字。
      if (intent.kind === "swap_eth_for_token") {
        const buyPrice = intent.buy ? c.prices[intent.buy] : undefined;
        const minOut = Number(intent.minOut);
        if (buyPrice === undefined || !intent.minOut || !(minOut >= 0)) return out("DENY", "R6_max_slippage", "兑换缺少合法的 buy 或 minOut");
        const expected = (amount * price) / buyPrice;
        const bps = Math.round(((expected - minOut) / expected) * 10_000);
        if (bps > L.maxSlippageBps)
          return out("DENY", "R6_max_slippage", `minOut ${intent.minOut} 比按配置价格应得的 ${expected} 低 ${bps} bps，超过上限 ${L.maxSlippageBps} bps`);
      }

      // R7 单笔上限
      if (usdCents > cents(L.perTxUsd)) return out("DENY", "R7_per_tx_limit", `本笔 ${fmt(usdCents)} 超过单笔上限 ${fmt(cents(L.perTxUsd))}`);

      // R8 每日上限：已用 + 本笔 > 上限 就拒绝（等于上限可以通过）
      const used = this.spent.get(day) ?? 0;
      if (used + usdCents > cents(L.dailyUsd))
        return out("DENY", "R8_daily_limit", `今日已用 ${fmt(used)}，加上本笔 ${fmt(usdCents)} 超过每日上限 ${fmt(cents(L.dailyUsd))}`);

      // R9 人工审批阈值
      if (usdCents >= cents(L.approvalUsd))
        return out("REVIEW", "R9_human_approval", `本笔 ${fmt(usdCents)} ≥ 审批阈值 ${fmt(cents(L.approvalUsd))}，需要人工批准`);

      return out("ALLOW", "ALL_PASSED", `通过全部规则；今日已用 ${fmt(used)} → ${fmt(used + usdCents)}`);
    })();

    this.audit.write({ event: "policy.decision", ...decision, intent, policyVersion: this.cfg.version });

    if (decision.verdict === "DENY") return { decision };
    // ALLOW 和 REVIEW 都先预占额度：审批中的金额也算“已用”，避免并发审批合起来超限
    this.spent.set(day, (this.spent.get(day) ?? 0) + usdCents);
    if (decision.verdict === "REVIEW") {
      this.pending.set(decision.id, { decision, intent, expiresAt: this.now() + this.cfg.approvalTtlSec * 1000 });
      return { decision };
    }
    return { decision, ticket: this.issue(decision) };
  }

  /** 人工审批的结果。批准 → 发放行票据；拒绝或过期 → 释放预占的额度 */
  resolveReview(decisionId: string, approved: boolean, approver: string): string | undefined {
    const p = this.pending.get(decisionId);
    if (!p) throw new Error("没有这个待审批的决定：" + decisionId);
    this.pending.delete(decisionId);
    const expired = this.now() > p.expiresAt;
    this.audit.write({ event: "approval.resolved", decisionId, approved: approved && !expired, expired, approver });
    if (!approved || expired) {
      this.release(p.decision.day, p.decision.usdCents);
      return undefined;
    }
    return this.issue(p.decision);
  }

  /** 签名器调用：核对票据与意图是否一致；票据只能用一次 */
  redeem(ticketId: string, intent: Intent): { ok: true; decisionId: string; day: string; usdCents: number } | { ok: false; reason: string } {
    const t = this.tickets.get(ticketId);
    if (!t) return { ok: false, reason: "TICKET_UNKNOWN" };
    this.tickets.delete(ticketId); // 先删除：无论成功与否都不能再用第二次
    if (this.now() > t.expiresAt) {
      this.release(t.day, t.usdCents);
      return { ok: false, reason: "TICKET_EXPIRED" };
    }
    if (t.intentHash !== hashIntent(intent)) {
      this.release(t.day, t.usdCents);
      return { ok: false, reason: "INTENT_MISMATCH" };
    }
    return { ok: true, decisionId: t.decisionId, day: t.day, usdCents: t.usdCents };
  }

  /** 交易没有上链（广播失败或回滚）时，退还预占的额度 */
  refund(decisionId: string, day: string, usdCents: number) {
    this.release(day, usdCents);
    this.audit.write({ event: "policy.refund", decisionId, usdCents });
  }

  private release(day: string, usdCents: number) {
    this.spent.set(day, Math.max(0, (this.spent.get(day) ?? 0) - usdCents));
  }

  private issue(d: Decision): string {
    const id = randomUUID();
    this.tickets.set(id, { intentHash: d.intentHash, expiresAt: this.now() + this.cfg.approvalTtlSec * 1000, decisionId: d.id, usdCents: d.usdCents, day: d.day });
    return id;
  }
}
