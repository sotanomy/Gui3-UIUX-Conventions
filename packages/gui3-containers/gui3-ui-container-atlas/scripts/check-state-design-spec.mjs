// Run from the repository root with node scripts/check-state-design-spec.mjs.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const bundle = buildSync({
  stdin: {
    contents: `
      export * from "./src/pages/design-spec/state-draft";
      export { specificationMarkdown } from "./src/pages/design-spec/specification-markdown";
      export { node } from "./src/catalog/deep/codeoss/context-menu";
    `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "cjs",
});
const compiled = { exports: {} };
new Function("module", "exports", "require", bundle.outputFiles[0].text)(
  compiled,
  compiled.exports,
  createRequire(import.meta.url),
);
const {
  node,
  emptyDraft,
  editDraft,
  parseDraft,
  draftStorageKey,
  specificationMarkdown,
} = compiled.exports;
const state = node.states.find((item) => item.id === "submenu-open");
assert.ok(state);
assert.notEqual(
  draftStorageKey(node.id, state.id),
  draftStorageKey(node.id, node.states[0].id),
);
assert.notEqual(draftStorageKey("a/b", "c"), draftStorageKey("a", "b/c"));
assert.deepEqual(parseDraft("null"), emptyDraft());
assert.deepEqual(parseDraft("broken json"), emptyDraft());
assert.deepEqual(
  parseDraft(
    '{"referenceIds":["ref",4,"ref"],"status":"unknown","intent":"Existing"}',
  ),
  {
    ...emptyDraft(),
    intent: "Existing",
    referenceIds: ["ref"],
  },
);

let draft = editDraft(emptyDraft(), {
  type: "text",
  field: "decision",
  value: "Move focus on activation.",
});
draft = editDraft(draft, { type: "reference", id: "ref", selected: true });
draft = editDraft(draft, { type: "status", value: "Approved" });
assert.equal(
  editDraft(draft, { type: "reference", id: "ref", selected: true }),
  draft,
);
draft = editDraft(draft, {
  type: "example",
  decision: "Replace",
  acceptance: "The child owns focus.",
});
assert.equal(draft.decision, "Move focus on activation.");
assert.equal(draft.acceptance, "The child owns focus.");
assert.equal(draft.status, "Draft");
const reviewed = editDraft(draft, { type: "status", value: "In review" });
assert.deepEqual(parseDraft(JSON.stringify(reviewed)), reviewed);

const reference = {
  id: "ref",
  name: "Sample",
  pattern: "Floating panel",
  observation: "The panel shows the current target.",
  status: "Discontinued",
  officialUrl: "https://example.com/product",
  matrixUrl: "https://example.com/matrix",
  sourceRow: 2,
};
const markdown = specificationMarkdown(
  node,
  state,
  reviewed,
  [reference],
  "Preserve previous container note.",
);
for (const expected of [
  state.label,
  state.description,
  reviewed.status,
  reviewed.decision,
  reviewed.acceptance,
  reference.officialUrl,
  reference.observation,
  "historical reference",
  reference.matrixUrl,
  "Preserve previous container note.",
  node.sources[0].url,
]) {
  assert.ok(markdown.includes(expected), expected);
}
const removed = editDraft(reviewed, {
  type: "reference",
  id: "ref",
  selected: false,
});
const cleared = specificationMarkdown(node, state, removed, [reference], "");
assert.deepEqual(removed.referenceIds, []);
assert.equal(removed.status, "Draft");
assert.ok(cleared.includes("No comparison references selected."));
assert.ok(!cleared.includes(reference.officialUrl));
console.log(
  "Verified state-specific draft identity, editing, reference opt-in, review reset, and Markdown contents.",
);
