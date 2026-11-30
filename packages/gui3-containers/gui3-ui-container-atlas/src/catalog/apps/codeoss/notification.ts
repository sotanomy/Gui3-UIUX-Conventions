import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const notificationSeed: NodeSeed = {
  id: "codeoss.notification",
  app: "codeoss",
  title: "Notification",
  group: "Overlays",
  pattern: "notification",
  description:
    "Brief information, warnings, errors or progress surfaced at the lower right.",
  purpose:
    "Use sparingly, one at a time. Keep progress local when possible; useful progress provides details and cancellation when applicable.",
  states: [
    "default",
    "information",
    "warning",
    "error",
    "progress",
    "cancelled",
    "dismissed",
  ],
  elementNames: [
    "Notification surface",
    "Severity and message",
    "Dismiss notification",
    "Recovery action",
  ],
  sources: [
    {
      title: "Notifications guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/notifications",
    },
  ],
  implementation:
    "window.showInformationMessage / showWarningMessage / showErrorMessage / withProgress. Use sparingly, one at a time. Keep progress local when possible; useful progress provides details and cancellation when applicable.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
