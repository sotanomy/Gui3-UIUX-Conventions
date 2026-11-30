from pathlib import Path
import hashlib, gzip, base64, json
name = 'gui3-echarts-offline-bridge'
inputs = Path(__file__).resolve().parent / 'inputs'
target = Path(__file__).resolve().parent
target.mkdir(exist_ok=True, parents=True)
files = [('fixture', 'N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html', '044d3c075a268f1fde6c2407baa298b3b286c0c9f93b5f4546a46f94ced611dc'), ('host','host-offline-bridge-5.6.1.html','fff42cf315806b942b523d999f44c7c82e87d66492dcba6f32cacf7c088dc281')]
data = {}
for key, filename, sha in files:
    content = (inputs / filename).read_bytes()
    assert hashlib.sha256(content).hexdigest() == sha
    data[key] = base64.b64encode(gzip.compress(content, compresslevel=9, mtime=0)).decode('ascii')
template = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SVG bridge Atlas · @gui3/echarts-offline-bridge 5.6.1</title>
<style>
:root{color-scheme:dark;font:14px system-ui,sans-serif;background:#181b20;color:#e9ecf1}
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:flex;flex-direction:column}
header{padding:10px 16px;background:#22262d;border-bottom:1px solid #4b5260;display:flex;gap:8px 24px;align-items:center;flex-wrap:wrap}
h1{font-size:17px;letter-spacing:-.015em;margin:0}header small{color:#c2c9d4;font:12px ui-monospace,monospace}
nav{display:flex;gap:6px;flex-wrap:wrap}a{display:inline-block;border:1px solid #606976;border-radius:4px;color:inherit;text-decoration:none;padding:5px 10px}
a[aria-current="page"]{background:#264669;border-color:#79aef0;color:#fff}a:hover{border-color:#ccd8e8}a:focus-visible{outline:2px solid #a9dbff;outline-offset:3px}
main{display:flex;flex-direction:column;flex:1}p{font-size:13px;line-height:1.45;margin:8px 16px;color:#d0d5dc}iframe{display:block;flex:1;width:100%;min-height:73vh;border:0;background:#16181c}
@media(max-width:600px){header{padding:8px;gap:7px}header small{font-size:11px}nav{width:100%}p{margin:6px 8px}}
</style>
</head><body>
<header><div><h1>SVG bridge Atlas</h1><small>@gui3/echarts-offline-bridge 5.6.1</small></div>
<nav aria-label="Bridge demos"><a href="#fixture" data-view="fixture">SVG comparison fixture</a><a href="#host" data-view="host">Signal history host</a></nav></header>
<main><p id="guide" aria-live="polite"></p><iframe title="SVG comparison fixture" sandbox="allow-scripts"></iframe></main>
<script type="application/json" id="payloads">PAYLOADS</script>
<script>
const payloads=JSON.parse(document.getElementById('payloads').textContent);
const guide=document.getElementById('guide');
let frame=document.querySelector('iframe');
const views={
  fixture:{title:'SVG comparison fixture',guide:'Compare SVG output from bridge 5.6.0 and 5.6.1. Select a case to inspect isolated samples and its accessible data table.'},
  host:{title:'Signal history host',guide:'In the signal grid, move to a History cell and press Enter to open the chart. Escape returns focus to its History button.'}
};
let revision=0;
async function show(){
  const view=location.hash==='#host'?'host':'fixture';
  const current=++revision;
  const {title,guide:description}=views[view];
  for(const link of document.querySelectorAll('nav a')){
    if(link.dataset.view===view) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  guide.textContent=description;
  try{
    const compressed=Uint8Array.from(atob(payloads[view]),c=>c.charCodeAt(0));
    const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    const html=await new Response(stream).text();
    if(current!==revision) return;
    const next=document.createElement('iframe');
    next.title=title;
    next.setAttribute('sandbox','allow-scripts');
    next.srcdoc=html;
    frame.replaceWith(next);
    frame=next;
  }catch(error){
    if(current===revision) guide.textContent='This browser could not open the embedded demo. Open the Atlas in a current Chromium, Firefox or Safari browser with gzip decompression support.';
  }
}
addEventListener('hashchange',show);
show();
</script></body></html>
'''
out=target/'demo.html'
out.write_text(template.replace('PAYLOADS',json.dumps(data,separators=(',',':'))), encoding='utf-8', newline='')
print(out,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
