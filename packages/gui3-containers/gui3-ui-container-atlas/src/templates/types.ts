import type { ComponentType, HTMLAttributes } from "react";
import type { ContainerNode } from "../catalog/types";
import type { RenderProps } from "../components/specimens/ContainerSpecimen";

export interface TemplateProps extends RenderProps {
  live: boolean;
  part: (id: string) => HTMLAttributes<HTMLElement>;
}

export interface AtlasTemplate {
  node: ContainerNode;
  Specimen: ComponentType<TemplateProps>;
}
