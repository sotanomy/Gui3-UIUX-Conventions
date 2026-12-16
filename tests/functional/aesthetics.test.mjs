// The aesthetic rules in packages/gui3-standards/docs/aesthetics.md: atlas sources use the Code-OSS 1.140
// spacing, corner-radius and weight ramps, no letter spacing, and drop shadows only from elevation tokens.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, audit, auditText, RADIUS_RAMP, SPACING_RAMP } from "../../tools/conventions/aesthetics.mjs";

test("every atlas source stays on the Code-OSS aesthetic ramps", () => {
  const { files, findings } = audit();
  assert.ok(files > 100, `only ${files} atlas source files were read`);
  assert.deepEqual(findings.map((f) => `${f.path}:${f.line} ${f.message}`), []);
});

test("the ramps are the Code-OSS 1.140 size registry", () => {
  assert.deepEqual(SPACING_RAMP, [0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40]);
  assert.deepEqual(RADIUS_RAMP, [0, 2, 4, 6, 8, 12]);
  const geometry = JSON.parse(readFileSync(join(ROOT, "packages/gui3-tokens/tokens/geometry.dtcg.json"), "utf8"));
  const px = (name) => geometry.layout[name].$value.value;
  assert.equal(px("radius-control"), 4, "radius-control is cornerRadius-small");
  assert.equal(px("radius-widget"), 8, "radius-widget is cornerRadius-large");
  for (const name of Object.keys(geometry.layout).filter((k) => k.startsWith("space-"))) {
    assert.ok(SPACING_RAMP.includes(px(name)), `${name} is off the spacing ramp`);
  }
});

test("the audit catches each kind of off-ramp literal and lets tokens through", () => {
  const css = [
    ".a { padding: 0 3px; }",
    ".b { border-radius: 10px; }",
    ".c { font-weight: 650; }",
    ".d { letter-spacing: .06em; }",
    ".e { box-shadow: 0 8px 24px rgba(0, 0, 0, .3); }",
    ".ok { padding: var(--gui3-space-4) 8px; gap: 1px; border-radius: 50%; font-weight: 600; letter-spacing: 0;",
    "  box-shadow: inset 0 -2px 0 var(--gui3-focus-ring), 0 0 0 1px var(--gui3-border); margin: 48px; }",
    ".ok2 { box-shadow: var(--gui3-elevation-popover); border-radius: var(--gui3-radius-widget); }",
  ].join("\n");
  const rules = auditText("fixture.css", css).map((f) => `${f.rule}@${f.line}`);
  assert.deepEqual(rules, ["GUI3-AES/spacing@1", "GUI3-AES/radius@2", "GUI3-AES/weight@3", "GUI3-AES/letter@4", "GUI3-AES/shadow@5"]);
  const tsx = "const s = {padding:'3px 0', borderRadius: 6, fontWeight: 600}; const IDS = { MARGIN: 858 };";
  assert.deepEqual(auditText("fixture.tsx", tsx).map((f) => f.rule), ["GUI3-AES/spacing"]);
});
