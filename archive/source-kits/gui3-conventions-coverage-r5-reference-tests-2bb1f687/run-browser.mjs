import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
if (!existsSync(join(root, 'browser/node_modules/playwright-core/package.json'))) {
  console.error('From the kit root run npm ci --prefix browser --offline --ignore-scripts --no-audit --no-fund, then npm --prefix browser run browsers');
  process.exit(2);
}
const base = resolve(process.argv[2] ?? join(root, 'results'));
mkdirSync(base, { recursive: true });
const result = mkdtempSync(join(base, 'run-'));
const evidence = join(result, 'evidence');
mkdirSync(evidence);
console.log('Browser evidence:', evidence);
const atlas = stem => join(root, 'atlas', 'GUI3-N07-' + stem + '-Atlas-0.1.0-alpha.5.html');
const workbench = atlas('Workbench-Container');
const nested = atlas('Nested-Activity-Bar');
const routes = ['commands', 'layers', 'panes', 'preview', 'tabs', 'windows'];
const engines = ['chromium', 'firefox'];
function launch(file, args) {
  return spawnSync(process.execPath, [join(root, 'browser', file), ...args], {
    cwd: result, env: { ...process.env, BROWSERS: engines.join(',') }, stdio: 'inherit'
  }).status === 0;
}
function sha(file) { return createHash('sha256').update(readFileSync(file)).digest('hex'); }
const workbenchOk = launch('verify-atlas.mjs', [workbench]);
const nestedOk = launch('nested-workspace.mjs', [nested, evidence]);
try {
  const work = JSON.parse(readFileSync(join(evidence, 'atlas-acceptance.json'), 'utf8'));
  const activity = JSON.parse(readFileSync(join(evidence, 'nested-workspace.json'), 'utf8'));
  if (!workbenchOk || !nestedOk || work.sha256 !== sha(workbench) || activity.sha256 !== sha(nested) || activity.id !== 'N07.WORKSPACE') throw Error('Browser replay or asset identity failed');
  for (const engine of engines) {
    const row = work.browsers[engine];
    if (row.scenarios.map(s => s.id).sort().join() !== routes.join() ||
        !row.scenarios.every(s => s.outcome === 'pass') || row.errors.length ||
        row.axe.map(s => s.width).sort((a,b) => a-b).join() !== '320,1200' || !row.axe.every(s => s.violations.length === 0) ||
        row.version !== activity.browsers[engine].version || activity.browsers[engine].outcome !== 'pass') throw Error('Incomplete evidence for ' + engine);
    console.log(engine, row.version, '7 journeys passed, 2 axe scans passed');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
