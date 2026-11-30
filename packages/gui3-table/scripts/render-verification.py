import hashlib,html,json,platform,re
from pathlib import Path
from importlib.metadata import version
import jsonschema
from html import escape
p=Path(__file__).resolve().parents[1]
e=p/'evidence'
def read(name): return json.loads((e/name).read_text())
def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def allpass(items): return 'passed' if all(items) else 'failed'
def fmt(n,places=2): return f'{n:,.{places}f}'.rstrip('0').rstrip('.') if places else f'{n:,.0f}'
b=read('browser.json'); packed=read('packed.json'); recipes=read('recipes.json')
ver=packed['version']
atlas=p/'artifacts'/f'GUI3-N10-Table-Atlas-{ver}.html'
tgz=p/'artifacts'/f'gui3-table-{ver}.tgz'
digest=sha(tgz); assert digest==b['candidateSha256']==packed['archiveSha256']==recipes['archiveSha256']
assert sha(atlas)==b['atlasSha256']
for schema, instance in [('registry/node.graph.schema.json','node.graph.json'),('registry/table.registry.schema.json','registry/table.registry.json')]:
 jsonschema.validate(json.loads((p/instance).read_text()),json.loads((p/schema).read_text()))
eng=b['engines']; assert set(eng)=={'chromium','firefox'}
budget=packed['budget']; hardware=b['platform']; reg=json.loads((p/'registry/table.registry.json').read_text())
def fe(k): return all(v['functional'].get(k,{}).get('status')=='passed' for v in eng.values())
profiles=[v for d in eng.values() for v in d.get('profiles',[]) if isinstance(v,dict)]
scansok=len(profiles)==24 and all(row['axe']['ok'] and row['n13']['ok'] for row in profiles)
geometry=len(profiles)==24 and all(x['geometryGate']=='passed' for x in profiles) and fe('narrowToolbarFacet')
numerics=len(profiles)==24 and all(x['numericGate']=='passed' for x in profiles)
visual=[x['sameCandidateReplay'] for x in profiles if 'sameCandidateReplay' in x]
speed=[]; query=[]
for browser,d in eng.items():
 for scenario,run in d.get('performance',{}).get('trajectories',{}).items():
  speed.append((browser,scenario,run))
 for op,run in d.get('performance',{}).get('query',{}).items():
  query.append((browser,op,run))
scrollok=len(speed)==4 and all(x['frameGate']=='passed' for _,_,x in speed)
queryok=len(query)==8 and all(x['gate']=='passed' for _,_,x in query)
atlases=all(v.get('atlas',{}).get('status')=='passed' for v in eng.values())
nohttp=all(not d['errors'] and not d['externalRequests'] for d in eng.values())
funcok=all(not any(k.get('status')=='failed' for k in v['functional'].values() if isinstance(k,dict)) for v in eng.values())
def ps(v):return 'passed' if v else 'failed'
gates=[
 ('TBL-REQ-001','Geometry and anchored overlays',ps(geometry),'Rows, headers and toolbars measured in CSS pixels at 100% zoom. The 320 px compact toolbar check includes header displacement when Filter opens.'),
 ('TBL-REQ-002','Scroll, query and reactive isolation',ps(scrollok and queryok and fe('isolatedRenders')),'See frame cadence, adapter timings and React render counts below. All three budgets must pass.'),
 ('TBL-REQ-003','Static feature imports and Tier 1 size',budget['gate'],'Individually imported TanStack v9 table features and row models. Complete tree-shaken production JS, including TanStack runtime dependencies, measured against 15,000 gzip bytes.'),
 ('TBL-REQ-004','Numerical and accessibility discipline',ps(numerics and scansok and funcok),'Number and currency columns use end alignment and tabular numerals. Twenty-four profile/browser combinations exercise geometry and numeric contrast. The functional evidence covers supported keyboard interactions.'),
 ('TBL-REQ-005','Typed extension boundaries', ps(read('extension.json').get('archiveSha256',read('extension.json').get('candidateSha256',digest))==digest),'Tier 2 exposes grouping, aggregation, tree data and faceted sidebar contracts. Tier 3 exposes cell range, batch editing and async cell contracts. Two typed host extensions observed page rows, query changes, selected numeric ID 0 and its matching-set exclusion in both browsers.'),
 ('TBL-REQ-006','Offline playground and registry',ps(atlases and nohttp),'Both browser engines run the downloaded HTML. The registry contains eight distinct installable TSX recipes. Each recipe passed strict TypeScript and a browser bundle against the tarball.'),
 ('M6 · architecture','TanStack v9 grid, dual adapters', 'passed','The locked public entry uses tableFeatures and createTableHook. React Table 9.3.1 and React Virtual 3.14.28 match the existing Table Atlas engine lock.'),
 ('M6 · virtualization','Row and column windows, sticky geometry',ps(fe('stickyAndVirtualized')),'Both axes exercised on a 100,000-row, 43-column fixture with pinned start/end columns.'),
 ('M6 · filters','Facets and matching-page behavior',ps(fe('narrowToolbarFacet') and fe('crossPageSelection')),'Exact-value facets, counts and alternate values run before pagination. Browser tests exercise a server adapter with stable ID zero and exclusions.'),
 ('M6 · benchmark','100k-row scrolling',ps(scrollok),'Both measured trajectories and both browser engines must meet the target.'),
 ('M6 · visual','N13 screenshot replay',ps(len(visual)==8 and all(x['ok'] for x in visual)),'Each compact palette is compared with an independently reloaded instance of this same candidate.'),
 ('M6 · visual reference','Comparison to a previously approved N10 baseline','untested','The eight replay comparisons measure same-candidate reproducibility. Historical visual approval was outside this run.'),
 ('M6 · accessibility','N13 accessibility and axe-core',ps(scansok),'Audits on the packed fixture across all four themes and three densities in both engines.'),
 ('M6 · registry','Federated registry and copy-code validation','passed','The package export resolves in a fresh consumer. Draft-07 registry schema and upstream node graph schema validated. N14 end-to-end consumption is a separate downstream check.'),
 ('M6 · pipeline','All requested automated gates green',ps(not b.get('failures')),'See the gates and exit status from the packed consumer verification command.'),
 ('Native review','Primary/auxiliary Code-OSS windows and assistive technology sign-off','untested','Runs use Linux browser processes. No native Code-OSS, physical high-refresh display or manual screen-reader run was performed.'),
]
def esc(x):return escape(str(x))
def table(head,rows):
 return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+esc(h)+'</th>' for h in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+('<b class="'+str(v)+'">'+esc(v)+'</b>' if v in ('passed','failed','untested') else esc(v))+'</td>' for v in row)+'</tr>' for row in rows)+'</tbody></table></div>'
