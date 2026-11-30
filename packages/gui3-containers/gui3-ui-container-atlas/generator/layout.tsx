import type { ReactNode } from "react";
import { themeLabels, polarity, type ColorTheme } from "../src/theme/appearance";
import { applications, containers } from "../src/catalog";
import type { Application, ContainerNode } from "../src/catalog/types";
export const applicationsById = new Map(
  applications.map((app) => [app.id, app]),
);
export type ExportAppearance = {
  styles: string[];
  theme: ColorTheme;
};
export const benchmarkFile = "benchmark-index.html";
export function Shell({
  appearance,
  stateId,
  app,
  node,
  indexFile = "index.html",
  title,
  children,
}: {
  appearance: ExportAppearance;
  stateId?: string;
  app?: Application;
  node?: ContainerNode;
  indexFile?: "index.html" | typeof benchmarkFile;
  title: string;
  children: ReactNode;
}) {
  const { styles, theme } = appearance;
  const prefix = node ? "../../" : "";
  const assetsPrefix = (theme === "light" ? "" : "../") + prefix;
  const fileName = stateId ? stateId + ".html" : indexFile;
  const equivalent = node ? "pages/" + node.id + "/" + fileName : fileName;
  return (
    <html lang="en" data-theme={polarity(theme)} data-gui3-theme={theme} data-gui3-density="compact" className={"gui3-root vscode-" + polarity(theme)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title + " · UI Container Atlas"}</title>
        {styles.map((style) => (
          <link key={style} rel="stylesheet" href={assetsPrefix + style} />
        ))}
      </head>
      <body className="ox-body">
        <a className="ox-skip" href="#content">
          Skip to content
        </a>
        <header className="ox-global">
          <a href={prefix + "index.html"}>
            <i className="codicon codicon-library" aria-hidden="true" />
            UI Container Atlas
          </a>
          <span className="ox-offline-label">Offline reference</span>
          <nav className="ox-themes" aria-label="Color theme">
            {(Object.keys(themeLabels) as ColorTheme[]).map((variant) => (
              <a
                key={variant}
                href={
                  variant === theme
                    ? fileName
                    : assetsPrefix +
                      (variant === "light" ? "" : variant + "/") +
                      equivalent
                }
                aria-current={variant === theme ? "true" : undefined}
              >
                {themeLabels[variant]}
              </a>
            ))}
          </nav>
        </header>
        <div className="ox-layout">
          <CatalogNavigation prefix={prefix} app={app} node={node} benchmarkPage={indexFile === benchmarkFile} />
          <main id="content" className="ox-content" tabIndex={-1}>
            {children}
          </main>
        </div>
        <footer className="ox-foot">
          UI Container Atlas <span>·</span>{" "}
          <a href={prefix + "index.html"}>Catalog index</a> <span>·</span>{" "}
          <a href={prefix + benchmarkFile}>App benchmarks</a> <span>·</span>{" "}
          <a href={assetsPrefix + "assets/codicons-LICENSE.txt"}>
            Codicons license
          </a>
        </footer>
      </body>
    </html>
  );
}
function CatalogNavigation({ prefix, app, node, benchmarkPage }: {prefix: string; app?: Application; node?: ContainerNode; benchmarkPage: boolean}) {
  const siblings = app ? containers.filter((n) => n.app === app.id) : [];
  const groups = [...new Set(siblings.map((n) => n.group))];
  const tree = app && node ? (
    <>
      <a className="ox-up" href={prefix + "index.html#app-" + app.id}>All {app.shortName} pages</a>
      {groups.map(group => (
        <details key={group} open={group === node.group}>
          <summary>{group}</summary>
          <ul>
            {siblings.filter(item => item.group === group).map(item => (
              <li key={item.id}>
                <a href={"../" + item.id + "/index.html"} aria-current={item.id === node.id ? "location" : undefined}>{item.title}</a>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </>
  ) : (
    <ul>
      {applications.map(item => (
        <li key={item.id}>
          <a href={"index.html#app-" + item.id}><i className={"codicon codicon-" + item.icon} aria-hidden="true" />{item.name}</a>
        </li>
      ))}
    </ul>
  );

  const benchmarks = <a className="ox-up" href={prefix + benchmarkFile} aria-current={benchmarkPage ? "page" : undefined}><i className="codicon codicon-library" aria-hidden="true" />App benchmarks</a>;
  return <nav className="ox-rail" aria-label="Catalog explorer">
    <details className="ox-desktop-explorer" open>
      <summary>Explorer</summary>
      {benchmarks}
      {tree}
    </details>
    <details className="ox-mobile-explorer">
      <summary>Browse catalog{app && <small>{app.shortName}</small>}</summary>
      <div className="ox-mobile-tree">{benchmarks}{tree}</div>
    </details>
  </nav>;
}
export function Intro({
  node,
  app,
  heading,
  description,
}: {
  node: ContainerNode;
  app: Application;
  heading?: string;
  description?: string;
}) {
  return (
    <div className="ox-intro">
      <nav className="ox-crumb" aria-label="Breadcrumb">
        <a href={"../../index.html#app-" + app.id}>{app.name}</a>
        <span aria-hidden="true">/</span>
        {heading ? (
          <a href="index.html">{node.title}</a>
        ) : (
          <span>{node.group}</span>
        )}
      </nav>
      <h1>{heading ?? node.title}</h1>
      <p>{description ?? node.description}</p>
    </div>
  );
}
