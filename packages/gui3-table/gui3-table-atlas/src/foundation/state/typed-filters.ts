import type { Scene } from "../../shared/scene-fixture";
export const ruleFields = {
  site: ["Survey site", "text"],
  region: ["Region", "text"],
  owner: ["Owner", "text"],
  sensor: ["Sensor", "text"],
  status: ["Status", "enum"],
  coverage: ["Area (km²)", "number"],
  cloud: ["Cloud (%)", "number"],
  day: ["Acquired", "date"],
} as const;
export type RuleField = keyof typeof ruleFields;
export const ruleOperators = {
  text: ["contains", "equals", "starts with"],
  enum: ["equals", "does not equal"],
  number: ["at least", "at most", "equals"],
  date: ["on or after", "on or before", "equals"],
} as const;
export type RuleOp = (typeof ruleOperators)[keyof typeof ruleOperators][number];
export interface TypedFilterRule {
  field: RuleField;
  op: RuleOp;
  value: string;
}
export function validRule(rule: TypedFilterRule) {
  if (!Object.hasOwn(ruleFields, rule.field) || !rule.value.trim())
    return false;
  const kind = ruleFields[rule.field][1];
  if (!(ruleOperators[kind] as readonly string[]).includes(rule.op))
    return false;
  if (kind === "number") return Number.isFinite(Number(rule.value));
  if (kind === "date")
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(rule.value) &&
      !Number.isNaN(Date.parse(rule.value)) &&
      new Date(rule.value).toISOString().slice(0, 10) === rule.value
    );
  return true;
}
export function matchesRules(row: Scene, rules: TypedFilterRule[]) {
  return rules.every((rule) => {
    const kind = ruleFields[rule.field][1],
      raw = row[rule.field];
    const left =
      kind === "number" ? Number(raw) : String(raw).toLocaleLowerCase();
    const right =
      kind === "number"
        ? Number(rule.value)
        : rule.value.trim().toLocaleLowerCase();
    switch (rule.op) {
      case "contains":
        return String(left).includes(String(right));
      case "starts with":
        return String(left).startsWith(String(right));
      case "at least":
      case "on or after":
        return left >= right;
      case "at most":
      case "on or before":
        return left <= right;
      case "does not equal":
        return left !== right;
      default:
        return left === right;
    }
  });
}
