import { useLayoutEffect, useRef } from "react";
import { Button, Select } from "@gui3/primitives";
import { Icon } from "@gui3/ux-core/icons";
import type { Scenario } from "../scenario-types.js";
import { AtlasSearch } from "./AtlasSearch.js";
import type { Reviews } from "./review-store.js";

interface Props {
  all: Scenario[]; visible: Scenario[]; controls: readonly string[]; current: string;
  query: string; setQuery: (q: string) => void; group: string; setGroup: (g:string) => void;
  control: string; setControl: (c:string) => void; open: boolean; toggle: () => void;
  statusFilter: string; setStatusFilter: (value:string) => void;
  review: Reviews; choose: (id:string) => void; clearFilters: () => void;
}
export const statusLabels = {"needs-review":"Needs review", pass:"Pass", issue:"Issue"};

export function ScenarioBrowser(props: Props) {
  const {visible, all, open, current, control, group, review} = props;
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const container = list.current;
    const active = container?.querySelector('[aria-current="page"]');
    if (!container || !active || !container.clientHeight) return;
    const panel = container.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    if (row.top < panel.top) container.scrollTop += row.top - panel.top;
    if (row.bottom > panel.bottom) container.scrollTop += row.bottom - panel.bottom;
  }, [current, open]);
  const groups = Array.from(new Set(all.map(scenario => scenario.group)));
  return <aside className={"scenario-browser" + (open ? " browser-open" : "")} aria-label="Scenario browser">
    <Button className="mobile-browser-toggle" aria-expanded={open} aria-controls="atlas-scenario-list" onCommand={props.toggle}>
      <Icon name="list-tree"/> Browse scenarios <span>{visible.length}</span>
    </Button>
    <div className="browser-inside" id="atlas-scenario-list">
      <div className="browser-head"><h2>Scenarios</h2><span>{visible.length} / {all.length}</span></div>
      <div className="browser-filters">
        <AtlasSearch label="Search scenarios" value={props.query} onChange={props.setQuery}/>
        <label>Control<Select aria-label="Control filter" value={control} onCommand={c=>props.setControl(c.value)}>
          <option value="">All controls</option>{props.controls.map(c=><option key={c}>{c}</option>)}
        </Select></label>
        <label>Group<Select aria-label="Scenario group" value={group} onCommand={c=>props.setGroup(c.value)}>
          <option value="">All groups</option>{groups.map(g=><option key={g}>{g}</option>)}
        </Select></label>
        <label className="review-filter">Review<Select aria-label="Review filter" value={props.statusFilter} onCommand={c=>props.setStatusFilter(c.value)}>
          <option value="">All reviews</option><option value="needs-review">Needs review</option><option value="pass">Pass</option><option value="issue">Issue</option>
        </Select></label>
      </div>
      <div className="scenario-index" ref={list}>
        {groups.map(g => {
          const members=visible.filter(s => s.group===g);
          if (!members.length) return null;
          return <section className="index-group" key={g}><h3>{g}</h3>
            {members.map(s=><a className="index-item" href={"#case="+encodeURIComponent(s.id)} key={s.id} aria-current={s.id===current?"page":undefined}
              onClick={event=>{if(event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault();props.choose(s.id);}}}>
              <span>{s.title}</span>{review.get(s.id).status!=="needs-review"&&<span className="inline-status">{statusLabels[review.get(s.id).status]}</span>}
            </a>)}
          </section>;
        })}
        {!visible.length && <div className="empty-search"><p>No matching scenarios.</p><Button onCommand={props.clearFilters}>Clear filters</Button></div>}
      </div>
    </div>
  </aside>;
}
