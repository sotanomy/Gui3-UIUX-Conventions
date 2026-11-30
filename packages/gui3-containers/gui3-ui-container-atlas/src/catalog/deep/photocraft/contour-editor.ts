import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.contour-editor",
  "app": "photocraft",
  "title": "Contour Editor child",
  "description": "Source-traced contour editor child with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Preview contour edits in the parent draft and restore the captured initial contour when the child is cancelled.",
  "pattern": "dialog",
  "details": {
    "kind": "modal",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Activate contour edit",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "collision": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "dismissal": "Use the source-specific result contract: While open, changed curves update the parent draft for preview; OK keeps the contour, Cancel restores the captured initial contour.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No universal dialog opening delay is inferred.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. Its rollback contract differs from the color child: contour edits touch the draft live and Cancel explicitly restores initial state.",
    "sourceAnchors": [
      {
        "id": "pc-contour-child",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/layer_style/contour.rs",
        "symbol": "open_editor / answered / set_contour / library_action",
        "startLine": 79,
        "endLine": 176,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/contour.rs#L79-L176"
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
        "id": "photocraft-contour-editor-1",
        "claim": "Contour requests open a child using the parent DialogId and retain the initial contour plus request key.",
        "evidence": "source",
        "sourceIds": [
          "pc-contour-child"
        ]
      },
      {
        "id": "photocraft-contour-editor-2",
        "claim": "While open, changed curves update the parent draft for preview; OK keeps the contour, Cancel restores the captured initial contour.",
        "evidence": "source",
        "sourceIds": [
          "pc-contour-child"
        ]
      },
      {
        "id": "photocraft-contour-editor-3",
        "claim": "Contour library requests load/replace/save/delete/new presets through commands and refresh the parent’s library.",
        "evidence": "source",
        "sourceIds": [
          "pc-contour-child"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "input changed",
        "to": "editing",
        "effect": "The current contour updates the parent draft for preview.",
        "sourceIds": [
          "pc-contour-child",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      },
      {
        "from": "editing",
        "event": "cancel",
        "to": "cancelled",
        "effect": "Restore the captured initial contour in the parent draft.",
        "sourceIds": [
          "pc-contour-child",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      },
      {
        "from": "editing",
        "event": "primary action",
        "to": "confirmed",
        "effect": "Keep the edited contour in the parent draft.",
        "sourceIds": [
          "pc-contour-child",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "open_editor / answered / set_contour / library_action",
      "confirm_by_id / confirm_at / cancel_by_id"
    ],
    "limitations": [
      "Its rollback contract differs from the color child: contour edits touch the draft live and Cancel explicitly restores initial state.",
      "The source sampler uses levels 0 through 255 on each axis.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "contour-editor-dialog",
      "name": "Contour editor dialog",
      "role": "dialog",
      "description": "Contour editor dialog is a source-identified part of Contour Editor child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Contour Editor child; the enclosing source-owned surface.",
      "interaction": "Use contour editor dialog through the owning contour editor child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-contour-child",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "editing",
        "cancelled",
        "confirmed"
      ]
    },
    {
      "id": "contour-graph",
      "name": "Contour graph",
      "role": "slider",
      "description": "Contour graph is a source-identified part of Contour Editor child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Contour Editor child; nested within its source-identified content or control region.",
      "interaction": "Use contour graph through the owning contour editor child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-contour-child",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "editing",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "contour-editor-dialog"
    },
    {
      "id": "point-controls",
      "name": "Point controls",
      "role": "form",
      "description": "Point controls is a source-identified part of Contour Editor child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Contour Editor child; nested within its source-identified content or control region.",
      "interaction": "Use point controls through the owning contour editor child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-contour-child",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "editing",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "contour-editor-dialog"
    },
    {
      "id": "preset-library-actions",
      "name": "Preset/library actions",
      "role": "toolbar",
      "description": "Preset/library actions is a source-identified part of Contour Editor child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Contour Editor child; nested within its source-identified content or control region.",
      "interaction": "Use preset/library actions through the owning contour editor child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-contour-child",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "editing",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "contour-editor-dialog"
    },
    {
      "id": "ok-action",
      "name": "OK action",
      "role": "button",
      "description": "OK action is a source-identified part of Contour Editor child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Contour Editor child; nested within its source-identified content or control region.",
      "interaction": "Use ok action through the owning contour editor child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-contour-child",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "editing",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "contour-editor-dialog"
    },
    {
      "id": "cancel-action",
      "name": "Cancel action",
      "role": "button",
      "description": "Cancel action is a source-identified part of Contour Editor child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Contour Editor child; nested within its source-identified content or control region.",
      "interaction": "Use cancel action through the owning contour editor child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-contour-child",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "editing",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "contour-editor-dialog"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Open the contour control from a Layer Style draft.",
      "description": "A child editor displays the opening contour, point fields and current preset.",
      "acceptance": "The originating layer-style dialog remains underneath."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Enter the contour editor.",
      "description": "The graph has a focus outline and displays the initial linear contour.",
      "acceptance": "The child owns its point controls and preset selection."
    },
    {
      "id": "editing",
      "label": "Editing",
      "trigger": "Move a point on the contour graph.",
      "description": "The graph bends through the edited point. Point values and the parent draft’s contour change.",
      "acceptance": "The edited contour previews on the parent while the child remains open."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Cancel the contour edit.",
      "description": "The child closes. The parent draft restores the initial Linear contour.",
      "acceptance": "Parent confirmation is available again."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Accept the edited contour.",
      "description": "The child closes and the parent draft retains the Custom contour.",
      "acceptance": "The change remains in the parent draft until the parent is resolved."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.layer-style"
});
