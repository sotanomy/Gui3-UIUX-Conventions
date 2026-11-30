import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const remoteSeed: NodeSeed = {
  id: "vaporview.remote",
  app: "vaporview",
  title: "Remote viewer connection",
  group: "Overlays",
  pattern: "dialog",
  description: "Open a remote waveform using a Surfer surver URL.",
  purpose: "Open a remote waveform using a Surfer surver URL.",
  states: ["default", "connecting", "connected", "error"],
  elementNames: [
    "Remote viewer dialog",
    "Surver URL input",
    "Cancel connection",
    "Open remote waveform",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Vaporview documents command vaporview.openRemoteViewer with a Surfer surver URL. This specimen models connection states but opens no remote backend.",
  notes: [],
};
