#!/usr/bin/env node
// Source, glyph-integrity, workbench-theme and distribution contracts.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const pkg = JSON.parse(read('package.json'));
const version = read('VERSION').trim();
assert.equal(pkg.version, version);
assert.equal(JSON.parse(read('package-lock.json')).packages[''].version, version);
assert.ok(read('index.html').includes(`content="${version}"`), 'Version the app independently of its artwork');
const hashes = {
  'src/catalog/glyphs.json': '142e29bdd6a5ac05253a5e4fbf0bc5f02d1b8f689bdbaf849c8721e6a4c26bb1',
  'tokens/gui3-icon-tokens.dtcg.json': '8be329ef8243b9780f9d88df1a38b63c7457a81985204bf7ea87b5ceeb73b4f7',
  'public/fonts/custom-icons.woff2': '11afe0918fdfbebcb41df13f8101963e670d6dbef14e54106ecc50bf3e1b7895',
  'public/fonts/custom-icons.ttf': 'bab81e5e3dae93841cd212573e8c798df71e76914012906cf13349b8a050a094',
  'public/fonts/custom-icons.css': '7665a6c1b11eaa2dfe1b85aaa049d736fd075efc601ef893e45dacc6410dfbca',
  'public/fonts/iconify-atlas.json': 'f91d8de407bc09037708f000feee617c0ba97472a926b6e5360d505787859c1f',
  'public/licenses/GitHub-Light-Default-LICENSE.txt': 'e2c871bb6effe9f6ec8d94d6596db33c4bfe4dd94969a6a9a2fb0473ebe6442e',
  'public/licenses/One-Dark-Pro-LICENSE.txt': 'b4bdb28c670386f4fa093650b0bb8773714ce53171a2d1a9adb81756119200f1',
};
for (const [file, digest] of Object.entries(hashes)) {
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex'), digest, file);
}
assert.ok(fs.readFileSync(path.join(root, 'packages/vscode-gui3-icons/custom-icons.woff2')).equals(fs.readFileSync(path.join(root, 'public/fonts/custom-icons.woff2'))));

const glyphs = JSON.parse(read("src/catalog/glyphs.json"));
const containers = JSON.parse(read("src/catalog/containers.json"));
assert.equal(glyphs.length, 1300, `Expected 1300 canonical icons, got ${glyphs.length}`);
assert.equal(glyphs.filter((g) => g.o === 1).length, 626, "Expected 626 clean official Codicons");
assert.equal(glyphs.filter((g) => g.tier === "commercial-oss").length, 1228, "Expected 1,228 commercial-oss icons");
assert.equal(glyphs.filter((g) => g.tier === "internal-marvell").length, 72, "Expected 72 internal-marvell icons");

const chipMit = glyphs.filter((g) => g.s === "gui3-chip-mit");
assert.equal(chipMit.length, 64, "Expected 64 Clean-Room MIT Chip-Development Engineering icons");
assert.equal(chipMit[0].n, "register-database", "Expected register-database at 0xF6D0");
assert.ok(chipMit[0].k >= 0.18 && chipMit[0].k <= 0.27, `Expected register-database Codicon Bump ink in [0.18, 0.27], got ${chipMit[0].k}`);
const maxChipInk = Math.max(...chipMit.map((g) => g.k));
assert.ok(maxChipInk < 0.30, `Expected all 64 chip icons < 0.30 optical ink, got max ${maxChipInk}`);
assert.equal(chipMit[63].n, "ate-probe-card", "Expected ate-probe-card at 0xF70F");

const vaultMit = glyphs.filter((g) => g.s === "gui3-vault-mit");
assert.equal(vaultMit.length, 24, "Expected 24 Clean-Room MIT Knowledge Vault replicate icons");

for (let i = 0; i < glyphs.length; i++) {
  assert.equal(glyphs[i].id, i, `Glyph ${glyphs[i].n} missing contiguous u32 IconId ${i}`);
}
assert.equal(containers.length, 75, `Expected 75 containers, got ${containers.length}`);
assert.equal(containers.filter((c) => c.isChipDev).length, 5, "Expected 5 Chip-Development containers");

const vscodePkgAll = JSON.parse(read("packages/vscode-gui3-icons/package.json"));
const vscodePkgComm = JSON.parse(read("packages/vscode-gui3-icons/vscode-icons-commercial.json"));
assert.equal(Object.keys(vscodePkgAll.contributes.icons).length, 1300);
assert.equal(Object.keys(vscodePkgComm.contributes.icons).length, 1228);
assert.ok("register-database" in vscodePkgComm.contributes.icons, "vscode-icons-commercial.json must include register-database");
assert.ok(!("marvell" in vscodePkgComm.contributes.icons), "vscode-icons-commercial.json must exclude internal-marvell icons");

const dtcg = JSON.parse(read("tokens/gui3-icon-tokens.dtcg.json"));
assert.equal(Object.keys(dtcg.gui3.icon.glyph).length, 1300);
assert.equal(dtcg.gui3.icon.glyph["register-database"].$extensions.gui3.distributionTier, "commercial-oss");

