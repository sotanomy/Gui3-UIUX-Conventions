// Canonical `sotanomy/vscode-rich` (1.152.0) Native Core Workbench Shell + Multi-Level File Explorer / Icon Explorer Tree.
// Built directly on `packages/gui3-atlas-framework/vscode-rich/contract.ts` (`hp:vscode-workbench-labeled-rail-and-rich-sidebar@v1`
// + `hp:vscode-react-surfaces@v1`) and `packages/gui3-standards/docs/workbench-standard.md`:
//   - 100% Stock `https://vscode.dev/` Title Bar (`0` custom non-standard buttons; right side holds stock layout controls + Customize Layout).
//   - Standard VS Code / `vscode-rich` Activity Bar Labels (`workbench.activityBar.showLabels`) toggled via all 4 canonical places:
//       1) Right-click Activity Bar context menu -> `Show Activity Bar Labels`
//       2) Application Menu (`≡`) -> `View > Appearance` -> `Show Activity Bar Labels` (and bottom-of-rail `Manage` `⚙` menu)
//       3) Title Bar `Customize Layout...` (`codicon-layout`) dialog -> `Activity Bar Labels`
//       4) Command Palette (`F1` / `Ctrl+Shift+P` / `Ctrl+K`) -> `View: Toggle Activity Bar Labels` (plus `?labels=1|0` URL parameter)
//   - Exact GUI3 & `vscode-rich` Labeled Rail geometry: 64px rail, 56x56px square `.activity-item.labeled` tiles, 32x32px square
//     `.activity-chip` holding a 20px icon, and 1-word `.activity-item-label.activity-label` (>= 6:1 contrast across all 8 themes).
//   - Every inside View (`.pane-body`) and Editor Page (`.rich-react-surface-body`) supports BOTH React 19 (`createPortal`)
//     AND original VS Code TypeScript (`(container, bridge) => IDisposable`) via `@vscode-rich/react-ui` `IHostBridge`.

import { VSCODE_THEMES } from '../workbench-1150/tokens/themeTokens1150';
import {
  canUnpinActivityContainer,
  formatActivityBadgeCount,
  resolveActivityRailLabel,
  resolveToggleActivityBarCompact,
  resolveToggleActivityBarLabels,
} from '../workbench-1150/behaviors/workbenchBehaviors';
import type { ThemeId } from '../workbench-1150/types';
import {
  type IDisposableLike,
  type IHostBridge,
  type INativeCodeEditorHandle,
  type INativeCodeEditorMountOptions,
  LayoutSettings,
  VSCODE_RICH_VERSION,
  VscodeRichCommands,
  type VSCodeThemeKind,
} from './richCoreContract';
import { GUI3_V0130_ATLAS_ROUTES, resolveAtlasHref } from './atlasNavigation';
import type {
  AtlasActivityItem,
  AtlasBottomTab,
  AtlasEditorTab,
  AtlasQuickOpenItem,
  AtlasTreeGroup,
} from './types';

export type { IDisposableLike, IHostBridge };

export class DisposableStore implements IDisposableLike {
  private readonly items = new Set<IDisposableLike>();
  private disposed = false;

  add<T extends IDisposableLike>(item: T): T {
    if (this.disposed) {
      item.dispose();
      return item;
    }
    this.items.add(item);
    return item;
  }

  addFn(fn: () => void): IDisposableLike {
    return this.add({ dispose: fn });
  }

  clear(): void {
    for (const item of this.items) {
      item.dispose();
    }
    this.items.clear();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.clear();
  }
}

export type NativeTypeScriptSurfaceMount = (
  container: HTMLElement,
  bridge: IVscodeRichHostBridge,
) => IDisposableLike | (() => void) | void;

export interface IVscodeRichHostBridge extends IHostBridge {
  readonly coreVersion: typeof VSCODE_RICH_VERSION;
  readonly themeId: ThemeId;
  readonly activityBarVisible: boolean;
  readonly activityBarLabels: boolean;
  readonly activityBarCompact: boolean;
  readonly sideBarRichTitle: boolean;
  setTheme(themeId: ThemeId): void;
  toggleActivityBarVisible(): void;
  toggleActivityBarLabels(): void;
  toggleActivityBarCompact(): void;
  toggleSideBarRichTitle(): void;
  openCustomizeLayout(opener?: HTMLElement | null): void;
  openQuickPick(opener?: HTMLElement | null, initialQuery?: string): void;
  notify(message: string): void;
}

export interface VscodeRichShellDescriptor {
  readonly atlasId: string;
  readonly atlasTitle: string;
  readonly atlasIcon: string;
  readonly packageBadge: string;
  readonly commandCenterPlaceholder: string;
  readonly themeId: ThemeId;
  readonly initialActivityBarVisible?: boolean;
  readonly initialActivityLabels: boolean;
  readonly initialRichSidebarTitle?: boolean;
  readonly initialQuickOpen?: boolean;
  readonly initialQuickQuery?: string;
  readonly activityItems: readonly AtlasActivityItem[];
  readonly activeActivityId: string;
  readonly onSelectActivity: (id: string) => void;
  readonly sidebarTitle: string;
  readonly treeFilterPlaceholder: string;
  readonly treeGroups: readonly AtlasTreeGroup[];
  readonly selectedTreeItemId: string;
  readonly onSelectTreeItem: (id: string) => void;
  readonly editorTabs: readonly AtlasEditorTab[];
  readonly openableTabs?: readonly AtlasEditorTab[];
  readonly activeTabId: string;
  readonly onSelectTab: (id: string) => void;
  readonly breadcrumbs: readonly string[];
  readonly inspectorTitle: string;
  readonly bottomTabs: readonly AtlasBottomTab[];
  readonly activeBottomTabId: string;
  readonly onSelectBottomTab: (id: string) => void;
  readonly defaultBottomPanelOpen?: boolean;
  readonly quickOpenItems: readonly AtlasQuickOpenItem[];
  readonly statusLeftItems?: readonly { icon: string; text: string; onClick?: () => void }[];
  readonly statusRightItems?: readonly { icon: string; text: string; onClick?: () => void }[];
  readonly nativeEditorMount?: NativeTypeScriptSurfaceMount;
  readonly nativeSidebarHeaderMount?: NativeTypeScriptSurfaceMount;
}

export interface VscodeRichMountSlots {
  readonly editorBody: HTMLElement;
  readonly sidebarHeaderSlot: HTMLElement;
  readonly customSidebarBodySlot: HTMLElement;
  readonly inspectorBody: HTMLElement;
  readonly panelBody: HTMLElement;
}


import {
  ALL_THEME_IDS,
  buildVscodeCoreTokenMap,
  codiconEl,
  themeIdToKind,
  VSCODE_RICH_NATIVE_CSS,
} from './richNativeStyles';
import {
  mountCustomizeLayoutDialogDom,
  mountNativeContextMenuDom,
  mountSimpleCodeEditor,
  type NativeContextMenuItem,
  renderSidebarTreeGroupsDom,
} from './richNativeWidgets';

export { buildVscodeCoreTokenMap, type NativeContextMenuItem, VSCODE_RICH_NATIVE_CSS };

/** Canonical `--vscode-*` chrome surface tokens bound directly onto `.monaco-workbench.vscode-rich-core`. */
export const VSCODE_CORE_CHROME_TOKENS = [
  '--vscode-activityBar-background',
  '--vscode-sideBar-background',
  '--vscode-tree-indentGuidesStroke',
] as const;

export class VscodeRichNativeWorkbench implements IDisposableLike {
  private readonly store = new DisposableStore();
  private readonly nativeSlotStore = new DisposableStore();
  private readonly root: HTMLElement;
  private desc: VscodeRichShellDescriptor;
  private themeId: ThemeId;
  private activityBarVisible: boolean;
  private showLabels: boolean;
  private compactActivityBar = false;
  private richTitle: boolean;
  private sidebarSide: 'left' | 'right' = 'left';
  private sidebarOpen = true;
  private auxOpen = true;
  private panelOpen: boolean;
  private statusBarVisible = true;
  private accountsVisible = true;
  private readonly hiddenActivityIds = new Set<string>();
  private quickOpenVisible: boolean;
  private quickQuery: string;
  private quickIndex = 0;
  private treeFilter = '';
  private readonly collapsedGroups = new Set<string>();
  private readonly initializedGroups = new Set<string>();
  private readonly expandedTreeNodes = new Set<string>();
  private readonly initializedTreeNodes = new Set<string>();
  private readonly uncappedFolders = new Set<string>();
  private readonly bridgeStorage = new Map<string, string>();
  private readonly configListeners = new Set<() => void>();
  private readonly themeListeners = new Set<(kind: VSCodeThemeKind) => void>();
  private openerEl: HTMLElement | null = null;
  private activeContextEl: HTMLElement | null = null;
  private activeQuickBackdropEl: HTMLElement | null = null;
  private activeQuickInputEl: HTMLInputElement | null = null;
  private activeQuickListEl: HTMLElement | null = null;
  private activeLayoutBackdropEl: HTMLElement | null = null;
  private toastText = '';

