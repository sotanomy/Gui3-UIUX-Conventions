import { SourceCoverageSummary } from "./SourceCoverageSummary";
import { applications, containers } from "../catalog";
import { Icon } from "../components/Icon";
import "../styles/collection-guide.css";

type Props = { onNavigate: (id: string) => void };

const references = [
  {
    title: "VS Code in the browser",
    kind: "Live layout reference",
    url: "https://vscode.dev/",
  },
  {
    title: "Code-OSS source",
    kind: "Workbench source of truth",
    url: "https://github.com/microsoft/vscode",
  },
  {
    title: "VS Code UX guidelines",
    kind: "Official extension UX guidance",
    url: "https://code.visualstudio.com/api/ux-guidelines/overview",
  },
  {
    title: "Activity Bar guidance",
    kind: "Placement and contribution behavior",
    url: "https://code.visualstudio.com/api/ux-guidelines/activity-bar",
  },
  {
    title: "Views guidance",
    kind: "View containers, trees and actions",
    url: "https://code.visualstudio.com/api/ux-guidelines/views",
  },
  {
    title: "Editor guidance",
    kind: "Document and editor experiences",
    url: "https://code.visualstudio.com/api/ux-guidelines/editors",
  },
  {
    title: "Webview guidance",
    kind: "Custom editor content",
    url: "https://code.visualstudio.com/api/ux-guidelines/webviews",
  },
  {
    title: "Contribution points",
    kind: "Extension contribution contracts",
    url: "https://code.visualstudio.com/api/references/contribution-points",
  },
  {
    title: "Ponytail",
    kind: "Repository reference; principles only",
    url: "https://github.com/dietrichgebert/ponytail",
  },
  {
    title: "Modern web guidance",
    kind: "Chrome implementation guidance",
    url: "https://developer.chrome.com/docs/modern-web-guidance",
  },
  {
    title: "Shared project guideline",
    kind: "Original link; could not be read",
    url: "https://chatgpt.com/s/t_6afebc00056481918405c6edcc1ee756",
  },
];

const ownership = [
  [
    "Catalog definitions",
    "src/catalog/",
    "Add an application or container with stable IDs, sources, states and element contracts.",
  ],
  [
    "Specimen definitions",
    "src/components/specimens/",
    "Keep reusable UI patterns independent of the workbench layout.",
  ],
  [
    "Container pages",
    "src/pages/ContainerPage.tsx",
    "Compose preview, states, anatomy, design text and source evidence.",
  ],
  [
    "Navigation region",
    "src/regions/CatalogTree.tsx",
    "Render the catalog tree without changing the contained specimens.",
  ],
  [
    "Local presentation",
    "src/styles/",
    "Change geometry and appearance within the owning region.",
  ],
];

