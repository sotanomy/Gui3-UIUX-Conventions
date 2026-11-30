import type { ContainerNode, UIState } from "../../catalog/types";

export function outgoingPaths(node: ContainerNode, state: UIState) {
  return (
    node.details?.transitions.filter((path) => path.from === state.id) ?? []
  );
}

export function implementationEvidence(node: ContainerNode, state: UIState) {
  const cited = new Set(
    outgoingPaths(node, state).flatMap((path) => path.sourceIds),
  );
  return (node.details?.sourceAnchors ?? []).filter((anchor) =>
    cited.has(anchor.id),
  );
}
