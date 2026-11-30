import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "vaporview.remote",
  "app": "vaporview",
  "title": "Remote viewer input sequence",
  "description": "Source-traced remote viewer input sequence with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Collect a server URL and optional masked bearer token through sequential VS Code host InputBoxes before opening a remote viewer.",
  "pattern": "dialog",
  "details": {
    "kind": "input-dialog",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Run the remote-viewer command. Empty/cancelled URL aborts; optional-token cancellation is passed through as undefined.",
    "anchor": "VS Code shared Quick Input host; not a centered modal inside the waveform webview.",
    "positioning": "Host-controlled Quick Input presentation; the extension does not position a custom dialog.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "URL cancellation aborts. The optional bearer token does not have a matching explicit abort branch; do not equate both Escape routes.",
    "focus": "The VS Code input host owns text focus and keyboard dismissal.",
    "restoration": "Inherited from VS Code Quick Input.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Extension command → showInputBox(URL) → showInputBox(password:true) → openRemoteViewer.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "Extension command awaits URL InputBox, then optional masked bearer-token InputBox, then calls openRemoteViewer.",
    "sourceAnchors": [
      {
        "id": "vv-remote-prompts",
        "repository": "Lramseyer/vaporview",
        "revision": "31cc4fd68713556aac64f80d18ff16d8fa79fd8c",
        "revisionKind": "commit",
        "path": "src/extension_core/commands.ts",
        "symbol": "vaporview.openRemoteViewer command",
        "startLine": 572,
        "endLine": 593,
        "url": "https://github.com/Lramseyer/vaporview/blob/31cc4fd68713556aac64f80d18ff16d8fa79fd8c/src/extension_core/commands.ts#L572-L593"
      }
    ],
    "facts": [
      {
        "id": "vaporview-remote-vv-remote-prompts-1",
        "claim": "Command arguments containing URL bypass prompting. Otherwise it awaits a VS Code InputBox for the Surfer server URL; empty/cancelled URL returns.",
        "evidence": "source",
        "sourceIds": [
          "vv-remote-prompts"
        ]
      },
      {
        "id": "vaporview-remote-vv-remote-prompts-2",
        "claim": "A second optional bearer-token InputBox uses password true, then the provider opens the remote viewer. The application does not implement a single webview connection modal here.",
        "evidence": "source",
        "sourceIds": [
          "vv-remote-prompts"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "URL accepted",
        "to": "password",
        "effect": "Ask the optional masked bearer-token InputBox.",
        "sourceIds": [
          "vv-remote-prompts"
        ],
        "evidence": "source"
      },
      {
        "from": "default",
        "event": "URL cancelled",
        "to": "cancelled",
        "effect": "Abort before opening the remote viewer.",
        "sourceIds": [
          "vv-remote-prompts"
        ],
        "evidence": "source"
      },
      {
        "from": "password",
        "event": "token returned",
        "to": "confirmed",
        "effect": "Pass the optional token to openRemoteViewer; token cancellation is not a separate explicit abort branch.",
        "sourceIds": [
          "vv-remote-prompts"
        ],
        "evidence": "source"
      }
    ],
    "callChain": [
      "vaporview.openRemoteViewer command"
    ],
    "limitations": [
      "No connection success/error rendering is established by this command function alone.",
      "The bearer token must remain masked in any reference specimen.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "server-url-prompt",
      "name": "Server URL prompt",
      "role": "textbox",
      "description": "Server URL prompt is a source-identified part of Remote viewer input sequence. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Remote viewer input sequence; the enclosing source-owned surface.",
      "interaction": "Use server url prompt through the owning remote viewer input sequence source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-remote-prompts"
      ],
      "stateIds": [
        "default",
        "cancelled",
        "password",
        "confirmed"
      ]
    },
    {
      "id": "url-cancellation-branch",
      "name": "URL cancellation branch",
      "role": "region",
      "description": "URL cancellation branch is a source-identified part of Remote viewer input sequence. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Remote viewer input sequence; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-remote-prompts"
      ],
      "stateIds": [
        "default",
        "cancelled",
        "password",
        "confirmed"
      ]
    },
    {
      "id": "optional-masked-bearer-token-prompt",
      "name": "Optional masked bearer-token prompt",
      "role": "textbox",
      "description": "Optional masked bearer-token prompt is a source-identified part of Remote viewer input sequence. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Remote viewer input sequence; nested within its source-identified content or control region.",
      "interaction": "Use optional masked bearer-token prompt through the owning remote viewer input sequence source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "vv-remote-prompts"
      ],
      "stateIds": [
        "default",
        "cancelled",
        "password",
        "confirmed"
      ]
    },
    {
      "id": "provider-open-request",
      "name": "Provider open request",
      "role": "region",
      "description": "Provider open request is a source-identified part of Remote viewer input sequence. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Remote viewer input sequence; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "vv-remote-prompts"
      ],
      "stateIds": [
        "default",
        "cancelled",
        "password",
        "confirmed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Remote viewer input sequence: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "cancelled",
      "label": "Cancelled or alternate decision",
      "trigger": "Choose the source-defined cancel/leave path.",
      "description": "Remote viewer input sequence: The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent.",
      "acceptance": "The resulting ownership and data-preservation behavior is described without assuming all cancellation routes are equivalent."
    },
    {
      "id": "password",
      "label": "Masked credential step",
      "trigger": "Advance to the source-declared password or optional-token prompt.",
      "description": "Remote viewer input sequence: The value is masked; cancellation behavior is described by the specific caller.",
      "acceptance": "The value is masked; cancellation behavior is described by the specific caller."
    },
    {
      "id": "confirmed",
      "label": "Action resolved",
      "trigger": "Invoke a supported primary action.",
      "description": "Remote viewer input sequence: The source-owned result is represented; the static specimen does not run application commands.",
      "acceptance": "The source-owned result is represented; the static specimen does not run application commands."
    }
  ],
  "tokens": [
    "--vscode-quickInput-background",
    "--vscode-inputValidation-errorBorder",
    "--vscode-focusBorder"
  ]
});
