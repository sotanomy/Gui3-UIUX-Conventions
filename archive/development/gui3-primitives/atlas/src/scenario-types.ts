import type {ComponentType} from "react";

export const controlNames = [
  "Button", "IconButton", "CloseButton", "ToggleButton", "ButtonGroup", "Input", "Select", "Badge", "Kbd",
  "Skeleton", "CopyButton", "SegmentedButton", "DropdownButton", "SplitButton", "Combobox", "Tooltip", "HoverCard", "Popover"
] as const;

export type ControlName = typeof controlNames[number];
export type Group = "Commands" | "Selection" | "Fields" | "Feedback" | "Overlays" | "Workflows" | "Host surfaces";
export interface DemoProps {
  report: (message: string) => void;
}
export interface Scenario {
  id: string;
  title: string;
  group: Group;
  controls: ControlName[];
  tags: string[];
  task: string;
  expected: string;
  Demo: ComponentType<DemoProps>;
}
export interface AppReference {
  name: string;
  family: string;
  observation: string;
  transfer: string;
  url: string;
  scenarioId: string;
}
