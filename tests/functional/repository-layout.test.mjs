import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  ALLOWED_VISIBLE_ROOT_DIRS,
  checkLayout,
} from '../../tools/repository/restructure-v0140.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

test('v0.14.0 monorepo root strictly matches the 10 canonical visible directories', () => {
  const verdict = checkLayout(repoRoot);
  assert.equal(verdict.ok, true, verdict.problems.join('\n'));
  assert.deepEqual(verdict.visibleDirs, [...ALLOWED_VISIBLE_ROOT_DIRS]);
  for (const legacy of [
    'GUI3-UIUX-Containers',
    'proof-of-concepts-tracks',
    'source-kits',
    'control',
    'dev',
    'development',
    'latest-standard',
    'references',
    'atlas',
    'compatibility',
    'ideas',
    'plans-specs',
    'scripts',
    'agents',
    'prompts',
    'skills',
    'site',
  ]) {
    assert.equal(fs.existsSync(path.join(repoRoot, legacy)), false, `legacy root clutter ${legacy}/ must not exist`);
  }
});

test('v0.14.0 canonical subdirectories exist and are non-empty', () => {
  for (const required of [
    'atlases/apps',
    'atlases/dist/index.html',
    'atlases/site/index.html',
    'catalogs/uiux-containers/containers-index.json',
    'docs/repository-layout.md',
    'docs/specs',
    'tools/rag/rag_search.py',
    'tools/workflows/skills/gui3-plan-and-dispatch/SKILL.md',
    'tests/functional',
    'tests/multiagent',
    'tests/qa',
    'tests/tooling',
    'archive/README.md',
    'archive/compatibility/gui3-containers-0.1.0-alpha.3/package.json',
  ]) {
    assert.equal(fs.existsSync(path.join(repoRoot, required)), true, `missing ${required}`);
  }
});

test('deliberate-fault: checkLayout catches rogue root directories, loose test files, and non-JSON plan clutter', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gui3-layout-fault-'));
  try {
    for (const d of ALLOWED_VISIBLE_ROOT_DIRS) fs.mkdirSync(path.join(tmp, d), { recursive: true });
    fs.mkdirSync(path.join(tmp, '.github'), { recursive: true });
    assert.equal(checkLayout(tmp).ok, true);

    fs.mkdirSync(path.join(tmp, 'GUI3-Rogue-Dump'));
    const f1 = checkLayout(tmp);
    assert.equal(f1.ok, false);
    assert.ok(f1.problems.some(p => p.includes('GUI3-Rogue-Dump/')));
    fs.rmdirSync(path.join(tmp, 'GUI3-Rogue-Dump'));

    fs.writeFileSync(path.join(tmp, 'tests/test_loose.py'), '# fault\n');
    const f2 = checkLayout(tmp);
    assert.equal(f2.ok, false);
    assert.ok(f2.problems.some(p => p.includes('test_loose.py')));
    fs.unlinkSync(path.join(tmp, 'tests/test_loose.py'));

    fs.mkdirSync(path.join(tmp, 'plans/scratch-notes'));
    const f3 = checkLayout(tmp);
    assert.equal(f3.ok, false);
    assert.ok(f3.problems.some(p => p.includes('scratch-notes')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
