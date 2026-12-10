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
    shortLabel: '00 Suite Hub',
    code: 'Atlas-00',
    title: 'GUI3 v0.13.0 Suite Hub (Primary /)',
    pagesRoute: '/',
    subSlug: '',
    flatFile: 'index.html',
    icon: 'layers-active',
    badge: '23 pkgs',
    liveUrl: `${LIVE_PAGES_BASE}/`,
  },
  {
    id: 'atlas-01',
    shortLabel: '01 Icons',
    code: 'Atlas-01',
    title: 'Icons & Product-Icons Atlas v0.13.0',
    pagesRoute: '/atlases/icons/',
    subSlug: 'icons',
    flatFile: 'Atlas-01-Icons-and-Product-Icons.html',
    icon: 'register-database',
    badge: '1,300',
    liveUrl: `${LIVE_PAGES_BASE}/atlases/icons/`,
  },
  {
    id: 'atlas-02',
    shortLabel: '02 CSR Table',
    code: 'Atlas-02',
    title: '@gui3/table & 1,024-Row CSR RegMap v0.13.0',
    pagesRoute: '/atlases/table/',
    subSlug: 'table',
    flatFile: 'Atlas-02-Table-and-CSR-RegMap.html',
    icon: 'address-map-table',
    badge: '1,024',
    liveUrl: `${LIVE_PAGES_BASE}/atlases/table/`,
  },
  {
    id: 'atlas-03',
    shortLabel: '03 727 Containers',
    code: 'Atlas-03',
    title: '727 Adopted UI-Containers & 29 N07 Shells v0.13.0',
    pagesRoute: '/atlases/ui-containers/',
    subSlug: 'ui-containers',
    flatFile: 'Atlas-03-UI-Containers-727-and-Workbench.html',
    icon: 'layout',
    badge: '727 UIC',
    liveUrl: `${LIVE_PAGES_BASE}/atlases/ui-containers/`,
  },
  {
    id: 'atlas-04',
    shortLabel: '04 Primitives/Forms',
    code: 'Atlas-04',
    title: '@gui3/primitives (37), @gui3/forms & UX-Core v0.13.0',
    pagesRoute: '/atlases/primitives-forms/',
    subSlug: 'primitives-forms',
    flatFile: 'Atlas-04-Primitives-and-Forms.html',
    icon: 'segmented-control',
    badge: '37+14',
    liveUrl: `${LIVE_PAGES_BASE}/atlases/primitives-forms/`,
  },
  {
    id: 'atlas-05',
    shortLabel: '05 50k Charts',
    code: 'Atlas-05',
    title: '@gui3/charts (6) & 50k LTTB Telemetry v0.13.0',
    pagesRoute: '/atlases/charts/',
    subSlug: 'charts',
    flatFile: 'Atlas-05-Charts-and-Telemetry.html',
    icon: 'shmoo-plot-vdd-freq',
    badge: '50k',
    liveUrl: `${LIVE_PAGES_BASE}/atlases/charts/`,
  },
  {
    id: 'atlas-06',
    shortLabel: '06 10k Tree & DAG',
    code: 'Atlas-06',
    title: '10k Tree, N12 Patterns, 23-Pkg DAG & Governance v0.13.0',
    pagesRoute: '/atlases/tree-patterns-graph/',
    subSlug: 'tree-patterns-graph',
    flatFile: 'Atlas-06-Tree-Patterns-Graph-and-Governance.html',
    icon: 'noc-mesh-router',
    badge: '10k+23',
    liveUrl: `${LIVE_PAGES_BASE}/atlases/tree-patterns-graph/`,
  },
  {
    id: 'legacy-workbench',
    shortLabel: 'Legacy 66 Docs',
    code: 'Legacy',
    title: 'Legacy Reviewer Guides & 66 Conformance Receipts',
    pagesRoute: '/legacy-workbench/',
    subSlug: 'legacy-workbench',
    flatFile: 'legacy-workbench/index.html',
    icon: 'book',
    badge: '66',
    liveUrl: `${LIVE_PAGES_BASE}/legacy-workbench/`,
  },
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
  readonly activeId: string;
  readonly themeId: ThemeId;
  readonly onNotify?: (msg: string) => void;
}) {
  const normActive = props.activeId.toLowerCase();
  return (
    <nav
      aria-label="GUI3 v0.13.0 Cross-Atlas Suite Switcher"
      data-gui3-suite-bar="v0.13.0"
      style={{
        height: 26,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '0 8px',
        overflowX: 'auto',
        flexShrink: 0,
        borderBottom: '1px solid rgba(128,128,128,0.18)',
        background:
          'color-mix(in srgb, var(--gui3-wb-titleBar-activeBackground, #181818) 84%, var(--gui3-wb-editor-background, #1f1f1f))',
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
        v0.13.0 SUITE:
      </span>
      {GUI3_V0130_ATLAS_ROUTES.map((rt) => {
        const isCurrent =
          normActive === rt.id ||
          normActive.includes(rt.code.toLowerCase()) ||
          (rt.id === 'atlas-00' && normActive.includes('suite hub'));
        const href = resolveAtlasHref(rt.id, props.themeId);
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
              color: 'inherit',
              border: isCurrent
                ? '1px solid var(--gui3-wb-focusBorder, #005fb8)'
                : '1px solid rgba(128,128,128,0.2)',
              background: isCurrent ? 'rgba(0,120,212,0.18)' : 'rgba(128,128,128,0.08)',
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
