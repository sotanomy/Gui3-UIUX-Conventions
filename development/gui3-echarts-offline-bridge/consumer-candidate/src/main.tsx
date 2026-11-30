import { useEffect, useMemo, useState, version as reactVersion } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ChartsEngineProvider,
  LineChart,
  Sparkline,
  type ChartRenderer,
  type EChartsRuntimeLike,
  type PointId,
} from '@gui3/charts';
import * as candidateBridge from 'echarts';
import * as baselineBridge560 from 'echarts-baseline-560';
import { FIXTURE_CASES, type BridgeFixtureCase } from './fixture-cases.js';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/charts/styles.css';

const THEMES = [
  { id: 'light', label: 'GitHub Light Default' },
  { id: 'dark', label: 'One Dark Pro' },
  { id: 'hc-light', label: 'High Contrast Light' },
  { id: 'hc-dark', label: 'High Contrast Dark' },
] as const;

const DENSITIES = [
  { id: 'compact', label: 'Compact' },
  { id: 'comfortable', label: 'Comfortable' },
  { id: 'touch', label: 'Touch' },
] as const;

const VIEWS = [
  { id: 'compare', label: 'After (5.6.1) vs Before (5.6.0)' },
  { id: 'candidate', label: 'Candidate only (5.6.1)' },
  { id: 'baseline', label: 'Original baseline only (5.6.0)' },
] as const;

type ViewMode = (typeof VIEWS)[number]['id'];

function readInitialParams() {
  const params = new URLSearchParams(window.location.search);
  const caseId = params.get('case') || FIXTURE_CASES[0].id;
  const matchedCase = FIXTURE_CASES.find((c) => c.id === caseId) ?? FIXTURE_CASES[0];
  const renderer: ChartRenderer = params.get('renderer') === 'canvas' ? 'canvas' : 'svg';
  const theme = params.get('theme') || document.body.getAttribute('data-gui3-theme') || 'light';
  const density = params.get('density') || document.body.getAttribute('data-gui3-density') || 'compact';
  const rawView = params.get('view');
  const view: ViewMode =
    rawView === 'candidate' || rawView === 'baseline' || rawView === 'compare' ? rawView : 'compare';
  const showPointsParam = params.get('showPoints');
  const showPoints: 'auto' | 'always' | 'never' =
    showPointsParam === 'never' || showPointsParam === 'always' ? showPointsParam : 'auto';
  return { matchedCase, renderer, theme, density, view, showPoints };
}

declare global {
  interface Window {
    __GUI3_F1_FIXTURE__?: {
      setCase: (id: string) => void;
      setRenderer: (r: ChartRenderer) => void;
      setTheme: (t: string) => void;
      setDensity: (d: string) => void;
      setView: (v: ViewMode) => void;
      setShowPoints: (sp: 'auto' | 'always' | 'never') => void;
      getCases: () => readonly BridgeFixtureCase[];
      candidateVersion: string;
      baselineVersion: string;
    };
  }
}

