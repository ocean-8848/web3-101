// schema.ts —— 一个够用的 JSON Schema 子集校验器（object / string / integer / number / enum / pattern / 范围）。
// 工具参数先过 Schema，再进业务代码：模型可能编造字段、写错类型、塞入超长字符串。
export type JsonSchema = {
  type: "object" | "string" | "integer" | "number";
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  additionalProperties?: boolean;
  enum?: (string | number)[];
  pattern?: string;
  minimum?: number;
  maximum?: number;
  maxLength?: number;
};

export function validate(schema: JsonSchema, value: unknown, path = "input"): string[] {
  const errs: string[] = [];
  if (schema.type === "object") {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return [`${path} 必须是对象`];
    const obj = value as Record<string, unknown>;
    for (const k of schema.required ?? []) if (!(k in obj)) errs.push(`${path}.${k} 缺失`);
    for (const [k, v] of Object.entries(obj)) {
      const sub = schema.properties?.[k];
      if (!sub) {
        if (schema.additionalProperties === false) errs.push(`${path}.${k} 是未定义的字段`);
        continue;
      }
      errs.push(...validate(sub, v, `${path}.${k}`));
    }
    return errs;
  }
  if (schema.type === "string") {
    if (typeof value !== "string") return [`${path} 必须是字符串`];
    if (schema.maxLength !== undefined && value.length > schema.maxLength) errs.push(`${path} 超过 ${schema.maxLength} 个字符`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errs.push(`${path} 不匹配 ${schema.pattern}`);
  } else {
    if (typeof value !== "number" || !Number.isFinite(value)) return [`${path} 必须是数字`];
    if (schema.type === "integer" && !Number.isInteger(value)) errs.push(`${path} 必须是整数`);
    if (schema.minimum !== undefined && value < schema.minimum) errs.push(`${path} 小于 ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errs.push(`${path} 大于 ${schema.maximum}`);
  }
  if (schema.enum && !schema.enum.includes(value as string | number)) errs.push(`${path} 必须是 ${schema.enum.join(" / ")} 之一`);
  return errs;
}
