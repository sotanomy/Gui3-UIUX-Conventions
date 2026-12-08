// @gui3/workbench-reviewer EditorPane specimen: the 0.4.3 gold-standard review suite in the active theme.
import { WorkbenchReviewerPane } from "@gui3/workbench-reviewer";
const MODE = { light: "light", dark: "dark", "hc-light": "hcLight", "hc-dark": "hcDark" } as const;
export default function ReviewerPane({ theme = "light" }: { readonly theme?: string }) {
  return <WorkbenchReviewerPane key={theme} mode={MODE[theme as keyof typeof MODE] ?? "light"} />;
}
