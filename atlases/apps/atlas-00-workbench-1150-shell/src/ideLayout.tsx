import React from 'react';
import { Section } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import { nestedSidebarContainers } from './nestedActivity';
import type { WorkbenchAtlasExtensionProps } from '../../../../packages/gui3-atlas-framework/workbench-1150/components/parts/Workbench';
import { INITIAL_STATUS_ENTRIES } from '../../../../packages/gui3-atlas-framework/workbench-1150/data/editorAndStatusData';
import type {
  EditorGridNode,
  EditorTab,
  QuickPickEntry,
  StatusBarEntry,
  TreeNodeItem,
} from '../../../../packages/gui3-atlas-framework/workbench-1150/types';

/**
 * IDE layout mode of the Workbench Base atlas (`?layout=ide`). It rebuilds the reviewed IDE screenshot on the
 * stock 1.150 shell: labeled Activity Bar, Explorer, editor with tabs and breadcrumbs, an Inspector in the
 * Secondary Side Bar and the Terminal in the Panel. `&view=` picks one state of it:
 * - `panel-split`: Terminal and Problems side by side in the Panel
 * - `groups`: two editor groups
 * - `collapsed`: the Primary Side Bar hidden, the Activity Bar kept
 * - `nested`: the two-level Activity Bar (N07 NestedActivityBar), a view strip at the top of the Side Bar
 * Light mode is the shared `&theme=light-2026`. Every color is a `--gui3-wb-*` theme role.
 */
export type IdeView = 'default' | 'panel-split' | 'groups' | 'collapsed' | 'nested';
export const IDE_VIEWS: readonly { view: IdeView; label: string }[] = [
  { view: 'default', label: 'Default' },
  { view: 'panel-split', label: 'Split Panel (Terminal and Problems)' },
  { view: 'groups', label: 'Two Editor Groups' },
  { view: 'collapsed', label: 'Collapsed Primary Side Bar' },
  { view: 'nested', label: 'Nested Activity Bar (View Strip)' },
];

export function readIdeParams(): { ide: boolean; view: IdeView } {
  if (typeof window === 'undefined') return { ide: false, view: 'default' };
  const boot = (window as unknown as { __GUI3_BOOT_SEARCH?: string }).__GUI3_BOOT_SEARCH;
  const sp = new URLSearchParams(boot ?? window.location.search);
  const rawView = sp.get('view');
  const view = IDE_VIEWS.some((v) => v.view === rawView) ? (rawView as IdeView) : 'default';
  return { ide: sp.get('layout') === 'ide', view };
}

/** Query string for one IDE view, keeping the theme. */
export const ideHref = (view: IdeView, themeId: string) =>
  `?layout=ide${view === 'default' ? '' : `&view=${view}`}&theme=${themeId}`;

const sv = (id: string, name: string): TreeNodeItem => ({ id, name, type: 'file', icon: 'file-code' });

const TREE: TreeNodeItem[] = [
  {
    id: 'dir-src',
    name: 'src',
    type: 'folder',
    expanded: true,
    children: [
      {
        id: 'dir-core',
        name: 'core',
        type: 'folder',
        expanded: true,
        children: [
          sv('file-auth-service', 'auth_service.sv'),
          sv('file-state-machine', 'state_machine.sv'),
          sv('file-cache-layer', 'cache_layer.sv'),
          sv('file-router-gateway', 'router_gateway.sv'),
        ],
      },
      {
        id: 'dir-components',
        name: 'components',
        type: 'folder',
        expanded: false,
        children: [sv('file-fifo', 'fifo.sv'), sv('file-arbiter', 'arbiter.sv')],
      },
      {
        id: 'dir-tests',
        name: 'tests',
        type: 'folder',
        expanded: false,
        children: [sv('file-auth-tb', 'auth_service_tb.sv')],
      },
    ],
  },
  {
    id: 'dir-config',
    name: 'config',
    type: 'folder',
    expanded: true,
    children: [
      { id: 'file-architecture', name: 'architecture.json', type: 'file', icon: 'json' },
      { id: 'file-tokens', name: 'tokens.yaml', type: 'file', icon: 'file' },
    ],
  },
];

