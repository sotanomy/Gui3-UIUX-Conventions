// Build the 03 CSV deliverables from the JSON runs.
// usage: node make-csv.mjs <outDir> <vscodeTrials.json> <matrixJson...> -- <tasksJson...>
import { readFileSync, writeFileSync } from 'node:fs';
const args = process.argv.slice(2); const outDir = args.shift(); const vscFile = args.shift();
const sep = args.indexOf('--'); const matrixFiles = args.slice(0, sep); const taskFiles = args.slice(sep + 1);
const q = v => { const s = v === undefined || v === null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = (cols, rows) => [cols.join(','), ...rows.map(r => cols.map(c => q(r[c])).join(','))].join('\n') + '\n';
const med = a => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : ''; };
const secs = ms => typeof ms === 'number' ? (ms / 1000).toFixed(3) : '';
function summarize(rows, keyCols) {
  const g = new Map(); for (const r of rows) { if (r.trial === 0 || r.trial === '0') continue; const k = keyCols.map(c => r[c]).join('|'); if (!g.has(k)) g.set(k, []); g.get(k).push(r); }
  return [...g.values()].map(v => { const done = v.filter(r => r.ok === true); const measured = v.every(r => typeof r.actions === 'number');
    return { ...Object.fromEntries(keyCols.map(c => [c, v[0][c]])), kind: 'summary', trial: 'median', browser_version: v[0].browser_version, revision: v[0].revision, start_focus: v[0].start_focus,
      actions: measured ? med(v.map(r => r.actions)) : '', action_path: v[0].action_path, seconds: done.length ? (med(done.map(r => r.ms)) / 1000).toFixed(3) : '',
      success: `${done.length}/${v.length}`, result_identity: [...new Set(v.map(r => r.identity))].join(' ; '), onscreen: v[0].onscreen, notes: v[0].notes }; });
}

// ---- vscode-baseline.csv ----
const V = JSON.parse(readFileSync(vscFile, 'utf8'));
const vrows = V.rows.map(r => ({ kind: r.trial === 0 ? 'blocked' : 'trial', task: r.task, product: 'vscode.dev', revision: V.vscodeCommit, browser: r.browser, browser_version: r.browser_version, viewport: r.viewport,
  modality: r.modality, trial: r.trial, start_focus: r.start_focus, actions: r.actions, action_path: r.action_path, seconds: secs(r.ms), ms: r.ms, ok: r.ok, success: r.ok === true ? 'yes' : (r.ok === 'unmeasured' ? 'unmeasured' : 'no'),
  result_identity: r.identity, identity: r.identity, onscreen: r.onscreen, evidence: (r.trial === 1 || r.trial === 0) ? r.evidence : '', notes: r.notes, timestamp: r.ts }));
const vsum = summarize(vrows.filter(r => r.kind === 'trial'), ['task', 'product', 'browser', 'viewport', 'modality']);
const vcols = ['kind', 'task', 'product', 'revision', 'browser', 'browser_version', 'viewport', 'modality', 'trial', 'start_focus', 'actions', 'action_path', 'seconds', 'success', 'result_identity', 'onscreen', 'evidence', 'notes', 'timestamp'];
const onb = V.onboard.map(o => ({ kind: 'onboarding', task: 'setup', product: 'vscode.dev', revision: V.vscodeCommit, browser: o.browser, trial: o.tag, actions: o.onboarding.filter(s => /^click|dialog/.test(s)).length, action_path: o.onboarding.join(' > '), seconds: secs(o.onboard_ms), notes: 'onboarding/folder permission: logged separately, not counted in T1/T2' }));
writeFileSync(`${outDir}/vscode-baseline.csv`, csv(vcols, [...vsum, ...vrows, ...onb]));

// ---- baseline-matrix.csv (Atlas checks + Atlas task trials) ----
const mrows = [];
for (const f of matrixFiles) { const M = JSON.parse(readFileSync(f, 'utf8')); for (const r of M.rows) mrows.push({ kind: 'check', id: r.check.split(' ')[0], name: r.check, coverage_case: r.coverage_case, product: r.product, revision: 'sha256:' + r.artifact_sha256,
  browser: r.browser, browser_version: r.browser_version, viewport: r.viewport, theme: r.theme, result: r.result, expected: r.expected, observed: r.observed, evidence: r.evidence, timestamp: r.ts }); }
const trows = [];
for (const f of taskFiles) { const T = JSON.parse(readFileSync(f, 'utf8')); for (const r of T.rows) trows.push({ kind: 'trial', id: r.task, name: r.task, coverage_case: /^A1/.test(r.task) ? 'A15-FIND' : r.task === 'A2' ? 'A15-PIN' : 'cross-product', product: r.product,
  revision: 'sha256:' + (r.artifact_sha256 ?? T.sha256), browser: r.browser, browser_version: r.browser_version, viewport: r.viewport, theme: 'light', modality: r.modality, trial: r.trial, start_focus: r.start_focus,
  actions: r.actions, action_path: r.action_path, seconds: secs(r.ms), ms: r.ms, ok: r.ok, result: r.ok === true ? 'PASS' : r.ok === 'unavailable' ? 'UNAVAILABLE' : 'FAIL', success: r.ok === true ? 'yes' : String(r.ok), observed: r.identity, identity: r.identity, onscreen: r.onscreen, evidence: r.evidence, notes: r.notes, timestamp: r.ts, task: r.task }); }
const tsum = summarize(trows, ['task', 'product', 'browser', 'modality']).map(s => ({ ...s, kind: 'summary', id: s.task, name: s.task, observed: s.result_identity, result: s.success }));
const mcols = ['kind', 'id', 'name', 'coverage_case', 'product', 'revision', 'browser', 'browser_version', 'viewport', 'theme', 'modality', 'trial', 'start_focus', 'actions', 'action_path', 'seconds', 'result', 'expected', 'observed', 'onscreen', 'evidence', 'notes', 'timestamp'];
writeFileSync(`${outDir}/baseline-matrix.csv`, csv(mcols, [...mrows, ...tsum, ...trows]));
console.log(JSON.stringify({ vscode: vrows.length, vsum: vsum.length, onboarding: onb.length, checks: mrows.length, trials: trows.length, tsum: tsum.length }));
