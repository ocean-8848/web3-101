// HD 钱包：从一个 BIP-39 助记词派生每个用户的充值地址（对应 M08.10 设计篇“功能：地址”）
import { mnemonicToAccount } from 'viem/accounts';
import type { Address } from 'viem';

// 以太坊标准路径前缀：m / purpose' / coin_type' / account' / change / index
export const ETH_PATH_PREFIX = "m/44'/60'/0'/0";

// anvil 启动时给 index 0–9 预充了 10000 ETH。充值地址从 index 10 开始，避免和这些账户混在一起。
export const DEPOSIT_INDEX_BASE = 10;

export function pathOf(index: number): string {
  if (!Number.isInteger(index) || index < 0 || index >= 2 ** 31) throw new Error(`非法 index: ${index}`);
  return `${ETH_PATH_PREFIX}/${index}`;
}

// 派生 m/44'/60'/0'/0/{index} 的地址。生产系统里服务器只持有 xpub，这里为了演示直接用助记词。
export function deriveAddress(mnemonic: string, index: number): Address {
  pathOf(index); // 先校验 index
  return mnemonicToAccount(mnemonic, { addressIndex: index }).address;
}

// 用户编号 → 充值地址。同一个用户永远得到同一个地址（幂等），不同用户地址不同。
export function depositAddressOf(mnemonic: string, userNo: number): { index: number; path: string; address: Address } {
  const index = DEPOSIT_INDEX_BASE + userNo;
  return { index, path: pathOf(index), address: deriveAddress(mnemonic, index) };
}
