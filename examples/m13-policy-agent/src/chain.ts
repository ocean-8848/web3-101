// chain.ts —— 链访问层：只读查询、广播已签名交易、等回执。这里没有私钥。
// 测试里用一个内存版的 ChainIO 代替它，所以单元测试不需要节点。
import { createPublicClient, http, erc20Abi, type Address, type Hex, type PublicClient } from "viem";

export const ANVIL_CHAIN_ID = 31337;
// anvil 的 0 号默认测试私钥：全世界都知道，只能在本地链上用
export const ANVIL_DEFAULT_KEY: Hex = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

export interface ChainIO {
  chainId: number;
  getEthBalance(addr: Address): Promise<bigint>;
  getTokenBalance(token: Address, addr: Address): Promise<bigint>;
  getNonce(addr: Address): Promise<number>;
  getFees(): Promise<{ maxFeePerGas: bigint; maxPriorityFeePerGas: bigint }>;
  estimateGas(tx: { from: Address; to: Address; data?: Hex; value?: bigint }): Promise<bigint>;
  sendRaw(raw: Hex): Promise<Hex>;
  waitForReceipt(hash: Hex): Promise<{ status: "success" | "reverted"; blockNumber: bigint }>;
}

/**
 * 选私钥：
 * - 没填 PRIVATE_KEY：只有 31337（anvil）允许使用默认测试私钥，其他链直接拒绝；
 * - 填了 anvil 默认私钥却连到别的链：拒绝（那把私钥是公开的，上面的钱谁都能拿走）。
 */
export function resolvePrivateKey(chainId: number, envKey: string | undefined): Hex {
  if (!envKey) {
    if (chainId !== ANVIL_CHAIN_ID) throw new Error(`chain id ${chainId} 不是 anvil（31337）：请设置 PRIVATE_KEY（只放少量测试币）`);
    return ANVIL_DEFAULT_KEY;
  }
  if (!/^0x[0-9a-fA-F]{64}$/.test(envKey)) throw new Error("PRIVATE_KEY 格式不对：需要 0x 加 64 个十六进制字符");
  if (envKey.toLowerCase() === ANVIL_DEFAULT_KEY && chainId !== ANVIL_CHAIN_ID)
    throw new Error(`拒绝在 chain id ${chainId} 上使用 anvil 默认私钥`);
  return envKey as Hex;
}

export function createChainIO(client: PublicClient, chainId: number): ChainIO {
  return {
    chainId,
    getEthBalance: (addr) => client.getBalance({ address: addr }),
    getTokenBalance: (token, addr) => client.readContract({ address: token, abi: erc20Abi, functionName: "balanceOf", args: [addr] }),
    getNonce: (addr) => client.getTransactionCount({ address: addr, blockTag: "pending" }),
    getFees: async () => {
      const f = await client.estimateFeesPerGas();
      return { maxFeePerGas: f.maxFeePerGas, maxPriorityFeePerGas: f.maxPriorityFeePerGas };
    },
    estimateGas: (tx) => client.estimateGas({ account: tx.from, to: tx.to, data: tx.data, value: tx.value }),
    sendRaw: (raw) => client.sendRawTransaction({ serializedTransaction: raw }),
    waitForReceipt: async (hash) => {
      const r = await client.waitForTransactionReceipt({ hash });
      return { status: r.status, blockNumber: r.blockNumber };
    },
  };
}

export async function connect(rpcUrl: string): Promise<{ client: PublicClient; chainId: number }> {
  const client = createPublicClient({ transport: http(rpcUrl) }) as PublicClient;
  const chainId = await client.getChainId();
  return { client, chainId };
}
