import { Gui3Icon } from "../../components/Gui3Icon";
import { ICON_ID } from "../../catalog/icon-ids";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

export function Specimen(props: Gui3SpecimenProps) {
  return (
    <div className="gui3-tpl-chip-regdb" data-state={props.stateId} data-live={props.live ? "true" : "false"}>
      <div className="toolbar-fixture-bar">
        <button type="button" className="toolbar-fixture-btn" data-part={props.partId("reg-db-selector")}>
          <Gui3Icon iconId={ICON_ID.REGISTER_DATABASE} />
          <span>CSR RegDB</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={props.partId("ral-mirror-btn")}>
          <Gui3Icon iconId={ICON_ID.UVM_RAL_MIRROR} />
          <span>UVM RAL</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={props.partId("pnr-sta-btn")}>
          <Gui3Icon iconId={ICON_ID.CTS_HTREE_SKEW} />
          <span>CTS &amp; STA</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={props.partId("shmoo-lab-btn")}>
          <Gui3Icon iconId={ICON_ID.SHMOO_PLOT_VDD_FREQ} />
          <span>{props.stateId}</span>
        </button>
      </div>
    </div>
  );
}
