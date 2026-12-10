// GUI3 Iteration 0015 · Executor 03 · Atlas task trials (T1, T2 cross-product; A1, A2 Atlas-specific).
// usage: node atlas-tasks.mjs <product:released|preview> <htmlPath> <demoDir> <outDir> <firefoxBin> [chromium,firefox]
// Matched protocol with vscode-trials.mjs: one fresh context per trial, start focus = body with the
// sequential-navigation start point reset to document start, sentinel-seeded browser clipboard,
// clock from first input to detected success. Keyboard paths are the shortest Tab / Shift+Tab route
// discovered on a throwaway page first; the discovered route is then replayed identically per trial.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as A from './atlas-adapters.mjs';
const { chromium, firefox } = createRequire('/opt/node-tools/')('playwright');
const [,, productKey, html, demoDir, outDir, ffbin, engines = 'chromium,firefox'] = process.argv;
const AD = A[productKey]; mkdirSync(outDir, { recursive: true });
const artifactSha = createHash('sha256').update(readFileSync(html)).digest('hex');
const REG = readFileSync(demoDir + '/RegisterCase.tsx', 'utf8'), FOC = readFileSync(demoDir + '/FocusCase.tsx', 'utf8');
const sha = s => createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const now = () => Number(process.hrtime.bigint() / 1000n) / 1000;
async function poll(fn, timeout = 8000) { const t = now(); for (;;) { const v = await fn().catch(() => false); if (v) return v; if (now() - t > timeout) return false; await sleep(15); } }
const rows = [];
const VP = { width: 1440, height: 900 };

async function newPage(b) {
  const ctx = await b.newContext({ viewport: VP, offline: true });
  if (b.browserType().name() === 'chromium') await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const p = await ctx.newPage(); const net = []; ctx.on('request', r => { if (!/^(file|data|blob|about):/.test(r.url())) net.push(r.url()); });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  return { ctx, p, net, errs };
}
const go = async (p, hash) => { await p.goto('file://' + html + hash); await p.waitForLoadState('load'); await sleep(250); };
async function resetStart(p) { await p.evaluate(() => { const s = document.createElement('span'); s.tabIndex = -1; document.body.prepend(s); s.focus(); s.remove(); window.getSelection()?.removeAllRanges(); }); }
const focusName = p => p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return 'body'; const lb = (a.getAttribute('aria-labelledby') || '').split(/\s+/).map(id => document.getElementById(id)?.innerText || '').join(' ').trim(); return ((a.getAttribute('aria-label') || lb || a.labels?.[0]?.innerText || a.innerText || a.value || '') + '').trim().replace(/\s+/g, ' ').slice(0, 60); });
async function distance(p, re, key) { await resetStart(p); for (let i = 1; i <= 90; i++) { await p.keyboard.press(key); if (re.test(await focusName(p))) return i; } return Infinity; }
async function bestRoute(b, setup, targetRe) { // throwaway page; returns ['Tab', n] or ['Shift+Tab', n]
  const { ctx, p } = await newPage(b); await setup(p); const f = await distance(p, targetRe, 'Tab'); await setup(p); const r = await distance(p, targetRe, 'Shift+Tab'); await ctx.close();
  return f <= r ? ['Tab', f] : ['Shift+Tab', r];
}
const keys = (k, n) => Array(n).fill(k);
async function onScreenLines(p) { // lines of the active source element inside the viewport
  return p.evaluate(() => { const c = [...document.querySelectorAll('textarea, [role=tabpanel] pre, pre')].filter(e => e.offsetParent && (e.value ?? e.textContent).length > 500)[0]; if (!c) return null;
    const r = c.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(c).lineHeight) || 18; const total = (c.value ?? c.textContent).replace(/\n$/, '').split('\n').length;
    const visPx = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)); const boxPx = Math.min(visPx, c.clientHeight || visPx); return `~${Math.min(total, Math.floor(boxPx / lh))} of ${total} lines on screen`; });
}

