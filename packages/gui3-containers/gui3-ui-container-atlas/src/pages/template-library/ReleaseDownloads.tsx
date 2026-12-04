import { Icon } from "../../components/Icon";
import { atlasVersion, releaseFile, releaseFilename } from "../../lib/release-files";

const packages = [
  {
    id: "standalone",
    title: "Single HTML file",
    description: "Open the interactive atlas directly in a browser. All four themes, three densities, specimens and the icon font are embedded.",
    icon: "browser",
    action: "Download built HTML",
  },
  {
    id: "source",
    title: "Generator source",
    description:
      "Edit the React specimens, state definitions, element contracts and page generator.",
    icon: "folder-library",
    action: "Download source ZIP",
  },
  {
    id: "html",
    title: "Offline HTML catalog",
    description:
      "Open html/index.html. Switch the current state between GitHub Light Default, One Dark Pro and both high-contrast themes.",
    icon: "file-code",
    action: "Download HTML ZIP",
  },
] as const;

export function ReleaseDownloads() {
  return (
    <section aria-label="Release packages" className="release-packages">
      {packages.map((bundle) => (
        <div className="release-package" key={bundle.id}>
          <div className="release-package-title">
            <Icon name={bundle.icon} />
            <h2>{bundle.title}</h2>
            <small>v{atlasVersion}</small>
          </div>
          <p>{bundle.description}</p>
          <a href={releaseFile(bundle.id)} download={releaseFilename(bundle.id)}>
            <Icon name="cloud-download" />
            {bundle.action}
          </a>
        </div>
      ))}
    </section>
  );
}
