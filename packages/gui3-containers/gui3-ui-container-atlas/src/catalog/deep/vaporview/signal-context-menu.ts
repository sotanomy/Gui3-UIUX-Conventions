import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "vaporview.signal-context-menu",
  "app": "vaporview",
  "title": "Signal context menu",
  "description": "Source-traced signal context menu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Offer signal, group or empty-area waveform actions using the correct webview hit context and the VS Code host menu.",
  "pattern": "menu",
  "details": {
    "kind": "context-menu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "See the source facts for the owning activation event; specimen state navigation is an authored review control.",
    "anchor": "Hit row or ruler context is serialized by the webview; the host opens the context menu at the event target.",
    "positioning": "Source-specific positioning is listed below. The HTML frame allocation is an authored reference.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "Use the source-declared lifetime route; Escape, pointer exit, outside click and cancel are not interchangeable.",
    "focus": "Host menu keyboard/focus behavior belongs to VS Code. The extension source here establishes context payload and commands, not a separate webview focus trap.",
    "restoration": "Inherited from the selected VS Code host; not implemented by these Vaporview webview files.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "Vaporview supplies data-vscode-context and menu contributions; the VS Code host owns menu rendering and interaction.",
    "sourceAnchors": [
      {
        "id": "vv-row-context",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "src/webview/viewport.ts",
        "symbol": "Viewport.handleContextMenu / handleMouseOver",
        "startLine": 383,
        "endLine": 410,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/viewport.ts#L383-L410"
      },
      {
        "id": "vv-signal-context",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "src/webview/signal_item.ts",
        "symbol": "NetlistVariable.createLabel / setVscodeContext",
        "startLine": 278,
        "endLine": 328,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/signal_item.ts#L278-L328"
      },
      {
        "id": "vv-host-menus",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "package.json",
        "symbol": "contributes.menus[webview/context]",
        "startLine": 657,
        "endLine": 795,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L657-L795"
      }
    ],
    "facts": [
      {
        "id": "vaporview-signal-context-menu-vv-row-context-1",
        "claim": "Right-click locates the row under the pointer and writes that signal row's serialized context to the overlay canvas data-vscode-context attribute. Empty space receives an empty context.",
        "evidence": "source",
        "sourceIds": [
          "vv-row-context"
        ]
      },
      {
        "id": "vaporview-signal-context-menu-vv-row-context-2",
        "claim": "Pointer movement detects row changes, invokes value-link hover handlers where enabled, and clears the old row link state on exit.",
        "evidence": "source",
        "sourceIds": [
          "vv-row-context"
        ]
      },
      {
        "id": "vaporview-signal-context-menu-vv-signal-context-1",
        "claim": "Signal labels carry a native title string containing name, type, width and encoding.",
        "evidence": "source",
        "sourceIds": [
          "vv-signal-context"
        ]
      },
      {
        "id": "vaporview-signal-context-menu-vv-signal-context-2",
        "claim": "Context includes webviewSection signal, uri, netlistId, rowId, type, width, preventDefaultContextMenuItems and valueLinkEnable.",
        "evidence": "source",
        "sourceIds": [
          "vv-signal-context"
        ]
      },
      {
        "id": "vaporview-signal-context-menu-vv-host-menus-1",
        "claim": "The VS Code manifest supplies grouped context commands and submenus; when expressions distinguish ruler, signal, group and separator sections and require the Vaporview custom editor.",
        "evidence": "source",
        "sourceIds": [
          "vv-host-menus"
        ]
      },
      {
        "id": "vaporview-signal-context-menu-vv-host-menus-2",
        "claim": "Signal menus include Format Values, Render Type, Edge Guides, Color, Row Height, Name, remove, reveal, copy name and copy value at marker.",
        "evidence": "source",
        "sourceIds": [
          "vv-host-menus"
        ]
      },
      {
        "id": "vaporview-signal-context-menu-vv-host-menus-3",
        "claim": "Ruler commands change time units, increment, scroll mode, ruler visibility, vector fill, animation and open settings.",
        "evidence": "source",
        "sourceIds": [
          "vv-host-menus"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Signal context menu: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Signal context menu: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "submenu-open",
        "effect": "Signal context menu: Parent and child remain visually related; the child has its own focus and dismissal boundary.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "group context",
        "to": "group-context",
        "effect": "Signal context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "empty space",
        "to": "empty-space",
        "effect": "Signal context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "Viewport.handleContextMenu / handleMouseOver",
      "NetlistVariable.createLabel / setVscodeContext",
      "contributes.menus[webview/context]"
    ],
    "limitations": [
      "Do not reproduce this as an always-open custom webview menu and claim exact upstream parity.",
      "Position, focus traversal and dismissal are inherited from VS Code, not proven by these extension files.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "pointer-hit-target",
      "name": "Pointer hit target",
      "role": "menu",
      "description": "Pointer hit target is a source-identified part of Signal context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal context menu; the enclosing source-owned surface.",
      "interaction": "Use pointer hit target through the owning signal context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-row-context",
        "vv-signal-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "group-context",
        "empty-space"
      ]
    },
    {
      "id": "signal-context-payload",
      "name": "Signal context payload",
      "role": "region",
      "description": "Signal context payload is a source-identified part of Signal context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal context menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-row-context",
        "vv-signal-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "group-context",
        "empty-space"
      ],
      "parentElementId": "pointer-hit-target"
    },
    {
      "id": "format-render-submenus",
      "name": "Format/render submenus",
      "role": "menuitem",
      "description": "Format/render submenus is a source-identified part of Signal context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal context menu; nested within its source-identified content or control region.",
      "interaction": "Use format/render submenus through the owning signal context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-row-context",
        "vv-signal-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "group-context",
        "empty-space"
      ],
      "parentElementId": "pointer-hit-target"
    },
    {
      "id": "copy-and-reveal-actions",
      "name": "Copy and reveal actions",
      "role": "button",
      "description": "Copy and reveal actions is a source-identified part of Signal context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal context menu; nested within its source-identified content or control region.",
      "interaction": "Use copy and reveal actions through the owning signal context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-row-context",
        "vv-signal-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "group-context",
        "empty-space"
      ],
      "parentElementId": "pointer-hit-target"
    },
    {
      "id": "remove-signal-action",
      "name": "Remove signal action",
      "role": "button",
      "description": "Remove signal action is a source-identified part of Signal context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal context menu; nested within its source-identified content or control region.",
      "interaction": "Use remove signal action through the owning signal context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-row-context",
        "vv-signal-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "group-context",
        "empty-space"
      ],
      "parentElementId": "pointer-hit-target"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Signal context menu: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Signal context menu: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Signal context menu: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "submenu-open",
      "label": "Child surface open",
      "trigger": "Open the submenu or child window through its invoker.",
      "description": "Signal context menu: Parent and child remain visually related; the child has its own focus and dismissal boundary.",
      "acceptance": "Parent and child remain visually related; the child has its own focus and dismissal boundary."
    },
    {
      "id": "group-context",
      "label": "Group context",
      "trigger": "Review the group context source branch.",
      "description": "Signal context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "empty-space",
      "label": "Empty space",
      "trigger": "Review the empty space source branch.",
      "description": "Signal context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    }
  ],
  "tokens": [
    "--vscode-menu-background",
    "--vscode-menu-foreground",
    "--vscode-menu-selectionBackground",
    "--vscode-focusBorder"
  ],
  "parentId": "vaporview.waveform"
});
