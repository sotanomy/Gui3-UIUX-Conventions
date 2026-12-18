import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe, downloadTextFile } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  DensityContext,
  Fact,
  Icon,
  IconButton,
  Page,
  Readout,
  Search,
  Section,
  Segmented,
  Sep,
  Toolbar,
  tokenValue,
  usePopover,
  type Density,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

type AccessKind = 'RW' | 'RO' | 'W1C' | 'WO';
type SortKey = 'address' | 'name' | 'bank' | 'access';
type Tab = 'grid' | 'bitfields' | 'scenarios' | 'source';

interface BitSliceSpec {
  readonly hi: number;
  readonly lo: number;
  readonly name: string;
  readonly desc: string;
}

interface CsrRegisterRow {
  readonly idx: number;
  readonly id: string;
  readonly name: string;
  readonly addressNum: number;
  readonly addressHex: string;
  readonly bank: string;
  readonly access: AccessKind;
  readonly resetVal: number;
  readonly samples: readonly number[];
  readonly slices: readonly BitSliceSpec[];
}

const SILICON_BANKS = [
  { id: 'SERDES_448G_PAM6', label: 'SERDES 448G PAM6', base: 0x40000000, icon: 'eye-pam6' },
  { id: 'ARA_ODSP_1600G', label: 'Ara oDSP 1.6T', base: 0x40010000, icon: 'marvell-odsp' },
  { id: 'NOC_AXI_XBAR', label: 'NoC AXI5 crossbar', base: 0x40020000, icon: 'axi-crossbar' },
  { id: 'PCIE6_CXL3_CTRL', label: 'PCIe Gen6 / CXL 3.1', base: 0x40030000, icon: 'cxl-fabric' },
  { id: 'DDR5_PHY_BANK', label: 'DDR5-8800 PHY', base: 0x40040000, icon: 'memory-stick' },
  { id: 'RISCV_PLIC_IRQ', label: 'RISC-V PLIC interrupts', base: 0x40050000, icon: 'interrupt-plic' },
  { id: 'MACSEC_PTP_1588', label: 'MACsec and PTP 1588', base: 0x40060000, icon: 'macsec-line-crypto' },
  { id: 'DFT_IJTAG_MBIST', label: 'DFT IJTAG and MBIST', base: 0x40070000, icon: 'dft-scan-chain' },
] as const;

const REG_STEMS = [
  'LINK_CTRL', 'FFE_TAP_CFG', 'DFE_LOOP_GAIN', 'MLSD_TRELLIS', 'CDR_PLL_LOCK', 'PRBS_GEN_CFG',
  'CMIS_LANE_STS', 'FEC_CORR_CNT', 'FEC_UNCORR_BIN', 'TDECQ_MASK_TH', 'LOOPBACK_MUX', 'TX_SWING_PRE',
  'RX_CTLE_BOOST', 'XBAR_ARB_PRI', 'QOS_CREDITS', 'IRQ_MASK_SET',
];

const ACCESS_CYCLE: AccessKind[] = ['RW', 'RW', 'RO', 'W1C', 'RW', 'WO', 'RO', 'RW'];
const ACCESS_KINDS: AccessKind[] = ['RW', 'RO', 'W1C', 'WO'];

function fmtHex32(val: number): string {
  return '0x' + (val >>> 0).toString(16).toUpperCase().padStart(8, '0');
}
const hex2 = (v: number) => (v & 0xff).toString(16).toUpperCase().padStart(2, '0');

// Deterministic register map: 8 banks of 128 registers.
const CSR_ROWS: readonly CsrRegisterRow[] = Array.from({ length: 1024 }, (_, i) => {
  const bankObj = SILICON_BANKS[Math.floor(i / 128)];
  const localIdx = i % 128;
  const stem = REG_STEMS[localIdx % REG_STEMS.length];
  const lane = Math.floor(localIdx / REG_STEMS.length);
  const name = `${stem}_L${lane}`;
  const addr = (bankObj.base + localIdx * 4) >>> 0;
  const reset = ((i * 0x0104_1109 + 0x0414_0081) ^ (lane << 16)) >>> 0;
  return {
    idx: i,
    id: `${bankObj.id}.${name}`,
    name,
    addressNum: addr,
    addressHex: fmtHex32(addr),
    bank: bankObj.id,
    access: ACCESS_CYCLE[localIdx % ACCESS_CYCLE.length],
    resetVal: reset,
    samples: Array.from({ length: 10 }, (__, s) => 18 + ((i * 7 + s * 13 + (s % 3) * 9) % 64)),
    slices: [
      { hi: 31, lo: 24, name: 'MODE_SEL', desc: 'Modulation and equalization profile' },
      { hi: 23, lo: 16, name: 'GAIN_TAPS', desc: 'Adaptive FFE and CTLE tap weight' },
      { hi: 15, lo: 8, name: 'THRESH_CFG', desc: 'Error bin and slicer threshold window' },
      { hi: 7, lo: 0, name: 'ENABLE_MASK', desc: 'Per-lane enable and reset mask' },
    ],
  };
});

const SCENARIOS = [
  { id: 'all-1024', label: 'All registers', icon: 'address-map-table' },
  { id: 'dirty-only', label: 'Modified from reset', icon: 'diff-modified' },
  { id: 'inline-edit', label: 'Inline hex and bit editing', icon: 'edit-code' },
  { id: 'bulk-ops', label: 'Bulk selection and reset', icon: 'checklist' },
  { id: 'server-paged', label: 'Server paging', icon: 'server-process' },
  { id: 'frozen-cols', label: 'Frozen register column, dense rows', icon: 'freeze-column' },
  { id: 'w1c-status', label: 'Status and interrupt registers (RO, W1C)', icon: 'shield-check' },
  { id: 'rdl-export', label: 'SystemRDL and CSV export', icon: 'export' },
] as const;

const SERVER_PAGE_SIZE = 32;
const sliceMask = (sl: BitSliceSpec): number => {
  const width = sl.hi - sl.lo + 1;
  if (width >= 32) return 0xffffffff;
  return (((1 << width) - 1) << sl.lo) >>> 0;
};
const sliceVal = (val: number, sl: BitSliceSpec) => {
  const width = sl.hi - sl.lo + 1;
  const mask = width === 32 ? 0xffffffff : (1 << width) - 1;
  return (val >>> sl.lo) & mask;
};
const px = (token: string, density: Density) => parseFloat(tokenValue(token, density)) || 24;

