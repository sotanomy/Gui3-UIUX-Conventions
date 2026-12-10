import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  Icon,
  createIconAdapter,
  fromThemeIcon,
  iconNameById,
  isIconName,
  toThemeIcon,
} from '@gui3/ux-core';
import { CommercialIcon } from '@gui3/ux-core/icons/commercial';
import { Button } from '../ui.jsx';
import catalogRows from './icon-catalog.json';
import samplePaths from './icon-subset.json';
import './icons.css';

// N02 GUI3 App Icon Atlas 6.5.1. Row index is the source's stable numeric ID.
// Only metadata is present for internal-only glyphs. Sample vectors are exact N02 paths.
const catalog = catalogRows.map(
  ([name, description, codepoint, group, family, license, tier], id) => ({
    id,
    name,
    description,
    codepoint: codepoint.replace(/^0x/i, 'U+'),
    group,
    family,
    license,
    tier,
  })
);
const byName = new Map(catalog.map((g) => [g.name, g]));
const commercial = catalog.filter((g) => g.tier === 'commercial-oss');
const groups = [...new Set(commercial.map((g) => g.group))].sort();
const commands = [
  'search',
  'filter',
  'sort-precedence',
  'list-tree',
  'settings',
  'ellipsis',
  'inspect',
  'copy',
];
const slots = ['compact', 'status', 'standard', 'activity'];
const sizes = [...slots, 12, 14, 16, 20, 24, 28, 36];
const pageSize = 12;
const subsetNames = Object.keys(samplePaths);

function useReport(report, state) {
  const serialized = JSON.stringify(state);
  useEffect(() => {
    report(JSON.parse(serialized));
  }, [report, serialized]);
}

