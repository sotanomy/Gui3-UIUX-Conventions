import * as ChartReact from "react";
import type { Scene } from "../../shared/scene-fixture";
import { TableCommandIcon } from "../control-bar/TableCommandIcon";

export function RecordChartDialog({
  records,
  close,
  renderChart,
}: {
  records: Scene[];
  close: () => void;
  renderChart?: (records: Scene[]) => React.ReactNode;
}) {
  const dialog = ChartReact.useRef<HTMLDialogElement>(null);
  const title = ChartReact.useId();
  const [metric, setMetric] = ChartReact.useState<"cloud" | "coverage">(
    "cloud",
  );
  ChartReact.useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);
  const percent = metric === "cloud",
    unit = percent ? "%" : " km²";
  const maximum = percent
    ? 100
    : Math.max(
        1,
        records.reduce((n, r) => Math.max(n, r.coverage), 0),
      );
  return (
    <dialog
      ref={dialog}
      className="ta-record-dialog ta-chart-dialog"
      aria-labelledby={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <div>
          <small>
            {records.length === 1
              ? records[0].id
              : records.length + " selected records"}
          </small>
          <h2 id={title}>
            {records.length === 1
              ? records[0].site
              : "Compare selected records"}
          </h2>
        </div>
        <button
          autoFocus
          type="button"
          aria-label="Close chart"
          onClick={close}
        >
          <TableCommandIcon name="close" />
        </button>
      </header>
      {renderChart ? (
        <div className="ta-chart-body">{renderChart(records)}</div>
      ) : (
        <div className="ta-chart-body">
          <label>
            Measure{" "}
            <select
              aria-label="Chart measure"
              value={metric}
              onChange={(e) => setMetric(e.target.value as typeof metric)}
            >
              <option value="cloud">Cloud cover (%)</option>
              <option value="coverage">Surveyed area (km²)</option>
            </select>
          </label>
          <div className="ta-chart-scale">
            0 — {maximum.toLocaleString()}
            {unit}
          </div>
          <ul
            aria-label={
              percent ? "Cloud cover by record" : "Surveyed area by record"
            }
          >
            {records.map((r) => (
              <li key={r.id}>
                <span>
                  {r.site}
                  <small>{r.id}</small>
                </span>
                <span aria-hidden="true" className="ta-chart-track">
                  <i
                    style={{
                      width:
                        Math.max(
                          0,
                          Math.min(100, (100 * r[metric]) / maximum),
                        ) + "%",
                    }}
                  />
                </span>
                <strong>
                  {r[metric].toLocaleString()}
                  {unit}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </dialog>
  );
}
