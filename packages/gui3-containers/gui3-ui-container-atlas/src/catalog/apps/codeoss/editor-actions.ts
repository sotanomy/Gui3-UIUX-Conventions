import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const editorActionsSeed: NodeSeed = {
  id: "codeoss.editor-actions",
  app: "codeoss",
  title: "Editor Actions",
  group: "Editors",
  pattern: "toolbar",
  description:
    "Contextual actions in the editor toolbar, with secondary commands in overflow.",
  purpose:
    "Prefer one contributed icon action, use host icons, and keep secondary actions in overflow. Scope visibility to appropriate editor contexts.",
  states: [
    "default",
    "hover",
    "focus",
    "disabled",
    "overflow-open",
    "context-hidden",
  ],
  elementNames: [
    "Editor action toolbar",
    "Primary icon action",
    "Split editor action",
    "Editor overflow menu",
  ],
  sources: [
    {
      title: "Editor Actions guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/editor-actions",
    },
  ],
  implementation:
    "contributes.menus['editor/title'] + contributes.commands. Prefer one contributed icon action, use host icons, and keep secondary actions in overflow. Scope visibility to appropriate editor contexts.",
  tokens: ["focusBorder", "foreground", "editor.background"],
  code: '{\n  "contributes": {\n    "commands": [\n      {\n        "command": "atlas.inspect",\n        "title": "Inspect UI Container",\n        "icon": "$(inspect)"\n      }\n    ],\n    "menus": {\n      "editor/title": [\n        {\n          "command": "atlas.inspect",\n          "when": "resourceExtname == .ui-spec",\n          "group": "navigation"\n        }\n      ]\n    }\n  }\n}',
};
