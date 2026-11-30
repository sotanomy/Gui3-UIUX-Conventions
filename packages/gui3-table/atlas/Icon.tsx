import paths from './atlas-icon-paths.json';
export type Glyph = keyof typeof paths;
/** Verified commercial-OSS paths from GUI3 artwork 6.5.0, published in N02 6.5.2. */
export function Icon({name, size = 16}: {name:Glyph; size?:number}) {
  return <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 1200 1200" fill="currentColor">
    <path d={paths[name]} />
  </svg>;
}
