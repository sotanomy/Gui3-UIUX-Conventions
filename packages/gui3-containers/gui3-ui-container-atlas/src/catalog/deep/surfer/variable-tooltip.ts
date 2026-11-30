import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "surfer.variable-tooltip",
  "app": "surfer",
  "title": "Variable metadata tooltip",
  "description": "Source-traced variable metadata tooltip with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Explain the hierarchical variable identity and metadata, including the source-defined unknown-value fallback.",
  "pattern": "panel",
  "details": {
    "kind": "hover",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "See the source facts for the owning activation event; specimen state navigation is an authored review control.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-specific positioning is listed below. The HTML frame allocation is an authored reference.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "Use the source-declared lifetime route; Escape, pointer exit, outside click and cancel are not interchangeable.",
    "focus": "Preserve the source-specific focus owner and a visible keyboard route. Native focus behavior is not proven by a static HTML frame.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "surfer source component Variable metadata tooltip; the source symbols below own the represented state and result handling.",
    "sourceAnchors": [
      {
        "id": "sur-tooltip-data",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/tooltips.rs",
        "symbol": "variable_tooltip_text / scope_tooltip_text",
        "startLine": 28,
        "endLine": 72,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/tooltips.rs#L28-72"
      },
      {
        "id": "sur-tooltip-trigger",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/hierarchy.rs",
        "symbol": "variable response on_hover_ui",
        "startLine": 907,
        "endLine": 924,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/hierarchy.rs#L907-924"
      }
    ],
    "facts": [
      {
        "id": "surfer-variable-tooltip-sur-tooltip-data-1",
        "claim": "Variable tooltip text contains full path, bit count, type and direction. Missing metadata uses unknown values; absent metadata falls back to full path.",
        "evidence": "source",
        "sourceIds": [
          "sur-tooltip-data"
        ]
      },
      {
        "id": "surfer-variable-tooltip-sur-tooltip-data-2",
        "claim": "Scope tooltip can append parameter values and backend-provided scope information.",
        "evidence": "source",
        "sourceIds": [
          "sur-tooltip-data"
        ]
      },
      {
        "id": "surfer-variable-tooltip-sur-tooltip-trigger-1",
        "claim": "Variable hover UI is conditional on show_tooltip, reuses already-read metadata and limits width to egui tooltip_width.",
        "evidence": "source",
        "sourceIds": [
          "sur-tooltip-trigger"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Variable metadata tooltip: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Variable metadata tooltip: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "metadata missing",
        "to": "unknown-metadata",
        "effect": "Variable metadata tooltip: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "disabled by setting",
        "to": "disabled-by-setting",
        "effect": "Variable metadata tooltip: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "variable_tooltip_text / scope_tooltip_text",
      "variable response on_hover_ui"
    ],
    "limitations": [
      "Toolkit hover timing and focus accessibility are not locally specified in these functions.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "variable-anchor",
      "name": "Variable anchor",
      "role": "tooltip",
      "description": "Variable anchor is a source-identified part of Variable metadata tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Variable metadata tooltip; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-tooltip-data",
        "sur-tooltip-trigger"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "unknown-metadata",
        "disabled-by-setting"
      ]
    },
    {
      "id": "full-hierarchical-path",
      "name": "Full hierarchical path",
      "role": "region",
      "description": "Full hierarchical path is a source-identified part of Variable metadata tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Variable metadata tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-tooltip-data",
        "sur-tooltip-trigger"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "unknown-metadata",
        "disabled-by-setting"
      ],
      "parentElementId": "variable-anchor"
    },
    {
      "id": "bit-width",
      "name": "Bit width",
      "role": "text",
      "description": "Bit width is a source-identified part of Variable metadata tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Variable metadata tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-tooltip-data",
        "sur-tooltip-trigger"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "unknown-metadata",
        "disabled-by-setting"
      ],
      "parentElementId": "variable-anchor"
    },
    {
      "id": "type",
      "name": "Type",
      "role": "text",
      "description": "Type is a source-identified part of Variable metadata tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Variable metadata tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-tooltip-data",
        "sur-tooltip-trigger"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "unknown-metadata",
        "disabled-by-setting"
      ],
      "parentElementId": "variable-anchor"
    },
    {
      "id": "direction",
      "name": "Direction",
      "role": "text",
      "description": "Direction is a source-identified part of Variable metadata tooltip. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Variable metadata tooltip; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-tooltip-data",
        "sur-tooltip-trigger"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "unknown-metadata",
        "disabled-by-setting"
      ],
      "parentElementId": "variable-anchor"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Variable metadata tooltip: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Variable metadata tooltip: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Variable metadata tooltip: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "unknown-metadata",
      "label": "Unknown metadata",
      "trigger": "Review the unknown metadata source branch.",
      "description": "Variable metadata tooltip: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "disabled-by-setting",
      "label": "Disabled by setting",
      "trigger": "Review the disabled by setting source branch.",
      "description": "Variable metadata tooltip: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "surfer.hierarchy"
});
