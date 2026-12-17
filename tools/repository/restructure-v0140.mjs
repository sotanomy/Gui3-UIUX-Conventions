import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = fileURLToPath(new URL('../../', import.meta.url));

export const ALLOWED_VISIBLE_ROOT_DIRS = Object.freeze([
  'archive',
  'atlases',
  'catalogs',
  'config',
  'docs',
  'packages',
  'plans',
  'receipts',
  'tests',
  'tools',
]);

export const ALLOWED_HIDDEN_ROOT_DIRS = Object.freeze([
  '.agent',
  '.claude',
  '.claude-plugin',
  '.codex',
  '.cursor-plugin',
  '.devcontainer',
  '.github',
  '.git',
]);

function git(root, ...args) {
  return execFileSync('git', args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
}

function ensureParent(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function gitMv(root, fromRel, toRel) {
  const fromAbs = path.join(root, fromRel);
  const toAbs = path.join(root, toRel);
  if (!fs.existsSync(fromAbs)) return false;
  if (fs.statSync(fromAbs).isDirectory() && fs.existsSync(toAbs)) {
    for (const child of fs.readdirSync(fromAbs)) {
      gitMv(root, `${fromRel}/${child}`, `${toRel}/${child}`);
    }
    removeEmptyDir(fromAbs);
    return true;
  }
  ensureParent(toAbs);
  git(root, 'mv', '-k', fromRel, toRel);
  return true;
}

function removeEmptyDir(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  for (const entry of fs.readdirSync(dirPath)) {
    const child = path.join(dirPath, entry);
    if (fs.statSync(child).isDirectory()) removeEmptyDir(child);
  }
  if (fs.readdirSync(dirPath).length === 0) fs.rmdirSync(dirPath);
}

function replaceInFile(root, relPath, replacements) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) return false;
  let text = fs.readFileSync(full, 'utf8');
  const orig = text;
  for (const [from, to] of replacements) {
    if (from instanceof RegExp) {
      text = text.replace(from, to);
    } else {
      text = text.split(from).join(to);
    }
  }
  if (text !== orig) {
    fs.writeFileSync(full, text, 'utf8');
    return true;
  }
  return false;
}

