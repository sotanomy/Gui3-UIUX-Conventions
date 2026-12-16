// Every separated atlas follows the desktop inside-page convention and names itself from one catalog.
//   node --test tests/functional/atlas-conventions.test.mjs
// These rules read each atlas's source only, so they need no installed packages; the render check
// is tests/functional/atlas-render.test.mjs (npm run verify:atlas-render).
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const catalog = JSON.parse(readFileSync(join(root, "atlases/catalog.json"), "utf8"));
const rootPkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css)$/.test(name) ? [p] : [];
  });
const sourcesOf = (a) => walk(join(root, "atlases/apps", a.dir, "src")).map((p) => [p.slice(root.length), readFileSync(p, "utf8")]);
const appOf = (a) => readFileSync(join(root, "atlases/apps", a.dir, "src/App.tsx"), "utf8");

// The bare workbench shell atlas: it is the workbench itself, with no page inside it.
const SHELL_ONLY = new Set(["atlas-00-shell"]);
// GUI3_ATLAS_ONLY=atlas-07,atlas-19 (ids or folder names) checks only those atlases while working on them.
const only = (process.env.GUI3_ATLAS_ONLY ?? "").split(",").filter(Boolean);
const picked = () => catalog.atlases.filter((a) => !only.length || only.includes(a.id) || only.includes(a.dir));

test("the catalog lists every atlas app once, with real package versions", () => {
  const dirs = readdirSync(join(root, "atlases/apps")).sort();
  assert.deepEqual(catalog.atlases.map((a) => a.dir).sort(), dirs, "one catalog entry per atlases/apps folder");
  assert.equal(catalog.suiteVersion, rootPkg.version, "suite version matches the repository version");
  for (const key of ["id", "number", "slug", "file", "title"]) {
    const values = catalog.atlases.map((a) => a[key]);
    assert.equal(new Set(values).size, values.length, `${key} is unique`);
  }
  for (const a of catalog.atlases) {
    assert.equal(a.title, `Atlas ${a.number} · ${a.name}`, `${a.id} title follows "Atlas NN · Name"`);
    const pkgDir = a.package.replace("@gui3/", "gui3-");
    const pkg = JSON.parse(readFileSync(join(root, "packages", pkgDir, "package.json"), "utf8"));
    assert.equal(pkg.name, a.package);
    assert.equal(pkg.version, a.version, `${a.id} shows ${a.package} at its real version`);
  }
});

