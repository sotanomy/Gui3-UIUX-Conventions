import type { Application } from "../types";

export const adobeApplications: Application[] = [
  {
    id: "photoshop", name: "Adobe Photoshop", shortName: "Photoshop", icon: "file-media", color: "#197ba7",
    description: "Pixel and mask targets, on-canvas actions and staged filter previews.",
    source: "https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/boost-workflows-with-the-contextual-task-bar.html",
  },
  {
    id: "illustrator", name: "Adobe Illustrator", shortName: "Illustrator", icon: "symbol-ruler", color: "#9b4b10",
    description: "Selection-aware vector editing, nested appearance attributes and grouped tools.",
    source: "https://helpx.adobe.com/illustrator/desktop/get-started/learn-the-basics/contextual-task-bar-overview.html",
  },
  {
    id: "premiere", name: "Adobe Premiere Pro", shortName: "Premiere Pro", icon: "play-circle", color: "#6750ac",
    description: "Clip properties, side-by-side monitor comparisons, markers and monitor overlays.",
    source: "https://helpx.adobe.com/premiere/desktop/add-text-images/stylize-text/about-properties-panel.html",
  },
  {
    id: "after-effects", name: "Adobe After Effects", shortName: "After Effects", icon: "graph-line", color: "#6445a1",
    description: "Composition navigation, animated property curves, layer properties and preview controls.",
    source: "https://helpx.adobe.com/after-effects/desktop/work-with-layers/layer-properties/layer-properties.html",
  },
  {
    id: "acrobat", name: "Adobe Acrobat", shortName: "Acrobat", icon: "file-pdf", color: "#ac3c38",
    description: "PDF selection actions, review filters and quick toolbar customization.",
    source: "https://helpx.adobe.com/acrobat/desktop/get-started/preferences-and-settings/customize-toolbar.html",
  },
  {
    id: "spectrum", name: "Adobe React Spectrum", shortName: "React Spectrum", icon: "symbol-interface", color: "#95455e",
    description: "Open-source Adobe web components for selection, menus, overlays and keyboard interaction.",
    source: "https://github.com/adobe/react-spectrum",
  },
];

export const isAdobeApp = (app: string) => adobeApplications.some((item) => item.id === app);
