import type { RenderProps } from "../ContainerSpecimen";
import { Icon } from "../../Icon";
import { DocumentBar, ReviewDocument } from "./ReviewDocument";

export function SelectionToolbar({ state, bind }: RenderProps) {
  const draft = state === "draft";
  const posted = state === "posted";
  const floating = state === "floating";
  const actions = floating && (
    <div className="acr-selection-bar" {...bind(2)}>
      <span className="acr-comment-action" {...bind(3)}><Icon name="comment"/>Comment</span>
      <Icon name="edit"/><i className="acr-underline">U</i><i className="acr-strike">S</i><Icon name="copy"/>
    </div>
  );
  return (
    <div className="acr-app">
      <DocumentBar />
      <div className="acr-review-body">
        <div className="acr-toolstrip"><span className="acr-active-tool" {...bind(0)}><Icon name="selection"/></span><Icon name="comment"/><Icon name="edit"/></div>
        <ReviewDocument mark={floating || draft ? "selection" : posted ? "comment" : undefined}
          target={bind(1)} actions={actions} />
        {(draft || posted) && <div className="acr-comments-side">
          <strong>Comments</strong>
          <small>Page 1</small>
          {draft ? <div className="acr-draft">
            <div {...bind(4)}>Keep the paragraph in view as this opens.</div>
            <span className="acr-action" {...bind(5)}>Post</span>
          </div> : <div className="acr-note-row" {...bind(6)}>
            <div><Icon name="comment"/><b>Reviewer</b></div>
            <p>Keep the paragraph in view as this opens.</p>
          </div>}
        </div>}
      </div>
    </div>
  );
}
