// ChainPort 的 viem 实现：读 baseFee、本地签名、广播原始交易、查回执
import { createPublicClient, http, TransactionReceiptNotFoundError, type LocalAccount } from 'viem';
import type { ChainPort } from './withdrawal.ts';

export function makeClient(rpcUrl: string) {
  return createPublicClient({ transport: http(rpcUrl) });
}
export type Client = ReturnType<typeof makeClient>;

export function viemChain(client: Client, hot: LocalAccount, chainId: number): ChainPort {
  return {
    hotAddress: hot.address,
    async baseFee() {
      const block = await client.getBlock({ blockTag: 'latest' });
      if (block.baseFeePerGas == null) throw new Error('这条链不支持 EIP-1559');
      return block.baseFeePerGas;
    },
    // 私钥只在这里使用。生产系统把这一步换成签名域（MPC / HSM）的 gRPC 调用。
    sign({ to, value, nonce, gas, fees }) {
      return hot.signTransaction({ type: 'eip1559', chainId, to, value, nonce, gas, ...fees });
    },
    send(raw) {
      return client.sendRawTransaction({ serializedTransaction: raw });
    },
    async receipt(hash) {
      try {
        const r = await client.getTransactionReceipt({ hash });
        return r.status;
      } catch (e) {
        if (e instanceof TransactionReceiptNotFoundError) return null; // 还没上链（或已被替换）
        throw e;
      }
    },
  };
}
