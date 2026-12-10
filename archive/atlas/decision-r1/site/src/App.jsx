import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { registry } from 'atlas:source';
import { entries as info, groups } from './catalog.js';
import { Button, Glyph, IconButton, saveFile } from './ui.jsx';
import { Explorer, Palette, groupGlyph } from './Navigation.jsx';
import { Inspector } from './Inspector.jsx';
import Overview from './Overview.jsx';
import Feature from './Feature.jsx';
import { PaneResizer, PaneSizeButton, usePaneSizes } from './PaneResizer.jsx';
import { atlasPages } from './atlasPages.js';
import LinkedInspection from './patterns/LinkedInspection.jsx';
import DesignReferences from './patterns/DesignReferences.jsx';
import './atlas.css';
const entries = info.map((e) => ({
  ...e,
  entry: registry.find((x) => x.name === e.id).entry,
}));
const byId = new Map(entries.map((e) => [e.id, e]));
const apiRoute = (id) => (atlasPages.has(id) ? '#/' + id : '#/api/' + id);
function current() {
  const route = location.hash.slice(1).split('/').filter(Boolean);
  if (!route.length) return 'catalog';
  return route[0] === 'api' ? (route[1] ?? 'unknown') : route[0];
}
function read(key, defaultValue) {
  try {
    const value = JSON.parse(localStorage.getItem('gui3-ux-atlas:' + key));
    if (key === 'saved')
      return Array.isArray(value)
        ? [...new Set(value.filter((id) => byId.has(id)))]
        : defaultValue;
    if (key === 'notes')
      return value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(
            Object.entries(value).filter(
              ([id, note]) => byId.has(id) && typeof note === 'string'
            )
          )
        : defaultValue;
    const allowed =
      key === 'theme'
        ? ['light', 'dark', 'hc-light', 'hc-dark']
        : ['compact', 'comfortable', 'touch'];
    return allowed.includes(value) ? value : defaultValue;
  } catch {
    return defaultValue;
  }
}
function useStored(key, defaultValue) {
  const [value, set] = useState(() => read(key, defaultValue));
  useEffect(() => {
    try {
      localStorage.setItem('gui3-ux-atlas:' + key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, set];
}
function useMedia(query) {
  const [matches, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const filter = matchMedia(query);
    const change = () => set(filter.matches);
    filter.addEventListener('change', change);
    return () => filter.removeEventListener('change', change);
  }, [query]);
  return matches;
}
function Drawer({ children, label, close }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current,
      origin = d.ownerDocument.activeElement;
    d.showModal();
    return () => {
      d.close();
      origin?.focus?.({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      className="side-dialog"
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      {children}
    </dialog>
  );
}
function App() {
  const [route, setRoute] = useState(current),
    [tab, setTab] = useState('Playground'),
    [saved, setSaved] = useStored('saved', []),
    [notes, setNotes] = useStored('notes', {});
  const [theme, setTheme] = useStored('theme', 'light'),
    [density, setDensity] = useStored('density', 'compact');
  const [showNav, setShowNav] = useState(true),
    [showInspector, setShowInspector] = useState(true),
    [drawer, setDrawer] = useState(''),
    [palette, setPalette] = useState(false);
  const [logOpen, setLogOpen] = useState(false),
    [events, setEvents] = useState([]),
    [live, setLive] = useState({}),
    [part, setPart] = useState(null),
    [pin, setPin] = useState(null);
  const [announcement, announce] = useState('');
  const serial = useRef(0),
    active = useRef(route),
    searchRef = useRef(null),
    paletteOrigin = useRef(null),
    editor = useRef(null),
    mainHeading = useRef(null);
  const navMobile = useMedia('(max-width: 760px)'),
    inspectorMobile = useMedia('(max-width: 1140px)');
  const panes = usePaneSizes({
    explorer: !navMobile && showNav,
    inspector: !inspectorMobile && showInspector,
  });
  const entry = byId.get(route),
    group = groups.find((g) => g.id === entry?.group);
  const emit = useCallback((name, detail = '') => {
    const row = {
      seq: ++serial.current,
      api: active.current,
      event: name,
      detail: String(detail),
    };
    setEvents((prev) => [row, ...prev].slice(0, 120));
  }, []);
  const report = useCallback((v) => setLive(v ?? {}), []);
  const navigate = useCallback((id) => {
    setDrawer('');
    if (current() !== id) {
      location.hash = apiRoute(id);
    } else {
      setTab('Playground');
      editor.current?.scrollTo(0, 0);
    }
  }, []);
  useEffect(() => {
    const fn = () => {
      const id = current();
      active.current = id;
      setRoute(id);
      setTab('Playground');
      setLive({});
      setPart(null);
      setDrawer('');
      editor.current?.scrollTo(0, 0);
      emit('open', byId.get(id)?.title ?? atlasPages.get(id)?.title ?? id);
      requestAnimationFrame(() =>
        mainHeading.current?.focus({ preventScroll: true })
      );
    };
    window.addEventListener('hashchange', fn);
    return () => window.removeEventListener('hashchange', fn);
  }, [emit]);
  const page = atlasPages.get(route);
  const title = entry?.title ?? page?.title ?? 'Feature unavailable';
  useEffect(() => {
    document.title = title + ' · UX Core Atlas';
  }, [title]);
  useEffect(() => {
    if (
      (drawer === 'nav' && !navMobile) ||
      (drawer === 'inspect' && !inspectorMobile)
    )
      setDrawer('');
  }, [navMobile, inspectorMobile, drawer]);
  const openPalette = () => {
    paletteOrigin.current = document.activeElement;
    setPalette(true);
  };
  function toggleNav() {
    if (navMobile) setDrawer((v) => (v === 'nav' ? '' : 'nav'));
    else setShowNav((v) => !v);
  }
  function toggleInspector() {
    if (inspectorMobile) setDrawer((v) => (v === 'inspect' ? '' : 'inspect'));
    else setShowInspector((v) => !v);
  }
  useEffect(() => {
    const fn = (e) => {
      if (
        e.isComposing ||
        e.repeat ||
        e.defaultPrevented ||
        document.querySelector('dialog[open]')
      )
        return;
      const mod = e.ctrlKey || e.metaKey;
      const target = e.target;
      if (mod && ['k', 'p'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        openPalette();
      } else if (mod && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setLogOpen((s) => !s);
      } else if (
        e.key === '/' &&
        !mod &&
        !target.closest?.('input,textarea,select,[contenteditable=true]')
      ) {
        e.preventDefault();
        if (navMobile) setDrawer('nav');
        else setShowNav(true);
        requestAnimationFrame(() => searchRef.current?.focus());
      }
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [navMobile]);
  function toggleSave(id) {
    const next = saved.includes(id)
      ? saved.filter((s) => s !== id)
      : [...saved, id];
    setSaved(next);
    const a = next.includes(id) ? 'Saved' : 'Removed';
    announce(a + ' ' + byId.get(id).title);
    emit('bookmark', a + ' ' + id);
  }
  const shown = pin ? pin.entry : entry;
  const inspector = (
    <Inspector
      page={atlasPages.get(pin ? pin.route : route)}
      entry={pin ? pin.entry : entry}
      group={groups.find((g) => g.id === shown?.group)}
      live={pin ? pin.live : live}
      part={pin ? pin.part : part}
      pin={pin}
      onPin={() =>
        setPin((p) =>
          p
            ? null
            : {
                entry: entry ?? null,
                route,
                live: { ...live },
                part: part ? { ...part } : null,
              }
        )
      }
      theme={theme}
      density={density}
      setTheme={setTheme}
      setDensity={setDensity}
      notes={notes}
      setNote={(id, v) => setNotes((n) => ({ ...n, [id]: v }))}
      navigate={navigate}
      close={() => setDrawer('')}
      mobile={inspectorMobile}
    />
  );
  const explorer = (
    <Explorer
      {...{ groups, entries, route, navigate, saved, searchRef }}
      close={() => setDrawer('')}
      mobile={navMobile}
    />
  );
  const crumb = group?.title ?? page?.group ?? 'Unknown feature';
  function inspectPart(v) {
    setPart(v);
    if (v) {
      if (pin) announce('Inspector is pinned. Unpin to see the selected part.');
      if (inspectorMobile) setDrawer('inspect');
      else setShowInspector(true);
      emit('inspect', v.Element + ' ' + v.Label);
    }
  }
  return (
    <div
      className="gui3-root atlas"
      data-gui3-theme={theme}
      data-gui3-density={density}
    >
      <header className="topbar">
        <Button
          className="brand"
          onClick={() => navigate('catalog')}
          aria-label="GUI3 UX Core Atlas home"
        >
          <span className="brand-mark">
            <Glyph name="layers" size={21} />
          </span>
          <strong>GUI3</strong>
          <span className="brand-rule" />
          <span>UX Core Atlas</span>
        </Button>
        <Button
          className="quick-open"
          aria-label="Quick open"
          onClick={openPalette}
        >
          <Glyph name="search" size={15} />
          <span>Quick open…</span>
          <kbd>
            {/Mac|iP(hone|ad)/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}
          </kbd>
        </Button>
        <div className="header-actions">
          <PaneSizeButton panes={panes} />
          <IconButton
            icon="layout-sidebar-left"
            label="Toggle explorer"
            aria-expanded={navMobile ? drawer === 'nav' : showNav}
            onClick={toggleNav}
          />
          <IconButton
            icon="layout-panel"
            label="Toggle event log"
            aria-expanded={logOpen}
            onClick={() => setLogOpen((v) => !v)}
          />
          <IconButton
            icon="layout-sidebar-right"
            label="Toggle inspector"
            aria-expanded={
              inspectorMobile ? drawer === 'inspect' : showInspector
            }
            onClick={toggleInspector}
          />
        </div>
      </header>
      <div className="work-area" ref={panes.ref} style={panes.style}>
        <nav className="activity" aria-label="Workbench activity">
          <div>
            <IconButton
              icon="library"
              label="Feature catalog"
              className={route !== 'saved' ? 'active' : ''}
              onClick={() => navigate('catalog')}
            />
            <IconButton
              icon="bookmark"
              label="Open saved features"
              className={route === 'saved' ? 'active' : ''}
              onClick={() => navigate('saved')}
            />
            <IconButton
              icon="search"
              label="Find feature"
              onClick={openPalette}
            />
          </div>
          <div>
            <IconButton
              icon="color-mode"
              label="Appearance settings"
              onClick={() => {
                if (inspectorMobile) setDrawer('inspect');
                else setShowInspector(true);
                requestAnimationFrame(() =>
                  document.querySelector('select[aria-label="Theme"]')?.focus()
                );
              }}
            />
          </div>
        </nav>
        {!navMobile && showNav && explorer}
        <PaneResizer side="explorer" controls="atlas-explorer" panes={panes} />
        <div className="main-column">
          <div className="breadbar">
            <Glyph name="package" size={14} />
            <span>@gui3/ux-core</span>
            <Glyph name="chevron-right" size={11} />
            <Button onClick={() => navigate('catalog')}>Atlas</Button>
            <Glyph name="chevron-right" size={11} />
            <span>{crumb}</span>
          </div>
          <main ref={editor} className="editor">
            <div className="editor-inner">
              <div className="page-heading">
                <div>
                  <h1 ref={mainHeading} tabIndex="-1">
                    {title}
                  </h1>
                  <p>
                    {entry?.description ??
                      page?.description ??
                      'This link does not match a public export in UX Core 0.1.0.'}
                  </p>
                </div>
                {entry && (
                  <IconButton
                    icon="bookmark"
                    className={
                      'save-btn ' + (saved.includes(entry.id) ? 'selected' : '')
                    }
                    label={
                      saved.includes(entry.id)
                        ? 'Remove saved feature'
                        : 'Save feature'
                    }
                    aria-pressed={saved.includes(entry.id)}
                    onClick={() => toggleSave(entry.id)}
                  />
                )}
              </div>
              {route === 'catalog' ? (
                <Overview
                  {...{ navigate, groups, entries, saved, toggleSave }}
                />
              ) : route === 'linked' ? (
                <LinkedInspection {...{ navigate, emit, report }} />
              ) : route === 'references' ? (
                <DesignReferences navigate={navigate} />
              ) : entry ? (
                <Feature
                  key={route}
                  {...{
                    entry,
                    emit,
                    report,
                    theme,
                    density,
                    inspectPart,
                    tab,
                    setTab,
                  }}
                />
              ) : route === 'saved' ? (
                <div className="saved-panel">
                  {saved.filter((id) => byId.has(id)).length ? (
                    saved
                      .filter((id) => byId.has(id))
                      .map((id) => (
                        <div key={id}>
                          <Button onClick={() => navigate(id)}>
                            <Glyph name={groupGlyph[byId.get(id).group]} />
                            <span>
                              {byId.get(id).title}
                              <small>{id}</small>
                            </span>
                          </Button>
                          <IconButton
                            icon="close"
                            label={'Remove ' + byId.get(id).title}
                            onClick={() => toggleSave(id)}
                          />
                        </div>
                      ))
                  ) : (
                    <>
                      <Glyph name="bookmark" size={26} />
                      <h2>No saved features yet</h2>
                      <p>
                        Use the bookmark beside a feature title to keep it here.
                      </p>
                      <Button
                        className="quiet"
                        onClick={() => navigate('catalog')}
                      >
                        Browse catalog
                      </Button>
                    </>
                  )}
                </div>
              ) : (
                <Button className="quiet" onClick={() => navigate('catalog')}>
                  Open catalog
                </Button>
              )}
            </div>
          </main>
          {logOpen && (
            <section className="event-panel" aria-label="Event log">
              <div className="frame-title">
                <h2>
                  <Glyph name="output" size={14} />
                  Event log <small>{events.length}</small>
                </h2>
                <div className="inline">
                  <IconButton
                    icon="export"
                    label="Export session JSON"
                    onClick={() =>
                      saveFile(
                        'gui3-ux-core-session.json',
                        JSON.stringify(
                          {
                            version: '0.1.0',
                            atlasVersion: '0.2.0',
                            saved,
                            notes,
                            events: [...events].reverse(),
                          },
                          null,
                          2
                        )
                      )
                    }
                  />
                  <IconButton
                    icon="clear-all"
                    label="Clear events"
                    disabled={!events.length}
                    onClick={() => setEvents([])}
                  />
                  <IconButton
                    icon="close"
                    label="Close log"
                    onClick={() => setLogOpen(false)}
                  />
                </div>
              </div>
              <div className="event-scroll">
                {events.length ? (
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Feature</th>
                        <th>Event</th>
                        <th>Detail</th>
                      </tr>
                    </thead>
                    <tbody>
                      {events.map((e) => (
                        <tr key={e.seq}>
                          <td>{e.seq}</td>
                          <td>{e.api}</td>
                          <td>{e.event}</td>
                          <td>{e.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>
                    Open a feature or interact with a specimen to record an
                    event.
                  </p>
                )}
              </div>
            </section>
          )}
        </div>
        <PaneResizer
          side="inspector"
          controls="atlas-inspector"
          panes={panes}
        />
        {!inspectorMobile && showInspector && inspector}
      </div>
      <footer className="statusbar">
        <span className="status-package">
          <Glyph name="package" size={13} />
          UX Core <b>v0.1.0</b>
        </span>
        <span className="status-summary">{entries.length} public exports</span>
        <Button onClick={() => setLogOpen((v) => !v)}>
          <Glyph name="output" size={13} />
          Event log <b>{events.length}</b>
        </Button>
      </footer>
      <span className="sr-only" role="status">
        {announcement}
      </span>
      {drawer === 'nav' && navMobile && (
        <Drawer label="Feature explorer" close={() => setDrawer('')}>
          {explorer}
        </Drawer>
      )}
      {drawer === 'inspect' && inspectorMobile && (
        <Drawer label="Feature inspector" close={() => setDrawer('')}>
          {inspector}
        </Drawer>
      )}
      {palette && (
        <Palette
          {...{ entries, groups, navigate }}
          close={() => setPalette(false)}
          origin={paletteOrigin.current}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById('app')).render(<App />);
