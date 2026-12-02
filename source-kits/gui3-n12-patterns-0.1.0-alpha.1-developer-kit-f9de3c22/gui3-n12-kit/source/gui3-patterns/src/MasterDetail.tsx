import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Badge, Button, Input, Select } from '@gui3/primitives';
import { Drawer, SidebarViewFrame, SplitPane } from '@gui3/containers';
import { Tree, type TreeCommand } from '@gui3/tree';
import {
  HexAddressField,
  InspectorRow,
  NumericField,
  PropertyInspector,
  fieldErrorId,
  focusFieldById,
  type FieldValidationIssue,
  type HexFieldCommand,
  type NumericFieldCommand,
  type PropertyInspectorCommand,
} from '@gui3/forms';
import {
  DataGrid,
  createSelectionStore,
  defaultQuery,
  setRowsSelected,
  type DataSource,
  type TableColumn,
  type TableQuery,
  type TableSlots,
} from '@gui3/table';
import { LineChart } from '@gui3/charts/LineChart';
import {
  DEFAULT_EXPANDED_BANK_IDS,
  REGISTER_BANK_NAMES,
  buildRegisterTreeNodes,
  createSyntheticRegisters,
} from './fixtures.js';
import {
  checkSelectedVisibility,
  ensureSubjectAncestorsExpanded,
  hasActiveFieldDraft,
  isValidRegisterId,
  resolveEffectiveLayout,
} from './state.js';
import type {
  EscapeResolutionKind,
  InvokingControlDescriptor,
  InvokingControlSource,
  MasterDetailDockMode,
  MasterDetailProps,
  RegisterClockSource,
  RegisterFieldDrafts,
  RegisterRecord,
} from './types.js';

const useHostLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const CLOCK_SOURCE_OPTIONS: readonly { readonly value: RegisterClockSource; readonly label: string }[] = [
  { value: 'pll_core', label: 'Core PLL (pll_core)' },
  { value: 'pll_bus', label: 'Fabric PLL (pll_bus)' },
  { value: 'ref_xtal', label: 'Reference XTAL (ref_xtal)' },
  { value: 'bypass', label: 'Direct Bypass (bypass)' },
];

