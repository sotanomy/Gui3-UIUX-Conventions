import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const { version } = await read('package.json');
const namespace = '--gui3-';
const iconAtlas = await read('tokens/icon-atlas.lock.json');
const themeProfiles = await read('tokens/theme-profiles.json');
const themeModes = ['dark', 'hcDark', 'hcLight'];
const groups = {
  shell: { types: ['dimension'], modes: ['chromeCompact', 'tabsCompact'] },
  layout: { types: ['dimension'], modes: [] },
  icon: { types: ['dimension'], modes: [] },
  type: { types: ['dimension', 'fontFamily'], modes: [] },
  density: { types: ['dimension'], modes: ['dense', 'comfortable', 'touch'] },
  motion: { types: ['duration'], modes: ['reducedMotion'] },
  layer: { types: ['number', 'shadow'], modes: [] },
  palette: { types: ['color'], modes: themeModes },
};
const systemColors = new Set(['ButtonBorder', 'ButtonFace', 'ButtonText', 'Canvas', 'CanvasText',
  'Field', 'FieldText', 'GrayText', 'Highlight', 'HighlightText', 'LinkText']);
const fields = new Set(['source', 'host', 'modes', 'atlasPath', 'previousAtlasPath', 'atlasFixture', 'forcedColor', 'textOn', 'indicatorOn', 'profileSources']);
const roles = [];
const isRecord = value => typeof value === 'object' && value !== null && !Array.isArray(value);

for (const file of ['geometry', 'palette']) {
  const source = await read(`tokens/${file}.dtcg.json`);
  for (const [group, values] of Object.entries(source)) {
    if (group.startsWith('$')) continue;
    assert.ok(Object.hasOwn(groups, group) && isRecord(values), `Unknown group: ${group}`);
    assert.equal(group === 'palette', file === 'palette', `Wrong DTCG file for ${group}`);
    for (const [name, token] of Object.entries(values)) {
      const metadata = token.$extensions?.['org.gui3'];
      assert.match(name, /^[a-z][a-z0-9-]*$/);
      assert.ok(isRecord(metadata) && typeof token.$description === 'string' && token.$description.trim(), `Missing provenance or usage for ${name}`);
      assert.ok(groups[group].types.includes(token.$type) && Object.hasOwn(token,'$value'), `Invalid type or missing value for ${name}`);
      assert.ok(!roles.some(role => role.name === name), `Duplicate token name: ${name}`);
      assert.ok(Object.keys(metadata).every(key => fields.has(key)), `Unknown GUI3 metadata in ${name}`);
      assert.ok(isRecord(metadata.modes), `Expected mode map for ${name}`);
      for (const mode of Object.keys(metadata.modes)) {
        assert.ok(groups[group].modes.includes(mode), `Unsupported ${group} mode ${mode} for ${name}`);
      }
      assert.ok(Array.isArray(metadata.host) && new Set(metadata.host).size === metadata.host.length, `Invalid host chain for ${name}`);
      assert.ok(metadata.host.length <= 2, `More than two host aliases for ${name}`);
      for (const host of metadata.host) assert.match(host, /^[a-zA-Z][a-zA-Z0-9-]*$/);
      if (metadata.atlasPath) assert.match(metadata.atlasPath, /^gui3[.]icon[.][a-zA-Z0-9.]+$/);
      if (metadata.atlasFixture) {
        const { file, id, field, excerpt } = metadata.atlasFixture;
        assert.ok(!metadata.atlasPath && Object.hasOwn(iconAtlas.fileSha256,file), `Invalid atlas fixture file for ${name}`);
        assert.ok(typeof id === 'string' && /^[a-z0-9-]+$/.test(id) && ['grid','acceptance'].includes(field), `Invalid fixture selector for ${name}`);
        assert.ok(typeof excerpt === 'string' && excerpt.trim(), `Empty fixture evidence for ${name}`);
      }
      if (metadata.atlasPath || metadata.atlasFixture) assert.equal(metadata.source, iconAtlas.source, `Wrong N02 release for ${name}`);
      if (group === 'palette') {
        for (const mode of ['light','dark']) {
          const mapping = metadata.profileSources?.[mode];
          assert.ok(isRecord(mapping) && mapping.sourceKey && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(mapping.upstreamValue),
            `Missing upstream ${mode} color evidence for ${name}`);
          assert.ok(['direct','mapped','host-default','derived','composited','textmate','contrast-adjusted'].includes(mapping.method), `Unrecognized mapping for ${name}`);
        }
        assert.ok(metadata.host.length > 0 && systemColors.has(metadata.forcedColor), `Missing host or system color for ${name}`);
        assert.ok(themeModes.every(mode => Object.hasOwn(metadata.modes,mode)), `Incomplete palette for ${name}`);
      } else {
        assert.ok(!metadata.forcedColor && !metadata.textOn, `Color metadata on ${name}`);
      }
      roles.push({ name, path: `${group}.${name}`, group, type: token.$type, raw: token.$value,
        description: token.$description, ...metadata });
    }
  }
}
const byPath = new Map(roles.map(role => [role.path, role]));
const rgbChannel = n => Math.round(n * 255).toString(16).padStart(2, '0');

