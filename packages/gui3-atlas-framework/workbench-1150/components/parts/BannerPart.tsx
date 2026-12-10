import React from 'react';
import { Codicon } from '../../tokens';
import { UicTag, VscIconButton } from '../primitives';

export interface BannerPartProps {
  visible: boolean;
  showUicIds?: boolean;
  onOpenCustomizeLayout: () => void;
  onOpenThemes: () => void;
  onDismiss: () => void;
}

/**
 * UIC-NTF-005: Top Dismissible Workbench BannerPart (#workbench.parts.banner)
 */
export const BannerPart: React.FC<BannerPartProps> = ({
  visible,
  showUicIds,
  onOpenCustomizeLayout,
  onOpenThemes,
  onDismiss,
}) => {
  if (!visible) return null;

  return (
    <div
      id="workbench.parts.banner"
      role="region"
      aria-label="Workbench Banner"
      style={{
        backgroundColor: 'var(--gui3-wb-banner-background)',
        color: 'var(--gui3-wb-banner-foreground)',
      }}
      className="part banner flex items-center justify-between px-3 h-[26px] text-[12px] shrink-0 select-none"
    >
      <div className="flex items-center gap-2 min-w-0 truncate">
        <Codicon name="remote" size={15} style={{ color: 'var(--gui3-wb-banner-iconForeground)' }} />
        <span className="truncate">
          <strong>vscode.dev Workbench UI Shell</strong> — Full Viewlets, Panels, Tabs, Breadcrumbs, SplitGrid &amp; Overlays active; inner <code className="monaco-monospace text-[11px]">div.editor-container &gt; div</code> intentionally left empty.
        </span>
        <button
          type="button"
          onClick={onOpenCustomizeLayout}
          className="underline font-medium hover:opacity-90 shrink-0"
        >
          Customize Layout
        </button>
        <span className="opacity-50">•</span>
        <button
          type="button"
          onClick={onOpenThemes}
          className="underline font-medium hover:opacity-90 shrink-0"
        >
          Color Theme
        </button>
        <UicTag id="UIC-NTF-005" show={showUicIds} />
      </div>
      <VscIconButton icon="close" title="Close Banner" size={14} onClick={onDismiss} />
    </div>
  );
};
