#!/usr/bin/env node
// Review a UI against the GUI3 conventions and recommend what to fix first. Three inputs:
//
//   node tools/conventions/ui-review.mjs page.html            source checks (suggest's lint + the aesthetic ramps)
//   node tools/conventions/ui-review.mjs page.html --render   + measured in Chromium at 960 and 320 px, axe, screenshots
//   node tools/conventions/ui-review.mjs https://…/page/ --render
//   node tools/conventions/ui-review.mjs screenshot.png       the visual rubric to apply to the picture
//   node tools/conventions/ui-review.mjs --rubric             the visual rubric alone
//
// Source checks need nothing installed. --render needs `npm ci` and `npx playwright install chromium`.
// Machine findings carry a severity and the rule they break; the visual rubric covers what only an eye can judge
// (a model reading the screenshot, or a person). The skill that drives it is .claude/skills/gui3-ui-review/SKILL.md.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { auditText, RADIUS_RAMP } from "./aesthetics.mjs";
import { lint, LINT_RULES, lookup, ROOT } from "./gui3-conventions.mjs";
import { NOT_CHECKABLE, RENDER_RULES, SOURCE_SEVERITY, VISUAL_RUBRIC } from "./review-rules.mjs";

export { NOT_CHECKABLE, RENDER_RULES, VISUAL_RUBRIC };

const CLI = "node tools/conventions/ui-review.mjs";
export const SEVERITIES = ["blocker", "major", "minor"];
const RENDER = Object.fromEntries(RENDER_RULES.map((r) => [r.id, r]));

// ---------------------------------------------------------------------------------------------- source review

/** suggest's line checks plus the aesthetic ramps, as one list with severities. */
export function reviewSource(source, { file = "input.html" } = {}) {
  const lintRefs = Object.fromEntries(LINT_RULES.map((r) => [r.id, r.refs]));
  const findings = lint(source, { file }).map((f) => ({ ...f, where: `line ${f.line}`, severity: SOURCE_SEVERITY[f.rule] ?? "minor", refs: lintRefs[f.rule] }));
  // The inlined tokens sheet defines the values; blank it so line numbers stay true and its literals don't count.
  const page = source.replace(/<style\b[^>]*data-gui3-tokens[^>]*>[\s\S]*?<\/style>/gi, (m) => m.replace(/[^\n]/g, ""));
  const sized = new Set(findings.filter((f) => f.rule === "literal-size").map((f) => f.line));
  for (const a of auditText(file, page)) {
    if (a.rule === "GUI3-AES/spacing" && sized.has(a.line)) continue; // already reported as a literal size
    const kind = a.rule.split("/")[1];
    const refs = { spacing: ["aesthetics-spacing-rhythm"], radius: ["aesthetics-corner-radius"], weight: ["aesthetics-type"], letter: ["aesthetics-type"], shadow: ["aesthetics-elevation"] }[kind];
    const severity = kind === "shadow" ? "major" : "minor";
    findings.push({ line: a.line, where: `line ${a.line}`, rule: a.rule, severity, refs, message: a.message, fix: "Use a --gui3-* role from the Code-OSS ramp (packages/gui3-standards/docs/aesthetics.md)." });
  }
  return findings.sort((a, b) => a.line - b.line);
}

// ---------------------------------------------------------------------------------------------- render review

