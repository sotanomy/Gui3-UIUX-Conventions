import { applications, containers } from "../catalog";
import { isImplementationSource } from "../catalog/workspaces/evidence";

function normalize(value: string) {
  return value.toLowerCase().replace(/[._-]+/g, " ").replace(/\s+/g, " ").trim();
}

const records = containers.map((node) => {
  const app = applications.find((a) => a.id === node.app)!;
  const title = normalize([app.name, app.shortName, node.id, node.title].join(" "));
  const terms = normalize([
    node.pattern, node.group, node.description, node.details?.kind,
    ...node.elements.map((element) => element.name),
    ...node.states.map((state) => state.label),
    ...node.sources.map((source) => source.title),
    ...node.sources.filter(isImplementationSource).map((source) => new URL(source.url).pathname),
    ...(node.details?.sourceAnchors.map((anchor) => anchor.path + " " + anchor.symbol) ?? []),
  ].join(" "));
  return { node, title, terms };
});

export function searchCatalog(query: string) {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return containers;
  return records.flatMap(({ node, title, terms }) => {
    let score = 0;
    for (const word of words) {
      if (title.includes(word)) score += 3;
      else if (terms.includes(word)) score += 1;
      else return [];
    }
    return [{ node, score }];
  }).sort((a, b) => b.score - a.score).map(({ node }) => node);
}
