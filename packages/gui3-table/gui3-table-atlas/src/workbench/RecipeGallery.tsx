import { useState } from "react";
import { recipes } from "./catalog";
import { snapshots } from "../generated/files";
import { decisions, optionInfo } from "./decision/options";
import { Codicon } from "./Codicon";
type Recipe = (typeof recipes)[number];
export function RecipeGallery({
  items,
  open,
  night,
}: {
  items: Recipe[];
  open: (id: string) => void;
  night: boolean;
}) {
  const [task, setTask] = useState("inspect"),
    [selection, select] = useState("survey-inventory");
  const decision = decisions.find((d) => d.id === task)!;
  const searching = items.length !== recipes.length;
  const options = searching
    ? items
    : decision.choices.map((id) => recipes.find((r) => r.id === id)!);
  const chosen = options.find((r) => r.id === selection) || options[0];
  return (
    <section className="decision">
      <div className="doc-heading">
        <Codicon name="layout" size={22} />
        <h1>Choose a table</h1>
      </div>
      <p>Compare patterns by task, then try the one that fits your workflow.</p>
      <div className="decision-tasks" aria-label="Workflow">
        {decisions.map((d) => (
          <button
            key={d.id}
            disabled={searching}
            aria-pressed={task === d.id && !searching}
            onClick={() => {
              setTask(d.id);
              select(d.choices[0]);
            }}
          >
            {d.label}
          </button>
        ))}
      </div>
      <div className="section-title">
        <h2>{searching ? "Matching options" : decision.question}</h2>
        <span>{options.length} options</span>
      </div>
      <div className="comparison-wrap">
        <table className="comparison">
          <thead>
            <tr>
              <th scope="col">Pattern</th>
              <th scope="col">Choose when you need to…</th>
              <th scope="col">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {options.map((r) => (
              <tr
                key={r.id}
                data-current={r.id === chosen?.id}
                onClick={() => select(r.id)}
              >
                <th scope="row">
                  <label>
                    <input
                      type="radio"
                      name="recipe-option"
                      checked={r.id === chosen?.id}
                      onChange={() => select(r.id)}
                    />
                    <Codicon name={optionInfo[r.id].icon} />
                    {r.name}
                  </label>
                </th>
                <td>{optionInfo[r.id].fit}</td>
                <td>{optionInfo[r.id].cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {chosen ? (
        <>
          <div className="section-title preview-title">
            <div>
              <Codicon name="preview" />
              <h2>{chosen.name}</h2>
              <small>Preview</small>
            </div>
            <button className="primary" onClick={() => open(chosen.id)}>
              <Codicon name="play" />
              Play example
            </button>
          </div>
          <div
            className="decision-sample"
            tabIndex={0}
            aria-label={chosen.name + " read-only preview. Scroll to see more."}
          >
            <div
              inert
              className="ta-example"
              data-look={chosen.look}
              data-night={night}
              data-density="default"
              dangerouslySetInnerHTML={{
                __html: snapshots[chosen.id].Baseline.html,
              }}
            />
          </div>
          <p className="try-line">
            <b>Try in the live example</b> {chosen.try}
          </p>
        </>
      ) : (
        <p>No matching tables. Clear the explorer search to see all options.</p>
      )}
    </section>
  );
}
