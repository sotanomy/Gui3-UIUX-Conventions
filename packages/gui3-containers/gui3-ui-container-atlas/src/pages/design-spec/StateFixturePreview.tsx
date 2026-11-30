import { useState } from "react";
import type { ContainerNode, UIState } from "../../catalog/types";
import { ContainerSpecimen } from "../../components/specimens/ContainerSpecimen";

export function StateFixturePreview({
  node,
  state,
}: {
  node: ContainerNode;
  state: UIState;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="ds-fixture"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>Preview this state</summary>
      {open && (
        <figure>
          <div
            className="ds-fixture-scroll"
            tabIndex={0}
            role="region"
            aria-label={
              node.title + " · " + state.label + " · read-only preview"
            }
          >
            <div inert>
              <ContainerSpecimen
                key={node.id + "/" + state.id}
                node={node}
                state={state.id}
                inspect={false}
                staticExport
              />
            </div>
          </div>
          <figcaption>
            {node.title} · {state.label}
          </figcaption>
        </figure>
      )}
    </details>
  );
}
