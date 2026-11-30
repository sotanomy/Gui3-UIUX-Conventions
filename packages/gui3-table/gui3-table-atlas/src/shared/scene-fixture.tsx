import * as React from "react";

export type Scene = {
  id: string;
  site: string;
  region: string;
  sensor: string;
  status: string;
  coverage: number;
  cloud: number;
  day: string;
  owner: string;
  tags?: string[];
  children?: Scene[];
};
export const statuses = ["Ready", "Review", "Queued"];
const sites = [
  "Reykjavík coast",
  "Mekong delta",
  "Alpine foothills",
  "Atacama basin",
  "Osaka bay",
  "Namib dunes",
  "Patagonia shelf",
  "Lofoten islands",
  "Kyushu highlands",
  "Danube valley",
  "Sonoran plateau",
  "Coral Sea",
];
const regions = [
  "Arctic",
  "Asia Pacific",
  "Europe",
  "Americas",
  "Asia Pacific",
  "Africa",
  "Americas",
  "Arctic",
  "Asia Pacific",
  "Europe",
  "Americas",
  "Oceania",
];
export function makeScenes(count = 36): Scene[] {
  return Array.from({ length: count }, (_, i) => ({
    id: "SC-" + String(1401 + i),
    site: sites[i % sites.length],
    region: regions[i % regions.length],
    sensor: ["SAR", "Optical", "Thermal"][(i * 7 + Math.floor(i / 5)) % 3],
    status: statuses[[0, 1, 0, 2, 0, 1, 2][i % 7]],
    coverage: 120 + ((i * 157 + 200) % 950),
    cloud: (i * 13 + 8) % 96,
    day: "2026-11-" + String(25 - (i % 24)).padStart(2, "0"),
    tags: [["Coastal", "Baseline", "Priority"], ["Wetland"], ["Terrain", "Repeat"]][i % 3],
    owner: ["M. Chen", "A. Larsen", "L. Vũ", "S. Malik"][i % 4],
  }));
}
export const scenes = makeScenes();
export function StatePill({ value }: { value: string }) {
  return (
    <span className={"ta-pill " + value.toLowerCase()}>
      <i aria-hidden="true" />
      {value}
    </span>
  );
}
export function SceneLabel({ scene }: { scene: Scene }) {
  return (
    <span className="ta-site">
      <b>{scene.site}</b>
      <small>{scene.id}</small>
    </span>
  );
}

export interface RecipeProps {
  /** Supply a stable array and onRowsChange to control an editable recipe. */
  rows?: Scene[];
  /** Seeds an uncontrolled table once, replacing the demonstration records. */
  defaultRows?: Scene[];
  onRowsChange?: (rows: Scene[]) => void;
}
export function useRecipeRows(
  props: RecipeProps,
  fallback: () => Scene[],
): [Scene[], (next: Scene[]) => void] {
  const [local, setLocal] = React.useState(
    () => props.rows ?? props.defaultRows ?? fallback(),
  );
  function update(next: Scene[]) {
    if (props.rows === undefined) setLocal(next);
    props.onRowsChange?.(next);
  }
  return [props.rows ?? local, update];
}
