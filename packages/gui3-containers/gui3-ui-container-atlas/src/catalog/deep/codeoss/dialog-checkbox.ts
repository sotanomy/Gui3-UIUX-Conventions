import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.dialog-checkbox",
  "app": "codeoss",
  "title": "Modal checkbox row",
  "description": "Source-traced modal checkbox row with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Collect an auxiliary checked value without accepting or cancelling the surrounding dialog.",
  "pattern": "dialog",
  "details": {
    "kind": "dialog-part",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Provide checkboxLabel and optional checkboxChecked.",
    "anchor": "Browser modal blocker, rather than an anchor-relative popup.",
    "positioning": "Checkbox row is inside message container.",
    "collision": "Checkbox row is inside message container.",
    "dismissal": "Dialog result includes current checkboxChecked; toggling alone does not close.",
    "focus": "Checkbox is included between input and action controls in the modal focus loop.",
    "restoration": "Dialog.dispose restores the previous HTMLElement only when it is still attached to the document.",
    "pointerTravel": "Backdrop click refocuses the dialog instead of cancelling the browser modal.",
    "layering": "DialogService queue → browser handler → base Dialog modal blocker and dialog region.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "Dialog owns Checkbox instance; callback receives value in result.",
    "sourceAnchors": [
      {
        "id": "dlg-243-255",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog constructor checkbox",
        "startLine": 243,
        "endLine": 255,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L243-L255"
      },
      {
        "id": "dlg-444-451",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog.show focusables",
        "startLine": 444,
        "endLine": 451,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L444-L451"
      }
    ],
    "facts": [
      {
        "id": "dialog-checkbox",
        "claim": "The label itself toggles the Checkbox; initial checked state comes from options.",
        "evidence": "source",
        "sourceIds": [
          "dlg-243-255"
        ]
      },
      {
        "id": "dialog-checkbox-focus",
        "claim": "Checkbox is included explicitly in the modal's ordered focusables.",
        "evidence": "source",
        "sourceIds": [
          "dlg-444-451"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "toggle",
        "to": "checked",
        "effect": "Update the Dialog-owned checkbox value without closing.",
        "sourceIds": [
          "dlg-243-255",
          "dlg-444-451"
        ],
        "evidence": "source"
      },
      {
        "from": "checked",
        "event": "toggle",
        "to": "default",
        "effect": "Restore unchecked value without resolving the dialog.",
        "sourceIds": [
          "dlg-243-255",
          "dlg-444-451"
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
      "id": "checkbox-toggle",
      "name": "Checkbox toggle",
      "role": "checkbox",
      "description": "Checkbox toggle is a source-identified part of Modal checkbox row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal checkbox row; the enclosing source-owned surface.",
      "interaction": "Use checkbox toggle through the owning modal checkbox row source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-243-255",
        "dlg-444-451"
      ],
      "stateIds": [
        "default",
        "checked",
        "keyboard-focus"
      ]
    },
    {
      "id": "clickable-text-label",
      "name": "Clickable text label",
      "role": "text",
      "description": "Clickable text label is a source-identified part of Modal checkbox row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal checkbox row; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-243-255",
        "dlg-444-451"
      ],
      "stateIds": [
        "default",
        "checked",
        "keyboard-focus"
      ]
    },
    {
      "id": "returned-checkbox-state",
      "name": "Returned checkbox state",
      "role": "checkbox",
      "description": "Returned checkbox state is a source-identified part of Modal checkbox row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Modal checkbox row; nested within its source-identified content or control region.",
      "interaction": "Use returned checkbox state through the owning modal checkbox row source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-243-255",
        "dlg-444-451"
      ],
      "stateIds": [
        "default",
        "checked",
        "keyboard-focus"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Modal checkbox row: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "checked",
      "label": "Checked item",
      "trigger": "Activate a source-declared checkable menu item.",
      "description": "Modal checkbox row: A checkmark and checked semantics identify the value independently of focus.",
      "acceptance": "A checkmark and checked semantics identify the value independently of focus."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Modal checkbox row: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "codeoss.modal-dialog"
});
