import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ICONS_1300,
  ICON_CONTAINERS_75,
  matchesGlyphQuery,
  type GlyphRecord,
  type IconContainerRecord,
} from '../data/icons1300Data';
import { GUI3_ICON_FIXTURES_10, type Gui3FixtureDefinition } from '../data/iconTemplates10Data';
import { VSCODE_THEMES } from '../tokens/sovereignThemeTokens';
import type { AtlasEditorTabId, ThemeId } from '../types';
import { Icon } from './Gui3Icon';

export type QuickOpenEntry =
  | { kind: 'glyph'; key: string; glyph: GlyphRecord }
  | { kind: 'collection'; key: string; container: IconContainerRecord }
  | { kind: 'fixture'; key: string; fixture: Gui3FixtureDefinition }
  | { kind: 'command'; key: string; title: string; detail: string; icon: string; run: () => void };

interface QuickOpenPaletteProps {
  open: boolean;
  query: string;
  onQueryChange: (q: string) => void;
  onClose: () => void;
  onSelectGlyph: (g: GlyphRecord) => void;
  onSelectCollection: (id: string) => void;
  onSelectFixture: (slug: string) => void;
  onSwitchTab: (tab: AtlasEditorTabId) => void;
  onChangeTheme: (id: ThemeId) => void;
  onToggleBottomPanel: () => void;
  onToggleUiStyle: () => void;
}

