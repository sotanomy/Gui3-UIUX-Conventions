import type { ContainerNode, ElementSpec, Source, UIState } from "../../types";

export function state(id: string, label: string, trigger: string, description: string, acceptance: string): UIState {
  return { id, label, trigger, description, acceptance };
}

export function part(id: string, name: string, role: string, description: string, placement: string, geometry: string, interaction: string): ElementSpec {
  return {
    id, name, role, description, placement, geometry, interaction,
    keyboard: "In the atlas, Tab focuses this part and Enter pins its design contract.",
    accessibility: `Expose “${name}” as the part name and describe its current selection or value in text.`,
  };
}

export const autoLayoutGuide: Source = {
  title: "Motiff / 妙多 editor guide · Auto layout",
  url: "https://miaoduo.com/help/docs/articles/97840073520897",
  note: "Chinese-language editor guide. It describes axis-specific sizing, canvas handles and per-edge controls. The atlas uses translated labels."
};
export const historical: Source = {
  title: "Motiff · international product status",
  url: "https://motiff.com/help/others/385912547434501",
  note: "The indexed international refund notice scheduled UI editor retirement for 22 August 2025 (UTC−7). The historical specimens use the Chinese 妙多 design-editor manuals. Their translated labels and sample files are atlas reconstructions; the deployed build is unknown."
};
export const flexibleGuide: Source = {
  title: "Penpot Guide · Flexible layouts",
  url: "https://help.penpot.app/user-guide/designing/flexible-layouts/",
  note: "Documents parent board layout, child positioning, track editing and cell placement."
};

export function penpotSource(path: string, symbol: string, start: number, end: number, note: string): Source {
  return {
    title: `Penpot source · ${symbol} · L${start}–${end}`,
    url: `https://github.com/penpot/penpot/blob/d94518ec4167685b7c3c3fa775ffaaa3e6c54f4f/frontend/src/app/main/ui/${path}#L${start}-L${end}`,
    note
  };
}

type Page = Pick<ContainerNode, "id" | "title" | "pattern" | "description" | "purpose" | "states" | "elements" | "sources"> &
  { placement: string; sizing: string; keyboard: string; implementation: string };

export function record(page: Page): ContainerNode {
  const { placement, sizing, keyboard, implementation, ...content } = page;
  const app = page.id.split(".")[0];
  return {
    ...content, app, group: app === "motiff" ? "Historical editor" : "Layout & inspection",
    evidence: "documented", tokens: ["selection-ring", "inspector-surface", "measurement-accent"],
    contract: { placement, sizing, keyboard, implementation,
      overflow: "Keep the specimen canvas within the parent viewport. At narrow widths retain the inspector and the selected example.",
      accessibility: "Communicate ownership and the selected mode in labels. Provide a keyboard route to every named specimen target."
    }
  };
}
