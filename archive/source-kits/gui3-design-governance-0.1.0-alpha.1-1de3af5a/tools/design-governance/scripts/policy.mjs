import { access } from 'node:fs/promises';
import { json, local, ajv, validate } from './shared.mjs';

export async function policy() {
  const pack = await json(local('policy/controls.json'));
  const required = await json(local('policy/required.json'));
  validate(ajv.compile(await json(local('policy/controls.schema.json'))), pack);
  const ids = pack.checks.map((c) => c.id);
  if (new Set(ids).size !== ids.length) throw new Error('Duplicate control ID');
  for (const profile of ['static', 'pilot']) {
    const actual = pack.checks
      .filter((c) => c.profiles.includes(profile))
      .map((c) => c.id)
      .sort();
    if (
      JSON.stringify(actual) !== JSON.stringify([...required[profile]].sort())
    )
      throw new Error(
        'Coverage differs from the reviewed ' + profile + ' manifest',
      );
  }
  for (const c of pack.checks) {
    await access(local(c.source));
    ajv.compile(c.assert);
  }
  return pack;
}
export const meets = (control, facts) => ajv.compile(control.assert)(facts);
export function scopedRows(pack, profile, id) {
  if (id) {
    const found = pack.checks.find((c) => c.id === id);
    if (!found) throw new Error('Unknown case: ' + id);
    return [found];
  }
  if (!['static', 'pilot'].includes(profile))
    throw new Error('Unknown profile: ' + profile);
  return pack.checks.filter((c) => c.profiles.includes(profile));
}
