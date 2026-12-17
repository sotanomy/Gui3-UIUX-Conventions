// The UI review command (tools/conventions/ui-review.mjs) behind the gui3-ui-review skill and the Glean review-ui
// skill: its rules resolve, its source review grades findings, and it reads image sizes for the visual rubric.
//   node --test tests/functional/ui-review.test.mjs
// Needs no installed packages; the rendered checks run in tests/qa/ui-review-render.test.mjs.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { example, gleanFiles, LINT_RULES, lookup, ROOT } from "../../tools/conventions/gui3-conventions.mjs";
import { SOURCE_SEVERITY } from "../../tools/conventions/review-rules.mjs";
import { imageSize, main, recommendations, RENDER_RULES, reviewSource, verdict, VISUAL_RUBRIC } from "../../tools/conventions/ui-review.mjs";

const resolves = (ref) => lookup(ref) || existsSync(join(ROOT, ref.split("#")[0]));

test("every review rule cites rules that exist and has a severity", () => {
  for (const r of [...RENDER_RULES, ...VISUAL_RUBRIC]) {
    assert.ok(["blocker", "major", "minor"].includes(r.severity), r.id);
    assert.ok(r.refs.length, r.id);
    for (const ref of r.refs) assert.ok(resolves(ref), `${r.id} cites ${ref}`);
  }
  for (const r of LINT_RULES) assert.ok(SOURCE_SEVERITY[r.id], `suggest rule ${r.id} has a review severity`);
  assert.equal(new Set(VISUAL_RUBRIC.map((r) => r.id)).size, VISUAL_RUBRIC.length, "rubric ids are unique");
});

test("the example pages pass the source review", () => {
  for (const kind of ["table", "form"]) {
    const findings = reviewSource(example(kind, { density: "dense", theme: "light" }), { file: `${kind}.html` });
    assert.deepEqual(findings, [], kind);
    assert.equal(verdict(findings), "PASS");
  }
});

test("a web-styled page fails with the blocker first", () => {
  const bad = [
    "<html><body>",
    '<div style="max-width: 960px; margin: 0 auto"><h1>Registers</h1>',
    '<div class="card"><button class="btn-primary w-full">Run</button></div>',
    "<style>.x { border-radius: 10px; font-weight: 700; box-shadow: 0 2px 8px var(--gui3-border); }</style>",
    "</div></body></html>",
  ].join("\n");
  const findings = reviewSource(bad, { file: "bad.html" });
  const rules = new Set(findings.map((f) => f.rule));
  for (const id of ["missing-root", "centred-column", "page-heading", "card", "full-width-button", "GUI3-AES/radius", "GUI3-AES/weight", "GUI3-AES/shadow"]) assert.ok(rules.has(id), `misses ${id}`);
  assert.equal(verdict(findings), "FAIL");
  const recs = recommendations(findings);
  assert.equal(recs[0].severity, "blocker");
  assert.ok(recs.length <= 5);
});

test("image inputs print the rubric with the picture's size", async () => {
  const dir = mkdtempSync(join(tmpdir(), "ui-review-"));
  const png = Buffer.alloc(33);
  png.writeUInt32BE(0x89504e47, 0);
  png.write("IHDR", 12, "ascii");
  png.writeUInt32BE(1280, 16);
  png.writeUInt32BE(800, 20);
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0, 0, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x02, 0x58, 0x03, 0x20, 0x03, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(imageSize(png), { width: 1280, height: 800 });
  assert.deepEqual(imageSize(jpg), { width: 800, height: 600 });
  writeFileSync(join(dir, "shot.png"), png);
  const { code, out } = await main([join(dir, "shot.png")]);
  assert.equal(code, 0);
  assert.match(out, /Image 1280 × 800 px/);
  for (const r of VISUAL_RUBRIC) assert.match(out, new RegExp(r.id));
  assert.match(out, /Not checked here/);
});

test("the command line reports, fails strictly and refuses a URL without --render", async () => {
  const bad = await main(["-", "--strict", "--json"], { stdin: '<button class="w-full">Go</button>' });
  assert.equal(bad.code, 1);
  assert.equal(JSON.parse(bad.out).verdict, "NEEDS WORK");
  assert.equal((await main(["https://example.com/"])).code, 2);
  assert.equal((await main([])).code, 2);
  assert.match((await main(["--rubric"])).out, /V8-vscode/);
});

test("the Glean agent carries the same review", () => {
  const skill = gleanFiles()["skills/review-ui/SKILL.md"];
  for (const r of [...VISUAL_RUBRIC, ...LINT_RULES]) assert.match(skill, new RegExp(`\\*\\*${r.id}\\*\\*`), r.id);
  assert.match(skill, /Verdict:/);
  const pinned = gleanFiles({ model: "sonnet-set" })["spec.yaml"];
  assert.match(pinned, /^ {2}name: sonnet-set$/m);
  assert.doesNotMatch(gleanFiles()["spec.yaml"], /^ {2}name:/m, "the committed spec keeps Glean's default model");
});
