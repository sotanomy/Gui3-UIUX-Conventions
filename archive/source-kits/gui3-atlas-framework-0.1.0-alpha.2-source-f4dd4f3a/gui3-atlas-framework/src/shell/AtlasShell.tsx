import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { NestedActivityBar, type NestedActivityState } from "@gui3/containers";
import { Button, Select } from "@gui3/primitives";
import { Icon } from "@gui3/ux-core/icons";
import { AtlasFrame } from "../AtlasFrame.js";
import {
  DEFAULT_ATLAS_THEME_OPTIONS,
  applyFindTargetToActivities,
  resolveInitialShellActivities,
  shouldDismissNarrowExplorerOnKey,
} from "./shell-state.js";
import type { AtlasShellCommand, AtlasShellProps } from "./types.js";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function AtlasShell(props: AtlasShellProps) {
  const {
    title = "Atlas Framework",
    workspaceLabel = "Convention workbench",
    findLabel = "Find state",
    closeExplorerLabel = "Close explorer",
    themeLabel = "Color theme",
    themeOptions = DEFAULT_ATLAS_THEME_OPTIONS,
    groups,
    primaryRail = "render",
    explorer,
    editor,
    inspector,
    density = "compact",
    chrome = "regular",
    tabs = "regular",
    layout = "beside-then-after",
  } = props;

  const [localTheme, setLocalTheme] = useState<string>(
    props.defaultTheme ?? "light",
  );
  const [localNarrowOpen, setLocalNarrowOpen] = useState<boolean>(
    props.defaultNarrowExplorerOpen ?? false,
  );
  const [localActivities, setLocalActivities] = useState<NestedActivityState>(
    () =>
      resolveInitialShellActivities(
        groups,
        props.activityState,
        props.defaultActivityState,
      ),
  );
  const [findFocusTick, setFindFocusTick] = useState<number>(0);

  const internalFindButtonRef = useRef<HTMLButtonElement>(null);
  const hostBodyRef = useRef<HTMLDivElement>(null);

  const resolvedFindRef = props.findTriggerRef ?? internalFindButtonRef;
  const resolvedTheme = props.theme ?? localTheme;
  const isNarrowOpen = props.narrowExplorerOpen ?? localNarrowOpen;
  const resolvedActivities = resolveInitialShellActivities(
    groups,
    props.activityState ?? localActivities,
    props.defaultActivityState,
  );
  const inspectorVisible =
    layout !== "inspector-hidden" &&
    (props.inspectorOpen ?? inspector != null) &&
    inspector != null;

  useIsomorphicLayoutEffect(() => {
    const rootEl = hostBodyRef.current?.closest(".gui3-root");
    if (!rootEl) {
      return;
    }
    if (chrome === "compact") {
      rootEl.setAttribute("data-gui3-chrome", "compact");
    } else {
      rootEl.removeAttribute("data-gui3-chrome");
    }
    if (tabs === "compact") {
      rootEl.setAttribute("data-gui3-tabs", "compact");
    } else {
      rootEl.removeAttribute("data-gui3-tabs");
    }
    rootEl.setAttribute("data-shell-layout", layout);
    rootEl.setAttribute("data-primary-rail", primaryRail);
  }, [chrome, tabs, layout, primaryRail]);

  useIsomorphicLayoutEffect(() => {
    if (findFocusTick === 0) {
      return;
    }
    props.onFindOpen?.();
  }, [findFocusTick]);

  function emit(command: AtlasShellCommand) {
    props.onCommand?.(command);
  }

  function setNarrowOpen(next: boolean) {
    if (props.narrowExplorerOpen === undefined) {
      setLocalNarrowOpen(next);
    }
    props.onNarrowExplorerOpenChange?.(next);
  }

  function commitActivities(next: NestedActivityState) {
    if (props.activityState === undefined) {
      setLocalActivities(next);
    }
    props.onActivityStateChange?.(next);
    emit({ type: "changeActivityState", state: next });
  }

  function handleOpenFind() {
    const updated = applyFindTargetToActivities(
      groups,
      resolvedActivities,
      props.findTarget,
    );
    commitActivities(updated);
    setNarrowOpen(true);
    emit({ type: "openFind" });
    if (typeof window !== "undefined") {
      setFindFocusTick((n) => n + 1);
    } else {
      props.onFindOpen?.();
    }
  }

  function dismissNarrowExplorer(reason: "escape" | "button" | "selection") {
    setNarrowOpen(false);
    emit({ type: "closeNarrowExplorer", reason });
    if (reason === "escape" || reason === "button") {
      resolvedFindRef.current?.focus({ preventScroll: true });
    }
  }

  function handleThemeSelect(nextTheme: string) {
    if (props.theme === undefined) {
      setLocalTheme(nextTheme);
    }
    props.onThemeChange?.(nextTheme);
    emit({ type: "changeTheme", theme: nextTheme });
  }

  function handleShellKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!isNarrowOpen) {
      return;
    }
    const targetNode = event.target as HTMLElement | null;
    if (!targetNode) {
      return;
    }
    const container = event.currentTarget;
    const sidebarEl = container.querySelector(".gui3-nested-sidebar");
    const primaryEl = container.querySelector(".gui3-nested-primary");
    const closeBarEl = container.querySelector(".g3af-shell-narrow-bar");
    const insideSidebar = Boolean(
      sidebarEl?.contains(targetNode) ||
        primaryEl?.contains(targetNode) ||
        closeBarEl?.contains(targetNode),
    );
    let insideDialogOrPopover = false;
    const dialogAncestor = targetNode.closest('[role="dialog"]');
    if (dialogAncestor) {
      insideDialogOrPopover = true;
    } else if (typeof targetNode.closest === "function") {
      try {
        insideDialogOrPopover = Boolean(targetNode.closest(":popover-open"));
      } catch {
        insideDialogOrPopover = false;
      }
    }
    if (
      shouldDismissNarrowExplorerOnKey({
        key: event.key,
        narrowExplorerOpen: isNarrowOpen,
        targetInsideSidebar: insideSidebar,
        targetInsideDialogOrPopover: insideDialogOrPopover,
        defaultPrevented: event.defaultPrevented,
      })
    ) {
      event.preventDefault();
      event.stopPropagation();
      dismissNarrowExplorer("escape");
    }
  }

  const defaultTitleBar = (
    <header className="g3af-shell-titlebar">
      <strong className="g3af-shell-brand">{title}</strong>
      {workspaceLabel !== "" && (
        <>
          <span className="g3af-shell-divider" aria-hidden="true">
            /
          </span>
          <span className="g3af-shell-workspace-name">{workspaceLabel}</span>
        </>
      )}
      <div className="g3af-shell-top-actions">
        {props.titleActions}
        <Button
          ref={resolvedFindRef}
          className="g3af-shell-find-btn"
          onCommand={handleOpenFind}
        >
          {props.findIcon ?? <Icon name="search" size="standard" />}
          <span>{findLabel}</span>
        </Button>
        <Select
          aria-label={themeLabel}
          title={themeLabel}
          className="g3af-shell-theme-select"
          value={resolvedTheme}
          onCommand={(cmd) => handleThemeSelect(cmd.value)}
        >
          {themeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>
    </header>
  );

  const defaultStatusBar = (
    <footer className="g3af-shell-statusbar">
      <span className="g3af-shell-status-summary">
        {props.statusIcon ?? <Icon name="list-tree" size="status" />}
        <span>{props.statusSummary ?? "Atlas workspace"}</span>
      </span>
      <span
        className="g3af-shell-status-notice"
        role="status"
        aria-live="polite"
      >
        {props.statusMessage ?? ""}
      </span>
    </footer>
  );

  const frameClasses = [
    "g3af-shell",
    isNarrowOpen ? "g3af-shell-narrow-open" : "",
    chrome === "compact" ? "g3af-shell-chrome-compact" : "",
    tabs === "compact" ? "g3af-shell-tabs-compact" : "",
    `g3af-shell-layout-${layout}`,
    props.className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <AtlasFrame
      className={frameClasses}
      bodyClassName="g3af-shell-body"
      theme={resolvedTheme}
      density={density}
      titlebar={props.titlebar ?? defaultTitleBar}
      activitybar={null}
      editor={
        <div
          ref={hostBodyRef}
          className="g3af-shell-host"
          data-primary-rail={primaryRail}
          data-shell-layout={layout}
          data-narrow-open={isNarrowOpen ? "true" : "false"}
          onKeyDown={handleShellKeyDown}
        >
          <div className="g3af-shell-narrow-bar" hidden={!isNarrowOpen}>
            <Button
              className="g3af-shell-close-explorer"
              onCommand={() => dismissNarrowExplorer("button")}
            >
              {props.closeExplorerIcon}
              <span>{closeExplorerLabel}</span>
            </Button>
          </div>
          <NestedActivityBar
            groups={groups}
            state={resolvedActivities}
            onStateChange={commitActivities}
            primaryRail={primaryRail}
            {...(props.style !== undefined ? { style: props.style } : {})}
            renderPanel={(group, view) => (
              <div className="g3af-shell-explorer-slot" data-slot="explorer">
                {typeof explorer === "function"
                  ? explorer({
                      group,
                      view,
                      narrowExplorerOpen: isNarrowOpen,
                      closeNarrowExplorer: () =>
                        dismissNarrowExplorer("selection"),
                    })
                  : explorer}
              </div>
            )}
            editor={
              <div
                className="g3af-shell-workspace"
                data-shell-layout={layout}
                data-inspector-open={inspectorVisible ? "true" : "false"}
              >
                <div className="g3af-shell-editor-slot" data-slot="editor">
                  {editor}
                </div>
                {inspectorVisible && (
                  <div
                    className="g3af-shell-inspector-slot"
                    data-slot="inspector"
                  >
                    {inspector}
                  </div>
                )}
              </div>
            }
          />
        </div>
      }
      statusbar={props.statusbar ?? defaultStatusBar}
    />
  );
}
