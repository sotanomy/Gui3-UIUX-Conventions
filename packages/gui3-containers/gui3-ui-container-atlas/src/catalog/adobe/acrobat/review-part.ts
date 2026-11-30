import type { ElementSpec, UIState } from "../../types";

export function part(id: string, name: string, role: string, description: string, placement: string, geometry: string, interaction: string, accessibility: string): ElementSpec {
  return { id, name, role, description, placement, geometry, interaction, accessibility,
    keyboard: "In the atlas, Tab to this part and use Enter to pin its design text." };
}
export function state(id: string, label: string, trigger: string, description: string, acceptance: string, next?: string): UIState {
  return { id, label, trigger, description, acceptance, next };
}
