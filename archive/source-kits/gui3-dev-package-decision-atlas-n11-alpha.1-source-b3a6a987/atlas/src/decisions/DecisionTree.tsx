import { DevHandoff } from "./DevHandoff.js";
import { useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import type { Scenario } from "../scenario-types.js";
import { ReviewJourneys } from "../journeys/ReviewJourneys.js";
import { Acceptance } from "./PackageDirectory.js";
import { ancestorIds, decisionHash, decisionTree, packageHash, packageNode, questionById, resultById } from "./model.js";
import type { DecisionResult } from "./model.js";
import "./decisions.css";

type FollowDecision = (hash:string, origin:string)=>void;
function ResultPanel({result,scenarios,follow}:{result:DecisionResult;scenarios:Scenario[];follow:FollowDecision}) {
  const fixture = scenarios.find(item=>item.id === result.scenarioId);
  const owner = packageNode(result.packages[0]);
  const review = owner?.review;
  const container = review?.scenarios.find(item => item.id === result.containerReview);
  function open(event:MouseEvent<HTMLAnchorElement>,hash:string) {
    if(event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey) return;
    event.preventDefault();
    follow(hash,result.id);
  }
  return <div className="decision-result">
    <p className="decision-summary">{result.reason}</p>
    <div className="decision-owners">{result.packages.map((id,index)=>{
      const node=packageNode(id);
      return <div key={id}><span>{index===0?"Owner":"Works with"}</span><a href={packageHash(id)} onClick={event=>open(event,packageHash(id))}>{id} · {node?.title}</a>
        {node && <span className="decision-meta">{node.status}{node.version ? " · "+node.version : ""}</span>}</div>;
    })}</div>
    {fixture && <section className="decision-specimen" aria-label="Review scenario">
      <h3>{result.exampleKind==="related" ? "Related GUI3 scenario" : "Review scenario"}</h3>
      <a href={"#case="+fixture.id} onClick={event=>open(event,"#case="+fixture.id)}>{fixture.title}</a>
      <dl className="decision-facts"><div><dt>Try</dt><dd>{fixture.task}</dd></div><div><dt>Expected</dt><dd>{fixture.expected}</dd></div></dl>
    </section>}
    {container && review && <section className="decision-specimen" aria-label="Container review">
      <h3>N07 Container Atlas</h3>
      <a href={review.file+"#"+container.id}>{container.label}</a>
    </section>}
    {result.id === "static-preview-scroll" && <nav className="decision-source-links" aria-label="Current N07 review">
        <a href="?atlas=n07-review#preview">Try the corrected keyboard-scroll preview</a>
        <a href="https://drive.google.com/file/d/1QXnqreSYmMBASBRZ1uEazjJ9hppX8t7o/view?usp=drivesdk" target="_blank" rel="noopener noreferrer">Review patches and verification</a>
      </nav>}
    {owner?.engineReview && <nav className="decision-source-links" aria-label="Engine review">
      <a href={owner.engineReview.file}>{owner.engineReview.label}</a>
      {owner.id === "N11" && <><a href="?atlas=n10-n11">Try N10 chart detail with N11</a><a href="https://drive.google.com/file/d/1GzzEZUS4f1POwabInySOASK7NfavH8e7/view">Chart recipe registry</a></>}
    </nav>}
    {owner?.devReview && <nav className="decision-source-links" aria-label="Tree review">
      <a href={owner.devReview.file}>{owner.devReview.label}</a>
      <a href={owner.devReview.scale}>Review the 50,000-node tree</a>
      <a href={owner.artifactUrl} target="_blank" rel="noopener noreferrer">N08 Dev candidate downloads</a>
    </nav>}
    {(owner?.id === "N08" || owner?.id === "N09") && <DevHandoff owner={owner.id}/>}
    {owner?.id === "N13" && <nav className="decision-source-links" aria-label="QA review">
      <a href="?atlas=n13">Open the archived N13 QA Atlas</a>
      <a href="https://drive.google.com/file/d/1QXnqreSYmMBASBRZ1uEazjJ9hppX8t7o/view?usp=drivesdk" target="_blank" rel="noopener noreferrer">Current compatibility review and source corrections</a>
    </nav>}
    {owner && !container && (!fixture || result.exampleKind==="related") && <Acceptance node={owner} scenarios={scenarios} showCase={false}/>}
    {owner && <nav className="decision-source-links" aria-label="Decision source"><a href={owner.sourceUrl} target="_blank" rel="noopener noreferrer">{owner.id} specification</a></nav>}
  </div>;
}
export function DecisionTree({step,scenarios,follow}:{step:string;scenarios:Scenario[];follow:FollowDecision}) {
  const question=questionById(step), result=resultById(step);
  const parents=ancestorIds(step), parentId=parents.at(-1);
  const heading=useRef<HTMLHeadingElement>(null);
  const first=useRef(true);
  useEffect(()=>{
    if(!first.current) heading.current?.focus();
    first.current=false;
  },[step]);
  return <section className="decision-workspace" aria-labelledby="decision-heading">
    <div className="decision-breadcrumb">
      {parentId ? <><a href={decisionHash(parentId)}>Back one step</a><a href="#decisions">Start over</a></> : step!==decisionTree.root && <a href="#decisions">Start over</a>}
      <a href="#packages">Package directory</a>
    </div>
    {parents.length>0 && <ol className="decision-trail" aria-label="Decision path">{parents.map((id,index)=>{
      const next=parents[index+1]??step;
      const label=questionById(id)?.options.find(option=>option.to===next)?.label;
      return <li key={id}><a href={decisionHash(id)}>{label}</a></li>;
    })}</ol>}
    <header className="decision-heading"><h2 id="decision-heading" tabIndex={-1} ref={heading}>{question?.title ?? result?.title ?? "Unknown decision"}</h2></header>
    {question && <nav className="decision-choices" aria-label="Decision choices">{question.options.map(option=>
      <a href={decisionHash(option.to)} key={option.to}>{option.label}</a>)}</nav>}
    {result && <ResultPanel result={result} scenarios={scenarios} follow={follow}/>}
    {step===decisionTree.root && <ReviewJourneys/>}
  </section>;
}
