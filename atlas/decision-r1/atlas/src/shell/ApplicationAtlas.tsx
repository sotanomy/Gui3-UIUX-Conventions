import { useEffect, useRef } from "react";
import { Button, Select } from "@gui3/primitives";
import type { AppReference, Scenario } from "../scenario-types.js";
import { AtlasSearch } from "./AtlasSearch.js";

interface Props {
  apps: AppReference[]; scenarios: Scenario[]; query: string; setQuery: (q: string) => void;
  returnApp: string | null; family: string; setFamily: (f:string) => void; launch: (app:AppReference) => void;
}
export function ApplicationAtlas({apps,scenarios,query,setQuery,family,setFamily,launch,returnApp}: Props) {
  const returnButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {if (returnApp) returnButton.current?.focus();},[returnApp]);
  const families = [...new Set(apps.map(a=>a.family))];
  const term = query.trim().toLocaleLowerCase();
  const rows = apps.filter(app => (!family || app.family === family)
    && [app.name,app.family,app.observation,app.transfer].some(value=>value.toLocaleLowerCase().includes(term)));
  return <section className="apps-area" aria-labelledby="apps-heading">
    <div className="apps-title"><div><h2 id="apps-heading">Application Atlas</h2><p>Inspect a documented interaction, then try its GUI3 scenario.</p></div>
      <span className="app-result-count">{rows.length} of {apps.length} applications</span></div>
    <div className="app-filters">
      <AtlasSearch label="Search applications" value={query} onChange={setQuery}/>
      <label>Family<Select aria-label="Application family" value={family} onCommand={c=>setFamily(c.value)}>
        <option value="">All families</option>{families.map(f=><option key={f}>{f}</option>)}</Select></label>
    </div>
    {families.map(f=>{
      const members=rows.filter(row=>row.family===f);
      if(!members.length)return null;
      return <section className="app-family" key={f}><h3>{f}<span>{members.length}</span></h3>
        {members.map(app => {
          const example = scenarios.find(s=>s.id===app.scenarioId);
          return <article className="app-row" key={app.name}>
            <div className="app-identity"><h4>{app.name}</h4><a href={app.url} target="_blank" rel="noopener noreferrer" aria-label={"Source for "+app.name}>Primary source</a></div>
            <div className="app-observation"><h5>Observed interaction</h5><p>{app.observation}</p></div>
            <div className="app-transfer"><h5>GUI3 application</h5><p>{app.transfer}</p>
              {example && <Button ref={app.name===returnApp?returnButton:undefined} aria-label={"Open scenario for "+app.name} onCommand={()=>launch(app)}>{example.title} <span aria-hidden="true">→</span></Button>}
            </div>
          </article>;
        })}
      </section>;
    })}
    {!rows.length&&<div className="empty-search"><p>No matching applications.</p><Button onCommand={()=>{setQuery("");setFamily("");}}>Clear filters</Button></div>}
  </section>;
}
