import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ColorThemeContext } from "@gui3/container-reference-source/src/theme/color-theme";
import { ContainerSpecimen } from "@gui3/container-reference-source/src/components/specimens/ContainerSpecimen";
import {
  assertInventory,
  authoredStateCount,
  benchmark,
  catalog,
  counts,
  labNodes,
  referenceCount,
  referenceNodes,
} from "../src/container-workbench/catalog";
import { labComponents } from "../src/container-workbench/labs";
assertInventory();
assert.equal(catalog.length, 213);
assert.equal(counts.codeoss, 41);
assert.equal(referenceCount, 203);
assert.equal(authoredStateCount, 915);
assert.equal(benchmark.length, 54);
assert.equal(labNodes.size, 10);
assert.deepEqual(
  Object.keys(labComponents).sort(),
  [...labNodes.keys()].sort(),
);
const byGroup = Object.fromEntries(
  [...new Set(benchmark.map((r) => r.group))].map((g) => [
    g,
    benchmark.filter((r) => r.group === g).length,
  ]),
);
assert.deepEqual(byGroup, {
  Overview: 3,
  Architecture: 19,
  Sequences: 17,
  Labs: 11,
  "Code & references": 4,
});
for (const node of referenceNodes.values())
  for (const state of node.states) {
    const html = renderToStaticMarkup(
      <ColorThemeContext.Provider value="light">
        <ContainerSpecimen node={node} state={state.id} />
      </ColorThemeContext.Provider>,
    );
    assert.ok(
      html.includes('data-container="' + node.id + '"') &&
        html.includes('data-state="' + state.id + '"') &&
        html.length > 200,
      node.id + "/" + state.id,
    );
  }
for (const [id, Lab] of Object.entries(labComponents))
  assert.ok(renderToStaticMarkup(<Lab />).length > 250, id);
if (process.env.ATLAS_CATALOG_JSON)
  writeFileSync(
    process.env.ATLAS_CATALOG_JSON,
    JSON.stringify(
      catalog.map((e) => ({
        ...e,
        route: "../gui3-atlas-framework.html#container=" + e.id,
        authoredStateIds:
          referenceNodes.get(e.id)?.states.map((s) => s.id) ?? [],
      })),
      null,
      2,
    ) + "\n",
  );
console.log(
  JSON.stringify(
    {
      catalog: catalog.length,
      referenceContainers: referenceCount,
      authoredStatesRendered: authoredStateCount,
      liveLabs: labNodes.size,
      collections: counts,
      chipGw: byGroup,
      chipGwMapped: benchmark.length,
      referenceRevision: "efb59d5a5946c60aa657b82ed2d9f5fc12949515",
      referenceHtmlSha256:
        "73037255f897a5ac2cf05b5e8410d47e9107e2c028fcf139618edbb392557bfe",
    },
    null,
    2,
  ),
);
