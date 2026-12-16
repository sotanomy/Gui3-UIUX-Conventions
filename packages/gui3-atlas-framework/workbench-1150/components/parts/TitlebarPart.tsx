import React, { useEffect, useRef, useState } from 'react';
import { CODEOSS_MECHANICS, Codicon, VSCODE_THEMES } from '../../tokens';
import { ContextMenuRequest, MenuEntry, QuickInputPrefix, ShellLayoutState } from '../../types';
import { UicTag } from '../primitives';
import { DesktopWindowControls } from './DesktopWindowControls';

export interface TitlebarPartProps {
  layout: ShellLayoutState;
  activeEditorTitle: string;
  commandCenterTitle?: string;
  activeEditorDirty?: boolean;
  anyDirty?: boolean;
  activeGroupId?: string;
  debuggingActive?: boolean;
  notificationCount?: number;
  doNotDisturb?: boolean;
  partFocused?: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onGoBack: () => void;
  onGoForward: () => void;
  onOpenQuickInput: (prefix: QuickInputPrefix) => void;
  onOpenCustomizeLayout: () => void;
  onToggleChatAux: () => void;
  onToggleNotifications?: () => void;
  onMinimizeWindow: () => void;
  onToggleMaximizeWindow: () => void;
  onRequestCloseWindow: () => void;
  onUpdateLayout: (patch: Partial<ShellLayoutState>) => void;
  onMenuAction: (action: string) => void;
  onContextMenu: (req: ContextMenuRequest) => void;
}

export const TOP_MENUS = ['File', 'Edit', 'Selection', 'View', 'Go', 'Run', 'Terminal', 'Help'] as const;

