import { useRef as useRuleRef, useState as useRuleState } from "react";
import {
  ruleFields,
  ruleOperators,
  validRule,
  type TypedFilterRule,
  type RuleField,
  type RuleOp,
} from "../state/typed-filters";
import { statuses } from "../../shared/scene-fixture";
const blankRule = (): TypedFilterRule => ({
  field: "site",
  op: "contains",
  value: "",
});
export function RuleBar({
  rules,
  change,
}: {
  rules: TypedFilterRule[];
  change: (rules: TypedFilterRule[]) => void;
}) {
  const [index, setIndex] = useRuleState<number | null>(rules.length?null:0),
    [draft, setDraft] = useRuleState<TypedFilterRule>(blankRule);
  const add = useRuleRef<HTMLButtonElement>(null);
  const close = () => {
    setIndex(null);
    requestAnimationFrame(() => add.current?.focus());
  };
  const edit = (i: number) => {
    setDraft(i === rules.length ? blankRule() : { ...rules[i] });
    setIndex(i);
  };
  const kind = ruleFields[draft.field][1];
  return (
    <section className="ta-rulebar" aria-label="Filter rules">
      <div className="ta-rule-line">
        <button
          type="button"
          ref={add}
          data-add-rule
          onClick={() => edit(rules.length)}
        >
          Add rule
        </button>
        {rules.map((r, i) => (
          <span className="ta-rule-chip" key={i}>
            <button
              type="button"
              aria-label={"Edit filter " + (i + 1)}
              onClick={() => edit(i)}
            >
              {ruleFields[r.field][0]} {r.op} <b>{r.value}</b>
            </button>
            <button
              type="button"
              aria-label={"Remove filter " + (i + 1)}
              onClick={() => {
                setIndex(null);
                change(rules.filter((_, j) => j !== i));
              }}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      {index !== null && (
        <form
          className="ta-rule-form"
          aria-label="Filter editor"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              close();
            }
          }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!validRule(draft)) return;
            const next = rules.slice();
            next[index] = { ...draft, value: draft.value.trim() };
            change(next);
            close();
          }}
        >
          <label>
            Field
            <select
              autoFocus
              value={draft.field}
              onChange={(e) => {
                const field = e.target.value as RuleField;
                const type = ruleFields[field][1];
                setDraft({
                  field,
                  op: ruleOperators[type][0],
                  value: type === "enum" ? statuses[0] : "",
                });
              }}
            >
              {Object.entries(ruleFields).map(([k, [n]]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label>
            Operator
            <select
              value={draft.op}
              onChange={(e) =>
                setDraft({ ...draft, op: e.target.value as RuleOp })
              }
            >
              {ruleOperators[kind].map((op) => (
                <option key={op}>{op}</option>
              ))}
            </select>
          </label>
          <label>
            Value
            {kind === "enum" ? (
              <select
                value={draft.value}
                onChange={(e) => setDraft({ ...draft, value: e.target.value })}
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            ) : (
              <input
                required
                type={
                  kind === "date"
                    ? "date"
                    : kind === "number"
                      ? "number"
                      : "text"
                }
                step={kind === "number" ? "any" : undefined}
                value={draft.value}
                onChange={(e) => setDraft({ ...draft, value: e.target.value })}
              />
            )}
          </label>
          <button disabled={!validRule(draft)}>Apply filter</button>
          <button type="button" onClick={close}>
            Cancel
          </button>
        </form>
      )}
    </section>
  );
}
