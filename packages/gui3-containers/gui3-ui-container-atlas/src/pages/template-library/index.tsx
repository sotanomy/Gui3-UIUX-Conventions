import { isStandalone, staticCatalogRoot } from "../../lib/release-files";
import { useColorTheme } from "../../theme/color-theme";
import { Icon } from "../../components/Icon";
import { ReleaseDownloads } from "./ReleaseDownloads";
import { TemplateList } from "./TemplateList";
import "./template-library.css";

export function TemplateLibrary({
  onOpen,
}: {
  onOpen: (id: string, state?: string) => void;
}) {
  const theme = useColorTheme();
  return (
    <article className="template-library">
      <header>
        <div className="template-crumb">
          <Icon name="library" />
          UI Container Atlas
        </div>
        <h1>Templates &amp; downloads</h1>
        <p>
          Choose a template to extend, or open a generated state to review its
          UI.
        </p>
      </header>
      <ReleaseDownloads />
      <a className="static-index-link" href={`${staticCatalogRoot(theme)}/index.html`}>
        <Icon name="list-tree" />
        {isStandalone() ? "Browse the published HTML catalog" : "Browse the generated HTML catalog"}
      </a>
      <TemplateList onOpen={onOpen} />
      <section className="template-build">
        <h2>Add a template</h2>
        <p>
          In the extracted source folder, give your template a unique name. The
          scaffold registers it in the explorer and the HTML export.
        </p>
        <pre>
          <code>
            {"npm ci\nnpm run template:new -- signal-decoder\nnpm run build"}
          </code>
        </pre>
        <p>
          Edit its files under <code>src/templates/signal-decoder/</code>. The
          build writes the workbench to <code>dist/</code>, the static pages to{" "}
          <code>dist/html/</code>, and the downloads to{" "}
          <code>dist/downloads/</code>.
        </p>
      </section>
    </article>
  );
}
