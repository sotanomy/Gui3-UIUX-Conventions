import { readFileSync } from 'node:fs';
export const id = 'stale-readme';
export const description = 'catalogs/uiux-containers/README.md drifts from its generator.';
export function apply() {
  const readme = readFileSync(new URL('../../../../catalogs/uiux-containers/README.md', import.meta.url), 'utf8');
  return {current: {'README.md': readme.replace('| Live labs | 10 |', '| Live labs | 9 |')}};
}
