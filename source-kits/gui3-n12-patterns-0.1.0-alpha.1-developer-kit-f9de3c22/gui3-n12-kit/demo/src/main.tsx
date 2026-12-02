import { useCallback, useEffect, useState, version as reactVersion } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Select, ToggleButton } from '@gui3/primitives';
import {
  MasterDetail,
  type MasterDetailDockMode,
  type MasterDetailStateSnapshot,
} from '@gui3/patterns';
import { version as echartsVersion } from 'echarts';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';
import '@gui3/tree/styles.css';
import '@gui3/forms/styles.css';
import '@gui3/table/styles.css';
import '@gui3/charts/styles.css';
import '@gui3/patterns/styles.css';
import './demo.css';

const THEMES = [
  { id: 'light', label: 'GitHub Light Default' },
  { id: 'dark', label: 'One Dark Pro' },
  { id: 'hc-light', label: 'High Contrast Light' },
  { id: 'hc-dark', label: 'High Contrast Dark' },
] as const;

const DENSITIES = [
  { id: 'compact', label: 'Compact (22/32/28/40)' },
  { id: 'comfortable', label: 'Comfortable (32/36/32/44)' },
  { id: 'touch', label: 'Touch (44/44/44/52)' },
] as const;

function readInitialParam(key: string, fallback: string): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get(key) || fallback;
  } catch {
    return fallback;
  }
}

declare global {
  interface Window {
    __GUI3_N12_SNAPSHOT__?: MasterDetailStateSnapshot;
    __GUI3_N12_OPEN_AUX__?: () => Window | null;
  }
}

function mountIntoDocument(targetDoc: Document) {
  const rootEl = targetDoc.getElementById('root');
  if (!rootEl) return;

  function DemoApp() {
    const [theme, setTheme] = useState<string>(() =>
      targetDoc === window.document
        ? readInitialParam('theme', targetDoc.body.getAttribute('data-gui3-theme') || 'light')
        : targetDoc.body.getAttribute('data-gui3-theme') || 'light'
    );
    const [density, setDensity] = useState<string>(() =>
      targetDoc === window.document
        ? readInitialParam('density', targetDoc.body.getAttribute('data-gui3-density') || 'compact')
        : targetDoc.body.getAttribute('data-gui3-density') || 'compact'
    );
    const [initialDock] = useState<MasterDetailDockMode>(() => {
      const raw = targetDoc === window.document ? readInitialParam('dock', 'auto') : 'auto';
      return raw === 'split' || raw === 'drawer' ? raw : 'auto';
    });
    const [initialSelected] = useState<number>(() => {
      const raw = targetDoc === window.document ? readInitialParam('selected', '0') : '0';
      const parsed = Number(raw);
      return Number.isInteger(parsed) && parsed >= 0 ? parsed : 0;
    });
    const [hostOverride, setHostOverride] = useState<boolean>(false);

    useEffect(() => {
      targetDoc.body.setAttribute('data-gui3-theme', theme);
    }, [theme]);

    useEffect(() => {
      targetDoc.body.setAttribute('data-gui3-density', density);
    }, [density]);

    useEffect(() => {
      if (hostOverride) {
        targetDoc.body.style.setProperty('--vscode-editor-background', '#f8fafc');
        targetDoc.body.style.setProperty('--vscode-sideBar-background', '#eef2f6');
      } else {
        targetDoc.body.style.removeProperty('--vscode-editor-background');
        targetDoc.body.style.removeProperty('--vscode-sideBar-background');
      }
    }, [hostOverride]);

    const openSecondaryWindow = useCallback(() => {
      const win = targetDoc.defaultView;
      if (!win) return null;
      const aux = win.open('', '_blank', 'width=960,height=640');
      if (!aux) return null;
      aux.document.open();
      aux.document.write(
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MasterDetail Secondary Window · GUI3</title></head><body class="gui3-root" data-gui3-theme="' +
          theme +
          '" data-gui3-density="' +
          density +
          '"><div id="root"></div></body></html>'
      );
      aux.document.close();
      for (const styleNode of Array.from(targetDoc.querySelectorAll('style'))) {
        const clone = aux.document.createElement('style');
        clone.textContent = styleNode.textContent;
        aux.document.head.appendChild(clone);
      }
      mountIntoDocument(aux.document);
      return aux;
    }, [theme, density]);

    useEffect(() => {
      if (targetDoc === window.document) {
        window.__GUI3_N12_OPEN_AUX__ = openSecondaryWindow;
      }
    }, [openSecondaryWindow]);

    return (
      <main className="n12-demo-shell" data-route-key="n12-master-detail-0.1.0-alpha.1">
        <header className="n12-demo-header">
          <div className="n12-demo-title-wrap">
            <h1 className="n12-demo-title">GUI3 N12 · @gui3/patterns MasterDetail (0.1.0-alpha.1)</h1>
            <p className="n12-demo-subtitle">
              Select registers from Tree or Grid, edit N09 fields (first Escape reverts draft; second Escape returns focus to invoking control), or open Row 0/1 SVG History.
            </p>
          </div>
          <div className="n12-demo-controls" role="group" aria-label="Workbench profile controls">
            <label className="n12-demo-control">
              <span>Theme</span>
              <Select
                aria-label="Theme"
                data-testid="demo-theme-select"
                value={theme}
                onCommand={(cmd) => setTheme(cmd.value)}
              >
                {THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </label>

            <label className="n12-demo-control">
              <span>Density</span>
              <Select
                aria-label="Density"
                data-testid="demo-density-select"
                value={density}
                onCommand={(cmd) => setDensity(cmd.value)}
              >
                {DENSITIES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </Select>
            </label>

            <ToggleButton
              pressed={hostOverride}
              data-testid="demo-vscode-override-btn"
              onCommand={() => setHostOverride((v) => !v)}
            >
              --vscode-* Override
            </ToggleButton>

            {targetDoc === window.document && (
              <Button
                data-testid="demo-open-aux-window-btn"
                onCommand={() => {
                  openSecondaryWindow();
                }}
              >
                Secondary Window
              </Button>
            )}
          </div>
        </header>

        <div className="n12-demo-main">
          <MasterDetail
            label="SoC Register MasterDetail"
            initialSelectedId={initialSelected}
            defaultDockMode={initialDock}
            chartRenderer="svg"
            onStateSnapshot={(snap) => {
              const win = targetDoc.defaultView as Window | null;
              if (win) win.__GUI3_N12_SNAPSHOT__ = snap;
            }}
          />
        </div>

        <p className="n12-demo-meta" data-testid="demo-runtime-provenance">
          {`@gui3/patterns 0.1.0-alpha.1 · @gui3/containers 0.1.0-alpha.3 · @gui3/tree 0.1.0-alpha.1 · @gui3/forms 0.1.0-alpha.1 · @gui3/table 0.1.0-alpha.2 · @gui3/charts 0.1.0 · SVG renderer · React ${reactVersion} · offline ECharts bridge (${echartsVersion})`}
        </p>
      </main>
    );
  }

  createRoot(rootEl).render(<DemoApp />);
}

mountIntoDocument(window.document);
