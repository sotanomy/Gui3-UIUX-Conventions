import React from "react";
import { Icon } from "../../components/Icon";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

export function Specimen({ stateId, live, activeGlyphSlug, partId }: Gui3SpecimenProps): React.ReactElement {
  const primarySlug = activeGlyphSlug !== "" ? activeGlyphSlug : "osfp-1600g-module";
  return (
    <div className="gui3-tpl-marvell-osfp-lane-diag" data-state={stateId} data-live={live === true ? "true" : "false"}>
      <div className="toolbar-fixture-bar">
        <button type="button" className="toolbar-fixture-btn" data-part={partId("module-form-factor")}>
          <Icon name={primarySlug} />
          <span>module-form-factor</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={partId("loopback-popover-btn")}>
          <Icon name="loopback-host-line" />
          <span>loopback-popover-btn ({stateId})</span>
        </button>
      </div>
    </div>
  );
}
