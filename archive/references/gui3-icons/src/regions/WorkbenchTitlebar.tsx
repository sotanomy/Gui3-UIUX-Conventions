import { Icon } from "../components/Icon";
import { ColorThemeSelector } from "../theme/ColorThemeSelector";
import type { ColorTheme } from "../theme/color-theme";

export function WorkbenchTitlebar(props: {
  sidebarOverlay: boolean; inspectorOverlay: boolean; sidebarOpen: boolean; inspectorOpen: boolean; panelOpen: boolean;
  onGuide: () => void; onPrev: () => void; onNext: () => void; onSearch: () => void;
  onToggleSidebar: () => void; onTogglePanel: () => void; onToggleInspector: () => void; onTheme: (t: ColorTheme) => void;
}) {
  return (
    <header className="titlebar">
      <button type="button" className="app-mark" onClick={props.onGuide} aria-label="GUI3 Fixtures Lab" title="GUI3 Fixtures Lab"><Icon name="layers" /></button>
      <div className="titlebar-name"><strong>GUI3 App Icon Atlas</strong></div>
      <div className="titlebar-navigation">
        <button type="button" className="icon-button" onClick={props.onPrev} aria-label="Previous container" title="Previous container"><Icon name="arrow-left" /></button>
        <button type="button" className="icon-button" onClick={props.onNext} aria-label="Next container" title="Next container"><Icon name="arrow-right" /></button>
      </div>
      <button type="button" className="command-trigger" aria-label="Quick open icon" title="Quick open icon (Ctrl+K)" onClick={props.onSearch}>
        <Icon name="search" /><span>Quick open icon…</span><kbd>Ctrl K</kbd>
      </button>
      <div className="titlebar-right">
        <button type="button" className="icon-button" aria-controls="atlas-explorer" aria-expanded={props.sidebarOverlay ? undefined : props.sidebarOpen} popoverTarget={props.sidebarOverlay ? "atlas-explorer" : undefined} onClick={props.sidebarOverlay ? undefined : props.onToggleSidebar} aria-label="Toggle sidebar" title="Toggle sidebar"><Icon name="layout-sidebar-left" /></button>
        <button type="button" className="icon-button" aria-expanded={props.panelOpen} onClick={props.onTogglePanel} aria-label="Toggle bottom panel" title="Toggle bottom panel (Ctrl+J)"><Icon name="layout-panel" /></button>
        <button type="button" className="icon-button" aria-controls="atlas-inspector" aria-expanded={props.inspectorOverlay ? undefined : props.inspectorOpen} popoverTarget={props.inspectorOverlay ? "atlas-inspector" : undefined} onClick={props.inspectorOverlay ? undefined : props.onToggleInspector} aria-label="Toggle inspector" title="Toggle inspector"><Icon name="layout-sidebar-right" /></button>
        <ColorThemeSelector onChange={props.onTheme} />
      </div>
    </header>
  );
}
