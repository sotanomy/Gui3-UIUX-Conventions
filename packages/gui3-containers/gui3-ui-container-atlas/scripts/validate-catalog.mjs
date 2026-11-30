import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const errors = [];
const patterns = new Set([
  "activity",
  "sidebar",
  "toolbar",
  "tabs",
  "panel",
  "status",
  "menu",
  "quickpick",
  "editor",
  "chat",
  "composer",
  "thread",
  "tree",
  "canvas",
  "timeline",
  "layers",
  "dialog",
  "notification",
  "terminal",
  "table",
]);
const requiredContracts = [
  "placement",
  "sizing",
  "overflow",
  "keyboard",
  "accessibility",
  "implementation",
];
const requiredElementFields = [
  "id",
  "name",
  "role",
  "description",
  "placement",
  "geometry",
  "interaction",
  "keyboard",
  "accessibility",
];
const check = (condition, message) => {
  if (!condition) errors.push(message);
};
const string = (value) => typeof value === "string" && value.trim().length > 0;
const stableId = (value) =>
  string(value) && /^[a-z0-9][a-z0-9._-]*$/i.test(value);
const meaningful = (value) =>
  string(value) && !/^(todo|tbd|placeholder|lorem ipsum)$/i.test(value.trim());
const https = (value) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};
const temp = await fs.mkdtemp(path.join(os.tmpdir(), "ui-container-catalog-"));

