import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "ui-atlas-deep-"));
const require = createRequire(import.meta.url);
const errors = [];
const check = (ok, message) => {
  if (!ok) errors.push(message);
};
const text = (value) => typeof value === "string" && value.trim().length > 0;
const tuple = (source) =>
  [
    source.repository?.toLowerCase(),
    source.revision ?? source.ref,
    source.path,
  ].join("|");
const inspected = new Map();
const reports = [
  "deep-codeoss-source.json",
  "deep-photocraft-source.json",
  "deep-waveform-source.json",
  "adobe-spectrum-files.json",
];

function register(source, wholeFile = false) {
  if (!source?.repository || !(source.revision ?? source.ref) || !source.path)
    return;
  const key = tuple(source);
  const record = inspected.get(key) ?? { ranges: [], maximumFileLine: 0 };
  if (wholeFile && Number.isInteger(source.lines))
    record.maximumFileLine = Math.max(record.maximumFileLine, source.lines);
  if (Number.isInteger(source.startLine) && Number.isInteger(source.endLine))
    record.ranges.push([source.startLine, source.endLine]);
  inspected.set(key, record);
}

function rangeWasRead(anchor) {
  const record = inspected.get(tuple(anchor));
  if (!record) return false;
  if (record.maximumFileLine >= anchor.endLine) return true;
  // A source ID may be renamed or a range narrowed without losing provenance.
  // Adjacent/overlapping inspected ranges can cover a combined reference.
  let cursor = anchor.startLine;
  for (const [start, end] of [...record.ranges].sort((a, b) => a[0] - b[0])) {
    if (end < cursor) continue;
    if (start > cursor) return false;
    cursor = Math.max(cursor, end + 1);
    if (cursor > anchor.endLine) return true;
  }
  return false;
}

function urlMatchesAnchor(anchor) {
  try {
    const url = new URL(anchor.url);
    if (
      url.protocol !== "https:" ||
      !["github.com", "gitlab.com"].includes(url.hostname)
    )
      return false;
    const route = decodeURIComponent(url.pathname);
    const repositoryPrefix = `/${anchor.repository}/`;
    if (!route.toLowerCase().startsWith(repositoryPrefix.toLowerCase()))
      return false;
    const expectedTail =
      url.hostname === "gitlab.com"
        ? `-/blob/${anchor.revision}/${anchor.path}`
        : `blob/${anchor.revision}/${anchor.path}`;
    // Repository names are case-insensitive; source paths and branch refs are not.
    if (route.slice(repositoryPrefix.length) !== expectedTail) return false;
    const match = url.hash.match(/^#L(\d+)(?:-L?(\d+))?$/);
    return (
      !!match &&
      Number(match[1]) === anchor.startLine &&
      Number(match[2] ?? match[1]) === anchor.endLine
    );
  } catch {
    return false;
  }
}

function uniqueIds(values, label) {
  const ids = new Set();
  for (const value of values) {
    check(text(value.id), `${label}: item needs a stable id`);
    check(!ids.has(value.id), `${label}: duplicate id ${value.id}`);
    ids.add(value.id);
  }
  return ids;
}

function checkCycles(items, parentKey, label) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const complete = new Set();
  for (const item of items) {
    const seen = new Set();
    let current = item;
    while (current && !complete.has(current.id)) {
      if (seen.has(current.id)) {
        errors.push(`${label}: parent cycle at ${current.id}`);
        break;
      }
      seen.add(current.id);
      const parent = current[parentKey];
      if (parent)
        check(
          byId.has(parent),
          `${label}/${current.id}: unknown ${parentKey} ${parent}`,
        );
      current = parent ? byId.get(parent) : undefined;
    }
    for (const id of seen) complete.add(id);
  }
}

