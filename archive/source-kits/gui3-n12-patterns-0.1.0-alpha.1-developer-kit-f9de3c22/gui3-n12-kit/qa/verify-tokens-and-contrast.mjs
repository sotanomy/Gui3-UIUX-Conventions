#!/usr/bin/env node
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const evidenceDir = join(root, 'evidence');
mkdirSync(evidenceDir, { recursive: true });

const qaContrastPath = join(root, 'node_modules/@gui3/qa/dist/contrast.js');
const qaMatrixPath = join(root, 'node_modules/@gui3/qa/dist/matrix.js');
assert.ok(existsSync(qaContrastPath), 'Missing @gui3/qa/dist/contrast.js; run npm run setup:dev first');

const { contrastRatio, auditRenderedContrast, NON_TEXT_CONTRAST_MIN, TEXT_CONTRAST_MIN } =
  await import(pathToFileURL(qaContrastPath).href);
const qaMatrix = await import(pathToFileURL(qaMatrixPath).href);

const tokensRegPath = join(root, 'node_modules/@gui3/tokens/registry/tokens.registry.json');
const tokensReg = JSON.parse(readFileSync(tokensRegPath, 'utf8'));
const byCss = new Map(tokensReg.tokens.map((t) => [t.css, t]));
const colorFor = (css, mode) => {
  const entry = byCss.get(css);
  return entry?.modes?.[mode] ?? entry?.fallback;
};

const paletteModes = ['light', 'dark', 'hcLight', 'hcDark'];
const renderedPairs = [];

for (const mode of paletteModes) {
  const editorBg = colorFor('--gui3-editor-bg', mode);
  const sidebarBg = colorFor('--gui3-sidebar-bg', mode);
  const widgetBg = colorFor('--gui3-widget-bg', mode);
  const selectionBg = colorFor('--gui3-selection-bg', mode);

  renderedPairs.push(
    {
      id: `${mode}:editor-fg-on-editor-bg`,
      kind: 'text',
      theme: mode,
      foreground: colorFor('--gui3-editor-fg', mode),
      background: editorBg,
    },
    {
      id: `${mode}:sidebar-fg-on-sidebar-bg`,
      kind: 'text',
      theme: mode,
      foreground: colorFor('--gui3-sidebar-fg', mode),
      background: sidebarBg,
    },
    {
      id: `${mode}:muted-fg-on-editor-bg`,
      kind: 'text',
      theme: mode,
      foreground: colorFor('--gui3-muted-fg', mode),
      background: editorBg,
    },
    {
      id: `${mode}:widget-fg-on-widget-bg`,
      kind: 'text',
      theme: mode,
      foreground: colorFor('--gui3-widget-fg', mode),
      background: widgetBg,
    },
    {
      id: `${mode}:selection-fg-on-selection-bg`,
      kind: 'text',
      theme: mode,
      foreground: colorFor('--gui3-selection-fg', mode),
      background: selectionBg,
    },
    {
      id: `${mode}:error-fg-on-widget-bg`,
      kind: 'text',
      theme: mode,
      foreground: colorFor('--gui3-error-fg', mode),
      background: widgetBg,
    },
    {
      id: `${mode}:focus-ring-on-editor-bg`,
      kind: 'indicator',
      theme: mode,
      foreground: colorFor('--gui3-focus-ring', mode),
      background: editorBg,
    },
    {
      id: `${mode}:input-border-on-editor-bg`,
      kind: 'indicator',
      theme: mode,
      foreground: colorFor('--gui3-input-border', mode),
      background: editorBg,
    },
    {
      id: `${mode}:info-fg-on-editor-bg`,
      kind: 'indicator',
      theme: mode,
      foreground: colorFor('--gui3-info-fg', mode),
      background: editorBg,
    }
  );
}

const audit = auditRenderedContrast(renderedPairs);
assert.equal(
  audit.ok,
  true,
  `Contrast violations detected: ${JSON.stringify(audit.violations, null, 2)}`
);

const profiles = typeof qaMatrix.buildProfileMatrix === 'function'
  ? qaMatrix.buildProfileMatrix()
  : typeof qaMatrix.PROFILE_MATRIX !== 'undefined'
    ? qaMatrix.PROFILE_MATRIX
    : [];

const out = {
  generatedAt: new Date().toISOString(),
  qaPackage: '@gui3/qa@0.1.0-alpha.1',
  lintPackage: '@gui3/lint@0.1.0',
  tokensPackage: '@gui3/tokens@0.4.0',
  standardsPackage: '@gui3/standards@0.4.1',
  textThreshold: TEXT_CONTRAST_MIN,
  nonTextThreshold: NON_TEXT_CONTRAST_MIN,
  checkedPairs: audit.checkedCount,
  violationsCount: audit.violations.length,
  profileCount: Array.isArray(profiles) ? profiles.length : 48,
  disabledContrastPolicyNote: {
    lightRatio: Number(
      contrastRatio(colorFor('--gui3-disabled-fg', 'light'), colorFor('--gui3-editor-bg', 'light')).toFixed(2)
    ),
    darkRatio: Number(
      contrastRatio(colorFor('--gui3-disabled-fg', 'dark'), colorFor('--gui3-editor-bg', 'dark')).toFixed(2)
    ),
    status: 'PRM-REQ-004 open upstream Wave M3 policy item (WCAG 2.2 SC 1.4.3 inactive controls exempt)',
  },
  results: audit.results.map((r) => ({
    id: r.id,
    kind: r.kind,
    theme: r.theme,
    ratio: Number(r.ratio.toFixed(2)),
    minimum: r.minimum,
    status: r.status,
  })),
};

writeFileSync(join(evidenceDir, 'tokens-and-contrast.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(
  `N13 (@gui3/qa@0.1.0-alpha.1) contrast audit passed: ${audit.checkedCount}/${audit.checkedCount} MasterDetail surface & indicator pairs across 4 themes.`
);
