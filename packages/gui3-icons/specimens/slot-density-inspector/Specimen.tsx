import { useState } from "react";
import { Icon } from "../../components/Icon";
import type { Gui3IconSlot } from "../../components/Gui3Icon";
import type { Gui3SpecimenProps } from "../types";
import "./styles.css";

const placements = [
  { slot: "activity", title: "Activity Bar", part: "slot-activity", token: "--gui3-activity-icon-size" },
  { slot: "standard", title: "Editor tab", part: "slot-tab", token: "--gui3-icon-size" },
  { slot: "compact", title: "Close", part: "slot-tab", token: "--gui3-icon-compact-size" },
  { slot: "status", title: "Status bar", part: "slot-status", token: "--gui3-icon-status-size" },
] as const;

export function Specimen({ stateId, live, activeGlyphSlug, partId }: Gui3SpecimenProps) {
  const [selected, select] = useState<Gui3IconSlot>("standard");
  return (
    <div className="gui3-tpl-slot-density-inspector" data-state={stateId} data-live={live ? "true" : "false"}>
      <div className="slot-choices" role="group" aria-label="Inspect a glyph placement">
        {placements.map(({ slot, title, part }) => (
          <button key={slot} type="button" data-part={partId(part)} aria-pressed={selected === slot}
                  onClick={() => select(slot)}>
            <Icon name={slot === "compact" ? "close-compact" : activeGlyphSlug || "register-database"} slot={slot} />
            {title}
          </button>
        ))}
      </div>
      <output aria-live="polite">{placements.find(item => item.slot === selected)?.token}</output>
    </div>
  );
}
