import type { ContainerNode, Source } from "../types";

// Match immutable implementation files with line ranges. Documentation links may also be commit-pinned.
export function isImplementationSource(source: Source) {
  return /\/blob\/[\da-f]{40}\/[^#?]+\.(?:tsx?|jsx?|rs|clj[cs]?|css|scss|vue|svelte|cpp|dart|go)#L\d+(?:-L?\d+)?$/i.test(source.url);
}
export function hasImplementationSource(node: ContainerNode) {
  return node.details?.sourceStatus === "source-traced" || node.sources.some(isImplementationSource);
}
