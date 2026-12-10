import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const [html, pw] = process.argv.slice(2); const { chromium } = createRequire(pw + '/')('playwright-core');
const b = await chromium.launch(); const p = await (await b.newContext({ offline: true, viewport:{width:1200,height:820} })).newPage();
await p.goto(pathToFileURL(html).href);
console.log(await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => /Search|Workspace|Analysis/.test((x.getAttribute('aria-label')||'') + x.textContent)).slice(0,8).map(x => `${x.outerHTML.slice(0,160)}`).join('\n')));
await b.close();