function Field({ label, children }) {
  const controlId = useId();
  return (
    <div className="field icon-field">
      <label htmlFor={controlId}>{label}</label>
      {React.cloneElement(children, { id: controlId })}
    </div>
  );
}
function Samples({ choices, onSelect, current }) {
  return (
    <div className="icon-samples" aria-label="Sample inputs">
      {choices.map(([label, value]) => (
        <Button
          key={label}
          className="mini-btn"
          aria-pressed={current === value}
          onClick={() => onSelect(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
function Record({ record, showGlyph = true }) {
  if (!record) return null;
  return (
    <div className="icon-record">
      {showGlyph && (
        <div className="icon-record-glyph" aria-hidden="true">
          {record.tier === 'commercial-oss' && (
            <CommercialIcon name={record.name} size={36} />
          )}
        </div>
      )}
      <div className="icon-record-copy">
        <strong>{record.name}</strong>
        <span>{record.description}</span>
        <small>
          #{record.id} · {record.codepoint} · {record.family}
        </small>
      </div>
    </div>
  );
}

function CommandLab({ emit, report }) {
  const [name, setName] = useState('inspect');
  const [size, setSize] = useState('standard');
  const [exposed, setExposed] = useState(false);
  const [label, setLabel] = useState('Inspect selection');
  const [tone, setTone] = useState('inherit');
  const invalid = exposed && !label.trim();
  const record = byName.get(name);
  const svgStyle = {
    color: {
      inherit: 'inherit',
      accent: 'var(--gui3-link-fg)',
      warning: 'var(--gui3-warning-fg)',
    }[tone],
  };
  useReport(report, {
    name,
    size,
    role: invalid ? 'Invalid label' : exposed ? 'img' : 'aria-hidden',
    label: exposed ? label : 'Decorative',
    id: record.id,
  });
  const choose = (value) => {
    setName(value);
    emit('select', value);
  };
  return (
    <div className="lab icon-lab">
      <div className="specimen-board icon-command-board">
        <div className="icon-proof" style={svgStyle}>
          {invalid ? (
            <span className="icon-warning">Label required</span>
          ) : (
            isIconName(name) && (
              <Icon name={name} size={size} label={exposed ? label : null} />
            )
          )}
        </div>
        <div className="icon-proof-caption">
          <strong>{name}</strong>
          <span>{record.description}</span>
        </div>
        <div
          className="icon-command-row"
          role="group"
          aria-label="Workbench commands"
        >
          {commands.map((command) => (
            <Button
              key={command}
              className="icon-tool"
              title={command}
              aria-label={'Preview ' + command}
              aria-pressed={name === command}
              onClick={() => choose(command)}
            >
              {isIconName(command) && <Icon name={command} />}
            </Button>
          ))}
        </div>
      </div>
      <div className="lab-bar icon-controls">
        <Field label="Size">
          <select
            className="control"
            value={size}
            onChange={(e) => {
              const value = slots.includes(e.target.value)
                ? e.target.value
                : Number(e.target.value);
              setSize(value);
              emit('resize', String(value));
            }}
          >
            {sizes.map((value) => (
              <option key={value} value={value}>
                {typeof value === 'number' ? value + ' px' : value}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Foreground">
          <select
            className="control"
            value={tone}
            onChange={(e) => {
              setTone(e.target.value);
              emit('color', e.target.value);
            }}
          >
            <option value="inherit">Inherited</option>
            <option value="accent">Accent</option>
            <option value="warning">Warning</option>
          </select>
        </Field>
        <label className="icon-check">
          <input
            type="checkbox"
            checked={exposed}
            onChange={(e) => {
              setExposed(e.target.checked);
              emit(
                'semantics',
                e.target.checked ? 'Named image' : 'Decorative'
              );
            }}
          />
          Named image
        </label>
        {exposed && (
          <Field label="Image label">
            <input
              className="control"
              value={label}
              aria-invalid={invalid}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={() => emit('label', label || '(empty)')}
            />
          </Field>
        )}
      </div>
      {invalid && (
        <p role="status" className="icon-warning">
          Enter a label or turn off Named image to render a decorative glyph.
        </p>
      )}
      <div className="icon-slot-list" aria-label="Live slot comparison">
        {slots.map((slot) => (
          <div key={slot}>
            <span style={svgStyle}>
              {isIconName(name) && <Icon name={name} size={slot} />}
            </span>
            <small>{slot}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function CommercialLab({ emit, report }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState('register-database');
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return commercial.filter(
      (g) =>
        (!group || g.group === group) &&
        (!needle ||
          (g.name + ' ' + g.description + ' ' + g.codepoint + ' ' + g.family)
            .toLowerCase()
            .includes(needle) ||
          String(g.id) === needle)
    );
  }, [query, group]);
  const pages = Math.ceil(filtered.length / pageSize);
  const records = filtered.slice(page * pageSize, (page + 1) * pageSize);
  const record = byName.get(selected);
  const setSearch = (value) => {
    setQuery(value);
    setPage(0);
  };
  const reset = () => {
    setQuery('');
    setGroup('');
    setPage(0);
    emit('filter', 'Cleared');
  };
  useReport(report, {
    selected,
    id: record.id,
    group: record.group,
    license: record.license,
    query,
    results: filtered.length,
    page: pages ? page + 1 + ' / ' + pages : '—',
  });
  return (
    <div className="lab icon-lab">
      <div className="specimen-board">
        <Record record={record} />
      </div>
      <div className="lab-bar icon-controls">
        <Field label="Search glyphs">
          <input
            type="search"
            className="control"
            value={query}
            placeholder="Name, family, codepoint or ID"
            onChange={(e) => setSearch(e.target.value)}
            onBlur={() => emit('search', query || 'All glyphs')}
          />
        </Field>
        <Field label="Category">
          <select
            className="control"
            value={group}
            onChange={(e) => {
              setGroup(e.target.value);
              setPage(0);
              emit('category', e.target.value || 'All');
            }}
          >
            <option value="">All categories</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
      </div>
      {records.length ? (
        <div
          className="icon-catalog-grid"
          role="group"
          aria-label="Matching glyphs"
        >
          {records.map((g) => (
            <Button
              key={g.id}
              className="icon-tile"
              aria-label={'Select ' + g.name}
              aria-pressed={g.name === selected}
              onClick={() => {
                setSelected(g.name);
                emit('select', g.name);
              }}
            >
              <CommercialIcon name={g.name} size={20} />
              <span>{g.name}</span>
            </Button>
          ))}
        </div>
      ) : (
        <div className="icon-empty" role="status">
          <span>No glyphs match these filters.</span>
          <Button className="mini-btn" onClick={reset}>
            Clear filters
          </Button>
        </div>
      )}
      <div className="icon-pagination">
        <span role="status">
          {filtered.length.toLocaleString('en-US')} matches
          {pages > 0 &&
            ' · ' +
              (page * pageSize + 1) +
              '–' +
              Math.min((page + 1) * pageSize, filtered.length)}
        </span>
        <div>
          <Button
            className="mini-btn"
            disabled={page === 0}
            onClick={() => {
              setPage(page - 1);
              emit('page', String(page));
            }}
          >
            Previous
          </Button>
          <Button
            className="mini-btn"
            disabled={page + 1 >= pages}
            onClick={() => {
              setPage(page + 1);
              emit('page', String(page + 2));
            }}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

const lookupModes = {
  toThemeIcon: {
    label: 'Canonical slug',
    initial: 'inspect',
    samples: [
      ['Workbench', 'inspect'],
      ['Engineering', 'register-database'],
      ['Unknown', 'inspect-missing'],
    ],
    read: (input) => {
      if (isIconName(input)) {
        const result = toThemeIcon(input);
        return {
          text: JSON.stringify(result),
          slug: result.id,
          result: 'Descriptor',
          round: fromThemeIcon(result),
        };
      }
      throw new RangeError('Unknown canonical slug: ' + input);
    },
  },
  fromThemeIcon: {
    label: 'Host descriptor JSON',
    initial: '{"id":"copy"}',
    samples: [
      ['Host ID', '{"id":"copy"}'],
      ['Unknown ID', '{"id":"copy-missing"}'],
      ['Label syntax', '{"id":"$(copy)"}'],
      ['Malformed JSON', '{"id":'],
    ],
    read: (input) => {
      const parsed = JSON.parse(input);
      const name = fromThemeIcon(parsed);
      return {
        text: name ?? 'undefined',
        slug: name,
        result: name ? 'Resolved' : 'Unresolved',
      };
    },
  },
  isIconName: {
    label: 'Candidate slug',
    initial: 'register-database',
    samples: [
      ['Canonical', 'register-database'],
      ['Internal ID', 'marvell'],
      ['Misspelling', 'register-databsae'],
      ['Alias', 'plus'],
    ],
    read: (input) => {
      const valid = isIconName(input);
      return {
        text: String(valid),
        slug: valid ? input : undefined,
        result: valid ? 'Known name' : 'Unknown name',
      };
    },
  },
  iconNameById: {
    label: 'Numeric atlas ID',
    initial: '1236',
    samples: [
      ['Register DB', '1236'],
      ['First ID', '0'],
      ['Blank glyph', '402'],
      ['Out of range', '1300'],
    ],
    read: (input) => {
      const name = iconNameById(input.trim() === '' ? NaN : Number(input));
      return {
        text: name ?? 'undefined',
        slug: name,
        result: name ? 'Resolved' : 'Unresolved',
      };
    },
  },
};
function QueryLab({ id, emit, report }) {
  const mode = lookupModes[id];
  const [input, setInput] = useState(mode.initial);
  const outcome = useMemo(() => {
    try {
      return mode.read(input);
    } catch (error) {
      return { text: error.message, result: error.name };
    }
  }, [mode, input]);
  const record = byName.get(outcome.slug);
  useReport(report, {
    input,
    result: outcome.result,
    value: outcome.text,
    ...(record ? { tier: record.tier } : {}),
    ...(outcome.round ? { roundTrip: outcome.round } : {}),
  });
  const apply = (value) => {
    setInput(value);
    emit('sample', value);
  };
  return (
    <div className="lab icon-lab">
      <Field label={mode.label}>
        <input
          className="control icon-query"
          value={input}
          type={id === 'iconNameById' ? 'number' : 'text'}
          step={id === 'iconNameById' ? 'any' : undefined}
          spellCheck={false}
          onChange={(e) => setInput(e.target.value)}
          onBlur={() => emit('evaluate', outcome.result)}
        />
      </Field>
      <Samples choices={mode.samples} onSelect={apply} current={input} />
      <div className="specimen-board icon-query-board">
        <div className="icon-query-output">
          <span>{outcome.result}</span>
          <output>{outcome.text}</output>
        </div>
        {record && (
          <Record
            record={record}
            showGlyph={record.tier === 'commercial-oss'}
          />
        )}
        {outcome.round && (
          <div className="icon-roundtrip">
            <span>Round-trip through fromThemeIcon</span>
            <code>{outcome.round}</code>
          </div>
        )}
        {!record && (
          <Button className="mini-btn" onClick={() => apply(mode.initial)}>
            Restore sample
          </Button>
        )}
      </div>
    </div>
  );
}
function SubsetLab({ emit, report }) {
  const [keys, setKeys] = useState(['search', 'register-database']);
  const [name, setName] = useState('register-database');
  const [badPath, setBadPath] = useState(false);
  const binding = useMemo(() => {
    const paths = Object.fromEntries(
      keys.map((key) => [key, samplePaths[key]])
    );
    if (badPath) paths[name] = '';
    try {
      return { BoundIcon: createIconAdapter(paths) };
    } catch (e) {
      return { error: e.message };
    }
  }, [keys, name, badPath]);
  const { BoundIcon, error } = binding;
  const available = keys.includes(name) && !error;
  const update = (key) => {
    const next = keys.includes(key)
      ? keys.filter((value) => value !== key)
      : [...keys, key];
    setKeys(next);
    emit('bind', next.join(', ') || 'Empty subset');
  };
  useReport(report, {
    requested: name,
    bound: keys.join(', ') || 'None',
    result: error || (available ? 'Rendered' : 'Missing vector'),
  });
  return (
    <div className="lab icon-lab">
      <fieldset className="icon-subset">
        <legend>Vectors in host subset</legend>
        {subsetNames.map((key) => (
          <label key={key} className="icon-check">
            <input
              type="checkbox"
              checked={keys.includes(key)}
              onChange={() => update(key)}
            />
            <CommercialIcon name={key} />
            <span>{key}</span>
          </label>
        ))}
      </fieldset>
      <div className="lab-bar icon-controls">
        <Field label="Requested glyph">
          <select
            className="control"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              emit('request', e.target.value);
            }}
          >
            {subsetNames.map((key) => (
              <option key={key}>{key}</option>
            ))}
          </select>
        </Field>
        <label className="icon-check">
          <input
            type="checkbox"
            checked={badPath}
            onChange={(e) => {
              setBadPath(e.target.checked);
              emit('input', e.target.checked ? 'Empty path' : 'Atlas path');
            }}
          />
          Try empty path
        </label>
      </div>
      <div className="specimen-board icon-query-board">
        {available ? (
          <div className="icon-record">
            <div className="icon-record-glyph">
              <BoundIcon name={name} size={36} label={name} />
            </div>
            <div className="icon-record-copy">
              <strong>{name}</strong>
              <span>Rendered from the bound subset</span>
            </div>
          </div>
        ) : (
          <div className="icon-subset-error">
            <output>{error || 'No vector bound for ' + name}</output>
            <Button
              className="mini-btn"
              onClick={() => {
                setBadPath(false);
                if (!keys.includes(name)) setKeys([...keys, name]);
                emit('repair', name);
              }}
            >
              Bind atlas path
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function IconLab({ id, emit, report }) {
  if (id === 'Icon') return <CommandLab emit={emit} report={report} />;
  if (id === 'CommercialIcon')
    return <CommercialLab emit={emit} report={report} />;
  if (id === 'createIconAdapter')
    return <SubsetLab emit={emit} report={report} />;
  return <QueryLab key={id} id={id} emit={emit} report={report} />;
}
