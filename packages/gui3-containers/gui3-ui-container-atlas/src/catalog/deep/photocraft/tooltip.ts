import { defineDetailedNode } from '../define-detailed-node';

// Edit this container independently; source facts remain pinned and distinct from specimen states.
export const node = defineDetailedNode({
  "id": "photocraft.tooltip",
  "app": "photocraft",
  "title": "Control tooltip policy",
  "description": "Source-traced control tooltip policy with nested anatomy, lifecycle decisions and exact source references.",
  "purpose": "Explain a control only when both tooltip preferences permit the source-defined delay and display policy.",
  "pattern": "panel",
  "details": {
    "kind": "hover",
    "sourceStatus": "source-traced",
    "reviewedAt": "2026-11-19",
    "activation": "Pointer rests on enabled tooltip target",
    "anchor": "The invocation target is owned by the application surface identified in the source facts.",
    "positioning": "Control-owned tooltip. Exact offset and animation for every native control are not established by the inspected policy files.",
    "collision": "Control-owned tooltip. Exact offset and animation for every native control are not established by the inspected policy files.",
    "dismissal": "Use the source-specific result contract: the source tracks owner identity and result routing.",
    "focus": "PhotoCraft parameter-dialog policy is source-specific. Source notes distinguish fields-only traversal from a browser modal focus trap. Exact per-widget keyboard behavior is not inferred from layout.",
    "restoration": "Return focus only through the source-defined restoration path; a source without an explicit policy is not evidence of a full focus trap.",
    "pointerTravel": "Source-specific hover and submenu travel behavior is documented in the fact list; no universal pointer tolerance is asserted.",
    "layering": "The owning host or child-window relationship is recorded in Source trace; HTML z-index is a specimen implementation detail.",
    "scroll": "Constrain this authored specimen locally. Source-defined scrolling and dismissal effects are listed in the source facts.",
    "timing": "The pinned source policy records 350 ms tooltip delay.",
    "owner": "PhotoCraft app-owned dialog identity/draft routing through the pinned shared craft-libs DialogHost. This source confirms policy and delay, not exact tooltip offset, animation or keyboard semantics for every control.",
    "sourceAnchors": [
      {
        "id": "pc-tooltip-delay",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/theme.rs",
        "symbol": "TOOLTIP_DELAY",
        "startLine": 1232,
        "endLine": 1234,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/theme.rs#L1232-L1234"
      },
      {
        "id": "pc-tooltip-enable",
        "repository": "storytold/photocraft",
        "revision": "9d9b465e0892208f1cf4293c1ee8cdb97667901e",
        "revisionKind": "commit",
        "path": "crates/ui-egui/src/prefs/prefs_ui/appearance.rs",
        "symbol": "sync_tooltips",
        "startLine": 128,
        "endLine": 137,
        "url": "https://github.com/storytold/photocraft/blob/9d9b465e0892208f1cf4293c1ee8cdb97667901e/crates/ui-egui/src/prefs/prefs_ui/appearance.rs#L128-L137"
      }
    ],
    "facts": [
      {
        "id": "photocraft-tooltip-1",
        "claim": "TOOLTIP_DELAY is exactly 0.35 seconds in the pinned source.",
        "evidence": "source",
        "sourceIds": [
          "pc-tooltip-delay"
        ]
      },
      {
        "id": "photocraft-tooltip-2",
        "claim": "Both interface.show_tooltips and tools.show_tooltips must be true. Either false sets global tooltip delay to infinity.",
        "evidence": "source",
        "sourceIds": [
          "pc-tooltip-enable"
        ]
      },
      {
        "id": "photocraft-tooltip-3",
        "claim": "The policy is resynchronized every frame because a theme change may rebuild style.",
        "evidence": "source",
        "sourceIds": [
          "pc-tooltip-enable"
        ]
      }
    ],
    "transitions": [
      {
        "from": "default",
        "event": "pointerenter",
        "to": "hover-delay",
        "effect": "Control tooltip policy: The invocation target remains stable while the source-specific delay is represented.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "primary action",
        "to": "open",
        "effect": "Control tooltip policy: The surface is visible with the correct owner and content hierarchy.",
        "sourceIds": [],
        "evidence": "specimen"
      },
      {
        "from": "default",
        "event": "availability changed",
        "to": "disabled",
        "effect": "Control tooltip policy: Unavailable styling is distinct from hover and the action is not represented as runnable.",
        "sourceIds": [],
        "evidence": "specimen"
      }
    ],
    "callChain": [
      "TOOLTIP_DELAY",
      "sync_tooltips"
    ],
    "limitations": [
      "This source confirms policy and delay, not exact tooltip offset, animation or keyboard semantics for every control.",
      "Do not extrapolate the 350 ms delay to other applications.",
      "Transparent backdrop, field-only Tab policy, first-field focus, Escape and Alt-Cancel Reset are documented in docs/ui-dialogs.md; source implementation facts above are separately cited.",
      "No native app execution or pixel measurement was performed; dimensions and reconstructed specimens remain curated.",
      "The source facts describe the pinned application revision. HTML states and geometry are authored review specimens, not native screenshots or a claim that every native runtime path was executed."
    ]
  },
  "anatomy": [
    {
      "id": "owning-control",
      "name": "Owning control",
      "role": "button",
      "description": "Owning control is a source-identified part of Control tooltip policy. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Control tooltip policy; the enclosing source-owned surface.",
      "interaction": "Use owning control through the owning control tooltip policy source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tooltip-delay",
        "pc-tooltip-enable"
      ],
      "stateIds": [
        "default",
        "hover-delay",
        "open",
        "disabled"
      ],
      "parentElementId": "tooltip-text-surface"
    },
    {
      "id": "tooltip-text-surface",
      "name": "Tooltip text surface",
      "role": "tooltip",
      "description": "Tooltip text surface is a source-identified part of Control tooltip policy. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Control tooltip policy; nested within its source-identified content or control region.",
      "interaction": "Present this non-action content without executing a command.",
      "sourceIds": [
        "pc-tooltip-delay",
        "pc-tooltip-enable"
      ],
      "stateIds": [
        "default",
        "hover-delay",
        "open",
        "disabled"
      ]
    },
    {
      "id": "interface-show-tooltips-preference",
      "name": "Interface Show Tooltips preference",
      "role": "checkbox",
      "description": "Interface Show Tooltips preference is a source-identified part of Control tooltip policy. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Control tooltip policy; nested within its source-identified content or control region.",
      "interaction": "Use interface show tooltips preference through the owning control tooltip policy source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tooltip-delay",
        "pc-tooltip-enable"
      ],
      "stateIds": [
        "default",
        "hover-delay",
        "open",
        "disabled"
      ],
      "parentElementId": "tooltip-text-surface"
    },
    {
      "id": "tools-show-tooltips-preference",
      "name": "Tools Show Tooltips preference",
      "role": "checkbox",
      "description": "Tools Show Tooltips preference is a source-identified part of Control tooltip policy. Its owner and lifetime follow the interaction contract below.",
      "placement": "Inside Control tooltip policy; nested within its source-identified content or control region.",
      "interaction": "Use tools show tooltips preference through the owning control tooltip policy source route; keep selection, activation and dismissal distinct.",
      "sourceIds": [
        "pc-tooltip-delay",
        "pc-tooltip-enable"
      ],
      "stateIds": [
        "default",
        "hover-delay",
        "open",
        "disabled"
      ],
      "parentElementId": "tooltip-text-surface"
    }
  ],
  "states": [
    {
      "id": "default",
      "label": "Reference open",
      "trigger": "Inspect an enabled control with its tooltip visible.",
      "description": "The Brush tooltip appears alongside its owning control and shortcut.",
      "acceptance": "Both tooltip preferences are enabled."
    },
    {
      "id": "hover-delay",
      "label": "Open pending",
      "trigger": "Move onto the Brush control and pause before the configured delay.",
      "description": "The pointer is over the tool and the tooltip is still absent.",
      "acceptance": "The source’s 350 ms delay is distinguished from the visible tooltip."
    },
    {
      "id": "open",
      "label": "Surface open",
      "trigger": "Keep the pointer over the control until the delay expires.",
      "description": "The Brush tooltip appears near its owner.",
      "acceptance": "The pointer remains on the tool and both preferences permit tooltips."
    },
    {
      "id": "disabled",
      "label": "Action unavailable",
      "trigger": "Turn off Show Tooltips in the Tools preferences.",
      "description": "The control remains available, but the tooltip is absent even with the interface preference enabled.",
      "acceptance": "The disabled preference suppresses only the tooltip."
    }
  ],
  "tokens": [
    "specimen.surface.background",
    "specimen.surface.foreground",
    "specimen.focusBorder"
  ],
  "parentId": "photocraft.tools"
});
