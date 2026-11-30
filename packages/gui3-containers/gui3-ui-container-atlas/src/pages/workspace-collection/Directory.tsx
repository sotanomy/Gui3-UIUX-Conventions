import { useState } from "react";
import { Icon } from "../../components/Icon";
import { workspaceApplications, type WorkspaceFamily } from "../../catalog/workspaces/applications";
import { workspaceNodes } from "../../catalog/workspaces/index";
import { hasImplementationSource } from "../../catalog/workspaces/evidence";
import { searchCatalog } from "../../lib/catalog-search";
import type { OpenSpecimen } from "../adobe-collection/collection-model";

const families = [...new Set(workspaceApplications.map((app) => app.family))];
export function WorkspaceDirectory({onOpen}:{onOpen:OpenSpecimen}) {
  const [family, setFamily] = useState<WorkspaceFamily | "All">("All");
  const [query, setQuery] = useState("");
  const matches = new Set(searchCatalog(query).map((node) => node.id));
  const lists = workspaceApplications.filter((app) => family === "All" || app.family === family)
    .map((app) => ({app,nodes:workspaceNodes.filter((node) => node.app === app.id && matches.has(node.id))}))
    .filter((group) => group.nodes.length);
  const count = lists.reduce((n, group) => n+group.nodes.length,0);
  return <section className="ws-directory" aria-label="Workspace container index">
    <div className="ws-directory-tools">
      <div className="ws-family-filter" role="group" aria-label="Filter workspaces by family">
        {(["All",...families] as const).map((name)=><button key={name}
          aria-pressed={family===name} onClick={()=>setFamily(name)}>{name}</button>)}
      </div>
      <label className="ws-find"><Icon name="search"/><input aria-label="Search workspace containers"
        placeholder="Find a container…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    </div>
    <p className="ws-directory-count" role="status">{count} containers in {lists.length} applications</p>
    {lists.map(({app,nodes})=><section className="ws-index-app" key={app.id}>
      <div className="ws-index-appname"><Icon name={app.icon}/><h3>{app.name}</h3><small>{app.family}</small></div>
      {app.id === "motiff" && <p className="ws-archived">Motiff’s international service has closed. These examples preserve the editor’s documented behavior. <a href={app.source} target="_blank" rel="noreferrer">Service notice <Icon name="link-external"/></a></p>}
      {nodes.map(node=><button className="ws-dir-row" key={node.id} onClick={()=>onOpen(node.id)}
          aria-label={`Inspect ${app.shortName} ${node.title}`}>
        <strong>{node.title}</strong><span>{node.states.length} states</span><small>{hasImplementationSource(node)?"Implementation source":app.id==="motiff"?"Historical guide":"Product guide"}</small><Icon name="inspect"/>
      </button>)}
    </section>)}
    {!count && <button className="subtle-button" onClick={()=>{setFamily("All");setQuery("");}}>Clear filters</button>}
  </section>;
}
