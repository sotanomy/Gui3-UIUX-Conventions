// GUI3 v0.10.1 · Full-tree Pages content: every legacy sub-page (`.html` leaf atlases, prose review pages, reviewer
// apps) and every served JSON receipt becomes an *editor input* of the single @gui3/workbench (GUI3-LAW-001/010).
//
//   kind "doc"       prose page -> sanitized article HTML + outline, shown in Gui3DocEditorPane (tokens only, 4 themes)
//   kind "specimen"  standalone atlas -> scoped CSS + body markup + its scripts, run in Gui3SpecimenEditorPane
//                    (a shadow root inside the editor group: no iframe, no second workbench)
//   kind "receipt"   raw JSON (still served as-is for tooling) shown in Gui3ReceiptEditorPane
//   kind "package"   legacy URL that now opens a package EditorPane (e.g. the old Component Atlas shell)
//
// Build output: `content/<id>.json` per item, plus `content/index.json` (the explorer index) and every leaf route as the
// workbench template. `sovereign()` is the GUI3-LAW-009 scrubber applied to every text file of the deployed bundle.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, posix } from "node:path";

const L = "archive/latest-standard/";
const R = "archive/references/workbench-reviewer/";

/** Every legacy `.html` leaf URL, each now an editor input of the workbench. `extra` marks pages that other pages
 * link to but that are not among the 22 canonical GUI3-LAW-010 leaves. */
