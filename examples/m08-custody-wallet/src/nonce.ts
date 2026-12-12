// 本地 nonce 管理器（对应 M08.6 Nonce 管理）：本地分配、跟踪在途交易、发现卡单。
// 生产系统把 next_nonce 存在数据库 hot_address 表里；这里用内存演示同样的规则。
import type { Hash } from 'viem';
import type { Fees } from './fees.ts';

export interface InFlight {
  address: string;
  nonce: number;
  hash: Hash;      // 最近一次广播的哈希（加速后会变）
  fees: Fees;
  sentAt: number;  // 毫秒时间戳
}

export class NonceManager {
  private next = new Map<string, number>();
  private queue = new Map<string, Promise<unknown>>();
  private inflight = new Map<string, InFlight>();

  // chainNonce：读链上 pending nonce，例如 eth_getTransactionCount(addr, 'pending')
  constructor(private chainNonce: (address: string) => Promise<number>) {}

  // 同一地址的分配串行执行：两个并发请求不会拿到同一个 nonce
  allocate(address: string): Promise<number> {
    const key = address.toLowerCase();
    const run = (this.queue.get(key) ?? Promise.resolve()).then(async () => {
      if (!this.next.has(key)) this.next.set(key, await this.chainNonce(address)); // 第一次：以链上为准
      const n = this.next.get(key)!;
      this.next.set(key, n + 1);
      return n;
    });
    this.queue.set(key, run.catch(() => undefined));
    return run;
  }

  // 签名或广播前失败，归还 nonce。只有最后一个能直接退回；中间的退回会留下空洞，返回 false，
  // 调用方要用这个 nonce 发一笔“0 转账给自己”来填洞（见 M08.6）。
  release(address: string, nonce: number): boolean {
    const key = address.toLowerCase();
    if (this.next.get(key) === nonce + 1) {
      this.next.set(key, nonce);
      return true;
    }
    return false;
  }

  // 链上 nonce 比本地大（有人在系统外用了这个地址）：本地跳到链上的值，避免“nonce too low”
  async resync(address: string): Promise<void> {
    const key = address.toLowerCase();
    const onChain = await this.chainNonce(address);
    if (onChain > (this.next.get(key) ?? 0)) this.next.set(key, onChain);
  }

  peek(address: string): number | undefined {
    return this.next.get(address.toLowerCase());
  }

  // 记录一次广播。加速时用同一 nonce 再调用一次，覆盖旧的哈希和费用。
  track(t: InFlight): void {
    this.inflight.set(`${t.address.toLowerCase()}:${t.nonce}`, t);
  }

  // 交易已上链（不管是原交易还是替换交易），停止跟踪
  done(address: string, nonce: number): void {
    this.inflight.delete(`${address.toLowerCase()}:${nonce}`);
  }

  // 卡单：广播超过 timeoutMs 仍未上链，且 nonce 还没被链上消耗（≥ 链上 latest nonce）。
  // 交易被节点丢弃（dropped）和费用太低卡在池子里（stuck）处理方式相同：同 nonce、更高费用替换。
  stuck(address: string, latestNonce: number, now: number, timeoutMs: number): InFlight[] {
    return [...this.inflight.values()]
      .filter((t) => t.address.toLowerCase() === address.toLowerCase())
      .filter((t) => t.nonce >= latestNonce && now - t.sentAt >= timeoutMs)
      .sort((a, b) => a.nonce - b.nonce); // 先处理最小的 nonce：它不上链，后面的都上不了
  }
}
