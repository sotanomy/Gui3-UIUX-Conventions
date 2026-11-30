import type { ElementSpec, Source, UIState } from "../../types";

export function element(
  id: string,
  name: string,
  role: string,
  description: string,
  placement: string,
  geometry: string,
  interaction: string,
): ElementSpec {
  return {
    id,
    name,
    role,
    description,
    placement,
    geometry,
    interaction,
    keyboard:
      "Tab to this visible specimen part. Enter pins its design contract in the atlas.",
    accessibility: `Expose the ${name.toLowerCase()} by name and communicate its current state with readable text.`,
  };
}
export function state(
  id: string,
  label: string,
  trigger: string,
  description: string,
  acceptance: string,
): UIState {
  return { id, label, trigger, description, acceptance };
}
export function zed(
  path: string,
  lines: string,
  symbol: string,
  note: string,
): Source {
  return {
    title: "Zed · " + symbol,
    url:
      "https://github.com/zed-industries/zed/blob/2664a0aa1eae5dabf8f8273c03f88d53061ca7dc/" +
      path +
      "#L" +
      lines.replace("-", "-L"),
    note,
  };
}
export function design(lines: string, symbol: string, note: string): Source {
  return {
    title: "OpenDesign · " + symbol,
    url:
      "https://github.com/nexu-io/open-design/blob/5fdcc3db1e31bd4fa70f673041b78e87977507c3/apps/web/src/components/FileViewer.tsx#L" +
      lines.replace("-", "-L"),
    note,
  };
}
