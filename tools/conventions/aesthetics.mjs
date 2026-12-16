#!/usr/bin/env node
// GUI3 aesthetic audit: every literal spacing, corner radius, font weight, letter spacing and shadow in the
// atlas sources must come from the Code-OSS 1.140.0 size registry (baseSizes.ts), the source of truth for
// GUI3's look. Token references (var(--gui3-*), var(--vscode-*)) pass; literals are checked against the ramps.
// Rules: packages/gui3-standards/docs/aesthetics.md. `node tools/conventions/aesthetics.mjs [--json]`.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));

// Code-OSS 1.140.0 src/vs/platform/theme/common/sizes/baseSizes.ts at 07f806f9.
export const SPACING_RAMP = Object.freeze([0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40]);
export const STROKE = 1; // strokeThickness: a hairline offset (border compensation) is allowed.
export const RADIUS_RAMP = Object.freeze([0, 2, 4, 6, 8, 12]); // xSmall..xLarge; circle is 50% or >= 999px
export const FONT_WEIGHTS = Object.freeze(["400", "600", "normal", "inherit"]);

/** Atlas sources: each atlas app, the atlas framework and the component packages the atlases render. */
export const SCOPE = Object.freeze([
  "atlases/apps",
  "packages/gui3-atlas-framework/core",
  "packages/gui3-atlas-framework/src",
  "packages/gui3-atlas-framework/component-atlas",
  ...["charts", "containers", "forms", "icons", "patterns", "primitives", "qa", "table", "tree", "workbench", "workbench-reviewer", "gallery"]
    .map((p) => `packages/gui3-${p}/src`),
  ...readdirSync(join(ROOT, "packages")).filter((p) => existsSync(join(ROOT, "packages", p, "atlas"))).map((p) => `packages/${p}/atlas`),
]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", "_site", "test-results", "tests", "__tests__", "fixtures", "vendor"]);
const SKIP_FILE = /(\.test\.|\.spec\.|\.d\.ts$|compiled\.css$|sizeTokens\.ts$)/;
/**
 * The VS Code shell replica copies Code-OSS's own pixels (modern tabs at 7 px, quick input at 10 px, the 700
 * pane-header weight) and is measured against Code-OSS by verify:workbench, so it is exempt: there VS Code itself
 * is the rule. packages/gui3-atlas-framework/workbench-1150 is left out of SCOPE for the same reason.
 */
export const REPLICA = Object.freeze(["packages/gui3-atlas-framework/core/workbench.css"]);

function* walk(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir).sort()) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (/\.(css|tsx|ts)$/.test(name) && !SKIP_FILE.test(name) && !REPLICA.some((r) => full.endsWith(r))) yield full;
  }
}

const PROPS = String.raw`padding(?:-?(?:top|right|bottom|left|inline|block)(?:-?(?:start|end))?)?|margin(?:-?(?:top|right|bottom|left|inline|block)(?:-?(?:start|end))?)?|gap|row-?gap|column-?gap|border-?radius|border-?(?:top|bottom)-?(?:left|right)-?radius|border-?(?:start|end)-?(?:start|end)-?radius|font-?weight|letter-?spacing|box-?shadow`;
const DECL = new RegExp(String.raw`(?<![\w-])(${PROPS})\s*:\s*("[^"\n]*"|'[^'\n]*'|\`[^\`\n]*\`|[^;,}\n]+)`, "gi");
const kind = (prop) => {
  const p = prop.toLowerCase().replace(/-/g, "");
  if (p.includes("radius")) return "radius";
  if (p === "fontweight") return "weight";
  if (p === "letterspacing") return "letter";
  if (p === "boxshadow") return "shadow";
  return "spacing";
};

