export const trackStates = {
  closed: {committed: 20, draft: "20", expanded: false, invalid: false},
  open: {committed: 20, draft: "20", expanded: true, invalid: false},
  invalid: {committed: 20, draft: "0", expanded: true, invalid: true},
  committed: {committed: 40, draft: "40", expanded: false, invalid: false},
  cancelled: {committed: 40, draft: "40", expanded: false, invalid: false},
} as const;

export type TrackStateId = keyof typeof trackStates;
