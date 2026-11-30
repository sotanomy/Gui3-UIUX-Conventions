import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { EditorFile, EditorFrame } from "./EditorFrame";
export function ZedDock({ state, bind }: RenderProps) {
  const zoomed = state === "zoomed";
  const closed = state === "closed";
  return (
    <EditorFrame
      rail={!zoomed}
      footer={
        <span {...bind(0)} className={closed ? "" : "wz-enabled"}>
          <Icon name="terminal" /> Terminal
        </span>
      }
    >
      <div className={"wz-dock " + (zoomed ? "wz-zoom" : "")}>
        {!zoomed && <EditorFile file="buffer.rs" />}
        {!closed && (
          <section className="wz-terminal">
            {!zoomed && <div className="wz-grip" {...bind(4)} />}
            <div className="wz-terminal-head">
              <span {...bind(1)}>
                <Icon name="terminal" /> zsh
              </span>
              <span {...bind(2)}>
                <Icon name={zoomed ? "screen-normal" : "screen-full"} />
                {zoomed ? "Restore" : "Zoom"}
              </span>
            </div>
            <div className="wz-shell" {...bind(3)}>
              <div>
                <i>signal-tools</i> $ cargo check
              </div>
              <div>　Checking signal-tools</div>
              <div>　Finished dev profile</div>
              <div>
                <i>signal-tools</i> $ <b>▍</b>
              </div>
            </div>
          </section>
        )}
      </div>
    </EditorFrame>
  );
}
