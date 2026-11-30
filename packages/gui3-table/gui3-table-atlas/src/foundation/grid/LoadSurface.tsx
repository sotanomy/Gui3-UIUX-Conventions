export function LoadSurface({
  phase,
  message,
  retry,
}: {
  phase: "loading" | "error";
  message?: string;
  retry?: () => void;
}) {
  return (
    <div className="ta-load-surface" aria-live="polite">
      {phase === "loading" ? (
        <>
          <b role="status">Loading records…</b>
          <div className="ta-skeleton" aria-hidden="true" />
        </>
      ) : (
        <>
          <b role="alert">Couldn’t load records</b>
          <p>{message || "The data request failed."}</p>
          {retry && (
            <button type="button" onClick={retry}>
              Retry
            </button>
          )}
        </>
      )}
    </div>
  );
}
