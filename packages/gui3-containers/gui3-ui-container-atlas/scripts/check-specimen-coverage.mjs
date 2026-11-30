import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const temporary = await fs.mkdtemp(
  path.join(os.tmpdir(), "ui-atlas-specimens-"),
);
const require = createRequire(import.meta.url);
const errors = [];
const statesWithClassStyles = new Set();
let result;

function compactHTML(html) {
  return html
    .replace(/\b(?:conv-|tx-)?state-[a-z0-9-]+\b/g, "STATE")
    .replace(/<div class="tx-fixture-status">[\s\S]*?<\/div>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function nestedButtons(html) {
  let depth = 0;
  let nested = false;
  for (const tag of html.matchAll(/<\/?button\b[^>]*>/gi)) {
    if (tag[0].startsWith("</")) depth = Math.max(0, depth - 1);
    else {
      if (depth > 0) nested = true;
      depth++;
    }
  }
  return nested;
}
try {
  const css = (
    await Promise.all(
      [
        "specimens.css",
        "conversation-specimen.css",
        "transient-specimens.css",
      ].map((file) => fs.readFile(path.join(root, "src/styles", file), "utf8")),
    )
  ).join("\n");
  for (const match of css.matchAll(/\.(?:tx-)?state-([a-z0-9-]+)/g))
    statesWithClassStyles.add(match[1]);
  await build({
    stdin: {
      contents: `
        import React from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import { containers } from "./src/catalog/index";
        import { isAdobeApp } from "./src/catalog/adobe/applications";
        import { isWorkspaceApp } from "./src/catalog/workspaces/applications";
        import { ContainerSpecimen } from "./src/components/specimens/ContainerSpecimen";
        import { workspaceRenderer } from "./src/components/specimens/workspaces";
        function render(node, state, compact = false) {
          return renderToStaticMarkup(React.createElement(ContainerSpecimen, {node, state, compact, inspect: true}));
        }
        function auditWorkspaceBindings(node, state) {
          const Component = workspaceRenderer(node.app, node.id);
          if (!Component) throw new Error("Missing workspace renderer for " + node.app);
          function bind(index, contextNodeId, contextElementIndex) {
            const owner = contextNodeId ? containers.find(candidate => candidate.id === contextNodeId) : node;
            const actual = contextElementIndex ?? index;
            if (!Number.isInteger(actual) || !owner?.elements[actual])
              throw new Error("Invalid element index " + actual + " for " + (contextNodeId ?? node.id));
            return {};
          }
          renderToStaticMarkup(React.createElement(Component, {node, state, bind}));
        }
        module.exports = {containers, isAdobeApp, isWorkspaceApp, render, auditWorkspaceBindings};
      `,
      resolveDir: root,
      loader: "tsx",
      sourcefile: "specimen-coverage.tsx",
    },
    outfile: path.join(temporary, "render.cjs"),
    bundle: true,
    platform: "node",
    format: "cjs",
    jsx: "automatic",
    loader: { ".css": "empty" },
    logLevel: "silent",
  });
  const { containers, isAdobeApp, isWorkspaceApp, render, auditWorkspaceBindings } = require(path.join(temporary, "render.cjs"));
  let renders = 0,
    compactRenders = 0,
    minimumInspectTargets = Infinity,
    maximumInspectTargets = 0;
  const failures = [],
    duplicateCandidates = [],
    classStylePairs = [],
    missingTargets = [],
    nestedButtonCases = [];
  for (const node of containers) {
    const groups = new Map();
    const collection = isWorkspaceApp(node.app) ? "workspace" : isAdobeApp(node.app) ? "Adobe" : node.app === "atlas-templates" ? "template" : undefined;
    const declaredParts = new Map(node.elements.map((part) => [part.id, part]));
    const visibleElements = new Set();
    for (const state of node.states) {
      const key = `${node.id}/${state.id}`;
      try {
        const full = render(node, state.id);
        const compact = render(node, state.id, true);
        renders++;
        compactRenders++;
        if (full.length < 150)
          failures.push(
            `${key}: unexpectedly short full specimen (${full.length} chars)`,
          );
        const targets = Array.from(full.matchAll(/data-inspect="([^"]+)"/g), (match) => match[1]);
        const targetCount = targets.length;
        if (collection) {
          const visible = new Set(targets);
          for (const id of visible) {
            if (!declaredParts.has(id))
              failures.push(`${key}: unknown ${collection} inspection target ${id}`);
            visibleElements.add(id);
          }
          if (collection === "workspace" || collection === "template") {
            if (collection === "workspace") auditWorkspaceBindings(node, state.id);
            for (const part of declaredParts.values()) {
              if (part.stateIds && part.stateIds.includes(state.id) !== visible.has(part.id))
                failures.push(`${key}/${part.id}: rendered visibility disagrees with declared state IDs`);
            }
          }
        }
        minimumInspectTargets = Math.min(minimumInspectTargets, targetCount);
        maximumInspectTargets = Math.max(maximumInspectTargets, targetCount);
        if (!targetCount) missingTargets.push(key);
        if (/data-inspect=/.test(compact))
          failures.push(`${key}: compact preview exposes inspection targets`);
        if (!/<div[^>]+inert=""/.test(compact))
          failures.push(`${key}: compact preview is missing its inert root`);
        if (nestedButtons(full)) nestedButtonCases.push(key);
        const signature = compactHTML(full);
        const same = groups.get(signature) ?? [];
        same.push(state.id);
        groups.set(signature, same);
      } catch (error) {
        failures.push(
          `${key}: ${error instanceof Error ? error.message : error}`,
        );
      }
    }
    if (collection) {
      for (const part of node.elements) {
        if (!visibleElements.has(part.id))
          failures.push(`${node.id}/${part.id}: declared ${collection} element never appears in a specimen`);
      }
      for (const matching of groups.values())
        if (matching.length > 1)
          failures.push(`${node.id}: ${collection} states produce identical normalized markup: ${matching.join(", ")}`);
    }
    for (const sameStates of groups.values())
      if (sameStates.length > 1) {
        const hasCSS = sameStates.filter((state) =>
          statesWithClassStyles.has(state),
        );
        const unstyled = sameStates.filter(
          (state) => !statesWithClassStyles.has(state),
        );
        if (hasCSS.length)
          classStylePairs.push({
            container: node.id,
            states: sameStates,
            classStyledStates: hasCSS,
          });
        if (unstyled.length > 1)
          duplicateCandidates.push({ container: node.id, states: unstyled });
      }
  }
  errors.push(...failures);
  if (missingTargets.length)
    errors.push(
      `${missingTargets.length} full specimens have no inspectable targets`,
    );
  if (nestedButtonCases.length)
    errors.push(`${nestedButtonCases.length} specimens contain nested buttons`);
  result = {
    generatedAt: new Date().toISOString(),
    containers: containers.length,
    states: containers.reduce((n, node) => n + node.states.length, 0),
    renders,
    compactRenders,
    minimumInspectTargets,
    maximumInspectTargets,
    failures,
    missingTargets,
    nestedButtonCases,
    duplicateCandidates,
    classStylePairs,
  };
  if (process.argv.includes("--summary")) {
    console.log(
      `Specimen checks ${errors.length ? "failed" : "passed"}: ${result.containers} containers, ${result.states} states, ${result.renders} full + ${result.compactRenders} compact renders.`,
    );
    console.log(
      `Render/compact failures: ${result.failures.length}; missing full inspection targets: ${result.missingTargets.length}; nested buttons: ${result.nestedButtonCases.length}.${result.failures.length ? " See the full JSON report." : " Compact previews are inert with no inspection targets."}`,
    );
    console.log(
      `Inspection targets per full specimen: ${result.minimumInspectTargets}–${result.maximumInspectTargets}. Advisory state comparisons: ${result.duplicateCandidates.length} same-markup candidate groups, ${result.classStylePairs.length} groups with state-specific CSS.`,
    );
    console.log(
      "Server-render verification only; browser visuals and state semantics require separate review. Run without --summary for the full JSON report.",
    );
  } else console.log(JSON.stringify(result, null, 2));
  if (errors.length) process.exitCode = 1;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await fs.rm(temporary, { recursive: true, force: true });
}
