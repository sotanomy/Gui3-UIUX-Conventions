from pathlib import Path
import hashlib,json,tarfile,html,base64
base=Path(__file__).resolve().parent / 'inputs'
tar=base / 'gui3-standards-0.4.1.tgz'
sha=hashlib.sha256(tar.read_bytes()).hexdigest()
with tarfile.open(tar) as archive:
    contract=json.load(archive.extractfile('package/contracts/workbench.json'))
    checklist=json.load(archive.extractfile('package/contracts/pro-desktop-checklist.json'))
source=(base/'GUI3-Workbench-Reference.html').read_bytes()
out=Path(__file__).resolve().parent / 'demo.html'
def esc(x):return html.escape(str(x),quote=True)
rows=[]
for name,values in contract['metrics'].items():
    val=' · '.join(f'{esc(k)} {esc(v)}' for k,v in values.items() if k not in ['default','source'])
    rows.append(f'<tr><th scope="row">{esc(name)}</th><td>{esc(values.get("default","—"))}</td><td>{val}</td><td>{esc(values.get("source",""))}</td></tr>')
categories=next(v for v in checklist.values() if isinstance(v,list) and v and isinstance(v[0],dict) and 'items' in v[0])
sections=[]
for cat in categories:
    items=[]
    for it in cat['items']:
        items.append(f'<details><summary>{esc(it["title"])}</summary><p>{esc(it["prefer"])}</p><p><strong>Verify</strong> {esc(it["verify"])}</p></details>')
    sections.append('<section><h3>'+esc(cat.get('title',cat.get('id')) )+'</h3>'+''.join(items)+'</section>')
out.write_text('''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Standards Demo Atlas · @gui3/standards 0.4.1</title><style>
*{box-sizing:border-box}body{margin:0;background:#fff;color:#17202b;font:14px/1.45 system-ui,sans-serif}header{background:#f6f8fa;border-bottom:1px solid #c9d1d9;padding:12px clamp(12px,3vw,44px) 0}h1{margin:0;font-size:22px;font-weight:650;letter-spacing:-.035em}header p{margin:2px 0 10px;color:#394554}nav{display:flex;gap:4px;flex-wrap:wrap}button,input{font:inherit}nav button{font-size:13px;background:transparent;color:inherit;border:0;border-bottom:3px solid transparent;padding:7px 10px;cursor:pointer}nav button[aria-pressed=true]{border-color:#0969da;color:#16467c;font-weight:600}button:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid #0969da;outline-offset:-2px}main>section:not(#specimen){max-width:1100px;margin:auto;padding:12px 20px 32px}iframe{width:100%;height:calc(100vh - 118px);min-height:460px;border:0}h2{font-size:18px;margin:8px 0}h3{font-size:15px;margin:18px 0 5px}input{padding:5px 8px;border-radius:3px;border:1px solid #9aa6b2;max-width:100%}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;margin:12px 0}th,td{text-align:left;border-bottom:1px solid #d8dee4;padding:5px 8px}thead{background:#f6f8fa}th[scope=row],code{font-family:ui-monospace,monospace;font-size:12px}details{padding:5px 0;border-bottom:1px solid #d8dee4}details p{margin:6px 10px;max-width:90ch}summary{cursor:pointer}code{overflow-wrap:anywhere}footer{padding:6px 0} [hidden]{display:none!important}</style></head><body><header><h1>Standards Demo Atlas</h1><p><code>@gui3/standards 0.4.1</code> · Code-OSS 1.140.0 workbench</p><nav aria-label="Atlas views">
<button aria-controls="specimen" aria-pressed="true">Live workbench</button><button aria-controls="metrics" aria-pressed="false">Geometry contract</button><button aria-controls="review" aria-pressed="false">Desktop review</button></nav></header><main><section id="specimen" aria-label="Interactive workbench"><iframe title="Interactive workbench specimen" src="data:text/html;base64,'''+base64.b64encode(source).decode()+'''"></iframe></section>
<section id="metrics" hidden><h2>Geometry contract</h2><p>CSS pixels at 100% zoom. Values are read from the published workbench contract.</p><label>Find a metric <input id="filter" type="search" placeholder="e.g. tab-height"></label><div class="scroll"><table><thead><tr><th>Metric</th><th>Default</th><th>Variants</th><th>Source</th></tr></thead><tbody>'''+''.join(rows)+'''</tbody></table></div><span id="result" role="status"></span></section><section id="review" hidden><h2>Desktop review</h2>'''+''.join(sections)+'''<footer><h3>Package evidence</h3><p>The geometry and review views use the two JSON contracts in the published npm archive. The live workbench is the filed GUI3 Workbench Reference specimen. Use the checklist on the target host for a native review.</p><p>Tarball SHA-256 <code>'''+sha+'''</code></p></footer></section></main><script>
const buttons=[...document.querySelectorAll('nav button')];for(const b of buttons)b.addEventListener('click',()=>{for(const item of buttons){const active=item===b;item.setAttribute('aria-pressed',String(active));document.getElementById(item.getAttribute('aria-controls')).hidden=!active;}});
const filter=document.getElementById('filter');filter.addEventListener('input',()=>{let count=0;for(const row of document.querySelectorAll('tbody tr')){row.hidden=!row.textContent.toLowerCase().includes(filter.value.trim().toLowerCase());if(!row.hidden)count++;}document.getElementById('result').textContent=count+' matching metrics';});</script></body></html>''', encoding='utf-8', newline='')
print(out,len(rows),sum(len(c['items']) for c in categories),out.stat().st_size)
