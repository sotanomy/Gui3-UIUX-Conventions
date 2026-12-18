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

// One catalog names, numbers and versions every atlas; the build, the Pages bundle and this
// navigation all read it, so an atlas is called the same thing everywhere.
import catalog from '../../../atlases/catalog.json';

export interface Gui3AtlasCatalogEntry {
  readonly id: string;
  readonly number: string;
  readonly name: string;
  readonly title: string;
  readonly slug: string;
  readonly dir: string;
  readonly file: string;
  readonly package: string;
  readonly version: string;
  readonly icon: string;
  readonly summary: string;
}

export const GUI3_SUITE_VERSION: string = catalog.suiteVersion;
export const GUI3_ATLAS_CATALOG: readonly Gui3AtlasCatalogEntry[] = catalog.atlases;

const LIVE_PAGES_BASE = 'https://sotanomy.github.io/Gui3-UIUX-Conventions';

export const GUI3_V0130_ATLAS_ROUTES: readonly Gui3AtlasRouteDescriptor[] = GUI3_ATLAS_CATALOG.map((a) => {
  const pagesRoute = a.slug ? `/atlases/${a.slug}/` : '/';
  return {
    id: a.id,
    shortLabel: `${a.number} ${a.name}`,
    code: `Atlas ${a.number}`,
    title: a.title,
    pagesRoute,
    subSlug: a.slug,
    flatFile: a.file,
    icon: a.icon,
    badge: `${a.package.replace('@gui3/', '')} ${a.version}`,
    liveUrl: `${LIVE_PAGES_BASE}${pagesRoute}`,
  };
});

/** The catalog entry for an atlas id, if there is one. */
export const atlasCatalogEntry = (id: string): Gui3AtlasCatalogEntry | undefined =>
  GUI3_ATLAS_CATALOG.find((a) => a.id === id);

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
  /** `?labels=1` shows Activity Bar labels and `?labels=0` hides them; `null` keeps the atlas default. */
  readonly activityLabels: boolean | null;
  /** `?activitybar=0` hides the Activity Bar for pure File Explorer mode; `?activitybar=1` shows it. */
  readonly activityBarVisible: boolean | null;
}

export function readBootParams(defaultTheme: ThemeId = 'dark-2026'): BootParams {
  if (typeof window === 'undefined') {
    return {
      themeId: defaultTheme,
      uiStyle: '2026-floating',
      quickOpen: false,
      quickQuery: '',
      tab: null,
      activityLabels: null,
      activityBarVisible: null,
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
    const rawLabels = sp.get('labels');
    const activityLabels = rawLabels === '1' ? true : rawLabels === '0' ? false : null;
    const rawAb = sp.get('activitybar');
    const activityBarVisible = rawAb === '1' ? true : rawAb === '0' ? false : null;
    return { themeId, uiStyle, quickOpen, quickQuery, tab, activityLabels, activityBarVisible };
  } catch {
    return {
      themeId: defaultTheme,
      uiStyle: '2026-floating',
      quickOpen: false,
      quickQuery: '',
      tab: null,
      activityLabels: null,
      activityBarVisible: null,
    };
  }
}

export function syncSovereignRootTheme(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('gui3-workbench');
  if (el) {
    el.setAttribute('data-gui3-theme', themeId);
    el.setAttribute('data-gui3-version', GUI3_SUITE_VERSION);
    el.setAttribute('data-gui3-host-baseline', '1.152.0');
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
