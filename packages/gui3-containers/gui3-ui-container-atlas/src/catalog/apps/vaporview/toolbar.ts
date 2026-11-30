import type { NodeSeed } from "../../helpers";

export const toolbarSeed: NodeSeed = {
  id: "vaporview.toolbar",
  app: "vaporview",
  title: "Waveform toolbar",
  group: "Actions",
  pattern: "toolbar",
  description:
    "Group waveform file actions, time-scale controls and edge navigation above the signal viewport.",
  purpose:
    "Keep frequent waveform commands close to the time viewport while preserving clear labels and keyboard access.",
  states: ["default", "hover", "keyboard-focus", "disabled", "overflow-open"],
  elementNames: [
    "Waveform command toolbar",
    "Trace file action",
    "Time zoom command",
    "Edge navigation command",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
    {
      title: "VS Code webview UX",
      url: "https://code.visualstudio.com/api/ux-guidelines/webviews",
    },
  ],
  evidence: "curated",
  implementation:
    "This authored toolbar belongs to the waveform content surface. Use the waveform renderer command API for zoom, fit and edge navigation. VS Code editor/title contributions place actions in the surrounding editor chrome; they do not inject buttons into this inner toolbar. Confirm upstream command names against the target Vaporview revision.",
  related: [
    "vaporview.waveform",
    "vaporview.markers",
    "codeoss.editor-actions",
  ],
  tokens: [
    "--vscode-foreground",
    "--vscode-toolbar-hoverBackground",
    "--vscode-focusBorder",
  ],
};
