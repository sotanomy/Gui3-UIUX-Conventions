import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import {
  copyTextSafe,
  downloadTextFile,
  Icon,
} from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type {
  AtlasQuickOpenItem,
  AtlasTreeGroup,
} from '../../../../packages/gui3-atlas-framework/core/types';

type AccessKind = 'RW' | 'RO' | 'W1C' | 'WO';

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
  { id: 'ARA_ODSP_1600G', label: 'Ara 3nm oDSP 1.6T', base: 0x40010000, icon: 'marvell-odsp' },
  { id: 'NOC_AXI_XBAR', label: 'NoC AXI5 Crossbar', base: 0x40020000, icon: 'axi-crossbar' },
  { id: 'PCIE6_CXL3_CTRL', label: 'PCIe Gen6 / CXL 3.1', base: 0x40030000, icon: 'cxl-fabric' },
  { id: 'DDR5_PHY_BANK', label: 'DDR5-8800 PHY', base: 0x40040000, icon: 'memory-stick' },
  { id: 'RISCV_PLIC_IRQ', label: 'RISC-V PLIC Interrupt', base: 0x40050000, icon: 'interrupt-plic' },
  { id: 'MACSEC_PTP_1588', label: 'MACsec & PTP 1588v2', base: 0x40060000, icon: 'macsec-line-crypto' },
  { id: 'DFT_IJTAG_MBIST', label: 'DFT IJTAG & MBIST', base: 0x40070000, icon: 'dft-scan-chain' },
] as const;

const REG_STEMS = [
  'LINK_CTRL', 'FFE_TAP_CFG', 'DFE_LOOP_GAIN', 'MLSD_TRELLIS', 'CDR_PLL_LOCK', 'PRBS_GEN_CFG',
  'CMIS_LANE_STS', 'FEC_CORR_CNT', 'FEC_UNCORR_BIN', 'TDECQ_MASK_TH', 'LOOPBACK_MUX', 'TX_SWING_PRE',
  'RX_CTLE_BOOST', 'XBAR_ARB_PRI', 'QOS_CREDITS', 'IRQ_MASK_SET',
];

const ACCESS_CYCLE: AccessKind[] = ['RW', 'RW', 'RO', 'W1C', 'RW', 'WO', 'RO', 'RW'];

