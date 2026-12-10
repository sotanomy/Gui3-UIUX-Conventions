import { EditorGridNode, NotificationEntry, StatusBarEntry } from '../types';

export const INITIAL_EDITOR_GRID: EditorGridNode = {
  type: 'leaf',
  id: 'group-1',
  activeTabId: 'tab-workbench',
  tabs: [
    {
      id: 'tab-workbench',
      resourceId: 'file-workbench',
      title: 'desktop.main.ts',
      description: 'src/vs/workbench/electron-browser',
      breadcrumbs: ['src', 'vs', 'workbench', 'electron-browser', 'desktop.main.ts'],
      icon: 'file-code',
      preview: false,
      pinned: false,
      dirty: false,
      slotKind: 'container-slot',
    },
    {
      id: 'tab-pinned-layout',
      resourceId: 'file-layout',
      title: 'layout.ts',
      description: 'src/vs/workbench/browser',
      breadcrumbs: ['src', 'vs', 'workbench', 'browser', 'layout.ts'],
      icon: 'file-code',
      preview: false,
      pinned: false,
      dirty: false,
      gitBadge: 'M',
      slotKind: 'container-slot',
    },
    {
      id: 'tab-tabs-preview',
      resourceId: 'file-package',
      title: 'package.json',
      description: '.',
      breadcrumbs: ['package.json'],
      icon: 'json',
      preview: true,
      pinned: false,
      dirty: false,
      slotKind: 'container-slot',
    },
  ],
};

export const INITIAL_STATUS_ENTRIES: StatusBarEntry[] = [
  { id: 'st-remote', name: 'Remote Indicator', alignment: 'left', priority: 100, text: '', icon: 'remote', tooltip: 'Open a Remote Window (WSL / Dev Containers / SSH)', kind: 'remote', visible: true, action: 'quick-commands' },
  { id: 'st-branch', name: 'Source Control Branch', alignment: 'left', priority: 90, text: 'main*', icon: 'git-branch', tooltip: 'vscode (Git) — Checkout Branch/Tag...', compactRight: true, visible: true, action: 'quick-commands' },
  { id: 'st-sync', name: 'Source Control Sync', alignment: 'left', priority: 85, text: '', icon: 'cloud-upload', tooltip: 'vscode (Git) — Synchronize Changes', compactLeft: true, visible: true, action: 'sync-pulse' },
  { id: 'st-problems', name: 'Problems', alignment: 'left', priority: 80, text: '0  2', icon: 'error', tooltip: 'No Errors, 2 Warnings — Click to toggle Problems (Ctrl+Shift+M)', visible: true, action: 'toggle-problems' },

  { id: 'st-cursor', name: 'Editor Selection', alignment: 'right', priority: 100, text: 'Ln 1, Col 1', tooltip: 'Go to Line/Column (Ctrl+G)', visible: true, action: 'quick-line' },
  { id: 'st-indent', name: 'Editor Indentation', alignment: 'right', priority: 90, text: 'Spaces: 4', tooltip: 'Select Indentation', visible: true, action: 'quick-commands' },
  { id: 'st-encoding', name: 'File Encoding', alignment: 'right', priority: 80, text: 'UTF-8', tooltip: 'Select Encoding', visible: true, action: 'quick-commands' },
  { id: 'st-eol', name: 'End of Line Sequence', alignment: 'right', priority: 70, text: 'LF', tooltip: 'Select End of Line Sequence', visible: true, action: 'quick-commands' },
  { id: 'st-lang', name: 'Editor Language', alignment: 'right', priority: 65, text: 'TypeScript', icon: 'symbol-namespace', tooltip: 'Select Language Mode', visible: true, action: 'quick-commands' },
  { id: 'st-copilot', name: 'GitHub Copilot', alignment: 'right', priority: 60, text: '', icon: 'chat-sparkle', tooltip: 'Toggle Secondary Side Bar Chat (Ctrl+Alt+B)', visible: true, action: 'toggle-auxbar' },
];

export const INITIAL_NOTIFICATIONS: NotificationEntry[] = [
  {
    id: 'ntf-1',
    severity: 'info',
    message: 'Desktop Code - OSS 1.150.0 initialized (Craft Anything + REA verified: Dark 2026, Electron Window Controls, Auxiliary Windows & Agents Mode).',
    source: 'Code - OSS Desktop (1.150.0)',
    createdAt: 'Startup',
    actions: [
      { label: 'Agents Window (1.150.0)', primary: true, action: 'toggle-agents-window' },
      { label: 'Customize Layout', action: 'open-customize-layout' },
    ],
  },
];
