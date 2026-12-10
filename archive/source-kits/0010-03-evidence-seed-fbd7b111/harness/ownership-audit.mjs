// Executor 03 independent ownership / rank / route / N07 lookup audit. Read-only over --root.
// Usage: node ownership-audit.mjs --root <source root> --out <json>
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
const ROOT = resolve(arg('--root'));
const OUT = resolve(arg('--out'));
const read = p => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n?/g, '\n');
const skip = new Set(['node_modules', '.git', 'dist', 'coverage', 'vendor']);

function walk(dir, acc = []) {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const p = dir ? dir + '/' + e.name : e.name;
    if (e.isDirectory()) walk(p, acc); else if (e.isFile() && p.endsWith('.md')) acc.push(p);
  }
  return acc;
}
function unfenced(text) {
  const rows = []; let fence = null;
  text.split('\n').forEach((t, i) => {
    const m = t.match(/^ {0,3}(`{3,}|~{3,})/);
    if (fence) { if (m && m[1][0] === fence) fence = null; return; }
    if (m) { fence = m[1][0]; return; }
    rows.push({ line: i + 1, text: t });
  });
  return rows;
}

// Active instruction docs: root entrypoints, .agent/**, packages/*/AGENTS.md (not compatibility/ or legacy trees).
const docs = walk('').filter(p => ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md'].includes(p) || p.startsWith('.agent/') || /^packages\/[^/]+\/AGENTS\.md$/.test(p));
const defs = {}; const refs = {};
for (const f of docs) for (const { line, text } of unfenced(read(f))) {
  const d = text.match(/^\s*[-*]\s+\[([A-Z][A-Z0-9]*-\d+)\]\s+\S/);
  if (d) (defs[d[1]] ??= []).push(f + ':' + line);
  for (const m of text.matchAll(/\[([A-Z][A-Z0-9]*-\d+)\]/g)) if (!d || m.index !== text.indexOf('[')) (refs[m[1]] ??= []).push(f + ':' + line);
}
const ownerByPrefix = {};
// Derive owner from where each prefix's definitions live, then require exactly one location per ID.
const ownership = Object.keys(defs).sort().map(id => ({ id, definitions: defs[id], count: defs[id].length, references: (refs[id] || []).length }));
for (const o of ownership) { const f = o.definitions[0].split(':')[0]; const p = o.id.split('-')[0]; (ownerByPrefix[p] ??= new Set()).add(f); }
const prefixOwners = Object.fromEntries(Object.entries(ownerByPrefix).map(([k, v]) => [k, [...v]]));
const danglingRefs = Object.keys(refs).filter(id => !defs[id]).map(id => ({ id, at: refs[id] }));

// Six ranks.
const con = read('.agent/CONSTITUTION.md');
const conLines = con.endsWith('\n') ? con.slice(0, -1).split('\n') : con.split('\n');
const prec = con.split('\n');
const h = prec.findIndex(l => /^#+ .*precedence/i.test(l));
const ranks = [];
for (let i = h + 1; i < prec.length && !/^#+ /.test(prec[i]); i++) { const m = prec[i].match(/^(\d+)\.\s+(.+?)\s+—/); if (m) ranks.push({ n: Number(m[1]), name: m[2] }); }
const expectedRanks = ['Safety & Security Invariants', 'Executable Gates & Code Contracts', 'Explicit Task Prompt', 'Agent Role / Handoff Contract', 'Scoped Domain Playbook', 'Root Constitution Defaults'];
const ranksOk = ranks.length === 6 && ranks.every((r, i) => r.n === i + 1 && r.name === expectedRanks[i]);

// Routes in INDEX.
const index = read('.agent/INDEX.md');
const links = f => [...read(f).matchAll(/\]\(([^)\s]+)\)/g)].map(m => m[1]);
const indexTargets = links('.agent/INDEX.md').map(t => relative(ROOT, resolve(ROOT, '.agent', t.split('#')[0])));
const roles = existsSync(join(ROOT, '.agent/roles')) ? readdirSync(join(ROOT, '.agent/roles')).filter(f => f.endsWith('.md')) : [];
const routeCheck = Object.fromEntries(['planner', 'builder', 'reviewer', 'auditor'].map(r => [r, { file: roles.includes(r + '.md'), routed: indexTargets.includes('.agent/roles/' + r + '.md') }]));

// Link resolution in all active docs (own implementation, includes package playbooks).
const broken = [];
for (const f of docs) for (const { line, text } of unfenced(read(f))) for (const m of text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
  const t = m[1]; if (/^[a-z][a-z\d+.-]*:/i.test(t) || t.startsWith('#')) continue;
  const p = decodeURIComponent(t.split(/[?#]/)[0]); const abs = resolve(ROOT, dirname(f), p);
  if (!existsSync(abs)) broken.push({ file: f, line, target: t });
}
// Documented npm/pnpm run scripts in package playbooks, resolved against that package's manifest and the root.
const scriptIssues = [];
for (const f of docs.filter(d => d.startsWith('packages/'))) {
  const pkg = join(ROOT, dirname(f), 'package.json');
  const local = existsSync(pkg) ? Object.keys(JSON.parse(readFileSync(pkg, 'utf8')).scripts || {}) : null;
  for (const { line, text } of unfenced(read(f))) for (const m of text.matchAll(/\b(?:npm|pnpm)\s+run\s+([\w:@-]+)/g)) {
    if (!local || !local.includes(m[1])) scriptIssues.push({ file: f, line, script: m[1], packageManifest: !!local });
  }
}

// N07 lookup chain from the entrypoint.
const reg = p => JSON.parse(read(p));
const comp = reg('.agent/generated/component-registry.json');
const nab = comp.packages.flatMap(g => g.entries.map(e => ({ ...e, pkg: g.package, source: g.source }))).find(e => e.name === 'NestedActivityBar');
const tok = reg('.agent/generated/token-manifest.json').tokens.find(t => t.name === 'focus-ring');
const cmds = reg('.agent/generated/command-registry.json').commands.filter(c => ['ui.inspect', 'engine.execute'].includes(c.id));
const chain = {
  agentsToConstitution: /\.agent\/CONSTITUTION\.md/.test(read('AGENTS.md')),
  constitutionToIndex: /\(INDEX\.md\)/.test(con),
  indexRoutes: ['rules/COMPONENTS.md', 'rules/UI_TOKENS.md', 'rules/MECHANISMS.md', 'generated/component-registry.json', 'generated/token-manifest.json', 'generated/command-registry.json'].map(t => ({ t, ok: index.includes('(' + t + ')') })),
  nestedActivityBar: nab ? { importFrom: nab.importFrom, package: nab.pkg, registrySource: nab.source, implFile: existsSync(join(ROOT, 'packages/gui3-containers/src/NestedActivityBar.tsx')), stateFile: existsSync(join(ROOT, 'packages/gui3-containers/src/nested-activity-state.ts')) } : null,
  focusRing: tok ? { name: tok.name, css: tok.css } : null,
  commands: cmds.map(c => ({ id: c.id, source: c.source, symbol: c.symbol })),
};
const result = { root: ROOT, constitutionPhysicalLines: conLines.length, docsScanned: docs.length,
  ruleIds: ownership.length, ownership, prefixOwners, multiplyDefined: ownership.filter(o => o.count !== 1).map(o => o.id), danglingRefs,
  ranks, ranksOk, routes: routeCheck, brokenLinks: broken, packageScriptIssues: scriptIssues, n07: chain };
writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ ruleIds: result.ruleIds, multiplyDefined: result.multiplyDefined, danglingRefs: danglingRefs.length, prefixOwners, ranksOk, ranks: ranks.map(r => r.n + '. ' + r.name), routes: routeCheck, constitutionPhysicalLines: result.constitutionPhysicalLines, brokenLinks: broken, packageScriptIssues: scriptIssues, n07: chain }, null, 2));
