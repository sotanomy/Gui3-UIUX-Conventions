#!/usr/bin/env node
/**
 * One-command replay helper for networked CI / Codex hosts:
 * Place official `echarts-5.6.0.tgz` (and its `zrender` + `tslib` tarballs) in `packages/`
 * or run in an environment with `echarts` installed, then execute `npm run verify:upstream-echarts`.
 */
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkgDir = join(root, 'packages');
const upstreamTgz = readdirSync(pkgDir).find((f) => /^echarts-\d+\./.test(f));

if (!upstreamTgz) {
  console.error(
    'Upstream echarts-<version>.tgz not found in packages/. Place official echarts, zrender, and tslib tarballs in packages/ to replay against upstream Apache ECharts.'
  );
  process.exit(2);
}

console.log('Found upstream Apache ECharts archive:', upstreamTgz);
execFileSync(process.execPath, [join(root, 'tools/verify-consumer.mjs')], { stdio: 'inherit' });