/** Runs inside the page. Returns raw measurements; kept free of closures so Playwright can serialise it. */
function measurePage(ramp) {
  const root = document.querySelector(".gui3-root") ?? document.documentElement;
  const cssVar = (name) => {
    const probe = document.createElement("div");
    probe.style.cssText = `position:absolute;visibility:hidden;height:var(${name});background:var(${name})`;
    root.appendChild(probe);
    const cs = getComputedStyle(probe);
    const out = { px: parseFloat(cs.height) || 0, color: cs.backgroundColor };
    probe.remove();
    return out;
  };
  const has = (name) => getComputedStyle(root).getPropertyValue(name).trim() !== "";
  const expect = {
    control: has("--gui3-control-height") ? cssVar("--gui3-control-height").px : 0,
    row: has("--gui3-table-row-height") ? cssVar("--gui3-table-row-height").px : 0,
    toolbar: has("--gui3-toolbar-height") ? cssVar("--gui3-toolbar-height").px : 0,
    target: has("--gui3-action-target-size") ? cssVar("--gui3-action-target-size").px : 0,
    accent: has("--gui3-button-bg") ? cssVar("--gui3-button-bg").color : "",
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && !el.closest("dialog:not([open]), [hidden]");
  };
  const name = (el) => {
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && parts.length < 3 && e !== document.body; e = e.parentElement) {
      let s = e.tagName.toLowerCase();
      if (e.id) { parts.unshift(`${s}#${e.id}`); break; }
      const cls = [...e.classList].slice(0, 2).join(".");
      if (cls) s += `.${cls}`;
      parts.unshift(s);
    }
    return parts.join(" > ");
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const overlay = (el) => el.closest("dialog, [role=dialog], [role=alertdialog], [role=menu], [role=listbox], [role=tooltip], [popover], .menu, .tooltip, [class*=popover], [class*=dropdown], [class*=toast], [class*=notification]");
  const all = [...document.body.querySelectorAll("*")].filter(visible);
  const hits = [];
  const hit = (rule, el, message) => hits.push({ rule, where: name(el), message });
  const near = (a, b) => Math.abs(a - b) <= 1;

  const se = document.scrollingElement;
  const page = { scrollX: se.scrollWidth > se.clientWidth + 1, scrollY: se.scrollHeight > innerHeight + 1, width: se.scrollWidth, height: se.scrollHeight };

  for (const el of all) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    if (ownText(el)) {
      const fs = parseFloat(cs.fontSize);
      if (fs < 11.5) hit("render-font-size", el, `text at ${fs} px`);
      else if (fs > 13.5 && !overlay(el)) hit("render-heading", el, `text at ${fs} px, larger than the 13 px body`);
      if (!["400", "600"].includes(cs.fontWeight)) hit("render-weight", el, `font weight ${cs.fontWeight}`);
      if (cs.letterSpacing !== "normal" && parseFloat(cs.letterSpacing) !== 0) hit("render-weight", el, `letter spacing ${cs.letterSpacing}`);
    }
    const isButton = tag === "button" || el.getAttribute("role") === "button" || (tag === "input" && ["button", "submit", "reset"].includes(el.type));
    const isField = (tag === "input" && !["checkbox", "radio", "range", "hidden", "button", "submit", "reset", "color", "file"].includes(el.type)) || tag === "select";
    const label = (el.innerText || el.value || "").trim();
    const iconOnly = isButton && !label && el.querySelector("svg, img, i, [class*=icon], [class*=codicon]");
    if (expect.control && (isField || (isButton && label)) && !el.closest("tbody tr, [role=row]") && !near(r.height, expect.control) && !(cs.display === "inline" || r.height > expect.control * 2.2)) {
      hit("render-control-height", el, `${Math.round(r.height)} px high, the role is ${expect.control} px`);
    }
    if (iconOnly) {
      if (Math.abs(r.width - r.height) > 2) hit("render-icon-target", el, `icon button ${Math.round(r.width)} × ${Math.round(r.height)} px is not square`);
      else if (expect.target && r.height < expect.target - 1) hit("render-icon-target", el, `icon button ${Math.round(r.height)} px, under the ${expect.target} px target`);
    }
    if (isButton && label && !overlay(el)) {
      const pr = el.parentElement.getBoundingClientRect();
      const pcs = getComputedStyle(el.parentElement);
      const inner = pr.width - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight);
      if (inner >= 240 && r.width >= inner * 0.9) hit("render-full-width-button", el, `button "${label.slice(0, 30)}" is ${Math.round(r.width)} px, the width of its container`);
      if (expect.accent && cs.backgroundColor === expect.accent) hits.push({ rule: "accent-count", where: name(el), message: label.slice(0, 30) });
    }
    if ((isButton || isField) && parseFloat(cs.borderTopLeftRadius) >= r.height / 2 - 1 && r.width > r.height * 1.4) hit("render-pill", el, `pill-shaped ${isButton ? "button" : "field"} (radius ${cs.borderTopLeftRadius})`);
    else {
      for (const c of ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"]) {
        const v = parseFloat(cs[c]);
        if (v && !ramp.includes(Math.round(v)) && v < Math.min(r.width, r.height) / 2 - 1 && !cs[c].includes("%")) { hit("render-radius", el, `corner radius ${cs[c]}`); break; }
      }
    }
    if (cs.boxShadow !== "none" && !overlay(el)) {
      const drop = cs.boxShadow.split(/,(?![^(]*\))/).filter((l) => !/inset/.test(l) && !/^\s*(rgba?\([^)]*\)\s*)?0px 0px 0px/.test(l.trim()) && !/0px 0px 0px\s+[\d.]+px\s*$/.test(l.trim()));
      if (drop.length) hit("render-shadow", el, `drop shadow on an in-flow surface (${cs.boxShadow.slice(0, 60)})`);
    }
    if (cs.maxWidth !== "none" && /^(main|section|div|article|form)$/.test(tag) && el.parentElement) {
      const pr = el.parentElement.getBoundingClientRect();
      const left = r.left - pr.left;
      const right = pr.right - r.right;
      if (pr.width - r.width > 120 && left > 40 && Math.abs(left - right) <= 2) hit("render-centred-column", el, `centred column ${Math.round(r.width)} px wide in ${Math.round(pr.width)} px`);
    }
  }

  // Rows: single-line interactive rows at the table-row role.
  if (expect.row) {
    for (const row of all.filter((e) => e.matches("tbody tr, [role=row]") && !e.closest("thead") && !e.querySelector("th, [role=columnheader]") && !e.closest("[role=tree]"))) {
      const h = row.getBoundingClientRect().height;
      if (!near(h, expect.row) && h < expect.row * 1.8) hit("render-row-height", row, `row ${Math.round(h)} px high, the role is ${expect.row} px`);
    }
  }
  // Toolbars: the outermost element named a toolbar.
  if (expect.toolbar) {
    const bars = all.filter((e) => e.getAttribute("role") === "toolbar" || [...e.classList].some((c) => /(^|[-_])toolbar$/i.test(c)));
    for (const bar of bars.filter((b) => !bars.some((o) => o !== b && o.contains(b)))) {
      const h = bar.getBoundingClientRect().height;
      if (h >= expect.toolbar * 1.5) hit("render-toolbar", bar, `toolbar ${Math.round(h)} px high: it wraps to a second line`);
      else if (!near(h, expect.toolbar)) hit("render-toolbar", bar, `toolbar ${Math.round(h)} px high, the role is ${expect.toolbar} px`);
    }
  }
  // Cards: three or more siblings that look like bordered, padded, rounded boxes.
  const groups = new Map();
  for (const el of all) {
    const cs = getComputedStyle(el);
    const boxed = (cs.boxShadow !== "none" || parseFloat(cs.borderTopWidth) > 0) && parseFloat(cs.borderTopLeftRadius) >= 6 && parseFloat(cs.paddingTop) >= 12 && el.getBoundingClientRect().height >= 48 && !/^(button|input|select|textarea|dialog)$/i.test(el.tagName);
    if (!boxed || !el.parentElement) continue;
    const key = el.parentElement;
    groups.set(key, [...(groups.get(key) ?? []), el]);
  }
  for (const [, els] of groups) if (els.length >= 3) hit("render-card", els[0], `${els.length} sibling cards`);

  return { expect, page, hits, title: document.title, density: root.getAttribute("data-gui3-density"), hasRoot: root !== document.documentElement };
}

