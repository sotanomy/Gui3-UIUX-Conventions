import {alternateTheme, themeLabels} from "../theme/appearance";
import { useColorTheme } from "../theme/color-theme";
import { Icon } from "../components/Icon";

interface CollectionActionsProps {
  onClose: () => void;
  onExport: () => void;
  onGuide: () => void;
  onTheme: () => void;
}

export function CollectionActions({
  onClose,
  onExport,
  onGuide,
  onTheme,
}: CollectionActionsProps) {
  const theme = useColorTheme();
  return (
    <>
      <div className="menu-backdrop" onClick={onClose} />
      <div className="collection-menu" role="menu">
        <strong>Collection actions</strong>
        <button role="menuitem" onClick={onExport}>
          <Icon name="export" />
          Export catalog JSON
        </button>
        <button role="menuitem" onClick={onGuide}>
          <Icon name="book" />
          Maintenance guide
        </button>
        <button role="menuitem" onClick={onTheme}>
          <Icon name="color-mode" />
          Use {themeLabels[alternateTheme(theme)]} color theme
        </button>
      </div>
    </>
  );
}