  // Persistent Native DOM Nodes (React mounts STRICTLY inside `slots.*`, never on outer chrome)
  readonly slots: VscodeRichMountSlots;
  private readonly titlebarEl: HTMLElement;
  private readonly bodyEl: HTMLElement;
  private readonly menuBtnEl: HTMLButtonElement;
  private readonly cmdCenterLabelEl: HTMLElement;
  private readonly btnToggleSbEl: HTMLButtonElement;
  private readonly btnTogglePanelEl: HTMLButtonElement;
  private readonly btnToggleAuxEl: HTMLButtonElement;
  private readonly btnCustomizeLayoutEl: HTMLButtonElement;
  private readonly activitybarEl: HTMLElement;
  private readonly abTopEl: HTMLElement;
  private readonly accBtnEl: HTMLButtonElement;
  private readonly gearBtnEl: HTMLButtonElement;
  private readonly sidebarEl: HTMLElement;
  private readonly sbTitleTextEl: HTMLElement;
  private readonly sbFilterInput: HTMLInputElement;
  private readonly sbPaneViewEl: HTMLElement;
  private readonly tabsListEl: HTMLElement;
  private readonly breadcrumbsEl: HTMLElement;
  private readonly panelEl: HTMLElement;
  private readonly panelTabsEl: HTMLElement;
  private readonly auxEl: HTMLElement;
  private readonly auxTitleEl: HTMLElement;
  private readonly statusbarEl: HTMLElement;
  private readonly statusLeftEl: HTMLElement;
  private readonly statusRightEl: HTMLElement;

