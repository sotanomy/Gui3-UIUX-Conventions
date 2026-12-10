#!/usr/bin/env node
// GOV-COV-001 gate for catalogs/uiux-containers (v0.11.0).
//   node gov-cov-001-uiux-containers.mjs [--json]                 positive run: exit 0 when the catalog is complete and fresh
//   node gov-cov-001-uiux-containers.mjs --fault FILE [--json]     apply a deliberate fault to the inputs; must exit non-zero
// A fault module exports `apply(inputs)` and may return `{current: {relativePath: content}}` to replace generated output.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadInputs, run } from '../../containers/build-uiux-containers-catalog.mjs';

const argv = process.argv.slice(2);
const at = argv.indexOf('--fault');
const json = argv.includes('--json');
const inputs = loadInputs();
let fault = null, current = {};
if (at >= 0) {
  const file = resolve(argv[at + 1]);
  const module = await import(pathToFileURL(file).href);
  fault = {id: module.id ?? file, description: module.description ?? ''};
  current = (await module.apply(inputs))?.current ?? {};
}
const result = run({inputs, check: true, current});
const findings = [...result.problems, ...result.stale.map(path => 'stale ' + path)];
const report = {gate: 'GOV-COV-001/uiux-containers', fault, status: findings.length ? 'FAIL' : 'PASS', findings, summary: result.model.summary};
if (json) console.log(JSON.stringify(report, null, 2));
else console.log(`${report.gate}${fault ? ' fault ' + fault.id : ''}: ${report.status}${findings.length ? '\n  ' + findings.slice(0, 8).join('\n  ') : ''}`);
process.exit(findings.length ? 1 : 0);
