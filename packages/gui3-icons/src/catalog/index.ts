import containersData from "./containers.json" with { type: "json" };
import glyphsData from "./glyphs.json" with { type: "json" };
import type { GlyphSpec, IconContainer } from "./types.js";

export const containers = containersData as IconContainer[];
export const glyphs = glyphsData as GlyphSpec[];
export const glyphBySlug = new Map<string, GlyphSpec>();
glyphs.forEach((g) => {
  glyphBySlug.set(g.n, g);
  g.a.forEach((alias) => glyphBySlug.set(alias, g));
});
