// 策略规则：每条规则 放行 + 拒绝 + 边界
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Intent } from "../src/policy.ts";
import { setup, cfg as loadCfg, SELF, ALICE, BOB } from "./helpers.ts";

const eth = (amount: string, to: string = ALICE): Intent => ({ kind: "send_eth", asset: "ETH", amount, to, source: "test" });
const dusd = (amount: string, to: string = BOB, asset = "DUSD"): Intent => ({ kind: "transfer_erc20", asset, amount, to, source: "test" });
const swap = (amount: string, minOut: string, to: string = SELF): Intent => ({ kind: "swap_eth_for_token", asset: "ETH", buy: "DUSD", amount, minOut, to, source: "test" });

const verdict = (i: Intent, s = setup()) => {
  const { decision } = s.engine.evaluate(i);
  return decision.verdict + " " + decision.rule;
};

test("R1 限流：窗口内第 10 次放行，第 11 次拒绝；窗口过去后恢复", () => {
  const s = setup();
  for (let i = 0; i < 10; i++) assert.equal(verdict(dusd("1"), s), "ALLOW ALL_PASSED");
  assert.equal(verdict(dusd("1"), s), "DENY R1_rate_limit");
  s.clk.advance(60_000); // 60 秒窗口整个滑过
  assert.equal(verdict(dusd("1"), s), "ALLOW ALL_PASSED");
});

test("R2 操作种类白名单：未知种类默认拒绝", () => {
  assert.equal(verdict(eth("0.01")), "ALLOW ALL_PASSED");
  assert.equal(verdict({ ...eth("0.01"), kind: "approve_unlimited" }), "DENY R2_kind_allowlist");
});

test("R3 资产白名单：只能转 DUSD；兑换只能买 DUSD", () => {
  assert.equal(verdict(dusd("10")), "ALLOW ALL_PASSED");
  assert.equal(verdict(dusd("10", BOB, "USDT")), "DENY R3_asset_allowlist");
  assert.equal(verdict({ ...swap("0.01", "30"), buy: "SHIB" }), "DENY R3_asset_allowlist");
});

test("R4 金额：必须是正的十进制数", () => {
  assert.equal(verdict(eth("0.000001")), "ALLOW ALL_PASSED");
  assert.equal(verdict(eth("0")), "DENY R4_amount_invalid");
  assert.equal(verdict(eth("-1")), "DENY R4_amount_invalid");
  assert.equal(verdict(eth("1e3")), "DENY R4_amount_invalid");
});

test("R5 收款白名单：白名单地址放行（大小写无关），陌生地址拒绝；兑换只能发回自己", () => {
  assert.equal(verdict(eth("0.01", ALICE.toLowerCase())), "ALLOW ALL_PASSED");
  assert.equal(verdict(eth("0.01", "0xbad0000000000000000000000000000000000bad")), "DENY R5_recipient_allowlist");
  assert.equal(verdict(eth("0.01", "not-an-address")), "DENY R5_recipient_allowlist");
  assert.equal(verdict(swap("0.01", "29.9")), "ALLOW ALL_PASSED");
  assert.equal(verdict(swap("0.01", "29.9", ALICE)), "DENY R5_recipient_allowlist");
});

test("R6 滑点：用配置价格算应得数量；正好 100 bps 放行，101 bps 拒绝", () => {
  // 0.03 ETH × 3000 = 90 DUSD；100 bps → 89.1；101 bps → 89.091
  assert.equal(verdict(swap("0.03", "90")), "ALLOW ALL_PASSED");
  assert.equal(verdict(swap("0.03", "89.1")), "ALLOW ALL_PASSED");
  assert.equal(verdict(swap("0.03", "89.091")), "DENY R6_max_slippage");
  assert.equal(verdict({ ...swap("0.03", "90"), minOut: undefined }), "DENY R6_max_slippage");
});

test("R7 单笔上限：$300.00 不拒绝（进入审批），$300.01 拒绝", () => {
  assert.equal(verdict(dusd("300")), "REVIEW R9_human_approval");
  assert.equal(verdict(dusd("300.01")), "DENY R7_per_tx_limit");
  assert.equal(verdict(eth("0.11")), "DENY R7_per_tx_limit"); // 0.11 × 3000 = $330
});

test("R9 人工审批阈值：$199.99 直接放行，$200.00 需要审批", () => {
  assert.equal(verdict(dusd("199.99")), "ALLOW ALL_PASSED");
  assert.equal(verdict(dusd("200")), "REVIEW R9_human_approval");
});

test("R8 每日上限：用满正好 $1000 可以，多 1 分钱就拒绝", () => {
  const s = setup();
  for (const a of ["190", "190", "190", "190", "190"]) assert.equal(verdict(dusd(a), s), "ALLOW ALL_PASSED"); // $950
  assert.equal(verdict(dusd("50.01"), s), "DENY R8_daily_limit");
  assert.equal(verdict(dusd("50"), s), "ALLOW ALL_PASSED");
  assert.equal(s.engine.spentTodayUsd(), 1000);
  assert.equal(verdict(dusd("0.01"), s), "DENY R8_daily_limit");
});

test("配置校验：审批阈值大于单笔上限时启动失败", async () => {
  const { normalizeConfig } = await import("../src/config.ts");
  const c = loadCfg();
  c.limits.approvalUsd = 500;
  assert.throws(() => normalizeConfig(c), /approvalUsd/);
});
