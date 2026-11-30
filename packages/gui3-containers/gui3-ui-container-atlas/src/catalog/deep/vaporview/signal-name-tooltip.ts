import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "vaporview.signal-name-tooltip",
  "app": "vaporview",
  "title": "Signal name tooltip",
  "description": "Source-traced signal name tooltip with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Reveal the full signal name, type, bit width and encoding through the browser-native title tooltip.",
  "pattern": "panel",
  "details": {
    "kind": "hover",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Browser native title tooltip on the signal-name element.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-specific positioning is listed below. The HTML frame allocation is an authored reference.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "Use the source-declared lifetime route; Escape, pointer exit, outside click and cancel are not interchangeable.",
    "focus": "The title attribute does not establish a rich interactive focusable hover widget.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "Native title timing belongs to the browser and is not specified by the extension source.",
    "owner": "Signal labels assign a native title string containing full name, type, width and encoding.",
    "sourceAnchors": [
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
      }
    ],
    "facts": [
      {
        "id": "vaporview-signal-name-tooltip-vv-signal-context-1",
        "claim": "Signal labels carry a native title string containing name, type, width and encoding.",
        "evidence": "source",
        "sourceIds": [
          "vv-signal-context"
        ]
      },
      {
        "id": "vaporview-signal-name-tooltip-vv-signal-context-2",
        "claim": "Context includes webviewSection signal, uri, netlistId, rowId, type, width, preventDefaultContextMenuItems and valueLinkEnable.",
        "evidence": "source",
        "sourceIds": [
          "vv-signal-context"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Signal name tooltip: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Signal name tooltip: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "long name",
        "to": "long-name",
        "effect": "Signal name tooltip: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "NetlistVariable.createLabel / setVscodeContext"
    ],
    "limitations": [
      "This is different from the custom CSS toolbar tooltip.",
      "Do not claim configurable delay or interactive links for native title tooltips.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "signal-name-anchor",
      "name": "Signal-name anchor",
      "role": "tooltip",
      "description": "Signal-name anchor is a source-identified part of Signal name tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal name tooltip; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-signal-context"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "long-name"
      ]
    },
    {
      "id": "full-name",
      "name": "Full name",
      "role": "region",
      "description": "Full name is a source-identified part of Signal name tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal name tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-signal-context"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "long-name"
      ],
      "parentElementId": "signal-name-anchor"
    },
    {
      "id": "type",
      "name": "Type",
      "role": "text",
      "description": "Type is a source-identified part of Signal name tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal name tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-signal-context"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "long-name"
      ],
      "parentElementId": "signal-name-anchor"
    },
    {
      "id": "width",
      "name": "Width",
      "role": "text",
      "description": "Width is a source-identified part of Signal name tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal name tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-signal-context"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "long-name"
      ],
      "parentElementId": "signal-name-anchor"
    },
    {
      "id": "encoding",
      "name": "Encoding",
      "role": "text",
      "description": "Encoding is a source-identified part of Signal name tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Signal name tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-signal-context"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "long-name"
      ],
      "parentElementId": "signal-name-anchor"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Signal name tooltip: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Signal name tooltip: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Signal name tooltip: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "long-name",
      "label": "Long name",
      "trigger": "Review the long name source branch.",
      "description": "Signal name tooltip: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "vaporview.signals"
});
