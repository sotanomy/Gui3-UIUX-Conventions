import type { ContainerNode } from "../../types";

export const premiereMarkers: ContainerNode = {
  "id": "premiere.markers",
  "app": "premiere",
  "title": "Markers panel",
  "group": "Timeline & markers",
  "pattern": "table",
  "description": "Inspect and filter markers from a source clip or one or more timeline items. Open a specific marker for editing.",
  "purpose": "No checked colors displays every color. Checking colors restricts visible markers in the list, timeline and monitors.",
  "states": [
    {
      "id": "all",
      "label": "All colors",
      "description": "Keep all available marker colors visible.",
      "trigger": "Clear all color filter checks.",
      "acceptance": "Unchecked chips coexist with markers of several colors."
    },
    {
      "id": "filtered",
      "label": "Color filtered",
      "description": "Only markers of the selected color remain.",
      "trigger": "Check a marker color.",
      "acceptance": "Only entries of checked colors remain."
    },
    {
      "id": "source",
      "label": "Source clip",
      "description": "List that clip’s markers with source timecode.",
      "trigger": "Load a marked clip into the Source Monitor.",
      "acceptance": "Marker positions use the source clip timebase."
    },
    {
      "id": "dialog",
      "label": "Marker detail",
      "description": "Open its properties, including marker type and comment.",
      "trigger": "Double-click a marker in the timeline.",
      "acceptance": "The edit surface names the same marker as the invoking location."
    }
  ],
  "elements": [
    {
      "id": "color-filters",
      "name": "Color filters",
      "role": "group",
      "description": "Render independent checks with names as well as colors.",
      "placement": "Above list.",
      "geometry": "Atlas fixture: Color chip group.",
      "interaction": "Render independent checks with names as well as colors.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Describe the visible color subset when focusing the filters.",
      "accessibility": "Expose Color filters with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "marker-entry",
      "name": "Marker entry",
      "role": "listitem",
      "description": "Pair the marker identity with a time and comment.",
      "placement": "Below color filters.",
      "geometry": "Atlas fixture: Full-width list row.",
      "interaction": "Pair the marker identity with a time and comment.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Identify the marker name and associated row.",
      "accessibility": "Expose Marker entry with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "timecode",
      "name": "Timecode",
      "role": "text",
      "description": "Use sequence or source timecode according to selection context.",
      "placement": "In the marker row.",
      "geometry": "Atlas fixture: Monospaced time field.",
      "interaction": "Use sequence or source timecode according to selection context.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Read the timecode with its source or sequence context.",
      "accessibility": "Expose Timecode with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "marker-properties",
      "name": "Marker properties",
      "role": "dialog",
      "description": "Associate the detail window with the chosen time marker.",
      "placement": "Over current marker context.",
      "geometry": "Atlas fixture: Bounded detail surface.",
      "interaction": "Associate the detail window with the chosen time marker.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Identify the marker whose properties are being inspected.",
      "accessibility": "Expose Marker properties with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "marker-type",
      "name": "Marker type",
      "role": "combobox",
      "description": "Expose the marker category inside its detail window.",
      "placement": "Within marker detail.",
      "geometry": "Atlas fixture: Labeled choice field.",
      "interaction": "Expose the marker category inside its detail window.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Include the current marker category in the focused field.",
      "accessibility": "Expose Marker type with a descriptive name. Preserve the text equivalent when its visual state changes."
    }
  ],
  "sources": [
    {
      "title": "Overview of markers",
      "url": "https://helpx.adobe.com/premiere/desktop/organize-media/apply-labeling/overview-of-markers.html",
      "note": "Understand markers display in the Markers panel"
    },
    {
      "title": "Show or hide markers by color",
      "url": "https://helpx.adobe.com/premiere/desktop/organize-media/apply-labeling/show-or-hide-markers-by-color.html",
      "note": "Color filter behavior"
    },
    {
      "title": "View and edit marker properties",
      "url": "https://helpx.adobe.com/premiere/desktop/organize-media/apply-labeling/view-marker-comments.html",
      "note": "Open the Marker dialog box"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Dock the marker list beside the timeline. Give its detail dialog a single marker as its owner.",
    "sizing": "Atlas fixture: the owner allocates the preview. Values and tracks are illustrative.",
    "overflow": "Keep the active editing surface visible. Allow the contextual panel to scroll independently on narrow displays.",
    "keyboard": "Atlas keyboard model: Tab reaches the color-filter group, marker rows and their timecodes. In the dialog specimen, Tab reaches the marker detail and its type. Enter pins inspection.",
    "accessibility": "Atlas design guidance: expose the active selection, mode and control values in text. Keep visible keyboard focus distinct from selection.",
    "implementation": "No checked colors displays every color. Checking colors restricts visible markers in the list, timeline and monitors. Markers from multiple selected timeline items appear together using sequence timecode. Loading a source clip uses source timecode. Double-click a timeline marker to open its detail dialog. The HTML and SVG reconstruct documented behavior. Geometry and keyboard inspection targets belong to the atlas."
  },
  "tokens": [
    "motion.surface",
    "motion.ink",
    "motion.active"
  ],
  "related": [
    "premiere.properties"
  ]
};
