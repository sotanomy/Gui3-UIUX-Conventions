import { TemplateSpecimen } from "../../templates/TemplateSpecimen";
import { workspaceRenderer } from "./workspaces";
import { AcrobatSpecimen } from "./adobe-acrobat";
import { IllustrationSpecimen } from "./adobe-illustration";
import { MotionSpecimen } from "./adobe-motion";
import { SpectrumSpecimen } from "./adobe-spectrum";
import { TransientSpecimen } from "./transient/TransientSpecimen";
import type { HTMLAttributes } from "react";
import type { ContainerNode, ElementSpec } from "../../catalog/types";
import { containers } from "../../catalog";
import { CodeWorkbenchSpecimen } from "./CodeWorkbenchSpecimen";
import { EngineeringSpecimen } from "./EngineeringSpecimen";
import { ConversationSpecimen } from "./ConversationSpecimen";
import "../../styles/specimens.css";
import "../../styles/conversation-specimen.css";

export interface SpecimenProps {
  node: ContainerNode;
  state: string;
  compact?: boolean;
  staticExport?: boolean;
  inspect?: boolean;
  onInspect?: (element: ElementSpec, pin?: boolean) => void;
}
export interface RenderProps {
  node: ContainerNode;
  state: string;
  compact?: boolean;
  staticExport?: boolean;
  bind: (
    index: number,
    contextNodeId?: string,
    contextElementIndex?: number,
  ) => HTMLAttributes<HTMLElement>;
}

export function ContainerSpecimen({
  node,
  state,
  compact = false,
  staticExport = false,
  inspect = true,
  onInspect,
}: SpecimenProps) {
  const bind = (
    index: number,
    contextNodeId?: string,
    contextElementIndex?: number,
  ): HTMLAttributes<HTMLElement> => {
    const owner = contextNodeId
      ? containers.find((item) => item.id === contextNodeId)
      : node;
    const found = owner?.elements[contextElementIndex ?? index];
    if (!found || !inspect || compact) return {};
    const element: ElementSpec = { ...found, ownerId: owner!.id };
    return {
      "data-inspect": element.id,
      "data-inspect-owner": owner!.id,
      tabIndex: 0,
      "aria-label": element.name,
      onPointerEnter: () => onInspect?.(element),
      onFocus: (event) => {
        if (event.target === event.currentTarget) onInspect?.(element);
      },
      onClick: (event) => {
        event.preventDefault();
        event.stopPropagation();
        onInspect?.(element, true);
      },
      onKeyDown: (event) => {
        if (event.key === "Enter" && event.target === event.currentTarget) {
          event.stopPropagation();
          event.preventDefault();
          onInspect?.(element, true);
        }
      },
    } as HTMLAttributes<HTMLElement>;
  };
  const isConversation = ["slack", "chatgpt", "claude-code"].includes(node.app);
  const isEngineering = ["surfer", "vaporview", "photocraft"].includes(
    node.app,
  );
  const ProductSpecimen =
    node.app === "atlas-templates"
      ? TemplateSpecimen
      : node.app === "spectrum"
        ? SpectrumSpecimen
        : node.app === "acrobat"
          ? AcrobatSpecimen
          : ["photoshop", "illustrator"].includes(node.app)
            ? IllustrationSpecimen
            : ["premiere", "after-effects"].includes(node.app)
              ? MotionSpecimen
              : workspaceRenderer(node.app, node.id);
  const Renderer =
    ProductSpecimen ??
    (node.details
      ? TransientSpecimen
      : isConversation
        ? ConversationSpecimen
        : isEngineering
          ? EngineeringSpecimen
          : CodeWorkbenchSpecimen);
  return (
    <div
      className={`specimen-frame ${compact ? "specimen-compact" : ""} state-${state} app-${node.app}`}
      data-container={node.id}
      data-state={state}
      data-pattern={node.pattern}
      inert={compact || undefined}
    >
      <div className="specimen-scale">
        <Renderer
          node={node}
          state={state}
          compact={compact}
          staticExport={staticExport}
          bind={bind}
        />
      </div>
    </div>
  );
}
