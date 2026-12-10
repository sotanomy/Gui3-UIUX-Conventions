import { DevHandoff } from "./DevHandoff.js";
import { useState } from "react";
import { Input } from "@gui3/primitives";
import { packageMatrix, packageHash, packageNode, decisionHash, resultById } from "./model.js";
import type { PackageNode } from "./model.js";
import type { Scenario } from "../scenario-types.js";

function DependencyGroup({kind,ids}:{kind:string;ids:string[]}) {
  return ids.length ? <div className="decision-dependency"><dt>{kind}</dt><dd>{ids.map(id=>
    <a href={packageHash(id)} key={id}>{id} {packageNode(id)?.title}</a>
  )}</dd></div> : null;
}

export function Acceptance({node,scenarios,showCase=true}:{node:PackageNode;scenarios:Scenario[];showCase?:boolean}) {
  const acceptance = node.acceptance;
  const example = scenarios.find(s=>s.id===acceptance.scenarioId);
  return <section className="decision-acceptance" aria-label="Acceptance scenario">
    <h3>Acceptance scenario</h3>
    <dl className="decision-facts">
      <div><dt>Try</dt><dd>{acceptance.task}</dd></div>
      <div><dt>Expected</dt><dd>{acceptance.expected}</dd></div>
      <div><dt>Evidence</dt><dd>{acceptance.evidence}</dd></div>
    </dl>
    {showCase && example && <a href={"#case="+example.id}>Open related fixture · {example.title}</a>}
  </section>;
}

function NpmRanges({kind,ranges,optional=[]}:{kind:string;ranges:Partial<Record<string,string>>;optional?:string[]}) {
  const entries = Object.entries(ranges);
  return entries.length ? <div><dt>{kind}</dt><dd>{entries.map(([name,range])=><div key={name}><code>{name} {range}</code>{optional.includes(name)?" (optional)":""}</div>)}</dd></div> : null;
}
export function PackageDetail({node,scenarios,origin}:{node:PackageNode|undefined;scenarios:Scenario[];origin?:string}) {
  const result = origin ? resultById(origin) : undefined;
  if(!node) return <section className="decision-workspace"><h2>Unknown package</h2><a href="#packages">Package directory</a></section>;
  const deps=node.dependencies;
  const npm=node.npm;
  const review=node.review;
  const reference=packageMatrix.references.find(item=>item.title===node.referenceTitle);
  return <section className="decision-workspace" aria-labelledby="package-heading">
    <div className="decision-breadcrumb">{result && <a href={decisionHash(result.id)}>Back to decision</a>}<a href="#packages">Package directory</a></div>
    <header className="decision-heading"><h2 id="package-heading" tabIndex={-1}>{node.id} · {node.title}</h2><span className="decision-meta">{node.status}{node.version ? " · "+node.version : ""}</span></header>
    <p className="decision-package-id">{node.name}</p><p className="decision-summary">{node.summary}</p>
    <nav className="decision-source-links" aria-label="Package sources"><a href={node.sourceUrl} target="_blank" rel="noopener noreferrer">Package specification</a>
      {node.artifactUrl && <a href={node.artifactUrl} target="_blank" rel="noopener noreferrer">Development or release artifact</a>}</nav>
    {review && <section className="decision-subsection" aria-label="Container review scenarios">
      <h3>N07 Container Atlas</h3>
      <nav className="decision-source-links" aria-label="Container scenarios">{review.scenarios.map(item=>
        <a key={item.id} href={review.file+"#"+item.id}>{item.label}</a>
      )}</nav>
      <nav className="decision-source-links" aria-label="Current N07 review">
        <a href="?atlas=n07-review#preview">Try the corrected keyboard-scroll preview</a>
        <a href="https://drive.google.com/file/d/1QXnqreSYmMBASBRZ1uEazjJ9hppX8t7o/view?usp=drivesdk" target="_blank" rel="noopener noreferrer">Review patches and verification</a>
      </nav>
      <p><a href={review.historicalUrl}>{review.historicalLabel}</a></p>
    </section>}
    {node.engineReview && <nav className="decision-source-links" aria-label="Engine review">
      <a href={node.engineReview.file}>{node.engineReview.label}</a>
      {node.id === "N11" && <><a href="?atlas=n10-n11">Try N10 chart detail with N11</a><a href="https://drive.google.com/file/d/1GzzEZUS4f1POwabInySOASK7NfavH8e7/view">Chart recipe registry</a></>}
    </nav>}
    {node.devReview && <section className="decision-subsection"><h3>Dev tree scenarios</h3>
      <nav className="decision-source-links" aria-label="Tree review">
        <a href={node.devReview.file}>{node.devReview.label}</a>
        <a href={node.devReview.scale}>Review the 50,000-node tree</a>
      </nav></section>}
    {(node.id === "N08" || node.id === "N09") && <DevHandoff owner={node.id} details/>}
    {node.id === "N13" && <section className="decision-subsection"><h3>QA review</h3>
      <nav className="decision-source-links" aria-label="QA evidence"><a href="?atlas=n13">Open the archived N13 QA Atlas</a>
        <a href="https://drive.google.com/file/d/1QXnqreSYmMBASBRZ1uEazjJ9hppX8t7o/view?usp=drivesdk" target="_blank" rel="noopener noreferrer">Current compatibility review and source corrections</a>
        <a href="https://docs.google.com/document/d/1jjeajQ0ObevYVNNPG8pTkWzvzUgxHB2MRwj3nDbchTA/edit?usp=drivesdk" target="_blank" rel="noopener noreferrer">Original Chromium run</a></nav></section>}
    {reference && <section className="decision-subsection"><h3>Reference release</h3><a href={reference.url} target="_blank" rel="noopener noreferrer">{reference.title} · {reference.version}</a><p>{reference.note}</p></section>}
    <div className="decision-detail-grid">
      <section className="decision-subsection"><h3>Architecture</h3><dl className="decision-facts">
        <DependencyGroup kind="Runtime" ids={deps.runtime}/><DependencyGroup kind="Peers" ids={deps.peer}/><DependencyGroup kind="Development" ids={deps.dev}/>
        {!deps.runtime.length&&!deps.peer.length&&!deps.dev.length&&<div><dt>Dependencies</dt><dd>None declared in the node graph.</dd></div>}
        <div><dt>Release gates</dt><dd>{node.gates.join(", ") || "See package specification"}</dd></div>
      </dl><a href={node.manifestUrl} target="_blank" rel="noopener noreferrer">Node manifest</a>
      {npm && <><h3 className="decision-npm-title">Installable package</h3><dl className="decision-facts">
        <div><dt>Package</dt><dd><code>{npm.name}@{npm.version}</code></dd></div>
        <NpmRanges kind="Runtime" ranges={npm.dependencies}/><NpmRanges kind="Peer ranges" ranges={npm.peerDependencies} optional={npm.optionalPeers}/>
      </dl></>}
      </section>
      <Acceptance node={node} scenarios={scenarios}/>
    </div>
  </section>;
}

