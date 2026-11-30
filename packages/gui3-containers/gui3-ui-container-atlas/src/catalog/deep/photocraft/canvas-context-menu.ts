import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.canvas-context-menu",
  "app": "photocraft",
  "title": "Canvas tool context menu",
  "description": "Source-traced canvas tool context menu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Offer commands for the current canvas tool and context while preventing stale document or tool actions.",
  "pattern": "menu",
  "details": {
    "kind": "context-menu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "No context request",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "The source distinguishes screen-space press anchor from document-space target coordinates. The shared menu layer owns popup placement.",
    "collision": "The source distinguishes screen-space press anchor from document-space target coordinates. The shared menu layer owns popup placement.",
    "dismissal": "Use the source-specific result contract: the source tracks owner identity and result routing.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No universal dialog opening delay is inferred.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. Do not reuse a single generic menu for every tool. Menu rows derive from the current MenuKind and command enablement.",
    "sourceAnchors": [
      {
        "id": "pc-canvas-state",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/canvas/canvas_tool_menu.rs",
        "symbol": "MenuKind / CanvasToolMenu",
        "startLine": 27,
        "endLine": 113,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/canvas_tool_menu.rs#L27-L113"
      },
      {
        "id": "pc-canvas-lifecycle",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/canvas/canvas_tool_menu.rs",
        "symbol": "close_stale / entries / run",
        "startLine": 1643,
        "endLine": 1789,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/canvas/canvas_tool_menu.rs#L1643-L1789"
      },
      {
        "id": "pc-menu-layer",
        "repository": "storytold/craft-libs",
        "revision": "18ffc07519b15f5ef39e752aa0f405261fec8ebb",
        "revisionKind": "commit",
        "path": "crates/ui-widgets/src/menu/popup.rs",
        "symbol": "layer",
        "startLine": 85,
        "endLine": 92,
        "url": "https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L85-L92"
      }
    ],
    "facts": [
      {
        "id": "photocraft-canvas-context-menu-1",
        "claim": "The open menu is stored in UiState.canvas_tool_menu with tool, kind, screen point, canvas identity and context data.",
        "evidence": "source",
        "sourceIds": [
          "pc-canvas-state"
        ]
      },
      {
        "id": "photocraft-canvas-context-menu-2",
        "claim": "Menu kinds differ for tools, pasteboard, view, guides, pending crop, editing text, committed text, layer picking and brush modes.",
        "evidence": "source",
        "sourceIds": [
          "pc-canvas-state"
        ]
      },
      {
        "id": "photocraft-canvas-context-menu-3",
        "claim": "Each pass closes stale menus, accepts this pass’s context request, anchors the menu to its press point, and routes the chosen command through choose.",
        "evidence": "source",
        "sourceIds": [
          "pc-canvas-lifecycle"
        ]
      },
      {
        "id": "photocraft-canvas-context-menu-4",
        "claim": "Changing the tool or ending the relevant text/crop/sampler context closes the menu rather than allowing stale actions.",
        "evidence": "source",
        "sourceIds": [
          "pc-canvas-lifecycle"
        ]
      },
      {
        "id": "photocraft-canvas-context-menu-5",
        "claim": "The shared menu layer absorbs outside presses and closes the command chain on activation.",
        "evidence": "source",
        "sourceIds": [
          "pc-menu-layer"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Canvas tool context menu: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Canvas tool context menu: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "checked",
        "effect": "Canvas tool context menu: A checkmark and checked semantics identify the value independently of focus.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "availability changed",
        "to": "disabled",
        "effect": "Canvas tool context menu: Unavailable styling is distinct from hover and the action is not represented as runnable.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "stale dismissed",
        "to": "stale-dismissed",
        "effect": "Canvas tool context menu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "MenuKind / CanvasToolMenu",
      "close_stale / entries / run",
      "layer"
    ],
    "limitations": [
      "Do not reuse a single generic menu for every tool. Menu rows derive from the current MenuKind and command enablement.",
      "Screen-space pointer anchor and document-space target coordinates are stored separately.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "canvas-context-target",
      "name": "Canvas context target",
      "role": "canvas",
      "description": "Canvas context target is a source-identified part of Canvas tool context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Canvas tool context menu; the enclosing source-owned surface.",
      "interaction": "Use canvas context target through the owning canvas tool context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-canvas-state",
        "pc-canvas-lifecycle",
        "pc-menu-layer"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "checked",
        "disabled",
        "stale-dismissed"
      ]
    },
    {
      "id": "point-anchored-menu-surface",
      "name": "Point-anchored menu surface",
      "role": "menu",
      "description": "Point-anchored menu surface is a source-identified part of Canvas tool context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Canvas tool context menu; nested within its source-identified content or control region.",
      "interaction": "Use point-anchored menu surface through the owning canvas tool context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-canvas-state",
        "pc-canvas-lifecycle",
        "pc-menu-layer"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "checked",
        "disabled",
        "stale-dismissed"
      ]
    },
    {
      "id": "enabled-command-row",
      "name": "Enabled command row",
      "role": "menuitem",
      "description": "Enabled command row is a source-identified part of Canvas tool context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Canvas tool context menu; nested within its source-identified content or control region.",
      "interaction": "Use enabled command row through the owning canvas tool context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-canvas-state",
        "pc-canvas-lifecycle",
        "pc-menu-layer"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "checked",
        "disabled",
        "stale-dismissed"
      ],
      "parentElementId": "point-anchored-menu-surface"
    },
    {
      "id": "checked-mode-row",
      "name": "Checked mode row",
      "role": "menuitemcheckbox",
      "description": "Checked mode row is a source-identified part of Canvas tool context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Canvas tool context menu; nested within its source-identified content or control region.",
      "interaction": "Use checked mode row through the owning canvas tool context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-canvas-state",
        "pc-canvas-lifecycle",
        "pc-menu-layer"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "checked",
        "disabled",
        "stale-dismissed"
      ],
      "parentElementId": "point-anchored-menu-surface"
    },
    {
      "id": "separator",
      "name": "Separator",
      "role": "separator",
      "description": "Separator is a source-identified part of Canvas tool context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Canvas tool context menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "pc-canvas-state",
        "pc-canvas-lifecycle",
        "pc-menu-layer"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "checked",
        "disabled",
        "stale-dismissed"
      ],
      "accessibility": "Presentation-only separator; do not create a keyboard focus stop or command action.",
      "parentElementId": "point-anchored-menu-surface"
    },
    {
      "id": "disabled-command",
      "name": "Disabled command",
      "role": "menuitem",
      "description": "Disabled command is a source-identified part of Canvas tool context menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Canvas tool context menu; nested within its source-identified content or control region.",
      "interaction": "Use disabled command through the owning canvas tool context menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-canvas-state",
        "pc-canvas-lifecycle",
        "pc-menu-layer"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "checked",
        "disabled",
        "stale-dismissed"
      ],
      "parentElementId": "point-anchored-menu-surface"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Open a context menu on a text layer while editing.",
      "description": "The canvas text is the menu owner. Commands operate on the current text context.",
      "acceptance": "The menu is anchored near the invocation point."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Review the text target before opening its menu.",
      "description": "The type layer and its text remain visible on the canvas.",
      "acceptance": "No menu captures the pointer."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Request the context menu while editing text.",
      "description": "The menu exposes text commands beside the selected target.",
      "acceptance": "The menu belongs to this invocation point and tool context."
    },
    {
      "id": "checked",
      "label": "Checked item",
      "trigger": "Open the menu with Faux Bold on.",
      "description": "Faux Bold has a checkmark and the canvas text uses a heavier weight.",
      "acceptance": "The checked state is conveyed independently of row highlight."
    },
    {
      "id": "disabled",
      "label": "Action unavailable",
      "trigger": "Open the menu on text for which the conversion command is unavailable.",
      "description": "The unavailable conversion row remains visible with disabled semantics.",
      "acceptance": "Other eligible text commands can still be inspected."
    },
    {
      "id": "stale-dismissed",
      "label": "Stale dismissed",
      "trigger": "Change away from the tool that owns the open menu.",
      "description": "The old text menu disappears and Move becomes the visible tool.",
      "acceptance": "The stale menu cannot issue commands against the previous context."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.canvas"
});
