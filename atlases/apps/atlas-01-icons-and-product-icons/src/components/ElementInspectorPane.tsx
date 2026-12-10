import React, { useState } from 'react';
import type { GlyphRecord } from '../data/icons1300Data';
import { VSCODE_THEMES } from '../tokens/sovereignThemeTokens';
import type { InspectorSubTab, PlatformOS, ThemeId, UiStyleMode } from '../types';
import { Gui3Icon, Icon, type Gui3IconTone } from './Gui3Icon';

interface ElementInspectorPaneProps {
  width: number;
  glyph: GlyphRecord;
  pinned: boolean;
  onTogglePin: () => void;
  inSubsetBag: boolean;
  onToggleSubsetBag: (id: number) => void;
  themeId: ThemeId;
  onChangeTheme: (id: ThemeId) => void;
  uiStyle: UiStyleMode;
  onChangeUiStyle: (mode: UiStyleMode) => void;
  platform: PlatformOS;
  onChangePlatform: (os: PlatformOS) => void;
  onSelectAliasSlug: (slug: string) => void;
}

function copyClipboardSafe(text: string): boolean {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    return true;
  } catch {
    return false;
  }
}

export function ElementInspectorPane({
  width,
  glyph,
  pinned,
  onTogglePin,
  inSubsetBag,
  onToggleSubsetBag,
  themeId,
  onChangeTheme,
  uiStyle,
  onChangeUiStyle,
  platform,
  onChangePlatform,
  onSelectAliasSlug,
}: ElementInspectorPaneProps) {
  const [tab, setTab] = useState<InspectorSubTab>('glyph');
  const [showSafeBox, setShowSafeBox] = useState(true);
  const [previewTone, setPreviewTone] = useState<Gui3IconTone>('inherit');
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string>('');

  const triggerCopy = (payload: string, label: string) => {
    const ok = copyClipboardSafe(payload);
    setCopyFeedback(ok ? `Copied ${label}` : 'Copy unavailable');
    setTimeout(() => setCopyFeedback(''), 2200);
  };

  return (
    <aside
      className="wb-card"
      aria-label="Secondary Side Bar — Element Inspector"
      style={{
        width,
        flexShrink: 0,
        background: 'var(--gui3-wb-sideBar-background)',
        color: 'var(--gui3-wb-sideBar-foreground)',
      }}
    >
      {/* Secondary Side Bar Header Tabs */}
      <div
        style={{
          height: 35,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 8px',
          borderBottom: '1px solid rgba(128,128,128,0.2)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', gap: 2 }}>
          {[
            { id: 'glyph' as const, label: pinned ? 'PINNED' : 'INSPECTOR' },
            { id: 'display' as const, label: '1.150 CORE' },
            { id: 'law009' as const, label: 'LAW-009' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: '4px 6px',
                whiteSpace: 'nowrap',
                border: 0,
                borderBottom:
                  tab === t.id ? '2px solid var(--gui3-wb-focusBorder, #005fb8)' : '2px solid transparent',
                background: 'transparent',
                color: 'inherit',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.03em',
                cursor: 'pointer',
                opacity: tab === t.id ? 1 : 0.68,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button
            type="button"
            className="gui3-icon-btn"
            aria-pressed={inSubsetBag}
            title={inSubsetBag ? 'Remove from Subset Bag' : 'Add to Subset Bag'}
            onClick={() => onToggleSubsetBag(glyph.id)}
          >
            <Icon name={inSubsetBag ? 'star-full' : 'star-empty'} tone={inSubsetBag ? 'warning' : 'inherit'} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            aria-pressed={pinned}
            title={pinned ? 'Unpin active glyph' : 'Pin glyph in inspector'}
            onClick={onTogglePin}
          >
            <Icon name={pinned ? 'pinned' : 'pin'} tone={pinned ? 'accent' : 'inherit'} />
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tab === 'glyph' && (
          <>
            {/* Glyph Identity Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Gui3Icon iconId={glyph.id} sizePx={20} tone={previewTone} />
                  <strong className="monaco-monospace" style={{ fontSize: 13.5, whiteSpace: 'nowrap', overflowX: 'auto' }}>
                    {glyph.n}
                  </strong>
                </div>
                <div style={{ fontSize: 11.5, opacity: 0.8, marginTop: 2 }}>{glyph.d}</div>
              </div>
              <span
                className="monaco-monospace"
                style={{
                  fontSize: 10,
                  padding: '2px 6px',
                  borderRadius: 999,
                  whiteSpace: 'nowrap',
                  background:
                    glyph.tier === 'internal-marvell'
                      ? 'rgba(230,57,70,0.2)'
                      : glyph.isChip64
                      ? 'rgba(115,201,145,0.2)'
                      : 'rgba(0,120,212,0.18)',
                  color:
                    glyph.tier === 'internal-marvell'
                      ? '#ff7b86'
                      : glyph.isChip64
                      ? 'var(--gui3-success-fg)'
                      : 'var(--gui3-link-fg)',
                }}
              >
                {glyph.tier === 'internal-marvell' ? 'MRVL-72' : glyph.isChip64 ? 'CHIP-64 MIT' : 'OSS'}
              </span>
            </div>

            {/* 16x16 (1200x1200 UPM, 1px = 75 UPM) Interactive Pixel-Grid Loupe */}
            <div
              style={{
                borderRadius: 8,
                border: '1px solid rgba(128,128,128,0.26)',
                background: 'var(--gui3-wb-editor-background)',
                padding: 8,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 10.5,
                  opacity: 0.78,
                }}
              >
                <span className="monaco-monospace">16×16 Grid · 1200 UPM (1px=75)</span>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={showSafeBox}
                    onChange={(e) => setShowSafeBox(e.target.checked)}
                  />
                  <span>Guides</span>
                </label>
              </div>

              <div
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const gx = Math.min(15, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * 16)));
                  const gy = Math.min(15, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * 16)));
                  setHoverCell({ x: gx, y: gy });
                }}
                onMouseLeave={() => setHoverCell(null)}
                style={{
                  position: 'relative',
                  width: 176,
                  height: 176,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: '1px solid rgba(128,128,128,0.32)',
                }}
              >
                {/* True 16x16 SVG Coordinate Reticle */}
                <svg
                  viewBox="0 0 16 16"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                >
                  {Array.from({ length: 17 }, (_, i) => (
                    <React.Fragment key={i}>
                      <line
                        x1={i}
                        y1={0}
                        x2={i}
                        y2={16}
                        stroke="currentColor"
                        strokeOpacity={i === 8 ? 0.3 : 0.11}
                        strokeWidth={0.06}
                      />
                      <line
                        x1={0}
                        y1={i}
                        x2={16}
                        y2={i}
                        stroke="currentColor"
                        strokeOpacity={i === 8 ? 0.3 : 0.11}
                        strokeWidth={0.06}
                      />
                    </React.Fragment>
                  ))}
                  {showSafeBox && (
                    <rect
                      x={1}
                      y={1}
                      width={14}
                      height={14}
                      fill="none"
                      stroke="#3794ff"
                      strokeOpacity={0.55}
                      strokeWidth={0.09}
                      strokeDasharray="0.35 0.25"
                    />
                  )}
                  {hoverCell && (
                    <rect
                      x={hoverCell.x}
                      y={hoverCell.y}
                      width={1}
                      height={1}
                      fill="#f59e0b"
                      fillOpacity={0.25}
                      stroke="#f59e0b"
                      strokeWidth={0.09}
                    />
                  )}
                </svg>
                <Gui3Icon iconId={glyph.id} sizePx={176} tone={previewTone} />
              </div>

              <div className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.82 }}>
                {hoverCell
                  ? `px(${hoverCell.x}, ${hoverCell.y}) · UPM(${hoverCell.x * 75}..${(hoverCell.x + 1) * 75}, ${(15 - hoverCell.y) * 75})`
                  : `Stroke 75 UPM · Fill ${(glyph.k * 100).toFixed(1)}%`}
              </div>
            </div>

            {/* Tone & Actual-Size Strip (12 / 14 / 16 / 20 / 24 / 36 px) */}
            <div
              style={{
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.22)',
                padding: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 600 }}>Optical Sizes &amp; Tone</span>
                <select
                  aria-label="Inspector preview tone"
                  value={previewTone}
                  onChange={(e) => setPreviewTone(e.target.value as Gui3IconTone)}
                  style={{
                    fontSize: 11,
                    padding: '1px 4px',
                    borderRadius: 4,
                    border: '1px solid rgba(128,128,128,0.3)',
                    background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                    color: 'inherit',
                  }}
                >
                  <option value="inherit">inherit</option>
                  <option value="accent">accent</option>
                  <option value="marvell">marvell</option>
                  <option value="success">success</option>
                  <option value="warning">warning</option>
                  <option value="muted">muted</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 4 }}>
                {[12, 14, 16, 20, 24, 36].map((sz) => (
                  <div
                    key={sz}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}
                  >
                    <Gui3Icon iconId={glyph.id} sizePx={sz} tone={previewTone} />
                    <span className="monaco-monospace" style={{ fontSize: 9.5, opacity: 0.88 }}>
                      {sz}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 1-Click Sovereign Copy Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
              <button
                type="button"
                className="gui3-icon-btn"
                style={{ border: '1px solid rgba(128,128,128,0.28)', padding: '4px 6px', fontSize: 11 }}
                onClick={() =>
                  triggerCopy(`<Gui3Icon iconId={ICON_ID.${glyph.ci}} slot="standard" />`, 'Gui3Icon JSX')
                }
              >
                <Icon name="code" size={13} />
                <span>Copy JSX</span>
              </button>
              <button
                type="button"
                className="gui3-icon-btn"
                style={{ border: '1px solid rgba(128,128,128,0.28)', padding: '4px 6px', fontSize: 11 }}
                onClick={() => triggerCopy(`codicon codicon-${glyph.n}`, 'CSS class')}
              >
                <Icon name="copy" size={13} />
                <span>Copy CSS</span>
              </button>
              <button
                type="button"
                className="gui3-icon-btn"
                style={{ border: '1px solid rgba(128,128,128,0.28)', padding: '4px 6px', fontSize: 11 }}
                onClick={() => triggerCopy(`ICON_ID.${glyph.ci} /* ${glyph.id} (${glyph.h}) */`, 'TS ICON_ID')}
              >
                <Icon name="symbol-constant" size={13} />
                <span>ICON_ID (u32)</span>
              </button>
              <button
                type="button"
                className="gui3-icon-btn"
                style={{ border: '1px solid rgba(128,128,128,0.28)', padding: '4px 6px', fontSize: 11 }}
                onClick={() =>
                  triggerCopy(`pub const ${glyph.ci}: IconId = IconId(${glyph.id}); // ${glyph.h}`, 'Rust IconId')
                }
              >
                <Icon name="chip" size={13} />
                <span>Rust Dioxus</span>
              </button>
            </div>
            {copyFeedback && (
              <div
                role="status"
                aria-live="polite"
                style={{ fontSize: 11, color: 'var(--gui3-success-fg)', textAlign: 'center' }}
              >
                {copyFeedback}
              </div>
            )}

            {/* Detailed Metadata Ledger */}
            <dl
              style={{
                margin: 0,
                display: 'grid',
                gridTemplateColumns: '78px 1fr',
                rowGap: 5,
                columnGap: 6,
                fontSize: 11.5,
              }}
            >
              <dt style={{ opacity: 0.7 }}>Branded ID</dt>
              <dd className="monaco-monospace" style={{ margin: 0 }}>
                ICON_ID.{glyph.ci} ({glyph.id})
              </dd>
              <dt style={{ opacity: 0.7 }}>Codepoint</dt>
              <dd className="monaco-monospace" style={{ margin: 0 }}>
                {glyph.h} ({glyph.u})
              </dd>
              <dt style={{ opacity: 0.7 }}>CSS Class</dt>
              <dd className="monaco-monospace" style={{ margin: 0, whiteSpace: 'nowrap', overflowX: 'auto' }}>
                .codicon-{glyph.n}
              </dd>
              <dt style={{ opacity: 0.7 }}>Family</dt>
              <dd style={{ margin: 0 }}>{glyph.f}</dd>
              <dt style={{ opacity: 0.7 }}>Group</dt>
              <dd style={{ margin: 0 }}>{glyph.g}</dd>
              <dt style={{ opacity: 0.7 }}>License</dt>
              <dd style={{ margin: 0 }}>{glyph.l}</dd>
            </dl>

            {/* Aliases */}
            {glyph.a.length > 1 && (
              <div>
                <div style={{ fontSize: 11, opacity: 0.88, marginBottom: 4 }}>
                  CSS Selector Aliases ({glyph.a.length})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {glyph.a.map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => onSelectAliasSlug(al)}
                      className="monaco-monospace"
                      style={{
                        fontSize: 10.5,
                        padding: '1px 6px',
                        borderRadius: 4,
                        border: '1px solid rgba(128,128,128,0.26)',
                        background: 'transparent',
                        color: 'inherit',
                        cursor: 'pointer',
                      }}
                    >
                      .{al}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'display' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                VS Code 1.150.0 Official Color Theme (8)
              </label>
              <select
                value={themeId}
                onChange={(e) => onChangeTheme(e.target.value as ThemeId)}
                style={{
                  width: '100%',
                  padding: '5px 8px',
                  borderRadius: 4,
                  border: '1px solid rgba(128,128,128,0.35)',
                  background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                  color: 'inherit',
                }}
              >
                {(Object.keys(VSCODE_THEMES) as ThemeId[]).map((id) => (
                  <option key={id} value={id}>
                    {VSCODE_THEMES[id].label} ({id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Workbench Card Geometry</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => onChangeUiStyle('2026-floating')}
                  style={{
                    padding: '6px 8px',
                    borderRadius: 5,
                    border:
                      uiStyle === '2026-floating'
                        ? '1px solid var(--gui3-wb-focusBorder)'
                        : '1px solid rgba(128,128,128,0.3)',
                    background: uiStyle === '2026-floating' ? 'rgba(0,120,212,0.2)' : 'transparent',
                    color: 'inherit',
                    cursor: 'pointer',
                    fontSize: 11.5,
                  }}
                >
                  2026 Floating (8px)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeUiStyle('compact-classic')}
                  style={{
                    padding: '6px 8px',
                    borderRadius: 5,
                    border:
                      uiStyle === 'compact-classic'
                        ? '1px solid var(--gui3-wb-focusBorder)'
                        : '1px solid rgba(128,128,128,0.3)',
                    background: uiStyle === 'compact-classic' ? 'rgba(0,120,212,0.2)' : 'transparent',
                    color: 'inherit',
                    cursor: 'pointer',
                    fontSize: 11.5,
                  }}
                >
                  Compact (0px Seam)
                </button>
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Window Controls Chrome</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5 }}>
                {(['windows', 'mac', 'linux'] as PlatformOS[]).map((os) => (
                  <button
                    key={os}
                    type="button"
                    onClick={() => onChangePlatform(os)}
                    style={{
                      padding: '5px 6px',
                      borderRadius: 5,
                      border:
                        platform === os
                          ? '1px solid var(--gui3-wb-focusBorder)'
                          : '1px solid rgba(128,128,128,0.3)',
                      background: platform === os ? 'rgba(0,120,212,0.2)' : 'transparent',
                      color: 'inherit',
                      cursor: 'pointer',
                      fontSize: 11.5,
                      textTransform: 'capitalize',
                    }}
                  >
                    {os}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'law009' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11.5 }}>
            <div style={{ fontWeight: 700 }}>@gui3/icons@6.5.2 Sovereignty Ledger</div>
            <div style={{ padding: 8, borderRadius: 6, background: 'rgba(115,201,145,0.12)' }}>
              <Icon name="verified-filled" size={14} tone="success" /> <strong>GUI3-LAW-009 PASS:</strong> Zero external runtime icon packages (<code>@vscode/codicons</code>, <code>lucide-react</code>, CDN fonts = 0).
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li><strong>1,300</strong> branded <code>u32</code> IconIds (<code>0..1299</code>)</li>
              <li><strong>1,228</strong> Commercial-OSS SPDX glyphs</li>
              <li><strong>64</strong> Chip-Development MIT glyphs (<code>0xF6D0..0xF70F</code>)</li>
              <li><strong>72</strong> Internal Marvell silicon/optics glyphs</li>
              <li><strong>75</strong> Canonical collections across 3 tree groups</li>
              <li><strong>10</strong> Interactive fixtures × 4 states = <strong>40</strong> states</li>
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}