function references(ids, allowed, label, mandatory = false) {
  check(Array.isArray(ids), `${label}: references must be an array`);
  if (!Array.isArray(ids)) return;
  if (mandatory)
    check(
      ids.length > 0,
      `${label}: source evidence needs at least one anchor`,
    );
  check(new Set(ids).size === ids.length, `${label}: duplicate reference`);
  for (const id of ids)
    check(allowed.has(id), `${label}: unresolved reference ${id}`);
}

try {
  for (const name of reports) {
    const report = JSON.parse(
      await fs.readFile(path.join(root, "research", name), "utf8"),
    );
    for (const source of report.sourceFiles ?? []) register(source, true);
    for (const source of report.sourceAnchors ?? report.sources ?? [])
      register(source);
  }
  await build({
    stdin: {
      contents: "export {containers} from './src/catalog/index';",
      resolveDir: root,
      loader: "ts",
      sourcefile: "deep-validation.ts",
    },
    outfile: path.join(temporary, "catalog.cjs"),
    bundle: true,
    platform: "node",
    format: "cjs",
    jsx: "automatic",
    loader: { ".css": "empty" },
    logLevel: "silent",
  });
  const { containers } = require(path.join(temporary, "catalog.cjs"));
  check(Array.isArray(containers), "Catalog must export containers");
  if (!Array.isArray(containers)) throw new Error(errors.join("\n"));
  uniqueIds(containers, "catalog");
  checkCycles(containers, "parentId", "containers");
  const deep = containers.filter((node) => node.details);
  check(deep.length > 0, "No detailed source profiles found");
  const evidenceKinds = new Set([
    "source",
    "documentation",
    "inference",
    "specimen",
  ]);
  const statuses = new Set(["source-traced", "documentation-only", "curated"]);
  const surfaceKinds = new Set([
    "hover",
    "context-menu",
    "submenu",
    "popover",
    "modal",
    "input-dialog",
    "quickpick",
    "menu-item",
    "dialog-part",
    "action-menu",
    "action-bar",
  ]);
  const fields = [
    "reviewedAt",
    "owner",
    "activation",
    "anchor",
    "positioning",
    "collision",
    "dismissal",
    "focus",
    "restoration",
    "pointerTravel",
    "layering",
    "scroll",
    "timing",
  ];
  const uniqueAnchors = new Set();
  const repositories = new Set();
  let factCount = 0,
    sourceFactCount = 0,
    transitionCount = 0,
    elementCount = 0,
    sourceProfileCount = 0;
  for (const node of deep) {
    const prefix = node.id;
    const details = node.details;
    check(
      statuses.has(details.sourceStatus),
      `${prefix}: unknown source status ${details.sourceStatus}`,
    );
    check(
      surfaceKinds.has(details.kind),
      `${prefix}: unknown surface kind ${details.kind}`,
    );
    for (const field of fields)
      check(text(details[field]), `${prefix}: missing details.${field}`);
    check(
      /^\d{4}-\d{2}-\d{2}$/.test(details.reviewedAt),
      `${prefix}: reviewedAt must be an ISO calendar date`,
    );
    check(
      Array.isArray(details.callChain) &&
        details.callChain.length > 0 &&
        details.callChain.every(text),
      `${prefix}: callChain needs named owners`,
    );
    check(
      Array.isArray(details.limitations) && details.limitations.every(text),
      `${prefix}: limitations must be text entries`,
    );
    const anchors = details.sourceAnchors ?? [];
    const sourceIds = uniqueIds(anchors, `${prefix}/sourceAnchors`);
    for (const anchor of anchors) {
      const label = `${prefix}/${anchor.id}`;
      for (const field of ["repository", "revision", "path", "symbol", "url"])
        check(text(anchor[field]), `${label}: missing ${field}`);
      check(
        ["commit", "branch"].includes(anchor.revisionKind),
        `${label}: unknown revisionKind`,
      );
      if (anchor.revisionKind === "commit")
        check(
          /^[a-f0-9]{40}$/i.test(anchor.revision),
          `${label}: commit revision must be a full 40-character SHA`,
        );
      check(
        Number.isInteger(anchor.startLine) &&
          anchor.startLine >= 1 &&
          Number.isInteger(anchor.endLine) &&
          anchor.endLine >= anchor.startLine,
        `${label}: invalid source line range`,
      );
      check(
        urlMatchesAnchor(anchor),
        `${label}: source URL must identify the same repository, revision, path and line range`,
      );
      check(
        rangeWasRead(anchor),
        `${label}: anchor is outside the source files/ranges recorded by the actual-source researchers`,
      );
      uniqueAnchors.add(
        `${tuple(anchor)}|${anchor.startLine}|${anchor.endLine}`,
      );
      repositories.add(anchor.repository);
    }
    const facts = details.facts ?? [];
    uniqueIds(facts, `${prefix}/facts`);
    if (details.sourceStatus === "source-traced") {
      sourceProfileCount++;
      check(
        anchors.some((a) => a.revisionKind === "commit"),
        `${prefix}: source-traced profile needs an immutable commit anchor`,
      );
      check(
        facts.some((fact) => fact.evidence === "source"),
        `${prefix}: source-traced profile needs an actual-source fact`,
      );
    }
    for (const fact of facts) {
      factCount++;
      check(text(fact.claim), `${prefix}/${fact.id}: empty fact claim`);
      check(
        evidenceKinds.has(fact.evidence),
        `${prefix}/${fact.id}: unknown fact evidence ${fact.evidence}`,
      );
      references(
        fact.sourceIds,
        sourceIds,
        `${prefix}/${fact.id}`,
        fact.evidence === "source",
      );
      if (fact.evidence === "source") sourceFactCount++;
    }
    const stateIds = uniqueIds(node.states, `${prefix}/states`);
    check(
      Array.isArray(details.transitions),
      `${prefix}: transitions must be an array`,
    );
    for (const [index, transition] of (details.transitions ?? []).entries()) {
      transitionCount++;
      const label = `${prefix}/transition-${index + 1}`;
      check(
        stateIds.has(transition.from) && stateIds.has(transition.to),
        `${label}: from/to must name local visual states`,
      );
      check(
        text(transition.event) && text(transition.effect),
        `${label}: transition needs event and visible effect`,
      );
      check(
        evidenceKinds.has(transition.evidence),
        `${label}: unknown transition evidence`,
      );
      references(
        transition.sourceIds,
        sourceIds,
        label,
        transition.evidence === "source",
      );
    }
    const elementIds = uniqueIds(node.elements, `${prefix}/elements`);
    checkCycles(node.elements, "parentElementId", `${prefix}/elements`);
    for (const element of node.elements) {
      elementCount++;
      const label = `${prefix}/${element.id}`;
      if (element.parentElementId)
        check(
          elementIds.has(element.parentElementId),
          `${label}: missing element parent`,
        );
      if (element.sourceIds !== undefined)
        references(element.sourceIds, sourceIds, `${label}/sources`);
      if (element.stateIds !== undefined)
        references(element.stateIds, stateIds, `${label}/states`);
      if (element.ownerId)
        check(
          containers.some((item) => item.id === element.ownerId),
          `${label}: unknown container owner`,
        );
    }
  }
  if (errors.length)
    throw new Error(
      `${errors.length} deep-catalog integrity error(s):\n${errors.map((error) => `- ${error}`).join("\n")}`,
    );
  console.log(
    `Deep catalog valid: ${deep.length} interaction profiles (${sourceProfileCount} source-traced), ${elementCount} nested elements, ${transitionCount} state transitions.`,
  );
  console.log(
    `Evidence integrity: ${factCount} classified facts (${sourceFactCount} actual-source), ${uniqueAnchors.size} unique inspected anchors across ${repositories.size} repositories.`,
  );
  console.log(
    "Checked immutable revision/URL/range agreement, researcher provenance, fact/transition/element links, and container/element parent graphs. This verifies evidence integrity, not the truth of a paraphrase or native UI parity.",
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await fs.rm(temporary, { recursive: true, force: true });
}
