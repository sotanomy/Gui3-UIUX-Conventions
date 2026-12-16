import React from 'react';
import { copyTextSafe, Icon } from './CoreIcon';
import type { ThemeId, UiStyleMode } from './types';

export interface Gui3AtlasRouteDescriptor {
  readonly id: string;
  readonly shortLabel: string;
  readonly code: string;
  readonly title: string;
  readonly pagesRoute: string;
  readonly subSlug: string;
  readonly flatFile: string;
  readonly icon: string;
  readonly badge: string;
  readonly liveUrl: string;
}

const LIVE_PAGES_BASE = 'https://duongtu-codex.github.io/Gui3-UIUX-Conventions';

export const GUI3_V0130_ATLAS_ROUTES: readonly Gui3AtlasRouteDescriptor[] = [
  {
    id: 'atlas-00',
    shortLabel: "00 Suite Directory",
    code: 'Atlas-00',
    title: "Atlas-Gui3-Suite-Directory \u2014 21 Separated Standalone VS Code 1.150.0 Demos",
    pagesRoute: '/',
    subSlug: '',
    flatFile: 'index.html',
    icon: 'layers-active',
    badge: "21 Atlases",
    liveUrl: `${LIVE_PAGES_BASE}//`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-00-shell',
    shortLabel: "00b 1.150.0 Base",
    code: 'Atlas-00b',
    title: "Atlas-Gui3-Workbench-1150-Base \u2014 Pure VS Code 1.150.0 Reference Shell (Track 02)",
    pagesRoute: '/atlases/workbench-1150/',
    subSlug: 'workbench-1150',
    flatFile: 'Atlas-Gui3-Workbench-1150-Base.html',
    icon: 'window',
    badge: "1.150.0",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/workbench-1150/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-01',
    shortLabel: "01 Gui3-Icons",
    code: 'Atlas-01',
    title: "Atlas-Gui3-Icons \u2014 @gui3/icons@6.6.0 (1,300 Glyphs \u00b7 75 Collections \u00b7 16\u00d716 UPM Loupe)",
    pagesRoute: '/atlases/icons/',
    subSlug: 'icons',
    flatFile: 'Atlas-Gui3-Icons.html',
    icon: 'symbol-color',
    badge: "1,300",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/icons/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-14',
    shortLabel: "02 Product-Icons",
    code: 'Atlas-02',
    title: "Atlas-Gui3-Product-Icons \u2014 @gui3/product-icons@6.6.0 Chrome Slot Remapper",
    pagesRoute: '/atlases/product-icons/',
    subSlug: 'product-icons',
    flatFile: 'Atlas-Gui3-Product-Icons.html',
    icon: 'paintcan',
    badge: "Chrome",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/product-icons/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-02',
    shortLabel: "03 Gui3-Table",
    code: 'Atlas-03',
    title: "Atlas-Gui3-Table \u2014 @gui3/table (N10 \u00b7 1,024-Row CSR Grid & [31:0] Bitfields)",
    pagesRoute: '/atlases/table/',
    subSlug: 'table',
    flatFile: 'Atlas-Gui3-Table.html',
    icon: 'table',
    badge: "1,024 CSR",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/table/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-03',
    shortLabel: "04 UI-Containers",
    code: 'Atlas-04',
    title: "Atlas-Gui3-UI-Containers \u2014 @gui3/containers (727 Adopted UIC-* & 29/29 N07 Shells)",
    pagesRoute: '/atlases/ui-containers/',
    subSlug: 'ui-containers',
    flatFile: 'Atlas-Gui3-UI-Containers.html',
    icon: 'layout',
    badge: "727 UIC",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/ui-containers/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-04',
    shortLabel: "05 Primitives",
    code: 'Atlas-05',
    title: "Atlas-Gui3-Primitives \u2014 @gui3/primitives (N06 \u00b7 18 Families & 37 Exports)",
    pagesRoute: '/atlases/primitives/',
    subSlug: 'primitives',
    flatFile: 'Atlas-Gui3-Primitives.html',
    icon: 'symbol-class',
    badge: "18/37",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/primitives/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-05',
    shortLabel: "06 Gui3-Charts",
    code: 'Atlas-06',
    title: "Atlas-Gui3-Charts \u2014 @gui3/charts & 50,000-Point LTTB Telemetry Studio",
    pagesRoute: '/atlases/charts/',
    subSlug: 'charts',
    flatFile: 'Atlas-Gui3-Charts.html',
    icon: 'graph-line',
    badge: "50k LTTB",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/charts/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-06',
    shortLabel: "07 Gui3-Tree",
    code: 'Atlas-07',
    title: "Atlas-Gui3-Tree \u2014 @gui3/tree (N08 \u00b7 10,000-Node Virtualized 3nm SoC Hierarchy)",
    pagesRoute: '/atlases/tree/',
    subSlug: 'tree',
    flatFile: 'Atlas-Gui3-Tree.html',
    icon: 'list-tree',
    badge: "10k Tree",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/tree/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-07',
    shortLabel: "08 Gui3-Forms",
    code: 'Atlas-08',
    title: "Atlas-Gui3-Forms \u2014 @gui3/forms (N09 \u00b7 PLL VCO, PAM6 FIR, HexAddress & ArrayField)",
    pagesRoute: '/atlases/forms/',
    subSlug: 'forms',
    flatFile: 'Atlas-Gui3-Forms.html',
    icon: 'note',
    badge: "14 exp",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/forms/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-08',
    shortLabel: "09 Gui3-Patterns",
    code: 'Atlas-09',
    title: "Atlas-Gui3-Patterns \u2014 @gui3/patterns (N12 \u00b7 8 Engineering Workflow Shells)",
    pagesRoute: '/atlases/patterns/',
    subSlug: 'patterns',
    flatFile: 'Atlas-Gui3-Patterns.html',
    icon: 'extensions',
    badge: "8 shells",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/patterns/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-09',
    shortLabel: "10 Gui3-Tokens",
    code: 'Atlas-10',
    title: "Atlas-Gui3-Tokens \u2014 @gui3/tokens (8 Official 1.150.0 Themes & 36 Size Tokens)",
    pagesRoute: '/atlases/tokens/',
    subSlug: 'tokens',
    flatFile: 'Atlas-Gui3-Tokens.html',
    icon: 'symbol-color',
    badge: "8 themes",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/tokens/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-10',
    shortLabel: "11 Gui3-UX-Core",
    code: 'Atlas-11',
    title: "Atlas-Gui3-UX-Core \u2014 @gui3/ux-core (583 Behaviors, 919 Mechanics & IME 229)",
    pagesRoute: '/atlases/ux-core/',
    subSlug: 'ux-core',
    flatFile: 'Atlas-Gui3-UX-Core.html',
    icon: 'keyboard',
    badge: "583+919",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/ux-core/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-11',
    shortLabel: "12 Gui3-Graph",
    code: 'Atlas-12',
    title: "Atlas-Gui3-Graph \u2014 @gui3/graph (23-Package Wave 0..5 DAG & SHA-256 Catalog)",
    pagesRoute: '/atlases/graph/',
    subSlug: 'graph',
    flatFile: 'Atlas-Gui3-Graph.html',
    icon: 'type-hierarchy-sub',
    badge: "23 pkgs",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/graph/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-12',
    shortLabel: "13 Host-Bridge",
    code: 'Atlas-13',
    title: "Atlas-Gui3-Host-Bridge \u2014 @gui3/host-bridge & @gui3/workbench Dual-Host IPC",
    pagesRoute: '/atlases/host-bridge/',
    subSlug: 'host-bridge',
    flatFile: 'Atlas-Gui3-Host-Bridge.html',
    icon: 'vm-connect',
    badge: "Web+Rust",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/host-bridge/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-15',
    shortLabel: "14 Reviewer",
    code: 'Atlas-14',
    title: "Atlas-Gui3-Workbench-Reviewer \u2014 @gui3/workbench-reviewer Geometry & 66 Guides",
    pagesRoute: '/atlases/reviewer/',
    subSlug: 'reviewer',
    flatFile: 'Atlas-Gui3-Workbench-Reviewer.html',
    icon: 'book',
    badge: "66 Docs",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/reviewer/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-16',
    shortLabel: "15 QA-and-Lint",
    code: 'Atlas-15',
    title: "Atlas-Gui3-QA-and-Lint \u2014 @gui3/qa & @gui3/lint Live AST Linter & Two-Engine Matrix",
    pagesRoute: '/atlases/qa-lint/',
    subSlug: 'qa-lint',
    flatFile: 'Atlas-Gui3-QA-and-Lint.html',
    icon: 'beaker',
    badge: "0 Axe",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/qa-lint/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-13',
    shortLabel: "16 Governance",
    code: 'Atlas-16',
    title: "Atlas-Gui3-Governance-and-Laws \u2014 @gui3/design-governance & 10 GUI3-LAWs",
    pagesRoute: '/atlases/governance-qa/',
    subSlug: 'governance-qa',
    flatFile: 'Atlas-Gui3-Governance-and-Laws.html',
    icon: 'shield',
    badge: "10 Laws",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/governance-qa/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-17',
    shortLabel: "17 RTL-Waveforms",
    code: 'Atlas-17',
    title: "Atlas-Gui3-RTL-Waveform-Studio \u2014 Multi-Lane AXI5/PAM6 Timing & STA Cursors",
    pagesRoute: '/atlases/rtl-waveforms/',
    subSlug: 'rtl-waveforms',
    flatFile: 'Atlas-Gui3-RTL-Waveform-Studio.html',
    icon: 'pulse',
    badge: "AXI5/STA",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/rtl-waveforms/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-18',
    shortLabel: "18 SERDES-Eye",
    code: 'Atlas-18',
    title: "Atlas-Gui3-SERDES-Eye-Analyzer \u2014 448G PAM6 / 224G PAM4 Eye & BER Bathtub",
    pagesRoute: '/atlases/serdes-eye/',
    subSlug: 'serdes-eye',
    flatFile: 'Atlas-Gui3-SERDES-Eye-Analyzer.html',
    icon: 'dashboard',
    badge: "448G PAM6",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/serdes-eye/`.replace('//', '/').replace('https:/', 'https://'),
  },
  {
    id: 'atlas-19',
    shortLabel: "19 Inside-Pages",
    code: 'Atlas-19',
    title: "Atlas-Gui3-Inside-Pages \u2014 Desktop Inside-Page Conventions",
    pagesRoute: '/atlases/inside-pages/',
    subSlug: 'inside-pages',
    flatFile: 'Atlas-Gui3-Inside-Pages.html',
    icon: 'layout',
    badge: "23 pages",
    liveUrl: `${LIVE_PAGES_BASE}/atlases/inside-pages/`.replace('//', '/').replace('https:/', 'https://'),
  }
];

const VALID_THEMES = new Set<ThemeId>([
  'dark-2026',
  'light-2026',
  'dark-modern',
  'light-modern',
  'dark-plus',
  'light-plus',
  'hc-dark',
  'hc-light',
]);

export interface BootParams {
  readonly themeId: ThemeId;
  readonly uiStyle: UiStyleMode;
  readonly quickOpen: boolean;
  readonly quickQuery: string;
  readonly tab: string | null;
}

export function readBootParams(defaultTheme: ThemeId = 'dark-2026'): BootParams {
  if (typeof window === 'undefined') {
    return {
      themeId: defaultTheme,
      uiStyle: '2026-floating',
      quickOpen: false,
      quickQuery: '',
      tab: null,
    };
  }
  try {
    const bootOverride = (window as unknown as { __GUI3_BOOT_SEARCH?: string }).__GUI3_BOOT_SEARCH;
    const sp = new URLSearchParams(bootOverride ?? window.location.search);
    const rawTheme = sp.get('theme') as ThemeId | null;
    const themeId = rawTheme && VALID_THEMES.has(rawTheme) ? rawTheme : defaultTheme;
    const rawStyle = sp.get('style');
    const uiStyle: UiStyleMode =
      rawStyle === 'compact' || rawStyle === 'compact-classic'
        ? 'compact-classic'
        : '2026-floating';
    const quickOpen = sp.get('quickopen') === '1' || sp.get('modal') === 'quickopen';
    const quickQuery = sp.get('q') ?? '';
    const tab = sp.get('tab');
    return { themeId, uiStyle, quickOpen, quickQuery, tab };
  } catch {
    return {
      themeId: defaultTheme,
      uiStyle: '2026-floating',
      quickOpen: false,
      quickQuery: '',
      tab: null,
    };
  }
}

export function syncSovereignRootTheme(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('gui3-workbench');
  if (el) {
    el.setAttribute('data-gui3-theme', themeId);
    el.setAttribute('data-gui3-version', '0.13.0');
    el.setAttribute('data-gui3-host-baseline', '1.150.0');
  }
}

export function resolveAtlasHref(
  targetId: string,
  themeId?: ThemeId,
  extra?: Record<string, string>,
  pathnameOverride?: string
): string {
  const target =
    GUI3_V0130_ATLAS_ROUTES.find((r) => r.id === targetId) ?? GUI3_V0130_ATLAS_ROUTES[0];
  const rawPath =
    pathnameOverride ?? (typeof window !== 'undefined' ? window.location.pathname : '/');

  let baseHref = `./${target.flatFile}`;

  const subAtlasMatch = rawPath.match(/\/atlases\/(?!index\.html$)([^/]+)\/?(?:index\.html)?$/);
  const atAtlasesDir = /\/atlases\/?(?:index\.html)?$/.test(rawPath) && !subAtlasMatch;
  const atFlatHtml = /\/Atlas-0\d-[^/]+\.html$/i.test(rawPath);

  if (atFlatHtml) {
    baseHref = `./${target.flatFile}`;
  } else if (subAtlasMatch) {
    if (target.id === 'atlas-00') {
      baseHref = '../../';
    } else if (target.id === 'legacy-workbench') {
      baseHref = '../../legacy-workbench/';
    } else {
      baseHref = `../${target.subSlug}/`;
    }
  } else if (atAtlasesDir) {
    if (target.id === 'atlas-00') {
      baseHref = '../';
    } else if (target.id === 'legacy-workbench') {
      baseHref = '../legacy-workbench/';
    } else {
      baseHref = `./${target.subSlug}/`;
    }
  } else {
    // Hosted at GitHub Pages Root `/` or `/Gui3-UIUX-Conventions/` or `/index.html`
    if (target.id === 'atlas-00') {
      baseHref = './';
    } else if (target.id === 'legacy-workbench') {
      baseHref = './legacy-workbench/';
    } else {
      baseHref = `./atlases/${target.subSlug}/`;
    }
  }

  const params = new URLSearchParams();
  if (themeId && themeId !== 'dark-2026') {
    params.set('theme', themeId);
  }
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      if (v) params.set(k, v);
    }
  }
  const qs = params.toString();
  return qs ? `${baseHref}?${qs}` : baseHref;
}

export function isSingleFileSandboxPreview(): boolean {
  if (typeof window === 'undefined') return false;
  const proto = window.location.protocol;
  if (proto === 'about:' || proto === 'blob:' || proto === 'data:') return true;
  const host = window.location.hostname;
  if (
    host.includes('googleusercontent.com') ||
    host.includes('scf.usercontent.goog') ||
    window.location.pathname.includes('/artifacts/file_generation/')
  ) {
    return true;
  }
  return false;
}

export function CrossAtlasBar(props: {
  readonly activeId?: string;
  readonly activeAtlasId?: string;
  readonly themeId?: ThemeId;
  readonly onNotify?: (msg: string) => void;
  readonly onOpenQuick?: () => void;
}) {
  const normActive = String(props.activeId ?? props.activeAtlasId ?? '').toLowerCase();
  return (
    <nav
      aria-label="GUI3 v0.15.0 Cross-Atlas Suite Switcher"
      data-gui3-suite-bar="v0.15.0"
      style={{
        height: 26,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '0 8px',
        overflowX: 'auto',
        flexShrink: 0,
        borderBottom: (props.themeId || '').includes('light') ? '1px solid #d0d7de' : '1px solid #30363d',
        background: (props.themeId || '').includes('light') ? '#f6f8fa' : '#141619',
        color: (props.themeId || '').includes('light') ? '#1f2328' : '#e6edf3',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
        fontSize: 11,
      }}
    >
      <span
        className="monaco-monospace"
        style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.04em',
          opacity: 0.88,
          paddingRight: 4,
          whiteSpace: 'nowrap',
        }}
      >
        v0.15.0 SUITE:
      </span>
      {GUI3_V0130_ATLAS_ROUTES.map((rt) => {
        const isCurrent =
          normActive === rt.id ||
          normActive.includes(rt.code.toLowerCase()) ||
          (rt.id === 'atlas-00' && normActive.includes('suite hub'));
        const href = resolveAtlasHref(rt.id, props.themeId ?? 'dark-2026');
        return (
          <a
            key={rt.id}
            href={href}
            data-atlas-link={rt.id}
            aria-current={isCurrent ? 'page' : undefined}
            title={`${rt.title} (${rt.pagesRoute})`}
            onClick={(e) => {
              if (isCurrent) {
                e.preventDefault();
                return;
              }
              if (isSingleFileSandboxPreview()) {
                e.preventDefault();
                copyTextSafe(rt.liveUrl);
                props.onNotify?.(
                  `Single-file preview: copied live Pages route ${rt.pagesRoute} (${rt.liveUrl})`
                );
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              height: 20,
              padding: '0 7px',
              borderRadius: 4,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              fontWeight: isCurrent ? 700 : 500,
              color: isCurrent
                ? ((props.themeId || '').includes('light') ? '#ffffff' : '#ffffff')
                : ((props.themeId || '').includes('light') ? '#1f2328' : '#e6edf3'),
              border: isCurrent
                ? '1px solid #005fb8'
                : ((props.themeId || '').includes('light') ? '1px solid #d0d7de' : '1px solid #30363d'),
              background: isCurrent
                ? '#005fb8'
                : ((props.themeId || '').includes('light') ? '#eaeef2' : '#21262d'),
            }}
          >
            <Icon name={rt.icon} size={12} tone={isCurrent ? 'accent' : 'inherit'} />
            <span>{rt.shortLabel}</span>
            <span
              className="monaco-monospace"
              style={{
                fontSize: 9.5,
                opacity: 0.88,
              }}
            >
              {rt.badge}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