  constructor(hostContainer: HTMLElement, initial: VscodeRichShellDescriptor) {
    this.desc = initial;
    this.themeId = initial.themeId;
    this.activityBarVisible = initial.initialActivityBarVisible ?? (initial.activityItems.length > 0);
    this.showLabels = initial.initialActivityLabels;
    this.richTitle = initial.initialRichSidebarTitle ?? true;
    this.panelOpen = initial.defaultBottomPanelOpen ?? false;
    this.quickOpenVisible = Boolean(initial.initialQuickOpen);
    this.quickQuery = initial.initialQuickQuery ?? '';

    if (!document.getElementById('vscode-rich-native-shell-css')) {
      const styleEl = document.createElement('style');
      styleEl.id = 'vscode-rich-native-shell-css';
      styleEl.textContent = VSCODE_RICH_NATIVE_CSS;
      document.head.appendChild(styleEl);
    }

    this.root = document.createElement('div');
    this.root.className = 'monaco-workbench vscode-rich-core gui3-root';
    this.root.setAttribute('data-vscode-rich-core', VSCODE_RICH_VERSION);
    this.root.setAttribute('data-shell-architecture', 'native-dom-chrome+react-editor-page');

    // 1. 100% Stock https://vscode.dev/ Title Bar (0 non-standard buttons)
    this.titlebarEl = document.createElement('header');
    this.titlebarEl.id = 'workbench.parts.titlebar';
    this.titlebarEl.className = 'part titlebar';
    this.titlebarEl.setAttribute('role', 'toolbar');
    this.titlebarEl.setAttribute('aria-label', 'Title Bar');

    const tbLeft = document.createElement('div');
    tbLeft.className = 'vr-tb-left';
    this.menuBtnEl = this.makeIconBtn('menu', 'Application Menu', () => {
      const rect = this.menuBtnEl.getBoundingClientRect();
      this.openContextMenu(rect.left, rect.bottom + 4, 'Application Menu (View & Appearance)', this.buildApplicationMenu(), this.menuBtnEl);
    });
    this.menuBtnEl.setAttribute('aria-haspopup', 'menu');
    const backBtn = this.makeIconBtn('arrow-left', 'Go Back', () => window.history.back());
    backBtn.classList.add('vr-tb-nav');
    const fwdBtn = this.makeIconBtn('arrow-right', 'Go Forward', () => window.history.forward());
    fwdBtn.classList.add('vr-tb-nav');
    tbLeft.append(this.menuBtnEl, backBtn, fwdBtn);

    const tbCenter = document.createElement('div');
    tbCenter.className = 'vr-tb-center';
    const cmdBtn = document.createElement('button');
    cmdBtn.type = 'button';
    cmdBtn.className = 'vr-command-center';
    cmdBtn.setAttribute('aria-label', 'Search and Quick Open (Ctrl+K)');
    cmdBtn.appendChild(codiconEl('search'));
    this.cmdCenterLabelEl = document.createElement('span');
    this.cmdCenterLabelEl.className = 'ip-ellipsis';
    cmdBtn.appendChild(this.cmdCenterLabelEl);
    cmdBtn.addEventListener('click', () => this.openQuickPick(cmdBtn));
    tbCenter.appendChild(cmdBtn);

    const tbRight = document.createElement('div');
    tbRight.className = 'vr-tb-right';
    this.btnToggleSbEl = this.makeIconBtn('layout-sidebar-left', 'Toggle Primary Side Bar (Ctrl+B)', () => {
      this.sidebarOpen = !this.sidebarOpen;
      this.syncChrome();
    });
    this.btnTogglePanelEl = this.makeIconBtn('layout-panel', 'Toggle Panel (Ctrl+J)', () => {
      this.panelOpen = !this.panelOpen;
      this.syncChrome();
    });
    this.btnToggleAuxEl = this.makeIconBtn('layout-sidebar-right', 'Toggle Secondary Side Bar (Ctrl+Alt+B)', () => {
      this.auxOpen = !this.auxOpen;
      this.syncChrome();
    });
    this.btnCustomizeLayoutEl = this.makeIconBtn('layout', 'Customize Layout...', () => {
      this.openCustomizeLayout(this.btnCustomizeLayoutEl);
    });
    this.btnCustomizeLayoutEl.setAttribute('aria-haspopup', 'dialog');
    tbRight.append(this.btnToggleSbEl, this.btnTogglePanelEl, this.btnToggleAuxEl, this.btnCustomizeLayoutEl);
    this.titlebarEl.append(tbLeft, tbCenter, tbRight);

    // 2. Body Flex Container
    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'vr-workbench-body';

    // 3. Native vscode-rich Activity Bar (Right-click opens official Activity Bar Context Menu with `Show Activity Bar Labels`)
    this.activitybarEl = document.createElement('aside');
    this.activitybarEl.id = 'workbench.parts.activitybar';
    this.activitybarEl.className = 'part activitybar left';
    this.activitybarEl.setAttribute('role', 'navigation');
    this.activitybarEl.setAttribute('aria-label', 'Activity Bar');
    this.activitybarEl.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const targetBtn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-activity-id]');
      const targetId = targetBtn?.getAttribute('data-activity-id') ?? undefined;
      this.openContextMenu(
        e.clientX,
        e.clientY,
        'Activity Bar Context Menu',
        this.buildActivityBarContextMenu(targetId),
        targetBtn ?? this.activitybarEl,
      );
    });

    this.abTopEl = document.createElement('div');
    this.abTopEl.className = 'vr-ab-top content';
    const abBottomEl = document.createElement('div');
    abBottomEl.className = 'vr-ab-bottom';
    this.accBtnEl = this.makeIconBtn('account', 'Accounts', () => {
      const rect = this.accBtnEl.getBoundingClientRect();
      this.openContextMenu(
        this.sidebarSide === 'left' ? rect.right + 4 : rect.left - 244,
        Math.max(8, rect.top - 60),
        'Accounts Menu',
        [
          { id: 'acc-user', label: 'sotanomy (Cloud Workspace)', disabled: true },
          { id: 'acc-sep', label: '', separator: true },
          {
            id: 'acc-hide',
            label: 'Hide Accounts',
            run: () => {
              this.accountsVisible = false;
              this.syncChrome();
            },
          },
        ],
        this.accBtnEl,
      );
    });
    this.accBtnEl.classList.add('vr-ab-global-btn');

    this.gearBtnEl = this.makeIconBtn('settings-gear', 'Manage', () => {
      const rect = this.gearBtnEl.getBoundingClientRect();
      this.openContextMenu(
        this.sidebarSide === 'left' ? rect.right + 4 : rect.left - 252,
        Math.max(8, rect.bottom - 260),
        'Manage Menu',
        this.buildManageMenu(),
        this.gearBtnEl,
      );
    });
    this.gearBtnEl.classList.add('vr-ab-global-btn');
    this.gearBtnEl.setAttribute('aria-haspopup', 'menu');
    abBottomEl.append(this.accBtnEl, this.gearBtnEl);
    this.activitybarEl.append(this.abTopEl, abBottomEl);

    // 4. Native vscode-rich Primary Side Bar (`0001` Rich Sidebar Title + Multi-Level File / Icon Explorer Tree)
    this.sidebarEl = document.createElement('aside');
    this.sidebarEl.id = 'workbench.parts.sidebar';
    this.sidebarEl.className = 'part sidebar left pane-composite-part rich-title';
    this.sidebarEl.setAttribute('aria-label', 'Primary Side Bar');

    const sbTitleBar = document.createElement('div');
    sbTitleBar.className = 'composite title';
    const switcherBtn = document.createElement('button');
    switcherBtn.type = 'button';
    switcherBtn.className = 'vr-sb-switcher title-label';
    switcherBtn.setAttribute('aria-label', 'Workspace and View Switcher');
    switcherBtn.setAttribute('aria-haspopup', 'menu');
    this.sbTitleTextEl = document.createElement('span');
    this.sbTitleTextEl.className = 'ip-ellipsis';
    const richChevron = codiconEl('chevron-down');
    richChevron.classList.add('rich-title-chevron');
    switcherBtn.append(this.sbTitleTextEl, richChevron);
    switcherBtn.addEventListener('click', () => {
      const rect = switcherBtn.getBoundingClientRect();
      this.openContextMenu(rect.left, rect.bottom + 4, 'Side Bar Switcher Menu', this.buildRichSidebarMenu(), switcherBtn);
    });

    const sbActions = document.createElement('div');
    sbActions.className = 'vr-sb-actions global-actions';
    const sbCollapseAll = document.createElement('button');
    sbCollapseAll.type = 'button';
    sbCollapseAll.className = 'vr-sb-action-btn';
    sbCollapseAll.setAttribute('aria-label', 'Collapse Folders in Explorer');
    sbCollapseAll.title = 'Collapse Folders in Explorer';
    sbCollapseAll.appendChild(codiconEl('collapse-all'));
    sbCollapseAll.addEventListener('click', () => {
      this.expandedTreeNodes.clear();
      this.renderSidebarGroups();
    });

    const sbGear = document.createElement('button');
    sbGear.type = 'button';
    sbGear.className = 'vr-sb-action-btn';
    sbGear.setAttribute('data-primary-sb-action', 'true');
    sbGear.setAttribute('aria-label', 'Sidebar & Workspace Settings');
    sbGear.setAttribute('aria-haspopup', 'dialog');
    sbGear.title = 'Sidebar & Workspace Settings (workbench.activityBar / workbench.sideBar)';
    sbGear.appendChild(codiconEl('settings-gear'));
    sbGear.addEventListener('click', () => this.openCustomizeLayout(sbGear));

    const sbFilterBtn = document.createElement('button');
    sbFilterBtn.type = 'button';
    sbFilterBtn.className = 'vr-sb-action-btn';
    sbFilterBtn.setAttribute('aria-label', 'Filter Explorer Tree');
    sbFilterBtn.title = 'Focus File / Icon Explorer Filter';
    sbFilterBtn.appendChild(codiconEl('filter'));
    sbFilterBtn.addEventListener('click', () => this.sbFilterInput.focus());
    sbActions.append(sbGear, sbCollapseAll, sbFilterBtn);
    sbTitleBar.append(switcherBtn, sbActions);

    const sbContent = document.createElement('div');
    sbContent.className = 'content';
    const sidebarHeaderSlot = document.createElement('div');
    sidebarHeaderSlot.setAttribute('data-slot', 'sidebar-header');
    const filterWrap = document.createElement('div');
    filterWrap.className = 'vr-sb-filter-wrap';
    this.sbFilterInput = document.createElement('input');
    this.sbFilterInput.type = 'search';
    this.sbFilterInput.className = 'vr-sb-filter';
    this.sbFilterInput.addEventListener('input', () => {
      this.treeFilter = this.sbFilterInput.value;
      this.renderSidebarGroups();
    });
    filterWrap.appendChild(this.sbFilterInput);

    this.sbPaneViewEl = document.createElement('div');
    this.sbPaneViewEl.className = 'vr-paneview';
    const customSidebarBodySlot = document.createElement('div');
    customSidebarBodySlot.setAttribute('data-slot', 'custom-sidebar-body');
    sbContent.append(sidebarHeaderSlot, filterWrap, this.sbPaneViewEl, customSidebarBodySlot);
    this.sidebarEl.append(sbTitleBar, sbContent);

    // 5. Center Stack: Native Editor Group + Native Bottom Panel
    const centerStack = document.createElement('div');
    centerStack.className = 'vr-center-stack';

    const editorPart = document.createElement('main');
    editorPart.id = 'workbench.parts.editor';
    editorPart.className = 'part editor';
    editorPart.setAttribute('aria-label', 'Editor Group');

    const tabsBar = document.createElement('div');
    tabsBar.className = 'vr-tabs-bar';
    this.tabsListEl = document.createElement('div');
    this.tabsListEl.className = 'vr-tablist';
    this.tabsListEl.setAttribute('aria-label', 'Editor Tabs');

    const editorActions = document.createElement('div');
    editorActions.className = 'vr-editor-actions';
    editorActions.append(
      this.makeIconBtn('color-mode', 'Preferences: Color Theme (Ctrl+K Ctrl+T)', () => this.cycleTheme()),
      this.makeIconBtn('ellipsis', 'More Editor & Layout Actions', () => {
        const rect = editorActions.getBoundingClientRect();
        this.openContextMenu(rect.right - 240, rect.bottom + 4, 'Editor & Layout Menu', this.buildManageMenu(), editorActions);
      }),
    );
    tabsBar.append(this.tabsListEl, editorActions);

    this.breadcrumbsEl = document.createElement('nav');
    this.breadcrumbsEl.className = 'vr-breadcrumbs';
    this.breadcrumbsEl.setAttribute('aria-label', 'Breadcrumbs');

    const pageEditorWrap = document.createElement('div');
    pageEditorWrap.className = 'rich-react-page-editor';
    const editorBody = document.createElement('div');
    editorBody.className = 'rich-react-surface-body';
    editorBody.setAttribute('data-react-surface-mount', 'editor-page');
    pageEditorWrap.appendChild(editorBody);
    editorPart.append(tabsBar, this.breadcrumbsEl, pageEditorWrap);

    this.panelEl = document.createElement('section');
    this.panelEl.id = 'workbench.parts.panel';
    this.panelEl.className = 'part panel bottom';
    this.panelEl.setAttribute('aria-label', 'Bottom Panel');
    const panelHeader = document.createElement('div');
    panelHeader.className = 'vr-panel-header';
    this.panelTabsEl = document.createElement('div');
    this.panelTabsEl.className = 'vr-panel-tabs';
    this.panelTabsEl.setAttribute('aria-label', 'Panel Views');
    const panelClose = this.makeIconBtn('close', 'Close Panel', () => {
      this.panelOpen = false;
      this.syncChrome();
    });
    panelHeader.append(this.panelTabsEl, panelClose);
    const panelBody = document.createElement('div');
    panelBody.className = 'vr-panel-body';
    this.panelEl.append(panelHeader, panelBody);

    centerStack.append(editorPart, this.panelEl);

    // 6. Native Right Auxiliary Inspector
    this.auxEl = document.createElement('aside');
    this.auxEl.id = 'workbench.parts.auxiliarybar';
    this.auxEl.className = 'part auxiliarybar right';
    this.auxEl.setAttribute('aria-label', 'Inspector');
    const auxHeader = document.createElement('div');
    auxHeader.className = 'vr-aux-header';
    this.auxTitleEl = document.createElement('span');
    const auxClose = this.makeIconBtn('close', 'Hide Inspector', () => {
      this.auxOpen = false;
      this.syncChrome();
    });
    auxHeader.append(this.auxTitleEl, auxClose);
    const inspectorBody = document.createElement('div');
    inspectorBody.className = 'vr-aux-body';
    this.auxEl.append(auxHeader, inspectorBody);

    this.bodyEl.append(this.activitybarEl, this.sidebarEl, centerStack, this.auxEl);

    // 7. Native 22px Status Bar
    this.statusbarEl = document.createElement('footer');
    this.statusbarEl.id = 'workbench.parts.statusbar';
    this.statusbarEl.className = 'part statusbar';
    this.statusbarEl.setAttribute('role', 'status');
    this.statusbarEl.setAttribute('aria-label', 'Status Bar');
    this.statusLeftEl = document.createElement('div');
    this.statusLeftEl.className = 'vr-status-side vr-status-left';
    this.statusRightEl = document.createElement('div');
    this.statusRightEl.className = 'vr-status-side vr-status-right';
    this.statusbarEl.append(this.statusLeftEl, this.statusRightEl);

    // 8. Global Keyboard Shortcuts (Ctrl+K, Ctrl+Shift+P, F1, Escape, Ctrl+B, Ctrl+J, Ctrl+Alt+B)
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === 'Escape') {
        if (this.activeContextEl) {
          e.preventDefault();
          e.stopPropagation();
          this.closeContextMenu(true);
          return;
        }
        if (this.activeLayoutBackdropEl) {
          e.preventDefault();
          e.stopPropagation();
          this.closeCustomizeLayout();
          return;
        }
        if (this.quickOpenVisible) {
          e.preventDefault();
          e.stopPropagation();
          this.closeQuickPick();
          return;
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && k === 'p') {
        e.preventDefault();
        e.stopPropagation();
        this.openQuickPick(document.activeElement as HTMLElement | null, '>');
      } else if ((e.ctrlKey || e.metaKey) && (k === 'k' || k === 'p')) {
        e.preventDefault();
        e.stopPropagation();
        if (this.quickOpenVisible) this.closeQuickPick();
        else this.openQuickPick(document.activeElement as HTMLElement | null);
      } else if (e.key === 'F1') {
        e.preventDefault();
        this.openQuickPick(document.activeElement as HTMLElement | null, '>');
      } else if ((e.ctrlKey || e.metaKey) && e.altKey && k === 'b') {
        e.preventDefault();
        this.auxOpen = !this.auxOpen;
        this.syncChrome();
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k === 'b') {
        e.preventDefault();
        this.sidebarOpen = !this.sidebarOpen;
        this.syncChrome();
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && k === 'j') {
        e.preventDefault();
        this.panelOpen = !this.panelOpen;
        this.syncChrome();
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown, true);
    this.store.addFn(() => window.removeEventListener('keydown', onGlobalKeyDown, true));

    this.root.append(this.titlebarEl, this.bodyEl, this.statusbarEl);
    hostContainer.innerHTML = '';
    hostContainer.appendChild(this.root);

    this.slots = {
      editorBody,
      sidebarHeaderSlot,
      customSidebarBodySlot,
      inspectorBody,
      panelBody,
    };

    this.syncChrome();
    if (this.quickOpenVisible) {
      this.openQuickPick(null, this.quickQuery);
    }
  }

  private fireConfigChange(): void {
    for (const fn of this.configListeners) fn();
  }

  private fireThemeChange(): void {
    const kind = themeIdToKind(this.themeId);
    for (const fn of this.themeListeners) fn(kind);
  }

  private syncLabelsUrlParam(): void {
    try {
      if (typeof window === 'undefined' || !window.history?.replaceState) return;
      const url = new URL(window.location.href);
      if (url.protocol !== 'http:' && url.protocol !== 'https:' && url.protocol !== 'file:') return;
      url.searchParams.set('labels', this.showLabels ? '1' : '0');
      window.history.replaceState(window.history.state, '', url.toString());
    } catch {
      // Sandboxed iframe or opaque origin: keep runtime state cleanly in memory
    }
  }

  private setActivityBarLabelsState(nextLabels: boolean): void {
    this.activityBarVisible = true;
    const resolved =
      nextLabels !== this.showLabels
        ? resolveToggleActivityBarLabels(this.showLabels)
        : { activityBarLabels: nextLabels, activityBarCompact: false };
    this.showLabels = resolved.activityBarLabels;
    this.compactActivityBar = resolved.activityBarCompact;
    this.syncLabelsUrlParam();
    this.fireConfigChange();
    this.syncChrome();
  }

  private setActivityBarCompactState(nextCompact: boolean): void {
    this.activityBarVisible = true;
    const resolved =
      nextCompact !== this.compactActivityBar
        ? resolveToggleActivityBarCompact(this.compactActivityBar)
        : { activityBarCompact: nextCompact, activityBarLabels: false };
    this.compactActivityBar = resolved.activityBarCompact;
    this.showLabels = resolved.activityBarLabels;
    this.syncLabelsUrlParam();
    this.fireConfigChange();
    this.syncChrome();
  }

  getBridge(): IVscodeRichHostBridge {
    return {
      coreVersion: VSCODE_RICH_VERSION,
      surfaceId: this.desc.atlasId,
      targetTier: 'core-dom',
      isDevHmr: false,
      isMotionReduced: false,
      themeId: this.themeId,
      activityBarVisible: this.activityBarVisible,
      activityBarLabels: this.showLabels,
      activityBarCompact: this.compactActivityBar,
      sideBarRichTitle: this.richTitle,
      setTheme: (next) => {
        this.themeId = next;
        this.fireThemeChange();
        this.syncChrome();
      },
      toggleActivityBarVisible: () => {
        this.activityBarVisible = !this.activityBarVisible;
        this.fireConfigChange();
        this.syncChrome();
      },
      toggleActivityBarLabels: () => {
        this.setActivityBarLabelsState(!this.showLabels);
      },
      toggleActivityBarCompact: () => {
        this.setActivityBarCompactState(!this.compactActivityBar);
      },
      toggleSideBarRichTitle: () => {
        this.richTitle = !this.richTitle;
        this.fireConfigChange();
        this.syncChrome();
      },
      openCustomizeLayout: (opener) => this.openCustomizeLayout(opener ?? null),
      openQuickPick: (opener, query) => this.openQuickPick(opener ?? null, query ?? ''),
      notify: (msg) => this.notify(msg),
      runCommand: async <T = unknown>(id: string, ...args: unknown[]): Promise<T | undefined> => {
        if (id === VscodeRichCommands.TOGGLE_ACTIVITY_BAR_LABELS || id === VscodeRichCommands.CONTEXT_TOGGLE_ACTIVITY_BAR_LABELS) {
          this.setActivityBarLabelsState(!this.showLabels);
        } else if (id === VscodeRichCommands.ACTIVITY_BAR_SIZE_COMPACT) {
          this.setActivityBarCompactState(true);
        } else if (id === VscodeRichCommands.ACTIVITY_BAR_SIZE_DEFAULT) {
          this.setActivityBarCompactState(false);
        } else if (id === VscodeRichCommands.TOGGLE_ACTIVITY_BAR_VISIBILITY) {
          this.activityBarVisible = !this.activityBarVisible;
          this.fireConfigChange();
          this.syncChrome();
        } else if (id === VscodeRichCommands.TOGGLE_SIDEBAR_RICH_TITLE) {
          this.richTitle = !this.richTitle;
          this.fireConfigChange();
          this.syncChrome();
        } else if (id === VscodeRichCommands.CUSTOMIZE_LAYOUT || id === VscodeRichCommands.SIDEBAR_RICH_PREFERENCES) {
          this.openCustomizeLayout();
        } else if (id === VscodeRichCommands.TOGGLE_SIDEBAR_POSITION) {
          this.sidebarSide = this.sidebarSide === 'left' ? 'right' : 'left';
          this.fireConfigChange();
          this.syncChrome();
        } else if (id === VscodeRichCommands.TOGGLE_SIDEBAR_VISIBILITY) {
          this.sidebarOpen = !this.sidebarOpen;
          this.syncChrome();
        } else if (id === VscodeRichCommands.TOGGLE_PANEL) {
          this.panelOpen = !this.panelOpen;
          this.syncChrome();
        } else if (id === VscodeRichCommands.TOGGLE_AUXILIARY_BAR) {
          this.auxOpen = !this.auxOpen;
          this.syncChrome();
        } else if (id === VscodeRichCommands.SELECT_THEME && typeof args[0] === 'string') {
          this.themeId = args[0] as ThemeId;
          this.fireThemeChange();
          this.syncChrome();
        } else if (id === VscodeRichCommands.QUICK_OPEN || id === VscodeRichCommands.SHOW_COMMANDS) {
          this.openQuickPick(null, id === VscodeRichCommands.SHOW_COMMANDS ? '>' : '');
        }
        return undefined;
      },
      showQuickPick: async (items) => {
        this.openQuickPick();
        return items[0];
      },
      getConfiguration: <T>(key: string, fallback: T): T => {
        if (key === LayoutSettings.ACTIVITY_BAR_SHOW_LABELS) return this.showLabels as unknown as T;
        if (key === LayoutSettings.ACTIVITY_BAR_COMPACT) return this.compactActivityBar as unknown as T;
        if (key === LayoutSettings.SIDE_BAR_RICH_TITLE) return this.richTitle as unknown as T;
        if (key === LayoutSettings.ACTIVITY_BAR_LOCATION) return (this.activityBarVisible ? 'default' : 'hidden') as unknown as T;
        if (key === 'workbench.activityBar.visible') return this.activityBarVisible as unknown as T;
        if (key === LayoutSettings.SIDE_BAR_LOCATION) return this.sidebarSide as unknown as T;
        if (key === LayoutSettings.STATUS_BAR_VISIBLE) return this.statusBarVisible as unknown as T;
        return fallback;
      },
      onDidChangeConfiguration: (_keys, listener) => {
        this.configListeners.add(listener);
        return { dispose: () => this.configListeners.delete(listener) };
      },
      getThemeKind: () => themeIdToKind(this.themeId),
      onDidChangeTheme: (listener) => {
        this.themeListeners.add(listener);
        return { dispose: () => this.themeListeners.delete(listener) };
      },
      getState: (key, fallback) => this.bridgeStorage.get(key) ?? fallback,
      setState: (key, value) => {
        this.bridgeStorage.set(key, value);
      },
      setDirty: (dirty) => {
        if (dirty) this.notify('Unsaved draft changes');
      },
      setAppMode: (fullScreen) => {
        this.sidebarOpen = !fullScreen;
        this.syncChrome();
      },
      mountCodeEditor: (container, options: INativeCodeEditorMountOptions): INativeCodeEditorHandle =>
        mountSimpleCodeEditor(container, options),
      announceAria: (msg) => this.notify(msg),
      logError: (ctx, err) => this.notify(`${ctx}: ${String(err)}`),
    };
  }

  updateDescriptor(next: VscodeRichShellDescriptor): void {
    const prevEditorMount = this.desc.nativeEditorMount;
    this.desc = next;
    this.syncChrome();
    if (next.nativeEditorMount && next.nativeEditorMount !== prevEditorMount) {
      this.mountNativeSlots();
    }
  }

  notify(msg: string): void {
    this.toastText = msg;
    this.renderStatusBar();
  }

  private cycleTheme(): void {
    const idx = ALL_THEME_IDS.indexOf(this.themeId);
    this.themeId = ALL_THEME_IDS[(idx + 1) % ALL_THEME_IDS.length];
    this.fireThemeChange();
    this.syncChrome();
  }

  private makeIconBtn(icon: string, label: string, onClick: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vr-icon-btn';
    btn.setAttribute('aria-label', label);
    btn.title = label;
    btn.appendChild(codiconEl(icon));
    btn.addEventListener('click', onClick);
    return btn;
  }

  private updateIconBtnGlyph(btn: HTMLButtonElement, icon: string, pressed: boolean): void {
    btn.setAttribute('aria-pressed', String(pressed));
    btn.innerHTML = '';
    btn.appendChild(codiconEl(icon));
  }

  /** 1. Official Activity Bar Right-Click Context Menu (`sotanomy/vscode-rich` `ActivityBarCompositeBar.getContextMenuActions`) */
  private buildActivityBarContextMenu(targetActivityId?: string): NativeContextMenuItem[] {
    const visibleItems = this.desc.activityItems.filter((it) => !this.hiddenActivityIds.has(it.id));
    const pinnedCount = visibleItems.length;
    const targetItem = targetActivityId ? this.desc.activityItems.find((it) => it.id === targetActivityId) : undefined;
    const entries: NativeContextMenuItem[] = [];

    if (targetItem) {
      const targetPinned = !this.hiddenActivityIds.has(targetItem.id);
      entries.push({
        id: `hide-direct-${targetItem.id}`,
        label: `Hide '${targetItem.title ?? targetItem.label ?? targetItem.id}'`,
        disabled: !canUnpinActivityContainer(pinnedCount, targetPinned),
        run: () => {
          if (canUnpinActivityContainer(pinnedCount, targetPinned)) {
            this.hiddenActivityIds.add(targetItem.id);
            if (this.desc.activeActivityId === targetItem.id) {
              const fallback = this.desc.activityItems.find((it) => !this.hiddenActivityIds.has(it.id));
              if (fallback) this.desc.onSelectActivity(fallback.id);
            }
            this.syncChrome();
          }
        },
      });
      entries.push({ id: 'ab-sep-target', label: '', separator: true });
    }

    for (const item of this.desc.activityItems) {
      const isPinned = !this.hiddenActivityIds.has(item.id);
      entries.push({
        id: `pin-${item.id}`,
        label: item.title ?? item.label ?? item.id,
        checked: isPinned,
        disabled: !canUnpinActivityContainer(pinnedCount, isPinned),
        run: () => {
          if (isPinned) {
            if (canUnpinActivityContainer(pinnedCount, true)) {
              this.hiddenActivityIds.add(item.id);
            }
          } else {
            this.hiddenActivityIds.delete(item.id);
          }
          this.syncChrome();
        },
      });
    }

    entries.push(
      {
        id: 'ab-accounts',
        label: 'Accounts',
        checked: this.accountsVisible,
        run: () => {
          this.accountsVisible = !this.accountsVisible;
          this.syncChrome();
        },
      },
      { id: 'ab-sep-1', label: '', separator: true },
      {
        id: VscodeRichCommands.CONTEXT_TOGGLE_ACTIVITY_BAR_LABELS,
        label: 'Show Activity Bar Labels',
        checked: this.showLabels && !this.compactActivityBar,
        run: () => this.setActivityBarLabelsState(!this.showLabels),
      },
      {
        id: VscodeRichCommands.ACTIVITY_BAR_SIZE_COMPACT,
        label: 'Compact Activity Bar',
        checked: this.compactActivityBar,
        run: () => this.setActivityBarCompactState(!this.compactActivityBar),
      },
      { id: 'ab-sep-2', label: '', separator: true },
      {
        id: VscodeRichCommands.TOGGLE_ACTIVITY_BAR_VISIBILITY,
        label: 'Hide Activity Bar',
        run: () => {
          this.activityBarVisible = false;
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      {
        id: VscodeRichCommands.TOGGLE_SIDEBAR_POSITION,
        label: `Move Primary Side Bar ${this.sidebarSide === 'left' ? 'Right' : 'Left'}`,
        run: () => {
          this.sidebarSide = this.sidebarSide === 'left' ? 'right' : 'left';
          this.fireConfigChange();
          this.syncChrome();
        },
      },
    );
    return entries;
  }

  /** 2. Official Application Menu (`≡` -> `View > Appearance` / `MenuId.MenubarAppearanceMenu`) */
  private buildApplicationMenu(): NativeContextMenuItem[] {
    return [
      {
        id: 'app-cmd',
        label: 'Command Palette...',
        shortcut: 'F1',
        run: () => this.openQuickPick(this.menuBtnEl, '>'),
      },
      {
        id: 'app-quick',
        label: 'Quick Open File / Icon...',
        shortcut: 'Ctrl+K',
        run: () => this.openQuickPick(this.menuBtnEl, ''),
      },
      {
        id: 'app-layout',
        label: 'Customize Layout...',
        run: () => this.openCustomizeLayout(this.menuBtnEl),
      },
      { id: 'app-sep-1', label: '', separator: true },
      { id: 'app-sec-appearance', label: 'View › Appearance', sectionHeader: true },
      {
        id: 'app-ab-vis',
        label: 'Activity Bar',
        checked: this.activityBarVisible,
        run: () => {
          this.activityBarVisible = !this.activityBarVisible;
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      {
        id: VscodeRichCommands.TOGGLE_ACTIVITY_BAR_LABELS,
        label: 'Show Activity Bar Labels',
        checked: this.showLabels && !this.compactActivityBar,
        run: () => this.setActivityBarLabelsState(!this.showLabels),
      },
      {
        id: 'app-ab-compact',
        label: 'Compact Activity Bar',
        checked: this.compactActivityBar,
        run: () => this.setActivityBarCompactState(!this.compactActivityBar),
      },
      {
        id: VscodeRichCommands.TOGGLE_SIDEBAR_RICH_TITLE,
        label: 'Rich Primary Side Bar Title',
        checked: this.richTitle,
        run: () => {
          this.richTitle = !this.richTitle;
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      {
        id: 'app-sb-vis',
        label: 'Primary Side Bar',
        checked: this.sidebarOpen,
        shortcut: 'Ctrl+B',
        run: () => {
          this.sidebarOpen = !this.sidebarOpen;
          this.syncChrome();
        },
      },
      {
        id: 'app-aux-vis',
        label: 'Secondary Side Bar',
        checked: this.auxOpen,
        shortcut: 'Ctrl+Alt+B',
        run: () => {
          this.auxOpen = !this.auxOpen;
          this.syncChrome();
        },
      },
      {
        id: 'app-panel-vis',
        label: 'Panel',
        checked: this.panelOpen,
        shortcut: 'Ctrl+J',
        run: () => {
          this.panelOpen = !this.panelOpen;
          this.syncChrome();
        },
      },
      {
        id: 'app-status-vis',
        label: 'Status Bar',
        checked: this.statusBarVisible,
        run: () => {
          this.statusBarVisible = !this.statusBarVisible;
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      {
        id: 'app-move-sb',
        label: `Move Primary Side Bar ${this.sidebarSide === 'left' ? 'Right' : 'Left'}`,
        run: () => {
          this.sidebarSide = this.sidebarSide === 'left' ? 'right' : 'left';
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      { id: 'app-sep-2', label: '', separator: true },
      {
        id: 'app-theme',
        label: `Color Theme (${this.themeId})...`,
        shortcut: 'Ctrl+K Ctrl+T',
        run: () => this.openQuickPick(this.menuBtnEl, 'Color Theme'),
      },
      {
        id: 'app-switch-atlas',
        label: 'Switch GUI3 Atlas...',
        run: () => this.openQuickPick(this.menuBtnEl, 'Open Atlas'),
      },
    ];
  }

  /** 3. Official Bottom-of-Rail Manage Gear (`⚙`) Menu */
  private buildManageMenu(): NativeContextMenuItem[] {
    return [
      {
        id: 'm-cmd',
        label: 'Command Palette...',
        shortcut: 'F1',
        run: () => this.openQuickPick(this.gearBtnEl, '>'),
      },
      { id: 'm-sep-1', label: '', separator: true },
      {
        id: 'm-ab-labels',
        label: 'Show Activity Bar Labels',
        checked: this.showLabels && !this.compactActivityBar,
        run: () => this.setActivityBarLabelsState(!this.showLabels),
      },
      {
        id: 'm-ab-compact',
        label: 'Compact Activity Bar',
        checked: this.compactActivityBar,
        run: () => this.setActivityBarCompactState(!this.compactActivityBar),
      },
      {
        id: 'm-sb-rich',
        label: 'Rich Primary Side Bar Title',
        checked: this.richTitle,
        run: () => {
          this.richTitle = !this.richTitle;
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      {
        id: 'm-layout',
        label: 'Customize Layout...',
        run: () => this.openCustomizeLayout(this.gearBtnEl),
      },
      { id: 'm-sep-2', label: '', separator: true },
      ...ALL_THEME_IDS.map((tid) => ({
        id: `m-theme-${tid}`,
        label: `Theme: ${VSCODE_THEMES[tid]?.label ?? tid}`,
        checked: this.themeId === tid,
        run: () => {
          this.themeId = tid;
          this.fireThemeChange();
          this.syncChrome();
        },
      })),
    ];
  }

  /** 4. Official `sotanomy/vscode-rich` `SidebarPart.showRichTitleMenu` (`<Workspace> ⌄`) */
  private buildRichSidebarMenu(): NativeContextMenuItem[] {
    const viewItems: NativeContextMenuItem[] = this.desc.activityItems
      .filter((it) => !this.hiddenActivityIds.has(it.id))
      .map((it) => ({
        id: `sb-switch-${it.id}`,
        label: it.title ?? it.label ?? it.id,
        checked: it.id === this.desc.activeActivityId,
        run: () => {
          this.hiddenActivityIds.delete(it.id);
          this.desc.onSelectActivity(it.id);
          this.syncChrome();
        },
      }));
    return [
      ...viewItems,
      { id: 'sb-sep-1', label: '', separator: true },
      {
        id: 'sb-open-atlas',
        label: 'Switch Workspace / Open Atlas...',
        run: () => this.openQuickPick(null, 'Open Atlas'),
      },
      {
        id: 'sb-customize-layout',
        label: 'Workspace Layout Settings...',
        run: () => this.openCustomizeLayout(),
      },
      { id: 'sb-sep-2', label: '', separator: true },
      {
        id: 'sb-rich-toggle',
        label: 'Rich Sidebar Title',
        checked: this.richTitle,
        run: () => {
          this.richTitle = !this.richTitle;
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      {
        id: 'sb-labels-toggle',
        label: 'Show Activity Bar Labels',
        checked: this.showLabels && !this.compactActivityBar,
        run: () => this.setActivityBarLabelsState(!this.showLabels),
      },
    ];
  }

  /** Native VS Code Context Menu (`IContextMenuService.showContextMenu`) */
  openContextMenu(
    x: number,
    y: number,
    ariaLabel: string,
    entries: readonly NativeContextMenuItem[],
    opener: HTMLElement | null = null,
  ): void {
    this.closeContextMenu(false);
    this.openerEl = opener ?? (document.activeElement as HTMLElement | null);
    this.activeContextEl = mountNativeContextMenuDom({
      root: this.root,
      x,
      y,
      ariaLabel,
      entries,
      onClose: (restoreFocus) => this.closeContextMenu(restoreFocus),
    });
  }

  closeContextMenu(restoreFocus = true): void {
    if (!this.activeContextEl) return;
    this.activeContextEl.remove();
    this.activeContextEl = null;
    if (restoreFocus && this.openerEl && typeof this.openerEl.focus === 'function') {
      const target = this.openerEl;
      this.openerEl = null;
      queueMicrotask(() => target.focus());
    }
  }

  /** Stock VS Code `Customize Layout...` Dialog (`codicon-layout` in top-right of Title Bar) */
  openCustomizeLayout(opener: HTMLElement | null = null): void {
    this.closeContextMenu(false);
    if (this.quickOpenVisible) this.closeQuickPick();
    this.closeCustomizeLayout(false);
    this.openerEl = opener ?? (document.activeElement as HTMLElement | null);
    this.activeLayoutBackdropEl = mountCustomizeLayoutDialogDom({
      root: this.root,
      makeCloseBtn: (onClose) => this.makeIconBtn('close', 'Close Customize Layout (Escape)', onClose),
      onClose: () => this.closeCustomizeLayout(),
      getState: () => ({
        sidebarSide: this.sidebarSide,
        activityBarVisible: this.activityBarVisible,
        showLabels: this.showLabels,
        compactActivityBar: this.compactActivityBar,
        richTitle: this.richTitle,
        sidebarOpen: this.sidebarOpen,
        auxOpen: this.auxOpen,
        panelOpen: this.panelOpen,
        statusBarVisible: this.statusBarVisible,
        themeId: this.themeId,
      }),
      toggleActivityBar: () => {
        this.activityBarVisible = !this.activityBarVisible;
        this.fireConfigChange();
        this.syncChrome();
      },
      toggleActivityBarLabels: () => this.setActivityBarLabelsState(!this.showLabels),
      toggleCompactActivityBar: () => this.setActivityBarCompactState(!this.compactActivityBar),
      toggleRichTitle: () => {
        this.richTitle = !this.richTitle;
        this.fireConfigChange();
        this.syncChrome();
      },
      toggleSidebar: () => {
        this.sidebarOpen = !this.sidebarOpen;
        this.syncChrome();
      },
      toggleAux: () => {
        this.auxOpen = !this.auxOpen;
        this.syncChrome();
      },
      togglePanel: () => {
        this.panelOpen = !this.panelOpen;
        this.syncChrome();
      },
      toggleStatusBar: () => {
        this.statusBarVisible = !this.statusBarVisible;
        this.fireConfigChange();
        this.syncChrome();
      },
      setSidebarSide: (pos) => {
        this.sidebarSide = pos;
        this.fireConfigChange();
        this.syncChrome();
      },
      setTheme: (tid) => {
        this.themeId = tid;
        this.fireThemeChange();
        this.syncChrome();
      },
    });
  }

  closeCustomizeLayout(restoreFocus = true): void {
    if (!this.activeLayoutBackdropEl) return;
    this.activeLayoutBackdropEl.remove();
    this.activeLayoutBackdropEl = null;
    if (restoreFocus && this.openerEl && typeof this.openerEl.focus === 'function') {
      const target = this.openerEl;
      this.openerEl = null;
      queueMicrotask(() => target.focus());
    }
  }

  private applyCoreVscodeTokens(): void {
    const tokens = buildVscodeCoreTokenMap(this.themeId);
    const rootDoc = document.documentElement;
    rootDoc.setAttribute('data-gui3-theme', this.themeId);
    for (const [k, v] of Object.entries(tokens)) {
      this.root.style.setProperty(k, v);
      rootDoc.style.setProperty(k, v);
    }
  }

  private syncChrome(): void {
    this.applyCoreVscodeTokens();
    this.cmdCenterLabelEl.textContent = `${this.desc.atlasTitle} — ${this.desc.commandCenterPlaceholder}`;
    this.bodyEl.classList.toggle('sidebar-right', this.sidebarSide === 'right');

    const visibleItems = this.desc.activityItems.filter((it) => !this.hiddenActivityIds.has(it.id));
    const showAb = this.activityBarVisible && visibleItems.length > 0;
    const labeled = this.showLabels && !this.compactActivityBar;
    this.activitybarEl.hidden = !showAb;
    this.activitybarEl.className = `part activitybar ${this.sidebarSide}${labeled ? ' labeled' : ''}${this.compactActivityBar ? ' compact' : ''}`;
    this.activitybarEl.setAttribute('data-labels', labeled ? 'on' : 'off');
    this.accBtnEl.hidden = !this.accountsVisible;

    this.sidebarEl.className = `part sidebar ${this.sidebarSide} pane-composite-part${this.richTitle ? ' rich-title' : ''}`;
    this.sidebarEl.hidden = !this.sidebarOpen;
    this.auxEl.hidden = !this.auxOpen;
    const showPanel = this.panelOpen && this.desc.bottomTabs.length > 0;
    this.panelEl.hidden = !showPanel;
    this.statusbarEl.hidden = !this.statusBarVisible;

    this.updateIconBtnGlyph(this.btnToggleSbEl, this.sidebarOpen ? 'layout-sidebar-left' : 'layout-sidebar-left-off', this.sidebarOpen);
    this.updateIconBtnGlyph(this.btnTogglePanelEl, showPanel ? 'layout-panel' : 'layout-panel-off', showPanel);
    this.updateIconBtnGlyph(this.btnToggleAuxEl, this.auxOpen ? 'layout-sidebar-right' : 'layout-sidebar-right-off', this.auxOpen);

    this.sbTitleTextEl.textContent = this.richTitle ? this.desc.atlasTitle : this.desc.sidebarTitle;
    this.sbFilterInput.placeholder = this.desc.treeFilterPlaceholder || 'Filter explorer...';
    this.sbFilterInput.setAttribute('aria-label', this.desc.treeFilterPlaceholder || 'Filter explorer');
    this.auxTitleEl.textContent = this.desc.inspectorTitle || 'Inspector';

    this.renderActivityBar(visibleItems, labeled);
    this.renderSidebarGroups();
    this.renderEditorTabsAndBreadcrumbs();
    this.renderPanelTabs();
    this.renderStatusBar();
  }

  private renderActivityBar(visibleItems: readonly AtlasActivityItem[], labeled: boolean): void {
    this.abTopEl.innerHTML = '';
    const buttons: HTMLButtonElement[] = [];
    visibleItems.forEach((item, idx) => {
      const isActive = this.sidebarOpen && item.id === this.desc.activeActivityId;
      const rail = resolveActivityRailLabel(item.title ?? item.label ?? item.id, item.railLabel);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `vr-ab-item action-item icon activity-item${labeled ? ' labeled has-label' : ''}${isActive ? ' checked' : ''}`;
      btn.setAttribute('data-activity-id', item.id);
      btn.setAttribute('aria-label', rail.accessibleName);
      btn.setAttribute('aria-pressed', String(isActive));
      if (!labeled || rail.shortened || item.badge !== undefined) {
        btn.title = item.title ?? item.label ?? item.id;
      }
      btn.tabIndex = item.id === this.desc.activeActivityId || (idx === 0 && !visibleItems.some((v) => v.id === this.desc.activeActivityId)) ? 0 : -1;

      const chip = document.createElement('span');
      chip.className = 'vr-ab-pill action-label activity-chip';
      chip.appendChild(codiconEl(item.icon || 'symbol-misc'));
      btn.appendChild(chip);

      if (labeled) {
        const lbl = document.createElement('span');
        lbl.className = 'activity-label';
        lbl.setAttribute('data-vscode-rich-role', 'activity-item-label');
        lbl.setAttribute('aria-hidden', 'true');
        lbl.textContent = rail.label;
        btn.appendChild(lbl);
      }

      const numBadge = typeof item.badge === 'number' ? item.badge : Number.parseInt(String(item.badge ?? ''), 10);
      if (Number.isFinite(numBadge) && numBadge > 0) {
        const b = document.createElement('span');
        b.className = 'vr-ab-badge badge';
        b.textContent = formatActivityBadgeCount(numBadge);
        btn.appendChild(b);
      }

      btn.addEventListener('click', () => {
        if (item.id === this.desc.activeActivityId) {
          this.sidebarOpen = !this.sidebarOpen;
          this.syncChrome();
        } else {
          this.sidebarOpen = true;
          this.desc.onSelectActivity(item.id);
          this.syncChrome();
        }
      });
      btn.addEventListener('keydown', (e) => {
        const n = visibleItems.length;
        if (!n) return;
        let next = -1;
        if (e.key === 'ArrowDown') next = (idx + 1) % n;
        else if (e.key === 'ArrowUp') next = (idx + n - 1) % n;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = n - 1;
        if (next >= 0) {
          e.preventDefault();
          buttons[next]?.focus();
        }
      });
      buttons.push(btn);
      this.abTopEl.appendChild(btn);
    });
  }

  private renderSidebarGroups(): void {
    const activeActivity = this.desc.activityItems.find((a) => a.id === this.desc.activeActivityId);
    const rawGroups = activeActivity?.treeGroups ?? this.desc.treeGroups;
    renderSidebarTreeGroupsDom({
      container: this.sbPaneViewEl,
      rawGroups,
      filterQuery: this.treeFilter,
      selectedTreeItemId: this.desc.selectedTreeItemId,
      collapsedGroups: this.collapsedGroups,
      initializedGroups: this.initializedGroups,
      expandedTreeNodes: this.expandedTreeNodes,
      initializedTreeNodes: this.initializedTreeNodes,
      uncappedFolders: this.uncappedFolders,
      onSelectTreeItem: (id) => this.desc.onSelectTreeItem(id),
      onRerender: () => this.renderSidebarGroups(),
    });
  }
  private renderEditorTabsAndBreadcrumbs(): void {
    this.tabsListEl.innerHTML = '';
    const seen = new Set<string>();
    const allTabs = [...this.desc.editorTabs, ...(this.desc.openableTabs ?? []).filter((t) => t.id === this.desc.activeTabId)]
      .filter((t) => !seen.has(t.id) && seen.add(t.id));

    if (allTabs.length > 0) {
      this.tabsListEl.setAttribute('role', 'tablist');
    } else {
      this.tabsListEl.removeAttribute('role');
    }

    allTabs.forEach((tab) => {
      const active = tab.id === this.desc.activeTabId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vr-tab';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(active));
      btn.setAttribute('data-tab-id', tab.id);
      btn.tabIndex = active ? 0 : -1;
      btn.appendChild(codiconEl(tab.icon || 'file-code'));
      const txt = document.createElement('span');
      txt.textContent = tab.label;
      btn.appendChild(txt);
      btn.addEventListener('click', () => this.desc.onSelectTab(tab.id));
      this.tabsListEl.appendChild(btn);
    });

    this.breadcrumbsEl.innerHTML = '';
    const activeTab = allTabs.find((t) => t.id === this.desc.activeTabId);
    const crumbs = [...this.desc.breadcrumbs, ...(activeTab && !this.desc.breadcrumbs.includes(activeTab.label) ? [activeTab.label] : [])];
    crumbs.forEach((c, idx) => {
      if (idx > 0) this.breadcrumbsEl.appendChild(codiconEl('chevron-right'));
      const s = document.createElement('span');
      s.textContent = c;
      this.breadcrumbsEl.appendChild(s);
    });
  }

  private renderPanelTabs(): void {
    this.panelTabsEl.innerHTML = '';
    if (this.desc.bottomTabs.length > 0) {
      this.panelTabsEl.setAttribute('role', 'tablist');
    } else {
      this.panelTabsEl.removeAttribute('role');
    }
    this.desc.bottomTabs.forEach((bt) => {
      const active = bt.id === this.desc.activeBottomTabId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vr-panel-tab';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(active));
      btn.textContent = bt.label;
      btn.addEventListener('click', () => this.desc.onSelectBottomTab(bt.id));
      this.panelTabsEl.appendChild(btn);
    });
  }

  private renderStatusBar(): void {
    this.statusLeftEl.innerHTML = '';
    this.statusRightEl.innerHTML = '';

    const corePill = document.createElement('button');
    corePill.type = 'button';
    corePill.className = 'vr-status-item';
    corePill.append(codiconEl('vm'), document.createTextNode(`vscode-rich ${VSCODE_RICH_VERSION}`));
    corePill.title = 'Open Customize Layout & vscode-rich Settings';
    corePill.addEventListener('click', () => this.openCustomizeLayout(corePill));
    this.statusLeftEl.appendChild(corePill);

    for (const item of this.desc.statusLeftItems ?? []) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vr-status-item';
      b.append(codiconEl(item.icon || 'info'), document.createTextNode(item.text));
      if (item.onClick) b.addEventListener('click', item.onClick);
      this.statusLeftEl.appendChild(b);
    }

    if (this.toastText) {
      const t = document.createElement('span');
      t.className = 'vr-status-item';
      t.textContent = this.toastText;
      this.statusRightEl.appendChild(t);
    }

    const pkgSpan = document.createElement('button');
    pkgSpan.type = 'button';
    pkgSpan.className = 'vr-status-item';
    pkgSpan.title = 'Select Color Theme (--vscode-*)';
    pkgSpan.textContent = `${this.desc.packageBadge} · ${this.themeId}`;
    pkgSpan.addEventListener('click', () => this.openQuickPick(pkgSpan, 'Color Theme'));
    this.statusRightEl.appendChild(pkgSpan);
  }

  private filteredQuickItems(): { label: string; detail: string; run: () => void }[] {
    const all: { label: string; detail: string; run: () => void }[] = [
      {
        label: `View: Toggle Activity Bar Labels (${this.showLabels && !this.compactActivityBar ? 'ON · 64px Labeled Rail' : 'OFF · 48px Stock Rail'})`,
        detail: `${VscodeRichCommands.TOGGLE_ACTIVITY_BAR_LABELS} · ${LayoutSettings.ACTIVITY_BAR_SHOW_LABELS}`,
        run: () => this.setActivityBarLabelsState(!this.showLabels),
      },
      {
        label: `View: Toggle Compact Activity Bar (${this.compactActivityBar ? 'ON · 36px' : 'OFF'})`,
        detail: LayoutSettings.ACTIVITY_BAR_COMPACT,
        run: () => this.setActivityBarCompactState(!this.compactActivityBar),
      },
      {
        label: `View: Toggle Activity Bar Visibility (${this.activityBarVisible ? 'Visible' : 'Hidden'})`,
        detail: VscodeRichCommands.TOGGLE_ACTIVITY_BAR_VISIBILITY,
        run: () => {
          this.activityBarVisible = !this.activityBarVisible;
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      {
        label: `View: Toggle Rich Primary Side Bar Title (${this.richTitle ? '44px Rich' : '35px Stock'})`,
        detail: `${VscodeRichCommands.TOGGLE_SIDEBAR_RICH_TITLE} · ${LayoutSettings.SIDE_BAR_RICH_TITLE}`,
        run: () => {
          this.richTitle = !this.richTitle;
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      {
        label: 'View: Customize Layout...',
        detail: VscodeRichCommands.CUSTOMIZE_LAYOUT,
        run: () => queueMicrotask(() => this.openCustomizeLayout()),
      },
      {
        label: `View: Move Primary Side Bar ${this.sidebarSide === 'left' ? 'Right' : 'Left'}`,
        detail: VscodeRichCommands.TOGGLE_SIDEBAR_POSITION,
        run: () => {
          this.sidebarSide = this.sidebarSide === 'left' ? 'right' : 'left';
          this.fireConfigChange();
          this.syncChrome();
        },
      },
      ...ALL_THEME_IDS.map((tid) => ({
        label: `Preferences: Color Theme — ${VSCODE_THEMES[tid]?.label ?? tid}`,
        detail: tid === this.themeId ? `${tid} (Active)` : tid,
        run: () => {
          this.themeId = tid;
          this.fireThemeChange();
          this.syncChrome();
        },
      })),
      ...this.desc.quickOpenItems.map((q) => ({
        label: q.label,
        detail: String(q.detail ?? q.badge ?? this.desc.atlasTitle),
        run: () => q.onSelect(),
      })),
      ...GUI3_V0130_ATLAS_ROUTES.filter((r) => r.id !== this.desc.atlasId).map((r) => ({
        label: `Open Atlas: ${r.title}`,
        detail: r.pagesRoute,
        run: () => {
          window.location.assign(resolveAtlasHref(r.id, this.themeId));
        },
      })),
    ];
    const raw = this.quickQuery.trim();
    const q = (raw.startsWith('>') ? raw.slice(1) : raw).trim().toLowerCase();
    return q ? all.filter((i) => `${i.label} ${i.detail}`.toLowerCase().includes(q)) : all;
  }

  /** Native Quick Open / Command Palette Dialog (`Ctrl+K` / `Ctrl+Shift+P` / `F1` — DOM-detached when closed) */
  openQuickPick(opener: HTMLElement | null = null, initialQuery = ''): void {
    this.closeContextMenu(false);
    this.closeCustomizeLayout(false);
    this.closeQuickPick(false);

    this.openerEl = opener ?? (document.activeElement as HTMLElement | null);
    this.quickOpenVisible = true;
    this.quickQuery = initialQuery;
    this.quickIndex = 0;

    const backdrop = document.createElement('div');
    backdrop.className = 'vr-quickopen-backdrop';
    const dialog = document.createElement('div');
    dialog.className = 'vr-quickopen-dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', 'Quick Open');

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'vr-quickopen-input';
    input.setAttribute('aria-label', 'Quick Open Input');
    input.placeholder = 'Type to search files, icons, Atlases, or > for commands (e.g. Toggle Activity Bar Labels)...';
    input.value = initialQuery;

    const list = document.createElement('div');
    list.className = 'vr-quickopen-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Quick Open Results');

    dialog.append(input, list);
    backdrop.appendChild(dialog);
    backdrop.addEventListener('mousedown', (e) => {
      if (e.target === backdrop) this.closeQuickPick();
    });

    input.addEventListener('input', () => {
      this.quickQuery = input.value;
      this.quickIndex = 0;
      this.renderQuickOpenList();
    });
    input.addEventListener('keydown', (e) => {
      const items = this.filteredQuickItems();
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this.closeQuickPick();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.quickIndex = items.length ? (this.quickIndex + 1) % items.length : 0;
        this.renderQuickOpenList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.quickIndex = items.length ? (this.quickIndex + items.length - 1) % items.length : 0;
        this.renderQuickOpenList();
      } else if (e.key === 'Enter' && items[this.quickIndex]) {
        e.preventDefault();
        const chosen = items[this.quickIndex];
        this.closeQuickPick();
        chosen.run();
      }
    });

    this.root.appendChild(backdrop);
    this.activeQuickBackdropEl = backdrop;
    this.activeQuickInputEl = input;
    this.activeQuickListEl = list;
    this.renderQuickOpenList();
    queueMicrotask(() => input.focus());
  }

  closeQuickPick(restoreFocus = true): void {
    this.quickOpenVisible = false;
    if (this.activeQuickBackdropEl) {
      this.activeQuickBackdropEl.remove();
      this.activeQuickBackdropEl = null;
      this.activeQuickInputEl = null;
      this.activeQuickListEl = null;
    }
    if (restoreFocus) {
      const target = this.openerEl;
      this.openerEl = null;
      if (target && typeof target.focus === 'function') {
        queueMicrotask(() => target.focus());
      }
    }
  }

  private renderQuickOpenList(): void {
    if (!this.activeQuickListEl) return;
    this.activeQuickListEl.innerHTML = '';
    const items = this.filteredQuickItems();
    items.slice(0, 60).forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vr-quickopen-row';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === this.quickIndex));
      const left = document.createElement('span');
      left.className = 'ip-ellipsis';
      left.textContent = item.label;
      const right = document.createElement('span');
      right.className = 'ip-muted ip-small';
      right.textContent = item.detail;
      btn.append(left, right);
      btn.addEventListener('click', () => {
        this.closeQuickPick();
        item.run();
      });
      this.activeQuickListEl?.appendChild(btn);
    });
  }

  private mountNativeSlots(): void {
    this.nativeSlotStore.clear();
    const bridge = this.getBridge();
    if (this.desc.nativeEditorMount) {
      this.slots.editorBody.innerHTML = '';
      const res = this.desc.nativeEditorMount(this.slots.editorBody, bridge);
      if (typeof res === 'function') this.nativeSlotStore.addFn(res);
      else if (res && typeof res.dispose === 'function') this.nativeSlotStore.add(res);
    }
  }

  dispose(): void {
    this.closeContextMenu(false);
    this.closeCustomizeLayout(false);
    this.closeQuickPick(false);
    this.nativeSlotStore.dispose();
    this.store.dispose();
    this.root.remove();
  }
}