// ---- task definitions -------------------------------------------------------------------------
const START_T1 = AD.route('register-draft', 'stored');
const START_T2 = AD.route('dialog-return', 'ready');
const t1Target = AD.sourceTarget.T1; // released: tab "React source" | preview: button "TSX source"
const TASKS = {
  T1: { start: async p => { await go(p, START_T1); },
    success: async p => (await AD.sourceText(p).catch(() => '')) === REG,
    pointer: async () => ({ desc: [`click ${t1Target.kind} "${t1Target.name}"`], run: async p => { await p.getByRole(t1Target.kind, { name: t1Target.name }).click(); } }),
    keyboard: async b => { if (t1Target.kind === 'tab') { // tablist: Tab to the selected tab, then ArrowRight (automatic activation verified at runtime)
        const [k, n] = await bestRoute(b, TASKS.T1.start, /^Live preview$/); return { desc: [...keys(k, n), 'ArrowRight'], run: async p => { for (const x of keys(k, n)) await p.keyboard.press(x); await p.keyboard.press('ArrowRight'); } }; }
      const [k, n] = await bestRoute(b, TASKS.T1.start, new RegExp('^' + t1Target.name + '$')); return { desc: [...keys(k, n), 'Enter'], run: async p => { for (const x of keys(k, n)) await p.keyboard.press(x); await p.keyboard.press('Enter'); } }; } },
  T2: { start: async p => { await go(p, START_T2); await AD.showSource(p); await sleep(150); },
    pointer: async () => ({ desc: [`click "${AD.sourceTarget.T2copy}"`], run: async p => { await p.getByRole('button', { name: AD.sourceTarget.T2copy }).click(); } }),
    keyboard: async b => { const [k, n] = await bestRoute(b, TASKS.T2.start, new RegExp('^' + AD.sourceTarget.T2copy + '$')); return { desc: [...keys(k, n), 'Enter'], run: async p => { for (const x of keys(k, n)) await p.keyboard.press(x); await p.keyboard.press('Enter'); } }; } },
};

async function trial(b, task, mode, i, path) {
  const bn = b.browserType().name(); const { ctx, p, net, errs } = await newPage(b);
  try {
    await TASKS[task].start(p); const sentinel = `SENTINEL-${bn}-${task}-${mode}-${i}-${Date.now()}`;
    if (task === 'T2') await p.evaluate(s => navigator.clipboard.writeText(s), sentinel);
    await resetStart(p); const start_focus = await focusName(p);
    const t0 = now(); await path.run(p);
    let ok, ms, identity = '', onscreen = '';
    if (task === 'T1') { ok = !!(await poll(() => TASKS.T1.success(p))); ms = now() - t0; const t = await AD.sourceText(p).catch(() => ''); identity = `${Buffer.byteLength(t)}B sha256:${sha(t).slice(0, 16)} finalNL:${t.endsWith('\n')}`; onscreen = await onScreenLines(p); }
    else { const clip = await poll(async () => { const t = await p.evaluate(() => navigator.clipboard.readText()); return t !== sentinel ? t : false; }); ms = now() - t0; ok = !!clip && clip.replace(/\r\n/g, '\n') === FOC;
      identity = clip ? `${Buffer.byteLength(clip)}B raw-sha256:${sha(clip).slice(0, 16)} finalNL:${clip.endsWith('\n')} exact:${clip === FOC}` : 'clipboard unchanged'; onscreen = await onScreenLines(p); }
    const ev = `${AD.name}-${bn}-${task}-${mode}-${i}.png`; if (i === 1) await p.screenshot({ path: `${outDir}/${ev}` });
    rows.push({ task, product: AD.name, artifact_sha256: artifactSha, browser: bn, browser_version: b.version(), viewport: `${VP.width}x${VP.height}`, modality: mode, trial: i, start_focus,
      actions: path.desc.length, action_path: compress(path.desc), ms, ok, onscreen, identity, notes: [net.length ? `requests:${net.length}` : '', errs.length ? `pageErrors:${errs.length}` : ''].filter(Boolean).join(' '), evidence: i === 1 ? ev : '', ts: new Date().toISOString() });
  } catch (e) { rows.push({ task, product: AD.name, browser: bn, modality: mode, trial: i, ok: false, notes: 'RUN ERROR ' + String(e.message).split('\n')[0].slice(0, 200), ts: new Date().toISOString() }); }
  finally { await ctx.close(); }
}
function compress(desc) { const out = []; for (const d of desc) { const last = out.at(-1); if (last && last.k === d) last.n++; else out.push({ k: d, n: 1 }); } return out.map(x => x.n > 1 ? `${x.k}×${x.n}` : x.k).join(' > '); }

