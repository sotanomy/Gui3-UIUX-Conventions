// Native DOM Overlay, Customize Layout Dialog, and Multi-Level ObjectTree Renderers for `sotanomy/vscode-rich` (1.152.0).
import { VSCODE_THEMES } from '../workbench-1150/tokens/themeTokens1150';
import type { ThemeId } from '../workbench-1150/types';
import type { INativeCodeEditorHandle, INativeCodeEditorMountOptions } from './richCoreContract';
import { ALL_THEME_IDS, codiconEl, filterTreeNodes, FOLDER_WINDOW_CAP } from './richNativeStyles';
import type { AtlasTreeGroup, AtlasTreeLeaf } from './types';

export interface NativeContextMenuItem {
  readonly id: string;
  readonly label: string;
  readonly checked?: boolean;
  readonly disabled?: boolean;
  readonly shortcut?: string;
  readonly separator?: boolean;
  readonly sectionHeader?: boolean;
  readonly run?: () => void;
}

export interface FlatVisibleTreeNode {
  readonly kind: 'node' | 'more';
  readonly node: AtlasTreeLeaf;
  readonly depth: number;
  readonly isFolder: boolean;
  readonly expanded: boolean;
  readonly parentFolderId: string | null;
  readonly remainingCount?: number;
}

export function mountSimpleCodeEditor(
  container: HTMLElement,
  options: INativeCodeEditorMountOptions,
): INativeCodeEditorHandle {
  const area = document.createElement('textarea');
  area.className = 'vr-sb-filter';
  area.style.height = '140px';
  area.style.fontFamily = 'var(--vscode-editor-font-family)';
  area.value = options.initialValue;
  area.readOnly = Boolean(options.readOnly);
  const onInput = () => options.onDidChangeValue?.(area.value);
  area.addEventListener('input', onInput);
  container.appendChild(area);
  return {
    getValue: () => area.value,
    setValue: (v) => {
      area.value = v;
    },
    focus: () => area.focus(),
    dispose: () => {
      area.removeEventListener('input', onInput);
      area.remove();
    },
  };
}

