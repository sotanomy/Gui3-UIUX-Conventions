export interface CommandChoice {
  readonly id: number;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface MenuCommand {
  readonly type: "menu";
  readonly itemId: number;
  readonly entityId?: number;
}

export interface SegmentCommand {
  readonly type: "select";
  readonly itemId: number;
  readonly entityId?: number;
}

export function itemCommand<T extends "menu" | "select">(type: T, itemId: number, entityId?: number) {
  return entityId === undefined ? {type, itemId} : {type, itemId, entityId};
}
