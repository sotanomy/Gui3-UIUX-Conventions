// `@gui3/<name>[/sub]` -> this checkout's package source. Shared by the gallery workbench build and the
// separated-atlas build, so an atlas can import a shipped package (for example @gui3/containers) from source.
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packages = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export const OVERRIDES = {
  "@gui3/atlas-framework/specimen-pane": "gui3-atlas-framework/atlas/SpecimenPane.tsx",
  "@gui3/icons/icon.css": "gui3-icons/src/components/icon.css",
  "@gui3/tokens/tokens.css": "gui3-tokens/dist/tokens.css",
  "@gui3/ux-core/dom": "gui3-ux-core/src/dom/index.js",
  "@gui3/ux-core/icons": "gui3-ux-core/src/Icon.js",
  "@gui3/echarts-offline-bridge": "gui3-echarts-offline-bridge/index.js",
};
const EXT = [".tsx", ".ts", ".js", ".mjs"];
/** `@gui3/<name>[/sub]` -> workspace source file, or null. */
export function resolveWorkspace(spec) {
  if (OVERRIDES[spec]) return join(packages, OVERRIDES[spec]);
  const m = /^@gui3\/([a-z0-9-]+)(\/.*)?$/.exec(spec);
  if (!m) return null;
  const dir = join(packages, `gui3-${m[1]}`), sub = m[2] ?? "";
  const candidates = sub === "" ? EXT.map(e => `src/index${e}`) : [
    ...(/\.(css|json)$/.test(sub) ? [`src${sub}`, sub.slice(1)] : []),
    ...EXT.map(e => `src${sub}${e}`), ...EXT.map(e => `src${sub}/index${e}`), ...EXT.map(e => `src/components${sub}${e}`),
  ];
  return candidates.map(c => join(dir, c)).find(existsSync) ?? null;
}
