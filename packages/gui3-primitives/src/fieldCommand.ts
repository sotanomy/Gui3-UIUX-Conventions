export interface ChangeCommand {
  readonly type: "change";
  readonly value: string;
  readonly entityId?: number;
}
export interface FieldCommandProps {
  readonly entityId?: number;
  readonly onCommand?: (command: ChangeCommand) => void;
}
export function changeCommand(value: string, entityId?: number): ChangeCommand {
  return entityId === undefined ? {type: "change", value} : {type: "change", value, entityId};
}