function axePath() {
  const p = join(ROOT, "node_modules/axe-core/axe.min.js");
  return existsSync(p) ? p : null;
}

/** Opens the page in Chromium at each width and returns findings plus screenshot paths. */
export async function reviewRender(target, { widths = [960, 320], shots = "/tmp/gui3-ui-review", engine = "chromium", focusSteps = 12 } = {}) {
  let pw;
  try {
    pw = await import("@playwright/test");
  } catch {
    throw new Error("--render needs Playwright: run `npm ci` and `npx playwright install chromium` in the repository, or review the source and a screenshot instead.");
  }
  const url = /^https?:\/\//.test(target) ? target : pathToFileURL(resolve(target)).href;
  const stem = /^https?:/.test(target) ? new URL(target).pathname.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "page" : basename(target, extname(target));
  mkdirSync(shots, { recursive: true });
  const browser = await pw[engine].launch();
  const findings = [];
  const screenshots = [];
  const meta = {};
  try {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 720 } });
      await page.goto(url, { waitUntil: "load" });
      await page.waitForTimeout(150);
      const shot = join(shots, `${stem}-${width}.png`);
      await page.screenshot({ path: shot });
      screenshots.push(shot);
      const m = await page.evaluate(measurePage, RADIUS_RAMP);
      Object.assign(meta, { title: m.title, density: m.density, hasRoot: m.hasRoot, expect: m.expect });
      const at = (f) => ({ ...f, where: `${width} px · ${f.where}` });
      const accent = m.hits.filter((h) => h.rule === "accent-count");
      if (accent.length > 1) findings.push(at({ rule: "render-accent", where: accent.map((a) => a.where).slice(0, 3).join(", "), message: `${accent.length} accent-filled buttons: ${accent.map((a) => `"${a.message}"`).join(", ")}` }));
      // Report each rule once per width with a count and up to three places, so a page with 500 rows stays readable.
      const byRule = new Map();
      for (const h of m.hits.filter((h) => h.rule !== "accent-count")) byRule.set(h.rule, [...(byRule.get(h.rule) ?? []), h]);
      for (const [rule, list] of byRule) {
        // A 320 px pane: report only what a narrow pane changes, so 960 px findings are not doubled.
        if (width < 600 && !["render-toolbar", "render-full-width-button"].includes(rule)) continue;
        findings.push(at({ rule, where: list.slice(0, 3).map((h) => h.where).join("; "), message: `${list.length > 1 ? `${list.length} places, e.g. ` : ""}${list[0].message}` }));
      }
      if (m.page.scrollX) findings.push({ rule: "render-page-scroll", where: `${width} px · page`, message: `the page is ${m.page.width} px wide in a ${width} px pane`, severity: width < 600 ? "blocker" : "major" });
      if (m.page.scrollY && width >= 600) findings.push({ rule: "render-page-scroll-y", where: `${width} px · page`, message: `the page is ${m.page.height} px tall in a 720 px window` });

      if (width === widths[0]) {
        // Keyboard focus: Tab through the first controls and check each one shows a ring.
        const missing = [];
        for (let i = 0; i < focusSteps; i++) {
          await page.keyboard.press("Tab");
          const f = await page.evaluate(() => {
            const el = document.activeElement;
            if (!el || el === document.body) return null;
            const cs = getComputedStyle(el);
            const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 1) || (cs.boxShadow !== "none" && cs.boxShadow !== "");
            return { ring, tag: el.tagName.toLowerCase(), label: (el.getAttribute("aria-label") ?? el.innerText ?? "").trim().slice(0, 24) };
          });
          if (f && !f.ring) missing.push(`${f.tag}${f.label ? ` "${f.label}"` : ""}`);
        }
        if (missing.length) findings.push({ rule: "render-focus", where: `${width} px · keyboard`, message: `no visible focus ring on ${missing.length} of the first ${focusSteps} Tab stops: ${[...new Set(missing)].slice(0, 3).join(", ")}` });
        const axe = axePath();
        if (axe) {
          await page.addScriptTag({ path: axe });
          const result = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })).violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, target: v.nodes[0]?.target?.join(" ") ?? "" })));
          for (const v of result) findings.push({ rule: "render-a11y", where: `${width} px · ${v.target}`, message: `axe ${v.id} (${v.impact}, ${v.nodes} element${v.nodes === 1 ? "" : "s"}): ${v.help}`, severity: v.impact === "critical" ? "blocker" : v.impact === "serious" ? "major" : "minor" });
        } else meta.axe = "axe-core is not installed (npm ci), so contrast and names were not checked";
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
  return {
    findings: findings.map((f) => ({ ...f, severity: f.severity ?? RENDER[f.rule].severity, refs: RENDER[f.rule].refs, fix: RENDER[f.rule].fix })),
    screenshots,
    meta,
  };
}

