#!/usr/bin/env node
// GUI3-LAW-008 · 95/5 Code-OSS 1.140.0 fork isolation audit.
//   node scripts/seam-audit.mjs [--diff FILE.patch] [--seams fork/core-seams.json] [--json]
// Counts changed lines (added + removed) per file. Lines under contributionRoot are GUI3-owned; every other file is a core
// seam. Fails when a core seam file is not allow-listed or the core share exceeds maxCoreShare (5%).
// Without --diff the patch is this package's own contribution tree (all lines added) plus fork/core-seams.json corePatch.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = fileURLToPath(new URL('../', import.meta.url));

/** Unified diff -> [{ file, added, removed }]. */
export function parseUnifiedDiff(text) {
  const files = [];
  let current = null;
  for (const line of text.split('\n')) {
    const header = /^\+\+\+ (?:b\/)?(.+)$/.exec(line);
    if (header) { current = { file: header[1].trim(), added: 0, removed: 0 }; if (current.file !== '/dev/null') files.push(current); continue; }
    if (!current || line.startsWith('---')) continue;
    if (line.startsWith('+')) current.added++;
    else if (line.startsWith('-')) current.removed++;
  }
  return files;
}

export function contributionPatch(root = pkg) {
  const base = join(root, 'src', 'vs');
  const out = [];
  const walk = dir => { for (const name of readdirSync(dir).sort()) { const p = join(dir, name); if (statSync(p).isDirectory()) walk(p); else out.push({ file: 'src/' + relative(join(root, 'src'), p).split(sep).join('/'), added: readFileSync(p, 'utf8').split('\n').length, removed: 0 }); } };
  walk(base);
  return out;
}

export function audit(patch, seams) {
  const owned = patch.filter(f => f.file.startsWith(seams.contributionRoot));
  const core = patch.filter(f => !f.file.startsWith(seams.contributionRoot));
  const count = list => list.reduce((n, f) => n + f.added + f.removed, 0);
  const total = count(patch), coreLines = count(core);
  const problems = [];
  for (const f of core) if (!Object.hasOwn(seams.allowedCoreFiles, f.file)) problems.push(`core file ${f.file} is not an allowed seam`);
  const coreShare = total ? coreLines / total : 0;
  if (coreShare > seams.maxCoreShare) problems.push(`core share ${(coreShare * 100).toFixed(2)}% exceeds ${(seams.maxCoreShare * 100).toFixed(0)}%`);
  if (!owned.length) problems.push(`no lines under ${seams.contributionRoot}`);
  return { upstreamBaseline: seams.upstreamBaseline, files: patch.length, totalLines: total, ownedLines: total - coreLines, coreLines,
    coreShare: Number(coreShare.toFixed(4)), ownedShare: Number((1 - coreShare).toFixed(4)), coreFiles: core.map(f => f.file), problems, ok: problems.length === 0 };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const argv = process.argv.slice(2);
  const opt = name => { const at = argv.indexOf(name); return at >= 0 ? argv[at + 1] : null; };
  const seams = JSON.parse(readFileSync(opt('--seams') ?? join(pkg, 'fork/core-seams.json'), 'utf8'));
  const patch = opt('--diff') ? parseUnifiedDiff(readFileSync(opt('--diff'), 'utf8')) : [...contributionPatch(), ...seams.corePatch];
  const result = audit(patch, seams);
  if (argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else console.log(`seam-audit Code-OSS ${result.upstreamBaseline}: ${result.ownedLines}/${result.totalLines} lines GUI3-owned (${(result.ownedShare * 100).toFixed(2)}%), core ${(result.coreShare * 100).toFixed(2)}% in ${result.coreFiles.length} allowed seam file(s)` + (result.ok ? '' : '\n  ' + result.problems.join('\n  ')));
  process.exit(result.ok ? 0 : 1);
}
