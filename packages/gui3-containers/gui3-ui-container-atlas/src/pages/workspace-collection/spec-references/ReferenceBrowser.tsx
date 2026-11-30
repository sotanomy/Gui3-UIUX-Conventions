import { useRef, type KeyboardEvent } from "react";
import {
  atlasCategories,
  atlasReferences,
} from "../../../catalog/reference-atlas";
import { Icon } from "../../../components/Icon";
import type { OpenSpecimen } from "../../adobe-collection/collection-model";
import { ReferenceDecision } from "./ReferenceDecision";
import type { OpenReferenceSpec } from "./ChooseTargetState";
import {
  emptyFilters,
  matchingReferences,
  readReferenceRoute,
  referenceRoute,
  type ReferenceFilters,
} from "./reference-route";
import "./reference-browser.css";

const statuses = [...new Set(atlasReferences.map((ref) => ref.status))];
const licenses = [...new Set(atlasReferences.map((ref) => ref.license))];
interface Props {
  route: string;
  onRouteChange: (route: string) => void;
  onOpen: OpenSpecimen;
  onDesignSpec?: OpenReferenceSpec;
}

export function ReferenceBrowser({
  route,
  onRouteChange,
  onOpen,
  onDesignSpec,
}: Props) {
  const { filters, id } = readReferenceRoute(route);
  const matches = matchingReferences(filters);
  const selected = matches.find((ref) => ref.id === id) ?? matches[0];
  const list = useRef<HTMLDivElement>(null);
  function update(patch: Partial<ReferenceFilters>) {
    const next = { ...filters, ...patch };
    const results = matchingReferences(next);
    const nextId =
      results.find((ref) => ref.id === selected?.id)?.id ?? results[0]?.id;
    onRouteChange(referenceRoute(next, nextId));
  }
  function choose(nextId: string) {
    onRouteChange(referenceRoute(filters, nextId));
  }
  function navigateList(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next: number;
    switch (event.key) {
      case "ArrowDown":
        next = Math.min(index + 1, matches.length - 1);
        break;
      case "ArrowUp":
        next = Math.max(index - 1, 0);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = matches.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    choose(matches[next].id);
    list.current?.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  }

  const hasFilters = Object.values(filters).some(Boolean);
  return (
    <section className="ref-browser" aria-labelledby="ref-browser-title">
      <div className="ref-browser-title">
        <h2 id="ref-browser-title">Spec references</h2>
        <span role="status">
          {matches.length} of {atlasReferences.length} apps
        </span>
        <a
          className="ref-guide"
          href="https://docs.google.com/document/d/1B6eXOHFS5xvsvrtl38uuxpQpdv3YROE6P-PfPBQwluI/edit"
          target="_blank"
          rel="noreferrer"
        >
          Design spec guide <Icon name="link-external" />
        </a>
      </div>
      <div className="ref-tools">
        <label className="ref-search">
          Find a pattern
          <span>
            <Icon name="search" />
            <input
              type="search"
              value={filters.query}
              placeholder="App, behavior, or decision"
              onChange={(event) => update({ query: event.target.value })}
            />
          </span>
        </label>
        <label>
          Category
          <select
            value={filters.category}
            onChange={(e) => update({ category: e.target.value })}
          >
            <option value="">All categories</option>
            {atlasCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          License model
          <select
            value={filters.license}
            onChange={(e) => update({ license: e.target.value })}
          >
            <option value="">All models</option>
            {licenses.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Product status
          <select
            value={filters.status}
            onChange={(e) => update({ status: e.target.value })}
          >
            <option value="">All statuses</option>
            {statuses.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Specimen coverage
          <select
            value={filters.coverage}
            onChange={(e) => update({ coverage: e.target.value })}
          >
            <option value="">All references</option>
            <option value="specimen">With atlas specimen</option>
            <option value="reference">Reference only</option>
          </select>
        </label>
        {hasFilters && (
          <button
            type="button"
            className="ref-clear"
            onClick={() => update(emptyFilters)}
          >
            Clear filters
          </button>
        )}
      </div>
      {selected ? (
        <div className="ref-panels">
          <div
            className="ref-options"
            role="listbox"
            aria-label="Matching app references"
            ref={list}
          >
            {matches.map((ref, index) => (
              <button
                key={ref.id}
                type="button"
                role="option"
                aria-selected={selected.id === ref.id}
                tabIndex={selected.id === ref.id ? 0 : -1}
                onKeyDown={(event) => navigateList(event, index)}
                onClick={() => choose(ref.id)}
              >
                <Icon name={ref.example ? "window" : "book"} />
                <span>{ref.name}</span>
              </button>
            ))}
          </div>
          <label className="ref-small-select">
            Matching apps
            <select
              value={selected.id}
              onChange={(event) => choose(event.target.value)}
            >
              {matches.map((ref) => (
                <option key={ref.id} value={ref.id}>
                  {ref.name}
                </option>
              ))}
            </select>
          </label>
          <ReferenceDecision
            key={selected.id}
            reference={selected}
            onOpen={onOpen}
            onDesignSpec={onDesignSpec}
          />
        </div>
      ) : (
        <p className="ref-empty">No app references match these filters.</p>
      )}
    </section>
  );
}
