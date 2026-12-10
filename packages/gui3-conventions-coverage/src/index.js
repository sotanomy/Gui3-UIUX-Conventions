// @gui3/conventions-coverage 0.1.0 · GOV-COV-001: every rule maps to at least one positive case and one deliberate
// fault, and every changed path maps to a rule (an unmapped convention change is a HOLD).
import rules from './rules.json' with { type: 'json' };

export const RULES = rules;

/** Glob with `*` (one segment) and `**` (any depth). */
export function globToRegExp(glob) {
  const re = glob.split('/').map(seg => seg === '**' ? '(?:.*)' : seg.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')).join('/').replace(/\/\(\?:\.\*\)/g, '(?:/.*)?');
  return new RegExp('^' + re + '$');
}

/** Rule-to-case completeness: [] when every rule has a positive and a fault case with unique IDs. */
export function checkCoverage(registry = RULES) {
  const problems = [];
  const seen = new Set();
  for (const rule of registry.rules) {
    if (!rule.cases.some(c => c.kind === 'positive')) problems.push(`${rule.id}: no positive case`);
    if (!rule.cases.some(c => c.kind === 'fault')) problems.push(`${rule.id}: no deliberate-fault case`);
    for (const c of rule.cases) { if (seen.has(c.id)) problems.push(`${rule.id}: duplicate case ${c.id}`); seen.add(c.id); if (!c.command) problems.push(`${c.id}: no command`); }
    if (!rule.paths?.length) problems.push(`${rule.id}: no owned paths`);
  }
  return problems;
}

/**
 * Incremental check for a change set. `governed` decides which changed paths are convention-bearing (default: anything
 * under packages/, site/, tools/pages, tools/governance). Returns the affected rules, the cases to run and HOLD reasons.
 */
export function incrementalCheck(changed, registry = RULES, governed = p => /^(?:packages\/[^/]+\/(?:atlas|src|registry)\/|atlases\/(?:site\/|apps\/|dist\/)?|tools\/(?:pages|governance)\/)/.test(p)) {
  const matchers = registry.rules.map(rule => ({ rule, res: rule.paths.map(globToRegExp) }));
  const affected = new Map(), unmapped = [];
  for (const path of changed) {
    const hits = matchers.filter(m => m.res.some(re => re.test(path)));
    for (const h of hits) affected.set(h.rule.id, h.rule);
    if (!hits.length && governed(path)) unmapped.push(path);
  }
  const rulesHit = [...affected.values()];
  return {
    affected: rulesHit.map(r => r.id).sort(),
    cases: rulesHit.flatMap(r => r.cases.map(c => ({ rule: r.id, ...c }))),
    hold: unmapped.map(p => `unmapped convention change: ${p}`),
    status: unmapped.length ? 'HOLD' : 'PASS',
  };
}
