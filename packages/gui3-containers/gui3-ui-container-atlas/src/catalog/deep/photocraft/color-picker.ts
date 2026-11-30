import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.color-picker",
  "app": "photocraft",
  "title": "General Color Picker and sampling",
  "description": "Source-traced general color picker and sampling with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Edit or sample a color for a specific owning target, separating preview lifetime from final commit.",
  "pattern": "dialog",
  "details": {
    "kind": "modal",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Open a color field",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "collision": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "dismissal": "Use the source-specific result contract: The result pump ends live preview/disarms the dropper and removes the target for every close; only OK carries a color to commit. Window-owned pickers have independent identities; closing one owner cancels only the picker it opened.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No universal dialog opening delay is inferred.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. The application exposes source-level hooks; browser OS screen sampling behavior is platform dependent and is not reproduced by static HTML.",
    "sourceAnchors": [
      {
        "id": "pc-color-open",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/color_picker_ui.rs",
        "symbol": "launch",
        "startLine": 171,
        "endLine": 184,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L171-L184"
      },
      {
        "id": "pc-color-request",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/color_picker_ui.rs",
        "symbol": "open_for_request / answer_for / cancel_window_picker",
        "startLine": 239,
        "endLine": 272,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L239-L272"
      },
      {
        "id": "pc-color-results",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/color_picker_ui.rs",
        "symbol": "take / close",
        "startLine": 315,
        "endLine": 375,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/color_picker_ui.rs#L315-L375"
      }
    ],
    "facts": [
      {
        "id": "photocraft-color-picker-1",
        "claim": "Launch records a per-dialog PickTarget and opens either standalone or as a named child; the target begins its preview.",
        "evidence": "source",
        "sourceIds": [
          "pc-color-open"
        ]
      },
      {
        "id": "photocraft-color-picker-2",
        "claim": "Requests include screen pick, Add to Swatches and canvas eyedropper. Screen busy state is exposed back to each picker.",
        "evidence": "source",
        "sourceIds": [
          "pc-color-results"
        ]
      },
      {
        "id": "photocraft-color-picker-3",
        "claim": "The result pump ends live preview/disarms the dropper and removes the target for every close; only OK carries a color to commit.",
        "evidence": "source",
        "sourceIds": [
          "pc-color-results"
        ]
      },
      {
        "id": "photocraft-color-picker-4",
        "claim": "Window-owned pickers have independent identities; closing one owner cancels only the picker it opened.",
        "evidence": "source",
        "sourceIds": [
          "pc-color-request"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "sample requested",
        "to": "sampling",
        "effect": "Expose target-owned sampling/busy requests.",
        "sourceIds": [
          "pc-color-open",
          "pc-color-request",
          "pc-color-results"
        ],
        "evidence": "source"
      },
      {
        "from": "sampling",
        "event": "cancel",
        "to": "cancelled",
        "effect": "End preview, disarm dropper and remove target without committing.",
        "sourceIds": [
          "pc-color-open",
          "pc-color-request",
          "pc-color-results"
        ],
        "evidence": "source"
      },
      {
        "from": "sampling",
        "event": "primary action",
        "to": "confirmed",
        "effect": "Commit to the recorded PickTarget; remember recently used color.",
        "sourceIds": [
          "pc-color-open",
          "pc-color-request",
          "pc-color-results"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "launch",
      "open_for_request / answer_for / cancel_window_picker",
      "take / close"
    ],
    "limitations": [
      "The application exposes source-level hooks; browser OS screen sampling behavior is platform dependent and is not reproduced by static HTML.",
      "Field visual layout is supplied by the shared ColorPickerDialog.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "color-picker-dialog",
      "name": "Color Picker dialog",
      "role": "dialog",
      "description": "Color Picker dialog is a source-identified part of General Color Picker and sampling. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside General Color Picker and sampling; the enclosing source-owned surface.",
      "interaction": "Use color picker dialog through the owning general color picker and sampling source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-color-open",
        "pc-color-request",
        "pc-color-results"
      ],
      "stateIds": [
        "default",
        "open",
        "sampling",
        "preview-edited",
        "cancelled",
        "confirmed"
      ]
    },
    {
      "id": "hsb-rgb-lab-cmyk-and-hex-fields",
      "name": "HSB/RGB/Lab/CMYK and hex fields",
      "role": "form",
      "description": "HSB/RGB/Lab/CMYK and hex fields is a source-identified part of General Color Picker and sampling. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside General Color Picker and sampling; nested within its source-identified content or control region.",
      "interaction": "Use hsb/rgb/lab/cmyk and hex fields through the owning general color picker and sampling source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-color-open",
        "pc-color-request",
        "pc-color-results"
      ],
      "stateIds": [
        "default",
        "open",
        "sampling",
        "preview-edited",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "color-picker-dialog"
    },
    {
      "id": "new-current-swatches",
      "name": "New/current swatches",
      "role": "image",
      "description": "New/current swatches is a source-identified part of General Color Picker and sampling. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside General Color Picker and sampling; nested within its source-identified content or control region.",
      "interaction": "Use new/current swatches through the owning general color picker and sampling source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-color-open",
        "pc-color-request",
        "pc-color-results"
      ],
      "stateIds": [
        "default",
        "open",
        "sampling",
        "preview-edited",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "color-picker-dialog"
    },
    {
      "id": "screen-sample-action",
      "name": "Screen sample action",
      "role": "button",
      "description": "Screen sample action is a source-identified part of General Color Picker and sampling. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside General Color Picker and sampling; nested within its source-identified content or control region.",
      "interaction": "Use screen sample action through the owning general color picker and sampling source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-color-open",
        "pc-color-request",
        "pc-color-results"
      ],
      "stateIds": [
        "default",
        "open",
        "sampling",
        "preview-edited",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "color-picker-dialog"
    },
    {
      "id": "add-to-swatches-action",
      "name": "Add to Swatches action",
      "role": "button",
      "description": "Add to Swatches action is a source-identified part of General Color Picker and sampling. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside General Color Picker and sampling; nested within its source-identified content or control region.",
      "interaction": "Use add to swatches action through the owning general color picker and sampling source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-color-open",
        "pc-color-request",
        "pc-color-results"
      ],
      "stateIds": [
        "default",
        "open",
        "sampling",
        "preview-edited",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "color-picker-dialog"
    },
    {
      "id": "canvas-eyedropper-action",
      "name": "Canvas eyedropper action",
      "role": "button",
      "description": "Canvas eyedropper action is a source-identified part of General Color Picker and sampling. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside General Color Picker and sampling; nested within its source-identified content or control region.",
      "interaction": "Use canvas eyedropper action through the owning general color picker and sampling source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-color-open",
        "pc-color-request",
        "pc-color-results"
      ],
      "stateIds": [
        "default",
        "open",
        "sampling",
        "preview-edited",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "color-picker-dialog"
    },
    {
      "id": "ok-cancel-actions",
      "name": "OK/Cancel actions",
      "role": "button",
      "description": "OK/Cancel actions is a source-identified part of General Color Picker and sampling. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside General Color Picker and sampling; nested within its source-identified content or control region.",
      "interaction": "Use ok/cancel actions through the owning general color picker and sampling source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-color-open",
        "pc-color-request",
        "pc-color-results"
      ],
      "stateIds": [
        "default",
        "open",
        "sampling",
        "preview-edited",
        "cancelled",
        "confirmed"
      ],
      "parentElementId": "color-picker-dialog"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Open the picker for the foreground color.",
      "description": "The standalone picker shows the opening color, channel values and sampling tools.",
      "acceptance": "The current and new swatches initially agree."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Enter the hexadecimal color field.",
      "description": "The picker displays field focus while keeping its current and new swatches visible.",
      "acceptance": "The dialog stays bound to its original foreground color target."
    },
    {
      "id": "sampling",
      "label": "Sampling",
      "trigger": "Activate the canvas eyedropper from the picker.",
      "description": "The eyedropper appears over the canvas. A sampled color is shown alongside the original swatch.",
      "acceptance": "Sampling changes the preview without closing the picker."
    },
    {
      "id": "preview-edited",
      "label": "Preview edited",
      "trigger": "Change the picker’s new color.",
      "description": "The new swatch, RGB values and hex field update. The current swatch retains its opening color.",
      "acceptance": "The original target color remains available for cancellation."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Cancel after changing the new color.",
      "description": "The picker disappears. The foreground swatch retains the opening blue color.",
      "acceptance": "The eyedropper is disarmed and the pending color is discarded."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Accept the edited color.",
      "description": "The picker disappears and the foreground swatch has the accepted copper color.",
      "acceptance": "The accepted color is committed to the original target."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.color"
});
