import { applications, containers } from "../catalog";
import type { ContainerNode } from "../catalog/types";
import { hasImplementationSource, isImplementationSource } from "../catalog/workspaces/evidence";
import { Icon } from "../components/Icon";

const traced = containers.filter(hasImplementationSource);
const locations = new Set(
  traced.flatMap((node) => [
    ...node.sources.filter(isImplementationSource).map((source) => source.url),
    ...(node.details?.sourceAnchors.filter((anchor) => anchor.revisionKind === "commit")
      .map((anchor) => anchor.url) ?? []),
  ]),
);
const rows = applications.map((app) => {
  const pages = containers.filter((node) => node.app === app.id);
  const references = pages.filter((node) => !hasImplementationSource(node));
  return {
    app,
    implementation: pages.filter(hasImplementationSource),
    documented: references.filter((node) => node.evidence === "documented"),
    curated: references.filter((node) => node.evidence === "curated"),
  };
});

export function SourceCoverageSummary({ onNavigate }: { onNavigate: (id: string) => void }) {
  const pageLink = (pages: ContainerNode[], category: string, appName: string) => {
    if (!pages.length) return "0";
    return (
      <button className="text-button" onClick={() => onNavigate(pages[0].id)}
        aria-label={`Open ${pages[0].title} from ${appName} · ${category}`}>
        {pages.length} {pages.length === 1 ? "page" : "pages"}
      </button>
    );
  };
  return (
    <section className="cg-section source-coverage-summary">
      <div className="cg-section-heading">
        <h2>Source coverage by application</h2>
        <span>{traced.length} pages with implementation evidence · {locations.size} pinned file locations</span>
      </div>
      <p className="cg-section-description">
        Pinned implementation pages link behavior to a file revision and line range. Published references cover workflows through product guides, release notes or project repositories. Curated pages identify atlas interpretations. Each count opens an example from that group.
      </p>
      <div className="cg-table-scroll">
        <table className="cg-table">
          <thead>
            <tr>
              <th scope="col">Application</th>
              <th scope="col">Pinned implementation</th>
              <th scope="col">Published references</th>
              <th scope="col">Curated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ app, implementation, documented, curated }) => (
              <tr key={app.id}>
                <th scope="row">{app.name}</th>
                <td>{pageLink(implementation, "Pinned implementation", app.name)}</td>
                <td>{pageLink(documented, "Published references", app.name)}</td>
                <td>{pageLink(curated, "Curated references", app.name)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cg-example">
        <span>
          <Icon name="inspect" />
          <strong>Compare source evidence</strong>
          <span>Compare the preview states, then open the page’s sources for the implementation or product guide.</span>
        </span>
        <div>
          {["codeoss.context-menu", "affine.frame-order", "craft.window-tabs"].map((id) => {
            const node = containers.find((node) => node.id === id);
            return node && (
              <button key={id} onClick={() => onNavigate(id)}>
                <Icon name={hasImplementationSource(node) ? "code" : "book"} />{node.title}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
