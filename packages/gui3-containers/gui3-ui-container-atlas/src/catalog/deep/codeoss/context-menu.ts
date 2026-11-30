import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.context-menu",
  "app": "codeoss",
  "title": "Browser context menu",
  "description": "Source-traced browser context menu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Expose contextual commands at the invoking target, with clear hover selection, keyboard focus, submenu traversal and dismissal.",
  "pattern": "menu",
  "details": {
    "kind": "context-menu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Caller supplies anchor and a nonempty actions array to ContextMenuService/Handler.",
    "anchor": "Element, pointer event or explicit coordinates supplied by the calling context.",
    "positioning": "Anchor can be element, mouse point or explicit coordinates; ContextView computes layout. canRelayout is false for the handler, so many layout events dismiss.",
    "collision": "Anchor can be element, mouse point or explicit coordinates; ContextView computes layout. canRelayout is false for the handler, so many layout events dismiss.",
    "dismissal": "Menu cancellation, menu blur, window blur and outside non-right-button mousedown hide the context view. Action execution hides the menu before running completion feedback.",
    "focus": "Save active element on open. On cancel, restore only when focus remains within this menu/container; popover-hosted route delegates restoration to ContextView.",
    "restoration": "ContextMenuHandler and ContextView restore prior focus only under their documented cancellation/focus conditions.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Browser ContextView → Menu → ActionBar; Electron native menus have a separate service path.",
    "scroll": "Menu content scrolls locally; submenu source explicitly cleans up or relayouts when its parent scroll state changes.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "Caller resolves actions/context; ContextMenuHandler presents Menu and ActionRunner through ContextView.",
    "sourceAnchors": [
      {
        "id": "cm-43-50",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/contextview/browser/contextMenuHandler.ts",
        "symbol": "ContextMenuHandler.showContextMenu",
        "startLine": 43,
        "endLine": 50,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L43-L50"
      },
      {
        "id": "cm-108-139",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/contextview/browser/contextMenuHandler.ts",
        "symbol": "ContextMenuHandler event wiring",
        "startLine": 108,
        "endLine": 139,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L108-L139"
      },
      {
        "id": "cm-51-72",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/contextview/browser/contextMenuHandler.ts",
        "symbol": "ContextMenuHandler.showContextMenu",
        "startLine": 51,
        "endLine": 72,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L51-L72"
      },
      {
        "id": "cm-153-169",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/contextview/browser/contextMenuHandler.ts",
        "symbol": "ContextMenuHandler.onHide",
        "startLine": 153,
        "endLine": 169,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L153-L169"
      },
      {
        "id": "cm-173-181",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/contextview/browser/contextMenuHandler.ts",
        "symbol": "ContextMenuHandler.onActionRun/onDidActionRun",
        "startLine": 173,
        "endLine": 181,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/contextview/browser/contextMenuHandler.ts#L173-L181"
      },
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
        "id": "menu-empty",
        "claim": "Empty action arrays do not render a menu.",
        "evidence": "source",
        "sourceIds": [
          "cm-43-50"
        ]
      },
      {
        "id": "menu-dismiss",
        "claim": "Cancel/blur/window blur and outside mouse press hide the view; another right click is exempted.",
        "evidence": "source",
        "sourceIds": [
          "cm-108-139"
        ]
      },
      {
        "id": "menu-focus",
        "claim": "The handler saves focus and restores it conditionally; the popover host manages its own restoration.",
        "evidence": "source",
        "sourceIds": [
          "cm-51-72",
          "cm-153-169"
        ]
      },
      {
        "id": "menu-actions",
        "claim": "Action execution hides the context view and reports noncancellation failures through NotificationService.",
        "evidence": "source",
        "sourceIds": [
          "cm-173-181"
        ]
      },
      {
        "id": "context-menu-submenu-cascade",
        "claim": "When a row represents a submenu action, the shared Menu widget opens its child through pointer scheduling or Right Arrow/Enter and restores the parent on child cancellation.",
        "evidence": "source",
        "sourceIds": [
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ]
      }
    ],
    "transitions": [
      {
        "from": "closed",
        "event": "contextmenu",
        "to": "open",
        "effect": "Caller supplies nonempty contextual actions and an anchor; the host presents the menu.",
        "sourceIds": [
          "cm-43-50",
          "cm-108-139",
          "cm-51-72",
          "cm-153-169",
          "cm-173-181",
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "pointerenter",
        "to": "item-hover",
        "effect": "The enabled command row is emphasized without invocation.",
        "sourceIds": [
          "cm-43-50",
          "cm-108-139",
          "cm-51-72",
          "cm-153-169",
          "cm-173-181",
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "specimen"
      },
      {
        "from": "item-hover",
        "event": "250 ms / ArrowRight",
        "to": "submenu-open",
        "effect": "For a submenu row, the shared source opens a child Menu after its pointer delay or immediately from keyboard.",
        "sourceIds": [
          "cm-43-50",
          "cm-108-139",
          "cm-51-72",
          "cm-153-169",
          "cm-173-181",
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "submenu-open",
        "event": "ArrowLeft",
        "to": "open",
        "effect": "Cancel the child menu and return focus to its parent row.",
        "sourceIds": [
          "cm-43-50",
          "cm-108-139",
          "cm-51-72",
          "cm-153-169",
          "cm-173-181",
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "outside press",
        "to": "dismissed",
        "effect": "The context-menu handler hides the surface on its supported outside-pointer route.",
        "sourceIds": [
          "cm-43-50",
          "cm-108-139",
          "cm-51-72",
          "cm-153-169",
          "cm-173-181",
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "Escape",
        "to": "cancelled",
        "effect": "Cancel the menu and apply conditional focus restoration.",
        "sourceIds": [
          "cm-43-50",
          "cm-108-139",
          "cm-51-72",
          "cm-153-169",
          "cm-173-181",
          "menu-791-824",
          "menu-833-890",
          "menu-932-1015",
          "menu-1051-1055"
        ],
        "evidence": "source"
      },
      {
        "from": "item-hover",
        "event": "primary action",
        "to": "confirmed",
        "effect": "Run the enabled contextual action through the owning action runner.",
        "sourceIds": [
          "cm-43-50",
          "cm-108-139",
          "cm-51-72",
          "cm-153-169",
          "cm-173-181",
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
      "id": "context-view-host",
      "name": "Context view host",
      "role": "menu",
      "description": "Context view host is a source-identified part of Browser context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser context menu; the enclosing source-owned surface.",
      "interaction": "Use context view host through the owning browser context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "cm-43-50",
        "cm-108-139",
        "cm-51-72",
        "cm-153-169",
        "cm-173-181"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "disabled",
        "confirmed",
        "cancelled",
        "dismissed",
        "item-hover",
        "submenu-open"
      ]
    },
    {
      "id": "optional-mouse-blocker",
      "name": "Optional mouse blocker",
      "role": "presentation",
      "description": "Optional mouse blocker is a source-identified part of Browser context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser context menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cm-43-50",
        "cm-108-139",
        "cm-51-72",
        "cm-153-169",
        "cm-173-181"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "disabled",
        "confirmed",
        "cancelled",
        "dismissed",
        "item-hover",
        "submenu-open"
      ],
      "parentElementId": "context-view-host"
    },
    {
      "id": "vertical-menu-action-bar",
      "name": "Vertical menu action bar",
      "role": "menu",
      "description": "Vertical menu action bar is a source-identified part of Browser context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser context menu; nested within its source-identified content or control region.",
      "interaction": "Use vertical menu action bar through the owning browser context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "cm-43-50",
        "cm-108-139",
        "cm-51-72",
        "cm-153-169",
        "cm-173-181"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "disabled",
        "confirmed",
        "cancelled",
        "dismissed",
        "item-hover",
        "submenu-open"
      ],
      "parentElementId": "context-view-host"
    },
    {
      "id": "action-rows",
      "name": "Action rows",
      "role": "menuitem",
      "description": "Action rows is a source-identified part of Browser context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser context menu; nested within its source-identified content or control region.",
      "interaction": "Use action rows through the owning browser context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "cm-43-50",
        "cm-108-139",
        "cm-51-72",
        "cm-153-169",
        "cm-173-181"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "disabled",
        "confirmed",
        "cancelled",
        "dismissed",
        "item-hover",
        "submenu-open"
      ],
      "parentElementId": "context-view-host"
    },
    {
      "id": "separators",
      "name": "Separators",
      "role": "separator",
      "description": "Separators is a source-identified part of Browser context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser context menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cm-43-50",
        "cm-108-139",
        "cm-51-72",
        "cm-153-169",
        "cm-173-181"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "disabled",
        "confirmed",
        "cancelled",
        "dismissed",
        "item-hover",
        "submenu-open"
      ],
      "accessibility": "Presentation-only separator; do not create a keyboard focus stop or command action.",
      "parentElementId": "context-view-host"
    },
    {
      "id": "nested-menus",
      "name": "Nested menus",
      "role": "menu",
      "description": "Nested menus is a source-identified part of Browser context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Browser context menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cm-43-50",
        "cm-108-139",
        "cm-51-72",
        "cm-153-169",
        "cm-173-181"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "keyboard-focus",
        "disabled",
        "confirmed",
        "cancelled",
        "dismissed",
        "item-hover",
        "submenu-open"
      ],
      "parentElementId": "context-view-host"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Browser context menu: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Browser context menu: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Browser context menu: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Browser context menu: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "disabled",
      "label": "Action unavailable",
      "trigger": "Review a source branch in which the action or row is unavailable.",
      "description": "Browser context menu: Unavailable styling is distinct from hover and the action is not represented as runnable.",
      "acceptance": "Unavailable styling is distinct from hover and the action is not represented as runnable."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Invoke a supported primary action.",
      "description": "Browser context menu: The source-owned result is represented; the static specimen does not run application commands.",
      "acceptance": "The source-owned result is represented; the static specimen does not run application commands."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Choose the source-defined cancel/leave path.",
      "description": "Browser context menu: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
      "acceptance": "The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent."
    },
    {
      "id": "dismissed",
      "label": "Dismissed",
      "trigger": "Leave or dismiss through the supported source route.",
      "description": "Browser context menu: The current transient surface is gone and the relevant return target is represented.",
      "acceptance": "The current transient surface is gone and the relevant return target is represented."
    },
    {
      "id": "item-hover",
      "label": "Item hover",
      "trigger": "Move over an enabled command row.",
      "description": "Emphasize the command row without executing it.",
      "acceptance": "Parent and child commands remain distinguishable; keyboard return reaches the parent row."
    },
    {
      "id": "submenu-open",
      "label": "Submenu open",
      "trigger": "Keep the pointer over a submenu row or press ArrowRight.",
      "description": "Show the child command menu beside its owning row.",
      "acceptance": "Parent and child commands remain distinguishable; keyboard return reaches the parent row."
    }
  ],
  "tokens": [
    "--vscode-menu-background",
    "--vscode-menu-foreground",
    "--vscode-menu-selectionBackground",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.workbench"
});