export function mountNativeContextMenuDom(opts: {
  root: HTMLElement;
  x: number;
  y: number;
  ariaLabel: string;
  entries: readonly NativeContextMenuItem[];
  onClose: (restoreFocus: boolean) => void;
}): HTMLElement {
  const { root, x, y, ariaLabel, entries, onClose } = opts;
  const backdrop = document.createElement('div');
  backdrop.className = 'vr-context-backdrop';
  backdrop.addEventListener('mousedown', (e) => {
    if (e.target === backdrop) {
      e.preventDefault();
      onClose(true);
    }
  });
  backdrop.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    onClose(true);
  });

  const menu = document.createElement('div');
  menu.className = 'vr-context-menu monaco-menu-container';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', ariaLabel);

  const buttons: HTMLButtonElement[] = [];
  for (const entry of entries) {
    if (entry.separator) {
      const sep = document.createElement('div');
      sep.className = 'vr-menu-sep';
      sep.setAttribute('role', 'separator');
      menu.appendChild(sep);
      continue;
    }
    if (entry.sectionHeader) {
      const sec = document.createElement('div');
      sec.className = 'vr-menu-section';
      sec.setAttribute('role', 'presentation');
      sec.textContent = entry.label;
      menu.appendChild(sec);
      continue;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vr-menu-item';
    btn.setAttribute('data-menu-id', entry.id);
    if (entry.checked !== undefined) {
      btn.setAttribute('role', 'menuitemcheckbox');
      btn.setAttribute('aria-checked', String(entry.checked));
    } else {
      btn.setAttribute('role', 'menuitem');
    }
    btn.disabled = Boolean(entry.disabled);

    const checkWrap = document.createElement('span');
    checkWrap.className = 'vr-menu-check';
    if (entry.checked) {
      checkWrap.appendChild(codiconEl('check'));
    }
    const lbl = document.createElement('span');
    lbl.className = 'vr-menu-label';
    lbl.textContent = entry.label;
    btn.append(checkWrap, lbl);

    if (entry.shortcut) {
      const sc = document.createElement('span');
      sc.className = 'vr-menu-shortcut';
      sc.textContent = entry.shortcut;
      btn.appendChild(sc);
    }

    btn.addEventListener('click', () => {
      if (entry.disabled) return;
      onClose(false);
      entry.run?.();
    });
    buttons.push(btn);
    menu.appendChild(btn);
  }

  menu.addEventListener('keydown', (e) => {
    const enabled = buttons.filter((b) => !b.disabled);
    if (!enabled.length) return;
    const cur = enabled.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      enabled[(cur + 1) % enabled.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      enabled[(cur - 1 + enabled.length) % enabled.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      enabled[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      enabled[enabled.length - 1]?.focus();
    }
  });

  backdrop.appendChild(menu);
  root.appendChild(backdrop);

  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const rect = menu.getBoundingClientRect();
  const clampedLeft = Math.max(8, Math.min(x, vw - rect.width - 8));
  const clampedTop = Math.max(8, Math.min(y, vh - rect.height - 8));
  menu.style.left = `${clampedLeft}px`;
  menu.style.top = `${clampedTop}px`;

  const firstEnabled = buttons.find((b) => !b.disabled);
  queueMicrotask(() => firstEnabled?.focus());
  return backdrop;
}

export interface CustomizeLayoutDialogAdapter {
  readonly root: HTMLElement;
  makeCloseBtn(onClose: () => void): HTMLButtonElement;
  onClose(): void;
  getState(): {
    sidebarSide: 'left' | 'right';
    activityBarVisible: boolean;
    showLabels: boolean;
    compactActivityBar: boolean;
    richTitle: boolean;
    sidebarOpen: boolean;
    auxOpen: boolean;
    panelOpen: boolean;
    statusBarVisible: boolean;
    themeId: ThemeId;
  };
  toggleActivityBar(): void;
  toggleActivityBarLabels(): void;
  toggleCompactActivityBar(): void;
  toggleRichTitle(): void;
  toggleSidebar(): void;
  toggleAux(): void;
  togglePanel(): void;
  toggleStatusBar(): void;
  setSidebarSide(pos: 'left' | 'right'): void;
  setTheme(tid: ThemeId): void;
}

export function mountCustomizeLayoutDialogDom(adapter: CustomizeLayoutDialogAdapter): HTMLElement {
  const backdrop = document.createElement('div');
  backdrop.className = 'vr-quickopen-backdrop';
  backdrop.addEventListener('mousedown', (e) => {
    if (e.target === backdrop) adapter.onClose();
  });

  const dialog = document.createElement('div');
  dialog.className = 'vr-quickopen-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', 'Customize Layout');

  const header = document.createElement('div');
  header.className = 'vr-layout-header';
  const titleSpan = document.createElement('span');
  titleSpan.textContent = 'Customize Layout';
  const closeBtn = adapter.makeCloseBtn(() => adapter.onClose());
  header.append(titleSpan, closeBtn);

  const body = document.createElement('div');
  body.className = 'vr-layout-body';

  const renderBody = () => {
    const st = adapter.getState();
    body.innerHTML = '';
    const rows: Array<{ id: string; label: string; icon: string; active: boolean; shortcut?: string; onToggle: () => void }> = [
      {
        id: 'cl-ab',
        label: 'Activity Bar',
        icon: st.sidebarSide === 'left' ? 'layout-activitybar-left' : 'layout-activitybar-right',
        active: st.activityBarVisible,
        onToggle: () => {
          adapter.toggleActivityBar();
          renderBody();
        },
      },
      {
        id: 'cl-ab-labels',
        label: 'Activity Bar Labels',
        icon: 'tag',
        active: st.showLabels && !st.compactActivityBar,
        onToggle: () => {
          adapter.toggleActivityBarLabels();
          renderBody();
        },
      },
      {
        id: 'cl-ab-compact',
        label: 'Compact Activity Bar',
        icon: 'layout-density-compact',
        active: st.compactActivityBar,
        onToggle: () => {
          adapter.toggleCompactActivityBar();
          renderBody();
        },
      },
      {
        id: 'cl-sb-rich',
        label: 'Rich Primary Side Bar Title',
        icon: 'window',
        active: st.richTitle,
        onToggle: () => {
          adapter.toggleRichTitle();
          renderBody();
        },
      },
      {
        id: 'cl-sb',
        label: 'Primary Side Bar',
        icon: 'layout-sidebar-left',
        active: st.sidebarOpen,
        shortcut: 'Ctrl+B',
        onToggle: () => {
          adapter.toggleSidebar();
          renderBody();
        },
      },
      {
        id: 'cl-aux',
        label: 'Secondary Side Bar',
        icon: 'layout-sidebar-right',
        active: st.auxOpen,
        shortcut: 'Ctrl+Alt+B',
        onToggle: () => {
          adapter.toggleAux();
          renderBody();
        },
      },
      {
        id: 'cl-panel',
        label: 'Panel',
        icon: 'layout-panel',
        active: st.panelOpen,
        shortcut: 'Ctrl+J',
        onToggle: () => {
          adapter.togglePanel();
          renderBody();
        },
      },
      {
        id: 'cl-status',
        label: 'Status Bar',
        icon: 'layout-statusbar',
        active: st.statusBarVisible,
        onToggle: () => {
          adapter.toggleStatusBar();
          renderBody();
        },
      },
    ];

    for (const r of rows) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vr-layout-row';
      btn.setAttribute('data-layout-toggle', r.id);
      btn.setAttribute('aria-pressed', String(r.active));
      const chk = document.createElement('span');
      chk.className = 'vr-menu-check';
      if (r.active) chk.appendChild(codiconEl('check'));
      const ic = codiconEl(r.icon);
      const lbl = document.createElement('span');
      lbl.className = 'vr-menu-label';
      lbl.textContent = r.label;
      btn.append(chk, ic, lbl);
      if (r.shortcut) {
        const sc = document.createElement('span');
        sc.className = 'vr-menu-shortcut';
        sc.textContent = r.shortcut;
        btn.appendChild(sc);
      }
      btn.addEventListener('click', r.onToggle);
      body.appendChild(btn);
    }

    const sep = document.createElement('div');
    sep.className = 'vr-menu-sep';
    body.appendChild(sep);

    const sideRow = document.createElement('div');
    sideRow.className = 'vr-layout-select-row';
    const sideLbl = document.createElement('label');
    sideLbl.textContent = 'Primary Side Bar Position';
    sideLbl.htmlFor = 'vr-layout-side-select';
    const sideSel = document.createElement('select');
    sideSel.id = 'vr-layout-side-select';
    sideSel.className = 'vr-layout-select';
    for (const pos of ['left', 'right'] as const) {
      const opt = document.createElement('option');
      opt.value = pos;
      opt.textContent = pos === 'left' ? 'Left' : 'Right';
      opt.selected = st.sidebarSide === pos;
      sideSel.appendChild(opt);
    }
    sideSel.addEventListener('change', () => {
      adapter.setSidebarSide(sideSel.value === 'right' ? 'right' : 'left');
      renderBody();
    });
    sideRow.append(sideLbl, sideSel);
    body.appendChild(sideRow);

    const themeRow = document.createElement('div');
    themeRow.className = 'vr-layout-select-row';
    const themeLbl = document.createElement('label');
    themeLbl.textContent = 'Color Theme (--vscode-*)';
    themeLbl.htmlFor = 'vr-layout-theme-select';
    const themeSel = document.createElement('select');
    themeSel.id = 'vr-layout-theme-select';
    themeSel.className = 'vr-layout-select';
    for (const tid of ALL_THEME_IDS) {
      const opt = document.createElement('option');
      opt.value = tid;
      opt.textContent = VSCODE_THEMES[tid]?.label ?? tid;
      opt.selected = st.themeId === tid;
      themeSel.appendChild(opt);
    }
    themeSel.addEventListener('change', () => {
      adapter.setTheme(themeSel.value as ThemeId);
    });
    themeRow.append(themeLbl, themeSel);
    body.appendChild(themeRow);
  };

  renderBody();
  dialog.append(header, body);
  backdrop.appendChild(dialog);
  adapter.root.appendChild(backdrop);

  const firstRow = body.querySelector<HTMLButtonElement>('button.vr-layout-row');
  queueMicrotask(() => (firstRow ?? closeBtn).focus());
  return backdrop;
}

