// @gui3/graph EditorPane specimen: the N00..N16 + companion DAG in dependency layers; select a node to see its links.
import { useMemo, useState } from "react";
import { Badge, Button } from "@gui3/primitives";
import graph from "../graph.json";
import { dependants, topoOrder } from "../src/index.js";

type Node = (typeof graph.nodes)[number];
export default function GraphPane() {
  const nodes = graph.nodes as Node[];
  const layers = useMemo(() => {
    const depth = new Map<string, number>();
    for (const n of (topoOrder(nodes) as string[]).map(id => nodes.find(x => x.id === id)!)) depth.set(n.id, Math.max(0, ...n.links.runtime.map(r => (depth.get(r) ?? 0) + 1)));
    const out: Node[][] = [];
    for (const n of nodes) (out[depth.get(n.id) ?? 0] ??= []).push(n);
    return out;
  }, [nodes]);
  const [selected, setSelected] = useState<string>("N00");
  const node = nodes.find(n => n.id === selected) ?? nodes[0];
  const users = dependants(graph, node.id) as string[];
  return (
    <section className="g3wb-pane" aria-label="GUI3 package DAG">
      <p className="g3wb-lede">{nodes.length} nodes · schema <code>{graph.schema}</code> · Code-OSS {graph.upstreamBaseline} · validated by <code>validate-graph.mjs --strict</code></p>
      <div className="g3wb-layers">
        {layers.map((layer, depth) => (
          <div key={depth} role="toolbar" aria-label={`Layer ${depth}`} className="g3wb-layer">
            <span className="g3wb-muted">L{depth}</span>
            {layer.map(n => <Button key={n.id} className="g3wb-chip" aria-pressed={n.id === node.id} data-node={n.id} onCommand={() => setSelected(n.id)}>{n.id} · {n.package}</Button>)}
          </div>
        ))}
      </div>
      <dl className="g3wb-facts">
        <dt>Node</dt><dd>{node.id} <Badge>{node.group}</Badge></dd>
        <dt>Package</dt><dd><code>{node.package}</code> in <code>{node.directory}</code></dd>
        <dt>Runtime</dt><dd>{node.links.runtime.join(", ") || "none"}</dd>
        <dt>Peer / dev</dt><dd>{[...node.links.peer, ...node.links.dev].join(", ") || "none"}</dd>
        <dt>Used by</dt><dd>{users.join(", ") || "no dependants"}</dd>
        <dt>Gates</dt><dd>{node.gates.join(", ")}</dd>
      </dl>
    </section>
  );
}
