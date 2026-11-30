import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.tree-item-context-menu",
  "app": "codeoss",
  "title": "Tree row context menu",
  "description": "Source-traced tree row context menu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Resolve inline and secondary actions against the correct focused tree item or shared multi-selection context.",
  "pattern": "menu",
  "details": {
    "kind": "context-menu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Tree onContextMenu supplies row and anchor. Menu contexts include view and viewItem.",
    "anchor": "Element, pointer event or explicit coordinates supplied by the calling context.",
    "positioning": "Menu uses event anchor rather than generic center positioning.",
    "collision": "Menu uses event anchor rather than generic center positioning.",
    "dismissal": "Opening hides existing hover; no node or no actions yields no menu; cancellation explicitly refocuses tree.",
    "focus": "Context target receives tree focus. If target is not in selection, action scope becomes that target. Shared multi-select actions are intersected across items.",
    "restoration": "ContextMenuHandler and ContextView restore prior focus only under their documented cancellation/focus conditions.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Browser ContextView → Menu → ActionBar; Electron native menus have a separate service path.",
    "scroll": "Menu content scrolls locally; submenu source explicitly cleans up or relayouts when its parent scroll state changes.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "TreeMenus resolves MenuId.ViewItemContext; inline group becomes row actions and secondary actions become context menu.",
    "sourceAnchors": [
      {
        "id": "tree-847-893",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/workbench/browser/parts/views/treeView.ts",
        "symbol": "TreeView.onContextMenu",
        "startLine": 847,
        "endLine": 893,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/workbench/browser/parts/views/treeView.ts#L847-L893"
      },
      {
        "id": "tree-1802-1840",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/workbench/browser/parts/views/treeView.ts",
        "symbol": "TreeMenus.getElementOverlayContexts/getActions",
        "startLine": 1802,
        "endLine": 1840,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/workbench/browser/parts/views/treeView.ts#L1802-L1840"
      }
    ],
    "facts": [
      {
        "id": "tree-context-selection",
        "claim": "Tree context handler hides hover, sets focused row, resolves target selection, and passes structured tree-view/item context.",
        "evidence": "source",
        "sourceIds": [
          "tree-847-893"
        ]
      },
      {
        "id": "tree-view-item-context",
        "claim": "TreeMenus overlays view/viewItem context keys and splits inline versus context actions, intersecting multi-selection availability.",
        "evidence": "source",
        "sourceIds": [
          "tree-1802-1840"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Tree row context menu: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "pointerenter",
        "to": "hover",
        "effect": "Tree row context menu: Only hover emphasis or allowed contextual information changes; no command runs automatically.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "inline actions",
        "to": "inline-actions",
        "effect": "Tree row context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Tree row context menu: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "multi select",
        "to": "multi-select",
        "effect": "Tree row context menu: Selection identity is separate from focus and command scope.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "no actions",
        "to": "empty",
        "effect": "Tree row context menu: No phantom action or data value is created.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "cancel",
        "to": "cancelled",
        "effect": "Tree row context menu: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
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
      "id": "tree-context-target",
      "name": "Tree context target",
      "role": "menu",
      "description": "Tree context target is a source-identified part of Tree row context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Tree row context menu; the enclosing source-owned surface.",
      "interaction": "Use tree context target through the owning tree row context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "tree-847-893",
        "tree-1802-1840"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "inline-actions",
        "open",
        "multi-select",
        "empty",
        "cancelled"
      ]
    },
    {
      "id": "selected-item-set",
      "name": "Selected item set",
      "role": "region",
      "description": "Selected item set is a source-identified part of Tree row context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Tree row context menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "tree-847-893",
        "tree-1802-1840"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "inline-actions",
        "open",
        "multi-select",
        "empty",
        "cancelled"
      ],
      "parentElementId": "tree-context-target"
    },
    {
      "id": "inline-action-group",
      "name": "Inline action group",
      "role": "button",
      "description": "Inline action group is a source-identified part of Tree row context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Tree row context menu; nested within its source-identified content or control region.",
      "interaction": "Use inline action group through the owning tree row context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "tree-847-893",
        "tree-1802-1840"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "inline-actions",
        "open",
        "multi-select",
        "empty",
        "cancelled"
      ],
      "parentElementId": "tree-context-target"
    },
    {
      "id": "secondary-context-menu",
      "name": "Secondary context menu",
      "role": "region",
      "description": "Secondary context menu is a source-identified part of Tree row context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Tree row context menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "tree-847-893",
        "tree-1802-1840"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "inline-actions",
        "open",
        "multi-select",
        "empty",
        "cancelled"
      ],
      "parentElementId": "tree-context-target"
    },
    {
      "id": "keybinding-hints",
      "name": "Keybinding hints",
      "role": "text",
      "description": "Keybinding hints is a source-identified part of Tree row context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Tree row context menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "tree-847-893",
        "tree-1802-1840"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "inline-actions",
        "open",
        "multi-select",
        "empty",
        "cancelled"
      ],
      "parentElementId": "tree-context-target"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Tree row context menu: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Tree row context menu: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "hover",
      "label": "Pointer inside",
      "trigger": "Move the pointer onto the named row or into an interactive hover.",
      "description": "Tree row context menu: Only hover emphasis or allowed contextual information changes; no command runs automatically.",
      "acceptance": "Only hover emphasis or allowed contextual information changes; no command runs automatically."
    },
    {
      "id": "inline-actions",
      "label": "Inline actions",
      "trigger": "Review the inline actions source branch.",
      "description": "Tree row context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Tree row context menu: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "multi-select",
      "label": "Multiple items",
      "trigger": "Select more than one supported source item.",
      "description": "Tree row context menu: Selection identity is separate from focus and command scope.",
      "acceptance": "Selection identity is separate from focus and command scope."
    },
    {
      "id": "empty",
      "label": "No available content",
      "trigger": "Review the branch with no rows or normalized-away presentation.",
      "description": "Tree row context menu: No phantom action or data value is created.",
      "acceptance": "No phantom action or data value is created."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Choose the source-defined cancel/leave path.",
      "description": "Tree row context menu: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
      "acceptance": "The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent."
    }
  ],
  "tokens": [
    "--vscode-menu-background",
    "--vscode-menu-foreground",
    "--vscode-menu-selectionBackground",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.tree-view"
});