function valueToCss(type, value) {
  switch (type) {
    case 'dimension':
    case 'duration':
      assert.ok(Number.isFinite(value.value) && value.value >= 0);
      assert.equal(value.unit, type === 'dimension' ? 'px' : 'ms');
      return `${value.value}${value.unit}`;
    case 'number':
      assert.ok(Number.isFinite(value));
      return String(value);
    case 'fontFamily':
      assert.ok(Array.isArray(value) && value.length > 0);
      return value.map(family => {
        assert.match(family, /^[A-Za-z][A-Za-z -]*$/);
        return family.includes(' ') ? JSON.stringify(family) : family;
      }).join(', ');
    case 'color': {
      assert.equal(value.colorSpace, 'srgb');
      assert.ok(Array.isArray(value.components) && value.components.length === 3);
      const channels = [...value.components];
      if (value.alpha !== 1 && value.alpha !== undefined) channels.push(value.alpha);
      assert.ok(channels.every(n => Number.isFinite(n) && n >= 0 && n <= 1));
      return '#' + channels.map(rgbChannel).join('');
    }
    case 'shadow': {
      const colorPath = /^\{([^{}]+)\}$/.exec(value.color)?.[1];
      const color = byPath.get(colorPath);
      assert.equal(color?.type, 'color', `Unknown shadow color: ${value.color}`);
      const offsets = ['offsetX', 'offsetY', 'blur', 'spread'].map(key => valueToCss('dimension', value[key]));
      assert.ok(value.inset === undefined || typeof value.inset === 'boolean', 'Invalid shadow inset');
      return `${value.inset ? 'inset ' : ''}${offsets.join(' ')} var(${namespace}${color.name})`;
    }
    default: throw new Error(`Unsupported DTCG type: ${type}`);
  }
}

function hostsFirst(hosts, fallback) {
  return hosts.reduceRight((next, host) => `var(--vscode-${host}, ${next})`, fallback);
}

