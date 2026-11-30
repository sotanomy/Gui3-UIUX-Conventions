import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.hover-submenu",
  "app": "photocraft",
  "title": "Hover submenu and menu aim",
  "description": "Source-traced hover submenu and menu aim with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Keep a cascading native-style command group reachable while protecting intentional pointer travel toward its child menu.",
  "pattern": "menu",
  "details": {
    "kind": "submenu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Open a parent menu",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "The source distinguishes screen-space press anchor from document-space target coordinates. The shared menu layer owns popup placement.",
    "collision": "The source distinguishes screen-space press anchor from document-space target coordinates. The shared menu layer owns popup placement.",
    "dismissal": "Use the source-specific result contract: the source tracks owner identity and result routing.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "Menu-aim protection is 300 ms in the shared menu source.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. The atlas fixture should distinguish tooltips, context menus and submenus; they have different ownership and dismissal.",
    "sourceAnchors": [
      {
        "id": "pc-submenu",
        "repository": "storytold/craft-libs",
        "revision": "18ffc07519b15f5ef39e752aa0f405261fec8ebb",
        "revisionKind": "commit",
        "path": "crates/ui-widgets/src/menu/popup.rs",
        "symbol": "Menu::context / submenu / opened_by / submenu_row_enabled",
        "startLine": 210,
        "endLine": 262,
        "url": "https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L210-L262"
      },
      {
        "id": "pc-menu-keys",
        "repository": "storytold/craft-libs",
        "revision": "18ffc07519b15f5ef39e752aa0f405261fec8ebb",
        "revisionKind": "commit",
        "path": "crates/ui-widgets/src/menu/popup.rs",
        "symbol": "Menu::update",
        "startLine": 300,
        "endLine": 355,
        "url": "https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/popup.rs#L300-L355"
      },
      {
        "id": "pc-menu-aim",
        "repository": "storytold/craft-libs",
        "revision": "18ffc07519b15f5ef39e752aa0f405261fec8ebb",
        "revisionKind": "commit",
        "path": "crates/ui-widgets/src/menu/item.rs",
        "symbol": "AIM_REST",
        "startLine": 33,
        "endLine": 36,
        "url": "https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/item.rs#L33-L36"
      },
      {
        "id": "pc-menu-item",
        "repository": "storytold/craft-libs",
        "revision": "18ffc07519b15f5ef39e752aa0f405261fec8ebb",
        "revisionKind": "commit",
        "path": "crates/ui-widgets/src/menu/item.rs",
        "symbol": "MenuItem::update",
        "startLine": 420,
        "endLine": 485,
        "url": "https://github.com/storytold/craft-libs/blob/18ffc07519b15f5ef39e752aa0f405261fec8ebb/crates/ui-widgets/src/menu/item.rs#L420-L485"
      }
    ],
    "facts": [
      {
        "id": "photocraft-hover-submenu-1",
        "claim": "A submenu is anchored to its opener row and closes with its parent; sibling submenu state is owned by the menu level.",
        "evidence": "source",
        "sourceIds": [
          "pc-submenu"
        ]
      },
      {
        "id": "photocraft-hover-submenu-2",
        "claim": "Submenu rows open on pointer takeover, activation or Forward navigation; Back in a submenu asks that level to close.",
        "evidence": "source",
        "sourceIds": [
          "pc-menu-item"
        ]
      },
      {
        "id": "photocraft-hover-submenu-3",
        "claim": "The 0.3 second AIM_REST is specifically protection for a row crossed while the pointer heads toward another open submenu. It is not a universal submenu-open delay.",
        "evidence": "source",
        "sourceIds": [
          "pc-menu-aim",
          "pc-menu-item"
        ]
      },
      {
        "id": "photocraft-hover-submenu-4",
        "claim": "Menu navigation supports active-row movement and mnemonic letters; a field-driven menu can route movement and Enter while retaining field focus.",
        "evidence": "source",
        "sourceIds": [
          "pc-menu-keys"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Hover submenu and menu aim: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "submenu-open",
        "effect": "Hover submenu and menu aim: Parent and child remain visually related; the child has its own focus and dismissal boundary.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "aim corridor",
        "to": "aim-corridor",
        "effect": "Hover submenu and menu aim: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "availability changed",
        "to": "disabled",
        "effect": "Hover submenu and menu aim: Unavailable styling is distinct from hover and the action is not represented as runnable.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "child dismissed",
        "to": "child-dismissed",
        "effect": "Hover submenu and menu aim: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "Menu::context / submenu / opened_by / submenu_row_enabled",
      "Menu::update",
      "AIM_REST",
      "MenuItem::update"
    ],
    "limitations": [
      "The atlas fixture should distinguish tooltips, context menus and submenus; they have different ownership and dismissal.",
      "Source does not establish a universal animation duration or radius.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "parent-command-menu",
      "name": "Parent command menu",
      "role": "menu",
      "description": "Parent command menu is a source-identified part of Hover submenu and menu aim. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu and menu aim; the enclosing source-owned surface.",
      "interaction": "Use parent command menu through the owning hover submenu and menu aim source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-submenu",
        "pc-menu-keys",
        "pc-menu-aim",
        "pc-menu-item"
      ],
      "stateIds": [
        "default",
        "open",
        "submenu-open",
        "aim-corridor",
        "disabled",
        "child-dismissed"
      ]
    },
    {
      "id": "submenu-opener-row",
      "name": "Submenu opener row",
      "role": "menuitem",
      "description": "Submenu opener row is a source-identified part of Hover submenu and menu aim. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu and menu aim; nested within its source-identified content or control region.",
      "interaction": "Use submenu opener row through the owning hover submenu and menu aim source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-submenu",
        "pc-menu-keys",
        "pc-menu-aim",
        "pc-menu-item"
      ],
      "stateIds": [
        "default",
        "open",
        "submenu-open",
        "aim-corridor",
        "disabled",
        "child-dismissed"
      ],
      "parentElementId": "parent-command-menu"
    },
    {
      "id": "disclosure-glyph",
      "name": "Disclosure glyph",
      "role": "image",
      "description": "Disclosure glyph is a source-identified part of Hover submenu and menu aim. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu and menu aim; nested within its source-identified content or control region.",
      "interaction": "Use disclosure glyph through the owning hover submenu and menu aim source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-submenu",
        "pc-menu-keys",
        "pc-menu-aim",
        "pc-menu-item"
      ],
      "stateIds": [
        "default",
        "open",
        "submenu-open",
        "aim-corridor",
        "disabled",
        "child-dismissed"
      ],
      "parentElementId": "parent-command-menu"
    },
    {
      "id": "child-menu-surface",
      "name": "Child menu surface",
      "role": "menu",
      "description": "Child menu surface is a source-identified part of Hover submenu and menu aim. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu and menu aim; nested within its source-identified content or control region.",
      "interaction": "Use child menu surface through the owning hover submenu and menu aim source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-submenu",
        "pc-menu-keys",
        "pc-menu-aim",
        "pc-menu-item"
      ],
      "stateIds": [
        "default",
        "open",
        "submenu-open",
        "aim-corridor",
        "disabled",
        "child-dismissed"
      ],
      "parentElementId": "parent-command-menu"
    },
    {
      "id": "child-command-row",
      "name": "Child command row",
      "role": "menuitem",
      "description": "Child command row is a source-identified part of Hover submenu and menu aim. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu and menu aim; nested within its source-identified content or control region.",
      "interaction": "Use child command row through the owning hover submenu and menu aim source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-submenu",
        "pc-menu-keys",
        "pc-menu-aim",
        "pc-menu-item"
      ],
      "stateIds": [
        "default",
        "open",
        "submenu-open",
        "aim-corridor",
        "disabled",
        "child-dismissed"
      ],
      "parentElementId": "parent-command-menu"
    },
    {
      "id": "shortcut-detail",
      "name": "Shortcut detail",
      "role": "text",
      "description": "Shortcut detail is a source-identified part of Hover submenu and menu aim. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Hover submenu and menu aim; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "pc-submenu",
        "pc-menu-keys",
        "pc-menu-aim",
        "pc-menu-item"
      ],
      "stateIds": [
        "default",
        "open",
        "submenu-open",
        "aim-corridor",
        "disabled",
        "child-dismissed"
      ],
      "parentElementId": "parent-command-menu"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Open the parent command menu.",
      "description": "The Layer Style row shows a disclosure glyph for nested commands.",
      "acceptance": "The child menu has not yet opened."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Give a row in the parent menu keyboard or pointer focus.",
      "description": "The parent highlights its current command while its submenu opener stays visible.",
      "acceptance": "Only the parent menu is present."
    },
    {
      "id": "submenu-open",
      "label": "Child surface open",
      "trigger": "Activate the Layer Style opener or move forward into it.",
      "description": "The child opens beside its owning row and presents layer-style commands.",
      "acceptance": "The child and parent remain visibly connected."
    },
    {
      "id": "aim-corridor",
      "label": "Aim corridor",
      "trigger": "Move diagonally toward the open child across a neighboring parent row.",
      "description": "The existing child stays open. The specimen overlays the pointer path for inspection.",
      "acceptance": "Crossing an intermediate row does not immediately switch the open submenu."
    },
    {
      "id": "disabled",
      "label": "Action unavailable",
      "trigger": "Review a submenu opener whose action is unavailable.",
      "description": "The muted Layer Style opener shows disabled semantics and has no child menu.",
      "acceptance": "No child can be entered from the disabled opener."
    },
    {
      "id": "child-dismissed",
      "label": "Child dismissed",
      "trigger": "Navigate back from the child menu.",
      "description": "The child closes and the parent’s opener regains the focus indicator.",
      "acceptance": "The parent menu remains available."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.canvas-context-menu"
});