test("each atlas takes its id, title and package badge from the catalog", () => {
  for (const a of picked()) {
    const app = appOf(a);
    if (SHELL_ONLY.has(a.id)) {
      assert.match(app, new RegExp(`atlasCatalogEntry\\('${a.id}'\\)`), `${a.dir} takes its title from the catalog`);
      continue;
    }
    const ids = [...app.matchAll(/atlasId="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, [a.id], `${a.dir} mounts the shell once as ${a.id}`);
    assert.doesNotMatch(app, /\batlasTitle=/, `${a.dir} names itself from the catalog, not its own title`);
    assert.doesNotMatch(app, /\bpackageBadge=/, `${a.dir} shows the catalog package and version`);
    assert.doesNotMatch(app, /v0\.1[0-4]\.\d|@0\.1[0-4]\.\d/, `${a.dir} shows no old suite or package version`);
  }
});

test("atlas pages use tokens, not literal font sizes, pixel classes or hex colors", () => {
  const problems = [];
  for (const a of picked()) {
    for (const [file, text] of sourcesOf(a)) {
      const lines = text.split("\n");
      lines.forEach((line, i) => {
        const at = `${file}:${i + 1}`;
        if (/fontSize(:\s*|=["{]\s*)['"]?\d/.test(line) || /font-size:\s*\d/.test(line)) problems.push(`${at} literal font size`);
        if (/\b[a-z-]+-\[\d+(\.\d+)?px\]/.test(line)) problems.push(`${at} pixel utility class`);
        if (/\b(color|background|backgroundColor|border[A-Za-z-]*|fill|stroke|outline[A-Za-z]*)\s*[:=]\s*[{'"`]?\s*['"`]?#[0-9a-fA-F]{3,8}\b/.test(line)) problems.push(`${at} hex color in a style`);
        if (file.endsWith(".css") && /#[0-9a-fA-F]{3,8}\b/.test(line)) problems.push(`${at} hex color in CSS`);
      });
    }
  }
  assert.deepEqual(problems, []);
});

test("every atlas page fills the editor and builds on the inside-page kit", () => {
  for (const a of picked().filter((x) => !SHELL_ONLY.has(x.id))) {
    const all = sourcesOf(a).map(([, t]) => t).join("\n");
    assert.match(appOf(a), /\bfillEditor\b/, `${a.dir} lets its pages fill the editor`);
    assert.match(all, /core\/inside-page['"]/, `${a.dir} imports the inside-page kit`);
    assert.match(all, /<Page\b/, `${a.dir} draws its editor content as a Page`);
  }
});

// Labeled Activity Bar (packages/gui3-standards/docs/workbench-standard.md#label-the-activity-bar):
// a label is one short word from the item's own title, and an atlas that labels its rail by default
// gives every item its own Side Bar list, as ClickUp, Postman, Slack, Teams and Zoho do.
test("activity bar labels are short words from the item title, and a labeled rail swaps the Side Bar", () => {
  const shell = readFileSync(join(root, "packages/gui3-atlas-framework/core/AtlasWorkbenchShell.tsx"), "utf8");
  assert.match(shell, /customSidebarContainers=\{railFamilies\}/, "the shell turns activity items into Side Bar families");
  for (const a of picked()) {
    const app = appOf(a);
    for (const [, label] of app.matchAll(/\brailLabel: '([^']*)'/g)) {
      assert.ok(label.length > 0 && label.length <= 8, `${a.dir}: rail label "${label}" is 1-8 characters, so it fits the 56 px tile`);
      assert.doesNotMatch(label, /\s/, `${a.dir}: rail label "${label}" is one word`);
    }
    if (/(?<![.\w])activityLabels(?=[\s=/>])/.test(app)) {
      assert.match(app, /\btreeGroups: |\bsidebarContainers=/, `${a.dir} labels its rail, so each item opens its own Side Bar list`);
    }
  }
});

// A label is text, so it needs 4.5:1 in every theme even where the inactive icon colour does not reach it.
test("inactive Activity Bar labels reach 4.5:1 in every workbench theme", () => {
  const behaviors = readFileSync(join(root, "packages/gui3-atlas-framework/workbench-1150/behaviors/workbenchBehaviors.ts"), "utf8");
  const mix = Number(behaviors.match(/activityBar-foreground\) (\d+)%, var\(--gui3-wb-activityBar-background\)/)?.[1]);
  assert.ok(mix > 0 && mix <= 100, "the inactive label mixes the rail foreground into its background");
  const themes = readFileSync(join(root, "packages/gui3-atlas-framework/workbench-1150/tokens/themeTokens1150.ts"), "utf8").split(/\n  "([a-z0-9-]+)": \{/);
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = (c) => c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  let checked = 0;
  for (let i = 1; i < themes.length; i += 2) {
    const get = (k) => themes[i + 1].match(new RegExp(`"--gui3-wb-${k}": "(#[0-9a-fA-F]{6})"`))?.[1];
    const bg = get("activityBar-background"), fg = get("activityBar-foreground");
    if (!bg || !fg) continue;
    const label = rgb(fg).map((f, j) => (f * mix + rgb(bg)[j] * (100 - mix)) / 100);
    const [hi, lo] = [lum(label), lum(rgb(bg))].sort((a, b) => b - a);
    assert.ok((hi + 0.05) / (lo + 0.05) >= 4.5, `${themes[i]}: inactive label contrast ${((hi + 0.05) / (lo + 0.05)).toFixed(2)}`);
    checked++;
  }
  assert.ok(checked >= 8, `${checked} themes checked`);
});
