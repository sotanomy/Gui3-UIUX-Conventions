import { isWorkspaceApp } from "../../catalog/workspaces/applications";
import { hasImplementationSource } from "../../catalog/workspaces/evidence";
import { isAdobeApp } from "../../catalog/adobe/applications";
import { SourceTracePanel } from "./SourceTracePanel";
import { Icon } from "../../components/Icon";
import type { ContainerPageProps } from "./types";
type Props = Pick<ContainerPageProps, "node">;
export function ContainerSources(p: Props) {
  const { node } = p;
  return (
    <>
      <div className="section-heading">
        <div>
          <h2>Evidence & references</h2>
          <p>Review the original documentation alongside this specimen.</p>
        </div>
      </div>
      {node.details && <SourceTracePanel node={node} />}
      <div className="evidence-banner">
        <Icon name="verified" />
        <div>
          <h3>
            {node.evidence === "documented"
              ? "Container structure is documented"
              : "Curated reference pattern"}
          </h3>
          <p>
            State coverage and specimen geometry are authored for this
            collection. Upstream appearance can vary by version, platform,
            theme, and feature availability.
          </p>
        </div>
      </div>
      <div className="source-list">
        {node.sources.map((s, i) => (
          <a key={s.url + i} href={s.url} target="_blank" rel="noreferrer">
            <Icon name="link-external" />
            <div>
              <strong>{s.title}</strong>
              <span>{s.url}</span>
              {s.note && <p>{s.note}</p>}
            </div>
          </a>
        ))}
      </div>
      <div className="contract-panel">
        <h3>Review record</h3>
        <dl>
          <div>
            <dt>Reviewed</dt>
            <dd>{node.details?.reviewedAt || (isAdobeApp(node.app) || isWorkspaceApp(node.app) ? "25 November 2026" : "19 November 2026")}</dd>
          </div>
          <div>
            <dt>Reference type</dt>
            <dd>
              {node.details ? "Pinned implementation source and authored HTML specimen"
                : hasImplementationSource(node) ? "Inspected implementation files and authored HTML specimen"
                : node.app === "motiff" ? "Historical editor documentation and authored HTML specimen"
                : isAdobeApp(node.app) ? "Adobe desktop product documentation and authored HTML specimen"
                : "Published references and authored HTML specimen"}
            </dd>
          </div>
          <div>
            <dt>Parity</dt>
            <dd>
              Structural reference. Native app integration and exact pixel
              parity are outside this browser specimen.
            </dd>
          </div>
        </dl>
      </div>
    </>
  );
}
