import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function TraceSearch({ node, state, bind }: RenderProps) {
  const valueSearch = node.id.endsWith("value-search");
  const query =
    state === "empty"
      ? valueSearch
        ? "0xDE"
        : "pll_ready"
      : valueSearch && ["match", "query"].includes(state)
        ? "0x2A"
        : state === "results"
          ? "data"
          : "";
  return (
    <div className="tr-window tr-search" {...bind(0)}>
      <header>
        <Icon name="search" />
        <strong>
          {valueSearch ? "Find value in waveform" : "Search netlist"}
        </strong>
      </header>
      <div className="tr-window-body">
        <div className="tr-search-field-label">
          {valueSearch ? "data[7:0] · hexadecimal" : "Scope · tb_chip_x.dut"}
        </div>
        <div
          className={
            "tr-query " +
            (["focused", "query"].includes(state) ? "has-focus" : "")
          }
          {...bind(1)}
        >
          <Icon name="search" />
          <span>
            {query || (valueSearch ? "Enter a value" : "Find a signal…")}
          </span>
          {query && (
            <span {...bind(3)}>
              <Icon name="close" />
            </span>
          )}
        </div>
        {state === "results" ? (
          <div className="tr-results">
            {["data_valid", "data[7:0]"].map((s) => (
              <div {...bind(2)} key={s}>
                <Icon name="symbol-variable" />
                <b>{s}</b>
                <small>tb_chip_x.dut</small>
              </div>
            ))}
          </div>
        ) : state === "match" ? (
          <div className="tr-match" {...bind(2)}>
            <Icon name="go-to-file" />
            <b>60 ns</b>
            <span>First matching transition</span>
            <span {...bind(3)}>
              <Icon name="arrow-right" />
            </span>
          </div>
        ) : (
          <p className="tr-help">
            {state === "empty"
              ? "No matches. Try a different " +
                (valueSearch ? "value." : "signal name.")
              : state === "query"
                ? "Press Enter to find the next match."
                : valueSearch
                  ? "Search within the selected signal."
                  : "Type a signal or scope name."}
          </p>
        )}
      </div>
    </div>
  );
}

const markerRows = [
  ["A", "60 ns", "+0 ns"],
  ["B", "130 ns", "+70 ns"],
  ["C", "190 ns", "+130 ns"],
];
const memoryRows = [
  ["00", "002A", "003C", "007F", "0000"],
  ["10", "0000", "0000", "0001", "0000"],
  ["20", "0002", "0004", "0008", "0010"],
];

export function TraceDataWindow({ node, state, bind }: RenderProps) {
  const memory = node.id === "surfer.memory";
  const markers = node.id === "surfer.markers";
  const terminal = node.id === "vaporview.terminal-links";
  const selected = state === "selected";
  const hover = state === "hover";
  const active = state === "activated";
  return (
    <section
      className={"tr-window " + (state === "open" ? "tr-window-raised" : "")}
      {...bind(0)}
    >
      <header>
        <Icon name={markers ? "watch" : memory ? "table" : "terminal"} />
        <strong>{terminal ? "Terminal · Simulation" : node.title}</strong>
        <span className="tr-push" />
        <span {...bind(3)}>
          <Icon name={terminal ? "ellipsis" : "close"} />
        </span>
      </header>
      {memory || markers ? (
        <>
          <div className="tr-data-tools" {...bind(2)}>
            {markers ? "Reference marker" : "Memory"}{" "}
            <strong>{markers ? "A · 60 ns" : "dut.sram"}</strong>
            <Icon name="chevron-down" />
            {memory && <span {...bind(3)}>Hex</span>}
          </div>
          <table>
            <thead>
              <tr>
                {(memory
                  ? ["Address", "+0", "+4", "+8", "+C"]
                  : ["Marker", "Time", "Difference"]
                ).map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state !== "empty" &&
                (memory ? memoryRows : markerRows).map((row, i) => (
                  <tr
                    className={selected && i === 1 ? "is-selected" : ""}
                    key={row[0]}
                    {...bind(1)}
                  >
                    {row.map((v, j) => (
                      <td key={j}>
                        {memory && j === 0 ? "0x00" : ""}
                        {v}
                        {selected && i === 1 && j === 0 ? " ✓" : ""}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
          {state === "empty" && (
            <p className="tr-help" {...bind(1)}>
              {memory
                ? "No values in this scope. Choose a memory array."
                : "No markers to compare. Place a marker on the ruler."}
            </p>
          )}
          {selected && (
            <div className="tr-data-tools" {...bind(3)}>
              B selected <strong>Jump to 130 ns</strong>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="tr-data-tools" {...bind(2)}>
            {terminal ? "chip_x · testbench" : "Severity"}{" "}
            {!terminal && (
              <strong>
                All messages <Icon name="chevron-down" />
              </strong>
            )}
          </div>
          <div className="tr-console" {...bind(1)}>
            {state === "empty" ? (
              "No diagnostic messages."
            ) : state === "error" ? (
              <>
                <span>10:42:13 Loading chip_x.vcd</span>
                <strong className="tr-error">
                  ERROR Could not read trace data
                </strong>
                <span>Check the file and reload.</span>
              </>
            ) : (
              <>
                <span>
                  {terminal
                    ? "$ run testbench"
                    : "10:42:12  Opening chip_x.vcd"}
                </span>
                <span>
                  {terminal
                    ? "Trace written to chip_x.vcd"
                    : "10:42:13  Resolved 5 signals"}
                </span>
                {terminal ? (
                  <span
                    className={hover || active ? "tr-terminal-link" : ""}
                    {...bind(2)}
                  >
                    60 ns · tb_chip_x.dut.data_valid
                  </span>
                ) : (
                  <span>10:42:14 Index ready</span>
                )}
              </>
            )}
          </div>
          {hover && (
            <div className="tr-data-tools" {...bind(3)}>
              <Icon name="link-external" />
              Open this time in the waveform
            </div>
          )}
          {active && (
            <div className="tr-data-tools" {...bind(3)}>
              <Icon name="check" />
              Waveform cursor at 60 ns
            </div>
          )}
        </>
      )}
    </section>
  );
}
