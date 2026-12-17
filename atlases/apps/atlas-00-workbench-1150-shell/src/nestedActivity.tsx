import React, { useState } from 'react';
import { NestedActivityBar, type ActivityGroup, type NestedActivityState } from '@gui3/containers';
import type { CustomSidebarContainer } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/parts/Workbench';
import { WorkbenchTree } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/collections';
import {
  OpenEditorsPane,
  OutlineTreePane,
  TimelineListPane,
} from '../../../../packages/gui3-atlas-framework/workbench-1150/components/views/explorer';
import { ScmChangesPane, ScmGraphPane, ScmReposPane } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/views/scm';
import {
  DebugBreakpointsPane,
  DebugCallStackPane,
  DebugVariablesPane,
  DebugWatchPane,
} from '../../../../packages/gui3-atlas-framework/workbench-1150/components/views/debug';
import { TestingCoveragePane, TestingExplorerPane } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/views/testing';
import { ExtensionsListPane } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/views/extensions';
import { SearchViewlet } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/views/search';
import { Codicon } from '../../../../packages/gui3-atlas-framework/workbench-1150/tokens';
import type { CodiconName } from '../../../../packages/gui3-atlas-framework/workbench-1150/types';
import type { EditorTab, TreeNodeItem } from '../../../../packages/gui3-atlas-framework/workbench-1150/types';

/**
 * The IDE layout's nested view (`?layout=ide&view=nested`): the two-level Activity Bar of the shipped
 * `@gui3/containers` NestedActivityBar (N07). The workbench's own labeled Activity Bar is the primary rail
 * (`primaryRail="host"`), so the window keeps one vertical rail. A family with two or more views gets the
 * horizontal view strip at the top of its Side Bar; a family with one view (Search, Plugins) opens that view directly.
 */

const noop = () => {};
const glyph = (name: CodiconName) => <Codicon name={name} size={16} />;

interface Family {
  id: string;
  title: string;
  label: string;
  icon: CodiconName;
  badge?: number;
  views: { id: string; label: string; icon: CodiconName; shortcut?: string }[];
}

const FAMILIES: Family[] = [
  {
    id: 'nested-explorer',
    title: 'Explorer',
    label: 'Explorer',
    icon: 'files',
    views: [
      { id: 'files', label: 'Files', icon: 'files', shortcut: 'Ctrl+Shift+E' },
      { id: 'open-editors', label: 'Open Editors', icon: 'book' },
      { id: 'outline', label: 'Outline', icon: 'symbol-class' },
      { id: 'timeline', label: 'Timeline', icon: 'history' },
    ],
  },
  { id: 'nested-search', title: 'Search', label: 'Search', icon: 'search', views: [] },
  {
    id: 'nested-scm',
    title: 'Source Control',
    label: 'Source',
    icon: 'source-control',
    badge: 2,
    views: [
      { id: 'changes', label: 'Changes', icon: 'diff', shortcut: 'Ctrl+Shift+G' },
      { id: 'graph', label: 'Graph', icon: 'git-commit' },
      { id: 'repositories', label: 'Repositories', icon: 'repo' },
    ],
  },
  {
    id: 'nested-debug',
    title: 'Run and Debug',
    label: 'Run',
    icon: 'debug-alt',
    views: [
      { id: 'variables', label: 'Variables', icon: 'symbol-variable', shortcut: 'Ctrl+Shift+D' },
      { id: 'watch', label: 'Watch', icon: 'eye' },
      { id: 'call-stack', label: 'Call Stack', icon: 'layers' },
      { id: 'breakpoints', label: 'Breakpoints', icon: 'activate-breakpoints' },
    ],
  },
  {
    id: 'nested-extensions',
    title: 'Plugins, Extensions',
    label: 'Plugins',
    icon: 'extensions',
    views: [],
  },
  {
    id: 'nested-testing',
    title: 'Testing',
    label: 'Testing',
    icon: 'beaker',
    views: [
      { id: 'tests', label: 'Tests', icon: 'beaker' },
      { id: 'coverage', label: 'Coverage', icon: 'shield' },
    ],
  },
];

const GROUPS: ActivityGroup[] = FAMILIES.map((f) => ({
  id: f.id,
  label: f.title,
  icon: glyph(f.icon),
  views: f.views.map((v) => ({ id: v.id, label: v.label, icon: glyph(v.icon), shortcut: v.shortcut })),
}));

