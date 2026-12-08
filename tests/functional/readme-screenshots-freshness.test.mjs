// GUI3 v0.8.0 · README screenshot freshness: every image in the README showcase is a real, non-empty PNG under
// docs/assets/screenshots/ whose SHA-256 matches manifest.json, and every planned capture is referenced.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { MANIFEST, SHOTS, pngInfo, readmeImages, sha256 } from "../../tools/docs/update-readme-screenshots.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const readme = readFileSync(join(root, "README.md"), "utf8");
const START = "<!-- gui3:readme-visual-showcase:start -->";
const END = "<!-- gui3:readme-visual-showcase:end -->";

test("README has one showcase block with a dark/light <picture> hero", () => {
  assert.equal(readme.split(START).length, 2, "exactly one start marker");
  assert.equal(readme.split(END).length, 2, "exactly one end marker");
  const block = readme.slice(readme.indexOf(START), readme.indexOf(END));
  assert.match(block, /<picture>/);
  assert.match(block, /<source media="\(prefers-color-scheme: dark\)" srcset="docs\/assets\/screenshots\/hero-workbench-dark-modern\.png">/);
  assert.match(block, /<source media="\(prefers-color-scheme: light\)" srcset="docs\/assets\/screenshots\/hero-workbench-light-modern\.png">/);
  assert.match(readme, /https:\/\/duongtu-codex\.github\.io\/Gui3-UIUX-Conventions\//);
});

test("every README image exists, is a valid PNG and matches its manifest digest", () => {
  const manifest = JSON.parse(readFileSync(MANIFEST, "utf8")).files;
  const refs = readmeImages(readme);
  assert.equal(refs.length, SHOTS.length, "the README shows every planned capture once");
  for (const ref of refs) {
    assert.match(ref, /^docs\/assets\/screenshots\/[a-z0-9-]+\.png$/);
    const file = join(root, ref);
    assert.ok(existsSync(file), `${ref} is missing`);
    const buffer = readFileSync(file);
    const info = pngInfo(buffer);
    assert.ok(info.ok, `${ref} is not a valid PNG`);
    assert.ok(info.width >= 320 && info.height > 0, `${ref} has unexpected dimensions ${info.width}x${info.height}`);
    const name = ref.split("/").pop();
    assert.equal(manifest[name], sha256(buffer), `${ref} is stale: run npm run build:docs-and-screenshots`);
  }
});

test("captures match their planned viewport width", () => {
  for (const shot of SHOTS) {
    const info = pngInfo(readFileSync(join(root, "docs/assets/screenshots", shot.file)));
    assert.equal(info.width, shot.width, `${shot.file} width`);
    assert.match(shot.file, new RegExp(`(hero-workbench-|-${shot.width}-${shot.engine}\\.png$)`));
  }
});

test("pngInfo rejects empty and fake PNGs", () => {
  assert.equal(pngInfo(Buffer.alloc(0)).ok, false);
  assert.equal(pngInfo(Buffer.from("not a png at all, definitely not")).ok, false);
});
