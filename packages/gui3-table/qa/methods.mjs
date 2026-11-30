import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const dir=path.resolve(process.argv[2]||'evidence');
const browser=JSON.parse(await readFile(path.join(dir,'browser.json'),'utf8'));
const packed=JSON.parse(await readFile(path.join(dir,'packed.json'),'utf8'));
const f=(n,d=2)=>typeof n==='number'?n.toFixed(d):'—';
const lines=[
  '# Packed consumer verification', '',
  'Package SHA-256 `'+packed.archiveSha256+'`. Offline Atlas SHA-256 `'+browser.atlasSha256+'`.', '',
  'The runner installs the tarball, its runtime dependencies and host peers into an empty directory with a new npm cache. It executes all eight Node tests against the installed package, then bundles the production fixture from that installation. Both browsers open local files with the network disabled. The source fixture supplies a deterministic server adapter that deliberately lets a slow superseded request finish after a newer request.', '',
  '## Environment', '',
  '| Field | Observed value |','|---|---|',
  ...[
  ['OS and CPU',browser.platform.platform+' '+browser.platform.os+' '+browser.platform.arch+' · '+browser.platform.cpu],
  ['Node / npm / esbuild',browser.platform.node+' / '+browser.platform.npm+' / '+browser.platform.esbuild],
  ['Test tooling','Playwright Core '+browser.platform.playwright+' · N13 '+browser.platform.n13+' · axe-core '+browser.platform.axe],
  ['Browser setting','Headless, CSS viewport 1000 × 720 at device scale 1, reduced motion, en-US, UTC. The narrow test sets viewport width to 320.']
  ].map(([k,v])=>'| '+k+' | '+v+' |'), '',
  '## Scroll and query measurements', '',
  'The local 100,000-row fixture exposes 43 columns, including logical start/end pins. The continuous path moves four rows per animation frame. The accelerated path crosses the full scroll extent in 180 requests. The runner samples real animation callback intervals and separately measures the time between a delivered scroll event and finding the requested midpoint ID in the DOM. A pre-rendered row can satisfy the DOM check immediately. Headless scheduling cannot establish physical presentation time.', '',
  '| Browser | Trajectory | FPS | Frame p95 / max (ms) | Event-to-row p95 / max (ms) | Unconfirmed / 180 | Gate |',
  '|---|---|---:|---:|---:|---:|---|'];
for(const [engine,r] of Object.entries(browser.engines)){
 for(const [name,x] of Object.entries(r.performance?.trajectories||{}))lines.push('| '+engine+' '+r.version+' | '+name+' | '+f(x.averageFps,3)+' | '+f(x.intervalMs.p95)+' / '+f(x.intervalMs.max)+' | '+f(x.eventToVisibleRowMs.p95)+' / '+f(x.eventToVisibleRowMs.max)+' | '+x.unconfirmed+' | '+x.frameGate+' |');
}
lines.push('','Gates use unrounded samples. A 60 Hz callback interval is approximately 16.67 ms. The release applies the specified <16 ms bound to every interval, including long frames.','',
'Each adapter benchmark uses 2,000 rows, eight warm-ups and 50 measured runs. Sorting, equality filtering with facet counts, multi-column full-text search, and combined filtering/sorting all consume actual result IDs and validate the complete order or membership. Timings exclude UI commits.', '',
'| Browser | Query | p50 / p95 / max (ms) | Correct results | Gate |','|---|---|---:|---|---|');
for(const [engine,r] of Object.entries(browser.engines))for(const [n,x] of Object.entries(r.performance?.query||{}))
 lines.push('| '+engine+' | '+n+' | '+[x.timingsMs.p50,x.timingsMs.p95,x.timingsMs.max].map(v=>f(v)).join(' / ')+' | '+x.correct+' | '+x.gate+' |');
