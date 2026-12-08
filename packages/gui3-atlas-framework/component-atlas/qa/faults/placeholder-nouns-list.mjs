// Reinstates the v0.7.0 placeholder NOUNS listbox ("Row 0", "Series 0", "Item 0") in the Live preview.
export const rule = "SPEC-PLACEHOLDER-001";
export const edit = facts => { facts.text += "\nRow 0\nRow 1\nRow 2\nSeries 0\nItem 0"; };
