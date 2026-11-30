import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.dialog-input",
  "app": "codeoss",
  "title": "Modal input row",
  "description": "Source-traced modal input row with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Collect descriptor-owned text or password values within the modal dialog and return them through its semantic action result.",
  "pattern": "dialog",
  "details": {
    "kind": "input-dialog",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "IDialogOptions.inputs declares one or more input entries.",
    "anchor": "Browser modal blocker, rather than an anchor-relative popup.",
    "positioning": "Inputs are children of the dialog message container.",
    "collision": "Inputs are children of the dialog message container.",
    "dismissal": "Enter while an input owns focus resolves the first noncancel action with values and checkbox state.",
    "focus": "Inputs participate in the dialog focus loop and first input receives initial focus.",
    "restoration": "Dialog.dispose restores the previous HTMLElement only when it is still attached to the document.",
    "pointerTravel": "Backdrop click refocuses the dialog instead of cancelling the browser modal.",
    "layering": "DialogService queue → browser handler → base Dialog modal blocker and dialog region.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "Base Dialog creates InputBox per descriptor; application-specific validation is not supplied by this base input descriptor.",
    "sourceAnchors": [
      {
        "id": "dlg-220-241",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog constructor inputs",
        "startLine": 220,
        "endLine": 241,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L220-L241"
      },
      {
        "id": "dlg-377-390",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog.show Enter handling",
        "startLine": 377,
        "endLine": 390,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L377-L390"
      },
      {
        "id": "dlg-23-27",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "IDialogInputOptions",
        "startLine": 23,
        "endLine": 27,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L23-L27"
      }
    ],
    "facts": [
      {
        "id": "dialog-input-construction",
        "claim": "Input rows support placeholder, text/password type, prefilled value and host input styles.",
        "evidence": "source",
        "sourceIds": [
          "dlg-220-241"
        ]
      },
      {
        "id": "dialog-input-enter",
        "claim": "Enter from an input resolves the first noncancel button and returns every input value.",
        "evidence": "source",
        "sourceIds": [
          "dlg-377-390"
        ]
      },
      {
        "id": "dialog-input-not-validation",
        "claim": "The base input descriptor exposes type/placeholder/value only; do not claim QuickInput validation behavior for it.",
        "evidence": "source",
        "sourceIds": [
          "dlg-23-27"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "prefill supplied",
        "to": "prefilled",
        "effect": "Create InputBox with descriptor value.",
        "sourceIds": [
          "dlg-220-241",
          "dlg-377-390",
          "dlg-23-27"
        ],
        "evidence": "source"
      },
      {
        "from": "prefilled",
        "event": "focus input",
        "to": "keyboard-focus",
        "effect": "The first input is focused and selected.",
        "sourceIds": [
          "dlg-220-241",
          "dlg-377-390",
          "dlg-23-27"
        ],
        "evidence": "source"
      },
      {
        "from": "keyboard-focus",
        "event": "Enter",
        "to": "confirmed",
        "effect": "Return values with the first noncancel action result.",
        "sourceIds": [
          "dlg-220-241",
          "dlg-377-390",
          "dlg-23-27"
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
      "id": "input-row",
      "name": "Input row",
      "role": "group",
      "description": "Input row is a source-identified part of Modal input row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal input row; the enclosing source-owned surface.",
      "interaction": "Use input row through the owning modal input row source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-220-241",
        "dlg-377-390",
        "dlg-23-27"
      ],
      "stateIds": [
        "default",
        "empty",
        "prefilled",
        "keyboard-focus",
        "password",
        "confirmed",
        "cancelled"
      ]
    },
    {
      "id": "text-password-input",
      "name": "Text/password input",
      "role": "textbox",
      "description": "Text/password input is a source-identified part of Modal input row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal input row; nested within its source-identified content or control region.",
      "interaction": "Use text/password input through the owning modal input row source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-220-241",
        "dlg-377-390",
        "dlg-23-27"
      ],
      "stateIds": [
        "default",
        "empty",
        "prefilled",
        "keyboard-focus",
        "password",
        "confirmed",
        "cancelled"
      ],
      "parentElementId": "input-row"
    },
    {
      "id": "placeholder-value",
      "name": "Placeholder/value",
      "role": "text",
      "description": "Placeholder/value is a source-identified part of Modal input row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal input row; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-220-241",
        "dlg-377-390",
        "dlg-23-27"
      ],
      "stateIds": [
        "default",
        "empty",
        "prefilled",
        "keyboard-focus",
        "password",
        "confirmed",
        "cancelled"
      ],
      "parentElementId": "input-row"
    },
    {
      "id": "enclosing-dialog-actions",
      "name": "Enclosing dialog actions",
      "role": "toolbar",
      "description": "Enclosing dialog actions is a source-identified part of Modal input row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal input row; nested within its source-identified content or control region.",
      "interaction": "Use enclosing dialog actions through the owning modal input row source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-220-241",
        "dlg-377-390",
        "dlg-23-27"
      ],
      "stateIds": [
        "default",
        "empty",
        "prefilled",
        "keyboard-focus",
        "password",
        "confirmed",
        "cancelled"
      ],
      "parentElementId": "input-row"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Modal input row: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "empty",
      "label": "No available content",
      "trigger": "Review the branch with no rows or normalized-away presentation.",
      "description": "Modal input row: No phantom action or data value is created.",
      "acceptance": "No phantom action or data value is created."
    },
    {
      "id": "prefilled",
      "label": "Prefilled value",
      "trigger": "Open an input descriptor with a value.",
      "description": "Modal input row: The existing value and input focus behavior are represented.",
      "acceptance": "The existing value and input focus behavior are represented."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Modal input row: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "password",
      "label": "Masked credential step",
      "trigger": "Advance to the source-declared password or optional-token prompt.",
      "description": "Modal input row: The value is masked; cancellation behavior is described by the specific caller.",
      "acceptance": "The value is masked; cancellation behavior is described by the specific caller."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Invoke a supported primary action.",
      "description": "Modal input row: The source-owned result is represented; the static specimen does not run application commands.",
      "acceptance": "The source-owned result is represented; the static specimen does not run application commands."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Choose the source-defined cancel/leave path.",
      "description": "Modal input row: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
      "acceptance": "The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent."
    }
  ],
  "tokens": [
    "--vscode-quickInput-background",
    "--vscode-inputValidation-errorBorder",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.modal-dialog"
});
