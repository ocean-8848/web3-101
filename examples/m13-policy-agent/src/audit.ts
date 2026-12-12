// audit.ts —— 审计日志：一行一个 JSON（JSONL），只追加。
// 每行带 prev（上一行的 hash）和 hash，组成哈希链：改动任意一行，后面的链都对不上。
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { createHash } from "node:crypto";

export type AuditEvent = {
  event: string; // 例如 policy.decision、signer.signed
  [k: string]: unknown;
};

export type AuditRecord = AuditEvent & { seq: number; ts: string; prev: string; hash: string };

const ZERO = "0".repeat(64);

// bigint 不能直接 JSON.stringify，统一转成十进制字符串
const toJson = (o: unknown) => JSON.stringify(o, (_, v) => (typeof v === "bigint" ? v.toString() : v));

export class AuditLog {
  private seq = 0;
  private prev = ZERO;
  readonly records: AuditRecord[] = []; // 内存副本，方便测试和打印摘要

  /** path 为 null 时只记在内存里（单元测试用） */
  constructor(private readonly path: string | null, private readonly now: () => Date = () => new Date()) {
    if (path) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, ""); // 每次运行从一条新链开始
    }
  }

  write(e: AuditEvent): AuditRecord {
    const body = { seq: ++this.seq, ts: this.now().toISOString(), ...e, prev: this.prev };
    const hash = createHash("sha256").update(toJson(body)).digest("hex");
    const rec = { ...body, hash } as AuditRecord;
    this.prev = hash;
    this.records.push(rec);
    if (this.path) appendFileSync(this.path, toJson(rec) + "\n");
    return rec;
  }
}

/** 逐行重算哈希，返回第一处断链的行号（从 1 开始）；全部正确返回 0 */
export function verifyAuditFile(path: string): number {
  const lines = readFileSync(path, "utf8").split("\n").filter(Boolean);
  return verifyAuditLines(lines);
}

export function verifyAuditLines(lines: string[]): number {
  let prev = ZERO;
  for (let i = 0; i < lines.length; i++) {
    const { hash, ...body } = JSON.parse(lines[i]) as AuditRecord;
    const again = createHash("sha256").update(toJson(body)).digest("hex");
    if (body.prev !== prev || again !== hash) return i + 1;
    prev = hash;
  }
  return 0;
}
