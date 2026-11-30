import { DropdownButton, IconButton, Input, ToggleButton } from "@gui3/primitives";
import { Icon } from "@gui3/ux-core/icons";
import { useEffect, useRef, useState } from "react";
import { signals } from "./signals.js";
import type { Signal } from "./signals.js";

interface CatalogProps {
  selected: string;
  query: string;
  onFilter: (value: string) => void;
  locate: {id: string} | null;
  onSelect: (signal: Signal) => void;
}

export function SignalCatalog({selected, onSelect, query, onFilter, locate}: CatalogProps) {
  const rows = useRef(new Map<string,HTMLButtonElement>());
  useEffect(() => {if (locate) rows.current.get(locate.id)?.focus();}, [locate]);
  const [sort, setSort] = useState<"catalog" | "name">("catalog");
  const matching = signals.filter(s => [s.label,s.identifier,s.group].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const visible = sort === "name" ? [...matching].sort((a,b)=>a.label.localeCompare(b.label)) : matching;
  return <section className="catalog" aria-label="Signal catalog">
    <div className="region-head"><h2><Icon name="list-tree"/>Signal catalog</h2><span className="counter">{visible.length} / {signals.length}</span></div>
    <div className="catalog-tools">
      <Input aria-label="Filter signals" placeholder="Filter signals…" type="search" value={query} onCommand={c=>onFilter(c.value)}/>
      <IconButton icon="filter" aria-label="Clear signal filter" title="Clear signal filter" disabled={!query} onCommand={()=>onFilter("")}/>
    </div>
    <div className="catalog-list">
      {visible.map(s => <ToggleButton className="catalog-row" key={s.id} ref={node => {
        if (node) rows.current.set(s.id,node); else rows.current.delete(s.id);
      }} aria-label={s.label} pressed={s.id === selected} onCommand={()=>onSelect(s)}>
        <span className="row-copy"><span>{s.label}</span><code>{s.identifier}</code></span><span className="row-role">{s.role}</span>
      </ToggleButton>)}
      {visible.length === 0 && <p className="empty">No matching signals.</p>}
    </div>
    <div className="catalog-actions"><DropdownButton label="Catalog actions" items={[{id:0,label:"Use fixture order",disabled:sort==="catalog"},{id:1,label:"Sort by name",disabled:sort==="name"}]} onCommand={c=>setSort(c.itemId===1?"name":"catalog")}/></div>
  </section>;
}
