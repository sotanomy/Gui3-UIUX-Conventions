import {useId, useRef, useState} from 'react';
import type {KeyboardEvent, RefObject} from 'react';
import {Input} from '@gui3/primitives';
import {DialogSurface} from './DialogSurface.js';
import type {DialogProps} from './DialogSurface.js';
import {useHostLayoutEffect} from './useHostLayoutEffect.js';

export interface PaletteCommand {
  readonly id: string;
  readonly label: string;
  readonly keywords?: readonly string[];
  readonly disabled?: boolean;
  readonly run: () => void;
}
export interface CommandPaletteProps extends Omit<DialogProps, 'title' | 'children' | 'initialFocusRef'> {
  readonly title?: string;
  readonly commands: readonly PaletteCommand[];
}

interface CommandSearchProps extends Pick<CommandPaletteProps, 'commands' | 'onClose'> {
  readonly inputRef: RefObject<HTMLInputElement | null>;
}

function CommandSearch({commands, onClose, inputRef}: CommandSearchProps) {
  const listId = useId();
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const terms = query.trim().toLocaleLowerCase().split(/\s+/);
  const results = commands.filter(command => {
    const text = [command.label, ...(command.keywords ?? [])].join(' ').toLocaleLowerCase();
    return terms.every(term => text.includes(term));
  });
  const enabled = results.filter(command => !command.disabled);
  const active = enabled.find(command => command.id === activeId) ?? enabled[0];
  const index = active ? results.indexOf(active) : -1;
  const activeElementId = index >= 0 ? `${listId}-${index}` : undefined;
  useHostLayoutEffect(() => {
    if (activeElementId) inputRef.current?.ownerDocument.getElementById(activeElementId)?.scrollIntoView({block: 'nearest'});
  }, [activeElementId, active?.id, inputRef]);
  function execute(command?: PaletteCommand) {
    if (!command || command.disabled) return;
    onClose();
    command.run();
  }
  function move(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) execute(active);
      return;
    }
    if (!active || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const previous = enabled.indexOf(active);
    const last = enabled.length - 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? last :
      (previous + (event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length;
    setActiveId(enabled[next].id);
  }
  return <>
    <Input ref={inputRef} aria-label="Search commands" role="combobox" aria-autocomplete="list"
      aria-expanded="true" aria-controls={listId} aria-activedescendant={activeElementId}
      value={query} onCommand={({value}) => { setQuery(value); setActiveId(null); }} onKeyDown={move} />
    <ul id={listId} role="listbox" aria-label="Commands" className="g3-command-list">
      {results.map((command, i) => <li key={command.id} id={`${listId}-${i}`}
        role="option" aria-selected={active?.id === command.id} aria-disabled={command.disabled || undefined}
        onMouseDown={event => event.preventDefault()} onClick={() => execute(command)}>
        {command.label}
      </li>)}
    </ul>
    {!results.length && <p role="status">No matching commands</p>}
  </>;
}

export function CommandPalette({title = 'Command palette', commands, ...props}: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return <DialogSurface {...props} kind="palette" title={title} initialFocusRef={inputRef}>
    <CommandSearch commands={commands} onClose={props.onClose} inputRef={inputRef} />
  </DialogSurface>;
}
