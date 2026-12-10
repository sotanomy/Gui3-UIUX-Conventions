import React, { useId, useRef, useState } from 'react';
import { Button, Glyph } from '../ui.jsx';
import references from './references.json';
import './references.css';

const initial =
  references.find(({ app }) => /photoshop/i.test(app)) ?? references[0];
const families = [...new Set(references.map((item) => item.family))].sort(
  (a, b) =>
    a === b
      ? 0
      : a === initial?.family
        ? -1
        : b === initial?.family
          ? 1
          : a.localeCompare(b)
);

export default function DesignReferences({ navigate }) {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState('');
  const [chosenApp, setChosenApp] = useState(initial?.app);
  const search = useRef(null);
  const groupName = useId();
  const demoLabel = useId();

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = references.filter((item) => {
    if (family && item.family !== family) return false;
    const text = [item.app, item.family, item.pattern, item.use]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  const groups = families
    .map((name) => ({
      name,
      items: matches
        .filter((item) => item.family === name)
        .sort((a, b) => a.app.localeCompare(b.app)),
    }))
    .filter(({ items }) => items.length);
  const selected =
    matches.find((item) => item.app === chosenApp) ?? groups[0]?.items[0];

  function reset() {
    setQuery('');
    setFamily('');
    search.current?.focus();
  }

  return (
    <div className="design-references">
      <div className="ref-controls">
        <label className="ref-field">
          <span>Search references</span>
          <input
            ref={search}
            type="search"
            placeholder="App or interaction…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="ref-field">
          <span>Filter by family</span>
          <select
            value={family}
            onChange={(event) => setFamily(event.target.value)}
          >
            <option value="">All families</option>
            {families.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <Button
          className="ref-action"
          disabled={!family && !query}
          onClick={reset}
        >
          Reset filters
        </Button>
      </div>
      <div className="ref-summary">
        <span role="status" aria-label="Reference count">
          {matches.length} of {references.length} references
        </span>
      </div>
      {selected ? (
        <div className="ref-browser">
          <div
            className="ref-index"
            role="radiogroup"
            aria-label="Choose a reference"
          >
            {groups.map(({ name, items }) => (
              <div className="ref-group" key={name}>
                <p>
                  {name} <span>{items.length}</span>
                </p>
                {items.map((item) => (
                  <label className="ref-row" key={item.app}>
                    <input
                      type="radio"
                      name={groupName}
                      checked={selected.app === item.app}
                      onChange={() => setChosenApp(item.app)}
                    />
                    <span>{item.app}</span>
                  </label>
                ))}
              </div>
            ))}
          </div>
          <label className="ref-field ref-picker">
            <span>Choose a reference</span>
            <select
              value={selected.app}
              onChange={(event) => setChosenApp(event.target.value)}
            >
              {groups.map(({ name, items }) => (
                <optgroup label={name} key={name}>
                  {items.map(({ app }) => (
                    <option key={app}>{app}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <article
            className="ref-detail"
            aria-label={selected.app + ' reference'}
          >
            <header>
              <span>{selected.family}</span>
              <h2>{selected.app}</h2>
            </header>
            <div>
              <h3>Observed workflow</h3>
              <p>{selected.pattern}</p>
              {selected.caveat && (
                <p className="ref-caveat">{selected.caveat}</p>
              )}
              {selected.url && (
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={'Official source for ' + selected.app}
                >
                  Official source <Glyph name="link-external" size={13} />
                </a>
              )}
            </div>
            <div>
              <h3>Possible GUI3 use</h3>
              <p>{selected.use}</p>
            </div>
            {selected.demo && (
              <footer className="ref-demo">
                <span id={demoLabel}>{selected.demo.label}</span>
                <Button
                  className="ref-action"
                  aria-describedby={demoLabel}
                  onClick={() => navigate(selected.demo.route)}
                >
                  Try in the Atlas
                </Button>
              </footer>
            )}
          </article>
        </div>
      ) : (
        <div className="ref-empty">
          <h2>No matching references</h2>
          <p>Clear a filter or try another app or interaction.</p>
        </div>
      )}
    </div>
  );
}
