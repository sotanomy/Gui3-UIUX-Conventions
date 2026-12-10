import React, { useEffect, useState } from 'react';
import { BasePressable } from '@gui3/ux-core';
import { Button, Glyph } from '../ui.jsx';

export function PressLab({ emit, report }) {
  const [state, setState] = useState('ready');
  const [count, setCount] = useState(0);
  const [last, setLast] = useState(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    report({
      state,
      entityId: 42,
      commandCount: count,
      focused,
      lastCommand: last ? JSON.stringify(last) : '—',
    });
  }, [state, count, last, focused, report]);
  function changeState(value) {
    setState(value);
    emit('state', value);
  }
  function press(command) {
    setCount((c) => c + 1);
    setLast(command);
    emit('press', JSON.stringify(command));
  }
  return (
    <section className="lab ix-lab">
      <div className="lab-bar ix-controls">
        <label className="field">
          Button state{' '}
          <select
            className="control"
            value={state}
            onChange={(e) => changeState(e.target.value)}
          >
            <option value="ready">Ready</option>
            <option value="pending">Pending</option>
            <option value="disabled">Disabled</option>
          </select>
        </label>
        <Button
          className="mini-btn"
          onClick={() => {
            setCount(0);
            setLast(null);
            emit('reset', 'Press count cleared');
          }}
        >
          Reset count
        </Button>
      </div>
      <div className="specimen-board ix-board ix-press-stage">
        <div className="ix-instrument">
          <div className="ix-instrument-head">
            <span>Inspect command</span>
            <code>#42</code>
          </div>
          <div className="ix-press-line">
            <BasePressable
              className="ix-press-button"
              pending={state === 'pending'}
              disabled={state === 'disabled'}
              entityId={42}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onCommand={press}
            >
              <Glyph name="inspect" /> Inspect object
            </BasePressable>
            <div className="ix-count" aria-live="polite" aria-atomic="true">
              <strong>{String(count).padStart(2, '0')}</strong>
              <span>commands</span>
            </div>
          </div>
          <div className="ix-rail">
            <span className="ix-dot" data-state={state} />
            <span>
              {state === 'ready'
                ? 'Ready to inspect'
                : state === 'pending'
                  ? 'Pending · focus retained'
                  : 'Disabled · unavailable'}
            </span>
          </div>
        </div>
      </div>
      <div className="ix-instruction">
        <kbd>Enter</kbd>
        <span>or</span>
        <kbd>Space</kbd>
        <span>activates the focused button.</span>
      </div>
      <div className="output ix-output">
        <span>Last command</span>
        <code>{last ? JSON.stringify(last) : 'Awaiting input'}</code>
      </div>
    </section>
  );
}