export function MasterDetail({
  label = 'Register Map MasterDetail',
  registers: propRegisters,
  initialSelectedId = 0,
  selectedId: controlledSelectedId,
  onSelectedIdChange,
  initialExpandedIds = DEFAULT_EXPANDED_BANK_IDS,
  expandedIds: controlledExpandedIds,
  onExpandedIdsChange,
  dockMode: controlledDockMode,
  defaultDockMode = 'auto',
  onDockModeChange,
  detailOpen: controlledDetailOpen,
  defaultDetailOpen = true,
  onDetailOpenChange,
  narrowBreakpointPx = 720,
  defaultSplitSize = 760,
  chartRenderer = 'svg',
  showDockControls = true,
  showProvenanceBanner = true,
  provenanceLabel = '@gui3/patterns 0.1.0-alpha.1 · MasterDetail · SVG via @gui3/charts 0.1.0 offline bridge (F-1 isolated-sample SVG limitation tracked separately)',
  className,
  style,
  onCommand,
  onStateSnapshot,
}: MasterDetailProps): JSX.Element {
  const [localRegisters, setLocalRegisters] = useState<readonly RegisterRecord[]>(
    () => propRegisters ?? createSyntheticRegisters(8)
  );
  useEffect(() => {
    if (propRegisters) setLocalRegisters(propRegisters);
  }, [propRegisters]);

  const registersById = useMemo(() => {
    const map = new Map<number, RegisterRecord>();
    for (const r of localRegisters) map.set(r.id, r);
    return map;
  }, [localRegisters]);

  const [localSelectedId, setLocalSelectedId] = useState<number | null>(() =>
    isValidRegisterId(initialSelectedId, registersById) ? initialSelectedId : 0
  );
  const selectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : localSelectedId;

  const [localExpandedIds, setLocalExpandedIds] = useState<readonly number[]>(
    () => [...initialExpandedIds]
  );
  const expandedIds =
    controlledExpandedIds !== undefined ? controlledExpandedIds : localExpandedIds;

  const [localDockMode, setLocalDockMode] = useState<MasterDetailDockMode>(defaultDockMode);
  const dockMode = controlledDockMode !== undefined ? controlledDockMode : localDockMode;

  const [localDetailOpen, setLocalDetailOpen] = useState<boolean>(defaultDetailOpen);
  const detailOpen =
    controlledDetailOpen !== undefined ? controlledDetailOpen : localDetailOpen;

  const [splitSize, setSplitSize] = useState<number>(defaultSplitSize);
  const [shellWidth, setShellWidth] = useState<number>(1280);
  const [treeFilter, setTreeFilter] = useState<string>('');
  const [treeActiveId, setTreeActiveId] = useState<number | null>(
    selectedId !== null ? selectedId : 0
  );
  const [gridQuery, setGridQuery] = useState<TableQuery>(() => ({
    ...defaultQuery,
    pageSize: Math.max(64, localRegisters.length),
  }));
  const [gridResetNonce, setGridResetNonce] = useState<number>(0);

  const [draftsByEntity, setDraftsByEntity] = useState<ReadonlyMap<number, RegisterFieldDrafts>>(
    () => new Map()
  );

  const [treeScrollTop, setTreeScrollTop] = useState<number>(0);
  const [gridScrollTop, setGridScrollTop] = useState<number>(0);
  const savedTreeScrollRef = useRef<number>(0);
  const savedGridScrollRef = useRef<number>(0);
  const restoringScrollRef = useRef<boolean>(false);
  const transitionFreezeUntilRef = useRef<number>(0);

  const [lastEscapeKind, setLastEscapeKind] = useState<EscapeResolutionKind>('none');
  const [invokingMeta, setInvokingMeta] = useState<InvokingControlDescriptor>({
    source: 'tree',
    registerId: selectedId,
    elementTag: 'DIV',
    ariaLabel: 'Register hierarchy',
  });

  const shellRef = useRef<HTMLElement | null>(null);
  const treeViewportRef = useRef<HTMLDivElement | null>(null);
  const gridPaneRef = useRef<HTMLElement | null>(null);
  const reopenBtnRef = useRef<HTMLButtonElement | null>(null);
  const retainedRevealBtnRef = useRef<HTMLButtonElement | null>(null);
  const inspectorFirstFieldRef = useRef<HTMLInputElement | null>(null);
  const drawerGuardWrapRef = useRef<HTMLDivElement | null>(null);
  const splitDetailHostRef = useRef<HTMLDivElement | null>(null);
  const gridInspectButtonsRef = useRef<Map<number, HTMLButtonElement | null>>(new Map());

  const invokingTriggerRef = useRef<HTMLElement | null>(null);
  const invokingMetaRef = useRef<InvokingControlDescriptor>(invokingMeta);
  invokingMetaRef.current = invokingMeta;

  const activeDrafts = selectedId !== null ? draftsByEntity.get(selectedId) : undefined;
  const activeHasDraft = hasActiveFieldDraft(activeDrafts);
  const activeHasDraftRef = useRef<boolean>(activeHasDraft);
  activeHasDraftRef.current = activeHasDraft;
  const escapeConsumedByFieldRef = useRef<boolean>(false);

  const [selectionStore] = useState(() => {
    const store = createSelectionStore();
    if (selectedId !== null) {
      setRowsSelected(store, [selectedId], true, true);
    }
    return store;
  });

  const syncingSelectionRef = useRef<boolean>(false);

  const setSelectedSubject = useCallback(
    (nextId: number | null, source?: InvokingControlSource) => {
      if (controlledSelectedId === undefined) {
        setLocalSelectedId(nextId);
      }
      onSelectedIdChange?.(nextId);
      if (nextId !== null) {
        setTreeActiveId(nextId);
        syncingSelectionRef.current = true;
        setRowsSelected(selectionStore, [nextId], true, true);
        syncingSelectionRef.current = false;
        if (source) {
          onCommand?.({ type: 'selectRegister', id: nextId, source });
        }
      }
    },
    [controlledSelectedId, onSelectedIdChange, selectionStore, onCommand]
  );

  const setExpanded = useCallback(
    (next: readonly number[]) => {
      if (controlledExpandedIds === undefined) {
        setLocalExpandedIds(next);
      }
      onExpandedIdsChange?.(next);
    },
    [controlledExpandedIds, onExpandedIdsChange]
  );

  const setDetailVisibility = useCallback(
    (
      open: boolean,
      reason: 'invoke' | 'escape' | 'collapse-button' | 'reopen-button' | 'drawer-close'
    ) => {
      if (controlledDetailOpen === undefined) {
        setLocalDetailOpen(open);
      }
      onDetailOpenChange?.(open);
      onCommand?.({ type: 'toggleDetail', open, reason });
    },
    [controlledDetailOpen, onDetailOpenChange, onCommand]
  );

  const setDock = useCallback(
    (mode: MasterDetailDockMode) => {
      if (controlledDockMode === undefined) {
        setLocalDockMode(mode);
      }
      onDockModeChange?.(mode);
      onCommand?.({ type: 'changeDockMode', dockMode: mode });
    },
    [controlledDockMode, onDockModeChange, onCommand]
  );

  const applySavedScrollPositions = useCallback(() => {
    const treeEl = treeViewportRef.current;
    const gridEl = gridPaneRef.current?.querySelector('.g3-table-scroll') as HTMLDivElement | null;
    restoringScrollRef.current = true;
    if (treeEl && savedTreeScrollRef.current > 0) {
      const maxTree = Math.max(0, treeEl.scrollHeight - treeEl.clientHeight);
      const targetTree = maxTree > 0 ? Math.min(savedTreeScrollRef.current, maxTree) : savedTreeScrollRef.current;
      if (treeEl.scrollTop !== targetTree) treeEl.scrollTop = targetTree;
      setTreeScrollTop(treeEl.scrollTop);
    }
    if (gridEl && savedGridScrollRef.current > 0) {
      const maxGrid = Math.max(0, gridEl.scrollHeight - gridEl.clientHeight);
      const targetGrid = maxGrid > 0 ? Math.min(savedGridScrollRef.current, maxGrid) : savedGridScrollRef.current;
      if (gridEl.scrollTop !== targetGrid) gridEl.scrollTop = targetGrid;
      setGridScrollTop(gridEl.scrollTop);
    }
    restoringScrollRef.current = false;
  }, []);

  const markLayoutTransitionAndRestore = useCallback(() => {
    transitionFreezeUntilRef.current = performance.now() + 90;
    applySavedScrollPositions();
    const win = shellRef.current?.ownerDocument.defaultView;
    if (win) {
      win.requestAnimationFrame(() => {
        applySavedScrollPositions();
      });
    }
  }, [applySavedScrollPositions]);

  // Measure container width and guard master scroll positions across resize & viewport shifts
  useHostLayoutEffect(() => {
    const el = shellRef.current;
    const treeEl = treeViewportRef.current;
    const win = el?.ownerDocument.defaultView;
    if (!el || !win) return;
    const updateWidth = () => {
      transitionFreezeUntilRef.current = performance.now() + 90;
      const w = el.clientWidth || win.innerWidth;
      if (w > 0) setShellWidth(w);
      applySavedScrollPositions();
    };
    updateWidth();
    const ro = new win.ResizeObserver(updateWidth);
    ro.observe(el);
    if (treeEl) ro.observe(treeEl);
    win.addEventListener('resize', updateWidth);
    return () => {
      ro.disconnect();
      win.removeEventListener('resize', updateWidth);
    };
  }, [applySavedScrollPositions]);

  const effectiveLayout = useMemo(
    () => resolveEffectiveLayout(dockMode, shellWidth, narrowBreakpointPx),
    [dockMode, shellWidth, narrowBreakpointPx]
  );
  const effectiveLayoutRef = useRef(effectiveLayout);
  effectiveLayoutRef.current = effectiveLayout;

  const resolveInvokingElement = useCallback((): HTMLElement | null => {
    const doc = shellRef.current?.ownerDocument;
    if (!doc) return invokingTriggerRef.current;
    const current = invokingTriggerRef.current;
    if (current && current.ownerDocument === doc && current.isConnected) {
      return current;
    }
    const meta = invokingMetaRef.current;
    if (meta.source === 'tree' && treeViewportRef.current?.isConnected) {
      invokingTriggerRef.current = treeViewportRef.current;
      return treeViewportRef.current;
    }
    if (meta.source === 'grid-button' && meta.registerId !== null) {
      const btn =
        gridInspectButtonsRef.current.get(meta.registerId) ??
        (gridPaneRef.current?.querySelector(
          `button[data-master-trigger="grid-inspect-${meta.registerId}"]`
        ) as HTMLButtonElement | null);
      if (btn?.isConnected) {
        invokingTriggerRef.current = btn;
        return btn;
      }
    }
    if (meta.source === 'grid-cell' && meta.registerId !== null) {
      const selector = meta.columnId
        ? `tr[data-row-id="${meta.registerId}"] td[data-column-id="${meta.columnId}"]`
        : `tr[data-row-id="${meta.registerId}"] td[role="gridcell"]`;
      const cell = gridPaneRef.current?.querySelector(selector) as HTMLElement | null;
      if (cell?.isConnected) {
        invokingTriggerRef.current = cell;
        return cell;
      }
    }
    if (meta.source === 'toolbar-reopen' && reopenBtnRef.current?.isConnected) {
      invokingTriggerRef.current = reopenBtnRef.current;
      return reopenBtnRef.current;
    }
    if (treeViewportRef.current?.isConnected) {
      invokingTriggerRef.current = treeViewportRef.current;
      return treeViewportRef.current;
    }
    return current;
  }, []);

  useHostLayoutEffect(() => {
    if (!invokingTriggerRef.current && treeViewportRef.current?.isConnected) {
      invokingTriggerRef.current = treeViewportRef.current;
    }
  }, []);

  const recordInvokingControl = useCallback(
    (
      element: HTMLElement | null,
      source: InvokingControlSource,
      regId: number | null,
      columnId?: string
    ) => {
      if (element) {
        invokingTriggerRef.current = element;
      }
      setInvokingMeta({
        source,
        registerId: regId,
        columnId,
        elementTag: element?.tagName,
        ariaLabel: element?.getAttribute('aria-label') ?? undefined,
      });
    },
    []
  );

  useEffect(() => {
    const sub = selectionStore.subscribe(() => {
      if (syncingSelectionRef.current) return;
      const s = selectionStore.state;
      if (s.mode === 'explicit') {
        const arr = Array.from(s.ids);
        const latest = arr.length > 0 ? Number(arr[arr.length - 1]) : null;
        if (latest !== null && registersById.has(latest) && latest !== selectedId) {
          const doc = shellRef.current?.ownerDocument;
          const active = doc?.activeElement as HTMLElement | null;
          if (active && gridPaneRef.current?.contains(active)) {
            const cell = active.closest('td[data-column-id]') as HTMLElement | null;
            recordInvokingControl(
              active,
              cell ? 'grid-cell' : 'grid-button',
              latest,
              cell?.dataset.columnId
            );
          }
          if (controlledSelectedId === undefined) setLocalSelectedId(latest);
          onSelectedIdChange?.(latest);
          setTreeActiveId(latest);
          onCommand?.({ type: 'selectRegister', id: latest, source: 'grid-cell' });
        }
      }
    });
    return () => {
      if (typeof sub === 'function') sub();
      else sub.unsubscribe();
    };
  }, [
    selectionStore,
    registersById,
    selectedId,
    controlledSelectedId,
    onSelectedIdChange,
    recordInvokingControl,
    onCommand,
  ]);

  useHostLayoutEffect(() => {
    const treeEl = treeViewportRef.current;
    const gridEl = gridPaneRef.current?.querySelector('.g3-table-scroll') as HTMLDivElement | null;

    const onTreeScroll = () => {
      if (!treeEl || restoringScrollRef.current) return;
      if (performance.now() < transitionFreezeUntilRef.current) {
        applySavedScrollPositions();
        return;
      }
      savedTreeScrollRef.current = treeEl.scrollTop;
      setTreeScrollTop(treeEl.scrollTop);
    };
    const onGridScroll = () => {
      if (!gridEl || restoringScrollRef.current) return;
      if (performance.now() < transitionFreezeUntilRef.current) {
        applySavedScrollPositions();
        return;
      }
      savedGridScrollRef.current = gridEl.scrollTop;
      setGridScrollTop(gridEl.scrollTop);
    };

    treeEl?.addEventListener('scroll', onTreeScroll, { passive: true });
    gridEl?.addEventListener('scroll', onGridScroll, { passive: true });
    return () => {
      treeEl?.removeEventListener('scroll', onTreeScroll);
      gridEl?.removeEventListener('scroll', onGridScroll);
    };
  }, [gridResetNonce, applySavedScrollPositions]);

  useHostLayoutEffect(() => {
    markLayoutTransitionAndRestore();
  }, [effectiveLayout, dockMode, detailOpen, splitSize, shellWidth, markLayoutTransitionAndRestore]);

  useHostLayoutEffect(() => {
    const root = shellRef.current?.closest('.gui3-root');
    const win = shellRef.current?.ownerDocument.defaultView;
    if (!root || !win) return;
    const mo = new win.MutationObserver(() => {
      markLayoutTransitionAndRestore();
    });
    mo.observe(root, {
      attributes: true,
      attributeFilter: ['data-gui3-density', 'data-gui3-theme', 'style'],
    });
    return () => mo.disconnect();
  }, [markLayoutTransitionAndRestore]);

  const treeNodes = useMemo(() => buildRegisterTreeNodes(localRegisters), [localRegisters]);

  const openAndFocusDetailFromTrigger = useCallback(
    (
      regId: number,
      triggerEl: HTMLElement | null,
      source: InvokingControlSource,
      columnId?: string,
      focusInspectorInSplit = true
    ) => {
      recordInvokingControl(triggerEl, source, regId, columnId);
      setSelectedSubject(regId, source);
      setDetailVisibility(true, 'invoke');
      if (effectiveLayoutRef.current === 'split' && focusInspectorInSplit) {
        const win = shellRef.current?.ownerDocument.defaultView;
        win?.requestAnimationFrame(() => {
          const target = inspectorFirstFieldRef.current;
          if (target && target.isConnected && !target.disabled) {
            target.focus({ preventScroll: true });
          }
        });
      }
    },
    [recordInvokingControl, setSelectedSubject, setDetailVisibility]
  );

  const columns = useMemo<readonly TableColumn<RegisterRecord>[]>(
    () => [
      {
        id: 'name',
        label: 'Register',
        width: 152,
        pin: 'start',
        value: (row) => row.name,
        format: (row) => (
          <strong className="g3-md-readonly-kv">{row.name}</strong>
        ),
      },
      {
        id: 'inspect',
        label: 'Detail',
        width: 86,
        value: (row) => row.id,
        format: (row) => (
          <span className="g3-md-inspect-cell-btn">
            <Button
              ref={(btn) => {
                if (btn) gridInspectButtonsRef.current.set(row.id, btn);
                else gridInspectButtonsRef.current.delete(row.id);
              }}
              data-master-trigger={`grid-inspect-${row.id}`}
              aria-label={`Inspect ${row.name} (ID ${row.id})`}
              onCommand={() => {
                const btn = gridInspectButtonsRef.current.get(row.id) ?? null;
                openAndFocusDetailFromTrigger(row.id, btn, 'grid-button', 'inspect', true);
              }}
            >
              Inspect
            </Button>
          </span>
        ),
      },
      {
        id: 'samples',
        label: 'History',
        kind: 'chart',
        width: 96,
        value: (row) => row.samples.filter((v): v is number => v !== null).length,
        format: (row) =>
          `${row.samples.filter((v): v is number => v !== null).length}/${row.samples.length} pts`,
      },
      {
        id: 'address',
        label: 'Address',
        width: 112,
        value: (row) => row.address,
        format: (row) => <span className="g3-md-readonly-kv">{row.address}</span>,
      },
      {
        id: 'bank',
        label: 'Bank',
        width: 92,
        facets: REGISTER_BANK_NAMES,
        value: (row) => row.bank,
      },
      {
        id: 'divider',
        label: 'Divider',
        kind: 'number',
        width: 78,
        value: (row) => row.divider,
      },
      {
        id: 'thresholdMv',
        label: 'Threshold',
        kind: 'number',
        width: 94,
        value: (row) => row.thresholdMv,
        format: (row) => `${row.thresholdMv} mV`,
      },
      {
        id: 'access',
        label: 'Access',
        kind: 'status',
        width: 74,
        facets: ['RW', 'RO'],
        value: (row) => row.access,
      },
      {
        id: 'id',
        label: 'ID',
        kind: 'number',
        width: 64,
        value: (row) => row.id,
      },
    ],
    [openAndFocusDetailFromTrigger]
  );

  const gridSource = useMemo<DataSource<RegisterRecord>>(
    () => ({ mode: 'client', rows: localRegisters }),
    [localRegisters]
  );

  const gridSlots = useMemo<TableSlots<RegisterRecord>>(
    () => ({
      chartDetail: ({ row }) => (
        <div data-testid={`history-chart-detail-${row.id}`}>
          <LineChart
            title={`${row.seriesLabel} samples`}
            summary={`${row.name} (${row.address}) · Row ID ${row.id} · ${chartRenderer.toUpperCase()} offline bridge`}
            renderer={chartRenderer}
            defaultShowTable
            x={row.x}
            pointIds={row.pointIds}
            xUnit="sample"
            series={[
              {
                id: row.id,
                label: row.seriesLabel,
                values: row.samples,
                colorToken: 'info-fg',
                pattern: 'solid',
                marker: 'circle',
              },
            ]}
          />
          <p className="g3-md-chart-note" data-testid="history-chart-provenance">
            {`Row ID ${row.id} (${row.name}) · Renderer: ${chartRenderer.toUpperCase()} via delivered @gui3/charts 0.1.0 offline bridge. Shipped fixture preserves numeric 0 and null gaps; isolated post-gap sample rendering (F-1) is tracked separately.`}
          </p>
        </div>
      ),
    }),
    [chartRenderer]
  );

  const handleTreeCommand = useCallback(
    (cmd: TreeCommand) => {
      transitionFreezeUntilRef.current = 0;
      if (cmd.type === 'expand') {
        const set = new Set(expandedIds);
        if (cmd.expanded) set.add(cmd.id);
        else set.delete(cmd.id);
        setExpanded(Array.from(set));
        return;
      }
      if (cmd.type === 'focus') {
        setTreeActiveId(cmd.id);
        const win = shellRef.current?.ownerDocument.defaultView;
        win?.requestAnimationFrame(() => {
          if (treeViewportRef.current) {
            savedTreeScrollRef.current = treeViewportRef.current.scrollTop;
            setTreeScrollTop(treeViewportRef.current.scrollTop);
          }
        });
        return;
      }
      if (cmd.type === 'select' || cmd.type === 'activate') {
        if (!registersById.has(cmd.id)) {
          if (cmd.type === 'activate') {
            const set = new Set(expandedIds);
            if (set.has(cmd.id)) set.delete(cmd.id);
            else set.add(cmd.id);
            setExpanded(Array.from(set));
          }
          return;
        }
        if (treeViewportRef.current) {
          savedTreeScrollRef.current = treeViewportRef.current.scrollTop;
          setTreeScrollTop(treeViewportRef.current.scrollTop);
        }
        const shouldOpenOrEnter =
          cmd.type === 'activate' || effectiveLayoutRef.current === 'drawer';
        recordInvokingControl(treeViewportRef.current, 'tree', cmd.id);
        setSelectedSubject(cmd.id, 'tree');
        if (shouldOpenOrEnter) {
          setDetailVisibility(true, 'invoke');
          if (cmd.type === 'activate' && effectiveLayoutRef.current === 'split') {
            const win = shellRef.current?.ownerDocument.defaultView;
            win?.requestAnimationFrame(() => {
              inspectorFirstFieldRef.current?.focus({ preventScroll: true });
            });
          }
        }
      }
    },
    [expandedIds, setExpanded, registersById, recordInvokingControl, setSelectedSubject, setDetailVisibility]
  );

  const handleGridKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      transitionFreezeUntilRef.current = 0;
      if (event.defaultPrevented || event.key !== 'Enter') return;
      const target = event.target as HTMLElement | null;
      if (!target || target.closest('thead,[data-gui3-portal],dialog,input,select,textarea')) return;
      const cell = target.closest('td[role="gridcell"]') as HTMLElement | null;
      const rowEl = target.closest('tr[data-row-id]') as HTMLElement | null;
      if (!cell || !rowEl) return;
      const colId = cell.dataset.columnId;
      if (colId === 'samples' || cell.dataset.editable === 'true') return;
      const rawId = Number(rowEl.dataset.rowId);
      if (!registersById.has(rawId)) return;

      const gridScroll = gridPaneRef.current?.querySelector('.g3-table-scroll') as HTMLElement | null;
      if (gridScroll) {
        savedGridScrollRef.current = gridScroll.scrollTop;
        setGridScrollTop(gridScroll.scrollTop);
      }

      if (colId === 'inspect' && target === cell) {
        event.preventDefault();
        const btn = cell.querySelector('button') as HTMLButtonElement | null;
        if (btn) {
          btn.focus({ preventScroll: true });
          openAndFocusDetailFromTrigger(rawId, btn, 'grid-button', 'inspect', true);
          return;
        }
      }

      if (target === cell) {
        event.preventDefault();
        openAndFocusDetailFromTrigger(rawId, cell, 'grid-cell', colId, true);
      }
    },
    [registersById, openAndFocusDetailFromTrigger]
  );

  const selectedRegister = selectedId !== null ? registersById.get(selectedId) ?? null : null;

  const updateDraftEntry = useCallback(
    (
      entityId: number,
      field: keyof RegisterFieldDrafts,
      entry: RegisterFieldDrafts[keyof RegisterFieldDrafts]
    ) => {
      setDraftsByEntity((prev) => {
        const next = new Map(prev);
        const cur = { ...(next.get(entityId) ?? {}) };
        if (entry === undefined) delete cur[field];
        else cur[field] = entry;
        if (!hasActiveFieldDraft(cur)) next.delete(entityId);
        else next.set(entityId, cur);
        return next;
      });
    },
    []
  );

  const handleNumericCommand = useCallback(
    (cmd: NumericFieldCommand) => {
      const id = cmd.entityId ?? selectedId;
      if (id === null || id === undefined || !registersById.has(id)) return;
      const field = cmd.fieldId as 'divider' | 'thresholdMv';
      if (cmd.type === 'draftNumber') {
        updateDraftEntry(id, field, {
          raw: cmd.raw,
          valid: cmd.valid,
          error: cmd.error,
        });
      } else if (cmd.type === 'commitNumber') {
        setLocalRegisters((prev) =>
          prev.map((r) => (r.id === id ? { ...r, [field]: cmd.value } : r))
        );
        updateDraftEntry(id, field, undefined);
        onCommand?.({ type: 'commitField', id, fieldId: field, value: cmd.value });
      } else if (cmd.type === 'revertDraft') {
        escapeConsumedByFieldRef.current = true;
        queueMicrotask(() => {
          escapeConsumedByFieldRef.current = false;
        });
        updateDraftEntry(id, field, undefined);
        setLastEscapeKind('field-revert');
        onCommand?.({ type: 'revertFieldDraft', id, fieldId: field });
      }
    },
    [selectedId, registersById, updateDraftEntry, onCommand]
  );

  const handleHexCommand = useCallback(
    (cmd: HexFieldCommand) => {
      const id = cmd.entityId ?? selectedId;
      if (id === null || id === undefined || !registersById.has(id)) return;
      if (cmd.type === 'draftHex') {
        updateDraftEntry(id, 'address', {
          raw: cmd.raw,
          valid: cmd.valid,
          error: cmd.error,
        });
      } else if (cmd.type === 'commitHex') {
        setLocalRegisters((prev) =>
          prev.map((r) => (r.id === id ? { ...r, address: cmd.formatted } : r))
        );
        updateDraftEntry(id, 'address', undefined);
        onCommand?.({ type: 'commitField', id, fieldId: 'address', value: cmd.formatted });
      } else if (cmd.type === 'revertHexDraft') {
        escapeConsumedByFieldRef.current = true;
        queueMicrotask(() => {
          escapeConsumedByFieldRef.current = false;
        });
        updateDraftEntry(id, 'address', undefined);
        setLastEscapeKind('field-revert');
        onCommand?.({ type: 'revertFieldDraft', id, fieldId: 'address' });
      }
    },
    [selectedId, registersById, updateDraftEntry, onCommand]
  );

  const handleClockSourceChange = useCallback(
    (nextSource: RegisterClockSource) => {
      if (selectedId === null || !registersById.has(selectedId)) return;
      setLocalRegisters((prev) =>
        prev.map((r) => (r.id === selectedId ? { ...r, clockSource: nextSource } : r))
      );
      onCommand?.({
        type: 'commitField',
        id: selectedId,
        fieldId: 'clockSource',
        value: nextSource,
      });
    },
    [selectedId, registersById, onCommand]
  );

  const handleInspectorCommand = useCallback((cmd: PropertyInspectorCommand) => {
    if (cmd.type === 'focusField') {
      const doc = shellRef.current?.ownerDocument;
      focusFieldById(doc, cmd.controlId);
    }
  }, []);

  const drawerCleanupRef = useRef<(() => void) | null>(null);

  useHostLayoutEffect(() => {
    const doc = shellRef.current?.ownerDocument;
    if (!doc) return;
    const onKeyDownCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        escapeConsumedByFieldRef.current = activeHasDraftRef.current;
      }
    };
    doc.addEventListener('keydown', onKeyDownCapture, true);
    return () => {
      doc.removeEventListener('keydown', onKeyDownCapture, true);
    };
  }, []);

  const setDrawerGuardWrap = useCallback(
    (wrap: HTMLDivElement | null) => {
      drawerCleanupRef.current?.();
      drawerCleanupRef.current = null;
      drawerGuardWrapRef.current = wrap;
      const dialog = wrap?.closest('dialog');
      const doc = wrap?.ownerDocument;
      if (!dialog || !doc) return;

      const onDocKeyDownCapture = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          escapeConsumedByFieldRef.current = activeHasDraftRef.current;
        }
      };

      const onDocCancelCapture = (e: Event) => {
        if (e.target !== dialog) return;
        if (escapeConsumedByFieldRef.current || activeHasDraftRef.current) {
          e.preventDefault();
          e.stopImmediatePropagation();
          e.stopPropagation();
          escapeConsumedByFieldRef.current = false;
          setLastEscapeKind('field-revert');
        } else {
          resolveInvokingElement();
          setLastEscapeKind('detail-dismiss-drawer');
        }
      };

      doc.addEventListener('keydown', onDocKeyDownCapture, true);
      doc.addEventListener('cancel', onDocCancelCapture, true);
      drawerCleanupRef.current = () => {
        doc.removeEventListener('keydown', onDocKeyDownCapture, true);
        doc.removeEventListener('cancel', onDocCancelCapture, true);
      };
    },
    [resolveInvokingElement]
  );

  const handleSplitDetailKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) {
        return;
      }
      if (activeHasDraftRef.current || escapeConsumedByFieldRef.current) {
        escapeConsumedByFieldRef.current = false;
        setLastEscapeKind('field-revert');
        return;
      }
      const doc = event.currentTarget.ownerDocument;
      const openChildOverlay = doc.querySelector(
        '[data-gui3-portal] dialog[open], [data-gui3-portal] [role="listbox"], [data-gui3-portal] [role="menu"], [data-gui3-portal] [role="dialog"]'
      );
      if (openChildOverlay) {
        setLastEscapeKind('child-overlay-dismiss');
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      const target = resolveInvokingElement();
      if (target && target.isConnected) {
        target.focus({ preventScroll: true });
      }
      setLastEscapeKind('detail-return-split');
    },
    [resolveInvokingElement]
  );

  const handleDrawerClose = useCallback(() => {
    resolveInvokingElement();
    setLastEscapeKind('detail-dismiss-drawer');
    setDetailVisibility(false, 'escape');
  }, [resolveInvokingElement, setDetailVisibility]);

  const visibility = useMemo(
    () =>
      checkSelectedVisibility(
        selectedId,
        localRegisters,
        columns,
        expandedIds,
        treeFilter,
        gridQuery
      ),
    [selectedId, localRegisters, columns, expandedIds, treeFilter, gridQuery]
  );

  const revealSelectedSubject = useCallback(() => {
    if (!selectedRegister) return;
    transitionFreezeUntilRef.current = 0;
    setTreeFilter('');
    setGridQuery((prev) => ({ ...prev, search: '', filters: {}, pageIndex: 0 }));
    setGridResetNonce((n) => n + 1);
    setExpanded(ensureSubjectAncestorsExpanded(expandedIds, selectedRegister));
    setTreeActiveId(selectedRegister.id);
    setDetailVisibility(true, 'invoke');
    onCommand?.({ type: 'revealHiddenSelection', id: selectedRegister.id });
    const win = shellRef.current?.ownerDocument.defaultView;
    win?.requestAnimationFrame(() => {
      treeViewportRef.current?.focus({ preventScroll: false });
    });
  }, [selectedRegister, expandedIds, setExpanded, setDetailVisibility, onCommand]);

  const inspectorIssues = useMemo<readonly FieldValidationIssue[]>(() => {
    if (!selectedRegister || !activeDrafts) return [];
    const list: FieldValidationIssue[] = [];
    const sid = selectedRegister.id;
    if (activeDrafts.divider && !activeDrafts.divider.valid && activeDrafts.divider.error) {
      list.push({
        fieldId: 'divider',
        controlId: `g3-md-divider-${sid}`,
        label: 'Clock Divider Ratio',
        message: activeDrafts.divider.error,
        entityId: sid,
      });
    }
    if (
      activeDrafts.thresholdMv &&
      !activeDrafts.thresholdMv.valid &&
      activeDrafts.thresholdMv.error
    ) {
      list.push({
        fieldId: 'thresholdMv',
        controlId: `g3-md-threshold-${sid}`,
        label: 'Guardband Threshold',
        message: activeDrafts.thresholdMv.error,
        entityId: sid,
      });
    }
    if (activeDrafts.address && !activeDrafts.address.valid && activeDrafts.address.error) {
      list.push({
        fieldId: 'address',
        controlId: `g3-md-address-${sid}`,
        label: 'CSR Base Address',
        message: activeDrafts.address.error,
        entityId: sid,
      });
    }
    return list;
  }, [selectedRegister, activeDrafts]);

  useEffect(() => {
    onStateSnapshot?.({
      selectedId,
      effectiveLayout,
      dockMode,
      detailOpen,
      expandedIds,
      treeFilter,
      gridQuery,
      treeScrollTop,
      gridScrollTop,
      selectedHiddenByFilter: visibility.hiddenByFilter,
      hasActiveDraft: activeHasDraft,
      lastEscapeKind,
      lastInvokingControl: invokingMeta,
    });
  }, [
    selectedId,
    effectiveLayout,
    dockMode,
    detailOpen,
    expandedIds,
    treeFilter,
    gridQuery,
    treeScrollTop,
    gridScrollTop,
    visibility.hiddenByFilter,
    activeHasDraft,
    lastEscapeKind,
    invokingMeta,
    onStateSnapshot,
  ]);

  const renderInspectorContent = () => {
    if (!selectedRegister) {
      return (
        <div className="g3-md-detail-empty" role="status">
          No register selected. Choose a register in the Bank Explorer or Register Grid.
        </div>
      );
    }

    const sid = selectedRegister.id;
    const isReadOnly = selectedRegister.access === 'RO';
    const dividerId = `g3-md-divider-${sid}`;
    const thresholdId = `g3-md-threshold-${sid}`;
    const addrId = `g3-md-address-${sid}`;
    const clkId = `g3-md-clock-src-${sid}`;

    const divErr =
      activeDrafts?.divider && !activeDrafts.divider.valid
        ? activeDrafts.divider.error
        : undefined;
    const thrErr =
      activeDrafts?.thresholdMv && !activeDrafts.thresholdMv.valid
        ? activeDrafts.thresholdMv.error
        : undefined;
    const addrErr =
      activeDrafts?.address && !activeDrafts.address.valid
        ? activeDrafts.address.error
        : undefined;

    return (
      <PropertyInspector
        title={selectedRegister.name}
        subjectId={sid}
        subjectBadge={`ID ${sid} · ${selectedRegister.access}`}
        entityId={sid}
        fluid
        issues={inspectorIssues}
        headerActions={
          effectiveLayout === 'split' ? (
            <Button
              data-testid="collapse-split-detail-btn"
              aria-label="Collapse detail pane"
              onCommand={() => setDetailVisibility(false, 'collapse-button')}
            >
              Hide
            </Button>
          ) : undefined
        }
        sections={[
          {
            id: 'parameters',
            title: 'Timing & Guardband Parameters',
            defaultOpen: true,
            children: (
              <div className="g3-inspector-rows">
                <InspectorRow
                  controlId={dividerId}
                  label="Clock Divider Ratio"
                  description="Integer clock divider factor (1..64). Enter commits; first Escape reverts active edit."
                  unit="div"
                  dirty={activeDrafts?.divider !== undefined}
                  error={divErr}
                >
                  <NumericField
                    ref={inspectorFirstFieldRef}
                    id={dividerId}
                    fieldId="divider"
                    entityId={sid}
                    label="Clock Divider Ratio"
                    value={selectedRegister.divider}
                    draft={activeDrafts?.divider?.raw ?? null}
                    min={1}
                    max={64}
                    integer
                    readOnly={isReadOnly}
                    aria-invalid={Boolean(divErr)}
                    aria-describedby={divErr ? fieldErrorId(dividerId) : undefined}
                    onCommand={handleNumericCommand}
                  />
                </InspectorRow>

                <InspectorRow
                  controlId={thresholdId}
                  label="Guardband Threshold"
                  description="Rail comparator threshold in millivolts (0..4096 mV)."
                  unit="mV"
                  dirty={activeDrafts?.thresholdMv !== undefined}
                  error={thrErr}
                >
                  <NumericField
                    id={thresholdId}
                    fieldId="thresholdMv"
                    entityId={sid}
                    label="Guardband Threshold"
                    value={selectedRegister.thresholdMv}
                    draft={activeDrafts?.thresholdMv?.raw ?? null}
                    min={0}
                    max={4096}
                    integer
                    readOnly={isReadOnly}
                    aria-invalid={Boolean(thrErr)}
                    aria-describedby={thrErr ? fieldErrorId(thresholdId) : undefined}
                    onCommand={handleNumericCommand}
                  />
                </InspectorRow>

                <InspectorRow
                  controlId={addrId}
                  label="CSR Base Address"
                  description="32-bit 4-byte aligned hexadecimal register offset."
                  dirty={activeDrafts?.address !== undefined}
                  error={addrErr}
                >
                  <HexAddressField
                    id={addrId}
                    fieldId="address"
                    entityId={sid}
                    label="CSR Base Address"
                    value={selectedRegister.address}
                    draft={activeDrafts?.address?.raw ?? null}
                    bitWidth={32}
                    alignBytes={4}
                    readOnly={isReadOnly}
                    aria-invalid={Boolean(addrErr)}
                    aria-describedby={addrErr ? fieldErrorId(addrId) : undefined}
                    onCommand={handleHexCommand}
                  />
                </InspectorRow>

                <InspectorRow
                  controlId={clkId}
                  label="Clock Source Mux"
                  description="Active reference clock source for this register bank."
                >
                  <Select
                    id={clkId}
                    aria-label="Clock Source Mux"
                    value={selectedRegister.clockSource}
                    disabled={isReadOnly}
                    onCommand={(cmd) =>
                      handleClockSourceChange(cmd.value as RegisterClockSource)
                    }
                  >
                    {CLOCK_SOURCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </Select>
                </InspectorRow>
              </div>
            ),
          },
          {
            id: 'identity',
            title: 'Register Identity & Reset Metadata',
            defaultOpen: true,
            children: (
              <div className="g3-inspector-rows">
                <InspectorRow controlId={`g3-md-meta-id-${sid}`} label="Stable Numeric ID">
                  <span className="g3-md-readonly-kv" data-testid="inspector-stable-id">
                    {String(sid)}
                  </span>
                </InspectorRow>
                <InspectorRow controlId={`g3-md-meta-bank-${sid}`} label="Subsystem Bank">
                  <span className="g3-md-readonly-kv" data-testid="inspector-bank">
                    {selectedRegister.bank}
                  </span>
                </InspectorRow>
                <InspectorRow controlId={`g3-md-meta-bits-${sid}`} label="Width / Reset">
                  <span className="g3-md-readonly-kv">
                    {`${selectedRegister.bits}-bit · reset ${selectedRegister.resetValue}`}
                  </span>
                </InspectorRow>
              </div>
            ),
          },
        ]}
        onCommand={handleInspectorCommand}
      />
    );
  };

  const masterPanes = (
    <div
      className="g3-md-master-panes"
      onWheelCapture={() => {
        transitionFreezeUntilRef.current = 0;
      }}
      onPointerDownCapture={() => {
        transitionFreezeUntilRef.current = 0;
      }}
    >
      <section className="g3-md-tree-pane" aria-label="Register bank explorer">
        <SidebarViewFrame
          title="Bank Explorer"
          actions={<Badge>{`${localRegisters.length} regs`}</Badge>}
        >
          <div className="g3-md-tree-filter">
            <Input
              type="search"
              aria-label="Filter register tree"
              data-testid="tree-filter-input"
              placeholder="Filter banks or registers"
              value={treeFilter}
              onCommand={(cmd) => setTreeFilter(cmd.value)}
            />
          </div>
          <div className="g3-md-tree-body">
            <Tree
              ref={treeViewportRef}
              label="Register hierarchy"
              nodes={treeNodes}
              expandedIds={expandedIds}
              selectedIds={selectedId !== null ? [selectedId] : []}
              activeId={treeActiveId}
              query={treeFilter}
              onCommand={handleTreeCommand}
            />
          </div>
        </SidebarViewFrame>
      </section>

      <section
        ref={gridPaneRef}
        className="g3-md-grid-pane"
        aria-label="Register map grid"
        onKeyDown={handleGridKeyDown}
      >
        <DataGrid
          key={gridResetNonce}
          label="Register Map"
          source={gridSource}
          columns={columns}
          getRowId={(row) => row.id}
          selectionMode="single"
          selectionStore={selectionStore}
          initialQuery={{ pageSize: Math.max(64, localRegisters.length) }}
          slots={gridSlots}
          onQueryChange={setGridQuery}
        />
      </section>
    </div>
  );

  return (
    <section
      ref={shellRef}
      aria-label={label}
      className={['g3-md-shell', className].filter(Boolean).join(' ')}
      style={style}
      data-testid="master-detail-shell"
      data-selected-id={selectedId === null ? 'none' : String(selectedId)}
      data-effective-layout={effectiveLayout}
      data-dock-mode={dockMode}
      data-detail-open={String(detailOpen)}
      data-tree-scroll-top={String(Math.round(treeScrollTop))}
      data-grid-scroll-top={String(Math.round(gridScrollTop))}
      data-expanded-count={String(expandedIds.length)}
      data-has-active-draft={String(activeHasDraft)}
      data-last-escape-kind={lastEscapeKind}
      data-invoking-source={invokingMeta.source}
      data-selected-hidden={String(visibility.hiddenByFilter)}
    >
      <header className="g3-md-bar">
        <div className="g3-md-bar-identity">
          <h2 className="g3-md-bar-title">{label}</h2>
          <Badge data-testid="selected-subject-badge">
            {selectedRegister
              ? `Subject ID ${selectedRegister.id} · ${selectedRegister.name}`
              : 'No subject'}
          </Badge>
        </div>

        <div className="g3-md-bar-actions">
          {showDockControls && (
            <label className="g3-md-inline-label">
              <span>Dock</span>
              <Select
                aria-label="Detail dock mode"
                data-testid="dock-mode-select"
                value={dockMode}
                onCommand={(cmd) => setDock(cmd.value as MasterDetailDockMode)}
              >
                <option value="auto">Auto ({effectiveLayout})</option>
                <option value="split">Docked Split</option>
                <option value="drawer">Overlay Drawer</option>
              </Select>
            </label>
          )}

          <Button
            ref={reopenBtnRef}
            variant={detailOpen ? 'standard' : 'primary'}
            data-testid={detailOpen ? 'collapse-detail-btn' : 'reopen-detail-btn'}
            aria-expanded={detailOpen}
            aria-label={
              detailOpen
                ? 'Collapse detail inspector'
                : selectedRegister
                  ? `Open detail for ID ${selectedRegister.id} (${selectedRegister.name})`
                  : 'Open detail inspector'
            }
            onCommand={() => {
              if (detailOpen) {
                setDetailVisibility(false, 'collapse-button');
              } else {
                recordInvokingControl(
                  reopenBtnRef.current,
                  'toolbar-reopen',
                  selectedId
                );
                setDetailVisibility(true, 'reopen-button');
              }}
            }
          >
            {detailOpen
              ? 'Collapse Detail'
              : selectedRegister
                ? `Inspect ID ${selectedRegister.id}`
                : 'Open Detail'}
          </Button>
        </div>
      </header>

      {visibility.hiddenByFilter && selectedRegister && (
        <div
          className="g3-md-retained-banner"
          role="status"
          aria-live="polite"
          data-testid="retained-selection-banner"
        >
          <span>
            {`Retained selection: ID ${selectedRegister.id} (${selectedRegister.name} · ${selectedRegister.bank}) is hidden by the active filter.`}
          </span>
          <Button
            ref={retainedRevealBtnRef}
            data-testid="reveal-retained-selection-btn"
            onCommand={() => {
              recordInvokingControl(
                treeViewportRef.current ?? retainedRevealBtnRef.current,
                'retained-banner',
                selectedRegister.id
              );
              revealSelectedSubject();
            }}
          >
            {`Clear filter & reveal ID ${selectedRegister.id}`}
          </Button>
        </div>
      )}

      <div
        className="g3-md-workspace"
        data-effective-layout={effectiveLayout}
        data-detail-collapsed={String(!detailOpen)}
      >
        <SplitPane
          primaryLabel="Resize master explorer and register grid"
          defaultSize={defaultSplitSize}
          size={splitSize}
          minSize={320}
          minSecondarySize={280}
          onCommand={(cmd) => {
            setSplitSize(cmd.size);
            onCommand?.({ type: 'changeSplitSize', size: cmd.size });
          }}
          primary={masterPanes}
        >
          <div
            ref={splitDetailHostRef}
            className="g3-md-detail-host"
            data-testid="split-detail-pane"
            onKeyDown={handleSplitDetailKeyDown}
          >
            {detailOpen && effectiveLayout === 'split' ? renderInspectorContent() : null}
          </div>
        </SplitPane>

        <Drawer
          open={effectiveLayout === 'drawer' && detailOpen && selectedRegister !== null}
          side="end"
          title={
            selectedRegister
              ? `${selectedRegister.name} (ID ${selectedRegister.id})`
              : 'Register Detail'
          }
          triggerRef={invokingTriggerRef}
          initialFocusRef={inspectorFirstFieldRef}
          returnFocusRef={invokingTriggerRef}
          onClose={handleDrawerClose}
        >
          <div ref={setDrawerGuardWrap} data-testid="drawer-detail-pane">
            {renderInspectorContent()}
          </div>
        </Drawer>
      </div>

      {showProvenanceBanner && (
        <footer className="g3-md-provenance" data-testid="master-detail-provenance">
          <span>{provenanceLabel}</span>
          <span data-testid="master-detail-fixture-tag">
            Synthetic SoC Register Fixture (IDs 0..63)
          </span>
        </footer>
      )}
    </section>
  );
}
