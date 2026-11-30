import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function TracePrompts({ node, state, bind }: RenderProps) {
  const remote = node.id === "vaporview.remote",
    unit = node.id === "vaporview.time-unit-picker",
    reload = node.id === "surfer.reload-dialog";
  const confirmed = remote && state === "confirmed";
  if (["closed", "cancelled"].includes(state) || confirmed)
    return (
      <div
        className="trace-owner-anchor"
        {...bind(
          confirmed
            ? 3
            : reload
              ? 5
              : unit && state === "cancelled"
                ? 3
                : remote
                  ? 1
                  : 0,
        )}
      >
        <Icon name={confirmed ? "remote" : "pulse"} />
        {confirmed
          ? "Remote viewer requested · chip_x.vcd"
          : remote
            ? "Local waveform · request cancelled"
            : reload
              ? state === "cancelled"
                ? "Current trace retained"
                : "chip_x.vcd"
              : unit
                ? "Time unit · ns"
                : "Command input hidden"}
      </div>
    );
  if (reload) {
    const checked = state === "checkbox-checked";
    return (
      <div className="trace-overlay">
        <div className="trace-pop" role="dialog" aria-label="Reload waveform">
          <header {...bind(0)}>Reload waveform?</header>
          <p>
            The file <b>chip_x.vcd</b> has changed on disk.
          </p>
          <div
            className="trace-check"
            role="checkbox"
            aria-checked={checked}
            {...bind(1)}
          >
            <i>{checked && <Icon name="check" />}</i>Remember for this session
          </div>
          <footer {...bind(4)}>
            <span
              className={
                "trace-button primary " +
                (state === "keyboard-focus" ? "focus" : "")
              }
              {...bind(2)}
            >
              Reload
            </span>
            <span className="trace-button" {...bind(3)}>
              Leave
            </span>
          </footer>
        </div>
      </div>
    );
  }
  if (remote) {
    const secret = state === "password";
    return (
      <div className="trace-overlay">
        <div className="trace-pop">
          <header>
            Open remote waveform <small>{secret ? "2 / 2" : "1 / 2"}</small>
          </header>
          <p>{secret ? "Optional bearer token" : "Surver server URL"}</p>
          <div className="trace-input focus" {...bind(secret ? 2 : 0)}>
            {secret ? "••••••••" : "https://surver.example.test"}
            <i />
          </div>
          <small>
            {secret
              ? "Leave empty if no token is required."
              : "Enter to continue · Esc to cancel"}
          </small>
        </div>
      </div>
    );
  }
  const checked = state === "checked";
  if (unit)
    return (
      <div className="trace-overlay">
        <div className="trace-pop" {...bind(0)}>
          <header>Select time unit</header>
          <div className="trace-input">
            <Icon name="search" />
            Filter available units
          </div>
          <div className="trace-choices" role="listbox" {...bind(1)}>
            {["Nanoseconds (ns)", "Microseconds (µs)"].map((s, i) => (
              <div
                role="option"
                key={s}
                aria-selected={checked && i === 1}
                className={checked && i === 1 ? "chosen" : ""}
                {...bind(2)}
              >
                {s}
                {checked && i === 1 && (
                  <span {...bind(4)}>
                    <Icon name="check" />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  const error = state === "input-error",
    query = state === "query",
    complete = state === "completion",
    focused = state === "keyboard-focus";
  const prompt = error
    ? "add "
    : complete
      ? "zoom_to_fit"
      : query
        ? "zoom"
        : "";
  const choices =
    query || complete
      ? ["zoom_to_fit", "zoom_in", "zoom_out"]
      : ["add", "zoom_to_fit", "zoom_in"];
  return (
    <div className="trace-overlay trace-prompt-top">
      <div className="trace-pop" {...bind(0)}>
        <div
          className={"trace-input focus " + (error ? "invalid" : "")}
          {...bind(1)}
        >
          <Icon name="terminal" />
          {prompt || "Enter command…"}
          <i />
        </div>
        {error ? (
          <p className="trace-validation">
            Incomplete command. Enter a variable to add.
          </p>
        ) : (
          <div className="trace-choices" {...bind(2)}>
            {choices.map((s, i) => (
              <div
                className={i === (focused ? 1 : 0) ? "chosen" : ""}
                key={s}
                {...bind(i === (focused ? 1 : 0) ? 3 : 2)}
              >
                {s}
              </div>
            ))}
          </div>
        )}
        {complete && <small {...bind(4)}>Expanded command · zoom_to_fit</small>}
        {focused && <small {...bind(5)}>Recent command · zoom_in</small>}
      </div>
    </div>
  );
}
