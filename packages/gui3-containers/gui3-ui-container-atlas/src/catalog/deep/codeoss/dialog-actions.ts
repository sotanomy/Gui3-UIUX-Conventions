import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.dialog-actions",
  "app": "codeoss",
  "title": "Modal action row and close control",
  "description": "Source-traced modal action row and close control with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Keep primary, cancel, close and split-button choices tied to stable semantic results across platform button order.",
  "pattern": "dialog",
  "details": {
    "kind": "dialog-part",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Dialog receives buttons; optional buttonDetails/dropdown config controls variants.",
    "anchor": "Browser modal blocker, rather than an anchor-relative popup.",
    "positioning": "Horizontal rows are reordered per platform; vertically aligned buttons preserve order.",
    "collision": "Horizontal rows are reordered per platform; vertically aligned buttons preserve order.",
    "dismissal": "Action resolves stable original button index despite platform-specific visual order.",
    "focus": "Primary button selection follows original index 0; split-button primary and dropdown are separate focus stops.",
    "restoration": "Dialog.dispose restores the previous HTMLElement only when it is still attached to the document.",
    "pointerTravel": "Backdrop click refocuses the dialog instead of cancelling the browser modal.",
    "layering": "DialogService queue → browser handler → base Dialog modal blocker and dialog region.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "Dialog maps rendered button order back to semantic result index; app owns meaning of returned result.",
    "sourceAnchors": [
      {
        "id": "dlg-306-360",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog.show button construction",
        "startLine": 306,
        "endLine": 360,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L306-L360"
      },
      {
        "id": "dlg-685-729",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog.rearrangeButtons",
        "startLine": 685,
        "endLine": 729,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L685-L729"
      }
    ],
    "facts": [
      {
        "id": "dialog-action-map",
        "claim": "ButtonBar can render split buttons or descriptions and preserve original indices for results.",
        "evidence": "source",
        "sourceIds": [
          "dlg-306-360"
        ]
      },
      {
        "id": "dialog-action-order",
        "claim": "macOS/Linux and Windows rearrange cancel/default order differently; vertical layout bypasses reordering.",
        "evidence": "source",
        "sourceIds": [
          "dlg-685-729"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "focus",
        "to": "keyboard-focus",
        "effect": "Focus follows original action index zero despite platform ordering.",
        "sourceIds": [
          "dlg-306-360",
          "dlg-685-729"
        ],
        "evidence": "source"
      },
      {
        "from": "keyboard-focus",
        "event": "primary action",
        "to": "confirmed",
        "effect": "Resolve the stable original semantic action index.",
        "sourceIds": [
          "dlg-306-360",
          "dlg-685-729"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "DialogService.model",
      "DialogHandlerContribution.processDialogs",
      "BrowserDialogHandler.confirm/input/prompt",
      "Dialog.show",
      "Dialog.dispose"
    ],
    "limitations": [
      "Source behavior is pinned to this commit; target fork/version settings may differ.",
      "Exact dimensions in a curated atlas are not upstream defaults unless a source anchor states them.",
      "Base modal InputBox and validated QuickInput are separate primitives with different acceptance behavior.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "primary-action",
      "name": "Primary action",
      "role": "button",
      "description": "Primary action is a source-identified part of Modal action row and close control. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal action row and close control; the enclosing source-owned surface.",
      "interaction": "Use primary action through the owning modal action row and close control source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-306-360",
        "dlg-685-729"
      ],
      "stateIds": [
        "default",
        "keyboard-focus",
        "cancel-focused",
        "submenu-open",
        "close-disabled",
        "confirmed"
      ]
    },
    {
      "id": "secondary-cancel-actions",
      "name": "Secondary/cancel actions",
      "role": "button",
      "description": "Secondary/cancel actions is a source-identified part of Modal action row and close control. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal action row and close control; nested within its source-identified content or control region.",
      "interaction": "Use secondary/cancel actions through the owning modal action row and close control source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-306-360",
        "dlg-685-729"
      ],
      "stateIds": [
        "default",
        "keyboard-focus",
        "cancel-focused",
        "submenu-open",
        "close-disabled",
        "confirmed"
      ]
    },
    {
      "id": "optional-split-button-dropdown",
      "name": "Optional split-button dropdown",
      "role": "button",
      "description": "Optional split-button dropdown is a source-identified part of Modal action row and close control. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal action row and close control; nested within its source-identified content or control region.",
      "interaction": "Use optional split-button dropdown through the owning modal action row and close control source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-306-360",
        "dlg-685-729"
      ],
      "stateIds": [
        "default",
        "keyboard-focus",
        "cancel-focused",
        "submenu-open",
        "close-disabled",
        "confirmed"
      ]
    },
    {
      "id": "optional-action-sublabel",
      "name": "Optional action sublabel",
      "role": "button",
      "description": "Optional action sublabel is a source-identified part of Modal action row and close control. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal action row and close control; nested within its source-identified content or control region.",
      "interaction": "Use optional action sublabel through the owning modal action row and close control source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-306-360",
        "dlg-685-729"
      ],
      "stateIds": [
        "default",
        "keyboard-focus",
        "cancel-focused",
        "submenu-open",
        "close-disabled",
        "confirmed"
      ]
    },
    {
      "id": "close-toolbar",
      "name": "Close toolbar",
      "role": "region",
      "description": "Close toolbar is a source-identified part of Modal action row and close control. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal action row and close control; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-306-360",
        "dlg-685-729"
      ],
      "stateIds": [
        "default",
        "keyboard-focus",
        "cancel-focused",
        "submenu-open",
        "close-disabled",
        "confirmed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Modal action row and close control: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Modal action row and close control: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "cancel-focused",
      "label": "Cancel focused",
      "trigger": "Review the cancel focused source branch.",
      "description": "Modal action row and close control: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "submenu-open",
      "label": "Child surface open",
      "trigger": "Open the submenu or child window through its invoker.",
      "description": "Modal action row and close control: Parent and child remain visually related; the child has its own focus and dismissal boundary.",
      "acceptance": "Parent and child remain visually related; the child has its own focus and dismissal boundary."
    },
    {
      "id": "close-disabled",
      "label": "Close unavailable",
      "trigger": "Review a dialog configuration that does not allow close.",
      "description": "Modal action row and close control: The close action is unavailable without hiding the primary task.",
      "acceptance": "The close action is unavailable without hiding the primary task."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Invoke a supported primary action.",
      "description": "Modal action row and close control: The source-owned result is represented; the static specimen does not run application commands.",
      "acceptance": "The source-owned result is represented; the static specimen does not run application commands."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "codeoss.modal-dialog"
});