lines.push('','## Keyboard, selection and accessibility','',
'Each browser starts with a new offline context. The harness opens separate pages for functional, accessibility, performance and Atlas checks. Selection counts come from the packed component’s diagnostic callback inside the actual React row and toolbar render bodies. CSS-only hover and a checkbox toggle are measured independently. The test measures the selected row as a positive control.', '');
for(const [engine,r] of Object.entries(browser.engines)){
 const m=r.functional?.renderMeasurements,g=r.functional?.keyboardAndResize,ge=r.functional?.narrowToolbarFacet?.observed;
 lines.push('### '+engine+' '+r.version,'');
 if(g?.status==='passed')lines.push('- J/K moved between rows, X selected numeric ID 0, and Right Arrow moved into the Register cell. F2 entered editing, Enter committed the edit, / focused search, and F opened the filter dialog. Escape dismissed it. End then Enter opened chart detail. Escape restored focus to row '+g.observed.chartReturn[0]+', column '+g.observed.chartReturn[1]+'. Resize width changed '+g.observed.widths.join(' → ')+' CSS px through keyboard and pointer. Shift-click selected a contiguous range. Tab and Shift+Tab returned to the active grid cell.');
 else lines.push('- Keyboard gate '+(g?.status??'untested')+'. '+(g?.error??''));
 if(m)lines.push('- Hover produced '+m.hoverSiblings+' sibling and '+m.hover.toolbar+' toolbar renders. Toggling ID 0 produced '+m.toggleSiblings+' sibling and '+m.toggle.toolbar+' toolbar renders. Selected-row renders '+(m.toggle.rows['0']??0)+'.');
 const cross=r.functional?.crossPageSelection;lines.push('- Cross-page stable selection '+(cross?.status??'untested')+'. With 64 matching server rows, the test selects ID 0 and ID 12 on separate pages, selects all matching, excludes ID 13, and revisits both pages.');
 if(ge)lines.push('- At 320 CSS px the toolbar measured '+ge.toolbar.width+' × '+ge.toolbar.height+' px. The filter popover displaced the header by '+ge.headerShiftPx+' px. Exact Bank = Core filtering returned only even fixture IDs.');
 if(Array.isArray(r.profiles)){const profiles=r.profiles;
 const ratio=profiles.flatMap(x=>x.numeric.map(c=>c.contrast)).filter(Number.isFinite);
 lines.push('- N13 and axe scanned '+profiles.length+' profiles. Total axe rule violations '+profiles.reduce((a,x)=>a+x.axe.violations.length,0)+'. N13 structural violations '+profiles.reduce((a,x)=>a+x.n13.violations.length,0)+'. Minimum measured contrast on numeric and currency cells '+f(Math.min(...ratio))+':1. The suite also checks tabular numeral styling and logical end alignment.');
 lines.push('- Each compact palette was reopened in a separate page for a screenshot comparison. Maximum pixel mismatch '+f(Math.max(...profiles.filter(x=>x.sameCandidateReplay).map(x=>x.sameCandidateReplay.mismatchPercent)),4)+'%. These captures are a candidate repeatability check. Independent visual approval and native Code-OSS or screen-reader sessions are untested.');}
 lines.push('- Runtime exceptions '+r.errors.length+'. HTTP requests '+r.externalRequests.length+'.','');
}
lines.push('## Bundle','',
'The pinned esbuild production build retains DataGrid and all transitive TanStack runtime code. It excludes React and the four GUI3 host peers. JS minification and gzip level 9 produce **'+packed.budget.jsGzipBytes+' bytes** against the 15,000-byte target ('+packed.budget.gate+'). Package-owned CSS is '+packed.budget.cssGzipBytes+' gzip bytes. The separate wrapper-only diagnostic externalizes the TanStack engines and measures '+packed.budget.wrapperOnlyDiagnosticGzipBytes+' gzip bytes.','',
'## Reproduction','',
'From the extracted source root, run `npm ci --offline --ignore-scripts`, `npm run check`, `npm run pack:candidate`, `npm run build:atlas`, and `npm run verify:packed`. Install compatible Chromium and Playwright Firefox binaries on the verification machine. Use `CHROMIUM_EXECUTABLE` and `FIREFOX_EXECUTABLE` for explicit paths. Applications and Atlas recipes run offline independently of the browser driver. The full verification command exits nonzero if a budget or functional assertion fails.','',
'The JSON files retain raw samples, browser versions, input hashes, recorded command positions, selection diagnostics, accessibility violations and separate test statuses.','');
await writeFile(path.join(dir,'verification.md'),lines.join('\n'));
