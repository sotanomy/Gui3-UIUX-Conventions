// @gui3/workbench-reviewer 0.4.3 · GUI3-LAW-006 contrast: 64 declared pairs x 4 modes = 256 checks, all at or above minimum.
import assert from "node:assert/strict";
import test from "node:test";
import * as r from "../dist/contrast.js";
import * as g from "../dist/geometry.js";

test("WCAG math: black/white is 21:1 and identical colours are 1:1", () => {
  assert.equal(r.contrastRatio("#000000", "#ffffff"), 21);
  assert.equal(r.contrastRatio("#777", "#777"), 1);
  assert.equal(r.contrastRatio("transparent", "#fff"), null);
});

test("256 contrast pairs across GitHub Light Default, One Dark Pro, HC Light and HC Dark all pass", () => {
  const results = r.evaluateContrast();
  assert.equal(results.length, 256);
  const failing = results.filter(x => !x.pass).map(x => `${x.mode} ${x.foreground}/${x.background} ${x.ratio}<${x.minimum}`);
  assert.deepEqual(failing, []);
});

test("geometry contract matches the GUI3-LAW-004 numbers and the Code-OSS metrics", () => {
  assert.equal(g.GEOMETRY_CONTRACT.treeRow, 22);
  assert.equal(g.GEOMETRY_CONTRACT.tableRow, 32);
  assert.equal(g.GEOMETRY_CONTRACT.control, 28);
  assert.equal(g.GEOMETRY_CONTRACT.toolbar, 40);
  assert.equal(g.GEOMETRY_CONTRACT.glyphTarget, 24);
  assert.deepEqual([...g.GEOMETRY_CONTRACT.paneBreakpoints], [735, 530, 320]);
  assert.equal(g.GEOMETRY_METRICS["activity-bar-width"].default, 48);
  assert.equal(g.GEOMETRY_METRICS["activity-bar-width"].chromeCompact, 36);
  const checks = g.checkGeometry({ treeRow: 22, tableRow: 33 });
  assert.deepEqual(checks.map(c => c.pass), [true, false], "a 33 px table row is caught");
});
