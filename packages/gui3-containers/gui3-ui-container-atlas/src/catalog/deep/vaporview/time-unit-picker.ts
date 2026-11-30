import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "vaporview.time-unit-picker",
  "app": "vaporview",
  "title": "Time unit picker",
  "description": "Source-traced time unit picker with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Select one available time unit through a host Quick Pick and send the chosen unit to the waveform webview.",
  "pattern": "quickpick",
  "details": {
    "kind": "quickpick",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "See the source facts for the owning activation event; specimen state navigation is an authored review control.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-specific positioning is listed below. The HTML frame allocation is an authored reference.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "Use the source-declared lifetime route; Escape, pointer exit, outside click and cancel are not interchangeable.",
    "focus": "Preserve the source-specific focus owner and a visible keyboard route. Native focus behavior is not proven by a static HTML frame.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "vaporview source component Time unit picker; the extension delegates presentation to VS Code where the cited source calls host APIs.",
    "sourceAnchors": [
      {
        "id": "vv-unit-picker",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "src/extension_core/viewer_provider.ts",
        "symbol": "ViewerProvider.updateTimeUnits",
        "startLine": 811,
        "endLine": 842,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/extension_core/viewer_provider.ts#L811-L842"
      }
    ],
    "facts": [
      {
        "id": "vaporview-time-unit-picker-vv-unit-picker-1",
        "claim": "Available units are filtered by document max time. An empty newUnits argument invokes VS Code showQuickPick with canPickMany false.",
        "evidence": "source",
        "sourceIds": [
          "vv-unit-picker"
        ]
      },
      {
        "id": "vaporview-time-unit-picker-vv-unit-picker-2",
        "claim": "Cancelled/empty selection returns; a chosen unit is posted to the active webview as updateRulerSettings.",
        "evidence": "source",
        "sourceIds": [
          "vv-unit-picker"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Time unit picker: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "checked",
        "effect": "Time unit picker: A checkmark and checked semantics identify the value independently of focus.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "cancel",
        "to": "cancelled",
        "effect": "Time unit picker: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "ViewerProvider.updateTimeUnits"
    ],
    "limitations": [
      "Focus and dismissal are host Quick Pick behavior, not an extension-owned popup implementation.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "host-quick-pick",
      "name": "Host quick pick",
      "role": "region",
      "description": "Host quick pick is a source-identified part of Time unit picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Time unit picker; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-unit-picker"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "cancelled"
      ]
    },
    {
      "id": "available-unit-list",
      "name": "Available-unit list",
      "role": "listbox",
      "description": "Available-unit list is a source-identified part of Time unit picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Time unit picker; nested within its source-identified content or control region.",
      "interaction": "Use available-unit list through the owning time unit picker source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-unit-picker"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "cancelled"
      ]
    },
    {
      "id": "single-selection",
      "name": "Single selection",
      "role": "region",
      "description": "Single selection is a source-identified part of Time unit picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Time unit picker; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-unit-picker"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "cancelled"
      ]
    },
    {
      "id": "cancellation-return",
      "name": "Cancellation return",
      "role": "region",
      "description": "Cancellation return is a source-identified part of Time unit picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Time unit picker; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-unit-picker"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "cancelled"
      ]
    },
    {
      "id": "webview-update-message",
      "name": "Webview update message",
      "role": "region",
      "description": "Webview update message is a source-identified part of Time unit picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Time unit picker; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-unit-picker"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "cancelled"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Time unit picker: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Time unit picker: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "checked",
      "label": "Checked item",
      "trigger": "Activate a source-declared checkable menu item.",
      "description": "Time unit picker: A checkmark and checked semantics identify the value independently of focus.",
      "acceptance": "A checkmark and checked semantics identify the value independently of focus."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Choose the source-defined cancel/leave path.",
      "description": "Time unit picker: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
      "acceptance": "The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent."
    }
  ],
  "tokens": [
    "--vscode-quickInput-background",
    "--vscode-inputValidation-errorBorder",
    "--vscode-focusBorder"
  ],
  "parentId": "vaporview.ruler-settings-menu"
});
