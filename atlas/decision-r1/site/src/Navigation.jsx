import React, { useState, useEffect, useRef } from 'react';
import { Button, Glyph, IconButton } from './ui.jsx';
import { packageAtlases, studyPages } from './atlasPages.js';
export const groupGlyph = {
  input: 'symbol-key',
  overlays: 'layers',
  pointer: 'cursor',
  icons: 'symbol-misc',
};
export function Explorer({
  groups,
  entries,
  route,
  navigate,
  saved,
  close,
  mobile,
  searchRef,
}) {
  const [query, setQuery] = useState(''),
    [folded, setFolded] = useState([]);
  const term = query.toLowerCase().trim();
  const rows = entries.filter((e) =>
    (e.title + ' ' + e.id + ' ' + e.group + ' ' + e.description)
      .toLowerCase()
      .includes(term)
  );
  const link = (id) => {
    navigate(id);
    close();
  };
  return (
    <aside
      id="atlas-explorer"
      className="explorer"
      aria-label="Feature explorer"
    >
      <div className="pane-head">
        <span>Explorer</span>
        {mobile ? (
          <IconButton icon="close" label="Close explorer" onClick={close} />
        ) : (
          <Glyph name="list-tree" size={14} />
        )}
      </div>
      <label className="filter-box">
        <Glyph name="filter" size={14} />
        <input
          ref={searchRef}
          type="search"
          placeholder="Filter features…"
          aria-label="Filter features"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <kbd>/</kbd>
      </label>
      <nav className="explorer-nav" aria-label="Catalog navigation">
        <Button
          className={'nav-route ' + (route === 'catalog' ? 'chosen' : '')}
          aria-current={route === 'catalog' ? 'page' : undefined}
          onClick={() => link('catalog')}
          aria-label="Catalog overview"
        >
          <Glyph name="dashboard" />
          Catalog overview
        </Button>
        <Button
          className={'nav-route ' + (route === 'saved' ? 'chosen' : '')}
          aria-current={route === 'saved' ? 'page' : undefined}
          onClick={() => link('saved')}
        >
          <Glyph name="bookmark" />
          Saved features <small>{saved.length}</small>
        </Button>
        {packageAtlases.map((atlas) => (
          <a key={atlas.id} className="nav-route" href={atlas.href}>
            <Glyph name={atlas.icon} />
            {atlas.title}
          </a>
        ))}
        {studyPages.map((page) => (
          <Button
            key={page.id}
            className={'nav-route ' + (route === page.id ? 'chosen' : '')}
            aria-current={route === page.id ? 'page' : undefined}
            onClick={() => link(page.id)}
          >
            <Glyph name={page.icon} />
            {page.title}
          </Button>
        ))}
        <div className="tree-heading">
          Public API <span>{entries.length}</span>
        </div>
        {groups.map((group) => {
          const items = rows.filter((e) => e.group === group.id),
            open = !!term || !folded.includes(group.id);
          if (!items.length) return null;
          return (
            <div className="tree-group" key={group.id}>
              <Button
                className="group-row"
                aria-expanded={open}
                onClick={() =>
                  setFolded((prev) =>
                    prev.includes(group.id)
                      ? prev.filter((i) => i !== group.id)
                      : [...prev, group.id]
                  )
                }
              >
                <Glyph
                  name={open ? 'chevron-down' : 'chevron-right'}
                  size={12}
                />
                <i className={'family-dot ' + group.id} />
                <span>{group.title}</span>
                <small>{items.length}</small>
              </Button>
              {open && (
                <div className="group-children">
                  {items.map((item) => (
                    <Button
                      key={item.id}
                      data-entry={item.id}
                      className={
                        'feature-row ' + (route === item.id ? 'chosen' : '')
                      }
                      aria-current={route === item.id ? 'page' : undefined}
                      title={item.id}
                      onClick={() => link(item.id)}
                    >
                      {item.title}
                      {saved.includes(item.id) && (
                        <Glyph name="bookmark" size={12} />
                      )}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {!rows.length && (
          <p className="empty-note">No features match “{query}”.</p>
        )}
      </nav>
      <div className="explorer-foot">
        <Glyph name="package" size={16} />
        <div>
          <strong>@gui3/ux-core</strong>
          <span>Package v0.1.0</span>
        </div>
      </div>
    </aside>
  );
}
export function Palette({ entries, groups, navigate, close, origin }) {
  const ref = useRef(),
    input = useRef();
  const [query, setQuery] = useState(''),
    [index, setIndex] = useState(0);
  const all = [
    { id: 'catalog', title: 'Catalog overview', group: 'Navigation' },
    { id: 'saved', title: 'Saved features', group: 'Navigation' },
    ...packageAtlases,
    ...studyPages,
    ...entries,
  ];
  const results = all.filter((e) =>
    (e.id + ' ' + e.title + ' ' + e.group)
      .toLowerCase()
      .includes(query.toLowerCase().trim())
  );
  function pick(id) {
    close();
    const external = packageAtlases.find(atlas => atlas.id === id);
    if (external) {
      window.location.assign(external.href);
      return;
    }
    navigate(id);
  }
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    input.current.focus();
    return () => {
      d.close();
      origin?.focus?.({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    ref.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [index]);
  return (
    <dialog
      ref={ref}
      aria-label="Quick open"
      className="palette"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const b = ref.current.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close();
        }
      }}
    >
      <label className="palette-search">
        <Glyph name="search" />
        <input
          ref={input}
          role="combobox"
          aria-label="Search public APIs and Atlas pages"
          aria-controls="palette-results"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-activedescendant={
            results[index] ? 'palette-item-' + results[index].id : undefined
          }
          placeholder="Find a feature or Atlas page…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results[index]) {
              e.preventDefault();
              pick(results[index].id);
            }
            if (
              (e.key === 'ArrowDown' || e.key === 'ArrowUp') &&
              results.length
            ) {
              e.preventDefault();
              setIndex(
                (i) =>
                  (i + (e.key === 'ArrowDown' ? 1 : -1) + results.length) %
                  results.length
              );
            }
          }}
        />
        <kbd>Esc</kbd>
      </label>
      <div
        id="palette-results"
        role="listbox"
        aria-label="Matching features"
        className="palette-list"
      >
        {results.map((e, i) => (
          <div
            role="option"
            id={'palette-item-' + e.id}
            aria-selected={i === index}
            data-active={i === index}
            key={e.id}
            onMouseDown={(ev) => ev.preventDefault()}
            onClick={() => pick(e.id)}
          >
            <Glyph name={e.icon ?? groupGlyph[e.group] ?? 'dashboard'} />
            <strong>{e.title}</strong>
            <small>{e.icon || e.group === 'Navigation' ? e.group : e.id}</small>
          </div>
        ))}
        {!results.length && <p className="empty-note">No matching features.</p>}
      </div>
    </dialog>
  );
}
