import { isWorkspaceApp } from "../catalog/workspaces/applications";
import { DocumentedBehaviorPage } from "./container-reference/DocumentedBehaviorPage";
import { isAdobeApp } from "../catalog/adobe/applications";
import { InteractionContractPage } from "./container-reference/InteractionContractPage";
import { useState } from "react";
import { applications, containers } from "../catalog";
import { ContainerHeader } from "./container-reference/ContainerHeader";
import { ContainerPreview } from "./container-reference/ContainerPreview";
import { ContainerAnatomy } from "./container-reference/ContainerAnatomy";
import { ContainerSpecification } from "./container-reference/ContainerSpecification";
import { ContainerSources } from "./container-reference/ContainerSources";
import { RelatedContainers } from "./container-reference/RelatedContainers";
import type { ContainerPageProps } from "./container-reference/types";
export type { PageTab } from "./container-reference/types";

export function ContainerPage(p: ContainerPageProps) {
  const { node, tab } = p;
  const app = applications.find((a) => a.id === node.app)!;
  // Keep layout-map state above tab-specific views, as in the original page.
  const [wireframe, setWireframe] = useState(false);
  return (
    <article className="container-page" data-page-view={tab}>
      <ContainerHeader
        node={node}
        app={app}
        tab={tab}
        onTab={p.onTab}
        favorite={p.favorite}
        onFavorite={p.onFavorite}
      />
      <div className="page-body">
        {node.parentId && (
          <div className="deep-parent-path">
            <span>Contained by</span>
            <button onClick={() => p.onNavigate(node.parentId!)}>
              {containers.find((parent) => parent.id === node.parentId)
                ?.title || node.parentId}
            </button>
          </div>
        )}
        {(tab === "preview" || tab === "states") && (
          <ContainerPreview
            node={node}
            app={app}
            state={p.state}
            onState={p.onState}
            tab={tab}
            inspect={p.inspect}
            onInspect={p.onInspect}
            wireframe={wireframe}
            onToggleWireframe={() => setWireframe((x) => !x)}
          />
        )}
        {tab === "behavior" && node.details && (
          <InteractionContractPage
            node={node}
            state={p.state}
            onState={p.onState}
            onPreview={() => p.onTab("preview")}
          />
        )}
        {tab === "behavior" && !node.details && (isAdobeApp(node.app) || isWorkspaceApp(node.app)) && (
          <DocumentedBehaviorPage node={node} state={p.state} onState={p.onState} onPreview={() => p.onTab("preview")} />
        )}
        {tab === "anatomy" && (
          <ContainerAnatomy
            node={node}
            state={p.state}
            inspect={p.inspect}
            onInspect={p.onInspect}
          />
        )}
        {tab === "specification" && (
          <ContainerSpecification
            node={node}
            state={p.state}
            onState={p.onState}
            openState={() => p.onTab("states")}
            requestedReferenceId={p.requestedReferenceId}
            onCopy={p.onCopy}
            note={p.note}
            onNote={p.onNote}
            onAdd={p.onAdd}
          />
        )}
        {tab === "sources" && <ContainerSources node={node} />}
        <RelatedContainers node={node} onNavigate={p.onNavigate} />
      </div>
    </article>
  );
}
