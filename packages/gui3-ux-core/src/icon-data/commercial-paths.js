// GUI3-LAW-003: the commercial-tier vector paths come from the single icon authority, @gui3/icons 6.5.2
// (`@gui3/icons/svg` + `@gui3/icons/meta`). ux-core no longer carries its own 580 KB copy of the artwork.
import { svgPaths } from '@gui3/icons/svg';
import { glyphs } from '@gui3/icons/meta';

export const commercialPaths = Object.fromEntries(
  glyphs.filter(glyph => glyph.tier === 'commercial-oss').map(glyph => [glyph.n, svgPaths[glyph.n]]));
