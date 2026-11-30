import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.context-menu-separator",
  "app": "codeoss",
  "title": "Menu separator and group header",
  "description": "Source-traced menu separator and group header with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Separate command groups and optional headings without introducing a focusable action.",
  "pattern": "menu",
  "details": {
    "kind": "menu-item",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Caller action list contains Separator or group-title metadata.",
    "anchor": "Element, pointer event or explicit coordinates supplied by the calling context.",
    "positioning": "Shares menu width and separates adjacent action groups.",
    "collision": "Shares menu width and separates adjacent action groups.",
    "dismissal": "Presentation-only; it has no independent invocation.",
    "focus": "Not focusable; labeled headers are referenced by following group items via aria-describedby.",
    "restoration": "ContextMenuHandler and ContextView restore prior focus only under their documented cancellation/focus conditions.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Browser ContextView → Menu → ActionBar; Electron native menus have a separate service path.",
    "scroll": "Menu content scrolls locally; submenu source explicitly cleans up or relayouts when its parent scroll state changes.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "cleanMenuActions normalizes list; MenuSeparatorActionViewItem draws presentational header.",
    "sourceAnchors": [
      {
        "id": "menu-1084-1110",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "MenuSeparatorActionViewItem",
        "startLine": 1084,
        "endLine": 1110,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L1084-L1110"
      },
      {
        "id": "menu-1113-1147",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "cleanMenuActions",
        "startLine": 1113,
        "endLine": 1147,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L1113-L1147"
      }
    ],
    "facts": [
      {
        "id": "menu-separator-header",
        "claim": "Labeled separator produces an identified presentational group heading.",
        "evidence": "source",
        "sourceIds": [
          "menu-1084-1110"
        ]
      },
      {
        "id": "menu-normalization",
        "claim": "Leading/trailing/consecutive separators and submenu cycles are cleaned; labeled group separators can remain.",
        "evidence": "source",
        "sourceIds": [
          "menu-1113-1147"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "group label",
        "to": "group-header",
        "effect": "Menu separator and group header: The heading separates related items and is not an action target.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "no actions",
        "to": "empty",
        "effect": "Menu separator and group header: No phantom action or data value is created.",
        "sourceIds": [],
        "evidence": "specimen"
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
      "id": "separator-rule",
      "name": "Separator rule",
      "role": "separator",
      "description": "Separator rule is a source-identified part of Menu separator and group header. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Menu separator and group header; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-1084-1110",
        "menu-1113-1147"
      ],
      "stateIds": [
        "default",
        "group-header",
        "empty"
      ],
      "accessibility": "Presentation-only separator; do not create a keyboard focus stop or command action."
    },
    {
      "id": "optional-group-title",
      "name": "Optional group title",
      "role": "heading",
      "description": "Optional group title is a source-identified part of Menu separator and group header. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Menu separator and group header; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-1084-1110",
        "menu-1113-1147"
      ],
      "stateIds": [
        "default",
        "group-header",
        "empty"
      ]
    },
    {
      "id": "following-action-group",
      "name": "Following action group",
      "role": "button",
      "description": "Following action group is a source-identified part of Menu separator and group header. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Menu separator and group header; nested within its source-identified content or control region.",
      "interaction": "Use following action group through the owning menu separator and group header source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "menu-1084-1110",
        "menu-1113-1147"
      ],
      "stateIds": [
        "default",
        "group-header",
        "empty"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Menu separator and group header: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "group-header",
      "label": "Menu group header",
      "trigger": "Render a labelled menu separator.",
      "description": "Menu separator and group header: The heading separates related items and is not an action target.",
      "acceptance": "The heading separates related items and is not an action target."
    },
    {
      "id": "empty",
      "label": "No available content",
      "trigger": "Review the branch with no rows or normalized-away presentation.",
      "description": "Menu separator and group header: No phantom action or data value is created.",
      "acceptance": "No phantom action or data value is created."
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
