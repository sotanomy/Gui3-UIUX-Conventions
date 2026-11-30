import { useLayoutEffect, useRef } from "react";
import type { ContainerNode } from "../../catalog/types";
import { ContainerSpecimen } from "../../components/specimens/ContainerSpecimen";
import { Icon } from "../../components/Icon";

interface Props {
  node: ContainerNode;
  state: string;
  choose: (id: string) => void;
}
const frameWidth = 600;

export function StateGallery({ node, state, choose }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const tiles =
      grid.current?.querySelectorAll<HTMLElement>(".state-thumbnail");
    if (!tiles?.length) return;
    const measure = (el: HTMLElement) =>
      el.style.setProperty(
        "--thumbnail-scale",
        String(el.clientWidth / frameWidth),
      );
    const observer = new ResizeObserver((entries) =>
      entries.forEach((entry) => measure(entry.target as HTMLElement)),
    );
    tiles.forEach((tile) => {
      measure(tile);
      observer.observe(tile);
    });
    return () => observer.disconnect();
  }, [node.id]);
  return (
    <section aria-labelledby="state-gallery-heading" className="state-gallery">
      <h2 id="state-gallery-heading">
        All states <small>{node.states.length}</small>
      </h2>
      <div className="state-gallery-grid" ref={grid}>
        {node.states.map((item) => (
          <article
            key={item.id}
            className="state-gallery-tile"
            data-current={item.id === state || undefined}
          >
            <div className="state-thumbnail" aria-hidden="true" inert>
              <div
                className="state-thumbnail-content"
                style={{ width: frameWidth }}
              >
                <ContainerSpecimen
                  node={node}
                  state={item.id}
                  inspect={false}
                  staticExport
                />
              </div>
            </div>
            <button
              type="button"
              className="state-gallery-select"
              aria-pressed={item.id === state}
              onClick={() => choose(item.id)}
            >
              <span>{item.label}</span>
              <Icon name={item.id === state ? "pass-filled" : "open-preview"} />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
