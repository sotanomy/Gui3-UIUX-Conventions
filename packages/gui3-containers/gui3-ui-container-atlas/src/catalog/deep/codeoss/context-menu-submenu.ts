import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.context-menu-submenu",
  "app": "codeoss",
  "title": "Hover submenu cascade",
  "description": "Source-traced hover submenu cascade with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Open a related command group beside its parent row with deliberate pointer timing, edge fallback and keyboard return.",
  "pattern": "menu",
  "details": {
    "kind": "submenu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Pointer entry schedules child open; Right Arrow or Enter opens immediately and selects child.",
    "anchor": "Element, pointer event or explicit coordinates supplied by the calling context.",
    "positioning": "Prefer right/below, then fit to window; child uses fixed position and compensates zoom. Avoid submenu cycles.",
    "collision": "Prefer right/below, then fit to window; child uses fixed position and compensates zoom. Avoid submenu cycles.",
    "dismissal": "Pointer exit schedules cleanup if focus is not inside parent item; Left Arrow/cancel closes child and focuses parent row.",
    "focus": "Child is another Menu. Parent exposes aria-haspopup and aria-expanded.",
    "restoration": "ContextMenuHandler and ContextView restore prior focus only under their documented cancellation/focus conditions.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Browser ContextView → Menu → ActionBar; Electron native menus have a separate service path.",
    "scroll": "Menu content scrolls locally; submenu source explicitly cleans up or relayouts when its parent scroll state changes.",
    "timing": "Open scheduler 250 ms; close scheduler 750 ms in reviewed menu.ts. These are source defaults for this widget, not global app constants.",
    "owner": "SubmenuMenuActionViewItem owns child Menu, delayed schedulers and cleanup.",
    "sourceAnchors": [
      {
        "id": "menu-791-824",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "SubmenuMenuActionViewItem constructor",
        "startLine": 791,
        "endLine": 824,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L791-L824"
      },
      {
        "id": "menu-833-890",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "SubmenuMenuActionViewItem.render",
        "startLine": 833,
        "endLine": 890,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L833-L890"
      },
      {
        "id": "menu-932-1015",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "calculateSubmenuMenuLayout/createSubmenu",
        "startLine": 932,
        "endLine": 1015,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L932-L1015"
      },
      {
        "id": "menu-1051-1055",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/menu/menu.ts",
        "symbol": "SubmenuMenuActionViewItem.updateExpanded",
        "startLine": 1051,
        "endLine": 1055,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/menu/menu.ts#L1051-L1055"
      }
    ],
    "facts": [
      {
        "id": "submenu-timing",
        "claim": "The source creates a 250 ms open scheduler and 750 ms close scheduler.",
        "evidence": "source",
        "sourceIds": [
          "menu-791-824"
        ]
      },
      {
        "id": "submenu-keyboard",
        "claim": "Right/Enter creates child; mouse enter/leave schedules open/close.",
        "evidence": "source",
        "sourceIds": [
          "menu-833-890"
        ]
      },
      {
        "id": "submenu-position",
        "claim": "The child computes viewport-fitting layout, mounts fixed, and Left Arrow or cancellation restores parent focus.",
        "evidence": "source",
        "sourceIds": [
          "menu-932-1015"
        ]
      },
      {
        "id": "submenu-aria",
        "claim": "Parent submenu item updates aria-expanded when open state changes.",
        "evidence": "source",
        "sourceIds": [
          "menu-1051-1055"
        ]
      }
    ],
    "transitions": [
      {
        "from": "closed",
        "event": "pointerenter",
        "to": "hover-delay",
        "effect": "The submenu open scheduler is armed.",
        "sourceIds": [
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "hover-delay",
        "event": "250 ms elapsed",
        "to": "open",
        "effect": "Create the child Menu.",
        "sourceIds": [
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "ArrowRight / Enter",
        "to": "keyboard-focus",
        "effect": "Open/select the child immediately through keyboard routing.",
        "sourceIds": [
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "edge collision",
        "to": "edge-flipped",
        "effect": "Fixed child-menu layout chooses a fitting side.",
        "sourceIds": [
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "focusout",
        "to": "close-pending",
        "effect": "Arm the 750 ms cleanup scheduler.",
        "sourceIds": [
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "keyboard-focus",
        "event": "ArrowLeft",
        "to": "parent-restored",
        "effect": "Dispose child and focus the parent menu row.",
        "sourceIds": [
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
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
      "id": "parent-row",
      "name": "Parent row",
      "role": "menuitem",
      "description": "Parent row is a source-identified part of Hover submenu cascade. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu cascade; the enclosing source-owned surface.",
      "interaction": "Use parent row through the owning hover submenu cascade source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "menu-791-824",
        "menu-833-890",
        "menu-932-1015",
        "menu-1051-1055"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "edge-flipped",
        "keyboard-focus",
        "close-pending",
        "parent-restored"
      ]
    },
    {
      "id": "submenu-chevron",
      "name": "Submenu chevron",
      "role": "presentation",
      "description": "Submenu chevron is a source-identified part of Hover submenu cascade. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu cascade; nested within its source-identified content or control region.",
      "interaction": "Use submenu chevron through the owning hover submenu cascade source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "menu-791-824",
        "menu-833-890",
        "menu-932-1015",
        "menu-1051-1055"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "edge-flipped",
        "keyboard-focus",
        "close-pending",
        "parent-restored"
      ],
      "parentElementId": "child-fixed-position-menu"
    },
    {
      "id": "child-fixed-position-menu",
      "name": "Child fixed-position menu",
      "role": "menu",
      "description": "Child fixed-position menu is a source-identified part of Hover submenu cascade. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu cascade; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-791-824",
        "menu-833-890",
        "menu-932-1015",
        "menu-1051-1055"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "edge-flipped",
        "keyboard-focus",
        "close-pending",
        "parent-restored"
      ]
    },
    {
      "id": "focused-child-row",
      "name": "Focused child row",
      "role": "menuitem",
      "description": "Focused child row is a source-identified part of Hover submenu cascade. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu cascade; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-791-824",
        "menu-833-890",
        "menu-932-1015",
        "menu-1051-1055"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "edge-flipped",
        "keyboard-focus",
        "close-pending",
        "parent-restored"
      ],
      "parentElementId": "child-fixed-position-menu"
    },
    {
      "id": "parent-child-focus-boundary",
      "name": "Parent/child focus boundary",
      "role": "region",
      "description": "Parent/child focus boundary is a source-identified part of Hover submenu cascade. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu cascade; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "menu-791-824",
        "menu-833-890",
        "menu-932-1015",
        "menu-1051-1055"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "edge-flipped",
        "keyboard-focus",
        "close-pending",
        "parent-restored"
      ],
      "parentElementId": "child-fixed-position-menu"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Hover submenu cascade: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Hover submenu cascade: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "hover-delay",
      "label": "Open pending",
      "trigger": "Keep the pointer over the source-defined hover target.",
      "description": "Hover submenu cascade: The invocation target remains stable while the source-specific delay is represented.",
      "acceptance": "The invocation target remains stable while the source-specific delay is represented."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Hover submenu cascade: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "edge-flipped",
      "label": "Edge collision",
      "trigger": "Place the anchor near the allocated viewport edge.",
      "description": "Hover submenu cascade: The specimen shows the fallback side without changing command semantics.",
      "acceptance": "The specimen shows the fallback side without changing command semantics."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Hover submenu cascade: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "close-pending",
      "label": "Close pending",
      "trigger": "Review the close pending source branch.",
      "description": "Hover submenu cascade: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "parent-restored",
      "label": "Parent restored",
      "trigger": "Review the parent restored source branch.",
      "description": "Hover submenu cascade: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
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