/* The chosen view and pins of every family, kept across Activity Bar switches (the Side Bar remounts). */
let saved: Partial<NestedActivityState> | undefined;

const toggle = (nodes: TreeNodeItem[], id: string): TreeNodeItem[] =>
  nodes.map((n) =>
    n.id === id ? { ...n, expanded: !n.expanded } : n.children ? { ...n, children: toggle(n.children, id) } : n
  );

function FilesView({ tree, light }: { tree: TreeNodeItem[]; light: boolean }) {
  const [nodes, setNodes] = useState(tree);
  const [findOpen, setFindOpen] = useState(false);
  return (
    <WorkbenchTree
      nodes={nodes}
      compactFolders={false}
      stickyScrollEnabled={false}
      isLightTheme={light}
      findOpen={findOpen}
      onToggleFind={setFindOpen}
      onToggleFolder={(id) => setNodes((n) => toggle(n, id))}
      onOpenFile={noop}
      onRenameNode={noop}
      onDeleteNode={noop}
      onContextMenu={noop}
    />
  );
}

function FamilyView({ family, view, tree, tabs, light }: {
  family: string; view: string | undefined; tree: TreeNodeItem[]; tabs: EditorTab[]; light: boolean;
}) {
  switch (`${family}/${view ?? ''}`) {
    case 'nested-explorer/files':
      return <FilesView tree={tree} light={light} />;
    case 'nested-explorer/open-editors':
      return (
        <OpenEditorsPane
          allOpenTabs={tabs.map((tab) => ({ groupId: 'group-1', tab }))}
          activeTabId={tabs[0]?.id}
          isLightTheme={light}
          onFocusTab={noop}
          onCloseTab={noop}
        />
      );
    case 'nested-explorer/outline':
      return <OutlineTreePane />;
    case 'nested-explorer/timeline':
      return <TimelineListPane />;
    case 'nested-scm/changes':
      return <ScmChangesPane isLightTheme={light} onOpenFile={noop} onTriggerToast={noop} />;
    case 'nested-scm/graph':
      return <ScmGraphPane />;
    case 'nested-scm/repositories':
      return <ScmReposPane />;
    case 'nested-debug/variables':
      return <DebugVariablesPane />;
    case 'nested-debug/watch':
      return <DebugWatchPane />;
    case 'nested-debug/call-stack':
      return <DebugCallStackPane />;
    case 'nested-debug/breakpoints':
      return <DebugBreakpointsPane />;
    case 'nested-testing/tests':
      return <TestingExplorerPane onTriggerToast={noop} />;
    case 'nested-testing/coverage':
      return <TestingCoveragePane />;
    default:
      return null;
  }
}

function NestedFamily(props: { family: string; tree: TreeNodeItem[]; tabs: EditorTab[]; light: boolean }) {
  const [state, setState] = useState<Partial<NestedActivityState> | undefined>(saved);
  return (
    // `.gui3-ide-nested` scopes the @gui3/tokens roles and @gui3/containers styles the build adds for this view.
    <div className="gui3-ide-nested" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', colorScheme: 'inherit' }}>
      <NestedActivityBar
        groups={GROUPS}
        primaryRail="host"
        state={{ activeViewByGroup: {}, pinnedViewIdsByGroup: {}, ...state, activeGroupId: props.family }}
        onStateChange={(next) => {
          saved = next;
          setState(next);
        }}
        renderPanel={(group, view) => (
          <FamilyView family={group.id} view={view?.id} tree={props.tree} tabs={props.tabs} light={props.light} />
        )}
        style={{ flex: 1, minHeight: 0 }}
      />
    </div>
  );
}

/** One Activity Bar entry per family; each renders its Side Bar through NestedActivityBar. */
export function nestedSidebarContainers(tree: TreeNodeItem[], tabs: EditorTab[], light: boolean): CustomSidebarContainer[] {
  return FAMILIES.map((f) => ({
    id: f.id,
    title: f.title,
    label: f.label,
    icon: f.icon,
    badge: f.badge,
    render: () =>
      f.views.length >= 2 ? (
        <NestedFamily family={f.id} tree={tree} tabs={tabs} light={light} />
      ) : (
        <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
          {f.id === 'nested-search' ? (
            <SearchViewlet isLightTheme={light} onOpenMatchFile={noop} onTriggerToast={noop} />
          ) : (
            <ExtensionsListPane query="" onTriggerToast={noop} onContextMenu={noop} />
          )}
        </div>
      ),
  }));
}
