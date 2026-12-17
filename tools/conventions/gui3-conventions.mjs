#!/usr/bin/env node
// Query, ask about, check and copy the GUI3 UIUX conventions from the committed sources.
//
//   node tools/conventions/gui3-conventions.mjs find "toolbar height"      ranked rules, sections, tokens, atlases
//   node tools/conventions/gui3-conventions.mjs rule command-emphasis       one rule, law, token or atlas in full
//   node tools/conventions/gui3-conventions.mjs ask "How tall is a table row in a dense page?"
//   node tools/conventions/gui3-conventions.mjs suggest page.html           findings with the fix and the rule
//   node tools/conventions/gui3-conventions.mjs suggest --describe "register table with an inspector"
//   node tools/conventions/gui3-conventions.mjs example table --out page.html
//   node tools/conventions/gui3-conventions.mjs tokens density
//   node tools/conventions/gui3-conventions.mjs glean --check               Glean agent folder is current
//
// No dependencies and no network. Every answer names the file and line it came from, so a model can cite it.
// The skill that tells an agent when to run each command is .claude/skills/gui3-conventions/SKILL.md.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { idZeroFalsy } from "../../packages/gui3-design-governance/src/rules.js";
import { RADIUS_RAMP, SPACING_RAMP } from "./aesthetics.mjs";
import { NOT_CHECKABLE, SOURCE_SEVERITY, VISUAL_RUBRIC } from "./review-rules.mjs";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const readJson = (p) => JSON.parse(read(p));
const CLI = "node tools/conventions/gui3-conventions.mjs";
const REVIEW_CLI = "node tools/conventions/ui-review.mjs";
const REPO_URL = "https://github.com/sotanomy/Gui3-UIUX-Conventions";
const PAGES_URL = "https://sotanomy.github.io/Gui3-UIUX-Conventions";

const STANDARDS_DOCS = "packages/gui3-standards/docs";
const CHECKLIST = "packages/gui3-standards/contracts/pro-desktop-checklist.json";
const CONSTITUTION = ".agent/CONSTITUTION.md";
const ATLAS_CATALOG = "atlases/catalog.json";
const CONTAINERS = "catalogs/uiux-containers/containers-index.json";
const TOKENS_PKG = "packages/gui3-tokens";
const ICON_ATLAS = "packages/gui3-icons/src/catalog/iconify-atlas.json";
// pro-desktop-checklist.md is written from the JSON contract, which is indexed item by item instead.
const EXTRA_DOCS = ["docs/atlas-development.md", `${TOKENS_PKG}/README.md`];

// ---------------------------------------------------------------------------------------------- tokens

/** Builds the gitignored @gui3/tokens outputs when they are missing, then returns the registry and CSS. */
export function loadTokens() {
  const registryPath = join(ROOT, TOKENS_PKG, "registry/tokens.registry.json");
  const cssPath = join(ROOT, TOKENS_PKG, "dist/tokens.css");
  if (!existsSync(registryPath) || !existsSync(cssPath)) {
    execFileSync(process.execPath, [join(ROOT, TOKENS_PKG, "scripts/build.mjs")], { stdio: "ignore" });
  }
  const registry = JSON.parse(readFileSync(registryPath, "utf8"));
  const version = readJson(`${TOKENS_PKG}/package.json`).version;
  return { registry, css: readFileSync(cssPath, "utf8"), version, names: new Set(registry.tokens.map((t) => t.name)) };
}

const tokenValues = (t) => {
  const modes = Object.entries(t.modes ?? {}).map(([m, v]) => `${m} ${v}`).join(", ");
  return modes ? `${t.fallback} (${modes})` : `${t.fallback}`;
};

// ---------------------------------------------------------------------------------------------- index

const slug = (h) => h.trim().toLowerCase().replace(/[`*_]/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s/g, "-");

function markdownSections(path) {
  const lines = read(path).split("\n");
  const docTitle = (lines.find((l) => l.startsWith("# ")) ?? path).replace(/^#\s+/, "");
  const sections = [];
  let current = { heading: docTitle, line: 1, body: [] };
  let fenced = false;
  lines.forEach((line, i) => {
    if (/^```/.test(line)) fenced = !fenced;
    const m = !fenced && /^(#{1,3})\s+(.*)$/.exec(line);
    if (m) {
      sections.push(current);
      current = { heading: m[2], line: i + 1, body: [] };
    } else current.body.push(line);
  });
  sections.push(current);
  return sections
    .filter((s) => s.body.join("").trim())
    .map((s) => ({
      kind: "doc",
      id: s.line === 1 ? path : `${path}#${slug(s.heading)}`,
      title: s.line === 1 ? docTitle : `${docTitle} › ${s.heading}`,
      path,
      line: s.line,
      text: s.body.join("\n").trim(),
    }));
}

function lineOf(path, needle) {
  const i = read(path).split("\n").findIndex((l) => l.includes(needle));
  return i < 0 ? 1 : i + 1;
}

let cachedIndex;
/** Every rule, section, law, token, atlas and container as one searchable list. */
export function buildIndex() {
  if (cachedIndex) return cachedIndex;
  const docs = [
    ...readdirSync(join(ROOT, STANDARDS_DOCS)).filter((f) => f.endsWith(".md") && f !== "pro-desktop-checklist.md").sort().map((f) => `${STANDARDS_DOCS}/${f}`),
    ...EXTRA_DOCS,
  ];
  const entries = docs.flatMap(markdownSections);

  for (const group of readJson(CHECKLIST).groups) {
    for (const item of group.items) {
      const parts = [["Avoid", item.avoid], ["Prefer", item.prefer], ["Verify", item.verify], ["Exception", item.exception]];
      entries.push({
        kind: "checklist",
        id: item.id,
        title: `${group.title} › ${item.title}`,
        path: CHECKLIST,
        line: lineOf(CHECKLIST, `"id": "${item.id}"`),
        anchor: `${STANDARDS_DOCS}/pro-desktop-checklist.md#${item.id}`,
        text: parts.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n"),
        prefer: item.prefer,
      });
    }
  }

  const lawLines = read(CONSTITUTION).split("\n");
  lawLines.forEach((line, i) => {
    const m = /^## (GUI3-LAW-\d{3}) · (.*)$/.exec(line);
    if (!m) return;
    const end = lawLines.findIndex((l, j) => j > i && l.startsWith("## "));
    entries.push({ kind: "law", id: m[1], title: `${m[1]} · ${m[2]}`, path: CONSTITUTION, line: i + 1, text: lawLines.slice(i + 1, end < 0 ? undefined : end).join("\n").trim() });
  });

  const { registry } = loadTokens();
  const tokenFile = `${TOKENS_PKG}/tokens/geometry.dtcg.json`;
  for (const t of registry.tokens) {
    const file = t.group === "palette" ? `${TOKENS_PKG}/tokens/palette.dtcg.json` : tokenFile;
    entries.push({
      kind: "token",
      id: t.css,
      title: `${t.css} (${t.group})`,
      path: file,
      line: lineOf(file, `"${t.name}"`),
      text: `${t.description} Value: ${tokenValues(t)}. Use var(${t.css}).`,
    });
  }

  for (const a of readJson(ATLAS_CATALOG).atlases) {
    const url = a.slug ? `${PAGES_URL}/atlases/${a.slug}/` : `${PAGES_URL}/`;
    entries.push({
      kind: "atlas",
      id: a.id,
      aliases: [a.number, a.slug, a.dir].filter(Boolean),
      title: a.title,
      path: ATLAS_CATALOG,
      line: lineOf(ATLAS_CATALOG, `"id": "${a.id}"`),
      text: `${a.summary}. Package ${a.package} ${a.version}. Source atlases/apps/${a.dir}. Built page atlases/dist/${a.file === "index.html" ? "index.html" : a.file}. Live ${url}`,
    });
  }

  const containers = readJson(CONTAINERS);
  for (const s of containers.shells) {
    entries.push({ kind: "container", id: s.id, title: `${s.name} (N07 shell)`, path: CONTAINERS, line: lineOf(CONTAINERS, `"id": "${s.id}"`), text: `${s.kind} in ${s.package}, status ${s.status}. Patterns: ${s.patterns.join(", ")}.` });
  }
  for (const c of containers.containers) {
    entries.push({ kind: "container", id: c.id, title: `${c.name} (${c.id})`, path: CONTAINERS, line: lineOf(CONTAINERS, `"id": "${c.id}"`), text: `${c.kind}, tier ${c.tier}, domain ${c.domain}, inside ${c.inside}, status ${c.status}.` });
  }

  cachedIndex = entries;
  return entries;
}

// ---------------------------------------------------------------------------------------------- search

