import { useEffect, useId, useRef, useState } from "react";

const initial = [
  { name: "Clock acquisition", state: "Complete" },
  { name: "Link training", state: "Complete" },
  { name: "Frame alignment", state: "Running" },
];

export function FocusCase({ fixtureState = "ready" }: { fixtureState?: "ready" | "confirm" | "cleared" } = {}) {
  const [jobs, setJobs] = useState(() => fixtureState === "cleared" ? initial.filter(job => job.state !== "Complete") : initial);
  const [message, setMessage] = useState(fixtureState === "cleared" ? "Completed runs cleared" : "");
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const title = useId();
  const completed = jobs.filter(job => job.state === "Complete").length;
  useEffect(() => {
    if (fixtureState === "confirm" && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [fixtureState]);
  function open() {
    if (!completed) { setJobs(initial); setMessage("Sample runs restored"); return; }
    setMessage("");
    dialog.current?.showModal();
  }
  return <div className="case-example">
    <div className="case-head"><h2>Capture runs</h2><span>{jobs.length} runs</span></div>
    <table data-part="runs-table" className="case-runs"><thead><tr><th>Capture</th><th>State</th></tr></thead>
      <tbody>{jobs.map(job => <tr key={job.name}><td>{job.name}</td><td><span className={"case-dot " + (job.state === "Running" ? "running" : "")}/>{job.state}</td></tr>)}</tbody></table>
    <div className="case-queue-actions"><button data-part="open-confirmation" ref={opener} onClick={open}>{completed ? "Clear completed runs" : "Restore sample runs"}</button>
      <span role="status">{message}</span></div>
    <dialog data-part="confirmation-dialog" className="case-confirm" ref={dialog} open={(fixtureState === "confirm" && typeof window === "undefined") || undefined} aria-labelledby={title}
      onClose={() => opener.current?.focus()}>
      <h3 id={title}>Clear completed runs?</h3><p>{completed} completed captures will be removed from this list.</p>
      <form method="dialog"><button data-part="cancel" autoFocus value="cancel">Cancel</button>
        <button data-part="confirm" value="clear" onClick={() => { setJobs(previous => previous.filter(job => job.state !== "Complete")); setMessage("Completed runs cleared"); }}>Clear runs</button></form>
    </dialog>
  </div>;
}
