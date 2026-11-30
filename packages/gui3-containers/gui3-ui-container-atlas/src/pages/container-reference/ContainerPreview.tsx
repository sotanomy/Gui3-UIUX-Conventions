import { useRef, useState } from "react";
import { ExpandedStatePreview } from "./ExpandedStatePreview";
import { StateGallery } from "./StateGallery";
import { StateSelector } from "./StateSelector";
import "./state-review.css";
import { useColorTheme } from "../../theme/color-theme";
import { isStandalone, staticStateUrl } from "../../lib/release-files";
import { isWorkspaceApp } from "../../catalog/workspaces/applications";
import { Practice as FramerPreviewPractice } from "../../components/specimens/workspaces/canvas";
import { SpectrumModalPractice } from "../../components/spectrum-practice";
import {
  AdobePractice,
  hasAdobePractice,
} from "../../components/adobe-practice";
import { isAdobeApp } from "../../catalog/adobe/applications";
import { InteractionLab } from "../../components/interaction-lab/InteractionLab";
import { StateTransitionMap } from "./StateTransitionMap";
import { Icon } from "../../components/Icon";
import { ContainerSpecimen } from "../../components/specimens/ContainerSpecimen";
import type { Application } from "../../catalog/types";
import type { ContainerPageProps } from "./types";
type Props = Pick<
  ContainerPageProps,
  "node" | "state" | "onState" | "tab" | "inspect" | "onInspect"
> & { app: Application; wireframe: boolean; onToggleWireframe: () => void };
export function ContainerPreview(p: Props) {
  const theme = useColorTheme();
  const { node, state, onState, tab, inspect, onInspect, app, wireframe } = p;
  const chosen = node.states.find((s) => s.id === state) || node.states[0];
  const adobePractice = hasAdobePractice(node);
  const spectrumPractice = node.id === "spectrum.modal";
  const framerPractice = node.id === "framer.responsive-preview";
  const hasPractice = framerPractice || adobePractice || spectrumPractice;
  const legacyLab = Boolean(node.details) && !isAdobeApp(node.app);
  const stage = useRef<HTMLDivElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const isStateReview = tab === "states";
  function reviewState(id: string) {
    onState(id);
    stage.current?.scrollIntoView({ block: "start" });
    stage.current?.querySelector("select")?.focus({ preventScroll: true });
  }
  return (
    <div className="state-review">
      <div className="state-review-heading">
        <h2>{isStateReview ? "State review" : "Container preview"}</h2>
        <div>
          <button
            type="button"
            className="subtle-button"
            aria-pressed={wireframe}
            onClick={p.onToggleWireframe}
          >
            <Icon name="layout" />
            Layout map
          </button>
          <button
            type="button"
            ref={expandButton}
            className="subtle-button"
            onClick={() => setExpanded(true)}
          >
            <Icon name="screen-full" />
            Expand preview
          </button>
        </div>
      </div>
      {isStateReview && (
        <nav className="state-index" aria-label="Available preview states">
          {node.states.map((s) => (
            <button
              type="button"
              key={s.id}
              aria-pressed={s.id === state}
              onClick={() => onState(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>
      )}
      <div
        ref={stage}
        className={`preview-frame ${node.details || isAdobeApp(node.app) || isWorkspaceApp(node.app) ? "deep-preview-frame" : ""} ${wireframe ? "wireframe-mode" : ""}`}
      >
        <div className="specimen-toolbar state-review-toolbar">
          <span>
            <Icon name="window" />
            {app.shortName}
            <span aria-hidden="true">/</span>
            <strong>
              {node.states.indexOf(chosen) + 1} of {node.states.length}
            </strong>
          </span>
          <StateSelector
            states={node.states}
            current={state}
            onChange={onState}
          />
        </div>
        <div className="specimen-stage">
          <ContainerSpecimen
            key={node.id + "/" + state}
            node={node}
            state={state}
            inspect={inspect}
            onInspect={onInspect}
          />
        </div>
        <div className="specimen-footer">
          <span>
            <Icon name={inspect ? "inspect" : "eye"} />
            {inspect ? "Hover or focus to inspect · Click to pin" : "View mode"}
          </span>
          <a href={staticStateUrl(node.id, state, theme)}>
            {isStandalone() ? "Published state HTML" : "Open state HTML"}{" "}
            <Icon name="file-code" />
          </a>
        </div>
      </div>
      <section
        className="selected-state-readout"
        aria-label="Selected state details"
        aria-live="polite"
      >
        <h3>{chosen.label}</h3>
        <p>{chosen.description}</p>
        {(chosen.trigger || chosen.acceptance) && (
          <dl>
            {chosen.trigger && (
              <div>
                <dt>Trigger</dt>
                <dd>{chosen.trigger}</dd>
              </div>
            )}
            {chosen.acceptance && (
              <div>
                <dt>Expected result</dt>
                <dd>{chosen.acceptance}</dd>
              </div>
            )}
          </dl>
        )}
        {chosen.next && !node.details && (
          <button
            className="subtle-button"
            onClick={() => onState(chosen.next!)}
          >
            Next state · {node.states.find((s) => s.id === chosen.next)?.label}
          </button>
        )}
      </section>
      {node.details && (
        <StateTransitionMap
          key={node.id}
          node={node}
          state={state}
          onState={onState}
        />
      )}
      {!isStateReview && (
        <StateGallery node={node} state={state} choose={reviewState} />
      )}
      {(legacyLab || hasPractice) && (
        <details className="state-practice" key={node.id}>
          <summary>Try the interaction</summary>
          {framerPractice ? (
            <FramerPreviewPractice />
          ) : spectrumPractice ? (
            <SpectrumModalPractice />
          ) : adobePractice ? (
            <AdobePractice node={node} />
          ) : (
            <InteractionLab node={node} />
          )}
        </details>
      )}
      {expanded && (
        <ExpandedStatePreview
          node={node}
          state={state}
          onState={onState}
          close={() => {
            setExpanded(false);
            requestAnimationFrame(() => expandButton.current?.focus());
          }}
        />
      )}
    </div>
  );
}