// ---------------------------------------------------------------------------------------------- images

/** Width and height of a PNG, JPEG, GIF or WebP file, or null. */
export function imageSize(buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf.length > 10 && buf.toString("ascii", 0, 3) === "GIF") return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  if (buf.length > 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    if (chunk === "VP8L") { const b = buf.readUInt32LE(21); return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 }; }
    if (chunk === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    for (let i = 2; i + 9 < buf.length; ) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}

const IMAGE = /\.(png|jpe?g|gif|webp)$/i;

// ---------------------------------------------------------------------------------------------- report

const refText = (refs) => refs.map((r) => lookup(r)?.id ?? r).join(", ");

export function verdict(findings) {
  if (findings.some((f) => f.severity === "blocker")) return "FAIL";
  if (findings.some((f) => f.severity === "major")) return "NEEDS WORK";
  return findings.length ? "PASS WITH NOTES" : "PASS";
}

/** One recommendation per rule, most severe and most frequent first. */
export function recommendations(findings, limit = 5) {
  const by = new Map();
  for (const f of findings) by.set(f.rule, [...(by.get(f.rule) ?? []), f]);
  const rank = (list) => SEVERITIES.indexOf(list[0].severity) * 1000 - list.length;
  return [...by.values()].sort((a, b) => rank(a) - rank(b)).slice(0, limit)
    .map((list) => ({ rule: list[0].rule, severity: list[0].severity, count: list.length, fix: list[0].fix, refs: list[0].refs, where: list.slice(0, 3).map((f) => f.where) }));
}

