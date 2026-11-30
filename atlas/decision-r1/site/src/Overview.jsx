import React, { useId, useState } from 'react';
import { Button, Glyph } from './ui.jsx';
import { frameworkAtlas, containerAtlas, decisionAtlas, primitiveAtlas, scrollReview, treeAtlas, formsAtlas, tableAtlas } from './atlasPages.js';
import './overview.css';

function DiagramFrame({ children, className }) {
  const grid = useId();
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 300 110">
      <defs>
        <pattern id={grid} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="0.8" cy="0.8" r="0.8" className="ov-grid-dot" />
        </pattern>
      </defs>
      <rect width="300" height="110" fill={`url(#${grid})`} />
      {children}
    </svg>
  );
}

function Key({ x, label, wide = false }) {
  const width = wide ? 48 : 30;
  return (
    <g transform={`translate(${x} 75)`}>
      <rect
        className="ov-key-shadow"
        x="0"
        y="2"
        width={width}
        height="19"
        rx="4"
      />
      <rect className="ov-paper" x="0" y="0" width={width} height="18" rx="4" />
      <text className="ov-key-label" x={width / 2} y="12.4">
        {label}
      </text>
    </g>
  );
}

function ToolbarSymbol({ x, variant }) {
  return (
    <g transform={`translate(${x} 26)`} className="ov-symbol">
      {variant === 'list' && <path d="M0 0h16M0 5h12M0 10h15" />}
      {variant === 'align' && <path d="M1 0h14M4 5h8M1 10h14" />}
      {variant === 'lines' && <path d="M0 0h16M4 5h12M2 10h14" />}
    </g>
  );
}

function InputDiagram() {
  return (
    <DiagramFrame>
      <rect className="ov-faint" x="65" y="12" width="170" height="40" rx="7" />
      <rect className="ov-paper" x="70" y="17" width="48" height="29" rx="4" />
      <rect
        className="ov-selected"
        x="126"
        y="17"
        width="48"
        height="29"
        rx="4"
      />
      <rect className="ov-focus" x="123" y="14" width="54" height="35" rx="6" />
      <rect className="ov-paper" x="182" y="17" width="48" height="29" rx="4" />
      <ToolbarSymbol x={86} variant="list" />
      <ToolbarSymbol x={142} variant="align" />
      <ToolbarSymbol x={198} variant="lines" />
      <path className="ov-guide" d="M94 55v8h112v-8M150 52v16" />
      <path className="ov-symbol" d="m146 64 4 4 4-4" />
      <Key x={81} label="Tab" wide />
      <Key x={136} label="←" />
      <Key x={174} label="→" />
    </DiagramFrame>
  );
}

function OverlayDiagram() {
  return (
    <DiagramFrame>
      <rect className="ov-paper" x="48" y="16" width="138" height="69" rx="4" />
      <path
        className="ov-soft-line"
        d="M48 30h138M58 39h55M58 47h32M58 56h39"
      />
      <circle className="ov-grid-dot" cx="58" cy="23" r="2" />
      <circle className="ov-grid-dot" cx="65" cy="23" r="2" />
      <rect
        className="ov-selected"
        x="75"
        y="62"
        width="46"
        height="14"
        rx="3"
      />
      <path className="ov-symbol" d="M82 69h20m7-2 3 3 3-3" />
      <path className="ov-guide" d="M122 69h20m-4-3 4 3-4 3" />
      <rect
        className="ov-sheet-shadow"
        x="150"
        y="36"
        width="100"
        height="62"
        rx="4"
      />
      <rect
        className="ov-popover"
        x="145"
        y="31"
        width="100"
        height="62"
        rx="4"
      />
      <path className="ov-soft-line" d="M145 48h100" />
      <rect
        className="ov-selected"
        x="151"
        y="54"
        width="88"
        height="14"
        rx="2"
      />
      <path className="ov-symbol" d="M155 40h36M159 61l3 3 5-6M173 61h47" />
      <path className="ov-soft-line" d="M159 76h9m5 0h41M159 83h9m5 0h32" />
    </DiagramFrame>
  );
}

function PointerDiagram() {
  return (
    <DiagramFrame>
      <rect className="ov-paper" x="43" y="28" width="79" height="53" rx="4" />
      <rect
        className="ov-selected"
        x="47"
        y="33"
        width="71"
        height="16"
        rx="2"
      />
      <path className="ov-soft-line" d="M53 57h49M53 68h38" />
      <path className="ov-symbol" d="M54 41h39m14-3 3 3-3 3" />
      <path className="ov-triangle" d="M110 42 197 16v80Z" />
      <rect
        className="ov-popover"
        x="196"
        y="15"
        width="66"
        height="81"
        rx="4"
      />
      <path
        className="ov-soft-line"
        d="M204 28h41M204 39h30M204 50h46M204 61h34M204 72h41M204 83h26"
      />
      <path className="ov-route" d="M110 42Q144 43 170 57" />
      <circle className="ov-waypoint" cx="110" cy="42" r="2.4" />
      <path className="ov-cursor" d="m168 51 5 20 4-7 7-2Z" />
      <circle className="ov-waypoint" cx="196" cy="16" r="2.5" />
      <circle className="ov-waypoint" cx="196" cy="95" r="2.5" />
    </DiagramFrame>
  );
}

function IconDiagram() {
  return (
    <div className="ov-icon-diagram" aria-hidden="true">
      <DiagramFrame>
        <path className="ov-guide" d="M53 26h193M53 80h193" />
      </DiagramFrame>
      <div className="ov-glyph-strip">
        {['search', 'layers', 'cursor', 'inspect'].map((name, index) => (
          <span
            className={'ov-glyph-cell' + (index === 1 ? ' is-selected' : '')}
            key={name}
          >
            <Glyph name={name} size={22} />
          </span>
        ))}
      </div>
    </div>
  );
}

