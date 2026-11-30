import type { ElementSpec } from "../../types";

export function part(id: string, name: string, role: string, description: string, placement: string, geometry: string, interaction: string): ElementSpec {
  return { id, name, role, description, placement, geometry, interaction,
    keyboard: "Tab to the specimen target and press Enter to pin its design contract.",
    accessibility: "Pair the visible selection or value with a text label. The atlas supplies a named inspection target." };
}

export const base = "https://github.com/tldraw/tldraw/blob/61d3d99f9f679e525c2ffbadec115160534d0162/packages/";
