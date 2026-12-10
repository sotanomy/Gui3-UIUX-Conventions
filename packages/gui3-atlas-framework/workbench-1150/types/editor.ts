export type CoreCodiconName =
  | 'code'
  | 'menu'
  | 'files'
  | 'search'
  | 'source-control'
  | 'debug-alt'
  | 'debug-console'
  | 'extensions'
  | 'beaker'
  | 'remote'
  | 'remote-explorer'
  | 'plug'
  | 'chat-sparkle'
  | 'comment-discussion'
  | 'account'
  | 'settings-gear'
  | 'chevron-right'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-up'
  | 'close'
  | 'add'
  | 'dash'
  | 'pinned'
  | 'pin'
  | 'circle-filled'
  | 'ellipsis'
  | 'refresh'
  | 'new-file'
  | 'new-folder'
  | 'collapse-all'
  | 'filter'
  | 'filter-filled'
  | 'split-horizontal'
  | 'split-vertical'
  | 'layout'
  | 'layout-sidebar-left'
  | 'layout-sidebar-left-off'
  | 'layout-sidebar-right'
  | 'layout-sidebar-right-off'
  | 'layout-panel'
  | 'layout-panel-off'
  | 'layout-centered'
  | 'screen-full'
  | 'arrow-left'
  | 'arrow-right'
  | 'case-sensitive'
  | 'whole-word'
  | 'regex'
  | 'preserve-case'
  | 'replace'
  | 'replace-all'
  | 'discard'
  | 'book'
  | 'bell'
  | 'bell-dot'
  | 'bell-slash'
  | 'error'
  | 'warning'
  | 'info'
  | 'check'
  | 'pass'
  | 'sync'
  | 'git-branch'
  | 'git-commit'
  | 'folder'
  | 'folder-opened'
  | 'file'
  | 'file-code'
  | 'json'
  | 'markdown'
  | 'symbol-class'
  | 'symbol-method'
  | 'symbol-property'
  | 'symbol-variable'
  | 'chrome-maximize'
  | 'chrome-restore'
  | 'trash'
  | 'clear-all'
  | 'edit'
  | 'gripper'
  | 'window'
  | 'terminal'
  | 'output'
  | 'shield'
  | 'color-mode'
  | 'inspect'
  | 'sparkle'
  | 'play'
  | 'debug-pause'
  | 'debug-step-over'
  | 'debug-restart'
  | 'debug-stop'
  | 'send'
  | 'attach'
  | 'history'
  | 'star-full'
  | 'verified-filled'
  | 'cloud-download'
  | 'globe';

export type CodiconName = CoreCodiconName | (string & {});

export interface TreeNodeItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  icon?: CodiconName;
  expanded?: boolean;
  gitBadge?: 'M' | 'U' | 'A' | 'D';
  problemLevel?: 'error' | 'warning';
  children?: TreeNodeItem[];
}

export interface EditorTab {
  id: string;
  resourceId: string;
  title: string;
  description?: string;
  breadcrumbs: string[];
  icon: CodiconName;
  preview: boolean;
  pinned: boolean;
  dirty: boolean;
  gitBadge?: 'M' | 'U' | 'A' | 'D';
  slotKind: 'container-slot' | 'controls-showcase';
}

export interface EditorGroupLeaf {
  type: 'leaf';
  id: string;
  tabs: EditorTab[];
  activeTabId: string | null;
}

export interface EditorGridBranch {
  type: 'branch';
  id: string;
  direction: 'horizontal' | 'vertical';
  ratio: number;
  first: EditorGridNode;
  second: EditorGridNode;
}

export type EditorGridNode = EditorGroupLeaf | EditorGridBranch;

export type DropSplitDirection = 'center' | 'left' | 'right' | 'up' | 'down';