export const buildApplicationMenuEntries = (
  topMenu: string,
  layout: ShellLayoutState,
  canGoBack: boolean,
  canGoForward: boolean,
  debuggingActive: boolean
): MenuEntry[] => {
  switch (topMenu) {
    case 'File':
      return [
        { id: 'f-new', label: 'New Text File', mnemonic: 'N', shortcut: ['Ctrl+N'], action: 'new-tab' },
        { id: 'f-new-win', label: 'Move Editor into New Auxiliary Window', mnemonic: 'W', shortcut: ['Ctrl+K O'], action: 'new-aux-window' },
        { id: 'f-agents-win', label: 'Open Agents Window (1.150.0)', action: 'toggle-agents-window' },
        { id: 'f-reopen', label: 'Reopen Closed Editor', mnemonic: 'R', shortcut: ['Ctrl+Shift+T'], action: 'reopen-closed-tab' },
        { id: 'f-split', label: 'Split Editor Right', mnemonic: 'S', shortcut: ['Ctrl+\\'], action: 'split-right' },
        { id: 'f-sep1', label: '', separator: true },
        { id: 'f-save-dlg', label: 'Save...', mnemonic: 'S', shortcut: ['Ctrl+S'], action: 'dialog-save' },
        {
          id: 'f-prefs',
          label: 'Preferences',
          submenu: [
            { id: 'fp-theme', label: 'Color Theme...', shortcut: ['Ctrl+K Ctrl+T'], action: 'quick-themes' },
            {
              id: 'fp-icons',
              label: 'File Icon Theme',
              submenu: [
                { id: 'fpi-seti', label: 'Seti (Visual Studio Code)', checked: layout.fileIconTheme === 'vs-seti', action: 'file-icons:vs-seti' },
                { id: 'fpi-min', label: 'Minimal (Visual Studio Code)', checked: layout.fileIconTheme === 'vs-minimal', action: 'file-icons:vs-minimal' },
                { id: 'fpi-none', label: 'None', checked: layout.fileIconTheme === 'none', action: 'file-icons:none' },
              ],
            },
            { id: 'fp-sep', label: '', separator: true },
            { id: 'fp-controls', label: 'Desktop 1.150.0 (Craft Anything + REA) Dossier', action: 'open-controls-tab' },
          ],
        },
        { id: 'f-sep2', label: '', separator: true },
        { id: 'f-close', label: 'Close Editor', mnemonic: 'C', shortcut: ['Ctrl+W'], action: 'close-active-tab' },
        { id: 'f-exit', label: layout.desktopPlatform === 'mac' ? 'Quit Code - OSS' : 'Exit', action: 'request-window-close' },
      ];
    case 'Edit':
      return [
        { id: 'e-search', label: 'Find in Files', mnemonic: 'F', shortcut: ['Ctrl+Shift+F'], action: 'focus-search' },
        { id: 'e-tree-find', label: 'Find in Explorer Tree', mnemonic: 'T', shortcut: ['/'], action: 'tree-find' },
        { id: 'e-controls', label: 'Desktop 1.150.0 & CodeOSS-UIUX-Cores', mnemonic: 'U', action: 'open-controls-tab' },
      ];
    case 'Selection':
      return [
        { id: 's-multi', label: 'Command Palette...', mnemonic: 'C', shortcut: ['F1'], action: 'quick-commands' },
        { id: 's-compact', label: 'Compact Single-Child Folders', checked: layout.compactFolders, action: 'toggle-compact-folders' },
        { id: 's-sticky', label: 'Explorer Sticky Scroll', checked: layout.treeStickyScroll, action: 'toggle-tree-sticky' },
      ];
    case 'View':
      return [
        { id: 'v-cmd', label: 'Command Palette...', mnemonic: 'C', shortcut: ['F1'], action: 'quick-commands' },
        { id: 'v-open', label: 'Open View...', mnemonic: 'O', action: 'quick-views' },
        { id: 'v-agents', label: 'Switch to Desktop Agents Window (1.150.0)', action: 'toggle-agents-window' },
        { id: 'v-sep1', label: '', separator: true },
        {
          id: 'v-app',
          label: 'Appearance',
          mnemonic: 'A',
          submenu: [
            {
              id: 'va-plat',
              label: 'Desktop OS / Target Frame',
              submenu: [
                { id: 'vap-win', label: 'Desktop Windows (138px Caption, Dark 2026)', checked: layout.desktopPlatform === 'windows', action: 'platform:windows' },
                { id: 'vap-mac', label: 'Desktop macOS (70px Traffic Lights)', checked: layout.desktopPlatform === 'mac', action: 'platform:mac' },
                { id: 'vap-lnx', label: 'Desktop Linux (Custom Caption)', checked: layout.desktopPlatform === 'linux', action: 'platform:linux' },
                { id: 'vap-web', label: 'Web vscode.dev (Light 2026, Compact Menu)', checked: layout.desktopPlatform === 'web', action: 'platform:web' },
              ],
            },
            { id: 'va-aot', label: 'Always on Top (Desktop)', checked: layout.windowAlwaysOnTop, action: 'toggle-always-on-top' },
            { id: 'va-frost', label: 'Frosted Glass Overlays (frostedGlass.css)', checked: layout.frostedGlassEnabled, action: 'toggle-frosted-glass' },
            { id: 'va-zen', label: 'Zen Mode', checked: layout.zenMode, shortcut: ['Ctrl+K Z'], action: 'toggle-zen' },
            { id: 'va-center', label: 'Centered Layout', checked: layout.centeredEditorLayout, action: 'toggle-centered' },
            { id: 'va-sep1', label: '', separator: true },
            {
              id: 'va-mb',
              label: 'Menu Bar',
              submenu: [
                { id: 'vamb-cls', label: 'Classic (Desktop Default)', checked: layout.menuBarVisibility === 'classic', action: 'menubar:classic' },
                { id: 'vamb-cmp', label: 'Compact (Activity Bar Hamburger)', checked: layout.menuBarVisibility === 'compact', action: 'menubar:compact' },
                { id: 'vamb-hid', label: 'Hidden', checked: layout.menuBarVisibility === 'hidden', action: 'menubar:hidden' },
              ],
            },
            { id: 'va-cc', label: 'Command Center', checked: layout.commandCenterVisible, action: 'toggle-command-center' },
            { id: 'va-sb', label: 'Primary Side Bar', checked: layout.sidebarVisible, shortcut: ['Ctrl+B'], action: 'toggle-sidebar' },
            { id: 'va-aux', label: 'Secondary Side Bar', checked: layout.auxBarVisible, shortcut: ['Ctrl+Alt+B'], action: 'toggle-auxbar' },
            { id: 'va-pnl', label: 'Panel', checked: layout.panelVisible, shortcut: ['Ctrl+J'], action: 'toggle-panel' },
            { id: 'va-ed', label: 'Editor Area', checked: layout.editorVisible, action: 'toggle-editor-area' },
            { id: 'va-sts', label: 'Status Bar', checked: layout.statusBarVisible, action: 'toggle-statusbar' },
            { id: 'va-bnr', label: 'Emergency / Restricted Alert Banner', checked: layout.bannerVisible, action: 'toggle-banner' },
            { id: 'va-ab-lbl', label: 'Activity Bar Labels', checked: layout.activityBarLabels, action: 'toggle-activitybar-labels' },
            { id: 'va-ab-cmp', label: 'Compact Activity Bar Icons', checked: layout.activityBarCompact, action: 'toggle-activitybar-compact' },
            {
              id: 'va-ab-pos',
              label: 'Activity Bar Position',
              submenu: [
                { id: 'abp-side', label: 'Default (Side)', checked: layout.activityBarLocation === 'side', action: 'activitybar-loc:side' },
                { id: 'abp-top', label: 'Top', checked: layout.activityBarLocation === 'top', action: 'activitybar-loc:top' },
                { id: 'abp-bot', label: 'Bottom', checked: layout.activityBarLocation === 'bottom', action: 'activitybar-loc:bottom' },
                { id: 'abp-hid', label: 'Hidden', checked: layout.activityBarLocation === 'hidden', action: 'activitybar-loc:hidden' },
              ],
            },
            {
              id: 'va-pnl-pos',
              label: 'Panel Position',
              submenu: [
                { id: 'pnp-bot', label: 'Bottom', checked: layout.panelPosition === 'bottom', action: 'panel-pos:bottom' },
                { id: 'pnp-top', label: 'Top', checked: layout.panelPosition === 'top', action: 'panel-pos:top' },
                { id: 'pnp-left', label: 'Left', checked: layout.panelPosition === 'left', action: 'panel-pos:left' },
                { id: 'pnp-right', label: 'Right', checked: layout.panelPosition === 'right', action: 'panel-pos:right' },
              ],
            },
            {
              id: 'va-pnl-aln',
              label: 'Align Panel',
              submenu: [
                { id: 'pna-ctr', label: 'Center', checked: layout.panelAlignment === 'center', action: 'panel-align:center' },
                { id: 'pna-jst', label: 'Justify', checked: layout.panelAlignment === 'justify', action: 'panel-align:justify' },
                { id: 'pna-lft', label: 'Left', checked: layout.panelAlignment === 'left', action: 'panel-align:left' },
                { id: 'pna-rgt', label: 'Right', checked: layout.panelAlignment === 'right', action: 'panel-align:right' },
              ],
            },
            {
              id: 'va-density',
              label: 'Layout Density',
              submenu: [
                { id: 'ld-def', label: 'Default (Floating Cards)', checked: layout.layoutDensity === 'default', action: 'density:default' },
                { id: 'ld-cmp', label: 'Compact (Joined Seams)', checked: layout.layoutDensity === 'compact', action: 'density:compact' },
              ],
            },
            {
              id: 'va-tabstyle',
              label: 'Modern Tab Style',
              submenu: [
                { id: 'ts-conn', label: 'Connected Tabs', checked: layout.editorTabStyle === 'connected', action: 'tab-style:connected' },
                { id: 'ts-pill', label: 'Pill Tabs', checked: layout.editorTabStyle === 'pill', action: 'tab-style:pill' },
              ],
            },
            { id: 'va-sep2', label: '', separator: true },
            { id: 'va-side', label: `Move Primary Side Bar ${layout.sidebarSide === 'left' ? 'Right' : 'Left'}`, action: 'flip-sidebar-side' },
            { id: 'va-zin', label: 'Zoom In', shortcut: ['Ctrl+='], action: 'zoom-in' },
            { id: 'va-zout', label: 'Zoom Out', shortcut: ['Ctrl+-'], action: 'zoom-out' },
            { id: 'va-zrst', label: 'Reset Zoom', action: 'zoom-reset' },
            { id: 'va-sep3', label: '', separator: true },
            { id: 'va-uic', label: 'Show UIC-XXX-NNN Container Badges', checked: layout.showUicIds, action: 'toggle-uic-ids' },
          ],
        },
        {
          id: 'v-layout',
          label: 'Editor Layout',
          mnemonic: 'E',
          submenu: [
            { id: 'el-up', label: 'Split Up', action: 'split-up' },
            { id: 'el-down', label: 'Split Down', action: 'split-down' },
            { id: 'el-left', label: 'Split Left', action: 'split-left' },
            { id: 'el-right', label: 'Split Right', shortcut: ['Ctrl+\\'], action: 'split-right' },
            { id: 'el-aux', label: 'Move Editor into New Auxiliary Window', shortcut: ['Ctrl+K O'], action: 'new-aux-window' },
            { id: 'el-sep', label: '', separator: true },
            { id: 'el-single', label: 'Single', action: 'reset-single-group' },
          ],
        },
        { id: 'v-sep2', label: '', separator: true },
        { id: 'v-exp', label: 'Explorer', shortcut: ['Ctrl+Shift+E'], action: 'focus-explorer' },
        { id: 'v-src', label: 'Search', shortcut: ['Ctrl+Shift+F'], action: 'focus-search' },
        { id: 'v-scm', label: 'Source Control', shortcut: ['Ctrl+Shift+G'], action: 'focus-scm' },
        { id: 'v-dbg', label: 'Run', shortcut: ['Ctrl+Shift+D'], action: 'focus-debug' },
        { id: 'v-ext', label: 'Extensions', shortcut: ['Ctrl+Shift+X'], action: 'focus-extensions' },
        { id: 'v-sep3', label: '', separator: true },
        { id: 'v-prb', label: 'Problems', shortcut: ['Ctrl+Shift+M'], action: 'toggle-problems' },
        { id: 'v-trm', label: 'Terminal', shortcut: ['Ctrl+`'], action: 'focus-terminal' },
        { id: 'v-sep4', label: '', separator: true },
        { id: 'v-theme', label: 'Color Theme...', shortcut: ['Ctrl+K Ctrl+T'], action: 'quick-themes' },
      ];
    case 'Go':
      return [
        { id: 'g-back', label: 'Back', disabled: !canGoBack, shortcut: ['Alt+Left'], action: 'nav-back' },
        { id: 'g-fwd', label: 'Forward', disabled: !canGoForward, shortcut: ['Alt+Right'], action: 'nav-forward' },
        { id: 'g-part', label: 'Next Part', shortcut: ['F6'], action: 'focus-next-part' },
        { id: 'g-sep', label: '', separator: true },
        { id: 'g-file', label: 'Go to File...', shortcut: ['Ctrl+P'], action: 'quick-files' },
        { id: 'g-sym', label: 'Go to Symbol in Workspace...', shortcut: ['Ctrl+T'], action: 'quick-ws-symbols' },
        { id: 'g-line', label: 'Go to Line/Column...', shortcut: ['Ctrl+G'], action: 'quick-line' },
      ];
    case 'Run':
      return [
        { id: 'r-dbg', label: debuggingActive ? 'Stop Debugging' : 'Start Debugging', shortcut: ['F5'], action: 'toggle-debug-toolbar' },
        { id: 'r-view', label: 'Open Run and Debug View', action: 'focus-debug' },
      ];
    case 'Terminal':
      return [
        { id: 't-open', label: 'New Terminal', shortcut: ['Ctrl+`'], action: 'focus-terminal' },
        { id: 't-split', label: 'Toggle Maximized Panel', action: 'maximize-panel' },
      ];
    default:
      return [
        { id: 'h-welcome', label: 'Show All Commands', shortcut: ['F1'], action: 'quick-commands' },
        { id: 'h-cores', label: 'Desktop 1.150.0 (Craft Anything + REA) Dossier...', action: 'open-controls-tab' },
        { id: 'h-agents', label: 'Open Desktop Agents Window (1.150.0)', action: 'toggle-agents-window' },
        { id: 'h-aux', label: 'Spawn Detached Auxiliary Editor Window', action: 'new-aux-window' },
        { id: 'h-toast', label: 'Trigger Sample Progress Notification', action: 'push-progress-toast' },
        { id: 'h-cust', label: 'Customize Layout...', action: 'open-customize-layout' },
        { id: 'h-sep', label: '', separator: true },
        { id: 'h-dlg', label: 'About Code - OSS Desktop 1.150.0', action: 'dialog-info' },
      ];
  }
};

