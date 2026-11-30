import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

const filenames = ["chip_x.vcd", "chip_x_debug.fst", "dma_trace.vcd"];
const options = [
  "Clean load (do not keep any variables)",
  "Reload and keep available variables",
  "Reload and keep all variables",
];
export function ModelessDataWindowSpecimen({ state, bind }: RenderProps) {
  if (state === "closed")
    return (
      <div className="trace-owner-anchor" {...bind(0)}>
        <Icon name="folder-opened" />
        Select wave file…
      </div>
    );
  const selected = state !== "open";
  return (
    <div className="trace-overlay">
      <div className="trace-pop" role="dialog" aria-label="Select wave file">
        <header {...bind(0)}>
          Select wave file <Icon name="close" />
        </header>
        <div
          className="trace-choices"
          role="listbox"
          aria-label="Remote waveform files"
          {...bind(1)}
        >
          {filenames.map((name, i) => {
            const unavailable = state === "disabled" && i === 2;
            return (
              <div
                role="option"
                key={name}
                aria-selected={selected && i === 0}
                aria-disabled={unavailable || undefined}
                className={
                  (selected && i === 0 ? "chosen" : "") +
                  (unavailable ? " tr-unavailable" : "")
                }
                {...bind(unavailable ? 2 : 1)}
              >
                <Icon name={unavailable ? "warning" : "file-binary"} />
                {name}
                {unavailable && <small>Load failed</small>}
              </div>
            );
          })}
        </div>
        {state === "checked" && (
          <div
            className="trace-load-options"
            role="radiogroup"
            aria-label="Load options"
            {...bind(4)}
          >
            {options.map((option, i) => (
              <div role="radio" aria-checked={i === 1} key={option}>
                <Icon name={i === 1 ? "circle-filled" : "circle-outline"} />
                {option}
              </div>
            ))}
          </div>
        )}
        {state === "hover" && (
          <div className="trace-file-detail" role="tooltip" {...bind(3)}>
            chip_x.vcd <strong>12,800,000 bytes</strong>
          </div>
        )}
        <footer>
          <span className="trace-button primary" {...bind(5)}>
            Select
          </span>
        </footer>
      </div>
    </div>
  );
}
