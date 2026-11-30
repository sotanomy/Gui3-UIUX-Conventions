import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BasePressable } from '@gui3/ux-core';
import { attachRovingFocus } from '@gui3/ux-core/dom';
import { Glyph } from '../ui.jsx';

const commands = [
  { key: 'search', label: 'Find' },
  { key: 'filter', label: 'Filter' },
  { key: 'copy', label: 'Copy' },
  { key: 'settings', label: 'Rename' },
];

export function RovingLab({ emit, report }) {
  const [orientation, setOrientation] = useState('horizontal'),
    [loop, setLoop] = useState(true),
    [rtl, setRtl] = useState(false),
    [skip, setSkip] = useState(true);
  const [focused, setFocused] = useState('—'),
    [selected, setSelected] = useState('search');
  const [editing, setEditing] = useState(false),
    [name, setName] = useState('Layer 01'),
    [draft, setDraft] = useState(name);
  const group = useRef(null),
    input = useRef(null),
    rename = useRef(null),
    returnToToolbar = useRef(false);
  useLayoutEffect(() => {
    const roving = attachRovingFocus(group.current, { orientation, loop });
    return () => roving.dispose();
  }, [orientation, loop]);
  useLayoutEffect(() => {
    if (editing) {
      input.current.focus();
      input.current.select();
    } else if (returnToToolbar.current) {
      returnToToolbar.current = false;
      rename.current?.focus();
    }
  }, [editing]);
  useEffect(() => {
    report({
      orientation,
      loop,
      direction: rtl ? 'rtl' : 'ltr',
      skipDisabled: skip,
      focused,
      selected,
      editing,
      name,
    });
  }, [orientation, loop, rtl, skip, focused, selected, editing, name, report]);
  function choose(key) {
    if (key === 'settings') {
      setDraft(name);
      setEditing(true);
      emit('edit.start', name);
      return;
    }
    setSelected(key);
    emit('select', key);
  }
  function finish(commit) {
    const value = draft.trim();
    if (commit && !value) return;
    if (commit) setName(value);
    emit(commit ? 'edit.commit' : 'edit.cancel', commit ? value : name);
    returnToToolbar.current = true;
    setEditing(false);
  }
  return (
    <section className="lab ix-lab">
      <div className="lab-bar ix-controls">
        <label className="field">
          Direction{' '}
          <select
            className="control"
            value={orientation}
            onChange={(e) => setOrientation(e.target.value)}
          >
            <option value="horizontal">Horizontal</option>
            <option value="vertical">Vertical</option>
          </select>
        </label>
        <label className="ix-check">
          <input
            type="checkbox"
            checked={loop}
            onChange={(e) => setLoop(e.target.checked)}
          />{' '}
          Loop
        </label>
        <label className="ix-check">
          <input
            type="checkbox"
            checked={rtl}
            onChange={(e) => setRtl(e.target.checked)}
          />{' '}
          RTL
        </label>
        <label className="ix-check">
          <input
            type="checkbox"
            checked={skip}
            onChange={(e) => setSkip(e.target.checked)}
          />{' '}
          Disable Filter
        </label>
      </div>
      <div className="specimen-board ix-board ix-roving-stage">
        <div className="ix-instrument">
          <div className="ix-instrument-head">
            <span>Object tools</span>
            <code>{name}</code>
          </div>
          <div
            role="toolbar"
            aria-label="Object tools"
            aria-orientation={orientation}
            dir={rtl ? 'rtl' : 'ltr'}
            className="ix-toolrow"
            ref={group}
            data-orientation={orientation}
          >
            {commands.map((tool) => (
              <BasePressable
                key={tool.key}
                ref={tool.key === 'settings' ? rename : undefined}
                data-gui3-roving-item=""
                className="ix-tool"
                disabled={skip && tool.key === 'filter'}
                aria-pressed={
                  tool.key === 'settings' ? undefined : selected === tool.key
                }
                aria-expanded={tool.key === 'settings' ? editing : undefined}
                onFocus={() => {
                  setFocused(tool.label);
                  emit('focus', tool.label);
                }}
                onBlur={() => setFocused('—')}
                onCommand={() => choose(tool.key)}
              >
                <Glyph name={tool.key} />
                {tool.label}
              </BasePressable>
            ))}
          </div>
          {editing && (
            <form
              className="ix-edit"
              onSubmit={(e) => {
                e.preventDefault();
                finish(true);
              }}
            >
              <label className="field">
                Object name{' '}
                <input
                  ref={input}
                  className="control"
                  value={draft}
                  required
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      e.stopPropagation();
                      finish(false);
                    }
                  }}
                />
              </label>
              <BasePressable
                className="mini-btn"
                type="button"
                onCommand={() => finish(true)}
                disabled={!draft.trim()}
              >
                Save
              </BasePressable>
              <BasePressable
                className="mini-btn"
                type="button"
                onCommand={() => finish(false)}
              >
                Cancel
              </BasePressable>
            </form>
          )}
        </div>
      </div>
      <div className="ix-instruction">
        <kbd>{orientation === 'horizontal' ? '← →' : '↑ ↓'}</kbd>
        <span>moves focus.</span>
        <kbd>Enter</kbd>
        <span>runs the focused tool.</span>
      </div>
      <div className="output ix-output">
        <span>Selected tool</span>
        <code>{commands.find((t) => t.key === selected).label}</code>
        <span>Focus</span>
        <code>{focused}</code>
      </div>
    </section>
  );
}