export function QuickOpenPalette({
  open,
  query,
  onQueryChange,
  onClose,
  onSelectGlyph,
  onSelectCollection,
  onSelectFixture,
  onSwitchTab,
  onChangeTheme,
  onToggleBottomPanel,
  onToggleUiStyle,
}: QuickOpenPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lastCompositionEnd = useRef<number>(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [open]);

  const commands = useMemo<QuickOpenEntry[]>(
    () => [
      {
        kind: 'command',
        key: 'cmd:tab-catalog',
        title: 'View: Open 1,300 Icon Catalog Grid',
        detail: '@gui3/icons@6.5.2 Master Specimen',
        icon: 'files',
        run: () => onSwitchTab('catalog'),
      },
      {
        kind: 'command',
        key: 'cmd:tab-scales',
        title: 'View: Open Multi-Scale Optical Matrix (12px–36px)',
        detail: '1200-UPM wireframe pixel-alignment table',
        icon: 'symbol-ruler',
        run: () => onSwitchTab('scales'),
      },
      {
        kind: 'command',
        key: 'cmd:tab-fixtures',
        title: 'View: Open 10 GUI3 & Silicon Fixtures Lab (40 States)',
        detail: 'CSR RegDB, oDSP PAM6, OSFP 1.6T, MIT Vault, Compact 40px',
        icon: 'inspect',
        run: () => onSwitchTab('fixtures'),
      },
      {
        kind: 'command',
        key: 'cmd:tab-product-icons',
        title: 'View: Open @gui3/product-icons VS Code 1.150.0 Chrome Mapper',
        detail: 'Live Activity Bar, Twistie, Tab & Status Bar slot remapper',
        icon: 'paintcan',
        run: () => onSwitchTab('product-icons'),
      },
      {
        kind: 'command',
        key: 'cmd:tab-exporter',
        title: 'View: Open Subset Bag, TS/Rust u32 Exporter & Multi-Atlas Suite',
        detail: 'Export <Gui3Icon />, ICON_ID, Rust Dioxus & inspect 6 modular Atlases',
        icon: 'icon-subset-bag',
        run: () => onSwitchTab('exporter'),
      },
      {
        kind: 'command',
        key: 'cmd:toggle-panel',
        title: 'View: Toggle Bottom Slot & Tone Tester Panel (Ctrl+J)',
        detail: '12/14/16/24px slots × 6 tones live tester',
        icon: 'layout-panel',
        run: onToggleBottomPanel,
      },
      {
        kind: 'command',
        key: 'cmd:toggle-floating',
        title: 'Layout: Toggle 2026 Floating Cards (8px) vs Compact Classic (0px)',
        detail: 'VS Code 1.150.0 workbench.uiStyle',
        icon: 'layout',
        run: onToggleUiStyle,
      },
      ...(Object.keys(VSCODE_THEMES) as ThemeId[]).map((tid) => ({
        kind: 'command' as const,
        key: `cmd:theme-${tid}`,
        title: `Preferences: Color Theme — ${VSCODE_THEMES[tid].label}`,
        detail: `Switch 1.150.0 workbench theme (${tid})`,
        icon: 'symbol-color',
        run: () => onChangeTheme(tid),
      })),
    ],
    [onSwitchTab, onToggleBottomPanel, onToggleUiStyle, onChangeTheme]
  );

  const entries = useMemo<QuickOpenEntry[]>(() => {
    const raw = query.trim();
    if (raw.startsWith('>')) {
      const sub = raw.slice(1).trim().toLowerCase();
      return commands.filter(
        (c) =>
          c.kind === 'command' &&
          (!sub || c.title.toLowerCase().includes(sub) || c.detail.toLowerCase().includes(sub))
      );
    }
    if (raw.startsWith('@')) {
      const sub = raw.slice(1).trim().toLowerCase();
      return ICON_CONTAINERS_75.filter(
        (c) =>
          !sub ||
          c.title.toLowerCase().includes(sub) ||
          c.shortName.toLowerCase().includes(sub) ||
          c.groupTitle.toLowerCase().includes(sub)
      ).map((container) => ({ kind: 'collection', key: `col:${container.id}`, container }));
    }
    if (raw.startsWith('#')) {
      const sub = raw.slice(1).trim().toLowerCase();
      return GUI3_ICON_FIXTURES_10.filter(
        (f) =>
          !sub ||
          f.metadata.title.toLowerCase().includes(sub) ||
          f.metadata.slug.toLowerCase().includes(sub) ||
          f.metadata.summary.toLowerCase().includes(sub)
      ).map((fixture) => ({ kind: 'fixture', key: `fix:${fixture.metadata.slug}`, fixture }));
    }

    // Unified search across 1,300 Icons + matching Collections + matching Fixtures!
    if (!raw) {
      const topChip = ICONS_1300.filter((g) => g.isChip64).slice(0, 10);
      const topCore = ICONS_1300.slice(0, 22);
      return [...topChip, ...topCore].map((glyph) => ({
        kind: 'glyph',
        key: `g:${glyph.id}`,
        glyph,
      }));
    }

    const low = raw.toLowerCase();
    const matchedCols: QuickOpenEntry[] = ICON_CONTAINERS_75.filter(
      (c) => c.shortName.toLowerCase().includes(low) || c.slug.toLowerCase().includes(low)
    )
      .slice(0, 4)
      .map((container) => ({ kind: 'collection', key: `col:${container.id}`, container }));

    const matchedFixes: QuickOpenEntry[] = GUI3_ICON_FIXTURES_10.filter(
      (f) => f.metadata.title.toLowerCase().includes(low) || f.metadata.slug.toLowerCase().includes(low)
    )
      .slice(0, 3)
      .map((fixture) => ({ kind: 'fixture', key: `fix:${fixture.metadata.slug}`, fixture }));

    const matchedGlyphs: QuickOpenEntry[] = ICONS_1300.filter((g) => matchesGlyphQuery(g, raw))
      .slice(0, 48)
      .map((glyph) => ({ kind: 'glyph', key: `g:${glyph.id}`, glyph }));

    return [...matchedGlyphs, ...matchedCols, ...matchedFixes];
  }, [query, commands]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  if (!open) return null;

  const commitEntry = (entry: QuickOpenEntry | undefined) => {
    if (!entry) return;
    if (entry.kind === 'glyph') onSelectGlyph(entry.glyph);
    else if (entry.kind === 'collection') onSelectCollection(entry.container.id);
    else if (entry.kind === 'fixture') onSelectFixture(entry.fixture.metadata.slug);
    else if (entry.kind === 'command') entry.run();
    onClose();
  };

  return (
    <div
      className="wb-quickopen-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="GUI3 Quick Open Palette (Ctrl+K)"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="wb-quickopen-modal">
        {/* Search Input Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 10px',
            borderBottom: '1px solid rgba(128,128,128,0.25)',
          }}
        >
          <Icon name="search" size={16} tone="accent" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onCompositionEnd={(e) => {
              lastCompositionEnd.current = e.timeStamp;
            }}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              const isIme =
                e.nativeEvent.isComposing ||
                e.keyCode === 229 ||
                e.timeStamp - lastCompositionEnd.current < 40;
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(Math.max(0, entries.length - 1), i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && !isIme) {
                e.preventDefault();
                commitEntry(entries[activeIndex]);
              }
            }}
            placeholder="Search 1,300 icons (e.g. register-database, 0xF6D0, pam6), @collections (75), #fixtures (10), >commands…"
            style={{
              flex: 1,
              height: 28,
              padding: '0 8px',
              borderRadius: 4,
              border: '1px solid var(--gui3-wb-focusBorder, #005fb8)',
              background: 'var(--gui3-wb-input-background)',
              color: 'var(--gui3-wb-input-foreground)',
              fontSize: 13,
              outline: 'none',
            }}
          />
          <button type="button" className="gui3-icon-btn" onClick={onClose} aria-label="Close Quick Open">
            <Icon name="close" />
          </button>
        </div>

        {/* Mode & Chord Quick-Action Pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 6,
            padding: '6px 10px',
            borderBottom: '1px solid rgba(128,128,128,0.18)',
            fontSize: 11,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {[
              { label: 'Icons (1,300)', q: '' },
              { label: 'Chip-64 MIT', q: '0xF6' },
              { label: '@ Collections (75)', q: '@' },
              { label: '# Fixtures (10)', q: '#' },
              { label: '> Commands & Themes', q: '>' },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  onQueryChange(p.q);
                  inputRef.current?.focus();
                }}
                style={{
                  padding: '2px 7px',
                  borderRadius: 999,
                  border: '1px solid rgba(128,128,128,0.28)',
                  background: query === p.q ? 'rgba(0,120,212,0.22)' : 'transparent',
                  color: 'inherit',
                  cursor: 'pointer',
                  fontSize: 11,
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span style={{ opacity: 0.88 }}>{entries.length} matches · ↑↓ Enter · Esc</span>
        </div>

        {/* Results Listbox */}
        <div
          ref={listRef}
          role="listbox"
          aria-label="Quick Open Matches"
          style={{ flex: 1, overflowY: 'auto', padding: 4 }}
        >
          {entries.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', opacity: 0.88, fontSize: 12.5 }}>
              No icons, collections, or fixtures match “{query}”.
            </div>
          ) : (
            entries.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="option"
                  aria-selected={active}
                  data-active={active ? 'true' : 'false'}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => commitEntry(item)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '6px 10px',
                    borderRadius: 5,
                    border: 0,
                    textAlign: 'left',
                    cursor: 'pointer',
                    background: active
                      ? 'var(--gui3-wb-quickInputList-focusBackground, var(--gui3-wb-list-activeSelectionBackground))'
                      : 'transparent',
                    color: active
                      ? 'var(--gui3-wb-quickInputList-focusForeground, var(--gui3-wb-list-activeSelectionForeground))'
                      : 'inherit',
                  }}
                >
                  {item.kind === 'glyph' && (
                    <>
                      <Icon name={item.glyph.n} size={16} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <strong className="monaco-monospace" style={{ fontSize: 12.5 }}>
                            {item.glyph.n}
                          </strong>
                          <span style={{ fontSize: 11.5, opacity: 0.78, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.glyph.d}
                          </span>
                        </div>
                        <div style={{ fontSize: 10.5, opacity: 0.88 }}>
                          {item.glyph.f} · {item.glyph.g} · ICON_ID.{item.glyph.ci}
                        </div>
                      </div>
                      <code style={{ fontSize: 11, opacity: 0.78 }}>{item.glyph.h}</code>
                    </>
                  )}
                  {item.kind === 'collection' && (
                    <>
                      <Icon name={item.container.icon} size={16} tone="accent" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                          @{item.container.shortName}
                        </div>
                        <div style={{ fontSize: 11, opacity: 0.88, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.container.groupTitle} · {item.container.title}
                        </div>
                      </div>
                      <span className="monaco-monospace" style={{ fontSize: 11, opacity: 0.8 }}>
                        {item.container.glyphIds.length} icons
                      </span>
                    </>
                  )}
                  {item.kind === 'fixture' && (
                    <>
                      <Icon name={item.fixture.metadata.icon} size={16} tone="success" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                          #{item.fixture.metadata.slug} — {item.fixture.metadata.title}
                        </div>
                        <div style={{ fontSize: 11, opacity: 0.88, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.fixture.metadata.summary}
                        </div>
                      </div>
                      <span className="monaco-monospace" style={{ fontSize: 11, opacity: 0.8 }}>
                        {item.fixture.states.length} states
                      </span>
                    </>
                  )}
                  {item.kind === 'command' && (
                    <>
                      <Icon name={item.icon} size={16} tone="accent" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 12.5 }}>{item.title}</div>
                        <div style={{ fontSize: 11, opacity: 0.88 }}>{item.detail}</div>
                      </div>
                      <span className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.7 }}>
                        Command
                      </span>
                    </>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
