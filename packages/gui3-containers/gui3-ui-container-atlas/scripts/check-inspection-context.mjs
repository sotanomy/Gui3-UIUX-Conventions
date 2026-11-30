// Run from the repository root with node scripts/check-inspection-context.mjs.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const bundle = buildSync({
  stdin: {
    contents: `
      export { containers } from "./src/catalog";
      export { briefKey, briefMarkdown, elementDesignText, restoreBrief } from "./src/lib/design-spec";
    `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "cjs",
  loader: { ".css": "empty" },
});
const compiled = { exports: {} };
new Function("module", "exports", "require", bundle.outputFiles[0].text)(
  compiled, compiled.exports, createRequire(import.meta.url),
);
const { containers, briefKey, briefMarkdown, elementDesignText, restoreBrief } = compiled.exports;
const host = containers.find(node => node.id === "codeoss.context-menu");
const owner = containers.find(node => node.id === "codeoss.context-menu-item");
const part = owner.elements.find(element => element.id === "label-with-mnemonic");
const state = "submenu-open";
assert.ok(part && host.states.some(item => item.id === state));
assert.ok(!owner.states.some(item => item.id === state));

const record = { nodeId: owner.id, elementId: part.id, state, specimenId: host.id };
const restored = restoreBrief(JSON.parse(JSON.stringify([record])));
const capture = elementDesignText(owner, part, state, host);
assert.equal(restored[0].specimen.id, host.id);
assert.ok(capture.includes("**Current specimen state:** Submenu open (`submenu-open`)"));
assert.ok(capture.includes(`**Rendered container:** ${host.title} (\`${host.id}\`)`));
assert.ok(capture.includes(`**Stable reference:** \`${owner.id}/${part.id}\``));
assert.ok(briefMarkdown(restored).includes(capture));
assert.notEqual(briefKey(record), briefKey({ ...record, specimenId: owner.id }));

const legacy = { nodeId: owner.id, elementId: part.id, state: owner.states[0].id };
assert.equal(restoreBrief([legacy])[0].specimen, null);
assert.ok(briefMarkdown(restoreBrief([legacy])).includes("**Saved owner state:**"));
assert.equal(briefKey(legacy), briefKey({ ...legacy, specimenId: owner.id }));
console.log("Verified nested specimen capture, exported state, record identity and legacy brief restoration.");
