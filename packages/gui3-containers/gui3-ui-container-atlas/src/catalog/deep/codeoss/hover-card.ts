import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.hover-card",
  "app": "codeoss",
  "title": "Rich hover card",
  "description": "Source-traced rich hover card with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Reveal contextual information near its target while preserving readable content, reachable links and a predictable hover lifetime.",
  "pattern": "panel",
  "details": {
    "kind": "hover",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Managed hover target pointer/focus; explicit show-hover command also available.",
    "anchor": "Hover target elements supply the anchor rectangle; the source can also nest a target inside an existing hover.",
    "positioning": "Start from requested side on every layout, flip when available space favors another side, constrain scrollable content height. Default requested side is above unless style/position overrides.",
    "collision": "Start from requested side on every layout, flip when available space favors another side, constrain scrollable content height. Default requested side is above unless style/position overrides.",
    "dismissal": "Escape or window blur disposes widget; mouse exit depends on hideOnHover and lock state; an outside document mousedown closes the hover and descendants.",
    "focus": "Trap focus when requested or screen-reader optimized. Return prior focus when a focused hover is disposed.",
    "restoration": "Focused hover disposal restores the saved focus target where that target remains valid.",
    "pointerTravel": "The source includes the hover container in pointer tracking when content/actions permit interaction; locked state changes disposal conditions.",
    "layering": "HoverService tracks parent/child hover lifetimes and presents them through ContextView.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "Read workbench.hover.delay; defaults 500 ms Windows/Linux and 1500 ms macOS at reviewed revision. Reduced delay defaults 500 ms.",
    "owner": "HoverService owns hover stack and lifetime; platform HoverWidget renders body and geometry; ContextView presents the surface.",
    "sourceAnchors": [
      {
        "id": "cfg-773-786",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/workbench/browser/workbench.contribution.ts",
        "symbol": "workbench.hover.delay/reducedDelay",
        "startLine": 773,
        "endLine": 786,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/workbench/browser/workbench.contribution.ts#L773-L786"
      },
      {
        "id": "hs-135-191",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverService.ts",
        "symbol": "HoverService.showDelayedHover",
        "startLine": 135,
        "endLine": 191,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverService.ts#L135-L191"
      },
      {
        "id": "hw-193-225",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverWidget.ts",
        "symbol": "HoverWidget constructor",
        "startLine": 193,
        "endLine": 225,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L193-L225"
      },
      {
        "id": "hw-364-416",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverWidget.ts",
        "symbol": "HoverWidget.layout",
        "startLine": 364,
        "endLine": 416,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L364-L416"
      },
      {
        "id": "hw-542-654",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/platform/hover/browser/hoverWidget.ts",
        "symbol": "HoverWidget.adjustHorizontalHoverPosition/adjustVerticalHoverPosition",
        "startLine": 542,
        "endLine": 654,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/platform/hover/browser/hoverWidget.ts#L542-L654"
      }
    ],
    "facts": [
      {
        "id": "hover-config-delay",
        "claim": "Delay is a configuration value with platform-specific defaults; it is not a universal 500 ms constant.",
        "evidence": "source",
        "sourceIds": [
          "cfg-773-786"
        ]
      },
      {
        "id": "hover-delay-group",
        "claim": "Adjacent hovers with the same lifecycle group can bypass delay and fade-in.",
        "evidence": "source",
        "sourceIds": [
          "hs-135-191"
        ]
      },
      {
        "id": "hover-content-layout",
        "claim": "HTML content is watched for size changes, and layout recalculates geometry when content changes.",
        "evidence": "source",
        "sourceIds": [
          "hw-193-225",
          "hw-364-416"
        ]
      },
      {
        "id": "hover-collision",
        "claim": "Layout re-evaluates horizontal/vertical fallback and bounds content height.",
        "evidence": "source",
        "sourceIds": [
          "hw-542-654"
        ]
      }
    ],
    "transitions": [
      {
        "from": "closed",
        "event": "pointerenter / focus",
        "to": "hover-delay",
        "effect": "HoverService creates the delayed hover and reads the configured delay.",
        "sourceIds": [
          "cfg-773-786",
          "hs-135-191",
          "hw-193-225",
          "hw-364-416",
          "hw-542-654"
        ],
        "evidence": "source"
      },
      {
        "from": "hover-delay",
        "event": "hover delay elapsed",
        "to": "open",
        "effect": "HoverService presents the existing widget.",
        "sourceIds": [
          "cfg-773-786",
          "hs-135-191",
          "hw-193-225",
          "hw-364-416",
          "hw-542-654"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "pointerenter",
        "to": "hover",
        "effect": "Composite pointer tracking retains an interactive hover.",
        "sourceIds": [
          "cfg-773-786",
          "hs-135-191",
          "hw-193-225",
          "hw-364-416",
          "hw-542-654"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "content resized",
        "to": "content-resized",
        "effect": "Observed content size triggers layout again.",
        "sourceIds": [
          "cfg-773-786",
          "hs-135-191",
          "hw-193-225",
          "hw-364-416",
          "hw-542-654"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "edge collision",
        "to": "edge-flipped",
        "effect": "Widget recomputes a fitting side and bounded content allocation.",
        "sourceIds": [
          "cfg-773-786",
          "hs-135-191",
          "hw-193-225",
          "hw-364-416",
          "hw-542-654"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "Escape",
        "to": "dismissed",
        "effect": "The hover and its source-owned descendants are disposed as applicable.",
        "sourceIds": [
          "cfg-773-786",
          "hs-135-191",
          "hw-193-225",
          "hw-364-416",
          "hw-542-654"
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
      "id": "anchor-target",
      "name": "Anchor target",
      "role": "button",
      "description": "Anchor target is a source-identified part of Rich hover card. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Rich hover card; the enclosing source-owned surface.",
      "interaction": "Use anchor target through the owning rich hover card source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "cfg-773-786",
        "hs-135-191",
        "hw-193-225",
        "hw-364-416",
        "hw-542-654"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "hover",
        "keyboard-focus",
        "content-resized",
        "edge-flipped",
        "dismissed"
      ]
    },
    {
      "id": "optional-pointer",
      "name": "Optional pointer",
      "role": "presentation",
      "description": "Optional pointer is a source-identified part of Rich hover card. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Rich hover card; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cfg-773-786",
        "hs-135-191",
        "hw-193-225",
        "hw-364-416",
        "hw-542-654"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "hover",
        "keyboard-focus",
        "content-resized",
        "edge-flipped",
        "dismissed"
      ],
      "parentElementId": "optional-action-status-row"
    },
    {
      "id": "hover-content-row",
      "name": "Hover content row",
      "role": "region",
      "description": "Hover content row is a source-identified part of Rich hover card. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Rich hover card; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cfg-773-786",
        "hs-135-191",
        "hw-193-225",
        "hw-364-416",
        "hw-542-654"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "hover",
        "keyboard-focus",
        "content-resized",
        "edge-flipped",
        "dismissed"
      ],
      "parentElementId": "optional-action-status-row"
    },
    {
      "id": "markdown-or-html-body",
      "name": "Markdown or HTML body",
      "role": "region",
      "description": "Markdown or HTML body is a source-identified part of Rich hover card. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Rich hover card; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cfg-773-786",
        "hs-135-191",
        "hw-193-225",
        "hw-364-416",
        "hw-542-654"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "hover",
        "keyboard-focus",
        "content-resized",
        "edge-flipped",
        "dismissed"
      ],
      "parentElementId": "optional-action-status-row"
    },
    {
      "id": "optional-action-status-row",
      "name": "Optional action status row",
      "role": "toolbar",
      "description": "Optional action status row is a source-identified part of Rich hover card. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Rich hover card; nested within its source-identified content or control region.",
      "interaction": "Use optional action status row through the owning rich hover card source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "cfg-773-786",
        "hs-135-191",
        "hw-193-225",
        "hw-364-416",
        "hw-542-654"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "hover",
        "keyboard-focus",
        "content-resized",
        "edge-flipped",
        "dismissed"
      ]
    },
    {
      "id": "focus-sentinels",
      "name": "Focus sentinels",
      "role": "presentation",
      "description": "Focus sentinels is a source-identified part of Rich hover card. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Rich hover card; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cfg-773-786",
        "hs-135-191",
        "hw-193-225",
        "hw-364-416",
        "hw-542-654"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover-delay",
        "open",
        "hover",
        "keyboard-focus",
        "content-resized",
        "edge-flipped",
        "dismissed"
      ],
      "parentElementId": "optional-action-status-row"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Rich hover card: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Rich hover card: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "hover-delay",
      "label": "Open pending",
      "trigger": "Keep the pointer over the source-defined hover target.",
      "description": "Rich hover card: The invocation target remains stable while the source-specific delay is represented.",
      "acceptance": "The invocation target remains stable while the source-specific delay is represented."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Rich hover card: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "hover",
      "label": "Pointer inside",
      "trigger": "Move the pointer onto the named row or into an interactive hover.",
      "description": "Rich hover card: Only hover emphasis or allowed contextual information changes; no command runs automatically.",
      "acceptance": "Only hover emphasis or allowed contextual information changes; no command runs automatically."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Rich hover card: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "content-resized",
      "label": "Content resized",
      "trigger": "Replace hover content with a larger source result.",
      "description": "Rich hover card: The visible allocation and local scroll region reflect changed content.",
      "acceptance": "The visible allocation and local scroll region reflect changed content."
    },
    {
      "id": "edge-flipped",
      "label": "Edge collision",
      "trigger": "Place the anchor near the allocated viewport edge.",
      "description": "Rich hover card: The specimen shows the fallback side without changing command semantics.",
      "acceptance": "The specimen shows the fallback side without changing command semantics."
    },
    {
      "id": "dismissed",
      "label": "Dismissed",
      "trigger": "Leave or dismiss through the supported source route.",
      "description": "Rich hover card: The current transient surface is gone and the relevant return target is represented.",
      "acceptance": "The current transient surface is gone and the relevant return target is represented."
    }
  ],
  "tokens": [
    "--vscode-editorHoverWidget-background",
    "--vscode-editorHoverWidget-border",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.workbench"
});
