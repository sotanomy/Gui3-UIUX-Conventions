#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildModeMatrix } from '../dist/matrix.js';
import { evaluateRegistryContrast } from '../dist/contrast.js';
import { diffPngBuffers } from '../dist/visual.js';
import { createConformanceReport, formatConformanceMarkdown } from '../dist/report.js';

const args = process.argv.slice(2);
const command = args[0] || 'help';

function argValue(flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : null;
}

if (command === 'matrix') {
  const modes = buildModeMatrix();
  console.log(JSON.stringify({ count: modes.length, modes }, null, 2));
} else if (command === 'contrast') {
  const registryPath = argValue('--registry');
  if (!registryPath) {
    console.error('Usage: gui3-qa contrast --registry <path/to/tokens.registry.json>');
    process.exit(2);
  }
  const registry = JSON.parse(readFileSync(resolve(registryPath), 'utf8'));
  const result = evaluateRegistryContrast(registry);
  console.log(JSON.stringify({
    ok: result.ok,
    totalChecks: result.totalChecks,
    minTextRatio: result.minTextRatio,
    minIndicatorRatio: result.minIndicatorRatio,
    violations: result.violations,
    openPolicyFindings: result.openPolicyFindings
  }, null, 2));
  process.exit(result.ok ? 0 : 1);
} else if (command === 'visual-diff') {
  const base = argValue('--baseline');
  const cand = argValue('--candidate');
  const maxRatio = argValue('--max-ratio');
  if (!base || !cand) {
    console.error('Usage: gui3-qa visual-diff --baseline <a.png> --candidate <b.png> [--max-ratio 0.001]');
    process.exit(2);
  }
  const res = diffPngBuffers(
    readFileSync(resolve(base)),
    readFileSync(resolve(cand)),
    maxRatio ? { maxMismatchRatio: Number(maxRatio) } : {}
  );
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
} else if (command === 'report') {
  const inputPath = argValue('--input');
  const mdOut = argValue('--markdown');
  if (!inputPath) {
    console.error('Usage: gui3-qa report --input <summary.json> [--markdown <RESULTS.md>]');
    process.exit(2);
  }
  const raw = JSON.parse(readFileSync(resolve(inputPath), 'utf8'));
  const report = createConformanceReport(raw);
  if (mdOut) {
    writeFileSync(resolve(mdOut), formatConformanceMarkdown(report) + '\n');
  }
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.standaloneM4Ready ? 0 : 1);
} else {
  console.log([
    '@gui3/qa CLI (N13 · Dual-Mode Automation & Conformance Harness)',
    'Commands:',
    '  gui3-qa matrix                                           Print all 48 N03 mode combinations',
    '  gui3-qa contrast --registry <tokens.registry.json>       Verify WCAG 2.2 AA 4.5:1 / 3.0:1 pairs',
    '  gui3-qa visual-diff --baseline <a.png> --candidate <b.png> Compare Light+/Dark+ PNGs (<0.1% drift)',
    '  gui3-qa report --input <summary.json> [--markdown <out>] Emit QA-REQ-004 Honest Scope report'
  ].join('\n'));
}
