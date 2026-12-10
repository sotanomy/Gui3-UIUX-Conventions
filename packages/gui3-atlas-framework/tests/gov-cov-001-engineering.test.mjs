// Cone C gate: 8 Engineering/ArtCraft specimens on the shared-host Containers alpha.3, GOV-COV-001 exit codes,
// invalid-draft preservation and the layer ID 0 -> validated property edit -> workbench return journey.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { engineeringSpecimens, playEngineeringState, createLayerEditJourney, SHARED_HOST } from "../src/specimens/engineering/index.mjs";
import { runGate } from "../src/specimens/engineering/gov-cov-001.mjs";
import { resolveExport } from "../component-atlas/engineering/check.mjs";

const pkg = fileURLToPath(new URL("../", import.meta.url));
const repo = fileURLToPath(new URL("../../../", import.meta.url));
const contract = JSON.parse(readFileSync(pkg + "contracts/02-engineering-contract.json", "utf8"));
const catalog = JSON.parse(readFileSync(repo + "config/package-catalog.json", "utf8"));
const gate = pkg + "src/specimens/engineering/gov-cov-001.mjs";
const fault = pkg + "src/specimens/engineering/faults/invalid-draft-dropped.mjs";

test("the cone ships the eight named Engineering specimens and 24 states", () => {
  assert.deepEqual(engineeringSpecimens.map(s => s.exportName),
    ["Tree", "NumericField", "HexAddressField", "ArrayField", "PropertyInspector", "DataGrid", "LineChart", "Heatmap"]);
  assert.equal(engineeringSpecimens.reduce((n, s) => n + s.states.length, 0), 24);
  assert.deepEqual(contract.totals, { components: 8, states: 24 });
  assert.deepEqual(contract.components.map(c => [c.id, c.states.map(s => s.id)]), engineeringSpecimens.map(s => [s.id, s.states.map(x => x.id)]));
});

test("every specimen is a public export of its selected version and composes on the shared host alpha.3", () => {
  const host = catalog.compatibility.find(entry => entry.name === "@gui3/containers");
  assert.equal(host.version, SHARED_HOST.version);
  assert.equal(catalog.packages.find(p => p.name === "@gui3/containers").version, "0.13.0", "standalone is the selected 0.13.0");
  for (const s of engineeringSpecimens) {
    const entry = catalog.packages.find(p => p.name === s.package);
    assert.equal(entry.version, s.version, s.id);
    assert.ok(host.usedBy.includes(s.package), `${s.package} uses the shared host`);
    assert.ok(resolveExport(repo + entry.directory + "/src/index.ts", s.exportName)?.endsWith(s.source), s.exportName);
    assert.match(s.tsx, new RegExp(`from ['"]${s.package}['"]`));
    assert.ok(s.tokens.every(t => /^--vscode-[A-Za-z0-9.-]+$/.test(t)));
  }
});

test("GOV-COV-001: the passing specimens exit 0", () => {
  const run = spawnSync(process.execPath, [gate], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /GOV-COV-001 passed: 8 specimens, 24 states, 0 violations\./);
});

test("GOV-COV-001: the deliberate-fault fixture exits non-zero and names the broken rule", async () => {
  const run = spawnSync(process.execPath, [gate, "--fault", fault], { encoding: "utf8" });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /ENG-PI-\d{3} on property-inspector/);
  const report = await runGate({ fault });
  assert.equal(report.ok, false);
  assert.ok(report.violations.every(v => v.component === "property-inspector"), "only the faulted specimen fails");
});

test("invalid drafts are preserved: the inspector keeps the draft and the committed value", () => {
  const { step } = playEngineeringState("property-inspector", "invalid");
  assert.deepEqual([step.draft, step.committed], ["4", 35]);
  assert.deepEqual([step.layoutChange.before.draft, step.layout], ["4", "narrow"]);
  const numeric = playEngineeringState("numeric-field", "invalid-draft").step;
  assert.ok(numeric.commands.every(c => c.type !== "commitNumber"), "no commit on an invalid draft");
});

test("layer ID 0 -> validated property edit -> workbench return", () => {
  const j = createLayerEditJourney().selectLayer(0).openInspector();
  assert.deepEqual([j.selectedLayer.label, j.activeId, j.focus], ["Hero", 0, "inspector:opacity"]);
  j.type("150").commit();
  assert.deepEqual([j.draft, j.error, j.committed(0)], ["150", "Use 0–100 %.", 100], "the invalid draft stays and nothing commits");
  j.type("87.5").commit();
  assert.deepEqual([j.draft, j.error, j.committed(0)], [null, null, 87.5]);
  j.returnToWorkbench();
  assert.deepEqual([j.focus, j.selectedIds, j.activeId], ["tree", [0], 0]);
  assert.deepEqual(j.log.map(e => [e.type, e.entityId ?? e.id]),
    [["select", 0], ["draftNumber", 0], ["draftNumber", 0], ["commitNumber", 0], ["focus", 0]]);
  assert.ok(j.log.filter(e => e.type === "commitNumber").every(e => e.entityId === 0 && e.value === 87.5));
});
