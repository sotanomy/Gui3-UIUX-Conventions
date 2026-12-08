// vscode-gui3-icons EditorPane specimen: the Code-OSS product icon theme contributed by the extension.
import { useMemo, useState } from "react";
import { Badge, Input } from "@gui3/primitives";
import theme from "../vscode-product-icon-theme.json";

export default function VscodeIconsPane() {
  const defs = theme.iconDefinitions as Record<string, { fontCharacter: string }>;
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = useMemo(() => Object.entries(defs).filter(([name]) => !q || name.includes(q)), [defs, q]);
  return (
    <section className="g3wb-pane" aria-label="Product icon theme">
      <p className="g3wb-lede">vscode-gui3-icons 6.5.2 · <code>productIconThemes</code> + <code>contributes.icons</code> · {Object.keys(defs).length} icon definitions from <code>custom-icons.woff2</code>.</p>
      <Input type="search" aria-label="Filter product icons" placeholder="Filter product icons" value={query} onCommand={c => setQuery(c.value)} />
      <Badge>{rows.length} definitions</Badge>
      <table className="g3wb-table">
        <thead><tr><th scope="col">Icon</th><th scope="col">Product icon id</th><th scope="col">Font character</th></tr></thead>
        <tbody>{rows.slice(0, 200).map(([name, d]) => (
          <tr key={name}><td><i aria-hidden="true" className={`codicon codicon-${name} gui3-icon`} /></td><td><code>{name}</code></td><td><code>{d.fontCharacter}</code></td></tr>
        ))}</tbody>
      </table>
    </section>
  );
}
