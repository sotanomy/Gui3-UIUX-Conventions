#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const regPath = join(root, 'registry/patterns.registry.json');

const recipeContent = `// Copyable MasterDetail recipe (PAT-REQ-001, PAT-REQ-002, PAT-REQ-004)
// Composes packed public APIs of @gui3/containers, @gui3/tree, @gui3/forms, @gui3/table, and @gui3/charts/LineChart.
// Synthetic SoC register fixture: ID 0 uses [0, 2, 4, null, 3, 1] (zero + null gap) and ID 1 uses [1, 3, 2, 4, 3, 5].
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Input, Select } from '@gui3/primitives';
import { Drawer, SidebarViewFrame, SplitPane } from '@gui3/containers';
import { Tree, type TreeCommand, type TreeNode } from '@gui3/tree';
import {
  HexAddressField,
  InspectorRow,
  NumericField,
  PropertyInspector,
  fieldErrorId,
  type FieldValidationIssue,
  type HexFieldCommand,
  type NumericFieldCommand,
} from '@gui3/forms';
import {
  DataGrid,
  createSelectionStore,
  setRowsSelected,
  type DataSource,
  type TableColumn,
  type TableSlots,
} from '@gui3/table';
import { LineChart } from '@gui3/charts/LineChart';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/tree/styles.css';
import '@gui3/forms/styles.css';
import '@gui3/table/styles.css';
import '@gui3/charts/styles.css';

export interface SyntheticRegister {
  readonly id: number;
  readonly name: string;
  readonly bank: string;
  readonly bankNodeId: number;
  readonly address: string;
  readonly access: 'RW' | 'RO';
  readonly divider: number;
  readonly thresholdMv: number;
  readonly seriesLabel: string;
  readonly samples: readonly (number | null)[];
}

const BANKS = [
  { id: 1000, name: 'System', prefix: 'SYS' },
  { id: 1001, name: 'Clock', prefix: 'CLK' },
  { id: 1002, name: 'PCIe0', prefix: 'PCIE0' },
  { id: 1003, name: 'DMA', prefix: 'DMA' },
] as const;

function makeSyntheticRegisters(): SyntheticRegister[] {
  const out: SyntheticRegister[] = [];
  for (let b = 0; b < BANKS.length; b++) {
    const bank = BANKS[b];
    for (let i = 0; i < 8; i++) {
      const id = b * 8 + i;
      const hex = ((0x4000_0000 + id * 4) >>> 0).toString(16).toUpperCase().padStart(8, '0');
      const address = \`0x\${hex.slice(0, 4)}_\${hex.slice(4)}\`;
      if (id === 0) {
        out.push({
          id: 0,
          name: 'SYS_CORE_CLK_CTRL',
          bank: bank.name,
          bankNodeId: bank.id,
          address: '0x4000_0000',
          access: 'RW',
          divider: 4,
          thresholdMv: 850,
          seriesLabel: 'Core clock',
          samples: [0, 2, 4, null, 3, 1],
        });
      } else if (id === 1) {
        out.push({
          id: 1,
          name: 'SYS_BUS_CLK_CTRL',
          bank: bank.name,
          bankNodeId: bank.id,
          address: '0x4000_0004',
          access: 'RW',
          divider: 8,
          thresholdMv: 900,
          seriesLabel: 'Bus clock',
          samples: [1, 3, 2, 4, 3, 5],
        });
      } else {
        out.push({
          id,
          name: \`\${bank.prefix}_REG_\${i}\`,
          bank: bank.name,
          bankNodeId: bank.id,
          address,
          access: i === 3 ? 'RO' : 'RW',
          divider: (id % 16) + 1,
          thresholdMv: 750 + id * 10,
          seriesLabel: \`\${bank.prefix}_REG_\${i}\`,
          samples: [id % 6, (id + 2) % 8, 0, id % 3 === 0 ? null : 4, 3, 2],
        });
      }
    }
  }
  return out;
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function MasterDetailRecipe() {
  const [registers, setRegisters] = useState<readonly SyntheticRegister[]>(makeSyntheticRegisters);
  const [selectedId, setSelectedId] = useState<number>(0);
  const [expandedIds, setExpandedIds] = useState<readonly number[]>([900, 1000, 1001, 1002]);
  const [treeFilter, setTreeFilter] = useState<string>('');
  const [dockMode, setDockMode] = useState<'auto' | 'split' | 'drawer'>('auto');
  const [detailOpen, setDetailOpen] = useState<boolean>(true);
  const [width, setWidth] = useState<number>(1280);
  const [drafts, setDrafts] = useState<Record<string, { raw: string; valid: boolean; error?: string }>>({});

  const shellRef = useRef<HTMLElement | null>(null);
  const treeRef = useRef<HTMLDivElement | null>(null);
  const firstFieldRef = useRef<HTMLInputElement | null>(null);
  const invokingRef = useRef<HTMLElement | null>(null);
  const [selectionStore] = useState(() => {
    const s = createSelectionStore();
    setRowsSelected(s, [0], true, true);
    return s;
  });

  useIsoLayoutEffect(() => {
    const el = shellRef.current;
    const win = el?.ownerDocument.defaultView;
    if (!el || !win) return;
    const measure = () => setWidth(el.clientWidth || win.innerWidth);
    measure();
    const ro = new win.ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const effectiveLayout = dockMode === 'split' ? 'split' : dockMode === 'drawer' ? 'drawer' : width < 720 ? 'drawer' : 'split';
  const byId = useMemo(() => new Map(registers.map((r) => [r.id, r])), [registers]);
  const active = byId.get(selectedId) ?? registers[0];

  const treeNodes = useMemo<TreeNode[]>(
    () => [
      { id: 900, parentId: null, label: 'SoC Register Map (Synthetic)' },
      ...BANKS.map((b) => ({ id: b.id, parentId: 900, label: \`\${b.name} Bank\` })),
      ...registers.map((r) => ({ id: r.id, parentId: r.bankNodeId, label: \`\${r.name} · \${r.address}\` })),
    ],
    [registers]
  );

  const selectRegister = useCallback(
    (id: number, trigger: HTMLElement | null) => {
      if (trigger) invokingRef.current = trigger;
      setSelectedId(id);
      setRowsSelected(selectionStore, [id], true, true);
      setDetailOpen(true);
    },
    [selectionStore]
  );

  const onTreeCommand = useCallback(
    (cmd: TreeCommand) => {
      if (cmd.type === 'expand') {
        setExpandedIds((prev) =>
          cmd.expanded ? Array.from(new Set([...prev, cmd.id])) : prev.filter((x) => x !== cmd.id)
        );
      } else if ((cmd.type === 'select' || cmd.type === 'activate') && byId.has(cmd.id)) {
        selectRegister(cmd.id, treeRef.current);
      }
    },
    [byId, selectRegister]
  );

  const columns = useMemo<readonly TableColumn<SyntheticRegister>[]>(
    () => [
      { id: 'name', label: 'Register', width: 152, pin: 'start', value: (r) => r.name },
      {
        id: 'inspect',
        label: 'Detail',
        width: 86,
        value: (r) => r.id,
        format: (r) => (
          <Button
            aria-label={\`Inspect \${r.name} (ID \${r.id})\`}
            onCommand={() => selectRegister(r.id, treeRef.current)}
          >
            Inspect
          </Button>
        ),
      },
      {
        id: 'samples',
        label: 'History',
        kind: 'chart',
        width: 96,
        value: (r) => r.samples.filter((v): v is number => v !== null).length,
      },
      { id: 'address', label: 'Address', width: 112, value: (r) => r.address },
      { id: 'bank', label: 'Bank', width: 92, facets: BANKS.map((b) => b.name), value: (r) => r.bank },
      { id: 'divider', label: 'Divider', kind: 'number', width: 78, value: (r) => r.divider },
      { id: 'id', label: 'ID', kind: 'number', width: 64, value: (r) => r.id },
    ],
    [selectRegister]
  );

  const source = useMemo<DataSource<SyntheticRegister>>(() => ({ mode: 'client', rows: registers }), [registers]);
  const slots = useMemo<TableSlots<SyntheticRegister>>(
    () => ({
      chartDetail: ({ row }) => (
        <LineChart
          title={\`\${row.seriesLabel} samples\`}
          renderer="svg"
          defaultShowTable
          x={[0, 1, 2, 3, 4, 5]}
          pointIds={[0, 1, 2, 3, 4, 5]}
          series={[{ id: row.id, label: row.seriesLabel, values: row.samples }]}
        />
      ),
    }),
    []
  );

  const divKey = \`div-\${active.id}\`;
  const addrKey = \`addr-\${active.id}\`;
  const divDraft = drafts[divKey];
  const addrDraft = drafts[addrKey];

  const onNumeric = (cmd: NumericFieldCommand) => {
    if (cmd.type === 'draftNumber') {
      setDrafts((d) => ({ ...d, [divKey]: { raw: cmd.raw, valid: cmd.valid, error: cmd.error } }));
    } else if (cmd.type === 'commitNumber') {
      setRegisters((rs) => rs.map((r) => (r.id === active.id ? { ...r, divider: cmd.value } : r)));
      setDrafts((d) => {
        const next = { ...d };
        delete next[divKey];
        return next;
      });
    } else if (cmd.type === 'revertDraft') {
      setDrafts((d) => {
        const next = { ...d };
        delete next[divKey];
        return next;
      });
    }
  };

  const onHex = (cmd: HexFieldCommand) => {
    if (cmd.type === 'draftHex') {
      setDrafts((d) => ({ ...d, [addrKey]: { raw: cmd.raw, valid: cmd.valid, error: cmd.error } }));
    } else if (cmd.type === 'commitHex') {
      setRegisters((rs) => rs.map((r) => (r.id === active.id ? { ...r, address: cmd.formatted } : r)));
      setDrafts((d) => {
        const next = { ...d };
        delete next[addrKey];
        return next;
      });
    } else if (cmd.type === 'revertHexDraft') {
      setDrafts((d) => {
        const next = { ...d };
        delete next[addrKey];
        return next;
      });
    }
  };

  const issues: FieldValidationIssue[] = [];
  if (divDraft && !divDraft.valid && divDraft.error) {
    issues.push({ fieldId: 'divider', controlId: divKey, label: 'Clock Divider', message: divDraft.error, entityId: active.id });
  }
  if (addrDraft && !addrDraft.valid && addrDraft.error) {
    issues.push({ fieldId: 'address', controlId: addrKey, label: 'CSR Address', message: addrDraft.error, entityId: active.id });
  }

  const inspector = (
    <PropertyInspector
      title={active.name}
      subjectId={active.id}
      subjectBadge={\`ID \${active.id}\`}
      entityId={active.id}
      fluid
      issues={issues}
      sections={[
        {
          id: 'config',
          title: 'Register Parameters',
          defaultOpen: true,
          children: (
            <div>
              <InspectorRow controlId={divKey} label="Clock Divider" dirty={Boolean(divDraft)} error={divDraft?.error}>
                <NumericField
                  ref={firstFieldRef}
                  id={divKey}
                  fieldId="divider"
                  entityId={active.id}
                  value={active.divider}
                  draft={divDraft?.raw ?? null}
                  min={1}
                  max={64}
                  integer
                  aria-invalid={Boolean(divDraft?.error)}
                  aria-describedby={divDraft?.error ? fieldErrorId(divKey) : undefined}
                  onCommand={onNumeric}
                />
              </InspectorRow>
              <InspectorRow controlId={addrKey} label="CSR Address" dirty={Boolean(addrDraft)} error={addrDraft?.error}>
                <HexAddressField
                  id={addrKey}
                  fieldId="address"
                  entityId={active.id}
                  value={active.address}
                  draft={addrDraft?.raw ?? null}
                  bitWidth={32}
                  alignBytes={4}
                  aria-invalid={Boolean(addrDraft?.error)}
                  aria-describedby={addrDraft?.error ? fieldErrorId(addrKey) : undefined}
                  onCommand={onHex}
                />
              </InspectorRow>
            </div>
          ),
        },
      ]}
    />
  );

  const master = (
    <div style={{ display: 'grid', gridTemplateRows: '10rem minmax(14rem, 1fr)', blockSize: '100%', minInlineSize: 0 }}>
      <SidebarViewFrame title="Bank Explorer" actions={<Badge>{\`\${registers.length} regs\`}</Badge>}>
        <Input
          type="search"
          aria-label="Filter register tree"
          placeholder="Filter banks"
          value={treeFilter}
          onCommand={(c) => setTreeFilter(c.value)}
        />
        <Tree
          ref={treeRef}
          label="Register hierarchy"
          nodes={treeNodes}
          expandedIds={expandedIds}
          selectedIds={[selectedId]}
          activeId={selectedId}
          query={treeFilter}
          onCommand={onTreeCommand}
        />
      </SidebarViewFrame>
      <DataGrid
        label="Register Map"
        source={source}
        columns={columns}
        getRowId={(r) => r.id}
        selectionMode="single"
        selectionStore={selectionStore}
        slots={slots}
      />
    </div>
  );

  return (
    <section ref={shellRef} className="gui3-root" data-gui3-theme="light" data-gui3-density="compact" style={{ blockSize: '32rem', display: 'flex', flexDirection: 'column', minInlineSize: 0 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--gui3-space-2)', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--gui3-space-2)' }}>
        <strong>{\`Subject ID \${active.id} · \${active.name}\`}</strong>
        <Select aria-label="Dock mode" value={dockMode} onCommand={(c) => setDockMode(c.value as 'auto' | 'split' | 'drawer')}>
          <option value="auto">Auto</option>
          <option value="split">Split</option>
          <option value="drawer">Drawer</option>
        </Select>
      </header>
      <div style={{ flex: 1, minBlockSize: 0, minInlineSize: 0 }}>
        <SplitPane primaryLabel="Resize master pane" defaultSize={720} primary={master}>
          <div
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !e.defaultPrevented && !divDraft && !addrDraft) {
                e.preventDefault();
                (invokingRef.current ?? treeRef.current)?.focus({ preventScroll: true });
              }
            }}
          >
            {effectiveLayout === 'split' && detailOpen ? inspector : null}
          </div>
        </SplitPane>
        <Drawer
          open={effectiveLayout === 'drawer' && detailOpen}
          title={\`\${active.name} (ID \${active.id})\`}
          triggerRef={invokingRef}
          initialFocusRef={firstFieldRef}
          returnFocusRef={invokingRef}
          onClose={() => setDetailOpen(false)}
        >
          {inspector}
        </Drawer>
      </div>
    </section>
  );
}
`;

