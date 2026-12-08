#!/usr/bin/env node
// Regenerates registry/icons.registry.json (file digests + glyph counts). `--check` exits 1 on drift.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const pkg = new URL("../", import.meta.url);
const FILES = ["fonts/custom-icons.woff2", "fonts/custom-icons.ttf", "fonts/custom-icons.css", "src/catalog/iconify-atlas.json", "src/catalog/glyphs.json",
  "tokens/gui3-icon-tokens.dtcg.json", "sbom/gui3-icon-atlas-v6.5.0.spdx.json", "rust/gui3_icon.rs"];
const glyphs = JSON.parse(readFileSync(new URL("src/catalog/glyphs.json", pkg), "utf8"));
const specimens = ["chip-register-db-inspector", "codeoss-compact-40px-toolbar", "codicon-action-toolbar", "gui3-knowledge-vault", "ime-quickpick-palette",
  "line-fill-dock-tabs", "marvell-odsp-link-console", "marvell-osfp-lane-diag", "slot-density-inspector", "tree-disclosure-row"];
const registry = {
  schemaVersion: 1, node: "N02", package: "@gui3/icons", version: "6.5.2", stage: "standard",
  glyphCount: glyphs.length, commercialCount: glyphs.filter(g => g.tier === "commercial-oss").length,
  marvellRange: "U+F600-U+F647",
  aliases: { "@gui3/icons-meta": "./meta", "@gui3/icons-font": "./font", "@gui3/icons-svg": "./svg", "@gui3/fonts": "./fonts" },
  entries: [
    { name: "Gui3Icon", subpath: ".", kind: "component" }, { name: "Icon", subpath: ".", kind: "component" },
    { name: "ICON_ID", subpath: "./icon-ids", kind: "table" }, { name: "svgPaths", subpath: "./svg", kind: "data" },
  ],
  specimens: [...specimens.map(id => ({ id, source: `specimens/${id}/Specimen.tsx` })), { id: "icons-atlas", source: "atlas/pane.tsx" }],
  files: FILES.map(path => ({ path, sha256: createHash("sha256").update(readFileSync(new URL(path, pkg))).digest("hex") })),
};
const text = JSON.stringify(registry, null, 2) + "\n";
const target = new URL("registry/icons.registry.json", pkg);
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== text) { console.error("registry/icons.registry.json is stale: node scripts/write-registry.mjs"); process.exit(1); }
} else writeFileSync(target, text);