// ---- A1 / A2 (Atlas-specific) ------------------------------------------------------------------
// Keyboard journeys use a leg planner: for each leg, the shortest Tab or Shift+Tab route to the leg's
// target is found on throwaway pages (replaying the earlier legs), then the fixed plan is replayed per trial.
// A leg's `wait` is a look (results rendered), never an action.
async function verifyA5(p) { return { ctrl: await p.getByRole('button', { name: /0x00\s*CTRL/ }).getAttribute('aria-pressed'), draft: await p.getByRole('textbox', { name: /Draft byte/ }).inputValue(),
  bits: (await p.locator('code').allInnerTexts()).filter(t => /^[01]$/.test(t)).join(''), hash: new URL(p.url()).hash }; }
const a5ok = v => v.ctrl === 'true' && v.draft === 'A5' && v.bits === '00001001';
// before any text entry, wait (look, not an action) until the caret is in an editable field: the Atlas moves
// focus one animation frame after activation, and scripted typing faster than that would lose characters
const caretReady = p => poll(() => p.evaluate(() => { const a = document.activeElement; return !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable); }), 1500);
async function execLeg(p, leg) { for (let k = 0; k < leg.n; k++) await p.keyboard.press(leg.dir); for (const t of leg.then) { if (typeof t === 'object') { await caretReady(p); await p.keyboard.type(t.type); } else { await p.keyboard.press(t); if (t === 'Enter') await settle(p); } } if (leg.wait) await leg.wait(p); }
// after Enter the Atlas moves focus in a requestAnimationFrame callback: wait two frames (look, not an action)
const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
async function planLegs(b, start, legs) {
  const plan = [];
  for (const leg of legs) {
    let best = null;
    if (!leg.target) best = { dir: 'Tab', n: 0 };
    else for (const dir of ['Tab', 'Shift+Tab']) { const { ctx, p } = await newPage(b); try { await start(p); for (const d of plan) await execLeg(p, d);
        if (leg.target.test(await focusName(p))) { best = { dir, n: 0 }; break; }
        for (let n = 1; n <= 90; n++) { await p.keyboard.press(dir); if (leg.target.test(await focusName(p))) { if (!best || n < best.n) best = { dir, n }; break; } } } finally { await ctx.close(); } }
    if (!best) throw Error('no keyboard route to ' + leg.target); plan.push({ ...best, then: leg.then, wait: leg.wait, label: leg.label });
  }
  return plan;
}
const planDesc = plan => plan.flatMap(l => [...keys(l.dir, l.n), ...l.then.map(t => typeof t === 'object' ? `type "${t.type}"` : t)]);
const resultsSettled = (n, re) => async p => { await poll(async () => { const btns = await p.getByRole('region', { name: 'Find a state' }).getByRole('button').allInnerTexts(); return btns.length === n && re.test(btns[0]); }, 3000); };
function push(task, b, mode, i, desc, t0, ok, identity, notes = '', start_focus = 'body') { rows.push({ task, product: AD.name, artifact_sha256: artifactSha, browser: b.browserType().name(), browser_version: b.version(), viewport: '1440x900', modality: mode, trial: i, start_focus, actions: desc.length, action_path: compress(desc), ms: now() - t0, ok, identity, notes, ts: new Date().toISOString() }); }
const startStored = async p => { await go(p, AD.route('register-draft', 'stored')); await resetStart(p); };

