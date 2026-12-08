import { readFileSync } from 'node:fs';
export const id = 'stale-readme';
export const description = 'GUI3-UIUX-Containers/README.md drifts from its generator.';
export function apply() {
  const readme = readFileSync(new URL('../../../../GUI3-UIUX-Containers/README.md', import.meta.url), 'utf8');
  return {current: {'README.md': readme.replace('| Live labs | 10 |', '| Live labs | 9 |')}};
}
