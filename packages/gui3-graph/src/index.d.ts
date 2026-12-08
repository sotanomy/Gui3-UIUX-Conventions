export type LinkKind = 'runtime' | 'peer' | 'dev';
export interface NodeManifest {
  $schema?: string; id: string; repo: string; package: string; group: string; gates: string[];
  deliveryIndependent: boolean; links: Record<LinkKind, string[]>; registry: string | null;
}
export interface GraphNode extends NodeManifest { directory: string; title?: string; version?: string }
export interface Graph { schema: 'gui3/graph/v1'; version: string; upstreamBaseline: string; nodes: GraphNode[] }
export declare const NODE_ID: RegExp;
export declare const LINK_KINDS: readonly LinkKind[];
export declare const GROUPS: readonly string[];
export declare function validateNode(node: unknown, where?: string): string[];
export declare function topoOrder(nodes: readonly NodeManifest[]): string[];
export declare function validateGraph(graph: unknown, manifests?: Map<string, NodeManifest | null>, options?: { strict?: boolean }): string[];
export declare function dependants(graph: Graph, id: string): string[];