async function aJourneys(b) {
  const bn = b.browserType().name();
  if (productKey === 'released') {
    const searchPlan = await planLegs(b, startStored, [{ target: /^Filter cases$/, then: [{ type: 'Preserved draft' }] }]);
    const fbPlan = await planLegs(b, startStored, [{ target: /^Specimen state\b/, then: ['ArrowDown'] }]);
    for (const mode of ['keyboard', 'pointer']) for (let i = 1; i <= 3; i++) {
      // search attempt (state-level search unavailable: counted separately)
      { const { ctx, p } = await newPage(b); await startStored(p); let desc, t0 = now();
        if (mode === 'pointer') { desc = ['click "Filter cases"', 'type "Preserved draft"']; await p.getByRole('searchbox', { name: 'Filter cases' }).click(); await p.keyboard.type('Preserved draft'); }
        else { desc = planDesc(searchPlan); for (const l of searchPlan) await execLeg(p, l); }
        await sleep(200); const vis = []; for (const l of await p.getByRole('navigation', { name: 'Cases' }).getByRole('link').all()) if (await l.isVisible()) vis.push(await l.innerText());
        push('A1-search', b, mode, i, desc, t0, 'unavailable', `results:${vis.length}`, 'state-level search unavailable in alpha.1 (case filter only)'); await ctx.close(); }
      // fallback navigation path
      { const { ctx, p } = await newPage(b); await startStored(p); let desc, t0 = now();
        if (mode === 'pointer') { desc = ['click "Specimen state"', 'choose "Preserved draft"']; const sel = p.getByRole('combobox', { name: 'Specimen state' }); await sel.click(); await sel.selectOption({ label: 'Preserved draft' }); }
        else { desc = planDesc(fbPlan); for (const l of fbPlan) await execLeg(p, l); }
        const v = await poll(async () => { const r = await verifyA5(p); return a5ok(r) ? r : false; }, 3000);
        push('A1-fallback', b, mode, i, desc, t0, !!v, JSON.stringify(v || await verifyA5(p)), 'fallback: Specimen state native select (pointer counts open + choose)'); await ctx.close(); }
    }
    return;
  }
  // preview / candidate: A1 Find, then A2 pin journey continuing from A1's end state
  const a1Legs = [{ target: /^Find state$/, then: ['Enter', { type: 'Preserved draft' }], wait: resultsSettled(1, /^Preserved draft/) }, { target: null, then: ['Enter'] }];
  const a1Plan = await planLegs(b, startStored, a1Legs);
  const afterA1 = async p => { await startStored(p); for (const l of a1Plan) await execLeg(p, l); await poll(async () => a5ok(await verifyA5(p)), 3000); };
  const a2Plan = await planLegs(b, afterA1, [
    { target: /^Pin state$/, then: ['Enter'] },
    { target: /^Filter cases and states/, then: ['Control+A', { type: 'Queue ready' }], wait: resultsSettled(1, /^Queue ready/) },
    { target: null, then: ['Enter'] },
    { target: /^Release pin$/, then: ['Enter'] }]);
  const insp = p => p.getByRole('complementary', { name: /inspector/i });
  const held = async p => poll(async () => { const live = (await p.locator('article h1').innerText()).trim(); const ih = (await insp(p).locator('h3').first().innerText()).trim();
    return live === 'Queue ready' && ih === 'Preserved draft' && (await insp(p).innerText()).includes('CTRL retains draft A5') ? { live, inspector: ih } : false; }, 3000);
  const follows = async p => poll(async () => (await insp(p).locator('h3').first().innerText()).trim() === 'Queue ready', 3000);
  for (const mode of ['keyboard', 'pointer']) for (let i = 1; i <= 3; i++) {
    const { ctx, p } = await newPage(b);
    try { await startStored(p);
      let desc, t0 = now();
      if (mode === 'pointer') { desc = ['click "Find state"', 'type "Preserved draft"', 'click result "Preserved draft"']; await p.getByRole('button', { name: 'Find state' }).click(); await caretReady(p); await p.keyboard.type('Preserved draft'); await p.getByRole('region', { name: 'Find a state' }).getByRole('button', { name: /^Preserved draft/ }).click(); }
      else { desc = planDesc(a1Plan); for (const l of a1Plan) await execLeg(p, l); }
      const v = await poll(async () => { const r = await verifyA5(p); return a5ok(r) ? r : false; }, 3000);
      push('A1', b, mode, i, desc, t0, !!v, JSON.stringify(v || await verifyA5(p)));
      if (!v) continue;
      // A2 from A1 end state
      let d2, t2 = now(), h, fol;
      if (mode === 'pointer') { const box = p.getByRole('searchbox', { name: /Filter cases and states/ }); d2 = ['click "Pin state"']; await p.getByRole('button', { name: 'Pin state' }).click();
        if (!(await box.isVisible())) { d2.push('click "Find state"'); await p.getByRole('button', { name: 'Find state' }).click(); }
        d2.push('click search box', 'click search box', 'click search box', 'type "Queue ready"', 'click result "Queue ready"'); await box.click({ clickCount: 3 }); await p.keyboard.type('Queue ready');
        await p.getByRole('region', { name: 'Find a state' }).getByRole('button', { name: /^Queue ready/ }).click(); h = await held(p); d2.push('click "Release pin"'); await p.getByRole('button', { name: 'Release pin' }).click(); fol = await follows(p); }
      else { d2 = planDesc(a2Plan); for (const l of a2Plan.slice(0, 3)) await execLeg(p, l); h = await held(p); await execLeg(p, a2Plan[3]); fol = await follows(p); }
      push('A2', b, mode, i, d2, t2, !!h && !!fol, JSON.stringify({ held: h, releasedFollows: !!fol }), 'continues from A1 end state; release step included', 'A1 end state');
    } catch (e) { rows.push({ task: 'A1/A2', product: AD.name, browser: bn, modality: mode, trial: i, ok: false, notes: 'RUN ERROR ' + String(e.message).split('\n')[0].slice(0, 200), ts: new Date().toISOString() }); }
    finally { await ctx.close(); }
  }
}

