// `gui3.*` settings contributed to the Code-OSS configuration registry: the 48-profile matrix axes
// (4 color themes x 2 densities x 2 Activity Bar sizes x 3 editor tab modes).
export const GUI3_PROFILE_AXES = Object.freeze({
  theme: ["GitHub Light Default", "One Dark Pro", "High Contrast Light", "High Contrast Dark"],
  density: ["compact", "comfortable"],
  activityBar: ["regular", "compact"],
  tabs: ["regular", "compact", "wrapped"],
} as const);

export const ACTIVITY_BAR_SIZE = Object.freeze({ regular: 48, compact: 36 });
export const EDITOR_TAB_HEIGHT = Object.freeze({ regular: 35, compact: 22, wrapped: 35 });

export interface Gui3Profile { theme: string; density: string; activityBar: "regular" | "compact"; tabs: "regular" | "compact" | "wrapped" }

/** Every profile in a stable order; index 0 is GitHub Light Default / compact / regular / regular. */
export function allProfiles(): Gui3Profile[] {
  const out: Gui3Profile[] = [];
  for (const theme of GUI3_PROFILE_AXES.theme) for (const density of GUI3_PROFILE_AXES.density)
    for (const activityBar of GUI3_PROFILE_AXES.activityBar) for (const tabs of GUI3_PROFILE_AXES.tabs) out.push({ theme, density, activityBar, tabs });
  return out;
}

export interface ConfigurationNode { id: string; title: string; properties: Record<string, { type: string; enum: readonly string[]; default: string; description: string }> }

export const GUI3_CONFIGURATION: ConfigurationNode = {
  id: "gui3",
  title: "GUI3",
  properties: {
    "gui3.density": { type: "string", enum: GUI3_PROFILE_AXES.density, default: "compact", description: "Row and control density of GUI3 views (22 px tree, 32 px table, 28 px control in compact)." },
    "gui3.activityBar.size": { type: "string", enum: GUI3_PROFILE_AXES.activityBar, default: "regular", description: "Outer Activity Bar rail: 48 px regular or 36 px compact." },
    "gui3.editor.tabs": { type: "string", enum: GUI3_PROFILE_AXES.tabs, default: "regular", description: "Editor tab strip: 35 px regular, 22 px compact or wrapped rows." },
  },
};