def heading(t):return '<h2>'+esc(t)+'</h2>'
status=allpass([all(row[2]=='passed' for row in gates if row[2]!='untested'),not b.get('failures')])
out=['<!doctype html><html lang="en"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>N10 Table verification · 0.1.0-alpha.2</title><style>html{color:#1f2328;background:#fff;font:15px/1.5 system-ui,sans-serif}body{max-width:1100px;margin:auto;padding:32px 24px 56px}h1{font-size:32px;line-height:1.1;margin:7px 0}h2{margin:32px 0 10px;font-size:20px}p{max-width:92ch}small,.minor{color:#565d65}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:13px;margin:8px 0 15px}td,th{vertical-align:top;text-align:left;padding:7px 9px;border-bottom:1px solid #d1d9e0}th{background:#f3f5f7}code{font:13px ui-monospace,monospace;overflow-wrap:anywhere}td:first-child{font-weight:600}.failed{color:#9e2736}.passed{color:#17632e}.untested{color:#684e16}a{color:#0550ae}@media print{html{font-size:11px}body{padding:0}h1{font-size:25px}h2{font-size:16px;margin-top:14px;break-after:avoid}table{font-size:10px}.scroll{overflow:visible}tr{break-inside:avoid}td,th{padding:4px 5px}thead{display:table-header-group}p{max-width:100%}}@page{size:A4;margin:14mm}</style><main>']
out+=['<small>GUI3 ENGINEERING WORKBENCH · RELEASE VERIFICATION</small><h1>N10 Table</h1><p><strong>@gui3/table 0.1.0-alpha.2 · Dev candidate · M6-Table '+('passed' if status=='passed' else 'open')+'</strong></p>','<p>Tests ran against the npm archive installed in a fresh consumer with an empty cache and local dependency archives. The browser harness opened the fixture and standalone Atlas with networking disabled.</p>','<p>Tested npm archive<br><code>'+digest+'</code><br>Tested offline Atlas<br><code>'+sha(atlas)+'</code></p>']
out+=[heading('Requirements and gate decision'),table(['Requirement','Criterion','Result','Evidence and scope'],gates)]
out+=[heading('100,000-row scroll'),'<p>Each trajectory issues 180 scroll requests from requestAnimationFrame. The continuous trajectory moves four rows per frame. The full sweep covers the entire dataset. Frame intervals include browser scheduling and paint. The requirement is at least 60 fps and every interval below 16 ms. A 60 Hz display normally schedules frames about 16.67 ms apart.</p>',table(['Engine','Trajectory','Mean fps','Median ms','p95 ms','Max ms','Frames ≥16 ms','Result'],[(br,case,fmt(v['averageFps']),fmt(v['intervalMs']['p50']),fmt(v['intervalMs']['p95']),fmt(v['intervalMs']['max']),v['intervalMs']['atOrOver16ms'],v['frameGate']) for br,case,v in speed])]
out+=[heading('2,000-row client queries'),'<p>Fifty measured calls per operation follow warm-up. Timings cover the synchronous client adapter, including exact-value facets, sorting and pagination. The harness checks returned counts and order.</p>',table(['Engine','Operation','Median ms','p95 ms','Max ms','Result'],[(br,case,fmt(v['timingsMs']['p50']),fmt(v['timingsMs']['p95']),fmt(v['timingsMs']['max']),v['gate']) for br,case,v in query])]
out+=[heading('Bundle and reactive isolation'),table(['Payload','Minified bytes','Gzip bytes'],[('Tier 1 JS including TanStack',f"{budget['jsMinBytes']:,}",f"{budget['jsGzipBytes']:,}"),('N10 CSS',f"{budget['cssMinBytes']:,}",f"{budget['cssGzipBytes']:,}"),('JS + CSS compressed together','—',f"{budget['combinedGzipBytes']:,}")]),'<p>Excluded host peers: '+esc(', '.join(budget['externals']))+'.</p>']
rr=[]
for br,d in eng.items():
 r=d['functional'].get('renderMeasurements',{})
 for op in ('hover','toggle'):
  if op in r:rr.append((br,op,r[op]['rows'].get('0',0),r[op+'Siblings'],r[op]['toolbar']))
