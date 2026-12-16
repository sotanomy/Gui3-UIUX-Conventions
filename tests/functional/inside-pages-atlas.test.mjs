// Atlas 19 Inside Pages: static contract between the atlas, the desktop checklist and N03 geometry tokens.
// Each page must cite real checklist rules, every Inside pages rule must have a page that shows it, every
// --ip-* variable the pages read must come from a token, every icon name must exist in the glyph map,
// and overlay geometry must come from tokens rather than literal pixels or hex colors.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const src = join(root, "atlases/apps/atlas-19-inside-pages/src");
const read = (p) => readFileSync(p, "utf8");
// The page kit (Page, Toolbar, Field, Readout, the token table and the page CSS) lives in the atlas
// framework so every atlas builds on it; read it together with the atlas's own pages.
const kit = join(root, "packages/gui3-atlas-framework/core/inside-page");
const tsFiles = (dir) => readdirSync(dir).filter((f) => /\.(ts|tsx)$/.test(f)).map((f) => [f, join(dir, f)]);
const sources = Object.fromEntries([...tsFiles(src), ...tsFiles(kit)].map(([f, p]) => [f, read(p)]));
const catalog = sources["catalog.ts"];
const checklist = JSON.parse(read(join(root, "packages/gui3-standards/contracts/pro-desktop-checklist.json")));
const geometry = JSON.parse(read(join(root, "packages/gui3-tokens/tokens/geometry.dtcg.json")));
const glyphs = read(join(root, "packages/gui3-atlas-framework/core/coreGlyphMap.ts"));

const ruleIds = new Set(checklist.groups.flatMap((g) => g.items.map((i) => i.id)));
const pageRules = checklist.groups.find((g) => g.id === "pages").items.map((i) => i.id);
const cited = [...catalog.matchAll(/checks:\s*\[([^\]]*)\]/g)].map((m) => [...m[1].matchAll(/'([a-z0-9-]+)'/g)].map((x) => x[1]));

test("six Activity Bar families hold 23 uniquely named pages", () => {
  const families = [...catalog.matchAll(/^ {4}id: '([a-z-]+)'/gm)].map((m) => m[1]);
  assert.deepEqual(families, ["layout", "data", "forms", "commands", "overlays", "feedback"]);
  const pages = [...catalog.matchAll(/^ {8}id: '([a-z-]+)'/gm)].map((m) => m[1]);
  assert.equal(pages.length, 23);
  assert.equal(new Set(pages).size, pages.length, "page ids are unique");
  assert.equal(cited.length, pages.length, "every page cites checklist rules");
});

test("every cited rule exists in the desktop checklist", () => {
  for (const ids of cited) {
    assert.ok(ids.length > 0, "a page cites at least one rule");
    for (const id of ids) assert.ok(ruleIds.has(id), `unknown checklist rule ${id}`);
  }
});

test("every Inside pages rule is shown by at least one atlas page", () => {
  const all = new Set(cited.flat());
  for (const id of pageRules) assert.ok(all.has(id), `no atlas page demonstrates ${id}`);
});

test("every --ip-<group>-<key> variable resolves to an N03 geometry token", () => {
  // The groups come from tokens.ts, so a new group is checked without editing this test.
  const groups = JSON.parse(sources["tokens.ts"].match(/export const GROUPS = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
  const used = new Set();
  const pattern = new RegExp(`--ip-(${groups.join("|")})-([a-z0-9-]+)`, "g");
  for (const text of Object.values(sources)) {
    for (const m of text.matchAll(pattern)) used.add(`${m[1]}:${m[2]}`);
  }
  assert.ok(used.size > 20, "the pages read the token table");
  for (const key of used) {
    const [group, name] = key.split(":");
    assert.ok(groups.includes(group) && geometry[group]?.[name], `--ip-${group}-${name} has no token`);
  }
});

test("overlay geometry and severity colors come from tokens", () => {
  const css = sources["styles.ts"];
  for (const sel of [".ip-menu {", ".ip-btn.ip-dialog-btn {", ".ip-tooltip {"]) {
    const start = css.indexOf(sel);
    if (start < 0) continue;
    const rule = css.slice(start, css.indexOf("}", start));
    assert.doesNotMatch(rule, /(min|max)-width:\s*\d+px/, `${sel} sets a literal width`);
  }
  assert.match(css, /--ip-layout-menu-min-width/);
  assert.match(css, /--ip-layout-dialog-button-min-width/);
  assert.match(css, /--ip-layout-tooltip-max-width/);
  assert.match(css, /--ip-label-col: var\(--ip-layout-label-column-width\)/);
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, "page CSS uses theme variables, not hex colors");
  assert.match(sources["ui.tsx"], /--ip-motion-tooltip-delay/);
  for (const [file, text] of Object.entries(sources)) {
    assert.doesNotMatch(text, /font-size:\s*\d/, `${file} writes a literal font size`);
    assert.doesNotMatch(text, /fontSize(:\s*|=["{]\s*)\d/, `${file} writes a literal font size`);
  }
});

test("every icon name used by the atlas exists in the glyph map", () => {
  const names = new Set();
  for (const text of Object.values(sources)) {
    for (const m of text.matchAll(/\bicon(?:=|:\s*)["']([a-z0-9-]+)["']/g)) names.add(m[1]);
    for (const m of text.matchAll(/<Icon name=["']([a-z0-9-]+)["']/g)) names.add(m[1]);
  }
  assert.ok(names.size > 20);
  const missing = [...names].filter((n) => !glyphs.includes(`"${n}":`));
  assert.deepEqual(missing, [], "icon names fall back to symbol-misc when they are missing");
});
