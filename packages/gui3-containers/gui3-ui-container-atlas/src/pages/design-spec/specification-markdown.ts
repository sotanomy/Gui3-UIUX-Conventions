import {interactionRecords} from "../../catalog/workspaces/interactions/records";
import type { AtlasReference } from "../../catalog/reference-atlas";
import type { ContainerNode, UIState } from "../../catalog/types";
import { implementationEvidence, outgoingPaths } from "./reference-context";
import type { StateDraft } from "./state-draft";

export function specificationMarkdown(
  node: ContainerNode,
  state: UIState,
  draft: StateDraft,
  references: readonly AtlasReference[],
  note: string,
) {
  const paths = outgoingPaths(node, state);
  const anchors = implementationEvidence(node, state);
  const lines = [
    "# " + node.title + " — " + state.label,
    "",
    "**Specimen** " + node.id + " / " + state.id,
    "",
    "**Review status** " + draft.status,
    "",
    "## Proposed design",
    "",
  ];
  for (const [title, text] of [
    ["Design intent", draft.intent],
    ["Interaction decision", draft.decision],
    ["Acceptance criteria", draft.acceptance],
  ]) {
    lines.push("### " + title, "", text.trim() || "(To define)", "");
  }
  if (note.trim())
    lines.push("### Container-wide change request", "", note.trim(), "");
  lines.push("## Current atlas specimen", "", state.description, "");
  if (state.trigger) lines.push("**Trigger** " + state.trigger, "");
  if (state.acceptance)
    lines.push("**Current expected result** " + state.acceptance, "");
  for (const path of paths) {
    lines.push(
      "- " +
        path.event +
        " → " +
        (node.states.find((s) => s.id === path.to)?.label ?? path.to) +
        " (" +
        path.evidence +
        "). " +
        path.effect,
    );
  }
  lines.push("", "### Container contract", "");
  for (const [field, value] of Object.entries(node.contract)) {
    lines.push(
      "- **" + field[0].toUpperCase() + field.slice(1) + "** " + value,
    );
  }
  if (node.tokens.length)
    lines.push(
      "",
      "**Theme tokens** " +
        node.tokens.map((token) => "`" + token + "`").join(", "),
    );
  if (node.code)
    lines.push(
      "",
      "### Host contribution contract",
      "",
      "```",
      node.code,
      "```",
    );
  const research=interactionRecords.find(r=>r.id+".interaction"===node.id);
  if(research) {
    lines.push("", "## Product interaction research", "", research.version, "", research.evidence, "");
    for(const field of ["owner","entry","exit","anchor","focus","escape","outside","data","gaps"] as const)
      lines.push("- **"+field+"** "+research[field]);
    lines.push("",...research.links.map(url=>"- "+url),"");
  }
  lines.push("", "## Design references", "");
  if (!draft.referenceIds.length)
    lines.push("No comparison references selected.");
  for (const id of draft.referenceIds) {
    const reference = references.find((item) => item.id === id);
    if (!reference) {
      lines.push("- " + id + " (removed from the reference catalog)");
      continue;
    }
    lines.push(
      "- [" +
        reference.name +
        "](<" +
        reference.officialUrl +
        ">) — " +
        reference.pattern +
        (reference.status === "Discontinued" ? " (historical reference)" : ""),
      "  " + reference.observation,
      "  [Comparison matrix · row " +
        reference.sourceRow +
        "](<" +
        reference.matrixUrl +
        ">)",
    );
  }
  lines.push("", "## Container sources", "");
  for (const source of node.sources)
    lines.push("- [" + source.title + "](<" + source.url + ">)");
  if (anchors.length) {
    lines.push("", "### Sources for outgoing transitions", "");
    for (const anchor of anchors)
      lines.push(
        "- [" +
          anchor.path +
          " L" +
          anchor.startLine +
          "–" +
          anchor.endLine +
          "](<" +
          anchor.url +
          ">)",
      );
  }
  return lines.join("\n") + "\n";
}