const registry = roles.map(role => {
  const { name, group, type, description, source, raw, modes = {}, host = [], forcedColor } = role;
  const output = {
    name, css: namespace + name, group, type, description, source,
    fallback: valueToCss(type, raw), host: host.map(id => '--vscode-' + id),
    modes: Object.fromEntries(Object.entries(modes).map(([key, val]) => [key, valueToCss(type, val)])),
  };
  if (role.atlasPath) output.atlasPath = role.atlasPath;
  if (role.atlasFixture) output.atlasFixture = role.atlasFixture;
  if (role.previousAtlasPath) output.previousAtlasPath = role.previousAtlasPath;
  if (forcedColor) output.forcedColor = forcedColor;
  if (role.profileSources) output.profileSources = role.profileSources;
  return output;
});
const sources = {
  'gui3-theme-profiles-0.4.0': 'GUI3 semantic mapping of GitHub Light Default, One Dark Pro and GUI3 high contrast. See registry.themeProfiles and profileSources on each color.',
  'codeoss-1.140.0': 'https://github.com/microsoft/vscode/tree/07f806f999227108933c2e30515b26eecc1fda74/src/vs/workbench',
  [iconAtlas.source]: iconAtlas.archiveUrl,
  'gui3-icon-atlas-6.3.0': 'https://drive.google.com/drive/folders/1Kh3jlPMMvnYheikKIXTC-R_jWoj3x53v',
  'gui3-compact-react-table-2.6.0': 'https://docs.google.com/document/d/1PN2JlOsr0F4xyDGY7mmkHZqWnD1HzqHdr7IVgz7ec7A/edit',
  'gui3-workbench-0.1.0': 'GUI3 project decision, documented by the N01 standards.',
};
for (const token of registry) assert.ok(Object.hasOwn(sources, token.source), `Unknown source for ${token.name}`);
const textPairs = [];
for (const role of roles.filter(role => role.textOn)) {
  assert.ok(role.name.endsWith('-fg') && isRecord(role.textOn), `Invalid textOn for ${role.name}`);
  for (const [background, usage] of Object.entries(role.textOn)) {
    const surface = byPath.get('palette.' + background);
    assert.ok(surface?.type === 'color' && background.endsWith('-bg'), `Unknown text surface: ${background}`);
    assert.ok(typeof usage === 'string' && usage.trim(), `Missing usage: ${role.name} on ${background}`);
    textPairs.push({ foreground: role.name, background, usage });
  }
}
const indicatorPairs = [];
for (const role of roles.filter(role => role.indicatorOn)) {
  for (const [background,usage] of Object.entries(role.indicatorOn)) {
    assert.equal(byPath.get('palette.' + background)?.type,'color',`Unknown indicator surface: ${background}`);
    assert.ok(typeof usage === 'string' && usage.trim());
    indicatorPairs.push({foreground:role.name,background,usage,minimum:3});
  }
}
const scoped = '.gui3-root';
const css = ['/* Generated by @gui3/tokens. Edit tokens/*.dtcg.json and run npm run build. */'];
const palette = registry.filter(t => t.type === 'color');
const privateColor = token => '--_g-' + token.name;
function block(selector, tokens, value, extras = [], property = token => token.css) {
  const declarations = tokens.map(token => `  ${property(token)}: ${value(token)};`);
  css.push(`${selector} {\n${[...extras, ...declarations].join('\n')}\n}`);
}
const wrap = (token, value) => hostsFirst(token.host.map(id => id.slice('--vscode-'.length)), value);
// One host-first binding per semantic color. The private fallback palette can
// change without repeating the host alias chain for every selector.
block(scoped, registry, t => wrap(t,t.type === 'color' ? `var(${privateColor(t)})` : t.fallback),
  ['  color-scheme: light;', ...palette.map(t => `  ${privateColor(t)}: ${t.fallback};`)]);
