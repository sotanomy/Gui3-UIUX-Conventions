declare module "case-source:*" { const source: string; export default source; }
declare module "atlas:authored-states" {
  import type { AtlasCase } from "@gui3/atlas-framework";
  const states: Record<string, NonNullable<AtlasCase["states"]>>;
  export default states;
}
