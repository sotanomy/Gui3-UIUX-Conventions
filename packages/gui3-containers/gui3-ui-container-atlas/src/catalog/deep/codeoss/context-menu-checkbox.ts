import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.context-menu-checkbox",
  "app": "codeoss",
  "title": "Checkable menu item",
  "description": "Source-traced checkable menu item with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Represent a caller-owned boolean action value within a menu without confusing its checked value with focus.",
  "pattern": "menu",
  "details": {
    "kind": "menu-item",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "IAction.checked is defined; action invocation updates caller-owned state.",
    "anchor": "Element, pointer event or explicit coordinates supplied by the calling context.",
    "positioning": "Checkmark is in the menu item gutter, not a separate form control.",
    "collision": "Checkmark is in the menu item gutter, not a separate form control.",
    "dismissal": "Shares the menu action invocation lifecycle; do not infer persistent nonclosing behavior merely because it is checkable.",
    "focus": "Uses menu action-bar navigation, not form checkbox Tab traversal.",
    "restoration": "ContextMenuHandler and ContextView restore prior focus only under their documented cancellation/focus conditions.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Browser ContextView → Menu → ActionBar; Electron native menus have a separate service path.",
    "scroll": "Menu content scrolls locally; submenu source explicitly cleans up or relayouts when its parent scroll state changes.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "Action.checked owns value; item renders menuitemcheckbox/aria-checked.",
    "sourceAnchors": [
      {
        "id": "menu-751-764",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "BaseMenuActionViewItem.updateChecked",
        "startLine": 751,
        "endLine": 764,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L751-L764"
      }
    ],
    "facts": [
      {
        "id": "menu-checked-role",
        "claim": "A defined checked value sets role menuitemcheckbox and true/false aria-checked; undefined uses menuitem.",
        "evidence": "source",
        "sourceIds": [
          "menu-751-764"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "checked changed",
        "to": "checked",
        "effect": "Render checked gutter and menuitemcheckbox aria-checked state.",
        "sourceIds": [
          "menu-751-764"
        ],
        "evidence": "source"
      },
      {
        "from": "checked",
        "event": "checked changed",
        "to": "default",
        "effect": "Render the unchecked value; caller owns the model.",
        "sourceIds": [
          "menu-751-764"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "TreeView.onContextMenu",
      "TreeMenus.getResourceContextActions",
      "ContextMenuService",
      "ContextMenuHandler",
      "ContextViewService",
      "ContextView",
      "Menu",
      "ActionBar"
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
      "id": "checkmark-gutter",
      "name": "Checkmark gutter",
      "role": "presentation",
      "description": "Checkmark gutter is a source-identified part of Checkable menu item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Checkable menu item; the enclosing source-owned surface.",
      "interaction": "Use checkmark gutter through the owning checkable menu item source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "menu-751-764"
      ],
      "stateIds": [
        "default",
        "checked",
        "keyboard-focus",
        "disabled"
      ]
    },
    {
      "id": "label",
      "name": "Label",
      "role": "text",
      "description": "Label is a source-identified part of Checkable menu item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Checkable menu item; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-751-764"
      ],
      "stateIds": [
        "default",
        "checked",
        "keyboard-focus",
        "disabled"
      ]
    },
    {
      "id": "optional-keybinding",
      "name": "Optional keybinding",
      "role": "text",
      "description": "Optional keybinding is a source-identified part of Checkable menu item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Checkable menu item; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-751-764"
      ],
      "stateIds": [
        "default",
        "checked",
        "keyboard-focus",
        "disabled"
      ]
    },
    {
      "id": "checked-semantic-state",
      "name": "Checked semantic state",
      "role": "text",
      "description": "Checked semantic state is a source-identified part of Checkable menu item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Checkable menu item; nested within its source-identified content or control region.",
      "interaction": "Use checked semantic state through the owning checkable menu item source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "menu-751-764"
      ],
      "stateIds": [
        "default",
        "checked",
        "keyboard-focus",
        "disabled"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Checkable menu item: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "checked",
      "label": "Checked item",
      "trigger": "Activate a source-declared checkable menu item.",
      "description": "Checkable menu item: A checkmark and checked semantics identify the value independently of focus.",
      "acceptance": "A checkmark and checked semantics identify the value independently of focus."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Checkable menu item: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "disabled",
      "label": "Action unavailable",
      "trigger": "Review a source branch in which the action or row is unavailable.",
      "description": "Checkable menu item: Unavailable styling is distinct from hover and the action is not represented as runnable.",
      "acceptance": "Unavailable styling is distinct from hover and the action is not represented as runnable."
    }
  ],
  "tokens": [
    "--vscode-menu-background",
    "--vscode-menu-foreground",
    "--vscode-menu-selectionBackground",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.context-menu-item"
});
