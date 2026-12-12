// signer.ts —— 签名器：唯一持有私钥的模块。
// 它只做一件事：拿到策略引擎发的放行票据 + 意图，核对通过后，自己把意图编码成交易、签名、广播。
// 它不接受任何人传进来的 calldata，所以工具和 Agent 无法让它签“别的东西”。
import { encodeFunctionData, erc20Abi, getAddress, parseEther, parseUnits, type Address, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import type { ChainIO } from "./chain.ts";
import type { PolicyEngine, Intent } from "./policy.ts";
import type { AuditLog } from "./audit.ts";
import { mockDexAbi } from "./contracts.ts";

export type Deployment = { token: Address; tokenDecimals: number; dex: Address };

export type ExecResult =
  | { status: "executed"; txHash: Hex; blockNumber: string }
  | { status: "reverted"; txHash: Hex }
  | { status: "refused"; reason: string };

/** 把意图编码成一笔交易。地址都来自部署配置，不来自 Agent。 */
export function buildCall(intent: Intent, d: Deployment): { to: Address; data?: Hex; value: bigint } {
  switch (intent.kind) {
    case "send_eth":
      return { to: getAddress(intent.to), value: parseEther(intent.amount) };
    case "transfer_erc20":
      return {
        to: d.token,
        value: 0n,
        data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [getAddress(intent.to), parseUnits(intent.amount, d.tokenDecimals)] }),
      };
    case "swap_eth_for_token":
      return {
        to: d.dex,
        value: parseEther(intent.amount),
        data: encodeFunctionData({ abi: mockDexAbi, functionName: "swapExactEthForToken", args: [parseUnits(intent.minOut ?? "0", d.tokenDecimals), getAddress(intent.to)] }),
      };
    default:
      throw new Error("未知的操作种类：" + intent.kind);
  }
}

export function createPolicySigner(opts: { privateKey: Hex; engine: PolicyEngine; io: ChainIO; audit: AuditLog; deployment: Deployment }) {
  // 私钥只存在这个闭包里：不导出、不打印、不写日志
  const account = privateKeyToAccount(opts.privateKey);
  const { engine, io, audit, deployment } = opts;

  return {
    address: account.address,

    /** 只有带着有效票据、且意图与票据完全一致时才签名 */
    async execute(ticket: string, intent: Intent): Promise<ExecResult> {
      const r = engine.redeem(ticket, intent);
      if (!r.ok) {
        audit.write({ event: "signer.refused", reason: r.reason, intent });
        return { status: "refused", reason: r.reason };
      }
      const call = buildCall(intent, deployment);
      try {
        const [nonce, fees, gas] = await Promise.all([
          io.getNonce(account.address),
          io.getFees(),
          io.estimateGas({ from: account.address, ...call }),
        ]);
        const raw = await account.signTransaction({ chainId: io.chainId, type: "eip1559", nonce, gas, ...fees, ...call });
        const txHash = await io.sendRaw(raw);
        audit.write({ event: "signer.signed", decisionId: r.decisionId, txHash, to: call.to, value: call.value, nonce });
        const rc = await io.waitForReceipt(txHash);
        audit.write({ event: "tx.receipt", decisionId: r.decisionId, txHash, status: rc.status, blockNumber: rc.blockNumber });
        if (rc.status !== "success") {
          engine.refund(r.decisionId, r.day, r.usdCents);
          return { status: "reverted", txHash };
        }
        return { status: "executed", txHash, blockNumber: rc.blockNumber.toString() };
      } catch (e) {
        // 估算 gas 失败（例如会回滚）或广播失败：没有上链，退还额度
        engine.refund(r.decisionId, r.day, r.usdCents);
        const reason = "SEND_FAILED: " + String((e as Error).message ?? e).split("\n")[0];
        audit.write({ event: "signer.failed", decisionId: r.decisionId, reason });
        return { status: "refused", reason };
      }
    },
  };
}

export type PolicySigner = ReturnType<typeof createPolicySigner>;
