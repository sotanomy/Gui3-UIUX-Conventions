import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const text = name => readFileSync(path.join(root, name), "utf8");
const base64 = name => readFileSync(path.join(root, name)).toString("base64");
const template = name => text("generator/standalone/" + name);
const inlineJson = value => JSON.stringify(value).replaceAll("<", "\\u003c");

function fill(template, values) {
  return template.replace(/@@([A-Z_0-9]+)@@/g, (placeholder, key) => {
    if (!Object.hasOwn(values, key)) throw new Error("Missing atlas asset " + placeholder);
    return values[key];
  });
}

const fontWoff2 = base64("public/fonts/custom-icons.woff2");
const version = text("VERSION").trim();
const findings = text(`research/workspace-icon-findings-v${version}.md`);
const resources = {
  tsx: text("src/components/Icon.tsx"),
  typedTsx: text("src/components/Gui3Icon.tsx"),
  ids: text("src/catalog/icon-ids.ts"),
  slots: text("src/components/icon.css"),
  fontCss: text("public/fonts/custom-icons.css"),
  dtcg: text("tokens/gui3-icon-tokens.dtcg.json"),
  sbom: text("sbom/gui3-icon-atlas-v6.5.0.spdx.json"),
  vsCode: text("packages/vscode-gui3-icons/package.json"),
  iconify: text("public/fonts/iconify-atlas.json"),
  findings,
};
const script = fill(template("workbench.js"), {
  GLYPHS: inlineJson(JSON.parse(text("src/catalog/glyphs.json"))),
  CONTAINERS: inlineJson(JSON.parse(text("src/catalog/containers.json"))),
  RESOURCES: inlineJson(resources),
  FINDINGS_B64: Buffer.from(findings).toString("base64"),
  PANE_LAYOUT_JS: text("src/lib/pane-layout.js").replace("export function installPaneLayout", "function installPaneLayout"),
  DOWNLOADS_JS: template("downloads.js"),
  STANDARDS_JS: template("standards.js"),
});
if (/<\/script\s*>/i.test(script)) throw new Error("Closing tag inside standalone script");
const css = [
  fill(template("artwork.css"), { FONT_WOFF2: fontWoff2 }),
  template("workbench.css"), template("standards.css"), template("desktop.css"), template("collection.css"), template("layout.css"),
].join("\n");
const licenses = [text("THIRD-PARTY-NOTICES.md"), ...["GitHub-Light-Default-LICENSE.txt", "One-Dark-Pro-LICENSE.txt", "codicons-LICENSE.txt"]
  .map(file => text("public/licenses/" + file))].join("\n");
if (/<\/script\b/i.test(licenses)) throw new Error("Closing tag inside standalone notices");
const html = fill(template("shell.html"), {
  STYLE: css,
  SLOTS: resources.slots,
  TOKENS: text("src/styles/themes/gui3-tokens.css"),
  LICENSES: licenses,
  FONT_WOFF2: fontWoff2, FONT_TTF: base64("public/fonts/custom-icons.ttf"),
  SCRIPT: script,
});
const filename = `gui3-app-icon-atlas-v${version}.html`;
mkdirSync(path.join(root, "dist"), { recursive: true });
writeFileSync(path.join(root, "dist", filename), html);
console.log("Built " + filename);