export function restructureRepository(root = DEFAULT_ROOT) {
  if (checkLayout(root).ok) return;
  // 1. Update .gitignore FIRST so !atlases/dist/** is un-ignored before git mv!
  replaceInFile(root, '.gitignore', [
    ['/atlas/decision-r1/', '/archive/atlas/decision-r1/'],
    ['/references/', '/archive/references/'],
    ['!proof-of-concepts-tracks/*/dist/', '!atlases/dist/\n!atlases/dist/**'],
  ]);

  // 2. Promote active Separated Multi-Atlas Suite into top-level atlases/
  const poc05 = 'proof-of-concepts-tracks/05-poc-gui3-v0130-whole-repo-enhancement-pack';
  if (fs.existsSync(path.join(root, poc05))) {
    gitMv(root, `${poc05}/atlases`, 'atlases/apps');
    gitMv(root, `${poc05}/dist`, 'atlases/dist');
    gitMv(root, `${poc05}/scripts`, 'atlases/scripts');
    gitMv(root, `${poc05}/package.json`, 'atlases/package.json');
    gitMv(root, `${poc05}/tsconfig.json`, 'atlases/tsconfig.json');
    gitMv(root, `${poc05}/README-v0.13.0.md`, 'atlases/README.md');
  }
  if (fs.existsSync(path.join(root, 'proof-of-concepts-tracks'))) {
    git(root, 'rm', '-rf', 'proof-of-concepts-tracks');
  }

  // 3. Fold 1-file site/ into atlases/site/
  if (fs.existsSync(path.join(root, 'site'))) {
    gitMv(root, 'site', 'atlases/site');
  }

  // 4. Move shouting GUI3-UIUX-Containers/ -> lowercase catalogs/uiux-containers/
  if (fs.existsSync(path.join(root, 'GUI3-UIUX-Containers'))) {
    gitMv(root, 'GUI3-UIUX-Containers', 'catalogs/uiux-containers');
  }

  // 5. Move plans-specs/ -> docs/specs/
  if (fs.existsSync(path.join(root, 'plans-specs'))) {
    gitMv(root, 'plans-specs', 'docs/specs');
  }

  // 6. Consolidate scripts/, agents/, prompts/, skills/ under tools/ and remove duplicate .agents/
  if (fs.existsSync(path.join(root, 'scripts'))) {
    gitMv(root, 'scripts', 'tools/rag');
    fs.writeFileSync(path.join(root, 'tools/__init__.py'), '"""GUI3 unified repository tooling package."""\n', 'utf8');
    fs.writeFileSync(path.join(root, 'tools/rag/__init__.py'), '"""GUI3 hybrid code-search and Zilliz RAG indexing package."""\n', 'utf8');
  }
  if (fs.existsSync(path.join(root, 'agents'))) gitMv(root, 'agents', 'tools/workflows/agents');
  if (fs.existsSync(path.join(root, 'prompts'))) gitMv(root, 'prompts', 'tools/workflows/prompts');
  if (fs.existsSync(path.join(root, 'skills'))) gitMv(root, 'skills', 'tools/workflows/skills');
  if (fs.existsSync(path.join(root, '.agents'))) git(root, 'rm', '-rf', '.agents');

  // 7. Quarantine all 9 historical r1..r5 root directories + plans/container-consistency into archive/
  if (fs.existsSync(path.join(root, 'atlas/decision-r1'))) {
    gitMv(root, 'atlas/decision-r1', 'archive/atlas/decision-r1');
    removeEmptyDir(path.join(root, 'atlas'));
  }
  for (const legacyDir of [
    'compatibility',
    'control',
    'dev',
    'development',
    'ideas',
    'latest-standard',
    'references',
    'source-kits',
  ]) {
    if (fs.existsSync(path.join(root, legacyDir))) {
      gitMv(root, legacyDir, `archive/${legacyDir}`);
    }
  }
  if (fs.existsSync(path.join(root, 'plans/container-consistency'))) {
    gitMv(root, 'plans/container-consistency', 'archive/plans/container-consistency');
  }

  ensureParent(path.join(root, 'archive/README.md'));
  fs.writeFileSync(
    path.join(root, 'archive/README.md'),
    [
      '# GUI3 Historical Heritage Archive (`r1`–`r5` & Pre-`v0.13`)',
      '',
      'This directory quarantines read-only historical intake kits, pre-Project-#7 iteration records, `r5` static specimen archives, and `@gui3/containers@0.1.0-alpha.3` shared-host compatibility sources so the repository root stays clean (`10` canonical top-level directories).',
      '',
      '| Subdirectory | Heritage Scope |',
      '| :--- | :--- |',
      '| `archive/atlas/decision-r1/` | Historical Iteration 0002 `r1` decision host |',
      '| `archive/compatibility/` | Frozen `@gui3/containers@0.1.0-alpha.3` shared-host compatibility snapshot |',
      '| `archive/control/` | Pre-Project-#7 Iteration `0001..0029` control records & `r5` selection manifests |',
      '| `archive/dev/` | Historical Nov 2026 package decision snapshots |',
      '| `archive/development/` | Standalone `r3`/`r4` replay consumers and fixtures |',
      '| `archive/ideas/` | Early container research notes |',
      '| `archive/latest-standard/` | Frozen `2026-12-01-r5` Latest Standard HTML specimen archive |',
      '| `archive/plans/` | Retired pre-`.plan.json` markdown planning notes |',
      '| `archive/references/` | Historical `r3` icon generator and Workbench Reviewer `0.4.3` reference inputs |',
      '| `archive/source-kits/` | Frozen wave intake source kits (`0007..0014`) |',
      '',
    ].join('\n'),
    'utf8',
  );

  // 8. Move loose tests/test_*.py into tests/tooling/test_*.py
  const testsRoot = path.join(root, 'tests');
  if (fs.existsSync(testsRoot)) {
    fs.mkdirSync(path.join(testsRoot, 'tooling'), { recursive: true });
    if (!fs.existsSync(path.join(testsRoot, 'tooling/__init__.py'))) {
      fs.writeFileSync(path.join(testsRoot, 'tooling/__init__.py'), '', 'utf8');
    }
    for (const fn of fs.readdirSync(testsRoot).sort()) {
      if (fn.startsWith('test_') && fn.endsWith('.py') && fs.statSync(path.join(testsRoot, fn)).isFile()) {
        gitMv(root, `tests/${fn}`, `tests/tooling/${fn}`);
      }
    }
  }

  // 9. Rewrite .ragignore
  replaceInFile(root, '.ragignore', [
    ['/control/', '/archive/control/'],
    ['/source-kits/', '/archive/source-kits/'],
    ['/development/', '/archive/development/'],
    ['/dev/', '/archive/dev/'],
    ['/latest-standard/', '/archive/latest-standard/'],
    ['/references/', '/archive/references/'],
  ]);

  // 10. Rewrite GitHub Actions RAG workflows
  for (const wf of ['.github/workflows/search-rag.yml', '.github/workflows/sync-rag.yml']) {
    replaceInFile(root, wf, [
      ['python3 scripts/', 'PYTHONPATH=. python3 tools/rag/'],
      ['python3 -u scripts/', 'PYTHONPATH=. python3 -u tools/rag/'],
    ]);
  }

  // 11. Rewrite Governance & Coverage (`site/` -> `atlases/site/`, `atlases/**`)
  replaceInFile(root, 'tools/governance/check-laws.mjs', [
    ['read("site/index.html")', 'read("atlases/site/index.html")'],
    ['"site/index.html does not mount .gui3-root.g3af-frame"', '"atlases/site/index.html does not mount .gui3-root.g3af-frame"'],
    ['join(root, "site")', 'join(root, "atlases/site")'],
    ['`site/${f}: only the workbench template may live in site/`', '`atlases/site/${f}: only the workbench template may live in atlases/site/`'],
  ]);
  replaceInFile(root, 'tools/governance/verify-negative.mjs', [
    ['"site/forms-atlas/index.html"', '"atlases/site/forms-atlas/index.html"'],
    ['join(dir, "site")', 'join(dir, "atlases/site")'],
    ['join(root, "site")', 'join(root, "atlases/site")'],
    ['"GUI3-LAW-001/breakout site/forms-atlas"', '"GUI3-LAW-001/breakout atlases/site/forms-atlas"'],
    ['"site/standards/index.html"', '"atlases/site/standards/index.html"'],
  ]);
  replaceInFile(root, 'tools/governance/sovereign-names.mjs', [
    ['join(root, "site")', 'join(root, "atlases/site")'],
  ]);
  replaceInFile(root, 'packages/gui3-design-governance/src/verify.js', [
    ["walk(join(root, 'site'))", "walk(join(root, 'atlases', 'site'))"],
    ['`site/${f}`', '`atlases/site/${f}`'],
    ["for (const top of ['packages', 'site'])", "for (const top of ['packages', 'atlases/site'])"],
  ]);
  replaceInFile(root, 'packages/gui3-conventions-coverage/src/rules.json', [
    ['"site/**"', '"atlases/**"'],
  ]);
  replaceInFile(root, 'packages/gui3-conventions-coverage/src/index.js', [
    ['site\\/', 'atlases\\/(?:site\\/|apps\\/|dist\\/)?'],
  ]);
  replaceInFile(root, 'packages/gui3-conventions-coverage/tests/coverage.test.mjs', [
    ["globToRegExp('site/**').test('site/index.html')", "globToRegExp('atlases/**').test('atlases/site/index.html')"],
  ]);

  // 12. Rewrite Containers Catalog, Package Workflow & Build
  replaceInFile(root, 'tools/repository/package-workflow.mjs', [
    ["'compatibility/gui3-'", "'archive/compatibility/gui3-'"],
  ]);
  replaceInFile(root, 'tools/containers/build-uiux-containers-catalog.mjs', [
    ["export const OUT_DIR = 'GUI3-UIUX-Containers';", "export const OUT_DIR = 'catalogs/uiux-containers';"],
    ["export const SOURCE_KIT = 'source-kits/", "export const SOURCE_KIT = 'archive/source-kits/"],
    ["export const ADOPTED = 'GUI3-UIUX-Containers/source/containers-727.registry.json';", "export const ADOPTED = 'catalogs/uiux-containers/source/containers-727.registry.json';"],
    ["export const COMPAT_DIR = 'compatibility/gui3-containers-0.1.0-alpha.3';", "export const COMPAT_DIR = 'archive/compatibility/gui3-containers-0.1.0-alpha.3';"],
    ['GUI3-UIUX-Containers/', 'catalogs/uiux-containers/'],
  ]);
  replaceInFile(root, 'tests/functional/uiux-containers-catalog.test.mjs', [
    ['GUI3-UIUX-Containers/', 'catalogs/uiux-containers/'],
    ['compatibility/gui3-containers-0.1.0-alpha.3', 'archive/compatibility/gui3-containers-0.1.0-alpha.3'],
    ['c34c18ae2bf4b8200ad77964a04282eb03baf214f01909c70d504d14c0a5b74d', 'c248f722d451ac1b825e7f43b294aeeb4377276a0ac9ab6dd4035ad2bc6c923d'],
  ]);
  replaceInFile(root, 'tools/gui3-conventions-coverage/uiux-containers/gov-cov-001-uiux-containers.mjs', [
    ['GUI3-UIUX-Containers', 'catalogs/uiux-containers'],
  ]);
  replaceInFile(root, 'tools/gui3-conventions-coverage/uiux-containers/faults/stale-readme.mjs', [
    ['GUI3-UIUX-Containers/', 'catalogs/uiux-containers/'],
  ]);
  replaceInFile(root, 'packages/gui3-gallery/workbench/uiux-containers.tsx', [
    ['GUI3-UIUX-Containers/', 'catalogs/uiux-containers/'],
  ]);
  replaceInFile(root, 'tools/build/__main__.py', [
    ['GUI3-UIUX-Containers/containers-index.json', 'catalogs/uiux-containers/containers-index.json'],
  ]);

  execFileSync(process.execPath, [path.join(root, 'tools/containers/build-uiux-containers-catalog.mjs'), '--root', root], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  // 13. Rewrite Pages Builder & Legacy Content
  replaceInFile(root, 'tools/pages/build-pages-bundle.mjs', [
    ['"proof-of-concepts-tracks/05-poc-gui3-v0130-whole-repo-enhancement-pack/dist"', '"atlases/dist"'],
    ['readFileSync(join(repoRoot, "site/index.html"), "utf8")', 'readFileSync(join(repoRoot, "atlases/site/index.html"), "utf8")'],
    ['"GUI3-UIUX-Containers/containers-index.json"', '"catalogs/uiux-containers/containers-index.json"'],
    ['"latest-standard/00.-gui3-latest-standard-release-index.md"', '"archive/latest-standard/00.-gui3-latest-standard-release-index.md"'],
    ['posix.join("latest-standard",', 'posix.join("archive/latest-standard",'],
  ]);
  replaceInFile(root, 'tools/pages/legacy-content.mjs', [
    ['const L = "latest-standard/";', 'const L = "archive/latest-standard/";'],
    ['const R = "references/workbench-reviewer/";', 'const R = "archive/references/workbench-reviewer/";'],
    ['"development/gui3-containers/START-HERE.html"', '"archive/development/gui3-containers/START-HERE.html"'],
    ['"development/gui3-containers/containers.registry.json"', '"archive/development/gui3-containers/containers.registry.json"'],
    ['"dev/previous-dev-releases/', '"archive/dev/previous-dev-releases/'],
  ]);

  // 14. Rewrite Config & Atlas Framework Router / Engineering Coverage
  replaceInFile(root, 'config/package-catalog.json', [
    ['"compatibility/gui3-containers-0.1.0-alpha.3"', '"archive/compatibility/gui3-containers-0.1.0-alpha.3"'],
    ['"control/iterations/', '"archive/control/iterations/'],
  ]);
  replaceInFile(root, 'config/github-releases.json', [
    ['"control/iterations/', '"archive/control/iterations/'],
  ]);
  replaceInFile(root, 'packages/gui3-atlas-framework/src/router/index.mjs', [
    ['latestStandard: "latest-standard/gui3-plans-specs/"', 'latestStandard: "archive/latest-standard/gui3-plans-specs/"'],
    ['dev: "dev/"', 'dev: "archive/dev/"'],
  ]);
  replaceInFile(root, 'packages/gui3-atlas-framework/component-atlas/engineering/coverage.json', [
    ['"latest-standard/gui3-plans-specs/', '"archive/latest-standard/gui3-plans-specs/'],
    ['control/iterations/', 'archive/control/iterations/'],
  ]);
  replaceInFile(root, 'packages/gui3-atlas-framework/component-atlas/engineering/coverage.test.mjs', [
    ["sha('control/iterations/0018/GUI3-Iteration-0018-Four-Executor-Prompts.md')", "sha('archive/control/iterations/0018/GUI3-Iteration-0018-Four-Executor-Prompts.md')"],
  ]);

  // 15. Rewrite tools/rag/*.py
  const ragDir = path.join(root, 'tools/rag');
  if (fs.existsSync(ragDir)) {
    for (const fn of fs.readdirSync(ragDir)) {
      if (!fn.endsWith('.py')) continue;
      replaceInFile(root, `tools/rag/${fn}`, [
        ['Path(__file__).resolve().parents[1]', 'Path(__file__).resolve().parents[2]'],
        ['from scripts.', 'from tools.rag.'],
        ['from scripts import', 'from tools.rag import'],
        ['"scripts/rag_', '"tools/rag/rag_'],
        ['"scripts/sync_zilliz.py"', '"tools/rag/sync_zilliz.py"'],
        ['Run scripts/sync_zilliz.py', 'Run tools/rag/sync_zilliz.py'],
      ]);
    }
    replaceInFile(root, 'tools/rag/rag_chunks.py', [
      ['r"(?:archive/)?control/iterations/', 'r"control/iterations/'],
      ['r"control/iterations/', 'r"(?:archive/)?control/iterations/'],
    ]);
    replaceInFile(root, 'tools/rag/rag_query.py', [
      [
        'ARCHIVE = ("source-kits/*", "dev/previous-dev-releases/*", "dev/release-mirrors/*",\n           "dev/previous-versions/*", "dev/*/previous-versions/*")',
        'ARCHIVE = ("archive/source-kits/*", "archive/dev/previous-dev-releases/*", "archive/dev/release-mirrors/*",\n           "archive/dev/previous-versions/*", "archive/dev/*/previous-versions/*", "source-kits/*", "dev/previous-dev-releases/*", "dev/release-mirrors/*", "dev/previous-versions/*", "dev/*/previous-versions/*")',
      ],
      ['"latest-standard": ("latest-standard/*",),', '"latest-standard": ("archive/latest-standard/*", "latest-standard/*"),'],
      ['"specs": ("plans-specs/*", "latest-standard/gui3-plans-specs/*"),', '"specs": ("docs/specs/*", "archive/latest-standard/gui3-plans-specs/*", "plans-specs/*", "latest-standard/gui3-plans-specs/*"),'],
      ['"control": ("control/*",),', '"control": ("archive/control/*", "control/*"),'],
      ['"iterations": ("control/iterations/*",),', '"iterations": ("archive/control/iterations/*", "control/iterations/*"),'],
      ['"dev": ("dev/*",),', '"dev": ("archive/dev/*", "dev/*"),'],
      ['"source-kits": ("source-kits/*",),', '"source-kits": ("archive/source-kits/*", "source-kits/*"),'],
      [
        '"plan": ("control/iterations/*/plan.md", "control/iterations/gui3-execution-plan-iteration-*.md"),',
        '"plan": ("archive/control/iterations/*/plan.md", "archive/control/iterations/gui3-execution-plan-iteration-*.md", "control/iterations/*/plan.md", "control/iterations/gui3-execution-plan-iteration-*.md"),',
      ],
      [
        '"prompt": ("prompts/*", "control/iterations/*/prompts/*", "control/iterations/*/*-prompt*.md",\n               "control/iterations/*/*-Prompt*.md"),',
        '"prompt": ("tools/workflows/prompts/*", "archive/control/iterations/*/prompts/*", "archive/control/iterations/*/*-prompt*.md", "archive/control/iterations/*/*-Prompt*.md", "prompts/*", "control/iterations/*/prompts/*", "control/iterations/*/*-prompt*.md", "control/iterations/*/*-Prompt*.md"),',
      ],
      [
        '"output": ("control/iterations/*/outputs/*", "control/iterations/*/*handoff*.md",\n               "control/iterations/*/*Handoff*.md"),',
        '"output": ("archive/control/iterations/*/outputs/*", "archive/control/iterations/*/*handoff*.md", "archive/control/iterations/*/*Handoff*.md", "control/iterations/*/outputs/*", "control/iterations/*/*handoff*.md", "control/iterations/*/*Handoff*.md"),',
      ],
      [
        '"skill": ("skills/*/SKILL.md", ".agents/skills/*/SKILL.md", "control/skills/*"),',
        '"skill": ("tools/workflows/skills/*/SKILL.md", ".claude/skills/*/SKILL.md", "archive/control/skills/*", "skills/*/SKILL.md"),',
      ],
      [
        'ITERATION_NUMBER = re.compile(r"control/iterations/(?:([0-9]{4})/|gui3-execution-plan-iteration-([0-9]{4})-)")',
        'ITERATION_NUMBER = re.compile(r"(?:archive/)?control/iterations/(?:([0-9]{4})/|gui3-execution-plan-iteration-([0-9]{4})-)")',
      ],
      [
        'for priority, prefix in enumerate(("packages/", "latest-standard/", ITERATIONS, "dev/", "source-kits/")):',
        'for priority, prefix in enumerate(("packages/", "atlases/", "catalogs/", "docs/specs/", "archive/latest-standard/", "latest-standard/", "archive/control/iterations/", ITERATIONS, "archive/dev/", "dev/", "archive/source-kits/", "source-kits/")):',
      ],
    ]);
  }

  // 16. Rewrite tools/workflows/skills/gui3-plan-and-dispatch/*.py & tools/repository/*.py
  replaceInFile(root, 'tools/workflows/skills/gui3-plan-and-dispatch/pool.py', [
    ['root = Path(__file__).resolve().parents[2]', 'root = Path(__file__).resolve().parents[4]'],
    ['skills/gui3-plan-and-dispatch/pool.py', 'tools/workflows/skills/gui3-plan-and-dispatch/pool.py'],
  ]);
  replaceInFile(root, 'tools/workflows/skills/gui3-plan-and-dispatch/merge_gate.py', [
    ['TOOLS.parents[1]', 'TOOLS.parents[3]'],
  ]);
  replaceInFile(root, 'tools/repository/board-next.py', [
    ['"skills/gui3-plan-and-dispatch/merge_gate.py"', '"tools/workflows/skills/gui3-plan-and-dispatch/merge_gate.py"'],
  ]);
  replaceInFile(root, 'tools/repository/board-project.py', [
    ['"skills/gui3-plan-and-dispatch/project_board.py"', '"tools/workflows/skills/gui3-plan-and-dispatch/project_board.py"'],
  ]);
  replaceInFile(root, 'tools/repository/github-release.py', [
    ['"latest-standard/releases"', '"archive/latest-standard/releases"'],
  ]);
  replaceInFile(root, 'tools/repository/doctor.mjs', [
    ['scripts/rag_search.py', 'tools/rag/rag_search.py'],
  ]);

  // 17. Rewrite tests/tooling/test_*.py & tests/multiagent/test_v0100_unified_workbench_contract.py
  const toolingTests = path.join(root, 'tests/tooling');
  if (fs.existsSync(toolingTests)) {
    for (const fn of fs.readdirSync(toolingTests)) {
      if (!fn.endsWith('.py') || fn === '__init__.py') continue;
      replaceInFile(root, `tests/tooling/${fn}`, [
        ['Path(__file__).resolve().parents[1]', 'Path(__file__).resolve().parents[2]'],
        ['from scripts.', 'from tools.rag.'],
        ['from scripts import', 'from tools.rag import'],
        ['patch("scripts.', 'patch("tools.rag.'],
        ['"skills/gui3-plan-and-dispatch', '"tools/workflows/skills/gui3-plan-and-dispatch'],
      ]);
    }
    replaceInFile(root, 'tests/tooling/test_board_project.py', [
      ['"tests/test_board_next.py"', '"tests/tooling/test_board_next.py"'],
    ]);
    replaceInFile(root, 'tests/tooling/test_tooling_session_handoffs.py', [
      ['"tests/test_board_project.py"', '"tests/tooling/test_board_project.py"'],
    ]);
    replaceInFile(root, 'tests/tooling/test_iteration_records.py', [
      ['ITERATIONS = ROOT / "control" / "iterations"', 'ITERATIONS = ROOT / "archive" / "control" / "iterations"'],
    ]);
    replaceInFile(root, 'tests/tooling/test_rag_policy.py', [
      ['"control/iterations/', '"archive/control/iterations/'],
      ['"latest-standard/', '"archive/latest-standard/'],
      ['"references/', '"archive/references/'],
      ['"scripts/rag_chunks.py"', '"tools/rag/rag_chunks.py"'],
    ]);
  }
  replaceInFile(root, 'tests/multiagent/test_v0100_unified_workbench_contract.py', [
    ['"site/index.html"', '"atlases/site/index.html"'],
  ]);

  // 18. Wire verify:layout into package.json (bump to 0.14.0) & verify-all-parallel.mjs
  const pkgPath = path.join(root, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.version = '0.14.0';
  pkg.scripts['verify:layout'] = 'node tools/repository/restructure-v0140.mjs --check && node --test tests/functional/repository-layout.test.mjs';
  if (!pkg.scripts['verify:laws'].includes('restructure-v0140.mjs')) {
    pkg.scripts['verify:laws'] = 'node tools/repository/restructure-v0140.mjs --check && ' + pkg.scripts['verify:laws'];
  }
  if (!pkg.scripts['test'].includes('repository-layout.test.mjs')) {
    pkg.scripts['test'] = pkg.scripts['test'] + ' tests/functional/repository-layout.test.mjs';
  }
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

  replaceInFile(root, 'tools/repository/verify-all-parallel.mjs', [
    ["'verify:layout', 'verify:laws'", "'verify:laws'"],
    ["'verify:laws'", "'verify:layout', 'verify:laws'"],
  ]);

  // 19. Update AGENTS.md, CONTRIBUTING.md, .agent/CONSTITUTION.md, docs/repository-layout.md, README.md
  replaceInFile(root, 'AGENTS.md', [
    ['archive/archive/', 'archive/'],
    ['tools/workflows/tools/workflows/', 'tools/workflows/'],
    ['skills/gui3-plan-and-dispatch/', 'tools/workflows/skills/gui3-plan-and-dispatch/'],
    ['(?<!archive/)control/iterations/', 'archive/control/iterations/'],
    ['(control/)', '(archive/control/)'],
    ['python3 scripts/rag_search.py', 'PYTHONPATH=. python3 tools/rag/rag_search.py'],
    ['plans-specs', 'docs/specs'],
    ['(?<!archive/)latest-standard/', 'archive/latest-standard/'],
    ['(dev/00.', '(archive/dev/00.'],
  ].map(([a, b]) => [typeof a === 'string' && a.includes('(?<!') ? new RegExp(a, 'g') : a, b]));

  replaceInFile(root, 'CONTRIBUTING.md', [
    ['skills/gui3-plan-and-dispatch/', 'tools/workflows/skills/gui3-plan-and-dispatch/'],
    [/(?<!archive\/)control\//g, 'archive/control/'],
    ['plans-specs', 'docs/specs'],
    [/(?<!archive\/)development\//g, 'archive/development/'],
    [/(?<!archive\/)compatibility\//g, 'archive/compatibility/'],
    [/(?<!archive\/)latest-standard\//g, 'archive/latest-standard/'],
    [/(?<!archive\/)ideas\//g, 'archive/ideas/'],
  ]);
  replaceInFile(root, '.agent/CONSTITUTION.md', [
    ['`site/`', '`atlases/site/`'],
  ]);

  fs.writeFileSync(
    path.join(root, 'docs/repository-layout.md'),
    [
      '# Repository Directory Architecture (`v0.14.0` Sovereign Monorepo Layout)',
      '',
      'As of `v0.14.0`, `Gui3-UIUX-Conventions` enforces a strict **10-directory top-level monorepo layout** via `npm run verify:layout` (`tools/repository/restructure-v0140.mjs --check` and `tests/functional/repository-layout.test.mjs`), consolidating the 24 organic `r1`–`v0.13` root directories into clean, single-responsibility lowercase domains.',
      '',
      '## Canonical Top-Level Directories (`10` Visible + `5` Hidden)',
      '',
      '| Directory | Responsibility & Constitutional Gate |',
      '| :--- | :--- |',
      '| `packages/` | **23 sovereign `@gui3/*` workspace packages** (`N00..N16` + `C01..C06`), each carrying `package.json`, `node.graph.json`, `tsconfig.json`, `src/`, `atlas/pane.tsx`, `AGENTS.md`, and `README.md` (`GUI3-LAW-002`). |',
      '| `atlases/` | **First-class Separated Multi-Atlas Suite** on the VS Code `1.150.0` Core (`atlases/apps/atlas-00..06`, `atlases/dist/`, `atlases/scripts/`, and `atlases/site/index.html` single-workbench shell template for `GUI3-LAW-001`). |',
      '| `catalogs/` | **Machine-readable domain catalogs** (`catalogs/uiux-containers/` — `727` adopted `UIC-*` containers, `29/29` Dual-Host N07 shells, schemas, and `collections/*.json`). |',
      '| `config/` | **Workspace & release configuration** (`config/package-catalog.json`, `config/functional-baseline.json`, `config/github-releases.json`). |',
      '| `docs/` | **Documentation, node architecture specs & visual assets** (`docs/*.md`, `docs/specs/` for all package specs, `docs/assets/screenshots/` Retina `1440x900` PNGs). |',
      '| `plans/` | **`github-multiagent-plugin` Project `#7` release wave manifests** (`plans/v*.plan.json` only; enforced clean with zero loose scratch subdirectories). |',
      '| `receipts/` | **Verification & `blueprint_enforcer` receipts** (`token-contrast*.json`, `playwright-two-engine*.json`, `pages-full-tree*.json`, `separated-atlases*.json`). |',
      '| `tests/` | **Four organized verification suites** (`tests/functional/`, `tests/multiagent/`, `tests/qa/`, `tests/tooling/`) with zero loose root test files. |',
      '| `tools/` | **Unified build, Pages, governance, RAG & workflow tooling** (`tools/build/`, `tools/containers/`, `tools/docs/`, `tools/governance/`, `tools/ops/`, `tools/pages/`, `tools/qa/`, `tools/rag/`, `tools/repository/`, `tools/workflows/`). |',
      '| `archive/` | **Quarantined historical `r1`–`r5` heritage archive** (`archive/{atlas,compatibility,control,dev,development,ideas,latest-standard,plans,references,source-kits}/`, scoped via `.ragignore`). |',
      '',
      '## Hidden Tooling Directories',
      '',
      '- `.agent/CONSTITUTION.md` — Ten binding constitutional laws (`GUI3-LAW-001..010`, `GOV-COV-001`).',
      '- `.claude/` — Claude Code `/solo` skills and `github-multiagent-plugin` runtime.',
      '- `.claude-plugin/` — Claude Code and Copilot plugin marketplace (`marketplace.json`) for `tools/plugins/gui3/`.',
      '- `.codex/` — Codex agent configuration.',
      '- `.cursor-plugin/` — Cursor plugin marketplace (`marketplace.json`) for `tools/plugins/gui3/`.',
      '- `.devcontainer/` — Reproducible container environment.',
      '- `.github/` — GitHub Actions CI/Pages/Autoland workflows and `.github/gdrive-sync.json` zero-POST `PATCH` Drive slot map.',
      '',
    ].join('\n'),
    'utf8',
  );

  replaceInFile(root, 'README.md', [
    ['GUI3-UIUX-Containers/', 'catalogs/uiux-containers/'],
  ]);
}

export function checkLayout(root = DEFAULT_ROOT) {
  const problems = [];
  const entries = fs.readdirSync(root, { withFileTypes: true });
  const visibleDirs = entries
    .filter(e => e.isDirectory() && !e.name.startsWith('.') && !['node_modules', '_site', 'build'].includes(e.name))
    .map(e => e.name)
    .sort();
  const hiddenDirs = entries
    .filter(e => e.isDirectory() && e.name.startsWith('.') && !['.gui3-screenshots', '.rag-index'].includes(e.name))
    .map(e => e.name)
    .sort();

  for (const d of visibleDirs) {
    if (!ALLOWED_VISIBLE_ROOT_DIRS.includes(d)) {
      problems.push(`disallowed visible root directory: ${d}/ (allowed: ${ALLOWED_VISIBLE_ROOT_DIRS.join(', ')})`);
    }
  }
  for (const req of ALLOWED_VISIBLE_ROOT_DIRS) {
    if (!visibleDirs.includes(req)) {
      problems.push(`missing required canonical root directory: ${req}/`);
    }
  }
  for (const hd of hiddenDirs) {
    if (!ALLOWED_HIDDEN_ROOT_DIRS.includes(hd)) {
      problems.push(`disallowed hidden root directory: ${hd}/`);
    }
  }
  const testsPath = path.join(root, 'tests');
  if (fs.existsSync(testsPath)) {
    const looseTests = fs.readdirSync(testsPath, { withFileTypes: true }).filter(e => e.isFile());
    if (looseTests.length > 0) {
      problems.push(`loose files in tests/ root: ${looseTests.map(e => e.name).join(', ')} (place under tests/{functional,multiagent,qa,tooling}/)`);
    }
  }
  const plansPath = path.join(root, 'plans');
  if (fs.existsSync(plansPath)) {
    const badPlans = fs.readdirSync(plansPath).filter(n => !n.endsWith('.plan.json'));
    if (badPlans.length > 0) {
      problems.push(`non-.plan.json entries in plans/: ${badPlans.join(', ')}`);
    }
  }
  return { ok: problems.length === 0, visibleDirs, hiddenDirs, problems };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const apply = process.argv.includes('--apply');
  const check = process.argv.includes('--check');
  const rootIdx = process.argv.indexOf('--root');
  const root = rootIdx >= 0 ? path.resolve(process.argv[rootIdx + 1]) : DEFAULT_ROOT;
  if (apply) {
    restructureRepository(root);
  }
  const verdict = checkLayout(root);
  console.log(JSON.stringify(verdict, null, 2));
  if ((check || apply) && !verdict.ok) process.exit(1);
}
