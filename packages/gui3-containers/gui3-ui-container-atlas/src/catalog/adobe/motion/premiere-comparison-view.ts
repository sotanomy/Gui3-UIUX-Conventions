import type { ContainerNode } from "../../types";

export const premiereComparisonView: ContainerNode = {
  "id": "premiere.comparison-view",
  "app": "premiere",
  "title": "Program Monitor comparison",
  "group": "Monitors",
  "pattern": "canvas",
  "description": "Compare two shots, or compare a single frame before and after an effect. Pairing mode and display layout are independent controls.",
  "purpose": "Comparison View opens from the Program Monitor toolbar; shots use reference/current and frames use before/after.",
  "states": [
    {
      "id": "shot",
      "label": "Shot comparison",
      "description": "Reference and current appear side by side with independent reference navigation.",
      "trigger": "Enable comparison and choose shot mode.",
      "acceptance": "Two separately labeled shots share the viewer."
    },
    {
      "id": "single",
      "label": "Single view",
      "description": "One program image occupies the monitor.",
      "trigger": "Disable Comparison View.",
      "acceptance": "A single frame fills the viewing area."
    },
    {
      "id": "split",
      "label": "Vertical split",
      "description": "The two shots meet at a movable boundary.",
      "trigger": "Choose vertical split and drag the divider.",
      "acceptance": "The vertical division moves while each shot retains its framing."
    },
    {
      "id": "frame",
      "label": "Before / after",
      "description": "Both sides depict the same frame, one before and one after its effect.",
      "trigger": "Choose frame comparison.",
      "acceptance": "Both panels refer to the same source frame and identify Before and After."
    }
  ],
  "elements": [
    {
      "id": "comparison-view",
      "name": "Comparison View",
      "role": "button",
      "description": "Toggle the monitor’s comparison layout.",
      "placement": "Under monitor image.",
      "geometry": "Atlas fixture: Toolbar icon.",
      "interaction": "Toggle the monitor’s comparison layout.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Announce whether comparison is active.",
      "accessibility": "Expose Comparison View with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "comparison-mode",
      "name": "Comparison mode",
      "role": "button",
      "description": "Switch the underlying pair between two shots and two states of one frame.",
      "placement": "Along monitor command strip.",
      "geometry": "Atlas fixture: Two-state toolbar action.",
      "interaction": "Switch the underlying pair between two shots and two states of one frame.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Identify the Shot or Frame choice.",
      "accessibility": "Expose Comparison mode with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "reference-timecode",
      "name": "Reference timecode",
      "role": "slider",
      "description": "Scrub the reference without advancing the current sequence playhead.",
      "placement": "Beneath reference frame.",
      "geometry": "Atlas fixture: Scrubbable digits.",
      "interaction": "Scrub the reference without advancing the current sequence playhead.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Read the reference position distinctly from current sequence time.",
      "accessibility": "Expose Reference timecode with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "split-boundary",
      "name": "Split boundary",
      "role": "separator",
      "description": "Give the adjustable image boundary a visible handle.",
      "placement": "At intersection of split images.",
      "geometry": "Atlas fixture: Full-height drag handle.",
      "interaction": "Give the adjustable image boundary a visible handle.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Provide a named focus target for the split boundary.",
      "accessibility": "Expose Split boundary with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "swap-sides",
      "name": "Swap Sides",
      "role": "button",
      "description": "Exchange the visual order of the pair.",
      "placement": "Along comparison commands.",
      "geometry": "Atlas fixture: Toolbar icon.",
      "interaction": "Exchange the visual order of the pair.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Name the exchange action independently of the two frame labels.",
      "accessibility": "Expose Swap Sides with a descriptive name. Preserve the text equivalent when its visual state changes."
    }
  ],
  "sources": [
    {
      "title": "Compare edits to clips in the Program Monitor",
      "url": "https://helpx.adobe.com/premiere/desktop/get-started/source-and-program-monitor-adjustments/compare-edits-to-clips-in-the-program-monitor.html",
      "note": "Shot Comparison and Frame Comparison"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Mount within the Program Monitor; keep pair selection independent from comparison layout.",
    "sizing": "Atlas fixture: the owner allocates the preview. Values and tracks are illustrative.",
    "overflow": "Keep the active editing surface visible. Allow the contextual panel to scroll independently on narrow displays.",
    "keyboard": "Atlas keyboard model: Tab inspects comparison mode, reference position and split boundary as available. Enter pins the focused part’s design text.",
    "accessibility": "Atlas design guidance: expose the active selection, mode and control values in text. Keep visible keyboard focus distinct from selection.",
    "implementation": "Comparison View opens from the Program Monitor toolbar; shots use reference/current and frames use before/after. A vertical or horizontal divider can be dragged. Swap Sides changes which image occupies each side. In shot comparison, scrubbing reference timecode changes the retained reference frame independently of the current playhead. The HTML and SVG reconstruct documented behavior. Geometry and keyboard inspection targets belong to the atlas."
  },
  "tokens": [
    "motion.surface",
    "motion.ink",
    "motion.active"
  ],
  "related": [
    "premiere.overlay-settings"
  ]
};
