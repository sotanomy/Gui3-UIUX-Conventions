import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { ArtifactFrame, Cover } from "./ArtifactFrame";
export function FloatingInspector({ state, bind }: RenderProps) {
  const selected = state === "target" || state === "dirty";
  const dirty = state === "dirty";
  return (
    <ArtifactFrame
      mode={
        <div className="wo-tabs">
          <span>Preview</span>
          <span className="wo-current" {...bind(0)}>
            <Icon name="edit" /> Edit
          </span>
          <span>Comment</span>
        </div>
      }
    >
      <Cover selection={selected} target={selected ? bind(1) : undefined} />
      {selected && (
        <div className="wo-card" {...bind(2)}>
          <div className="wo-cardhead">
            <Icon name="symbol-text" />
            <b>Heading</b>
            <code>h1</code>
          </div>
          <small>Content</small>
          <div className="wo-field" {...bind(3)}>
            {dirty ? "Contour study" : "Contours"}
          </div>
          <div className="wo-cardfoot">
            {dirty ? (
              <>
                <span>Reset</span>
                <b>Save</b>
              </>
            ) : (
              <span>Text</span>
            )}
          </div>
        </div>
      )}
      {state === "page" && (
        <div className="wo-card wo-page" {...bind(4)}>
          <div className="wo-cardhead">
            <Icon name="symbol-color" />
            <b>Page styles</b>
          </div>
          <small>Background</small>
          <div className="wo-field">
            <i /> #FFFCF4
          </div>
          <small>Typography</small>
          <div className="wo-field">Serif</div>
        </div>
      )}
    </ArtifactFrame>
  );
}
