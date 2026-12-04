import { useId, useState } from "react";
import { Icon } from "../../components/Icon";
import type { TemplateProps } from "../types";
import "./styles.css";

export const SOURCE_SECTION_TITLE =
  "Source properties — primary window focus timing channel (CAP-204)";

export function Specimen({ state, live, part }: TemplateProps) {
  const sourceHeadingId = useId();
  const sourcePanelId = useId();
  const notesHeadingId = useId();
  const notesPanelId = useId();
  const noteFieldId = useId();

  const [sourceExpanded, setSourceExpanded] = useState(state === "expanded");
  const [notesExpanded, setNotesExpanded] = useState(
    state === "expanded" || state === "notes-open",
  );
  const [note, setNote] = useState(
    "Verify focus returns to trigger when metadata closes externally.",
  );
  const [copiedCount, setCopiedCount] = useState(0);

  return (
    <div className="g3-starter-capture-properties">
      <div className="inspector-card">
        <div className="capture-summary" {...part("capture-summary")}>
          <div className="capture-identity">
            <code className="capture-id">CAP-204</code>
            <strong>Window focus</strong>
          </div>
          <span className="capture-status" aria-live={live ? "polite" : undefined}>
            {copiedCount > 0 ? `ID copied (${copiedCount})` : "120–184 ms"}
          </span>
        </div>

        <div className="disclosure-section">
          <header className="disclosure-header">
            <h3>
              <button
                {...(live
                  ? { onClick: () => setSourceExpanded((value) => !value) }
                  : part("source-toggle"))}
                type="button"
                className="disclosure-trigger"
                id={sourceHeadingId}
                aria-controls={sourcePanelId}
                aria-expanded={sourceExpanded}
              >
                <Icon
                  className="disclosure-chevron"
                  name={sourceExpanded ? "chevron-down" : "chevron-right"}
                />
                <span>{SOURCE_SECTION_TITLE}</span>
              </button>
            </h3>
            <button
              {...(live
                ? {
                    "aria-label": "Copy capture ID",
                    onClick: () => setCopiedCount((count) => count + 1),
                  }
                : part("source-action"))}
              type="button"
              className="disclosure-action"
            >
              <Icon name="copy" />
              <span>Copy ID</span>
            </button>
          </header>
          <section
            {...(sourceExpanded ? part("source-details") : {})}
            className="disclosure-panel"
            hidden={!sourceExpanded}
            id={sourcePanelId}
            aria-labelledby={sourceHeadingId}
          >
            <dl className="property-list">
              <dt>Source</dt>
              <dd>Renderer main window</dd>
              <dt>Clock</dt>
              <dd>00:04.182</dd>
              <dt>Group</dt>
              <dd>Window focus</dd>
              <dt>Sample window</dt>
              <dd>120–184 ms</dd>
            </dl>
          </section>
        </div>

        <div className="disclosure-section">
          <header className="disclosure-header">
            <h3>
              <button
                {...(live
                  ? { onClick: () => setNotesExpanded((value) => !value) }
                  : part("notes-toggle"))}
                type="button"
                className="disclosure-trigger"
                id={notesHeadingId}
                aria-controls={notesPanelId}
                aria-expanded={notesExpanded}
              >
                <Icon
                  className="disclosure-chevron"
                  name={notesExpanded ? "chevron-down" : "chevron-right"}
                />
                <span>Review notes</span>
              </button>
            </h3>
          </header>
          <section
            {...(notesExpanded ? part("notes-details") : {})}
            className="disclosure-panel notes-panel"
            hidden={!notesExpanded}
            id={notesPanelId}
            aria-labelledby={notesHeadingId}
          >
            <label className="note-label" htmlFor={noteFieldId}>
              Review note
            </label>
            <textarea
              {...(live
                ? { onChange: (event) => setNote(event.target.value) }
                : notesExpanded
                  ? part("note-field")
                  : {})}
              id={noteFieldId}
              className="note-field"
              rows={2}
              readOnly={!live}
              value={note}
              placeholder="Add a review note for CAP-204…"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