function FixtureApp() {
  const init = useMemo(() => readInitialParams(), []);
  const [activeCaseId, setActiveCaseId] = useState<string>(init.matchedCase.id);
  const [renderer, setRenderer] = useState<ChartRenderer>(init.renderer);
  const [theme, setTheme] = useState<string>(init.theme);
  const [density, setDensity] = useState<string>(init.density);
  const [view, setView] = useState<ViewMode>(init.view);
  const [showPoints, setShowPoints] = useState<'auto' | 'always' | 'never'>(init.showPoints);
  const [selectedPointId, setSelectedPointId] = useState<PointId | null>(0);

  const activeCase = useMemo(
    () => FIXTURE_CASES.find((c) => c.id === activeCaseId) ?? FIXTURE_CASES[0],
    [activeCaseId]
  );

  useEffect(() => {
    document.body.setAttribute('data-gui3-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.body.setAttribute('data-gui3-density', density);
  }, [density]);

  useEffect(() => {
    const root = document.body;
    const obs = new MutationObserver(() => {
      const nextTheme = root.getAttribute('data-gui3-theme') || 'light';
      const nextDensity = root.getAttribute('data-gui3-density') || 'compact';
      setTheme((prev) => (prev === nextTheme ? prev : nextTheme));
      setDensity((prev) => (prev === nextDensity ? prev : nextDensity));
    });
    obs.observe(root, { attributes: true, attributeFilter: ['data-gui3-theme', 'data-gui3-density'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    window.__GUI3_F1_FIXTURE__ = {
      setCase: setActiveCaseId,
      setRenderer,
      setTheme: (t: string) => {
        document.body.setAttribute('data-gui3-theme', t);
        setTheme(t);
      },
      setDensity: (d: string) => {
        document.body.setAttribute('data-gui3-density', d);
        setDensity(d);
      },
      setView,
      setShowPoints,
      getCases: () => FIXTURE_CASES,
      candidateVersion: candidateBridge.version,
      baselineVersion: baselineBridge560.version,
    };
  }, []);

  const showCandidate = view === 'compare' || view === 'candidate';
  const showBaseline = view === 'compare' || view === 'baseline';

  return (
    <main className="fixture-shell">
      <header className="fixture-header">
        <div className="fixture-title-group">
          <h1>N11 Offline SVG Bridge · F-1 Isolated Sample Verification</h1>
          <p className="fixture-subtitle">
            Standalone packed <code>@gui3/charts@0.1.0</code> consumer (zero <code>@gui3/table</code> imports) comparing candidate{' '}
            <code>@gui3/echarts-offline-bridge@5.6.1</code> (<code>{candidateBridge.version}</code>) against baseline{' '}
            <code>@gui3/echarts-offline-bridge@5.6.0</code> (<code>{baselineBridge560.version}</code>).
          </p>
        </div>

        <div className="fixture-controls" role="group" aria-label="Fixture controls">
          <label className="fixture-field">
            <span>Series case</span>
            <select
              className="fixture-select"
              aria-label="Series case"
              value={activeCase.id}
              onChange={(e) => setActiveCaseId(e.target.value)}
            >
              {FIXTURE_CASES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="fixture-field">
            <span>View</span>
            <select
              className="fixture-select"
              aria-label="Comparison view"
              value={view}
              onChange={(e) => setView(e.target.value as ViewMode)}
            >
              {VIEWS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>

          <label className="fixture-field">
            <span>Renderer</span>
            <select
              className="fixture-select"
              aria-label="Renderer"
              value={renderer}
              onChange={(e) => setRenderer(e.target.value as ChartRenderer)}
            >
              <option value="svg">SVG</option>
              <option value="canvas">Canvas</option>
            </select>
          </label>

          <label className="fixture-field">
            <span>Theme</span>
            <select
              className="fixture-select"
              aria-label="Theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <label className="fixture-field">
            <span>Density</span>
            <select
              className="fixture-select"
              aria-label="Density"
              value={density}
              onChange={(e) => setDensity(e.target.value)}
            >
              {DENSITIES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <section className="fixture-case-banner" aria-label="Active case metadata" data-testid="active-case-meta">
        <div className="fixture-meta-row">
          <strong>Case ID:</strong> <code data-testid="active-case-id">{activeCase.id}</code>
          <span>·</span>
          <strong>Values:</strong> <code data-testid="active-case-values">{JSON.stringify(activeCase.values)}</code>
          <span>·</span>
          <strong>Isolated indices:</strong>{' '}
          <code data-testid="active-isolated-indices">{JSON.stringify(activeCase.expectedIsolatedIndices)}</code>
          <span>·</span>
          <strong>Null indices:</strong>{' '}
          <code data-testid="active-null-indices">{JSON.stringify(activeCase.expectedNullIndices)}</code>
        </div>
        <p className="fixture-note">{activeCase.note}</p>
      </section>

      <section className="fixture-grid" aria-label="Before and after chart comparison">
        {showCandidate && (
          <article className="fixture-panel" data-testid="panel-after-561" data-bridge-version={candidateBridge.version}>
            <div className="fixture-panel-head">
              <span className="fixture-badge fixture-badge-pass">After · Candidate 5.6.1</span>
              <code className="fixture-engine-tag">{candidateBridge.version}</code>
              <span className="fixture-spark-wrap" data-testid="sparkline-after-561">
                <Sparkline
                  label={`${activeCase.seriesLabel} inline sparkline`}
                  seriesId={activeCase.seriesId}
                  values={activeCase.values}
                  x={activeCase.x}
                  pointIds={activeCase.pointIds}
                  renderer={renderer}
                />
              </span>
            </div>
            {/* Unwrapped LineChart exercises the default packed 'echarts' peer resolution (5.6.1-gui3-offline-bridge) */}
            <LineChart
              title={activeCase.title}
              summary={activeCase.summary}
              renderer={renderer}
              showPoints={showPoints}
              x={activeCase.x}
              pointIds={activeCase.pointIds}
              activePointId={selectedPointId}
              series={[
                {
                  id: activeCase.seriesId,
                  label: activeCase.seriesLabel,
                  values: activeCase.values,
                },
              ]}
              onCommand={(cmd) => {
                if (cmd.type === 'selectPoint' || cmd.type === 'focusPoint') {
                  setSelectedPointId(cmd.pointId);
                }
              }}
            />
          </article>
        )}

        {showBaseline && (
          <article className="fixture-panel" data-testid="panel-before-560" data-bridge-version={baselineBridge560.version}>
            <div className="fixture-panel-head">
              <span className="fixture-badge fixture-badge-base">Before · Original 5.6.0</span>
              <code className="fixture-engine-tag">{baselineBridge560.version}</code>
              <span className="fixture-spark-wrap" data-testid="sparkline-before-560">
                <ChartsEngineProvider engine={baselineBridge560 as unknown as EChartsRuntimeLike}>
                  <Sparkline
                    label={`${activeCase.seriesLabel} baseline sparkline`}
                    seriesId={activeCase.seriesId}
                    values={activeCase.values}
                    x={activeCase.x}
                    pointIds={activeCase.pointIds}
                    renderer={renderer}
                  />
                </ChartsEngineProvider>
              </span>
            </div>
            <ChartsEngineProvider engine={baselineBridge560 as unknown as EChartsRuntimeLike}>
              <LineChart
                title={activeCase.title}
                summary={activeCase.summary}
                renderer={renderer}
                showPoints={showPoints}
                x={activeCase.x}
                pointIds={activeCase.pointIds}
                activePointId={selectedPointId}
                series={[
                  {
                    id: activeCase.seriesId,
                    label: activeCase.seriesLabel,
                    values: activeCase.values,
                  },
                ]}
              />
            </ChartsEngineProvider>
          </article>
        )}
      </section>

      <footer className="fixture-footer">
        <p className="fixture-runtime" data-testid="fixture-runtime">
          {`@gui3/charts 0.1.0 (unchanged c549f18e…) · ${renderer.toUpperCase()} renderer · React ${reactVersion} · candidate echarts=${candidateBridge.version} (@gui3/echarts-offline-bridge@5.6.1) · baseline=${baselineBridge560.version} (@gui3/echarts-offline-bridge@5.6.0)`}
        </p>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<FixtureApp />);
