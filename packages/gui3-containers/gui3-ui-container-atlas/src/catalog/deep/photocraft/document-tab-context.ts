import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.document-tab-context",
  "app": "photocraft",
  "title": "Document tab context menu",
  "description": "Source-traced document tab context menu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Apply document commands to the tab owning the context request using stable document identity.",
  "pattern": "menu",
  "details": {
    "kind": "context-menu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Context request on a document tab",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "The source distinguishes screen-space press anchor from document-space target coordinates. The shared menu layer owns popup placement.",
    "collision": "The source distinguishes screen-space press anchor from document-space target coordinates. The shared menu layer owns popup placement.",
    "dismissal": "Use the source-specific result contract: Every tab action uses guarded menu commands, preserving the unsaved-change prompt. A tab still opening instead routes close to job cancellation.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No universal dialog opening delay is inferred.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. The document identity contract matters more than the visible tab index.",
    "sourceAnchors": [
      {
        "id": "pc-tab-menu",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/canvas/tabs.rs",
        "symbol": "tab_menu / tab_context_items",
        "startLine": 165,
        "endLine": 215,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/tabs.rs#L165-L215"
      },
      {
        "id": "pc-tab-event",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/canvas/tabs.rs",
        "symbol": "apply",
        "startLine": 76,
        "endLine": 119,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/tabs.rs#L76-L119"
      }
    ],
    "facts": [
      {
        "id": "photocraft-document-tab-context-1",
        "claim": "The menu stores DocId and point anchor, so tab reorder cannot retarget the command.",
        "evidence": "source",
        "sourceIds": [
          "pc-tab-menu"
        ]
      },
      {
        "id": "photocraft-document-tab-context-2",
        "claim": "Rows include Consolidate, Close, Close All, Close Others, Move to New Window, New, Open and Reveal. Close Others needs multiple documents; Reveal needs a path.",
        "evidence": "source",
        "sourceIds": [
          "pc-tab-menu"
        ]
      },
      {
        "id": "photocraft-document-tab-context-3",
        "claim": "Every tab action uses guarded menu commands, preserving the unsaved-change prompt. A tab still opening instead routes close to job cancellation.",
        "evidence": "source",
        "sourceIds": [
          "pc-tab-menu",
          "pc-tab-event"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Document tab context menu: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "single document",
        "to": "single-document",
        "effect": "Document tab context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "unsaved document",
        "to": "unsaved-document",
        "effect": "Document tab context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "missing file path",
        "to": "missing-file-path",
        "effect": "Document tab context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "target closed",
        "to": "target-closed",
        "effect": "Document tab context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "tab_menu / tab_context_items",
      "apply"
    ],
    "limitations": [
      "The document identity contract matters more than the visible tab index.",
      "Do not make a tab menu bypass guarded close logic.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "document-tab",
      "name": "Document tab",
      "role": "tab",
      "description": "Document tab is a source-identified part of Document tab context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Document tab context menu; the enclosing source-owned surface.",
      "interaction": "Use document tab through the owning document tab context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tab-menu",
        "pc-tab-event"
      ],
      "stateIds": [
        "default",
        "open",
        "single-document",
        "unsaved-document",
        "missing-file-path",
        "target-closed"
      ],
      "parentElementId": "context-menu"
    },
    {
      "id": "context-menu",
      "name": "Context menu",
      "role": "menu",
      "description": "Context menu is a source-identified part of Document tab context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Document tab context menu; nested within its source-identified content or control region.",
      "interaction": "Use context menu through the owning document tab context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tab-menu",
        "pc-tab-event"
      ],
      "stateIds": [
        "default",
        "open",
        "single-document",
        "unsaved-document",
        "missing-file-path",
        "target-closed"
      ]
    },
    {
      "id": "close-action",
      "name": "Close action",
      "role": "menuitem",
      "description": "Close action is a source-identified part of Document tab context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Document tab context menu; nested within its source-identified content or control region.",
      "interaction": "Use close action through the owning document tab context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tab-menu",
        "pc-tab-event"
      ],
      "stateIds": [
        "default",
        "open",
        "single-document",
        "unsaved-document",
        "missing-file-path",
        "target-closed"
      ],
      "parentElementId": "context-menu"
    },
    {
      "id": "close-others-action",
      "name": "Close Others action",
      "role": "menuitem",
      "description": "Close Others action is a source-identified part of Document tab context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Document tab context menu; nested within its source-identified content or control region.",
      "interaction": "Use close others action through the owning document tab context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tab-menu",
        "pc-tab-event"
      ],
      "stateIds": [
        "default",
        "open",
        "single-document",
        "unsaved-document",
        "missing-file-path",
        "target-closed"
      ],
      "parentElementId": "context-menu"
    },
    {
      "id": "move-to-new-window-action",
      "name": "Move to New Window action",
      "role": "menuitem",
      "description": "Move to New Window action is a source-identified part of Document tab context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Document tab context menu; nested within its source-identified content or control region.",
      "interaction": "Use move to new window action through the owning document tab context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tab-menu",
        "pc-tab-event"
      ],
      "stateIds": [
        "default",
        "open",
        "single-document",
        "unsaved-document",
        "missing-file-path",
        "target-closed"
      ],
      "parentElementId": "context-menu"
    },
    {
      "id": "reveal-action",
      "name": "Reveal action",
      "role": "menuitem",
      "description": "Reveal action is a source-identified part of Document tab context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Document tab context menu; nested within its source-identified content or control region.",
      "interaction": "Use reveal action through the owning document tab context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tab-menu",
        "pc-tab-event"
      ],
      "stateIds": [
        "default",
        "open",
        "single-document",
        "unsaved-document",
        "missing-file-path",
        "target-closed"
      ],
      "parentElementId": "context-menu"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Open the menu on a document tab.",
      "description": "Tab commands belong to the document under the pointer.",
      "acceptance": "The menu stays anchored to the tab that invoked it."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Open the tab menu with two saved documents present.",
      "description": "Close is highlighted. Close Others and Reveal are available.",
      "acceptance": "The menu identifies the intended tab even if another tab changes position."
    },
    {
      "id": "single-document",
      "label": "Single document",
      "trigger": "Open the menu on the only open tab.",
      "description": "Close Others is unavailable because there is no second document.",
      "acceptance": "Close remains available for the current document."
    },
    {
      "id": "unsaved-document",
      "label": "Unsaved document",
      "trigger": "Open the tab menu on a modified document.",
      "description": "The tab carries an unsaved marker. Close still routes through the document’s save decision.",
      "acceptance": "Opening the menu preserves the edits."
    },
    {
      "id": "missing-file-path",
      "label": "Missing file path",
      "trigger": "Open the menu on a new document that has no saved path.",
      "description": "The untitled tab remains active. Reveal in File Manager is unavailable.",
      "acceptance": "A missing path affects Reveal independently of Close Others."
    },
    {
      "id": "target-closed",
      "label": "Target closed",
      "trigger": "Close the tab that owns the menu.",
      "description": "Its menu and tab disappear. The remaining document becomes visible.",
      "acceptance": "Commands from the dismissed menu cannot affect the surviving document."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.canvas"
});
