import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { tokenNames, tokenVariable } from '@gui3/tokens';

const root = new URL('../', import.meta.url);
const readJSON = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const { tokens, sources, version, textPairs, indicatorPairs,contrastPolicy } = await readJSON('registry/tokens.registry.json');
const byName = new Map(tokens.map(t => [t.name, t]));
const get = (name, mode) => {
  const role = byName.get(name);
  return role.modes[mode] ?? role.fallback;
};

test('package, generated public names and graph are consistent', async () => {
  const manifest = await readJSON('package.json');
  const graph = await readJSON('node.graph.json');
  assert.equal(manifest.version, version);
  assert.equal(manifest.name, graph.package);
  assert.equal(graph.id, 'N03');
  assert.deepEqual(graph.links.runtime, ['N01','N02']);
  assert.deepEqual(tokenNames, [...byName.keys()].sort());
  assert.equal(tokenNames.length, tokens.length);
  for (const role of tokens) {
    assert.equal(tokenVariable(role.name), 'var(' + role.css + ')');
    assert.ok(role.source in sources);
  }
  assert.throws(() => tokenVariable('bogus'), RangeError);
});

test('shell variants are independent from content density', () => {
  const names = ['activity-bar-width','activity-item-size','activity-icon-size','tab-height','status-bar-height'];
  const geometry = mode => names.map(name => get(name, mode));
  assert.deepEqual(geometry(), ['48px','48px','24px','35px','22px']);
  assert.deepEqual(geometry('chromeCompact'), ['36px','28px','16px','35px','22px']);
  assert.deepEqual(geometry('tabsCompact'), ['48px','48px','24px','22px','22px']);
  for (const mode of ['dense','comfortable','touch']) assert.deepEqual(geometry(mode), geometry());
});

test('density keeps toolbar, controls, trees and interactive tables distinct', () => {
  const names = ['row-height','table-row-height','control-height','action-target-size','toolbar-height','table-header-height'];
  const heights = mode => names.map(name => parseInt(get(name, mode), 10));
  assert.deepEqual(heights(), [22,32,28,24,40,28]);
  assert.deepEqual(heights('dense'), [22,24,24,24,32,24]);
  assert.deepEqual(heights('comfortable'), [32,36,32,32,44,36]);
  assert.deepEqual(heights('touch'), [44,44,44,44,52,44]);
  assert.equal(get('data-line-height'), '24px');
  assert.equal(get('popover-header-shift'), '0px');
});

test('motion can be removed and overlays have an ordered local stack', () => {
  const levels = ['z-content','z-sticky','z-popover','z-dialog','z-tooltip'];
  const indices = levels.map(name => Number(get(name)));
  assert.ok(indices.every((z,i) => i === 0 || z > indices[i - 1]));
  for (const name of ['motion-fast','motion-enter','motion-exit']) assert.equal(get(name,'reducedMotion'), '0ms');
  for (const name of ['elevation-dialog','elevation-popover']) assert.ok(get(name).includes(tokenVariable('shadow-color')));
});

// All tested text pairs are opaque. Decorative/translucent separators are excluded.
function luminance(hex) {
  assert.match(hex, /^#[a-f0-9]{6}$/);
  const channels = hex.slice(1).match(/../g).map(byte => parseInt(byte, 16) / 255);
  const [r, g, b] = channels.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
test('standalone text contrast meets 4.5:1 on semantic role pairs across the four palettes', t => {
  const keys = textPairs.map(p => p.foreground + '/' + p.background);
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(contrastPolicy.modes, ['light','dark','hcDark','hcLight']);
  assert.equal(contrastPolicy.minimum, 4.5);
  const required = tokens.filter(t => t.type === 'color' && t.name.endsWith('-fg') && !['activity-inactive-fg','disabled-fg'].includes(t.name));
  assert.deepEqual([...new Set(textPairs.map(p => p.foreground))].sort(), required.map(t => t.name).sort());
  assert.ok(keys.includes('button-fg/button-hover-bg') && keys.includes('selection-inactive-fg/selection-inactive-bg'));
  for (const severity of ['error','warning','info']) {
    for (const bg of ['editor-bg','sidebar-bg','widget-bg']) assert.ok(keys.includes(severity + '-fg/' + bg));
  }
  let lowest = { ratio:Infinity };
  for (const mode of contrastPolicy.modes) {
    for (const { foreground: fg, background: bg, usage } of textPairs) {
      assert.ok(usage.trim());
      const a = luminance(get(fg,mode));
      const b = luminance(get(bg,mode));
      const contrast = (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
      if (contrast < lowest.ratio) lowest = { ratio:contrast, fg, bg, mode };
      assert.ok(contrast >= contrastPolicy.minimum, mode + ' ' + fg + ' on ' + bg + ' = ' + contrast.toFixed(2));
    }
  }
  t.diagnostic(`${keys.length} declared pairs × ${contrastPolicy.modes.length} palettes. Minimum ${lowest.ratio.toFixed(3)}:1 (${lowest.fg} on ${lowest.bg}, ${lowest.mode}).`);
});

test('every palette role resolves through host variables before its standalone fallback', async () => {
  const css = await readFile(new URL('dist/tokens.css', root), 'utf8');
  assert.doesNotMatch(css, /(?:^|[;{])\s*--vscode-[\w-]+\s*:/m);
  for (const token of tokens.filter(t => t.type === 'color')) {
    assert.ok(token.host.length > 0);
    const fallback = 'var(--_g-'+token.name+')';
    const value = token.host.reduceRight((next,host) => 'var('+host+', '+next+')',fallback);
    assert.ok(css.includes(token.css+': '+value+';'));
  }
  assert.match(css, /@media \(forced-colors: active\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.doesNotMatch(css, /:root\s*\{|@import|url\(/);
});


test('every declared focus, boundary and status indicator meets its 3:1 surface threshold', t => {
  const keys = indicatorPairs.map(p=>p.foreground+'/'+p.background);
  assert.equal(new Set(keys).size,18);
  assert.equal(keys.length,18);
  for (const key of ['focus-ring/sidebar-bg','status-focus-ring/status-bg','activity-active-border/activity-bg','activity-inactive-fg/activity-bg','error-fg/status-bg','success-fg/status-bg']) assert.ok(keys.includes(key));
  let lowest={ ratio:Infinity };
  for (const mode of contrastPolicy.modes) {
    for (const {foreground,background,minimum} of indicatorPairs) {
      assert.equal(minimum,3);
      const f = luminance(get(foreground,mode)), b = luminance(get(background,mode));
      const ratio = (Math.max(f,b)+.05)/(Math.min(f,b)+.05);
      if (ratio<lowest.ratio) lowest = {ratio,foreground,background,mode};
      assert.ok(ratio>=minimum,mode+' '+foreground+' / '+background+' = '+ratio);
    }
  }
  t.diagnostic(keys.length+' indicator pairs × 4 palettes; minimum '+lowest.ratio.toFixed(3)+':1 ('+lowest.foreground+' / '+lowest.background+', '+lowest.mode+').');
});
