import { useCallback, useEffect, useState } from "react";
import { Button } from "@gui3/primitives";
import { Icon } from "@gui3/ux-core/icons";
import { scenarios, applications, controls } from "../catalog.js";
import type { AppReference } from "../scenario-types.js";
import { ScenarioBrowser } from "./ScenarioBrowser.js";
import { ScenarioCase } from "./ScenarioCase.js";
import type { Appearance } from "./ScenarioCase.js";
import { DecisionTree } from "../decisions/DecisionTree.js";
import { PackageDetail, PackageDirectory } from "../decisions/PackageDirectory.js";
import { decisionHash, decisionOrigin, decisionTree, packageNode } from "../decisions/model.js";
import { ApplicationAtlas } from "./ApplicationAtlas.js";
import { useReviews } from "./review-store.js";
import "./atlas-shell.css";

const displayOrder = Array.from(new Set(scenarios.map(scenario => scenario.group)))
  .flatMap(group => scenarios.filter(scenario => scenario.group === group));
const initialScenario = scenarios.find(scenario => scenario.id === "wf-trace-seek") ?? scenarios[0];

function readRoute() {
  if (window.location.hash === "#apps") return {view:"apps" as const, id:null};
  const params = new URLSearchParams(window.location.hash.slice(1));
  if (!location.hash || location.hash === "#decisions" || params.has("decision")) return {view:"decisions" as const, id:null, step:params.get("decision") ?? decisionTree.root};
  if (location.hash === "#packages") return {view:"packages" as const, id:null};
  if (params.has("package")) return {view:"package" as const, id:null, node:packageNode(params.get("package")!), from:decisionOrigin(location.hash)};
  const direct = applications.find(app => app.name === params.get("app"));
  if (direct) return {view:"scenarios" as const, id:direct.scenarioId, origin:direct};
  const id = params.get("case");
  const origin = applications.find(app => app.name === history.state?.gui3AtlasApp && app.scenarioId === id);
  return {view:"scenarios" as const,id:scenarios.find(s=>s.id===id)?.id ?? initialScenario.id,origin,from:decisionOrigin(location.hash)};
}
const caseHash = (id: string) => "#case=" + encodeURIComponent(id);

export function AtlasApp() {
  const [route,setRoute] = useState(readRoute);
  const [lastCase,setLastCase] = useState(() => readRoute().id ?? initialScenario.id);
  const [query,setQuery] = useState("");
  const [group,setGroup] = useState("");
  const [control,setControl] = useState("");
  const [statusFilter,setStatusFilter] = useState("");
  const [browserOpen,setBrowserOpen] = useState(false);
  const [appQuery,setAppQuery] = useState("");
  const [family,setFamily] = useState("");
  const [returnApp,setReturnApp] = useState<string | null>(null);
  const [settings,setSettings] = useState<Appearance>({theme:"light",density:"compact",width:"auto",direction:"ltr"});
  const review = useReviews(scenarios);
  const sync = useCallback(() => {
    const next = readRoute();
    if (next.id) {
      setLastCase(next.id);
      if (location.hash !== caseHash(next.id)) history.replaceState({gui3AtlasApp:next.origin?.name},"",caseHash(next.id));
    }
    setRoute(next);
  }, []);
  useEffect(() => {
    sync();
    window.addEventListener("hashchange",sync);
    window.addEventListener("popstate",sync);
    return () => {window.removeEventListener("hashchange",sync);window.removeEventListener("popstate",sync);};
  },[sync]);
  function navigate(hash: string, app?: AppReference, decision?: string) {
    if (location.hash !== hash) history.pushState({gui3AtlasApp: app?.name,gui3Decision:decision},"",hash);
    else history.replaceState({gui3AtlasApp: app?.name,gui3Decision:decision},"",hash);
    sync();
  }
  function choose(id: string) {
    setBrowserOpen(false);
    navigate(caseHash(id));
  }
  function launch(app: AppReference) {
    setReturnApp(app.name);
    setBrowserOpen(false);
    navigate(caseHash(app.scenarioId),app);
    window.scrollTo(0,0);
  }
  const term=query.trim().toLocaleLowerCase();
  const visible=displayOrder.filter(s=>(!group||s.group===group)&&(!control||s.controls.some(name=>name===control))
    && (!statusFilter || review.get(s.id).status === statusFilter)
    && [s.title,s.id,s.group,...s.tags,...s.controls,s.task,s.expected].join(" ").toLocaleLowerCase().includes(term));
  const scenario=scenarios.find(s=>s.id===route.id) ?? scenarios[0];
  const index=visible.findIndex(s=>s.id===scenario.id);
  const clearFilters=()=>{setGroup("");setControl("");setQuery("");setStatusFilter("");};
  function appsView() {if (route.origin) setReturnApp(route.origin.name);navigate("#apps");}
  return <main className="atlas-shell gui3-root" data-gui3-theme={settings.theme} data-gui3-density={settings.density}>
    <header className="atlas-header">
      <div className="atlas-wordmark"><Icon name="inspect" size={20}/><span>GUI3</span><i aria-hidden="true">/</i><h1>Package atlas</h1></div>
      <nav aria-label="Atlas views">
        <Button aria-current={["decisions","packages","package"].includes(route.view)?"page":undefined} onCommand={()=>navigate("#decisions")}>Decision tree</Button>
        <Button aria-current={route.view==="scenarios"?"page":undefined} onCommand={()=>choose(lastCase)}>Scenarios</Button>
        <Button aria-current={route.view==="apps"?"page":undefined} onCommand={appsView}>Application Atlas</Button>
      </nav>
      <div className="atlas-review-tools"><span className="review-progress" aria-label={review.done+" of "+scenarios.length+" reviewed"}>
        <span>{review.done} / {scenarios.length} reviewed</span><progress value={review.done} max={scenarios.length} aria-label="Review progress"/></span>
        <Button onCommand={review.exportReviews}>Export reviews</Button>
      </div>
    </header>
    {route.view==="decisions" ? <DecisionTree step={route.step} scenarios={scenarios} follow={(hash,origin)=>navigate(hash,undefined,origin)}/> :
      route.view==="packages" ? <PackageDirectory/> :
      route.view==="package" ? <PackageDetail node={route.node} scenarios={scenarios} origin={route.from}/> :
      route.view==="apps" ? <ApplicationAtlas apps={applications} scenarios={scenarios} query={appQuery} setQuery={setAppQuery} family={family} setFamily={setFamily} launch={launch} returnApp={returnApp}/> :
      <div className="atlas-workspace">
        <ScenarioBrowser all={scenarios} visible={visible} controls={controls} current={scenario.id} query={query} setQuery={setQuery} group={group}
          setGroup={setGroup} control={control} setControl={setControl} open={browserOpen} toggle={()=>setBrowserOpen(!browserOpen)} statusFilter={statusFilter} setStatusFilter={setStatusFilter} review={review} choose={choose} clearFilters={clearFilters}/>
        <div className="decision-scenario-pane">
        {route.from && <div className="decision-return"><a href={decisionHash(route.from)}>Back to decision</a></div>}
        <ScenarioCase key={scenario.id} scenario={scenario} ordinal={displayOrder.indexOf(scenario)+1} total={scenarios.length}
          previous={index>0?visible[index-1]:undefined} next={visible[index+1]} choose={choose}
          origin={route.origin} back={appsView}
          settings={settings} update={patch=>setSettings(current=>({...current,...patch}))} review={review}/>
        </div>
      </div>}
  </main>;
}