const diagrams = {
  input: InputDiagram,
  overlays: OverlayDiagram,
  pointer: PointerDiagram,
  icons: IconDiagram,
};

function CollectionCard({ group, entries, navigate }) {
  const Drawing = diagrams[group.id];
  const members = entries.filter((entry) => entry.group === group.id);
  return (
    <Button
      className={`ov-card family-${group.id}`}
      aria-label={`Open ${group.title}`}
      onClick={() => navigate(group.primary ?? members[0]?.id)}
    >
      <span className="ov-drawing">{Drawing && <Drawing />}</span>
      <span className="ov-card-copy">
        <span className="ov-card-kind">
          {members.length} {members.length === 1 ? 'export' : 'exports'}
        </span>
        <span className="ov-card-heading">
          <span>{group.title}</span>
          <span className="ov-open">
            <Glyph name="arrow-right" size={16} />
          </span>
        </span>
        <span className="ov-card-description">{group.description}</span>
      </span>
    </Button>
  );
}

function ExportList({ groups, entries, navigate, saved, toggleSave }) {
  const [term, setTerm] = useState('');
  const [family, setFamily] = useState('');
  const query = term.trim().toLowerCase();
  const rows = entries.filter(
    (entry) =>
      (!family || entry.group === family) &&
      (!query ||
        `${entry.id} ${entry.title} ${entry.description}`
          .toLowerCase()
          .includes(query))
  );
  return (
    <div className="ov-index">
      <div className="ov-filters">
        <label className="ov-filter-search">
          <Glyph name="search" size={15} />
          <input
            aria-label="Search all exports"
            type="search"
            value={term}
            placeholder="Find an export…"
            onChange={(event) => setTerm(event.target.value)}
          />
        </label>
        <label className="ov-filter-family">
          <Glyph name="list-filter" size={15} />
          <select
            aria-label="Filter by family"
            value={family}
            onChange={(event) => setFamily(event.target.value)}
          >
            <option value="">All families</option>
            {groups.map((group) => (
              <option value={group.id} key={group.id}>
                {group.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <table className="ov-table">
        <thead>
          <tr>
            <th scope="col">Export</th>
            <th scope="col">Family</th>
            <th scope="col">
              <span className="ov-sr">Saved</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((entry) => {
            const group = groups.find(
              (candidate) => candidate.id === entry.group
            );
            const isSaved = saved.includes(entry.id);
            return (
              <tr className={`family-${entry.group}`} key={entry.id}>
                <th scope="row">
                  <Button className="ov-api" onClick={() => navigate(entry.id)}>
                    <code>{entry.id}</code>
                  </Button>
                </th>
                <td>
                  <span className="ov-family-label">
                    <span />
                    {group?.title}
                  </span>
                </td>
                <td>
                  <Button
                    className="ov-bookmark"
                    aria-label={`${isSaved ? 'Unsave' : 'Save'} ${entry.id}`}
                    aria-pressed={isSaved}
                    title={isSaved ? 'Remove from saved' : 'Save export'}
                    onClick={() => toggleSave(entry.id)}
                  >
                    <Glyph name="bookmark" size={15} />
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!rows.length && (
        <div className="ov-empty" role="status">
          No exports match these filters.{' '}
          <Button
            onClick={() => {
              setTerm('');
              setFamily('');
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}

export default function Overview({
  navigate,
  groups,
  entries,
  saved = [],
  toggleSave,
}) {
  const [view, setView] = useState('collections');
  return (
    <section aria-label="Interaction catalog" className="overview-catalog">
      <div className="atlas-start">
        <Glyph name={primitiveAtlas.icon} size={22} />
        <div>
          <strong>Package and scenario review</strong>
          <span>Choose an owner across the 17 packages, then test its behavior in a review scenario.</span>
        </div>
        <a href={decisionAtlas.href}>Choose a package</a>
        <a href={primitiveAtlas.href}>Review scenarios</a>
        <a href={containerAtlas.href}>Review N07 containers</a>
        <a href={frameworkAtlas.href}>Explore convention cases</a>
        <a href={scrollReview.href}>Test keyboard scrolling</a>
        <a href={treeAtlas.href}>Review N08 Tree</a>
        <a href={formsAtlas.href}>Review N09 Forms</a>
        <a href={tableAtlas.href}>Review N10 Table</a>
        <a href="./capture-review.html">Try the integrated table</a>
      </div>
      <div className="atlas-start" aria-label="Workbench example">
        <Glyph name="pulse" size={22} />
        <div>
          <strong>Linked inspection</strong>
          <span>Trace one event from the timeline to its details.</span>
        </div>
        <Button className="quiet" onClick={() => navigate('linked')}>
          Open example
        </Button>
      </div>
      <div className="ov-tools">
        <div className="ov-switch" role="group" aria-label="Catalog view">
          <Button
            aria-pressed={view === 'collections'}
            onClick={() => setView('collections')}
          >
            Collections
          </Button>
          <Button
            aria-pressed={view === 'exports'}
            onClick={() => setView('exports')}
          >
            All exports
          </Button>
        </div>
        <span className="ov-total">{entries.length} public exports</span>
      </div>
      {view === 'collections' ? (
        <div className="ov-card-grid">
          {groups.map((group) => (
            <CollectionCard
              group={group}
              entries={entries}
              navigate={navigate}
              key={group.id}
            />
          ))}
        </div>
      ) : (
        <ExportList
          groups={groups}
          entries={entries}
          navigate={navigate}
          saved={saved}
          toggleSave={toggleSave}
        />
      )}
    </section>
  );
}