export function PackageDirectory() {
  const [query,setQuery] = useState("");
  const term=query.trim().toLowerCase();
  const nodes=packageMatrix.nodes.filter(node=>[node.id,node.name,node.title,node.status,node.version,node.summary].join(" ").toLowerCase().includes(term));
  return <section className="decision-workspace" aria-labelledby="directory-heading">
    <div className="decision-breadcrumb"><a href="#decisions">Decision tree</a></div>
    <header className="decision-heading"><h2 id="directory-heading" tabIndex={-1}>Package directory</h2><span className="decision-meta">{nodes.length} of {packageMatrix.nodes.length} nodes</span></header>
    <p className="decision-summary">N08 Tree, N09 Forms and N10 Table are available in Dev. Use the <a href={packageMatrix.sources.releaseIndex} target="_blank" rel="noopener noreferrer">Latest Standard release index</a> for the published baseline.</p>
    <div className="decision-directory-tools"><label>Find a node<Input type="search" value={query} onCommand={command=>setQuery(command.value)} placeholder="Name, node, status or role"/></label></div>
    <div className="decision-directory"><div className="decision-directory-head" aria-hidden="true"><span>Node</span><span>Package</span><span>Version and status</span></div>
      {nodes.map(node=><a className="decision-directory-row" href={packageHash(node.id)} key={node.id}>
        <span className="decision-node-id">{node.id}</span><span className="decision-directory-name"><strong>{node.title}</strong><span>{node.name}</span></span>
        <span className="decision-node-version">{node.version && <strong>{node.version} </strong>}{node.status}</span>
      </a>)}
      {!nodes.length&&<p className="decision-summary">No matching packages.</p>}
    </div>
    <section className="decision-subsection"><h3>Reference releases</h3>
      <ul className="decision-references">{packageMatrix.references.map(reference=><li key={reference.title}><a href={reference.url} target="_blank" rel="noopener noreferrer">{reference.title} · {reference.version}</a></li>)}</ul>
    </section>
    <nav className="decision-source-links" aria-label="Release sources"><a href={packageMatrix.sources.releaseIndex} target="_blank" rel="noopener noreferrer">Release index</a><a href={packageMatrix.sources.plan} target="_blank" rel="noopener noreferrer">Delivery plan</a></nav>
  </section>;
}
