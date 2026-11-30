import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.layer-style",
  "app": "photocraft",
  "title": "Layer Style dialog and draft",
  "description": "Source-traced layer style dialog and draft with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Edit a layer-style draft with live preview, uniquely owned children and a clear final apply or cancel boundary.",
  "pattern": "dialog",
  "details": {
    "kind": "modal",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Open style on an active layer",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "collision": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "dismissal": "Use the source-specific result contract: The result pump clears preview/child state; only an OK result finishes the style edit. It cancels if the owning document or layer has disappeared. Parent confirm is refused while a child dialog is open; cancelling a parent removes its child tree.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No universal dialog opening delay is inferred.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. App source confirms state/data flow; precise control layout belongs to the pinned shared HostedLayerStyle implementation.",
    "sourceAnchors": [
      {
        "id": "pc-layer-open",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/layer_style.rs",
        "symbol": "open / open_for_layer",
        "startLine": 463,
        "endLine": 528,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L463-L528"
      },
      {
        "id": "pc-layer-result",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/layer_style.rs",
        "symbol": "Child / discard_child / take",
        "startLine": 724,
        "endLine": 824,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L724-L824"
      },
      {
        "id": "pc-layer-preview",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/layer_style.rs",
        "symbol": "preview_source / build_preview / display_doc",
        "startLine": 884,
        "endLine": 935,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style.rs#L884-L935"
      },
      {
        "id": "pc-dialog-host",
        "repository": "storytold/craft-libs",
        "revision": "18ffc07519b15f5ef39e752aa0f405261fec8ebb",
        "revisionKind": "commit",
        "path": "crates/ui-panels/src/dialog/host.rs",
        "symbol": "DialogHost::open / open_child / run",
        "startLine": 350,
        "endLine": 410,
        "url": "https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/host.rs#L350-L410"
      },
      {
        "id": "pc-dialog-guard",
        "repository": "storytold/craft-libs",
        "revision": "18ffc07519b15f5ef39e752aa0f405261fec8ebb",
        "revisionKind": "commit",
        "path": "crates/ui-panels/src/dialog/host.rs",
        "symbol": "confirm_by_id / confirm_at / cancel_by_id",
        "startLine": 491,
        "endLine": 543,
        "url": "https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-panels/src/dialog/host.rs#L491-L543"
      }
    ],
    "facts": [
      {
        "id": "photocraft-layer-style-1",
        "claim": "Opening commits an active Free Transform first or refuses if that operation cannot commit; then captures document and layer identity.",
        "evidence": "source",
        "sourceIds": [
          "pc-layer-open"
        ]
      },
      {
        "id": "photocraft-layer-style-2",
        "claim": "The HostedLayerStyle is built from a typed draft, specs, blend modes, patterns, contours, style/gradient presets, preview thumbnail and owning canvas.",
        "evidence": "source",
        "sourceIds": [
          "pc-layer-open"
        ]
      },
      {
        "id": "photocraft-layer-style-3",
        "claim": "The result pump clears preview/child state; only an OK result finishes the style edit. It cancels if the owning document or layer has disappeared.",
        "evidence": "source",
        "sourceIds": [
          "pc-layer-result"
        ]
      },
      {
        "id": "photocraft-layer-style-4",
        "claim": "The live canvas reads a preview document built from the draft; toggling preview/comparison controls whether it is used.",
        "evidence": "source",
        "sourceIds": [
          "pc-layer-preview"
        ]
      },
      {
        "id": "photocraft-layer-style-5",
        "claim": "Parent confirm is refused while a child dialog is open; cancelling a parent removes its child tree.",
        "evidence": "source",
        "sourceIds": [
          "pc-dialog-guard"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "input changed",
        "to": "preview-edited",
        "effect": "The canvas preview is derived from the captured style draft.",
        "sourceIds": [
          "pc-layer-open",
          "pc-layer-result",
          "pc-layer-preview",
          "pc-dialog-host",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      },
      {
        "from": "preview-edited",
        "event": "child opened",
        "to": "child-open",
        "effect": "Retain the parent and open a uniquely owned child.",
        "sourceIds": [
          "pc-layer-open",
          "pc-layer-result",
          "pc-layer-preview",
          "pc-dialog-host",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      },
      {
        "from": "child-open",
        "event": "cancel",
        "to": "cancelled",
        "effect": "Remove the child tree and discard preview without applying the parent draft.",
        "sourceIds": [
          "pc-layer-open",
          "pc-layer-result",
          "pc-layer-preview",
          "pc-dialog-host",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      },
      {
        "from": "preview-edited",
        "event": "primary action",
        "to": "confirmed",
        "effect": "Finish the style edit on the owning layer.",
        "sourceIds": [
          "pc-layer-open",
          "pc-layer-result",
          "pc-layer-preview",
          "pc-dialog-host",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "open / open_for_layer",
      "Child / discard_child / take",
      "preview_source / build_preview / display_doc",
      "DialogHost::open / open_child / run",
      "confirm_by_id / confirm_at / cancel_by_id"
    ],
    "limitations": [
      "App source confirms state/data flow; precise control layout belongs to the pinned shared HostedLayerStyle implementation.",
      "PhotoCraft’s documented parameter-dialog backdrop is transparent rather than dim.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "movable-dialog-title-band",
      "name": "Movable dialog title band",
      "role": "heading",
      "description": "Movable dialog title band is a source-identified part of Layer Style dialog and draft. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style dialog and draft; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "pc-layer-open",
        "pc-layer-result",
        "pc-layer-preview",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-edited",
        "child-open",
        "cancelled",
        "confirmed",
        "stale-target"
      ]
    },
    {
      "id": "effect-page-selector",
      "name": "Effect/page selector",
      "role": "navigation",
      "description": "Effect/page selector is a source-identified part of Layer Style dialog and draft. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style dialog and draft; nested within its source-identified content or control region.",
      "interaction": "Use effect/page selector through the owning layer style dialog and draft source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-layer-open",
        "pc-layer-result",
        "pc-layer-preview",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-edited",
        "child-open",
        "cancelled",
        "confirmed",
        "stale-target"
      ]
    },
    {
      "id": "effect-enable-toggle",
      "name": "Effect enable toggle",
      "role": "checkbox",
      "description": "Effect enable toggle is a source-identified part of Layer Style dialog and draft. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style dialog and draft; nested within its source-identified content or control region.",
      "interaction": "Use effect enable toggle through the owning layer style dialog and draft source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-layer-open",
        "pc-layer-result",
        "pc-layer-preview",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-edited",
        "child-open",
        "cancelled",
        "confirmed",
        "stale-target"
      ]
    },
    {
      "id": "parameter-fields",
      "name": "Parameter fields",
      "role": "form",
      "description": "Parameter fields is a source-identified part of Layer Style dialog and draft. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style dialog and draft; nested within its source-identified content or control region.",
      "interaction": "Use parameter fields through the owning layer style dialog and draft source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-layer-open",
        "pc-layer-result",
        "pc-layer-preview",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-edited",
        "child-open",
        "cancelled",
        "confirmed",
        "stale-target"
      ]
    },
    {
      "id": "preview-swatch-canvas",
      "name": "Preview swatch/canvas",
      "role": "image",
      "description": "Preview swatch/canvas is a source-identified part of Layer Style dialog and draft. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style dialog and draft; nested within its source-identified content or control region.",
      "interaction": "Use preview swatch/canvas through the owning layer style dialog and draft source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-layer-open",
        "pc-layer-result",
        "pc-layer-preview",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-edited",
        "child-open",
        "cancelled",
        "confirmed",
        "stale-target"
      ]
    },
    {
      "id": "preview-toggle",
      "name": "Preview toggle",
      "role": "checkbox",
      "description": "Preview toggle is a source-identified part of Layer Style dialog and draft. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style dialog and draft; nested within its source-identified content or control region.",
      "interaction": "Use preview toggle through the owning layer style dialog and draft source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-layer-open",
        "pc-layer-result",
        "pc-layer-preview",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-edited",
        "child-open",
        "cancelled",
        "confirmed",
        "stale-target"
      ]
    },
    {
      "id": "ok-action",
      "name": "OK action",
      "role": "button",
      "description": "OK action is a source-identified part of Layer Style dialog and draft. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style dialog and draft; nested within its source-identified content or control region.",
      "interaction": "Use ok action through the owning layer style dialog and draft source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-layer-open",
        "pc-layer-result",
        "pc-layer-preview",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-edited",
        "child-open",
        "cancelled",
        "confirmed",
        "stale-target"
      ]
    },
    {
      "id": "cancel-action",
      "name": "Cancel action",
      "role": "button",
      "description": "Cancel action is a source-identified part of Layer Style dialog and draft. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style dialog and draft; nested within its source-identified content or control region.",
      "interaction": "Use cancel action through the owning layer style dialog and draft source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-layer-open",
        "pc-layer-result",
        "pc-layer-preview",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-edited",
        "child-open",
        "cancelled",
        "confirmed",
        "stale-target"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Open Layer Style for the foreground layer.",
      "description": "The dialog shows the target layer, selected effect, draft parameters and Preview control.",
      "acceptance": "The draft is associated with the layer that invoked it."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke Layer Style and enter a parameter field.",
      "description": "The Stroke size field has visible focus. OK and Cancel are available.",
      "acceptance": "The preview and parameter controls refer to the same foreground layer."
    },
    {
      "id": "preview-edited",
      "label": "Preview edited",
      "trigger": "Change the draft stroke size from 3 px to 8 px with Preview enabled.",
      "description": "The draft field reads 8 px. The dialog stays open for further edits.",
      "acceptance": "The changed draft has not yet been committed."
    },
    {
      "id": "child-open",
      "label": "Child open",
      "trigger": "Open the effect’s color picker.",
      "description": "A separate child picker appears over the still-visible Layer Style dialog.",
      "acceptance": "The parent cannot confirm the draft while its child is open."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Cancel the draft after changing the stroke.",
      "description": "The dialog closes and the layer’s original 3 px stroke is retained.",
      "acceptance": "The edited 8 px draft is discarded."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Confirm the edited stroke while its layer still exists.",
      "description": "The dialog closes and the foreground layer shows the committed 8 px stroke.",
      "acceptance": "The applied effect belongs to the original target layer."
    },
    {
      "id": "stale-target",
      "label": "Stale target",
      "trigger": "Remove the target layer before the result is applied.",
      "description": "The dialog closes. The surviving Sky layer is selected and has no committed foreground stroke.",
      "acceptance": "A stale result cannot apply its draft to another layer."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.layers"
});
