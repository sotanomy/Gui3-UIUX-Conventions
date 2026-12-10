import tree from "./decision-tree.json" with {type:"json"};
import matrix from "./package-matrix.json" with {type:"json"};

export const decisionTree = tree;
export const packageMatrix = matrix;
export type PackageNode = typeof matrix.nodes[number];
export type DecisionResult = typeof tree.results[number];
export const decisionHash = (id:string) => id === tree.root ? "#decisions" : "#decision="+encodeURIComponent(id);
export const packageHash = (id:string) => "#package="+encodeURIComponent(id);
export const packageNode = (id:string) => matrix.nodes.find(node=>node.id === id);
export const questionById = (id:string) => tree.questions.find(node=>node.id === id);
export const resultById = (id:string) => tree.results.find(node=>node.id === id);

const parents = new Map(tree.questions.flatMap(node=>node.options.map(option=>[option.to,node.id] as const)));
export function ancestorIds(id:string) {
  const ancestors:string[] = [];
  let parent = parents.get(id);
  while (parent) {
    ancestors.unshift(parent);
    parent = parents.get(parent);
  }
  return ancestors;
}
export function decisionOrigin(hash:string) {
  const from = history.state?.gui3Decision;
  const result = typeof from === "string" ? resultById(from) : undefined;
  if (!result) return undefined;
  return (result.scenarioId && hash === "#case="+result.scenarioId) ||
    result.packages.some(id => hash === packageHash(id)) ? result.id : undefined;
}
