const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const browser = await chromium.launch();
  const res = { browser: 'chromium ' + browser.version(), startHere: null, routes: [] };
  const mk = async () => { const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const blocked = [], cons = []; await ctx.route('**/*', r => { const u = r.request().url(); if (/^(file|data|blob):/.test(u)) return r.continue(); blocked.push(u); return r.abort(); }); const p = await ctx.newPage(); p.on('console', m => { if (m.type() === 'error') cons.push(m.text()); }); p.on('pageerror', e => cons.push('pageerror: ' + e.message)); return { ctx, p, blocked, cons }; };
  { const { ctx, p, blocked, cons } = await mk(); await p.goto('file://' + path.join(root, 'START-HERE.html')); await p.waitForTimeout(300);
    const links = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => ({ text: a.textContent.trim().slice(0, 50), href: a.getAttribute('href') })));
    links.forEach(l => { if (!/^[a-z]+:/i.test(l.href) && !l.href.startsWith('#')) { const t = decodeURIComponent(l.href.split('#')[0]); l.exists = t === '' || fs.existsSync(path.join(root, t)); } });
    res.startHere = { links, blocked, cons }; await ctx.close(); }
  const atlas = path.join(root, 'atlas/GUI3-N07-Workbench-Container-Atlas-0.1.0-alpha.5.html');
  { const { ctx, p } = await mk(); await p.goto('file://' + atlas); await p.waitForTimeout(400);
    res.routeLinks = await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href'))); await ctx.close(); }
  const routes = ['', '#preview', '#panes', '#tabs', '#commands', '#layers', '#windows'];
  for (const h of routes) { const { ctx, p, blocked, cons } = await mk(); await p.goto('file://' + atlas + h); await p.waitForTimeout(400);
    const info = await p.evaluate(() => ({ hash: location.hash, h1: [...document.querySelectorAll('h1,h2')].map(x => x.textContent.trim()).slice(0, 3), buttons: document.querySelectorAll('button').length }));
    res.routes.push({ route: h || '(default)', ...info, blocked, cons }); await ctx.close(); }
  fs.writeFileSync(out, JSON.stringify(res, null, 2)); console.log(JSON.stringify(res, null, 1)); await browser.close();
})();