function fmtHex32(val: number): string {
  return '0x' + (val >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

// Deterministic 1,024-row hardware CSR Register Map (8 banks × 128 registers)
const CSR_ROWS_1024: readonly CsrRegisterRow[] = Array.from({ length: 1024 }, (_, i) => {
  const bankObj = SILICON_BANKS[Math.floor(i / 128)];
  const localIdx = i % 128;
  const stem = REG_STEMS[localIdx % REG_STEMS.length];
  const lane = Math.floor(localIdx / REG_STEMS.length);
  const name = `${stem}_L${lane}`;
  const addr = (bankObj.base + localIdx * 4) >>> 0;
  const reset = (((i * 0x0104_1109 + 0x0414_0081) ^ (lane << 16)) >>> 0);
  const access = ACCESS_CYCLE[localIdx % ACCESS_CYCLE.length];
  const samples = Array.from({ length: 10 }, (__, sIdx) =>
    18 + ((i * 7 + sIdx * 13 + (sIdx % 3) * 9) % 64)
  );
  return {
    idx: i,
    id: `${bankObj.id}.${name}`,
    name,
    addressNum: addr,
    addressHex: fmtHex32(addr),
    bank: bankObj.id,
    access,
    resetVal: reset,
    samples,
    slices: [
      { hi: 31, lo: 24, name: 'MODE_SEL', desc: 'Modulation & equalization profile selector' },
      { hi: 23, lo: 16, name: 'GAIN_TAPS', desc: 'Adaptive FFE/CTLE tap weight coefficient' },
      { hi: 15, lo: 8, name: 'THRESH_CFG', desc: 'Error-bin & slicer threshold window' },
      { hi: 7, lo: 0, name: 'ENABLE_MASK', desc: 'Per-lane active & reset mask bits' },
    ],
  };
});

const N10_SCENARIOS = [
  { id: 'all-1024', label: 'All 1,024 CSR Registers (Virtualized)', icon: 'address-map-table' },
  { id: 'dirty-only', label: 'Modified From Reset (Dirty Diff)', icon: 'diff-modified' },
  { id: 'inline-edit', label: 'Inline Hex Cell Editing Mode', icon: 'edit-code' },
  { id: 'bulk-ops', label: 'Bulk Checkbox Mask & Reset Scope', icon: 'checklist' },
  { id: 'server-paged', label: 'Simulated Server Cursor Pagination', icon: 'server-process' },
  { id: 'frozen-cols', label: 'Frozen Left Columns + Dense 24px', icon: 'freeze-column' },
  { id: 'w1c-status', label: 'W1C / RO Status & Interrupt Registers', icon: 'shield-check' },
  { id: 'rdl-export', label: 'SystemRDL 2.0 & CSV Export Recipe', icon: 'export' },
] as const;

export default function App() {
  const [activeActivity, setActiveActivity] = useState('banks');
  const [activeTab, setActiveTab] = useState('grid');
  const [selectedBank, setSelectedBank] = useState<string>('ALL');
  const [selectedScenario, setSelectedScenario] = useState<string>('all-1024');

  // N10 Table Controls
  const [dataSource, setDataSource] = useState<'local' | 'server'>('local');
  const [interaction, setInteraction] = useState<'browse' | 'edit'>('browse');
  const [actionScope, setActionScope] = useState<'single' | 'bulk'>('single');
  const [rowDensityPx, setRowDensityPx] = useState<24 | 28 | 34>(28);
  const [freezeLeft, setFreezeLeft] = useState<boolean>(true);
  const [showSparklineCol, setShowSparklineCol] = useState<boolean>(true);
  const [showResetCol, setShowResetCol] = useState<boolean>(true);

  // Filter / Sort / Windowing State
  const [query, setQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [accessFilters, setAccessFilters] = useState<Record<AccessKind, boolean>>({
    RW: true,
    RO: true,
    W1C: true,
    WO: true,
  });
  const [dirtyOnly, setDirtyOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'address' | 'name' | 'bank' | 'access'>('address');
  const [sortAsc, setSortAsc] = useState(true);
  const [scrollTop, setScrollTop] = useState(0);
  const [serverPage, setServerPage] = useState(1);

  // Live Mutable Register Values, Selection, Inline Editor & Bus Log
  const [overrides, setOverrides] = useState<Record<number, number>>({
    0: 0x0618_01ff,
    1: 0x0414_00aa,
    128: 0x0220_7f01,
  });
  const [selectedRowIdx, setSelectedRowIdx] = useState<number>(0);
  const [checkedSet, setCheckedSet] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [editingRowIdx, setEditingRowIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<string>('');
  const [editError, setEditError] = useState<string | null>(null);
  const [busLog, setBusLog] = useState<string[]>([
    '[00.004s] APB_WRITE SERDES_448G_PAM6.LINK_CTRL_L0 @ 0x40000000 <= 0x061801FF (PAM6 170GBd)',
    '[00.011s] APB_WRITE SERDES_448G_PAM6.FFE_TAP_CFG_L0 @ 0x40000004 <= 0x041400AA (24-tap FFE)',
    '[00.019s] UVM_RAL_MIRROR PASS: 1,024 CSR descriptors synced (3 modified from reset)',
  ]);

  const getVal = (row: CsrRegisterRow): number =>
    overrides[row.idx] !== undefined ? overrides[row.idx] : row.resetVal;

  const writeRegister = (row: CsrRegisterRow, nextVal: number, reason: string) => {
    const clean = nextVal >>> 0;
    setOverrides((prev) => ({ ...prev, [row.idx]: clean }));
    setBusLog((prev) => [
      `[${new Date().toISOString().slice(11, 19)}] ${reason}: ${row.id} @ ${row.addressHex} <= ${fmtHex32(clean)}`,
      ...prev.slice(0, 39),
    ]);
  };

  const applyScenarioPreset = (scId: string) => {
    setSelectedScenario(scId);
    if (scId === 'all-1024') {
      setDirtyOnly(false);
      setDataSource('local');
      setInteraction('browse');
      setActionScope('single');
      setAccessFilters({ RW: true, RO: true, W1C: true, WO: true });
    } else if (scId === 'dirty-only') {
      setDirtyOnly(true);
      setActiveTab('grid');
    } else if (scId === 'inline-edit') {
      setInteraction('edit');
      setDirtyOnly(false);
      setActiveTab('grid');
    } else if (scId === 'bulk-ops') {
      setActionScope('bulk');
      setDirtyOnly(false);
      setActiveTab('grid');
    } else if (scId === 'server-paged') {
      setDataSource('server');
      setServerPage(1);
      setActiveTab('grid');
    } else if (scId === 'frozen-cols') {
      setFreezeLeft(true);
      setRowDensityPx(24);
      setActiveTab('grid');
    } else if (scId === 'w1c-status') {
      setAccessFilters({ RW: false, RO: true, W1C: true, WO: false });
      setDirtyOnly(false);
      setActiveTab('grid');
    } else if (scId === 'rdl-export') {
      setActiveTab('source');
    }
  };

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = CSR_ROWS_1024.filter((r) => {
      if (selectedBank !== 'ALL' && r.bank !== selectedBank) return false;
      if (!accessFilters[r.access]) return false;
      if (dirtyOnly && getVal(r) === r.resetVal) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.addressHex.toLowerCase().includes(q) ||
        r.bank.toLowerCase().includes(q) ||
        r.access.toLowerCase().includes(q)
      );
    });
    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'address') cmp = a.addressNum - b.addressNum;
      else if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'bank') cmp = a.bank.localeCompare(b.bank);
      else cmp = a.access.localeCompare(b.access);
      return sortAsc ? cmp : -cmp;
    });
    return sorted;
  }, [selectedBank, accessFilters, dirtyOnly, query, sortBy, sortAsc, overrides]);

  // Virtualized Windowing (Local 1,024-row 60fps window) vs Server Cursor Page (32 rows/page)
  const VIEWPORT_H = 420;
  const serverPageSize = 32;
  const totalServerPages = Math.max(1, Math.ceil(filteredRows.length / serverPageSize));
  const safeServerPage = Math.min(serverPage, totalServerPages);

  const visibleSlice = useMemo(() => {
    if (dataSource === 'server') {
      const start = (safeServerPage - 1) * serverPageSize;
      return {
        rows: filteredRows.slice(start, start + serverPageSize),
        topPad: 0,
        bottomPad: 0,
      };
    }
    const startIdx = Math.max(0, Math.floor(scrollTop / rowDensityPx) - 6);
    const count = Math.ceil(VIEWPORT_H / rowDensityPx) + 14;
    const endIdx = Math.min(filteredRows.length, startIdx + count);
    return {
      rows: filteredRows.slice(startIdx, endIdx),
      topPad: startIdx * rowDensityPx,
      bottomPad: Math.max(0, (filteredRows.length - endIdx) * rowDensityPx),
    };
  }, [dataSource, filteredRows, safeServerPage, scrollTop, rowDensityPx]);

  const activeRow = CSR_ROWS_1024[selectedRowIdx] ?? CSR_ROWS_1024[0];
  const activeVal = getVal(activeRow);
  const dirtyCount = Object.entries(overrides).filter(
    ([idxStr, v]) => CSR_ROWS_1024[Number(idxStr)]?.resetVal !== v
  ).length;
  const checkedIndices = Object.entries(checkedSet)
    .filter(([, v]) => v)
    .map(([k]) => Number(k));

  const treeGroups = useMemo<AtlasTreeGroup[]>(
    () => [
      {
        id: 'silicon-banks',
        title: 'Silicon CSR Banks (1,024)',
        badge: 9,
        items: [
          {
            id: 'bank:ALL',
            label: 'All 8 Silicon IP Banks',
            icon: 'register-database',
            tone: 'accent',
            badge: 1024,
          },
          ...SILICON_BANKS.map((b) => ({
            id: `bank:${b.id}`,
            label: b.label,
            icon: b.icon,
            badge: 128,
            title: `${b.id} @ ${fmtHex32(b.base)}`,
          })),
        ],
      },
      {
        id: 'n10-scenarios',
        title: 'N10 Table Scenarios (8)',
        badge: N10_SCENARIOS.length,
        items: N10_SCENARIOS.map((sc) => ({
          id: `sc:${sc.id}`,
          label: sc.label,
          icon: sc.icon,
        })),
      },
    ],
    []
  );

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(() => {
    const bankItems: AtlasQuickOpenItem[] = SILICON_BANKS.map((b) => ({
      id: `qo:bank:${b.id}`,
      label: `@${b.id} — ${b.label}`,
      detail: `Filter table to 128 registers starting at ${fmtHex32(b.base)}`,
      meta: '128 rows',
      icon: b.icon,
      tone: 'accent',
      category: 'Bank',
      onSelect: () => {
        setSelectedBank(b.id);
        setActiveTab('grid');
      },
    }));
    const scenarioItems: AtlasQuickOpenItem[] = N10_SCENARIOS.map((sc) => ({
      id: `qo:sc:${sc.id}`,
      label: `#${sc.id} — ${sc.label}`,
      detail: 'Activate N10 Table interactive scenario preset',
      meta: 'Scenario',
      icon: sc.icon,
      tone: 'success',
      category: 'Scenario',
      onSelect: () => applyScenarioPreset(sc.id),
    }));
    const regItems: AtlasQuickOpenItem[] = CSR_ROWS_1024.map((r) => ({
      id: `qo:reg:${r.idx}`,
      label: `${r.name} (${r.addressHex})`,
      detail: `${r.bank} · ${r.access} · Value ${fmtHex32(getVal(r))}`,
      meta: r.access,
      icon: 'register-bitfield',
      keywords: `${r.bank} ${r.addressHex} ${r.id}`,
      category: 'Register',
      onSelect: () => {
        setSelectedBank('ALL');
        setSelectedRowIdx(r.idx);
        setQuery(r.name);
        setActiveTab('grid');
      },
    }));
    return [...scenarioItems, ...bankItems, ...regItems];
  }, [overrides]);

  const toggleSort = (col: 'address' | 'name' | 'bank' | 'access') => {
    if (sortBy === col) setSortAsc((v) => !v);
    else {
      setSortBy(col);
      setSortAsc(true);
    }
  };

  const commitInlineHex = (row: CsrRegisterRow) => {
    const cleaned = editDraft.trim().replace(/_/g, '');
    if (!/^(0x)?[0-9a-fA-F]{1,8}$/.test(cleaned)) {
      setEditError('Enter 1–8 hex digits (e.g. 0x061801FF)');
      return;
    }
    const parsed = parseInt(cleaned.replace(/^0x/i, ''), 16) >>> 0;
    writeRegister(row, parsed, 'INLINE_HEX_EDIT');
    setEditingRowIdx(null);
    setEditError(null);
  };

  return (
    <AtlasWorkbenchShell
      atlasId="Atlas-02 · N10 Table"
      atlasTitle="GUI3 Atlas-02 — @gui3/table & CSR Register Map v0.13.0"
      atlasIcon="address-map-table"
      packageBadge="@gui3/table@0.13.0 (N10)"
      commandCenterPlaceholder="Search 1,024 CSR registers (0x40000000, FFE_TAP, PAM6), @banks (8), #scenarios (8)…"
      activityItems={[
        { id: 'banks', icon: 'address-map-table', title: '1,024 CSR Register Grid', badge: '1K' },
        { id: 'bitfields', icon: 'register-bitfield', title: '[31:0] Bitfield Matrix', badge: 32 },
        { id: 'scenarios', icon: 'beaker', title: '8 N10 Table Scenarios', badge: 8 },
        { id: 'source', icon: 'code', title: 'React <Gui3Table /> & SystemRDL Export' },
      ]}
      activeActivityId={activeActivity}
      onSelectActivity={(id) => {
        setActiveActivity(id);
        if (id === 'banks') setActiveTab('grid');
        else if (id === 'bitfields') setActiveTab('bitfields');
        else if (id === 'scenarios') setActiveTab('scenarios');
        else setActiveTab('source');
      }}
      sidebarTitle="N10 TABLE · CSR EXPLORER"
      treeFilterPlaceholder="Filter 8 silicon banks & 8 scenarios…"
      treeGroups={treeGroups}
      selectedTreeItemId={
        activeTab === 'scenarios' ? `sc:${selectedScenario}` : `bank:${selectedBank}`
      }
      onSelectTreeItem={(itemId) => {
        if (itemId.startsWith('bank:')) {
          setSelectedBank(itemId.slice(5));
          setScrollTop(0);
          setServerPage(1);
          setActiveTab('grid');
        } else if (itemId.startsWith('sc:')) {
          applyScenarioPreset(itemId.slice(3));
        }
      }}
      onPrevItem={() => setSelectedRowIdx((i) => (i - 1 + 1024) % 1024)}
      onNextItem={() => setSelectedRowIdx((i) => (i + 1) % 1024)}
      editorTabs={[
        { id: 'grid', label: 'CSR Register Grid', icon: 'table', badge: filteredRows.length },
        { id: 'bitfields', label: '[31:0] Bitfield Matrix', icon: 'register-bitfield', badge: '32b' },
        { id: 'scenarios', label: '8 N10 Table Scenarios', icon: 'beaker', badge: 8 },
        { id: 'source', label: 'React Source & SystemRDL', icon: 'file-code' },
      ]}
      activeTabId={activeTab}
      onSelectTab={setActiveTab}
      breadcrumbs={[
        'packages/gui3-table',
        selectedBank,
        activeRow.name,
        `${activeRow.addressHex} = ${fmtHex32(activeVal)}`,
      ]}
      quickOpenItems={quickOpenItems}
      quickOpenPills={[
        { label: '@ Silicon Banks (8)', prefix: '@' },
        { label: '# Scenarios (8)', prefix: '#' },
        { label: 'PAM6 Registers', prefix: 'SERDES_448G' },
        { label: '0x4002 AXI', prefix: '0x4002' },
      ]}
      statusLeftItems={[
        {
          icon: 'database',
          text: `${filteredRows.length.toLocaleString()} / 1,024 rows (${dataSource})`,
          onClick: () => setActiveTab('grid'),
        },
        {
          icon: 'diff-modified',
          text: `${dirtyCount} modified`,
          onClick: () => {
            setDirtyOnly((v) => !v);
            setActiveTab('grid');
          },
        },
      ]}
      statusRightItems={[
        {
          icon: 'register-bitfield',
          text: `${activeRow.name} (${activeRow.addressHex})`,
          onClick: () => setActiveTab('bitfields'),
        },
      ]}
      law009Summary={[
        '@gui3/table (N10): 1,024 virtualized CSR rows with 0px-reflow 40px single-row control bar.',
        'Supports Local 60fps windowed scroll & Server cursor pagination, Browse & Inline Hex Edit, Single & Bulk actions.',
        'Interactive [31:0] 32-bit lane slicer synced live with table state & UVM RAL / APB bus log.',
      ]}
      bottomTabs={[
        {
          id: 'ral-bus-log',
          label: `UVM RAL / APB BUS TRANSACTION LOG (${busLog.length})`,
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {busLog.slice(0, 8).map((entry, idx) => (
                <div key={idx} style={{ whiteSpace: 'nowrap' }}>
                  <Icon name="terminal" size={12} tone="accent" /> {entry}
                </div>
              ))}
            </div>
          ),
        },
      ]}
      inspectorTitle="CSR INSPECTOR"
      renderInspector={(notify) => (
        <>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <strong className="monaco-monospace" style={{ fontSize: 13 }}>
                {activeRow.name}
              </strong>
              <span
                className="monaco-monospace"
                style={{
                  fontSize: 10,
                  padding: '2px 6px',
                  borderRadius: 999,
                  background: 'rgba(0,120,212,0.2)',
                }}
              >
                {activeRow.access}
              </span>
            </div>
            <div className="monaco-monospace" style={{ fontSize: 11.5, opacity: 0.78, marginTop: 2 }}>
              {activeRow.bank} @ {activeRow.addressHex}
            </div>
          </div>

          <div
            className="monaco-monospace"
            style={{
              padding: 8,
              borderRadius: 6,
              border: '1px solid rgba(128,128,128,0.26)',
              background: 'var(--gui3-wb-editor-background)',
              fontSize: 11.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div>Current: <strong>{fmtHex32(activeVal)}</strong></div>
            <div>Reset:   <span style={{ opacity: 0.78 }}>{fmtHex32(activeRow.resetVal)}</span></div>
            <div style={{ fontSize: 10, wordBreak: 'break-all', opacity: 0.82 }}>
              Bin: {(activeVal >>> 0).toString(2).padStart(32, '0').replace(/(.{8})/g, '$1 ').trim()}
            </div>
          </div>

          {/* 4 Slice Readouts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ fontSize: 11, fontWeight: 700 }}>Bitfield Slices ([31:0])</div>
            {activeRow.slices.map((sl) => {
              const width = sl.hi - sl.lo + 1;
              const mask = width === 32 ? 0xffffffff : (1 << width) - 1;
              const sliceVal = (activeVal >>> sl.lo) & mask;
              return (
                <div
                  key={sl.name}
                  style={{
                    padding: '6px 8px',
                    borderRadius: 5,
                    border: '1px solid rgba(128,128,128,0.22)',
                    fontSize: 11,
                  }}
                >
                  <div className="monaco-monospace" style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                    <span>[{sl.hi}:{sl.lo}] {sl.name}</span>
                    <span>0x{sliceVal.toString(16).toUpperCase().padStart(2, '0')}</span>
                  </div>
                  <div style={{ opacity: 0.88, marginTop: 2 }}>{sl.desc}</div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
            <button
              type="button"
              className="gui3-icon-btn"
              style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 6px', fontSize: 11 }}
              onClick={() => setActiveTab('bitfields')}
            >
              <Icon name="register-bitfield" size={13} />
              <span>Toggle Bits</span>
            </button>
            <button
              type="button"
              className="gui3-icon-btn"
              style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 6px', fontSize: 11 }}
              onClick={() => {
                writeRegister(activeRow, activeRow.resetVal, 'CSR_RESET');
                notify(`Reset ${activeRow.name} to ${fmtHex32(activeRow.resetVal)}`);
              }}
            >
              <Icon name="discard" size={13} />
              <span>Reset Row</span>
            </button>
            <button
              type="button"
              className="gui3-icon-btn"
              style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 6px', fontSize: 11 }}
              onClick={() => {
                copyTextSafe(`${activeRow.id} @ ${activeRow.addressHex} = ${fmtHex32(activeVal)}`);
                notify('Copied CSR descriptor');
              }}
            >
              <Icon name="copy" size={13} />
              <span>Copy CSR</span>
            </button>
            <button
              type="button"
              className="gui3-icon-btn"
              style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 6px', fontSize: 11 }}
              onClick={() => {
                const csv = [
                  'id,register,address,bank,access,value,reset',
                  ...filteredRows
                    .slice(0, 256)
                    .map(
                      (r) =>
                        `${r.id},${r.name},${r.addressHex},${r.bank},${r.access},${fmtHex32(
                          getVal(r)
                        )},${fmtHex32(r.resetVal)}`
                    ),
                ].join('\n');
                downloadTextFile('gui3-csr-regmap.csv', csv, 'text/csv;charset=utf-8');
                notify('Downloaded gui3-csr-regmap.csv');
              }}
            >
              <Icon name="table-export" size={13} />
              <span>Export CSV</span>
            </button>
          </div>
        </>
      )}
      renderTabContent={(tabId) => {
        if (tabId === 'bitfields') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 6,
                  border: '1px solid rgba(128,128,128,0.24)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>
                    <Icon name="register-bitfield" tone="accent" /> [31:0] Interactive Bitfield Editor —{' '}
                    <code className="monaco-monospace">{activeRow.id}</code> ({activeRow.addressHex})
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
                    Click any bit cell (31 down to 0) to toggle `0 ↔ 1` and live-commit an APB/RAL transaction to the 1,024-row grid.
                  </div>
                </div>
                <div className="monaco-monospace" style={{ fontSize: 14, fontWeight: 700 }}>
                  {fmtHex32(activeVal)}
                </div>
              </div>

              {/* 32-Bit Interactive Grid (2 rows of 16 bits: [31:16] and [15:0]) */}
              {[
                { label: 'Upper Halfword [31:16]', startBit: 31 },
                { label: 'Lower Halfword [15:0]', startBit: 15 },
              ].map((half) => (
                <div key={half.label} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, opacity: 0.82 }}>{half.label}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(16, minmax(34px, 1fr))', gap: 4 }}>
                    {Array.from({ length: 16 }, (_, offset) => {
                      const bit = half.startBit - offset;
                      const isOne = ((activeVal >>> bit) & 1) === 1;
                      return (
                        <button
                          key={bit}
                          type="button"
                          onClick={() => {
                            const next = (activeVal ^ (1 << bit)) >>> 0;
                            writeRegister(activeRow, next, `BIT_TOGGLE[${bit}]`);
                          }}
                          className="monaco-monospace"
                          style={{
                            padding: '6px 2px',
                            borderRadius: 5,
                            border: isOne
                              ? '1px solid var(--gui3-wb-focusBorder, #005fb8)'
                              : '1px solid rgba(128,128,128,0.26)',
                            background: isOne ? 'rgba(0,120,212,0.24)' : 'rgba(128,128,128,0.07)',
                            color: 'inherit',
                            cursor: 'pointer',
                            textAlign: 'center',
                          }}
                        >
                          <div style={{ fontSize: 9.5, opacity: 0.88 }}>b{bit}</div>
                          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{isOne ? '1' : '0'}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          );
        }

        if (tabId === 'scenarios') {
          return (
            <div style={{ padding: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 10 }}>
              {N10_SCENARIOS.map((sc) => (
                <div
                  key={sc.id}
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    border:
                      selectedScenario === sc.id
                        ? '1px solid var(--gui3-wb-focusBorder)'
                        : '1px solid rgba(128,128,128,0.24)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13 }}>
                      <Icon name={sc.icon} tone="accent" />
                      <span>{sc.label}</span>
                    </div>
                    <code className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.88 }}>
                      scenario:{sc.id}
                    </code>
                  </div>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    style={{
                      alignSelf: 'flex-start',
                      border: '1px solid var(--gui3-wb-focusBorder)',
                      padding: '4px 10px',
                      fontSize: 12,
                    }}
                    onClick={() => applyScenarioPreset(sc.id)}
                  >
                    <Icon name="play" size={13} tone="success" />
                    <span>Launch Scenario in Table</span>
                  </button>
                </div>
              ))}
            </div>
          );
        }

        if (tabId === 'source') {
          const rdlSnippet = `addrmap gui3_soc_csr_map {\n  reg ${activeRow.name.toLowerCase()}_r {\n    field { sw=rw; hw=r; } ENABLE_MASK[7:0] = 8'h${(
            activeVal & 0xff
          )
            .toString(16)
            .padStart(2, '0')};\n    field { sw=rw; hw=r; } THRESH_CFG[15:8] = 8'h${(
            (activeVal >>> 8) &
            0xff
          )
            .toString(16)
            .padStart(2, '0')};\n    field { sw=rw; hw=r; } GAIN_TAPS[23:16] = 8'h${(
            (activeVal >>> 16) &
            0xff
          )
            .toString(16)
            .padStart(2, '0')};\n    field { sw=rw; hw=r; } MODE_SEL[31:24]  = 8'h${(
            (activeVal >>> 24) &
            0xff
          )
            .toString(16)
            .padStart(2, '0')};\n  } ${activeRow.name} @ ${activeRow.addressHex};\n};`;
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                @gui3/table React Integration &amp; Live SystemRDL 2.0 Output ({activeRow.id})
              </div>
              <pre
                className="monaco-monospace"
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid rgba(128,128,128,0.25)',
                  fontSize: 11.5,
                  overflowX: 'auto',
                  userSelect: 'text',
                }}
              >
                {`<Gui3Table\n  rows={csrRows1024}\n  dataSource="${dataSource}"\n  interaction="${interaction}"\n  actionScope="${actionScope}"\n  rowHeightPx={${rowDensityPx}}\n  freezeColumns={${freezeLeft ? "['name', 'addressHex']" : '[]'}}\n  compactToolbarHeightPx={40}\n/>`}
              </pre>
              <pre
                className="monaco-monospace"
                style={{
                  margin: 0,
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid rgba(128,128,128,0.25)',
                  fontSize: 11.5,
                  overflowX: 'auto',
                  userSelect: 'text',
                }}
              >
                {rdlSnippet}
              </pre>
            </div>
          );
        }

        // Main Tab: 1,024-Row CSR Register Grid + 40px 0px-Reflow Control Bar
        const activeRuleCount =
          Object.values(accessFilters).filter((v) => !v).length +
          (dirtyOnly ? 1 : 0) +
          (selectedBank !== 'ALL' ? 1 : 0);

        return (
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* Mode Switch Strip (Local/Server · Browse/Edit · Single/Bulk · Density) */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                fontSize: 11.5,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <span style={{ display: 'inline-flex', border: '1px solid rgba(128,128,128,0.28)', borderRadius: 5, overflow: 'hidden' }}>
                  {(['local', 'server'] as const).map((ds) => (
                    <button
                      key={ds}
                      type="button"
                      onClick={() => setDataSource(ds)}
                      style={{
                        padding: '3px 8px',
                        border: 0,
                        fontSize: 11,
                        cursor: 'pointer',
                        background: dataSource === ds ? 'rgba(0,120,212,0.24)' : 'transparent',
                        color: 'inherit',
                      }}
                    >
                      {ds === 'local' ? 'Local (Windowed 1,024)' : 'Server (Paged 32)'}
                    </button>
                  ))}
                </span>

                <span style={{ display: 'inline-flex', border: '1px solid rgba(128,128,128,0.28)', borderRadius: 5, overflow: 'hidden' }}>
                  {(['browse', 'edit'] as const).map((im) => (
                    <button
                      key={im}
                      type="button"
                      onClick={() => setInteraction(im)}
                      style={{
                        padding: '3px 8px',
                        border: 0,
                        fontSize: 11,
                        cursor: 'pointer',
                        background: interaction === im ? 'rgba(0,120,212,0.24)' : 'transparent',
                        color: 'inherit',
                      }}
                    >
                      {im === 'browse' ? 'Browse' : 'Inline Hex Edit'}
                    </button>
                  ))}
                </span>

                <span style={{ display: 'inline-flex', border: '1px solid rgba(128,128,128,0.28)', borderRadius: 5, overflow: 'hidden' }}>
                  {(['single', 'bulk'] as const).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setActionScope(sc)}
                      style={{
                        padding: '3px 8px',
                        border: 0,
                        fontSize: 11,
                        cursor: 'pointer',
                        background: actionScope === sc ? 'rgba(0,120,212,0.24)' : 'transparent',
                        color: 'inherit',
                      }}
                    >
                      {sc === 'single' ? 'Single Row' : `Bulk (${checkedIndices.length})`}
                    </button>
                  ))}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={freezeLeft}
                    onChange={(e) => setFreezeLeft(e.target.checked)}
                  />
                  <span>Freeze Cols</span>
                </label>
                <select
                  aria-label="Row density"
                  value={rowDensityPx}
                  onChange={(e) => setRowDensityPx(Number(e.target.value) as 24 | 28 | 34)}
                  style={{
                    padding: '2px 6px',
                    borderRadius: 4,
                    border: '1px solid rgba(128,128,128,0.3)',
                    background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                    color: 'inherit',
                    fontSize: 11,
                  }}
                >
                  <option value={24}>Compact 24px</option>
                  <option value={28}>Default 28px</option>
                  <option value={34}>Comfort 34px</option>
                </select>
              </div>
            </div>

            {/* Code-OSS Compact 40px Single-Row Control Bar (0px Vertical Reflow Popover) */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  height: 40,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '0 8px',
                  borderRadius: 6,
                  border: '1px solid rgba(128,128,128,0.26)',
                  background: 'var(--gui3-wb-sideBar-background)',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    height: 28,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '0 8px',
                    borderRadius: 4,
                    border: '1px solid var(--gui3-wb-input-border, rgba(128,128,128,0.3))',
                    background: 'var(--gui3-wb-input-background)',
                  }}
                >
                  <Icon name="search" size={14} />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setScrollTop(0);
                      setServerPage(1);
                    }}
                    placeholder="Filter 1,024 CSR rows by register name, 0x400... address, bank, RW/RO/W1C…"
                    aria-label="Filter CSR registers"
                    style={{
                      flex: 1,
                      border: 0,
                      outline: 'none',
                      background: 'transparent',
                      color: 'var(--gui3-wb-input-foreground)',
                      fontSize: 12,
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="gui3-icon-btn"
                  onClick={() => setFilterOpen((v) => !v)}
                  style={{
                    height: 28,
                    border: '1px solid rgba(128,128,128,0.28)',
                    background: filterOpen ? 'rgba(0,120,212,0.22)' : 'transparent',
                    fontSize: 11.5,
                  }}
                >
                  <Icon name="filter" size={14} />
                  <span>Filter</span>
                  <span
                    className="monaco-monospace"
                    style={{
                      padding: '0 5px',
                      borderRadius: 999,
                      fontSize: 10,
                      background: 'var(--gui3-wb-badge-background, #005fb8)',
                      color: 'var(--gui3-wb-badge-foreground, #fff)',
                    }}
                  >
                    {activeRuleCount}
                  </span>
                </button>

                <button
                  type="button"
                  className="gui3-icon-btn"
                  onClick={() => setDirtyOnly((v) => !v)}
                  style={{
                    height: 28,
                    border: '1px solid rgba(128,128,128,0.28)',
                    background: dirtyOnly ? 'rgba(245,158,11,0.2)' : 'transparent',
                    fontSize: 11.5,
                  }}
                >
                  <Icon name="diff-modified" size={14} tone="warning" />
                  <span>Dirty ({dirtyCount})</span>
                </button>

                <button
                  type="button"
                  className="gui3-icon-btn"
                  onClick={() => setShowSparklineCol((v) => !v)}
                  style={{ height: 28, border: '1px solid rgba(128,128,128,0.28)', fontSize: 11.5 }}
                >
                  <Icon name="graph-line" size={14} />
                  <span>History</span>
                </button>
              </div>

              {/* Absolute Overlay Filter Popover — 0px Vertical Table Reflow! */}
              {filterOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 44,
                    zIndex: 45,
                    minWidth: 320,
                    padding: 10,
                    borderRadius: 8,
                    border: '1px solid var(--gui3-wb-widget-border, rgba(128,128,128,0.35))',
                    background: 'var(--gui3-wb-editorWidget-background)',
                    boxShadow: '0 10px 28px rgba(0,0,0,0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    fontSize: 11.5,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>0px-Reflow CSR Filter Rules</span>
                    <button
                      type="button"
                      className="gui3-icon-btn"
                      onClick={() => setFilterOpen(false)}
                    >
                      <Icon name="close-compact" slot="compact" />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {(['RW', 'RO', 'W1C', 'WO'] as AccessKind[]).map((ak) => (
                      <label key={ak} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={accessFilters[ak]}
                          onChange={() =>
                            setAccessFilters((p) => ({ ...p, [ak]: !p[ak] }))
                          }
                        />
                        <span className="monaco-monospace">{ak}</span>
                      </label>
                    ))}
                  </div>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={showResetCol}
                      onChange={(e) => setShowResetCol(e.target.checked)}
                    />
                    <span>Show Reset Column</span>
                  </label>
                </div>
              )}
            </div>

            {/* Bulk Action Strip when actionScope === 'bulk' */}
            {actionScope === 'bulk' && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '5px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--gui3-wb-focusBorder)',
                  background: 'rgba(0,120,212,0.12)',
                  fontSize: 11.5,
                }}
              >
                <span>
                  <strong>{checkedIndices.length}</strong> registers checked for bulk bus operation
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '2px 8px' }}
                    onClick={() => {
                      for (const idx of checkedIndices) {
                        const r = CSR_ROWS_1024[idx];
                        if (r) writeRegister(r, (getVal(r) | 1) >>> 0, 'BULK_LSB_ENABLE');
                      }
                    }}
                  >
                    <Icon name="wand" size={13} /> Set Bit[0]=1
                  </button>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '2px 8px' }}
                    onClick={() => {
                      for (const idx of checkedIndices) {
                        const r = CSR_ROWS_1024[idx];
                        if (r) writeRegister(r, r.resetVal, 'BULK_RESET');
                      }
                    }}
                  >
                    <Icon name="discard" size={13} /> Reset Checked
                  </button>
                </div>
              </div>
            )}

            {editError && (
              <div style={{ fontSize: 11.5, color: '#f87171', padding: '4px 8px' }}>
                <Icon name="error" size={13} /> {editError}
              </div>
            )}

            {/* Virtualized Scroll Container */}
            <div
              onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
              style={{
                height: VIEWPORT_H,
                overflow: 'auto',
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.24)',
              }}
            >
              <table style={{ width: '100%', minWidth: 760, borderCollapse: 'collapse', fontSize: 12 }}>
                <thead
                  style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                    background: 'var(--gui3-wb-sideBar-background)',
                    borderBottom: '1px solid rgba(128,128,128,0.3)',
                  }}
                >
                  <tr style={{ textAlign: 'left', height: 30 }}>
                    {actionScope === 'bulk' && <th style={{ width: 32, padding: '0 8px' }}>Sel</th>}
                    <th
                      onClick={() => toggleSort('name')}
                      style={{
                        padding: '0 8px',
                        cursor: 'pointer',
                        position: freezeLeft ? 'sticky' : undefined,
                        left: freezeLeft ? 0 : undefined,
                        background: 'var(--gui3-wb-sideBar-background)',
                      }}
                    >
                      Register {sortBy === 'name' ? (sortAsc ? '↑' : '↓') : ''}
                    </th>
                    <th onClick={() => toggleSort('address')} style={{ padding: '0 8px', cursor: 'pointer' }}>
                      Address {sortBy === 'address' ? (sortAsc ? '↑' : '↓') : ''}
                    </th>
                    <th onClick={() => toggleSort('bank')} style={{ padding: '0 8px', cursor: 'pointer' }}>
                      Bank {sortBy === 'bank' ? (sortAsc ? '↑' : '↓') : ''}
                    </th>
                    <th onClick={() => toggleSort('access')} style={{ padding: '0 8px', cursor: 'pointer' }}>
                      Access
                    </th>
                    <th style={{ padding: '0 8px' }}>Value (32-bit)</th>
                    {showResetCol && <th style={{ padding: '0 8px' }}>Reset</th>}
                    {showSparklineCol && <th style={{ padding: '0 8px' }}>History</th>}
                  </tr>
                </thead>
                <tbody>
                  {visibleSlice.topPad > 0 && (
                    <tr style={{ height: visibleSlice.topPad }}>
                      <td colSpan={8} />
                    </tr>
                  )}
                  {visibleSlice.rows.map((row) => {
                    const curVal = getVal(row);
                    const isDirty = curVal !== row.resetVal;
                    const isSelected = row.idx === selectedRowIdx;
                    const isEditing = editingRowIdx === row.idx;
                    const pts = row.samples
                      .map((v, si) => `${si * 7},${18 - Math.round((v / 85) * 15)}`)
                      .join(' ');

                    return (
                      <tr
                        key={row.idx}
                        onClick={() => setSelectedRowIdx(row.idx)}
                        style={{
                          height: rowDensityPx,
                          cursor: 'pointer',
                          background: isSelected
                            ? 'var(--gui3-wb-list-activeSelectionBackground, rgba(0,120,212,0.22))'
                            : 'transparent',
                          borderBottom: '1px solid rgba(128,128,128,0.12)',
                        }}
                      >
                        {actionScope === 'bulk' && (
                          <td style={{ padding: '0 8px' }} onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={Boolean(checkedSet[row.idx])}
                              onChange={() =>
                                setCheckedSet((p) => ({ ...p, [row.idx]: !p[row.idx] }))
                              }
                            />
                          </td>
                        )}
                        <td
                          className="monaco-monospace"
                          style={{
                            padding: '0 8px',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            position: freezeLeft ? 'sticky' : undefined,
                            left: freezeLeft ? 0 : undefined,
                            background: isSelected
                              ? 'var(--gui3-wb-list-activeSelectionBackground, #04395e)'
                              : 'var(--gui3-wb-editor-background)',
                          }}
                        >
                          {isDirty && (
                            <span style={{ color: '#f59e0b', marginRight: 5 }} title="Modified from reset">
                              ●
                            </span>
                          )}
                          {row.name}
                        </td>
                        <td className="monaco-monospace" style={{ padding: '0 8px', opacity: 0.86 }}>
                          {row.addressHex}
                        </td>
                        <td className="monaco-monospace" style={{ padding: '0 8px', fontSize: 11, opacity: 0.8 }}>
                          {row.bank}
                        </td>
                        <td className="monaco-monospace" style={{ padding: '0 8px', fontSize: 11 }}>
                          {row.access}
                        </td>
                        <td
                          className="monaco-monospace"
                          style={{ padding: '0 8px', whiteSpace: 'nowrap' }}
                          onDoubleClick={() => {
                            setEditingRowIdx(row.idx);
                            setEditDraft(fmtHex32(curVal));
                            setEditError(null);
                          }}
                        >
                          {isEditing ? (
                            <span style={{ display: 'inline-flex', gap: 4 }}>
                              <input
                                type="text"
                                value={editDraft}
                                autoFocus
                                onChange={(e) => setEditDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitInlineHex(row);
                                  if (e.key === 'Escape') {
                                    setEditingRowIdx(null);
                                    setEditError(null);
                                  }
                                }}
                                style={{
                                  width: 96,
                                  padding: '1px 4px',
                                  borderRadius: 3,
                                  border: '1px solid var(--gui3-wb-focusBorder)',
                                  background: 'var(--gui3-wb-input-background)',
                                  color: 'inherit',
                                  fontFamily: 'inherit',
                                  fontSize: 11.5,
                                }}
                              />
                              <button
                                type="button"
                                className="gui3-icon-btn"
                                onClick={() => commitInlineHex(row)}
                              >
                                <Icon name="check" size={12} tone="success" />
                              </button>
                            </span>
                          ) : (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <strong style={{ color: isDirty ? '#fbbf24' : undefined }}>
                                {fmtHex32(curVal)}
                              </strong>
                              {interaction === 'edit' && row.access !== 'RO' && (
                                <button
                                  type="button"
                                  className="gui3-icon-btn"
                                  title="Edit 32-bit hex value"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingRowIdx(row.idx);
                                    setEditDraft(fmtHex32(curVal));
                                    setEditError(null);
                                  }}
                                >
                                  <Icon name="edit-compact" slot="compact" />
                                </button>
                              )}
                            </span>
                          )}
                        </td>
                        {showResetCol && (
                          <td className="monaco-monospace" style={{ padding: '0 8px', opacity: 0.88, fontSize: 11 }}>
                            {fmtHex32(row.resetVal)}
                          </td>
                        )}
                        {showSparklineCol && (
                          <td style={{ padding: '0 8px' }}>
                            <svg width={66} height={18} viewBox="0 0 66 18" aria-hidden="true">
                              <polyline
                                fill="none"
                                stroke="var(--gui3-link-fg, #3794ff)"
                                strokeWidth={1.4}
                                points={pts}
                              />
                            </svg>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {visibleSlice.bottomPad > 0 && (
                    <tr style={{ height: visibleSlice.bottomPad }}>
                      <td colSpan={8} />
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {dataSource === 'server' && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, fontSize: 11.5 }}>
                <button
                  type="button"
                  className="gui3-icon-btn"
                  disabled={safeServerPage <= 1}
                  onClick={() => setServerPage((p) => Math.max(1, p - 1))}
                >
                  <Icon name="chevron-left" />
                </button>
                <span className="monaco-monospace">
                  Cursor Page {safeServerPage} / {totalServerPages}
                </span>
                <button
                  type="button"
                  className="gui3-icon-btn"
                  disabled={safeServerPage >= totalServerPages}
                  onClick={() => setServerPage((p) => Math.min(totalServerPages, p + 1))}
                >
                  <Icon name="chevron-right" />
                </button>
              </div>
            )}
          </div>
        );
      }}
    />
  );
}
