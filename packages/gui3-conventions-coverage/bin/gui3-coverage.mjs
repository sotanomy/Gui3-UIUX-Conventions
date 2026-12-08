#!/usr/bin/env node
// gui3-coverage check                         GOV-COV-001 rule-to-case completeness
// gui3-coverage diff --base REF [--head REF]  incremental check of a Git change set (HOLD on an unmapped convention change)
import { execFileSync } from 'node:child_process';
import { checkCoverage, incrementalCheck, RULES } from '../src/index.js';

const argv = process.argv.slice(2);
const opt = name => { const at = argv.indexOf(name); return at >= 0 ? argv[at + 1] : null; };
const command = argv[0] ?? 'check';
if (command === 'check') {
  const problems = checkCoverage();
  const cases = RULES.rules.flatMap(r => r.cases);
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log(`GOV-COV-001: ${RULES.rules.length} rules, ${cases.filter(c => c.kind === 'positive').length} positive and ${cases.filter(c => c.kind === 'fault').length} deliberate-fault cases, every rule covered`);
} else if (command === 'diff') {
  const base = opt('--base') ?? 'origin/main', head = opt('--head') ?? 'HEAD';
  const changed = execFileSync('git', ['diff', '--name-only', `${base}...${head}`], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const result = incrementalCheck(changed);
  console.log(JSON.stringify({ base, head, changed: changed.length, ...result }, null, 2));
  process.exit(result.status === 'PASS' ? 0 : 1);
} else { console.error('usage: gui3-coverage check | diff --base REF [--head REF]'); process.exit(2); }
