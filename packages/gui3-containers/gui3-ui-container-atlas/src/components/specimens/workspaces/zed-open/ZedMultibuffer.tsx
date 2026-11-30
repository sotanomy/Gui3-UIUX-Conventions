import type { RenderProps } from "../../ContainerSpecimen";
import { Icon } from "../../../Icon";
import { CodeRows, codeFiles, EditorFrame } from "./EditorFrame";
export function ZedMultibuffer({ state, bind }: RenderProps) {
  const source = state === "source-file";
  const empty = state === "no-matches";
  return (
    <EditorFrame rail={false}>
      <div className="wz-tabs">
        <b className={source ? "wz-inactive" : ""}>
          <Icon name="search" /> Project Search
        </b>
        {source && (
          <b {...bind(4)}>
            <Icon name="file-code" /> buffer.rs
          </b>
        )}
      </div>
      {source ? (
        <CodeRows lines={codeFiles["buffer.rs"]} hit />
      ) : (
        <>
          <div className="wz-query">
            <span {...bind(0)}>
              <Icon name="search" /> {empty ? "unmatched_tag" : "sample_rate"}
            </span>
            <b {...bind(1)}>{empty ? "0/0" : "1/2"}</b>
          </div>
          {empty ? (
            <div className="wz-empty">No results</div>
          ) : (
            ["buffer.rs", "main.rs"].map((file) => (
              <section key={file}>
                <div className="wz-excerpt-head" {...bind(2)}>
                  <Icon name="chevron-down" />
                  src / {file}
                  <Icon name="link-external" />
                </div>
                <div {...bind(3)}>
                  <CodeRows
                    lines={codeFiles[file].slice(3, 6)}
                    hit
                    offset={4}
                  />
                </div>
              </section>
            ))
          )}
        </>
      )}
    </EditorFrame>
  );
}
