// agent.ts —— Agent 循环：规划 → 调工具 → 观察 → 再规划，最多 maxSteps 步。
// 规划器（Planner）可以是确定性脚本，也可以是 LLM；循环本身不关心是哪一种。
import { validate } from "./schema.ts";
import { toolByName, type ToolContext } from "./tools.ts";

export type PlanStep =
  | { type: "tool"; name: string; input: Record<string, string | number>; thought?: string }
  | { type: "final"; text: string };

export type Observation = { step: number; tool: string; ok: boolean; output: unknown };

export interface Planner {
  /** 根据上一步的观察（第一步为 undefined）决定下一步 */
  next(last: Observation | undefined): Promise<PlanStep>;
}

export type RunResult = { stopped: "final" | "max_steps"; answer: string; steps: Observation[] };

export async function runAgent(opts: { task: string; planner: Planner; ctx: ToolContext; maxSteps: number; onStep?: (o: Observation) => void }): Promise<RunResult> {
  const { planner, ctx, maxSteps } = opts;
  const steps: Observation[] = [];
  ctx.audit.write({ event: "agent.start", task: opts.task, source: ctx.source, maxSteps });
  let last: Observation | undefined;

  for (let step = 1; step <= maxSteps; step++) {
    const plan = await planner.next(last);
    if (plan.type === "final") {
      ctx.audit.write({ event: "agent.final", step, answer: plan.text });
      return { stopped: "final", answer: plan.text, steps };
    }
    ctx.audit.write({ event: "tool.call", step, tool: plan.name, input: plan.input, thought: plan.thought });

    const tool = toolByName(plan.name);
    let obs: Observation;
    if (!tool) {
      obs = { step, tool: plan.name, ok: false, output: { error: "UNKNOWN_TOOL" } };
    } else {
      const errs = validate(tool.input_schema, plan.input);
      if (errs.length) {
        obs = { step, tool: plan.name, ok: false, output: { error: "INVALID_INPUT", details: errs } };
      } else {
        try {
          obs = { step, tool: plan.name, ok: true, output: await tool.run(plan.input, ctx) };
        } catch (e) {
          obs = { step, tool: plan.name, ok: false, output: { error: "TOOL_FAILED", message: String((e as Error).message ?? e) } };
        }
      }
    }
    ctx.audit.write({ event: "tool.result", step, tool: plan.name, ok: obs.ok, output: obs.output });
    steps.push(obs);
    opts.onStep?.(obs);
    last = obs;
  }
  // 步数用完还没结束：强制停止。防止被注入诱导进入无限循环、烧钱或反复试探策略
  ctx.audit.write({ event: "agent.stopped", reason: "MAX_STEPS", maxSteps });
  return { stopped: "max_steps", answer: `已达到最大步数 ${maxSteps}，任务停止。`, steps };
}
