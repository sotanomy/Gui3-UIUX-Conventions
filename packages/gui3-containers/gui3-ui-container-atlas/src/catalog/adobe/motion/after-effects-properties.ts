import type { ContainerNode } from "../../types";

export const afterEffectsProperties: ContainerNode = {
  "id": "after-effects.properties",
  "app": "after-effects",
  "title": "Properties panel and Quick Set Anchor",
  "group": "Selection & properties",
  "pattern": "panel",
  "description": "Inspect a selected layer’s transform and type-specific controls without expanding the timeline tree.",
  "purpose": "Selecting a layer in the viewer or timeline changes the inspector; Layer Transform stays at the top.",
  "states": [
    {
      "id": "text",
      "label": "Text selected",
      "description": "Display text, paragraph and text animation below Layer Transform.",
      "trigger": "Select a text layer.",
      "acceptance": "Text and paragraph controls refer to the selected text layer."
    },
    {
      "id": "shape",
      "label": "Shape selected",
      "description": "Replace the text sections with shape properties and shape transform.",
      "trigger": "Select a shape layer.",
      "acceptance": "Shape controls replace text-specific rows."
    },
    {
      "id": "menu",
      "label": "Property menu",
      "description": "Offer Reveal in Timeline for that same property.",
      "trigger": "Right-click a property.",
      "acceptance": "Reveal in Timeline points to the invoking property."
    },
    {
      "id": "anchor",
      "label": "Quick Set Anchor",
      "description": "Display anchor positions. Choosing a position applies it to selected layers and closes the chooser.",
      "trigger": "Select the icon beside Anchor Point.",
      "acceptance": "The placement chooser is associated with Anchor Point."
    }
  ],
  "elements": [
    {
      "id": "layer-transform",
      "name": "Layer Transform",
      "role": "group",
      "description": "Keep common properties above type-specific details.",
      "placement": "Top of inspector.",
      "geometry": "Atlas fixture: Group heading with rows.",
      "interaction": "Keep common properties above type-specific details.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Start inspection at the common layer controls.",
      "accessibility": "Expose Layer Transform with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "text-and-paragraph",
      "name": "Text and Paragraph",
      "role": "group",
      "description": "Expose typography when a text layer owns the inspector.",
      "placement": "Below transform on text layers.",
      "geometry": "Atlas fixture: Typography group.",
      "interaction": "Expose typography when a text layer owns the inspector.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Identify the selected text layer when focusing its type controls.",
      "accessibility": "Expose Text and Paragraph with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "shape-properties",
      "name": "Shape Properties",
      "role": "group",
      "description": "Expose shape-specific values when a shape is selected.",
      "placement": "Below transform on shape layers.",
      "geometry": "Atlas fixture: Dimension and style rows.",
      "interaction": "Expose shape-specific values when a shape is selected.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Identify the current shape layer when focusing its geometric controls.",
      "accessibility": "Expose Shape Properties with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "reveal-in-timeline",
      "name": "Reveal in Timeline",
      "role": "menuitem",
      "description": "Connect a property to its original row in the timeline hierarchy.",
      "placement": "At invoking property.",
      "geometry": "Atlas fixture: Popup command row.",
      "interaction": "Connect a property to its original row in the timeline hierarchy.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Name the property that would be revealed in the Timeline.",
      "accessibility": "Expose Reveal in Timeline with a descriptive name. Preserve the text equivalent when its visual state changes."
    },
    {
      "id": "quick-set-anchor",
      "name": "Quick Set Anchor",
      "role": "button",
      "description": "Use an adjacent icon to open spatial placement choices.",
      "placement": "Beside Anchor Point.",
      "geometry": "Atlas fixture: Anchor glyph.",
      "interaction": "Use an adjacent icon to open spatial placement choices.",
      "keyboard": "Atlas: Tab focuses this part. Enter pins its design text. Identify the anchor chooser and the selected layer context.",
      "accessibility": "Expose Quick Set Anchor with a descriptive name. Preserve the text equivalent when its visual state changes."
    }
  ],
  "sources": [
    {
      "title": "Animate quickly using the After Effects Properties panel",
      "url": "https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/animate-using-the-properties-panel/properties-panel.html",
      "note": "How to use the Properties panel and Quick Set Anchor"
    }
  ],
  "evidence": "documented",
  "contract": {
    "placement": "Dock the inspector beside the composition and display the current layer’s controls.",
    "sizing": "Atlas fixture: the owner allocates the preview. Values and tracks are illustrative.",
    "overflow": "Keep the active editing surface visible. Allow the contextual panel to scroll independently on narrow displays.",
    "keyboard": "Atlas keyboard model: Tab reaches the current layer sections and Anchor Point trigger. Enter pins the illustrated part without changing the document.",
    "accessibility": "Atlas design guidance: expose the active selection, mode and control values in text. Keep visible keyboard focus distinct from selection.",
    "implementation": "Selecting a layer in the viewer or timeline changes the inspector; Layer Transform stays at the top. Text adds text and paragraph controls. Shapes expose shape properties and a separate shape transform. A property’s context menu offers Reveal in Timeline. Quick Set Anchor opens from the anchor icon; choosing a point updates all selected layers and closes the dialog. The HTML and SVG reconstruct documented behavior. Geometry and keyboard inspection targets belong to the atlas."
  },
  "tokens": [
    "motion.surface",
    "motion.ink",
    "motion.active"
  ],
  "related": [
    "after-effects.composition-mini-flowchart"
  ]
};
