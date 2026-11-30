import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "surfer.server-file-window",
  "app": "surfer",
  "title": "Server file selection window",
  "description": "Source-traced server file selection window with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Choose a remotely available waveform file while exposing failed-load availability and file metadata.",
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
        "id": "sur-server-file",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/server_file_window.rs",
        "symbol": "State::draw_surver_file_window",
        "startLine": 19,
        "endLine": 119,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/server_file_window.rs#L19-119"
      }
    ],
    "facts": [
      {
        "id": "surfer-server-file-window-sur-server-file-1",
        "claim": "Select wave file is a resizable egui Window containing a two-axis scroll area and selectable filenames.",
        "evidence": "source",
        "sourceIds": [
          "sur-server-file"
        ]
      },
      {
        "id": "surfer-server-file-window-sur-server-file-2",
        "claim": "Rows whose last_load_ok is false are disabled. Hover shows file metadata. Click selects; double-click selects and requests load.",
        "evidence": "source",
        "sourceIds": [
          "sur-server-file"
        ]
      },
      {
        "id": "surfer-server-file-window-sur-server-file-3",
        "claim": "Escape emits visibility false; Enter loads when a selection exists. Load-options controls appear when a server file had already been selected.",
        "evidence": "source",
        "sourceIds": [
          "sur-server-file"
        ]
      }
    ],
    "transitions": [
      {
        "from": "closed",
        "event": "show",
        "to": "open",
        "effect": "Render the resizable source window and filenames.",
        "sourceIds": [
          "sur-server-file"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "toggle",
        "to": "checked",
        "effect": "Retain selected filename independently from loading it.",
        "sourceIds": [
          "sur-server-file"
        ],
        "evidence": "source"
      },
      {
        "from": "open",
        "event": "Escape",
        "to": "closed",
        "effect": "Close the source window.",
        "sourceIds": [
          "sur-server-file"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "State::draw_surver_file_window"
    ],
    "limitations": [
      "This egui selection window is distinct from native rfd file picking and the VS Code WASM file-dialog bridge.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "resizable-title-bar",
      "name": "Resizable title bar",
      "role": "heading",
      "description": "Resizable title bar is a source-identified part of Server file selection window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Server file selection window; the enclosing source-owned surface.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-server-file"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "disabled",
        "hover",
        "closed"
      ]
    },
    {
      "id": "scrollable-filename-list",
      "name": "Scrollable filename list",
      "role": "listbox",
      "description": "Scrollable filename list is a source-identified part of Server file selection window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Server file selection window; nested within its source-identified content or control region.",
      "interaction": "Use scrollable filename list through the owning server file selection window source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-server-file"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "disabled",
        "hover",
        "closed"
      ]
    },
    {
      "id": "disabled-failed-load-rows",
      "name": "Disabled failed-load rows",
      "role": "region",
      "description": "Disabled failed-load rows is a source-identified part of Server file selection window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Server file selection window; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-server-file"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "disabled",
        "hover",
        "closed"
      ]
    },
    {
      "id": "file-metadata-hover",
      "name": "File metadata hover",
      "role": "text",
      "description": "File metadata hover is a source-identified part of Server file selection window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Server file selection window; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-server-file"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "disabled",
        "hover",
        "closed"
      ]
    },
    {
      "id": "load-options",
      "name": "Load options",
      "role": "region",
      "description": "Load options is a source-identified part of Server file selection window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Server file selection window; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-server-file"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "disabled",
        "hover",
        "closed"
      ]
    },
    {
      "id": "load-action",
      "name": "Load action",
      "role": "button",
      "description": "Load action is a source-identified part of Server file selection window. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Server file selection window; nested within its source-identified content or control region.",
      "interaction": "Use load action through the owning server file selection window source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-server-file"
      ],
      "stateIds": [
        "default",
        "open",
        "checked",
        "disabled",
        "hover",
        "closed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Server file selection window: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Server file selection window: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "checked",
      "label": "Checked item",
      "trigger": "Activate a source-declared checkable menu item.",
      "description": "Server file selection window: A checkmark and checked semantics identify the value independently of focus.",
      "acceptance": "A checkmark and checked semantics identify the value independently of focus."
    },
    {
      "id": "disabled",
      "label": "Action unavailable",
      "trigger": "Review a source branch in which the action or row is unavailable.",
      "description": "Server file selection window: Unavailable styling is distinct from hover and the action is not represented as runnable.",
      "acceptance": "Unavailable styling is distinct from hover and the action is not represented as runnable."
    },
    {
      "id": "hover",
      "label": "Pointer inside",
      "trigger": "Move the pointer onto the named row or into an interactive hover.",
      "description": "Server file selection window: Only hover emphasis or allowed contextual information changes; no command runs automatically.",
      "acceptance": "Only hover emphasis or allowed contextual information changes; no command runs automatically."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Server file selection window: The surface is absent while a representative invocation target remains visible.",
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
