import {useState} from "react";
import {Select} from "@gui3/primitives";
import {journeys} from "./review-journeys.js";
import "./review-journeys.css";

export function ReviewJourneys() {
  const [id, setId] = useState(journeys[0].id);
  const journey = journeys.find(item => item.id === id) ?? journeys[0];
  return <details className="review-journeys">
    <summary>Cross-package scenarios</summary>
    <label className="journey-picker">Review journey
      <Select aria-label="Review journey" value={journey.id} onCommand={event => setId(event.value)}>
        {journeys.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </Select>
    </label>
    <p>{journey.outcome}</p>
    <div className="journey-owners" aria-label="Package owners">
      {journey.owners.map(owner => <a key={owner} href={'#package=' + owner}>{owner}</a>)}
    </div>
    <p className="journey-note">Steps open in a new tab so you can keep your place. Each live case starts with its own example data.</p>
    <ol>
      {journey.steps.map(step => <li key={step.target} data-testid="journey-step">
        <span className="journey-kind">{step.target.startsWith("case=") ? "Live case" : "Package handoff"}</span>
        <a href={"#" + step.target} target="_blank" rel="noopener">{step.link}</a>
        <p>{step.check}</p>
      </li>)}
    </ol>
  </details>;
}
