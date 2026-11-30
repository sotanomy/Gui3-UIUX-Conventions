import { Icon } from "../../components/Icon";
import { containers } from "../../catalog";
import type { ContainerPageProps } from "./types";
type Props = Pick<ContainerPageProps, "node" | "onNavigate">;
export function RelatedContainers(p: Props) {
  const { node } = p;
  return (
    <>
      {node.related?.length ? (
        <div className="related-section">
          <h3>Related containers</h3>
          <div>
            {node.related
              .map((id) => containers.find((n) => n.id === id))
              .filter(Boolean)
              .map((n) => (
                <button
                  key={n!.id}
                  className="subtle-button"
                  onClick={() => p.onNavigate(n!.id)}
                >
                  <Icon name="symbol-class" />
                  {n!.title}
                </button>
              ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
