import type { ContainerNode, ElementSpec, Source, UIState } from "../../types";

export function state(id: string, label: string, trigger: string, description: string, acceptance: string): UIState {
  return { id, label, trigger, description, acceptance };
}
export function part(id: string, name: string, role: string, placement: string, geometry: string, interaction: string, stateIds?: string[]): ElementSpec {
  return { id, name, role, placement, geometry, stateIds, description: interaction, interaction,
    keyboard: "In the atlas, focus this part with Tab and pin it with Enter.",
    accessibility: "Expose the part name and its current value or selection to assistive technology." };
}
export function source(title: string, url: string, note: string): Source { return { title, url, note }; }
type Page = Pick<ContainerNode, "id" | "title" | "group" | "pattern" | "description" | "purpose" | "states" | "elements" | "sources" | "related"> & {
  placement: string; sizing: string; overflow: string; keyboard: string;
};
export function page(def: Page): ContainerNode {
  const { placement, sizing, overflow, keyboard, ...data } = def;
  return { ...data, app: def.id.split(".")[0], evidence: "documented",
    tokens: ["canvas.surface", "selection.outline", "inspector.divider"],
    contract: { placement, sizing, overflow, keyboard, accessibility: "Identify the selected object, mode or breakpoint in text as well as by color.",
      implementation: "The atlas models this documented workflow in authored HTML and SVG. Dimensions, example artwork and values belong to the fixture." }};
}
