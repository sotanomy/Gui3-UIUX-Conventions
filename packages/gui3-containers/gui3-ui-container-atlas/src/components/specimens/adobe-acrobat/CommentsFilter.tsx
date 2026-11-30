import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { DocumentBar, ReviewDocument } from "./ReviewDocument";

export function CommentsFilter({ state, bind }: RenderProps) {
  const filtering = state === "filters" || state === "cleared";
  const limited = state === "highlight";
  return <div className="acr-app">
    <DocumentBar />
    <div className="acr-review-body">
      <ReviewDocument mark="highlight" />
      <div className="acr-comments-side acr-filter-side" {...bind(0)}>
        <div className="acr-pane-title"><strong>Comments <sup>{limited ? "1" : "2"}</sup></strong>
          <span className={filtering || limited ? "acr-active-tool" : ""} {...bind(1)}><Icon name="filter"/></span>
        </div>
        {limited && <span className="acr-type-chip">Type · Highlight</span>}
        {filtering && <div className="acr-filter-options">
          <strong>Filter comments</strong>
          {state === "filters" ? <div {...bind(2)}><b>Type</b><span>□ Sticky Note</span><span>□ Highlight</span></div>
            : <div {...bind(2)}><b>Type</b><span>All types</span></div>}
          <span className="acr-clear" {...bind(4)}>Clear all</span>
        </div>}
        <small>Page 1</small>
        <div className="acr-note-row" {...bind(3)}><div><i className="acr-highlight-dot" /><b>Highlight</b></div><p>Keep the original passage visible</p></div>
        {!limited && <div className="acr-note-row" {...bind(3)}><div><Icon name="comment"/><b>Sticky Note</b></div><p>Confirm the review order.</p></div>}
      </div>
    </div>
  </div>;
}
