#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import semver from 'semver';

const repoRoot = process.cwd();
const TARGET_VERSIONS = {
  '@gui3/atlas-framework': '0.13.0',
  '@gui3/charts': '0.13.0',
  '@gui3/containers': '0.13.0',
  '@gui3/conventions-coverage': '0.13.0',
  '@gui3/design-governance': '0.13.0',
  '@gui3/echarts-offline-bridge': '5.6.2',
  '@gui3/forms': '0.13.0',
  '@gui3/gallery': '0.13.0',
  '@gui3/graph': '1.1.0',
  '@gui3/host-bridge': '0.13.0',
  '@gui3/icons': '6.6.0',
  '@gui3/lint': '0.13.0',
  '@gui3/patterns': '0.13.0',
  '@gui3/primitives': '0.13.0',
  '@gui3/product-icons': '6.6.0',
  '@gui3/qa': '0.13.0',
  '@gui3/standards': '0.5.0',
  '@gui3/table': '0.13.0',
  '@gui3/tokens': '0.13.0',
  '@gui3/tree': '0.13.0',
  '@gui3/ux-core': '0.13.0',
  '@gui3/workbench': '0.13.0',
  '@gui3/workbench-reviewer': '0.5.0',
};

const pkgsDir = path.join(repoRoot, 'packages');
const writeJson = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 2) + '\n', 'utf8');

// A @gui3/* peer range that excludes the new wave version gains `|| <new>` (strict peers must accept the repacked set).
// @gui3/containers keeps its documented alpha.3 compatibility copy (GUI3-LAW-002), so its ranges are left alone.
function widenPeers(peers) {
  for (const [dep, range] of Object.entries(peers ?? {})) {
    const next = TARGET_VERSIONS[dep];
    if (!next || dep === '@gui3/containers' || range === '*') continue;
    if (!semver.satisfies(next, range, { includePrerelease: true })) peers[dep] = `${range} || ${next}`;
  }
}

// check-repository requires every exported ./registry* JSON and package-lock.json root to carry the package version.
function syncIdentity(dir, pj) {
  const targets = (v) => (typeof v === 'string' ? [v] : Object.values(v ?? {}).flatMap(targets));
  for (const [alias, t] of Object.entries(pj.exports ?? {})) {
    if (!alias.startsWith('./registry') || alias.endsWith('.schema.json')) continue;
    for (const f of targets(t).filter((x) => x.endsWith('.json'))) {
      const file = path.join(dir, f);
      if (!fs.existsSync(file)) continue;
      const reg = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (reg.package === pj.name && reg.version !== pj.version) { reg.version = pj.version; writeJson(file, reg); }
    }
  }
  const lockPath = path.join(dir, 'package-lock.json');
  if (fs.existsSync(lockPath)) {
    const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    if (lock.packages?.['']) lock.packages[''].version = pj.version;
    lock.version = pj.version;
    writeJson(lockPath, lock);
  }
}
if (fs.existsSync(pkgsDir)) {
  for (const d of fs.readdirSync(pkgsDir)) {
    const pjPath = path.join(pkgsDir, d, 'package.json');
    if (!fs.existsSync(pjPath)) continue;
    const pj = JSON.parse(fs.readFileSync(pjPath, 'utf8'));
    if (TARGET_VERSIONS[pj.name]) {
      widenPeers(pj.peerDependencies);
      pj.version = TARGET_VERSIONS[pj.name];
      fs.writeFileSync(pjPath, JSON.stringify(pj, null, 2) + '\n', 'utf8');
      syncIdentity(path.join(pkgsDir, d), pj);
      console.log(`[BUMPED v0.13.0] ${pj.name} -> ${pj.version}`);
    }
  }
}

const catConfigPath = path.join(repoRoot, 'config/package-catalog.json');
if (fs.existsSync(catConfigPath)) {
  const cfg = JSON.parse(fs.readFileSync(catConfigPath, 'utf8'));
  if (Array.isArray(cfg.packages)) {
    for (const p of cfg.packages) {
      widenPeers(p.gui3Peers);
      if (TARGET_VERSIONS[p.name]) { p.version = TARGET_VERSIONS[p.name]; if (p.approvedPin) p.approvedPin = p.version; }
    }
  }
  writeJson(catConfigPath, cfg);
  console.log('[UPDATED] config/package-catalog.json (23 package versions)');
}
