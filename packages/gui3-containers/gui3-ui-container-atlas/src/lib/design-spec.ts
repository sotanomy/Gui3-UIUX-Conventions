import { applications, containers } from "../catalog";
import { sourceDesignText } from "./source-design-text";
import type { ContainerNode, ElementSpec } from "../catalog/types";

export interface BriefItem {
  key: string;
  node: ContainerNode;
  element: ElementSpec;
  state: string;
  specimen: ContainerNode | null;
}

// Previous releases stored only the part owner and an owner state.
export interface StoredBrief {
  nodeId: string;
  elementId: string;
  state: string;
  specimenId?: string;
}

export function briefKey(item: StoredBrief): string {
  return JSON.stringify([item.nodeId, item.elementId, item.specimenId ?? item.nodeId, item.state]);
}

export function restoreBrief(items: StoredBrief[]): BriefItem[] {
  return items.flatMap((item) => {
    const owner = containers.find(node => node.id === item.nodeId);
    const element = owner?.elements.find(part => part.id === item.elementId);
    if (!owner || !element) return [];
    const specimen = item.specimenId ? containers.find(node => node.id === item.specimenId) : null;
    if (item.specimenId && !specimen) return [];
    return [{ key: briefKey(item), node: owner, element, state: item.state, specimen: specimen ?? null }];
  });
}

export function elementDesignText(
  node: ContainerNode,
  element: ElementSpec,
  state = "default",
  specimen: ContainerNode | null = node,
): string {
  const current = (specimen ?? node).states.find((item) => item.id === state);
  const tokens = [...new Set([...node.tokens, ...(element.tokens ?? [])])];
  const states = node.states
    .map(
      (item) =>
        `- ${item.label} (${item.id}): ${item.description}${item.trigger ? `\n  Trigger: ${item.trigger}` : ""}${item.acceptance ? `\n  Acceptance: ${item.acceptance}` : ""}`,
    )
    .join("\n");
  const sources = node.sources
    .map(
      (source) =>
        `- ${source.title}: ${source.url}${source.note ? ` — ${source.note}` : ""}`,
    )
    .join("\n");
  return `## ${element.name} — ${node.title}

**Container path:** ${applications.find((app) => app.id === node.app)?.name ?? node.app} / ${node.group} / ${node.title} / ${element.name}
**Stable reference:** \`${node.id}/${element.id}\`
${specimen ? `**Rendered container:** ${specimen.title} (\`${specimen.id}\`)` : "**Saved context:** Earlier brief format recorded the element owner and its state."}
**${specimen ? "Current specimen state" : "Saved owner state"}:** ${current?.label ?? state} (\`${state}\`)${current ? `
**State behavior:** ${current.description}` : ""}
**Purpose:** ${node.purpose}

### Requested change
[Describe what to add or change, the user intent, and the expected result.]

### Element contract
- Role: ${element.role}
- Intent: ${element.description}
- Placement: ${element.placement}
- Geometry: ${element.geometry}
- Container allocation: ${node.contract.sizing}
- Overflow: ${node.contract.overflow}
- Interaction: ${element.interaction}
- Keyboard: ${element.keyboard}
- Accessibility: ${element.accessibility}
${element.icon ? `- Icon: Codicon \`${element.icon}\`; use a host-native icon and accessible label.\n` : ""}
### ${specimen && specimen.id !== node.id ? "Element owner states" : "States and expected presentation"}
${states}

### Review scenarios
- Given this container is available, when the element receives keyboard focus, its purpose and current state must be perceivable without a pointer.
- Given a supported action is invoked, when its state changes, show the corresponding authored specimen and preserve the container's allocation and scroll contract.
- Given ${specimen ? specimen.title : node.title} is in ${current?.label ?? state}, verify: ${current?.description ?? element.interaction}
- Verify disabled, loading, empty, and error conditions only where declared in the state list above.

### Implementation
${element.extension ?? node.contract.implementation}
${node.code ? `\n\`\`\`json\n${node.code}\n\`\`\`\n` : ""}
### Theme tokens
${tokens.length ? tokens.map((token) => `- \`${token}\``).join("\n") : "- Resolve colors, type and focus styling from the host theme."}

### Evidence and visual scope
${node.evidence === "documented" ? "Container structure and selected behaviors are documented in the sources below." : "This entry is a curated pattern reference informed by the sources below."} Visuals are authored HTML specimens. Geometry is a specimen recommendation unless the cited source explicitly establishes a host value. Recheck the target app version before implementation.

${sourceDesignText(node, element)}
### Sources
${sources}
`;
}

export function briefMarkdown(items: BriefItem[]): string {
  const intro = `# UI design brief\n\n${items.length} selected element${items.length === 1 ? "" : "s"} from UI Container Atlas.\n\nEdit each Requested change section before handing this brief to a designer or implementation agent.\n`;
  return (
    intro +
    items
      .map(
        (item) =>
          `\n---\n\n${elementDesignText(item.node, item.element, item.state, item.specimen)}`,
      )
      .join("")
  );
}

export function downloadText(
  filename: string,
  content: string,
  mime = "text/markdown;charset=utf-8",
): void {
  const objectUrl = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* A blocked Clipboard API can still permit the browser copy command. */
  }
  const priorFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.cssText = "position:fixed;left:-10000px;top:0;opacity:0;";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  textarea.remove();
  priorFocus?.focus({ preventScroll: true });
  return copied;
}
