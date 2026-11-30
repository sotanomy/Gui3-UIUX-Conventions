import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { Button, IconButton } from './ui.jsx';
import './pane-sizes.css';

const sides = ['explorer', 'inspector'];
const names = { explorer: 'Explorer', inspector: 'Inspector' };
const storageKey = 'gui3-ux-atlas:pane-widths';

function readPreferences() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    return Object.fromEntries(
      sides
        .filter((side) => Number.isSafeInteger(data?.[side]) && data[side] > 0)
        .map((side) => [side, data[side]])
    );
  } catch {
    return {};
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

// Keep the available editor space when the window narrows, without overwriting
// the user's saved sizes. Resize the two expandable portions proportionally.
function fitPanes(visible, preferred, metrics) {
  const active = sides.filter((side) => visible[side]);
  const { minimum, defaults, available, band } = metrics;
  const budget = Math.max(
    active.length * minimum,
    Math.floor(available - active.length * band)
  );
  const widths = Object.fromEntries(
    active.map((side) => [
      side,
      Math.max(minimum, preferred[side] ?? defaults[side]),
    ])
  );
  const total = active.reduce((value, side) => value + widths[side], 0);
  if (total > budget) {
    const fraction =
      (budget - active.length * minimum) / (total - active.length * minimum);
    for (const side of active)
      widths[side] = minimum + Math.floor((widths[side] - minimum) * fraction);
  }
  return Object.fromEntries(
    active.map((side) => [
      side,
      {
        width: widths[side],
        min: minimum,
        max:
          budget -
          (widths[side === 'explorer' ? 'inspector' : 'explorer'] ?? 0),
        defaultWidth: defaults[side],
      },
    ])
  );
}

export function usePaneSizes({ explorer, inspector }) {
  const ref = useRef(null);
  const [preferred, setPreferred] = useState(readPreferences);
  const [metrics, setMetrics] = useState({
    defaults: { explorer: 320, inspector: 280 },
    minimum: 170,
    available: 1200,
    band: 6,
  });
  useLayoutEffect(() => {
    const shell = ref.current;
    if (!shell) return;
    function measure() {
      const css = getComputedStyle(shell);
      const pixels = (token, fallback) =>
        parseFloat(css.getPropertyValue(token)) || fallback;
      const available =
        shell.clientWidth -
        (shell.querySelector(':scope > .activity')?.getBoundingClientRect()
          .width ?? 0);
      const editorReserve =
        24 *
        parseFloat(
          getComputedStyle(shell.ownerDocument.documentElement).fontSize
        );
      setMetrics({
        defaults: {
          explorer: pixels('--gui3-sidebar-width', 320),
          inspector: pixels('--gui3-inspector-width', 280),
        },
        minimum: pixels('--gui3-sidebar-min-width', 170),
        band: pixels('--gui3-splitter-hit-size', 6),
        available: available - Math.min(editorReserve, available / 2),
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(shell);
    return () => observer.disconnect();
  }, [explorer, inspector]);

  const limits = fitPanes({ explorer, inspector }, preferred, metrics);
  const style = Object.fromEntries(
    Object.entries(limits).map(([side, value]) => [
      '--atlas-' + side + '-width',
      value.width + 'px',
    ])
  );
  function resize(side, pixels, persist = true) {
    const range = limits[side];
    if (!range || !Number.isFinite(pixels)) return;
    const next = { ...preferred };
    // Anchor the other visible pane at its displayed size when a user drags.
    for (const visible of Object.keys(limits))
      next[visible] = limits[visible].width;
    next[side] = clamp(pixels, range.min, range.max);
    setPreferred(next);
    if (persist) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* Profile storage can be unavailable. */
      }
    }
  }
  return { ref, style, limits, resize };
}

export function PaneResizer({ side, panes, controls }) {
  const drag = useRef(null);
  const range = panes.limits[side];
  if (!range) return null;
  function sign(element) {
    const rtl = getComputedStyle(element).direction === 'rtl';
    return (side === 'explorer' ? 1 : -1) * (rtl ? -1 : 1);
  }
  function finish(event, cancel = false) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    drag.current = null;
    panes.resize(side, cancel ? current.width : current.last, !cancel);
    event.currentTarget.removeAttribute('data-dragging');
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }
  return (
    <div
      className="pane-resizer"
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={names[side] + ' width'}
      aria-controls={controls}
      aria-valuemin={range.min}
      aria-valuemax={range.max}
      aria-valuenow={range.width}
      aria-valuetext={range.width + ' pixels'}
      title={
        names[side] + ' width · Drag or use arrow keys · Double-click to reset'
      }
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || drag.current) return;
        const target = event.currentTarget;
        target.focus({ preventScroll: true });
        target.setPointerCapture(event.pointerId);
        target.setAttribute('data-dragging', '');
        drag.current = {
          pointer: event.pointerId,
          x: event.clientX,
          width: range.width,
          last: range.width,
          sign: sign(target),
        };
        event.preventDefault();
      }}
      onPointerMove={(event) => {
        const current = drag.current;
        if (!current || current.pointer !== event.pointerId) return;
        const next = clamp(
          current.width + current.sign * (event.clientX - current.x),
          range.min,
          range.max
        );
        if (next === current.last) return;
        current.last = next;
        panes.resize(side, next, false);
      }}
      onPointerUp={(event) => finish(event)}
      onPointerCancel={(event) => finish(event, true)}
      onLostPointerCapture={(event) => finish(event, true)}
      onDoubleClick={() => panes.resize(side, range.defaultWidth)}
      onKeyDown={(event) => {
        const step = event.altKey ? 1 : event.shiftKey ? 32 : 8;
        const keyWidths = {
          ArrowLeft: range.width - sign(event.currentTarget) * step,
          ArrowRight: range.width + sign(event.currentTarget) * step,
          Home: range.min,
          End: range.max,
          0: range.defaultWidth,
        };
        if (!Object.hasOwn(keyWidths, event.key)) return;
        event.preventDefault();
        panes.resize(side, keyWidths[event.key]);
      }}
    />
  );
}

