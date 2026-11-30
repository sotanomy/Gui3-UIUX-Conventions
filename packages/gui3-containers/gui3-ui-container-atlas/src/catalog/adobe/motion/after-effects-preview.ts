import type { ContainerNode } from "../../types";

export const afterEffectsPreview: ContainerNode = {
  "id": "after-effects.preview",
  "app": "after-effects",
  "title": "Preview shortcut settings",
  "group": "Playback",
  "pattern": "panel",
  "description": "Use different playback behaviors for different shortcuts. The visible shortcut also configures the panel’s Play control.",
  "purpose": "The displayed shortcut determines which profile is being edited and which settings the panel’s Play/Stop uses.",
  "states": [
    {
      "id": "spacebar",
      "label": "Spacebar profile",
      "description": "Show current-time start and the extended work-area range.",
      "trigger": "Choose Spacebar from the shortcut selector.",
      "acceptance": "The shortcut selection and current-time range settings agree."
    },
    {
      "id": "numpad",
      "label": "Numpad 0 profile",
      "description": "Show work-area range and start-of-range playback.",
      "trigger": "Choose Numpad 0.",
      "acceptance": "The shortcut selection and work-area start agree."
    },
    {
      "id": "cache",
      "label": "Cache first",
      "description": "Show the enabled option within this shortcut’s settings.",
      "trigger": "Enable Cache Before Playback for the current shortcut.",
      "acceptance": "The active shortcut visibly has caching enabled."
    },
    {
      "id": "playing",
      "label": "Preview active",
      "description": "The transport becomes Stop and follows the displayed profile.",
      "trigger": "Select Play.",
      "acceptance": "The displayed shortcut remains identified during playback."
    }
  ],
  "elements": [
    {
      "id": "shortcut-selector",
      "name": "Shortcut selector",
      "role": "combobox",
      "description": "Identify which independently configurable shortcut owns the visible options.",
      "placement": "Below transport.",
      "geometry": "Atlas fixture: Labeled selector.",
      "interaction": "Identify which independently configurable shortcut owns the visible options.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Expose the currently displayed shortcut profile.",
      "accessibility": "Expose Shortcut selector with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "play-or-stop",
      "name": "Play or stop",
      "role": "button",
      "description": "Use the configuration of the shortcut currently displayed.",
      "placement": "At top of panel.",
      "geometry": "Atlas fixture: Compact transport icon.",
      "interaction": "Use the configuration of the shortcut currently displayed.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Adobe documents Spacebar and Numpad 0 as independently configurable preview shortcuts.",
      "accessibility": "Expose Play or stop with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "cache-before-playback",
      "name": "Cache Before Playback",
      "role": "checkbox",
      "description": "Gate transport start on frame caching for that shortcut.",
      "placement": "Under Include controls.",
      "geometry": "Atlas fixture: Checkbox and label.",
      "interaction": "Gate transport start on frame caching for that shortcut.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Identify whether the displayed profile waits for caching.",
      "accessibility": "Expose Cache Before Playback with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "range",
      "name": "Range",
      "role": "combobox",
      "description": "Set the frames that belong to a preview.",
      "placement": "In playback options.",
      "geometry": "Atlas fixture: Labeled selector.",
      "interaction": "Set the frames that belong to a preview.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Read the preview range with its owning shortcut.",
      "accessibility": "Expose Range with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "play-from",
      "name": "Play From",
      "role": "combobox",
      "description": "Set the starting position within the chosen range.",
      "placement": "Adjacent to Range.",
      "geometry": "Atlas fixture: Labeled selector.",
      "interaction": "Set the starting position within the chosen range.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Expose whether playback starts at the current time or the range boundary.",
      "accessibility": "Expose Play From with a descriptive name. Preserve the text equivalent when its visual state changes."
    }
  ],
  "sources": [
    {
      "title": "Preview without rendering in After Effects",
      "url": "https://helpx.adobe.com/after-effects/desktop/view-and-preview/preview-video-and-audio/previewing.html",
      "note": "Configure Preview behaviors and Default preview settings"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Group transport, shortcut and preview options in a dockable panel.",
    "sizing": "Atlas fixture: the owner allocates the preview. Values and tracks are illustrative.",
    "overflow": "Keep the active editing surface visible. Allow the contextual panel to scroll independently on narrow displays.",
    "keyboard": "Adobe documents keyboard playback using profiles such as Spacebar and Numpad 0. The Play/Stop control uses the displayed profile. In the atlas, use Tab and Enter to inspect its settings.",
    "accessibility": "Atlas design guidance: expose the active selection, mode and control values in text. Keep visible keyboard focus distinct from selection.",
    "implementation": "The displayed shortcut determines which profile is being edited and which settings the panel’s Play/Stop uses. Spacebar defaults to the current time with the work area extended to include it. Numpad 0 starts at the work-area boundary. Enabling cache-before-playback defers playback while frames are cached. Including audio, video and layer overlays can be configured per shortcut. The HTML and SVG reconstruct documented behavior. Geometry and keyboard inspection targets belong to the atlas."
  },
  "tokens": [
    "motion.surface",
    "motion.ink",
    "motion.active"
  ],
  "related": [
    "after-effects.properties"
  ]
};
