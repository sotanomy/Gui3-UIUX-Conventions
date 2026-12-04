import type { ColorTheme } from "../theme/color-theme";
import { version } from "../../package.json";

export const atlasVersion = version;
export const releaseTag = "release/containers-v0.1.0";
export const githubReleaseUrl =
  "https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/tag/release/containers-v0.1.0";
const githubReleaseDownloads =
  "https://github.com/duongtu-codex/Gui3-UIUX-Conventions/releases/download/release/containers-v0.1.0";
const publishedSite = "https://ui-container-atlas.duongtu.chatgpt.site";

function distribution() {
  return document.querySelector<HTMLMetaElement>('meta[name="atlas-distribution"]')?.content;
}

export function isStandalone() {
  return distribution() === "standalone";
}

export function releaseFilename(kind: "source" | "html" | "standalone") {
  const suffix = kind === "standalone" ? ".html" : `-${kind}.zip`;
  return `ui-container-atlas-v${atlasVersion}${suffix}`;
}

export function releaseFile(kind: "source" | "html" | "standalone") {
  const filename = releaseFilename(kind);
  const mode = distribution();
  if (mode === "sibling") return `./${filename}`;
  return mode ? `${githubReleaseDownloads}/${filename}` : `./downloads/${filename}`;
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