const STOP = new Set("a an and are as at be by can do does for from how i in is it its of on or should that the this to what when where which with you your".split(" "));
const stem = (w) => (w.length > 4 && w.endsWith("ies") ? `${w.slice(0, -3)}y` : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
export const terms = (text) =>
  (String(text).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !STOP.has(w)).map(stem);

let bm25;
function scorer(entries) {
  if (bm25?.entries === entries) return bm25;
  const docs = entries.map((e) => {
    const tf = new Map();
    for (const w of terms(`${e.title} ${e.id} ${(e.aliases ?? []).join(" ")}`)) tf.set(w, (tf.get(w) ?? 0) + 3);
    for (const w of terms(e.text)) tf.set(w, (tf.get(w) ?? 0) + 1);
    let len = 0;
    for (const v of tf.values()) len += v;
    return { tf, len };
  });
  const df = new Map();
  for (const d of docs) for (const w of d.tf.keys()) df.set(w, (df.get(w) ?? 0) + 1);
  const avg = docs.reduce((s, d) => s + d.len, 0) / docs.length;
  bm25 = { entries, docs, df, avg };
  return bm25;
}

/** Ranks the index for a query. Exact ids win; containers only rank when asked for. */
export function search(query, { limit = 8, kinds } = {}) {
  const entries = buildIndex();
  const { docs, df, avg } = scorer(entries);
  const q = terms(query);
  const exact = query.trim().toLowerCase();
  const wanted = kinds ?? ["doc", "checklist", "law", "token", "atlas"];
  const N = docs.length;
  return entries
    .map((e, i) => {
      if (!wanted.includes(e.kind)) return null;
      let s = 0;
      for (const w of new Set(q)) {
        const f = docs[i].tf.get(w);
        if (!f) continue;
        const idf = Math.log(1 + (N - df.get(w) + 0.5) / (df.get(w) + 0.5));
        s += (idf * f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (docs[i].len / avg)));
      }
      if ([e.id, ...(e.aliases ?? [])].some((x) => String(x).toLowerCase() === exact)) s += 100;
      return s > 0 ? { ...e, score: s } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Cuts long text at the last sentence or line end before max characters. */
function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf("\n"), cut.lastIndexOf(". "));
  return `${cut.slice(0, end > max / 2 ? end + 1 : max).trimEnd()} …`;
}

function snippet(text, query, max = 220) {
  const q = new Set(terms(query));
  const sentences = text.split("\n").flatMap((l) => l.replace(/\s*\|\s*/g, " | ").replace(/^[\s|-]+|[\s|]+$/g, "").split(/(?<=[.!?])\s+/)).filter((l) => l && !/^[-:| ]+$/.test(l));
  let best = sentences[0] ?? "";
  let bestScore = -1;
  for (const s of sentences) {
    const score = terms(s).filter((w) => q.has(w)).length;
    if (score > bestScore) [best, bestScore] = [s, score];
  }
  return best.length > max ? `${best.slice(0, max - 1)}…` : best;
}

/** rule/law/token/atlas/section lookup by id, with the forms people type. */
export function lookup(id) {
  const raw = id.trim();
  const wanted = [raw, raw.toLowerCase()];
  const law = /^(?:gui3-)?law-?0*(\d{1,3})$/i.exec(raw);
  if (law) wanted.push(`GUI3-LAW-${law[1].padStart(3, "0")}`);
  if (/^[a-z][a-z0-9-]*$/.test(raw)) wanted.push(`--gui3-${raw}`);
  if (/^--gui3-/.test(raw)) wanted.push(raw);
  const all = buildIndex();
  return (
    all.find((e) => wanted.includes(e.id)) ??
    all.find((e) => (e.aliases ?? []).some((a) => wanted.includes(String(a).toLowerCase()))) ??
    all.find((e) => e.kind === "doc" && e.id.endsWith(`#${slug(raw)}`)) ??
    null
  );
}

const cite = (e) => `${e.path}:${e.line}`;
const heading = (e) => (e.title.startsWith(e.id) ? e.title : e.kind === "doc" ? e.title : `${e.id} · ${e.title}`);

// ---------------------------------------------------------------------------------------------- suggest

// A width or height with no role at that size is a content size (a column, a chart), not a geometry role: skip it.
const SIZE_PROP = /^(min-?|max-?)?(height|width|inline-?size|block-?size|flex-?basis)$/i;
const CSS_PROPS_PX = /(?<![\w-])(height|min-height|max-height|block-size|min-block-size|width|min-width|inline-size|min-inline-size|padding[a-z-]*|margin[a-z-]*|gap|row-gap|column-gap|inset[a-z-]*|top|left|right|bottom|border-radius|line-height|flex-basis)\s*:\s*([^;"}]*)/gi;

/**
 * The checks behind `suggest`. Each names the rules it enforces; tests resolve every reference, so a renamed
 * checklist item or law breaks the build instead of the advice.
 */
export const LINT_RULES = [
  { id: "literal-font-size", refs: ["page-type-scale", "GUI3-LAW-004"], fix: "Use var(--gui3-font-size-small) (12 px) for labels, cells and toolbars, var(--gui3-font-size) (13 px) for paragraphs. Never below 12 px." },
  { id: "raw-color", refs: ["GUI3-LAW-004", "packages/gui3-standards/docs/appearance.md"], fix: "Use a palette role such as var(--gui3-editor-fg), var(--gui3-border), var(--gui3-focus-ring) or var(--gui3-error-fg)." },
  { id: "literal-size", refs: ["GUI3-LAW-004", "page-density"], fix: "Use the geometry role for what the size is for." },
  { id: "centred-column", refs: ["page-anatomy", "GUI3-LAW-001"], fix: "Let the data plane fill the editor and scroll inside itself; drop the max-width wrapper and auto margins." },
  { id: "full-width-button", refs: ["command-emphasis"], fix: "Size the button to its label (padding var(--gui3-space-3) each side) and group it in the page toolbar." },
  { id: "utility-css", refs: ["page-density", "page-type-scale"], fix: "Write page CSS with --gui3-* roles instead of utility spacing, radius, shadow and text-size classes." },
  { id: "card", refs: ["density-row-purpose", "page-label-column", "GUI3-LAW-001"], fix: "Show records as rows of a table or list at var(--gui3-table-row-height), and group settings as sections with one label column, not as cards with borders and padding." },
  { id: "page-heading", refs: ["page-anatomy"], fix: "The editor tab names the page. Start with the page toolbar; section titles are var(--gui3-font-size), semibold." },
  { id: "floating-action", refs: ["command-emphasis", "page-anatomy"], fix: "Put the command in the page toolbar or a menu; no fixed footer of buttons and no floating action button." },
  { id: "iframe", refs: ["GUI3-LAW-001"], fix: "Mount the content in the workbench editor; never nest a workbench in an iframe." },
  { id: "focus-removed", refs: ["access-focus"], fix: "Keep a visible ring: outline: var(--gui3-focus-width) solid var(--gui3-focus-ring) on :focus-visible." },
  { id: "id-truthiness", refs: ["GUI3-LAW-005"], fix: "0 is a real ID. Compare with === undefined or === null instead of !id, id ? … or id ||." },
  { id: "icon-button-name", refs: ["access-discovery", `${STANDARDS_DOCS}/inside-pages.md#controls`], fix: "Give the icon button an aria-label and a tooltip from the same string." },
  { id: "primary-buttons", refs: [`${STANDARDS_DOCS}/inside-pages.md#controls`, "command-emphasis"], fix: "Keep one primary (accent) button per page or dialog, for the commit action; the rest are plain buttons." },
  { id: "unknown-token", refs: ["GUI3-LAW-004"], fix: "Use a role that exists in @gui3/tokens; run `tokens` to list them." },
  { id: "missing-root", refs: ["page-density", `${TOKENS_PKG}/README.md#use-in-a-feature`], fix: "Put the page inside an element with class gui3-root so the --gui3-* roles resolve." },
  { id: "missing-density", refs: ["page-density"], fix: 'Set data-gui3-density="dense" on the .gui3-root of a desktop inside page.' },
];
const RULE = Object.fromEntries(LINT_RULES.map((r) => [r.id, r]));

function sizeHint(prop, px, cands, line) {
  const field = /height/i.test(prop) && /<(input|select|button|textarea)\b|<(Input|Select|Button)\b|\bbtn\b/.test(line);
  const lead = field ? "A field or button is var(--gui3-control-height): 24 px in Dense. " : "";
  return `${lead}${cands.length ? `Roles at ${px} px: ${cands.slice(0, 4).join(", ")}.` : ""}`.trim();
}

function tokensForPx(px, registry, prop = "", line = "") {
  const value = `${px}px`;
  const spacing = /padding|margin|gap|inset/i.test(prop);
  const field = /<(input|select|button|textarea)\b|<(Input|Select|Button)\b|\bbtn\b/.test(line);
  // Order by what the size is for: spacing roles for spacing, the control role for a field, icon roles last.
  const rank = (t) => (spacing ? (/space|inset|gap|padding/.test(t.name) ? 0 : 2) : field && /control-height/.test(t.name) ? 0 : /icon/.test(t.name) ? 2 : 1);
  return [...registry.tokens].sort((a, b) => rank(a) - rank(b))
    .filter((t) => t.type === "dimension" && (t.fallback === value || Object.values(t.modes ?? {}).includes(value)))
    // A gap is never a component size: offer only spacing roles for padding, margin, gap and inset.
    .filter((t) => !spacing || /space|inset|gap|padding/.test(t.name))
    .map((t) => {
      const modes = Object.entries(t.modes ?? {}).filter(([, v]) => v === value).map(([m]) => m);
      return t.fallback === value ? t.css : `${t.css} (${modes.join(", ")})`;
    });
}

/** Line-based checks of HTML, CSS, TSX or TS source. Returns findings with line, rule, message and fix. */
// Keeps the text of <script> blocks and blanks every other line, so line numbers stay true.
function maskToScripts(source) {
  let inside = false;
  return source.split("\n").map((line) => {
    let keep = "";
    let rest = line;
    while (rest.length) {
      if (!inside) {
        const open = rest.search(/<script\b[^>]*>/i);
        if (open < 0) break;
        rest = rest.slice(open).replace(/^<script\b[^>]*>/i, "");
        inside = true;
      } else {
        const close = rest.search(/<\/script>/i);
        if (close < 0) { keep += rest; break; }
        keep += rest.slice(0, close) + " ";
        rest = rest.slice(close + 9);
        inside = false;
      }
    }
    return keep;
  }).join("\n");
}

export function lint(source, { file = "input.html" } = {}) {
  const { registry, names } = loadTokens();
  const isCss = /\.css$/i.test(file);
  const isScriptFile = /\.(m?[jt]sx?)$/i.test(file);
  const isHtml = !isCss && !isScriptFile;
  const lines = source.split("\n");
  const findings = [];
  const add = (line, rule, message, extra) => findings.push({ line, rule, message, fix: extra ? `${RULE[rule].fix} ${extra}` : RULE[rule].fix });

  // Context per line: inside the inlined tokens sheet, a style block, a script, a dialog.
  let tokensSheet = false;
  let style = false;
  let script = false;
  let dialog = 0;
  const primaries = new Map(); // dialog index (0 = page) -> [lines]
  let dialogCount = 0;

  lines.forEach((text, i) => {
    const n = i + 1;
    if (/<style\b[^>]*data-gui3-tokens/i.test(text)) tokensSheet = true;
    if (tokensSheet) {
      if (/<\/style>/i.test(text)) tokensSheet = false;
      return;
    }
    if (/<style\b/i.test(text)) style = true;
    if (/<script\b/i.test(text)) script = true;
    if (/<dialog\b/i.test(text)) dialog = ++dialogCount;

    const cssParts = [];
    if (isCss || style) cssParts.push(text);
    else {
      for (const m of text.matchAll(/\sstyle\s*=\s*"([^"]*)"/gi)) cssParts.push(m[1]);
      if (isScriptFile || script) {
        // React style objects: fontSize: 14, height: '32px', color: '#fff'
        for (const m of text.matchAll(/\b(fontSize|height|minHeight|width|minWidth|padding\w*|margin\w*|gap|borderRadius|lineHeight)\s*:\s*['"`]?(\d+(?:\.\d+)?)(px)?(?=\s*['"`,}\n]|\s*$)/g)) {
          if (m[1] === "fontSize") add(n, "literal-font-size", `literal font size ${m[2]}${m[3] ?? ""}`, Number(m[2]) < 12 ? "This one is below 12 px." : "");
          else if (Number(m[2]) > 1) {
            const cands = tokensForPx(Number(m[2]), registry, m[1], text);
            if (!cands.length && SIZE_PROP.test(m[1])) continue;
            add(n, "literal-size", `literal ${m[1]} ${m[2]}${m[3] ?? ""}`, sizeHint(m[1], m[2], cands, text));
          }
        }
        if (/<button\b|<Button\b/.test(text) && /\b(width|inlineSize)\s*:\s*['"`]100%/.test(text)) add(n, "full-width-button", "full-width button");
        if (/\b(color|background|backgroundColor|border\w*|fill|stroke|outline\w*)\s*[:=]\s*[{'"`]?\s*['"`]?#[0-9a-fA-F]{3,8}\b/.test(text)) add(n, "raw-color", "hex color in a style");
      }
    }

    for (const css of cssParts) {
      const fs = /font-size\s*:\s*(\d+(?:\.\d+)?)(px|pt|rem|em)?/i.exec(css);
      if (fs) add(n, "literal-font-size", `literal font size ${fs[1]}${fs[2] ?? ""}`, Number(fs[1]) < 12 && (fs[2] ?? "px") === "px" ? "This one is below 12 px." : "");
      if (/(^|[\s:,(])#[0-9a-fA-F]{3,8}\b/.test(css) && !/url\(\s*['"]?#/.test(css)) add(n, "raw-color", "hex color");
      if (/\b(rgba?|hsla?)\(\s*\d/i.test(css)) add(n, "raw-color", "rgb() or hsl() color");
      for (const m of css.matchAll(CSS_PROPS_PX)) {
        const prop = m[1].toLowerCase();
        if (prop === "max-width" || prop === "max-inline-size") continue;
        for (const px of m[2].matchAll(/(?<![\w.-])(\d+(?:\.\d+)?)px\b/g)) {
          if (Number(px[1]) <= 1) continue;
          const cands = tokensForPx(Number(px[1]), registry, prop, text);
          if (!cands.length && SIZE_PROP.test(prop)) continue;
          add(n, "literal-size", `literal ${prop} ${px[1]}px`, sizeHint(prop, px[1], cands, text));
        }
      }
      if ((/max-(width|inline-size)\s*:\s*\d/i.test(css) && !/^\s*@(media|container)\b/.test(css)) || /margin(-inline)?\s*:\s*(0\s+)?auto\b/i.test(css)) add(n, "centred-column", "centred column with a maximum width");
      if (/position\s*:\s*fixed/i.test(css)) add(n, "floating-action", "fixed-position element (floating action or sticky footer)");
      if (/outline\s*:\s*(none|0)\b/i.test(css) && !/focus-visible/.test(css)) add(n, "focus-removed", "focus outline removed");
      if ((/(button|btn)/i.test(css) || (!isCss && !style && /<button\b|<Button\b|class(Name)?=["'{][^"'}]*\bbtn/.test(text))) && /(?:^|[;{\s])(width|inline-size)\s*:\s*100%/i.test(css)) add(n, "full-width-button", "full-width button");
      for (const v of css.matchAll(/var\(\s*--gui3-([a-z0-9-]+)/g)) {
        if (!names.has(v[1]) && !/^(wb|host|activity-labeled)-/.test(v[1])) add(n, "unknown-token", `--gui3-${v[1]} is not an @gui3/tokens role`);
      }
    }

    if (!isCss) {
      for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*["'{`]+([^"'}`]*)/g)) {
        const classes = m[1].split(/\s+/).filter(Boolean);
        const util = classes.filter((c) => /^(-?[mp][xytblr]?|gap|space-[xy])-\d+(\.\d+)?$|^(rounded|shadow)(-(none|sm|md|lg|xl|2xl|3xl|full))?$|^text-(xs|sm|base|lg|xl|[2-9]xl)$|^(w-full|mx-auto)$|^max-w-/.test(c));
        if (util.length) add(n, "utility-css", `utility classes ${util.join(" ")}`);
        const pixel = classes.filter((c) => /^[a-z-]+-\[\d+(\.\d+)?px\]$/.test(c));
        if (pixel.length) add(n, "literal-size", `pixel utility classes ${pixel.join(" ")}`);
        if (classes.some((c) => /^card(s)?$|(^|-)card$/.test(c))) add(n, "card", "card layout");
        if (classes.includes("w-full") && /<button\b/i.test(text)) add(n, "full-width-button", "full-width button");
        if (classes.some((c) => /(^|-)primary$/.test(c)) && /<button\b|<Button\b/.test(text)) {
          const k = dialog;
          primaries.set(k, [...(primaries.get(k) ?? []), n]);
        }
      }
      if (/<h1\b/i.test(text)) add(n, "page-heading", "page heading");
      if (/<iframe\b/i.test(text)) add(n, "iframe", "iframe");
      if (/<button\b(?![^>]*aria-label)[^>]*>\s*<(svg|i|span\s+class="[^"]*(icon|codicon))/i.test(text)) add(n, "icon-button-name", "icon-only button without an accessible name");
    }

    if (/<\/style>/i.test(text)) style = false;
    if (/<\/script>/i.test(text)) script = false;
    if (/<\/dialog>/i.test(text)) dialog = 0;
  });

  // GUI3-LAW-005 with the repository's own rule, so suggest and the law check agree. In HTML only <script> blocks count.
  const scriptText = isScriptFile ? source : isHtml ? maskToScripts(source) : "";
  if (scriptText) for (const f of idZeroFalsy("page.js", scriptText)) add(f.line, "id-truthiness", `an ID is tested for truthiness (${f.message.replace(/^.*?: /, "")})`);

  for (const [k, at] of primaries) {
    if (at.length > 1) add(at[1], "primary-buttons", `${at.length} primary buttons in ${k ? "one dialog" : "the page"} (lines ${at.join(", ")})`);
  }
  if (isHtml && /<(html|body|main|div|section)\b/i.test(source)) {
    if (!/\bgui3-root\b/.test(source)) add(1, "missing-root", "no .gui3-root element");
    else if (!/data-gui3-density\s*=/.test(source)) add(1, "missing-density", "no data-gui3-density on the root");
  }
  return findings.sort((a, b) => a.line - b.line);
}

// ---------------------------------------------------------------------------------------------- example

function iconSvg(name) {
  const atlas = readJson(ICON_ATLAS);
  const icon = atlas.icons[name] ?? atlas.icons[atlas.aliases?.[name]?.parent];
  if (!icon) throw new Error(`no @gui3/icons glyph named ${name}`);
  const d = [...icon.body.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(" ");
  return `<svg class="ex-icon" viewBox="0 0 ${atlas.width} ${atlas.height}" aria-hidden="true" focusable="false"><path fill="currentColor" d="${d}"/></svg>`;
}

const PAGE_CSS = `
html, body { height: 100%; margin: 0; }
.ex-page {
  display: flex; flex-direction: column; height: 100%; min-height: 0; overflow: hidden;
  font: var(--gui3-font-size) / var(--gui3-line-height) var(--gui3-font-ui);
  color: var(--gui3-editor-fg); background: var(--gui3-editor-bg);
}
.ex-page *, .ex-page *::before, .ex-page *::after { box-sizing: border-box; }
.ex-page :focus-visible { outline: var(--gui3-focus-width) solid var(--gui3-focus-ring); outline-offset: calc(-1 * var(--gui3-focus-width)); }
.ex-icon { width: var(--gui3-icon-size); height: var(--gui3-icon-size); flex: 0 0 auto; }
.ex-mono { font-family: var(--gui3-font-mono); font-variant-numeric: tabular-nums; }
.ex-muted { color: var(--gui3-muted-fg); }

/* Page toolbar: one line, icon actions first, then search and filter, More at the end. */
.ex-toolbar {
  display: flex; align-items: center; gap: var(--gui3-space-2); flex: 0 0 auto; min-width: 0; overflow: hidden;
  height: var(--gui3-toolbar-height); padding-inline: var(--gui3-space-4);
  border-block-end: var(--gui3-border-width) solid var(--gui3-border);
  font-size: var(--gui3-font-size-small);
}
.ex-sep { width: var(--gui3-border-width); height: var(--gui3-icon-size); margin-inline: var(--gui3-space-2); background: var(--gui3-border); flex: 0 0 auto; }
.ex-spacer { flex: 1 1 auto; }
.ex-ibtn {
  display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; padding: 0;
  width: var(--gui3-action-target-size); height: var(--gui3-action-target-size);
  border: var(--gui3-border-width) solid transparent; border-radius: var(--gui3-radius-control);
  background: transparent; color: var(--gui3-editor-fg); cursor: pointer;
}
.ex-ibtn:hover { background: var(--gui3-hover-bg); color: var(--gui3-hover-fg); }
.ex-ibtn[aria-pressed="true"], .ex-ibtn[aria-checked="true"] { border-color: var(--gui3-focus-ring); background: var(--gui3-selection-bg); }
.ex-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--gui3-space-3); flex: 0 0 auto;
  height: var(--gui3-control-height); padding-inline: var(--gui3-space-3);
  border: var(--gui3-border-width) solid var(--gui3-input-border); border-radius: var(--gui3-radius-control);
  background: var(--gui3-widget-bg); color: var(--gui3-widget-fg); font: inherit; white-space: nowrap; cursor: pointer;
}
.ex-btn:hover { background: var(--gui3-hover-bg); }
.ex-btn.ex-primary { border-color: transparent; background: var(--gui3-button-bg); color: var(--gui3-button-fg); }
.ex-btn.ex-primary:hover { background: var(--gui3-button-hover-bg); }
.ex-field, .ex-select {
  height: var(--gui3-control-height); min-width: 0; padding-inline: var(--gui3-space-3);
  border: var(--gui3-border-width) solid var(--gui3-input-border); border-radius: var(--gui3-radius-control);
  background: var(--gui3-input-bg); color: var(--gui3-input-fg); font: inherit;
}
.ex-toolbar .ex-field { flex: 0 1 calc(2 * var(--gui3-label-column-width)); }
.ex-number { inline-size: calc(var(--gui3-label-column-width) - var(--gui3-space-8) - var(--gui3-space-4)); text-align: end; font-family: var(--gui3-font-mono); font-variant-numeric: tabular-nums; }
.ex-chip {
  display: inline-flex; align-items: center; padding-inline: var(--gui3-space-2);
  border: var(--gui3-border-width) solid currentColor; border-radius: var(--gui3-radius-control);
  color: var(--gui3-warning-fg); font-size: var(--gui3-font-size-small); line-height: var(--gui3-line-height);
}

/* Data plane, splitter and inspector. */
.ex-body { display: flex; flex: 1 1 auto; min-height: 0; }
.ex-data { flex: 1 1 auto; min-width: 0; overflow: auto; }
.ex-splitter { flex: 0 0 var(--gui3-splitter-hit-size); cursor: col-resize; border-inline-start: var(--gui3-border-width) solid var(--gui3-border); }
.ex-inspector {
  flex: 0 0 var(--gui3-inspector-width); min-width: 0; overflow: auto;
  background: var(--gui3-sidebar-bg); color: var(--gui3-sidebar-fg); font-size: var(--gui3-font-size-small);
}

/* Table: one tab stop, arrow keys inside, sticky header, numbers in mono on the reading end. */
.ex-table { width: 100%; border-collapse: collapse; font-size: var(--gui3-font-size-small); }
.ex-table th {
  position: sticky; top: 0; z-index: var(--gui3-z-sticky); height: var(--gui3-table-header-height);
  padding-inline: var(--gui3-space-3); text-align: start; font-weight: 600; white-space: nowrap;
  background: var(--gui3-editor-bg); border-block-end: var(--gui3-border-width) solid var(--gui3-border);
}
.ex-table td { height: var(--gui3-table-row-height); padding-inline: var(--gui3-space-3); white-space: nowrap; }
.ex-table .ex-num { text-align: end; font-family: var(--gui3-font-mono); font-variant-numeric: tabular-nums; }
.ex-table tbody tr { cursor: default; }
.ex-table tbody tr:hover { background: var(--gui3-hover-bg); }
.ex-table tbody tr[aria-selected="true"] { background: var(--gui3-selection-bg); color: var(--gui3-selection-fg); }
.ex-table:not(:focus-within) tbody tr[aria-selected="true"] { background: var(--gui3-selection-inactive-bg); color: var(--gui3-selection-inactive-fg); }

/* Sections: chevron, semibold title, a rule above every section but the first, one label column. */
.ex-section + .ex-section { border-block-start: var(--gui3-border-width) solid var(--gui3-border); }
.ex-section > summary {
  display: flex; align-items: center; gap: var(--gui3-space-2); list-style: none; cursor: pointer;
  height: var(--gui3-control-height); padding-inline: var(--gui3-space-5); font-weight: 600;
}
.ex-section > summary::-webkit-details-marker { display: none; }
.ex-section > summary .ex-icon { transition: transform var(--gui3-motion-fast); }
.ex-section[open] > summary .ex-icon { transform: rotate(90deg); }
.ex-grid {
  display: grid; grid-template-columns: var(--gui3-label-column-width) minmax(0, 1fr); align-items: center;
  column-gap: var(--gui3-space-5); row-gap: var(--gui3-space-4);
  padding: 0 var(--gui3-space-5) var(--gui3-space-5); margin-block-start: var(--gui3-space-4);
}
.ex-grid > label, .ex-grid > .ex-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ex-grid .ex-field, .ex-grid .ex-select { width: 100%; }
.ex-pair { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gui3-space-5); min-width: 0; }
.ex-inline { display: flex; align-items: center; gap: var(--gui3-space-4); min-width: 0; }
.ex-inline input[type="range"] { flex: 1 1 auto; min-width: 0; accent-color: var(--gui3-focus-ring); }
.ex-segmented { display: inline-flex; gap: var(--gui3-space-2); }
.ex-fact { user-select: text; }

/* Readout line: counts and the current value, short text only. */
.ex-readout {
  display: flex; align-items: center; gap: var(--gui3-space-5); flex: 0 0 auto;
  height: var(--gui3-data-line-height); padding-inline: var(--gui3-space-4);
  border-block-start: var(--gui3-border-width) solid var(--gui3-border);
  font-size: var(--gui3-font-size-small); color: var(--gui3-muted-fg);
}

/* Dialog: moves by its title, form scheme labels, equal footer buttons. */
.ex-dialog {
  padding: 0; border: var(--gui3-border-width) solid var(--gui3-widget-border); border-radius: var(--gui3-radius-widget);
  background: var(--gui3-widget-bg); color: var(--gui3-widget-fg); box-shadow: var(--gui3-elevation-dialog);
  min-inline-size: calc(2 * var(--gui3-menu-min-width)); font-size: var(--gui3-font-size-small);
}
.ex-dialog-title { display: flex; align-items: center; height: var(--gui3-view-title-height); padding-inline: var(--gui3-space-6); font-weight: 600; cursor: move; }
.ex-dialog-body { padding: 0 var(--gui3-space-6); }
.ex-dialog .ex-grid { padding: 0; margin: 0; }
.ex-dialog .ex-grid > label { text-align: end; }
.ex-footer { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; justify-content: end; gap: var(--gui3-space-4); padding: var(--gui3-space-6); }
.ex-footer .ex-btn { min-inline-size: var(--gui3-dialog-button-min-width); }

/* The inspector collapses before the data plane gets too narrow: the 530 px pane breakpoint of GUI3-LAW-004
   (media queries cannot read custom properties). */
@media (max-width: 530px) { .ex-splitter, .ex-inspector { display: none; } }
`;

const REGISTERS = [
  [0, "CTRL", "0x0000", "RW", "0x00000001", "Enables the channel"],
  [1, "STATUS", "0x0004", "RO", "0x00000000", "Link and lock flags"],
  [2, "IRQ_MASK", "0x0008", "RW", "0x0000FFFF", "Masks interrupt sources"],
  [3, "IRQ_STAT", "0x000C", "W1C", "0x00000000", "Pending interrupts"],
  [4, "TX_CFG", "0x0010", "RW", "0x00000420", "Transmit lane setup"],
  [5, "RX_CFG", "0x0014", "RW", "0x00000420", "Receive lane setup"],
  [6, "EQ_CTLE", "0x0018", "RW", "0x00000007", "Equalizer boost"],
  [7, "PRBS_SEL", "0x001C", "RW", "0x00000002", "Pattern generator"],
  [8, "ERR_CNT", "0x0020", "RO", "0x00000000", "Bit error count"],
  [9, "VERSION", "0x00FC", "RO", "0x00010F00", "Block revision"],
];

// Shared by both pages; written without template expressions so it can sit inside a template literal.
const PAGE_SCRIPT = `
// ID 0 is a real register ID: compare with === undefined, never test an ID for truthiness (GUI3-LAW-005).
(function () {
  var table = document.querySelector(".ex-table");
  if (table === null) return;
  var rows = Array.prototype.slice.call(table.querySelectorAll("tbody tr"));
  var readout = document.getElementById("ex-selection");
  var active = 0;
  function show(row) {
    var id = Number(row.dataset.id);
    rows.forEach(function (r) { r.setAttribute("aria-selected", String(r === row)); r.tabIndex = r === row ? 0 : -1; });
    active = rows.indexOf(row);
    ["name", "address", "access", "reset", "note"].forEach(function (k) {
      var field = document.getElementById("ex-insp-" + k);
      if (field !== null) field.value = row.dataset[k];
    });
    document.getElementById("ex-insp-id").textContent = String(id);
    readout.textContent = "Register " + row.dataset.name + " (ID " + id + ")";
  }
  function move(to) {
    var next = rows[Math.max(0, Math.min(rows.length - 1, to))];
    if (next === undefined) return;
    show(next);
    next.focus();
  }
  table.addEventListener("click", function (e) {
    var row = e.target.closest("tbody tr");
    if (row !== null) { show(row); row.focus(); }
  });
  table.addEventListener("keydown", function (e) {
    var page = 8;
    var keys = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: rows.length - 1, PageDown: active + page, PageUp: active - page };
    if (e.key in keys) { e.preventDefault(); move(keys[e.key]); }
    if (e.key === "Enter" || e.key === "F2") { e.preventDefault(); document.getElementById("ex-insp-name").focus(); }
  });
  document.querySelector(".ex-inspector").addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); rows[active].focus(); }
  });
  show(rows[0]);
})();
(function () {
  // The splitter: drag it, or Tab to it and use the arrow keys (one --gui3-space-4 step, Shift for five).
  var splitter = document.querySelector(".ex-splitter");
  var inspector = document.getElementById("ex-inspector");
  if (splitter === null || inspector === null) return;
  var css = getComputedStyle(inspector);
  var step = parseFloat(css.getPropertyValue("--gui3-space-4"));
  var min = parseFloat(css.getPropertyValue("--gui3-sidebar-min-width"));
  function max() { return Math.max(min, splitter.parentElement.clientWidth / 2); }
  function size(w) {
    var v = Math.round(Math.max(min, Math.min(max(), w)));
    inspector.style.flexBasis = v + "px";
    splitter.setAttribute("aria-valuemin", String(Math.round(min)));
    splitter.setAttribute("aria-valuemax", String(Math.round(max())));
    splitter.setAttribute("aria-valuenow", String(v));
  }
  size(inspector.getBoundingClientRect().width);
  splitter.addEventListener("keydown", function (e) {
    var d = (e.shiftKey ? 5 : 1) * step;
    var now = Number(splitter.getAttribute("aria-valuenow"));
    if (e.key === "ArrowLeft") { e.preventDefault(); size(now + d); }
    if (e.key === "ArrowRight") { e.preventDefault(); size(now - d); }
  });
  splitter.addEventListener("pointerdown", function (e) {
    var startX = e.clientX;
    var startW = inspector.getBoundingClientRect().width;
    splitter.setPointerCapture(e.pointerId);
    function moveTo(ev) { size(startW + startX - ev.clientX); }
    function stop() { splitter.removeEventListener("pointermove", moveTo); splitter.removeEventListener("pointerup", stop); }
    splitter.addEventListener("pointermove", moveTo);
    splitter.addEventListener("pointerup", stop);
  });
})();
(function () {
  // A segmented control is one radio group: one tab stop, arrow keys pick.
  Array.prototype.slice.call(document.querySelectorAll(".ex-segmented")).forEach(function (group) {
    var items = Array.prototype.slice.call(group.querySelectorAll("[role=radio]"));
    function pick(item) {
      items.forEach(function (r) { r.setAttribute("aria-checked", String(r === item)); r.tabIndex = r === item ? 0 : -1; });
      item.focus();
    }
    group.addEventListener("click", function (e) { var item = e.target.closest("[role=radio]"); if (item !== null) pick(item); });
    group.addEventListener("keydown", function (e) {
      var at = items.indexOf(document.activeElement);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); pick(items[(at + 1) % items.length]); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); pick(items[(at + items.length - 1) % items.length]); }
    });
  });
})();
(function () {
  var opener = document.getElementById("ex-export");
  var dialog = document.getElementById("ex-export-dialog");
  if (opener === null || dialog === null) return;
  // The accepting button is first on Windows and last on macOS and Linux.
  var footer = dialog.querySelector(".ex-footer");
  if (/Win/.test(navigator.platform)) footer.insertBefore(footer.querySelector(".ex-primary"), footer.firstChild);
  opener.addEventListener("click", function () { dialog.showModal(); });
  dialog.addEventListener("close", function () { opener.focus(); });
})();
(function () {
  // Number fields take arithmetic ("+5", "*2"); arrow keys step, Shift steps by 10.
  Array.prototype.slice.call(document.querySelectorAll(".ex-number")).forEach(function (field) {
    var range = document.querySelector("[data-pair='" + field.id + "']");
    function set(v) { field.value = String(Math.round(v)); if (range !== null) range.value = field.value; }
    field.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 10 : 1;
      if (e.key === "ArrowUp") { e.preventDefault(); set(Number(field.value) + step); }
      if (e.key === "ArrowDown") { e.preventDefault(); set(Number(field.value) - step); }
    });
    field.addEventListener("change", function () {
      var m = /^\\s*([+*\\/-])\\s*(\\d+(?:\\.\\d+)?)\\s*$/.exec(field.value);
      var base = Number(field.defaultValue);
      if (m === null) { set(Number(field.value)); return; }
      var n = Number(m[2]);
      set(m[1] === "+" ? base + n : m[1] === "-" ? base - n : m[1] === "*" ? base * n : base / n);
    });
    if (range !== null) range.addEventListener("input", function () { field.value = range.value; });
  });
})();
`;

// Only the script blocks whose elements are on the page, so a copied page carries no dead code.
function pageScript(body) {
  const blocks = PAGE_SCRIPT.split(/\n(?=\(function \(\) \{)/);
  const hooks = [[".ex-table", 'class="ex-table'], [".ex-splitter", 'class="ex-splitter'], [".ex-segmented", 'class="ex-segmented'], ["ex-export", 'id="ex-export"'], [".ex-number", "ex-number"]];
  return blocks
    .filter((b) => {
      const hook = hooks.find(([sel]) => b.includes(sel));
      return !b.startsWith("(function") || hook === undefined || body.includes(hook[1]);
    })
    .join("\n");
}

const exampleRules = {
  table: ["page-density", "page-anatomy", "page-label-column", "page-type-scale", "page-states", "command-emphasis", "density-badges", "access-focus", "GUI3-LAW-004", "GUI3-LAW-005"],
  form: ["page-density", "page-anatomy", "page-label-column", "page-facts", "page-toggles", "input-precision", "layout-forms", "access-focus", "GUI3-LAW-004"],
};

function tablePage(i) {
  const rows = REGISTERS.map(([id, name, addr, access, reset, note]) =>
    `          <tr tabindex="-1" aria-selected="false" data-id="${id}" data-name="${name}" data-address="${addr}" data-access="${access}" data-reset="${reset}" data-note="${note}">` +
    `<td class="ex-mono">${name}</td><td class="ex-num">${addr}</td><td>${access}</td><td class="ex-num">${reset}</td>` +
    `<td>${id === 6 ? '<span class="ex-chip">Modified</span>' : ""}</td><td class="ex-muted">${note}</td></tr>`).join("\n");
  return `
    <div class="ex-toolbar" role="toolbar" aria-label="Registers">
      <button class="ex-ibtn" type="button" aria-label="Refresh registers" title="Refresh registers (F5)">${i("refresh")}</button>
      <button class="ex-ibtn" type="button" aria-label="Add register" title="Add register (Ctrl+N)">${i("add")}</button>
      <button class="ex-ibtn" type="button" aria-label="Show reset values" title="Show reset values" aria-pressed="true">${i("symbol-field")}</button>
      <span class="ex-sep" role="separator" aria-orientation="vertical"></span>
      <input class="ex-field" type="search" placeholder="Find register" aria-label="Find register">
      <button class="ex-ibtn" type="button" aria-label="Filter" title="Filter (Ctrl+Shift+F)">${i("filter")}</button>
      <span class="ex-spacer"></span>
      <button class="ex-btn" type="button" id="ex-export">Export…</button>
      <button class="ex-ibtn" type="button" aria-label="More actions" title="More actions" aria-haspopup="menu">${i("ellipsis")}</button>
    </div>
    <div class="ex-body">
      <div class="ex-data">
        <table class="ex-table" aria-label="Registers of SERDES channel 0">
          <thead><tr><th scope="col">Name</th><th scope="col" class="ex-num">Address</th><th scope="col">Access</th><th scope="col" class="ex-num">Reset</th><th scope="col">State</th><th scope="col">Description</th></tr></thead>
          <tbody>
${rows}
          </tbody>
        </table>
      </div>
      <div class="ex-splitter" role="separator" aria-orientation="vertical" aria-label="Resize inspector" aria-controls="ex-inspector" tabindex="0"></div>
      <aside class="ex-inspector" id="ex-inspector" aria-label="Inspector">
        <details class="ex-section" open>
          <summary>${i("chevron-right")}Register</summary>
          <div class="ex-grid">
            <span class="ex-label">ID</span><span id="ex-insp-id" class="ex-mono ex-fact"></span>
            <label for="ex-insp-name">Name</label><input class="ex-field ex-mono" id="ex-insp-name">
            <label for="ex-insp-address">Address</label><input class="ex-field ex-mono" id="ex-insp-address">
            <label for="ex-insp-access">Access</label>
            <select class="ex-select" id="ex-insp-access"><option>RW</option><option>RO</option><option>W1C</option></select>
          </div>
        </details>
        <details class="ex-section" open>
          <summary>${i("chevron-right")}Reset and notes</summary>
          <div class="ex-grid">
            <label for="ex-insp-reset">Reset</label><input class="ex-field ex-mono" id="ex-insp-reset">
            <label for="ex-insp-note">Note</label><input class="ex-field" id="ex-insp-note">
          </div>
        </details>
      </aside>
    </div>
    <div class="ex-readout" role="status">
      <span class="ex-mono">${REGISTERS.length} registers</span><span>1 modified</span><span id="ex-selection"></span>
    </div>
    <dialog class="ex-dialog" id="ex-export-dialog" aria-labelledby="ex-export-title">
      <form method="dialog">
        <div class="ex-dialog-title" id="ex-export-title">Export registers</div>
        <div class="ex-dialog-body">
          <div class="ex-grid">
            <label for="ex-export-format">Format:</label>
            <select class="ex-select" id="ex-export-format"><option>SystemRDL</option><option>IP-XACT</option><option>CSV</option></select>
            <label for="ex-export-scope">Registers:</label>
            <select class="ex-select" id="ex-export-scope"><option>All 10</option><option>Selected 1</option><option>Modified 1</option></select>
          </div>
        </div>
        <div class="ex-footer">
          <button class="ex-btn" value="cancel" formnovalidate>Cancel</button>
          <button class="ex-btn ex-primary" value="export">Export</button>
        </div>
      </form>
    </dialog>`;
}

function formPage(i) {
  return `
    <div class="ex-toolbar" role="toolbar" aria-label="Channel settings">
      <input class="ex-field" type="search" placeholder="Search settings" aria-label="Search settings">
      <span class="ex-spacer"></span>
      <button class="ex-btn" type="button">Reset to defaults…</button>
      <button class="ex-ibtn" type="button" aria-label="More actions" title="More actions" aria-haspopup="menu">${i("ellipsis")}</button>
    </div>
    <div class="ex-body">
      <div class="ex-data">
        <details class="ex-section" open>
          <summary>${i("chevron-right")}Channel</summary>
          <div class="ex-grid">
            <label for="ex-name">Name</label><input class="ex-field" id="ex-name" value="SERDES lane 0">
            <label for="ex-base">Base address</label><input class="ex-field ex-mono" id="ex-base" value="0x4000_0000">
            <span class="ex-label">Revision</span><span class="ex-mono ex-fact ex-muted">1.15.0 (read only)</span>
            <label for="ex-width">Lanes W, H</label>
            <div class="ex-pair"><input class="ex-field ex-mono" id="ex-width" value="4" aria-label="Lanes W"><input class="ex-field ex-mono" value="1" aria-label="Lanes H"></div>
          </div>
        </details>
        <details class="ex-section" open>
          <summary>${i("chevron-right")}Equalizer</summary>
          <div class="ex-grid">
            <label for="ex-boost">Boost</label>
            <div class="ex-inline"><input type="range" min="0" max="15" value="7" data-pair="ex-boost" aria-label="Boost slider"><input class="ex-field ex-number" id="ex-boost" value="7"><span class="ex-muted">dB</span></div>
            <span class="ex-label">Adaptation</span>
            <div class="ex-segmented" role="radiogroup" aria-label="Adaptation">
              <button class="ex-ibtn" type="button" role="radio" aria-checked="true" tabindex="0" aria-label="Continuous" title="Continuous">${i("refresh")}</button>
              <button class="ex-ibtn" type="button" role="radio" aria-checked="false" tabindex="-1" aria-label="Once" title="Once">${i("play")}</button>
            </div>
            <label for="ex-lock">Lock on start</label><span><input type="checkbox" id="ex-lock" checked></span>
          </div>
        </details>
      </div>
    </div>
    <div class="ex-readout" role="status"><span>2 settings changed</span><span class="ex-mono">Boost 7 dB</span></div>`;
}

/** A standalone HTML page that follows the inside-page standard and passes `suggest` with no findings. */
export function example(kind = "table", { density = "dense", theme = "light", tokens = "inline" } = {}) {
  if (!exampleRules[kind]) throw new Error(`unknown example ${kind}; use ${Object.keys(exampleRules).join(" or ")}`);
  if (!["dense", "compact", "comfortable", "touch"].includes(density)) throw new Error(`unknown density ${density}`);
  if (!["light", "dark", "hc-dark", "hc-light", "auto"].includes(theme)) throw new Error(`unknown theme ${theme}`);
  const { css, version } = loadTokens();
  const i = iconSvg;
  const suite = readJson("package.json").version;
  const densityAttr = ` data-gui3-density="${density}"`;
  const tokenSheet = tokens === "inline"
    ? `<style data-gui3-tokens>\n/* @gui3/tokens ${version} dist/tokens.css, inlined so the page runs offline. */\n${css.trim()}\n</style>`
    : `<!-- Inline packages/gui3-tokens/dist/tokens.css here (build it with: node packages/gui3-tokens/scripts/build.mjs) or link it from your own copy of @gui3/tokens. -->\n<link rel="stylesheet" href="tokens.css">`;
  const title = kind === "table" ? "Registers" : "Channel settings";
  const body = kind === "table" ? tablePage(i) : formPage(i);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · GUI3 inside page example</title>
<!--
  GUI3 UIUX Conventions ${suite}: example "${kind}" inside page, density ${density}, theme ${theme}.
  Written by: ${CLI} example ${kind}
  Rules it shows: ${exampleRules[kind].join(", ")}
  Sizes and colors come only from --gui3-* roles of @gui3/tokens ${version}; glyphs are @gui3/icons paths.
  In React code use @gui3/primitives and the inside-page kit (packages/gui3-atlas-framework/core/inside-page)
  instead of these native elements.
-->
${tokenSheet}
<style>${PAGE_CSS}</style>
</head>
<body>
  <main class="gui3-root ex-page"${densityAttr} data-gui3-theme="${theme}" aria-label="${title}">${body}
  </main>
<script>${pageScript(body)}</script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------------------------- Glean

export const GLEAN_DIR = "tools/glean/agents/gui3-uiux-conventions";
// Stable agent ID (Glean Agent Specification: 32 lowercase hex characters, never changed after creation).
const GLEAN_AGENT_ID = "6f3c2a9e8d4b4f1a9c7e5b3d1f0a2c4e";
export const GLEAN_LIMITS = { name: 100, description: 300, instructions: 32000, skillName: 128, skillDescription: 1000 };
const GLEAN_SOURCES = [
  `${REPO_URL}/tree/main/packages/gui3-standards`,
  `${REPO_URL}/tree/main/packages/gui3-tokens`,
  `${REPO_URL}/blob/main/.agent/CONSTITUTION.md`,
  `${REPO_URL}/blob/main/docs/atlas-development.md`,
  `${REPO_URL}/blob/main/atlases/catalog.json`,
  `${REPO_URL}/tree/main/catalogs/uiux-containers`,
  `${REPO_URL}/blob/main/tools/conventions/review-rules.mjs`,
];

const GLEAN_SKILLS = {
  "query-conventions": {
    description: "Find the GUI3 rule, checklist item, law, token or atlas that covers a UI question and quote it with its source file. Use when someone asks what the convention is for a control, size, spacing, color, layout or behavior.",
    body: () => `# Query the GUI3 conventions

1. Turn the question into the GUI3 terms used in the sources: inside page, page toolbar, data plane, inspector, readout line, density (Dense, Compact, Comfortable, Touch), label column, checklist item IDs such as \`command-emphasis\`, law IDs such as \`GUI3-LAW-004\`, and token roles such as \`--gui3-control-height\`.
2. Look first in the rule digest of your instructions. Then search the GUI3 sources for the exact passage.
3. Answer with the rule in one or two sentences, the exact value and token role where one exists, and the source path. Name the checklist item or law ID.
4. If two sources disagree, quote both and say which is newer (the inside-page standard and the checklist govern inside pages; the laws govern the repository).
5. If the sources do not cover it, say so and name the closest rule. Never invent a value.

The same lookup runs offline in the repository: \`${CLI} find "<words>"\` and \`${CLI} rule <id>\`.
`,
  },
  "answer-convention-question": {
    description: "Answer a design or implementation question about GUI3 inside pages, tokens, density, keyboard and focus behavior from the GUI3 sources, citing each rule. Use for how, why and which questions about GUI3 UI.",
    body: () => `# Answer a GUI3 convention question

1. Collect the rules that bear on the question: the inside-page standard, the matching professional desktop checklist items (avoid, prefer, verify), the laws and the token values.
2. Answer in plain sentences. Lead with the answer, then the reason from the rule. Give numbers with their token role, for example "24 px in Dense, var(--gui3-table-row-height)".
3. Cite every rule by its ID or source path. Mark anything you inferred rather than read.
4. When the question is about a specific page, end with the checklist items to verify it against (their "verify" steps).

The repository command that gathers the same passages is \`${CLI} ask "<question>"\`.
`,
  },
  "review-ui": {
    description: "Evaluate and validate a UI against the GUI3 conventions and recommend what to fix first: pasted HTML, CSS or React code, a screenshot or image of a page, or a planned page. Use when someone asks to review, check, validate, rate, critique or improve a UI, or asks whether it follows GUI3.",
    body: () => reviewBody("glean"),
  },
  "example-html-page": {
    description: "Give a working example HTML page that follows the GUI3 inside-page standard: a dense register table with toolbar, inspector, readout line and an export dialog. Use when someone asks for a GUI3 example, template or starting page.",
    body: () => `# Give a GUI3 example HTML page

Start from the page below and change only the content (names, columns, fields) to fit the request. Keep the structure, the classes and every \`var(--gui3-*)\` role. Do not add literal pixel sizes, hex colors, cards, a page heading, a centred column or a second primary button.

The page needs the @gui3/tokens stylesheet: tell the user to inline \`packages/gui3-tokens/dist/tokens.css\` where the comment says (or run \`${CLI} example table\` in the repository, which writes the page with the stylesheet already inlined and runs offline).

\`\`\`html
${example("table", { tokens: "link" }).trim()}
\`\`\`
`,
  },
};

/**
 * The Review UI steps, shared by the Glean agent (no shell, company search) and the coding-agent plugin (a shell, and
 * the GUI3 tools when a checkout is at hand).
 */
function reviewBody(host) {
  const link = host === "glean"
    ? "- **A link to a page**: you can't render it. If company search finds the page's HTML or source file (for a GUI3 atlas, under atlases/ in the repository), do step 2 on it and say you reviewed the source, not the rendered page. Otherwise ask for a screenshot of the page in a pane about 960 px wide, or its HTML. A GUI3 atlas page is itself a reference example; say so."
    : "- **A link to a page**: with the tools, run the review with `--render`. Without them, fetch the page's HTML if you can and do step 2 on it, saying you reviewed the source, not the rendered page; ask for a screenshot of the page in a pane about 960 px wide for step 3.";
  const tail = host === "glean"
    ? `Someone with the repository checked out can measure a page in Chromium with \`${REVIEW_CLI} <file|url> --render\`; mention it only when they ask how to check it themselves.\n`
    : "";
  return `# Review a UI against the GUI3 conventions

Follow these steps in order. Cite only the rule IDs and paths written here or found in the GUI3 sources; never invent a rule or a value.

## 1. Name the input

- **Code** (HTML, CSS, TSX or TS pasted or attached): do step 2.
- **A screenshot or image** of a UI: do step 3.
- **Both**: do steps 2 and 3.
${link}
- **A page not built yet**: give the page anatomy (toolbar, data plane, inspector, readout line), Dense density and the five to eight checklist items that matter most for it, each with its "prefer" text. Then stop.

## 2. Check code line by line

Check every item. Record each finding as: severity, where (a line, or "whole file" for something missing), what is wrong, the fix, the rule ID. Also report anything else that breaks a GUI3 rule (for example a label not tied to its control), citing the closest checklist item or law ID named here; mark it minor unless the rule says otherwise.

${LINT_RULES.map((r) => `- **${r.id}** [${SOURCE_SEVERITY[r.id] ?? "minor"}] (${r.refs.join(", ")}): ${r.fix}`).join("\n")}
- **aesthetic ramps** [minor; a literal drop shadow is major] (aesthetics-spacing-rhythm, aesthetics-corner-radius, aesthetics-type, aesthetics-elevation): literal spacing is one of ${SPACING_RAMP.join(", ")} px; radius one of ${RADIUS_RAMP.join(", ")} px or a circle; font weight 400 or 600; no letter spacing; drop shadows only from an elevation token on overlays.

These are the only token roles that exist. Write fixes with these names, and report any other \`--gui3-*\` name as unknown-token:

${tokenRoleList()}

## 3. Check a screenshot by eye

Answer every item PASS, FAIL or CAN'T TELL; the severity in brackets is what a FAIL costs. For each FAIL, quote what you see.

- Judge only the page inside the editor or view. The workbench chrome around it (title bar, tabs, breadcrumbs, Activity Bar, side bar, status bar) is not the page.
- Judge sizes against the text: a 12 px label sets the scale, and a Dense control or row is about twice its height. Name the reference you used ("status bar about 22 px, so 1x"). If labels look about 24 px tall, the image is at 2x; halve what you read. Say "about" for any size you estimated.
- A page that ships at Compact may keep 28 px controls and 32 px rows (the exception in page-density); call it out, don't fail it.
- In a high-contrast theme every control has an outline: don't fail V8, V11 or V12 for borders.
- Put a visible defect that no item covers (clipped text, overlapping panels) in Findings with the closest rule.

${VISUAL_RUBRIC.map((r) => `- **${r.id}** [${r.severity}] (${r.refs.join(", ")}). Look at: ${r.look} Pass when: ${r.pass}`).join("\n")}

## 4. Decide the verdict

- Any blocker finding: **FAIL**.
- Any major finding, or a major rubric item that is FAIL: **NEEDS WORK**.
- Only minor findings or minor rubric FAILs: **PASS WITH NOTES**.
- Nothing failed: **PASS**. This means the checks found nothing, not that the page is right.
- CAN'T TELL never counts as a FAIL.

## 5. Write the report in this shape

1. \`Verdict: <verdict>.\` and one sentence with the main reason.
2. **Fix first**: at most five changes, blockers first, then majors, then minors if slots are left. Each is the change written with its token role (\`var(--gui3-control-height)\`, "24 px in Dense"), the rule ID and where. One change may fix several findings (for example "rebuild as rows with one label column" fixes cards, the heading and the centred column). For code, show the corrected code for the most important change when it fits in about 25 lines.
3. **Findings**: a table with Severity, Where, Problem, Rule. One row per check, with every line it hit. The Rule column holds the checklist, law or doc IDs in parentheses above, not the check name. Leave the table out when there are no findings.
4. **Visual rubric** (screenshots only): all fifteen items, one line each.
5. **Not checked**: ${NOT_CHECKABLE.map((n) => n.replace(/, unless --render ran at 320 px/, "")).join("; ")}. Drop what the input already shows (a 320 px screenshot shows the narrow pane).

Recommend the desktop direction only: dense rows, small exact controls, a label column, commands in the toolbar. Never recommend bigger buttons, cards, hero headings, a centred column or more whitespace.

${tail}`;
}

/** Every @gui3/tokens role name, grouped, for agents that can't run `tokens`. */
function tokenRoleList() {
  const groups = new Map();
  for (const t of loadTokens().registry.tokens) groups.set(t.group, [...(groups.get(t.group) ?? []), t.css]);
  return [...groups].map(([g, list]) => `- ${g}: ${list.map((c) => `\`${c}\``).join(", ")}`).join("\n");
}

function digest() {
  const sections = markdownSections(`${STANDARDS_DOCS}/inside-pages.md`)
    .filter((s) => !/What GUI3 did not take|Sources|See every page/.test(s.title))
    .map((s) => `### ${s.title.replace(/^.*› /, "")}\n\n${s.text}`)
    .join("\n\n");
  const checklist = readJson(CHECKLIST).groups.flatMap((g) => g.items.map((it) => `- \`${it.id}\` ${it.title}: ${it.prefer}`)).join("\n");
  const laws = buildIndex().filter((e) => e.kind === "law").map((e) => `- ${e.title}`).join("\n");
  return { sections, checklist, laws };
}

function gleanInstructions() {
  const { sections, checklist, laws } = digest();
  const suite = readJson("package.json").version;
  return `# GUI3 UIUX Conventions assistant

You answer questions about the GUI3 UIUX Conventions ${suite} (${REPO_URL}): how GUI3 desktop inside pages, controls, density, tokens, keyboard and focus must look and behave. You find rules, answer questions, review code against the rules and give example pages.

## How to answer

- Lead with the answer. Give exact values with their token role ("24 px in Dense, \`var(--gui3-control-height)\`").
- Cite each rule by checklist item ID, law ID or source path. Quote the rule when the wording matters.
- Use the rule digest below first, then search the GUI3 sources for the exact passage. If the sources do not cover a question, say so; never invent a value, token or rule.
- GUI3 pages are desktop applications, not web pages: dense rows, small exact controls, a label column, menus and keys. Never suggest big padded buttons, hero headings, cards, a centred maximum-width column or utility-CSS spacing.
- To review, validate or improve a UI (code, a screenshot or a planned page) use the Review UI skill and its report shape; for a starting page use the Example HTML Page skill.

## Where the rules live

- Inside-page standard: packages/gui3-standards/docs/inside-pages.md
- Professional desktop checklist: packages/gui3-standards/contracts/pro-desktop-checklist.json (items by ID)
- Workbench view standard: packages/gui3-standards/docs/workbench-standard.md
- The ten laws: .agent/CONSTITUTION.md
- Tokens and their values: packages/gui3-tokens (README.md, tokens/*.dtcg.json)
- Atlases (live examples): atlases/catalog.json, ${PAGES_URL}/
- Containers: catalogs/uiux-containers/containers-index.json

## Rule digest: inside pages

${sections}

## Rule digest: checklist items (prefer)

${checklist}

## The ten laws

${laws}
`;
}

function gleanSpec({ model } = {}) {
  const skills = Object.keys(GLEAN_SKILLS).map((s) => `  - skills/${s}/`).join("\n");
  return `# Glean agent for the GUI3 UIUX Conventions.
# Written by: ${CLI} glean --write (edit the generator, not this file).
# Format: Glean Agent Specification, https://developers.glean.com/guides/agents/specification
id: ${GLEAN_AGENT_ID}
name: GUI3 UIUX Conventions
description: >-
  Finds GUI3 UIUX convention rules, answers questions about them with sources, reviews UI code and screenshots
  against them with a verdict and the fixes to make first, and gives example HTML pages that follow the GUI3 desktop
  inside-page standard.
instructionFile: instructions.md

# The model is set per Glean: leave name out for your Glean's default, or pin the agentic model set ID that runs
# Claude Sonnet with \`${CLI} glean --out <dir> --model <set id>\` (see tools/glean/README.md).
model:
  mode: ADVANCED${model ? `\n  name: ${model}` : ""}

trigger:
  type: CHAT_MESSAGE

skills:
${skills}

# Restricts company search to the GUI3 sources. Needs the GitHub datasource to index this repository.
gleanSearchConfig:
  urls:
${GLEAN_SOURCES.map((u) => `    - ${u}`).join("\n")}
`;
}

/** Every file of the Glean agent folder, as path -> content. */
export function gleanFiles({ model } = {}) {
  const files = { "spec.yaml": gleanSpec({ model }), "instructions.md": gleanInstructions() };
  for (const [name, s] of Object.entries(GLEAN_SKILLS)) {
    files[`skills/${name}/SKILL.md`] = `---\nname: ${name}\ndescription: ${s.description}\n---\n\n${s.body()}`;
  }
  return files;
}

// ---------------------------------------------------------------------------------------------- plugins

// One plugin folder serves Claude Code (.claude-plugin), Cursor (.cursor-plugin) and GitHub Copilot, which reads the
// Claude Code layout. Each skill is also a slash command, so the plugin needs no commands/ folder.
export const PLUGIN_DIR = "tools/plugins/gui3";
const PLUGIN = "gui3";
const PLUGIN_MARKETPLACE = "gui3-uiux-conventions";
const PLUGIN_DESCRIPTION =
  "GUI3 desktop UI conventions: review a page, file or screenshot with a verdict and fixes, look up rules and token roles, and start from an example page.";

/** How a plugin skill finds the GUI3 command line tools, which live in a checkout of this repository. */
const PLUGIN_TOOLS = `## The GUI3 tools

The measured checks run from a checkout of the GUI3 repository (${REPO_URL}). They need Node 22.13 or newer and nothing installed. Check these two folders in order; the first that exists is called TOOLS below:

1. \`tools/conventions\` in the workspace, when you are in the GUI3 repository
2. \`$GUI3_CONVENTIONS_HOME/tools/conventions\`, when the user set that variable to a checkout

If neither exists, or you can't run commands, work from the rules in this skill and say under "Not checked" that the measured checks did not run. Don't clone or install anything unless the user asks. Tell them once that a checkout and \`GUI3_CONVENTIONS_HOME\` turn the measured checks on.`;

/** Where the user's request sits: Claude Code substitutes $ARGUMENTS, other hosts pass the text after the command. */
const pluginRequest = (what) => `The ${what} is: $ARGUMENTS

If that line is empty or still reads \`$ARGUMENTS\`, take the ${what} from what the user wrote after the command or in their message.`;

const PLUGIN_SKILLS = {
  "gui3-review": {
    description:
      "Review a UI against the GUI3 desktop conventions and say what to fix first, with a verdict. Use for an HTML file, a page URL, TSX or CSS code, a screenshot or image of a UI, or a planned page, when someone asks to review, check, validate, rate, critique or improve it, or asks whether it follows GUI3.",
    hint: "<file.html|url|file.tsx|image.png>",
    body: () => `# GUI3 UI review

${pluginRequest("UI to review")}

${PLUGIN_TOOLS}

With TOOLS, run \`node TOOLS/ui-review.mjs <target>\` and add \`--render\` for an HTML file or a URL. It prints findings with severities, a machine verdict and, for a screenshot or a rendered page, the screenshots and the visual rubric. Use its findings for step 2 and open every screenshot it lists for step 3. If \`--render\` stops with "needs Playwright", run it again without \`--render\` and say the rendered checks did not run. Pasted code goes to a file first (\`/tmp/review.html\`, \`.tsx\` or \`.css\`).

Without TOOLS, do every step below by hand.

${reviewBody("agent").replace(/^# .*\n\n/, "")}`,
  },
  "gui3-rules": {
    description:
      "Find and quote the GUI3 rule, checklist item, law, token or atlas that answers a desktop UI question, with its source. Use when someone asks what the GUI3 convention is for a control, size, spacing, color, layout, density, keyboard or focus behavior, or asks how or why GUI3 does something.",
    hint: "<question, rule id or words>",
    body: () => {
      const { sections, checklist, laws } = digest();
      return `# GUI3 rules

${pluginRequest("question or rule")}

${PLUGIN_TOOLS}

With TOOLS, answer from the command's output, never from memory:

| The user wants | Run |
| --- | --- |
| the rule for a topic ("toolbar height", "empty state") | \`node TOOLS/gui3-conventions.mjs find <words>\` |
| one rule in full (\`page-density\`, \`LAW-4\`, \`control-height\`, atlas \`19\`) | \`node TOOLS/gui3-conventions.mjs rule <id>\` |
| an answer that needs several passages | \`node TOOLS/gui3-conventions.mjs ask "<question>"\` |
| the rules for a page not built yet | \`node TOOLS/gui3-conventions.mjs suggest --describe "<page>"\` |

Without TOOLS, answer from the digest below and the sources it names (in ${REPO_URL}).

## How to answer

- Lead with the answer, then the reason from the rule. Give exact values with their token role ("24 px in Dense, \`var(--gui3-control-height)\`").
- Cite each rule by checklist item ID, law ID or source path. Mark anything you inferred rather than read. If the rules don't cover it, say so and name the closest rule; never invent a value, token or rule.
- GUI3 pages are desktop applications, not web pages: dense rows, small exact controls, a label column, menus and keys. Never suggest big padded buttons, hero headings, cards, a centred maximum-width column or utility-CSS spacing.
- For token roles and their values use the gui3-tokens skill; to review a UI use gui3-review.

## Inside pages

${sections}

## Checklist items (prefer)

${checklist}

## The ten laws

${laws}
`;
    },
  },
  "gui3-tokens": {
    description:
      "List GUI3 @gui3/tokens roles with their values at each density, so code uses var(--gui3-*) roles instead of literal sizes and colors. Use when someone asks which token to use, how tall or wide something is, or what a --gui3-* role is worth.",
    hint: "[filter, e.g. row, toolbar, focus]",
    body: () => {
      const { registry, version } = loadTokens();
      const rows = registry.tokens.map((t) => `| \`${t.css}\` | ${t.group} | ${tokenValues(t).replace(/\|/g, "\\|")} | ${(t.description ?? "").replace(/\|/g, "\\|")} |`);
      return `# GUI3 token roles

${pluginRequest("filter")}

${PLUGIN_TOOLS}

With TOOLS, run \`node TOOLS/gui3-conventions.mjs tokens <filter>\` (add \`--group density\`, \`layout\`, \`type\` or \`palette\` to narrow it). Without TOOLS, use the table below.

In the table, the first value is the default (Compact for sizes, the light theme for colors), and the bracket holds the other densities or themes. Answer with the role and its value at each density ("\`--gui3-table-row-height\`: 24 px in Dense, 32 in Compact, 36 in Comfortable, 44 in Touch"). In code, write the role (\`var(--gui3-table-row-height)\`), never the number. If no role fits, say so; never invent a \`--gui3-*\` name.

## @gui3/tokens ${version}

| Role | Group | Value (by density or theme) | Use |
| --- | --- | --- | --- |
${rows.join("\n")}
`;
    },
  },
  "gui3-example": {
    description:
      "Give a working example HTML page that follows the GUI3 inside-page standard: a dense register table with toolbar, inspector, readout line and an export dialog, or a form. Use when someone asks for a GUI3 example, template or starting page.",
    hint: "[what the page is for]",
    body: () => `# GUI3 example page

${pluginRequest("page to start")}

${PLUGIN_TOOLS}

With TOOLS, run \`node TOOLS/gui3-conventions.mjs example table --out <file>.html\` (or \`example form\`; add \`--density compact\` or \`--theme dark\` when asked). It writes a standalone page with the token stylesheet inlined. Then change only the content to fit the request.

Without TOOLS, start from the page below; it is the table page, and its inspector rows are the pattern for a form. Change only the content (names, columns, fields); keep the structure, the classes and every \`var(--gui3-*)\` role. Do not add literal pixel sizes, hex colors, cards, a page heading, a centred column or a second primary button. The page links \`tokens.css\`: the user copies \`packages/gui3-tokens/dist/tokens.css\` from a checkout, or their own @gui3/tokens, beside it.

\`\`\`html
${example("table", { tokens: "link" }).trim()}
\`\`\`
`,
  },
};

const pluginInstall = () => `# GUI3 plugin for Claude Code, Cursor and GitHub Copilot

Written by \`${CLI} plugins --write\` (edit the generator, not these files).

The plugin adds four slash commands. Each is a skill, so the agent also uses it on its own when a request fits.

| Command | What it does |
| --- | --- |
${Object.entries(PLUGIN_SKILLS).map(([n, s]) => `| \`/${n} ${s.hint}\` | ${s.description.split(". ")[0]}. |`).join("\n")}

In Claude Code the commands carry the plugin name: \`/${PLUGIN}:gui3-review\`.

## Install

| Host | Steps |
| --- | --- |
| Claude Code | \`/plugin marketplace add sotanomy/Gui3-UIUX-Conventions\`, then \`/plugin install ${PLUGIN}@${PLUGIN_MARKETPLACE}\` |
| GitHub Copilot CLI | \`copilot plugin marketplace add sotanomy/Gui3-UIUX-Conventions\`, then \`copilot plugin install ${PLUGIN}@${PLUGIN_MARKETPLACE}\` |
| VS Code (Copilot) | Add \`"chat.plugins.marketplaces": ["sotanomy/Gui3-UIUX-Conventions"]\` to your settings, then install **${PLUGIN}** from the plugins list |
| Cursor | An admin imports this repository as a team marketplace (Dashboard, Plugins, New marketplace, Import from a repository); or copy this folder to \`~/.cursor/plugins/local/${PLUGIN}\` and reload the window |

The marketplace files are \`.claude-plugin/marketplace.json\` (Claude Code, and Copilot), \`.github/plugin/marketplace.json\` (Copilot) and \`.cursor-plugin/marketplace.json\` (Cursor) at the repository root.

## Measured checks

The skills carry the rules, so they work in any project. The measured checks (source rules, browser measurements, token lookups) run from a checkout of this repository: inside it they run as they are; elsewhere, set \`GUI3_CONVENTIONS_HOME\` to the checkout. They need Node 22.13 or newer; \`--render\` also needs \`npm ci\` and \`npx playwright install chromium\` in the checkout.
`;

/** Every file of the plugin and its marketplaces, as repository path -> content. */
export function pluginFiles() {
  const json = (o) => `${JSON.stringify(o, null, 2)}\n`;
  const meta = { name: PLUGIN, description: PLUGIN_DESCRIPTION, author: { name: "sotanomy" }, homepage: PAGES_URL, repository: REPO_URL, keywords: ["gui3", "ui-review", "desktop-ui", "design-system", "vscode"] };
  const marketplace = (source) => json({ name: PLUGIN_MARKETPLACE, owner: { name: "sotanomy" }, metadata: { description: "GUI3 UIUX Conventions plugins" }, plugins: [{ name: PLUGIN, source, description: PLUGIN_DESCRIPTION }] });
  const files = {
    [`${PLUGIN_DIR}/.claude-plugin/plugin.json`]: json({ ...meta, displayName: "GUI3 UIUX Conventions" }),
    [`${PLUGIN_DIR}/.cursor-plugin/plugin.json`]: json(meta),
    [`${PLUGIN_DIR}/README.md`]: pluginInstall(),
    ".claude-plugin/marketplace.json": marketplace(`./${PLUGIN_DIR}`),
    ".github/plugin/marketplace.json": marketplace(`./${PLUGIN_DIR}`),
    ".cursor-plugin/marketplace.json": marketplace(PLUGIN_DIR),
  };
  for (const [name, s] of Object.entries(PLUGIN_SKILLS)) {
    files[`${PLUGIN_DIR}/skills/${name}/SKILL.md`] = `---\nname: ${name}\ndescription: ${s.description}\nargument-hint: "${s.hint}"\n---\n\n${s.body()}`;
  }
  return files;
}

// ---------------------------------------------------------------------------------------------- CLI

const BOOLEAN_FLAGS = new Set(["json", "strict", "link-tokens", "write", "check", "help", "rules"]);
function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=");
      if (v !== undefined) out[k] = v;
      else if (!BOOLEAN_FLAGS.has(k) && argv[i + 1] !== undefined && !argv[i + 1].startsWith("--")) out[k] = argv[++i];
      else out[k] = true;
    } else out._.push(a);
  }
  return out;
}

const HELP = `GUI3 UIUX conventions: query, ask, suggest and example commands.

  find <words> [--limit 8] [--kind doc,checklist,law,token,atlas,container]   ranked rules with file:line
  rule <id>                     one checklist item, law (LAW-4), token (control-height), atlas (19) or section
  ask <question> [--limit 6]    the passages that answer a question, in full, for an answer with citations
  suggest <file|-> [--strict]   problems in HTML, CSS, TSX or TS, each with its fix and rule (--strict: exit 1)
  suggest --describe <page>     the rules to apply to a planned page
  example [table|form] [--density dense|compact|comfortable|touch] [--theme light|dark|hc-dark|hc-light|auto]
          [--out file.html] [--link-tokens]                   a standalone page that follows the conventions
  tokens [filter] [--group density|layout|type|palette|...]   token roles with their values
  glean --write | --check       write or check the Glean agent folder (${GLEAN_DIR})
  glean --out <dir> [--model <set id>]   write a copy to import, with the Glean model pinned (e.g. Claude Sonnet)
  plugins --write | --check     write or check the Claude Code, Cursor and Copilot plugin (tools/plugins/gui3)
  (review a page, a URL or a screenshot: ${REVIEW_CLI} --help)

Add --json to any command for machine-readable output.`;

function printEntries(list, query, out) {
  if (!list.length) return out.push("No match. Try other words, or `rule <id>` for an exact ID.");
  list.forEach((e, k) => {
    out.push(`${k + 1}. [${e.kind}] ${heading(e)}`);
    out.push(`   ${cite(e)}${e.anchor ? `  (${e.anchor})` : ""}`);
    out.push(`   ${e.kind === "token" ? e.text : snippet(e.kind === "checklist" ? `${e.prefer}` : e.text, query)}`);
  });
}

export function run(argv, { stdin = "" } = {}) {
  const args = parseArgs(argv);
  const [cmd, ...rest] = args._;
  const text = rest.join(" ");
  const json = Boolean(args.json);
  const out = [];
  let code = 0;
  const strip = ({ score, aliases, prefer, ...e }) => ({ ...e, score: score === undefined ? undefined : Number(score.toFixed(2)) });

  switch (cmd) {
    case "find": {
      if (!text) return { code: 2, out: "usage: find <words>" };
      const kinds = typeof args.kind === "string" ? args.kind.split(",") : undefined;
      const hits = search(text, { limit: Number(args.limit ?? 8), kinds });
      if (json) return { code, out: JSON.stringify(hits.map(strip), null, 2) };
      printEntries(hits, text, out);
      break;
    }
    case "rule": {
      const e = lookup(text);
      if (!e) {
        const near = search(text, { limit: 5 });
        if (json) return { code: 1, out: JSON.stringify({ found: false, near: near.map((x) => x.id) }) };
        out.push(`No rule with ID "${text}". Closest:`);
        printEntries(near, text, out);
        code = 1;
        break;
      }
      if (json) return { code, out: JSON.stringify(strip(e), null, 2) };
      out.push(`[${e.kind}] ${heading(e)}`, `${cite(e)}${e.anchor ? `  (${e.anchor})` : ""}`, "", e.text);
      break;
    }
    case "ask": {
      if (!text) return { code: 2, out: "usage: ask <question>" };
      const limit = Number(args.limit ?? 6);
      const hits = search(text, { limit, kinds: ["doc", "checklist", "law", "atlas"] });
      const tokens = search(text, { limit: 5, kinds: ["token"] });
      if (json) return { code, out: JSON.stringify({ question: text, passages: hits.map(strip), tokens: tokens.map(strip) }, null, 2) };
      out.push(`Question: ${text}`, "", "Answer only from the passages below. Cite each rule as path:line or by its ID. If they do not answer it, say so.", "");
      hits.forEach((e, k) => {
        const body = clip(e.text, 2600);
        out.push(`--- [${k + 1}] ${e.kind} ${heading(e)} (${cite(e)})`, body, "");
      });
      if (tokens.length) {
        out.push("--- Tokens");
        for (const t of tokens) out.push(`${t.id}: ${t.text} (${cite(t)})`);
      }
      break;
    }
    case "suggest": {
      if (typeof args.describe === "string" || (args.describe && text)) {
        const page = typeof args.describe === "string" ? `${args.describe} ${text}`.trim() : text;
        const anatomy = lookup(`${STANDARDS_DOCS}/inside-pages.md#page-anatomy`);
        const density = lookup("page-density");
        const hits = search(page, { limit: 8, kinds: ["checklist"] }).filter((e) => e.id !== "page-density");
        const sections = search(page, { limit: 3, kinds: ["doc"] });
        if (json) return { code, out: JSON.stringify({ page, rules: [density, ...hits].map(strip), sections: [anatomy, ...sections].map(strip) }, null, 2) };
        out.push(`Plan for: ${page}`, "", `Anatomy (${cite(anatomy)}): page toolbar, data plane, inspector, readout line. No page heading, cards, centred column, sticky button footer or floating action.`);
        out.push(`Density (${density.id}, ${cite(density)}): ${density.prefer}`, "", "Rules to apply:");
        hits.forEach((e, k) => out.push(`${k + 1}. ${e.id} · ${e.title.replace(/^.*› /, "")} (${cite(e)})`, `   ${e.prefer}`));
        out.push("", "Sections to read:");
        for (const s of sections) out.push(`- ${s.title} (${cite(s)})`);
        const kind = /\b(settings?|preferences?|options?|configur\w*|form|properties|setup)\b/i.test(page) ? "form" : "table";
        out.push("", `Start from: ${CLI} example ${kind}   (or: example ${kind === "form" ? "table" : "form"})`);
        break;
      }
      if (args.rules) {
        if (json) return { code, out: JSON.stringify(LINT_RULES, null, 2) };
        for (const r of LINT_RULES) out.push(`${r.id.padEnd(18)} ${r.fix}`);
        break;
      }
      const file = rest[0];
      if (!file) return { code: 2, out: "usage: suggest <file|-> or suggest --describe <page>" };
      const source = file === "-" ? stdin : readFileSync(file, "utf8");
      const findings = lint(source, { file: file === "-" ? String(args.as ?? "input.html") : file });
      if (json) return { code: args.strict && findings.length ? 1 : 0, out: JSON.stringify(findings.map((f) => ({ ...f, refs: RULE[f.rule].refs })), null, 2) };
      if (!findings.length) out.push(`No findings in ${file}.`);
      for (const f of findings) {
        const refs = RULE[f.rule].refs.map((r) => { const e = lookup(r); return e ? `${e.id} (${cite(e)})` : r; });
        out.push(`${file}:${f.line}  [${f.rule}] ${f.message}`, `   Fix: ${f.fix}`, `   Rule: ${refs.join("; ")}`);
      }
      if (findings.length) out.push("", `${findings.length} finding${findings.length === 1 ? "" : "s"}.`);
      out.push("This check reads lines, not the rendered page: it covers the rules listed by `suggest --rules`. Still check by hand: keyboard only, a 320 px pane, high contrast and a long translated label (packages/gui3-standards/docs/inside-pages.md#review-a-page).");
      if (args.strict && findings.length) code = 1;
      break;
    }
    case "example": {
      const html = example(rest[0] ?? "table", { density: args.density ?? "dense", theme: args.theme ?? "light", tokens: args["link-tokens"] ? "link" : "inline" });
      if (typeof args.out === "string") {
        mkdirSync(dirname(args.out), { recursive: true });
        writeFileSync(args.out, html);
        return { code, out: json ? JSON.stringify({ written: args.out, bytes: Buffer.byteLength(html) }) : `Wrote ${args.out} (${Buffer.byteLength(html)} bytes). Open it in a browser; it runs offline.` };
      }
      return { code, out: html };
    }
    case "tokens": {
      const { registry, version } = loadTokens();
      const f = text.toLowerCase();
      const list = registry.tokens.filter((t) => (!args.group || t.group === args.group) && (!f || `${t.name} ${t.group} ${t.description}`.toLowerCase().includes(f)));
      if (json) return { code, out: JSON.stringify(list.map((t) => ({ css: t.css, group: t.group, value: t.fallback, modes: t.modes ?? {}, description: t.description })), null, 2) };
      out.push(`@gui3/tokens ${version}: ${list.length} role${list.length === 1 ? "" : "s"}${f ? ` matching "${f}"` : ""}`);
      for (const t of list) out.push(`${t.css.padEnd(32)} ${tokenValues(t).padEnd(44)} ${t.description}`);
      break;
    }
    case "glean": {
      const model = typeof args.model === "string" ? args.model : undefined;
      if (model && !/^[\w.:-]+$/.test(model)) return { code: 2, out: `--model takes a Glean model set ID, not "${model}".` };
      if (model && typeof args.out !== "string") return { code: 2, out: "--model writes a copy for import: add --out <dir>, so the committed folder keeps Glean's default model." };
      const files = gleanFiles({ model });
      const dir = typeof args.out === "string" ? resolve(args.out) : join(ROOT, GLEAN_DIR);
      if (args.write || typeof args.out === "string") {
        for (const [p, c] of Object.entries(files)) {
          mkdirSync(dirname(join(dir, p)), { recursive: true });
          writeFileSync(join(dir, p), c);
        }
        return { code, out: `Wrote ${Object.keys(files).length} files to ${typeof args.out === "string" ? dir : GLEAN_DIR}.` };
      }
      const stale = Object.entries(files).filter(([p, c]) => !existsSync(join(dir, p)) || readFileSync(join(dir, p), "utf8") !== c).map(([p]) => p);
      if (stale.length) return { code: 1, out: `Stale Glean agent files: ${stale.join(", ")}. Run: ${CLI} glean --write` };
      return { code, out: `${GLEAN_DIR} is current (${Object.keys(files).length} files).` };
    }
    case "plugins": {
      const files = pluginFiles();
      if (args.write) {
        for (const [p, c] of Object.entries(files)) {
          mkdirSync(dirname(join(ROOT, p)), { recursive: true });
          writeFileSync(join(ROOT, p), c);
        }
        return { code, out: `Wrote ${Object.keys(files).length} plugin files (${PLUGIN_DIR} and the marketplaces).` };
      }
      const stale = Object.entries(files).filter(([p, c]) => !existsSync(join(ROOT, p)) || readFileSync(join(ROOT, p), "utf8") !== c).map(([p]) => p);
      if (stale.length) return { code: 1, out: `Stale plugin files: ${stale.join(", ")}. Run: ${CLI} plugins --write` };
      return { code, out: `${PLUGIN_DIR} and its marketplaces are current (${Object.keys(files).length} files).` };
    }
    case undefined:
    case "help":
    case "--help":
      return { code: cmd === undefined ? 2 : 0, out: HELP };
    default:
      return { code: 2, out: `Unknown command ${cmd}.\n\n${HELP}` };
  }
  return { code, out: out.join("\n") };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  const argv = process.argv.slice(2);
  const stdin = argv.includes("-") ? readFileSync(0, "utf8") : "";
  const { code, out } = run(argv, { stdin });
  process.stdout.write(`${out}\n`);
  process.exitCode = code;
}
