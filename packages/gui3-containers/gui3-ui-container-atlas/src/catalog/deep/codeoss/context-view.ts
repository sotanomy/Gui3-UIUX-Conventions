import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.context-view",
  "app": "codeoss",
  "title": "Anchored context-view host",
  "description": "Source-traced anchored context-view host with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Host an anchored surface while keeping its mounting, geometry, top-layer fallback and lifetime separate from the child widget semantics.",
  "pattern": "panel",
  "details": {
    "kind": "popover",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "A delegate supplies anchor/render/focus/onHide and optional popover host.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "layout2d fits anchor/viewport, avoids window-controls overlay and aligns edges to device pixels. Manual Popover API falls back to fixed positioning when unavailable or unsuitable.",
    "collision": "layout2d fits anchor/viewport, avoids window-controls overlay and aligns edges to device pixels. Manual Popover API falls back to fixed positioning when unavailable or unsuitable.",
    "dismissal": "Popover path closes when pointer is outside both owner and view or owner disappears; outside pointer close intentionally does not restore old focus.",
    "focus": "Popover route tracks original focus and restores it only when current focus is body or inside the closing view.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "ContextView owns mounting, top-layer lifetime, geometry and delegate disposal; it does not define menu/dialog semantics.",
    "sourceAnchors": [
      {
        "id": "cv-21-47",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/contextview/contextview.ts",
        "symbol": "ContextViewDOMPosition",
        "startLine": 21,
        "endLine": 47,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L21-L47"
      },
      {
        "id": "cv-348-446",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/contextview/contextview.ts",
        "symbol": "ContextView.setContainer",
        "startLine": 348,
        "endLine": 446,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L348-L446"
      },
      {
        "id": "cv-546-572",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/contextview/contextview.ts",
        "symbol": "ContextView.showPopover",
        "startLine": 546,
        "endLine": 572,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L546-L572"
      },
      {
        "id": "cv-575-622",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/contextview/contextview.ts",
        "symbol": "ContextView.trackPopoverOwner/checkPopoverOwner",
        "startLine": 575,
        "endLine": 622,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L575-L622"
      },
      {
        "id": "cv-653-699",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/contextview/contextview.ts",
        "symbol": "ContextView.doLayout",
        "startLine": 653,
        "endLine": 699,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/contextview/contextview.ts#L653-L699"
      }
    ],
    "facts": [
      {
        "id": "context-host-modes",
        "claim": "ContextView supports absolute, fixed and manual-popover host modes, including shadow roots.",
        "evidence": "source",
        "sourceIds": [
          "cv-21-47",
          "cv-348-446"
        ]
      },
      {
        "id": "context-popover-fallback",
        "claim": "If top-layer popover cannot be shown, host falls back to fixed positioning.",
        "evidence": "source",
        "sourceIds": [
          "cv-546-572"
        ]
      },
      {
        "id": "context-popover-dismiss",
        "claim": "Outside pointer and lost/hidden owner close without taking focus back from the newly clicked control.",
        "evidence": "source",
        "sourceIds": [
          "cv-575-622"
        ]
      },
      {
        "id": "context-layout",
        "claim": "Placement accounts for viewport, zoom, collision and window controls, then aligns to device pixels.",
        "evidence": "source",
        "sourceIds": [
          "cv-653-699"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Anchored context-view host: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "fixed",
        "to": "fixed",
        "effect": "Anchored context-view host: The child remains bound to its source anchor while the host mode is visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Anchored context-view host: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "fallback fixed",
        "to": "fallback-fixed",
        "effect": "Anchored context-view host: The source fallback is described separately from a guaranteed browser feature.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "edge collision",
        "to": "edge-flipped",
        "effect": "Anchored context-view host: The specimen shows the fallback side without changing command semantics.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "outside press",
        "to": "dismissed",
        "effect": "Anchored context-view host: The current transient surface is gone and the relevant return target is represented.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "ContextViewService.showContextView",
      "ContextView.show",
      "ContextView.doLayout",
      "ContextView.hide"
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
      "id": "anchor-rectangle",
      "name": "Anchor rectangle",
      "role": "region",
      "description": "Anchor rectangle is a source-identified part of Anchored context-view host. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Anchored context-view host; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cv-21-47",
        "cv-348-446",
        "cv-546-572",
        "cv-575-622",
        "cv-653-699"
      ],
      "stateIds": [
        "default",
        "closed",
        "fixed",
        "open",
        "fallback-fixed",
        "edge-flipped",
        "dismissed"
      ]
    },
    {
      "id": "context-view-host",
      "name": "Context-view host",
      "role": "region",
      "description": "Context-view host is a source-identified part of Anchored context-view host. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Anchored context-view host; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cv-21-47",
        "cv-348-446",
        "cv-546-572",
        "cv-575-622",
        "cv-653-699"
      ],
      "stateIds": [
        "default",
        "closed",
        "fixed",
        "open",
        "fallback-fixed",
        "edge-flipped",
        "dismissed"
      ]
    },
    {
      "id": "rendered-child",
      "name": "Rendered child",
      "role": "region",
      "description": "Rendered child is a source-identified part of Anchored context-view host. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Anchored context-view host; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cv-21-47",
        "cv-348-446",
        "cv-546-572",
        "cv-575-622",
        "cv-653-699"
      ],
      "stateIds": [
        "default",
        "closed",
        "fixed",
        "open",
        "fallback-fixed",
        "edge-flipped",
        "dismissed"
      ]
    },
    {
      "id": "optional-shadow-host",
      "name": "Optional shadow host",
      "role": "region",
      "description": "Optional shadow host is a source-identified part of Anchored context-view host. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Anchored context-view host; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cv-21-47",
        "cv-348-446",
        "cv-546-572",
        "cv-575-622",
        "cv-653-699"
      ],
      "stateIds": [
        "default",
        "closed",
        "fixed",
        "open",
        "fallback-fixed",
        "edge-flipped",
        "dismissed"
      ]
    },
    {
      "id": "top-layer-popover",
      "name": "Top-layer popover",
      "role": "region",
      "description": "Top-layer popover is a source-identified part of Anchored context-view host. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Anchored context-view host; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cv-21-47",
        "cv-348-446",
        "cv-546-572",
        "cv-575-622",
        "cv-653-699"
      ],
      "stateIds": [
        "default",
        "closed",
        "fixed",
        "open",
        "fallback-fixed",
        "edge-flipped",
        "dismissed"
      ]
    },
    {
      "id": "fallback-fixed-layer",
      "name": "Fallback fixed layer",
      "role": "region",
      "description": "Fallback fixed layer is a source-identified part of Anchored context-view host. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Anchored context-view host; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "cv-21-47",
        "cv-348-446",
        "cv-546-572",
        "cv-575-622",
        "cv-653-699"
      ],
      "stateIds": [
        "default",
        "closed",
        "fixed",
        "open",
        "fallback-fixed",
        "edge-flipped",
        "dismissed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Anchored context-view host: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Anchored context-view host: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "fixed",
      "label": "Fixed host",
      "trigger": "Render through the fixed context-view host.",
      "description": "Anchored context-view host: The child remains bound to its source anchor while the host mode is visible.",
      "acceptance": "The child remains bound to its source anchor while the host mode is visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Anchored context-view host: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "fallback-fixed",
      "label": "Fallback host",
      "trigger": "Review an unavailable or unsuitable top-layer popover route.",
      "description": "Anchored context-view host: The source fallback is described separately from a guaranteed browser feature.",
      "acceptance": "The source fallback is described separately from a guaranteed browser feature."
    },
    {
      "id": "edge-flipped",
      "label": "Edge collision",
      "trigger": "Place the anchor near the allocated viewport edge.",
      "description": "Anchored context-view host: The specimen shows the fallback side without changing command semantics.",
      "acceptance": "The specimen shows the fallback side without changing command semantics."
    },
    {
      "id": "dismissed",
      "label": "Dismissed",
      "trigger": "Leave or dismiss through the supported source route.",
      "description": "Anchored context-view host: The current transient surface is gone and the relevant return target is represented.",
      "acceptance": "The current transient surface is gone and the relevant return target is represented."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "codeoss.workbench"
});
