import {
  atlasReferences,
  referencesForContainer,
  type AtlasReference,
} from "../../catalog/reference-atlas";
import { Icon } from "../../components/Icon";

interface Props {
  nodeId: string;
  selected: readonly string[];
  requestedReferenceId?: string;
  canUseExample: boolean;
  useExample: (reference: AtlasReference) => void;
  choose: (id: string, selected: boolean) => void;
}

export function ReferencePicker({
  nodeId,
  selected,
  requestedReferenceId,
  choose,
  canUseExample,
  useExample,
}: Props) {
  const candidates = atlasReferences.filter((r) => !selected.includes(r.id));
  const related = new Set(referencesForContainer(nodeId).map((r) => r.id));
  const suggested = candidates.find((r) => r.id === requestedReferenceId);
  const groups = [
    ["Related to this container", candidates.filter((r) => related.has(r.id))],
    ["Other atlas references", candidates.filter((r) => !related.has(r.id))],
  ] as const;
  return (
    <section className="ds-references" aria-labelledby="ds-ref-title">
      <div className="ds-field-heading">
        <h3 id="ds-ref-title">Design references</h3>
        <label>
          <span className="ds-sr-only">Add a design reference</span>
          <select
            value=""
            disabled={!candidates.length}
            onChange={(e) => {
              if (e.target.value) choose(e.target.value, true);
            }}
          >
            <option value="">
              {candidates.length ? "Add reference…" : "All references added"}
            </option>
            {groups.map(
              ([label, items]) =>
                items.length > 0 && (
                  <optgroup label={label} key={label}>
                    {items.map((r) => (
                      <option value={r.id} key={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                ),
            )}
          </select>
        </label>
      </div>
      {suggested && (
        <div className="ds-reference-suggestion">
          <span>From the comparison matrix</span>
          <button
            className="subtle-button"
            type="button"
            onClick={() => choose(suggested.id, true)}
          >
            <Icon name="add" />
            Add {suggested.name}
          </button>
        </div>
      )}
      {selected.length ? (
        <ul className="ds-selected-refs">
          {selected.map((id) => {
            const ref = atlasReferences.find((r) => r.id === id);
            return (
              <li key={id}>
                <div>
                  {ref ? (
                    <>
                      <a
                        href={ref.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {ref.name} <Icon name="link-external" />
                      </a>
                      <p>{ref.observation}</p>
                      {ref.status === "Discontinued" && (
                        <small className="ds-muted">
                          Historical product reference
                        </small>
                      )}
                      <details className="ds-example">
                        <summary>Example proposal</summary>
                        <p>
                          <strong>Decision</strong> {ref.decision}
                        </p>
                        <p>
                          <strong>Acceptance</strong> {ref.acceptance}
                        </p>
                        <a
                          href={ref.matrixUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Comparison matrix · row {ref.sourceRow}
                        </a>
                        {canUseExample && (
                          <button
                            type="button"
                            className="subtle-button"
                            onClick={() => useExample(ref)}
                          >
                            Use example in empty fields
                          </button>
                        )}
                      </details>
                    </>
                  ) : (
                    <span>{id} (removed from the catalog)</span>
                  )}
                </div>
                <button
                  className="icon-button"
                  type="button"
                  aria-label={"Remove " + (ref?.name ?? id) + " reference"}
                  title="Remove reference"
                  onClick={() => choose(id, false)}
                >
                  <Icon name="close" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="ds-muted">No comparison references selected.</p>
      )}
    </section>
  );
}
