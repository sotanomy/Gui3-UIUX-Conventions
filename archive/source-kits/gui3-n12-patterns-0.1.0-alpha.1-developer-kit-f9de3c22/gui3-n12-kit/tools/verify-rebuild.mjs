#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const project = join(root, 'source', 'gui3-patterns');
const { version } = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'));
const archive = `gui3-patterns-${version}.tgz`;
const digest = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

const output = mkdtempSync(join(tmpdir(), 'gui3-n12-repack-'));
try {
  // 1. Verify byte-for-byte tarball rebuild
  const npmCli = process.env.npm_execpath || 'npm';
  const packArgs = ['pack', '--silent', '--pack-destination', output];
  if (npmCli.endsWith('.js') || npmCli.endsWith('.mjs') || npmCli.endsWith('.cjs')) {
    execFileSync(process.execPath, [npmCli, ...packArgs], { cwd: project, stdio: 'inherit' });
  } else {
    execFileSync(npmCli, packArgs, { cwd: project, stdio: 'inherit' });
  }
  const actualTarSha = digest(join(output, archive));
  const expectedTarSha = digest(join(root, 'packages', archive));
  assert.equal(actualTarSha, expectedTarSha, 'Repacked tarball SHA-256 differs from staged archive');

  // 2. Verify byte-for-byte offline HTML demo rebuild
  const rebuiltHtml = join(output, 'rebuilt-demo.html');
  execFileSync(process.execPath, [join(root, 'demo', 'build.mjs'), rebuiltHtml], {
    cwd: root,
    stdio: 'inherit',
  });
  const actualHtmlSha = digest(rebuiltHtml);
  const expectedHtmlSha = digest(join(root, 'GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html'));
  assert.equal(actualHtmlSha, expectedHtmlSha, 'Rebuilt offline HTML demo SHA-256 differs from staged HTML');

  console.log(`Rebuild verified byte-for-byte:\n  ${actualTarSha}  ${archive}\n  ${actualHtmlSha}  GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html`);
} finally {
  rmSync(output, { recursive: true, force: true });
}
