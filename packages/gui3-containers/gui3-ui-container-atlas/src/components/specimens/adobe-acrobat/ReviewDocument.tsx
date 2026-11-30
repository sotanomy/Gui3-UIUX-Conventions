import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../../Icon";

export function DocumentBar() {
  return <div className="acr-file"><Icon name="file-pdf"/><span>Review protocol.pdf</span><small>1 / 1</small></div>;
}

export function ReviewDocument({ mark, target, actions }: {
  mark?: "selection" | "comment" | "highlight";
  target?: HTMLAttributes<HTMLElement>;
  actions?: ReactNode;
}) {
  return (
    <div className="acr-page-stage">
      <article className="acr-paper">
        <div className="acr-paper-kicker">DESIGN SYSTEMS</div>
        <h4>Review protocol</h4>
        <div className="acr-paper-rule" />
        <h5>Selection and feedback</h5>
        <p>Record a decision at the point of use.</p>
        <div className="acr-passage">
          {actions}
          <span className={mark ? `acr-mark-${mark}` : ""} {...target}>Keep the original passage visible</span>
          <span> while drafting a comment.</span>
        </div>
        <p className="acr-paper-note">Reviewers can revisit each note in the document margin.</p>
      </article>
    </div>
  );
}
