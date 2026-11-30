import { isWorkspaceApp } from "../../catalog/workspaces/applications";
import { hasImplementationSource } from "../../catalog/workspaces/evidence";
import { isAdobeApp } from "../../catalog/adobe/applications";
import { Icon } from "../../components/Icon";
import type { Application } from "../../catalog/types";
import type { ContainerPageProps } from "./types";
type Props = Pick<
  ContainerPageProps,
  "node" | "tab" | "onTab" | "favorite" | "onFavorite"
> & { app: Application };
export function ContainerHeader(p: Props) {
  const { node, tab, onTab, app } = p;
  return (
    <>
      <div className="page-breadcrumb">
        {node.app === "atlas-templates" && <><a href="#view=templates">Templates</a><Icon name="chevron-right"/></>}
        {isWorkspaceApp(node.app) && (
          <><a href="#collection=workspaces&tab=index">Workspace index</a><Icon name="chevron-right"/></>
        )}
        {isAdobeApp(node.app) && (
          <><a href="#collection=adobe">Adobe collection</a><Icon name="chevron-right" /></>
        )}
        <span>{app.name}</span>
        <Icon name="chevron-right" />
        <span>{node.group}</span>
        <Icon name="chevron-right" />
        <strong>{node.title}</strong>
      </div>
      <header className="page-header">
        <div className="page-eyebrow">
          <span className="app-label" style={{ color: app.color }}>
            <Icon name={app.icon} />
            {app.name}
          </span>
          <span className="divider-dot">/</span>
          <span>{node.group}</span>
        </div>
        <div className="page-title-line">
          <h1>{node.title}</h1>
          <button
            className={`icon-button save-page ${p.favorite ? "saved" : ""}`}
            onClick={p.onFavorite}
            title="Save container"
            aria-label={`${p.favorite ? "Unsave" : "Save"} container`}
          >
            <Icon name={p.favorite ? "star-full" : "star-empty"} />
          </button>
          <span className="page-id">{node.id}</span>
        </div>
        <p className="page-description">{node.description}</p>
        <div className="page-tags">
          {node.id.endsWith(".interaction") && <span>Reconstructed specimen</span>}
          <span>
            <Icon name="symbol-class" />
            {node.pattern === "activity"
              ? "Navigation container"
              : `${node.pattern.charAt(0).toUpperCase() + node.pattern.slice(1)} container`}
          </span>
          <span>
            <Icon name="layers" />
            {node.states.length} visual states
          </span>
          <span className="source-tag">
            <Icon name="link" />
            {node.details?.sourceStatus === "source-traced"
              ? "Source traced"
              : hasImplementationSource(node) ? "Implementation inspected"
              : node.app === "motiff" ? "Historical product guide"
              : isWorkspaceApp(node.app) ? "Product guide"
              : isAdobeApp(node.app) ? "Adobe product guide"
              : node.evidence === "documented"
                ? "Source-backed structure"
                : "Curated pattern"}
          </span>
        </div>
      </header>
      <nav className="page-tabs" aria-label="Container views">
        {(
          [
            ["preview", "Preview", "preview"],
            ["states", "States", "layers"],
            ["anatomy", "Anatomy", "symbol-structure"],
            ["behavior", "Behavior", "debug-step-over"],
            ["specification", "Design spec", "note"],
            ["sources", "Sources", "link"],
          ] as const
        )
          .filter(([id]) => id !== "behavior" || !!node.details || isAdobeApp(node.app) || isWorkspaceApp(node.app))
          .map(([id, label, icon]) => (
            <button
              key={id}
              className={tab === id ? "active" : ""}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => onTab(id)}
            >
              <Icon name={icon} />
              {id === "sources" && node.details ? "Source trace" : label}
              {id === "states" && <small>{node.states.length}</small>}
            </button>
          ))}
      </nav>
    </>
  );
}
