import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.layer-style-color-picker",
  "app": "photocraft",
  "title": "Layer Style Color Picker child",
  "description": "Source-traced layer style color picker child with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Preview an effect color in a separate child and write it into the parent draft only when confirmed.",
  "pattern": "dialog",
  "details": {
    "kind": "modal",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Activate an effect color field",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "collision": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "dismissal": "Use the source-specific result contract: During the child lifetime, preview overlays its current color onto a copied style draft; cancel therefore needs no style rollback. Only an OK color different from its opening color writes into the parent’s draft; Cancel leaves the draft’s color unchanged.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No universal dialog opening delay is inferred.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. OK on the child edits the parent draft; it does not yet commit the parent Layer Style to the document.",
    "sourceAnchors": [
      {
        "id": "pc-child-picker",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/layer_style/color_picker.rs",
        "symbol": "open_request / preview_style / answered",
        "startLine": 44,
        "endLine": 101,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/layer_style/color_picker.rs#L44-L101"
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
        "id": "photocraft-layer-style-color-picker-1",
        "claim": "A request key addresses one effect color or gradient color stop. The opener validates the effect/field and refuses a second child.",
        "evidence": "source",
        "sourceIds": [
          "pc-child-picker"
        ]
      },
      {
        "id": "photocraft-layer-style-color-picker-2",
        "claim": "The child gets a separate instance and opens through DialogHost.open_child(parent).",
        "evidence": "source",
        "sourceIds": [
          "pc-child-picker",
          "pc-dialog-host"
        ]
      },
      {
        "id": "photocraft-layer-style-color-picker-3",
        "claim": "During the child lifetime, preview overlays its current color onto a copied style draft; cancel therefore needs no style rollback.",
        "evidence": "source",
        "sourceIds": [
          "pc-child-picker"
        ]
      },
      {
        "id": "photocraft-layer-style-color-picker-4",
        "claim": "Only an OK color different from its opening color writes into the parent’s draft; Cancel leaves the draft’s color unchanged.",
        "evidence": "source",
        "sourceIds": [
          "pc-child-picker"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "input changed",
        "to": "preview-color",
        "effect": "Preview overlays a copied parent draft; it does not mutate the stored draft color.",
        "sourceIds": [
          "pc-child-picker",
          "pc-dialog-host",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      },
      {
        "from": "preview-color",
        "event": "cancel",
        "to": "cancelled",
        "effect": "Keep the parent draft color unchanged.",
        "sourceIds": [
          "pc-child-picker",
          "pc-dialog-host",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      },
      {
        "from": "preview-color",
        "event": "primary action",
        "to": "confirmed",
        "effect": "Write the color into the parent draft only; parent document commit is later.",
        "sourceIds": [
          "pc-child-picker",
          "pc-dialog-host",
          "pc-dialog-guard"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "open_request / preview_style / answered",
      "DialogHost::open / open_child / run",
      "confirm_by_id / confirm_at / cancel_by_id"
    ],
    "limitations": [
      "OK on the child edits the parent draft; it does not yet commit the parent Layer Style to the document.",
      "Keep per-child IDs when routing results; a generic global last-picker result is incorrect.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "parent-layer-style-surface",
      "name": "Parent Layer Style surface",
      "role": "dialog",
      "description": "Parent Layer Style surface is a source-identified part of Layer Style Color Picker child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style Color Picker child; the enclosing source-owned surface.",
      "interaction": "Use parent layer style surface through the owning layer style color picker child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-child-picker",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-color",
        "cancelled",
        "confirmed",
        "second-child-refused"
      ]
    },
    {
      "id": "child-color-picker",
      "name": "Child Color Picker",
      "role": "dialog",
      "description": "Child Color Picker is a source-identified part of Layer Style Color Picker child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style Color Picker child; nested within its source-identified content or control region.",
      "interaction": "Use child color picker through the owning layer style color picker child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-child-picker",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-color",
        "cancelled",
        "confirmed",
        "second-child-refused"
      ],
      "parentElementId": "parent-layer-style-surface"
    },
    {
      "id": "color-field-strip",
      "name": "Color field/strip",
      "role": "slider",
      "description": "Color field/strip is a source-identified part of Layer Style Color Picker child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style Color Picker child; nested within its source-identified content or control region.",
      "interaction": "Use color field/strip through the owning layer style color picker child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-child-picker",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-color",
        "cancelled",
        "confirmed",
        "second-child-refused"
      ],
      "parentElementId": "parent-layer-style-surface"
    },
    {
      "id": "color-model-fields",
      "name": "Color model fields",
      "role": "textbox",
      "description": "Color model fields is a source-identified part of Layer Style Color Picker child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style Color Picker child; nested within its source-identified content or control region.",
      "interaction": "Use color model fields through the owning layer style color picker child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-child-picker",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-color",
        "cancelled",
        "confirmed",
        "second-child-refused"
      ],
      "parentElementId": "parent-layer-style-surface"
    },
    {
      "id": "current-new-swatches",
      "name": "Current/new swatches",
      "role": "image",
      "description": "Current/new swatches is a source-identified part of Layer Style Color Picker child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style Color Picker child; nested within its source-identified content or control region.",
      "interaction": "Use current/new swatches through the owning layer style color picker child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-child-picker",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-color",
        "cancelled",
        "confirmed",
        "second-child-refused"
      ],
      "parentElementId": "parent-layer-style-surface"
    },
    {
      "id": "ok-action",
      "name": "OK action",
      "role": "button",
      "description": "OK action is a source-identified part of Layer Style Color Picker child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style Color Picker child; nested within its source-identified content or control region.",
      "interaction": "Use ok action through the owning layer style color picker child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-child-picker",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-color",
        "cancelled",
        "confirmed",
        "second-child-refused"
      ],
      "parentElementId": "parent-layer-style-surface"
    },
    {
      "id": "cancel-action",
      "name": "Cancel action",
      "role": "button",
      "description": "Cancel action is a source-identified part of Layer Style Color Picker child. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Layer Style Color Picker child; nested within its source-identified content or control region.",
      "interaction": "Use cancel action through the owning layer style color picker child source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-child-picker",
        "pc-dialog-host",
        "pc-dialog-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "preview-color",
        "cancelled",
        "confirmed",
        "second-child-refused"
      ],
      "parentElementId": "parent-layer-style-surface"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Open the foreground effect’s color field.",
      "description": "The child picker appears above the Layer Style parent with matching current and new swatches.",
      "acceptance": "The picker belongs to one effect color in the parent draft."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Enter the child picker’s hexadecimal color field.",
      "description": "The child receives field focus while the parent dialog remains visible below.",
      "acceptance": "Parent confirmation is unavailable during the child edit."
    },
    {
      "id": "preview-color",
      "label": "Preview color",
      "trigger": "Change the color in the open child picker.",
      "description": "The new swatch and RGB values change while the current swatch retains the opening color.",
      "acceptance": "The preview overlays a copy of the style draft."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Cancel the child color edit.",
      "description": "Only the child closes. The Layer Style draft shows its original color.",
      "acceptance": "The parent stays open and can still be edited."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Accept a color different from the opening color.",
      "description": "The child closes and the parent’s effect swatch shows the accepted color.",
      "acceptance": "Confirming the child updates the parent draft without closing the parent."
    },
    {
      "id": "second-child-refused",
      "label": "Second child refused",
      "trigger": "Request another color picker while the existing child is open.",
      "description": "The original picker remains over the busy parent. No second color picker appears.",
      "acceptance": "The child count remains one and its current color survives."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.layer-style"
});