// ---- run -------------------------------------------------------------------------------------
const ONLY = process.env.ONLY || '';
for (const en of engines.split(',')) {
  const b = en === 'chromium' ? await chromium.launch() : await firefox.launch({ executablePath: ffbin, firefoxUserPrefs: { 'dom.events.testing.asyncClipboard': true } });
  try {
    if (ONLY !== 'A') for (const task of ['T1', 'T2']) for (const mode of ['keyboard', 'pointer']) { const path = await TASKS[task][mode](b); for (let i = 1; i <= 3; i++) await trial(b, task, mode, i, path); console.error(en, task, mode, rows.slice(-3).map(r => r.ok)); }
    if (ONLY !== 'T') { await aJourneys(b); console.error(en, 'A1/A2 done', JSON.stringify(rows.filter(r => /^A/.test(r.task) && r.browser === en).map(r => [r.task, r.modality, r.ok, r.actions]))); }
  } finally { await b.close(); }
}
const suffix = ONLY ? '-' + ONLY : '';
writeFileSync(`${outDir}/${AD.name}-tasks${suffix}.json`, JSON.stringify({ product: AD.name, html, sha256: artifactSha, generated: new Date().toISOString(), rows }, null, 2));
console.log(JSON.stringify({ product: AD.name, n: rows.length, fails: rows.filter(r => r.ok === false).length }));
