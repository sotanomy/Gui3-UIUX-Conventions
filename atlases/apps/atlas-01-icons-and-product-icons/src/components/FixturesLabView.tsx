import React, { useState } from 'react';
import { Fact, Page, Readout, Section, Segmented, Sep, Toolbar } from '../../../../../packages/gui3-atlas-framework/core/inside-page';
import { GLYPH_BY_SLUG, type GlyphRecord } from '../data/icons1300Data';
import { GUI3_ICON_FIXTURES_10, type Gui3FixtureDefinition } from '../data/iconTemplates10Data';
import { Icon } from './Gui3Icon';

const FIXTURE_OPTIONS = GUI3_ICON_FIXTURES_10.map((f) => ({ value: f.metadata.slug, label: f.metadata.title }));

/** Fixtures page: a fixture list, the live specimen of the picked fixture in its picked state, and its parts table. */
export function FixturesLabView({
  activeGlyph,
  onSelectGlyphBySlug,
}: {
  activeGlyph: GlyphRecord;
  onSelectGlyphBySlug: (slug: string) => void;
}) {
  const [fixtureSlug, setFixtureSlug] = useState(GUI3_ICON_FIXTURES_10[0].metadata.slug);
  const [mode, setMode] = useState<'try' | 'inspect'>('try');
  const liveMode = mode === 'try';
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

  const fix = GUI3_ICON_FIXTURES_10.find((f) => f.metadata.slug === fixtureSlug) ?? GUI3_ICON_FIXTURES_10[0];
  const curStateId = stateBySlug[fix.metadata.slug] ?? fix.states[0]?.id ?? 'default';
  const curState = fix.states.find((s) => s.id === curStateId) ?? fix.states[0];
  const setState = (slug: string, st: string) => setStateBySlug((s) => ({ ...s, [slug]: st }));

  const handlePartClick = (slug: string, partId: string, iconSlug: string, cb?: () => void) => {
    setSelectedPartKey(`${slug}:${partId}`);
    if (GLYPH_BY_SLUG.has(iconSlug)) onSelectGlyphBySlug(iconSlug);
    if (liveMode && cb) cb();
  };

  const renderSpecimen = (f: Gui3FixtureDefinition, stateId: string) => {
    const slug = f.metadata.slug;
    const inj = (fallback: string) => (injectActive ? activeGlyph.n : fallback);
    const focused = (partId: string) => (selectedPartKey === `${slug}:${partId}` ? 'part-focused' : undefined);
    /** A clickable specimen part: a kit button with a data-part blueprint id. */
    const part = (partId: string, iconSlug: string, children: React.ReactNode, cb?: () => void, pressed?: boolean) => (
      <button
        type="button"
        data-part={partId}
        className={`ip-btn${focused(partId) ? ' part-focused' : ''}`}
        aria-pressed={pressed}
        onClick={() => handlePartClick(slug, partId, iconSlug, cb)}
      >
        {children}
      </button>
    );

    switch (slug) {
      case 'chip-register-db-inspector': {
        const bitSlices = [
          { range: '[31:24]', name: 'PAM_MODE', val: stateId === 'postsilicon-shmoo' ? '0x06' : '0x04', access: 'RW' },
          { range: '[23:16]', name: 'FFE_TAPS', val: '0x14', access: 'RW' },
          { range: '[15:8]', name: 'FEC_CONCAT', val: '0x01', access: 'RO' },
          { range: '[7:0]', name: 'LANE_RST_N', val: '0xFF', access: 'W1C' },
        ];
        const status: Record<string, [string, string, React.ComponentProps<typeof Icon>['tone']]> = {
          'uvm-ral-verify': ['sva-assertion-prop', 'SVA property pass · RAL desired = mirrored (0x0414_01FF)', 'success'],
          'openroad-pnr-sta': ['cts-htree-skew', 'WNS +0.142 ns · CTS skew 8.4 ps · DRC 0 · LVS clean', 'accent'],
          'postsilicon-shmoo': ['wafer-map-bin', 'VDD 0.68–0.88 V at 2.4 GHz shmoo window pass (98.7% yield)', 'warning'],
          'csr-rdl-spec': [
            'systemrdl-spec',
            `LINK_CTRL_0 at 0x4002_0100 · slice ${bitSlices[activeBitSlice].range} (${bitSlices[activeBitSlice].name})`,
            'accent',
          ],
        };
        const [stIcon, stText, stTone] = status[stateId] ?? status['csr-rdl-spec'];
        return (
          <>
            <span className="ip-row" style={{ flexWrap: 'wrap' }}>
              {part('reg-db-selector', 'register-database', <><Icon name={inj('register-database')} /> SystemRDL CSR DB</>, () => setState(slug, 'csr-rdl-spec'), stateId === 'csr-rdl-spec')}
              {part('ral-mirror-btn', 'uvm-ral-mirror', <><Icon name="uvm-ral-mirror" tone="accent" /> UVM RAL mirror</>, () => setState(slug, 'uvm-ral-verify'), stateId === 'uvm-ral-verify')}
              {part('pnr-sta-btn', 'sta-setup-hold', <><Icon name="sta-setup-hold" tone="success" /> OpenROAD PnR/STA</>, () => setState(slug, 'openroad-pnr-sta'), stateId === 'openroad-pnr-sta')}
              {part('shmoo-ate-btn', 'shmoo-plot-vdd-freq', <><Icon name="shmoo-plot-vdd-freq" tone="warning" /> ATE shmoo</>, () => setState(slug, 'postsilicon-shmoo'), stateId === 'postsilicon-shmoo')}
            </span>
            <div className="a01-cells ip-mono ip-small" role="group" aria-label="CSR bit slices">
              {bitSlices.map((bs, idx) => (
                <button key={bs.range} type="button" className="a01-cell" aria-pressed={activeBitSlice === idx} onClick={() => liveMode && setActiveBitSlice(idx)}>
                  <span className="ip-muted">
                    {bs.range} {bs.access}
                  </span>
                  <span>
                    {bs.name} = {bs.val}
                  </span>
                </button>
              ))}
            </div>
            <span className="ip-row ip-small ip-mono">
              <Icon name={stIcon} tone={stTone} />
              <span className="ip-grow ip-ellipsis">{stText}</span>
              <span className="ip-muted">0xF6D0–0xF70F MIT</span>
            </span>
          </>
        );
      }

      case 'gui3-knowledge-vault':
        return (
          <span className="ip-row" style={{ alignItems: 'stretch' }}>
            {part('vault-switcher-btn', 'vault-facet', <><Icon name={inj('vault-facet')} tone="accent" /> MIT vault</>, () => setState(slug, 'commercial-mit'))}
            <span
              data-part="spine-tabs-strip"
              className={`ip-row${focused('spine-tabs-strip') ? ' part-focused' : ''}`}
              style={{ gap: 'var(--ip-layout-space-1)' }}
              role="button"
              tabIndex={0}
              aria-pressed={stateId === 'sliding-spines'}
              onClick={() => handlePartClick(slug, 'spine-tabs-strip', 'stacked-spine-tabs', () => setState(slug, 'sliding-spines'))}
            >
              {['01-Spec', '02-RTL', '03-ADR'].map((sp) => (
                <span key={sp} className="a01-spine ip-small">
                  {sp}
                </span>
              ))}
            </span>
            <span className="ip-col ip-grow" style={{ gap: 'var(--ip-layout-space-3)' }}>
              <span className="ip-row" style={{ flexWrap: 'wrap' }}>
                {part('wikilink-pill', 'wikilink-brackets', <><Icon name="wikilink-brackets" tone="accent" /> <span className="ip-mono">[[SystemRDL-CSR-Map]]</span></>)}
                {part(
                  'canvas-graph-toggle',
                  stateId === 'local-graph' ? 'graph-local' : 'canvas-card-node',
                  <>
                    <Icon name={stateId === 'local-graph' ? 'graph-local' : 'canvas-card-node'} />
                    {stateId === 'local-graph' ? 'Two-hop local graph' : 'Spatial canvas'}
                  </>,
                  () => setState(slug, stateId === 'local-graph' ? 'spatial-canvas' : 'local-graph')
                )}
              </span>
              <span className="ip-small ip-muted">
                <Icon name="vault-sync-verified" tone="success" /> No restricted Obsidian assets · 25 MIT clean-room vault glyphs (0xF6B0–0xF6C8)
              </span>
            </span>
          </span>
        );

      case 'codeoss-compact-40px-toolbar': {
        const is530 = stateId === '530px-glyph-counts';
        const is320 = stateId === '320px-single-line';
        const popOpen = stateId === 'filter-popover-open';
        const activeRuleCount = Object.values(compactRules).filter(Boolean).length;
        return (
          <>
            <div className="ip-toolbar" style={{ maxWidth: is320 ? '40ch' : is530 ? '64ch' : '100%' }}>
              {!is320 && (
                <span className="ip-row">
                  <Icon name="table" tone="accent" /> RegTable
                </span>
              )}
              <span
                data-part="compact-search"
                className={`ip-input ip-row ip-grow${focused('compact-search') ? ' part-focused' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => handlePartClick(slug, 'compact-search', 'search')}
              >
                <Icon name={inj('search')} />
                <span className="ip-muted ip-ellipsis">Filter 1,300 rows…</span>
              </span>
              {part(
                'filter-trigger',
                'filter',
                <>
                  <Icon name="filter" />
                  {!is530 && !is320 && 'Filter'}
                  <span className="ip-count">{activeRuleCount}</span>
                </>,
                () => setState(slug, popOpen ? '1020px-full' : 'filter-popover-open'),
                popOpen
              )}
              {!is320 && part('sort-trigger', 'sort-precedence', <><Icon name="sort-precedence" />{!is530 && 'Sort'}</>)}
              {part('overflow-more', 'ellipsis', <Icon name="ellipsis" />)}
            </div>
            {popOpen && (
              <span className="ip-row" style={{ flexWrap: 'wrap' }}>
                {Object.entries(compactRules).map(([rk, rv]) => (
                  <label key={rk} className="ip-check">
                    <input type="checkbox" checked={rv} onChange={() => liveMode && setCompactRules((p) => ({ ...p, [rk]: !p[rk] }))} />
                    <span className="ip-mono">{rk}</span>
                  </label>
                ))}
                <span className="ip-small ip-muted">The table reflows to one column, no horizontal scroll.</span>
              </span>
            )}
          </>
        );
      }

      case 'marvell-odsp-link-console': {
        const modeMeta: Record<string, { icon: string; label: string; snr: string; ber: string; levels: number }> = {
          'pam6-448g-170gbd': { icon: 'eye-pam6', label: 'OIF 448G PAM6 (170 GBd, 5 eyes)', snr: '23.8 dB', ber: '1.2e-7 pre-FEC', levels: 6 },
          'pam4-ara-212g': { icon: 'eye-pam4', label: 'Marvell Ara 3 nm 1.6T PAM4 (106.25 GBd, 3 eyes)', snr: '26.4 dB', ber: '4.1e-9 pre-FEC', levels: 4 },
          'nrz-alaska-56g': { icon: 'eye-nrz', label: 'Alaska 56G NRZ retimer (1 eye)', snr: '31.2 dB', ber: '<1e-15', levels: 2 },
          'coherent-aquila-16qam': { icon: 'constellation-16qam', label: 'Aquila O-band coherent 16-QAM', snr: '21.6 dB OSNR', ber: '2.8e-6 CFEC', levels: 16 },
        };
        const cur = modeMeta[stateId] ?? modeMeta['pam6-448g-170gbd'];
        return (
          <span className="ip-row" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <button
              type="button"
              data-part="eye-scope"
              className={`a01-cell a01-dark${focused('eye-scope') ? ' part-focused' : ''}`}
              style={{ width: '14ch' }}
              onClick={() => handlePartClick(slug, 'eye-scope', cur.icon)}
            >
              <Icon name={inj(cur.icon)} size={28} tone="accent" />
              <span className="ip-mono ip-small">{cur.levels === 16 ? '4×4 I/Q' : `${cur.levels - 1} eyes`}</span>
            </button>
            <span className="ip-col ip-grow" style={{ gap: 'var(--ip-layout-space-3)' }}>
              <span>{cur.label}</span>
              <span className="ip-row" style={{ flexWrap: 'wrap' }}>
                {[
                  { p: 'host-xbar', icon: 'xbar-8x8', text: '8×8 crossbar' },
                  { p: 'ffe-stage', icon: 'dsp-ffe-taps', text: '24-tap FFE' },
                  { p: 'dfe-mlsd', icon: 'dsp-mlsd-trellis', text: 'RC + MLSD' },
                  { p: 'fec-stage', icon: 'fec-concatenated', text: 'Concatenated FEC' },
                ].map((st) => (
                  <React.Fragment key={st.p}>{part(st.p, st.icon, <><Icon name={st.icon} tone="accent" /> {st.text}</>)}</React.Fragment>
                ))}
              </span>
              <span className="ip-mono ip-small">
                SNR {cur.snr} · BER {cur.ber}
              </span>
            </span>
          </span>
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
          <>
            <span className="ip-row" style={{ flexWrap: 'wrap' }}>
              {part('module-form-factor', modIcon, <><Icon name={inj(modIcon)} tone="marvell" /> <span className="ip-mono">{stateId}</span></>)}
              {part('cmis-telemetry', 'cmis-i2c-telemetry', <><Icon name="cmis-i2c-telemetry" tone="success" /> CMIS 5.2 · TDECQ 1.4 dB · 0 uncorrected FEC</>)}
              {part(
                'loopback-menu',
                'loopback-host-line',
                <><Icon name="loopback-host-line" tone="accent" /> Loopback: {loopbackMode}</>,
                () => setLoopbackMode((m) => (m === 'none' ? 'host-near' : m === 'host-near' ? 'line-far' : 'none'))
              )}
            </span>
            <table className="ip-table" aria-label="Lane SNR">
              <thead>
                <tr>
                  {lanes.map((_, i) => (
                    <th key={i} scope="col" className="ip-num">
                      L{i}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {lanes.map((snr, i) => (
                    <td key={i} className="ip-num">
                      {snr.toFixed(1)}
                      <span className="ip-unit">dB</span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </>
        );
      }

      case 'codicon-action-toolbar': {
        const is12 = stateId === 'compact-12px';
        const menuOpen = stateId === 'menu-open';
        const sz = is12 ? 12 : 16;
        return (
          <>
            <span className="ip-row" style={stateId === 'hc-contrast' ? { outline: 'var(--ip-layout-focus-width) solid var(--ip-focus)' } : undefined}>
              {part('primary-run', 'play', <><Icon name={inj('play')} size={sz} tone="success" /> Run simulation</>)}
              {part('split-chevron', 'chevron-down-compact', <Icon name="chevron-down-compact" slot="compact" />, () => setState(slug, menuOpen ? 'default' : 'menu-open'), menuOpen)}
              <Sep />
              {part('alert-bell', 'bell-dot', <Icon name="bell-dot" size={sz} />)}
              {part('overflow-trigger', 'kebab-vertical', <Icon name="kebab-vertical" size={sz} />)}
            </span>
            {menuOpen && (
              <ul className="ip-list" aria-label="Run menu">
                <li>
                  <Icon name="debug-start" /> Run with UVM coverage
                </li>
                <li>
                  <Icon name="flame" /> Profile 1200-UPM wireframes
                </li>
              </ul>
            )}
          </>
        );
      }

      case 'ime-quickpick-palette': {
        const composing = stateId === 'ime-composing';
        const empty = stateId === 'empty-match';
        return (
          <div
            data-part="dialog-frame"
            className={`ip-col${focused('dialog-frame') ? ' part-focused' : ''}`}
            style={{ gap: 'var(--ip-layout-space-3)' }}
            onClick={() => handlePartClick(slug, 'dialog-frame', 'window')}
          >
            <span
              data-part="search-landmark"
              className={`ip-row${focused('search-landmark') ? ' part-focused' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                handlePartClick(slug, 'search-landmark', 'search');
              }}
            >
              <Icon name={inj('search')} />
              <input
                type="text"
                className={`ip-input ip-grow${composing ? ' a01-composing' : ''}`}
                value={empty ? 'zzz-nonexistent-glyph' : imeSimText}
                onChange={(e) => liveMode && setImeSimText(e.target.value)}
                aria-label="IME QuickPick simulation input"
              />
              <span className="ip-small ip-mono">{composing ? 'Composing (keyCode 229)' : 'Committed'}</span>
            </span>
            <span className="ip-small ip-muted">
              {empty
                ? 'No matching icons. Clear the query or press Escape.'
                : 'isComposing or keyCode 229 blocks Enter while a Vietnamese or CJK candidate is being picked.'}
            </span>
          </div>
        );
      }

      case 'tree-disclosure-row': {
        const collapsed = stateId === 'collapsed';
        return (
          <ul className="ip-list" aria-label="Tree disclosure specimen">
            <li
              data-part="disclosure-summary"
              className={focused('disclosure-summary')}
              aria-expanded={!collapsed}
              onClick={() =>
                handlePartClick(slug, 'disclosure-summary', collapsed ? 'folder' : 'folder-opened', () => setState(slug, collapsed ? 'expanded' : 'collapsed'))
              }
            >
              <Icon name={collapsed ? 'chevron-right-compact' : 'chevron-down-compact'} slot="compact" />
              <Icon name={collapsed ? 'folder' : 'folder-opened'} tone="accent" />
              <span>packages/gui3-icons</span>
            </li>
            {!collapsed &&
              [
                { icon: 'seti-package-json', file: 'package.json', meta: 'npm manifest' },
                { icon: 'seti-toml', file: 'Cargo.toml', meta: 'IconId(u32)' },
                { icon: 'seti-proto', file: 'csr_regdb.rdl', meta: '64 chip icons' },
              ].map((row, idx) => (
                <li
                  key={row.file}
                  data-part={idx === 0 ? 'seti-file-row' : undefined}
                  className={idx === 0 ? focused('seti-file-row') : undefined}
                  aria-selected={stateId === 'selected-row' && idx === 0}
                  style={{ paddingLeft: 'calc(var(--ip-layout-space-4) + var(--ip-layout-indent-size))' }}
                  onClick={() => idx === 0 && handlePartClick(slug, 'seti-file-row', row.icon)}
                >
                  <Icon name={row.icon} />
                  <span className="ip-grow">{row.file}</span>
                  <span className="ip-small ip-muted">{row.meta}</span>
                  {stateId === 'action-reveal' && <Icon name="edit-compact" slot="compact" />}
                </li>
              ))}
          </ul>
        );
      }

      case 'slot-density-inspector': {
        const slots = [
          { id: 'slot-activity', label: 'Activity rail', px: 24, slot: 'activity' as const, token: '--gui3-activity-icon-size', state: 'activity-24px' },
          { id: 'slot-tab', label: 'Editor tab', px: 16, slot: 'standard' as const, token: '--gui3-icon-size', state: 'wireframe-16px' },
          { id: 'slot-compact', label: 'Tab close', px: 12, slot: 'compact' as const, token: '--gui3-icon-compact-size', state: 'compact-12px' },
          { id: 'slot-status', label: 'Status bar', px: 14, slot: 'status' as const, token: '--gui3-icon-status-size', state: 'statusbar-14px' },
        ];
        return (
          <div className="a01-cells">
            {slots.map((sl) => (
              <button
                key={sl.id}
                type="button"
                data-part={sl.id}
                className={`a01-cell${sl.id === 'slot-activity' ? ' a01-dark' : ''}${focused(sl.id) ? ' part-focused' : ''}`}
                aria-pressed={stateId === sl.state}
                onClick={() => handlePartClick(slug, sl.id, activeGlyph.n, () => setState(slug, sl.state))}
              >
                <Icon name={activeGlyph.n} slot={sl.slot} size={sl.px} />
                <span className="ip-small">
                  {sl.label} <span className="ip-num">{sl.px}</span>
                </span>
                <span className="ip-mono ip-small ip-muted">{sl.token}</span>
              </button>
            ))}
          </div>
        );
      }

      case 'line-fill-dock-tabs':
      default: {
        const tabs = [
          { st: 'explorer-active', line: 'tab-compass-line', fill: 'tab-compass-fill', label: 'Compass' },
          { st: 'terminal-active', line: 'tab-terminal-line', fill: 'tab-terminal-fill', label: 'Terminal' },
          { st: 'beaker-active', line: 'tab-flask-line', fill: 'tab-flask-fill', label: 'Silicon lab' },
        ];
        const standby = stateId === 'power-standby';
        return (
          <>
            <span className="ip-row" style={{ flexWrap: 'wrap' }}>
              {tabs.map((tb) => {
                const isAct = stateId === tb.st;
                const ic = isAct ? tb.fill : tb.line;
                const pid = isAct ? 'dock-tab-active' : 'dock-tab-inactive';
                return (
                  <React.Fragment key={tb.st}>
                    {part(pid, ic, <><Icon name={ic} tone={isAct ? 'accent' : 'muted'} /> {tb.label}</>, () => setState(slug, tb.st), isAct)}
                  </React.Fragment>
                );
              })}
              <Sep />
              {part(
                'iec-power-switch',
                standby ? 'iec-sleep-mode' : 'iec-power-on',
                <>
                  <Icon name={standby ? 'iec-sleep-mode' : 'iec-power-on'} tone={standby ? 'warning' : 'success'} />
                  {standby ? 'IEC standby' : 'IEC power on'}
                </>,
                () => setState(slug, standby ? 'explorer-active' : 'power-standby')
              )}
              {part('figma-svg-drag', 'svg-drag-drop', <><Icon name="svg-drag-drop" /> SVG payload</>, () =>
                setCopiedSvgNotice(`Prepared the 16 × 16 SVG for .codicon-${activeGlyph.n}`)
              )}
            </span>
            {copiedSvgNotice && (
              <span className="ip-small" role="status">
                {copiedSvgNotice}
              </span>
            )}
          </>
        );
      }
    }
  };

  const selectedPart = selectedPartKey?.startsWith(`${fix.metadata.slug}:`) ? selectedPartKey.split(':')[1] : null;

  return (
    <Page label="Fixtures">
      <Toolbar
        label="Fixture actions"
        trailing={
          <label className="ip-check">
            <input type="checkbox" checked={injectActive} onChange={(e) => setInjectActive(e.target.checked)} />
            Use <span className="ip-mono">.{activeGlyph.n}</span>
          </label>
        }
      >
        <Segmented
          label="Click mode"
          value={mode}
          options={[
            { value: 'try', label: 'Try controls', icon: 'play' },
            { value: 'inspect', label: 'Inspect parts', icon: 'inspect' },
          ]}
          onChange={setMode}
        />
        <Sep />
        <Segmented label="Fixture state" value={curStateId} options={fix.states.map((s) => ({ value: s.id, label: s.id }))} onChange={(v) => setState(fix.metadata.slug, v)} />
      </Toolbar>
      <div className="ip-row ip-grow" style={{ alignItems: 'stretch', gap: 0 }}>
        <ul
          className="ip-list ip-scroll"
          role="listbox"
          aria-label="Fixtures"
          tabIndex={0}
          style={{ flex: '0 0 34ch', borderRight: 'var(--ip-layout-border-width) solid var(--ip-border)' }}
          onKeyDown={(e) => {
            const i = FIXTURE_OPTIONS.findIndex((o) => o.value === fixtureSlug);
            const n = e.key === 'ArrowDown' ? Math.min(FIXTURE_OPTIONS.length - 1, i + 1) : e.key === 'ArrowUp' ? Math.max(0, i - 1) : -1;
            if (n < 0) return;
            e.preventDefault();
            setFixtureSlug(FIXTURE_OPTIONS[n].value);
          }}
        >
          {GUI3_ICON_FIXTURES_10.map((f) => (
            <li
              key={f.metadata.slug}
              role="option"
              aria-selected={f.metadata.slug === fixtureSlug}
              className={f.metadata.slug === fixtureSlug ? 'ip-active' : undefined}
              onClick={() => setFixtureSlug(f.metadata.slug)}
              title={f.metadata.summary}
            >
              <Icon name={f.metadata.icon} />
              <span className="ip-ellipsis ip-grow">{f.metadata.title}</span>
              <span className="ip-count">{f.parts.length}</span>
            </li>
          ))}
        </ul>
        <div className={`ip-scroll ip-grow${liveMode ? '' : ' a01-inspect'}`}>
          <Section title="Specimen">
            <span className="ip-small ip-muted">{fix.metadata.summary}</span>
            <div className="a01-stage">{renderSpecimen(fix, curStateId)}</div>
            {curState && <Fact label="Acceptance" value={curState.acceptance} />}
            {curState && <Fact label="Trigger" value={curState.trigger} />}
          </Section>
          <Section title={`Parts (${fix.parts.length})`}>
            <table className="ip-table" aria-label="Parts">
              <thead>
                <tr>
                  <th scope="col">Part</th>
                  <th scope="col">Glyph</th>
                  <th scope="col">Grid</th>
                  <th scope="col">Role</th>
                  <th scope="col">Keyboard</th>
                </tr>
              </thead>
              <tbody>
                {fix.parts.map((pt) => (
                  <tr
                    key={pt.id}
                    aria-selected={selectedPart === pt.id}
                    className={selectedPart === pt.id ? 'part-focused' : undefined}
                    onClick={() => handlePartClick(fix.metadata.slug, pt.id, pt.icon)}
                  >
                    <td className="ip-mono">{pt.id}</td>
                    <td>
                      <Icon name={pt.icon} /> <span className="ip-mono">.{pt.icon}</span>
                    </td>
                    <td>{pt.grid}</td>
                    <td>{pt.role}</td>
                    <td className="ip-kbd">{pt.keyboard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        </div>
      </div>
      <Readout
        label="Fixture readout"
        items={[
          ['Fixtures', GUI3_ICON_FIXTURES_10.length],
          ['State', curStateId],
          ['Parts', fix.parts.length],
          ['Part', selectedPart ?? 'none'],
          ['Mode', liveMode ? 'Try controls' : 'Inspect parts'],
        ]}
      />
    </Page>
  );
}
