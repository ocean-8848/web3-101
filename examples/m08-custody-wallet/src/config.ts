// 读取环境变量，决定用哪把钥匙。核心规则：anvil 的公开测试钥匙只能用在 chain id 31337 上。
import { generateMnemonic, english, mnemonicToAccount, privateKeyToAccount, type LocalAccount } from 'viem/accounts';
import { getAddress, type Address, type Hex } from 'viem';
import { deriveAddress } from './hd.ts';

export const ANVIL_CHAIN_ID = 31337;
// anvil 默认助记词：全世界公开，任何人都能用它花掉里面的钱。只用于本地链。
export const ANVIL_MNEMONIC = 'test test test test test test test test test test test junk';
// anvil 默认的 10 个账户（index 0–9），用来识别“公开私钥”
const ANVIL_ADDRESSES = new Set(Array.from({ length: 10 }, (_, i) => deriveAddress(ANVIL_MNEMONIC, i)));

export interface Config {
  isLocal: boolean;
  hot: LocalAccount;          // 热钱包：签名并支付提币
  depositMnemonic: string;    // 派生充值地址用的助记词
  cold: Address;              // 白名单里的“冷钱包”收款地址
}

export function loadConfig(env: Record<string, string | undefined>, chainId: number): Config {
  const isLocal = chainId === ANVIL_CHAIN_ID;
  let mnemonic = env.MNEMONIC?.trim() || undefined;
  const pk = env.PRIVATE_KEY?.trim() || undefined;
  if (!mnemonic && !pk) {
    if (!isLocal) throw new Error(`chain id ${chainId} 不是本地 anvil：请设置 MNEMONIC 或 PRIVATE_KEY（只用测试网小额钱包）`);
    mnemonic = ANVIL_MNEMONIC;
  }
  const hot = mnemonic ? mnemonicToAccount(mnemonic, { addressIndex: 0 }) : privateKeyToAccount(pk as Hex);
  if (!isLocal && ANVIL_ADDRESSES.has(hot.address)) {
    throw new Error(`拒绝在 chain id ${chainId} 上使用 anvil 公开的测试助记词或私钥`);
  }
  // 只有私钥时，充值地址用一个临时随机助记词派生（只做演示，不要往这些地址转钱）
  const depositMnemonic = mnemonic ?? generateMnemonic(english);
  const cold = env.COLD_ADDRESS?.trim()
    ? getAddress(env.COLD_ADDRESS.trim())
    : mnemonic ? deriveAddress(mnemonic, 1) : hot.address;
  return { isLocal, hot, depositMnemonic, cold };
}
