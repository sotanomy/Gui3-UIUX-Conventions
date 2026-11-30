import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "surfer.item-context-menu",
  "app": "surfer",
  "title": "Item context menu and format submenu",
  "description": "Source-traced item context menu and format submenu with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Expose item formatting, translator, color, name, height and grouping commands through typed Surfer messages.",
  "pattern": "menu",
  "details": {
    "kind": "context-menu",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "See the source facts for the owning activation event; specimen state navigation is an authored review control.",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Source-specific positioning is listed below. The HTML frame allocation is an authored reference.",
    "collision": "Do not infer a universal collision policy from a visual sample; use the cited widget or host behavior.",
    "dismissal": "Use the source-declared lifetime route; Escape, pointer exit, outside click and cancel are not interchangeable.",
    "focus": "Preserve the source-specific focus owner and a visible keyboard route. Native focus behavior is not proven by a static HTML frame.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "No app-wide delay is inferred. A numeric delay is authoritative only where an exact source fact records it.",
    "owner": "surfer source component Item context menu and format submenu; the source symbols below own the represented state and result handling.",
    "sourceAnchors": [
      {
        "id": "sur-item-menu",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/menus.rs",
        "symbol": "State::item_context_menu",
        "startLine": 587,
        "endLine": 687,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/menus.rs#L587-687"
      },
      {
        "id": "sur-format-menu",
        "repository": "surfer-project/surfer",
        "revision": "77d9d36f984d72e240ad22f9d58d52e512da8b4c",
        "revisionKind": "commit",
        "path": "libsurfer/src/menus.rs",
        "symbol": "State::add_format_menu",
        "startLine": 945,
        "endLine": 987,
        "url": "https://gitlab.com/surfer-project/surfer/-/blob/77d9d36f984d72e240ad22f9d58d52e512da8b4c/libsurfer/src/menus.rs#L945-987"
      }
    ],
    "facts": [
      {
        "id": "surfer-item-context-menu-sur-item-menu-1",
        "claim": "Context menu resolves the clicked visible item and can target a current selection through MessageTarget.",
        "evidence": "source",
        "sourceIds": [
          "sur-item-menu"
        ]
      },
      {
        "id": "surfer-item-context-menu-sur-item-menu-2",
        "claim": "A supplied variable path inserts its format menu. Color and Background color have radio items from configured theme colors plus Default; variable items also have Name and Height submenus.",
        "evidence": "source",
        "sourceIds": [
          "sur-item-menu"
        ]
      },
      {
        "id": "surfer-item-context-menu-sur-item-menu-3",
        "claim": "Actions push typed Message values instead of mutating the final state directly in each menu entry.",
        "evidence": "source",
        "sourceIds": [
          "sur-item-menu"
        ]
      },
      {
        "id": "surfer-item-context-menu-sur-format-menu-1",
        "claim": "Format menu sets minimum width to 180 points, lists preferred translators, and adds a separated Not recommended submenu only when that list is nonempty.",
        "evidence": "source",
        "sourceIds": [
          "sur-format-menu"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "dismiss",
        "to": "closed",
        "effect": "Item context menu and format submenu: The surface is absent while a representative invocation target remains visible.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Item context menu and format submenu: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "submenu-open",
        "effect": "Item context menu and format submenu: Parent and child remain visually related; the child has its own focus and dismissal boundary.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "nested open",
        "to": "nested-open",
        "effect": "Item context menu and format submenu: The parent-child hierarchy and return target remain clear.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "color selected",
        "to": "color-selected",
        "effect": "Item context menu and format submenu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "multi select",
        "to": "multi-select",
        "effect": "Item context menu and format submenu: Selection identity is separate from focus and command scope.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "State::item_context_menu",
      "State::add_format_menu"
    ],
    "limitations": [
      "Exact popup hover delay, screen collision and dismissal belong to the selected egui toolkit version unless explicitly verified separately.",
      "Not every menu branch applies to groups, transactions or scalar variables.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "clicked-item-context",
      "name": "Clicked item context",
      "role": "menu",
      "description": "Clicked item context is a source-identified part of Item context menu and format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Item context menu and format submenu; the enclosing source-owned surface.",
      "interaction": "Use clicked item context through the owning item context menu and format submenu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-item-menu",
        "sur-format-menu"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "nested-open",
        "color-selected",
        "multi-select"
      ]
    },
    {
      "id": "format-submenu",
      "name": "Format submenu",
      "role": "menuitem",
      "description": "Format submenu is a source-identified part of Item context menu and format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Item context menu and format submenu; nested within its source-identified content or control region.",
      "interaction": "Use format submenu through the owning item context menu and format submenu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-item-menu",
        "sur-format-menu"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "nested-open",
        "color-selected",
        "multi-select"
      ],
      "parentElementId": "clicked-item-context"
    },
    {
      "id": "preferred-translators",
      "name": "Preferred translators",
      "role": "region",
      "description": "Preferred translators is a source-identified part of Item context menu and format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Item context menu and format submenu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-item-menu",
        "sur-format-menu"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "nested-open",
        "color-selected",
        "multi-select"
      ],
      "parentElementId": "clicked-item-context"
    },
    {
      "id": "not-recommended-nested-submenu",
      "name": "Not recommended nested submenu",
      "role": "menuitem",
      "description": "Not recommended nested submenu is a source-identified part of Item context menu and format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Item context menu and format submenu; nested within its source-identified content or control region.",
      "interaction": "Use not recommended nested submenu through the owning item context menu and format submenu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-item-menu",
        "sur-format-menu"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "nested-open",
        "color-selected",
        "multi-select"
      ],
      "parentElementId": "clicked-item-context"
    },
    {
      "id": "color-background-radio-submenus",
      "name": "Color/background radio submenus",
      "role": "menuitem",
      "description": "Color/background radio submenus is a source-identified part of Item context menu and format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Item context menu and format submenu; nested within its source-identified content or control region.",
      "interaction": "Use color/background radio submenus through the owning item context menu and format submenu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-item-menu",
        "sur-format-menu"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "nested-open",
        "color-selected",
        "multi-select"
      ],
      "parentElementId": "clicked-item-context"
    },
    {
      "id": "name-height-submenus",
      "name": "Name/height submenus",
      "role": "menuitem",
      "description": "Name/height submenus is a source-identified part of Item context menu and format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Item context menu and format submenu; nested within its source-identified content or control region.",
      "interaction": "Use name/height submenus through the owning item context menu and format submenu source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "sur-item-menu",
        "sur-format-menu"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "nested-open",
        "color-selected",
        "multi-select"
      ],
      "parentElementId": "clicked-item-context"
    },
    {
      "id": "typed-message-dispatch",
      "name": "Typed message dispatch",
      "role": "region",
      "description": "Typed message dispatch is a source-identified part of Item context menu and format submenu. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Item context menu and format submenu; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "sur-item-menu",
        "sur-format-menu"
      ],
      "stateIds": [
        "default",
        "closed",
        "open",
        "submenu-open",
        "nested-open",
        "color-selected",
        "multi-select"
      ],
      "parentElementId": "clicked-item-context"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Review the source-derived resting presentation.",
      "description": "Item context menu and format submenu: The named surface and its nested parts are visible; geometry remains an authored HTML recommendation.",
      "acceptance": "The named surface and its nested parts are visible; geometry remains an authored HTML recommendation."
    },
    {
      "id": "closed",
      "label": "Surface closed",
      "trigger": "Dismiss the transient surface through its supported source route.",
      "description": "Item context menu and format submenu: The surface is absent while a representative invocation target remains visible.",
      "acceptance": "The surface is absent while a representative invocation target remains visible."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Invoke the anchor or owning command.",
      "description": "Item context menu and format submenu: The surface is visible with the correct owner and content hierarchy.",
      "acceptance": "The surface is visible with the correct owner and content hierarchy."
    },
    {
      "id": "submenu-open",
      "label": "Child surface open",
      "trigger": "Open the submenu or child window through its invoker.",
      "description": "Item context menu and format submenu: Parent and child remain visually related; the child has its own focus and dismissal boundary.",
      "acceptance": "Parent and child remain visually related; the child has its own focus and dismissal boundary."
    },
    {
      "id": "nested-open",
      "label": "Nested child open",
      "trigger": "Open the next source-owned child surface.",
      "description": "Item context menu and format submenu: The parent-child hierarchy and return target remain clear.",
      "acceptance": "The parent-child hierarchy and return target remain clear."
    },
    {
      "id": "color-selected",
      "label": "Color selected",
      "trigger": "Review the color selected source branch.",
      "description": "Item context menu and format submenu: The represented branch is distinguishable from the default and remains tied to the recorded ownership contract.",
      "acceptance": "The represented branch is distinguishable from the default and remains tied to the recorded ownership contract."
    },
    {
      "id": "multi-select",
      "label": "Multiple items",
      "trigger": "Select more than one supported source item.",
      "description": "Item context menu and format submenu: Selection identity is separate from focus and command scope.",
      "acceptance": "Selection identity is separate from focus and command scope."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "surfer.waveform"
});
