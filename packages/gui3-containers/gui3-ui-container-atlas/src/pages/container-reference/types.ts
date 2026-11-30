import type { ContainerNode, ElementSpec } from "../../catalog/types";
export type PageTab =
  "preview" | "states" | "anatomy" | "behavior" | "specification" | "sources";
export interface ContainerPageProps {
  node: ContainerNode;
  state: string;
  onState: (id: string) => void;
  tab: PageTab;
  onTab: (tab: PageTab) => void;
  inspect: boolean;
  onInspect: (element: ElementSpec, pin?: boolean) => void;
  onCopy: () => void;
  onAdd: () => void;
  favorite: boolean;
  onFavorite: () => void;
  onNavigate: (id: string) => void;
  requestedReferenceId?: string;
  note: string;
  onNote: (note: string) => void;
}
