// N02 SVG subpath (`@gui3/icons/svg`, alias `@gui3/icons-svg`): one 1200-unit path per glyph, read from the
// shipped Iconify atlas so the font, the SVG paths and the ID table share a single source of truth.
import atlas from "./catalog/iconify-atlas.json" with { type: "json" };

interface IconifyAtlas { width: number; height: number; icons: Record<string, { body: string }>; aliases?: Record<string, { parent: string }> }
const data = atlas as unknown as IconifyAtlas;

export const SVG_VIEWBOX = `0 0 ${data.width} ${data.height}` as const;

/** Glyph name -> SVG path `d` (every subpath of the Iconify body joined). Aliases resolve to their parent. */
export const svgPaths: Readonly<Record<string, string>> = Object.freeze(Object.fromEntries([
  ["blank", ""], // U+EC03 `blank` is an intentionally empty glyph
  ...Object.entries(data.icons).map(([name, icon]) => [name, [...icon.body.matchAll(/ d="([^"]+)"/g)].map(m => m[1]).join(" ")]),
  ...Object.entries(data.aliases ?? {}).map(([name, alias]) => [name, [...(data.icons[alias.parent]?.body ?? "").matchAll(/ d="([^"]+)"/g)].map(m => m[1]).join(" ")]),
]));

export function svgMarkup(name: string, size = 16): string | null {
  const d = svgPaths[name];
  if (d === undefined) return null;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SVG_VIEWBOX}" width="${size}" height="${size}" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
}
