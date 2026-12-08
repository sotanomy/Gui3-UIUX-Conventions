// N02 metadata subpath (`@gui3/icons/meta`, alias `@gui3/icons-meta`): glyph catalog, containers and the ID table.
export { glyphs, containers, glyphBySlug } from "./catalog/index.js";
export type { GlyphSpec, IconContainer } from "./catalog/types.js";
export { ICON_ID, ICON_COUNT, COMMERCIAL_ICON_COUNT, ICON_CODEPOINTS, ICON_SLUGS } from "./catalog/icon-ids.js";
export type { IconId } from "./catalog/icon-ids.js";

export const ATLAS_VERSION = "6.5.2" as const;
export const MARVELL_RANGE = Object.freeze({ first: 0xf600, last: 0xf647, count: 72 });
