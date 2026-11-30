import { useEffect, useLayoutEffect, useRef } from 'react';
import { Portal } from '@gui3/ux-core';
import type { MarkerShape, PointId, SeriesId, SeriesPattern } from './types.js';
import { dashArrayForPattern, formatChartNumber } from './series-cues.js';

const useIsoLayoutEffect = typeof globalThis.HTMLElement === 'undefined' ? useEffect : useLayoutEffect;

export interface ChartTooltipRow {
  readonly seriesId: SeriesId;
  readonly label: string;
  readonly value: number | null;
  readonly formattedValue?: string;
  readonly unit?: string;
  readonly color: string;
  readonly pattern: SeriesPattern;
  readonly marker: MarkerShape;
  readonly active?: boolean;
}

export interface ChartTooltipProps {
  readonly open: boolean;
  readonly trigger: Element | null;
  readonly anchorX: number;
  readonly anchorY: number;
  readonly heading: string;
  readonly pointId?: PointId;
  readonly rows: readonly ChartTooltipRow[];
  readonly tokensHref?: string;
}

const PORTAL_FALLBACK_STYLE_ID = 'gui3-charts-portal-styles';
const PORTAL_FALLBACK_CSS = `
.gui3-root .gui3-chart-tooltip{position:fixed;inset-block-start:0;inset-inline-start:0;z-index:var(--gui3-z-tooltip,1000);pointer-events:none;min-width:11em;max-width:22em;padding:var(--gui3-space-2,0.5rem) var(--gui3-space-3,0.75rem);background:var(--gui3-widget-bg);color:var(--gui3-widget-fg);border:var(--gui3-border-width) solid var(--gui3-input-border);border-radius:var(--gui3-radius-widget);box-shadow:var(--gui3-elevation-popover);font-family:var(--gui3-font-ui);font-size:var(--gui3-font-size-small);line-height:var(--gui3-line-height);box-sizing:border-box}
.gui3-root .gui3-chart-tooltip-head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--gui3-space-2);padding-bottom:var(--gui3-space-1);margin-bottom:var(--gui3-space-1);border-bottom:var(--gui3-border-width) solid var(--gui3-border);font-weight:600}
.gui3-root .gui3-chart-tooltip-id{font-family:var(--gui3-font-mono);font-size:var(--gui3-font-size-status);color:var(--gui3-muted-fg);font-variant-numeric:tabular-nums}
.gui3-root .gui3-chart-tooltip-rows{display:flex;flex-direction:column;gap:var(--gui3-space-1)}
.gui3-root .gui3-chart-tooltip-row{display:flex;align-items:center;justify-content:space-between;gap:var(--gui3-space-3)}
.gui3-root .gui3-chart-tooltip-series{display:inline-flex;align-items:center;gap:var(--gui3-space-1);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gui3-root .gui3-chart-tooltip-val{font-family:var(--gui3-font-mono);font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}
.gui3-root .gui3-chart-tooltip-missing{color:var(--gui3-warning-fg);font-style:italic}
.gui3-root .gui3-chart-legend-swatch{display:inline-flex;align-items:center;justify-content:center;width:1.75em;height:0.9em;vertical-align:middle;flex:0 0 auto}
`;

function ensureOwnerDocumentStyles(doc: Document | null | undefined): void {
  if (!doc || !doc.head) return;
  if (doc.getElementById(PORTAL_FALLBACK_STYLE_ID)) return;
  const styleEl = doc.createElement('style');
  styleEl.id = PORTAL_FALLBACK_STYLE_ID;
  styleEl.textContent = PORTAL_FALLBACK_CSS;
  doc.head.appendChild(styleEl);
}