function WidthControl({ side, panes }) {
  const range = panes.limits[side];
  const [text, setText] = useState(null);
  const label = names[side] + ' width in pixels';
  function commit() {
    if (text !== null && text.trim() && Number.isFinite(Number(text)))
      panes.resize(side, Number(text));
    setText(null);
  }
  return (
    <div className="pane-width-row">
      <label>
        <span>{names[side]} (px)</span>
        <input
          aria-label={label}
          type="number"
          min={range.min}
          max={range.max}
          value={text ?? range.width}
          onChange={(event) => setText(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              commit();
            }
          }}
        />
      </label>
      <IconButton
        icon="remove"
        label={'Decrease ' + names[side] + ' width by one pixel'}
        disabled={range.width <= range.min}
        onClick={() => {
          setText(null);
          panes.resize(side, range.width - 1);
        }}
      />
      <IconButton
        icon="add"
        label={'Increase ' + names[side] + ' width by one pixel'}
        disabled={range.width >= range.max}
        onClick={() => {
          setText(null);
          panes.resize(side, range.width + 1);
        }}
      />
      <Button
        className="quiet"
        aria-label={'Reset ' + names[side] + ' width'}
        onClick={() => {
          setText(null);
          panes.resize(side, range.defaultWidth);
        }}
      >
        Reset
      </Button>
    </div>
  );
}

// An equivalent non-drag path is useful on touchscreens and at high zoom.
export function PaneSizeButton({ panes }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const active = Object.keys(panes.limits);
  if (!active.length) return null;
  return (
    <>
      <IconButton
        icon="settings-gear"
        label="Resize panes"
        popoverTarget={id}
        aria-expanded={open}
        aria-controls={id}
      />
      <div
        className="pane-size-menu"
        id={id}
        popover="auto"
        role="group"
        aria-label="Pane widths"
        onToggle={(event) => setOpen(event.newState === 'open')}
      >
        <h2>Pane widths</h2>
        {active.map((side) => (
          <WidthControl key={side} side={side} panes={panes} />
        ))}
      </div>
    </>
  );
}