const tab = (id: string, resourceId: string, title: string, crumbs: string[], icon: string): EditorTab => ({
  id,
  resourceId,
  title,
  description: crumbs.slice(0, -1).join('/'),
  breadcrumbs: crumbs,
  icon: icon as EditorTab['icon'],
  preview: false,
  pinned: false,
  dirty: false,
  slotKind: 'container-slot',
});

const TAB_AUTH = tab('tab-auth-service', 'file-auth-service', 'auth_service.sv', ['src', 'core', 'auth_service.sv'], 'file-code');
const TAB_FSM = tab('tab-state-machine', 'file-state-machine', 'state_machine.sv', ['src', 'core', 'state_machine.sv'], 'file-code');
const TAB_ARCH = tab('tab-architecture', 'file-architecture', 'architecture.json', ['config', 'architecture.json'], 'json');

const gridFor = (view: IdeView): EditorGridNode =>
  view === 'groups'
    ? {
        type: 'branch',
        id: 'grid-root',
        direction: 'horizontal',
        ratio: 0.5,
        first: { type: 'leaf', id: 'group-1', tabs: [TAB_AUTH, TAB_ARCH], activeTabId: TAB_AUTH.id },
        second: { type: 'leaf', id: 'group-2', tabs: [TAB_FSM], activeTabId: TAB_FSM.id },
      }
    : { type: 'leaf', id: 'group-1', tabs: [TAB_AUTH, TAB_FSM, TAB_ARCH], activeTabId: TAB_AUTH.id };

const STATUS_TEXT: Record<string, string> = {
  'st-problems': '0  0',
  'st-cursor': 'Ln 12, Col 24',
  'st-indent': 'Spaces: 2',
  'st-lang': 'SystemVerilog',
};

const STATUS: StatusBarEntry[] = [
  ...INITIAL_STATUS_ENTRIES.map((e) =>
    STATUS_TEXT[e.id] === undefined
      ? e
      : { ...e, text: STATUS_TEXT[e.id], tooltip: e.id === 'st-problems' ? 'No Problems' : e.tooltip }
  ),
  {
    id: 'st-prettier',
    name: 'Prettier',
    alignment: 'right',
    priority: 62,
    text: 'Prettier',
    icon: 'check',
    tooltip: 'Prettier: formatter for this file',
    visible: true,
    action: 'quick-commands',
  } as StatusBarEntry,
];

/* ---------------------------------------------------------------- source files */

const FILES: Record<string, string> = {
  'file-auth-service': `module auth_service (
  input  logic      clk,
  input  logic      rst_n,
  input  auth_req_t req,
  output auth_res_t res
);

  // State machine logic

  typedef enum logic [2:0] { IDLE, AUTHENTICATING, SUCCESS, FAILURE } state_t;

  state_t current_state, next_state;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) current_state <= IDLE;
    else current_state <= next_state;
  end

endmodule`,
  'file-state-machine': `module state_machine (
  input  logic clk,
  input  logic rst_n,
  input  logic start,
  output logic done
);

  typedef enum logic [1:0] { WAIT, RUN, FINISH } phase_t;

  phase_t phase;

  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) phase <= WAIT;
    else if (start) phase <= RUN;
  end

  assign done = (phase == FINISH);

endmodule`,
  'file-architecture': `{
  "name": "auth_service",
  "cluster": "us-east-1",
  "replicas": 3,
  "version": "2.14.0"
}`,
};

const KEYWORDS = new Set(['module', 'endmodule', 'input', 'output', 'logic', 'typedef', 'enum', 'assign']);
const CONTROL = new Set(['always_ff', 'posedge', 'negedge', 'begin', 'end', 'if', 'else', 'or']);

/** One theme role per token kind, each at least 4.5:1 on the editor in Dark 2026 and Light 2026. */
const ROLE: Record<string, string> = {
  keyword: 'var(--gui3-wb-charts-blue)',
  control: 'var(--gui3-wb-charts-purple)',
  type: 'var(--gui3-wb-charts-yellow)',
  number: 'var(--gui3-wb-charts-red)',
  string: 'var(--gui3-wb-charts-red)',
  comment: 'var(--gui3-wb-terminal-ansiGreen)',
};

