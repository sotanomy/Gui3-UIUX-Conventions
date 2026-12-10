import { Gui3Icon } from "../../components/Gui3Icon";
import { ICON_ID } from "../../catalog/icon-ids";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

export function Specimen(props: Gui3SpecimenProps) {
  const graphIcon = props.stateId === "local-graph" ? ICON_ID.GRAPH_LOCAL : ICON_ID.CANVAS_EDGE_LABEL;
  return (
    <div className="gui3-tpl-knowledge-vault" data-state={props.stateId} data-live={props.live ? "true" : "false"}>
      <div className="toolbar-fixture-bar">
        <button type="button" className="toolbar-fixture-btn" data-part={props.partId("vault-switcher-btn")}>
          <Gui3Icon iconId={ICON_ID.VAULT_FACET} />
          <span>GUI3 Vault (MIT)</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={props.partId("spine-tabs-strip")}>
          <Gui3Icon iconId={ICON_ID.STACKED_SPINE_TABS} />
          <span>Spines</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={props.partId("wikilink-pill")}>
          <Gui3Icon iconId={ICON_ID.WIKILINK_BRACKETS} />
          <span>[[Links]]</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={props.partId("canvas-graph-toggle")}>
          <Gui3Icon iconId={graphIcon} />
          <span>{props.stateId}</span>
        </button>
      </div>
    </div>
  );
}
