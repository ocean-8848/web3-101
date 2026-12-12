// 每日额度记账、审批预占、票据、签名器、审计日志
import { test } from "node:test";
import assert from "node:assert/strict";
import { recoverTransactionAddress, parseTransaction, decodeFunctionData, erc20Abi, type Hex } from "viem";
import type { Intent } from "../src/policy.ts";
import { verifyAuditLines } from "../src/audit.ts";
import { ANVIL_DEFAULT_KEY, resolvePrivateKey } from "../src/chain.ts";
import { setup, SELF, ALICE, BOB, DEPLOYMENT } from "./helpers.ts";

const dusd = (amount: string, to: string = BOB): Intent => ({ kind: "transfer_erc20", asset: "DUSD", amount, to, source: "test" });

test("每日额度：多笔累计、审批中预占、拒绝释放、第二天清零", () => {
  const s = setup();
  s.engine.evaluate(dusd("150")); // ALLOW → 150
  const r = s.engine.evaluate(dusd("250")); // REVIEW → 预占 250，合计 400
  assert.equal(r.decision.verdict, "REVIEW");
  assert.equal(s.engine.spentTodayUsd(), 400);
  s.engine.resolveReview(r.decision.id, false, "human"); // 人工拒绝 → 释放 250
  assert.equal(s.engine.spentTodayUsd(), 150);
  const r2 = s.engine.evaluate(dusd("280")); // REVIEW → 430
  assert.ok(s.engine.resolveReview(r2.decision.id, true, "human")); // 批准拿到票据，额度保持
  assert.equal(s.engine.spentTodayUsd(), 430);
  s.clk.advance(24 * 3600_000); // 到了第二天（UTC）
  assert.equal(s.engine.spentTodayUsd(), 0);
});

test("审批超时：过了 approvalTtlSec 再批准也拿不到票据，额度释放", () => {
  const s = setup();
  const r = s.engine.evaluate(dusd("250"));
  s.clk.advance((s.cfg.approvalTtlSec + 1) * 1000);
  assert.equal(s.engine.resolveReview(r.decision.id, true, "human"), undefined);
  assert.equal(s.engine.spentTodayUsd(), 0);
});

test("票据：只能用一次；意图被改动就作废", async () => {
  const s = setup();
  const i = dusd("10");
  const { ticket } = s.engine.evaluate(i);
  assert.ok(ticket);
  // 拿同一张票据签一笔“改了收款人”的交易 → 拒绝
  const bad = await s.signer.execute(ticket!, { ...i, to: ALICE });
  assert.deepEqual(bad, { status: "refused", reason: "INTENT_MISMATCH" });
  assert.equal(s.chain.sent.length, 0);
  // 票据已经作废，原意图也不能再用它
  const again = await s.signer.execute(ticket!, i);
  assert.deepEqual(again, { status: "refused", reason: "TICKET_UNKNOWN" });
  // 伪造的票据
  const forged = await s.signer.execute("00000000-0000-0000-0000-000000000000", i);
  assert.equal(forged.status, "refused");
});

test("签名器：有票据才签；签出的交易内容来自意图，签名者是 Agent 钱包", async () => {
  const s = setup();
  const i = dusd("12.5");
  const { ticket } = s.engine.evaluate(i);
  const r = await s.signer.execute(ticket!, i);
  assert.equal(r.status, "executed");
  assert.equal(s.chain.sent.length, 1);
  const raw = s.chain.sent[0] as Hex;
  assert.equal((await recoverTransactionAddress({ serializedTransaction: raw as any })).toLowerCase(), SELF.toLowerCase());
  const tx = parseTransaction(raw);
  assert.equal(tx.to?.toLowerCase(), DEPLOYMENT.token.toLowerCase());
  assert.equal(tx.chainId, 31337);
  const { args } = decodeFunctionData({ abi: erc20Abi, data: tx.data! });
  assert.deepEqual(args, [BOB, 12_500_000n]);
});

test("交易回滚：退还预占的额度", async () => {
  const s = setup();
  const i = dusd("100");
  const { ticket } = s.engine.evaluate(i);
  s.chain.revertNext = true;
  const r = await s.signer.execute(ticket!, i);
  assert.equal(r.status, "reverted");
  assert.equal(s.engine.spentTodayUsd(), 0);
});

test("审计日志：每个决定都有一行，带规则和理由；哈希链可校验，篡改可发现", () => {
  const s = setup();
  s.engine.evaluate(dusd("10"));
  s.engine.evaluate(dusd("10", "0xbad0000000000000000000000000000000000bad"));
  const decisions = s.audit.records.filter((r) => r.event === "policy.decision");
  assert.equal(decisions.length, 2);
  assert.equal(decisions[1].verdict, "DENY");
  assert.equal(decisions[1].rule, "R5_recipient_allowlist");
  assert.match((decisions[1].reasons as string[])[0], /不在白名单/);
  assert.equal(decisions[0].policyVersion, s.cfg.version);

  const lines = s.audit.records.map((r) => JSON.stringify(r));
  assert.equal(verifyAuditLines(lines), 0);
  const tampered = [...lines];
  tampered[0] = tampered[0].replace('"verdict":"ALLOW"', '"verdict":"DENY"');
  assert.equal(verifyAuditLines(tampered), 1);
});

test("私钥选择：anvil 默认私钥只在 31337 上可用", () => {
  assert.equal(resolvePrivateKey(31337, undefined), ANVIL_DEFAULT_KEY);
  assert.throws(() => resolvePrivateKey(11155111, undefined), /PRIVATE_KEY/);
  assert.throws(() => resolvePrivateKey(11155111, ANVIL_DEFAULT_KEY), /拒绝/);
  assert.throws(() => resolvePrivateKey(31337, "0x1234"), /格式/);
});