const automatic = scoped + '[data-gui3-theme="auto"]';
const inferred = scoped + ':is(:not([data-gui3-theme]), [data-gui3-theme="auto"])';
css.push('@media (prefers-color-scheme: dark) {');
block(automatic,palette,t => t.modes.dark,['  color-scheme: dark;'],privateColor);
css.push('}');
// A light host overrides a dark OS for an automatically themed webview.
const lightHost = ':where(.vscode-light, .vs)';
block(`${lightHost} ${automatic},\n${automatic}${lightHost}`,palette,t=>t.fallback,['  color-scheme: light;'],privateColor);
for (const [mode,attr,hostClasses,scheme] of [
  ['dark','dark','.vscode-dark, .vs-dark','dark'],
  ['hcDark','hc-dark','.vscode-high-contrast, .hc-black','dark'],
  ['hcLight','hc-light','.vscode-high-contrast-light, .hc-light','light'],
]) {
  const selector = [`${scoped}[data-gui3-theme="${attr}"]`, `:where(${hostClasses}) ${inferred}`, `${inferred}:where(${hostClasses})`].join(',\n');
  block(selector,palette,t=>t.modes[mode],[`  color-scheme: ${scheme};`],privateColor);
}
for (const [mode, attr, value] of [
  ['dense','density','dense'], ['comfortable','density','comfortable'], ['touch','density','touch'],
  ['chromeCompact','chrome','compact'], ['tabsCompact','tabs','compact'],
]) {
  block(`${scoped}[data-gui3-${attr}="${value}"]`, registry.filter(t => mode in t.modes), t => t.modes[mode]);
}
css.push('@media (prefers-reduced-motion: reduce) {');
block(scoped, registry.filter(t => 'reducedMotion' in t.modes), t => t.modes.reducedMotion);
css.push('}', '@media (forced-colors: active) {');
// Matching the theme specificity also handles explicit and host-detected themes.
block(scoped + scoped, registry.filter(t => t.forcedColor), t => t.forcedColor);
css.push('}');

const names = registry.map(t => t.name).sort();
const js = `// Generated from the GUI3 token sources.\nexport const tokenNames = Object.freeze(${JSON.stringify(names, null, 2)});\n\nexport function tokenVariable(name) {\n  if (!tokenNames.includes(name)) throw new RangeError('Unknown GUI3 token: ' + name);\n  return 'var(--gui3-' + name + ')';\n}\n`;
const types = `// Generated from the GUI3 token sources.\nexport type TokenName =\n  ${names.map(name => JSON.stringify(name)).join('\n  | ')};\nexport declare const tokenNames: readonly TokenName[];\nexport declare function tokenVariable<N extends TokenName>(name: N): \`var(--gui3-\${N})\`;\n`;
const outputs = {
  'dist/tokens.css': css.join('\n\n') + '\n',
  'dist/index.mjs': js,
  'dist/index.d.ts': types,
  'registry/tokens.registry.json': JSON.stringify({
    version, package: '@gui3/tokens', sources,
    specification: 'GUI3-SPEC-N03',
    upstream: { iconAtlas },
    contrastPolicy: {
      minimum: 4.5, modes: ['light', 'dark', 'hcDark', 'hcLight'],
      scope: 'Opaque standalone text colors on their declared GUI3 surfaces.',
      reference: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html',
    },
    themeProfiles, textPairs, indicatorPairs,
    modeProvenance: {
      hcDark: 'GUI3 high-contrast dark fallback', hcLight: 'GUI3 high-contrast light fallback',
      dark: 'One Dark Pro standard fallback, with role-level source and accessibility adjustments.',
      dense: 'GUI3 desktop-dense page density, after the Craft compact size set (storytold/craft-libs)', comfortable: 'GUI3 productivity density', touch: 'GUI3 coarse-pointer density',
      chromeCompact: 'Code-OSS 1.140.0 compact activity bar', tabsCompact: 'Code-OSS 1.140.0 compact editor tabs',
      reducedMotion: 'GUI3 reduced-motion override',
    }, tokens: registry,
  }, null, 2) + '\n',
};
const check = process.argv.includes('--check');
for (const [path, contents] of Object.entries(outputs)) {
  const url = new URL(path, root);
  if (check) {
    const current = await readFile(url, 'utf8');
    if (current !== contents) throw new Error(`${path} is stale. Run npm run build.`);
  } else {
    await mkdir(new URL('./', url), { recursive: true });
    await writeFile(url, contents);
  }
}
console.log(`${check ? 'Checked' : 'Built'} ${registry.length} tokens and ${Object.keys(outputs).length} outputs.`);
