import type { RenderProps } from "../../ContainerSpecimen";
import { EditorFile, EditorFrame } from "./EditorFrame";
export function ZedPanes({ state, bind }: RenderProps) {
  const split = state !== "single";
  return (
    <EditorFrame>
      <div
        className={"wz-panes " + (state === "resized" ? "wz-wide" : "")}
        {...bind(0)}
      >
        <EditorFile file="buffer.rs" bindTab={bind(1)} bindEditor={bind(3)} />
        {split && (
          <>
            <div className="wz-handle" {...bind(2)}></div>
            <EditorFile file="rate.rs" bindTab={bind(1)} bindEditor={bind(3)} />
          </>
        )}
      </div>
    </EditorFrame>
  );
}