const registryObj = {
  $schema: './patterns.registry.schema.json',
  schemaVersion: 1,
  node: 'N12',
  package: '@gui3/patterns',
  version: pkg.version,
  group: 'tooling',
  stage: 'developer-candidate',
  gate: 'M7',
  gateStatus: 'open',
  bindingStandard: 'https://docs.google.com/document/d/1xKIX2t1yx3wgr34WbGnBsCcKK0NG9AHIbiagnwojRg4/edit',
  patternsSpec: 'https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit',
  peers: pkg.peerDependencies,
  entries: [
    {
      name: 'MasterDetail',
      entry: '.',
      subpath: './MasterDetail',
      kind: 'component',
      gate: 'M7',
    },
    {
      name: 'createSyntheticRegisters',
      entry: '.',
      subpath: './fixtures',
      kind: 'fixture',
      gate: 'M7',
    },
    {
      name: 'resolveEffectiveLayout',
      entry: '.',
      subpath: './state',
      kind: 'mechanic',
      gate: 'M7',
    },
  ],
  recipes: [
    {
      id: 'master-detail',
      name: 'MasterDetail',
      component: 'MasterDetail',
      title: 'Register Bank Tree + DataGrid + PropertyInspector + SVG Telemetry History MasterDetail',
      dependencies: pkg.peerDependencies,
      fixtureSemantics: {
        synthetic: true,
        registerCount: 32,
        row0: { id: 0, name: 'SYS_CORE_CLK_CTRL', samples: [0, 2, 4, null, 3, 1] },
        row1: { id: 1, name: 'SYS_BUS_CLK_CTRL', samples: [1, 3, 2, 4, 3, 5] },
        renderer: 'svg-offline-bridge',
        f1Note: 'Shipped two-row fixture passes on SVG bridge; isolated single valid post-gap samples (F-1) are tracked separately.',
      },
      files: [
        {
          path: 'MasterDetailRecipe.tsx',
          content: recipeContent,
        },
      ],
    },
  ],
};

const formatted = JSON.stringify(registryObj, null, 2) + '\n';
const mode = process.argv[2] || '--check';

if (mode === '--write') {
  writeFileSync(regPath, formatted, 'utf8');
  console.log('Wrote registry/patterns.registry.json cleanly.');
} else {
  const existing = readFileSync(regPath, 'utf8');
  assert.equal(existing, formatted, 'registry/patterns.registry.json is out of sync; run sync-registry.mjs --write');
  console.log('Verified registry/patterns.registry.json is in sync.');
}
