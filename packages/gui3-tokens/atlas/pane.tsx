// @gui3/tokens EditorPane specimen: the N03 registry with live computed values and the --gui3-* to --vscode-* host map.
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Input } from "@gui3/primitives";
import registry from "../registry/tokens.registry.json";

interface Token { name: string; css: string; group?: string; type?: string; fallback?: string; host?: string[] }
export default function TokensPane() {
  const tokens = registry.tokens as Token[];
  const [query, setQuery] = useState("");
  const root = useRef<HTMLElement>(null);
  const [computed, setComputed] = useState<Record<string, string>>({});
  useEffect(() => {
    const read = () => { if (!root.current) return; const style = getComputedStyle(root.current); setComputed(Object.fromEntries(tokens.map(t => [t.css, style.getPropertyValue(t.css).trim()]))); };
    read();
    const observer = new MutationObserver(read);
    const frame = root.current?.closest(".gui3-root");
    if (frame) observer.observe(frame, { attributes: true });
    return () => observer.disconnect();
  }, [tokens]);
  const q = query.trim().toLowerCase();
  const shown = useMemo(() => tokens.filter(t => !q || `${t.name} ${t.css} ${t.group} ${(t.host ?? []).join(" ")}`.toLowerCase().includes(q)), [tokens, q]);
  return (
    <section ref={root} className="g3wb-pane" aria-label="Token registry">
      <p className="g3wb-lede">{tokens.length} tokens · @gui3/tokens {registry.version} · values follow the active theme and density profile.</p>
      <Input type="search" aria-label="Filter tokens" placeholder="Filter tokens" value={query} onCommand={c => setQuery(c.value)} />
      <table className="g3wb-table">
        <thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Code-OSS host</th></tr></thead>
        <tbody>
          {shown.map(t => (
            <tr key={t.css} data-token={t.css}>
              <td><code>{t.css}</code> <Badge>{t.group ?? "misc"}</Badge></td>
              <td>{t.type === "color" && <span className="g3wb-swatch" style={{ background: `var(${t.css})` }} aria-hidden="true" />}<code>{computed[t.css] || t.fallback}</code></td>
              <td>{(t.host ?? []).map(h => <code key={h}>{h} </code>)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
