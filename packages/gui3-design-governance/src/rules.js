// @gui3/design-governance · text rules shared by the static layers and the verify:negative deliberate-fault suite.
// Every rule is a pure function (path, text) -> findings, so a fault fixture and the real tree run through the same code.

const lineOf = (text, index) => text.slice(0, index).split('\n').length;
const strip = text => text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length));
const find = (re, text, path, rule, message, raw = false) => [...(raw ? text : strip(text)).matchAll(re)].map(m => ({ rule, path, line: lineOf(text, m.index), message: `${message}: ${m[0].trim().slice(0, 60)}` }));

/** GUI3-LAW-004: raw colours in governed CSS/TSX (hex, rgb(), hsl()); token roles (var(--gui3-*)) are the only colour source. */
export function rawColors(path, text) {
  if (!/\.(css|tsx|ts|html)$/.test(path)) return [];
  return find(/(?<![\w&-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?![\w-])|\b(?:rgba?|hsla?)\(\s*\d/g, text, path, 'GUI3-LAW-004/raw-color', 'raw colour value');
}

/** GUI3-LAW-004: raw <button>/<input> in governed TSX; @gui3/primitives own those elements. */
export function rawControls(path, text) {
  if (!/\.tsx$/.test(path)) return [];
  return find(/<(?:button|input)\b/g, text, path, 'GUI3-LAW-004/raw-control', 'raw control element (use @gui3/primitives)');
}

/** GUI3-LAW-005: an entity/icon/register ID tested for truthiness drops ID 0. */
export function idZeroFalsy(path, text) {
  if (!/\.(tsx|ts|mjs|js)$/.test(path)) return [];
  const ID = String.raw`(?:\b[a-z]\w*(?:Id|ID)|\bid|\bID)\b`;
  const re = new RegExp(String.raw`!\s*(?:\w+\.)*${ID}(?!\s*(?:[=!<>(]))|${ID}\s*\|\|\s*(?:null|undefined|-1|0)\b|(?<![=!<>]=\s*|[=!]==\s*|[<>]\s*)${ID}\s*\?\s*(?![.?:])`, 'g');
  return find(re, text, path, 'GUI3-LAW-005/id-zero', 'ID tested for truthiness (0 is a valid ID)');
}

/** GUI3-LAW-003: CSS pseudo-icons (i.ic-*, .ic-*::before) and copied icon fonts. */
export function pseudoIcons(path, text) {
  if (!/\.(css|html|tsx)$/.test(path)) return [];
  return find(/\bi\.ic-[\w-]+|\.ic-[\w-]+::?before|<i\s+class="ic-/g, text, path, 'GUI3-LAW-003/pseudo-icon', 'CSS pseudo-icon (use @gui3/icons)');
}

export function copiedFont(path) {
  return /\.(woff2?|ttf|otf)$/.test(path) && !/^packages\/gui3-icons\/fonts\//.test(path)
    ? [{ rule: 'GUI3-LAW-003/copied-font', path, line: 0, message: 'icon/font binary outside packages/gui3-icons/fonts' }] : [];
}

/** GUI3-LAW-001: a built HTML page must mount the single workbench (.gui3-root.g3af-frame) and embed no workbench iframe or card grid. */
export function breakoutPage(path, text) {
  if (!/\.html$/.test(path)) return [];
  const out = [];
  const add = message => out.push({ rule: 'GUI3-LAW-001/breakout', path, line: 0, message });
  if (!/class="[^"]*\bgui3-root\b[^"]*\bg3af-frame\b[^"]*"|class="[^"]*\bg3af-frame\b[^"]*\bgui3-root\b[^"]*"/.test(text)) add('page does not mount .gui3-root.g3af-frame');
  if (/<iframe\b/i.test(text)) add('page nests an <iframe>');
  if (/<ul\s+class="cards"|max-width:\s*960px/i.test(text)) add('standalone card-grid page');
  return out;
}

/** Layer 6 DEBT.RATCHET: lint/type suppressions in governed sources, each needs an allowed exception. */
export function suppressions(path, text) {
  if (!/\.(tsx?|mjs|js|css)$/.test(path)) return [];
  return find(/(?:eslint-disable|@ts-ignore|@ts-nocheck|stylelint-disable|gui3-lint-disable)/g, text, path, 'GOV-DEBT/suppression', 'suppression comment', true);
}

export const SOURCE_RULES = Object.freeze({ rawColors, rawControls, idZeroFalsy, pseudoIcons, suppressions });
