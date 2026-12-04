import { useState } from "react";
import { Button, Input, ToggleButton } from "@gui3/primitives";
import { CollapsibleSection, ScrollArea, SidebarViewFrame } from "@gui3/containers";
import { Icon } from "@gui3/ux-core/icons";
import { captures } from "./captures.js";

export function CaptureExplorer({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const found = captures.filter(record => (record.id + " " + record.label + " " + record.group).toLowerCase().includes(query.trim().toLowerCase()));
  return <SidebarViewFrame title="Capture explorer" actions={<span className="count-label">{found.length} / {captures.length}</span>}>
    <div className="explorer-filter"><Icon name="search"/><Input aria-label="Filter captures" type="search" placeholder="Filter captures…" value={query} onCommand={event => setQuery(event.value)}/></div>
    <CollapsibleSection className="results-section" title="Results" defaultOpen
      actions={<Button className="section-action" onCommand={() => setQuery("")}>Clear filter</Button>}>
      <ScrollArea label="Capture list" className="capture-list">
        {found.map(record => <ToggleButton key={record.id} className="record-row" aria-label={"Select " + record.id + " " + record.label}
          pressed={selected === record.id} onCommand={() => onSelect(record.id)}>
          <span className="record-icon"><Icon name={selected === record.id ? "inspect" : "list-tree"}/></span>
          <span className="record-text"><strong>{record.label}</strong><span>{record.id} · {record.group}</span></span>
        </ToggleButton>)}
        {!found.length && <p className="empty-note">No captures match this filter.</p>}
      </ScrollArea>
    </CollapsibleSection>
  </SidebarViewFrame>;
}
