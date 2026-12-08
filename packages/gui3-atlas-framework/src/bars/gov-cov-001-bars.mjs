#!/usr/bin/env node
// GOV-COV-001 gate for the Workbench Title Bar and Status Bar.
//
//   node gov-cov-001-bars.mjs                check the bars against contracts/03-workbench-bars-contract.json; exit 0
//   node gov-cov-001-bars.mjs --fault FILE   apply a deliberate-fault module first; any violation exits 1
//   --json                                   print the report as JSON
//
// A fault module exports `rule` (the rule it must trip) and `edit({bars, commands})`, which mutates clones.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { BARS, BAR_COMMANDS, barViolations, statusText } from "./commands.mjs";

const clone = value => JSON.parse(JSON.stringify(value));

export async function runBarsGate({ fault = null } = {}) {
  const contract = JSON.parse(readFileSync(new URL("../../contracts/03-workbench-bars-contract.json", import.meta.url), "utf8"));
  const bars = clone(BARS).map(bar => ({ ...bar, statusText }));
  const commands = clone(BAR_COMMANDS);
  const faultModule = fault ? await import(pathToFileURL(resolve(fault)).href) : null;
  if (faultModule) faultModule.edit({ bars, commands });
  const violations = barViolations({ bars, commands, contract });
  // The contract's own rule list must cover every rule the checker can report.
  for (const rule of ["BAR-GEO-001", "BAR-CMD-001", "BAR-A11Y-001", "BAR-KEY-001", "BAR-ID0-001"]) {
    if (!contract.rules?.some(item => item.id === rule)) violations.push({ rule: "GOV-COV-001", message: `contract does not register ${rule}` });
  }
  return { gate: "GOV-COV-001", scope: "workbench-bars", bars: bars.length, items: bars.reduce((n, bar) => n + bar.items.length, 0), commands: commands.length,
           fault: faultModule ? { file: fault, rule: faultModule.rule } : null, violations, ok: violations.length === 0 };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--fault");
  const report = await runBarsGate({ fault: at >= 0 ? args[at + 1] : null });
  if (args.includes("--json")) console.log(JSON.stringify(report, null, 2));
  else if (report.ok) console.log(`GOV-COV-001 (bars) passed: ${report.bars} bars, ${report.items} items, ${report.commands} commands, 0 violations.`);
  else for (const item of report.violations) console.error(`${item.rule}: ${item.message}`);
  process.exitCode = report.ok ? 0 : 1;
}
