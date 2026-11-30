import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { ArtifactFrame, Cover } from "./ArtifactFrame";
const comments = [
  { id: 1, text: "Shorten the heading.", who: "Sam" },
  { id: 2, text: "Add space below the image.", who: "Lane" },
];
export function ReviewComments({ state, bind }: RenderProps) {
  const rows = state === "reordered" ? comments : [comments[1], comments[0]];
  const folded = state === "collapsed";
  const active = state === "active";
  return (
    <ArtifactFrame
      mode={
        <div className="wo-tabs">
          <span>Preview</span>
          <span>Edit</span>
          <span className="wo-current">Comment</span>
        </div>
      }
    >
      <div className="wo-review">
        <Cover
          markers={
            <>
              {comments.map((c) => (
                <span
                  key={c.id}
                  className={`wo-pin pin-${c.id} ${active && c.id === 1 ? "pin-current" : ""}`}
                  {...bind(0)}
                >
                  {c.id}
                </span>
              ))}
            </>
          }
        />
        {folded ? (
          <div className="wo-rail" {...bind(4)}>
            <Icon name="comment" />2
          </div>
        ) : (
          <div className="wo-comments" {...bind(1)}>
            <h4>
              Comments <small>2</small>
            </h4>
            {rows.map((c) => (
              <div
                key={c.id}
                className={
                  "wo-row " + (active && c.id === 1 ? "wo-row-current" : "")
                }
                {...bind(2)}
              >
                <div>
                  <i>{c.id}</i>
                  <b>{c.who}</b>
                  <span {...bind(3)}>
                    <Icon name="gripper" />
                  </span>
                </div>
                <p>{c.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </ArtifactFrame>
  );
}
