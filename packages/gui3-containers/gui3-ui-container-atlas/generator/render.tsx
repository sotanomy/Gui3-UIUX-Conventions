import { renderToStaticMarkup } from "react-dom/server";
import { applications, containers } from "../src/catalog";
import type { ContainerNode, UIState } from "../src/catalog/types";
import { allParts, PartCards, renderPreview } from "./inspector";
import {
  applicationsById,
  benchmarkFile,
  Intro,
  Shell,
  type ExportAppearance,
} from "./layout";
import { Contracts, Sources } from "./evidence";
import { BenchmarkIndex } from "./benchmarks";
import { StateDesignSpec } from "./state-design-spec";

export const catalog = containers;
const byId = new Map(containers.map((node) => [node.id, node]));
const html = (element: React.ReactElement) =>
  "<!doctype html>\n" + renderToStaticMarkup(element) + "\n";
export function directory(appearance: ExportAppearance) {
  return html(
    <Shell title="Catalog index" appearance={appearance}>
      <div className="ox-intro">
        <h1>UI Container Atlas</h1>
        <p>
          {applications.length} application collections · {containers.length}{" "}
          containers · {containers.reduce((n, p) => n + p.states.length, 0)}{" "}
          state specimens
        </p>
        <p><a href={benchmarkFile}>Browse app benchmarks</a></p>
      </div>
      {applications.map((app) => {
        const pages = containers.filter((n) => n.app === app.id);
        return (
          <section className="ox-section" id={"app-" + app.id} key={app.id}>
            <h2>
              <i className={"codicon codicon-" + app.icon} /> {app.name}
            </h2>
            <p>{app.description}</p>
            <ul className="ox-index">
              {pages.map((node) => (
                <li key={node.id}>
                  <a href={"pages/" + node.id + "/index.html"}>{node.title}</a>
                  <small>
                    {node.group} · {node.states.length} states
                  </small>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </Shell>,
  );
}
export function benchmarkIndex(appearance: ExportAppearance) {
  return html(<Shell title="App benchmarks" appearance={appearance} indexFile={benchmarkFile}><BenchmarkIndex /></Shell>);
}
export { benchmarkFile };
export function overview(appearance: ExportAppearance, node: ContainerNode) {
  const app = applicationsById.get(node.app)!;
  return html(
    <Shell appearance={appearance} app={app} node={node} title={node.title}>
      <Intro app={app} node={node} />
      <section className="ox-section">
        <h2>State specimens</h2>
        <ul className="ox-list">
          {node.states.map((state) => (
            <li key={state.id}>
              <a href={state.id + ".html"}>{state.label}</a>
              <p>{state.description}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="ox-section">
        <h2>Inspectable anatomy</h2>
        <PartCards node={node} parts={allParts(node)} />
      </section>
      <Contracts node={node} />
      <Sources node={node} />
      {!!node.related?.length && (
        <section className="ox-section">
          <h2>Related containers</h2>
          <ul className="ox-evidence">
            {node.related.map((id) => (
              <li key={id}>
                <a href={"../" + id + "/index.html"}>
                  {byId.get(id)?.title ?? id}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Shell>,
  );
}
export function statePage(
  appearance: ExportAppearance,
  node: ContainerNode,
  state: UIState,
) {
  const app = applicationsById.get(node.app)!;
  const preview = renderPreview(node, state.id);
  const stateIndex = node.states.indexOf(state);
  const prior = node.states[stateIndex - 1];
  const following = node.states[stateIndex + 1];
  const stateLinks = node.states.map(item => (
    <a key={item.id} href={item.id + ".html"} aria-current={item.id === state.id ? "page" : undefined}>
      {item.label}
    </a>
  ));
  // A part can occur in several places, including inside another instance of itself.
  // Resolve hover by DOM occurrence and focus by its catalog identity.
  const focusStyles = preview.visible.map(({ key, occurrences }, i) => {
    const selectors = [`.ox-demo:has([data-offline-part="${key}"]:focus)`];
    for (const index of occurrences) {
      const target = `[data-offline-index="${index}"]`;
      selectors.push(`.ox-demo:not(:has([data-offline-part]:focus)):has(${target}:hover):not(:has(${target} [data-offline-part]:hover))`);
    }
    return selectors.map(selector => `${selector} .ox-focus-${i}`).join(",") + "{display:block}";
  }).join("\n");
  return html(
    <Shell
      appearance={appearance}
      app={app}
      node={node}
      stateId={state.id}
      title={node.title + " · " + state.label}
    >
      <Intro app={app} node={node} heading={state.label} description={state.description} />
      <nav className="ox-state-navigation" aria-label="Container states">
        <div className="ox-states ox-wide-states">{stateLinks}</div>
        <details className="ox-mobile-states">
          <summary>Browse {node.states.length} states</summary>
          <div className="ox-states">{stateLinks}</div>
        </details>
      </nav>
      <div className="ox-demo">
        <style>{focusStyles}</style>
        <nav className="ox-preview-header" aria-label="Browse adjacent states">
          <strong>{node.title} <small>· {stateIndex + 1} of {node.states.length}</small></strong>
          <span>
            {prior && <a href={prior.id + ".html"} rel="prev" aria-label={"Previous state, " + prior.label} title={prior.label}>Previous</a>}
            {following && <a href={following.id + ".html"} rel="next" aria-label={"Next state, " + following.label} title={following.label}>Next</a>}
          </span>
        </nav>
        <div
          className="ox-preview"
          dangerouslySetInnerHTML={{ __html: preview.html }}
        />
        <div className="ox-inspection-strip">
          <p className="ox-caption">Focus a part to inspect it.</p>
          {preview.visible.map(({ key, part }, i) => (
            <p key={key} className={"ox-focus ox-focus-" + i}>
              <strong>{part.name}</strong> · {part.geometry} {part.interaction}
            </p>
          ))}
          <a className="ox-all-parts" href="#anatomy">Inspect {preview.visible.length} {preview.visible.length === 1 ? "part" : "parts"}</a>
          <a className="ox-spec-jump" href="#design-spec">Design spec</a>
        </div>
      </div>
      <StateDesignSpec node={node} state={state} />
      <section className="ox-section" id="anatomy">
        <h2>Visible anatomy</h2>
        <nav className="ox-jumps" aria-label="Inspect visible parts">
          {preview.visible.map(({ key, part, owner }) => (
            <a key={key} href={"#" + key}>
              {part.name}
              {owner.id !== node.id ? " · " + owner.title : ""}
            </a>
          ))}
        </nav>
        <PartCards node={node} parts={preview.visible} />
      </section>
      <Contracts node={node} />
      <Sources node={node} />
    </Shell>,
  );
}
