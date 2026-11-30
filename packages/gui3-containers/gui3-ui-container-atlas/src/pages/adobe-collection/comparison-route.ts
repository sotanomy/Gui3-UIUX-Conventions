import { workspaceStudies } from "../workspace-collection/studies";
import { resolveExample, studies, type Example, type Pair } from "./collection-model";

export const collectionHome = "#collection=adobe";

function resolvedExample(example: Example): Example | undefined {
  const selection = resolveExample(example);
  return selection && { nodeId: selection.node.id, stateId: selection.state.id };
}

export function readComparison(hash: string): Pair | undefined {
  const params = new URLSearchParams(hash.slice(1));
  const collection = params.get("collection");
  if (collection !== "adobe" && collection !== "workspaces") return undefined;
  const presets = collection === "workspaces" ? workspaceStudies : studies;
  const study = presets.find((item) => item.id === params.get("study"));
  if (study) return [study.left, study.right];
  const side = (name: string) => resolvedExample({
    nodeId: params.get(name) ?? "",
    stateId: params.get(name + "State") ?? undefined,
  });
  const left = side("left");
  const right = side("right");
  return left && right ? [left, right] : undefined;
}

export function comparisonHash(pair: Pair, collection: "adobe" | "workspaces" = "adobe") {
  const home = "#collection=" + collection;
  const presets = collection === "workspaces" ? workspaceStudies : studies;
  const left = resolvedExample(pair[0]);
  const right = resolvedExample(pair[1]);
  if (!left || !right) return home;
  const matchingStudy = presets.find((s) =>
    s.left.nodeId === left.nodeId && s.left.stateId === left.stateId &&
    s.right.nodeId === right.nodeId && s.right.stateId === right.stateId
  );
  if (matchingStudy) return home + "&study=" + matchingStudy.id;
  return "#" + new URLSearchParams({
    collection,
    left: left.nodeId, leftState: left.stateId!,
    right: right.nodeId, rightState: right.stateId!,
  });
}
