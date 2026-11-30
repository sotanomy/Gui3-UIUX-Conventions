import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const webviewSeed: NodeSeed = {
  id: "codeoss.webview",
  app: "codeoss",
  title: "Webview / Custom Content",
  group: "Editors",
  pattern: "editor",
  description:
    "Custom HTML for capabilities beyond native extension surfaces; a Webview View can also live in a View Container.",
  purpose:
    "Use only when native surfaces are insufficient. Honor host themes and accessibility; do not duplicate Settings or unrelated promotional UI.",
  states: [
    "default",
    "loading",
    "ready",
    "narrow",
    "error",
    "keyboard-focus",
    "high-contrast",
  ],
  elementNames: [
    "Webview content region",
    "Themed custom content",
    "Local content actions",
    "Local content feedback",
  ],
  sources: [
    {
      title: "Webviews guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/webviews",
    },
  ],
  implementation:
    "Use the host workbench contract; no direct extension API is implied for internal layout containers.. Use only when native surfaces are insufficient. Honor host themes and accessibility; do not duplicate Settings or unrelated promotional UI.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
