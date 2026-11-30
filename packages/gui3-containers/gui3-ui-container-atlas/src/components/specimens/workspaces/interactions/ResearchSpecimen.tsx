import type {RenderProps} from "../../ContainerSpecimen";
import {interactionRecords} from "../../../../catalog/workspaces/interactions/records";
import {layouts} from "./layouts";
export function ResearchSpecimen({node,state,bind}:RenderProps) {
  const record=interactionRecords.find(r=>r.id===node.app)!;
  const scene=record.states.find(s=>s.id===state) ?? record.states[0];
  const Layout=layouts[node.app];
  return <section style={{height:"100%",color:"var(--vscode-editor-foreground)",background:"var(--vscode-editor-background)",overflow:"auto"}} aria-label={record.app+" reconstructed interaction"}>
    <Layout app={node.app} scene={scene} bind={bind}/>
  </section>;
}