function rubricText(withHeader = true) {
  const out = [];
  if (withHeader) out.push("Visual rubric: answer each item PASS, FAIL or CAN'T TELL from the picture. Quote what you see for every FAIL.");
  for (const r of VISUAL_RUBRIC) out.push(`${r.id} [${r.severity}] (${refText(r.refs)})`, `   Look at: ${r.look}`, `   Pass when: ${r.pass}`);
  return out.join("\n");
}

function printReport({ target, kind, findings, screenshots = [], meta = {}, image }) {
  const out = [`GUI3 UI review: ${target} (${kind})`];
  if (image) out.push(`Image ${image.width} × ${image.height} px. Read sizes against the 12 px label text: if labels look about 24 px tall, the picture is at 2x.`);
  if (meta.density !== undefined) out.push(`Root: ${meta.hasRoot ? ".gui3-root" : "no .gui3-root"}, density ${meta.density ?? "not set"}. Roles measured: control ${meta.expect?.control || "-"} px, row ${meta.expect?.row || "-"} px, toolbar ${meta.expect?.toolbar || "-"} px.`);
  if (findings) {
    out.push(`Machine verdict: ${verdict(findings)} (${SEVERITIES.map((s) => `${findings.filter((f) => f.severity === s).length} ${s}`).join(", ")})`, "");
    const recs = recommendations(findings);
    if (recs.length) {
      out.push("Fix first:");
      recs.forEach((r, i) => out.push(`${i + 1}. [${r.severity}] ${r.rule} ×${r.count}: ${r.fix}`, `   Rule: ${refText(r.refs)}. At: ${r.where.join("; ")}`));
      out.push("");
    }
    if (findings.length) {
      out.push("Findings:");
      for (const f of findings) out.push(`- [${f.severity}] ${f.rule} @ ${f.where}: ${f.message}`);
      out.push("");
    }
  }
  if (meta.axe) out.push(`Not run: ${meta.axe}.`);
  if (screenshots.length) out.push(`Screenshots (open each and apply the visual rubric): ${screenshots.join(", ")}`, "");
  if (kind !== "source" || screenshots.length) out.push(rubricText(), "");
  out.push(`Not checked here: ${NOT_CHECKABLE.filter((n) => !(screenshots.length && /320 px/.test(n))).join("; ")}.`);
  return out.join("\n");
}