export function CollectionGuide({ onNavigate }: Props) {
  const stateCount = containers.reduce((sum, n) => sum + n.states.length, 0);
  const elementCount = containers.reduce(
    (sum, n) => sum + n.elements.length,
    0,
  );
  const activity =
    containers.find(
      (n) => n.app === "codeoss" && /activity bar/i.test(n.title),
    ) ?? containers.find((n) => /activity bar/i.test(n.title));
  const editorActions = containers.find((n) =>
    /editor.*actions/i.test(n.title),
  );
  return (
    <article className="collection-guide">
      <header className="cg-header">
        <div className="cg-eyebrow">
          <Icon name="book" /> Reference workbench <span>/</span> Collection
          guide
        </div>
        <h1>Find a container. Make the design precise.</h1>
        <p>
          Browse application UI, compare its states, and collect the details you
          need for a design request.
        </p>
        <div className="cg-counts" aria-label="Collection coverage">
          {[
            [applications.length, "collections"],
            [containers.length, "containers"],
            [stateCount, "state specimens"],
            [elementCount, "element contracts"],
          ].map(([count, label]) => (
            <div key={label}>
              <strong>{count}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </header>

      <SourceCoverageSummary onNavigate={onNavigate} />
      <section className="cg-section" aria-labelledby="cg-workflow-title">
        <div className="cg-section-heading">
          <h2 id="cg-workflow-title">From reference to design text</h2>
          <span>One consistent workflow</span>
        </div>
        <div className="cg-workflow">
          <div>
            <Icon name="list-tree" />
            <h3>Browse a container</h3>
            <p>
              Expand an application in the left tree. Open a named region such
              as Activity Bar, Sidebar or Editor Actions.
            </p>
          </div>
          <div>
            <Icon name="layers" />
            <h3>Compare its states</h3>
            <p>
              Use Preview or States to review hover, focus, active, loading and
              other applicable visual conditions.
            </p>
          </div>
          <div>
            <Icon name="inspect" />
            <h3>Inspect and pin</h3>
            <p>
              With Inspect on, hover or focus an element to read its contract.
              Click a specimen target to keep its details pinned.
            </p>
          </div>
          <div>
            <Icon name="note" />
            <h3>Build the request</h3>
            <p>
              Copy design text or add an element to your brief. Add the change
              you want and export the collected requirements.
            </p>
          </div>
        </div>
        <div className="cg-example">
          <span>
            <Icon name="lightbulb" />
            <strong>Try a concrete example</strong>
            <span>“Add an icon to the Code-OSS Activity Bar.”</span>
          </span>
          <div>
            {activity && (
              <button onClick={() => onNavigate(activity.id)}>
                <Icon name="layout-activitybar-left" />
                Activity Bar
              </button>
            )}
            {editorActions && (
              <button onClick={() => onNavigate(editorActions.id)}>
                <Icon name="layout-panel-center" />
                Editor Actions
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="cg-section" aria-labelledby="cg-apps-title">
        <div className="cg-section-heading">
          <h2 id="cg-apps-title">Application collections</h2>
          <span>Counts follow the live catalog</span>
        </div>
        <div className="cg-app-grid">
          {applications.map((app) => {
            const nodes = containers.filter((n) => n.app === app.id);
            const first =
              nodes.find((n) =>
                /activity|sidebar|tree|canvas|waveform|conversation/i.test(
                  n.title,
                ),
              ) ?? nodes[0];
            const states = nodes.reduce((sum, n) => sum + n.states.length, 0);
            return (
              <div className="cg-app" key={app.id}>
                <div className="cg-app-heading">
                  <span className="cg-app-icon" style={{ color: app.color }}>
                    <Icon name={app.icon} />
                  </span>
                  <h3>{app.name}</h3>
                  <span className="cg-app-count">{nodes.length}</span>
                </div>
                <p>{app.description}</p>
                <div className="cg-app-meta">
                  <span>{states} state specimens</span>
                  <a
                    href={app.source}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${app.name} source`}
                  >
                    <Icon name="link-external" />
                    Source
                  </a>
                </div>
                {first && (
                  <button
                    className="cg-open-app"
                    onClick={() => onNavigate(first.id)}
                  >
                    <Icon name="symbol-class" />
                    Open {first.title}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="cg-section" aria-labelledby="cg-provenance-title">
        <div className="cg-section-heading">
          <h2 id="cg-provenance-title">Read the evidence with the specimen</h2>
          <span>Source structure, authored UI</span>
        </div>
        <div className="cg-evidence-grid">
          <div>
            <h3>
              <Icon name="link" />
              Source-backed structure
            </h3>
            <p>
              Official documentation and public repositories establish container
              names, roles and selected behaviors. Each container has a Sources
              page with its own references.
            </p>
          </div>
          <div>
            <h3>
              <Icon name="preview" />
              Authored reference specimens
            </h3>
            <p>
              The preview is editable HTML UI. State coverage, sample content
              and suggested geometry are designed for review. These are not live
              native apps or a claim of exact pixel parity.
            </p>
          </div>
        </div>
        <div className="cg-baseline">
          <Icon name="versions" />
          <div>
            <strong>
              Project guideline baseline · React UI Spec Kit v0.13.0
            </strong>
            <p>
              The current kit retrieved from the existing project is the working
              baseline. The supplied shared guideline link could not be read;
              its contents have not been treated as verified.
            </p>
          </div>
        </div>
        <p className="cg-small-note">
          A documented container can still contain curated states. Validate
          exact native behavior against the target release, theme, platform and
          feature availability before implementation.
        </p>
      </section>

      <section className="cg-section" aria-labelledby="cg-ownership-title">
        <a
          className="cg-source-download"
          href="#view=templates"
        >
          <Icon name="cloud-download" />
          Templates, generator source &amp; HTML downloads
        </a>
        <div className="cg-section-heading">
          <h2 id="cg-ownership-title">Extend the collection in small files</h2>
          <span>Stable boundaries for rapid changes</span>
        </div>
        <p className="cg-section-description">
          Application, container and element IDs keep references stable. Parent
          regions own allocation and placement; specimen modules own their
          internal UI. Add a definition and its state fixtures without rewriting
          the workbench shell.
        </p>
        <div className="cg-table-scroll">
          <table className="cg-table">
            <thead>
              <tr>
                <th>Ownership</th>
                <th>Source region</th>
                <th>Change here when you need to…</th>
              </tr>
            </thead>
            <tbody>
              {ownership.map(([name, path, description]) => (
                <tr key={path}>
                  <th scope="row">{name}</th>
                  <td>
                    <code>{path}</code>
                  </td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="cg-maintenance">
          <Icon name="checklist" />
          <p>
            For each new container, record its application and parent region, UI
            states, inspectable elements, sizing and overflow, keyboard and
            accessibility behavior, source URL and evidence status. Keep review
            notes separate from source facts.
          </p>
        </div>
      </section>

      <section className="cg-section" aria-labelledby="cg-references-title">
        <div className="cg-section-heading">
          <h2 id="cg-references-title">Guidance & implementation references</h2>
          <span>Primary sources</span>
        </div>
        <div className="cg-reference-list">
          {references.map((ref) => (
            <a href={ref.url} key={ref.url} target="_blank" rel="noreferrer">
              <Icon name="link-external" />
              <span>
                <strong>{ref.title}</strong>
                <small>{ref.kind}</small>
              </span>
            </a>
          ))}
        </div>
        <p className="cg-small-note">
          Ponytail and Chrome inform implementation choices. Their presence does
          not imply that every showcased application uses their architecture.
        </p>
      </section>
    </article>
  );
}
