// 测试辅助：内存版链（不需要节点）+ 一套组装好的上下文
import { keccak256, type Address, type Hex } from "viem";
import { loadPolicyConfig, type PolicyConfig } from "../src/config.ts";
import { AuditLog } from "../src/audit.ts";
import { PolicyEngine } from "../src/policy.ts";
import { createPolicySigner, type Deployment } from "../src/signer.ts";
import { mockQuote, type ToolContext } from "../src/tools.ts";
import { ANVIL_DEFAULT_KEY, type ChainIO } from "../src/chain.ts";
import { fileURLToPath } from "node:url";

export const SELF: Address = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"; // anvil 0 号账户
export const ALICE: Address = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
export const BOB: Address = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
export const DEPLOYMENT: Deployment = { token: "0x5FbDB2315678afecb367f032d93F642f64180aa3", tokenDecimals: 6, dex: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512" };

export const cfg = (): PolicyConfig => loadPolicyConfig(fileURLToPath(new URL("../policy.config.json", import.meta.url)));

/** 可控的时钟：测试里手动拨动时间 */
export function clock(start = Date.parse("2026-12-12T08:00:00Z")) {
  let t = start;
  return { now: () => t, advance: (ms: number) => (t += ms) };
}

export class FakeChain implements ChainIO {
  chainId = 31337;
  sent: Hex[] = []; // 收到的已签名原始交易
  revertNext = false;
  private nonce = 0;
  async getEthBalance() { return 10n ** 22n; }
  async getTokenBalance() { return 1_000n * 10n ** 6n; }
  async getNonce() { return this.nonce; }
  async getFees() { return { maxFeePerGas: 2_000_000_000n, maxPriorityFeePerGas: 1_000_000_000n }; }
  async estimateGas() { return 60_000n; }
  async sendRaw(raw: Hex) { this.sent.push(raw); this.nonce++; return keccak256(raw); }
  async waitForReceipt() {
    const status = this.revertNext ? ("reverted" as const) : ("success" as const);
    this.revertNext = false;
    return { status, blockNumber: BigInt(this.sent.length) };
  }
}

export function setup(opts: { approve?: boolean; config?: PolicyConfig } = {}) {
  const c = opts.config ?? cfg();
  const clk = clock();
  const audit = new AuditLog(null, () => new Date(clk.now()));
  const engine = new PolicyEngine(c, SELF, audit, clk.now);
  const chain = new FakeChain();
  const signer = createPolicySigner({ privateKey: ANVIL_DEFAULT_KEY, engine, io: chain, audit, deployment: DEPLOYMENT });
  const ctx: ToolContext = {
    io: chain, engine, signer, audit, deployment: DEPLOYMENT, source: "test",
    quote: mockQuote(c.prices),
    approve: async () => opts.approve ?? true,
  };
  return { cfg: c, clk, audit, engine, chain, signer, ctx };
}
