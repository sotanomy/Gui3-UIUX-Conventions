import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.modal-dialog",
  "app": "codeoss",
  "title": "Browser modal dialog",
  "description": "Source-traced browser modal dialog with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Resolve a queued browser confirmation, prompt or input request while preserving the supported modal focus and result contract.",
  "pattern": "dialog",
  "details": {
    "kind": "modal",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "DialogService queues confirm/input/prompt; browser contribution chooses BrowserDialogHandler and constructs base Dialog.",
    "anchor": "Browser modal blocker, rather than an anchor-relative popup.",
    "positioning": "Window modal blocker contains dialog, not an anchor-relative context menu.",
    "collision": "Window modal blocker contains dialog, not an anchor-relative context menu.",
    "dismissal": "Backdrop click refocuses dialog and does not cancel. Escape closes on keyup only after matching keydown and only when close action is allowed. Buttons resolve result.",
    "focus": "role dialog/aria-modal plus Tab/Shift+Tab wrapping, editable-text arrow-key exception, first input or primary action initial focus. Dispose restores surviving prior element.",
    "restoration": "Dialog.dispose restores the previous HTMLElement only when it is still attached to the document.",
    "pointerTravel": "Backdrop click refocuses the dialog instead of cancelling the browser modal.",
    "layering": "DialogService queue → browser handler → base Dialog modal blocker and dialog region.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "DialogService model/queue owns request; handler formats content; Dialog owns DOM, input/checkbox state and focus loop.",
    "sourceAnchors": [
      {
        "id": "dlg-130-160",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog constructor",
        "startLine": 130,
        "endLine": 160,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L130-L160"
      },
      {
        "id": "dlg-413-513",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog.show keyboard focus",
        "startLine": 413,
        "endLine": 513,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L413-L513"
      },
      {
        "id": "dlg-519-549",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog.show keyup/focusout",
        "startLine": 519,
        "endLine": 549,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L519-L549"
      },
      {
        "id": "dlg-597-618",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog.show",
        "startLine": 597,
        "endLine": 618,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L597-L618"
      },
      {
        "id": "dlg-670-683",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dialog/dialog.ts",
        "symbol": "Dialog.dispose",
        "startLine": 670,
        "endLine": 683,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dialog/dialog.ts#L670-L683"
      },
      {
        "id": "dw-43-73",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/workbench/browser/parts/dialogs/dialog.web.contribution.ts",
        "symbol": "DialogHandlerContribution.processDialogs",
        "startLine": 43,
        "endLine": 73,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/workbench/browser/parts/dialogs/dialog.web.contribution.ts#L43-L73"
      }
    ],
    "facts": [
      {
        "id": "dialog-backdrop",
        "claim": "Outside backdrop click guides focus into dialog instead of dismissing.",
        "evidence": "source",
        "sourceIds": [
          "dlg-130-160"
        ]
      },
      {
        "id": "dialog-focus-loop",
        "claim": "Tab wraps links, inputs, checkbox, split-button parts, actions and footer links; arrow navigation avoids editable text.",
        "evidence": "source",
        "sourceIds": [
          "dlg-413-513"
        ]
      },
      {
        "id": "dialog-escape",
        "claim": "Close via Escape occurs on keyup after keydown unless disableCloseAction; external popup focus is explicitly permitted by an option.",
        "evidence": "source",
        "sourceIds": [
          "dlg-519-549"
        ]
      },
      {
        "id": "dialog-aria-initial",
        "claim": "Dialog exposes aria-modal/label/description and initializes focus to input or primary button.",
        "evidence": "source",
        "sourceIds": [
          "dlg-597-618"
        ]
      },
      {
        "id": "dialog-return-focus",
        "claim": "Dispose removes the modal blocker and returns focus to the previous connected element.",
        "evidence": "source",
        "sourceIds": [
          "dlg-670-683"
        ]
      },
      {
        "id": "dialog-queue",
        "claim": "Browser contribution processes the DialogService model one request at a time.",
        "evidence": "source",
        "sourceIds": [
          "dw-43-73"
        ]
      }
    ],
    "transitions": [
      {
        "from": "closed",
        "event": "show",
        "to": "open",
        "effect": "The browser Dialog creates its blocker and dialog region.",
        "sourceIds": [
          "dlg-130-160",
          "dlg-413-513",
          "dlg-519-549",
          "dlg-597-618",
          "dlg-670-683",
          "dw-43-73"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "backdrop click",
        "to": "backdrop-refocused",
        "effect": "Focus the dialog; do not cancel it.",
        "sourceIds": [
          "dlg-130-160",
          "dlg-413-513",
          "dlg-519-549",
          "dlg-597-618",
          "dlg-670-683",
          "dw-43-73"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "Tab / Shift+Tab",
        "to": "keyboard-focus",
        "effect": "Dialog keyboard handler keeps its supported focus loop.",
        "sourceIds": [
          "dlg-130-160",
          "dlg-413-513",
          "dlg-519-549",
          "dlg-597-618",
          "dlg-670-683",
          "dw-43-73"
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
      "id": "full-window-dimmed-blocker",
      "name": "Full-window dimmed blocker",
      "role": "presentation",
      "description": "Full-window dimmed blocker is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; the enclosing source-owned surface.",
      "interaction": "Use full-window dimmed blocker through the owning browser modal dialog source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "shadow-container",
      "name": "Shadow container",
      "role": "presentation",
      "description": "Shadow container is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "dialog-region",
      "name": "Dialog region",
      "role": "dialog",
      "description": "Dialog region is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ]
    },
    {
      "id": "type-icon",
      "name": "Type icon",
      "role": "region",
      "description": "Type icon is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "message-title",
      "name": "Message/title",
      "role": "heading",
      "description": "Message/title is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "detail-body",
      "name": "Detail/body",
      "role": "region",
      "description": "Detail/body is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "input-rows",
      "name": "Input rows",
      "role": "textbox",
      "description": "Input rows is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Use input rows through the owning browser modal dialog source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "checkbox",
      "name": "Checkbox",
      "role": "checkbox",
      "description": "Checkbox is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Use checkbox through the owning browser modal dialog source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "button-row",
      "name": "Button row",
      "role": "toolbar",
      "description": "Button row is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Use button row through the owning browser modal dialog source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "close-toolbar",
      "name": "Close toolbar",
      "role": "region",
      "description": "Close toolbar is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    },
    {
      "id": "optional-footer",
      "name": "Optional footer",
      "role": "region",
      "description": "Optional footer is a source-identified part of Browser modal dialog. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser modal dialog; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "dlg-130-160",
        "dlg-413-513",
        "dlg-519-549",
        "dlg-597-618",
        "dlg-670-683",
        "dw-43-73"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "action-focused",
        "escape-cancelled",
        "backdrop-refocused"
      ],
      "parentElementId": "dialog-region"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Browser modal dialog: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Browser modal dialog: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Browser modal dialog: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Browser modal dialog: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "checkbox-checked",
      "label": "Checkbox selected",
      "trigger": "Toggle the checkbox without invoking the dialog action.",
      "description": "Browser modal dialog: The checked value is represented separately from dialog acceptance.",
      "acceptance": "The checked value is represented separately from dialog acceptance."
    },
    {
      "id": "action-focused",
      "label": "Action focused",
      "trigger": "Review the action focused source branch.",
      "description": "Browser modal dialog: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "escape-cancelled",
      "label": "Escape cancelled",
      "trigger": "Review the escape cancelled source branch.",
      "description": "Browser modal dialog: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "backdrop-refocused",
      "label": "Backdrop refocus",
      "trigger": "Click the browser dialog modal blocker.",
      "description": "Browser modal dialog: The dialog remains open and focus returns inside; the click is not shown as cancellation.",
      "acceptance": "The dialog remains open and focus returns inside; the click is not shown as cancellation."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "codeoss.workbench"
});