const spdx = JSON.parse(read("sbom/gui3-icon-atlas-v6.5.0.spdx.json"));
assert.equal(spdx.spdxVersion, "SPDX-2.3");

const iconify = JSON.parse(read("public/fonts/iconify-atlas.json"));
assert.equal(iconify.info.version, "6.5.0");
assert.equal(Object.keys(iconify.icons).length, 1299);

const fontCss = read('public/fonts/custom-icons.css');
const cssGlyphs = new Map();
for (const [, selectors, codepoint] of fontCss.matchAll(/([^{}]+)\{\s*content:\s*"\\([\da-f]+)";\s*\}/gi)) {
  for (const [, name] of selectors.matchAll(/\.([\w-]+)::before/g)) {
    if (cssGlyphs.has(name)) assert.equal(cssGlyphs.get(name), codepoint, `Conflicting CSS alias ${name}`);
    cssGlyphs.set(name, codepoint);
  }
}
for (const glyph of glyphs) {
  const { n: slug, id, c, p, tier, u } = glyph;
  const token = dtcg.gui3.icon.glyph[slug];
  assert.equal(token.$value, c, slug);
  assert.equal(token.$extensions.gui3.iconId, id, slug);
  assert.equal(token.$extensions.gui3.distributionTier, tier, slug);
  assert.equal(cssGlyphs.get(`codicon-${slug}`), c.codePointAt(0).toString(16), slug);
  assert.equal(vscodePkgAll.contributes.icons[slug].default.fontCharacter, u, slug);
  assert.equal(Object.hasOwn(vscodePkgComm.contributes.icons, slug), tier === 'commercial-oss', slug);
  if (p) assert.equal(iconify.icons[slug].body, `<path fill="currentColor" d="${p}"/>`, slug);
  else assert.equal(slug, 'blank');
}
const themeCss = read('src/styles/themes/gui3-tokens.css');
const roles = new Set([...themeCss.matchAll(/^\s*(--gui3-[\w-]+)\s*:/gm)].map(match => match[1]));
assert.equal(roles.size, 100, 'Expected the 100 GUI3 N03 roles');
for (const [role, pixels] of Object.entries({ 'activity-icon-size': 24, 'icon-size': 16, 'icon-status-size': 14, 'icon-compact-size': 12, 'toolbar-height': 40 })) {
  assert.ok(themeCss.includes(`--gui3-${role}: ${pixels}px;`), `Missing --gui3-${role}: ${pixels}px`);
}
for (const theme of ['auto', 'dark', 'hc-light', 'hc-dark']) assert.ok(themeCss.includes(`data-gui3-theme="${theme}"`), theme);
for (const label of ['Follow system', 'GitHub Light Default', 'One Dark Pro', 'High Contrast Light', 'High Contrast Dark']) assert.ok(read('src/theme/color-theme.ts').includes(label), label);

function walkTsx(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkTsx(full));
    else if (ent.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}
const tsxFiles = walkTsx(path.join(root, "src"));
for (const tf of tsxFiles) {
  const code = fs.readFileSync(tf, "utf8");
  assert.ok(!/\{\.\.\.[A-Za-z0-9_($]/.test(code), `RSX-IPO Rule R4 violation (JSX prop spread) in ${path.relative(root, tf)}`);
}

const tplSlugs = [
  "chip-register-db-inspector",
  "gui3-knowledge-vault",
  "codeoss-compact-40px-toolbar",
  "marvell-odsp-link-console",
  "marvell-osfp-lane-diag",
  "codicon-action-toolbar",
  "ime-quickpick-palette",
  "tree-disclosure-row",
  "slot-density-inspector",
  "line-fill-dock-tabs",
];
for (const slug of tplSlugs) {
  for (const file of ["metadata.ts", "states.ts", "parts.ts", "Specimen.tsx", "styles.css", "index.ts"]) {
    assert.ok(fs.existsSync(path.join(root, "src/templates", slug, file)), `Missing GUI3 file: ${slug}/${file}`);
  }
}

for (const cf of ["src/styles/foundations.css", "src/styles/inspector.css", "src/styles/workbench.css"]) {
  assert.ok(!read(cf).includes("::-webkit-scrollbar"), `Legacy ::-webkit-scrollbar found in ${cf}`);
}

console.log(JSON.stringify({
  status: "PASS",
  project: "gui3-app-icon-atlas",
  version,
  artworkVersion: iconify.info.version,
  themeRoles: roles.size,
  canonicalIcons: glyphs.length,
  commercialSafeIcons: glyphs.filter(g => g.tier === "commercial-oss").length,
  cleanRoomChipMitIcons: chipMit.length,
  registerDatabaseInk: chipMit[0].k,
  maxChipIconInk: maxChipInk,
  cleanRoomVaultMitIcons: vaultMit.length,
  internalMarvellIcons: glyphs.filter(g => g.tier === "internal-marvell").length,
  cssGlyphSelectorsVerified: cssGlyphs.size,
  vscodeCommercialIcons: Object.keys(vscodePkgComm.contributes.icons).length,
  rsxZeroSpreadTsxFiles: tsxFiles.length,
  gui3TemplatesVerified: tplSlugs.length,
}, null, 2));
