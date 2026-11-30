import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.quick-pick",
  "app": "codeoss",
  "title": "Quick Pick / command picker",
  "description": "Source-traced quick pick / command picker with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Choose commands or items through a focused filter input, active result, optional multi-selection and explicit acceptance.",
  "pattern": "quickpick",
  "details": {
    "kind": "quickpick",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "QuickInputController creates and shows a QuickPick controller over shared UI.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Default widget has a maximum width of 600 source px; anchored quickinputs position near owning element and reparent to its window.",
    "collision": "Default widget has a maximum width of 600 source px; anchored quickinputs position near owning element and reparent to its window.",
    "dismissal": "Escape hides; blur hides unless ignoreFocusOut or host policy allows persistence. Accept resolves selected/active item(s) according to selection mode.",
    "focus": "Input uses aria-controls/aria-activedescendant; list navigation preserves input focus. On hide restore earlier visible focus only if focus did not already move elsewhere.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "Busy progress waits 800 ms to avoid brief flashes.",
    "owner": "Controller owns shared shell; QuickPick owns items, active/selected identities and flags.",
    "sourceAnchors": [
      {
        "id": "qc-177-289",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInputController.ts",
        "symbol": "QuickInputController.getUI",
        "startLine": 177,
        "endLine": 289,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L177-L289"
      },
      {
        "id": "qc-356-379",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInputController.ts",
        "symbol": "QuickInputController focus tracking",
        "startLine": 356,
        "endLine": 379,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L356-L379"
      },
      {
        "id": "qc-741-815",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInputController.ts",
        "symbol": "QuickInputController.show",
        "startLine": 741,
        "endLine": 815,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L741-L815"
      },
      {
        "id": "qc-905-953",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInputController.ts",
        "symbol": "QuickInputController.hide",
        "startLine": 905,
        "endLine": 953,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L905-L953"
      },
      {
        "id": "qi-403-417",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInput.ts",
        "symbol": "QuickInput.update",
        "startLine": 403,
        "endLine": 417,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInput.ts#L403-L417"
      },
      {
        "id": "qa-103-126",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInputActions.ts",
        "symbol": "quick input navigation",
        "startLine": 103,
        "endLine": 126,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputActions.ts#L103-L126"
      },
      {
        "id": "qa-213-263",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInputActions.ts",
        "symbol": "quickInput.accept/hide",
        "startLine": 213,
        "endLine": 263,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputActions.ts#L213-L263"
      }
    ],
    "facts": [
      {
        "id": "quickinput-anatomy",
        "claim": "Shared UI builds title action bars, filter, counts, validation message, progress and list/tree relations.",
        "evidence": "source",
        "sourceIds": [
          "qc-177-289"
        ]
      },
      {
        "id": "quickinput-blur",
        "claim": "Focus tracker dismisses on blur unless ignoreFocusOut or host policy overrides.",
        "evidence": "source",
        "sourceIds": [
          "qc-356-379"
        ]
      },
      {
        "id": "quickinput-show",
        "claim": "Showing resets shared UI and reparents anchored controllers to anchor window.",
        "evidence": "source",
        "sourceIds": [
          "qc-741-815"
        ]
      },
      {
        "id": "quickinput-hide-focus",
        "claim": "Hide disposes anchor tracking, makes closing widget inert and restores focus only when it has not moved elsewhere.",
        "evidence": "source",
        "sourceIds": [
          "qc-905-953"
        ]
      },
      {
        "id": "quickinput-busy-delay",
        "claim": "Indeterminate busy progress is delayed 800 ms while visible, and cancelled when busy clears.",
        "evidence": "source",
        "sourceIds": [
          "qi-403-417"
        ]
      },
      {
        "id": "quickinput-keybindings",
        "claim": "Up/Down/Page navigation, Enter accept and Escape hide are registered contextual quickinput commands.",
        "evidence": "source",
        "sourceIds": [
          "qa-103-126",
          "qa-213-263"
        ]
      }
    ],
    "transitions": [
      {
        "from": "closed",
        "event": "show",
        "to": "open",
        "effect": "Shared shell displays the owning QuickPick items.",
        "sourceIds": [
          "qc-177-289",
          "qc-356-379",
          "qc-741-815",
          "qc-905-953",
          "qi-403-417",
          "qa-103-126",
          "qa-213-263"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "input changed",
        "to": "query",
        "effect": "Keep text input focus while active rows update.",
        "sourceIds": [
          "qc-177-289",
          "qc-356-379",
          "qc-741-815",
          "qc-905-953",
          "qi-403-417",
          "qa-103-126",
          "qa-213-263"
        ],
        "evidence": "source"
      },
      {
        "from": "loading-delay",
        "event": "800 ms elapsed",
        "to": "loading",
        "effect": "Show delayed progress to avoid short-operation flashes.",
        "sourceIds": [
          "qc-177-289",
          "qc-356-379",
          "qc-741-815",
          "qc-905-953",
          "qi-403-417",
          "qa-103-126",
          "qa-213-263"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "focusout",
        "to": "dismissed",
        "effect": "Hide unless ignoreFocusOut or host policy retains the input.",
        "sourceIds": [
          "qc-177-289",
          "qc-356-379",
          "qc-741-815",
          "qc-905-953",
          "qi-403-417",
          "qa-103-126",
          "qa-213-263"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "QuickInputController",
      "QuickPick / InputBox",
      "QuickInput shared shell",
      "QuickInputController.hide"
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
      "id": "optional-title-back-actions",
      "name": "Optional title/back/actions",
      "role": "heading",
      "description": "Optional title/back/actions is a source-identified part of Quick Pick / command picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Quick Pick / command picker; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "qc-177-289",
        "qc-356-379",
        "qc-741-815",
        "qc-905-953",
        "qi-403-417",
        "qa-103-126",
        "qa-213-263"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "query",
        "keyboard-focus",
        "multi-select",
        "loading-delay",
        "loading",
        "dismissed"
      ]
    },
    {
      "id": "filter-input",
      "name": "Filter input",
      "role": "textbox",
      "description": "Filter input is a source-identified part of Quick Pick / command picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Quick Pick / command picker; nested within its source-identified content or control region.",
      "interaction": "Use filter input through the owning quick pick / command picker source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "qc-177-289",
        "qc-356-379",
        "qc-741-815",
        "qc-905-953",
        "qi-403-417",
        "qa-103-126",
        "qa-213-263"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "query",
        "keyboard-focus",
        "multi-select",
        "loading-delay",
        "loading",
        "dismissed"
      ]
    },
    {
      "id": "validation-message",
      "name": "Validation message",
      "role": "region",
      "description": "Validation message is a source-identified part of Quick Pick / command picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Quick Pick / command picker; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "qc-177-289",
        "qc-356-379",
        "qc-741-815",
        "qc-905-953",
        "qi-403-417",
        "qa-103-126",
        "qa-213-263"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "query",
        "keyboard-focus",
        "multi-select",
        "loading-delay",
        "loading",
        "dismissed"
      ]
    },
    {
      "id": "result-count-badges",
      "name": "Result count badges",
      "role": "region",
      "description": "Result count badges is a source-identified part of Quick Pick / command picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Quick Pick / command picker; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "qc-177-289",
        "qc-356-379",
        "qc-741-815",
        "qc-905-953",
        "qi-403-417",
        "qa-103-126",
        "qa-213-263"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "query",
        "keyboard-focus",
        "multi-select",
        "loading-delay",
        "loading",
        "dismissed"
      ]
    },
    {
      "id": "progress-bar",
      "name": "Progress bar",
      "role": "region",
      "description": "Progress bar is a source-identified part of Quick Pick / command picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Quick Pick / command picker; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "qc-177-289",
        "qc-356-379",
        "qc-741-815",
        "qc-905-953",
        "qi-403-417",
        "qa-103-126",
        "qa-213-263"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "query",
        "keyboard-focus",
        "multi-select",
        "loading-delay",
        "loading",
        "dismissed"
      ]
    },
    {
      "id": "list-or-tree",
      "name": "List or tree",
      "role": "listbox",
      "description": "List or tree is a source-identified part of Quick Pick / command picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Quick Pick / command picker; nested within its source-identified content or control region.",
      "interaction": "Use list or tree through the owning quick pick / command picker source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "qc-177-289",
        "qc-356-379",
        "qc-741-815",
        "qc-905-953",
        "qi-403-417",
        "qa-103-126",
        "qa-213-263"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "query",
        "keyboard-focus",
        "multi-select",
        "loading-delay",
        "loading",
        "dismissed"
      ]
    },
    {
      "id": "item-actions",
      "name": "Item actions",
      "role": "button",
      "description": "Item actions is a source-identified part of Quick Pick / command picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Quick Pick / command picker; nested within its source-identified content or control region.",
      "interaction": "Use item actions through the owning quick pick / command picker source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "qc-177-289",
        "qc-356-379",
        "qc-741-815",
        "qc-905-953",
        "qi-403-417",
        "qa-103-126",
        "qa-213-263"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "query",
        "keyboard-focus",
        "multi-select",
        "loading-delay",
        "loading",
        "dismissed"
      ]
    },
    {
      "id": "optional-multi-select-checkboxes",
      "name": "Optional multi-select checkboxes",
      "role": "checkbox",
      "description": "Optional multi-select checkboxes is a source-identified part of Quick Pick / command picker. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Quick Pick / command picker; nested within its source-identified content or control region.",
      "interaction": "Use optional multi-select checkboxes through the owning quick pick / command picker source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "qc-177-289",
        "qc-356-379",
        "qc-741-815",
        "qc-905-953",
        "qi-403-417",
        "qa-103-126",
        "qa-213-263"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "query",
        "keyboard-focus",
        "multi-select",
        "loading-delay",
        "loading",
        "dismissed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Quick Pick / command picker: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Quick Pick / command picker: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Quick Pick / command picker: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "query",
      "label": "Query entered",
      "trigger": "Type into the owning prompt or filter input.",
      "description": "Quick Pick / command picker: Input identity is retained while suggestions or validation update.",
      "acceptance": "Input identity is retained while suggestions or validation update."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Quick Pick / command picker: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "multi-select",
      "label": "Multiple items",
      "trigger": "Select more than one supported source item.",
      "description": "Quick Pick / command picker: Selection identity is separate from focus and command scope.",
      "acceptance": "Selection identity is separate from focus and command scope."
    },
    {
      "id": "loading-delay",
      "label": "Progress pending",
      "trigger": "Begin a short operation before its progress threshold.",
      "description": "Quick Pick / command picker: The input remains available while the delayed progress indicator has not yet appeared.",
      "acceptance": "The input remains available while the delayed progress indicator has not yet appeared."
    },
    {
      "id": "loading",
      "label": "Pending work",
      "trigger": "Begin the source-owned asynchronous operation.",
      "description": "Quick Pick / command picker: Progress is local to the surface and does not imply completed work.",
      "acceptance": "Progress is local to the surface and does not imply completed work."
    },
    {
      "id": "dismissed",
      "label": "Dismissed",
      "trigger": "Leave or dismiss through the supported source route.",
      "description": "Quick Pick / command picker: The current transient surface is gone and the relevant return target is represented.",
      "acceptance": "The current transient surface is gone and the relevant return target is represented."
    }
  ],
  "tokens": [
    "--vscode-quickInput-background",
    "--vscode-inputValidation-errorBorder",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.workbench"
});
