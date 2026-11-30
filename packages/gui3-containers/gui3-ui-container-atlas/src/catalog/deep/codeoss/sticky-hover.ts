import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.sticky-hover",
  "app": "codeoss",
  "title": "Sticky and nested hover",
  "description": "Source-traced sticky and nested hover with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Let users hold or enter related hover information without losing the parent-child lifetime or focus return target.",
  "pattern": "panel",
  "details": {
    "kind": "hover",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Set persistence.sticky, hold Alt/Option, or open a hover whose target is inside an existing hover.",
    "anchor": "Hover target elements supply the anchor rectangle; the source can also nest a target inside an existing hover.",
    "positioning": "Child hover is presented as another hover-context-view layer.",
    "collision": "Child hover is presented as another hover-context-view layer.",
    "dismissal": "Parent disposal closes its descendants. Escape or forced close differs from ordinary non-forced hide of locked hover.",
    "focus": "Prior focus is saved per stack entry when focus trapping is relevant.",
    "restoration": "Focused hover disposal restores the saved focus target where that target remains valid.",
    "pointerTravel": "The source includes the hover container in pointer tracking when content/actions permit interaction; locked state changes disposal conditions.",
    "layering": "HoverService tracks parent/child hover lifetimes and presents them through ContextView.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "The same-group delay shortcut applies to nested targets when conditions match.",
    "owner": "HoverService owns ordered stack; parent/child lifetime is explicit.",
    "sourceAnchors": [
      {
        "id": "hs-286-306",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverService.ts",
        "symbol": "HoverService._createHover",
        "startLine": 286,
        "endLine": 306,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverService.ts#L286-L306"
      },
      {
        "id": "hs-316-334",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverService.ts",
        "symbol": "HoverService hover.onDispose",
        "startLine": 316,
        "endLine": 334,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverService.ts#L316-L334"
      },
      {
        "id": "hs-555-592",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverService.ts",
        "symbol": "HoverService._keyDown/_keyUp",
        "startLine": 555,
        "endLine": 592,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverService.ts#L555-L592"
      }
    ],
    "facts": [
      {
        "id": "hover-sticky",
        "claim": "Sticky persistence locks the hover at creation.",
        "evidence": "source",
        "sourceIds": [
          "hs-286-306"
        ]
      },
      {
        "id": "hover-stack-lifetime",
        "claim": "Disposing a stack entry also disposes nested hovers above it and restores focus when appropriate.",
        "evidence": "source",
        "sourceIds": [
          "hs-316-334"
        ]
      },
      {
        "id": "hover-alt",
        "claim": "Alt locks all hover stack entries; release unlocks nonsticky entries and can hide when pointer is outside.",
        "evidence": "source",
        "sourceIds": [
          "hs-555-592"
        ]
      }
    ],
    "transitions": [
      {
        "from": "open",
        "event": "sticky enabled",
        "to": "sticky",
        "effect": "The source locks the hover lifetime.",
        "sourceIds": [
          "hs-286-306",
          "hs-316-334",
          "hs-555-592"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "Alt / Option down",
        "to": "alt-locked",
        "effect": "The hover is locked while the modifier condition applies.",
        "sourceIds": [
          "hs-286-306",
          "hs-316-334",
          "hs-555-592"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "child opened",
        "to": "nested-open",
        "effect": "HoverService adds a child with parent lifetime.",
        "sourceIds": [
          "hs-286-306",
          "hs-316-334",
          "hs-555-592"
        ],
        "evidence": "source"
      },
      {
        "from": "nested-open",
        "event": "child disposed",
        "to": "child-dismissed",
        "effect": "Only surviving parent entries remain available.",
        "sourceIds": [
          "hs-286-306",
          "hs-316-334",
          "hs-555-592"
        ],
        "evidence": "source"
      },
      {
        "from": "sticky",
        "event": "dismiss",
        "to": "closed",
        "effect": "Locked persistence does not prevent explicit disposal.",
        "sourceIds": [
          "hs-286-306",
          "hs-316-334",
          "hs-555-592"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "HoverService.setupManagedHover/showDelayedHover",
      "HoverService._createHover",
      "platform HoverWidget",
      "base HoverWidget",
      "HoverContextViewDelegate",
      "ContextView"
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
      "id": "parent-hover",
      "name": "Parent hover",
      "role": "tooltip",
      "description": "Parent hover is a source-identified part of Sticky and nested hover. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Sticky and nested hover; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "hs-286-306",
        "hs-316-334",
        "hs-555-592"
      ],
      "stateIds": [
        "default",
        "open",
        "sticky",
        "alt-locked",
        "nested-open",
        "child-dismissed",
        "closed"
      ]
    },
    {
      "id": "nested-target",
      "name": "Nested target",
      "role": "region",
      "description": "Nested target is a source-identified part of Sticky and nested hover. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Sticky and nested hover; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "hs-286-306",
        "hs-316-334",
        "hs-555-592"
      ],
      "stateIds": [
        "default",
        "open",
        "sticky",
        "alt-locked",
        "nested-open",
        "child-dismissed",
        "closed"
      ]
    },
    {
      "id": "child-hover",
      "name": "Child hover",
      "role": "tooltip",
      "description": "Child hover is a source-identified part of Sticky and nested hover. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Sticky and nested hover; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "hs-286-306",
        "hs-316-334",
        "hs-555-592"
      ],
      "stateIds": [
        "default",
        "open",
        "sticky",
        "alt-locked",
        "nested-open",
        "child-dismissed",
        "closed"
      ],
      "parentElementId": "parent-hover"
    },
    {
      "id": "locked-state",
      "name": "Locked state",
      "role": "region",
      "description": "Locked state is a source-identified part of Sticky and nested hover. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Sticky and nested hover; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "hs-286-306",
        "hs-316-334",
        "hs-555-592"
      ],
      "stateIds": [
        "default",
        "open",
        "sticky",
        "alt-locked",
        "nested-open",
        "child-dismissed",
        "closed"
      ],
      "parentElementId": "parent-hover"
    },
    {
      "id": "focus-return-target",
      "name": "Focus return target",
      "role": "region",
      "description": "Focus return target is a source-identified part of Sticky and nested hover. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Sticky and nested hover; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "hs-286-306",
        "hs-316-334",
        "hs-555-592"
      ],
      "stateIds": [
        "default",
        "open",
        "sticky",
        "alt-locked",
        "nested-open",
        "child-dismissed",
        "closed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Sticky and nested hover: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Sticky and nested hover: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "sticky",
      "label": "Sticky hover",
      "trigger": "Use the source persistence mode.",
      "description": "Sticky and nested hover: The hover remains visible while its locked lifetime condition applies.",
      "acceptance": "The hover remains visible while its locked lifetime condition applies."
    },
    {
      "id": "alt-locked",
      "label": "Modifier locked",
      "trigger": "Hold the source-defined lock modifier.",
      "description": "Sticky and nested hover: The locked hover allows pointer travel until the unlock/dismiss condition.",
      "acceptance": "The locked hover allows pointer travel until the unlock/dismiss condition."
    },
    {
      "id": "nested-open",
      "label": "Nested child open",
      "trigger": "Open the next source-owned child surface.",
      "description": "Sticky and nested hover: The parent-child hierarchy and return target remain clear.",
      "acceptance": "The parent-child hierarchy and return target remain clear."
    },
    {
      "id": "child-dismissed",
      "label": "Child dismissed",
      "trigger": "Review the child dismissed source branch.",
      "description": "Sticky and nested hover: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Sticky and nested hover: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    }
  ],
  "tokens": [
    "--vscode-editorHoverWidget-background",
    "--vscode-editorHoverWidget-border",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.hover-card"
});
