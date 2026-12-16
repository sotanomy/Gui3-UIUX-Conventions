// Desktop inside-page kit: dense toolbar / data plane / inspector / readout primitives that size
// themselves from N03 geometry tokens. Every atlas page builds on these instead of literal pixels.
export * from './ui';
export { PAGE_CSS } from './styles';
export { DENSITIES, GROUPS, TOKEN_CSS, TOKEN_TABLE, tokenValue, type Density } from './tokens';

import { PAGE_CSS } from './styles';
import { TOKEN_CSS } from './tokens';

/** The kit's CSS: token variables first, then the page classes that read them. */
export const INSIDE_PAGE_CSS = TOKEN_CSS + PAGE_CSS;