export default function App() {
  const [activeActivity, setActiveActivity] = useState('banks');
  const [activeTab, setActiveTab] = useState<Tab>('grid');
  const [selectedBank, setSelectedBank] = useState<string>('ALL');
  const [selectedScenario, setSelectedScenario] = useState<string>('all-1024');
  const [pickedScenario, setPickedScenario] = useState<string>('all-1024');

  // Table modes and inline bit manipulation dock
  const [dataSource, setDataSource] = useState<'local' | 'server'>('local');
  const [interaction, setInteraction] = useState<'browse' | 'edit'>('browse');
  const [actionScope, setActionScope] = useState<'single' | 'bulk'>('single');
  const [density, setDensity] = useState<Density>('dense');
  const [freezeLeft, setFreezeLeft] = useState(true);
  const [showSparklineCol, setShowSparklineCol] = useState(true);
  const [showResetCol, setShowResetCol] = useState(true);
  const [bitDockOpen, setBitDockOpen] = useState(true);

  // Filter, sort and window
  const [query, setQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [accessFilters, setAccessFilters] = useState<Record<AccessKind, boolean>>({ RW: true, RO: true, W1C: true, WO: true });
  const [dirtyOnly, setDirtyOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('address');
  const [sortAsc, setSortAsc] = useState(true);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportH, setViewportH] = useState(640);
  const [serverPage, setServerPage] = useState(1);

  // Register values, selection, inline editor and bus log
  const [overrides, setOverrides] = useState<Record<number, number>>({ 0: 0x0618_01ff, 1: 0x0414_00aa, 128: 0x0220_7f01 });
  const [selectedRowIdx, setSelectedRowIdx] = useState(0);
  const [checkedSet, setCheckedSet] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [editingRowIdx, setEditingRowIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [busLog, setBusLog] = useState<string[]>([
    '[00.004s] APB_WRITE SERDES_448G_PAM6.LINK_CTRL_L0 @ 0x40000000 <= 0x061801FF',
    '[00.011s] APB_WRITE SERDES_448G_PAM6.FFE_TAP_CFG_L0 @ 0x40000004 <= 0x041400AA',
    '[00.019s] RAL mirror: 1,024 registers synced, 3 modified from reset',
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLTableElement | null>(null);
  const filterRef = useRef<HTMLSpanElement | null>(null);
  const dockBitRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const pageBitRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const closeFilter = React.useCallback(() => setFilterOpen(false), []);
  const filterPop = usePopover(closeFilter, filterOpen, filterRef);

  const getVal = (row: CsrRegisterRow): number => (overrides[row.idx] !== undefined ? overrides[row.idx] : row.resetVal);

  const writeRegister = (row: CsrRegisterRow, nextVal: number, reason: string) => {
    if (row.access === 'RO') return;
    const clean = nextVal >>> 0;
    setOverrides((prev) => ({ ...prev, [row.idx]: clean }));
    setBusLog((prev) => [`[${new Date().toISOString().slice(11, 19)}] ${reason}: ${row.id} @ ${row.addressHex} <= ${fmtHex32(clean)}`, ...prev.slice(0, 39)]);
  };

  const applyScenarioPreset = (scId: string) => {
    setSelectedScenario(scId);
    setPickedScenario(scId);
    setActiveTab('grid');
    if (scId === 'all-1024') {
      setDirtyOnly(false);
      setDataSource('local');
      setInteraction('browse');
      setActionScope('single');
      setAccessFilters({ RW: true, RO: true, W1C: true, WO: true });
    } else if (scId === 'dirty-only') setDirtyOnly(true);
    else if (scId === 'inline-edit') {
      setInteraction('edit');
      setBitDockOpen(true);
      setDirtyOnly(false);
    } else if (scId === 'bulk-ops') {
      setActionScope('bulk');
      setDirtyOnly(false);
    } else if (scId === 'server-paged') {
      setDataSource('server');
      setServerPage(1);
    } else if (scId === 'frozen-cols') {
      setFreezeLeft(true);
      setDensity('dense');
    } else if (scId === 'w1c-status') {
      setAccessFilters({ RW: false, RO: true, W1C: true, WO: false });
      setDirtyOnly(false);
    } else if (scId === 'rdl-export') setActiveTab('source');
  };

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = CSR_ROWS.filter((r) => {
      if (selectedBank !== 'ALL' && r.bank !== selectedBank) return false;
      if (!accessFilters[r.access]) return false;
      if (dirtyOnly && getVal(r) === r.resetVal) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q) || r.addressHex.toLowerCase().includes(q) || r.bank.toLowerCase().includes(q) || r.access.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'address') cmp = a.addressNum - b.addressNum;
      else if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'bank') cmp = a.bank.localeCompare(b.bank);
      else cmp = a.access.localeCompare(b.access);
      return sortAsc ? cmp : -cmp;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBank, accessFilters, dirtyOnly, query, sortBy, sortAsc, overrides]);

  // Row and header heights come from the density tokens, so the window math matches the drawn rows.
  const rowH = px('--ip-density-table-row-height', density);
  const headH = px('--ip-density-table-header-height', density);

  // Track page, workbench pane, density, and docked bit-panel resizes so virtualization stays exact without requiring a scroll event.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => {
      const h = el.clientHeight;
      if (h > 0) setViewportH((prev) => (prev === h ? prev : h));
      setScrollTop(el.scrollTop);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeTab, density, bitDockOpen, actionScope, editError]);

  // Clamp scrollTop whenever filtered row count shrinks so the virtualized slice never points past the end of the table.
  useEffect(() => {
    if (dataSource !== 'local') return;
    const el = scrollRef.current;
    const maxScroll = Math.max(0, filteredRows.length * rowH + headH - viewportH);
    if (scrollTop > maxScroll) {
      if (el) el.scrollTop = maxScroll;
      setScrollTop(maxScroll);
    }
  }, [dataSource, filteredRows.length, rowH, headH, viewportH, scrollTop]);

  const totalServerPages = Math.max(1, Math.ceil(filteredRows.length / SERVER_PAGE_SIZE));
  const safeServerPage = Math.min(serverPage, totalServerPages);
  const pageRows = dataSource === 'server' ? filteredRows.slice((safeServerPage - 1) * SERVER_PAGE_SIZE, safeServerPage * SERVER_PAGE_SIZE) : filteredRows;

  const visibleSlice = useMemo(() => {
    if (dataSource === 'server') return { rows: pageRows, topPad: 0, bottomPad: 0 };
    const startIdx = Math.max(0, Math.floor(scrollTop / rowH) - 6);
    const endIdx = Math.min(filteredRows.length, startIdx + Math.ceil(viewportH / rowH) + 14);
    return {
      rows: filteredRows.slice(startIdx, endIdx),
      topPad: startIdx * rowH,
      bottomPad: Math.max(0, (filteredRows.length - endIdx) * rowH),
    };
  }, [dataSource, pageRows, filteredRows, scrollTop, viewportH, rowH]);

  const activeRow = CSR_ROWS[selectedRowIdx] ?? CSR_ROWS[0];
  const activeVal = getVal(activeRow);
  const activeReadOnly = activeRow.access === 'RO';
  const dirtyCount = Object.entries(overrides).filter(([i, v]) => CSR_ROWS[Number(i)]?.resetVal !== v).length;
  const checkedIndices = Object.entries(checkedSet)
    .filter(([, v]) => v)
    .map(([k]) => Number(k));
  const activeRuleCount = Object.values(accessFilters).filter((v) => !v).length + (dirtyOnly ? 1 : 0) + (selectedBank !== 'ALL' ? 1 : 0);

  const treeGroups = useMemo<AtlasTreeGroup[]>(
    () => [
      {
        id: 'silicon-banks',
        title: 'Register banks',
        badge: SILICON_BANKS.length + 1,
        items: [
          { id: 'bank:ALL', label: 'All banks', icon: 'register-database', badge: 1024 },
          ...SILICON_BANKS.map((b) => ({ id: `bank:${b.id}`, label: b.label, icon: b.icon, badge: 128, title: `${b.id} at ${fmtHex32(b.base)}` })),
        ],
      },
      {
        id: 'scenarios',
        title: 'Table scenarios',
        badge: SCENARIOS.length,
        items: SCENARIOS.map((sc) => ({ id: `sc:${sc.id}`, label: sc.label, icon: sc.icon })),
      },
    ],
    []
  );

  const selectRow = (idx: number) => {
    setSelectedRowIdx(idx);
    setEditingRowIdx(null);
    setEditError(null);
  };

  const toggleRowBitDock = (idx: number) => {
    if (selectedRowIdx === idx) {
      setBitDockOpen((v) => !v);
    } else {
      selectRow(idx);
      setBitDockOpen(true);
    }
  };

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(() => {
    const bankItems: AtlasQuickOpenItem[] = SILICON_BANKS.map((b) => ({
      id: `qo:bank:${b.id}`,
      label: `@${b.id} ${b.label}`,
      detail: `128 registers from ${fmtHex32(b.base)}`,
      meta: 'Bank',
      icon: b.icon,
      category: 'Bank',
      onSelect: () => {
        setSelectedBank(b.id);
        setActiveTab('grid');
      },
    }));
    const scenarioItems: AtlasQuickOpenItem[] = SCENARIOS.map((sc) => ({
      id: `qo:sc:${sc.id}`,
      label: `#${sc.id} ${sc.label}`,
      detail: 'Apply the table scenario',
      meta: 'Scenario',
      icon: sc.icon,
      category: 'Scenario',
      onSelect: () => applyScenarioPreset(sc.id),
    }));
    const regItems: AtlasQuickOpenItem[] = CSR_ROWS.map((r) => ({
      id: `qo:reg:${r.idx}`,
      label: `${r.name} (${r.addressHex})`,
      detail: `${r.bank}, ${r.access}, value ${fmtHex32(getVal(r))}`,
      meta: r.access,
      icon: 'register-bitfield',
      keywords: `${r.bank} ${r.addressHex} ${r.id}`,
      category: 'Register',
      onSelect: () => {
        setSelectedBank('ALL');
        selectRow(r.idx);
        setQuery(r.name);
        setActiveTab('grid');
      },
    }));
    return [...scenarioItems, ...bankItems, ...regItems];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overrides]);

  const toggleSort = (col: SortKey) => {
    if (sortBy === col) setSortAsc((v) => !v);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  const startEdit = (row: CsrRegisterRow) => {
    if (row.access === 'RO') return;
    selectRow(row.idx);
    setEditingRowIdx(row.idx);
    setEditDraft(fmtHex32(getVal(row)));
  };

  const commitInlineHex = (row: CsrRegisterRow) => {
    const cleaned = editDraft.trim().replace(/_/g, '');
    if (!/^(0x)?[0-9a-fA-F]{1,8}$/.test(cleaned)) {
      setEditError('Enter 1 to 8 hex digits, such as 0x061801FF.');
      return;
    }
    writeRegister(row, parseInt(cleaned.replace(/^0x/i, ''), 16) >>> 0, 'INLINE_HEX_EDIT');
    setEditingRowIdx(null);
    setEditError(null);
    tableRef.current?.focus();
  };

  const exportCsv = () => {
    const csv = [
      'id,register,address,bank,access,value,reset',
      ...filteredRows.map((r) => `${r.id},${r.name},${r.addressHex},${r.bank},${r.access},${fmtHex32(getVal(r))},${fmtHex32(r.resetVal)}`),
    ].join('\n');
    downloadTextFile('gui3-csr-regmap.csv', csv, 'text/csv;charset=utf-8');
  };

  const resetBank = (id: string) => {
    setSelectedBank(id);
    setScrollTop(0);
    setServerPage(1);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  // Keyboard: the table is one Tab stop; arrows move the selection, B toggles bit manipulation, Enter/F2 edits hex.
  const onTableKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).matches('input,button')) return;
    const i = pageRows.findIndex((r) => r.idx === selectedRowIdx);
    let n = i;
    if (e.key === 'ArrowDown') n = Math.min(pageRows.length - 1, i + 1);
    else if (e.key === 'ArrowUp') n = Math.max(0, i - 1);
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = pageRows.length - 1;
    else if (e.key === 'PageDown') n = Math.min(pageRows.length - 1, i + Math.max(1, Math.floor((viewportH - headH) / rowH)));
    else if (e.key === 'PageUp') n = Math.max(0, i - Math.max(1, Math.floor((viewportH - headH) / rowH)));
    else if ((e.key === 'b' || e.key === 'B') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      setBitDockOpen((v) => !v);
      return;
    } else if ((e.key === 'Enter' || e.key === 'F2') && interaction === 'edit' && pageRows[i]) {
      e.preventDefault();
      startEdit(pageRows[i]);
      return;
    } else if (e.key === ' ' && actionScope === 'bulk' && pageRows[i]) {
      e.preventDefault();
      setCheckedSet((p) => ({ ...p, [selectedRowIdx]: !p[selectedRowIdx] }));
      return;
    } else return;
    e.preventDefault();
    if (n < 0 || !pageRows[n]) return;
    selectRow(pageRows[n].idx);
    const el = scrollRef.current;
    if (el && dataSource === 'local') {
      const top = n * rowH;
      if (top < el.scrollTop) el.scrollTop = top;
      else if (top + rowH > el.scrollTop + el.clientHeight - headH) el.scrollTop = top + rowH - el.clientHeight + headH;
    }
  };

  const head = (key: SortKey | null, label: string, num?: boolean, sticky?: boolean) => {
    const cls = [num ? 'ip-num' : '', sticky && freezeLeft ? 'ip-sticky-col' : ''].filter(Boolean).join(' ') || undefined;
    return (
      <th
        scope="col"
        className={cls}
        aria-sort={key ? (sortBy === key ? (sortAsc ? 'ascending' : 'descending') : 'none') : undefined}
      >
        {key ? (
          <button type="button" onClick={() => toggleSort(key)}>
            {label}
            {sortBy === key && <Icon name={sortAsc ? 'arrow-up' : 'arrow-down'} />}
          </button>
        ) : (
          label
        )}
      </th>
    );
  };

  const colCount = 5 + (actionScope === 'bulk' ? 1 : 0) + (showResetCol ? 1 : 0) + (showSparklineCol ? 1 : 0);
  const valueColCh = interaction === 'edit' ? 24 : 20;
  const tableMinCh = 22 + (actionScope === 'bulk' ? 5 : 0) + 13 + 20 + 8 + valueColCh + (showResetCol ? 13 : 0) + (showSparklineCol ? 11 : 0);

  const rowPos = filteredRows.findIndex((r) => r.idx === selectedRowIdx);
  const stepRow = (d: number) => {
    const list = filteredRows.length ? filteredRows : CSR_ROWS;
    const i = list.findIndex((r) => r.idx === selectedRowIdx);
    selectRow(list[(Math.max(0, i) + d + list.length) % list.length].idx);
  };

  const toggleSingleBit = (bit: number) => {
    if (activeReadOnly) return;
    writeRegister(activeRow, (activeVal ^ (1 << bit)) >>> 0, `BIT_TOGGLE[${bit}]`);
  };

  const setSingleBit = (bit: number, one: boolean) => {
    if (activeReadOnly) return;
    const mask = (1 << bit) >>> 0;
    const next = one ? ((activeVal | mask) >>> 0) : ((activeVal & ~mask) >>> 0);
    if (next !== (activeVal >>> 0)) {
      writeRegister(activeRow, next, one ? `BIT_SET[${bit}]` : `BIT_CLR[${bit}]`);
    }
  };

  const applySliceOp = (sl: BitSliceSpec, op: 'clear' | 'set' | 'invert') => {
    if (activeReadOnly) return;
    const mask = sliceMask(sl);
    const next =
      op === 'clear'
        ? ((activeVal & ~mask) >>> 0)
        : op === 'set'
          ? ((activeVal | mask) >>> 0)
          : ((activeVal ^ mask) >>> 0);
    writeRegister(activeRow, next, `SLICE_${op.toUpperCase()}[${sl.name}]`);
  };

  // Power-of-two responsive hardware bit matrix:
  // 32-bit word -> 2x16-bit half-words -> 4x8-bit named byte slices -> 8x4-bit nibbles -> fixed-square bit toggle cells.
  const renderBitMatrix = (refsMap: React.MutableRefObject<Record<number, HTMLButtonElement | null>>, labelPrefix: string) => {
    const halves: readonly [string, readonly BitSliceSpec[]][] = [
      ['Upper half-word, bits 31 to 16', activeRow.slices.slice(0, 2)],
      ['Lower half-word, bits 15 to 0', activeRow.slices.slice(2, 4)],
    ];

    const onBitKey = (e: React.KeyboardEvent, bit: number) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        refsMap.current[Math.min(31, bit + 1)]?.focus();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        refsMap.current[Math.max(0, bit - 1)]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        refsMap.current[31]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        refsMap.current[0]?.focus();
      } else if (e.key === '0' && !activeReadOnly) {
        e.preventDefault();
        setSingleBit(bit, false);
      } else if (e.key === '1' && !activeReadOnly) {
        e.preventDefault();
        setSingleBit(bit, true);
      }
    };

    const renderNibble = (sl: BitSliceSpec, startBit: number) => (
      <div className="ip-bitnibble" key={startBit}>
        {Array.from({ length: 4 }, (_, o) => {
          const bit = startBit - o;
          const isOne = ((activeVal >>> bit) & 1) === 1;
          const resetOne = ((activeRow.resetVal >>> bit) & 1) === 1;
          const isBitDirty = isOne !== resetOne;
          return (
            <div key={bit} className="ip-bitcell">
              <span className="ip-bitidx" aria-hidden="true">
                {bit}
              </span>
              <button
                ref={(el) => {
                  refsMap.current[bit] = el;
                }}
                type="button"
                className="ip-bitbtn"
                data-bit={bit}
                data-dirty={isBitDirty ? 'true' : undefined}
                aria-pressed={isOne}
                aria-label={`${labelPrefix} bit ${bit} (${sl.name}), ${isOne ? '1' : '0'}${isBitDirty ? ', modified' : ''}`}
                title={`Bit ${bit} (${sl.name}) = ${isOne ? '1' : '0'}, reset ${resetOne ? '1' : '0'}`}
                disabled={activeReadOnly}
                onClick={() => toggleSingleBit(bit)}
                onKeyDown={(e) => onBitKey(e, bit)}
              >
                {isOne ? '1' : '0'}
              </button>
            </div>
          );
        })}
      </div>
    );

    return (
      <div className="ip-bitgrid" role="group" aria-label={`${labelPrefix} for ${activeRow.name}`}>
        {halves.map(([halfLabel, slices]) => (
          <div key={halfLabel} className="ip-bithalf" role="group" aria-label={halfLabel}>
            {slices.map((sl) => {
              const curByte = sliceVal(activeVal, sl);
              const rstByte = sliceVal(activeRow.resetVal, sl);
              return (
                <div key={sl.name} className="ip-bitbyte" role="group" aria-label={`${sl.name} bits ${sl.hi} to ${sl.lo}`}>
                  <div className="ip-bitbyte-head">
                    <span className="ip-bitbyte-title" title={sl.desc}>
                      {sl.name}{' '}
                      <span className="ip-muted">
                        [{sl.hi}:{sl.lo}]
                      </span>
                    </span>
                    <span className="ip-row" style={{ gap: 'var(--ip-layout-space-1)' }}>
                      <span className="ip-mono" title={`Reset 0x${hex2(rstByte)}`}>
                        0x{hex2(curByte)}
                      </span>
                      <button
                        type="button"
                        className="ip-bitchip"
                        disabled={activeReadOnly || curByte === 0x00}
                        aria-label={`Clear ${sl.name} (${sl.hi}:${sl.lo}) to 0x00`}
                        title={`Clear ${sl.name} to 0x00`}
                        onClick={() => applySliceOp(sl, 'clear')}
                      >
                        00
                      </button>
                      <button
                        type="button"
                        className="ip-bitchip"
                        disabled={activeReadOnly || curByte === 0xff}
                        aria-label={`Set ${sl.name} (${sl.hi}:${sl.lo}) to 0xFF`}
                        title={`Set ${sl.name} to 0xFF`}
                        onClick={() => applySliceOp(sl, 'set')}
                      >
                        FF
                      </button>
                      <button
                        type="button"
                        className="ip-bitchip"
                        disabled={activeReadOnly}
                        aria-label={`Invert ${sl.name} (${sl.hi}:${sl.lo})`}
                        title={`Invert ${sl.name} bits`}
                        onClick={() => applySliceOp(sl, 'invert')}
                      >
                        ~
                      </button>
                    </span>
                  </div>
                  <div className="ip-bitlanes">
                    {renderNibble(sl, sl.hi)}
                    {renderNibble(sl, sl.lo + 3)}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  const gridPage = (
    <DensityContext.Provider value={density}>
      <Page label="Registers">
        <Toolbar
          label="Register table"
          trailing={
            dataSource === 'server' ? (
              <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
                <IconButton icon="chevron-left" label="Previous page" disabled={safeServerPage <= 1} onClick={() => setServerPage(Math.max(1, safeServerPage - 1))} />
                <span className="ip-small ip-mono">
                  Page {safeServerPage} of {totalServerPages}
                </span>
                <IconButton
                  icon="chevron-right"
                  label="Next page"
                  disabled={safeServerPage >= totalServerPages}
                  onClick={() => setServerPage(Math.min(totalServerPages, safeServerPage + 1))}
                />
              </span>
            ) : undefined
          }
        >
          <Search
            label="Filter registers"
            placeholder="Name, address, bank or access"
            value={query}
            width="26ch"
            onChange={(v) => {
              setQuery(v);
              setServerPage(1);
              setScrollTop(0);
              if (scrollRef.current) scrollRef.current.scrollTop = 0;
            }}
          />
          <span ref={filterRef} style={{ position: 'relative', display: 'inline-flex' }}>
            <IconButton
              icon="filter"
              label={activeRuleCount ? `Filter and view options, ${activeRuleCount} rules on` : 'Filter and view options'}
              pressed={filterOpen || activeRuleCount > 0}
              aria-haspopup="dialog"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((v) => !v)}
            />
            {filterOpen && (
              <div className="ip-pop ip-pad ip-stack" ref={filterPop.ref} onKeyDown={filterPop.onKeyDown} role="dialog" aria-label="Filter and view options" style={{ top: '100%', left: 0 }}>
                <span className="ip-small ip-muted">Access</span>
                <span className="ip-row">
                  {ACCESS_KINDS.map((ak) => (
                    <label key={ak} className="ip-check ip-mono">
                      <input type="checkbox" checked={accessFilters[ak]} onChange={() => setAccessFilters((p) => ({ ...p, [ak]: !p[ak] }))} />
                      {ak}
                    </label>
                  ))}
                </span>
                <span className="ip-small ip-muted">Columns</span>
                <label className="ip-check">
                  <input type="checkbox" checked={showResetCol} onChange={(e) => setShowResetCol(e.target.checked)} />
                  Reset value
                </label>
                <label className="ip-check">
                  <input type="checkbox" checked={showSparklineCol} onChange={(e) => setShowSparklineCol(e.target.checked)} />
                  History
                </label>
                <label className="ip-check">
                  <input type="checkbox" checked={freezeLeft} onChange={(e) => setFreezeLeft(e.target.checked)} />
                  Freeze the register column
                </label>
                <span className="ip-small ip-muted">Row height</span>
                <Segmented
                  label="Row height"
                  value={density}
                  onChange={setDensity}
                  options={[
                    { value: 'dense', label: 'Dense' },
                    { value: 'default', label: 'Default' },
                    { value: 'comfortable', label: 'Comfortable' },
                  ]}
                />
              </div>
            )}
          </span>
          <IconButton icon="diff-modified" label={`Show modified only (${dirtyCount})`} pressed={dirtyOnly} onClick={() => setDirtyOnly((v) => !v)} />
          <Sep />
          <Segmented
            label="Data source"
            value={dataSource}
            onChange={(v) => {
              setDataSource(v);
              setServerPage(1);
            }}
            options={[
              { value: 'local', label: 'Local' },
              { value: 'server', label: 'Server' },
            ]}
          />
          <Segmented
            label="Interaction"
            value={interaction}
            onChange={setInteraction}
            options={[
              { value: 'browse', label: 'Browse' },
              { value: 'edit', label: 'Edit' },
            ]}
          />
          <button
            type="button"
            className="ip-btn ip-toggle"
            aria-pressed={bitDockOpen}
            aria-keyshortcuts="B"
            aria-label="Toggle bit manipulation panel (B)"
            title="Toggle bit manipulation panel (B)"
            onClick={() => setBitDockOpen((v) => !v)}
          >
            <Icon name="register-bitfield" />
            <span>Bits</span>
          </button>
          <Segmented
            label="Action scope"
            value={actionScope}
            onChange={setActionScope}
            options={[
              { value: 'single', label: 'Single' },
              { value: 'bulk', label: 'Bulk' },
            ]}
          />
          <Sep />
          <IconButton icon="table-export" label="Export shown rows as CSV" onClick={exportCsv} />
        </Toolbar>

        {actionScope === 'bulk' && (
          <div className="ip-bar" data-sev="info" role="group" aria-label="Bulk actions" style={{ margin: 'var(--ip-layout-space-2) var(--ip-layout-space-4)' }}>
            <Icon name="checklist" />
            <span className="ip-grow">
              <span className="ip-mono">{checkedIndices.length}</span> registers checked
            </span>
            <Button
              disabled={!checkedIndices.length}
              onClick={() => {
                for (const idx of checkedIndices) {
                  const r = CSR_ROWS[idx];
                  if (r && r.access !== 'RO') writeRegister(r, (getVal(r) | 1) >>> 0, 'BULK_LSB_ENABLE');
                }
              }}
            >
              Set bit 0
            </Button>
            <Button
              disabled={!checkedIndices.length}
              onClick={() => {
                for (const idx of checkedIndices) {
                  const r = CSR_ROWS[idx];
                  if (r && r.access !== 'RO') writeRegister(r, r.resetVal, 'BULK_RESET');
                }
              }}
            >
              Reset checked
            </Button>
            <IconButton icon="clear-all" label="Clear the checks" disabled={!checkedIndices.length} onClick={() => setCheckedSet({})} />
          </div>
        )}

        {editError && (
          <div className="ip-bar" data-sev="error" role="alert" style={{ margin: 'var(--ip-layout-space-2) var(--ip-layout-space-4)' }}>
            <Icon name="error" className="ip-sev-error" />
            <span className="ip-grow">Error: {editError}</span>
          </div>
        )}

        <div
          ref={scrollRef}
          className="ip-scroll ip-grow"
          onScroll={(e) => {
            setScrollTop(e.currentTarget.scrollTop);
            setViewportH(e.currentTarget.clientHeight);
          }}
        >
          <table
            ref={tableRef}
            className="ip-table"
            role="grid"
            aria-label="Registers"
            aria-rowcount={filteredRows.length + 1}
            tabIndex={0}
            onKeyDown={onTableKey}
            style={{ minWidth: `${tableMinCh}ch` }}
          >
            <colgroup>
              {actionScope === 'bulk' && <col style={{ width: '5ch' }} />}
              <col />
              <col style={{ width: '13ch' }} />
              <col style={{ width: '20ch' }} />
              <col style={{ width: '8ch' }} />
              <col style={{ width: `${valueColCh}ch` }} />
              {showResetCol && <col style={{ width: '13ch' }} />}
              {showSparklineCol && <col style={{ width: '11ch' }} />}
            </colgroup>
            <thead>
              <tr>
                {actionScope === 'bulk' && (
                  <th scope="col">
                    <span className="ip-sr">Checked</span>
                  </th>
                )}
                {head('name', 'Register', false, true)}
                {head('address', 'Address', true)}
                {head('bank', 'Bank')}
                {head('access', 'Access')}
                {head(null, 'Value', true)}
                {showResetCol && head(null, 'Reset', true)}
                {showSparklineCol && head(null, 'History')}
              </tr>
            </thead>
            <tbody>
              {visibleSlice.topPad > 0 && (
                <tr aria-hidden="true" style={{ height: visibleSlice.topPad }}>
                  <td colSpan={colCount} />
                </tr>
              )}
              {visibleSlice.rows.map((row) => {
                const curVal = getVal(row);
                const isDirty = curVal !== row.resetVal;
                const isSelected = row.idx === selectedRowIdx;
                const isEditing = editingRowIdx === row.idx;
                const pts = row.samples.map((v, si) => `${si * 7},${18 - Math.round((v / 85) * 15)}`).join(' ');
                return (
                  <tr
                    key={row.idx}
                    aria-selected={isSelected}
                    aria-rowindex={filteredRows.indexOf(row) + 2}
                    className={isSelected ? 'ip-active' : undefined}
                    onClick={() => selectRow(row.idx)}
                    onDoubleClick={() => interaction === 'edit' && startEdit(row)}
                  >
                    {actionScope === 'bulk' && (
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Check ${row.name}`}
                          checked={Boolean(checkedSet[row.idx])}
                          onChange={() => setCheckedSet((p) => ({ ...p, [row.idx]: !p[row.idx] }))}
                        />
                      </td>
                    )}
                    <td className={`ip-mono${freezeLeft ? ' ip-sticky-col' : ''}`}>
                      {isDirty && <Icon name="circle-filled" className="ip-sev-warning" title="Modified from reset" />} {row.name}
                    </td>
                    <td className="ip-num">{row.addressHex}</td>
                    <td className="ip-mono ip-muted">{row.bank}</td>
                    <td className="ip-mono">{row.access}</td>
                    <td className="ip-num">
                      {isEditing ? (
                        <span className="ip-row" style={{ gap: 'var(--ip-layout-space-1)', justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
                          <input
                            className="ip-input ip-mono"
                            style={{ width: '12ch' }}
                            aria-label={`New value for ${row.name}`}
                            aria-invalid={editError ? true : undefined}
                            value={editDraft}
                            autoFocus
                            onChange={(e) => setEditDraft(e.target.value)}
                            onKeyDown={(e) => {
                              e.stopPropagation();
                              if (e.key === 'Enter') commitInlineHex(row);
                              if (e.key === 'Escape') {
                                setEditingRowIdx(null);
                                setEditError(null);
                                tableRef.current?.focus();
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="ip-ibtn"
                            aria-label="Write the value (Enter)"
                            title="Write the value (Enter)"
                            onClick={() => commitInlineHex(row)}
                          >
                            <Icon name="check" />
                          </button>
                          <button
                            type="button"
                            className="ip-ibtn"
                            aria-label="Cancel hex edit (Escape)"
                            title="Cancel hex edit (Escape)"
                            onClick={() => {
                              setEditingRowIdx(null);
                              setEditError(null);
                              tableRef.current?.focus();
                            }}
                          >
                            <Icon name="close" />
                          </button>
                        </span>
                      ) : (
                        <span className="ip-row" style={{ gap: 'var(--ip-layout-space-1)', justifyContent: 'flex-end' }}>
                          <span>{fmtHex32(curVal)}</span>
                          {interaction === 'edit' && row.access !== 'RO' && (
                            <button
                              type="button"
                              className="ip-ibtn"
                              aria-label={`Edit ${row.name} hex (F2)`}
                              title={`Edit ${row.name} hex (F2)`}
                              onClick={(e) => {
                                e.stopPropagation();
                                startEdit(row);
                              }}
                            >
                              <Icon name="edit" />
                            </button>
                          )}
                          <button
                            type="button"
                            className="ip-ibtn"
                            aria-pressed={bitDockOpen && isSelected}
                            aria-label={`Toggle bit manipulation for ${row.name}`}
                            title={`Toggle bit manipulation for ${row.name} (B)`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleRowBitDock(row.idx);
                            }}
                          >
                            <Icon name="register-bitfield" />
                          </button>
                        </span>
                      )}
                    </td>
                    {showResetCol && <td className="ip-num ip-muted">{fmtHex32(row.resetVal)}</td>}
                    {showSparklineCol && (
                      <td>
                        <svg width="100%" height="1.2em" viewBox="0 0 66 18" preserveAspectRatio="none" aria-hidden="true">
                          <polyline fill="none" stroke="var(--vscode-textLink-foreground)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" points={pts} />
                        </svg>
                      </td>
                    )}
                  </tr>
                );
              })}
              {visibleSlice.bottomPad > 0 && (
                <tr aria-hidden="true" style={{ height: visibleSlice.bottomPad }}>
                  <td colSpan={colCount} />
                </tr>
              )}
            </tbody>
          </table>
          {!filteredRows.length && (
            <div className="ip-empty">
              <p>No register matches the filter.</p>
              <Button
                onClick={() => {
                  setQuery('');
                  setDirtyOnly(false);
                  setAccessFilters({ RW: true, RO: true, W1C: true, WO: true });
                  resetBank('ALL');
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>

        {bitDockOpen && (
          <section className="ip-bitdock" aria-label="Bit manipulation">
            <div className="ip-bitdock-head">
              <IconButton icon="chevron-left" label="Previous register" onClick={() => stepRow(-1)} />
              <IconButton icon="chevron-right" label="Next register" onClick={() => stepRow(1)} />
              <span className="ip-mono ip-ellipsis">
                <b>{activeRow.name}</b>
                <span className="ip-unit">{activeRow.addressHex}</span>
                <span className="ip-unit">{activeRow.access}</span>
              </span>
              {activeReadOnly && (
                <span className="ip-small ip-muted ip-row" style={{ gap: 'var(--ip-layout-space-1)' }}>
                  <Icon name="lock" />
                  <span>Read-only</span>
                </span>
              )}
              <span className="ip-grow" />
              <span className="ip-mono">{fmtHex32(activeVal)}</span>
              {activeRow.access === 'W1C' && (
                <button
                  type="button"
                  className="ip-bitchip"
                  disabled={activeVal === 0}
                  aria-label="Write 1 to clear set bits (W1C)"
                  title="Write 1 to clear set bits (W1C)"
                  onClick={() => writeRegister(activeRow, 0, 'W1C_CLEAR_ALL')}
                >
                  W1C clear
                </button>
              )}
              <IconButton
                icon="arrow-swap"
                label="Invert all 32 bits"
                disabled={activeReadOnly}
                onClick={() => writeRegister(activeRow, (~activeVal) >>> 0, 'BIT_INVERT_ALL')}
              />
              <IconButton
                icon="discard"
                label="Restore the reset value"
                disabled={activeReadOnly || activeVal === activeRow.resetVal}
                onClick={() => writeRegister(activeRow, activeRow.resetVal, 'CSR_RESET')}
              />
              <IconButton icon="open-preview" label="Open full Bit fields tab" onClick={() => setActiveTab('bitfields')} />
              <IconButton icon="close" label="Close bit manipulation panel" onClick={() => setBitDockOpen(false)} />
            </div>
            <div className="ip-bitdock-body">{renderBitMatrix(dockBitRefs, 'Inline')}</div>
          </section>
        )}

        <Readout
          label="Register table readout"
          items={[
            ['Rows', `${filteredRows.length.toLocaleString('en-US')} of 1,024`],
            ['Modified', dirtyCount],
            ['Source', dataSource === 'server' ? `Server, page ${safeServerPage} of ${totalServerPages}` : 'Local'],
            ['Selected', `${activeRow.name} = ${fmtHex32(activeVal)}`],
          ]}
        />
      </Page>
    </DensityContext.Provider>
  );

  const bitPage = (
    <Page label="Bit fields">
      <Toolbar label="Bit field actions" trailing={<span className="ip-mono">{fmtHex32(activeVal)}</span>}>
        <IconButton icon="chevron-left" label="Previous register" onClick={() => stepRow(-1)} />
        <IconButton icon="chevron-right" label="Next register" onClick={() => stepRow(1)} />
        <span className="ip-mono ip-ellipsis">
          {activeRow.id}
          <span className="ip-unit">{activeRow.addressHex}</span>
          <span className="ip-unit">{activeRow.access}</span>
        </span>
        {activeReadOnly && (
          <span className="ip-small ip-muted ip-row" style={{ gap: 'var(--ip-layout-space-1)' }}>
            <Icon name="lock" />
            <span>Read-only</span>
          </span>
        )}
        <Sep />
        <IconButton
          icon="arrow-swap"
          label="Invert all 32 bits"
          disabled={activeReadOnly}
          onClick={() => writeRegister(activeRow, (~activeVal) >>> 0, 'BIT_INVERT_ALL')}
        />
        <IconButton
          icon="discard"
          label="Restore the reset value"
          disabled={activeReadOnly || activeVal === activeRow.resetVal}
          onClick={() => writeRegister(activeRow, activeRow.resetVal, 'CSR_RESET')}
        />
        <IconButton icon="copy" label="Copy register and value" onClick={() => copyTextSafe(`${activeRow.id} @ ${activeRow.addressHex} = ${fmtHex32(activeVal)}`)} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <Section title="32-bit manipulation">{renderBitMatrix(pageBitRefs, 'Register')}</Section>
        <Section title={`Fields (${activeRow.slices.length})`}>
          <table className="ip-table" aria-label="Fields" style={{ minWidth: '58ch' }}>
            <colgroup>
              <col style={{ width: '16ch' }} />
              <col style={{ width: '8ch' }} />
              <col style={{ width: '8ch' }} />
              <col style={{ width: '8ch' }} />
              <col />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Field</th>
                <th scope="col" className="ip-num">
                  Bits
                </th>
                <th scope="col" className="ip-num">
                  Value
                </th>
                <th scope="col" className="ip-num">
                  Reset
                </th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              {activeRow.slices.map((sl) => (
                <tr key={sl.name}>
                  <td className="ip-mono">{sl.name}</td>
                  <td className="ip-num">
                    {sl.hi}:{sl.lo}
                  </td>
                  <td className="ip-num">0x{hex2(sliceVal(activeVal, sl))}</td>
                  <td className="ip-num ip-muted">0x{hex2(sliceVal(activeRow.resetVal, sl))}</td>
                  <td className="ip-ellipsis">{sl.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      </div>
      <Readout
        label="Bit field readout"
        items={[
          ['Value', fmtHex32(activeVal)],
          ['Binary', (activeVal >>> 0).toString(2).padStart(32, '0').replace(/(.{8})(?!$)/g, '$1 ')],
          ['Set bits', (activeVal >>> 0).toString(2).split('1').length - 1],
          ['Access', activeRow.access],
        ]}
      />
    </Page>
  );

  const picked = SCENARIOS.find((s) => s.id === pickedScenario) ?? SCENARIOS[0];
  const scenarioPage = (
    <Page label="Table scenarios">
      <Toolbar label="Scenario actions">
        <Button primary onClick={() => applyScenarioPreset(picked.id)}>
          Apply
        </Button>
        <Sep />
        <span className="ip-small ip-muted ip-ellipsis">Apply sets the table modes and filters for the selected scenario.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table
          className="ip-table"
          role="grid"
          aria-label="Table scenarios"
          tabIndex={0}
          onKeyDown={(e) => {
            const i = SCENARIOS.findIndex((s) => s.id === pickedScenario);
            if (e.key === 'ArrowDown') setPickedScenario(SCENARIOS[Math.min(SCENARIOS.length - 1, i + 1)].id);
            else if (e.key === 'ArrowUp') setPickedScenario(SCENARIOS[Math.max(0, i - 1)].id);
            else if (e.key === 'Enter') applyScenarioPreset(pickedScenario);
            else return;
            e.preventDefault();
          }}
        >
          <colgroup>
            <col style={{ width: '4ch' }} />
            <col />
            <col style={{ width: '18ch' }} />
            <col style={{ width: '10ch' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="ip-sr">Icon</span>
              </th>
              <th scope="col">Scenario</th>
              <th scope="col">Id</th>
              <th scope="col">State</th>
            </tr>
          </thead>
          <tbody>
            {SCENARIOS.map((sc) => (
              <tr
                key={sc.id}
                aria-selected={sc.id === pickedScenario}
                className={sc.id === pickedScenario ? 'ip-active' : undefined}
                onClick={() => setPickedScenario(sc.id)}
                onDoubleClick={() => applyScenarioPreset(sc.id)}
              >
                <td>
                  <Icon name={sc.icon} />
                </td>
                <td>{sc.label}</td>
                <td className="ip-mono ip-muted">{sc.id}</td>
                <td>{sc.id === selectedScenario ? 'Applied' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Scenario readout" items={[['Selected', picked.label], ['Applied', SCENARIOS.find((s) => s.id === selectedScenario)?.label ?? 'None']]} />
    </Page>
  );

  const reactSnippet = `<Gui3Table\n  rows={csrRows}\n  dataSource="${dataSource}"\n  interaction="${interaction}"\n  actionScope="${actionScope}"\n  density="${density}"\n  bitDockOpen={${bitDockOpen}}\n  freezeColumns={${freezeLeft ? "['name']" : '[]'}}\n/>`;
  const rdlSnippet = [
    'addrmap gui3_soc_csr_map {',
    `  reg ${activeRow.name.toLowerCase()}_r {`,
    `    field { sw=rw; hw=r; } ENABLE_MASK[7:0]  = 8'h${hex2(activeVal)};`,
    `    field { sw=rw; hw=r; } THRESH_CFG[15:8]  = 8'h${hex2(activeVal >>> 8)};`,
    `    field { sw=rw; hw=r; } GAIN_TAPS[23:16]  = 8'h${hex2(activeVal >>> 16)};`,
    `    field { sw=rw; hw=r; } MODE_SEL[31:24]   = 8'h${hex2(activeVal >>> 24)};`,
    `  } ${activeRow.name} @ ${activeRow.addressHex};`,
    '};',
  ].join('\n');

  const sourcePage = (
    <Page label="Source and SystemRDL">
      <Toolbar label="Source actions">
        <IconButton icon="copy" label="Copy the React usage" onClick={() => copyTextSafe(reactSnippet)} />
        <IconButton icon="file-code" label="Copy the SystemRDL" onClick={() => copyTextSafe(rdlSnippet)} />
        <IconButton icon="table-export" label="Export shown rows as CSV" onClick={exportCsv} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <Section title="React usage">
          <pre className="ip-code" style={{ margin: 0, userSelect: 'text' }}>
            {reactSnippet}
          </pre>
        </Section>
        <Section title={`SystemRDL for ${activeRow.name}`}>
          <pre className="ip-code" style={{ margin: 0, userSelect: 'text' }}>
            {rdlSnippet}
          </pre>
        </Section>
      </div>
      <Readout label="Source readout" items={[['Register', activeRow.id], ['Address', activeRow.addressHex], ['Value', fmtHex32(activeVal)]]} />
    </Page>
  );

  const pages: Record<Tab, React.ReactNode> = { grid: gridPage, bitfields: bitPage, scenarios: scenarioPage, source: sourcePage };

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-02"
      atlasIcon="address-map-table"
      commandCenterPlaceholder="Search registers, @banks and #scenarios"
      activityItems={[
        { id: 'banks', icon: 'address-map-table', title: 'Registers', railLabel: 'Banks', badge: '1K' },
        { id: 'bitfields', icon: 'register-bitfield', title: 'Bit fields', railLabel: 'Fields' },
        { id: 'scenarios', icon: 'beaker', title: 'Table scenarios', railLabel: 'Cases', badge: SCENARIOS.length },
        { id: 'source', icon: 'code', title: 'Source and SystemRDL', railLabel: 'Source' },
      ]}
      activeActivityId={activeActivity}
      onSelectActivity={(id) => {
        setActiveActivity(id);
        setActiveTab(id === 'banks' ? 'grid' : (id as Tab));
      }}
      sidebarTitle="Register map"
      treeFilterPlaceholder="Filter banks and scenarios"
      treeGroups={treeGroups}
      selectedTreeItemId={activeTab === 'scenarios' ? `sc:${selectedScenario}` : `bank:${selectedBank}`}
      onSelectTreeItem={(itemId) => {
        if (itemId.startsWith('bank:')) {
          resetBank(itemId.slice(5));
          setActiveTab('grid');
        } else if (itemId.startsWith('sc:')) applyScenarioPreset(itemId.slice(3));
      }}
      onPrevItem={() => stepRow(-1)}
      onNextItem={() => stepRow(1)}
      editorTabs={[
        { id: 'grid', label: 'Registers', icon: 'table', badge: filteredRows.length },
        { id: 'bitfields', label: 'Bit fields', icon: 'register-bitfield' },
        { id: 'scenarios', label: 'Scenarios', icon: 'beaker' },
        { id: 'source', label: 'Source and SystemRDL', icon: 'file-code' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['table', selectedBank, activeRow.name]}
      fillEditor
      quickOpenItems={quickOpenItems}
      quickOpenPills={[
        { label: '@ Banks', prefix: '@' },
        { label: '# Scenarios', prefix: '#' },
        { label: 'PAM6 registers', prefix: 'SERDES_448G' },
        { label: 'AXI at 0x4002', prefix: '0x4002' },
      ]}
      statusLeftItems={[
        { icon: 'database', text: `${filteredRows.length.toLocaleString('en-US')} of 1,024 rows`, onClick: () => setActiveTab('grid') },
        {
          icon: 'diff-modified',
          text: `${dirtyCount} modified`,
          onClick: () => {
            setDirtyOnly((v) => !v);
            setActiveTab('grid');
          },
        },
      ]}
      statusRightItems={[{ icon: 'register-bitfield', text: `${activeRow.name} (${activeRow.addressHex})`, onClick: () => setActiveTab('bitfields') }]}
      law009Summary={[
        'Table atlas: 1,024 register rows drawn in a ResizeObserver window, local or server-paged, sortable and filterable.',
        'Toggle fixed-cell 32-bit manipulation inline in the Registers table (B) or on the Bit fields tab without cell stretching on page resize.',
      ]}
      bottomTabs={[
        {
          id: 'ral-bus-log',
          label: `Bus log (${busLog.length})`,
          render: () => (
            <ul className="ip-list ip-mono ip-small" aria-label="Bus log">
              {busLog.map((entry, idx) => (
                <li key={idx}>{entry}</li>
              ))}
            </ul>
          ),
        },
      ]}
      inspectorTitle="Register"
      renderInspector={(notify) => (
        <>
          <Section title={activeRow.name}>
            <Fact label="Bank" value={activeRow.bank} />
            <Fact label="Address" value={activeRow.addressHex} />
            <Fact label="Access" value={activeRow.access} />
            <Fact label="Value" value={fmtHex32(activeVal)} />
            <Fact label="Reset" value={fmtHex32(activeRow.resetVal)} />
            <Fact label="State" value={activeVal === activeRow.resetVal ? 'At reset' : 'Modified'} />
            <Fact label="Row" value={rowPos >= 0 ? `${rowPos + 1} of ${filteredRows.length}` : 'Filtered out'} />
          </Section>
          <Section title="Fields">
            {activeRow.slices.map((sl) => (
              <Fact key={sl.name} label={`${sl.name} ${sl.hi}:${sl.lo}`} value={`0x${hex2(sliceVal(activeVal, sl))}`} />
            ))}
          </Section>
          <span className="ip-row" style={{ flexWrap: 'wrap' }}>
            <Button
              onClick={() => {
                if (activeTab === 'grid') setBitDockOpen((v) => !v);
                else {
                  setActiveTab('grid');
                  setBitDockOpen(true);
                }
              }}
            >
              {activeTab === 'grid' && bitDockOpen ? 'Hide bit bar' : 'Toggle bit bar'}
            </Button>
            <Button onClick={() => setActiveTab('bitfields')}>Bit fields</Button>
            <Button
              disabled={activeReadOnly || activeVal === activeRow.resetVal}
              onClick={() => {
                writeRegister(activeRow, activeRow.resetVal, 'CSR_RESET');
                notify(`Restored ${activeRow.name} to ${fmtHex32(activeRow.resetVal)}`);
              }}
            >
              Restore reset
            </Button>
            <Button
              onClick={() => {
                copyTextSafe(`${activeRow.id} @ ${activeRow.addressHex} = ${fmtHex32(activeVal)}`);
                notify('Copied the register and its value');
              }}
            >
              Copy
            </Button>
            <Button
              onClick={() => {
                exportCsv();
                notify('Downloaded gui3-csr-regmap.csv');
              }}
            >
              Export CSV
            </Button>
          </span>
        </>
      )}
      renderTabContent={(tabId) => pages[tabId as Tab] ?? gridPage}
    />
  );
}
