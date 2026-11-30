import {interactionRecords} from "../../catalog/workspaces/interactions/records";

export function ResearchEvidence({app}:{app:string}) {
  const r=interactionRecords.find(record=>record.id===app);
  if (!r) return null;
  return <section className="contract-panel research-evidence">
    <h3>{r.title}</h3><p>{r.version}</p><p>{r.sequence}</p>
    <dl>{Object.entries({"Owning container":r.owner,"Entry":r.entry,"Exit":r.exit,"Anchor and layer":r.anchor,
      "Focus":r.focus,"Escape":r.escape,"Outside click":r.outside,"Data effect":r.data}).map(([label,value])=>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <details><summary>Seven interaction surfaces</summary><dl>{Object.entries(r.audit).map(([key,value])=>
      <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></details>
    <p><strong>Evidence scope</strong> · {r.evidence}</p><p><strong>Remaining gaps</strong> · {r.gaps}</p>
    <a href={"#container="+r.id+".interaction&state="+r.states[1].id+"&tab=sources"}>Sources for this sequence</a>
  </section>;
}
