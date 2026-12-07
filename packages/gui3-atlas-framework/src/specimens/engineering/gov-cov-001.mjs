#!/usr/bin/env node
// GOV-COV-001 gate for the Engineering specimens.
//
//   node gov-cov-001.mjs                 check all 8 specimens against their fixtures and the coverage register; exit 0
//   node gov-cov-001.mjs --fault FILE    apply a deliberate-fault module first; any violation exits 1
//   --json                               print the report as JSON
//
// A fault module exports `component` (a specimen id), `rule` (the rule it must trip) and `edit({record, fixture})`.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { records } from "../../../component-atlas/engineering/records.mjs";
import { fixtureFor } from "../../../component-atlas/engineering/fixtures.mjs";
import { evaluate, coverageProblems } from "../../../component-atlas/engineering/check.mjs";
import { cases } from "../../../component-atlas/engineering/cases.mjs";

export async function runGate({ fault = null } = {}) {
  const coverage = JSON.parse(readFileSync(new URL("../../../component-atlas/engineering/coverage.json", import.meta.url), "utf8"));
  const faultModule = fault ? await import(pathToFileURL(resolve(fault)).href) : null;
  const violations = [];
  for (const source of records) {
    const record = structuredClone(source);
    const fixture = fixtureFor(record.id);
    if (faultModule && faultModule.component === record.id) faultModule.edit({ record, fixture });
    for (const item of evaluate(record, fixture)) violations.push({ component: record.id, ...item });
  }
  const register = coverageProblems(coverage, { caseIds: cases.map(item => item.id) });
  for (const message of register) violations.push({ component: "*", rule: "GOV-COV-001", message });
  return { gate: "GOV-COV-001", components: records.length, states: records.reduce((n, r) => n + r.states.length, 0),
           fault: faultModule ? { file: fault, component: faultModule.component, rule: faultModule.rule } : null,
           violations, ok: violations.length === 0 };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--fault");
  const report = await runGate({ fault: at >= 0 ? args[at + 1] : null });
  if (args.includes("--json")) console.log(JSON.stringify(report, null, 2));
  else if (report.ok) console.log(`GOV-COV-001 passed: ${report.components} specimens, ${report.states} states, 0 violations.`);
  else for (const v of report.violations) console.error(`GOV-COV-001 ${v.rule} on ${v.component}: ${v.message}`);
  process.exitCode = report.ok ? 0 : 1;
}
