import React, { useEffect, useId, useRef, useState } from 'react';
import { inSafeTriangle } from '@gui3/ux-core/dom';
import { Button } from '../ui.jsx';

const W = 440,
  H = 192;
const layouts = {
  left: {
    origin: { x: 48, y: 94 },
    box: { left: 302, right: 403, top: 49, bottom: 143 },
    sample: { x: 174, y: 95 },
  },
  right: {
    origin: { x: 392, y: 94 },
    box: { left: 37, right: 138, top: 49, bottom: 143 },
    sample: { x: 266, y: 95 },
  },
  top: {
    origin: { x: 220, y: 29 },
    box: { left: 156, right: 284, top: 133, bottom: 169 },
    sample: { x: 220, y: 85 },
  },
  bottom: {
    origin: { x: 220, y: 166 },
    box: { left: 156, right: 284, top: 23, bottom: 59 },
    sample: { x: 220, y: 100 },
  },
};
const clamp = (n, max) => Math.min(max, Math.max(0, Math.round(n)));
function facingEdge(side, box) {
  if (side === 'left' || side === 'right') {
    const x = side === 'left' ? box.left : box.right;
    return [
      [x, box.top],
      [x, box.bottom],
    ];
  }
  const y = side === 'top' ? box.top : box.bottom;
  return [
    [box.left, y],
    [box.right, y],
  ];
}

export function TriangleLab({ emit, report }) {
  const [side, setSide] = useState('left'),
    [point, setPoint] = useState(layouts.left.sample);
  const svg = useRef(null),
    drag = useRef(false),
    gridId = useId().replace(/[^a-z0-9]/gi, '') + '-ix-grid';
  const { origin, box } = layouts[side],
    protectedPoint = inSafeTriangle(origin, point, box);
  const edge = facingEdge(side, box),
    points = [[origin.x, origin.y], ...edge].map((p) => p.join(',')).join(' ');
  useEffect(() => {
    report({
      origin: side,
      originXY: origin.x + ', ' + origin.y,
      sampleX: point.x,
      sampleY: point.y,
      verdict: protectedPoint ? 'Protected' : 'Outside',
      panelBounds: [box.left, box.top, box.right, box.bottom].join(', '),
    });
  }, [side, origin, point, box, protectedPoint, report]);
  function place(x, y, log = true) {
    const sample = { x: clamp(x, W), y: clamp(y, H) };
    setPoint(sample);
    if (log)
      emit(
        'geometry.sample',
        sample.x +
          ', ' +
          sample.y +
          ' · ' +
          (inSafeTriangle(origin, sample, box) ? 'protected' : 'outside')
      );
  }
  function fromPointer(event, log) {
    const board = svg.current,
      matrix = board.getScreenCTM();
    if (!matrix) return;
    const client = board.createSVGPoint();
    client.x = event.clientX;
    client.y = event.clientY;
    const p = client.matrixTransform(matrix.inverse());
    place(p.x, p.y, log);
  }
  function changeSide(value) {
    setSide(value);
    setPoint(layouts[value].sample);
    emit('geometry.origin', value);
  }
  function key(event) {
    const directions = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    };
    if (!directions[event.key]) return;
    const [x, y] = directions[event.key],
      step = event.shiftKey ? 10 : 1;
    event.preventDefault();
    place(point.x + x * step, point.y + y * step);
  }
  return (
    <section className="lab ix-lab">
      <div className="lab-bar ix-controls">
        <label className="field">
          Origin side{' '}
          <select
            className="control"
            value={side}
            onChange={(e) => changeSide(e.target.value)}
          >
            {Object.keys(layouts).map((s) => (
              <option key={s} value={s}>
                {s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <Button
          className="mini-btn"
          onClick={() => {
            const p = layouts[side].sample;
            place(p.x, p.y);
          }}
        >
          Reset point
        </Button>
      </div>
      <div className="specimen-board ix-board ix-geometry-stage">
        <svg
          ref={svg}
          className="ix-coordinate-board"
          viewBox={'0 0 ' + W + ' ' + H}
          tabIndex="0"
          role="group"
          aria-label="Safe triangle coordinate board. Arrow keys move the sample. Hold Shift for ten units."
          onKeyDown={key}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = true;
            fromPointer(e, false);
          }}
          onPointerMove={(e) => {
            if (drag.current) fromPointer(e, false);
          }}
          onPointerUp={(e) => {
            if (drag.current) {
              drag.current = false;
              fromPointer(e, true);
            }
          }}
          onPointerCancel={() => {
            drag.current = false;
          }}
          onLostPointerCapture={() => {
            drag.current = false;
          }}
        >
          <defs>
            <pattern
              id={gridId}
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <path d="M16 0H0V16" className="ix-gridline" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill={'url(#' + gridId + ')'} />
          <polygon points={points} className="ix-triangle" />
          <rect
            x={box.left}
            y={box.top}
            width={box.right - box.left}
            height={box.bottom - box.top}
            rx="3"
            className="ix-panel-rect"
          />
          <text
            className="ix-svg-label"
            x={(box.left + box.right) / 2}
            y={(box.top + box.bottom) / 2 + 4}
            textAnchor="middle"
          >
            PANEL
          </text>
          <circle cx={origin.x} cy={origin.y} r="4" className="ix-origin" />
          <text
            className="ix-svg-label"
            x={origin.x}
            y={origin.y + (side === 'top' ? -10 : 17)}
            textAnchor="middle"
          >
            Origin
          </text>
          <g
            transform={'translate(' + point.x + ' ' + point.y + ')'}
            className="ix-probe"
            data-protected={protectedPoint}
          >
            <circle r="9" />
            <circle r="3" />
            <path d="M-15 0h4m22 0h4M0-15v4m0 22v4" />
          </g>
        </svg>
      </div>
      <div className="ix-coordinates">
        <label className="field">
          Sample X{' '}
          <input
            className="control"
            type="number"
            min={0}
            max={W}
            value={point.x}
            onChange={(e) => {
              if (Number.isFinite(e.target.valueAsNumber))
                place(e.target.valueAsNumber, point.y);
            }}
          />
        </label>
        <label className="field">
          Sample Y{' '}
          <input
            className="control"
            type="number"
            min={0}
            max={H}
            value={point.y}
            onChange={(e) => {
              if (Number.isFinite(e.target.valueAsNumber))
                place(point.x, e.target.valueAsNumber);
            }}
          />
        </label>
        <span
          className="ix-verdict"
          aria-live="polite"
          data-protected={protectedPoint}
        >
          {protectedPoint ? 'Inside safe triangle' : 'Outside safe triangle'}
        </span>
      </div>
      <p className="ix-instruction">
        Drag the crosshair or focus the board and use arrow keys. Shift moves
        ten units.
      </p>
    </section>
  );
}
