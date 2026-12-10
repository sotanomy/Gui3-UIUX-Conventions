import React from "react";
import { Icon } from "../../components/Icon";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

export function Specimen({ stateId, live, activeGlyphSlug, partId }: Gui3SpecimenProps): React.ReactElement {
  const primarySlug = activeGlyphSlug !== "" ? activeGlyphSlug : "folder-opened";
  return (
    <div className="gui3-tpl-tree-disclosure-row" data-state={stateId} data-live={live === true ? "true" : "false"}>
      <div className="toolbar-fixture-bar">
        <button type="button" className="toolbar-fixture-btn" data-part={partId("disclosure-summary")}>
          <Icon name={primarySlug} />
          <span>disclosure-summary</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={partId("seti-file-icon")}>
          <Icon name="seti-toml" />
          <span>seti-file-icon ({stateId})</span>
        </button>
      </div>
    </div>
  );
}
