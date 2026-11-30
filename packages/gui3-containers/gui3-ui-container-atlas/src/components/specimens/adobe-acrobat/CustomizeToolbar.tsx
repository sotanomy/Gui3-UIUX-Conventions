import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { DocumentBar, ReviewDocument } from "./ReviewDocument";

const icons: Record<string, string> = { Select: "selection", Comment: "comment", Highlight: "edit", Underline: "text-size" };

export function CustomizeToolbar({ state, bind }: RenderProps) {
  const arranged = state === "reordered" || state === "saved";
  const toolNames = ["Select", "Comment", ...(arranged ? ["Underline", "Highlight"] : state === "added" ? ["Highlight", "Underline"] : ["Highlight"])];
  return <div className="acr-app">
    <DocumentBar />
    <div className="acr-review-body">
      <div className="acr-toolstrip" {...(state === "saved" ? bind(5) : {})}>
        {(state === "saved" ? toolNames : ["Select", "Comment", "Highlight"]).map((name) =>
          <span className={state === "saved" && name === "Underline" ? "acr-active-tool" : ""} key={name} title={name}><Icon name={icons[name]} />{state === "saved" && <small>{name}</small>}</span>)}
        <Icon name="ellipsis"/>
      </div>
      <ReviewDocument />
      {state !== "saved" && <div className="acr-dialog-back">
        <div className="acr-dialog">
          <div className="acr-dialog-head"><strong>Customize toolbar</strong><Icon name="close"/></div>
          <div className="acr-dialog-grid">
            <div className="acr-command-list" {...bind(0)}><b>Toolbar</b>
              {toolNames.map((name) => <span key={name} className={name === "Underline" ? "acr-selected-row" : ""}>
                <Icon name={icons[name]}/>{name}
              </span>)}
            </div>
            <div className="acr-command-list" {...bind(1)}><b>Available tools</b><small>Comment</small><span className="acr-selected-row"><Icon name="text-size"/>Underline</span><span><Icon name="comment"/>Add note</span></div>
          </div>
          <div className="acr-dialog-tools">
            <span {...bind(3)}><Icon name="arrow-up"/><Icon name="arrow-down"/></span><span {...bind(2)}><Icon name="add"/>Add to Toolbar</span>
          </div>
          <div className="acr-dialog-foot"><span>Cancel</span><span className="acr-action" {...bind(4)}>Save</span></div>
        </div>
      </div>}
    </div>
  </div>;
}
