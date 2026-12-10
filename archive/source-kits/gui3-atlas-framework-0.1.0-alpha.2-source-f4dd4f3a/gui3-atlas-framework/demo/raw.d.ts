declare module "case-source:*" { const source: string; export default source; }
declare module "atlas:authored-states" {
  import type { AtlasCase } from "@gui3/atlas-framework";
  const states: Record<string, NonNullable<AtlasCase["states"]>>;
  export default states;
}
declare module "atlas:casebook" {
  import type { CaseRegistryDocument } from "@gui3/atlas-framework";
  const registry: CaseRegistryDocument;
  export default registry;
}
declare const ATLAS_CASEBOOK_DIRECTORY: string;
