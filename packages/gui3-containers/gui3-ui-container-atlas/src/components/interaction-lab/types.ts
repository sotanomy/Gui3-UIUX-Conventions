import type { ContainerNode } from "../../catalog/types";
export interface LabProps {
  node: ContainerNode;
  onEvent: (event: string) => void;
}
