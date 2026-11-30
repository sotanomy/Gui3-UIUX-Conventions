import type { ContainerNode } from "../../types";

export const premiereOverlaySettings: ContainerNode = {
  "id": "premiere.overlay-settings",
  "app": "premiere",
  "title": "Monitor overlay settings",
  "group": "Monitors",
  "pattern": "dialog",
  "description": "Choose the metadata that appears over footage using a dialog laid out like the monitor it controls.",
  "purpose": "The monitor settings menu opens Overlay Settings, then Settings. The arrangement of fields corresponds to four relative positions in the monitor.",
  "states": [
    {
      "id": "positions",
      "label": "Position mapping",
      "description": "Show left, right, upper-middle and lower-middle placement areas.",
      "trigger": "Choose Settings.",
      "acceptance": "Each labeled location corresponds to a place on the video frame."
    },
    {
      "id": "menu",
      "label": "Settings menu",
      "description": "Show the Settings entry and available presets.",
      "trigger": "Open the monitor’s settings and Overlay Settings submenu.",
      "acceptance": "Overlay Settings exposes the Settings command."
    },
    {
      "id": "playback",
      "label": "Playback overlay",
      "description": "Keep selected metadata visible on the moving image.",
      "trigger": "Turn on display during playback.",
      "acceptance": "Metadata is readable while the preview is playing."
    },
    {
      "id": "edit-point",
      "label": "At edit point",
      "description": "Display a yellow angular indication at the edge of the image.",
      "trigger": "Enable edit-point indicators and park at an edit.",
      "acceptance": "The edit mark is visible at a lower edge."
    }
  ],
  "elements": [
    {
      "id": "monitor-settings",
      "name": "Monitor settings",
      "role": "button",
      "description": "Anchor access to overlay controls to the affected monitor.",
      "placement": "In monitor toolbar.",
      "geometry": "Atlas fixture: Compact settings icon.",
      "interaction": "Anchor access to overlay controls to the affected monitor.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Name the controls menu after its monitor.",
      "accessibility": "Expose Monitor settings with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "overlay-slots",
      "name": "Overlay slots",
      "role": "group",
      "description": "Arrange field choices to match their destination on the image.",
      "placement": "In the settings diagram.",
      "geometry": "Atlas fixture: Four relative positions.",
      "interaction": "Arrange field choices to match their destination on the image.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Read the available overlay positions in spatial order.",
      "accessibility": "Expose Overlay slots with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "metadata-field",
      "name": "Metadata field",
      "role": "combobox",
      "description": "Choose which data should occupy a given location.",
      "placement": "Within a placement area.",
      "geometry": "Atlas fixture: Content-fit field.",
      "interaction": "Choose which data should occupy a given location.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Associate metadata name and destination on focus.",
      "accessibility": "Expose Metadata field with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "playback-visibility",
      "name": "Playback visibility",
      "role": "checkbox",
      "description": "Control overlay visibility during transport.",
      "placement": "Below positioning controls.",
      "geometry": "Atlas fixture: Check and label.",
      "interaction": "Control overlay visibility during transport.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Expose whether playback overlays are enabled.",
      "accessibility": "Expose Playback visibility with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "edit-indicator",
      "name": "Edit indicator",
      "role": "img",
      "description": "Use an angular boundary cue at the edit point.",
      "placement": "Near edit point on frame.",
      "geometry": "Atlas fixture: Lower-edge mark.",
      "interaction": "Use an angular boundary cue at the edit point.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Identify the edit boundary as a readable cue.",
      "accessibility": "Expose Edit indicator with a descriptive name. Preserve the text equivalent when its visual state changes."
    }
  ],
  "sources": [
    {
      "title": "Set overlay settings",
      "url": "https://helpx.adobe.com/premiere/desktop/get-started/source-and-program-monitor-adjustments/set-overlay-settings.html",
      "note": "Overlay Settings dialog box"
    },
    {
      "title": "Display metadata as overlays",
      "url": "https://helpx.adobe.com/premiere/desktop/organize-media/edit-metadata/display-metadata-as-overlays.html",
      "note": "Available metadata fields and indicators"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Open the settings surface from the current monitor’s settings menu.",
    "sizing": "Atlas fixture: the owner allocates the preview. Values and tracks are illustrative.",
    "overflow": "Keep the active editing surface visible. Allow the contextual panel to scroll independently on narrow displays.",
    "keyboard": "Atlas keyboard model: inspect the monitor settings trigger, then the placement diagram and its fields in the open-dialog state. Enter pins the focused control.",
    "accessibility": "Atlas design guidance: expose the active selection, mode and control values in text. Keep visible keyboard focus distinct from selection.",
    "implementation": "The monitor settings menu opens Overlay Settings, then Settings. The arrangement of fields corresponds to four relative positions in the monitor. Composite Video supports metadata overlays. A setting controls whether overlays remain visible during playback. Edit-point and end-of-sequence indicators use different shapes and positions on the image. The HTML and SVG reconstruct documented behavior. Geometry and keyboard inspection targets belong to the atlas."
  },
  "tokens": [
    "motion.surface",
    "motion.ink",
    "motion.active"
  ],
  "related": [
    "premiere.comparison-view"
  ]
};
