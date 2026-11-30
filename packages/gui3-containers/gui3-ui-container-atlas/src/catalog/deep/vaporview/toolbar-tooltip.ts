import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "vaporview.toolbar-tooltip",
  "app": "vaporview",
  "title": "Toolbar tooltip",
  "description": "Source-traced toolbar tooltip with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Explain a waveform toolbar command and shortcut after the source-defined CSS hover delay.",
  "pattern": "panel",
  "details": {
    "kind": "hover",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "CSS :hover on the toolbar tooltip anchor.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-specific positioning is listed below. The HTML frame allocation is an authored reference.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "Use the source-declared lifetime route; Escape, pointer exit, outside click and cancel are not interchangeable.",
    "focus": "The inspected CSS hover route does not establish keyboard equivalence. Keyboard availability is a recommended specimen design consideration, not a source-proven behavior.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "The cited CSS delays appearance by 1 second and fades over 0.2 seconds.",
    "owner": "vaporview source component Toolbar tooltip; the extension delegates presentation to VS Code where the cited source calls host APIs.",
    "sourceAnchors": [
      {
        "id": "vv-tooltip-css",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "media/style.css",
        "symbol": ".has-tooltip:hover .tooltip and directional classes",
        "startLine": 228,
        "endLine": 317,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/media/style.css#L228-L317"
      },
      {
        "id": "vv-tooltip-dom",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "media/webview.html",
        "symbol": "control-bar-button.has-tooltip",
        "startLine": 73,
        "endLine": 109,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/media/webview.html#L73-L109"
      }
    ],
    "facts": [
      {
        "id": "vaporview-toolbar-tooltip-vv-tooltip-css-1",
        "claim": "CSS tooltip visibility is hover-driven; animation is a 0.2 second fade with a 1 second delay.",
        "evidence": "source",
        "sourceIds": [
          "vv-tooltip-css"
        ]
      },
      {
        "id": "vaporview-toolbar-tooltip-vv-tooltip-css-2",
        "claim": "Tooltip is absolutely positioned below the anchor at top calc(100% + 8px), left 50%, z-index 102; pointer-events none.",
        "evidence": "source",
        "sourceIds": [
          "vv-tooltip-css"
        ]
      },
      {
        "id": "vaporview-toolbar-tooltip-vv-tooltip-css-3",
        "claim": "Arrow variant has max-width 150px; left/right variants use different transforms. Colors and font use VS Code theme variables.",
        "evidence": "source",
        "sourceIds": [
          "vv-tooltip-css"
        ]
      },
      {
        "id": "vaporview-toolbar-tooltip-vv-tooltip-dom-1",
        "claim": "Zoom and transition buttons carry separate tooltip span children, including shortcut hints for fit and next/previous transition.",
        "evidence": "source",
        "sourceIds": [
          "vv-tooltip-dom"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Toolbar tooltip: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "pointerenter",
        "to": "hover-delay",
        "effect": "Toolbar tooltip: The invocation target remains stable while the source-specific delay is represented.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Toolbar tooltip: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "outside press",
        "to": "dismissed",
        "effect": "Toolbar tooltip: The current transient surface is gone and the relevant return target is represented.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      ".has-tooltip:hover .tooltip and directional classes",
      "control-bar-button.has-tooltip"
    ],
    "limitations": [
      "CSS shown is hover-only; keyboard-focus equivalence is a recommended improvement, not observed source behavior.",
      "No adaptive collision-flip algorithm is present in the reviewed CSS.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "icon-anchor",
      "name": "Icon anchor",
      "role": "button",
      "description": "Icon anchor is a source-identified part of Toolbar tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar tooltip; the enclosing source-owned surface.",
      "interaction": "Use icon anchor through the owning toolbar tooltip source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-tooltip-css",
        "vv-tooltip-dom"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "dismissed"
      ]
    },
    {
      "id": "tooltip-text",
      "name": "Tooltip text",
      "role": "region",
      "description": "Tooltip text is a source-identified part of Toolbar tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-tooltip-css",
        "vv-tooltip-dom"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "dismissed"
      ]
    },
    {
      "id": "shortcut-hint",
      "name": "Shortcut hint",
      "role": "text",
      "description": "Shortcut hint is a source-identified part of Toolbar tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-tooltip-css",
        "vv-tooltip-dom"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "dismissed"
      ]
    },
    {
      "id": "arrow-border",
      "name": "Arrow border",
      "role": "region",
      "description": "Arrow border is a source-identified part of Toolbar tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-tooltip-css",
        "vv-tooltip-dom"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "dismissed"
      ]
    },
    {
      "id": "directional-alignment",
      "name": "Directional alignment",
      "role": "text",
      "description": "Directional alignment is a source-identified part of Toolbar tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-tooltip-css",
        "vv-tooltip-dom"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "dismissed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Toolbar tooltip: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Toolbar tooltip: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "hover-delay",
      "label": "Open pending",
      "trigger": "Keep the pointer over the source-defined hover target.",
      "description": "Toolbar tooltip: The invocation target remains stable while the source-specific delay is represented.",
      "acceptance": "The invocation target remains stable while the source-specific delay is represented."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Toolbar tooltip: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "dismissed",
      "label": "Dismissed",
      "trigger": "Leave or dismiss through the supported source route.",
      "description": "Toolbar tooltip: The current transient surface is gone and the relevant return target is represented.",
      "acceptance": "The current transient surface is gone and the relevant return target is represented."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "vaporview.toolbar"
});
