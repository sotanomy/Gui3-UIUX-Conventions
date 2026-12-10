import React, { useState } from 'react';
import { GLYPH_BY_SLUG, type GlyphRecord } from '../data/icons1300Data';
import { GUI3_ICON_FIXTURES_10, type Gui3FixtureDefinition } from '../data/iconTemplates10Data';
import { Icon } from './Gui3Icon';

interface FixturesLabViewProps {
  activeGlyph: GlyphRecord;
  onSelectGlyphBySlug: (slug: string) => void;
  focusedFixtureSlug: string | null;
  onFocusFixtureSlug: (slug: string | null) => void;
}

export function FixturesLabView({
  activeGlyph,
  onSelectGlyphBySlug,
  focusedFixtureSlug,
  onFocusFixtureSlug,
}: FixturesLabViewProps) {
  const [liveMode, setLiveMode] = useState(true);
  const [injectActive, setInjectActive] = useState(false);
  const [selectedPartKey, setSelectedPartKey] = useState<string | null>(null);
  const [stateBySlug, setStateBySlug] = useState<Record<string, string>>(() =>
    Object.fromEntries(GUI3_ICON_FIXTURES_10.map((f) => [f.metadata.slug, f.states[0]?.id ?? 'default']))
  );
  // Local interactive states inside specimens
  const [activeBitSlice, setActiveBitSlice] = useState<number>(0);
  const [compactRules, setCompactRules] = useState<Record<string, boolean>>({
    'tier:commercial-oss': true,
    'grid:1200-upm': true,
    'stroke:75-upm': false,
  });
  const [loopbackMode, setLoopbackMode] = useState<'none' | 'host-near' | 'line-far'>('none');
  const [imeSimText, setImeSimText] = useState('thanh công cụ');
  const [copiedSvgNotice, setCopiedSvgNotice] = useState('');

  const visibleFixtures = focusedFixtureSlug
    ? GUI3_ICON_FIXTURES_10.filter((f) => f.metadata.slug === focusedFixtureSlug)
    : GUI3_ICON_FIXTURES_10;

  const handlePartClick = (fixtureSlug: string, partId: string, iconSlug: string, cb?: () => void) => {
    const key = `${fixtureSlug}:${partId}`;
    setSelectedPartKey(key);
    if (GLYPH_BY_SLUG.has(iconSlug)) {
      onSelectGlyphBySlug(iconSlug);
    }
    if (liveMode && cb) cb();
  };

  const renderRichSpecimen = (fix: Gui3FixtureDefinition, stateId: string) => {
    const slug = fix.metadata.slug;
    const inj = (fallback: string) => (injectActive ? activeGlyph.n : fallback);
    const pCls = (partId: string, extra = '') =>
      `${extra}${selectedPartKey === `${slug}:${partId}` ? ' part-focused' : ''}`;

    switch (slug) {
      case 'chip-register-db-inspector': {
        const bitSlices = [
          { range: '[31:24]', name: 'PAM_MODE', val: stateId === 'postsilicon-shmoo' ? '0x06' : '0x04', access: 'RW' },
          { range: '[23:16]', name: 'FFE_TAPS', val: '0x14', access: 'RW' },
          { range: '[15:8]', name: 'FEC_CONCAT', val: '0x01', access: 'RO' },
          { range: '[7:0]', name: 'LANE_RST_N', val: '0xFF', access: 'W1C' },
        ];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <button
                type="button"
                data-part="reg-db-selector"
                className={pCls('reg-db-selector', 'gui3-icon-btn')}
                style={{
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: stateId === 'csr-rdl-spec' ? 'rgba(0,120,212,0.22)' : 'transparent',
                  padding: '3px 8px',
                }}
                onClick={() =>
                  handlePartClick(slug, 'reg-db-selector', 'register-database', () =>
                    setStateBySlug((s) => ({ ...s, [slug]: 'csr-rdl-spec' }))
                  )
                }
              >
                <Icon name={inj('register-database')} />
                <span>SystemRDL CSR DB</span>
              </button>
              <button
                type="button"
                data-part="ral-mirror-btn"
                className={pCls('ral-mirror-btn', 'gui3-icon-btn')}
                style={{
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: stateId === 'uvm-ral-verify' ? 'rgba(0,120,212,0.22)' : 'transparent',
                  padding: '3px 8px',
                }}
                onClick={() =>
                  handlePartClick(slug, 'ral-mirror-btn', 'uvm-ral-mirror', () =>
                    setStateBySlug((s) => ({ ...s, [slug]: 'uvm-ral-verify' }))
                  )
                }
              >
                <Icon name="uvm-ral-mirror" tone="accent" />
                <span>UVM RAL Mirror</span>
              </button>
              <button
                type="button"
                data-part="pnr-sta-btn"
                className={pCls('pnr-sta-btn', 'gui3-icon-btn')}
                style={{
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: stateId === 'openroad-pnr-sta' ? 'rgba(0,120,212,0.22)' : 'transparent',
                  padding: '3px 8px',
                }}
                onClick={() =>
                  handlePartClick(slug, 'pnr-sta-btn', 'sta-setup-hold', () =>
                    setStateBySlug((s) => ({ ...s, [slug]: 'openroad-pnr-sta' }))
                  )
                }
              >
                <Icon name="sta-setup-hold" tone="success" />
                <span>OpenROAD PnR/STA</span>
              </button>
              <button
                type="button"
                data-part="shmoo-ate-btn"
                className={pCls('shmoo-ate-btn', 'gui3-icon-btn')}
                style={{
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: stateId === 'postsilicon-shmoo' ? 'rgba(0,120,212,0.22)' : 'transparent',
                  padding: '3px 8px',
                }}
                onClick={() =>
                  handlePartClick(slug, 'shmoo-ate-btn', 'shmoo-plot-vdd-freq', () =>
                    setStateBySlug((s) => ({ ...s, [slug]: 'postsilicon-shmoo' }))
                  )
                }
              >
                <Icon name="shmoo-plot-vdd-freq" tone="warning" />
                <span>ATE Shmoo</span>
              </button>
            </div>
            {/* [31:0] CSR Bitfield Strip */}
            <div
              className="monaco-monospace"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 4,
                fontSize: 11,
              }}
            >
              {bitSlices.map((bs, idx) => (
                <button
                  key={bs.range}
                  type="button"
                  onClick={() => liveMode && setActiveBitSlice(idx)}
                  style={{
                    padding: '5px 6px',
                    borderRadius: 4,
                    border:
                      activeBitSlice === idx
                        ? '1px solid var(--gui3-wb-focusBorder, #005fb8)'
                        : '1px solid rgba(128,128,128,0.25)',
                    background:
                      activeBitSlice === idx ? 'rgba(0,120,212,0.16)' : 'rgba(128,128,128,0.08)',
                    color: 'inherit',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', opacity: 0.88 }}>
                    <span>{bs.range}</span>
                    <span>{bs.access}</span>
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>
                    {bs.name} = {bs.val}
                  </div>
                </button>
              ))}
            </div>
            <div
              className="monaco-monospace"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11,
                padding: '4px 8px',
                borderRadius: 4,
                background: 'rgba(128,128,128,0.1)',
              }}
            >
              <span>
                {stateId === 'uvm-ral-verify' && (
                  <>
                    <Icon name="sva-assertion-prop" size={14} tone="success" /> SVA Property PASS · RAL Desired==Mirrored (0x0414_01FF)
                  </>
                )}
                {stateId === 'openroad-pnr-sta' && (
                  <>
                    <Icon name="cts-htree-skew" size={14} tone="accent" /> WNS +0.142 ns · CTS Skew 8.4 ps · DRC=0 · LVS Clean
                  </>
                )}
                {stateId === 'postsilicon-shmoo' && (
                  <>
                    <Icon name="wafer-map-bin" size={14} tone="warning" /> VDD 0.68V–0.88V @ 2.4 GHz Shmoo Window PASS (98.7% Yield)
                  </>
                )}
                {stateId === 'csr-rdl-spec' && (
                  <>
                    <Icon name="systemrdl-spec" size={14} tone="accent" /> LINK_CTRL_0 @ 0x4002_0100 · Slice {bitSlices[activeBitSlice].range} ({bitSlices[activeBitSlice].name})
                  </>
                )}
              </span>
              <span style={{ opacity: 0.88 }}>0xF6D0–0xF70F MIT</span>
            </div>
          </div>
        );
      }

      case 'gui3-knowledge-vault': {
        return (
          <div style={{ display: 'flex', gap: 8, alignItems: 'stretch', minHeight: 88 }}>
            <button
              type="button"
              data-part="vault-switcher-btn"
              className={pCls('vault-switcher-btn', 'gui3-icon-btn')}
              style={{
                flexDirection: 'column',
                padding: '6px 8px',
                border: '1px solid rgba(128,128,128,0.25)',
              }}
              onClick={() =>
                handlePartClick(slug, 'vault-switcher-btn', 'vault-facet', () =>
                  setStateBySlug((s) => ({ ...s, [slug]: 'commercial-mit' }))
                )
              }
            >
              <Icon name={inj('vault-facet')} size={20} tone="accent" />
              <span style={{ fontSize: 10 }}>MIT Vault</span>
            </button>
            <div
              data-part="spine-tabs-strip"
              className={pCls('spine-tabs-strip')}
              onClick={() =>
                handlePartClick(slug, 'spine-tabs-strip', 'stacked-spine-tabs', () =>
                  setStateBySlug((s) => ({ ...s, [slug]: 'sliding-spines' }))
                )
              }
              style={{
                display: 'flex',
                gap: 3,
                padding: 4,
                borderRadius: 4,
                border: '1px solid rgba(128,128,128,0.22)',
                background: stateId === 'sliding-spines' ? 'rgba(0,120,212,0.16)' : 'rgba(128,128,128,0.08)',
                cursor: 'pointer',
              }}
            >
              {['01-Spec', '02-RTL', '03-ADR'].map((sp) => (
                <span
                  key={sp}
                  style={{
                    writingMode: 'vertical-rl',
                    fontSize: 10,
                    padding: '4px 2px',
                    borderRadius: 3,
                    background: 'rgba(128,128,128,0.16)',
                  }}
                >
                  {sp}
                </span>
              ))}
            </div>
            <div
              style={{
                flex: 1,
                padding: '6px 10px',
                borderRadius: 4,
                border: '1px solid rgba(128,128,128,0.22)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                <span
                  data-part="wikilink-pill"
                  className={pCls('wikilink-pill', 'monaco-monospace')}
                  onClick={() => handlePartClick(slug, 'wikilink-pill', 'wikilink-brackets')}
                  style={{
                    fontSize: 11,
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: 'rgba(55,148,255,0.16)',
                    cursor: 'pointer',
                  }}
                >
                  <Icon name="wikilink-brackets" size={14} tone="accent" /> [[SystemRDL-CSR-Map]]
                </span>
                <button
                  type="button"
                  data-part="canvas-graph-toggle"
                  className={pCls('canvas-graph-toggle', 'gui3-icon-btn')}
                  style={{ fontSize: 11, border: '1px solid rgba(128,128,128,0.25)' }}
                  onClick={() =>
                    handlePartClick(
                      slug,
                      'canvas-graph-toggle',
                      stateId === 'local-graph' ? 'graph-local' : 'canvas-card-node',
                      () =>
                        setStateBySlug((s) => ({
                          ...s,
                          [slug]: s[slug] === 'local-graph' ? 'spatial-canvas' : 'local-graph',
                        }))
                    )
                  }
                >
                  <Icon name={stateId === 'local-graph' ? 'graph-local' : 'canvas-card-node'} size={14} />
                  <span>{stateId === 'local-graph' ? '2-Hop Local Graph' : 'Spatial Canvas'}</span>
                </button>
              </div>
              <div style={{ fontSize: 11, opacity: 0.8 }}>
                <Icon name="vault-sync-verified" size={13} tone="success" /> Zero restricted Obsidian assets · 25 MIT clean-room vault glyphs (0xF6B0–0xF6C8)
              </div>
            </div>
          </div>
        );
      }

      case 'codeoss-compact-40px-toolbar': {
        const is530 = stateId === '530px-glyph-counts';
        const is320 = stateId === '320px-single-line';
        const popOpen = stateId === 'filter-popover-open';
        const activeRuleCount = Object.values(compactRules).filter(Boolean).length;
        return (
          <div style={{ position: 'relative' }}>
            <div
              style={{
                height: 40,
                maxWidth: is320 ? 320 : is530 ? 520 : '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '0 8px',
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.28)',
                background: 'var(--gui3-wb-sideBar-background)',
              }}
            >
              {!is320 && (
                <span style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
                  <Icon name="table" size={14} tone="accent" /> RegTable
                </span>
              )}
              <div
                data-part="compact-search"
                className={pCls('compact-search')}
                onClick={() => handlePartClick(slug, 'compact-search', 'search')}
                style={{
                  flex: 1,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '0 8px',
                  borderRadius: 4,
                  border: '1px solid var(--gui3-wb-input-border, rgba(128,128,128,0.3))',
                  background: 'var(--gui3-wb-input-background)',
                  fontSize: 12,
                }}
              >
                <Icon name={inj('search')} size={14} />
                <span style={{ opacity: 0.7, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Filter 1,300 rows…
                </span>
              </div>
              <button
                type="button"
                data-part="filter-trigger"
                className={pCls('filter-trigger', 'gui3-icon-btn')}
                style={{
                  height: 28,
                  border: '1px solid rgba(128,128,128,0.28)',
                  background: popOpen ? 'rgba(0,120,212,0.22)' : 'transparent',
                  fontSize: 11.5,
                }}
                onClick={() =>
                  handlePartClick(slug, 'filter-trigger', 'filter', () =>
                    setStateBySlug((s) => ({
                      ...s,
                      [slug]: s[slug] === 'filter-popover-open' ? '1020px-full' : 'filter-popover-open',
                    }))
                  )
                }
              >
                <Icon name="filter" size={16} />
                {!is530 && !is320 && <span>Filter</span>}
                <span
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
              {!is320 && (
                <button
                  type="button"
                  data-part="sort-trigger"
                  className={pCls('sort-trigger', 'gui3-icon-btn')}
                  style={{ height: 28, border: '1px solid rgba(128,128,128,0.28)', fontSize: 11.5 }}
                  onClick={() => handlePartClick(slug, 'sort-trigger', 'sort-precedence')}
                >
                  <Icon name="sort-precedence" size={16} />
                  {!is530 && <span>Sort</span>}
                </button>
              )}
              <button
                type="button"
                data-part="overflow-more"
                className={pCls('overflow-more', 'gui3-icon-btn')}
                style={{ height: 28, border: '1px solid rgba(128,128,128,0.28)' }}
                onClick={() => handlePartClick(slug, 'overflow-more', 'ellipsis')}
              >
                <Icon name="ellipsis" size={16} />
              </button>
            </div>
            {popOpen && (
              <div
                style={{
                  marginTop: 6,
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid var(--gui3-wb-widget-border, rgba(128,128,128,0.35))',
                  background: 'var(--gui3-wb-editorWidget-background)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  fontSize: 11.5,
                }}
              >
                {Object.entries(compactRules).map(([rk, rv]) => (
                  <label key={rk} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={rv}
                      onChange={() =>
                        liveMode && setCompactRules((prev) => ({ ...prev, [rk]: !prev[rk] }))
                      }
                    />
                    <span className="monaco-monospace">{rk}</span>
                  </label>
                ))}
                <span style={{ marginLeft: 'auto', opacity: 0.7 }}>0px table vertical reflow</span>
              </div>
            )}
          </div>
        );
      }

      case 'marvell-odsp-link-console': {
        const modeMeta: Record<string, { icon: string; label: string; snr: string; ber: string; levels: number }> = {
          'pam6-448g-170gbd': { icon: 'eye-pam6', label: 'OIF 448G PAM6 (170 GBd · 5-Eye)', snr: '23.8 dB', ber: '1.2e-7 pre-FEC', levels: 6 },
          'pam4-ara-212g': { icon: 'eye-pam4', label: 'Marvell Ara 3nm 1.6T PAM4 (106.25 GBd · 3-Eye)', snr: '26.4 dB', ber: '4.1e-9 pre-FEC', levels: 4 },
          'nrz-alaska-56g': { icon: 'eye-nrz', label: 'Alaska 56G NRZ Retimer (1-Eye)', snr: '31.2 dB', ber: '<1e-15', levels: 2 },
          'coherent-aquila-16qam': { icon: 'constellation-16qam', label: 'Aquila O-Band Coherent 16-QAM', snr: '21.6 dB OSNR', ber: '2.8e-6 CFEC', levels: 16 },
        };
        const cur = modeMeta[stateId] ?? modeMeta['pam6-448g-170gbd'];
        return (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              data-part="eye-scope"
              className={pCls('eye-scope')}
              onClick={() => handlePartClick(slug, 'eye-scope', cur.icon)}
              style={{
                width: 118,
                height: 76,
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.32)',
                background: '#0d131a',
                color: '#38bdf8',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                cursor: 'pointer',
              }}
            >
              <Icon name={inj(cur.icon)} size={28} />
              <span className="monaco-monospace" style={{ fontSize: 10, color: '#94a3b8' }}>
                {cur.levels === 16 ? '4×4 I/Q' : `${cur.levels - 1}-EYE`}
              </span>
            </button>
            <div style={{ flex: 1, minWidth: 210, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontWeight: 600, fontSize: 12 }}>{cur.label}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {[
                  { part: 'host-xbar', icon: 'xbar-8x8', text: '8×8 Xbar' },
                  { part: 'ffe-stage', icon: 'dsp-ffe-taps', text: '24-Tap FFE' },
                  { part: 'dfe-mlsd', icon: 'dsp-mlsd-trellis', text: 'RC + a*MLSD' },
                  { part: 'fec-stage', icon: 'fec-concatenated', text: 'Concat FEC' },
                ].map((st) => (
                  <button
                    key={st.part}
                    type="button"
                    data-part={st.part}
                    className={pCls(st.part, 'gui3-icon-btn')}
                    style={{
                      fontSize: 11,
                      padding: '2px 7px',
                      border: '1px solid rgba(128,128,128,0.28)',
                    }}
                    onClick={() => handlePartClick(slug, st.part, st.icon)}
                  >
                    <Icon name={st.icon} size={14} tone="accent" />
                    <span>{st.text}</span>
                  </button>
                ))}
              </div>
              <div className="monaco-monospace" style={{ fontSize: 11, opacity: 0.82 }}>
                SNR: <strong>{cur.snr}</strong> · BER: <strong>{cur.ber}</strong>
              </div>
            </div>
          </div>
        );
      }

      case 'marvell-osfp-lane-diag': {
        const modIcon =
          stateId === 'alaska-aec-1600g'
            ? 'aec-active-cable'
            : stateId === 'lpo-sipho-1600g'
            ? 'lpo-linear-optics'
            : stateId === 'cpo-6400g-engine'
            ? 'cpo-copackaged-optics'
            : 'osfp-1600g-module';
        const lanes = [25.8, 26.1, 25.4, 26.3, 25.9, 26.0, 25.6, 26.2];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
              <button
                type="button"
                data-part="module-form-factor"
                className={pCls('module-form-factor', 'gui3-icon-btn')}
                style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '3px 8px' }}
                onClick={() => handlePartClick(slug, 'module-form-factor', modIcon)}
              >
                <Icon name={inj(modIcon)} size={16} tone="marvell" />
                <strong>{stateId.toUpperCase()}</strong>
              </button>
              <button
                type="button"
                data-part="cmis-telemetry"
                className={pCls('cmis-telemetry', 'gui3-icon-btn')}
                style={{ border: '1px solid rgba(128,128,128,0.3)', fontSize: 11 }}
                onClick={() => handlePartClick(slug, 'cmis-telemetry', 'cmis-i2c-telemetry')}
              >
                <Icon name="cmis-i2c-telemetry" size={14} tone="success" />
                <span>CMIS 5.2 · TDECQ 1.4 dB · 0 Uncorr FEC</span>
              </button>
              <button
                type="button"
                data-part="loopback-menu"
                className={pCls('loopback-menu', 'gui3-icon-btn')}
                style={{ border: '1px solid rgba(128,128,128,0.3)', fontSize: 11 }}
                onClick={() =>
                  handlePartClick(slug, 'loopback-menu', 'loopback-host-line', () =>
                    setLoopbackMode((m) =>
                      m === 'none' ? 'host-near' : m === 'host-near' ? 'line-far' : 'none'
                    )
                  )
                }
              >
                <Icon name="loopback-host-line" size={14} tone="accent" />
                <span>Loopback: {loopbackMode}</span>
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 4 }}>
              {lanes.map((snr, i) => (
                <div
                  key={i}
                  className="monaco-monospace"
                  style={{
                    padding: '4px 3px',
                    borderRadius: 4,
                    border: '1px solid rgba(128,128,128,0.24)',
                    textAlign: 'center',
                    fontSize: 10,
                  }}
                >
                  <div style={{ fontWeight: 700 }}>L{i}</div>
                  <div style={{ color: 'var(--gui3-success-fg)' }}>{snr}dB</div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'codicon-action-toolbar': {
        const is12 = stateId === 'compact-12px';
        const menuOpen = stateId === 'menu-open';
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 8px',
                borderRadius: 6,
                border:
                  stateId === 'hc-contrast'
                    ? '2px solid var(--gui3-wb-focusBorder, #f38518)'
                    : '1px solid rgba(128,128,128,0.28)',
                alignSelf: 'flex-start',
              }}
            >
              <button
                type="button"
                data-part="primary-run"
                className={pCls('primary-run', 'gui3-icon-btn')}
                onClick={() => handlePartClick(slug, 'primary-run', 'play')}
              >
                <Icon name={inj('play')} size={is12 ? 12 : 16} tone="success" />
                <span style={{ fontSize: 12 }}>Run Simulation</span>
              </button>
              <button
                type="button"
                data-part="split-chevron"
                className={pCls('split-chevron', 'gui3-icon-btn')}
                onClick={() =>
                  handlePartClick(slug, 'split-chevron', 'chevron-down-compact', () =>
                    setStateBySlug((s) => ({
                      ...s,
                      [slug]: s[slug] === 'menu-open' ? 'default' : 'menu-open',
                    }))
                  )
                }
              >
                <Icon name="chevron-down-compact" slot="compact" />
              </button>
              <span style={{ width: 1, height: 16, background: 'rgba(128,128,128,0.3)' }} />
              <button
                type="button"
                data-part="alert-bell"
                className={pCls('alert-bell', 'gui3-icon-btn')}
                onClick={() => handlePartClick(slug, 'alert-bell', 'bell-dot')}
              >
                <Icon name="bell-dot" size={is12 ? 12 : 16} />
              </button>
              <button
                type="button"
                data-part="overflow-trigger"
                className={pCls('overflow-trigger', 'gui3-icon-btn')}
                onClick={() => handlePartClick(slug, 'overflow-trigger', 'kebab-vertical')}
              >
                <Icon name="kebab-vertical" size={is12 ? 12 : 16} />
              </button>
            </div>
            {menuOpen && (
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  padding: '6px 10px',
                  borderRadius: 5,
                  border: '1px solid rgba(128,128,128,0.3)',
                  fontSize: 11.5,
                }}
              >
                <span><Icon name="debug-start" size={14} /> Run with UVM Coverage</span>
                <span>·</span>
                <span><Icon name="flame" size={14} /> Profile 1200-UPM Wireframes</span>
              </div>
            )}
          </div>
        );
      }

      case 'ime-quickpick-palette': {
        const isComposingState = stateId === 'ime-composing';
        const isEmptyState = stateId === 'empty-match';
        return (
          <div
            data-part="dialog-frame"
            className={pCls('dialog-frame')}
            onClick={() => handlePartClick(slug, 'dialog-frame', 'window')}
            style={{
              padding: 8,
              borderRadius: 6,
              border: '1px solid rgba(128,128,128,0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div
              data-part="search-landmark"
              className={pCls('search-landmark')}
              onClick={(e) => {
                e.stopPropagation();
                handlePartClick(slug, 'search-landmark', 'search');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 8px',
                borderRadius: 4,
                border: '1px solid var(--gui3-wb-focusBorder, #005fb8)',
                background: 'var(--gui3-wb-input-background)',
              }}
            >
              <Icon name={inj('search')} size={14} />
              <input
                type="text"
                value={isEmptyState ? 'zzz-nonexistent-glyph' : imeSimText}
                onChange={(e) => liveMode && setImeSimText(e.target.value)}
                aria-label="IME QuickPick simulation input"
                style={{
                  flex: 1,
                  border: 0,
                  outline: 'none',
                  background: 'transparent',
                  color: 'inherit',
                  fontSize: 12,
                  textDecoration: isComposingState ? 'underline wavy #f59e0b' : 'none',
                }}
              />
              <span
                className="monaco-monospace"
                style={{
                  fontSize: 10,
                  padding: '1px 5px',
                  borderRadius: 4,
                  background: isComposingState ? 'rgba(245,158,11,0.2)' : 'rgba(115,201,145,0.18)',
                }}
              >
                {isComposingState ? 'IME 229 GUARD ACTIVE' : 'COMMITTED'}
              </span>
            </div>
            <div style={{ fontSize: 11, opacity: 0.8 }}>
              {isEmptyState
                ? '0 matching icons — clear query or press Esc.'
                : 'isComposing || keyCode === 229 blocks premature Enter submit during Vietnamese/CJK candidate selection.'}
            </div>
          </div>
        );
      }

      case 'tree-disclosure-row': {
        const isCollapsed = stateId === 'collapsed';
        return (
          <div style={{ fontSize: 12 }}>
            <details open={!isCollapsed}>
              <summary
                data-part="disclosure-summary"
                className={pCls('disclosure-summary')}
                onClick={(e) => {
                  if (!liveMode) e.preventDefault();
                  handlePartClick(slug, 'disclosure-summary', isCollapsed ? 'folder' : 'folder-opened');
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '3px 6px',
                  borderRadius: 4,
                  cursor: 'pointer',
                  listStyle: 'none',
                }}
              >
                <Icon
                  name="chevron-right-compact"
                  slot="compact"
                  className={isCollapsed ? 'wb-twistie' : 'wb-twistie expanded'}
                />
                <Icon name={isCollapsed ? 'folder' : 'folder-opened'} tone="accent" />
                <strong>packages/gui3-icons</strong>
              </summary>
              <div style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 2, marginTop: 3 }}>
                {[
                  { icon: 'seti-package-json', file: 'package.json', meta: 'v6.5.2' },
                  { icon: 'seti-toml', file: 'Cargo.toml', meta: 'IconId(u32)' },
                  { icon: 'seti-proto', file: 'csr_regdb.rdl', meta: '64 chip icons' },
                ].map((row, idx) => (
                  <div
                    key={row.file}
                    data-part={idx === 0 ? 'seti-file-row' : undefined}
                    className={idx === 0 ? pCls('seti-file-row') : undefined}
                    onClick={() => idx === 0 && handlePartClick(slug, 'seti-file-row', row.icon)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '2px 8px',
                      borderRadius: 4,
                      background:
                        stateId === 'selected-row' && idx === 0
                          ? 'var(--gui3-wb-list-activeSelectionBackground)'
                          : 'transparent',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Icon name={row.icon} />
                      <span>{row.file}</span>
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, opacity: 0.78 }}>
                      <span>{row.meta}</span>
                      {stateId === 'action-reveal' && <Icon name="edit-compact" slot="compact" />}
                    </span>
                  </div>
                ))}
              </div>
            </details>
          </div>
        );
      }

      case 'slot-density-inspector': {
        const slots = [
          { id: 'slot-activity', label: 'Activity Rail', px: 24, slot: 'activity' as const, token: '--gui3-activity-icon-size', stateMatch: 'activity-24px' },
          { id: 'slot-tab', label: 'Editor Tab', px: 16, slot: 'standard' as const, token: '--gui3-icon-size', stateMatch: 'wireframe-16px' },
          { id: 'slot-compact', label: 'Tab Close', px: 12, slot: 'compact' as const, token: '--gui3-icon-compact-size', stateMatch: 'compact-12px' },
          { id: 'slot-status', label: 'Status Bar', px: 14, slot: 'status' as const, token: '--gui3-icon-status-size', stateMatch: 'statusbar-14px' },
        ];
        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {slots.map((sl) => {
              const active = stateId === sl.stateMatch;
              return (
                <button
                  key={sl.id}
                  type="button"
                  data-part={sl.id}
                  className={pCls(sl.id)}
                  onClick={() =>
                    handlePartClick(slug, sl.id, activeGlyph.n, () =>
                      setStateBySlug((s) => ({ ...s, [slug]: sl.stateMatch }))
                    )
                  }
                  style={{
                    padding: '7px 6px',
                    borderRadius: 6,
                    border: active
                      ? '1px solid var(--gui3-wb-focusBorder, #005fb8)'
                      : '1px solid rgba(128,128,128,0.25)',
                    background: sl.id === 'slot-activity' ? '#18181b' : 'rgba(128,128,128,0.08)',
                    color: sl.id === 'slot-activity' ? '#f4f4f5' : 'inherit',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'pointer',
                  }}
                >
                  <Icon name={activeGlyph.n} slot={sl.slot} size={sl.px} />
                  <span style={{ fontSize: 11, fontWeight: 600 }}>{sl.label} ({sl.px}px)</span>
                  <code style={{ fontSize: 9.5, opacity: 0.88 }}>{sl.token}</code>
                </button>
              );
            })}
          </div>
        );
      }

      case 'line-fill-dock-tabs':
      default: {
        const tabs = [
          { st: 'explorer-active', line: 'tab-compass-line', fill: 'tab-compass-fill', label: 'Compass' },
          { st: 'terminal-active', line: 'tab-terminal-line', fill: 'tab-terminal-fill', label: 'Terminal' },
          { st: 'beaker-active', line: 'tab-flask-line', fill: 'tab-flask-fill', label: 'Silicon Lab' },
        ];
        const standby = stateId === 'power-standby';
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {tabs.map((tb) => {
                  const isAct = stateId === tb.st;
                  const ic = isAct ? tb.fill : tb.line;
                  return (
                    <button
                      key={tb.st}
                      type="button"
                      data-part={isAct ? 'dock-tab-active' : 'dock-tab-inactive'}
                      className={pCls(isAct ? 'dock-tab-active' : 'dock-tab-inactive', 'gui3-icon-btn')}
                      style={{
                        padding: '4px 9px',
                        borderRadius: '6px 6px 0 0',
                        border: '1px solid rgba(128,128,128,0.28)',
                        background: isAct ? 'rgba(0,120,212,0.2)' : 'transparent',
                        fontWeight: isAct ? 600 : 400,
                      }}
                      onClick={() =>
                        handlePartClick(slug, isAct ? 'dock-tab-active' : 'dock-tab-inactive', ic, () =>
                          setStateBySlug((s) => ({ ...s, [slug]: tb.st }))
                        )
                      }
                    >
                      <Icon name={ic} tone={isAct ? 'accent' : 'muted'} />
                      <span>{tb.label}</span>
                    </button>
                  );
                })}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  data-part="iec-power-switch"
                  className={pCls('iec-power-switch', 'gui3-icon-btn')}
                  style={{ border: '1px solid rgba(128,128,128,0.28)', fontSize: 11 }}
                  onClick={() =>
                    handlePartClick(slug, 'iec-power-switch', standby ? 'iec-sleep-mode' : 'iec-power-on', () =>
                      setStateBySlug((s) => ({
                        ...s,
                        [slug]: s[slug] === 'power-standby' ? 'explorer-active' : 'power-standby',
                      }))
                    )
                  }
                >
                  <Icon
                    name={standby ? 'iec-sleep-mode' : 'iec-power-on'}
                    tone={standby ? 'warning' : 'success'}
                  />
                  <span>{standby ? 'IEC Standby' : 'IEC Power ON'}</span>
                </button>
                <button
                  type="button"
                  data-part="figma-svg-drag"
                  className={pCls('figma-svg-drag', 'gui3-icon-btn')}
                  style={{ border: '1px solid rgba(128,128,128,0.28)', fontSize: 11 }}
                  onClick={() =>
                    handlePartClick(slug, 'figma-svg-drag', 'svg-drag-drop', () => {
                      setCopiedSvgNotice(`Prepared 16×16 SVG payload for .codicon-${activeGlyph.n}`);
                    })
                  }
                >
                  <Icon name="svg-drag-drop" />
                  <span>Figma SVG Payload</span>
                </button>
              </div>
            </div>
            {copiedSvgNotice && (
              <div style={{ fontSize: 11, color: 'var(--gui3-success-fg)' }}>{copiedSvgNotice}</div>
            )}
          </div>
        );
      }
    }
  };

  return (
    <div
      className={liveMode ? '' : 'inspect-parts-mode'}
      style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      {/* Lab Top Control Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '10px 12px',
          borderRadius: 6,
          border: '1px solid rgba(128,128,128,0.22)',
          background: 'color-mix(in srgb, var(--gui3-wb-sideBar-background) 75%, var(--gui3-wb-editor-background))',
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="inspect" tone="accent" />
            <span>10 GUI3 &amp; Silicon Interactive Fixtures (40 Authored States · 39 Inspectable Parts)</span>
          </div>
          <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
            Switch any fixture across its 4 authored states, toggle <strong>Inspect Parts</strong> to highlight clickable <code>data-part</code> blueprints, or inject active glyph <code>.codicon-{activeGlyph.n}</code>.
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {focusedFixtureSlug && (
            <button
              type="button"
              className="gui3-icon-btn"
              onClick={() => onFocusFixtureSlug(null)}
              style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '4px 8px', fontSize: 12 }}
            >
              <Icon name="clear-all" size={14} />
              <span>Show All 10 Fixtures</span>
            </button>
          )}
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={injectActive}
              onChange={(e) => setInjectActive(e.target.checked)}
            />
            <span>Inject <code>.{activeGlyph.n}</code></span>
          </label>
          <div
            style={{
              display: 'inline-flex',
              borderRadius: 5,
              border: '1px solid rgba(128,128,128,0.32)',
              overflow: 'hidden',
            }}
          >
            <button
              type="button"
              onClick={() => setLiveMode(true)}
              style={{
                padding: '4px 10px',
                border: 0,
                fontSize: 12,
                cursor: 'pointer',
                background: liveMode ? 'var(--gui3-wb-button-background, #005fb8)' : 'transparent',
                color: liveMode ? 'var(--gui3-wb-button-foreground, #fff)' : 'inherit',
              }}
            >
              Try Controls
            </button>
            <button
              type="button"
              onClick={() => setLiveMode(false)}
              style={{
                padding: '4px 10px',
                border: 0,
                fontSize: 12,
                cursor: 'pointer',
                background: !liveMode ? 'var(--gui3-wb-button-background, #005fb8)' : 'transparent',
                color: !liveMode ? 'var(--gui3-wb-button-foreground, #fff)' : 'inherit',
              }}
            >
              Inspect Parts
            </button>
          </div>
        </div>
      </div>

      {/* 10 Fixture Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(430px, 1fr))', gap: 12 }}>
        {visibleFixtures.map((fix) => {
          const curStateId = stateBySlug[fix.metadata.slug] ?? fix.states[0]?.id ?? 'default';
          const curStateObj = fix.states.find((s) => s.id === curStateId) ?? fix.states[0];
          return (
            <section
              key={fix.metadata.slug}
              style={{
                borderRadius: 8,
                border: '1px solid rgba(128,128,128,0.24)',
                background: 'var(--gui3-wb-editor-background)',
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 13 }}>
                    <Icon name={fix.metadata.icon} tone="accent" />
                    <span>{fix.metadata.title}</span>
                  </div>
                  <div style={{ fontSize: 11.5, opacity: 0.88, marginTop: 2 }}>{fix.metadata.summary}</div>
                </div>
                <code style={{ fontSize: 10.5, opacity: 0.7, whiteSpace: 'nowrap' }}>{fix.metadata.slug}</code>
              </div>

              {/* 4-State Switcher Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {fix.states.map((st) => {
                  const active = st.id === curStateId;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStateBySlug((prev) => ({ ...prev, [fix.metadata.slug]: st.id }))}
                      title={`${st.trigger} — ${st.acceptance}`}
                      className="monaco-monospace"
                      style={{
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontSize: 10.5,
                        border: active
                          ? '1px solid var(--gui3-wb-focusBorder, #005fb8)'
                          : '1px solid rgba(128,128,128,0.26)',
                        background: active ? 'rgba(0,120,212,0.2)' : 'transparent',
                        color: 'inherit',
                        cursor: 'pointer',
                      }}
                    >
                      {st.id}
                    </button>
                  );
                })}
              </div>

              {/* Live Specimen Stage */}
              <div className="fixture-stage-box">{renderRichSpecimen(fix, curStateId)}</div>

              {/* Active State Acceptance Spec */}
              {curStateObj && (
                <div style={{ fontSize: 11, opacity: 0.82 }}>
                  <strong>Acceptance ({curStateObj.id}):</strong> {curStateObj.acceptance}
                </div>
              )}

              {/* Clickable Parts Blueprint Table */}
              <details open={!liveMode || focusedFixtureSlug === fix.metadata.slug}>
                <summary style={{ fontSize: 11.5, fontWeight: 600, cursor: 'pointer', opacity: 0.88 }}>
                  Parts Blueprint ({fix.parts.length} parts · click row to inspect glyph)
                </summary>
                <div style={{ overflowX: 'auto', marginTop: 6 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.24)', textAlign: 'left' }}>
                        <th style={{ padding: '3px 6px' }}>Part ID</th>
                        <th style={{ padding: '3px 6px' }}>Glyph</th>
                        <th style={{ padding: '3px 6px' }}>Grid</th>
                        <th style={{ padding: '3px 6px' }}>Role / Keyboard</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fix.parts.map((pt) => {
                        const pk = `${fix.metadata.slug}:${pt.id}`;
                        const isFocused = selectedPartKey === pk;
                        return (
                          <tr
                            key={pt.id}
                            onClick={() => handlePartClick(fix.metadata.slug, pt.id, pt.icon)}
                            style={{
                              cursor: 'pointer',
                              background: isFocused ? 'rgba(245,158,11,0.16)' : 'transparent',
                              borderBottom: '1px solid rgba(128,128,128,0.12)',
                            }}
                          >
                            <td className="monaco-monospace" style={{ padding: '4px 6px', fontWeight: 600 }}>
                              {pt.id}
                            </td>
                            <td style={{ padding: '4px 6px', whiteSpace: 'nowrap' }}>
                              <Icon name={pt.icon} size={14} /> <code>.{pt.icon}</code>
                            </td>
                            <td style={{ padding: '4px 6px', opacity: 0.82 }}>{pt.grid}</td>
                            <td style={{ padding: '4px 6px', opacity: 0.82 }}>
                              {pt.role} · <kbd>{pt.keyboard}</kbd>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </details>
            </section>
          );
        })}
      </div>
    </div>
  );
}
