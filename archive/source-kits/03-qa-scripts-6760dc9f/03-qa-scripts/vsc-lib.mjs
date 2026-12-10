// Shared vscode.dev harness: fresh context, OPFS-backed demo/ folder, picker substitution.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
export const { chromium, firefox } = createRequire('/opt/node-tools/')('playwright');
export function corpus(root){ // [{path, b64}] exact bytes
  const out=[]; (function walk(d){ for(const n of readdirSync(d).sort()){ const f=join(d,n); if(statSync(f).isDirectory()) walk(f); else out.push({path:relative(root,f), b64:readFileSync(f).toString('base64')}); } })(root); return out; }
// Runs before vscode.dev code: the native directory picker cannot be driven headlessly, so it
// returns an OPFS directory named "demo" seeded with the exact corpus bytes. Logged as onboarding.
export const pickerShim = `(() => {
  const orig = window.showDirectoryPicker;
  window.__pickerCalls = 0;
  window.showDirectoryPicker = async function(opts){ window.__pickerCalls++;
    const root = await navigator.storage.getDirectory(); return root.getDirectoryHandle('demo', {create:false}); };
})();`;
export async function seedOPFS(page, files){
  return page.evaluate(async (files) => {
    const root = await navigator.storage.getDirectory();
    try { await root.removeEntry('demo', {recursive:true}); } catch {}
    const demo = await root.getDirectoryHandle('demo', {create:true});
    for (const {path, b64} of files){
      const parts = path.split('/'); let d = demo;
      for (const seg of parts.slice(0,-1)) d = await d.getDirectoryHandle(seg, {create:true});
      const fh = await d.getFileHandle(parts.at(-1), {create:true}); const w = await fh.createWritable();
      await w.write(Uint8Array.from(atob(b64), c=>c.charCodeAt(0))); await w.close();
    }
    return files.length;
  }, files);
}
// Firefox: Playwright temp profiles skip the session's NSS store, so each run copies a template
// profile whose cert9.db trusts the egress-proxy CA (verification stays on).
import { cpSync, mkdtempSync } from 'node:fs';
export async function firefoxContext(ffbin, template, opts={}){
  const dir = mkdtempSync(template + '-run-'); cpSync(template, dir, {recursive:true});
  const ctx = await firefox.launchPersistentContext(dir, {executablePath: ffbin, ...opts});
  return { ctx, dir };
}
export const VSC = 'https://vscode.dev/';
// Onboarding (logged separately, not counted in T1/T2): fresh profile, Open Folder, picker (substituted), trust Yes.
export async function vscOnboard(ctx, files, log){
  await ctx.addInitScript(pickerShim);
  await ctx.grantPermissions(['clipboard-read','clipboard-write'], {origin: VSC});
  const p = await ctx.newPage();
  const t0 = Date.now();
  await p.goto(VSC, {waitUntil:'domcontentloaded'}); await p.waitForSelector('.monaco-workbench .explorer-viewlet, .monaco-workbench');
  await p.getByRole('button', {name:'Open Folder'}).first().waitFor();
  await p.waitForLoadState('networkidle', {timeout:30000}).catch(()=>{});
  await p.waitForTimeout(2000);
  await seedOPFS(p, files);
  const onboarding = [];
  await p.getByRole('button', {name:'Open Folder'}).first().click(); onboarding.push('click Explorer "Open Folder"');
  onboarding.push('native directory picker: substituted by OPFS handle (no native dialog, no Chromium view-files permission prompt)');
  const yes = p.locator('.monaco-dialog-box').getByRole('button',{name:'Yes'});
  const tree = p.getByRole('treeitem', {name:'RegisterCase.tsx'});
  const first = await Promise.race([yes.waitFor({timeout:30000}).then(()=>'trust'), tree.waitFor({timeout:30000}).then(()=>'tree')]);
  if (first === 'trust') { const trustText = (await p.locator('.monaco-dialog-box').innerText()).replace(/\s+/g,' ');
    await yes.click(); onboarding.push('workspace trust dialog: click "Yes" ['+trustText.slice(0,140)+']'); }
  else onboarding.push('no workspace trust dialog shown');
  await p.getByRole('treeitem', {name:'RegisterCase.tsx'}).waitFor({timeout:20000});
  await p.waitForTimeout(1500);
  return { page: p, onboarding, onboard_ms: Date.now()-t0 };
}
export async function activeEditorState(p){
  return p.evaluate(() => {
    const tab = document.querySelector('.tabs-container .tab.active');
    const ed = [...document.querySelectorAll('.editor-instance .monaco-editor')].find(e=>e.offsetParent);
    const lines = ed ? [...ed.querySelectorAll('.view-lines .view-line')].map(l=>({top:parseFloat(l.style.top), t:l.textContent.replace(/ /g,' ')})).sort((a,b)=>a.top-b.top) : [];
    const nums = ed ? [...ed.querySelectorAll('.line-numbers')].map(n=>+n.textContent).filter(Boolean) : [];
    const scrollable = ed?.querySelector('.monaco-scrollable-element.editor-scrollable');
    const r = ed?.getBoundingClientRect();
    return { tab: tab?.getAttribute('aria-label') ?? tab?.textContent, editorH: r?.height, lineNums: nums.length ? [Math.min(...nums), Math.max(...nums)] : null, renderedLines: lines.length, lines: lines.map(l=>l.t), active: document.activeElement?.className?.toString().slice(0,60) };
  });
}
// Firefox T2 setup only: vscode.dev clicks a detached <input type=file>; Juggler cannot address
// detached nodes, so the input is attached (hidden) before its click. Setup step, not counted.
export const attachFileInputShim = `(() => { const c = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function(){ if (this.type==='file' && !this.isConnected){ this.style.display='none'; (document.body||document.documentElement).appendChild(this); } return c.call(this); }; })();`;
// Firefox T2 setup only (native file chooser not drivable via Juggler for vscode.dev's input):
// a file-input click consumes window.__pendingFiles ([{name,b64}]) and fires 'change'.
export const fileChooserShim = `(() => { const c = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function(){
    if (this.type==='file' && window.__pendingFiles){ const dt = new DataTransfer();
      for (const f of window.__pendingFiles) dt.items.add(new File([Uint8Array.from(atob(f.b64), ch=>ch.charCodeAt(0))], f.name, {type:''}));
      window.__pendingFiles = null; window.__chooserCalls = (window.__chooserCalls||0)+1; this.files = dt.files;
      this.dispatchEvent(new Event('input', {bubbles:true})); this.dispatchEvent(new Event('change', {bubbles:true})); return; }
    return c.call(this); }; })();`;
