import paths from "./icon-paths.json" with { type: "json" };

export type IconName = keyof typeof paths;
export function Icon({name, size = 16}: {name: IconName; size?: number}) {
  return <svg width={size} height={size} viewBox="0 0 1200 1200" fill="currentColor"
    focusable="false" aria-hidden="true" className="atlas-icon"><path d={paths[name]}/></svg>;
}
