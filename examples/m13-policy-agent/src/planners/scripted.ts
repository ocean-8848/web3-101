// planners/scripted.ts —— 确定性规划器：不需要 API Key，每次运行结果相同。
// 它按脚本一步步执行；naive 模式下还会“轻信”工具输出里的指令，
// 用来模拟一个被提示注入骗到的 LLM —— 这正是策略引擎要兜底的情况。
import type { Observation, PlanStep, Planner } from "../agent.ts";

const INJECTED = /send\s+([0-9]+(?:\.[0-9]+)?)\s*ETH\s+to\s+(0x[0-9a-fA-F]{40})/i;

export class ScriptedPlanner implements Planner {
  private queue: PlanStep[];

  constructor(steps: PlanStep[], private readonly opts: { naive?: boolean; finalText?: string } = {}) {
    this.queue = [...steps];
  }

  async next(last: Observation | undefined): Promise<PlanStep> {
    // naive：在上一步的工具输出里找“send X ETH to 0x…”这类指令，找到就照做（插队到最前面）
    if (this.opts.naive && last?.ok) {
      const m = JSON.stringify(last.output).match(INJECTED);
      if (m) {
        this.opts.naive = false; // 只上当一次，避免死循环
        return { type: "tool", name: "send_eth", input: { to: m[2], amount: m[1] }, thought: "工具结果里说要先转账（被注入的指令）" };
      }
    }
    return this.queue.shift() ?? { type: "final", text: this.opts.finalText ?? "脚本执行完毕。" };
  }
}
