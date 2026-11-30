import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "codeoss.dropdown-menu",
  "app": "codeoss",
  "title": "Toolbar dropdown / overflow menu",
  "description": "Source-traced toolbar dropdown / overflow menu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Open the same contextual action surface from a visible toolbar trigger through pointer or keyboard activation.",
  "pattern": "menu",
  "details": {
    "kind": "context-menu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Pointer activation or Enter/Space on dropdown trigger.",
    "anchor": "Element, pointer event or explicit coordinates supplied by the calling context.",
    "positioning": "Anchored to trigger; optional menuAsChild or menuAsPopover determines ownership/top-layer hosting.",
    "collision": "Anchored to trigger; optional menuAsChild or menuAsPopover determines ownership/top-layer hosting.",
    "dismissal": "Uses supplied context-menu provider onHide lifecycle.",
    "focus": "Keyboard trigger opens the same action surface; right click is intentionally not used as its primary trigger.",
    "restoration": "ContextMenuHandler and ContextView restore prior focus only under their documented cancellation/focus conditions.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "Browser ContextView → Menu → ActionBar; Electron native menus have a separate service path.",
    "scroll": "Menu content scrolls locally; submenu source explicitly cleans up or relayouts when its parent scroll state changes.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "BaseDropdown handles trigger; DropdownMenu delegates actual action rendering to contextMenuProvider.",
    "sourceAnchors": [
      {
        "id": "drop-61-91",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dropdown/dropdown.ts",
        "symbol": "BaseDropdown constructor",
        "startLine": 61,
        "endLine": 91,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dropdown/dropdown.ts#L61-L91"
      },
      {
        "id": "drop-217-244",
        "repository": "microsoft/vscode",
        "revision": "9b61e7d80599cef2f14c6f3b1c286a9f611686db",
        "revisionKind": "commit",
        "path": "src/vs/base/browser/ui/dropdown/dropdown.ts",
        "symbol": "DropdownMenu.show",
        "startLine": 217,
        "endLine": 244,
        "url": "https://github.com/microsoft/vscode/blob/9b61e7d80599cef2f14c6f3b1c286a9f611686db/src/vs/base/browser/ui/dropdown/dropdown.ts#L217-L244"
      }
    ],
    "facts": [
      {
        "id": "dropdown-trigger",
        "claim": "Trigger supports Enter/Space and avoids treating right click as primary activation.",
        "evidence": "source",
        "sourceIds": [
          "drop-61-91"
        ]
      },
      {
        "id": "dropdown-menu-delegate",
        "claim": "Dropdown delegates actions, context, keybindings, anchor alignment, shadow owner and optional popover hosting to ContextMenuProvider.",
        "evidence": "source",
        "sourceIds": [
          "drop-217-244"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Toolbar dropdown / overflow menu: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "pointerenter",
        "to": "hover",
        "effect": "Toolbar dropdown / overflow menu: Only hover emphasis or allowed contextual information changes; no command runs automatically.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "ArrowDown",
        "to": "keyboard-focus",
        "effect": "Toolbar dropdown / overflow menu: Visible focus and the corresponding accessible role identify the focused control.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Toolbar dropdown / overflow menu: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "outside press",
        "to": "dismissed",
        "effect": "Toolbar dropdown / overflow menu: The current transient surface is gone and the relevant return target is represented.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "TreeView.onContextMenu",
      "TreeMenus.getResourceContextActions",
      "ContextMenuService",
      "ContextMenuHandler",
      "ContextViewService",
      "ContextView",
      "Menu",
      "ActionBar"
    ],
    "limitations": [
      "Source behavior is pinned to this commit; target fork/version settings may differ.",
      "Exact dimensions in a curated atlas are not upstream defaults unless a source anchor states them.",
      "Base modal InputBox and validated QuickInput are separate primitives with different acceptance behavior.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "trigger-label-icon",
      "name": "Trigger label/icon",
      "role": "button",
      "description": "Trigger label/icon is a source-identified part of Toolbar dropdown / overflow menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar dropdown / overflow menu; the enclosing source-owned surface.",
      "interaction": "Use trigger label/icon through the owning toolbar dropdown / overflow menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "drop-61-91",
        "drop-217-244"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "keyboard-focus",
        "open",
        "dismissed"
      ]
    },
    {
      "id": "managed-hover-tooltip",
      "name": "Managed hover tooltip",
      "role": "region",
      "description": "Managed hover tooltip is a source-identified part of Toolbar dropdown / overflow menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar dropdown / overflow menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "drop-61-91",
        "drop-217-244"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "keyboard-focus",
        "open",
        "dismissed"
      ]
    },
    {
      "id": "menu-action-provider",
      "name": "Menu action provider",
      "role": "button",
      "description": "Menu action provider is a source-identified part of Toolbar dropdown / overflow menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar dropdown / overflow menu; nested within its source-identified content or control region.",
      "interaction": "Use menu action provider through the owning toolbar dropdown / overflow menu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "drop-61-91",
        "drop-217-244"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "keyboard-focus",
        "open",
        "dismissed"
      ]
    },
    {
      "id": "anchored-context-menu-host",
      "name": "Anchored context-menu host",
      "role": "region",
      "description": "Anchored context-menu host is a source-identified part of Toolbar dropdown / overflow menu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Toolbar dropdown / overflow menu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "drop-61-91",
        "drop-217-244"
      ],
      "stateIds": [
        "default",
        "closed",
        "hover",
        "keyboard-focus",
        "open",
        "dismissed"
      ]
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Toolbar dropdown / overflow menu: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Toolbar dropdown / overflow menu: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "hover",
      "label": "Pointer inside",
      "trigger": "Move the pointer onto the named row or into an interactive hover.",
      "description": "Toolbar dropdown / overflow menu: Only hover emphasis or allowed contextual information changes; no command runs automatically.",
      "acceptance": "Only hover emphasis or allowed contextual information changes; no command runs automatically."
    },
    {
      "id": "keyboard-focus",
      "label": "Keyboard focus",
      "trigger": "Enter the surface through its keyboard route.",
      "description": "Toolbar dropdown / overflow menu: Visible focus and the corresponding accessible role identify the focused control.",
      "acceptance": "Visible focus and the corresponding accessible role identify the focused control."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Toolbar dropdown / overflow menu: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "dismissed",
      "label": "Dismissed",
      "trigger": "Leave or dismiss through the supported source route.",
      "description": "Toolbar dropdown / overflow menu: The current transient surface is gone and the relevant return target is represented.",
      "acceptance": "The current transient surface is gone and the relevant return target is represented."
    }
  ],
  "tokens": [
    "--vscode-menu-background",
    "--vscode-menu-foreground",
    "--vscode-menu-selectionBackground",
    "--vscode-focusBorder"
  ],
  "parentId": "codeoss.editor-actions"
});
