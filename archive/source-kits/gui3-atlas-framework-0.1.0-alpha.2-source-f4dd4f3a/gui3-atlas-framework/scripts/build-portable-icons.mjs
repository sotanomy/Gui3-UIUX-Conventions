import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { ATLAS_FONT_PROVENANCE, buildPortableAtlasIconCss, verifyAtlasIcons } from "../dist/atlas-icons/index.js";

const source = new URL("../src/atlas-icons/", import.meta.url);
const output = new URL("../dist/atlas-icons/portable.css", import.meta.url);
const [css, font] = await Promise.all([
  readFile(new URL("custom-icons.css", source), "utf8"),
  readFile(new URL("custom-icons.woff2", source)),
]);
const sha256 = createHash("sha256").update(font).digest("hex");
if (font.length !== 107884 || sha256 !== ATLAS_FONT_PROVENANCE.woff2Sha256) {
  throw new Error("GUI3 6.5.2 WOFF2 does not match the reviewed font");
}
const style = buildPortableAtlasIconCss(css, font.toString("base64"), undefined, ".gui3-root.g3af-shell");
const result = verifyAtlasIcons({
  customIconsCss: style,
  requireInlinedFontUrl: true,
  observedWoff2Sha256: sha256,
});
if (!result.ok) throw new Error(JSON.stringify(result.issues));
await writeFile(output, style);
console.log("GUI3 Icon Atlas 6.5.2 WOFF2 verified and embedded", sha256);
