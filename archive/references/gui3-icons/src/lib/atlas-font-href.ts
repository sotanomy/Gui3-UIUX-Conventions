// The portable page embeds the original downloadable files at build time.
const offlineFiles = document.querySelector<HTMLScriptElement>('#atlas-font-downloads');
const embedded = offlineFiles ? JSON.parse(offlineFiles.textContent) as Record<string, string> : null;

export function atlasFontHref(name: 'custom-icons.woff2' | 'custom-icons.ttf' | 'custom-icons.css'): string {
  return embedded?.[name] ?? new URL(`fonts/${name}`, document.baseURI).href;
}