export const TitlebarPart: React.FC<TitlebarPartProps> = ({
  layout,
  activeEditorTitle,
  commandCenterTitle,
  activeEditorDirty = false,
  anyDirty = false,
  activeGroupId = 'group-1',
  debuggingActive = false,
  notificationCount = 0,
  doNotDisturb = false,
  partFocused = false,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
  onOpenQuickInput,
  onOpenCustomizeLayout,
  onToggleChatAux,
  onToggleNotifications,
  onMinimizeWindow,
  onToggleMaximizeWindow,
  onRequestCloseWindow,
  onUpdateLayout,
  onMenuAction,
  onContextMenu,
}) => {
  const barRef = useRef<HTMLElement | null>(null);
  const [narrowViewport, setNarrowViewport] = useState(false);
  const [altPressed, setAltPressed] = useState(false);
  const [cmdHover, setCmdHover] = useState(false);

  const themeMeta = VSCODE_THEMES[layout.theme];
  const isCompactDensity = layout.layoutDensity === 'compact';
  const isMacDesktop = layout.desktopPlatform === 'mac';
  const isDesktop = layout.desktopPlatform !== 'web';

  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width || 1024;
      setNarrowViewport(w < 960);
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Alt') setAltPressed(true);
      if (e.altKey && e.key === 'F10') {
        e.preventDefault();
        onContextMenu({
          x: 12,
          y: layout.commandCenterVisible
            ? CODEOSS_MECHANICS.titleBarHeightWithCommandCenterPx
            : CODEOSS_MECHANICS.titleBarHeightWithoutCommandCenterPx,
          ariaLabel: 'Application Menu (Alt+F10)',
          entries: TOP_MENUS.map((m) => ({
            id: `appmenu-${m}`,
            label: m,
            submenu: buildApplicationMenuEntries(m, layout, canGoBack, canGoForward, debuggingActive),
          })),
        });
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'Alt') setAltPressed(false);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  });

  const openTopMenu = (e: React.MouseEvent<HTMLButtonElement>, menuName: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onContextMenu({
      x: rect.left,
      y: rect.bottom + 2,
      ariaLabel: `${menuName} Menu`,
      entries: buildApplicationMenuEntries(menuName, layout, canGoBack, canGoForward, debuggingActive),
    });
  };

  // UXB-TTL-003: macOS traffic-light frame uses 38px (or 35px); Win/Linux/Web use 35px with Command Center vs 30px without
  const barHeight = isMacDesktop
    ? 38
    : layout.commandCenterVisible
    ? CODEOSS_MECHANICS.titleBarHeightWithCommandCenterPx
    : CODEOSS_MECHANICS.titleBarHeightWithoutCommandCenterPx;

  const formattedEditorTitle = `${activeEditorDirty ? CODEOSS_MECHANICS.dirtyMarkerPrefix : ''}${activeEditorTitle}`;
  const commandCenterLabel =
    commandCenterTitle || (layout.tabsMode === 'none' && activeEditorTitle ? formattedEditorTitle : 'gui3-1.150');
  const fullWindowTitle = activeEditorTitle ? `${formattedEditorTitle} \u2014 GUI3 1.150` : 'GUI3 1.150';

  const showBottomBorder = isCompactDensity || themeMeta.isHighContrast;

  // On macOS Desktop, the OS menu bar lives outside the window at the top of the screen (`supportsCustomMenubar = !isMacintosh || isWeb`)
  const showCompactHamburgerInTitlebar =
    !isMacDesktop &&
    ((layout.menuBarVisibility === 'compact' && layout.activityBarLocation !== 'side') ||
      (layout.menuBarVisibility === 'classic' && narrowViewport));
  const showClassicMenubar =
    !isMacDesktop && layout.menuBarVisibility === 'classic' && !narrowViewport;

  const editorActionsInTitleBar =
    layout.editorActionsLocation === 'titleBar' ||
    (layout.editorActionsLocation === 'default' && layout.tabsMode === 'none');

  const leftToggleIsPrimary = layout.sidebarSide === 'left';
  const leftToggleVisible = leftToggleIsPrimary ? layout.sidebarVisible : layout.auxBarVisible;
  const rightToggleVisible = leftToggleIsPrimary ? layout.auxBarVisible : layout.sidebarVisible;

  const showLayoutToggles =
    layout.layoutControlEnabled &&
    (layout.layoutControlType === 'both' || layout.layoutControlType === 'toggles');
  const showLayoutCustomizeBtn =
    layout.layoutControlEnabled &&
    (layout.layoutControlType === 'both' || layout.layoutControlType === 'menu');

  const showTitleBarBell =
    layout.notificationsShowInTitleBar || layout.notificationsPosition === 'top-right';

  const platformBadgeLabel =
    layout.desktopPlatform === 'windows'
      ? 'Win 1.150'
      : layout.desktopPlatform === 'mac'
      ? 'macOS 1.150'
      : layout.desktopPlatform === 'linux'
      ? 'Linux 1.150'
      : 'vscode.dev';

  return (
    <header
      id="workbench.parts.titlebar"
      ref={barRef}
      role="banner"
      aria-label="Title Bar"
      onDoubleClick={(e) => {
        if ((e.target as HTMLElement).closest('button, nav, input')) return;
        if (isDesktop) onToggleMaximizeWindow();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu({
          x: e.clientX,
          y: e.clientY,
          ariaLabel: 'Title Bar Context Menu',
          entries: [
            {
              id: 'tb-mb',
              label: 'Menu Bar',
              submenu: [
                { id: 'tb-mb-cls', label: 'Classic (Desktop Default)', checked: layout.menuBarVisibility === 'classic', action: 'menubar:classic' },
                { id: 'tb-mb-cmp', label: 'Compact (Activity Bar Hamburger)', checked: layout.menuBarVisibility === 'compact', action: 'menubar:compact' },
                { id: 'tb-mb-hid', label: 'Hidden', checked: layout.menuBarVisibility === 'hidden', action: 'menubar:hidden' },
              ],
            },
            {
              id: 'tb-density',
              label: 'Layout Density',
              submenu: [
                { id: 'tb-ld-def', label: 'Default (Floating Cards)', checked: layout.layoutDensity === 'default', action: 'density:default' },
                { id: 'tb-ld-cmp', label: 'Compact (Joined Seams)', checked: layout.layoutDensity === 'compact', action: 'density:compact' },
              ],
            },
            { id: 'tb-cc', label: 'Command Center', checked: layout.commandCenterVisible, action: 'toggle-command-center' },
            { id: 'tb-chat', label: 'Chat Controls', checked: layout.chatAgentsControlVisible, action: 'toggle-chat-control' },
            { id: 'tb-nav', label: 'Layout Controls', checked: layout.layoutControlEnabled, action: 'toggle-layout-controls' },
            ...(isDesktop
              ? [
                  {
                    id: 'tb-aot',
                    label: 'Always on Top (UXB-WIN-004)',
                    checked: layout.windowAlwaysOnTop,
                    action: 'toggle-always-on-top',
                  },
                ]
              : []),
            {
              id: 'tb-ea',
              label: 'Editor Actions in Title Bar',
              checked: layout.editorActionsLocation === 'titleBar',
              action:
                layout.editorActionsLocation === 'titleBar'
                  ? 'editor-actions-loc:default'
                  : 'editor-actions-loc:titleBar',
            },
            {
              id: 'tb-ntf',
              label: 'Notifications in Title Bar',
              checked: layout.notificationsShowInTitleBar,
              action: 'toggle-titlebar-notifications',
            },
            { id: 'tb-sep', label: '', separator: true },
            {
              id: 'tb-plat',
              label: 'Platform Frame',
              submenu: [
                { id: 'tbp-win', label: 'Desktop Windows (138px Caption)', checked: layout.desktopPlatform === 'windows', action: 'platform:windows' },
                { id: 'tbp-mac', label: 'Desktop macOS (70px Traffic Lights)', checked: layout.desktopPlatform === 'mac', action: 'platform:mac' },
                { id: 'tbp-lnx', label: 'Desktop Linux (Custom Caption)', checked: layout.desktopPlatform === 'linux', action: 'platform:linux' },
                { id: 'tbp-web', label: 'Web vscode.dev', checked: layout.desktopPlatform === 'web', action: 'platform:web' },
              ],
            },
            { id: 'tb-agents', label: 'Open Desktop Agents Window (1.150.0)', action: 'toggle-agents-window' },
            { id: 'tb-cust', label: 'Customize Layout...', action: 'open-customize-layout' },
            { id: 'tb-uic', label: 'Show UIC Container Badges', checked: layout.showUicIds, action: 'toggle-uic-ids' },
          ],
        });
      }}
      style={{
        height: `${barHeight}px`,
        backgroundColor: 'var(--gui3-wb-titleBar-activeBackground)',
        color: 'var(--gui3-wb-titleBar-activeForeground)',
        borderBottom: showBottomBorder ? '1px solid var(--gui3-wb-titleBar-border)' : undefined,
      }}
      className={`part titlebar relative z-30 flex items-center justify-between pl-0 pr-0 shrink-0 select-none ${
        partFocused ? 'monaco-part-focused' : ''
      }`}
    >
      {/* 1. titlebar-left: macOS Traffic Lights (70px) OR Desktop App Icon (35px) + Classic Menu Bar / Compact Hamburger */}
      <div className="titlebar-left flex items-center h-full gap-0.5 min-w-[40px] z-10">
        <DesktopWindowControls
          platform={layout.desktopPlatform}
          slot="left"
          maximized={layout.windowMaximized}
          anyDirty={anyDirty}
          onMinimize={onMinimizeWindow}
          onToggleMaximize={onToggleMaximizeWindow}
          onCloseWindow={onRequestCloseWindow}
        />

        {!isMacDesktop && isDesktop && (
          <div
            className="window-appicon w-[35px] h-full flex items-center justify-center shrink-0"
            style={{ color: 'var(--gui3-wb-focusBorder)' }}
          >
            <Codicon name="code" size={16} title="Code - OSS Desktop 1.150.0" />
          </div>
        )}

        {(showCompactHamburgerInTitlebar || isMacDesktop) && (
          <button
            type="button"
            title={isMacDesktop ? 'macOS Native Menu Bar Bridge (Alt+F10)' : 'Application Menu (Alt+F10)'}
            onClick={(e) =>
              onContextMenu({
                x: e.currentTarget.getBoundingClientRect().left,
                y: e.currentTarget.getBoundingClientRect().bottom + 2,
                ariaLabel: 'Application Menu',
                entries: TOP_MENUS.map((m) => ({
                  id: `compact-${m}`,
                  label: m,
                  submenu: buildApplicationMenuEntries(m, layout, canGoBack, canGoForward, debuggingActive),
                })),
              })
            }
            className="w-[26px] h-[22px] ml-1 rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-center hover:bg-[var(--gui3-wb-menubar-selectionBackground)]"
          >
            <Codicon name="menu" size={16} />
          </button>
        )}

        {showClassicMenubar && (
          <div role="menubar" aria-label="Application Menu Bar" className="flex items-center text-[12px] leading-[22px]">
            {TOP_MENUS.map((m) => (
              <button
                key={m}
                type="button"
                role="menuitem"
                onClick={(e) => openTopMenu(e, m)}
                className="px-[7px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] hover:bg-[var(--gui3-wb-menubar-selectionBackground)] hover:text-[var(--gui3-wb-menubar-selectionForeground)]"
              >
                {altPressed ? (
                  <>
                    <span className="underline">{m[0]}</span>
                    {m.slice(1)}
                  </>
                ) : (
                  m
                )}
              </button>
            ))}
          </div>
        )}
        <UicTag id="UIC-TTL-001" show={layout.showUicIds} className="ml-1" />
      </div>

      {/* 2. titlebar-center: Navigation Controls + 24px Command Center Pill + Chat Agents Control */}
      <div className="titlebar-center flex items-center justify-center flex-1 min-w-0 mx-2">
        {layout.commandCenterVisible ? (
          <div className="command-center flex items-center justify-center w-full max-w-[580px] min-w-0">
            <button
              type="button"
              disabled={!canGoBack}
              title="Go Back (Alt+Left)"
              onClick={onGoBack}
              style={{
                color: canGoBack
                  ? 'var(--gui3-wb-commandCenter-foreground)'
                  : 'var(--gui3-wb-disabledForeground)',
              }}
              className="w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center enabled:hover:bg-[var(--gui3-wb-toolbar-hoverBackground)] shrink-0"
            >
              <Codicon name="arrow-left" size={16} />
            </button>
            <button
              type="button"
              disabled={!canGoForward}
              title="Go Forward (Alt+Right)"
              onClick={onGoForward}
              style={{
                color: canGoForward
                  ? 'var(--gui3-wb-commandCenter-foreground)'
                  : 'var(--gui3-wb-disabledForeground)',
              }}
              className="w-[22px] h-[22px] ml-[2px] mr-[6px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center enabled:hover:bg-[var(--gui3-wb-toolbar-hoverBackground)] shrink-0"
            >
              <Codicon name="arrow-right" size={16} />
            </button>

            <div
              onMouseEnter={() => setCmdHover(true)}
              onMouseLeave={() => setCmdHover(false)}
              className="flex items-center justify-center w-[32vw] max-w-[380px] min-w-[140px] h-[24px] px-2.5 rounded-[var(--gui3-wb-cornerRadius-medium,6px)] text-[12px] leading-[22px] transition-colors"
              style={{
                backgroundColor: debuggingActive
                  ? 'var(--gui3-wb-commandCenter-debuggingBackground)'
                  : cmdHover
                  ? 'var(--gui3-wb-commandCenter-activeBackground)'
                  : 'var(--gui3-wb-commandCenter-background)',
                color: cmdHover
                  ? 'var(--gui3-wb-commandCenter-activeForeground)'
                  : 'var(--gui3-wb-commandCenter-foreground)',
                border: `1px solid ${
                  cmdHover
                    ? 'var(--gui3-wb-commandCenter-activeBorder)'
                    : 'var(--gui3-wb-commandCenter-border)'
                }`,
              }}
            >
              <button
                type="button"
                onClick={() => onOpenQuickInput('')}
                title={`Search vscode \u2014 ${fullWindowTitle}`}
                className="flex-1 flex items-center justify-center gap-1.5 min-w-0 h-full"
              >
                <Codicon name="search" size={13} className="opacity-75 shrink-0" />
                <span className="truncate">{commandCenterLabel}</span>
                <UicTag id="UIC-TTL-008" show={layout.showUicIds} />
              </button>

              {debuggingActive && layout.debugToolBarLocation === 'commandCenter' && (
                <div className="flex items-center gap-0.5 pl-1.5 shrink-0">
                  <Codicon name="circle-small-filled" size={12} className="opacity-50" />
                  <button
                    type="button"
                    title="Pause (F6)"
                    onClick={() => onMenuAction('pulse:debug-pause')}
                    className="w-[18px] h-[18px] rounded-[3px] flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                  >
                    <Codicon name="debug-pause" size={13} />
                  </button>
                  <button
                    type="button"
                    title="Step Over (F10)"
                    onClick={() => onMenuAction('pulse:debug-step')}
                    className="w-[18px] h-[18px] rounded-[3px] flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                  >
                    <Codicon name="debug-step-over" size={13} />
                  </button>
                  <button
                    type="button"
                    title="Stop Debugging (Shift+F5)"
                    onClick={() => onMenuAction('toggle-debug-toolbar')}
                    className="w-[18px] h-[18px] rounded-[3px] flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                  >
                    <Codicon name="debug-stop" size={13} />
                  </button>
                </div>
              )}
            </div>

            {/* UXB-CHT-026: Chat Agents Control + 1.150.0 Desktop Agents Window launcher */}
            {layout.chatAgentsControlVisible && (
              <div className="ml-[6px] inline-flex items-center rounded-[var(--gui3-wb-cornerRadius-small,4px)] shrink-0">
                <button
                  type="button"
                  title="Toggle Chat (Ctrl+Alt+B)"
                  onClick={onToggleChatAux}
                  className="h-[22px] px-[5px] rounded-l-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                >
                  <Codicon name="chat-sparkle" size={15} />
                </button>
                <button
                  type="button"
                  title="Chat & Desktop Agents Window (1.150.0)..."
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    onContextMenu({
                      x: rect.left,
                      y: rect.bottom + 4,
                      ariaLabel: 'Chat & Agents Menu',
                      entries: [
                        { id: 'cht-agents-win', label: 'Open Desktop Agents Window (1.150.0)', action: 'toggle-agents-window' },
                        { id: 'cht-sep', label: '', separator: true },
                        { id: 'cht-open', label: 'Open Chat in Secondary Side Bar', shortcut: ['Ctrl+Alt+B'], action: 'open-vc:auxbar:aux-chat' },
                        { id: 'cht-hide', label: layout.auxBarVisible ? 'Hide Secondary Side Bar' : 'Show Secondary Side Bar', action: 'toggle-auxbar' },
                      ],
                    });
                  }}
                  className="h-[22px] px-[2px] rounded-r-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                >
                  <Codicon name="chevron-down" size={11} />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[12px] leading-[22px] truncate">{fullWindowTitle}</span>
          </div>
        )}
      </div>

      {/* 3. titlebar-right: Platform/Agents Switch + Always-on-Top Pin + Layout Controls + 138px Desktop Caption Controls */}
      <div className="titlebar-right flex items-center h-full gap-[4px] shrink-0 z-10">
        {/* Quick Desktop OS / Agents Window / Web Switcher Pill */}
        <button
          type="button"
          title="Switch Desktop OS Frame (Windows / macOS / Linux), Agents Window (1.150.0), or Web vscode.dev"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onContextMenu({
              x: Math.max(8, rect.right - 260),
              y: rect.bottom + 4,
              ariaLabel: 'Target Platform & Shell Mode',
              entries: [
                { id: 'sw-win', label: 'Desktop Windows 1.150.0 (Dark 2026)', checked: layout.desktopPlatform === 'windows' && layout.shellMode === 'ide', action: 'platform:windows' },
                { id: 'sw-mac', label: 'Desktop macOS 1.150.0 (Traffic Lights)', checked: layout.desktopPlatform === 'mac' && layout.shellMode === 'ide', action: 'platform:mac' },
                { id: 'sw-lnx', label: 'Desktop Linux 1.150.0', checked: layout.desktopPlatform === 'linux' && layout.shellMode === 'ide', action: 'platform:linux' },
                { id: 'sw-web', label: 'Web vscode.dev 1.150.0 (Light 2026)', checked: layout.desktopPlatform === 'web', action: 'platform:web' },
                { id: 'sw-sep1', label: '', separator: true },
                { id: 'sw-agents', label: 'Open Desktop Agents Window (1.150.0)', action: 'toggle-agents-window' },
                { id: 'sw-aux', label: 'Detach Active Editor into Auxiliary Window', shortcut: ['Ctrl+K O'], action: 'new-aux-window' },
                { id: 'sw-dossier', label: 'Inspect Craft Anything + REA Desktop Dossier', action: 'open-controls-tab' },
              ],
            });
          }}
          className="hidden md:inline-flex items-center gap-1 h-[20px] px-1.5 mr-0.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] text-[11px] border hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
          style={{ borderColor: 'var(--gui3-wb-commandCenter-border)' }}
        >
          <Codicon name={isDesktop ? 'device-desktop' : 'globe'} size={12} />
          <span>{platformBadgeLabel}</span>
        </button>

        {/* UXB-WIN-004: Main window Always-on-Top pinned button before layout toggles */}
        {isDesktop && layout.windowAlwaysOnTop && (
          <button
            type="button"
            title="Window is Always on Top — Click to unpin (UXB-WIN-004)"
            onClick={() => onUpdateLayout({ windowAlwaysOnTop: false })}
            className="w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
            style={{ color: 'var(--gui3-wb-focusBorder)' }}
          >
            <Codicon name="pinned" size={15} />
          </button>
        )}

        {editorActionsInTitleBar && (
          <>
            <button
              type="button"
              title="Split Editor Right (Ctrl+\)"
              onClick={() => onMenuAction(`group-split:${activeGroupId}:right`)}
              className="monaco-focus-outline w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
            >
              <Codicon name="split-horizontal" size={16} />
            </button>
            <button
              type="button"
              title="More Editor Actions..."
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onContextMenu({
                  x: Math.max(8, rect.right - 200),
                  y: rect.bottom + 4,
                  ariaLabel: 'Editor Actions',
                  entries: [
                    { id: 'tea-new', label: 'New Untitled Text File', shortcut: ['Ctrl+N'], action: 'new-tab' },
                    { id: 'tea-aux', label: 'Move into New Window', shortcut: ['Ctrl+K O'], action: 'new-aux-window' },
                    { id: 'tea-sr', label: 'Split Editor Right', shortcut: ['Ctrl+\\'], action: `group-split:${activeGroupId}:right` },
                    { id: 'tea-sd', label: 'Split Editor Down', action: `group-split:${activeGroupId}:down` },
                    { id: 'tea-sep', label: '', separator: true },
                    { id: 'tea-cls', label: 'Close Editor', shortcut: ['Ctrl+W'], action: 'close-active-tab' },
                  ],
                });
              }}
              className="monaco-focus-outline w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
            >
              <Codicon name="ellipsis" size={16} />
            </button>
            <span
              aria-hidden="true"
              className="w-px h-[16px] mx-[2px]"
              style={{ backgroundColor: 'var(--gui3-wb-titleBar-border, var(--gui3-wb-surface-border))' }}
            />
          </>
        )}

        {showLayoutToggles && (
          <>
            <button
              type="button"
              title={
                leftToggleIsPrimary
                  ? 'Toggle Primary Side Bar (Ctrl+B)'
                  : 'Toggle Secondary Side Bar (Ctrl+Alt+B)'
              }
              onClick={() =>
                leftToggleIsPrimary
                  ? onUpdateLayout({ sidebarVisible: !layout.sidebarVisible })
                  : onUpdateLayout({ auxBarVisible: !layout.auxBarVisible })
              }
              className="monaco-focus-outline w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
            >
              <Codicon
                name={leftToggleVisible ? 'layout-sidebar-left' : 'layout-sidebar-left-off'}
                size={16}
              />
            </button>

            <button
              type="button"
              title="Toggle Panel (Ctrl+J)"
              onClick={() => onMenuAction('toggle-panel')}
              className="monaco-focus-outline w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
            >
              <Codicon name={layout.panelVisible ? 'layout-panel' : 'layout-panel-off'} size={16} />
            </button>

            <button
              type="button"
              title={
                leftToggleIsPrimary
                  ? 'Toggle Secondary Side Bar (Ctrl+Alt+B)'
                  : 'Toggle Primary Side Bar (Ctrl+B)'
              }
              onClick={() =>
                leftToggleIsPrimary
                  ? onUpdateLayout({ auxBarVisible: !layout.auxBarVisible })
                  : onUpdateLayout({ sidebarVisible: !layout.sidebarVisible })
              }
              className="monaco-focus-outline w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
            >
              <Codicon
                name={rightToggleVisible ? 'layout-sidebar-right' : 'layout-sidebar-right-off'}
                size={16}
              />
            </button>
          </>
        )}

        {showLayoutCustomizeBtn && (
          <button
            type="button"
            title="Customize Layout..."
            onClick={onOpenCustomizeLayout}
            className="monaco-focus-outline w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
          >
            <Codicon name="layout" size={16} />
          </button>
        )}

        {showTitleBarBell && onToggleNotifications && (
          <button
            type="button"
            title={
              doNotDisturb
                ? 'Do Not Disturb Enabled — Notifications'
                : notificationCount === 0
                ? 'No Notifications'
                : `${notificationCount} Notifications`
            }
            onClick={onToggleNotifications}
            className="monaco-focus-outline w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
          >
            <Codicon
              name={doNotDisturb ? 'bell-slash' : notificationCount > 0 ? 'bell-dot' : 'bell'}
              size={15}
            />
          </button>
        )}

        {layout.activityBarLocation !== 'side' && (
          <button
            type="button"
            title="Manage"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onContextMenu({
                x: rect.right - 220,
                y: rect.bottom + 4,
                ariaLabel: 'Manage Menu',
                entries: [
                  { id: 'tm-cmd', label: 'Command Palette...', shortcut: ['F1'], action: 'quick-commands' },
                  { id: 'tm-sep1', label: '', separator: true },
                  { id: 'tm-themes', label: 'Color Theme...', shortcut: ['Ctrl+K Ctrl+T'], action: 'quick-themes' },
                  { id: 'tm-layout', label: 'Customize Layout...', action: 'open-customize-layout' },
                ],
              });
            }}
            className="monaco-focus-outline w-[22px] h-[22px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
          >
            <Codicon name="settings-gear" size={16} />
          </button>
        )}

        <div className={isDesktop && !isMacDesktop ? 'ml-1' : 'mr-2'} />

        <DesktopWindowControls
          platform={layout.desktopPlatform}
          slot="right"
          maximized={layout.windowMaximized}
          anyDirty={anyDirty}
          onMinimize={onMinimizeWindow}
          onToggleMaximize={onToggleMaximizeWindow}
          onCloseWindow={onRequestCloseWindow}
        />
      </div>
    </header>
  );
};
