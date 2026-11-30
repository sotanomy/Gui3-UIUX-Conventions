import { referenceCategory } from "./schema";

export const telemetryWorkspaces = referenceCategory("Engineering & Telemetry Multi-Panel", [
  {
    id: "foxglove",
    name: "Foxglove",
    sourceRow: 15,
    license: "Commercial",
    status: "Active",
    pattern: "Drag-and-drop Mosaic Grid + Synced Timeline",
    officialUrl: "https://docs.foxglove.dev/docs/visualization/playback",
    observation: "The playback bar provides recording-wide time navigation across panels with separately timestamped data.",
    decision: "Show each panel’s sample time alongside the shared playback position when streams update at different rates.",
    acceptance: "Seek to 12.0 seconds with sample streams ending at 11.8 and 12.0. The panels label both sample times and the transport reads 12.0.",
    example: { containerId: "foxglove.playback", stateId: "seek" },
  },
  {
    id: "rerun",
    name: "Rerun",
    sourceRow: 16,
    license: "Open-Source",
    status: "Active",
    pattern: "Rust/WGPU Blueprint Viewports (egui)",
    officialUrl: "https://rerun.io/docs/getting-started/configure-the-viewer/navigating-the-viewer",
    observation: "A blueprint can arrange the same views in horizontal, vertical, grid or tabbed containers.",
    decision: "Preserve each view’s identity when its parent changes from a grid to a tab set.",
    acceptance: "Change a three-view grid to tabs and select Velocity. Three named tabs remain and only the Velocity view occupies the shared body.",
    example: { containerId: "rerun.viewport-container", stateId: "tabs" },
  },
]);
