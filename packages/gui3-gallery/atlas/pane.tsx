// @gui3/gallery EditorPane specimen: the federated registry of all 23 packages and the `npx gui3 add` copy command.
import { useMemo, useState } from "react";
import { Badge, CopyButton, Input } from "@gui3/primitives";
import index from "../registry/index.registry.json";

export default function GalleryPane() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const items = useMemo(() => index.items.filter(i => !q || i.id.toLowerCase().includes(q)).slice(0, 120), [q]);
  return (
    <section className="g3wb-pane" aria-label="Gallery">
      <p className="g3wb-lede">{index.counts.packages} packages · {index.counts.items} registry items · MCP server <code>gui3-gallery-mcp</code> · <code>llms-full.txt</code> · Figma DTCG tokens.</p>
      <table className="g3wb-table" aria-label="Packages">
        <thead><tr><th scope="col">Node</th><th scope="col">Package</th><th scope="col">Version</th><th scope="col">Group</th></tr></thead>
        <tbody>{index.packages.map(p => <tr key={p.name}><td>{p.node ?? "—"}</td><td><code>{p.name}</code></td><td>{p.version}</td><td>{p.group ?? ""}</td></tr>)}</tbody>
      </table>
      <h2 className="g3wb-h2">Registry items</h2>
      <Input type="search" aria-label="Search registry items" placeholder="Search registry items" value={query} onCommand={c => setQuery(c.value)} />
      <ul className="g3wb-items">{items.map(i => (
        <li key={i.id}><code>{i.id}</code> <Badge>{i.kind}</Badge> <CopyButton text={`npx gui3 add ${i.name} --dry-run`}>Copy add</CopyButton></li>
      ))}</ul>
    </section>
  );
}
