import React from "react";
import { Icon } from "../../components/Icon";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

export function Specimen({ stateId, live, activeGlyphSlug, partId }: Gui3SpecimenProps): React.ReactElement {
  const primarySlug = activeGlyphSlug !== "" ? activeGlyphSlug : "tab-compass-fill";
  return (
    <div className="gui3-tpl-line-fill-dock-tabs" data-state={stateId} data-live={live === true ? "true" : "false"}>
      <div className="toolbar-fixture-bar">
        <button type="button" className="toolbar-fixture-btn" data-part={partId("dock-tab-active")}>
          <Icon name={primarySlug} />
          <span>dock-tab-active</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={partId("iec-power-pill")}>
          <Icon name="iec-power" />
          <span>iec-power-pill ({stateId})</span>
        </button>
      </div>
    </div>
  );
}