// ---------------------------------------------------------------------------------------------- CLI

const HELP = `Review a UI against the GUI3 conventions.

  ${CLI} <file.html|.css|.tsx|->              source checks with severities and what to fix first
  ${CLI} <file.html|url> --render             + Chromium at 960 and 320 px, keyboard focus, axe, screenshots
          [--widths 960,320] [--shots dir] [--engine chromium|firefox]
  ${CLI} <image.png|.jpg|.webp|.gif>          the visual rubric to apply to the picture
  ${CLI} --rubric                             the visual rubric alone

  --json      machine-readable output     --strict    exit 1 when a blocker or major is found
  --as x.tsx  the file type of piped (-) source`;

export async function main(argv, { stdin = "" } = {}) {
  const flags = new Set(argv.filter((a) => /^--(json|strict|render|rubric|help)$/.test(a)));
  const opt = (k) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : undefined; };
  const valued = new Set(["--widths", "--shots", "--engine", "--as"]);
  const target = argv.find((a, i) => !a.startsWith("--") && !valued.has(argv[i - 1])) ?? (argv.includes("-") ? "-" : undefined);
  const json = flags.has("--json");
  if (flags.has("--help") || (!target && !flags.has("--rubric"))) return { code: target || flags.has("--help") ? 0 : 2, out: HELP };
  if (flags.has("--rubric")) return { code: 0, out: json ? JSON.stringify({ rubric: VISUAL_RUBRIC, notCheckable: NOT_CHECKABLE }, null, 2) : `${rubricText()}\n\nNot checkable from a picture: ${NOT_CHECKABLE.join("; ")}.` };

  if (IMAGE.test(target)) {
    const image = imageSize(readFileSync(target));
    if (json) return { code: 0, out: JSON.stringify({ target, kind: "image", image, rubric: VISUAL_RUBRIC, notCheckable: NOT_CHECKABLE }, null, 2) };
    return { code: 0, out: printReport({ target, kind: "image", image: image ?? { width: "?", height: "?" } }) };
  }

  const url = /^https?:\/\//.test(target);
  const file = target === "-" ? String(opt("as") ?? "input.html") : target;
  const findings = url ? [] : reviewSource(target === "-" ? stdin : readFileSync(target, "utf8"), { file });
  let screenshots = [];
  let meta = {};
  if (flags.has("--render")) {
    if (target === "-" || !/\.html?$/i.test(file) && !url) return { code: 2, out: "--render takes an .html file or an http(s) URL." };
    const widths = (opt("widths") ?? "960,320").split(",").map(Number).filter(Boolean);
    const r = await reviewRender(target, { widths, shots: opt("shots") ?? "/tmp/gui3-ui-review", engine: opt("engine") ?? "chromium" });
    findings.push(...r.findings);
    screenshots = r.screenshots;
    meta = r.meta;
  } else if (url) return { code: 2, out: "A URL needs --render." };
  const kind = flags.has("--render") ? "source + render" : "source";
  const fail = flags.has("--strict") && findings.some((f) => f.severity !== "minor");
  if (json) return { code: fail ? 1 : 0, out: JSON.stringify({ target, kind, verdict: verdict(findings), recommendations: recommendations(findings), findings, screenshots, meta, rubric: screenshots.length ? VISUAL_RUBRIC : undefined, notCheckable: NOT_CHECKABLE }, null, 2) };
  return { code: fail ? 1 : 0, out: printReport({ target, kind, findings, screenshots, meta }) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const argv = process.argv.slice(2);
  const stdin = argv.includes("-") ? readFileSync(0, "utf8") : "";
  main(argv, { stdin }).then(({ code, out }) => {
    process.stdout.write(`${out}\n`);
    process.exitCode = code;
  }, (err) => {
    process.stderr.write(`${err.message}\n`);
    process.exitCode = 2;
  });
}
