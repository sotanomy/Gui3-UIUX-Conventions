import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.context-menu-item",
  "app": "codeoss",
  "title": "Context menu action item",
  "description": "Source-traced context menu action item with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Present an enabled, disabled or alternate command with aligned label, icon and keybinding information.",
  "pattern": "menu",
  "details": {
    "kind": "menu-item",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Mouse navigation or arrow-key focus within a vertical Menu.",
    "anchor": "Element, pointer event or explicit coordinates supplied by the calling context.",
    "positioning": "Item width is owned by Menu; keybinding and submenu gutter must remain aligned.",
    "collision": "Item width is owned by Menu; keybinding and submenu gutter must remain aligned.",
    "dismissal": "Invocation goes through action runner; context menu handler closes the surface.",
    "focus": "Menu's ActionBar focuses only enabled items, skips separators, and uses Up/Down, Home/End. Tab is prevented rather than leaving the menu.",
    "restoration": "ContextMenuHandler and ContextView restore prior focus only under their documented cancellation/focus conditions.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Browser ContextView → Menu → ActionBar; Electron native menus have a separate service path.",
    "scroll": "Menu content scrolls locally; submenu source explicitly cleans up or relayouts when its parent scroll state changes.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "IAction state feeds BaseMenuActionViewItem; Menu chooses semantic role and action renderer.",
    "sourceAnchors": [
      {
        "id": "menu-106-145",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "Menu constructor",
        "startLine": 106,
        "endLine": 145,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L106-L145"
      },
      {
        "id": "menu-725-748",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "BaseMenuActionViewItem.updateEnabled",
        "startLine": 725,
        "endLine": 748,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L725-L748"
      },
      {
        "id": "ab-139-210",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/actionbar/actionbar.ts",
        "symbol": "ActionBar keyboard handling",
        "startLine": 139,
        "endLine": 210,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/actionbar/actionbar.ts#L139-L210"
      }
    ],
    "facts": [
      {
        "id": "menu-item-navigation",
        "claim": "Menu is a vertical ActionBar with role menu, focusOnlyEnabledItems true and platform-specific activation keys.",
        "evidence": "source",
        "sourceIds": [
          "menu-106-145"
        ]
      },
      {
        "id": "menu-item-disabled",
        "claim": "Disabled actions receive aria-disabled and disabled styling.",
        "evidence": "source",
        "sourceIds": [
          "menu-725-748"
        ]
      },
      {
        "id": "menu-item-keys",
        "claim": "ActionBar handles directional focus, Escape cancellation, Home/End and trigger keys.",
        "evidence": "source",
        "sourceIds": [
          "ab-139-210"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "pointerenter",
        "to": "hover",
        "effect": "ActionBar emphasizes the row without executing it.",
        "sourceIds": [
          "menu-106-145",
          "menu-725-748",
          "ab-139-210"
        ],
        "evidence": "source"
      },
      {
        "from": "default",
        "event": "ArrowDown",
        "to": "keyboard-focus",
        "effect": "Menu navigation focuses an enabled action and skips separators.",
        "sourceIds": [
          "menu-106-145",
          "menu-725-748",
          "ab-139-210"
        ],
        "evidence": "source"
      },
      {
        "from": "keyboard-focus",
        "event": "primary action",
        "to": "confirmed",
        "effect": "The action runner receives the source action context.",
        "sourceIds": [
          "menu-106-145",
          "menu-725-748",
          "ab-139-210"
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
      "id": "check-icon-gutter",
      "name": "Check/icon gutter",
      "role": "presentation",
      "description": "Check/icon gutter is a source-identified part of Context menu action item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Context menu action item; the enclosing source-owned surface.",
      "interaction": "Use check/icon gutter through the owning context menu action item source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "menu-106-145",
        "menu-725-748",
        "ab-139-210"
      ],
      "stateIds": [
        "default",
        "hover",
        "keyboard-focus",
        "disabled",
        "alternate-action",
        "confirmed"
      ]
    },
    {
      "id": "label-with-mnemonic",
      "name": "Label with mnemonic",
      "role": "text",
      "description": "Label with mnemonic is a source-identified part of Context menu action item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Context menu action item; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-106-145",
        "menu-725-748",
        "ab-139-210"
      ],
      "stateIds": [
        "default",
        "hover",
        "keyboard-focus",
        "disabled",
        "alternate-action",
        "confirmed"
      ]
    },
    {
      "id": "keybinding-hint",
      "name": "Keybinding hint",
      "role": "text",
      "description": "Keybinding hint is a source-identified part of Context menu action item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Context menu action item; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-106-145",
        "menu-725-748",
        "ab-139-210"
      ],
      "stateIds": [
        "default",
        "hover",
        "keyboard-focus",
        "disabled",
        "alternate-action",
        "confirmed"
      ]
    },
    {
      "id": "disabled-styling",
      "name": "Disabled styling",
      "role": "region",
      "description": "Disabled styling is a source-identified part of Context menu action item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Context menu action item; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-106-145",
        "menu-725-748",
        "ab-139-210"
      ],
      "stateIds": [
        "default",
        "hover",
        "keyboard-focus",
        "disabled",
        "alternate-action",
        "confirmed"
      ]
    },
    {
      "id": "selected-focused-row",
      "name": "Selected/focused row",
      "role": "menuitem",
      "description": "Selected/focused row is a source-identified part of Context menu action item. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Context menu action item; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-106-145",
        "menu-725-748",
        "ab-139-210"
      ],
      "stateIds": [
        "default",
        "hover",
        "keyboard-focus",
        "disabled",
        "alternate-action",
        "confirmed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Context menu action item: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "hover",
      "label": "Pointer inside",
      "trigger": "Move the pointer onto the named row or into an interactive hover.",
      "description": "Context menu action item: Only hover emphasis or allowed contextual information changes; no command runs automatically.",
      "acceptance": "Only hover emphasis or allowed contextual information changes; no command runs automatically."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Context menu action item: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "disabled",
      "label": "Action unavailable",
      "trigger": "Review a source branch in which the action or row is unavailable.",
      "description": "Context menu action item: Unavailable styling is distinct from hover and the action is not represented as runnable.",
      "acceptance": "Unavailable styling is distinct from hover and the action is not represented as runnable."
    },
    {
      "id": "alternate-action",
      "label": "Alternate action",
      "trigger": "Review the alternate action source branch.",
      "description": "Context menu action item: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Invoke a supported primary action.",
      "description": "Context menu action item: The source-owned result is represented; the static specimen does not run application commands.",
      "acceptance": "The source-owned result is represented; the static specimen does not run application commands."
    }
  ],
  "tokens": [
    "--vscode-menu-background",
    "--vscode-menu-foreground",
    "--vscode-menu-selectionBackground",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.context-menu"
});
