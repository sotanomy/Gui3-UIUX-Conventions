// @gui3/design-governance 0.1.0 · six-layer verifier over a GUI3 workspace.
//   1 TOKENS.BUILD   geometry tokens equal the GUI3-LAW-004 contract
//   2 STYLE.CONTRACT no raw colours or CSS pseudo-icons in governed surfaces
//   3 ARCH.IMPORTS / PKG.IDENTITY  no raw <button>/<input>, ID 0 kept, uniform package blueprint, one icon font
//   4 AGENT.ROUTING  every package and the root carry AGENTS.md; the constitution names GUI3-LAW-001..008
//   5 UI.WORKBENCH   browser layers (Playwright + axe) run in tests/functional; recorded here as delegated
//   6 DEBT.RATCHET   suppression comments stay within policy/debt.json exceptions
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { breakoutPage, copiedFont, idZeroFalsy, pseudoIcons, rawColors, rawControls, suppressions } from './rules.js';

export const LAYERS = Object.freeze({ 1: 'tokens', 2: 'styles', 3: 'architecture', 4: 'routing', 5: 'browser', 6: 'debt' });
export const GEOMETRY_TOKENS = Object.freeze({ '--gui3-row-height': '22px', '--gui3-table-row-height': '32px', '--gui3-control-height': '28px', '--gui3-toolbar-height': '40px', '--gui3-action-target-size': '24px', '--gui3-activity-bar-width': '48px', '--gui3-sidebar-width': '320px', '--gui3-inspector-width': '280px', '--gui3-status-bar-height': '22px', '--gui3-title-bar-height': '35px', '--gui3-tab-height': '35px' });
export const PACKAGE_CONTRACT = Object.freeze(['package.json', 'node.graph.json', 'tsconfig.json', 'src', 'atlas/pane.tsx', 'AGENTS.md', 'README.md']);
export const PROFILE_AXES = Object.freeze({
  theme: ['GitHub Light Default', 'One Dark Pro', 'High Contrast Light', 'High Contrast Dark'],
  density: ['compact', 'comfortable'], activityBar: ['regular', 'compact'], tabs: ['regular', 'compact', 'wrapped'],
});

/** 4 x 2 x 2 x 3 = 48 profiles, stable order. */
export function profileMatrix() {
  const out = [];
  for (const theme of PROFILE_AXES.theme) for (const density of PROFILE_AXES.density) for (const activityBar of PROFILE_AXES.activityBar) for (const tabs of PROFILE_AXES.tabs) out.push({ id: out.length, theme, density, activityBar, tabs });
  return out;
}

const SKIP = new Set(['node_modules', 'dist', '.git', '_site', 'build', 'test-results']);
export function* walk(dir, root = dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir).sort()) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full, root); else yield relative(root, full).split(sep).join('/');
  }
}

/** Governed surfaces: package Atlas panes, the unified workbench host and the Pages site sources. */
export function governedFiles(root) {
  const files = [];
  for (const name of existsSync(join(root, 'packages')) ? readdirSync(join(root, 'packages')).sort() : []) {
    // Each package's workbench EditorPane specimen (legacy standalone builder atlases next to it are not shipped to Pages).
    if (existsSync(join(root, 'packages', name, 'atlas', 'pane.tsx'))) files.push(`packages/${name}/atlas/pane.tsx`);
  }
  for (const f of walk(join(root, 'packages', 'gui3-gallery', 'workbench'))) files.push(`packages/gui3-gallery/workbench/${f}`);
  for (const f of walk(join(root, 'atlases', 'site'))) files.push(`atlases/site/${f}`);
  return files;
}

export function verifyWorkspace(root, { debt = null, constitution = '.agent/CONSTITUTION.md' } = {}) {
  const findings = [];
  const read = rel => readFileSync(join(root, rel), 'utf8');
  // Layer 1
  const tokensCss = ['packages/gui3-tokens/dist/tokens.css'].find(f => existsSync(join(root, f)));
  if (tokensCss) {
    const css = read(tokensCss);
    for (const [name, value] of Object.entries(GEOMETRY_TOKENS)) {
      const m = new RegExp(`${name}:\\s*([^;]+);`).exec(css);
      if (!m || m[1].trim() !== value) findings.push({ layer: 1, rule: 'GUI3-LAW-004/geometry-token', path: tokensCss, line: 0, message: `${name} is ${m?.[1]?.trim() ?? 'missing'}, contract ${value}` });
    }
  }
  // Layers 2, 3, 6 over governed sources
  for (const rel of governedFiles(root)) {
    if (/\.(woff2?|ttf|otf)$/.test(rel)) { findings.push(...copiedFont(rel).map(f => ({ layer: 3, ...f }))); continue; }
    if (!/\.(css|tsx?|mjs|js|html)$/.test(rel)) continue;
    const text = read(rel);
    findings.push(...rawColors(rel, text).map(f => ({ layer: 2, ...f })), ...pseudoIcons(rel, text).map(f => ({ layer: 2, ...f })));
    if (rel.endsWith('.html')) findings.push(...breakoutPage(rel, text).map(f => ({ layer: 2, ...f })));
    findings.push(...rawControls(rel, text).map(f => ({ layer: 3, ...f })), ...idZeroFalsy(rel, text).map(f => ({ layer: 3, ...f })));
    findings.push(...suppressions(rel, text).filter(f => !(debt?.exceptions ?? []).some(e => e.path === f.path)).map(f => ({ layer: 6, ...f })));
  }
  // Layer 3: one icon font in packages/ and site/
  for (const top of ['packages', 'atlases/site']) for (const f of walk(join(root, top))) findings.push(...copiedFont(`${top}/${f}`).map(x => ({ layer: 3, ...x })));
  // Layer 3: uniform package blueprint
  for (const name of existsSync(join(root, 'packages')) ? readdirSync(join(root, 'packages')).sort() : []) {
    const dir = join(root, 'packages', name);
    if (!statSync(dir).isDirectory() || !existsSync(join(dir, 'package.json'))) continue;
    for (const part of PACKAGE_CONTRACT) if (!existsSync(join(dir, part))) findings.push({ layer: 3, rule: 'GUI3-LAW-002/blueprint', path: `packages/${name}`, line: 0, message: `missing ${part}` });
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    if (pkg.scripts?.build && !(pkg.files ?? []).includes('dist')) findings.push({ layer: 3, rule: 'GUI3-LAW-002/blueprint', path: `packages/${name}`, line: 0, message: 'a built package must publish dist/' });
    // Layer 4
    if (!existsSync(join(dir, 'AGENTS.md'))) findings.push({ layer: 4, rule: 'GOV-ROUTING/agents', path: `packages/${name}`, line: 0, message: 'missing AGENTS.md' });
  }
  if (existsSync(join(root, constitution))) {
    const text = read(constitution);
    for (let i = 1; i <= 8; i++) { const id = `GUI3-LAW-00${i}`; if (!text.includes(id)) findings.push({ layer: 4, rule: 'GOV-ROUTING/constitution', path: constitution, line: 0, message: `${id} is not codified` }); }
  } else findings.push({ layer: 4, rule: 'GOV-ROUTING/constitution', path: constitution, line: 0, message: 'constitution is missing' });
  return { findings, ok: findings.length === 0, layers: LAYERS, delegated: [{ layer: 5, check: 'UI.WORKBENCH', command: 'npm run test:pages && npm run verify:workbench' }] };
}
