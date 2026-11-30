import { useState } from "react";
import type { RenderProps } from "../components/specimens/ContainerSpecimen";
import { templateRenderer } from "./registry";
import "./shared.css";

export function TemplateSpecimen(props: RenderProps) {
  return <TemplateSession key={props.node.id + "/" + props.state} {...props}/>;
}

function TemplateSession(props: RenderProps) {
  const [live, setLive] = useState(false);
  const { node, state, compact, staticExport, bind } = props;
  const Specimen = templateRenderer(node.id);
  if (!Specimen) return null;
  const part = (id: string) => {
    const index = node.elements.findIndex((element) => element.id === id);
    if (index === -1) throw new Error(`Unknown template part ${node.id}/${id}`);
    return live || compact ? {} : bind(index);
  };
  return <section className="g3t-frame" aria-label={node.title}>
    <div className="g3t-titlebar"><span>{node.group}</span><b>{node.title}</b>
      {!compact && !staticExport && <button type="button" className="g3t-live" data-live={live} onClick={() => setLive(!live)}>{live ? "Inspect parts" : "Try controls"}</button>}
    </div>
    <Specimen key={live ? "live" : "inspect"} {...props} state={state} live={live} part={part}/>
  </section>;
}
