import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.hover-actions",
  "app": "codeoss",
  "title": "Hover action row",
  "description": "Source-traced hover action row with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Keep contextual commands reachable inside the hover and close the owning card only through its supported action or dismissal path.",
  "pattern": "panel",
  "details": {
    "kind": "hover",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Provide nonempty options.actions to a HoverWidget.",
    "anchor": "Hover target elements supply the anchor rectangle; the source can also nest a target inside an existing hover.",
    "positioning": "Action row is within the hover allocation, below content.",
    "collision": "Action row is within the hover allocation, below content.",
    "dismissal": "Running a hover action invokes action.run then disposes the hover.",
    "focus": "Action hovers include the hover container in the pointer-safe region; actions remain reachable after moving from anchor to hover.",
    "restoration": "Focused hover disposal restores the saved focus target where that target remains valid.",
    "pointerTravel": "The source includes the hover container in pointer tracking when content/actions permit interaction; locked state changes disposal conditions.",
    "layering": "HoverService tracks parent/child hover lifetimes and presents them through ContextView.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "HoverWidget renders each action with HoverAction and keybinding lookup.",
    "sourceAnchors": [
      {
        "id": "hw-227-244",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverWidget.ts",
        "symbol": "HoverWidget action rendering",
        "startLine": 227,
        "endLine": 244,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L227-L244"
      },
      {
        "id": "hw-254-303",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverWidget.ts",
        "symbol": "HoverWidget hideOnHover",
        "startLine": 254,
        "endLine": 303,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L254-L303"
      }
    ],
    "facts": [
      {
        "id": "hover-actions-present",
        "claim": "Actions render into an explicit status-bar/actions row and use command keybinding labels.",
        "evidence": "source",
        "sourceIds": [
          "hw-227-244"
        ]
      },
      {
        "id": "hover-actions-safe",
        "claim": "When actions exist, hideOnHover is false, permitting pointer entry into the hover body.",
        "evidence": "source",
        "sourceIds": [
          "hw-254-303"
        ]
      }
    ],
    "transitions": [
      {
        "from": "closed",
        "event": "show",
        "to": "open",
        "effect": "The source creates a status/action row under the hover content.",
        "sourceIds": [
          "hw-227-244",
          "hw-254-303"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "pointerenter",
        "to": "hover",
        "effect": "The pointer-safe hover region retains the card while the action is reached.",
        "sourceIds": [
          "hw-227-244",
          "hw-254-303"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "primary action",
        "to": "confirmed",
        "effect": "Call the action and dispose the owning hover.",
        "sourceIds": [
          "hw-227-244",
          "hw-254-303"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "HoverService.setupManagedHover/showDelayedHover",
      "HoverService._createHover",
      "platform HoverWidget",
      "base HoverWidget",
      "HoverContextViewDelegate",
      "ContextView"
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
      "id": "status-bar-row",
      "name": "Status bar row",
      "role": "toolbar",
      "description": "Status bar row is a source-identified part of Hover action row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover action row; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "hw-227-244",
        "hw-254-303"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "hover",
        "action-focused",
        "confirmed"
      ]
    },
    {
      "id": "action-label",
      "name": "Action label",
      "role": "text",
      "description": "Action label is a source-identified part of Hover action row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover action row; nested within its source-identified content or control region.",
      "interaction": "Use action label through the owning hover action row source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "hw-227-244",
        "hw-254-303"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "hover",
        "action-focused",
        "confirmed"
      ],
      "parentElementId": "status-bar-row"
    },
    {
      "id": "optional-command-icon",
      "name": "Optional command icon",
      "role": "presentation",
      "description": "Optional command icon is a source-identified part of Hover action row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover action row; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "hw-227-244",
        "hw-254-303"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "hover",
        "action-focused",
        "confirmed"
      ],
      "parentElementId": "status-bar-row"
    },
    {
      "id": "keybinding-hint",
      "name": "Keybinding hint",
      "role": "text",
      "description": "Keybinding hint is a source-identified part of Hover action row. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover action row; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "hw-227-244",
        "hw-254-303"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "hover",
        "action-focused",
        "confirmed"
      ],
      "parentElementId": "status-bar-row"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Hover action row: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Hover action row: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Hover action row: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "hover",
      "label": "Pointer inside",
      "trigger": "Move the pointer onto the named row or into an interactive hover.",
      "description": "Hover action row: Only hover emphasis or allowed contextual information changes; no command runs automatically.",
      "acceptance": "Only hover emphasis or allowed contextual information changes; no command runs automatically."
    },
    {
      "id": "action-focused",
      "label": "Action focused",
      "trigger": "Review the action focused source branch.",
      "description": "Hover action row: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Invoke a supported primary action.",
      "description": "Hover action row: The source-owned result is represented; the static specimen does not run application commands.",
      "acceptance": "The source-owned result is represented; the static specimen does not run application commands."
    }
  ],
  "tokens": [
    "--vscode-editorHoverWidget-background",
    "--vscode-editorHoverWidget-border",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.hover-card"
});