export const ALL_LEAVES = Object.freeze([
  // Prose and review pages -> Gui3DocEditorPane
  { route: "table-atlas/compact-table-design.html", kind: "doc", pkg: "gui3-table", title: "Compact table design", src: "packages/gui3-table/gui3-table-atlas/review/compact-table-design.html" },
  { route: "table-atlas/foundation-engineering-review.html", kind: "doc", pkg: "gui3-table", title: "Foundation engineering review", src: "packages/gui3-table/gui3-table-atlas/review/foundation-engineering-review.html" },
  { route: "table-atlas/table-feature-coverage.html", kind: "doc", pkg: "gui3-table", title: "Table feature coverage", src: "packages/gui3-table/gui3-table-atlas/review/table-feature-coverage.html" },
  { route: "containers/START-HERE.html", kind: "doc", pkg: "gui3-containers", title: "Containers · Start here", src: "archive/development/gui3-containers/START-HERE.html" },
  { route: "workbench-reviewer/guides.html", kind: "guides", pkg: "gui3-workbench-reviewer", title: "Reviewer guides", src: R + "guides-data.json" },
  // Interactive reviewer apps and standalone atlases -> Gui3SpecimenEditorPane
  { route: "workbench-reviewer/index.html", kind: "specimen", pkg: "gui3-workbench-reviewer", title: "Workbench Reviewer 0.4.3", src: R + "index.html" },
  { route: "workbench-reviewer/tokens.html", kind: "specimen", pkg: "gui3-workbench-reviewer", title: "Reviewer · Live token table", src: R + "tokens.html" },
  { route: "workbench-reviewer/contrast.html", kind: "specimen", pkg: "gui3-workbench-reviewer", title: "Reviewer · Contrast inspector", src: R + "contrast.html" },
  { route: "workbench-reviewer/checks.html", kind: "specimen", pkg: "gui3-workbench-reviewer", title: "Reviewer · Checks", src: R + "checks.html", extra: true },
  { route: "workbench-reviewer/icons.html", kind: "specimen", pkg: "gui3-workbench-reviewer", title: "Reviewer · Icons", src: R + "icons.html", extra: true },
  { route: "component-atlas/shell/index.html", kind: "package", pkg: "gui3-atlas-framework", title: "Component Atlas" },
  { route: "containers/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html", kind: "specimen", pkg: "gui3-containers", title: "N07 Nested Activity Bar Atlas 0.1.0-alpha.5", src: L + "gui3-containers/0.1.0-alpha.5/GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html" },
  { route: "containers/GUI3-N07-Container-Atlas.html", kind: "specimen", pkg: "gui3-containers", title: "N07 Container Atlas", src: L + "gui3-containers/GUI3-N07-Container-Atlas.html" },
  { route: "containers/n07-keyboard-review.html", kind: "specimen", pkg: "gui3-containers", title: "N07 Keyboard scroll review (alpha.3)", src: "archive/dev/previous-dev-releases/gui3-candidate-snapshot-n06-n07-n13/gui3-containers/GUI3-N07-Container-Atlas-alpha.3-keyboard-scroll-review.html" },
  { route: "forms-atlas/GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html", kind: "specimen", pkg: "gui3-forms", title: "N09 Forms 0.1.0-alpha.2 Scenarios Atlas", src: L + "gui3-forms/0.1.0-alpha.2/GUI3-N09-Forms-0.1.0-alpha.2-Scenarios-Atlas.html" },
  { route: "table-atlas/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html", kind: "specimen", pkg: "gui3-table", title: "N10 Table Atlas 0.1.0-alpha.2", src: L + "gui3-table/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html" },
  { route: "charts-atlas/GUI3-Charts-Atlas-0.1.0.html", kind: "specimen", pkg: "gui3-charts", title: "Charts Atlas 0.1.0", src: L + "gui3-charts/GUI3-Charts-Atlas-0.1.0.html" },
  { route: "charts-atlas/GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html", kind: "specimen", pkg: "gui3-echarts-offline-bridge", title: "ECharts Offline Bridge Atlas 5.6.1", src: L + "gui3-charts/gui3-echarts-offline-bridge/GUI3-ECharts-Offline-Bridge-Atlas-5.6.1.html",
    // The launcher page only decompresses two complete demo documents into sandboxed iframes: ship the documents themselves.
    payloads: { fixture: "ECharts bridge · SVG comparison fixture", host: "ECharts bridge · Signal history host" } },
  { route: "tree-atlas/GUI3-N08-Tree-Atlas.html", kind: "specimen", pkg: "gui3-tree", title: "N08 Tree Atlas", src: L + "gui3-tree/GUI3-N08-Tree-Atlas.html" },
  { route: "primitives-atlas/GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html", kind: "specimen", pkg: "gui3-primitives", title: "N06 Primitives 0.1.0-alpha.2 Atlas", src: L + "gui3-primitives/GUI3-N06-Primitives-0.1.0-alpha.2-Atlas.html" },
  { route: "primitives-atlas/GUI3-N06-Scenario-Atlas.html", kind: "specimen", pkg: "gui3-primitives", title: "N06 Scenario Atlas", src: L + "gui3-primitives/GUI3-N06-Scenario-Atlas.html" },
  { route: "tokens-atlas/GUI3-N03-Tokens-0.4.0-Atlas.html", kind: "specimen", pkg: "gui3-tokens", title: "N03 Tokens 0.4.0 Atlas", src: L + "gui3-tokens/GUI3-N03-Tokens-0.4.0-Atlas.html" },
  { route: "qa-conformance/GUI3-N13-QA-Conformance-Atlas.html", kind: "specimen", pkg: "gui3-qa", title: "N13 QA Conformance Atlas", src: L + "gui3-qa/GUI3-N13-QA-Conformance-Atlas.html" },
  { route: "master-detail/index.html", kind: "specimen", pkg: "gui3-patterns", title: "MasterDetail flagship", build: "packages/gui3-patterns/flagship/build.mjs#buildMasterDetailFlagship" },
]);

/** The 22 canonical legacy `.html` leaves (GUI3-LAW-010). */
export const LEAVES = Object.freeze(ALL_LEAVES.filter(l => !l.extra));

