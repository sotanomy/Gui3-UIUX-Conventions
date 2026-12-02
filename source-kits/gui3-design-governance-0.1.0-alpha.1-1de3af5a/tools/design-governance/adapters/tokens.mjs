import { readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import StyleDictionary from 'style-dictionary';
import { local, json, ajv, validate, hash, req } from '../scripts/shared.mjs';

export async function buildCss(definitions, directory) {
  await mkdir(directory, { recursive: true });
  const dict = new StyleDictionary({
    usesDtcg: true,
    tokens: definitions,
    log: {
      verbosity: 'silent',
      warnings: 'error',
      errors: { brokenReferences: 'throw' },
    },
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath: directory + '/',
        files: [
          {
            destination: 'tokens.css',
            format: 'css/variables',
            options: { showFileHeader: false },
          },
        ],
      },
    },
  });
  await dict.buildAllPlatforms();
  return readFile(join(directory, 'tokens.css'), 'utf8');
}
export async function tokens({ dir }) {
  const input = await json(local('assets/tokens/geometry.dtcg.json'));
  const reference = input.shell['activity-bar-width'];
  validate(
    ajv.compile(await json(local('policy/tokens/dimension.schema.json'))),
    reference,
  );
  const alias = await json(local('policy/tokens/pilot.tokens.json'));
  const definitions = { shell: { 'activity-bar-width': reference }, ...alias };
  const first = await buildCss(definitions, join(dir, 'first'));
  const second = await buildCss(definitions, join(dir, 'second'));
  const css = await readFile(req.resolve('@gui3/tokens/tokens.css'), 'utf8');
  const value = first.match(/--governance-rail:\s*([^;]+);/)?.[1]?.trim();
  const published = css
    .match(/--gui3-activity-bar-width:\s*([^;]+);/)?.[1]
    ?.trim();
  return {
    repeatable: first === second,
    aliasValue: value ?? null,
    matchesPublished: Boolean(published && published === value),
    published: published ?? null,
    cssSha256: hash(first),
  };
}
