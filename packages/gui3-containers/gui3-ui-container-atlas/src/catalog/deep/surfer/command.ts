import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "surfer.command",
  "app": "surfer",
  "title": "Command prompt window",
  "description": "Source-traced command prompt window with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Enter, complete and dispatch a Surfer command in the source-owned suggestion window.",
  "pattern": "dialog",
  "details": {
    "kind": "input-dialog",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "See the source facts for the owning activation event; specimen state navigation is an authored review control.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Top-center anchored, titleless, resizable egui window. Source minimum width follows available window width with its recorded fallback.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "Use the source-declared lifetime route; Escape, pointer exit, outside click and cancel are not interchangeable.",
    "focus": "Single-line TextEdit locks focus; Up/Down traverse suggestions, Tab completes, Escape hides. Enter parse handling is source-specific.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Surfer command window and command-message dispatch; not VS Code Quick Input.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "CommandPrompt owns visible/input/suggestions/selection/history; show_command_prompt renders a titleless top-center egui Window.",
    "sourceAnchors": [
      {
        "id": "sur-command-window",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/command_prompt.rs",
        "symbol": "CommandPrompt / show_command_prompt",
        "startLine": 23,
        "endLine": 105,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/command_prompt.rs#L23-105"
      },
      {
        "id": "sur-command-completion",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/command_prompt.rs",
        "symbol": "show_command_prompt completion and commit",
        "startLine": 166,
        "endLine": 202,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/command_prompt.rs#L166-202"
      }
    ],
    "facts": [
      {
        "id": "surfer-command-sur-command-window-1",
        "claim": "Prompt owns visible, suggestions, selected index, pending text and previous command state.",
        "evidence": "source",
        "sourceIds": [
          "sur-command-window"
        ]
      },
      {
        "id": "surfer-command-sur-command-window-2",
        "claim": "Commands window anchors center-top with no title bar, is resizable and uses minimum width equal to 30 percent of known window width or 200 points fallback.",
        "evidence": "source",
        "sourceIds": [
          "sur-command-window"
        ]
      },
      {
        "id": "surfer-command-sur-command-window-3",
        "claim": "Single-line text edit locks focus; Escape hides, ArrowUp/ArrowDown choose previous/next suggestion.",
        "evidence": "source",
        "sourceIds": [
          "sur-command-window"
        ]
      },
      {
        "id": "surfer-command-sur-command-completion-1",
        "claim": "Tab expands/appends the chosen suggestion and reparses. Enter after the input loses focus parses the command; success hides/clears the prompt, records history and emits the command message.",
        "evidence": "source",
        "sourceIds": [
          "sur-command-completion"
        ]
      },
      {
        "id": "surfer-command-sur-command-completion-2",
        "claim": "Invalid/incomplete parsing retains expanded input and reparses; input requests focus again.",
        "evidence": "source",
        "sourceIds": [
          "sur-command-completion"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "input changed",
        "to": "query",
        "effect": "Recompute fuzzy suggestions and retain owned input.",
        "sourceIds": [
          "sur-command-window",
          "sur-command-completion"
        ],
        "evidence": "source"
      },
      {
        "from": "query",
        "event": "Tab",
        "to": "completion",
        "effect": "Expand/append the selected completion and reparse.",
        "sourceIds": [
          "sur-command-window",
          "sur-command-completion"
        ],
        "evidence": "source"
      },
      {
        "from": "query",
        "event": "validation error",
        "to": "input-error",
        "effect": "Retain expanded input and request focus again.",
        "sourceIds": [
          "sur-command-window",
          "sur-command-completion"
        ],
        "evidence": "source"
      },
      {
        "from": "query",
        "event": "Escape",
        "to": "closed",
        "effect": "Hide the source command window.",
        "sourceIds": [
          "sur-command-window",
          "sur-command-completion"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "CommandPrompt / show_command_prompt",
      "show_command_prompt completion and commit"
    ],
    "limitations": [
      "The source requests input focus; this is not proof of a generic browser dialog focus trap.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "top-center-titleless-window",
      "name": "Top-center titleless window",
      "role": "heading",
      "description": "Top-center titleless window is a source-identified part of Command prompt window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Command prompt window; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-command-window",
        "sur-command-completion"
      ],
      "stateIds": [
        "default",
        "open",
        "query",
        "keyboard-focus",
        "completion",
        "input-error",
        "closed"
      ]
    },
    {
      "id": "locked-focus-input",
      "name": "Locked-focus input",
      "role": "textbox",
      "description": "Locked-focus input is a source-identified part of Command prompt window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Command prompt window; nested within its source-identified content or control region.",
      "interaction": "Use locked-focus input through the owning command prompt window source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-command-window",
        "sur-command-completion"
      ],
      "stateIds": [
        "default",
        "open",
        "query",
        "keyboard-focus",
        "completion",
        "input-error",
        "closed"
      ]
    },
    {
      "id": "fuzzy-suggestions",
      "name": "Fuzzy suggestions",
      "role": "listbox",
      "description": "Fuzzy suggestions is a source-identified part of Command prompt window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Command prompt window; nested within its source-identified content or control region.",
      "interaction": "Use fuzzy suggestions through the owning command prompt window source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-command-window",
        "sur-command-completion"
      ],
      "stateIds": [
        "default",
        "open",
        "query",
        "keyboard-focus",
        "completion",
        "input-error",
        "closed"
      ]
    },
    {
      "id": "selected-suggestion",
      "name": "Selected suggestion",
      "role": "region",
      "description": "Selected suggestion is a source-identified part of Command prompt window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Command prompt window; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-command-window",
        "sur-command-completion"
      ],
      "stateIds": [
        "default",
        "open",
        "query",
        "keyboard-focus",
        "completion",
        "input-error",
        "closed"
      ]
    },
    {
      "id": "expanded-command-preview",
      "name": "Expanded command preview",
      "role": "region",
      "description": "Expanded command preview is a source-identified part of Command prompt window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Command prompt window; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-command-window",
        "sur-command-completion"
      ],
      "stateIds": [
        "default",
        "open",
        "query",
        "keyboard-focus",
        "completion",
        "input-error",
        "closed"
      ]
    },
    {
      "id": "history-state",
      "name": "History state",
      "role": "region",
      "description": "History state is a source-identified part of Command prompt window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Command prompt window; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-command-window",
        "sur-command-completion"
      ],
      "stateIds": [
        "default",
        "open",
        "query",
        "keyboard-focus",
        "completion",
        "input-error",
        "closed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Command prompt window: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Command prompt window: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "query",
      "label": "Query entered",
      "trigger": "Type into the owning prompt or filter input.",
      "description": "Command prompt window: Input identity is retained while suggestions or validation update.",
      "acceptance": "Input identity is retained while suggestions or validation update."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Command prompt window: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "completion",
      "label": "Completion inserted",
      "trigger": "Accept a source-supported prompt completion.",
      "description": "Command prompt window: The chosen completion updates input without pretending that the underlying command has run.",
      "acceptance": "The chosen completion updates input without pretending that the underlying command has run."
    },
    {
      "id": "input-error",
      "label": "Input rejected",
      "trigger": "Review a source-declared invalid-input branch.",
      "description": "Command prompt window: The error remains associated with the input; acceptance follows the source validation contract.",
      "acceptance": "The error remains associated with the input; acceptance follows the source validation contract."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Command prompt window: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ]
});
