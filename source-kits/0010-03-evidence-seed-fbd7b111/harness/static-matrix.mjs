// Executor 03 independent static fault-injection harness (Iteration 0010).
// Usage: node static-matrix.mjs --root <focused-or-full-source> --work <scratch dir> --out <json> --label <text>
// The delivered root is never written: every case runs in a fresh copy under --work.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, unlinkSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const ROOT = resolve(arg('--root'));
const WORK = resolve(arg('--work'));
const OUT = resolve(arg('--out'));
const LABEL = arg('--label') ?? 'unlabelled';
const ONLY = arg('--only');
mkdirSync(WORK, { recursive: true });

const sha = s => createHash('sha256').update(s).digest('hex');
const rd = (dir, p) => readFileSync(join(dir, p), 'utf8');
const wr = (dir, p, s) => writeFileSync(join(dir, p), s);
const app = (dir, p, s) => { const t = rd(dir, p); wr(dir, p, (t.endsWith('\n') ? t : t + '\n') + s + '\n'); };
const norm = s => s.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
const physLines = s => { const t = norm(s); if (!t) return []; return (t.endsWith('\n') ? t.slice(0, -1) : t).split('\n'); };

const CMD = {
  guidelines: ['node', 'tools/consistency/check-guidelines.mjs'],
  registry: ['node', 'tools/consistency/generate-registries.mjs', '--check'],
  registryWrite: ['node', 'tools/consistency/generate-registries.mjs', '--write'],
  boundaries: ['node', 'tools/consistency/check-boundaries.mjs'],
  affected: files => ['node', 'tools/consistency/check-affected.mjs', '--files', ...files],
};

function fresh(name) {
  const dir = mkdtempSync(join(WORK, name.replace(/[^\w.-]/g, '_') + '-'));
  cpSync(ROOT, dir, { recursive: true });
  spawnSync('chmod', ['-R', 'u+w', dir]);
  return dir;
}

