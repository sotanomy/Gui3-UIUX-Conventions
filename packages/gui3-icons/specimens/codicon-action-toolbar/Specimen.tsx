import React from "react";
import { Icon } from "../../components/Icon";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

export function Specimen({ stateId, live, activeGlyphSlug, partId }: Gui3SpecimenProps): React.ReactElement {
  const primarySlug = activeGlyphSlug !== "" ? activeGlyphSlug : "play";
  return (
    <div className="gui3-tpl-codicon-action-toolbar" data-state={stateId} data-live={live === true ? "true" : "false"}>
      <div className="toolbar-fixture-bar">
        <button type="button" className="toolbar-fixture-btn" data-part={partId("primary-run")}>
          <Icon name={primarySlug} />
          <span>primary-run</span>
        </button>
        <button type="button" className="toolbar-fixture-btn" data-part={partId("split-chevron")}>
          <Icon name="chevron-down-compact" slot="compact" />
          <span>split-chevron ({stateId})</span>
        </button>
      </div>
    </div>
  );
}
