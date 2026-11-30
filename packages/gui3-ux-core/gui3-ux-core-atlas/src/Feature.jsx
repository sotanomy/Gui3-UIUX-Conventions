import React, { useState, useRef } from 'react';
import { Button, Glyph, IconButton, copyText } from './ui.jsx';
import IconLab from './specimens/icons.jsx';
import InteractionLab from './specimens/interactions.jsx';
import OverlayLab from './specimens/overlays.jsx';
import { files, source } from 'atlas:source';
function CodeView({ text }) {
  const bits = text.split(
    /(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:import|from|export|const|let|function|return|if|else|true|false|null|new|try|finally|throw|undefined)\b)/g
  );
  return (
    <pre className="code-view" tabIndex="0">
      <code>
        {bits.map((s, i) =>
          i % 2 ? (
            <span
              key={i}
              className={
                s.startsWith('//')
                  ? 'comment'
                  : /^["']/.test(s)
                    ? 'literal'
                    : 'keyword'
              }
            >
              {s}
            </span>
          ) : (
            s
          )
        )}
      </code>
    </pre>
  );
}
export default function Feature({
  entry,
  emit,
  report,
  theme,
  density,
  inspectPart,
  tab,
  setTab,
}) {
  const [mode, setMode] = useState('Try controls'),
    [which, setWhich] = useState('Usage example'),
    [reset, setReset] = useState(0),
    [copied, setCopied] = useState('');
  const box = useRef(null);
  const tabs = ['Playground', 'API reference', 'Source'];
  const snippet =
    which === 'Usage example' ? entry.example : source[files[entry.id]];
  const Lab =
    entry.group === 'icons'
      ? IconLab
      : entry.group === 'overlays'
        ? OverlayLab
        : InteractionLab;
  function part(e) {
    if (mode !== 'Inspect parts') return;
    e.preventDefault();
    e.stopPropagation();
    const el =
      e.target.closest('button,input,select,textarea,a,[role]') ??
      e.target.closest('svg,div,span');
    if (!el || !box.current.contains(el)) return;
    box.current
      .querySelector('[data-part-selected]')
      ?.removeAttribute('data-part-selected');
    el.setAttribute('data-part-selected', '');
    const rect = el.getBoundingClientRect();
    inspectPart({
      Element: el.tagName.toLowerCase(),
      Role:
        el.getAttribute('role') ??
        {
          BUTTON: 'button',
          INPUT: 'input',
          SELECT: 'combobox',
          SVG: 'graphic',
        }[el.tagName] ??
        '—',
      Label: (
        el.getAttribute('aria-label') ||
        el.getAttribute('title') ||
        el.textContent ||
        '—'
      )
        .trim()
        .slice(0, 90),
      Bounds: Math.round(rect.width) + ' × ' + Math.round(rect.height),
    });
  }
  function changeMode(v) {
    setMode(v);
    if (v === 'Try controls') {
      box.current
        ?.querySelector('[data-part-selected]')
        ?.removeAttribute('data-part-selected');
      inspectPart(null);
    }
  }
  return (
    <>
      <div className="page-tabs" role="tablist" aria-label="Feature views">
        {tabs.map((name, i) => (
          <Button
            key={name}
            role="tab"
            id={'ftab-' + i}
            aria-selected={tab === name}
            tabIndex={tab === name ? 0 : -1}
            aria-controls="feature-panel"
            onKeyDown={(e) => {
              const next =
                e.key === 'ArrowRight'
                  ? (i + 1) % 3
                  : e.key === 'ArrowLeft'
                    ? (i + 2) % 3
                    : e.key === 'Home'
                      ? 0
                      : e.key === 'End'
                        ? 2
                        : -1;
              if (next >= 0) {
                e.preventDefault();
                setTab(tabs[next]);
                e.currentTarget.parentElement.children[next].focus();
              }
            }}
            onClick={() => setTab(name)}
          >
            <Glyph name={['play', 'book', 'code'][i]} size={14} />
            {name}
          </Button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="feature-panel"
        aria-labelledby={'ftab-' + tabs.indexOf(tab)}
      >
        {tab === 'Playground' && (
          <>
            <section className="stage-frame">
              <div className="frame-title">
                <h2>
                  <i className={'family-dot ' + entry.group} />
                  Live specimen
                </h2>
                <div className="inline">
                  <select
                    aria-label="Specimen mode"
                    value={mode}
                    onChange={(e) => changeMode(e.target.value)}
                  >
                    {['Try controls', 'Inspect parts'].map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                  <IconButton
                    icon="debug-restart"
                    label="Reset specimen"
                    onClick={() => {
                      setReset((r) => r + 1);
                      inspectPart(null);
                      emit('reset', entry.title);
                    }}
                  />
                </div>
              </div>
              {mode === 'Inspect parts' && (
                <p className="inspect-hint">
                  Select a part of the specimen to inspect its element,
                  accessible label and bounds.
                </p>
              )}
              <div
                className="stage-content"
                ref={box}
                data-inspecting={mode === 'Inspect parts'}
                onClickCapture={part}
              >
                <Lab
                  key={entry.id + '-' + reset}
                  id={entry.id}
                  emit={emit}
                  report={report}
                  theme={theme}
                  density={density}
                />
              </div>
            </section>
            <section className="behavior-section">
              <div className="section-top">
                <h2>States &amp; behavior</h2>
                <span>{entry.states.length} states</span>
              </div>
              <dl className="state-list">
                {entry.states.map((s) => (
                  <React.Fragment key={s.name}>
                    <dt>{s.name}</dt>
                    <dd>{s.description}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </section>
          </>
        )}
        {tab === 'API reference' && (
          <div className="reference-body">
            <div className="section-top">
              <h2>Signature</h2>
              <code>{entry.entry}</code>
            </div>
            <CodeView text={entry.signature} />
            <h2>Parameters</h2>
            <div className="table-scroll">
              <table className="api-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Behavior</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.params.map((p) => (
                    <tr key={p.name}>
                      <td>
                        <code>{p.name}</code>
                      </td>
                      <td>
                        <code>{p.type}</code>
                      </td>
                      <td>{p.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {entry.keys.length > 0 && (
              <>
                <h2>Keyboard interaction</h2>
                <dl className="state-list">
                  {entry.keys.map((k, i) => (
                    <React.Fragment key={i}>
                      <dt>
                        <kbd>{k.key}</kbd>
                      </dt>
                      <dd>{k.action}</dd>
                    </React.Fragment>
                  ))}
                </dl>
              </>
            )}
          </div>
        )}
        {tab === 'Source' && (
          <div className="source-body">
            <div className="code-head">
              <select
                value={which}
                aria-label="Source selection"
                onChange={(e) => {
                  setWhich(e.target.value);
                  setCopied('');
                }}
              >
                <option>Usage example</option>
                <option>Package implementation</option>
              </select>
              <Button
                className="quiet"
                onClick={async () => {
                  const ok = await copyText(snippet);
                  setCopied(ok ? 'Copied' : 'Select the code to copy');
                  emit('copy', which);
                }}
              >
                <Glyph name="copy" size={14} />
                {copied || 'Copy code'}
              </Button>
            </div>
            <div className="file-caption">
              <Glyph name="file-code" size={14} />
              {which === 'Usage example'
                ? entry.id + ' · usage'
                : '@gui3/ux-core/src/' + files[entry.id]}
            </div>
            <CodeView text={snippet} />
          </div>
        )}
      </div>
    </>
  );
}
