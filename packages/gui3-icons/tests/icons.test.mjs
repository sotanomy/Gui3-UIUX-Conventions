// @gui3/icons 6.5.2 · GUI3-LAW-003 / GUI3-LAW-005: one icon authority, ID 0 preserved, 1,300 glyphs, 72 Marvell glyphs.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const pkg = new URL("../", import.meta.url);
const icons = await import("@gui3/icons").catch(() => import(new URL("dist/index.js", pkg)));
const svg = await import(new URL("dist/svg.js", pkg));

test("ICON_ID.ADD is 0 and every ID maps to one slug and codepoint", () => {
  assert.equal(icons.ICON_ID.ADD, 0);
  assert.equal(icons.ICON_SLUGS[0], "add");
  assert.equal(icons.ICON_COUNT, 1300);
  assert.equal(icons.ICON_SLUGS.length, 1300);
  assert.equal(icons.ICON_CODEPOINTS.length, 1300);
  assert.equal(new Set(icons.ICON_CODEPOINTS).size, 1300, "codepoints are unique");
  assert.equal(icons.iconIdOf("add"), 0, "slug lookup keeps ID 0");
  assert.equal(icons.iconIdOf("no-such-icon"), null);
  assert.equal(icons.codepointOf(icons.ICON_ID.ADD), 0xea60);
});

test("1,228 commercial OSS glyphs and 72 Marvell glyphs at U+F600–U+F647", () => {
  assert.equal(icons.COMMERCIAL_ICON_COUNT, 1228);
  const marvell = icons.ICON_CODEPOINTS.filter(cp => cp >= 0xf600 && cp <= 0xf647);
  assert.equal(marvell.length, 72);
  assert.equal(icons.glyphs.length, 1300);
});

test("SVG paths cover every glyph that the ID table names", () => {
  const missing = icons.ICON_SLUGS.filter(slug => svg.svgPaths[slug] === undefined);
  assert.deepEqual(missing, []);
  assert.match(svg.svgPaths.add, /^M\d/);
  assert.match(svg.svgMarkup("add"), /viewBox="0 0 1200 1200"/);
});

test("<Gui3Icon iconId={0}> renders the add glyph instead of falling back", () => {
  const html = renderToStaticMarkup(createElement(icons.Gui3Icon, { iconId: icons.ICON_ID.ADD }));
  assert.match(html, /codicon-add/);
  const named = renderToStaticMarkup(createElement(icons.Icon, { name: "search", label: "Search" }));
  assert.match(named, /codicon-search/);
  assert.match(named, /aria-label="Search"/);
});

test("font kit ships the 6.5.2 woff2 and css; registry digests match", () => {
  const registry = JSON.parse(readFileSync(new URL("registry/icons.registry.json", pkg), "utf8"));
  assert.equal(registry.package, "@gui3/icons");
  assert.equal(registry.glyphCount, 1300);
  for (const file of registry.files) {
    const digest = createHash("sha256").update(readFileSync(new URL(file.path, pkg))).digest("hex");
    assert.equal(digest, file.sha256, file.path);
  }
  const css = readFileSync(new URL("fonts/custom-icons.css", pkg), "utf8");
  assert.match(css, /font-family: "AtlasCustomIcons"/);
});
