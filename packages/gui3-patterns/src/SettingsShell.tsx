// N12 SettingsShell: Code-OSS style settings editor: search, a section tree and labelled property rows with a modified
// marker and per-row reset. Section and setting IDs are numeric; 0 is a valid ID.
import { useMemo, useState, type ReactNode } from 'react';
import { Button, Input, type ChangeCommand } from '@gui3/primitives';

export interface SettingDefinition { readonly id: number; readonly section: number; readonly key: string; readonly label: string; readonly description: string; readonly defaultValue: string }
export interface SettingSection { readonly id: number; readonly title: string }
export interface SettingsShellProps {
  readonly sections: readonly SettingSection[];
  readonly settings: readonly SettingDefinition[];
  readonly values: Readonly<Record<number, string>>;
  readonly onChange: (id: number, value: string | undefined) => void;
  readonly renderControl?: (setting: SettingDefinition, value: string, set: (value: string) => void) => ReactNode;
}

export function searchSettings(settings: readonly SettingDefinition[], query: string): SettingDefinition[] {
  const q = query.trim().toLowerCase();
  return q ? settings.filter(s => [s.key, s.label, s.description].some(t => t.toLowerCase().includes(q))) : [...settings];
}

export function SettingsShell({ sections, settings, values, onChange, renderControl }: SettingsShellProps) {
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<number | null>(sections.length ? sections[0].id : null);
  const visible = useMemo(() => searchSettings(settings, query).filter(s => query.trim() !== '' || section === null || s.section === section), [settings, query, section]);
  const modified = (s: SettingDefinition) => Object.hasOwn(values, s.id) && values[s.id] !== s.defaultValue;
  return (
    <div className="gui3-pattern-settings" data-gui3-pattern="SettingsShell">
      <Input type="search" aria-label="Search settings" value={query} onCommand={(command: ChangeCommand) => setQuery(command.value)} className="gui3-pattern-settings__search" />
      <nav aria-label="Settings sections" className="gui3-pattern-settings__nav">
        <ul role="listbox" aria-label="Sections">
          {sections.map(s => (
            <li key={s.id} role="option" aria-selected={section === s.id} tabIndex={section === s.id ? 0 : -1} data-section-id={s.id}
              onClick={() => setSection(s.id)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSection(s.id); } }}>
              {s.title} <span className="gui3-pattern-settings__count">{settings.filter(x => x.section === s.id && modified(x)).length || ''}</span>
            </li>
          ))}
        </ul>
      </nav>
      <div className="gui3-pattern-settings__rows" role="list" aria-label="Settings">
        {visible.length === 0 ? <p role="status">No settings match “{query}”.</p> : visible.map(s => {
          const value = Object.hasOwn(values, s.id) ? values[s.id] : s.defaultValue;
          return (
            <div key={s.id} role="listitem" className="gui3-pattern-settings__row" data-setting-id={s.id} data-modified={modified(s) || undefined}>
              <label htmlFor={`gui3-setting-${s.id}`}><strong>{s.label}</strong> <code>{s.key}</code></label>
              <p>{s.description}</p>
              {renderControl ? renderControl(s, value, v => onChange(s.id, v))
                : <Input id={`gui3-setting-${s.id}`} value={value} onCommand={(command: ChangeCommand) => onChange(s.id, command.value)} />}
              {modified(s) ? <Button onCommand={() => onChange(s.id, undefined)} aria-label={`Reset ${s.label}`}>Reset</Button> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
