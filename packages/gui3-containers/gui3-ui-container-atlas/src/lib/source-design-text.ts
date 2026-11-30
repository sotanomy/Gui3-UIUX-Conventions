import type { ContainerNode, ElementSpec } from "../catalog/types";
export function sourceDesignText(
  node: ContainerNode,
  element: ElementSpec,
): string {
  const d = node.details;
  if (!d) return "";
  const anchors = element.sourceIds?.length
    ? d.sourceAnchors.filter((a) => element.sourceIds!.includes(a.id))
    : d.sourceAnchors;
  return `\n### Source-traced interaction contract\n- Source status: ${d.sourceStatus}\n- Owner: ${d.owner}\n- Activation: ${d.activation}\n- Anchor: ${d.anchor}\n- Placement: ${d.positioning}\n- Collision: ${d.collision}\n- Pointer travel: ${d.pointerTravel}\n- Dismissal: ${d.dismissal}\n- Focus: ${d.focus}\n- Focus restoration: ${d.restoration}\n- Layering: ${d.layering}\n- Scroll: ${d.scroll}\n- Timing: ${d.timing}\n\n### Implementation path\n${d.callChain.join(" → ")}\n\n### Traced state transitions\n${d.transitions.map((t) => `- ${t.from} — ${t.event} → ${t.to}: ${t.effect} [${t.evidence}; ${t.sourceIds.join(", ") || "authored fixture"}]`).join("\n")}\n\n### Source facts\n${d.facts.map((f) => `- [${f.evidence}] ${f.claim} (${f.sourceIds.join(", ") || "no implementation claim"})`).join("\n")}\n\n### Exact source references for this element\n${anchors.map((a) => `- ${a.repository} @ ${a.revision}\n  ${a.path} :: ${a.symbol} L${a.startLine}–L${a.endLine}\n  ${a.url}`).join("\n")}\n\n### Boundaries\n${d.limitations.map((l) => `- ${l}`).join("\n")}\n`;
}
