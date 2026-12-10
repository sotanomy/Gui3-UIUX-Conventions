import React from 'react';
import { Button, Glyph, IconButton } from './ui.jsx';
import { groupGlyph } from './Navigation.jsx';
export const themes = [
  ['light', 'GitHub Light Default'],
  ['dark', 'One Dark Pro'],
  ['hc-light', 'High Contrast Light'],
  ['hc-dark', 'High Contrast Dark'],
];
export const densities = [
  ['compact', 'Compact'],
  ['comfortable', 'Comfortable'],
  ['touch', 'Touch'],
];
export function Choice({ label, value, choices, onChange }) {
  return (
    <label className="profile-line">
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {choices.map(([v, n]) => (
          <option key={v} value={v}>
            {n}
          </option>
        ))}
      </select>
    </label>
  );
}
function Properties({ rows }) {
  return (
    <dl className="inspector-properties">
      {rows.map(([key, value]) => (
        <React.Fragment key={key}>
          <dt>{key}</dt>
          <dd title={String(value)}>
            {typeof value === 'object'
              ? JSON.stringify(value)
              : String(value ?? '—')}
          </dd>
        </React.Fragment>
      ))}
    </dl>
  );
}
export function Inspector({
  entry,
  page,
  group,
  live,
  part,
  pin,
  onPin,
  theme,
  setTheme,
  density,
  setDensity,
  notes,
  setNote,
  navigate,
  close,
  mobile,
}) {
  const example = page?.id === 'linked';
  const research = page?.id === 'references';
  return (
    <aside id="atlas-inspector" className="inspector" aria-label="Inspector">
      <div className="pane-head">
        <span>Inspector</span>
        <div className="inline">
          <IconButton
            icon={pin ? 'pinned' : 'pin'}
            label={pin ? 'Unpin inspector' : 'Pin inspector'}
            aria-pressed={!!pin}
            onClick={onPin}
          />
          {mobile && (
            <IconButton icon="close" label="Close inspector" onClick={close} />
          )}
        </div>
      </div>
      <section className="inspect-identity">
        <span className={'subject-icon ' + (entry ? group.id : 'overlays')}>
          <Glyph
            name={entry ? groupGlyph[group.id] : (page?.icon ?? 'package')}
            size={21}
          />
        </span>
        <div>
          <strong>
            {entry?.title ?? (example || research ? page.title : 'UX Core')}
          </strong>
          <small>
            {pin
              ? 'Pinned inspection'
              : entry
                ? 'Public API'
                : example || research
                  ? page.group
                  : 'Package manifest'}
          </small>
        </div>
      </section>
      {example || research ? (
        <section>
          <h3>{example ? 'Example details' : 'Source guide'}</h3>
          <p>
            {example
              ? 'This example composes UX Core controls in the Atlas. The sample events and selection state belong to this view.'
              : 'Product documentation describes the observed interaction. Each GUI3 adaptation is a design option.'}
          </p>
        </section>
      ) : (
        <section>
          <h3>{entry ? 'Feature details' : 'Package details'}</h3>
          <Properties
            rows={
              entry
                ? [
                    ['Export', entry.id],
                    ['Family', group.title],
                    ['Module', entry.entry ?? './'],
                    ['Planned gate', entry.group === 'icons' ? 'M1' : 'M3'],
                  ]
                : [
                    ['Package', '@gui3/ux-core'],
                    ['Version', '0.1.0'],
                    ['Node', 'N05'],
                    ['Public exports', 14],
                    ['Preview app', 'Atlas 0.2.0'],
                  ]
            }
          />
        </section>
      )}
      {(entry || example) && (
        <section>
          <h3>{pin ? 'Captured state' : 'Live state'}</h3>
          {Object.keys(live ?? {}).length ? (
            <Properties rows={Object.entries(live)} />
          ) : (
            <p>Run the specimen to inspect its state.</p>
          )}
        </section>
      )}
      {part && (
        <section>
          <h3>Selected part</h3>
          <Properties rows={Object.entries(part)} />
        </section>
      )}
      {!entry && !example && !research && (
        <section>
          <h3>Dependencies</h3>
          <Properties
            rows={[
              ['Standards', '0.4.1'],
              ['Tokens', '0.4.0'],
              ['Icon mapping', '6.5.1'],
              ['Icon Atlas preview', '6.5.2'],
            ]}
          />
        </section>
      )}
      {(example || research) && (
        <section className="spec-links">
          <h3>GUI3 specifications</h3>
          <a
            href="https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK"
            target="_blank"
            rel="noreferrer"
          >
            Latest standards
          </a>
          <a
            href="https://docs.google.com/document/d/1VsO-Qi_RcsTjOqT8jtGMdYWPI3yXtrTf2CAI3Tm26cI/edit"
            target="_blank"
            rel="noreferrer"
          >
            N05–N09 delivery specs
          </a>
          <a
            href="https://docs.google.com/document/d/1Kw5XP4PkhjXp6WAR5Jo8RIqMqa_yu3vKW95zBo2e-Ww/edit"
            target="_blank"
            rel="noreferrer"
          >
            N12–N14 delivery specs
          </a>
        </section>
      )}
      <section>
        <h3>Appearance</h3>
        <Choice
          label="Theme"
          choices={themes}
          value={theme}
          onChange={setTheme}
        />
        <Choice
          label="Density"
          choices={densities}
          value={density}
          onChange={setDensity}
        />
      </section>
      {entry ? (
        <>
          <section>
            <h3>Related features</h3>
            <div className="related">
              {entry.related.map((id) => (
                <Button key={id} onClick={() => navigate(id)}>
                  {id}
                  <Glyph name="chevron-right" size={12} />
                </Button>
              ))}
            </div>
          </section>
          <section>
            <h3>
              <label htmlFor="feature-note">Review note</label>
            </h3>
            <textarea
              id="feature-note"
              value={notes[entry.id] ?? ''}
              onChange={(e) => setNote(entry.id, e.target.value)}
              placeholder="Add a note for this feature…"
              rows="3"
            />
            <small className="local-note">Saved on this device</small>
          </section>
        </>
      ) : (
        <section className="inspector-guide">
          <h3>Keyboard shortcuts</h3>
          <div>
            <span>Quick open</span>
            <kbd>Ctrl / ⌘ K</kbd>
          </div>
          <div>
            <span>Filter explorer</span>
            <kbd>/</kbd>
          </div>
          <div>
            <span>Event log</span>
            <kbd>Ctrl / ⌘ J</kbd>
          </div>
        </section>
      )}
    </aside>
  );
}
