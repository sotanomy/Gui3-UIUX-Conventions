// @gui3/icons 6.5.2 · N02 single icon authority (GUI3-LAW-003): 1,300 16x16 Codicon-harmonized glyphs
// (1,228 commercial OSS + 72 authorized Marvell U+F600–U+F647), the custom-icons font kit, React components,
// the branded u32 ICON_ID table (ICON_ID.ADD === 0) and SVG paths.
export { Gui3Icon } from "./components/Gui3Icon.js";
export type { Gui3IconProps, Gui3IconCommand, Gui3IconSlot, Gui3IconSizePx, Gui3IconTone } from "./components/Gui3Icon.js";
export { Icon } from "./components/Icon.js";
export type { IconProps, CustomIconName } from "./components/Icon.js";
export * from "./meta.js";
export { svgPaths, svgMarkup, SVG_VIEWBOX } from "./svg.js";

import { ICON_SLUGS, ICON_CODEPOINTS, type IconId } from "./catalog/icon-ids.js";

/** Slug -> branded numeric ID. Returns null (never 0) for an unknown slug, because 0 is ADD. */
export function iconIdOf(slug: string): IconId | null {
  const at = ICON_SLUGS.indexOf(slug);
  return at < 0 ? null : (at as IconId);
}

/** Numeric ID -> font codepoint; ID 0 is valid. */
export function codepointOf(id: IconId): number | null {
  return Number.isInteger(id) && id >= 0 && id < ICON_CODEPOINTS.length ? ICON_CODEPOINTS[id] : null;
}
