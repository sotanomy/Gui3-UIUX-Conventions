import React from "react";
import { Icon } from "../../components/Icon";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

export function Specimen({ stateId, live, activeGlyphSlug, partId }: Gui3SpecimenProps): React.ReactElement {
  const primarySlug = activeGlyphSlug !== "" ? activeGlyphSlug : "search";
  return (
    <div className="gui3-tpl-codeoss-compact-40px-toolbar" data-state={stateId} data-live={live === true ? "true" : "false"}>
      <div className="toolbar-fixture-bar">
        <button type="button" className="toolbar-fixture-btn" data-part={partId("compact-search")}>
          <Icon name={primarySlug} />
          <span>compact-search</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={partId("filter-trigger")}>
          <Icon name="filter" />
          <span>filter-trigger ({stateId})</span>
        </button>
      </div>
    </div>
  );
}
