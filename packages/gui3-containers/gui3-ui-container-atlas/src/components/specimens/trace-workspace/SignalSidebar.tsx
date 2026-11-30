import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function SignalSidebar({ node, state, bind }: RenderProps) {
  const groups = node.id.endsWith(".groups");
  const visible = node.id === "vaporview.signals";
  const ownTree =
    groups ||
    visible ||
    node.id.endsWith(".netlist") ||
    node.id.endsWith(".hierarchy");
  const owner = ownTree
    ? node.id
    : node.app === "surfer"
      ? "surfer.hierarchy"
      : "vaporview.netlist";
  const view = ownTree ? state : "default";
  const selected = view === "selected";
  const filtered = view === "filtered";
  const closed = view === "collapsed";
  const expanded = view === "expanded";
  function row(
    label: string,
    icon: string,
    depth: number,
    opts: {
      selected?: boolean;
      focus?: boolean;
      branch?: boolean;
      open?: boolean;
      moving?: boolean;
      value?: string;
    } = {},
  ) {
    const rowClass = [
      opts.selected && "is-selected",
      opts.focus && "has-focus",
      opts.moving && "is-moving",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <div
        className={"tr-tree-row " + rowClass}
        key={label}
        style={{ paddingInlineStart: 5 + depth * 12 }}
        {...bind(1, owner, 1)}
      >
        {opts.branch ? (
          <span {...bind(2, owner, 2)} aria-expanded={opts.open}>
            <Icon name={opts.open ? "chevron-down" : "chevron-right"} />
          </span>
        ) : (
          <i className="tr-tree-spacer" />
        )}
        <Icon name={icon} />
        <span>{label}</span>
        {opts.value && <code>{opts.value}</code>}
        {opts.selected && (
          <span className="tr-row-action" {...bind(3, owner, 3)}>
            <Icon name="ellipsis" />
          </span>
        )}
      </div>
    );
  }
  return (
    <aside className="tr-tree" {...bind(0, owner, 0)}>
      <header>
        {visible
          ? "Displayed signals"
          : groups
            ? "Signal groups"
            : node.app === "surfer"
              ? "Scopes & variables"
              : "Netlist"}
        <Icon name="list-tree" />
      </header>
      <div className="tr-filter">
        <Icon name="search" />
        {filtered ? "valid" : "Filter signals"}
      </div>
      {view === "empty" ? (
        <p className="tr-empty-note">
          No scopes available.
          <br />
          Open a waveform file.
        </p>
      ) : visible ? (
        <>
          {row("clk", "pulse", 0, { value: "0" })}
          {view === "dragging" && <div className="tr-insert" />}
          {row(
            view === "renamed" ? "valid handshake" : "data_valid",
            "pulse",
            0,
            { selected, moving: view === "dragging", value: "1" },
          )}
          {row("data[7:0]", "symbol-array", 0, {
            branch: true,
            open: false,
            value: "2A",
          })}
        </>
      ) : (
        <>
          {row(
            groups ? "Control" : "tb_chip_x",
            groups ? "folder" : "symbol-namespace",
            0,
            { branch: true, open: !closed, focus: view === "focused" },
          )}
          {!closed && (
            <>
              {row(
                groups ? "Handshake" : "dut",
                groups ? "folder" : "symbol-namespace",
                1,
                { branch: true, open: expanded || selected || filtered },
              )}
              {(expanded || selected || filtered) && (
                <>
                  {row("data_valid", "symbol-variable", 2, { selected })}
                  {!filtered && row("data[7:0]", "symbol-array", 2)}
                </>
              )}
              {!filtered &&
                row(groups ? "clk" : "tb_clock", "symbol-variable", 1)}
            </>
          )}
        </>
      )}
    </aside>
  );
}
