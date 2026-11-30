#!/usr/bin/env node
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const evidenceDir = join(root, 'evidence');
mkdirSync(evidenceDir, { recursive: true });

const qaContrastUrl = pathToFileURL(
  existsSync(join(root, 'node_modules/@gui3/qa/dist/contrast.js'))
    ? join(root, 'node_modules/@gui3/qa/dist/contrast.js')
    : '/tmp/gui3_pkgs/qa/package/dist/contrast.js'
).href;

const { contrastRatio, auditRenderedContrast, NON_TEXT_CONTRAST_MIN, TEXT_CONTRAST_MIN } =
  await import(qaContrastUrl);

const tokensRegPath = existsSync(join(root, 'node_modules/@gui3/tokens/registry/tokens.registry.json'))
  ? join(root, 'node_modules/@gui3/tokens/registry/tokens.registry.json')
  : '/tmp/gui3_pkgs/tokens/package/registry/tokens.registry.json';

const tokensReg = JSON.parse(readFileSync(tokensRegPath, 'utf8'));
const byCss = new Map(tokensReg.tokens.map((t) => [t.css, t]));
const colorFor = (css, mode) => {
  const entry = byCss.get(css);
  return entry?.modes?.[mode] ?? entry?.fallback;
};

const paletteModes = ['light', 'dark', 'hcLight', 'hcDark'];
const seriesTokenNames = [
  '--gui3-info-fg',
  '--gui3-success-fg',
  '--gui3-warning-fg',
  '--gui3-syntax-keyword-fg',
  '--gui3-syntax-string-fg',
  '--gui3-error-fg',
];

const renderedPairs = [];

for (const mode of paletteModes) {
  const editorBg = colorFor('--gui3-editor-bg', mode);
  const widgetBg = colorFor('--gui3-widget-bg', mode);

  renderedPairs.push({
    id: `${mode}:axis-input-border-vs-editor-bg`,
    kind: 'indicator',
    theme: mode,
    foreground: colorFor('--gui3-input-border', mode),
    background: editorBg,
  });
  renderedPairs.push({
    id: `${mode}:focus-ring-vs-editor-bg`,
    kind: 'indicator',
    theme: mode,
    foreground: colorFor('--gui3-focus-ring', mode),
    background: editorBg,
  });

  for (const sTok of seriesTokenNames) {
    renderedPairs.push({
      id: `${mode}:series-${sTok.replace('--gui3-', '')}-vs-editor-bg`,
      kind: 'indicator',
      theme: mode,
      foreground: colorFor(sTok, mode),
      background: editorBg,
    });
  }

  renderedPairs.push({
    id: `${mode}:editor-fg-vs-editor-bg`,
    kind: 'text',
    theme: mode,
    foreground: colorFor('--gui3-editor-fg', mode),
    background: editorBg,
  });
  renderedPairs.push({
    id: `${mode}:muted-fg-vs-editor-bg`,
    kind: 'text',
    theme: mode,
    foreground: colorFor('--gui3-muted-fg', mode),
    background: editorBg,
  });
  renderedPairs.push({
    id: `${mode}:widget-fg-vs-widget-bg`,
    kind: 'text',
    theme: mode,
    foreground: colorFor('--gui3-widget-fg', mode),
    background: widgetBg,
  });
}

const audit = auditRenderedContrast(renderedPairs);
assert.equal(
  audit.ok,
  true,
  `Contrast violations detected: ${JSON.stringify(audit.violations, null, 2)}`
);

const indicatorRatios = audit.results
  .filter((r) => r.kind === 'indicator')
  .map((r) => r.ratio);
const textRatios = audit.results
  .filter((r) => r.kind === 'text')
  .map((r) => r.ratio);

const minGraphicalRatio = Math.min(...indicatorRatios);
const minTextRatio = Math.min(...textRatios);

assert.ok(minGraphicalRatio >= NON_TEXT_CONTRAST_MIN);
assert.ok(minTextRatio >= TEXT_CONTRAST_MIN);

const summary = {
  ok: true,
  nonTextThreshold: NON_TEXT_CONTRAST_MIN,
  textThreshold: TEXT_CONTRAST_MIN,
  checkedPairs: audit.checkedCount,
  minGraphicalRatio: Number(minGraphicalRatio.toFixed(2)),
  minTextRatio: Number(minTextRatio.toFixed(2)),
  noteOnGui3Border: {
    lightRatio: Number(contrastRatio(colorFor('--gui3-border', 'light'), colorFor('--gui3-editor-bg', 'light')).toFixed(2)),
    darkRatio: Number(contrastRatio(colorFor('--gui3-border', 'dark'), colorFor('--gui3-editor-bg', 'dark')).toFixed(2)),
    mitigation: '@gui3/charts uses --gui3-input-border (>=3.03:1) for structural axes, ticks, gridlines, brush frames, and cell outlines.',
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

writeFileSync(join(evidenceDir, 'contrast-and-tokens.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log(
  `N13 contrast audit passed (${audit.checkedCount} pairs across 4 themes): min graphical = ${minGraphicalRatio.toFixed(2)}:1 (>=3:1), min text = ${minTextRatio.toFixed(2)}:1 (>=4.5:1).`
);
