import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.unsaved-changes",
  "app": "photocraft",
  "title": "Unsaved changes prompt",
  "description": "Source-traced unsaved changes prompt with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Resolve pending close, revert or quit decisions across dirty documents without treating a cancelled or failed save as permission to discard.",
  "pattern": "dialog",
  "details": {
    "kind": "modal",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Close dirty document",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "collision": "Source-owned canvas/parent dialog and child-window relationship; the parameter-dialog backdrop is transparent rather than dim. HTML geometry is an authored specimen.",
    "dismissal": "Use the source-specific result contract: The action is parked while dirty documents are answered; Cancel drops it. Repeated quit does not discard answers already given. Apply to All is offered only for several remaining documents, never Revert; a failed/cancelled save removes automatic repeat and asks normally again.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No universal dialog opening delay is inferred.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. Do not model this as a two-button generic confirm.",
    "sourceAnchors": [
      {
        "id": "pc-discard-state",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/discard_ui.rs",
        "symbol": "Prompt / DISCARDING / intercept",
        "startLine": 18,
        "endLine": 104,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L18-L104"
      },
      {
        "id": "pc-discard-save",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/discard_ui.rs",
        "symbol": "save / saved_document",
        "startLine": 209,
        "endLine": 244,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L209-L244"
      },
      {
        "id": "pc-discard-answer",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/dialogs/discard_ui.rs",
        "symbol": "take",
        "startLine": 259,
        "endLine": 349,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/dialogs/discard_ui.rs#L259-L349"
      }
    ],
    "facts": [
      {
        "id": "photocraft-unsaved-changes-1",
        "claim": "Guarded actions are Close, Revert, Close Others, Close All and Exit. Pending state tracks DocId rather than tab index.",
        "evidence": "source",
        "sourceIds": [
          "pc-discard-state"
        ]
      },
      {
        "id": "photocraft-unsaved-changes-2",
        "claim": "The action is parked while dirty documents are answered; Cancel drops it. Repeated quit does not discard answers already given.",
        "evidence": "source",
        "sourceIds": [
          "pc-discard-state"
        ]
      },
      {
        "id": "photocraft-unsaved-changes-3",
        "claim": "Save may open a file picker, format options and a background write. The prompt waits for those and proceeds only when save criteria pass.",
        "evidence": "source",
        "sourceIds": [
          "pc-discard-save",
          "pc-discard-answer"
        ]
      },
      {
        "id": "photocraft-unsaved-changes-4",
        "claim": "Apply to All is offered only for several remaining documents, never Revert; a failed/cancelled save removes automatic repeat and asks normally again.",
        "evidence": "source",
        "sourceIds": [
          "pc-discard-answer"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "Save",
        "to": "saving",
        "effect": "Park the discard action while path/options/background write completes.",
        "sourceIds": [
          "pc-discard-state",
          "pc-discard-save",
          "pc-discard-answer"
        ],
        "evidence": "source"
      },
      {
        "from": "saving",
        "event": "save failed",
        "to": "save-failed",
        "effect": "Do not close; clear automatic repeating answers and ask normally again.",
        "sourceIds": [
          "pc-discard-state",
          "pc-discard-save",
          "pc-discard-answer"
        ],
        "evidence": "source"
      },
      {
        "from": "default",
        "event": "Escape",
        "to": "cancelled",
        "effect": "Drop the parked destructive action; retain the document.",
        "sourceIds": [
          "pc-discard-state",
          "pc-discard-save",
          "pc-discard-answer"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "Prompt / DISCARDING / intercept",
      "save / saved_document",
      "take"
    ],
    "limitations": [
      "Do not model this as a two-button generic confirm.",
      "Revert has distinct wording/actions from Close and Quit.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "document-identity-message",
      "name": "Document identity/message",
      "role": "text",
      "description": "Document identity/message is a source-identified part of Unsaved changes prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Unsaved changes prompt; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "pc-discard-state",
        "pc-discard-save",
        "pc-discard-answer"
      ],
      "stateIds": [
        "default",
        "pending",
        "multiple-documents",
        "saving",
        "save-failed",
        "cancelled"
      ]
    },
    {
      "id": "save-action",
      "name": "Save action",
      "role": "button",
      "description": "Save action is a source-identified part of Unsaved changes prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Unsaved changes prompt; nested within its source-identified content or control region.",
      "interaction": "Use save action through the owning unsaved changes prompt source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-discard-state",
        "pc-discard-save",
        "pc-discard-answer"
      ],
      "stateIds": [
        "default",
        "pending",
        "multiple-documents",
        "saving",
        "save-failed",
        "cancelled"
      ]
    },
    {
      "id": "don-t-save-action",
      "name": "Don’t Save action",
      "role": "button",
      "description": "Don’t Save action is a source-identified part of Unsaved changes prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Unsaved changes prompt; nested within its source-identified content or control region.",
      "interaction": "Use don’t save action through the owning unsaved changes prompt source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-discard-state",
        "pc-discard-save",
        "pc-discard-answer"
      ],
      "stateIds": [
        "default",
        "pending",
        "multiple-documents",
        "saving",
        "save-failed",
        "cancelled"
      ]
    },
    {
      "id": "cancel-action",
      "name": "Cancel action",
      "role": "button",
      "description": "Cancel action is a source-identified part of Unsaved changes prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Unsaved changes prompt; nested within its source-identified content or control region.",
      "interaction": "Use cancel action through the owning unsaved changes prompt source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-discard-state",
        "pc-discard-save",
        "pc-discard-answer"
      ],
      "stateIds": [
        "default",
        "pending",
        "multiple-documents",
        "saving",
        "save-failed",
        "cancelled"
      ]
    },
    {
      "id": "apply-to-all-checkbox",
      "name": "Apply to All checkbox",
      "role": "checkbox",
      "description": "Apply to All checkbox is a source-identified part of Unsaved changes prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Unsaved changes prompt; nested within its source-identified content or control region.",
      "interaction": "Use apply to all checkbox through the owning unsaved changes prompt source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-discard-state",
        "pc-discard-save",
        "pc-discard-answer"
      ],
      "stateIds": [
        "default",
        "pending",
        "multiple-documents",
        "saving",
        "save-failed",
        "cancelled"
      ]
    },
    {
      "id": "save-failure-feedback",
      "name": "Save failure feedback",
      "role": "status",
      "description": "Save failure feedback is a source-identified part of Unsaved changes prompt. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Unsaved changes prompt; nested within its source-identified content or control region.",
      "interaction": "Use save failure feedback through the owning unsaved changes prompt source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-discard-state",
        "pc-discard-save",
        "pc-discard-answer"
      ],
      "stateIds": [
        "default",
        "pending",
        "multiple-documents",
        "saving",
        "save-failed",
        "cancelled"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Request Close on a modified document.",
      "description": "The prompt names the document and offers Save, Don’t Save and Cancel.",
      "acceptance": "The modified document stays open while the prompt is visible."
    },
    {
      "id": "pending",
      "label": "Pending",
      "trigger": "Wait for a save decision.",
      "description": "The pending close still belongs to the named document. The specimen highlights Save for keyboard review.",
      "acceptance": "The dirty marker remains until the decision resolves."
    },
    {
      "id": "multiple-documents",
      "label": "Multiple documents",
      "trigger": "Request Close All with two modified documents.",
      "description": "The first document is named and Apply to All is available for the remaining decisions.",
      "acceptance": "The option is offered only when several decisions remain and the action permits it."
    },
    {
      "id": "saving",
      "label": "Saving",
      "trigger": "Choose Save and start the write.",
      "description": "A progress indicator shows the named document is being saved. Closing waits for the write to finish.",
      "acceptance": "The document stays present during the background write."
    },
    {
      "id": "save-failed",
      "label": "Save failed",
      "trigger": "The save operation fails.",
      "description": "The prompt reappears with the dirty document intact and an actionable save decision.",
      "acceptance": "The failed write does not discard edits or automatically answer the next prompt."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Choose Cancel at the prompt.",
      "description": "The prompt closes and the document returns with its dirty marker.",
      "acceptance": "The pending close is abandoned. Editing can continue."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.canvas"
});
