#!/usr/bin/env node
// Copies the one N02 font from @gui3/icons into dist/ (GUI3-LAW-003: this extension keeps no committed .woff2).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const here = new URL("../", import.meta.url);
const require = createRequire(import.meta.url);
const candidates = [];
try { candidates.push(require.resolve("@gui3/icons/fonts/custom-icons.woff2")); } catch { /* not installed: use the sibling workspace */ }
candidates.push(fileURLToPath(new URL("../gui3-icons/fonts/custom-icons.woff2", here)));
const font = candidates.find(existsSync);
if (!font) { console.error("@gui3/product-icons: @gui3/icons/fonts/custom-icons.woff2 not found"); process.exit(1); }
mkdirSync(new URL("dist/", here), { recursive: true });
copyFileSync(font, new URL("dist/custom-icons.woff2", here));
console.log("@gui3/product-icons: dist/custom-icons.woff2 <- " + font);
