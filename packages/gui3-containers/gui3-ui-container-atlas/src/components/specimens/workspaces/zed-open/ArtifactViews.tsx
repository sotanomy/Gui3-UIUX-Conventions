import type { RenderProps } from "../../ContainerSpecimen";
import { ArtifactFrame, Cover } from "./ArtifactFrame";
export function ArtifactViews({ state, bind }: RenderProps) {
  const modes = [
    ["preview", "Preview"],
    ["code", "Code"],
    ["data", "Data"],
    ["history", "Refresh history"],
  ];
  return (
    <ArtifactFrame
      mode={
        <div className="wo-tabs" {...bind(0)}>
          {modes.map(([id, label]) => (
            <span key={id} className={id === state ? "wo-current" : ""}>
              {label}
            </span>
          ))}
        </div>
      }
    >
      {state === "preview" ? (
        <div className="wo-artifact" {...bind(1)}>
          <Cover />
        </div>
      ) : state === "code" ? (
        <div className="wo-listing">
          <div className="wo-switch" {...bind(2)}>
            <b>Template</b>
            <span>Rendered source</span>
          </div>
          <pre>
            {[
              '<article class="cover">',
              "  <h1>{{ title }}</h1>",
              "  <p>{{ description }}</p>",
              "</article>",
            ].join("\n")}
          </pre>
        </div>
      ) : state === "data" ? (
        <div className="wo-listing" {...bind(3)}>
          <h4>Artifact data</h4>
          <pre>
            {JSON.stringify(
              {
                issue: "04",
                title: "Contours",
                description: "A survey of the ridge line.",
              },
              null,
              2,
            )}
          </pre>
        </div>
      ) : (
        <div className="wo-listing" {...bind(4)}>
          <h4>Refresh history</h4>
          <div className="wo-record">
            <i />
            Refresh completed <small>10:42</small>
          </div>
          <div className="wo-record">
            <i />
            Refresh started <small>10:41</small>
          </div>
        </div>
      )}
    </ArtifactFrame>
  );
}
