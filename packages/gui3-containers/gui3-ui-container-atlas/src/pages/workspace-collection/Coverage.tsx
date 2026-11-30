import {interactionRecords} from "../../catalog/workspaces/interactions/records";
export function Coverage() {
  return <section className="ws-coverage"><h2>Research coverage</h2>
    <table><thead><tr><th>Matrix row</th><th>Product</th><th>Reconstructed sequence</th><th>Evidence and gaps</th></tr></thead>
    <tbody>{[...interactionRecords].sort((a,b)=>a.row-b.row).map(r=><tr key={r.id}>
      <td>{r.row}</td><td>{r.app}</td><td><a href={"#container="+r.id+".interaction&state="+r.states[1].id+"&tab=preview"}>{r.title}</a><br/>{r.states.length} states</td>
      <td><a href={r.links[0]} target="_blank" rel="noreferrer">Primary reference</a><details><summary>Scope and gaps</summary><p>{r.version}</p><p>{r.evidence}</p><p>{r.gaps}</p></details></td>
    </tr>)}</tbody></table></section>;
}
