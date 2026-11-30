import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.quick-input-validation",
  "app": "codeoss",
  "title": "Validated Quick Input prompt",
  "description": "Source-traced validated quick input prompt with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Validate the current text value without applying stale results or accepting a blocking error.",
  "pattern": "quickpick",
  "details": {
    "kind": "quickpick",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "showInput/input options supply validateInput; editing creates validation work.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Shared QuickInput presentation, with optional anchor.",
    "collision": "Shared QuickInput presentation, with optional anchor.",
    "dismissal": "A string error or Severity.Error blocks accept; nonerror severity can resolve and hide. Cancellation/hide resolves undefined.",
    "focus": "Keep text entry focused when invalid and expose validation message through input description.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "Value-change validation is debounced 100 ms; validation is rechecked immediately on accept if value changed.",
    "owner": "Controller owns validation promise/current validationValue; only latest-value validation is applied.",
    "sourceAnchors": [
      {
        "id": "qc-636-683",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInputController.ts",
        "symbol": "QuickInputController.input",
        "startLine": 636,
        "endLine": 683,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L636-L683"
      },
      {
        "id": "qc-617-633",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/quickinput/browser/quickInputController.ts",
        "symbol": "QuickInputController.setValidationOnInput",
        "startLine": 617,
        "endLine": 633,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/quickinput/browser/quickInputController.ts#L617-L633"
      }
    ],
    "facts": [
      {
        "id": "quickinput-validation",
        "claim": "Validation is debounced, old-value results are ignored, and accept waits for validation before resolving.",
        "evidence": "source",
        "sourceIds": [
          "qc-636-683"
        ]
      },
      {
        "id": "quickinput-severity",
        "claim": "String result maps to error; structured result supplies severity; absent result clears validation.",
        "evidence": "source",
        "sourceIds": [
          "qc-617-633"
        ]
      }
    ],
    "transitions": [
      {
        "from": "query",
        "event": "validation debounce",
        "to": "loading",
        "effect": "Only the current validation value may update the prompt.",
        "sourceIds": [
          "qc-636-683",
          "qc-617-633"
        ],
        "evidence": "source"
      },
      {
        "from": "loading",
        "event": "validation result",
        "to": "input-error",
        "effect": "Keep the prompt open and prevent acceptance.",
        "sourceIds": [
          "qc-636-683",
          "qc-617-633"
        ],
        "evidence": "source"
      },
      {
        "from": "loading",
        "event": "validation result",
        "to": "warning",
        "effect": "Show warning without treating it as a blocking error.",
        "sourceIds": [
          "qc-636-683",
          "qc-617-633"
        ],
        "evidence": "source"
      },
      {
        "from": "warning",
        "event": "primary action",
        "to": "confirmed",
        "effect": "Resolve and hide after current-value validation.",
        "sourceIds": [
          "qc-636-683",
          "qc-617-633"
        ],
        "evidence": "source"
      },
      {
        "from": "input-error",
        "event": "input changed",
        "to": "query",
        "effect": "Start a new validation value without discarding text identity.",
        "sourceIds": [
          "qc-636-683",
          "qc-617-633"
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
      "id": "input",
      "name": "Input",
      "role": "textbox",
      "description": "Input is a source-identified part of Validated Quick Input prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Validated Quick Input prompt; the enclosing source-owned surface.",
      "interaction": "Use input through the owning validated quick input prompt source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "qc-636-683",
        "qc-617-633"
      ],
      "stateIds": [
        "default",
        "empty",
        "query",
        "loading",
        "input-error",
        "warning",
        "confirmed",
        "cancelled"
      ]
    },
    {
      "id": "prompt-placeholder",
      "name": "Prompt/placeholder",
      "role": "textbox",
      "description": "Prompt/placeholder is a source-identified part of Validated Quick Input prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Validated Quick Input prompt; nested within its source-identified content or control region.",
      "interaction": "Use prompt/placeholder through the owning validated quick input prompt source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "qc-636-683",
        "qc-617-633"
      ],
      "stateIds": [
        "default",
        "empty",
        "query",
        "loading",
        "input-error",
        "warning",
        "confirmed",
        "cancelled"
      ]
    },
    {
      "id": "severity-decoration",
      "name": "Severity decoration",
      "role": "region",
      "description": "Severity decoration is a source-identified part of Validated Quick Input prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Validated Quick Input prompt; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "qc-636-683",
        "qc-617-633"
      ],
      "stateIds": [
        "default",
        "empty",
        "query",
        "loading",
        "input-error",
        "warning",
        "confirmed",
        "cancelled"
      ]
    },
    {
      "id": "validation-message",
      "name": "Validation message",
      "role": "region",
      "description": "Validation message is a source-identified part of Validated Quick Input prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Validated Quick Input prompt; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "qc-636-683",
        "qc-617-633"
      ],
      "stateIds": [
        "default",
        "empty",
        "query",
        "loading",
        "input-error",
        "warning",
        "confirmed",
        "cancelled"
      ]
    },
    {
      "id": "pending-validation",
      "name": "Pending validation",
      "role": "region",
      "description": "Pending validation is a source-identified part of Validated Quick Input prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Validated Quick Input prompt; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "qc-636-683",
        "qc-617-633"
      ],
      "stateIds": [
        "default",
        "empty",
        "query",
        "loading",
        "input-error",
        "warning",
        "confirmed",
        "cancelled"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Validated Quick Input prompt: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "empty",
      "label": "No available content",
      "trigger": "Review the branch with no rows or normalized-away presentation.",
      "description": "Validated Quick Input prompt: No phantom action or data value is created.",
      "acceptance": "No phantom action or data value is created."
    },
    {
      "id": "query",
      "label": "Query entered",
      "trigger": "Type into the owning prompt or filter input.",
      "description": "Validated Quick Input prompt: Input identity is retained while suggestions or validation update.",
      "acceptance": "Input identity is retained while suggestions or validation update."
    },
    {
      "id": "loading",
      "label": "Pending work",
      "trigger": "Begin the source-owned asynchronous operation.",
      "description": "Validated Quick Input prompt: Progress is local to the surface and does not imply completed work.",
      "acceptance": "Progress is local to the surface and does not imply completed work."
    },
    {
      "id": "input-error",
      "label": "Input rejected",
      "trigger": "Review a source-declared invalid-input branch.",
      "description": "Validated Quick Input prompt: The error remains associated with the input; acceptance follows the source validation contract.",
      "acceptance": "The error remains associated with the input; acceptance follows the source validation contract."
    },
    {
      "id": "warning",
      "label": "Nonblocking warning",
      "trigger": "Review a warning result from validation.",
      "description": "Validated Quick Input prompt: Warning appearance is distinct from an error that blocks acceptance.",
      "acceptance": "Warning appearance is distinct from an error that blocks acceptance."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Invoke a supported primary action.",
      "description": "Validated Quick Input prompt: The source-owned result is represented; the static specimen does not run application commands.",
      "acceptance": "The source-owned result is represented; the static specimen does not run application commands."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Choose the source-defined cancel/leave path.",
      "description": "Validated Quick Input prompt: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
      "acceptance": "The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent."
    }
  ],
  "tokens": [
    "--vscode-quickInput-background",
    "--vscode-inputValidation-errorBorder",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.quick-pick"
});
