import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "surfer.reload-dialog",
  "app": "surfer",
  "title": "File change confirmation window",
  "description": "Source-traced file change confirmation window with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Ask whether changed waveform data should reload and optionally remember that decision for the session.",
  "pattern": "dialog",
  "details": {
    "kind": "dialog-part",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "See the source facts for the owning activation event; specimen state navigation is an authored review control.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-specific positioning is listed below. The HTML frame allocation is an authored reference.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "Use the source window/action result branches; do not add outside-click modal cancellation by analogy.",
    "focus": "Honor the explicit per-action/request-focus branch recorded below. A global modal focus trap is not proven by this window code.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Native/browser egui window inside the Surfer application surface, not a CodeOSS browser modal.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "Surfer egui Window and message dispatch own this window; the cited application code does not establish a full modal scrim or global Tab focus trap.",
    "sourceAnchors": [
      {
        "id": "sur-reload-window",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/dialog.rs",
        "symbol": "draw_reload_waveform_dialog",
        "startLine": 70,
        "endLine": 122,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/dialog.rs#L70-122"
      },
      {
        "id": "sur-key-guard",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/view.rs",
        "symbol": "keyboard shortcut decoding guard",
        "startLine": 546,
        "endLine": 564,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/view.rs#L546-564"
      }
    ],
    "facts": [
      {
        "id": "surfer-reload-dialog-sur-reload-window-1",
        "claim": "File-change confirmation is implemented as egui::Window, auto-sized, noncollapsible, fixed-positioned using content_rect center.",
        "evidence": "source",
        "sourceIds": [
          "sur-reload-window"
        ]
      },
      {
        "id": "surfer-reload-dialog-sur-reload-window-2",
        "claim": "Content consists of a changed-file question, a remember-decision-for-session checkbox, Reload and Leave buttons.",
        "evidence": "source",
        "sourceIds": [
          "sur-reload-window"
        ]
      },
      {
        "id": "surfer-reload-dialog-sur-reload-window-3",
        "claim": "If neither action owns focus, code requests focus on Reload. Clicking either action emits CloseReloadWaveformDialog with boolean reload decision plus checkbox state; checkbox edits emit UpdateReloadWaveformDialog.",
        "evidence": "source",
        "sourceIds": [
          "sur-reload-window"
        ]
      },
      {
        "id": "surfer-reload-dialog-sur-key-guard-1",
        "claim": "Global shortcut decoding is skipped while certain dialog state is open and while egui wants keyboard input. This is distinct from proving a full modal focus trap.",
        "evidence": "source",
        "sourceIds": [
          "sur-key-guard"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "remember toggled",
        "to": "checkbox-checked",
        "effect": "Update the session-decision checkbox independently.",
        "sourceIds": [
          "sur-reload-window",
          "sur-key-guard"
        ],
        "evidence": "source"
      },
      {
        "from": "default",
        "event": "Leave",
        "to": "cancelled",
        "effect": "Emit the Leave decision; this is an alternate action, not inferred outside-click cancellation.",
        "sourceIds": [
          "sur-reload-window",
          "sur-key-guard"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "draw_reload_waveform_dialog",
      "keyboard shortcut decoding guard"
    ],
    "limitations": [
      "No backdrop or full Tab focus-trap is established in this function. Labeling it a true blocking modal requires additional toolkit/runtime evidence.",
      "Fixed position uses content center; exact window pivot/geometry must be checked at runtime.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "question-heading",
      "name": "Question heading",
      "role": "heading",
      "description": "Question heading is a source-identified part of File change confirmation window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside File change confirmation window; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-reload-window",
        "sur-key-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "cancelled",
        "closed"
      ]
    },
    {
      "id": "remember-decision-checkbox",
      "name": "Remember decision checkbox",
      "role": "checkbox",
      "description": "Remember decision checkbox is a source-identified part of File change confirmation window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside File change confirmation window; nested within its source-identified content or control region.",
      "interaction": "Use remember decision checkbox through the owning file change confirmation window source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-reload-window",
        "sur-key-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "cancelled",
        "closed"
      ]
    },
    {
      "id": "reload-action",
      "name": "Reload action",
      "role": "button",
      "description": "Reload action is a source-identified part of File change confirmation window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside File change confirmation window; nested within its source-identified content or control region.",
      "interaction": "Use reload action through the owning file change confirmation window source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-reload-window",
        "sur-key-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "cancelled",
        "closed"
      ]
    },
    {
      "id": "leave-action",
      "name": "Leave action",
      "role": "button",
      "description": "Leave action is a source-identified part of File change confirmation window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside File change confirmation window; nested within its source-identified content or control region.",
      "interaction": "Use leave action through the owning file change confirmation window source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-reload-window",
        "sur-key-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "cancelled",
        "closed"
      ]
    },
    {
      "id": "action-focus-ownership",
      "name": "Action focus ownership",
      "role": "button",
      "description": "Action focus ownership is a source-identified part of File change confirmation window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside File change confirmation window; nested within its source-identified content or control region.",
      "interaction": "Use action focus ownership through the owning file change confirmation window source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-reload-window",
        "sur-key-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "cancelled",
        "closed"
      ]
    },
    {
      "id": "close-update-message",
      "name": "Close/update message",
      "role": "region",
      "description": "Close/update message is a source-identified part of File change confirmation window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside File change confirmation window; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-reload-window",
        "sur-key-guard"
      ],
      "stateIds": [
        "default",
        "open",
        "keyboard-focus",
        "checkbox-checked",
        "cancelled",
        "closed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "File change confirmation window: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "File change confirmation window: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "File change confirmation window: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "checkbox-checked",
      "label": "Checkbox selected",
      "trigger": "Toggle the checkbox without invoking the dialog action.",
      "description": "File change confirmation window: The checked value is represented separately from dialog acceptance.",
      "acceptance": "The checked value is represented separately from dialog acceptance."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Choose the source-defined cancel/leave path.",
      "description": "File change confirmation window: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
      "acceptance": "The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "File change confirmation window: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "surfer.waveform"
});
