import type { UIState } from "../../catalog/types";

export const states: UIState[] = [
  {
    id: "collapsed",
    label: "Collapsed",
    description:
      "Both Source properties and Review notes are folded below the capture summary while the heading action stays reachable.",
    trigger: "Fold both disclosure headers in the capture inspector.",
    acceptance:
      "Both triggers report aria-expanded=\"false\", both controlled regions are hidden, and Copy capture ID remains accessible beside the first heading.",
    next: "notes-open",
  },
  {
    id: "notes-open",
    label: "Notes open",
    description:
      "Source properties remains folded while Review notes is expanded to show the capture's editable review note.",
    trigger: "Fold Source properties while keeping Review notes open.",
    acceptance:
      "Only Review notes reports aria-expanded=\"true\"; its note field is visible and editable in Try controls while Source properties stays hidden.",
    next: "expanded",
  },
  {
    id: "expanded",
    label: "Expanded",
    description:
      "Source properties and Review notes are both expanded for CAP-204 · Window focus, showing source timing metadata and the review note together.",
    trigger:
      "Open #container=atlas-templates.capture-properties&state=expanded or expand both sections.",
    acceptance:
      "Both chevrons point down, each aria-controls resolves to its visible region, and folding then reopening Review notes in Try controls preserves the edited note.",
    next: "collapsed",
  },
];