/** Strip var()/calc()/env() and template expressions; what remains are literal tokens. */
function literalParts(value) {
  let v = value.trim().replace(/^['"`]|['"`]$/g, "").replace(/!important/g, "").trim();
  if (/\$\{|^[A-Za-z_$][\w.$]*\s*(?:[?&|(]|$)|\?|=>/.test(v) && !/^(?:normal|bold|bolder|lighter|auto|inherit|initial|none)$/i.test(v)) return null; // JS expression
  for (let prev = ""; prev !== v; ) { prev = v; v = v.replace(/(?:var|calc|env|min|max|clamp)\([^()]*\)/g, " "); }
  return v.split(/[\s/]+/).filter(Boolean);
}

const px = (tok) => {
  const m = /^(-?\d*\.?\d+)(px)?$/.exec(tok);
  return m ? Number(m[1]) : null;
};

export function auditText(rel, text) {
  const findings = [];
  const isTs = /\.tsx?$/.test(rel);
  for (const m of text.matchAll(DECL)) {
    const prop = m[1];
    if (/^[A-Z]/.test(prop)) continue; // an enum or constant name such as MARGIN, not a style property
    if (isTs && /-/.test(prop) && !/['"`]\s*$/.test(text.slice(Math.max(0, m.index - 200), m.index)) && !/\.css|<style|css`|`/.test(text.slice(Math.max(0, m.index - 4000), m.index))) continue;
    const k = kind(prop);
    const raw = m[2];
    const parts = literalParts(raw);
    if (!parts) continue;
    const line = text.slice(0, m.index).split("\n").length;
    const report = (message) => findings.push({ rule: `GUI3-AES/${k}`, path: rel, line, message: `${prop}: ${raw.trim()} · ${message}` });
    if (k === "spacing") {
      const bad = parts.map(px).filter((n) => n !== null && !SPACING_RAMP.includes(Math.abs(n)) && Math.abs(n) !== STROKE && !(Math.abs(n) > 40 && Math.abs(n) % 4 === 0));
      if (bad.length) report(`off the spacing ramp (${SPACING_RAMP.join(", ")})`);
    } else if (k === "radius") {
      const bad = parts.filter((t) => t !== "50%" && !/^(?:inherit|initial|unset)$/.test(t)).map(px).filter((n) => n !== null && !RADIUS_RAMP.includes(n) && n < 999);
      if (bad.length) report(`off the corner-radius ramp (${RADIUS_RAMP.join(", ")}, circle)`);
    } else if (k === "weight") {
      const t = parts.join(" ").toLowerCase();
      if (t && !FONT_WEIGHTS.includes(t)) report("font weights are 400 and 600 only");
    } else if (k === "letter") {
      const t = parts.join(" ");
      if (t && !/^(?:0|0px|0em|normal|inherit)$/.test(t)) report("letter spacing stays at the font's default");
    } else if (k === "shadow") {
      const t = raw.trim().replace(/^['"`]|['"`]$/g, "");
      // A drop shadow (non-inset, with blur or offset) must come from an elevation token; inset markers and
      // 0 0 0 Npx rings draw indicators and focus, not depth.
      const layers = t.split(/,(?![^(]*\))/).map((s) => s.trim()).filter(Boolean);
      const drop = layers.filter((l) => !/^(?:none|inherit|initial|unset)$/i.test(l) && !/^inset\b/i.test(l) && !/^var\(--(?:gui3|vscode|ip)-[\w-]*(?:shadow|elevation)[\w-]*/i.test(l) && !/^0(?:px)?\s+0(?:px)?\s+0(?:px)?\s/.test(l) && !/^var\(/.test(l));
      if (drop.length) report("drop shadows come from an elevation token and belong to overlays");
    }
  }
  return findings;
}

export function audit(root = ROOT, scope = SCOPE) {
  const findings = [];
  let files = 0;
  for (const dir of scope) for (const full of walk(join(root, dir))) {
    files++;
    const rel = relative(root, full).split(sep).join("/");
    findings.push(...auditText(rel, readFileSync(full, "utf8")));
  }
  return { files, findings };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { files, findings } = audit();
  if (process.argv.includes("--json")) console.log(JSON.stringify({ files, findings }, null, 2));
  else {
    for (const f of findings) console.log(`${f.rule} ${f.path}:${f.line} ${f.message}`);
    console.log(`${findings.length} aesthetic findings in ${files} atlas source files.`);
  }
  process.exitCode = findings.length ? 1 : 0;
}
