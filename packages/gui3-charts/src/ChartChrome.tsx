import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon, createIconAdapter } from '@gui3/ux-core';
import { Badge, Button, Skeleton, ToggleButton } from '@gui3/primitives';
import type {
  ChartRendererMode,
  ChartStatus,
  MarkerShape,
  PointId,
  SeriesId,
  SeriesPattern,
} from './types.js';
import { SeriesCueSwatch } from './ChartTooltip.js';
import { formatChartNumber } from './series-cues.js';

const StatusGlyph = createIconAdapter({
  info: 'M600 100Q392 100 246.0 246.0Q100 392 100 600Q100 808 246.0 954.0Q392 1100 600 1100Q808 1100 954.0 954.0Q1100 808 1100 600Q1100 392 954.0 246.0Q808 100 600 100ZM600 176Q776 176 900.0 300.0Q1024 424 1024 600Q1024 776 900.0 900.0Q776 1024 600 1024Q424 1024 300.0 900.0Q176 776 176 600Q176 424 300.0 300.0Q424 176 600 176ZM560 520V880H640V520ZM560 320V420H640V320Z',
  warning: 'M600 124 84 1052H1116ZM600 280 984 976H216ZM560 480V740H640V480ZM560 812V896H640V812Z',
  refresh: 'M600 160Q418 160 289 289Q160 418 160 600Q160 782 289 911Q418 1040 600 1040Q756 1040 874 940L816 882Q720 960 600 960Q451 960 345.5 854.5Q240 749 240 600Q240 451 345.5 345.5Q451 240 600 240Q734 240 834 328L720 442H1000V162L890 272Q768 160 600 160Z',
  close: 'M312 256 256 312 544 600 256 888 312 944 600 656 888 944 944 888 656 600 944 312 888 256 600 544Z',
});

export interface LegendItemDescriptor {
  readonly id: SeriesId;
  readonly label: string;
  readonly visible: boolean;
  readonly color: string;
  readonly pattern: SeriesPattern;
  readonly marker: MarkerShape;
}

export interface FallbackTableRow {
  readonly pointId: PointId;
  readonly xLabel: string;
  readonly cells: ReadonlyArray<{
    readonly seriesId: SeriesId;
    readonly value: number | null;
    readonly unit?: string;
  }>;
  readonly active?: boolean;
}

export interface ChartChromeProps {
  readonly title: string;
  readonly summary?: string;
  readonly badgeText?: string;
  readonly renderer?: ChartRendererMode;
  readonly status?: ChartStatus;
  readonly loadingMessage?: string;
  readonly emptyMessage?: string;
  readonly errorMessage?: string;
  readonly showToolbar?: boolean;
  readonly showLegend?: boolean;
  readonly enableZoom?: boolean;
  readonly isZoomed?: boolean;
  readonly hasBrush?: boolean;
  readonly showTable: boolean;
  readonly onToggleTable: () => void;
  readonly onZoomIn?: () => void;
  readonly onZoomOut?: () => void;
  readonly onResetZoom?: () => void;
  readonly onZoomToBrush?: () => void;
  readonly onClearBrush?: () => void;
  readonly onRetry?: () => void;
  readonly legendItems?: readonly LegendItemDescriptor[];
  readonly onToggleSeries?: (seriesId: SeriesId) => void;
  readonly metaText?: string;
  readonly liveAnnouncement: string;
  readonly footerLeft?: string;
  readonly footerRight?: string;
  readonly headerActions?: ReactNode;
  readonly tableColumns?: ReadonlyArray<{ readonly id: SeriesId; readonly label: string }>;
  readonly tableRows?: readonly FallbackTableRow[];
  readonly totalRowCount?: number;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly rootRef?: (node: HTMLDivElement | null) => void;
  readonly children: ReactNode;
}

