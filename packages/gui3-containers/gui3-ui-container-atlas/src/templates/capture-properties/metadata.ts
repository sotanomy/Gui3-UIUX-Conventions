import type { ContainerNode } from "../../catalog/types";
import { states } from "./states";
import { parts } from "./parts";

export const node = {
  id: "atlas-templates.capture-properties",
  app: "atlas-templates",
  title: "Capture Properties",
  group: "Capture inspector",
  pattern: "panel",
  evidence: "curated",
  description:
    "An inspector panel for a selected capture with independently expandable source properties and review notes, an adjacent heading action and a retained local draft.",
  purpose:
    "Inspect capture source timing and edit a review note while folding either section in place without losing the draft or changing the sibling section.",
  states,
  elements: parts,
  sources: [
    {
      title: "WAI-ARIA APG · Disclosure pattern",
      url: "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/",
      note: "Defines button aria-expanded, aria-controls and Enter/Space toggle semantics for in-place disclosure.",
    },
    {
      title: "HTML Standard · The hidden attribute",
      url: "https://html.spec.whatwg.org/multipage/interaction.html#the-hidden-attribute",
      note: "Mounted hidden regions leave the tab sequence and accessibility tree while preserving local form values.",
    },
  ],
  contract: {
    placement: "Embedded inside the inspector pane for the active capture subject (CAP-204 · Window focus).",
    sizing: "Fill the available inspector inline size down to 320 CSS px while letting each expanded body size to its contents.",
    overflow: "Wrap long disclosure headings inside the flex header so adjacent heading actions stay inside a 320 CSS px allocation without horizontal overflow.",
    keyboard: "Enter and Space toggle the focused disclosure trigger and keep focus on that trigger; Tab skips hidden bodies and reaches sibling heading actions independently.",
    accessibility: "Place native buttons inside h3 headings with useId()-generated aria-controls targets, mirror collapsed chevrons via :dir(rtl), and associate Review note with its textarea.",
    implementation: "Initialize independent section state from the selected state ID and keep both section bodies mounted with hidden so live drafts survive collapse and reopen.",
  },
  tokens: [
    "sideBar.background",
    "editor.background",
    "list.hoverBackground",
    "focusBorder",
    "input.background",
  ],
  related: [
    "atlas-templates.signal-track-actions",
    "atlas-templates.track-settings",
    "atlas-templates.mixed-selection",
  ],
  code: "src/templates/capture-properties/Specimen.tsx",
} satisfies ContainerNode;
