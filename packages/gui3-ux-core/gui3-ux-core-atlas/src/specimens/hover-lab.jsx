import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { BasePressable } from '@gui3/ux-core';
import { attachHoverIntent } from '@gui3/ux-core/dom';
import { Glyph } from '../ui.jsx';

export function HoverLab({ emit, report }) {
  const [delays, setDelays] = useState('standard'),
    [open, setOpen] = useState(false),
    [count, setCount] = useState(0);
  const panelId = useId(),
    trigger = useRef(null),
    panel = useRef(null),
    binding = useRef(null);
  const fast = delays === 'fast',
    openDelay = fast ? 60 : 180,
    closeDelay = fast ? 80 : 140,
    transitDelay = fast ? 350 : 650;
  useLayoutEffect(() => {
    const node = panel.current;
    node.hidden = true;
    setOpen(false);
    const instance = attachHoverIntent(trigger.current, {
      getPanel: () => node,
      openDelay,
      closeDelay,
      transitDelay,
      onOpen() {
        node.hidden = false;
        setOpen(true);
        setCount((n) => n + 1);
        emit('hover.open', 'Layer preview');
      },
      onClose() {
        node.hidden = true;
        setOpen(false);
        emit('hover.close', 'Layer preview');
      },
    });
    binding.current = instance;
    return () => {
      instance.dispose();
      binding.current = null;
      node.hidden = true;
    };
  }, [openDelay, closeDelay, transitDelay, emit]);
  useEffect(() => {
    report({ open, openDelay, closeDelay, transitDelay, openCount: count });
  }, [open, openDelay, closeDelay, transitDelay, count, report]);
  function closeAndRestore() {
    binding.current?.close();
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <section className="lab ix-lab">
      <div className="lab-bar ix-controls">
        <label className="field">
          Timing{' '}
          <select
            className="control"
            value={delays}
            onChange={(e) => setDelays(e.target.value)}
          >
            <option value="standard">Standard</option>
            <option value="fast">Fast</option>
          </select>
        </label>
        <span className="ix-timing">
          {openDelay} ms open <span aria-hidden="true">/</span> {closeDelay} ms
          close
        </span>
      </div>
      <div
        className="specimen-board ix-board ix-hover-stage"
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            e.preventDefault();
            closeAndRestore();
          }
        }}
      >
        <div className="ix-hover-route" aria-hidden="true">
          <span />
        </div>
        <div className="ix-hover-anchor">
          <BasePressable
            className="ix-hover-target"
            ref={trigger}
            aria-expanded={open}
            aria-controls={panelId}
            onCommand={() => {
              binding.current?.open();
              panel.current
                ?.querySelector('button')
                ?.focus({ preventScroll: true });
            }}
          >
            <Glyph name="inspect" /> Preview layer
          </BasePressable>
        </div>
        <div className="ix-preview-slot">
          {!open && (
            <div className="ix-placeholder" aria-hidden="true">
              <Glyph name="list-tree" />
              <span>Preview destination</span>
            </div>
          )}
          <div
            ref={panel}
            id={panelId}
            role="region"
            aria-label="Layer preview"
            className="ix-hover-card"
            hidden={!open}
          >
            <div className="ix-instrument-head">
              <span>Layer preview</span>
              <code>01</code>
            </div>
            <div className="ix-preview-body">
              <span className="ix-layer-mark" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>Geometry layer</span>
            </div>
            <BasePressable className="mini-btn" onCommand={closeAndRestore}>
              Close preview
            </BasePressable>
          </div>
        </div>
      </div>
      <p className="ix-instruction">
        Hover over Preview layer, then move diagonally onto the card. Use Enter
        to open it from the keyboard.
      </p>
      <div className="output ix-output">
        <span>Preview</span>
        <code>{open ? 'Open' : 'Closed'}</code>
        <span>Transit allowance</span>
        <code>{transitDelay} ms</code>
      </div>
    </section>
  );
}
