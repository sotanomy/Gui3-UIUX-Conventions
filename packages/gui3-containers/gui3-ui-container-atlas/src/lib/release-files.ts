import type { ColorTheme } from "../theme/color-theme";
import { version } from "../../package.json";

export const atlasVersion = version;
const publishedSite = "https://ui-container-atlas.duongtu.chatgpt.site";

function distribution() {
  return document.querySelector<HTMLMetaElement>('meta[name="atlas-distribution"]')?.content;
}

export function isStandalone() {
  return distribution() === "standalone";
}

export function releaseFile(kind: "source" | "html" | "standalone") {
  const base = distribution() ? publishedSite : ".";
  const suffix = kind === "standalone" ? ".html" : `-${kind}.zip`;
  return `${base}/downloads/ui-container-atlas-v${atlasVersion}${suffix}`;
}

export function staticCatalogRoot(theme: ColorTheme) {
  const base = isStandalone() ? publishedSite : ".";
  return `${base}/html${theme === "light" ? "" : "/" + theme}`;
}

export function staticStateUrl(nodeId: string, stateId: string, theme: ColorTheme) {
  return `${staticCatalogRoot(theme)}/pages/${encodeURIComponent(nodeId)}/${encodeURIComponent(stateId)}.html`;
}

export function shareableWorkbenchUrl() {
  return isStandalone() || location.protocol === "file:"
    ? publishedSite + "/"
    : location.origin + location.pathname;
}
