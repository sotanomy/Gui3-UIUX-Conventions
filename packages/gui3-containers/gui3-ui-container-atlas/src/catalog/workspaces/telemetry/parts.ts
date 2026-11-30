import type { ElementSpec, Source, UIState } from "../../types";

export function part(id: string, name: string, role: string, placement: string, geometry: string, interaction: string, accessibility: string): ElementSpec {
  return { id, name, role, placement, geometry, interaction, description: interaction,
    keyboard: "Atlas review: Tab to inspect this visible part and Enter to pin its design contract.",
    accessibility };
}
export function state(id: string, label: string, trigger: string, description: string, acceptance: string): UIState {
  return {id, label, trigger, description, acceptance};
}
export function guide(title: string, url: string, note: string): Source {
  return {title, url, note};
}
export function traced(path: string, range: string, title: string, note: string): Source {
  const revision = "0aabbd5c0f15cf560fdf26a554db4ffa82885b0a";
  return {title, url: `https://github.com/rerun-io/rerun/blob/${revision}/${path}#${range}`, note};
}