function highlight(line: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\/\/.*$)|("[^"]*")|(\b\d[\w.']*\b)|(\b[A-Za-z_]\w*\b)/g;
  let last = 0;
  for (const m of line.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > last) out.push(line.slice(last, at));
    const text = m[0];
    const kind = m[1]
      ? 'comment'
      : m[2]
        ? 'string'
        : m[3]
          ? 'number'
          : KEYWORDS.has(text)
            ? 'keyword'
            : CONTROL.has(text)
              ? 'control'
              : /_t$/.test(text)
                ? 'type'
                : null;
    out.push(kind ? <span key={at} style={{ color: ROLE[kind] }}>{text}</span> : text);
    last = at + text.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/** A read-only code view: line numbers, the current line and token colors, all from theme roles. */
function CodeView(props: { resourceId: string; title: string; cursorLine: number }) {
  const source = FILES[props.resourceId] ?? `// ${props.title}\n`;
  const lines = source.split('\n');
  return (
    <div
      className="ip-tokens h-full min-h-full overflow-auto"
      role="region"
      aria-label={`${props.title} (read-only)`}
      tabIndex={0}
      style={{
        fontFamily: 'var(--ip-type-font-mono)',
        fontSize: 'var(--ip-type-font-size)',
        lineHeight: 'var(--ip-layout-pane-header-height)',
        background: 'var(--gui3-wb-editor-background)',
        color: 'var(--gui3-wb-editor-foreground)',
        paddingTop: 'var(--ip-layout-space-2)',
      }}
    >
      {lines.map((text, i) => {
        const current = i + 1 === props.cursorLine;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              whiteSpace: 'pre',
              background: current ? 'var(--gui3-wb-editor-lineHighlightBackground)' : undefined,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                flex: '0 0 auto',
                width: 'var(--ip-layout-label-column-width)',
                maxWidth: 'calc(var(--ip-layout-space-8) * 2)',
                paddingRight: 'var(--ip-layout-space-6)',
                textAlign: 'right',
                userSelect: 'none',
                color: current ? 'var(--gui3-wb-editorLineNumber-activeForeground)' : 'var(--gui3-wb-editorLineNumber-foreground)',
              }}
            >
              {i + 1}
            </span>
            <code style={{ fontFamily: 'inherit' }}>{highlight(text)}</code>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- panel views */

const mono: React.CSSProperties = {
  fontFamily: 'var(--ip-type-font-mono)',
  fontSize: 'var(--ip-type-font-size)',
  lineHeight: 'var(--ip-type-line-height)',
  whiteSpace: 'pre',
  padding: 'var(--ip-layout-space-2) var(--ip-layout-space-6)',
  color: 'var(--gui3-wb-terminal-foreground, var(--gui3-wb-foreground))',
};

function TerminalView() {
  return (
    <div className="ip-tokens" role="log" aria-label="Terminal output" style={mono}>
      <div>bash-5.2$ ./scripts/validate_tokens.sh --target=auth_service</div>
      <div>
        <span style={{ color: 'var(--gui3-wb-charts-blue)' }}>[INFO]</span> Validating auth_service.sv...
      </div>
      <div>
        <span style={{ color: 'var(--gui3-wb-terminal-ansiGreen)' }}>[SUCCESS]</span> 0 warnings, 0 errors.
      </div>
      <div>bash-5.2$ </div>
    </div>
  );
}

function ProblemsView() {
  return (
    <div
      className="ip-tokens"
      style={{
        fontSize: 'var(--ip-type-font-size)',
        padding: 'var(--ip-layout-space-2) var(--ip-layout-space-6)',
        color: 'var(--gui3-wb-descriptionForeground)',
      }}
    >
      No problems have been detected in the workspace.
    </div>
  );
}

/* ---------------------------------------------------------------- inspector */

function Spark(props: { points: number[]; label: string }) {
  const max = Math.max(...props.points);
  const min = Math.min(...props.points);
  const span = max - min || 1;
  const d = props.points.map((p, i) => `${(i / (props.points.length - 1)) * 64},${14 - ((p - min) / span) * 12}`).join(' ');
  return (
    <svg width="64" height="16" viewBox="0 0 64 16" role="img" aria-label={props.label} style={{ flex: '0 0 auto' }}>
      <polyline points={d} fill="none" stroke="var(--gui3-wb-charts-blue)" strokeWidth="1" />
    </svg>
  );
}

function Metric(props: { label: string; value: string; unit: string; points: number[] }) {
  return (
    <div className="ip-field">
      <span className="ip-label">{props.label}</span>
      <span className="ip-row" style={{ justifyContent: 'space-between', gap: 'var(--ip-layout-space-4)', minWidth: 0 }}>
        <span className="ip-fact">
          {props.value}
          <span className="ip-unit">{props.unit}</span>
        </span>
        <Spark points={props.points} label={`${props.label}, last hour`} />
      </span>
    </div>
  );
}

function Fact(props: { label: string; value: string }) {
  return (
    <div className="ip-field">
      <span className="ip-label">{props.label}</span>
      <span className="ip-fact">{props.value}</span>
    </div>
  );
}

function Inspector() {
  return (
    <div className="ip-side ip-tokens" data-gui3-density="dense">
      <div className="ip-side-body" style={{ padding: 0, gap: 0 }}>
        <Section title="auth_service">
          <Fact label="Cluster" value="us-east-1" />
          <Fact label="Replicas" value="3" />
          <Fact label="Version" value="2.14.0" />
        </Section>
        <Section title="Health">
          <Metric label="Latency" value="14" unit="ms" points={[16, 15, 15, 14, 15, 13, 14, 14]} />
          <Metric label="Throughput" value="1.2k" unit="req/s" points={[0.9, 1.0, 1.1, 1.0, 1.2, 1.1, 1.2, 1.2]} />
          <Metric label="Error rate" value="0.02" unit="%" points={[0.03, 0.02, 0.02, 0.03, 0.02, 0.02, 0.02, 0.02]} />
        </Section>
        <Section title="Config">
          <div className="ip-code" role="region" aria-label="architecture.json" tabIndex={0}>
            {FILES['file-architecture']}
          </div>
        </Section>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- the props */

export function ideWorkbenchProps(view: IdeView, themeId: string, labels: boolean | null): WorkbenchAtlasExtensionProps {
  const quickEntries: QuickPickEntry[] = IDE_VIEWS.map((v) => ({
    id: `ide-view-${v.view}`,
    label: `Show IDE Layout: ${v.label}`,
    description: ideHref(v.view, themeId),
    groupLabel: 'IDE Layout',
    icon: 'layout' as QuickPickEntry['icon'],
    action: `open-atlas:${ideHref(v.view, themeId)}`,
  }));
  return {
    workspaceTitle: 'auth-gateway',
    initialTreeData: TREE,
    initialEditorGrid: gridFor(view),
    initialStatusEntries: STATUS,
    initialActivityBarLabels: labels ?? true,
    initialLayout: {
      sidebarVisible: view !== 'collapsed',
      auxBarVisible: true,
      panelVisible: true,
      panelSize: 160,
      // The GUI3 widths (N03 layout.sidebar-width and layout.inspector-width), not the 1.150 defaults of 260 and 300.
      sidebarWidth: 320,
      auxBarWidth: 280,
    },
    initialPanelContainerId: 'panel-terminal',
    initialPaneMoves: view === 'panel-split' ? [{ paneId: 'vp-panel-problems', containerId: 'panel-terminal' }] : undefined,
    customPaneSlots: {
      'vp-panel-terminal': <TerminalView />,
      'vp-panel-problems': <ProblemsView />,
    },
    auxTitle: 'Inspector',
    customAuxSlot: <Inspector />,
    renderEditorSlot: (t) => (
      <CodeView resourceId={t.resourceId} title={t.title} cursorLine={t.resourceId === 'file-auth-service' ? 12 : 0} />
    ),
    extraQuickPickEntries: quickEntries,
    customSidebarContainers:
      view === 'nested' ? nestedSidebarContainers(TREE, [TAB_AUTH, TAB_FSM, TAB_ARCH], themeId.startsWith('light')) : undefined,
  };
}