export function renderSidebarTreeGroupsDom(opts: {
  container: HTMLElement;
  rawGroups: readonly AtlasTreeGroup[];
  filterQuery: string;
  selectedTreeItemId: string;
  collapsedGroups: Set<string>;
  initializedGroups: Set<string>;
  expandedTreeNodes: Set<string>;
  initializedTreeNodes: Set<string>;
  uncappedFolders: Set<string>;
  onSelectTreeItem: (id: string) => void;
  onRerender: () => void;
}): void {
  const {
    container,
    rawGroups,
    filterQuery,
    selectedTreeItemId,
    collapsedGroups,
    initializedGroups,
    expandedTreeNodes,
    initializedTreeNodes,
    uncappedFolders,
    onSelectTreeItem,
    onRerender,
  } = opts;
  container.innerHTML = '';
  const q = filterQuery.trim().toLowerCase();

  const ensureExpansion = (nodes: readonly AtlasTreeLeaf[]) => {
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        if (!initializedTreeNodes.has(node.id)) {
          initializedTreeNodes.add(node.id);
          if (node.defaultExpanded) expandedTreeNodes.add(node.id);
        }
        ensureExpansion(node.children);
      }
    }
  };

  const flattenNodes = (
    nodes: readonly AtlasTreeLeaf[],
    depth: number,
    parentFolderId: string | null,
    forceExpand: boolean,
    out: FlatVisibleTreeNode[],
  ) => {
    const cap = !forceExpand && parentFolderId && !uncappedFolders.has(parentFolderId) ? FOLDER_WINDOW_CAP : nodes.length;
    const slice = nodes.slice(0, cap);
    for (const node of slice) {
      const isFolder = Boolean(node.children && node.children.length > 0);
      const expanded = isFolder && (forceExpand || expandedTreeNodes.has(node.id));
      out.push({ kind: 'node', node, depth, isFolder, expanded, parentFolderId });
      if (isFolder && expanded && node.children) {
        flattenNodes(node.children, depth + 1, node.id, forceExpand, out);
      }
    }
    if (nodes.length > cap && parentFolderId) {
      out.push({
        kind: 'more',
        node: {
          id: `__more__:${parentFolderId}`,
          label: `Show all ${nodes.length} items…`,
          icon: 'ellipsis',
        },
        depth,
        isFolder: false,
        expanded: false,
        parentFolderId,
        remainingCount: nodes.length - cap,
      });
    }
  };

  for (const rg of rawGroups) {
    if (!initializedGroups.has(rg.id)) {
      initializedGroups.add(rg.id);
      if (rg.defaultCollapsed) collapsedGroups.add(rg.id);
    }
    ensureExpansion(rg.items);
  }

  const groups = q
    ? rawGroups
        .map((g) => ({
          ...g,
          items: filterTreeNodes(g.items, q),
        }))
        .filter((g) => g.items.length > 0)
    : rawGroups;

  for (const g of groups) {
    const collapsed = !q && collapsedGroups.has(g.id);
    const pane = document.createElement('section');
    pane.className = 'vr-pane pane';

    const header = document.createElement('div');
    header.className = 'pane-header';
    header.setAttribute('role', 'button');
    header.tabIndex = 0;
    header.setAttribute('aria-expanded', String(!collapsed));
    header.appendChild(codiconEl(collapsed ? 'chevron-right' : 'chevron-down'));
    const titleSpan = document.createElement('span');
    titleSpan.className = 'ip-ellipsis';
    titleSpan.textContent = g.label ?? g.title ?? g.id;
    header.appendChild(titleSpan);
    if (g.badge !== undefined) {
      const count = document.createElement('span');
      count.className = 'vr-pane-count';
      count.textContent = String(g.badge);
      header.appendChild(count);
    }

    const toggleGroup = () => {
      if (collapsedGroups.has(g.id)) collapsedGroups.delete(g.id);
      else collapsedGroups.add(g.id);
      onRerender();
    };
    header.addEventListener('click', toggleGroup);
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleGroup();
      }
    });
    pane.appendChild(header);

    if (!collapsed) {
      const flat: FlatVisibleTreeNode[] = [];
      flattenNodes(g.items, 0, null, Boolean(q), flat);
      if (flat.length > 0) {
        const body = document.createElement('div');
        body.className = 'pane-body';
        body.setAttribute('role', 'tree');
        body.setAttribute('aria-label', g.label ?? g.title ?? g.id);

        const rowEls: HTMLElement[] = [];
        flat.forEach((entry, idx) => {
          const { node, depth, isFolder, expanded, parentFolderId } = entry;
          const selected = entry.kind === 'node' && node.id === selectedTreeItemId;
          const row = document.createElement('div');
          row.className = entry.kind === 'more' ? 'vr-tree-row vr-tree-more' : 'vr-tree-row';
          row.setAttribute('role', 'treeitem');
          row.setAttribute('aria-level', String(depth + 1));
          row.setAttribute('aria-selected', String(selected));
          row.setAttribute('data-tree-id', node.id);
          if (isFolder) {
            row.setAttribute('aria-expanded', String(expanded));
            row.setAttribute('data-tree-kind', 'folder');
          } else {
            row.setAttribute('data-tree-kind', 'leaf');
          }
          if (node.title) row.title = node.title;
          row.tabIndex = selected || (idx === 0 && !flat.some((f) => f.node.id === selectedTreeItemId)) ? 0 : -1;

          if (depth > 0) {
            const guides = document.createElement('span');
            guides.className = 'vr-tree-guides';
            guides.setAttribute('aria-hidden', 'true');
            for (let d = 0; d < depth; d++) {
              const guide = document.createElement('span');
              guide.className = 'vr-tree-guide';
              guides.appendChild(guide);
            }
            row.appendChild(guides);
          }

          if (isFolder) {
            const twistie = document.createElement('span');
            twistie.className = 'vr-tree-twistie';
            twistie.appendChild(codiconEl(expanded ? 'chevron-down' : 'chevron-right'));
            row.appendChild(twistie);
          } else {
            const spacer = document.createElement('span');
            spacer.className = 'vr-tree-twistie-leaf';
            spacer.setAttribute('aria-hidden', 'true');
            row.appendChild(spacer);
          }

          if (node.icon || node.glyphChar) {
            const iconEl = codiconEl(node.icon || 'symbol-misc', node.glyphChar);
            iconEl.classList.add('vr-tree-glyph');
            row.appendChild(iconEl);
          }

          const lbl = document.createElement('span');
          lbl.className = 'ip-ellipsis';
          lbl.textContent = node.label;
          row.appendChild(lbl);

          if (node.detail !== undefined) {
            const det = document.createElement('span');
            det.className = 'vr-tree-row-detail';
            det.textContent = node.detail;
            row.appendChild(det);
          } else if (node.badge !== undefined) {
            const b = document.createElement('span');
            b.className = 'vr-tree-row-badge';
            b.textContent = String(node.badge);
            row.appendChild(b);
          }

          const activateNode = () => {
            if (entry.kind === 'more' && parentFolderId) {
              uncappedFolders.add(parentFolderId);
              onRerender();
              return;
            }
            if (isFolder) {
              if (expandedTreeNodes.has(node.id)) expandedTreeNodes.delete(node.id);
              else expandedTreeNodes.add(node.id);
              onSelectTreeItem(node.id);
              onRerender();
            } else {
              onSelectTreeItem(node.id);
            }
          };

          row.addEventListener('click', activateNode);
          row.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              activateNode();
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              rowEls[Math.min(rowEls.length - 1, idx + 1)]?.focus();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              rowEls[Math.max(0, idx - 1)]?.focus();
            } else if (e.key === 'Home') {
              e.preventDefault();
              rowEls[0]?.focus();
            } else if (e.key === 'End') {
              e.preventDefault();
              rowEls[rowEls.length - 1]?.focus();
            } else if (e.key === 'ArrowRight' && isFolder) {
              e.preventDefault();
              if (!expanded) {
                expandedTreeNodes.add(node.id);
                onRerender();
              } else {
                rowEls[Math.min(rowEls.length - 1, idx + 1)]?.focus();
              }
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              if (isFolder && expanded) {
                expandedTreeNodes.delete(node.id);
                onRerender();
              } else if (parentFolderId) {
                const parentIdx = flat.findIndex((f) => f.node.id === parentFolderId);
                if (parentIdx >= 0) rowEls[parentIdx]?.focus();
              }
            }
          });

          rowEls.push(row);
          body.appendChild(row);
        });
        pane.appendChild(body);
      }
    }
    container.appendChild(pane);
  }
}
