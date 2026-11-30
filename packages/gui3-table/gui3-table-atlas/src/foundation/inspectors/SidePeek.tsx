import {
  useEffect as usePeekEffect,
  useRef as usePeekRef,
  useState as usePeekState,
} from "react";
import type { Scene } from "../../shared/scene-fixture";
export function SidePeek({
  row,
  close,
  onEdit,
  previous,
  next,
  linkKey,
}: {
  row: Scene;
  close: () => void;
  onEdit?: () => void;
  previous?: () => void;
  next?: () => void;
  linkKey: string | false;
}) {
  const closeBtn = usePeekRef<HTMLButtonElement>(null);
  const [linkFeedback, setLinkFeedback] = usePeekState<{
    id: string;
    message: string;
    url?: string;
  } | null>(null);
  async function copyRecordLink() {
    if (!linkKey) return;
    const url = new URL(window.location.href);
    url.searchParams.set(linkKey, row.id);
    try {
      await navigator.clipboard.writeText(url.href);
      setLinkFeedback({ id: row.id, message: "Record link copied." });
    } catch {
      setLinkFeedback({
        id: row.id,
        message: "Select and copy the record link.",
        url: url.href,
      });
    }
  }
  usePeekEffect(() => {
    closeBtn.current?.focus();
  }, []);
  return (
    <aside
      className="ta-side-peek"
      aria-label="Record details"
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const key = e.key.toLowerCase();
        if (
          !(e.target instanceof HTMLInputElement) &&
          ["arrowdown", "arrowup", "j", "k"].includes(key)
        ) {
          e.preventDefault();
          e.stopPropagation();
          (key === "j" || key === "arrowdown" ? next : previous)?.();
          return;
        }
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
        }
      }}
    >
      <header>
        <b>Record details</b>
        <button
          type="button"
          ref={closeBtn}
          aria-label="Close side peek"
          onClick={close}
        >
          ×
        </button>
      </header>
      <div
        className="ta-peek-navigation"
        role="group"
        aria-label="Inspect records"
      >
        <button
          type="button"
          disabled={!previous}
          onClick={previous}
          aria-label="Previous record"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={!next}
          onClick={next}
          aria-label="Next record"
        >
          Next
        </button>
        {linkKey && (
          <button type="button" onClick={copyRecordLink}>
            Copy link
          </button>
        )}
      </div>
      {linkFeedback?.id === row.id && (
        <div role="status">
          {linkFeedback.message}
          {linkFeedback.url && (
            <input
              readOnly
              aria-label="Record link"
              value={linkFeedback.url}
              onFocus={(e) => e.currentTarget.select()}
            />
          )}
        </div>
      )}
      <small>{row.id}</small>
      <h3 aria-live="polite">{row.site}</h3>
      <dl>
        {[
          ["Region", row.region],
          ["Sensor", row.sensor],
          ["Status", row.status],
          ["Area", row.coverage + " km²"],
          ["Cloud", row.cloud + "%"],
          ["Acquired", row.day],
          ["Owner", row.owner],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {onEdit && (
        <button type="button" onClick={onEdit}>
          Edit record
        </button>
      )}
    </aside>
  );
}