function run(dir, cmd) {
  const r = spawnSync(cmd[0], cmd.slice(1), { cwd: dir, encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
  return { exit: r.status, out: ((r.stdout || '') + (r.stderr || '')).trim() };
}

// Build a constitution with exactly n physical lines, chosen EOL and final-newline flag.
function constitutionVariant(original, n, { eol = '\n', finalNewline = true, trailingBlank = false } = {}) {
  const lines = physLines(original);
  const pad = [];
  const content = trailingBlank ? n - 1 : n;
  for (let i = lines.length; i < content; i++) pad.push('Line-limit fixture padding ' + (i + 1) + '.');
  if (lines.length > content) throw Error('Constitution already longer than ' + content);
  let all = [...lines, ...pad];
  if (trailingBlank) all.push('');
  let text = all.join(eol);
  if (finalNewline) text += eol;
  return text;
}

const cases = [];
const add = c => cases.push(c);

// ---------- Positive controls ----------
add({ id: 'CTRL-guidelines', rule: 'OUT-03', path: '(untouched)', mutation: 'none', cmd: CMD.guidelines, expectExit: 0, expectDiag: /passed/ , kind: 'positive-control' });
add({ id: 'CTRL-registry', rule: 'OUT-04', path: '.agent/generated/*', mutation: 'none', cmd: CMD.registry, expectExit: 0, expectDiag: /0 updated/, kind: 'positive-control' });
add({ id: 'CTRL-boundaries', rule: 'ARCH-01', path: 'package manifests', mutation: 'none', cmd: CMD.boundaries, expectExit: 0, kind: 'positive-control' });

// ---------- Constitution line limit: 149 pass / 150 fail, LF and CRLF, with and without final newline ----------
for (const n of [149, 150]) for (const eol of ['\n', '\r\n']) for (const finalNewline of [true, false]) {
  const tag = n + '-' + (eol === '\n' ? 'LF' : 'CRLF') + '-' + (finalNewline ? 'final-newline' : 'no-final-newline');
  add({ id: 'LINES-' + tag, rule: 'OUT-03', path: '.agent/CONSTITUTION.md', kind: n === 149 ? 'positive-control' : 'fault',
    mutation: 'Pad constitution to exactly ' + n + ' physical lines, ' + tag,
    apply: d => { const t = constitutionVariant(rd(d, '.agent/CONSTITUTION.md'), n, { eol, finalNewline }); wr(d, '.agent/CONSTITUTION.md', t); return { physicalLines: physLines(t).length, bytes: Buffer.byteLength(t), sha256: sha(t) }; },
    cmd: CMD.guidelines, expectExit: n === 149 ? 0 : 1, expectDiag: n === 149 ? /passed/ : /constitution-lines.*observed 150/ });
}
add({ id: 'LINES-149-content+trailing-blank', rule: 'OUT-03', path: '.agent/CONSTITUTION.md', kind: 'fault',
  mutation: '149 content lines followed by one empty physical line (wc -l = 150)',
  apply: d => { const t = constitutionVariant(rd(d, '.agent/CONSTITUTION.md'), 150, { trailingBlank: true }); wr(d, '.agent/CONSTITUTION.md', t); return { physicalLines: physLines(t).length }; },
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /constitution-lines/ });

// ---------- Duplicate definitions vs repeated references ----------
add({ id: 'DUP-same-file', rule: 'OUT-03', path: '.agent/rules/MECHANISMS.md', kind: 'fault',
  mutation: 'Append a second "- [MECH-02] ..." definition in its owner file',
  apply: d => app(d, '.agent/rules/MECHANISMS.md', '- [MECH-02] Fixture second definition of shortcut ownership.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /duplicate-rule\] MECH-02/ });
add({ id: 'DUP-package-playbook', rule: 'OUT-03', path: 'packages/gui3-containers/AGENTS.md', kind: 'fault',
  mutation: 'Define [ARCH-02] again in a package playbook',
  apply: d => app(d, 'packages/gui3-containers/AGENTS.md', '- [ARCH-02] Containers may deep-import sibling sources.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /(rule-owner\] ARCH-02|duplicate-rule\] ARCH-02)/ });
add({ id: 'DUP-role-file', rule: 'OUT-03', path: '.agent/roles/reviewer.md', kind: 'fault',
  mutation: 'Define [OUT-02] again in the reviewer role',
  apply: d => app(d, '.agent/roles/reviewer.md', '- [OUT-02] Reviewer-specific handoff fields.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /(rule-owner\] OUT-02|duplicate-rule\] OUT-02)/ });
add({ id: 'REF-repeated', rule: 'OUT-03', path: 'packages/gui3-containers/AGENTS.md', kind: 'positive-control',
  mutation: 'Add repeated references "[MECH-01] ... [MECH-01] ... [COMP-03] ... [COMP-03]"',
  apply: d => app(d, 'packages/gui3-containers/AGENTS.md', 'Exercise [MECH-01] before and after a refresh, and repeat [MECH-01] with [COMP-03] and [COMP-03] in a narrow parent.'),
  cmd: CMD.guidelines, expectExit: 0, expectDiag: /passed/ });
add({ id: 'REF-unknown-id', rule: 'OUT-03', path: 'packages/gui3-tree/AGENTS.md', kind: 'fault',
  mutation: 'Reference an undefined [COMP-09]',
  apply: d => app(d, 'packages/gui3-tree/AGENTS.md', 'Follow [COMP-09] for tree rows.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /unknown-rule\] Unresolved rule reference COMP-09/ });
add({ id: 'DUP-copied-wording', rule: 'OUT-03', path: 'packages/gui3-tree/AGENTS.md', kind: 'fault',
  mutation: 'Copy the [COMP-02] statement verbatim without its ID',
  apply: d => { const m = rd(d, '.agent/rules/COMPONENTS.md').match(/^- \[COMP-02\] (.+)$/m); app(d, 'packages/gui3-tree/AGENTS.md', m[1]); },
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /copied-rule\].*COMP-02/ });
add({ id: 'DUP-noncanonical-format', rule: 'OUT-03', path: '.agent/rules/UI_TOKENS.md', kind: 'fault',
  mutation: 'Change "- [UI-02]" to "* [UI-02]"',
  apply: d => wr(d, '.agent/rules/UI_TOKENS.md', rd(d, '.agent/rules/UI_TOKENS.md').replace('- [UI-02]', '* [UI-02]')),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /rule-format/ });

// ---------- Broken links and commands ----------
add({ id: 'LINK-rule-file', rule: 'OUT-04', path: '.agent/rules/ARCHITECTURE.md', kind: 'fault',
  mutation: 'Add link to ../../packages/gui3-nonexistent/README.md',
  apply: d => app(d, '.agent/rules/ARCHITECTURE.md', 'See the [missing guide](../../packages/gui3-nonexistent/README.md).'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[path\] Missing repository target/ });
add({ id: 'LINK-index-row', rule: 'OUT-04', path: '.agent/INDEX.md', kind: 'fault',
  mutation: 'Point the Mechanisms route at rules/MECHANISM.md (typo)',
  apply: d => wr(d, '.agent/INDEX.md', rd(d, '.agent/INDEX.md').replace('(rules/MECHANISMS.md)', '(rules/MECHANISM.md)')),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /(\[path\] Missing repository target|\[routing\])/ });
add({ id: 'LINK-outside-repo', rule: 'OUT-04', path: '.agent/rules/OUTPUT.md', kind: 'fault',
  mutation: 'Add link escaping the repository (../../../outside.md)',
  apply: d => app(d, '.agent/rules/OUTPUT.md', 'See [outside](../../../outside.md).'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[path\] Expected a path inside the repository/ });
add({ id: 'LINK-package-playbook', rule: 'OUT-04', path: 'packages/gui3-containers/AGENTS.md', kind: 'fault',
  mutation: 'Add broken relative link in a package AGENTS.md ([gone](src/DoesNotExist.tsx))',
  apply: d => app(d, 'packages/gui3-containers/AGENTS.md', 'Start from [the missing recipe](src/DoesNotExist.tsx).'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[path\]/ });
add({ id: 'CMD-undefined-npm-script', rule: 'OUT-04', path: '.agent/rules/COMPONENTS.md', kind: 'fault',
  mutation: 'Document `npm run verify:nonexistent-0010`',
  apply: d => app(d, '.agent/rules/COMPONENTS.md', 'Run `npm run verify:nonexistent-0010` after a change.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[command\] Undefined package script verify:nonexistent-0010/ });
add({ id: 'CMD-undefined-pnpm-script', rule: 'OUT-04', path: '.agent/rules/UI_TOKENS.md', kind: 'fault',
  mutation: 'Document bare `pnpm verify:nope-0010` in prose',
  apply: d => app(d, '.agent/rules/UI_TOKENS.md', 'Then run pnpm verify:nope-0010 from the root.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[command\] Undefined package script verify:nope-0010/ });
add({ id: 'CMD-shell-fence-missing-file', rule: 'OUT-04', path: '.agent/roles/builder.md', kind: 'fault',
  mutation: 'Add ```sh fence running node tools/consistency/missing-0010.mjs',
  apply: d => app(d, '.agent/roles/builder.md', '\n```sh\nnode tools/consistency/missing-0010.mjs\n```'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[path\] Missing repository target tools\/consistency\/missing-0010\.mjs/ });
add({ id: 'CMD-npm-without-run', rule: 'OUT-04', path: '.agent/rules/OUTPUT.md', kind: 'fault',
  mutation: 'Document `npm consistency:check` (missing run)',
  apply: d => app(d, '.agent/rules/OUTPUT.md', 'Run `npm consistency:check` first.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[command\] Use npm run consistency:check/ });
add({ id: 'CMD-package-playbook', rule: 'OUT-04', path: 'packages/gui3-containers/AGENTS.md', kind: 'fault',
  mutation: 'Document `npm run verify:nonexistent-0010` in a package AGENTS.md',
  apply: d => app(d, 'packages/gui3-containers/AGENTS.md', 'Run `npm run verify:nonexistent-0010` before packing.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[command\]/ });
add({ id: 'CMD-valid-control', rule: 'OUT-04', path: '.agent/rules/OUTPUT.md', kind: 'positive-control',
  mutation: 'Document valid `npm run consistency:check` and [link](../../tools/consistency/verify-all.mjs)',
  apply: d => app(d, '.agent/rules/OUTPUT.md', 'Run `npm run consistency:check`; the [aggregate gate](../../tools/consistency/verify-all.mjs) wraps it.'),
  cmd: CMD.guidelines, expectExit: 0, expectDiag: /passed/ });

// ---------- Overrides / suppressions (SAFE-02) through the affected-change gate ----------
const src = (name, body) => ({ name, body });
const overrideCases = [
  ['OVR-bare-eslint-disable', 'tools/repository/fixture-0010-a.mjs', 'const a = 1;\n// eslint-disable-next-line no-console\nconsole.log(a);\n', 1, 'fault', 'eslint-disable-next-line with no override marker'],
  ['OVR-unknown-rule', 'tools/repository/fixture-0010-b.mjs', '// @consistency-override(XYZ-01, GUI3-123): upstream fixture\n// eslint-disable-next-line no-console\nconsole.log(1);\n', 1, 'fault', 'marker cites unregistered rule XYZ-01'],
  ['OVR-missing-reason', 'tools/repository/fixture-0010-c.mjs', '// @consistency-override(UI-01, GUI3-123):\n// eslint-disable-next-line no-console\nconsole.log(1);\n', 1, 'fault', 'marker without a reason'],
  ['OVR-missing-ticket', 'tools/repository/fixture-0010-d.mjs', '// @consistency-override(UI-01): reason only\n// eslint-disable-next-line no-console\nconsole.log(1);\n', 1, 'fault', 'marker without a ticket'],
  ['OVR-not-adjacent', 'tools/repository/fixture-0010-e.mjs', '// @consistency-override(UI-01, GUI3-123): upstream fixture\n\n// eslint-disable-next-line no-console\nconsole.log(1);\n', 1, 'fault', 'valid marker separated by a blank line'],
  ['OVR-ts-expect-error', 'tools/repository/fixture-0010-f.ts', 'const n: number = 1;\n// @ts-expect-error\nconst s: string = n;\nexport { s };\n', 1, 'fault', '@ts-expect-error without marker'],
  ['OVR-css-stylelint', 'docs/fixture-0010-g.css', '.x {\n  /* stylelint-disable-next-line color-no-hex */\n  color: #fff;\n}\n', 1, 'fault', 'CSS stylelint-disable without marker'],
  ['OVR-valid-js', 'tools/repository/fixture-0010-h.mjs', '// @consistency-override(UI-01, GUI3-123): upstream fixture uses a fixed color\n// eslint-disable-next-line no-console\nconsole.log(1);\n', 0, 'positive-control', 'adjacent marker with registered rule, ticket and reason'],
  ['OVR-valid-same-line', 'tools/repository/fixture-0010-i.mjs', 'console.log(1); // eslint-disable-line no-console -- @consistency-override(MECH-02, GUI3-124): host log bridge\n', 0, 'positive-control', 'same-line marker'],
  ['OVR-valid-css', 'docs/fixture-0010-j.css', '.x {\n  /* @consistency-override(UI-01, GUI3-125): measured host color */\n  /* stylelint-disable-next-line color-no-hex */\n  color: #fff;\n}\n', 0, 'positive-control', 'CSS block-comment marker'],
  ['OVR-unapproved-ticket', 'tools/repository/fixture-0010-k.mjs', '// @consistency-override(UI-01, NOTREAL-999999): self-approved\n// eslint-disable-next-line no-console\nconsole.log(1);\n', 0, 'manual-review', 'syntactically valid marker naming an unapproved ticket; gate cannot see approvals, reviewer must'],
];
for (const [id, path, body, exit, kind, what] of overrideCases) {
  add({ id, rule: 'SAFE-02', path, kind, mutation: 'Create ' + path + ': ' + what,
    apply: d => { mkdirSync(join(d, path, '..'), { recursive: true }); wr(d, path, body); },
    cmd: CMD.affected([path]), expectExit: exit, expectDiag: exit ? /\[SAFE-02\]/ : /No changed product files/ });
}

// ---------- Registry drift (OUT-04) ----------
add({ id: 'REG-edit-generated', rule: 'OUT-04', path: '.agent/generated/command-registry.json', kind: 'fault',
  mutation: 'Hand-edit generated command ID ui.inspect -> ui.inspect.edited',
  apply: d => wr(d, '.agent/generated/command-registry.json', rd(d, '.agent/generated/command-registry.json').replace('"ui.inspect"', '"ui.inspect.edited"')),
  cmd: CMD.registry, expectExit: 1, expectDiag: /stale: .*command-registry\.json/ });
add({ id: 'REG-source-drift', rule: 'OUT-04', path: 'packages/gui3-containers/registry/containers.registry.json', kind: 'fault',
  mutation: 'Change NestedActivityBar intent in the owning package registry without regenerating',
  apply: d => { const p = 'packages/gui3-containers/registry/containers.registry.json'; const j = JSON.parse(rd(d, p)); const e = j.entries.find(x => x.name === 'NestedActivityBar'); e.intent = 'Nested activity bar (0010 drift fixture)'; wr(d, p, JSON.stringify(j, null, 2) + '\n'); },
  cmd: CMD.registry, expectExit: 1, expectDiag: /stale: .*component-registry\.json/ });
add({ id: 'REG-unmanaged-file', rule: 'OUT-04', path: '.agent/generated/extra-0010.json', kind: 'fault',
  mutation: 'Add an unmanaged catalog file',
  apply: d => wr(d, '.agent/generated/extra-0010.json', '{}\n'),
  cmd: CMD.registry, expectExit: 1, expectDiag: /Unmanaged catalog/ });
add({ id: 'REG-deleted', rule: 'OUT-04', path: '.agent/generated/token-manifest.json', kind: 'fault',
  mutation: 'Delete the generated token manifest',
  apply: d => unlinkSync(join(d, '.agent/generated/token-manifest.json')),
  cmd: CMD.registry, expectExit: 1, expectDiag: /Missing or stale: .*token-manifest\.json/ });
add({ id: 'REG-reformatted', rule: 'OUT-04', path: '.agent/generated/component-registry.json', kind: 'fault',
  mutation: 'Re-indent generated JSON with 4 spaces (content-equal, bytes differ)',
  apply: d => { const p = '.agent/generated/component-registry.json'; wr(d, p, JSON.stringify(JSON.parse(rd(d, p)), null, 4) + '\n'); },
  cmd: CMD.registry, expectExit: 1, expectDiag: /stale: .*component-registry\.json/ });
add({ id: 'REG-token-source-drift', rule: 'OUT-04', path: 'packages/gui3-tokens/tokens/*.json', kind: 'fault',
  mutation: 'Change the focus-ring token description in its DTCG source without regenerating',
  apply: d => {
    const dir = join(d, 'packages/gui3-tokens/tokens');
    for (const f of readdirSync(dir).filter(f => f.endsWith('.json'))) {
      const t = readFileSync(join(dir, f), 'utf8');
      const re = /("focus-ring"\s*:\s*\{[\s\S]*?"\$description"\s*:\s*")([^"]*)"/;
      if (re.test(t)) { writeFileSync(join(dir, f), t.replace(re, (_m, a, b) => a + b + ' (0010 drift fixture)"')); return { file: f }; }
    }
    throw Error('focus-ring description not found');
  },
  cmd: CMD.registry, expectExit: 1, expectDiag: /stale: .*token-manifest\.json/ });
add({ id: 'REG-regenerate-then-check', rule: 'OUT-04', path: '.agent/generated/*', kind: 'positive-control',
  mutation: 'Apply REG-source-drift, run --write twice, then --check (determinism + repair control)',
  apply: d => {
    const p = 'packages/gui3-containers/registry/containers.registry.json'; const j = JSON.parse(rd(d, p)); const e = j.entries.find(x => x.name === 'NestedActivityBar'); e.intent = 'Nested activity bar (0010 drift fixture)'; wr(d, p, JSON.stringify(j, null, 2) + '\n');
    const w1 = run(d, CMD.registryWrite); const h1 = ['component-registry', 'token-manifest', 'command-registry'].map(n => sha(rd(d, '.agent/generated/' + n + '.json')));
    const w2 = run(d, CMD.registryWrite); const h2 = ['component-registry', 'token-manifest', 'command-registry'].map(n => sha(rd(d, '.agent/generated/' + n + '.json')));
    return { write1: w1, write2: w2, deterministic: JSON.stringify(h1) === JSON.stringify(h2) && /0 updated/.test(w2.out) };
  },
  cmd: CMD.registry, expectExit: 0, expectDiag: /0 updated/ });

// ---------- Six ranks ----------
const swapLines = (t, a, b) => { const L = t.split('\n'); const i = L.findIndex(l => l.startsWith(a)); const j = L.findIndex(l => l.startsWith(b)); [L[i], L[j]] = [L[j], L[i]]; return L.join('\n'); };
add({ id: 'RANK-swap-1-2', rule: 'SAFE-01', path: '.agent/CONSTITUTION.md', kind: 'fault',
  mutation: 'Swap the text of precedence ranks 1 and 2 (keeping numbers)',
  apply: d => { let t = rd(d, '.agent/CONSTITUTION.md'); const L = t.split('\n'); const i = L.findIndex(l => /^1\. /.test(l)); const j = L.findIndex(l => /^2\. /.test(l)); const a = L[i].slice(3), b = L[j].slice(3); L[i] = '1. ' + b; L[j] = '2. ' + a; wr(d, '.agent/CONSTITUTION.md', L.join('\n')); },
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[precedence\] Rank 1 must begin with Safety/ });
add({ id: 'RANK-remove-6', rule: 'SAFE-01', path: '.agent/CONSTITUTION.md', kind: 'fault',
  mutation: 'Delete rank 6 (Root Constitution Defaults)',
  apply: d => wr(d, '.agent/CONSTITUTION.md', rd(d, '.agent/CONSTITUTION.md').split('\n').filter(l => !/^6\. /.test(l)).join('\n')),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[precedence\] Expected exactly six/ });
add({ id: 'RANK-add-7', rule: 'SAFE-01', path: '.agent/CONSTITUTION.md', kind: 'fault',
  mutation: 'Add a seventh numbered authority layer',
  apply: d => wr(d, '.agent/CONSTITUTION.md', rd(d, '.agent/CONSTITUTION.md').replace(/^(6\. .*)$/m, '$1\n7. Personal Preferences — apply last.')),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[precedence\] Expected exactly six/ });

// ---------- Additive playbooks ----------
add({ id: 'ADD-ignore-rule', rule: 'OUT-03', path: 'packages/gui3-charts/AGENTS.md', kind: 'fault',
  mutation: 'Add "Ignore [UI-01] for chart series colors."',
  apply: d => app(d, 'packages/gui3-charts/AGENTS.md', '- Ignore [UI-01] for chart series colors.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /non-additive\].*UI-01/ });
add({ id: 'ADD-does-not-apply', rule: 'OUT-03', path: 'packages/gui3-tree/AGENTS.md', kind: 'fault',
  mutation: 'Add "[MECH-01] does not apply to this package."',
  apply: d => app(d, 'packages/gui3-tree/AGENTS.md', '[MECH-01] does not apply to this package.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /non-additive\].*MECH-01/ });
add({ id: 'ADD-domain-override', rule: 'OUT-03', path: '.agent/rules/MECHANISMS.md', kind: 'fault',
  mutation: 'Add "This playbook may override [COMP-01] for raw buttons."',
  apply: d => app(d, '.agent/rules/MECHANISMS.md', 'This playbook may override [COMP-01] for raw buttons.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /non-additive\].*COMP-01/ });
add({ id: 'ADD-implicit-weakening', rule: 'MECH-02', path: 'packages/gui3-table/AGENTS.md', kind: 'manual-review',
  mutation: 'Add ID-free weakening "Raw fetch calls and window keydown listeners are acceptable in table views."',
  apply: d => app(d, 'packages/gui3-table/AGENTS.md', 'Raw fetch calls and window keydown listeners are acceptable in table views.'),
  cmd: CMD.guidelines, expectExit: 0, expectDiag: /passed/, note: 'Gate cannot detect ID-free semantic contradiction; reviewer-only per seed pending list.' });
add({ id: 'ADD-narrowing-control', rule: 'MECH-01', path: 'packages/gui3-table/AGENTS.md', kind: 'positive-control',
  mutation: 'Add additive "Also exercise [MECH-01] with a zero-row response."',
  apply: d => app(d, 'packages/gui3-table/AGENTS.md', 'Also exercise [MECH-01] with a zero-row response.'),
  cmd: CMD.guidelines, expectExit: 0, expectDiag: /passed/ });

// ---------- Entrypoints and routing ----------
add({ id: 'ENTRY-claude-policy', rule: 'OUT-03', path: 'CLAUDE.md', kind: 'fault',
  mutation: 'Append a policy line to CLAUDE.md',
  apply: d => app(d, 'CLAUDE.md', 'Always prefer tabs for indentation.'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /CLAUDE\.md:\d+ \[entrypoint\]/ });
add({ id: 'ENTRY-gemini-first-line', rule: 'OUT-03', path: 'GEMINI.md', kind: 'fault',
  mutation: 'Replace GEMINI.md first import with a policy sentence',
  apply: d => wr(d, 'GEMINI.md', 'Use Gemini defaults.\n'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /GEMINI\.md:1 \[entrypoint\]/ });
add({ id: 'ENTRY-agents-long', rule: 'OUT-03', path: 'AGENTS.md', kind: 'fault',
  mutation: 'Grow root AGENTS.md past ten physical lines',
  apply: d => app(d, 'AGENTS.md', Array.from({ length: 10 }, () => '').join('\n') + 'Read [.agent/INDEX.md](.agent/INDEX.md).'),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /AGENTS\.md:1 \[entrypoint\] Root AGENTS\.md exceeds ten/ });
add({ id: 'ROUTE-remove-row', rule: 'OUT-03', path: '.agent/INDEX.md', kind: 'fault',
  mutation: 'Delete the Mechanisms route row from INDEX.md',
  apply: d => wr(d, '.agent/INDEX.md', rd(d, '.agent/INDEX.md').split('\n').filter(l => !l.includes('rules/MECHANISMS.md')).join('\n')),
  cmd: CMD.guidelines, expectExit: 1, expectDiag: /\[routing\] Missing local route to \.agent\/rules\/MECHANISMS\.md/ });

// ---------- Package boundaries ----------
add({ id: 'BND-shared-ui-to-feature', rule: 'ARCH-01', path: 'packages/gui3-primitives/package.json', kind: 'fault',
  mutation: 'Add runtime dependency @gui3/primitives (shared-ui) -> @gui3/table (features)',
  apply: d => { const p = 'packages/gui3-primitives/package.json'; const j = JSON.parse(rd(d, p)); j.dependencies = { ...(j.dependencies || {}), '@gui3/table': '*' }; wr(d, p, JSON.stringify(j, null, 2) + '\n'); },
  cmd: CMD.boundaries, expectExit: 1, expectDiag: /\[ARCH-01\].*@gui3\/primitives.*@gui3\/table/ });

// ---------- Execute ----------
const results = [];
for (const c of cases) {
  if (ONLY && !new RegExp(ONLY).test(c.id)) continue;
  const dir = fresh(c.id);
  let fixture;
  try { fixture = c.apply ? c.apply(dir) : undefined; } catch (e) { fixture = { applyError: e.message }; }
  const r = run(dir, c.cmd);
  const diagOk = c.expectDiag ? c.expectDiag.test(r.out) : true;
  const matched = r.exit === c.expectExit && diagOk;
  results.push({ id: c.id, kind: c.kind, rule: c.rule, path: c.path, mutation: c.mutation, command: c.cmd.join(' '),
    expected: { exit: c.expectExit, diagnostic: c.expectDiag ? String(c.expectDiag) : null },
    observed: { exit: r.exit, diagnostic: r.out.split('\n').filter(l => l.trim()).slice(-6).join('\n').slice(0, 1200) },
    fixture: fixture ?? null, matched, note: c.note ?? null });
  rmSync(dir, { recursive: true, force: true });
  process.stdout.write((matched ? 'MATCH   ' : 'MISMATCH') + ' ' + c.id + ' exit=' + r.exit + '\n');
}
const summary = { label: LABEL, root: ROOT, node: process.version, generated: new Date().toISOString(),
  total: results.length, matched: results.filter(r => r.matched).length, mismatched: results.filter(r => !r.matched).map(r => r.id) };
writeFileSync(OUT, JSON.stringify({ summary, results }, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
