import { defineDetailedNode } from "../../deep/define-detailed-node";
import { sourceAnchor } from "./source-anchors";

// State labels and geometry describe the authored specimen. Facts identify the upstream behavior.
const node = defineDetailedNode({
  id: "spectrum.popover",
  app: "spectrum",
  title: "Anchored popover",
  description: "A trigger-relative surface can move to the opposite side when space runs short.",
  purpose: "Keep secondary controls next to their invocation point and make viewport collision visible in the spec.",
  pattern: "panel",
  related: ["spectrum.modal","spectrum.submenu"],
  tokens: ["--spc-ink", "--spc-line", "--spc-focus", "--spc-surface"],
  details: {
    kind: "popover", sourceStatus: "source-traced", reviewedAt: "2026-11-25",
    callChain: ["PopoverInner","usePopover","useOverlayPosition","calculatePositionInternal"],
    owner: "React Aria usePopover connects dismissal, position and modal isolation.",
    activation: "A trigger or caller opens the overlay; the placement hook uses that open state.",
    anchor: "The trigger rectangle is the default positioning target. A supplied point can become a zero-size rectangle.",
    positioning: "The positioning hook defaults to the bottom placement with 12 px container padding.",
    collision: "When flipping is enabled and the first side is short of space, the calculation switches only when the opposite side has more room.",
    dismissal: "The popover requests close on blur. Outside dismissal depends on non-modal and submenu flags.",
    focus: "A dialog-like popover can focus itself when a child has not already gained focus. Pointer-hover submenus receive special handling.",
    restoration: "Focus return can be configured by the consuming popover; preview geometry documents placement.",
    pointerTravel: "The trigger and popover have separate refs.",
    layering: "Modal popovers make outside content inert, while the non-modal path keeps the popover subtree available.",
    scroll: "Body scroll is prevented while a modal popover is open.",
    timing: "Position responds to available space. No timing constant is needed for this example.",
    limitations: ["These anchors trace the Adobe open-source web libraries. The example asset names, commands, spacing and artwork are original atlas fixtures. Desktop application internals are outside this source trace."],
    sourceAnchors: ["popover-anchor","popover-default","popover-flip","popover-mode","popover-focus","overlay-stack","overlay-dismiss"].map(sourceAnchor),
    facts: [
      {
        id: "position",
        claim: "The positioner receives separate trigger and overlay refs. A point, when present, provides a zero-sized anchor rectangle.",
        evidence: "source",
        sourceIds: ["popover-anchor"],
      },
      {
        id: "flip",
        claim: "With flipping enabled, overflow on the original side triggers a comparison. The opposite placement wins only when it offers more space.",
        evidence: "source",
        sourceIds: ["popover-default", "popover-flip"],
      },
      {
        id: "modality",
        claim: "An open modal popover prevents scroll and hides outside content with inert behavior. The non-modal branch keeps its subtree visible.",
        evidence: "source",
        sourceIds: ["popover-mode"],
      },
      {
        id: "focus",
        claim: "The component avoids stealing focus from a pointer-opened submenu trigger and from an already-focused descendant.",
        evidence: "source",
        sourceIds: ["popover-focus"],
      }
    ],
    transitions: [
      {
        from: "closed",
        event: "Open near top",
        to: "open",
        effect: "Place the popover below the trigger.",
        sourceIds: ["popover-anchor", "popover-default"],
        evidence: "source",
      },
      {
        from: "open",
        event: "Constrain space below",
        to: "flipped",
        effect: "Use the opposite side if it has more space.",
        sourceIds: ["popover-flip"],
        evidence: "source",
      },
      {
        from: "flipped",
        event: "Outside press in modal mode",
        to: "closed",
        effect: "Dismiss the topmost popover.",
        sourceIds: ["popover-anchor", "overlay-stack", "overlay-dismiss"],
        evidence: "source",
      }
    ],
  },
  states: [
    {
      id: "closed",
      label: "Closed",
      description: "The trigger is visible on the control row.",
      trigger: "Dismiss the popover.",
      acceptance: "The content surface is absent.",
    },
    {
      id: "open",
      label: "Opens below",
      description: "The panel sits beneath the anchor with an upward pointer.",
      trigger: "Open Options with room below.",
      acceptance: "The arrow points to the trigger.",
    },
    {
      id: "flipped",
      label: "Flips above",
      description: "The same panel appears on the opposite side of a lower anchor.",
      trigger: "Open Options near the lower edge.",
      acceptance: "The panel remains in view and the arrow moves to its bottom edge.",
    }
  ],
  anatomy: [
    {
      id: "anchor",
      name: "Options trigger",
      role: "button",
      description: "The named element provides the anchor rectangle.",
      placement: "In the asset’s control row.",
      interaction: "Request the options popover.",
      sourceIds: ["popover-anchor"],
      geometry: "Authored specimen: Compact trigger with a 24 px minimum height and an inline label.",
    },
    {
      id: "popup",
      name: "Options popover",
      role: "dialog",
      description: "The surface follows the resolved side of its anchor.",
      placement: "Above or below the Options trigger.",
      interaction: "Hold the authored view controls.",
      sourceIds: ["popover-anchor", "popover-default", "popover-flip", "popover-focus"],
      geometry: "Authored specimen: A 152 px-wide surface with a 9 px anchor gap.",
      stateIds: ["open", "flipped"],
    },
    {
      id: "arrow",
      name: "Anchor arrow",
      role: "presentation",
      description: "An arrow connects the surface visually to its trigger.",
      placement: "On the near edge of the popover.",
      interaction: "Rotate with the resolved placement.",
      sourceIds: ["popover-anchor", "popover-flip"],
      parentElementId: "popup",
      geometry: "Authored specimen: A 10 px rotated square meets the near edge of the panel.",
      stateIds: ["open", "flipped"],
    },
    {
      id: "content",
      name: "Popover content",
      role: "group",
      description: "Example content gives the positioned surface a meaningful size.",
      placement: "Inside the anchored surface.",
      interaction: "Review the arrangement of view controls.",
      sourceIds: ["popover-focus"],
      parentElementId: "popup",
      geometry: "Authored specimen: Two option rows share a 10 × 12 px content inset.",
      stateIds: ["open", "flipped"],
    }
  ],
});

export default { ...node, group: "Menus & overlays" };