try {
  const outfile = path.join(temp, "catalog.cjs");
  await build({
    stdin: {
      contents: `export * as catalog from "./src/catalog/index";
        export {atlasReferences, atlasCategories} from "./src/catalog/reference-atlas";
        export {workspaceApplications} from "./src/catalog/workspaces/applications";
        export {workspaceStudies} from "./src/pages/workspace-collection/studies";`,
      resolveDir: root,
    },
    outfile, bundle: true, platform: "node", format: "cjs",
    jsx: "automatic", loader: { ".css": "empty" }, logLevel: "silent",
  });
  const {catalog, workspaceApplications, workspaceStudies, atlasReferences, atlasCategories} = require(outfile);
  const workspaceIds = new Set(workspaceApplications.map((app) => app.id));
  const requiredFamilies = {
    "Design canvas": ["rive", "framer", "motiff", "penpot", "tldraw"],
    "Documents & boards": ["affine", "craft"],
    Telemetry: ["foxglove", "rerun"],
    "Editor & review": ["zed", "open-design"],
  };
  for (const [family, required] of Object.entries(requiredFamilies)) {
    for (const id of required)
      check(workspaceApplications.some((app) => app.id === id && app.family === family),
        `Workspace family ${family} is missing ${id}`);
  }
  const apps = catalog.applications ?? catalog.apps;
  const containers = catalog.containers ?? catalog.catalog;
  check(
    Array.isArray(apps),
    "index.ts must export applications (or apps) as an array",
  );
  check(
    Array.isArray(containers),
    "index.ts must export containers (or catalog) as an array",
  );
  if (!Array.isArray(apps) || !Array.isArray(containers))
    throw new Error(errors.join("\n"));
  check(
    ["codeoss", "slack", "chatgpt", "claude-code", "photocraft", "surfer", "vaporview",
      "photoshop", "illustrator", "premiere", "after-effects", "acrobat", "spectrum", "atlas-templates"]
      .every((id) => apps.some((app) => app.id === id)),
    "The reference collections must remain registered",
  );
  const css = await fs.readFile(
    path.join(root, "node_modules/@vscode/codicons/dist/codicon.css"),
    "utf8",
  );
  const iconNames = new Set(
    [...css.matchAll(/\.codicon-([a-z0-9-]+):before/g)].map(
      (match) => match[1],
    ),
  );
  const appIds = new Set();
  for (const app of apps) {
    check(stableId(app.id), `Application has invalid stable id: ${app.id}`);
    check(!appIds.has(app.id), `Duplicate application id: ${app.id}`);
    appIds.add(app.id);
    for (const field of ["name", "shortName", "icon", "color", "description"])
      check(meaningful(app[field]), `${app.id}: missing application ${field}`);
    check(https(app.source), `${app.id}: source must be a valid HTTPS URL`);
    check(iconNames.has(app.icon), `${app.id}: unknown Codicon ${app.icon}`);
  }
  for (const app of workspaceApplications) {
    check(appIds.has(app.id), `${app.id}: workspace application is absent from the main catalog`);
    check(meaningful(app.family), `${app.id}: workspace application needs a family`);
  }
  const ids = new Set();
  let stateCount = 0;
  let elementCount = 0;
  for (const node of containers) {
    check(stableId(node.id), `Container has invalid stable id: ${node.id}`);
    check(!ids.has(node.id), `Duplicate container id: ${node.id}`);
    ids.add(node.id);
    check(appIds.has(node.app), `${node.id}: missing application ${node.app}`);
    for (const field of ["title", "group", "description", "purpose"])
      check(meaningful(node[field]), `${node.id}: missing ${field}`);
    check(
      patterns.has(node.pattern),
      `${node.id}: unsupported renderer pattern ${node.pattern}`,
    );
    check(
      ["documented", "curated"].includes(node.evidence),
      `${node.id}: missing evidence classification`,
    );
    for (const field of requiredContracts)
      check(
        meaningful(node.contract?.[field]),
        `${node.id}: missing contract.${field}`,
      );
    check(
      Array.isArray(node.states) && node.states.length >= 2,
      `${node.id}: at least two visual states required`,
    );
    const stateIds = new Set();
    for (const state of node.states ?? []) {
      check(stableId(state.id), `${node.id}: invalid state id ${state.id}`);
      check(!stateIds.has(state.id), `${node.id}: duplicate state ${state.id}`);
      stateIds.add(state.id);
      check(
        meaningful(state.label) && meaningful(state.description),
        `${node.id}/${state.id}: state needs a label and description`,
      );
      for (const field of ["trigger", "acceptance"])
        if (state[field] !== undefined)
          check(
            meaningful(state[field]),
            `${node.id}/${state.id}: empty ${field}`,
          );
      stateCount++;
    }
    for (const state of node.states ?? [])
      if (state.next !== undefined)
        check(
          stateIds.has(state.next),
          `${node.id}/${state.id}: broken next state ${state.next}`,
        );
    check(
      Array.isArray(node.elements) && node.elements.length > 0,
      `${node.id}: inspectable elements required`,
    );
    const elementIds = new Set();
    for (const element of node.elements ?? []) {
      for (const field of requiredElementFields)
        check(
          meaningful(element[field]),
          `${node.id}/${element.id}: missing element ${field}`,
        );
      check(
        !elementIds.has(element.id),
        `${node.id}: duplicate element ${element.id}`,
      );
      elementIds.add(element.id);
      if (workspaceIds.has(node.app)) {
        check(stableId(element.id), `${node.id}: invalid workspace element ID ${element.id}`);
        if (element.stateIds !== undefined) {
          check(Array.isArray(element.stateIds) && element.stateIds.length > 0,
            `${node.id}/${element.id}: stateIds must be a nonempty list when specified`);
          if (Array.isArray(element.stateIds)) {
            check(new Set(element.stateIds).size === element.stateIds.length,
              `${node.id}/${element.id}: duplicate workspace element state IDs`);
            for (const stateId of element.stateIds)
              check(stateIds.has(stateId), `${node.id}/${element.id}: unknown element state ${stateId}`);
          }
        }
      }
      if (element.icon)
        check(
          iconNames.has(element.icon),
          `${node.id}/${element.id}: unknown Codicon ${element.icon}`,
        );
      elementCount++;
    }
    check(
      Array.isArray(node.sources) && node.sources.length > 0,
      `${node.id}: primary sources required`,
    );
    for (const source of node.sources ?? [])
      check(
        meaningful(source.title) && https(source.url),
        `${node.id}: invalid source ${source.url}`,
      );
    check(Array.isArray(node.tokens), `${node.id}: tokens must be an array`);
    for (const token of node.tokens ?? [])
      check(meaningful(token), `${node.id}: empty theme token`);
  }
  for (const node of containers)
    for (const related of node.related ?? []) {
      check(
        ids.has(related),
        `${node.id}: broken related container ${related}`,
      );
      check(
        related !== node.id,
        `${node.id}: related container refers to itself`,
      );
    }
  for (const app of apps)
    check(
      containers.some((node) => node.app === app.id),
      `${app.id}: application has no container pages`,
    );
  const workspaceById = new Map(containers
    .filter((node) => workspaceIds.has(node.app))
    .map((node) => [node.id, node]));
  const studyIds = new Set();
  check(Array.isArray(workspaceStudies) && workspaceStudies.length > 0,
    "At least one workspace comparison study must be available");
  for (const study of workspaceStudies ?? []) {
    check(stableId(study.id), `Invalid workspace study ID: ${study.id}`);
    check(!studyIds.has(study.id), `Duplicate workspace study ID: ${study.id}`);
    studyIds.add(study.id);
    for (const side of ["left", "right"]) {
      const selected = study[side];
      const node = workspaceById.get(selected?.nodeId);
      check(Boolean(node), `${study.id}/${side}: unknown workspace page ${selected?.nodeId}`);
      if (node) check(node.states.some((state) => state.id === selected.stateId),
        `${study.id}/${side}: unknown state ${selected.stateId} on ${node.id}`);
    }
  }
  const referenceIds = new Set();
  const sourceRows = new Set();
  for (const ref of atlasReferences) {
    check(stableId(ref.id) && !referenceIds.has(ref.id), `Invalid or duplicate reference ID: ${ref.id}`);
    referenceIds.add(ref.id);
    check(Number.isInteger(ref.sourceRow) && ref.sourceRow >= 2 && !sourceRows.has(ref.sourceRow),
      `${ref.id}: invalid or duplicate App Atlas row ${ref.sourceRow}`);
    sourceRows.add(ref.sourceRow);
    check(atlasCategories.includes(ref.category), `${ref.id}: unknown reference category`);
    for (const key of ["name", "observation", "pattern", "decision", "acceptance"])
      check(meaningful(ref[key]), `${ref.id}: missing reference ${key}`);
    check(https(ref.officialUrl) && https(ref.matrixUrl), `${ref.id}: missing reference URL`);
    if (ref.example) {
      const target = containers.find(node => node.id === ref.example.containerId);
      check(target?.app === ref.id && target.states.some(state => state.id === ref.example.stateId),
        `${ref.id}: the example must identify an existing state from the same product`);
    }
  }
  if (errors.length)
    throw new Error(
      `${errors.length} catalog validation error(s):\n${errors.map((message) => `- ${message}`).join("\n")}`,
    );
  console.log(
    `Catalog valid: ${apps.length} applications, ${containers.length} container pages, ${stateCount} states, ${elementCount} inspectable elements.`,
  );
  console.log(
    `Checked stable IDs, ownership links, evidence, source URLs, state contracts, renderer patterns, related links, installed Codicons, ${studyIds.size} workspace comparison studies and ${referenceIds.size} design references.`,
  );
  console.log(
    "This validates authored data; it does not verify live upstream product parity or browser behavior.",
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await fs.rm(temp, { recursive: true, force: true });
}
