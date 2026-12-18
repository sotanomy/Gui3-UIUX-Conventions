// Single-Source-of-Truth Gate: https://github.com/sotanomy/vscode-rich -> Gui3-UIUX-Conventions
// Verifies positive alignment (Hardpoint seams 0001 + 0002, 462 pure --vscode-* tokens, 0 custom tokens,
// @vscode-rich/react-ui exports, and cross-package 1.152.0 baseline) plus deliberate-fault detection.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import {
  auditVscodeRichTokensInText,
  LOCK_REL,
  REPO_ROOT,
  REQUIRED_REACT_UI_EXPORTS,
  TOKEN_MANIFEST_REL,
  verifyVscodeRichSourceOfTruth,
  VSCODE_RICH_REPO_URL,
} from '../../tools/repository/sync-vscode-rich.mjs';

test('sotanomy/vscode-rich is the verified single source of truth for Gui3-UIUX-Conventions', () => {
  const report = verifyVscodeRichSourceOfTruth(REPO_ROOT);
  assert.deepEqual(report.problems, [], report.problems.join('\n'));
  assert.equal(report.ok, true);
  assert.equal(report.sourceOfTruth, VSCODE_RICH_REPO_URL);
  assert.equal(report.version, '1.152.0');
  assert.equal(report.chromeSeamId, 'hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1');
  assert.equal(report.reactSurfacesSeamId, 'hp:vscode-enterprise-react-tiers-and-diagnostics@v2');
  assert.equal(report.pureUpstreamColorTokens, 462);
  assert.equal(report.customColorTokens, 0);
});

test('richTokenManifest.json mirrors all 462 pure upstream --vscode-* tokens and @vscode-rich/react-ui exports', () => {
  const lock = JSON.parse(readFileSync(join(REPO_ROOT, LOCK_REL), 'utf8'));
  const manifest = JSON.parse(readFileSync(join(REPO_ROOT, TOKEN_MANIFEST_REL), 'utf8'));
  assert.equal(manifest.upstream_version, '1.152.0');
  assert.equal(manifest.count, 462);
  assert.equal(manifest.custom_tokens, 0);
  assert.deepEqual(lock.reactUiContract.exports, [...REQUIRED_REACT_UI_EXPORTS]);
});

test('deliberate faults: custom --vscode-vscodeRich-* or non-manifest --vscode-* tokens are rejected', () => {
  const manifest = JSON.parse(readFileSync(join(REPO_ROOT, TOKEN_MANIFEST_REL), 'utf8'));
  const valid = new Set(manifest.tokens);

  const ok = auditVscodeRichTokensInText(
    'fixture.css',
    '.ok { background: var(--vscode-editor-background); color: var(--vscode-editor-foreground); }',
    valid,
  );
  assert.deepEqual(ok, []);

  const customFault = auditVscodeRichTokensInText(
    'fault-custom.css',
    '.bad { background: var(--vscode-vscodeRich-accent); }',
    valid,
  );
  assert.ok(customFault.some((p) => p.includes('forbidden custom token --vscode-vscodeRich-accent')));

  const nonManifestFault = auditVscodeRichTokensInText(
    'fault-unknown.css',
    '.bad { color: var(--vscode-inventedNonExistentToken-foreground); }',
    valid,
  );
  assert.ok(nonManifestFault.some((p) => p.includes('non-upstream VS Code token --vscode-inventedNonExistentToken-foreground')));
});
