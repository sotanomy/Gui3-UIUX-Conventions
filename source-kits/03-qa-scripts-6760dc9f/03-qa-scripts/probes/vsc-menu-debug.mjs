import { chromium, corpus, vscOnboard } from './vsc-lib.mjs';
const [,, demoDir] = process.argv; const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:1440,height:900}});
const {page:p} = await vscOnboard(ctx, corpus(demoDir)); await p.getByRole('treeitem', {name:'FocusCase.tsx'}).click(); await p.waitForTimeout(1000);
const vis = () => p.evaluate(()=>[...document.querySelectorAll('.monaco-menu')].filter(m=>m.offsetParent).map(m=>({cls:m.className, parent:m.parentElement?.className?.slice(0,60), items:m.querySelectorAll('[role=menuitem]').length, rect:JSON.stringify(m.getBoundingClientRect()).slice(0,80)})));
console.log('before', await vis());
const menu = p.locator('.monaco-menu'); await p.getByRole('menuitem', {name:'Application Menu'}).click(); await menu.getByRole('menuitem', {name:'Selection'}).click();
await menu.getByRole('menuitem', {name:/^Select All Ctrl/}).click(); await p.waitForTimeout(300); console.log('after selectAll', await vis());
console.log('menuitems visible', await p.getByRole('menuitem').evaluateAll(es=>es.filter(e=>e.offsetParent).map(e=>e.getAttribute('aria-label')||e.textContent.slice(0,20))));
await b.close();
