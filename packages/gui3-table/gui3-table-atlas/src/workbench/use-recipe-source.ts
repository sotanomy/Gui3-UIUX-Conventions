import type { TableConfiguration } from "../recipes/configured-table";
import { files } from "../generated/files";
import { recipes } from "./catalog";
export type Appearance = {
  theme?: string;
  config?: TableConfiguration;
  look: string;
  density: string;
  wrap: boolean;
  night: boolean;
};
export function recipeFiles(id: string) {
  const names = ["shared/scene-fixture.tsx"];
  if (id === "worker-sort") names.push("generated/worker-source.ts");
  else names.push("shared/table-engine.tsx");
  if (id === "configured-table") names.push("shared/configured-controls.tsx","foundation/state/typed-filters.ts","foundation/control-bar/TableCommandIcon.tsx","foundation/control-bar/CompactCommandPanel.tsx","foundation/control-bar/RuleBar.tsx","foundation/inspectors/SidePeek.tsx","foundation/grid/ColumnWidthControl.tsx", "foundation/grid/RichDataCells.tsx", "foundation/grid/RecordChartDialog.tsx", "foundation/grid/LoadSurface.tsx");
  names.push("recipes/" + id + ".tsx");
  return names;
}
export function copySource(id: string, prefs: Appearance) {
  const names = recipeFiles(id);
  const body = names
    .map(
      (path) =>
        "// " +
        path +
        "\n" +
        files[path].replace(
          /^import\s+[^;]+?\sfrom\s+['"]\.{1,2}\/[^'"]+['"];?\s*$/gm,
          "",
        ),
    )
    .join("\n\n");
  const dep =
    id === "sensor-matrix"
      ? " @tanstack/react-virtual@3.14.28"
      : id === "query-console"
        ? " @tanstack/match-sorter-utils@9.2.6"
        : "";
  return (
    "// " +
    (recipes.find((r) => r.id === id)?.name ?? "Configured table") +
    " · React 19 / TanStack Table 9.3.1\n// npm install react@19 react-dom@19 @tanstack/react-table@9.3.1" +
    dep +
    (id === "configured-table"
      ? "\n// Save as ConfiguredTable.tsx and render <ConfiguredTable />.\n\n"
      : "\n// Save as SurveyTable.tsx and render <SurveyTable />.\n\n") +
    body +
    "\n\nconst tableCSS = " +
    JSON.stringify(files["shared/table-skins.css"]) +
    ";\nexport default function " +
    (id === "configured-table" ? "ConfiguredTable" : "SurveyTable") +
    "(props:RecipeProps" +
    (id === "configured-table" ? " & TableActionSlots" : "") +
    '={}){\n  return <section className="gui3-root ta-example" data-gui3-theme="' + (prefs.theme ?? (prefs.night ? "dark" : "light")) + '" data-gui3-density="' + (prefs.density === "default" ? "comfortable" : prefs.density === "comfort" ? "touch" : prefs.density) + '" data-look="' +
    prefs.look +
    '" data-density="' +
    prefs.density +
    '" data-wrap="' +
    prefs.wrap +
    '" data-night="' +
    (prefs.theme ? prefs.theme === "dark" || prefs.theme === "hc-dark" : prefs.night) +
    '">\n    <style>{tableCSS}</style>\n    <Example {...props} ' +
    (prefs.config ? "config={" + JSON.stringify(prefs.config) + "}" : "") +
    "/>\n  </section>;\n}\n"
  );
}
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const focus = document.activeElement as HTMLElement,
      area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;top:0;left:-10000px";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    focus?.focus();
    return ok;
  }
}
export function downloadText(text: string, name: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