/** Raw JSON files served at their legacy URLs and opened in Gui3ReceiptEditorPane. */
export function receiptSources(repoRoot) {
  const out = [
    { path: "containers/containers.registry.json", pkg: "gui3-containers", title: "containers.registry.json", src: "archive/development/gui3-containers/containers.registry.json" },
    { path: "table-atlas/states.json", pkg: "gui3-table", title: "states.json", src: "packages/gui3-table/gui3-table-atlas/review/states.json" },
    { path: "workbench-reviewer/registry.json", pkg: "gui3-workbench-reviewer", title: "Reviewer token registry.json", src: R + "registry.json" },
  ];
  for (const f of readdirSync(join(repoRoot, "receipts")).filter(f => f.endsWith(".json")).sort()) {
    out.push({ path: `qa-conformance/receipts/${f}`, pkg: "gui3-qa", title: f, src: `receipts/${f}` });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// GUI3-LAW-009 sovereign scrubber: no `codeoss` / `vscode` spelling in the deployed bundle (attribution stays in
// THIRD-PARTY-NOTICES.md and sbom/). The rewrite is applied to every text file of the bundle, so the renamed CSS
// custom properties, class names and data keys stay consistent between the CSS, the scripts and the JSON.
const caseLike = (word, lower) => word === word.toLowerCase() ? lower : word === word.toUpperCase() ? lower.toUpperCase() : lower[0].toUpperCase() + lower.slice(1);
// Preserve genuine --vscode-* core UI/UX tokens and vscode-rich core markers while keeping @gui3/* free of legacy codeoss identifiers.
export const LEAK = /codeoss/gi;
export function sovereign(text) {
  return text
    .replace(/codeoss(?=\.)/gi, m => caseLike(m, "gui3"))
    .replace(/codeoss(?=-)/gi, m => caseLike(m, "gui3-host"))
    .replace(LEAK, m => caseLike(m, "gui3host"));
}
export const countLeaks = text => (text.match(LEAK) ?? []).length;

// ---------------------------------------------------------------------------------------------------------------
// Private-repository links: the Pages site is public, the repository is private. A github.com/<repo>/blob|tree link is
// a dead link for every visitor, so the text stays and the link goes (GUI3-LAW-010).
export const PRIVATE_LINK = /https:\/\/github\.com\/duongtu-codex\/Gui3-UIUX-Conventions\/(?:blob|tree)\/[^\s"'<>)]*/gi;
export function unlinkPrivate(html) {
  return html.replace(/<a\b[^>]*\bhref="https:\/\/github\.com\/duongtu-codex\/Gui3-UIUX-Conventions\/(?:blob|tree)\/[^"]*"[^>]*>([\s\S]*?)<\/a>/gi, '<span class="g3doc-offline" title="Repository file (offline copy in the workbench)">$1</span>')
    .replace(PRIVATE_LINK, m => m.replace(/^https:\/\/github\.com\/duongtu-codex\/Gui3-UIUX-Conventions\/(?:blob|tree)\/[^/]+\//i, "repo:"));
}

/** Outbound links whose URL spells an upstream product name (GUI3-LAW-009) keep their text; the reference is listed in
 * THIRD-PARTY-NOTICES.md. */
export function unlinkUpstream(html) {
  return html.replace(/<a\b[^>]*\bhref="[^"]*(?:codeoss|vscode)[^"]*"[^>]*>([\s\S]*?)<\/a>/gi, '<span class="g3doc-offline" title="Upstream reference (see THIRD-PARTY-NOTICES.md)">$1</span>');
}

const esc = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const slug = text => String(text).toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64) || "section";
const textOf = html => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

// ---------------------------------------------------------------------------------------------------------------
// HTML scanning (the sources are generated, well-formed pages; scripts escape `</script>` as `<\/script>`).
/** Split a document into ordered parts: {type:"script"|"style"|"link"|"text", attrs, body}. Comments are dropped. */
export function scanHtml(html) {
  const parts = [];
  const re = /<!--[\s\S]*?-->|<script\b([^>]*)>([\s\S]*?)<\/script\s*>|<style\b([^>]*)>([\s\S]*?)<\/style\s*>|<link\b([^>]*)>/gi;
  let at = 0, m;
  while ((m = re.exec(html))) {
    if (m.index > at) parts.push({ type: "text", body: html.slice(at, m.index) });
    if (m[0].startsWith("<!--")) { /* drop */ }
    else if (m[0].slice(0, 7).toLowerCase() === "<script") parts.push({ type: "script", attrs: m[1], body: m[2] });
    else if (m[0].slice(0, 6).toLowerCase() === "<style") parts.push({ type: "style", attrs: m[3], body: m[4] });
    else parts.push({ type: "link", attrs: m[5], body: "" });
    at = re.lastIndex;
  }
  if (at < html.length) parts.push({ type: "text", body: html.slice(at) });
  return parts;
}
const attr = (attrs, name) => { const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(attrs ?? ""); return m ? (m[1] ?? m[2] ?? m[3]) : null; };
const hasAttr = (attrs, name) => new RegExp(`(?:^|\\s)${name}(?:\\s|=|$)`, "i").test(attrs ?? "");
function attrsToObject(attrs) {
  const out = {};
  for (const m of String(attrs ?? "").matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return out;
}

/** Rewrite selectors so a page's `:root`/`html`/`body` rules apply to the specimen wrappers in the shadow root. */
export function scopeCss(css) {
  const fonts = [];
  // Pull @font-face blocks out: fonts declared inside a shadow root are not loaded, so they go to the document.
  css = css.replace(/@font-face\s*\{[^}]*\}/gi, block => { fonts.push(block); return ""; });
  let out = "", depthSel = "", i = 0;
  // Walk the stylesheet; rewrite only the selector text that precedes each "{" (not declarations, strings or at-rule preludes).
  while (i < css.length) {
    const open = css.indexOf("{", i), close = css.indexOf("}", i);
    if (open === -1 && close === -1) { out += css.slice(i); break; }
    if (close !== -1 && (open === -1 || close < open)) { out += css.slice(i, close + 1); i = close + 1; continue; }
    const head = css.slice(i, open);
    const cut = Math.max(head.lastIndexOf(";"), -1);
    const before = head.slice(0, cut + 1), selector = head.slice(cut + 1);
    const isAt = /^\s*@/.test(selector);
    out += before + (isAt ? selector : selector
      .replace(/(^|[\s,>+~(])(:root)(?![\w-])/g, "$1.g3sp-html")
      .replace(/(^|[\s,>+~(])html(?![\w-])/gi, "$1.g3sp-html")
      .replace(/(^|[\s,>+~(])body(?![\w-])/gi, "$1.g3sp-body")) + "{";
    i = open + 1;
    void depthSel;
  }
  out = out.replace(/\b100(d|s|l)?vh\b/g, "var(--g3sp-vh,100vh)").replace(/\b100(d|s|l)?vw\b/g, "var(--g3sp-vw,100vw)");
  return { css: out, fonts };
}

/** Read a local file referenced by a page, relative to the page's repository directory. */
const localRef = (repoRoot, srcRel, ref) => {
  if (!ref || /^(?:[a-z]+:|\/\/|#)/i.test(ref)) return null;
  const file = join(repoRoot, posix.normalize(posix.join(posix.dirname(srcRel), ref.split("?")[0].split("#")[0])));
  return existsSync(file) ? file : null;
};

/** A standalone page -> specimen content: scoped CSS, document-level fonts, body markup and ordered scripts. */
export function extractSpecimen(repoRoot, srcRel, html) {
  const htmlAttrs = attrsToObject(/<html\b([^>]*)>/i.exec(html)?.[1]);
  const bodyMatch = /<body\b([^>]*)>/i.exec(html);
  const bodyAttrs = attrsToObject(bodyMatch?.[1]);
  const title = textOf(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");
  const parts = scanHtml(html);
  const styles = [], now = [], later = [];
  let markup = "", inBody = !bodyMatch;
  for (const p of parts) {
    if (p.type === "text") {
      let text = p.body;
      if (!inBody) {
        const b = /<body\b[^>]*>/i.exec(text);
        if (!b) continue;
        inBody = true; text = text.slice(b.index + b[0].length);
      }
      markup += text.replace(/<\/body\s*>[\s\S]*$/i, "").replace(/<\/html\s*>/i, "");
    } else if (p.type === "style") styles.push(p.body);
    else if (p.type === "link") {
      if (/stylesheet/i.test(attr(p.attrs, "rel") ?? "")) { const f = localRef(repoRoot, srcRel, attr(p.attrs, "href")); if (f) styles.push(readFileSync(f, "utf8")); }
    } else {
      const type = (attr(p.attrs, "type") ?? "").toLowerCase();
      if (type && !/^(?:text\/javascript|module|application\/javascript)$/.test(type)) { if (inBody || attr(p.attrs, "id")) markup += `<script${p.attrs}>${p.body}</script>`; continue; }
      const src = attr(p.attrs, "src");
      const code = src ? (f => (f ? readFileSync(f, "utf8") : null))(localRef(repoRoot, srcRel, src)) : p.body;
      if (code === null) throw new Error(`${srcRel}: script ${src} is not in the repository`);
      // Module scripts share the page scope like classic ones; top-level `export` keywords have no importer here.
      const body = type === "module" ? code.replace(/^(\s*)export\s+(?=(?:async\s+)?function|const|let|var|class)/gm, "$1").replace(/^\s*export\s*\{[^}]*\};?\s*$/gm, "") : code;
      if (type === "module" && /^\s*import\s/m.test(body)) throw new Error(`${srcRel}: module script ${src ?? "inline"} imports other modules`);
      (type === "module" || hasAttr(p.attrs, "defer") ? later : now).push({ name: src ?? `inline-${now.length + later.length}`, code: body });
    }
  }
  const scoped = styles.map(scopeCss);
  return {
    title, htmlAttrs, bodyAttrs,
    css: scoped.map(s => s.css).join("\n"),
    fonts: scoped.flatMap(s => s.fonts).join("\n"),
    html: unlinkUpstream(unlinkPrivate(markup.trim())),
    scripts: [...now, ...later],
  };
}

/** A prose page -> article HTML (styles, scripts and inline presentation removed) and its outline. Local images
 * are listed in `assets` ([repository file, bundle path]) and referenced through `{{gui3-base}}` (filled at runtime). */
export function extractDoc(html, { title, repoRoot, srcRel, route } = {}) {
  const body = (/<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html) ?? /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(html) ?? [null, html])[1];
  let article = scanHtml(body).filter(p => p.type === "text").map(p => p.body).join("")
    .replace(/<\/?(?:html|head|body|meta|title|main)\b[^>]*>/gi, "")
    .replace(/\s(?:style|bgcolor|color|width|height|align)="[^"]*"/gi, "")
    .replace(/\son[a-z]+="[^"]*"/gi, "");
  const assets = [];
  if (repoRoot && srcRel && route) article = article.replace(/\bsrc="([^"]+)"/gi, (whole, ref) => {
    const file = localRef(repoRoot, srcRel, ref);
    if (!file) return whole;
    const target = posix.normalize(posix.join(posix.dirname(route), ref.split("?")[0]));
    assets.push([file, target]);
    return `src="{{gui3-base}}${target}"`;
  });
  return { ...finishDoc(unlinkUpstream(unlinkPrivate(article)), title ?? textOf(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "")), assets };
}

/** Give every h1..h3 a stable id and collect the outline the Inspector shows as its TOC. */
export function finishDoc(article, title) {
  const outline = [], used = new Set();
  article = article.replace(/<h([1-3])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (whole, level, attrs, inner) => {
    let id = attr(attrs, "id") ?? slug(inner);
    while (used.has(id)) id += "-x";
    used.add(id);
    outline.push({ level: Number(level), id, text: textOf(inner) });
    return `<h${level}${attrs.replace(/\sid="[^"]*"/i, "")} id="${esc(id)}">${inner}</h${level}>`;
  });
  return { title, html: article.trim(), outline };
}

/** Minimal Markdown (headings, paragraphs, lists, tables, code, emphasis, links) for the Latest Standard index. */
export function markdownToHtml(md, link = href => href) {
  const inline = s => esc(s)
    .replace(/\\\|/g, "|").replace(/\\([\\`*_{}\[\]()#+\-.!])/g, "$1")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|\W)\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (m, text, href) => { const to = link(href.replace(/&amp;/g, "&")); return to ? `<a href="${esc(to)}">${text}</a>` : `<span class="g3doc-offline">${text}</span>`; });
  const lines = md.replace(/\r/g, "").split("\n");
  const out = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (/^```/.test(line)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push(`<pre><code>${esc(buf.join("\n"))}</code></pre>`); continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2].replace(/\*\*/g, ""))}</h${h[1].length}>`); i++; continue; }
    if (/^\|/.test(line) && /^\|?\s*:?-{2,}/.test(lines[i + 1] ?? "")) {
      const cells = l => l.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim());
      const head = cells(line); i += 2; const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push(`<table><thead><tr>${head.map(c => `<th scope="col">${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      continue;
    }
    if (/^\s*(?:[-*+]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line), items = [];
      while (i < lines.length && /^\s*(?:[-*+]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*(?:[-*+]|\d+\.)\s+/, ""));
      out.push(`<${ordered ? "ol" : "ul"}>${items.map(t => `<li>${inline(t)}</li>`).join("")}</${ordered ? "ol" : "ul"}>`);
      continue;
    }
    if (/^>\s?/.test(line)) { const buf = []; while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, "")); out.push(`<blockquote><p>${inline(buf.join(" "))}</p></blockquote>`); continue; }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(?:#{1,6}\s|```|\||\s*(?:[-*+]|\d+\.)\s|>)/.test(lines[i])) buf.push(lines[i++]);
    if (!buf.length) { out.push(`<p>${inline(lines[i++])}</p>`); continue; }
    out.push(`<p>${inline(buf.join(" "))}</p>`);
  }
  return out.join("\n");
}

export const itemId = route => sovereign(route).replace(/\.html$/, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
export { basename, dirname };