export function SeriesCueSwatch({
  color,
  pattern,
  marker,
}: {
  readonly color: string;
  readonly pattern: SeriesPattern;
  readonly marker: MarkerShape;
}) {
  const dash = dashArrayForPattern(pattern).join(',');
  return (
    <svg
      className="gui3-chart-legend-swatch"
      viewBox="0 0 28 12"
      aria-hidden="true"
      focusable="false"
    >
      <line
        x1="1"
        y1="6"
        x2="27"
        y2="6"
        stroke={color}
        strokeWidth="2"
        strokeDasharray={dash || undefined}
      />
      {marker === 'circle' && <circle cx="14" cy="6" r="3.2" fill={color} stroke={color} strokeWidth="1.2" />}
      {marker === 'square' && <rect x="11" y="3" width="6" height="6" fill={color} stroke={color} strokeWidth="1.2" />}
      {marker === 'diamond' && <polygon points="14,2 18,6 14,10 10,6" fill={color} stroke={color} strokeWidth="1.2" />}
      {marker === 'triangle-up' && <polygon points="14,2 18,9.5 10,9.5" fill={color} stroke={color} strokeWidth="1.2" />}
      {marker === 'triangle-down' && <polygon points="10,2.5 18,2.5 14,10" fill={color} stroke={color} strokeWidth="1.2" />}
      {marker === 'cross' && (
        <g stroke={color} strokeWidth="2">
          <line x1="10.5" y1="6" x2="17.5" y2="6" />
          <line x1="14" y1="2.5" x2="14" y2="9.5" />
        </g>
      )}
    </svg>
  );
}

export function ChartTooltip({
  open,
  trigger,
  anchorX,
  anchorY,
  heading,
  pointId,
  rows,
  tokensHref,
}: ChartTooltipProps) {
  const tipRef = useRef<HTMLDivElement | null>(null);

  useIsoLayoutEffect(() => {
    if (!open || !trigger) return;
    const doc = trigger.ownerDocument;
    if (doc !== globalThis.document) {
      ensureOwnerDocumentStyles(doc);
    }
    const el = tipRef.current;
    const view = doc?.defaultView;
    if (!el || !view) return;

    const triggerRect = trigger.getBoundingClientRect();
    const tipRect = el.getBoundingClientRect();
    const pad = 10;
    const offset = 14;

    let clientX = triggerRect.left + anchorX + offset;
    let clientY = triggerRect.top + anchorY - tipRect.height * 0.5;

    if (clientX + tipRect.width + pad > view.innerWidth) {
      clientX = Math.max(pad, triggerRect.left + anchorX - tipRect.width - offset);
    }
    if (clientY + tipRect.height + pad > view.innerHeight) {
      clientY = Math.max(pad, view.innerHeight - tipRect.height - pad);
    }
    if (clientY < pad) {
      clientY = pad;
    }
    if (clientX < pad) {
      clientX = pad;
    }

    el.style.transform = `translate3d(${Math.round(clientX)}px, ${Math.round(clientY)}px, 0)`;
  }, [open, trigger, anchorX, anchorY, heading, pointId, rows]);

  if (!open || !trigger || rows.length === 0) return null;

  return (
    <Portal trigger={trigger} tokensHref={tokensHref}>
      <div
        ref={tipRef}
        role="tooltip"
        className="gui3-chart-tooltip"
        data-gui3-chart-tooltip="true"
      >
        <div className="gui3-chart-tooltip-head">
          <span>{heading}</span>
          {pointId !== undefined && (
            <span className="gui3-chart-tooltip-id">ID {String(pointId)}</span>
          )}
        </div>
        <div className="gui3-chart-tooltip-rows">
          {rows.map((row) => {
            const isMissing = row.value === null || !Number.isFinite(row.value);
            const display = row.formattedValue ?? formatChartNumber(row.value, row.unit);
            return (
              <div
                key={String(row.seriesId)}
                className="gui3-chart-tooltip-row"
                data-active={row.active || undefined}
              >
                <span className="gui3-chart-tooltip-series">
                  <SeriesCueSwatch
                    color={row.color}
                    pattern={row.pattern}
                    marker={row.marker}
                  />
                  <span>{row.label}</span>
                </span>
                <span
                  className={
                    isMissing
                      ? 'gui3-chart-tooltip-val gui3-chart-tooltip-missing'
                      : 'gui3-chart-tooltip-val'
                  }
                >
                  {display}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Portal>
  );
}
