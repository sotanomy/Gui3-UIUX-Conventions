export type Pattern =
  | "activity"
  | "sidebar"
  | "toolbar"
  | "tabs"
  | "panel"
  | "status"
  | "menu"
  | "quickpick"
  | "editor"
  | "chat"
  | "composer"
  | "thread"
  | "tree"
  | "canvas"
  | "timeline"
  | "layers"
  | "dialog"
  | "notification"
  | "terminal"
  | "table";
export interface UIState {
  id: string;
  label: string;
  description: string;
  trigger?: string;
  acceptance?: string;
  next?: string;
}
export interface Source {
  title: string;
  url: string;
  note?: string;
}
export interface ElementSpec {
  parentElementId?: string;
  sourceIds?: string[];
  stateIds?: string[];
  ownerId?: string;
  id: string;
  name: string;
  role: string;
  description: string;
  placement: string;
  geometry: string;
  interaction: string;
  keyboard: string;
  accessibility: string;
  icon?: string;
  extension?: string;
  tokens?: string[];
}
export interface ContainerNode {
  parentId?: string;
  details?: InteractionDetails;
  id: string;
  app: string;
  title: string;
  group: string;
  pattern: Pattern;
  description: string;
  purpose: string;
  states: UIState[];
  elements: ElementSpec[];
  sources: Source[];
  evidence: "documented" | "curated";
  contract: {
    placement: string;
    sizing: string;
    overflow: string;
    keyboard: string;
    accessibility: string;
    implementation: string;
  };
  tokens: string[];
  related?: string[];
  code?: string;
}
export interface Application {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  description: string;
  source: string;
}

export type SurfaceKind =
  | "hover"
  | "context-menu"
  | "submenu"
  | "popover"
  | "modal"
  | "input-dialog"
  | "quickpick"
  | "menu-item"
  | "dialog-part"
  | "action-menu"
  | "action-bar";
export interface SourceAnchor {
  id: string;
  repository: string;
  revision: string;
  revisionKind: "commit" | "branch";
  path: string;
  symbol: string;
  startLine: number;
  endLine: number;
  url: string;
}
export interface SourceFact {
  id: string;
  claim: string;
  evidence: "source" | "documentation" | "inference" | "specimen";
  sourceIds: string[];
}
export interface StateTransition {
  from: string;
  event: string;
  to: string;
  effect: string;
  sourceIds: string[];
  evidence: "source" | "documentation" | "inference" | "specimen";
}
export interface InteractionDetails {
  kind: SurfaceKind;
  sourceStatus: "source-traced" | "documentation-only" | "curated";
  reviewedAt: string;
  owner: string;
  activation: string;
  anchor: string;
  positioning: string;
  collision: string;
  dismissal: string;
  focus: string;
  restoration: string;
  pointerTravel: string;
  layering: string;
  scroll: string;
  timing: string;
  sourceAnchors: SourceAnchor[];
  facts: SourceFact[];
  transitions: StateTransition[];
  callChain: string[];
  limitations: string[];
}
