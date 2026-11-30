import { useColorTheme } from "../../theme/color-theme";
import { containers } from "../../catalog";
import { Icon } from "../../components/Icon";
import { isStandalone, staticStateUrl } from "../../lib/release-files";

export function TemplateList({
  onOpen,
}: {
  onOpen: (id: string, state?: string) => void;
}) {
  const theme = useColorTheme();
  const nodes = containers.filter((node) => node.app === "atlas-templates");
  return (
    <section className="template-list" aria-label="Starter templates">
      <div className="template-section-title">
        <h2>Starter templates</h2>
        <span>{nodes.length} templates</span>
      </div>
      {nodes.map((node) => (
        <div className="template-row" key={node.id}>
          <h3>
            <button onClick={() => onOpen(node.id, node.states[0].id)}>
              {node.title}
            </button>
          </h3>
          <p>{node.description}</p>
          <div className="template-state-links">
            {node.states.map((state) => (
              <button
                key={state.id}
                title={state.description}
                onClick={() => onOpen(node.id, state.id)}
              >
                <Icon name="symbol-enum-member" />
                {state.label}
              </button>
            ))}
            <a href={staticStateUrl(node.id, node.states[0].id, theme)}>
              <Icon name="file-code" />
              {isStandalone() ? "Open published HTML" : "Open HTML"}
            </a>
          </div>
        </div>
      ))}
    </section>
  );
}
