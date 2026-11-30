import { defineDetailedNode } from "../../deep/define-detailed-node";
import { sourceAnchor } from "./source-anchors";

// State labels and geometry describe the authored specimen. Facts identify the upstream behavior.
const node = defineDetailedNode({
  id: "spectrum.tooltip",
  app: "spectrum",
  title: "Tooltip warm-up and focus",
  description: "A passive description opens after pointer dwell or directly on visible keyboard focus.",
  purpose: "Make adjacent tool discovery fast while reserving active commands for toolbar controls.",
  pattern: "notification",
  related: ["spectrum.action-bar","spectrum.popover"],
  tokens: ["--spc-ink", "--spc-line", "--spc-focus", "--spc-surface"],
  details: {
    kind: "hover", sourceStatus: "source-traced", reviewedAt: "2026-11-25",
    callChain: ["useTooltipTrigger","useTooltipTriggerState","warmupTooltip","showTooltip / hideTooltip"],
    owner: "The trigger hook observes pointer and focus. React Stately shares tooltip warm-up across triggers.",
    activation: "Hover with a pointer or move visible keyboard focus to an enabled trigger.",
    anchor: "Each open tooltip is associated with its own trigger using aria-describedby.",
    positioning: "The specimen places the description underneath its tool button.",
    collision: "The example centers the tooltip below either trigger and keeps it within the host.",
    dismissal: "Escape closes immediately. Blurring the trigger also requests immediate close.",
    focus: "Visible keyboard focus on the owning tool requests immediate opening.",
    restoration: "Focus remains on the trigger while the description appears.",
    pointerTravel: "A subsequent tooltip can open immediately after the system is warmed up.",
    layering: "Opening a tooltip clears competing tooltips through the shared state machinery.",
    scroll: "A short text-only label fits without scrolling.",
    timing: "Defaults in this revision are a 1,500 ms initial delay and a 500 ms close delay. Callers can override them.",
    limitations: ["These anchors trace the Adobe open-source web libraries. The example asset names, commands, spacing and artwork are original atlas fixtures. Desktop application internals are outside this source trace."],
    sourceAnchors: ["tooltip-default","tooltip-close","tooltip-warm","tooltip-open","tooltip-focus","tooltip-esc"].map(sourceAnchor),
    facts: [
      {
        id: "delays",
        claim: "The state hook defaults to 1,500 ms before a cold tooltip opens and 500 ms for delayed closure.",
        evidence: "source",
        sourceIds: ["tooltip-default", "tooltip-close"],
      },
      {
        id: "warm",
        claim: "An initial hover schedules opening. A new trigger encountered while warmed up can reveal its descriptor immediately.",
        evidence: "source",
        sourceIds: ["tooltip-warm"],
      },
      {
        id: "keyboard",
        claim: "Visible focus requests immediate opening and blur requests immediate closure. The trigger references its description only while open.",
        evidence: "source",
        sourceIds: ["tooltip-open", "tooltip-focus"],
      },
      {
        id: "escape",
        claim: "While the tooltip is open, Escape invokes immediate closure.",
        evidence: "source",
        sourceIds: ["tooltip-esc"],
      }
    ],
    transitions: [
      {
        from: "idle",
        event: "Hover first tool",
        to: "pending",
        effect: "Start the cold tooltip timer.",
        sourceIds: ["tooltip-warm", "tooltip-default"],
        evidence: "source",
      },
      {
        from: "pending",
        event: "Opening delay",
        to: "open",
        effect: "Reveal the first description.",
        sourceIds: ["tooltip-warm"],
        evidence: "source",
      },
      {
        from: "open",
        event: "Hover neighbor while warm",
        to: "warm",
        effect: "Immediately show the second description.",
        sourceIds: ["tooltip-warm"],
        evidence: "source",
      },
      {
        from: "idle",
        event: "Visible keyboard focus",
        to: "focus",
        effect: "Request immediate opening.",
        sourceIds: ["tooltip-open", "tooltip-focus"],
        evidence: "source",
      },
      {
        from: "focus",
        event: "Escape",
        to: "idle",
        effect: "Dismiss the open description.",
        sourceIds: ["tooltip-esc"],
        evidence: "source",
      }
    ],
  },
  states: [
    {
      id: "idle",
      label: "Resting",
      description: "The tools are ready and no tooltip is visible.",
      trigger: "Move away and let the cooldown complete.",
      acceptance: "Both tools are visible without a description overlay.",
    },
    {
      id: "pending",
      label: "Initial dwell",
      description: "A pointer rests over Select while the tooltip is pending.",
      trigger: "Hover the first control in a cold sequence.",
      acceptance: "The control is highlighted without tooltip text.",
    },
    {
      id: "open",
      label: "First tooltip",
      description: "Select now has a text description.",
      trigger: "Complete the opening delay.",
      acceptance: "The text points to the Select tool.",
    },
    {
      id: "warm",
      label: "Neighbor tooltip",
      description: "The descriptor moves to Hand when the warm pointer crosses tools.",
      trigger: "Move onto the adjacent control during warm-up retention.",
      acceptance: "Only the Hand description is shown.",
    },
    {
      id: "focus",
      label: "Keyboard focus",
      description: "A focus ring and description appear on Select.",
      trigger: "Tab onto Select with visible focus.",
      acceptance: "The button retains the focus ring.",
    }
  ],
  anatomy: [
    {
      id: "select-tool",
      name: "Select tool",
      role: "button",
      description: "The first toolbar button owns its description.",
      placement: "Left side of the example toolbar.",
      interaction: "Begin hover warm-up or request immediate opening on keyboard focus.",
      sourceIds: ["tooltip-open", "tooltip-focus", "tooltip-warm"],
      geometry: "Authored specimen: A 27 × 26 px icon button at the leading edge of the tool group.",
    },
    {
      id: "hand-tool",
      name: "Hand tool",
      role: "button",
      description: "A neighboring tool reuses the shared warm state.",
      placement: "Beside Select.",
      interaction: "Request a different tooltip while warmed up.",
      sourceIds: ["tooltip-warm"],
      geometry: "Authored specimen: A second 27 × 26 px tool after a 3 px group gap.",
    },
    {
      id: "description",
      name: "Tool description",
      role: "tooltip",
      description: "Passive text labels the current owner.",
      placement: "Below the active example tool.",
      interaction: "Connect to the trigger by aria-describedby.",
      sourceIds: ["tooltip-focus", "tooltip-esc"],
      geometry: "Authored specimen: One unwrapped text label below its owning tool with a 9 px gap.",
      stateIds: ["open", "warm", "focus"],
    }
  ],
});

export default { ...node, group: "Menus & overlays" };
