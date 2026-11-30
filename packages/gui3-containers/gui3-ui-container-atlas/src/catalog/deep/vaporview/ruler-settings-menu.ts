import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "vaporview.ruler-settings-menu",
  "app": "vaporview",
  "title": "Ruler settings menu",
  "description": "Source-traced ruler settings menu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Expose time-unit, time-increment and display settings against the ruler context rather than a signal row.",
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
        "id": "vv-settings-trigger",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "src/webview/control_bar.ts",
        "symbol": "ControlBar.clickSettings",
        "startLine": 195,
        "endLine": 202,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/control_bar.ts#L195-L202"
      },
      {
        "id": "vv-ruler-context",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "src/webview/viewport.ts",
        "symbol": "Viewport.setRulerVscodeContext",
        "startLine": 270,
        "endLine": 289,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/webview/viewport.ts#L270-L289"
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
        "id": "vaporview-ruler-settings-menu-vv-settings-trigger-1",
        "claim": "Settings click prevents its default, dispatches a bubbling contextmenu MouseEvent using click client coordinates and stops propagation of the click.",
        "evidence": "source",
        "sourceIds": [
          "vv-settings-trigger"
        ]
      },
      {
        "id": "vaporview-ruler-settings-menu-vv-ruler-context-1",
        "claim": "Ruler and settings trigger share context containing rulerLines, fillBitVector, enableAnimations and unit-availability booleans derived from maximum time.",
        "evidence": "source",
        "sourceIds": [
          "vv-ruler-context"
        ]
      },
      {
        "id": "vaporview-ruler-settings-menu-vv-host-menus-1",
        "claim": "The VS Code manifest supplies grouped context commands and submenus; when expressions distinguish ruler, signal, group and separator sections and require the Vaporview custom editor.",
        "evidence": "source",
        "sourceIds": [
          "vv-host-menus"
        ]
      },
      {
        "id": "vaporview-ruler-settings-menu-vv-host-menus-2",
        "claim": "Signal menus include Format Values, Render Type, Edge Guides, Color, Row Height, Name, remove, reveal, copy name and copy value at marker.",
        "evidence": "source",
        "sourceIds": [
          "vv-host-menus"
        ]
      },
      {
        "id": "vaporview-ruler-settings-menu-vv-host-menus-3",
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
        "effect": "Ruler settings menu: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Ruler settings menu: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "submenu-open",
        "effect": "Ruler settings menu: Parent and child remain visually related; the child has its own focus and dismissal boundary.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "ruler lines on",
        "to": "ruler-lines-on",
        "effect": "Ruler settings menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "ruler lines off",
        "to": "ruler-lines-off",
        "effect": "Ruler settings menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "ControlBar.clickSettings",
      "Viewport.setRulerVscodeContext",
      "contributes.menus[webview/context]"
    ],
    "limitations": [
      "A keyboard-equivalent custom positioning policy is not implemented in clickSettings; use host behavior as separate reference.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "settings-ellipsis-trigger",
      "name": "Settings ellipsis trigger",
      "role": "button",
      "description": "Settings ellipsis trigger is a source-identified part of Ruler settings menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Ruler settings menu; the enclosing source-owned surface.",
      "interaction": "Use settings ellipsis trigger through the owning ruler settings menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-settings-trigger",
        "vv-ruler-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "ruler-lines-on",
        "ruler-lines-off"
      ]
    },
    {
      "id": "ruler-context-payload",
      "name": "Ruler context payload",
      "role": "region",
      "description": "Ruler context payload is a source-identified part of Ruler settings menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Ruler settings menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-settings-trigger",
        "vv-ruler-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "ruler-lines-on",
        "ruler-lines-off"
      ]
    },
    {
      "id": "time-unit-submenu",
      "name": "Time-unit submenu",
      "role": "menuitem",
      "description": "Time-unit submenu is a source-identified part of Ruler settings menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Ruler settings menu; nested within its source-identified content or control region.",
      "interaction": "Use time-unit submenu through the owning ruler settings menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-settings-trigger",
        "vv-ruler-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "ruler-lines-on",
        "ruler-lines-off"
      ]
    },
    {
      "id": "time-increment-submenu",
      "name": "Time-increment submenu",
      "role": "menuitem",
      "description": "Time-increment submenu is a source-identified part of Ruler settings menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Ruler settings menu; nested within its source-identified content or control region.",
      "interaction": "Use time-increment submenu through the owning ruler settings menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-settings-trigger",
        "vv-ruler-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "ruler-lines-on",
        "ruler-lines-off"
      ]
    },
    {
      "id": "ruler-fill-animation-commands",
      "name": "Ruler/fill/animation commands",
      "role": "region",
      "description": "Ruler/fill/animation commands is a source-identified part of Ruler settings menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Ruler settings menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-settings-trigger",
        "vv-ruler-context",
        "vv-host-menus"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "ruler-lines-on",
        "ruler-lines-off"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Ruler settings menu: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Ruler settings menu: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Ruler settings menu: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "submenu-open",
      "label": "Child surface open",
      "trigger": "Open the submenu or child window through its invoker.",
      "description": "Ruler settings menu: Parent and child remain visually related; the child has its own focus and dismissal boundary.",
      "acceptance": "Parent and child remain visually related; the child has its own focus and dismissal boundary."
    },
    {
      "id": "ruler-lines-on",
      "label": "Ruler lines on",
      "trigger": "Review the ruler lines on source branch.",
      "description": "Ruler settings menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "ruler-lines-off",
      "label": "Ruler lines off",
      "trigger": "Review the ruler lines off source branch.",
      "description": "Ruler settings menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    }
  ],
  "tokens": [
    "--vscode-menu-background",
    "--vscode-menu-foreground",
    "--vscode-menu-selectionBackground",
    "--vscode-focusBorder"
  ],
  "parentId": "vaporview.toolbar"
});
