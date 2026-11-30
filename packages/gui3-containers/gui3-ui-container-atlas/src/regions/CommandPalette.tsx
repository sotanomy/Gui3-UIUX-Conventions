import { applications } from "../catalog";
import type { ContainerNode } from "../catalog/types";
import { Icon } from "../components/Icon";

interface CommandPaletteProps {
  query: string;
  index: number;
  results: ContainerNode[];
  onQuery: (value: string) => void;
  onIndex: (index: number) => void;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function CommandPalette({
  query,
  index,
  results,
  onQuery,
  onIndex,
  onSelect,
  onClose,
}: CommandPaletteProps) {
  return (
    <div
      className="palette-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="command-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search UI containers"
        onKeyDown={(event) => {
          if (event.key === "Tab") {
            const elements = Array.from(
              event.currentTarget.querySelectorAll<HTMLElement>("input,button"),
            );
            const focused = elements.indexOf(
              document.activeElement as HTMLElement,
            );
            event.preventDefault();
            elements[
              (focused + (event.shiftKey ? -1 : 1) + elements.length) %
                elements.length
            ]?.focus();
          }
          if (event.key === "ArrowDown") {
            event.preventDefault();
            onIndex(Math.min(results.length - 1, index + 1));
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            onIndex(Math.max(0, index - 1));
          }
          if (event.key === "Enter" && results[index])
            onSelect(results[index].id);
        }}
      >
        <div className="palette-input">
          <Icon name="search" />
          <input
            autoFocus
            aria-label="Search all containers"
            aria-activedescendant={
              results[index] ? `result-${results[index].id}` : undefined
            }
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search by container, app, or pattern…"
          />
          <button
            className="icon-button"
            aria-label="Close search"
            onClick={onClose}
          >
            <kbd>Esc</kbd>
          </button>
        </div>
        <div className="palette-caption">
          CONTAINERS <span>{results.length} results</span>
        </div>
        <div className="palette-results">
          {results.map((node, resultIndex) => (
            <button
              key={node.id}
              id={`result-${node.id}`}
              className={resultIndex === index ? "selected" : ""}
              onMouseEnter={() => onIndex(resultIndex)}
              onClick={() => onSelect(node.id)}
            >
              <Icon
                name={applications.find((app) => app.id === node.app)!.icon}
              />
              <div>
                <strong>{node.title}</strong>
                <span>
                  {applications.find((app) => app.id === node.app)!.name} /{" "}
                  {node.group}
                </span>
              </div>
              <small>{node.states.length} states</small>
              <Icon name="enter" />
            </button>
          ))}
          {!results.length && (
            <p className="palette-empty">
              No containers found. Try “toolbar”, “Slack”, or “waveform”.
            </p>
          )}
        </div>
        <footer>
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> to navigate
          </span>
          <span>
            <kbd>Enter</kbd> to open
          </span>
        </footer>
      </section>
    </div>
  );
}
