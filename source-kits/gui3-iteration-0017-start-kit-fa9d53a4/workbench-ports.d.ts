/** Planner fixture for separate title/status owners. The integrator adapts existing host services to these ports. */
export type FileId = string;
export type ActiveView = { kind: "editor"; fileId: FileId } | { kind: "layer"; layerId: number };
export type WorkbenchAction =
  | { type: "quick.open"; mode: "files" | "commands"; returnFocusTo: HTMLElement }
  | { type: "history.go"; direction: "back" | "forward" }
  | { type: "layout.toggle"; region: "explorer" | "panel" | "statusbar" }
  | { type: "problems.open" }
  | { type: "editor.goto"; fileId: FileId; line: number; column: number }
  | { type: "editor.language"; fileId: FileId; language: string }
  | { type: "layer.inspect"; layerId: number };
export interface WorkbenchSnapshot {
  readonly workspace: string;
  readonly view: ActiveView;
  readonly file?: { id: FileId; label: string; dirty: boolean; language: string; line: number; column: number };
  readonly layout: { explorer: boolean; panel: boolean; statusbar: boolean };
  readonly problems: { errors: number; warnings: number };
  readonly history: { canBack: boolean; canForward: boolean };
}
export interface WorkbenchPorts {
  getSnapshot(): WorkbenchSnapshot;
  subscribe(listener: () => void): () => void;
  execute(action: WorkbenchAction): void;
}
export interface StatusContribution {
  readonly id: string;
  readonly align: "left" | "right";
  readonly priority: number;
  readonly label: string;
  readonly accessibleName: string;
  readonly command?: WorkbenchAction;
}
