import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

type Entry = [string, number, ("child" | "selected" | "checked")?];
function Menu({
  title,
  rows,
  bind,
  contextPart,
  applyPart,
}: {
  title: string;
  rows: Entry[];
  contextPart?: number;
  applyPart?: number;
  bind: RenderProps["bind"];
}) {
  return (
    <div role="menu" aria-label={title} className="trace-menu">
      <header {...(contextPart === undefined ? {} : bind(contextPart))}>
        {title}
      </header>
      {rows.map(([label, part, hint]) => (
        <div
          role={hint === "checked" ? "menuitemradio" : "menuitem"}
          aria-checked={hint === "checked" ? true : undefined}
          aria-haspopup={hint === "child" ? "menu" : undefined}
          key={label}
          className={hint === "selected" || hint === "checked" ? "chosen" : ""}
          {...bind(part)}
        >
          {hint === "checked" && (
            <span {...(applyPart === undefined ? {} : bind(applyPart))}>
              <Icon name="check" />
            </span>
          )}
          <span>{label}</span>
          {hint === "child" && <Icon name="chevron-right" />}
        </div>
      ))}
    </div>
  );
}
export function TraceMenus({ node, state, bind }: RenderProps) {
  const surfer = node.app === "surfer";
  const ruler = node.id.endsWith(".ruler-settings-menu");
  const format = node.id.endsWith(".value-format-submenu");
  const group = state === "group-context",
    blank = state === "empty-space";
  if (format && state === "fixed-point-input")
    return (
      <div className="trace-overlay">
        <div className="trace-pop" {...bind(3)}>
          <header>Format Values · Fixed Point</header>
          <p>Enter the fixed point offset</p>
          <div
            className="trace-input focus"
            role="textbox"
            aria-readonly="true"
            {...bind(1)}
          >
            4<i />
          </div>
          <small>Enter to apply · Esc to cancel</small>
        </div>
      </div>
    );
  let rows: Entry[];
  let title: string;
  if (surfer) {
    title = state === "multi-select" ? "3 selected items" : "data[7:0]";
    rows = [
      ["Format", 1, "child"],
      ["Color", 4, "child"],
      ["Background color", 4, "child"],
      ["Name", 5, "child"],
      ["Height", 5, "child"],
    ];
  } else if (ruler) {
    title = "Time ruler";
    rows = [
      ["Time Unit", 2, "child"],
      ["Time Increment", 3, "child"],
      [
        state === "ruler-lines-off" ? "Show Ruler Lines" : "Hide Ruler Lines",
        4,
      ],
      ["Shade Bit Vectors", 4],
      ["More Settings…", 4],
    ];
  } else if (format) {
    title =
      state === "real-signal"
        ? "temperature · real"
        : state === "integer-signal"
          ? "data[15:0] · logic"
          : "Format Values";
    rows =
      state === "real-signal"
        ? [
            ["Floating Point", 3],
            ["Decimal (Signed)", 2],
          ]
        : state === "integer-signal"
          ? [
              ["Binary", 2],
              ["Hexadecimal", 2],
              ["Decimal (Unsigned)", 2],
              ["Fixed Point…", 3],
              ["ASCII", 3],
            ]
          : [
              ["Binary", 2],
              ["Hexadecimal", 2],
              ["Decimal (Unsigned)", 2],
            ];
  } else if (blank) {
    title = "Waveform background";
    rows = [
      ["New Group", 0],
      ["New Separator", 0],
    ];
  } else if (group) {
    title = "Handshake · signal group";
    rows = [
      ["Rename", 1],
      ["Ungroup Signals", 1],
      ["Delete Group", 1],
    ];
  } else {
    title = "data[7:0] · signal";
    rows = [
      ["Format Values", 2, "child"],
      ["Render Type", 2, "child"],
      ["Copy Variable Name", 3],
      ["Show in Netlist View", 3],
      ["Remove Variable", 4],
    ];
  }
  if (state === "closed")
    return (
      <div className="trace-owner-anchor" {...bind(0)}>
        <Icon name={ruler ? "ellipsis" : "symbol-variable"} />
        {ruler ? "Ruler options" : "data[7:0]"}
      </div>
    );
  const child =
    state === "submenu-open" ||
    state === "nested-open" ||
    state === "color-selected";
  const childTitle =
    state === "color-selected"
      ? "Color"
      : ruler
        ? "Time Unit"
        : surfer
          ? "Format"
          : "Format Values";
  const childRows: Entry[] = ruler
    ? [
        ["Nanoseconds", 2],
        ["Microseconds", 2],
        ["Milliseconds", 2],
      ]
    : state === "color-selected"
      ? [
          ["Default", 4],
          ["Green", 4, "checked"],
          ["Blue", 4],
        ]
      : surfer
        ? [
            ["Hexadecimal", 2],
            ["Binary", 2],
            ["Not recommended", 3, "child"],
          ]
        : [
            ["Binary", 2],
            ["Hexadecimal", 2],
            ["Decimal (Unsigned)", 2],
          ];
  return (
    <div
      className={
        "trace-overlay trace-menu-overlay" + (child ? " has-child" : "")
      }
    >
      <div className="trace-menu-stack" {...bind(0)}>
        <Menu
          title={title}
          rows={rows}
          bind={bind}
          contextPart={ruler || format ? 1 : undefined}
        />
        {child && (
          <Menu
            title={childTitle}
            rows={childRows}
            bind={bind}
            applyPart={surfer ? 6 : undefined}
          />
        )}
        {state === "nested-open" && (
          <Menu
            title="Not recommended"
            rows={[
              ["ASCII", 3],
              ["Octal", 3],
            ]}
            bind={bind}
          />
        )}
      </div>
    </div>
  );
}
