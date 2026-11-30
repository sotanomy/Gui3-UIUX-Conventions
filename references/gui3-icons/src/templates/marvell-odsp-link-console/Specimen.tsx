import React from "react";
import { Icon } from "../../components/Icon";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

export function Specimen({ stateId, live, activeGlyphSlug, partId }: Gui3SpecimenProps): React.ReactElement {
  const primarySlug = activeGlyphSlug !== "" ? activeGlyphSlug : "eye-pam6";
  return (
    <div className="gui3-tpl-marvell-odsp-link-console" data-state={stateId} data-live={live === true ? "true" : "false"}>
      <div className="toolbar-fixture-bar">
        <button type="button" className="toolbar-fixture-btn" data-part={partId("eye-scope")}>
          <Icon name={primarySlug} />
          <span>eye-scope</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={partId("rx-dsp-mlsd")}>
          <Icon name="dsp-mlsd-trellis" />
          <span>rx-dsp-mlsd ({stateId})</span>
        </button>
      </div>
    </div>
  );
}
