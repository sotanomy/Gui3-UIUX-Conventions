import { ContainerSpecimen } from "../../components/specimens/ContainerSpecimen";
import type { ContainerPageProps } from "./types";
type Props = Pick<
  ContainerPageProps,
  "node" | "state" | "inspect" | "onInspect"
>;
export function ContainerAnatomy(p: Props) {
  const { node, state, inspect, onInspect } = p;
  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Element anatomy</h2>
          <p>Select an element to inspect its role and contract.</p>
        </div>
      </div>
      <div className="anatomy-preview">
        <ContainerSpecimen
          node={node}
          state={state}
          inspect={inspect}
          onInspect={onInspect}
        />
      </div>
      <div className="element-table">
        <div className="element-table-head">
          <span>ELEMENT</span>
          <span>ROLE & PLACEMENT</span>
          <span>GEOMETRY</span>
        </div>
        {node.elements.map((e, i) => (
          <button
            className="element-table-row"
            key={e.id}
            onClick={() => onInspect(e, true)}
          >
            <span style={{ paddingLeft: e.parentElementId ? 12 : 0 }}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              <strong>{e.name}</strong>
            </span>
            <span>
              {e.role}
              <small>{e.placement}</small>
            </span>
            <span>{e.geometry}</span>
          </button>
        ))}
      </div>
      <div className="contract-panel">
        <h2>Container contract</h2>
        <dl>
          {Object.entries(node.contract).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
