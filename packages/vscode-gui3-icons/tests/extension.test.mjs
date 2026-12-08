// vscode-gui3-icons 6.5.2: every contributes.icons entry and product icon theme definition points at the
// @gui3/icons font and a codepoint that @gui3/icons assigns to the same slug.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const glyphs = (() => { try { return read("../gui3-icons/src/catalog/glyphs.json"); } catch { return null; } })();

test("manifest contributes 1,300 icons from dist/custom-icons.woff2 and a product icon theme", () => {
  const pkg = read("package.json");
  assert.equal(pkg.version, "6.5.2");
  const icons = Object.entries(pkg.contributes.icons);
  assert.equal(icons.length, 1300);
  assert.ok(icons.every(([, v]) => v.default.fontPath === "./dist/custom-icons.woff2"));
  assert.equal(pkg.contributes.productIconThemes.length >= 1, true);
  const theme = read("vscode-product-icon-theme.json");
  assert.equal(theme.fonts[0].src[0].path, "./dist/custom-icons.woff2");
  assert.equal(Object.keys(theme.iconDefinitions).length, 1300);
  assert.equal(pkg.contributes.icons.add.default.fontCharacter, "\\ea60", "ID 0 add keeps its codepoint");
});

test("codepoints agree with @gui3/icons glyphs.json", { skip: glyphs === null && "@gui3/icons workspace not staged" }, () => {
  const bySlug = new Map(glyphs.map(g => [g.n, g.u]));
  const pkg = read("package.json");
  const drift = Object.entries(pkg.contributes.icons).filter(([slug, v]) => bySlug.has(slug) && bySlug.get(slug) !== v.default.fontCharacter);
  assert.deepEqual(drift.map(([s]) => s), []);
});

test("build copied the font into dist/", () => {
  const font = readFileSync(new URL("../dist/custom-icons.woff2", import.meta.url));
  assert.equal(font.subarray(0, 4).toString("ascii"), "wOF2");
});
