import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkRepository, readCatalog } from '../repository/package-workflow.mjs';
import { checkBoundaries } from './check-boundaries.mjs';
import { checkGuidelines, readRuleIds } from './check-guidelines.mjs';
import { generateRegistries } from './generate-registries.mjs';
import { suppressionIssues } from './source-suppressions.mjs';

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url));
const sourceFile = /\.(?:[cm]?[jt]sx?|css)$/i;
const skippedDirs = new Set(['.git', 'node_modules', 'dist', 'coverage', 'vendor', 'fixtures', 'compatibility']);
const overrideCommentPattern = /@consistency-override\(\s*([A-Z][A-Z0-9]*-\d+)\s*,\s*([A-Za-z][A-Za-z0-9]*-\d+)\s*\)\s*:\s*([^\n*]+?)(?:\*\/)?\s*$/gm;

function countPhysicalLines(filePath) {
  const raw = readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (!raw) return 0;
  return (raw.endsWith('\n') ? raw.slice(0, -1) : raw).split('\n').length;
}

function walkRepoSources(root, startRel) {
  const startAbs = join(root, startRel);
  if (!existsSync(startAbs)) return [];
  const files = [];
  function visit(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (skippedDirs.has(entry.name)) continue;
      const abs = join(dir, entry.name);
      const st = lstatSync(abs, { throwIfNoEntry: false });
      if (!st || st.isSymbolicLink()) continue;
      const rel = relative(root, abs).split(sep).join('/');
      if (st.isDirectory()) visit(abs);
      else if (st.isFile() && sourceFile.test(rel) && !rel.endsWith('.test.mjs')) files.push(rel);
    }
  }
  visit(startAbs);
  return files.sort();
}

export async function auditDebt(rootDir = defaultRoot) {
  const root = realpathSync(rootDir);
  const errors = [];
  const constitutionPath = join(root, '.agent/CONSTITUTION.md');
  const constitutionLines = existsSync(constitutionPath) ? countPhysicalLines(constitutionPath) : -1;
  if (constitutionLines < 0) {
    errors.push('.agent/CONSTITUTION.md:1 [required-file] Missing .agent/CONSTITUTION.md. Hint: Restore .agent/CONSTITUTION.md (< 150 lines).');
  } else if (constitutionLines >= 150) {
    errors.push(`.agent/CONSTITUTION.md:150 [constitution-lines] Physical line budget exceeded (${constitutionLines} >= 150). Hint: Move domain rules to .agent/rules/*.md.`);
  }

  for (const diag of checkGuidelines(root)) {
    errors.push(`${diag.file}:${diag.line} [${diag.check}] ${diag.message}`);
  }

  try {
    await generateRegistries({ mode: '--check', root });
  } catch (err) {
    errors.push(String(err?.message || err));
  }

  let catalogPackages = 0;
  try {
    const catalog = readCatalog(root);
    catalogPackages = catalog.packages.length;
    const packages = catalog.packages.map(entry => ({
      ...entry,
      manifest: JSON.parse(readFileSync(join(root, entry.directory, 'package.json'), 'utf8')),
    }));
    const policy = JSON.parse(readFileSync(join(root, 'tools/consistency/package-layers.json'), 'utf8'));
    errors.push(...checkBoundaries(packages, policy));
    checkRepository(root, catalog);
  } catch (err) {
    const msg = String(err?.message || err);
    errors.push(msg.startsWith('[') ? msg : `[ARCH-01] config/package-catalog.json: ${msg}`);
  }

  // Scan tools/consistency and packages/*/src for tracked overrides and unapproved suppressions
  const knownIds = readRuleIds(root);
  const overrides = [];
  const unapprovedSuppressions = [];
  const scannedSources = [
    ...walkRepoSources(root, 'tools/consistency'),
    ...walkRepoSources(root, 'packages'),
  ];
  for (const rel of scannedSources) {
    const text = readFileSync(join(root, rel), 'utf8');
    for (const m of text.matchAll(overrideCommentPattern)) {
      const line = text.slice(0, m.index).split(/\r?\n/).length;
      overrides.push({
        file: rel,
        line,
        ruleId: m[1],
        ticketId: m[2],
        reason: m[3].trim(),
      });
    }
    // Check tools/consistency strictly for zero unapproved suppressions
    if (rel.startsWith('tools/consistency/')) {
      for (const issue of suppressionIssues(rel, text, null, knownIds)) {
        unapprovedSuppressions.push(issue);
      }
    }
  }
  errors.push(...unapprovedSuppressions);

  return {
    ok: errors.length === 0,
    constitutionLines,
    constitutionBudgetMax: 149,
    catalogPackages,
    scannedSourceFiles: scannedSources.length,
    trackedOverridesCount: overrides.length,
    trackedOverrides: overrides,
    unapprovedSuppressionsCount: unapprovedSuppressions.length,
    errors,
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  let root = defaultRoot;
  let json = false;
  for (let i = 0; i < args.length;) {
    if (args[i] === '--json') { json = true; i++; }
    else if (args[i] === '--root' && args[i + 1]) { root = resolve(args[i + 1]); i += 2; }
    else {
      console.error('Usage: node tools/consistency/audit-debt.mjs [--json] [--root <dir>]');
      process.exit(2);
    }
  }
  auditDebt(root).then(report => {
    if (json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(
        `Phase 5 debt & ratchet audit: constitution=${report.constitutionLines}/149 lines, ` +
        `catalogPackages=${report.catalogPackages}, trackedOverrides=${report.trackedOverridesCount}, ` +
        `unapprovedSuppressions=${report.unapprovedSuppressionsCount}.`
      );
      for (const err of report.errors) console.error(err);
    }
    if (!report.ok) process.exitCode = 1;
  }, err => {
    console.error('[OUT-04] Debt audit failed:', err?.message || err);
    process.exitCode = 1;
  });
}