export function ChartChrome({
  title,
  summary,
  badgeText,
  renderer = 'canvas',
  status = 'ready',
  loadingMessage = 'Loading chart telemetry…',
  emptyMessage = 'No data points available for the active filter or window.',
  errorMessage = 'Unable to load chart series.',
  showToolbar = true,
  showLegend = true,
  enableZoom = true,
  isZoomed = false,
  hasBrush = false,
  showTable,
  onToggleTable,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onZoomToBrush,
  onClearBrush,
  onRetry,
  legendItems = [],
  onToggleSeries,
  metaText,
  liveAnnouncement,
  footerLeft,
  footerRight,
  headerActions,
  tableColumns = [],
  tableRows = [],
  totalRowCount = 0,
  className,
  style,
  rootRef,
  children,
}: ChartChromeProps) {
  const localRef = useRef<HTMLDivElement | null>(null);
  const [paneBand, setPaneBand] = useState<'full' | 'short' | 'glyph'>('full');

  useEffect(() => {
    const el = localRef.current;
    const win = el?.ownerDocument?.defaultView;
    if (!el || !win || typeof win.ResizeObserver === 'undefined') return;
    const applyWidth = (w: number) => {
      if (w > 0 && w <= 530) setPaneBand('glyph');
      else if (w > 0 && w <= 735) setPaneBand('short');
      else setPaneBand('full');
    };
    applyWidth(el.getBoundingClientRect().width);
    const ro = new win.ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) applyWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const setMergedRef = (node: HTMLDivElement | null) => {
    localRef.current = node;
    rootRef?.(node);
  };

  const composedClass = className ? `gui3-chart-card ${className}` : 'gui3-chart-card';

  return (
    <section
      ref={setMergedRef}
      className={composedClass}
      style={style}
      aria-label={title}
      data-gui3-chart-status={status}
      data-gui3-chart-renderer={renderer}
      data-gui3-pane-band={paneBand}
    >
      {showToolbar && (
        <header className="gui3-chart-header">
          <div className="gui3-chart-identity">
            <h3 className="gui3-chart-title">{title}</h3>
            {badgeText && paneBand === 'full' && <Badge>{badgeText}</Badge>}
            {summary && paneBand === 'full' && <span className="gui3-chart-summary">{summary}</span>}
          </div>
          <div className="gui3-chart-toolbar" role="toolbar" aria-label={`${title} controls`}>
            {hasBrush && onZoomToBrush && (
              <Button
                aria-label="Zoom to brushed selection"
                title="Zoom to brushed selection"
                onCommand={onZoomToBrush}
              >
                <Icon name="search" size="compact" />
                {paneBand !== 'glyph' && <span className="gui3-chart-toolbar-text"> Focus brush</span>}
              </Button>
            )}
            {hasBrush && onClearBrush && (
              <Button
                aria-label="Clear brush selection"
                title="Clear brush selection"
                onCommand={onClearBrush}
              >
                <StatusGlyph name="close" size="compact" />
                {paneBand !== 'glyph' && <span className="gui3-chart-toolbar-text"> Clear</span>}
              </Button>
            )}
            {enableZoom && onZoomIn && (
              <Button
                aria-label="Zoom in"
                title="Zoom in (+)"
                disabled={status !== 'ready'}
                onCommand={onZoomIn}
              >
                +
              </Button>
            )}
            {enableZoom && onZoomOut && (
              <Button
                aria-label="Zoom out"
                title="Zoom out (-)"
                disabled={status !== 'ready'}
                onCommand={onZoomOut}
              >
                −
              </Button>
            )}
            {enableZoom && onResetZoom && (isZoomed || paneBand !== 'glyph') && (
              <Button
                aria-label="Reset zoom and pan"
                title="Reset zoom and pan (0)"
                disabled={status !== 'ready' || !isZoomed}
                onCommand={onResetZoom}
              >
                <StatusGlyph name="refresh" size="compact" />
                {paneBand !== 'glyph' && <span className="gui3-chart-toolbar-text"> Reset</span>}
              </Button>
            )}
            <ToggleButton
              pressed={showTable}
              aria-label="Toggle accessible data table"
              title="Toggle accessible data table (T)"
              disabled={status !== 'ready'}
              onCommand={onToggleTable}
            >
              <Icon name="list-tree" size="compact" />
              {paneBand !== 'glyph' && <span className="gui3-chart-toolbar-text"> Table</span>}
            </ToggleButton>
            {paneBand !== 'glyph' && headerActions}
          </div>
        </header>
      )}

      {showLegend && status === 'ready' && legendItems.length > 0 && (
        <div className="gui3-chart-legend" role="group" aria-label={`${title} series visibility`}>
          {legendItems.map((item) => (
            <ToggleButton
              key={String(item.id)}
              pressed={item.visible}
              aria-label={`Series ${item.label}: ${item.visible ? 'visible' : 'hidden'}`}
              onCommand={() => onToggleSeries?.(item.id)}
            >
              <SeriesCueSwatch
                color={item.color}
                pattern={item.pattern}
                marker={item.marker}
              />
              <span className={item.visible ? undefined : 'gui3-chart-legend-item-hidden'}>
                {item.label}
              </span>
            </ToggleButton>
          ))}
          {metaText && <span className="gui3-chart-meta-pill">{metaText}</span>}
        </div>
      )}

      <div className="gui3-chart-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {status === 'loading' && (
        <div className="gui3-chart-state-box" role="status" aria-busy="true">
          <div className="gui3-chart-skeleton-stack">
            <Skeleton className="gui3-chart-skeleton-bar" />
            <Skeleton className="gui3-chart-skeleton-bar" />
            <Skeleton className="gui3-chart-skeleton-bar" />
          </div>
          <span>{loadingMessage}</span>
        </div>
      )}

      {status === 'empty' && (
        <div className="gui3-chart-state-box" role="status">
          <StatusGlyph name="info" size={20} />
          <span>{emptyMessage}</span>
        </div>
      )}

      {status === 'error' && (
        <div className="gui3-chart-state-box gui3-chart-state-error" role="alert">
          <StatusGlyph name="warning" size={20} />
          <span>{errorMessage}</span>
          {onRetry && (
            <Button variant="primary" onCommand={onRetry}>
              Retry
            </Button>
          )}
        </div>
      )}

      {status === 'ready' && children}

      {status === 'ready' && (footerLeft || footerRight) && (
        <footer className="gui3-chart-footer">
          <span>{footerLeft}</span>
          <span>{footerRight}</span>
        </footer>
      )}

      {status === 'ready' && showTable && (
        <div className="gui3-chart-table-wrap" role="region" aria-label={`${title} data table`}>
          <table className="gui3-chart-data-table">
            <caption>
              {title} — showing {tableRows.length.toLocaleString('en-US')} of{' '}
              {totalRowCount.toLocaleString('en-US')} samples
            </caption>
            <thead>
              <tr>
                <th scope="col">Point ID</th>
                <th scope="col">Domain</th>
                {tableColumns.map((col) => (
                  <th key={String(col.id)} scope="col">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row) => (
                <tr key={String(row.pointId)} data-active={row.active || undefined}>
                  <td>{String(row.pointId)}</td>
                  <td>{row.xLabel}</td>
                  {row.cells.map((cell) => (
                    <td key={String(cell.seriesId)}>
                      {formatChartNumber(cell.value, cell.unit)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