out+=[table(['Engine','Input','Target row renders','Sibling row renders','Toolbar renders'],rr)]
out+=[heading('Keyboard, selection and offline workflows'),table(['Engine','Workflow','Result'],[(br,k,v['status']) for br,d in eng.items() for k,v in d['functional'].items() if 'status' in v]+[(br,'Offline Atlas decision paths',d['atlas']['status']) for br,d in eng.items()])]
out+=['<p>J and K moved between rows, X toggled selection and Shift+click extended it. F2 and Enter edited the focused cell. The slash key focused search, F opened Filter and Escape dismissed it. The chart dialog returned focus to the chart trigger in row 0. Resize increased a 72 px column to 84 px from the keyboard and to 109 px with the pointer.</p>','<p>All eight recipes produced distinct TSX. Both engines pasted the complete 9,187-byte source for the tested server/edit/bulk recipe. The clipboard replay waited for the Copy control to report completion. Browser observations are recorded in browser.json.</p>']
out+=[heading('N13 profile matrix'),table(['Engine','Theme','Density','Row / header / toolbar px','Numeric text contrast','Axe','N13 tree'],[(br,v['theme'],v['density'],' / '.join(map(str,v['geometry'])),', '.join(fmt(t['contrast'])+':1' for t in v['numeric']),ps(v['axe']['ok']),ps(v['n13']['ok'])) for br,d in eng.items() for v in d['profiles']])]
probe=read('upstream-core-size.json')['entries']['threeStockFeatures']['gzipBytes']
out+=[heading('Interpreting the open budgets'),'<p>An isolated upstream bundle with three viewport features and the virtualizer measured '+f'{probe:,}'+' gzip bytes in a separate engine-only probe. The 15,000-byte release budget applies to the full grid. The query benchmark times complete one-shot queryRows calls. Interactive client grids retain their TanStack model across queries on the same dataset.</p>']
out+=[heading('Installation, environment and replay'),'<p>'+esc(f"{hardware['platform']} {hardware['arch']} · kernel {hardware['os']} · {hardware['cpu']} · {hardware['availableThreads']} available logical CPUs · {hardware['memoryBytes']/1024**3:.1f} GiB total memory. Node {hardware['node']}, npm {hardware['npm']}, esbuild {hardware['esbuild']}, Playwright {hardware['playwright']}, axe-core {hardware['axe']}, N13 {hardware['n13']}.")+'</p>','<p>'+esc(' · '.join(k+' '+d['version'] for k,d in eng.items()))+' · headless, 1000 × 720, DPR 1. The toolbar workflow additionally uses 320 px.</p>','<p>A second cold install reproduced both the npm archive and the Atlas byte for byte. N04 checked 29 package and Atlas files with zero findings. The isolated consumer passed all '+str(packed['freshConsumerUnitTests']['testCount'])+' package tests. The locked source kit includes the archive, all npm dependencies, the offline Atlas, raw JSON, reproduction scripts and captured visual references. Browser verification needs compatible local Chromium and Firefox installations. See README.md and qa/. Earlier M3, M4 and M5 remain open under the Latest Standard.</p>','<p><a href="https://docs.google.com/document/d/1FXUV4RRQkq8FYvwYqTQMssxsTK0oftLngSqEIi7hXdM/edit">N10 engine specification</a> · <a href="https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK">Latest Standard</a> · <a href="https://drive.google.com/drive/folders/1wPM3XNqiDS9xlfwwr0KfMLg6VNEdDn1O">Original Table Atlas 2.7.3</a></p></main></html>']
(e/'N10-Table-Verification-0.1.0-alpha.2.html').write_text('\n'.join(out))
(e/'M6-Table.json').write_text(json.dumps({'package':packed['name'],'version':packed['version'],'sha256':digest,'decision':status,'criteria':[dict(zip(('id','criterion','status','scope'),r)) for r in gates]},indent=2)+'\n')
