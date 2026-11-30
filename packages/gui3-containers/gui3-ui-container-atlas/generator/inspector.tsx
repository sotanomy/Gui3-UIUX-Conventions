import { renderToStaticMarkup } from "react-dom/server";
import { ContainerSpecimen } from "../src/components/specimens/ContainerSpecimen";
import { containers } from "../src/catalog";
import type { ContainerNode, ElementSpec } from "../src/catalog/types";

const owners = new Map(containers.map((node) => [node.id, node]));
const escaped = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export const fragment = (
  node: ContainerNode,
  owner: ContainerNode,
  element: ElementSpec,
) =>
  owner.id === node.id
    ? "part-" + element.id
    : "shared-" + owner.id + "-" + element.id;
type PartReference = { owner: ContainerNode; part: ElementSpec; key: string };
type Visible = PartReference & { occurrences: number[] };
export function renderPreview(node: ContainerNode, state: string) {
  const visible = new Map<string, Visible>();
  let occurrence = 0;
  const rendered = renderToStaticMarkup(
    <ContainerSpecimen node={node} state={state} inspect staticExport />,
  );
  const html = rendered.replace(
    /<[a-z][^<>]*\bdata-inspect="[^"]+"[^<>]*>/gi,
    (tag) => {
      const id = tag.match(/\sdata-inspect="([^"]+)"/)?.[1];
      const ownerId = tag.match(/\sdata-inspect-owner="([^"]+)"/)?.[1];
      const owner = owners.get(ownerId ?? node.id);
      const part = owner?.elements.find((element) => element.id === id);
      if (!owner || !part)
        throw new Error(
          `Unresolved element ${ownerId ?? node.id}/${id} in ${node.id}/${state}. The static inspector requires data-inspect-owner for contextual elements.`,
        );
      const key = fragment(node, owner, part);
      const entry = visible.get(key) ?? { owner, part, key, occurrences: [] };
      entry.occurrences.push(++occurrence);
      visible.set(key, entry);
      const existing = tag.match(/\stitle="([^"]*)"/)?.[1];
      const hint = [
        part.name,
        part.role,
        part.placement,
        part.geometry,
        part.interaction,
      ].join(" · ");
      const label = existing ? existing + " — " + escaped(hint) : escaped(hint);
      return tag
        .replace(/\stitle="[^"]*"/, "")
        .replace(
          " data-inspect=",
          ` title="${label}" aria-details="${escaped(key)}" data-offline-part="${escaped(key)}" data-offline-index="${occurrence}" data-inspect=`,
        );
    },
  );
  return { html, visible: [...visible.values()] };
}

export function PartCards({
  node,
  parts,
}: {
  node: ContainerNode;
  parts: PartReference[];
}) {
  return (
    <div className="ox-part-grid">
      {parts.map(({ owner, part, key }) => (
        <article key={key} id={key} className="ox-part">
          {owner.id !== node.id && (
            <a className="ox-owner" href={"../" + owner.id + "/index.html"}>
              {owner.title}
            </a>
          )}
          <h3>
            <a href={"#" + key}>{part.name}</a>
            <span>{part.role}</span>
          </h3>
          <p>{part.description}</p>
          <dl>
            {[
              ["Placement", part.placement],
              ["Geometry", part.geometry],
              ["Interaction", part.interaction],
              ["Accessibility", part.accessibility],
              ["Keyboard", part.keyboard],
              ["Extension", part.extension],
              ["Tokens", part.tokens?.join(" · ")],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
        </article>
      ))}
    </div>
  );
}
export const allParts = (node: ContainerNode) =>
  node.elements.map((part) => ({
    owner: node,
    part,
    key: fragment(node, node, part),
  }));
