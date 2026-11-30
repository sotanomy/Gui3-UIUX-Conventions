import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "vaporview.value-format-submenu",
  "app": "vaporview",
  "title": "Value format submenu",
  "description": "Source-traced value format submenu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Offer value representations appropriate to the current signal type and width.",
  "pattern": "menu",
  "details": {
    "kind": "submenu",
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
        "id": "vv-submenu-definitions",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "package.json",
        "symbol": "contributes.submenus",
        "startLine": 506,
        "endLine": 563,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L506-L563"
      },
      {
        "id": "vv-format-items",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "package.json",
        "symbol": "contributes.menus[vaporview.valueFormat]",
        "startLine": 841,
        "endLine": 932,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/package.json#L841-L932"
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
        "id": "vaporview-value-format-submenu-vv-submenu-definitions-1",
        "claim": "Named submenu IDs include valueFormat, renderType, highlightEdge, valueColor, rowHeight, nameType, createSignals, timeUnit, rulerTimeIncrement and scrollMode.",
        "evidence": "source",
        "sourceIds": [
          "vv-submenu-definitions"
        ]
      },
      {
        "id": "vaporview-value-format-submenu-vv-format-items-1",
        "claim": "Value format commands are conditional on signal type/width; choices include binary, unsigned and signed decimal, hexadecimal, octal, base64, floating formats, ASCII and fixed point.",
        "evidence": "source",
        "sourceIds": [
          "vv-format-items"
        ]
      },
      {
        "id": "vaporview-value-format-submenu-vv-host-menus-1",
        "claim": "The VS Code manifest supplies grouped context commands and submenus; when expressions distinguish ruler, signal, group and separator sections and require the Vaporview custom editor.",
        "evidence": "source",
        "sourceIds": [
          "vv-host-menus"
        ]
      },
      {
        "id": "vaporview-value-format-submenu-vv-host-menus-2",
        "claim": "Signal menus include Format Values, Render Type, Edge Guides, Color, Row Height, Name, remove, reveal, copy name and copy value at marker.",
        "evidence": "source",
        "sourceIds": [
          "vv-host-menus"
        ]
      },
      {
        "id": "vaporview-value-format-submenu-vv-host-menus-3",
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
        "effect": "Value format submenu: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Value format submenu: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "integer signal",
        "to": "integer-signal",
        "effect": "Value format submenu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "real signal",
        "to": "real-signal",
        "effect": "Value format submenu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "fixed point input",
        "to": "fixed-point-input",
        "effect": "Value format submenu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "contributes.submenus",
      "contributes.menus[vaporview.valueFormat]",
      "contributes.menus[webview/context]"
    ],
    "limitations": [
      "Selection checkmark behavior must be verified in the command/host implementation; do not infer all choices exist for every signal type.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "format-values-parent-item",
      "name": "Format Values parent item",
      "role": "menu",
      "description": "Format Values parent item is a source-identified part of Value format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Value format submenu; the enclosing source-owned surface.",
      "interaction": "Use format values parent item through the owning value format submenu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-submenu-definitions",
        "vv-format-items",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "integer-signal",
        "real-signal",
        "fixed-point-input"
      ]
    },
    {
      "id": "type-width-predicate",
      "name": "Type/width predicate",
      "role": "text",
      "description": "Type/width predicate is a source-identified part of Value format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Value format submenu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-submenu-definitions",
        "vv-format-items",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "integer-signal",
        "real-signal",
        "fixed-point-input"
      ],
      "parentElementId": "format-values-parent-item"
    },
    {
      "id": "numeric-format-items",
      "name": "Numeric format items",
      "role": "region",
      "description": "Numeric format items is a source-identified part of Value format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Value format submenu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-submenu-definitions",
        "vv-format-items",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "integer-signal",
        "real-signal",
        "fixed-point-input"
      ],
      "parentElementId": "format-values-parent-item"
    },
    {
      "id": "text-float-fixed-formats",
      "name": "Text/float/fixed formats",
      "role": "region",
      "description": "Text/float/fixed formats is a source-identified part of Value format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Value format submenu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-submenu-definitions",
        "vv-format-items",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "integer-signal",
        "real-signal",
        "fixed-point-input"
      ],
      "parentElementId": "format-values-parent-item"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Value format submenu: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Value format submenu: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Value format submenu: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "integer-signal",
      "label": "Integer signal",
      "trigger": "Review the integer signal source branch.",
      "description": "Value format submenu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "real-signal",
      "label": "Real signal",
      "trigger": "Review the real signal source branch.",
      "description": "Value format submenu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "fixed-point-input",
      "label": "Fixed point input",
      "trigger": "Review the fixed point input source branch.",
      "description": "Value format submenu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    }
  ],
  "tokens": [
    "--vscode-menu-background",
    "--vscode-menu-foreground",
    "--vscode-menu-selectionBackground",
    "--vscode-focusBorder"
  ],
  "parentId": "vaporview.signal-context-menu"
});
