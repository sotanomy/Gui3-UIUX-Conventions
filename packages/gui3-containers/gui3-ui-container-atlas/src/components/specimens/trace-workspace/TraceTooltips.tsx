import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";

export function TraceTooltips({ node, state, bind }: RenderProps) {
  const toolbar = node.id === "vaporview.toolbar-tooltip";
  const long = state === "long-name",
    unknown = state === "unknown-metadata";
  const visible = ![
    "closed",
    "hover-delay",
    "disabled-by-setting",
    "dismissed",
  ].includes(state);
  const anchor = toolbar
    ? "Zoom to Fit"
    : long
      ? "payload_ready"
      : "data_valid";
  const path = long
    ? "tb_chip_x.fabric.receive_pipeline.channel_03.skid_buffer.payload_ready"
    : "tb_chip_x.dut.data_valid";
  return (
    <div className={"trace-hover-host" + (toolbar ? " at-toolbar" : "")}>
      <div
        className={
          "trace-owner-anchor" + (state === "hover-delay" ? " waiting" : "")
        }
        {...bind(0)}
      >
        <Icon name={toolbar ? "screen-full" : "symbol-variable"} />
        {anchor}
        {state === "hover-delay" && (
          <span className="trace-hover-pointer">
            <Icon name="mouse-pointer" />
          </span>
        )}
        {state === "disabled-by-setting" && <small>Tooltips off</small>}
      </div>
      {visible && (
        <div role="tooltip" className="trace-tooltip">
          {toolbar ? (
            <>
              <strong {...bind(1)}>
                <span {...bind(4)}>Zoom to Fit</span>
              </strong>
              <kbd {...bind(2)}>Ctrl / ⌘ + 0</kbd>
              <i className="trace-tooltip-arrow" {...bind(3)} />
            </>
          ) : (
            <>
              <strong {...bind(1)}>{path}</strong>
              <div {...bind(node.app === "surfer" ? 3 : 2)}>
                Type <b>{unknown ? "unknown" : "logic"}</b>
              </div>
              <div {...bind(node.app === "surfer" ? 2 : 3)}>
                Width <b>{unknown ? "unknown" : "1 bit"}</b>
              </div>
              <div {...bind(4)}>
                {node.app === "surfer" ? "Direction" : "Encoding"}{" "}
                <b>
                  {unknown
                    ? "unknown"
                    : node.app === "surfer"
                      ? "output"
                      : "4-state"}
                </b>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
