import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
// Read-only dependency on the Atlas frame: only its props and `.g3af-*` region class names are used.
import { AtlasFrame } from '../../gui3-atlas-framework/src/AtlasFrame.tsx';
import { Badge } from '@gui3/primitives';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/tree/styles.css';
import '@gui3/forms/styles.css';
import '@gui3/table/styles.css';
import '@gui3/charts/styles.css';
import '../src/styles.css';
import './flagship.css';
import { TelemetryPlate } from './telemetry.tsx';
import { MasterDetailShell, RegisterChartDetail, RegisterGrid, RegisterInspector, RegisterTree, useMasterDetailState } from '../src/index.ts';

const THEMES = ['dark', 'light', 'hc-dark', 'hc-light'] as const;
type Theme = (typeof THEMES)[number];

/** `?theme=dark|light|hc-dark|hc-light` or `#theme=...` / `#light`; dark by default. */
export function readTheme(search: string, hash: string): Theme {
  const fromQuery = new URLSearchParams(search).get('theme');
  const fromHash = new URLSearchParams(hash.replace(/^#/, '')).get('theme') ?? hash.replace(/^#/, '');
  const wanted = fromQuery ?? fromHash;
  return (THEMES as readonly string[]).includes(wanted) ? (wanted as Theme) : 'dark';
}

const ACTIVITIES = [
  { id: 'explorer', label: 'Register explorer', glyph: 'M3 5h6l2 2h10v12H3z' },
  { id: 'search', label: 'Search registers', glyph: 'M10 4a6 6 0 1 0 3.5 10.9l5.3 5.3 1.4-1.4-5.3-5.3A6 6 0 0 0 10 4z' },
  { id: 'trace', label: 'Rail traces', glyph: 'M3 17l5-6 4 4 4-8 5 6v2H3z' },
  { id: 'settings', label: 'Settings', glyph: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm-1-6h2l.5 3 2 1 2.7-1.5 1.4 1.4L18 8.9l1 2 3 .5v2l-3 .5-1 2 1.6 2.6-1.4 1.4-2.7-1.5-2 1-.5 3h-2l-.5-3-2-1-2.7 1.5-1.4-1.4L6 15.1l-1-2-3-.5v-2l3-.5 1-2L4.4 5.5l1.4-1.4L8.5 5.6l2-1z' },
] as const;

function App() {
  const theme = readTheme(location.search, location.hash);
  const telemetry = new URLSearchParams(location.search).get('view') === 'telemetry';
  const state = useMasterDetailState({ defaultSelectedId: 0 });
  const [width, setWidth] = useState(() => window.innerWidth);
  const [overrides, setOverrides] = useState<{ explorer?: boolean; inspector?: boolean }>({});
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => { document.documentElement.dataset.flagshipReady = 'true'; }, []);
  const explorerOpen = overrides.explorer ?? width >= 1200;
  const inspectorOpen = overrides.inspector ?? width >= 700;
  const { active } = state;
  const toggle = (id: string) => {
    if (id === 'explorer') setOverrides(o => ({ ...o, explorer: !(o.explorer ?? width >= 1200) }));
    else if (id === 'settings') setOverrides(o => ({ ...o, inspector: !(o.inspector ?? width >= 700) }));
  };
  return (
    <AtlasFrame
      theme={theme}
      density="compact"
      className="flagship"
      explorerOpen={explorerOpen}
      inspectorOpen={inspectorOpen}
      titlebar={<header><strong>GUI3 register workbench</strong><span>@gui3/patterns 0.1.0-alpha.2 · MasterDetail</span></header>}
      activitybar={
        <nav aria-label="Activity bar">
          {ACTIVITIES.map(a => (
            <button key={a.id} type="button" aria-label={a.label} title={a.label} aria-pressed={a.id === 'explorer' ? explorerOpen : a.id === 'settings' ? inspectorOpen : undefined} onClick={() => toggle(a.id)}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={a.glyph} fill="currentColor" /></svg>
            </button>
          ))}
        </nav>
      }
      explorer={
        <aside aria-label="Explorer">
          <h2>Explorer <Badge>{`${state.registers.length} regs`}</Badge></h2>
          <RegisterTree state={state} />
        </aside>
      }
      editor={
        <section aria-label="Editor">
          <div className="flagship-tab" role="tablist"><span role="tab" aria-selected="true">{telemetry ? 'rails.capture · telemetry' : active === null ? 'registers.map' : `registers.map · ${active.name}`}</span></div>
          {telemetry ? <TelemetryPlate /> : <div className="flagship-editor-body">
            <MasterDetailShell
              state={state}
              label="Register master detail"
              master={<RegisterGrid state={state} />}
              detail={active === null ? <p className="g3-md-empty" role="status">Select a register to chart its supply rails.</p> : <RegisterChartDetail register={active} />}
            />
          </div>}
        </section>
      }
      inspector={
        <aside aria-label="Inspector">
          <h2>Inspector</h2>
          <RegisterInspector state={state} />
        </aside>
      }
      statusbar={
        <footer>
          <span>{active === null ? 'No register selected' : `ID ${active.id} · ${active.name} · ${active.address} · ${active.access}`}</span>
          <span>{theme} · compact</span>
        </footer>
      }
    />
  );
}

createRoot(document.getElementById('root')!).render(<App />);
