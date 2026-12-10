import React from 'react';
import { LayoutDensity, PanelAlignment, PanelPosition, SidebarSide } from '../../types';

export interface MiddleSectionGridProps {
  layoutDensity: LayoutDensity;
  sidebarSide: SidebarSide;
  panelPosition: PanelPosition;
  panelAlignment: PanelAlignment;
  statusBarVisible: boolean;
  isHorizontalPanel: boolean;
  activityRailNode: React.ReactNode;
  primarySidebarNode: React.ReactNode;
  sidebarSashNode: React.ReactNode;
  auxBarNode: React.ReactNode;
  auxSashNode: React.ReactNode;
  panelNode: React.ReactNode;
  panelSashNode: React.ReactNode;
  editorNode: React.ReactNode;
}

/**
 * UXB-SHL-004..009 (`CodeOSS-UIUX-Cores.xml`) & VS Code `1.150.0` `floatingPanels.css`:
 * Arranges ActivityBar, Primary Side Bar, Secondary Side Bar, Editor Grid, and Panel
 * across Sidebar Left/Right, Panel Bottom/Top/Left/Right, Panel Alignment (center | justify | left | right),
 * and Layout Density ('default' floating cards with `--modern-ui-floating-card-outer-margin` vs 'compact' 0px joined seams).
 */
export const MiddleSectionGrid: React.FC<MiddleSectionGridProps> = ({
  layoutDensity,
  sidebarSide,
  panelPosition,
  panelAlignment,
  statusBarVisible,
  isHorizontalPanel,
  activityRailNode,
  primarySidebarNode,
  sidebarSashNode,
  auxBarNode,
  auxSashNode,
  panelNode,
  panelSashNode,
  editorNode,
}) => {
  const isFloating = layoutDensity === 'default';
  const gridPaddingStyle: React.CSSProperties = isFloating
    ? {
        paddingLeft: 'var(--modern-ui-floating-card-outer-margin, 4px)',
        paddingRight: 'var(--modern-ui-floating-card-outer-margin, 4px)',
        paddingBottom: statusBarVisible
          ? 'var(--modern-ui-floating-card-statusbar-margin, 4px)'
          : 'var(--modern-ui-floating-card-outer-margin, 4px)',
      }
    : {};

  const leftSidePane = sidebarSide === 'left' ? primarySidebarNode : auxBarNode;
  const leftSideSash = sidebarSide === 'left' ? sidebarSashNode : auxSashNode;
  const rightSidePane = sidebarSide === 'left' ? auxBarNode : primarySidebarNode;
  const rightSideSash = sidebarSide === 'left' ? auxSashNode : sidebarSashNode;

  if (!isHorizontalPanel) {
    return (
      <div
        style={gridPaddingStyle}
        className="monaco-grid-view flex-1 flex min-w-0 min-h-0 overflow-hidden"
      >
        {sidebarSide === 'left' && activityRailNode}
        {leftSidePane}
        {leftSideSash}
        {panelPosition === 'left' && (
          <>
            {panelNode}
            {panelSashNode}
          </>
        )}
        {editorNode}
        {panelPosition === 'right' && (
          <>
            {panelSashNode}
            {panelNode}
          </>
        )}
        {rightSideSash}
        {rightSidePane}
        {sidebarSide === 'right' && activityRailNode}
      </div>
    );
  }

  const spansLeft = panelAlignment === 'justify' || panelAlignment === 'left';
  const spansRight = panelAlignment === 'justify' || panelAlignment === 'right';

  const centerWithPanel = (content: React.ReactNode) => (
    <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
      {panelPosition === 'top' && (
        <>
          {panelNode}
          {panelSashNode}
        </>
      )}
      <div className="flex-1 flex min-w-0 min-h-0 overflow-hidden">{content}</div>
      {panelPosition === 'bottom' && (
        <>
          {panelSashNode}
          {panelNode}
        </>
      )}
    </div>
  );

  if (spansLeft && spansRight) {
    return (
      <div
        style={gridPaddingStyle}
        className="monaco-grid-view flex-1 flex min-w-0 min-h-0 overflow-hidden"
      >
        {sidebarSide === 'left' && activityRailNode}
        {centerWithPanel(
          <>
            {leftSidePane}
            {leftSideSash}
            {editorNode}
            {rightSideSash}
            {rightSidePane}
          </>
        )}
        {sidebarSide === 'right' && activityRailNode}
      </div>
    );
  }

  if (spansLeft && !spansRight) {
    return (
      <div
        style={gridPaddingStyle}
        className="monaco-grid-view flex-1 flex min-w-0 min-h-0 overflow-hidden"
      >
        {sidebarSide === 'left' && activityRailNode}
        {centerWithPanel(
          <>
            {leftSidePane}
            {leftSideSash}
            {editorNode}
          </>
        )}
        {rightSideSash}
        {rightSidePane}
        {sidebarSide === 'right' && activityRailNode}
      </div>
    );
  }

  if (!spansLeft && spansRight) {
    return (
      <div
        style={gridPaddingStyle}
        className="monaco-grid-view flex-1 flex min-w-0 min-h-0 overflow-hidden"
      >
        {sidebarSide === 'left' && activityRailNode}
        {leftSidePane}
        {leftSideSash}
        {centerWithPanel(
          <>
            {editorNode}
            {rightSideSash}
            {rightSidePane}
          </>
        )}
        {sidebarSide === 'right' && activityRailNode}
      </div>
    );
  }

  return (
    <div
      style={gridPaddingStyle}
      className="monaco-grid-view flex-1 flex min-w-0 min-h-0 overflow-hidden"
    >
      {sidebarSide === 'left' && activityRailNode}
      {leftSidePane}
      {leftSideSash}
      {centerWithPanel(editorNode)}
      {rightSideSash}
      {rightSidePane}
      {sidebarSide === 'right' && activityRailNode}
    </div>
  );
};
