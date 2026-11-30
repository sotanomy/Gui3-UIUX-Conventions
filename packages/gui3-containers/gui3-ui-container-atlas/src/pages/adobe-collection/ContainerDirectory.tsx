import { useState } from "react";
import { Icon } from "../../components/Icon";
import { ProductMark } from "./ProductMark";
import {
  adobeNodes,
  evidenceLink,
  presentProducts,
  productStyle,
  type OpenSpecimen,
  type ProductKey,
} from "./collection-model";

export function ContainerDirectory({ onOpen }: { onOpen: OpenSpecimen }) {
  const [product, setProduct] = useState<ProductKey | "all">("all");
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const visible = adobeNodes.filter(
    (node) =>
      (product === "all" || node.app === product) &&
      (!term ||
        [
          node.title,
          node.description,
          node.group,
          node.pattern,
          productStyle[node.app as ProductKey].name,
          ...node.elements.map((el) => el.name),
          ...node.states.map((s) => s.label),
        ]
          .join(" ")
          .toLowerCase()
          .includes(term)),
  );
  return (
    <section className="ac-directory" aria-labelledby="ac-directory-title">
      <div className="ac-directory-head">
        <h2 id="ac-directory-title">Container library</h2>
        <label className="ac-search">
          <Icon name="search" />
          <input
            aria-label="Search Adobe containers"
            placeholder="Filter containers…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              aria-label="Clear Adobe search"
              onClick={() => setQuery("")}
            >
              <Icon name="close" />
            </button>
          )}
        </label>
      </div>
      <div
        className="ac-products"
        role="group"
        aria-label="Filter Adobe library by product"
      >
        <button
          aria-pressed={product === "all"}
          onClick={() => setProduct("all")}
        >
          All
        </button>
        {presentProducts.map((key) => (
          <button
            key={key}
            aria-pressed={product === key}
            onClick={() => setProduct(key)}
          >
            <ProductMark product={key} />
            {productStyle[key].name}
          </button>
        ))}
      </div>
      <div className="ac-directory-meta" role="status">
        {visible.length} {visible.length === 1 ? "container" : "containers"}
      </div>
      {visible.length ? (
        <div
          className="ac-directory-table"
          role="table"
          aria-label="Adobe containers"
        >
          <div className="ac-directory-columns" role="row">
            <span role="columnheader">Container</span>
            <span role="columnheader">Product</span>
            <span role="columnheader">States</span>
            <span role="columnheader">Evidence</span>
          </div>
          {visible.map((node) => {
            const evidence = evidenceLink(node);
            return (
              <div className="ac-directory-row" key={node.id} role="row">
                <div role="cell">
                  <button
                    className="ac-node-link"
                    onClick={() => onOpen(node.id)}
                    aria-label={`Open ${productStyle[node.app as ProductKey].name} ${node.title}`}
                  >
                    <Icon
                      name={
                        node.pattern === "dialog"
                          ? "window"
                          : node.pattern === "menu"
                            ? "list-selection"
                            : node.pattern === "toolbar"
                              ? "layout-menubar"
                              : "layout-panel"
                      }
                    />
                    <span>{node.title}</span>
                  </button>
                </div>
                <span className="ac-node-product" role="cell">
                  <ProductMark product={node.app} />
                  {productStyle[node.app as ProductKey].name}
                </span>
                <span className="ac-node-states" role="cell">
                  {node.states.length}
                </span>
                <span role="cell" className="ac-source-cell">
                  <a
                    className="ac-evidence"
                    href={evidence.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${evidence.label} for ${node.title}`}
                  >
                    {evidence.label}
                    <Icon name="link-external" />
                  </a>
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="ac-empty">
          <span>No containers match these filters.</span>
          <button
            className="subtle-button"
            onClick={() => {
              setProduct("all");
              setQuery("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
