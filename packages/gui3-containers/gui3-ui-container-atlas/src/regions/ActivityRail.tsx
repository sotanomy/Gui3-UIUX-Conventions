import { Icon } from "../components/Icon";
import type { TreeMode } from "./CatalogTree";

export type WorkbenchView = "catalog" | "brief" | "guide" | "adobe" | "workspaces" | "templates";

interface ActivityRailProps {
  view: WorkbenchView;
  treeMode: TreeMode;
  briefCount: number;
  menuOpen: boolean;
  onCatalog: (mode: TreeMode) => void;
  onWorkspaces: () => void;
  onAdobe: () => void;
  onTemplates: () => void;
  onBrief: () => void;
  onGuide: () => void;
  onCollectionActions: () => void;
}

const activities = [
  { id: "catalog", icon: "files", label: "Container explorer" },
  { id: "patterns", icon: "symbol-class", label: "Browse patterns" },
  { id: "brief", icon: "notebook", label: "Design brief" },
  { id: "saved", icon: "star-empty", label: "Saved containers" },
] as const;

export function ActivityRail({
  view,
  treeMode,
  briefCount,
  menuOpen,
  onCatalog,
  onAdobe,
  onTemplates,
  onWorkspaces,
  onBrief,
  onGuide,
  onCollectionActions,
}: ActivityRailProps) {
  return (
    <nav className="activity-rail" aria-label="Workbench activity">
      <div>
        <button title="Canvas & workspace atlas" aria-label="Open canvas and workspace atlas"
          className={view === "workspaces" ? "active" : ""} onClick={onWorkspaces}><Icon name="layout" /></button>
        <button title="Adobe interaction atlas" aria-label="Open Adobe interaction atlas"
          className={view === "adobe" ? "active" : ""} onClick={onAdobe}>
          <Icon name="library" />
        </button>
        <button title="Templates & downloads" aria-label="Open templates and downloads"
          className={view === "templates" ? "active" : ""} onClick={onTemplates}><Icon name="package" /></button>
        {activities.map((activity) => (
          <button
            key={activity.id}
            className={
              (activity.id === view && activity.id === "brief") ||
              (view === "catalog" &&
                ((activity.id === "catalog" && treeMode === "apps") ||
                  activity.id === treeMode))
                ? "active"
                : ""
            }
            aria-label={activity.label}
            title={activity.label}
            onClick={() =>
              activity.id === "brief"
                ? onBrief()
                : onCatalog(
                    activity.id === "patterns"
                      ? "patterns"
                      : activity.id === "saved"
                        ? "saved"
                        : "apps",
                  )
            }
          >
            <Icon name={activity.icon} />
            {activity.id === "brief" && briefCount > 0 ? (
              <span className="rail-badge">{briefCount}</span>
            ) : null}
          </button>
        ))}
      </div>
      <div>
        <button
          className={view === "guide" ? "active" : ""}
          title="Collection guide"
          aria-label="Collection guide"
          onClick={onGuide}
        >
          <Icon name="book" />
        </button>
        <button
          title="Collection actions"
          aria-label="Collection actions"
          aria-expanded={menuOpen}
          onClick={onCollectionActions}
        >
          <Icon name="settings-gear" />
        </button>
      </div>
    </nav>
  );
}
