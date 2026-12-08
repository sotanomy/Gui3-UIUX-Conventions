// @gui3/tokens · source-side view of the N03 registry (the built CSS and DTCG files live in dist/).
import registry from '../registry/tokens.registry.json' with { type: 'json' };

export { registry };
/** `--gui3-*` custom property name -> its Code-OSS `--vscode-*` host properties. */
export const HOST_MAP = Object.freeze(Object.fromEntries(registry.tokens.map(t => [t.css, t.host ?? []])));
export const tokenByCss = css => registry.tokens.find(t => t.css === css) ?? null;
