import type { LogEntry } from "./signals.js";

export function Activity({entries}: {entries: LogEntry[]}) {
  return <div className="activity">
    <table><caption>Session activity</caption>
      <thead><tr><th scope="col">No.</th><th scope="col">Action</th><th scope="col">Signal</th></tr></thead>
      <tbody>{entries.map(entry=><tr key={entry.sequence}><td>{entry.sequence.toString().padStart(2,"0")}</td><td>{entry.text}</td><td><code>{entry.subject}</code></td></tr>)}</tbody>
    </table>
  </div>;
}
