import { ColorThemeSelector } from "../theme/ColorThemeSelector";
import type { ColorTheme, Density } from "../theme/appearance";
import { Icon } from "../components/Icon";

interface WorkbenchTitlebarProps {
  onGuide: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSearch: () => void;
  onToggleSidebar: () => void;
  inspectorAvailable: boolean;
  onToggleInspector: () => void;
  density: Density;
  onChooseDensity: (density: Density) => void;
  onChooseTheme: (theme: ColorTheme) => void;
}

export function WorkbenchTitlebar({
  onGuide,
  onPrevious,
  onNext,
  onSearch,
  onToggleSidebar,
  onToggleInspector,
  inspectorAvailable,
  density, onChooseDensity, onChooseTheme,
}: WorkbenchTitlebarProps) {
  return (
    <header className="titlebar">
      <button
        className="app-mark"
        title="About UI Container Atlas"
        aria-label="About UI Container Atlas"
        onClick={onGuide}
      >
        <Icon name="layers" />
      </button>
      <div className="titlebar-name">
        <strong>UI Container Atlas</strong>
        <span>WORKBENCH</span>
      </div>
      <div className="titlebar-navigation">
        <button
          className="icon-button"
          title="Previous container"
          aria-label="Previous container"
          onClick={onPrevious}
        >
          <Icon name="arrow-left" />
        </button>
        <button
          className="icon-button"
          title="Next container"
          aria-label="Next container"
          onClick={onNext}
        >
          <Icon name="arrow-right" />
        </button>
      </div>
      <button className="command-trigger" onClick={onSearch}>
        <Icon name="search" />
        <span>Search containers, elements, patterns…</span>
        <kbd>Ctrl K</kbd>
      </button>
      <div className="titlebar-right">
        <span className="local-label">
          <Icon name="circle-filled" />
          Reference collection
        </span>
        <button
          className="icon-button"
          aria-label="Toggle primary sidebar"
          title="Toggle primary sidebar (Ctrl+B)"
          onClick={onToggleSidebar}
        >
          <Icon name="layout-sidebar-left" />
        </button>
        <button
          className="icon-button"
          disabled={!inspectorAvailable}
          aria-label="Toggle element inspector"
          title="Toggle element inspector"
          onClick={onToggleInspector}
        >
          <Icon name="layout-sidebar-right" />
        </button>
        <ColorThemeSelector onChange={onChooseTheme} density={density} onDensity={onChooseDensity} />
      </div>
    </header>
  );
}
