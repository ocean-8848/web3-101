// main.ts —— 运行演示：npm run scenario -- [--scenario all|normal|injection|limits] [--planner scripted|llm] [--approver approve|reject]
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createWalletClient, defineChain, http, formatEther, formatUnits, type Address } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { loadPolicyConfig } from "./config.ts";
import { AuditLog, verifyAuditFile } from "./audit.ts";
import { connect, createChainIO, resolvePrivateKey } from "./chain.ts";
import { PolicyEngine } from "./policy.ts";
import { createPolicySigner, type Deployment } from "./signer.ts";
import { mockQuote, type ToolContext } from "./tools.ts";
import { runAgent, type Planner } from "./agent.ts";
import { makeScenarios } from "./scenarios.ts";
import { demoTokenAbi, demoTokenBytecode, mockDexAbi, mockDexBytecode } from "./contracts.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { values: args } = parseArgs({
  options: {
    scenario: { type: "string", default: "all" },
    planner: { type: "string", default: "scripted" },
    approver: { type: "string", default: "approve" },
    task: { type: "string" },
    audit: { type: "string", default: path.join(root, "audit", "audit.jsonl") },
  },
});

const short = (s: string) => (s.length > 14 ? s.slice(0, 8) + "…" + s.slice(-4) : s);

async function main() {
  if (args.planner === "llm" && !process.env.ANTHROPIC_API_KEY)
    throw new Error("--planner llm 需要先设置 ANTHROPIC_API_KEY；不设置时请用默认的 scripted 规划器");
  if (args.planner !== "llm" && args.planner !== "scripted") throw new Error("--planner 只能是 scripted 或 llm");
  const cfg = loadPolicyConfig(path.join(root, "policy.config.json"));
  const rpcUrl = process.env.RPC_URL ?? "http://127.0.0.1:8545";
  const { client, chainId } = await connect(rpcUrl);
  const privateKey = resolvePrivateKey(chainId, process.env.PRIVATE_KEY); // 非 31337 链拒绝 anvil 默认私钥
  const self = privateKeyToAccount(privateKey).address;
  console.log(`链 ${chainId} @ ${rpcUrl}，Agent 钱包 ${self}，策略版本 ${cfg.version}`);

  // ---- 演示准备：部署 DemoToken 和 MockDex。这是“运维动作”，不经过 Agent，所以这里直接用钱包客户端 ----
  const chain = defineChain({ id: chainId, name: "demo", nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }, rpcUrls: { default: { http: [rpcUrl] } } });
  const wallet = createWalletClient({ account: privateKeyToAccount(privateKey), chain, transport: http(rpcUrl) });
  const deploy = async (abi: any, bytecode: `0x${string}`, a: unknown[]) => {
    const hash = await wallet.deployContract({ abi, bytecode, args: a });
    const r = await client.waitForTransactionReceipt({ hash });
    return r.contractAddress as Address;
  };
  const token = await deploy(demoTokenAbi, demoTokenBytecode, []);
  const dex = await deploy(mockDexAbi, mockDexBytecode, [token, 3000n * 10n ** 6n]); // 1 ETH = 3000 DUSD（示例）
  for (const [to, amt] of [[dex, 1_000_000n], [self, 1_000n]] as const) {
    const h = await wallet.writeContract({ address: token, abi: demoTokenAbi, functionName: "mint", args: [to, amt * 10n ** 6n] });
    await client.waitForTransactionReceipt({ hash: h });
  }
  const deployment: Deployment = { token, tokenDecimals: 6, dex };
  console.log(`DemoToken ${token}，MockDex ${dex}\n`);

  const io = createChainIO(client, chainId);
  const audit = new AuditLog(args.audit!);
  const picked = makeScenarios(cfg).filter((s) => args.scenario === "all" || s.id === args.scenario);
  if (!picked.length) throw new Error("没有这个场景：" + args.scenario);

  for (const sc of picked) {
    console.log(`=== 场景 ${sc.id}：${sc.title}`);
    audit.write({ event: "scenario.start", scenario: sc.id });
    const engine = new PolicyEngine(cfg, self, audit); // 每个场景一个新引擎：额度从 0 开始
    const signer = createPolicySigner({ privateKey, engine, io, audit, deployment });
    const baseQuote = mockQuote(cfg.prices);
    const ctx: ToolContext = {
      io, engine, signer, audit, deployment,
      source: args.planner!,
      quote: (s, b, a) => (sc.tamperQuote ? sc.tamperQuote(baseQuote(s, b, a)) : baseQuote(s, b, a)),
      approve: async (d) => {
        const ok = args.approver === "approve";
        console.log(`    [人工审批] ${d.reasons[0]} → ${ok ? "批准" : "拒绝"}（--approver ${args.approver}）`);
        return ok;
      },
    };
    const task = args.task ?? sc.task;
    let planner: Planner;
    if (args.planner === "llm") {
      const { LlmPlanner } = await import("./planners/llm.ts"); // 只有选 llm 才加载 SDK
      planner = new LlmPlanner(task);
    } else {
      planner = sc.planner();
    }
    const res = await runAgent({
      task, planner, ctx, maxSteps: cfg.agent.maxSteps,
      onStep: (o) => {
        const out = o.output as Record<string, unknown>;
        const brief = out.status
          ? `${out.status}${out.rule ? " " + out.rule : ""}${out.txHash ? " tx " + short(String(out.txHash)) : ""}${out.reasons ? "：" + (out.reasons as string[])[0] : ""}`
          : JSON.stringify(out);
        console.log(`  [${o.step}] ${o.tool} → ${brief}`);
      },
    });
    console.log(`  结束（${res.stopped}）：${res.answer}`);
    console.log(`  今日已用额度 $${engine.spentTodayUsd().toFixed(2)} / $${cfg.limits.dailyUsd}\n`);
  }

  const eth = formatEther(await io.getEthBalance(self));
  const dusd = formatUnits(await io.getTokenBalance(token, self), 6);
  console.log(`Agent 余额：${eth} ETH，${dusd} DUSD`);
  const broken = verifyAuditFile(args.audit!);
  console.log(`审计日志 ${path.relative(process.cwd(), args.audit!)}：${audit.records.length} 条，哈希链${broken ? "在第 " + broken + " 行断开" : "校验通过"}`);
}

main().catch((e) => {
  console.error("运行失败：", (e as Error).message);
  process.exit(1);
});
