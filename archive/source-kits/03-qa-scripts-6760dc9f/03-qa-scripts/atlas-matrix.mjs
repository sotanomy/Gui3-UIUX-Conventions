// GUI3 Iteration 0015 · Executor 03 · independent Atlas acceptance matrix.
// usage: node atlas-matrix.mjs <product:released|preview> <htmlPath> <casebookDir|-> <demoDir> <outDir> <firefoxBin> <axePath>
// Runs every check in Chromium and Firefox, offline (context offline + all non-file requests logged).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as A from './atlas-adapters.mjs';
const { chromium, firefox } = createRequire('/opt/node-tools/')('playwright');
const [,, productKey, html, casebookDir, demoDir, outDir, ffbin, axePath] = process.argv;
const AD = A[productKey]; mkdirSync(outDir, { recursive: true });
const fileSha = createHash('sha256').update(readFileSync(html)).digest('hex');
const rows = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));

const NEW_CONTRACT = new Set(['M05', 'M12', 'M16', 'M17']);
function row(b, check, cov, expected, observed, result, extra = {}) {
  if (productKey === 'released' && NEW_CONTRACT.has(check.slice(0, 3)) && result !== 'ABSENT') result = 'BASELINE';
  rows.push({ product: AD.name, artifact_sha256: fileSha, browser: b.browserType().name(), browser_version: b.version(), check, coverage_case: cov,
    viewport: extra.viewport ?? '1440x900', theme: extra.theme ?? 'light', expected, observed: typeof observed === 'string' ? observed : JSON.stringify(observed), result,
    evidence: extra.evidence ?? '', ts: new Date().toISOString() });
  console.error(`[${b.browserType().name()}] ${check}: ${result} ${typeof observed === 'string' ? observed.slice(0, 120) : JSON.stringify(observed).slice(0, 120)}`);
}
async function guard(b, check, cov, expected, fn, extra) { try { await fn(); } catch (e) { row(b, check, cov, expected, 'ERROR ' + String(e.message || e).split('\n')[0].slice(0, 300), 'FAIL', extra); } }

async function session(b, { viewport = { width: 1440, height: 900 }, js = true, clip = null } = {}) {
  const ctx = await b.newContext({ viewport, offline: true, javaScriptEnabled: js });
  if (b.browserType().name() === 'chromium') await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  if (clip) await ctx.addInitScript(mode => { // instrumented clipboard: simulated success or denial
    window.__copied = []; const wt = async t => { window.__copied.push(t); if (mode === 'deny') throw new DOMException('denied by test', 'NotAllowedError'); };
    try { Object.defineProperty(navigator.clipboard, 'writeText', { value: wt, configurable: true }); } catch { navigator.clipboard.writeText = wt; } }, clip);
  const p = await ctx.newPage(); const net = [], errs = [], cons = [];
  ctx.on('request', r => { const u = r.url(); if (!/^(file|data|blob|about):/.test(u)) net.push(u); });
  p.on('pageerror', e => errs.push(String(e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') cons.push(m.text().slice(0, 200)); });
  const go = async (hash = '') => { await p.goto('file://' + html + hash); await p.waitForLoadState('load'); await sleep(250); };
  return { ctx, p, net, errs, cons, go };
}
const focusDesc = p => p.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : `${a.tagName.toLowerCase()}${a.getAttribute('role') ? '[' + a.getAttribute('role') + ']' : ''} "${(a.getAttribute('aria-label') || a.innerText || a.value || '').trim().slice(0, 40)}"`; });

async function runBrowser(b) {
  const bn = b.browserType().name();
  const demo = f => readFileSync(demoDir + '/' + f, 'utf8');

  // M01 offline load + errors at default route
  await guard(b, 'M01 offline default load', 'A15-OFFLINE', '0 non-file requests, 0 page errors', async () => {
    const s = await session(b); await s.go(); await sleep(500);
    await s.p.screenshot({ path: `${outDir}/${AD.name}-${bn}-default.png` });
    row(b, 'M01 offline default load', 'A15-OFFLINE', '0 non-file requests, 0 page errors', { requests: s.net, pageErrors: s.errs, consoleErrors: s.cons, defaultUrlHash: new URL(s.p.url()).hash },
      s.net.length === 0 && s.errs.length === 0 ? 'PASS' : 'FAIL', { evidence: `${AD.name}-${bn}-default.png` }); await s.ctx.close(); });

  // M02 inventory
  await guard(b, 'M02 inventory 3 cases / 11 states', 'A15-FIND', '3 cases, 11 states', async () => {
    const s = await session(b); await s.go(); const inv = await AD.inventory(s.p, s.go);
    row(b, 'M02 inventory 3 cases / 11 states', 'A15-FIND', '3 cases, 11 states', inv, inv.cases === 3 && inv.states === 11 ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M03 all 11 hash routes
  await guard(b, 'M03 all 11 hash routes', 'A15-OFFLINE', 'each #case&state route shows its state', async () => {
    const s = await session(b); const bad = []; await s.go();
    for (const st of A.STATES) { await s.go(AD.route(st[0], st[1])); const sh = await AD.stateShown(s.p); if (!AD.matches(sh, st)) bad.push({ route: st[0] + '/' + st[1], shown: sh }); }
    row(b, 'M03 all 11 hash routes', 'A15-OFFLINE', 'each #case&state route shows its state', { routes: A.STATES.length, mismatches: bad, requests: s.net.length, pageErrors: s.errs },
      bad.length === 0 && s.errs.length === 0 && s.net.length === 0 ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M04 original register ID 0
  await guard(b, 'M04 register ID 0 at stored route', 'A15-SOURCE', 'CTRL 0x00 pressed, stored 09, draft 09', async () => {
    const s = await session(b); await s.go(AD.route('register-draft', 'stored'));
    const o = { ctrlPressed: await s.p.getByRole('button', { name: /0x00\s*CTRL/ }).getAttribute('aria-pressed'), status: (await s.p.getByRole('status').first().innerText()).trim(), draft: await s.p.getByRole('textbox', { name: /Draft byte/ }).inputValue() };
    row(b, 'M04 register ID 0 at stored route', 'A15-SOURCE', 'CTRL 0x00 pressed, stored 09, draft 09', o, o.ctrlPressed === 'true' && /09/.test(o.status) && o.draft === '09' ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M05 search "Preserved draft"
  await guard(b, 'M05 Find "Preserved draft"', 'A15-FIND', 'released baseline: record count; target: 1 state result opening register-draft/pending', async () => {
    const s = await session(b); await s.go(AD.route('register-draft', 'stored')); const res = await AD.search(s.p, 'Preserved draft');
    let opened = null;
    if (productKey !== 'released' && res.length) { await s.p.keyboard.press('Enter'); await sleep(250); opened = { hash: new URL(s.p.url()).hash, draft: await s.p.getByRole('textbox', { name: /Draft byte/ }).inputValue().catch(() => null) }; }
    const pass = productKey === 'released' ? 'INFO' : (res.length === 1 && opened?.hash.includes('state=pending') && opened?.draft === 'A5' ? 'PASS' : 'FAIL');
    row(b, 'M05 Find "Preserved draft"', 'A15-FIND', 'released baseline: record count; target: 1 state result opening register-draft/pending', { results: res.length, labels: res, opened }, pass); await s.ctx.close(); });

  // M06 direct route pending -> A5
  await guard(b, 'M06 direct route register-draft/pending', 'A15-FIND', 'CTRL 0x00, stored 09, draft A5', async () => {
    const s = await session(b); await s.go(AD.route('register-draft', 'pending'));
    const o = { ctrlPressed: await s.p.getByRole('button', { name: /0x00\s*CTRL/ }).getAttribute('aria-pressed'), status: (await s.p.getByRole('status').first().innerText()).trim(), draft: await s.p.getByRole('textbox', { name: /Draft byte/ }).inputValue(), bits: (await s.p.locator('code').allInnerTexts()).filter(t => /^[01]$/.test(t)).join('') };
    row(b, 'M06 direct route register-draft/pending', 'A15-FIND', 'CTRL 0x00, stored 09, draft A5', o, o.ctrlPressed === 'true' && o.draft === 'A5' && o.bits === '00001001' ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M07 browser history
  await guard(b, 'M07 browser back/forward', 'A15-FIND', 'UI navigation updates hash; Back restores Stored byte; Forward restores Preserved draft', async () => {
    const s = await session(b); await s.go(AD.route('register-draft', 'stored')); await AD.uiSelectState(s.p, 'Preserved draft'); await sleep(250);
    const h1 = new URL(s.p.url()).hash; await s.p.goBack(); await sleep(300); const back = { hash: new URL(s.p.url()).hash, shown: await AD.stateShown(s.p) };
    await s.p.goForward(); await sleep(300); const fwd = { hash: new URL(s.p.url()).hash, shown: await AD.stateShown(s.p) };
    const ok = h1.includes('state=pending') && AD.matches(back.shown, A.STATES[0]) && AD.matches(fwd.shown, A.STATES[1]);
    row(b, 'M07 browser back/forward', 'A15-FIND', 'UI navigation updates hash; Back restores Stored byte; Forward restores Preserved draft', { afterSelect: h1, back, fwd }, ok ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M08 exact source incl. final newline, all 3 cases
  await guard(b, 'M08 exact TSX source (3 cases)', 'A15-SOURCE', 'source view === demo file bytes incl. final newline', async () => {
    const s = await session(b); const out = {};
    for (const [c, f] of Object.entries(A.SOURCES)) { await s.go(AD.route(c, A.STATES.find(x => x[0] === c)[1])); await AD.showSource(s.p); await sleep(150);
      const t = await AD.sourceText(s.p); const w = demo(f); out[f] = { exact: t === w, bytes: Buffer.byteLength(t), want: Buffer.byteLength(w), finalNL: t.endsWith('\n') }; }
    row(b, 'M08 exact TSX source (3 cases)', 'A15-SOURCE', 'source view === demo file bytes incl. final newline', out, Object.values(out).every(v => v.exact && v.finalNL) ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M09 copy success (instrumented) and M10 denial fallback
  for (const mode of ['success', 'deny']) await guard(b, `M${mode === 'success' ? '09' : '10'} copy ${mode}`, 'A15-SOURCE', mode === 'success' ? 'writeText receives exact FocusCase.tsx' : 'denial: full source selected for system copy + feedback', async () => {
    const s = await session(b, { clip: mode }); await s.go(AD.route('dialog-return', 'ready')); await AD.showSource(s.p); await sleep(150);
    await AD.copyButton(s.p).click(); await sleep(300);
    const copied = await s.p.evaluate(() => window.__copied); const want = demo('FocusCase.tsx');
    const sel = await s.p.evaluate(() => { const a = document.activeElement; if (a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT')) return a.value.slice(a.selectionStart, a.selectionEnd); const g = window.getSelection(); return g.rangeCount ? g.getRangeAt(0).cloneContents().textContent : ''; });
    let sys = null; if (mode === 'deny') { await s.p.evaluate(() => navigator.clipboard.readText()).catch(() => null); const sentinel = 'SENTINEL-' + Date.now();
      await s.p.evaluate(async t => { const n = Object.getOwnPropertyDescriptor(Clipboard.prototype, 'writeText'); await n.value.call(navigator.clipboard, t); }, sentinel).catch(() => null);
      await s.p.keyboard.press('Control+C'); await sleep(300); const got = await s.p.evaluate(() => navigator.clipboard.readText()).catch(e => 'ERR ' + e);
      sys = { changed: got !== sentinel, exact: got === want, normalizedExact: got.replace(/\r\n/g, '\n') === want, len: got.length, finalNL: got.endsWith('\n') }; }
    const status = (await s.p.getByRole('status').allInnerTexts()).join(' | ');
    if (mode === 'success') row(b, 'M09 copy success', 'A15-SOURCE', 'writeText receives exact FocusCase.tsx', { calls: copied.length, exact: copied[0] === want, finalNL: copied[0]?.endsWith('\n'), status }, copied[0] === want ? 'PASS' : 'FAIL');
    else row(b, 'M10 copy denial fallback', 'A15-SOURCE', 'denial: full source selected; system Ctrl+C yields exact bytes incl. final newline', { calls: copied.length, selectionExact: sel === want, selectionBytes: Buffer.byteLength(sel), systemCopy: sys, focus: await focusDesc(s.p), status }, sel === want && sys?.exact ? 'PASS' : 'FAIL');
    await s.ctx.close(); });

  // M11 edited draft survives source view switch
  await guard(b, 'M11 edited draft C4 survives source switch', 'A15-SOURCE', 'draft C4 retained after source and back', async () => {
    const s = await session(b); await s.go(AD.route('register-draft', 'pending')); const box = s.p.getByRole('textbox', { name: /Draft byte/ });
    await box.fill('C4'); await AD.showSource(s.p); await sleep(150); await AD.showLive(s.p); await sleep(150); const v = await s.p.getByRole('textbox', { name: /Draft byte/ }).inputValue();
    row(b, 'M11 edited draft C4 survives source switch', 'A15-SOURCE', 'draft C4 retained after source and back', { draftAfter: v }, v === 'C4' ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M12 pin A while live B, then release
  await guard(b, 'M12 pin A while B live, release', 'A15-PIN', 'inspector holds Preserved draft while Queue ready is live; release follows Queue ready', async () => {
    if (!AD.hasPin) { row(b, 'M12 pin A while B live, release', 'A15-PIN', 'inspector holds Preserved draft while Queue ready is live; release follows Queue ready', 'no pin control in this build', 'ABSENT'); return; }
    const s = await session(b); await s.go(AD.route('register-draft', 'pending')); await s.p.getByRole('button', { name: 'Pin state' }).click(); await sleep(150);
    await AD.uiSelectState(s.p, 'Queue ready'); await sleep(250);
    const insp = s.p.getByRole('complementary', { name: /inspector/i });
    const during = { live: (await s.p.locator('article h1').innerText()).trim(), inspector: (await insp.locator('h3').first().innerText()).trim(), expected: (await insp.innerText()).includes('CTRL retains draft A5'), hash: new URL(s.p.url()).hash };
    await s.p.getByRole('button', { name: 'Release pin' }).click(); await sleep(200);
    const after = { inspector: (await insp.locator('h3').first().innerText()).trim() };
    await s.p.screenshot({ path: `${outDir}/${AD.name}-${bn}-pin-released.png` });
    row(b, 'M12 pin A while B live, release', 'A15-PIN', 'inspector holds Preserved draft while Queue ready is live; release follows Queue ready', { during, after },
      during.live === 'Queue ready' && during.inspector === 'Preserved draft' && during.expected && after.inspector === 'Queue ready' ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M13 modal Escape returns focus to opener
  await guard(b, 'M13 dialog Escape returns focus', 'A15-FOCUS', 'dialog closes on Escape; focus on "Clear completed runs"', async () => {
    const s = await session(b); await s.go(AD.route('dialog-return', 'ready')); const opener = s.p.getByRole('button', { name: 'Clear completed runs' });
    await opener.focus(); await s.p.keyboard.press('Enter'); await sleep(200);
    const open = await s.p.locator('dialog[open], [role=dialog]:visible, [role=alertdialog]:visible').count(); const inside = await focusDesc(s.p);
    await s.p.keyboard.press('Escape'); await sleep(200);
    const o = { dialogOpened: open > 0, focusInDialog: inside, openAfterEsc: await s.p.locator('dialog[open], [role=dialog]:visible, [role=alertdialog]:visible').count(), focusAfter: await focusDesc(s.p), rows: await s.p.locator('table tbody tr').count() };
    row(b, 'M13 dialog Escape returns focus', 'A15-FOCUS', 'dialog closes on Escape; focus on "Clear completed runs"', o, o.dialogOpened && o.openAfterEsc === 0 && /Clear completed runs/.test(o.focusAfter) && o.rows === 3 ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M14 visible focus on the first 40 tab stops
  await guard(b, 'M14 visible focus indicator (Tab walk)', 'A15-FOCUS', 'every tab stop shows a focus indicator', async () => {
    const s = await session(b); await s.go(AD.route('register-draft', 'stored')); await s.p.evaluate(() => document.activeElement?.blur());
    const stops = [], missing = []; const seen = new Set();
    for (let i = 0; i < 40; i++) { await s.p.keyboard.press('Tab'); await sleep(30);
      // indicator = any outline/box-shadow/border/background difference on the element or its two nearest
      // ancestors between focused and blurred state (covers :focus-within wrappers)
      const snap = () => s.p.evaluate(() => { const a = window.__probe; const out = []; let e = a; for (let k = 0; k < 3 && e && e !== document.body; k++, e = e.parentElement) { const c = getComputedStyle(e);
        out.push([c.outlineStyle, c.outlineWidth, c.outlineColor, c.boxShadow, c.borderTopColor, c.borderBottomColor, c.backgroundColor].join('|')); } return out; });
      const id0 = await s.p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; window.__probe = a; return a.tagName + '|' + (a.getAttribute('aria-label') || a.innerText || a.value || '').trim().slice(0, 30); });
      let info = null; if (id0) { const on = await snap(); await s.p.evaluate(() => { const a = window.__probe; a.blur(); }); const off = await snap();
        await s.p.evaluate(() => { const a = window.__probe; a.focus({ focusVisible: true }); });
        const changedAt = on.map((v, k) => v !== off[k] ? k : -1).filter(k => k >= 0); info = { id: id0, f: { o: changedAt.length ? 'changed@' + changedAt.join(',') : '', bs: '' } }; }
      if (!info) break; if (seen.has(info.id)) { stops.push(info.id + ' (repeat)'); break; } seen.add(info.id); stops.push(info.id);
      if (!info.f.o && !info.f.bs) missing.push(info.id); }
    row(b, 'M14 visible focus indicator (Tab walk)', 'A15-FOCUS', 'every tab stop shows a focus indicator', { stops: stops.length, missing, first: stops.slice(0, 12) }, missing.length === 0 ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M15 widths x themes: overflow, rail, axe
  const axeSrc = readFileSync(axePath, 'utf8');
  for (const theme of ['light', 'dark']) for (const w of [1440, 960, 320]) await guard(b, `M15 layout+axe ${w}px ${theme}`, 'A15-SHELL', 'no horizontal overflow; axe: 0 serious/critical', async () => {
    const vp = { width: w, height: w === 320 ? 720 : 900 }; const s = await session(b, { viewport: vp }); await s.go(AD.route('register-draft', 'stored')); await AD.setTheme(s.p, theme); await sleep(250);
    const geo = await s.p.evaluate(() => { const m = document.querySelector('main'); const rail = document.querySelector('[aria-label="Primary activities"], [aria-label="Activity bar"]'); const r = rail?.getBoundingClientRect();
      return { theme: m?.dataset.gui3Theme, scrollW: document.documentElement.scrollWidth, innerW: innerWidth, railW: r && r.width && getComputedStyle(rail).display !== 'none' ? Math.round(r.width) : 0 }; });
    await s.p.addScriptTag({ content: axeSrc }); const ax = await s.p.evaluate(async () => { const r = await axe.run(document, { resultTypes: ['violations'] }); return r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length })); });
    const serious = ax.filter(v => ['serious', 'critical'].includes(v.impact));
    const ev = `${AD.name}-${bn}-${w}-${theme}.png`; await s.p.screenshot({ path: `${outDir}/${ev}` });
    row(b, `M15 layout+axe ${w}px ${theme}`, 'A15-SHELL', 'no horizontal overflow; axe: 0 serious/critical', { ...geo, axe: ax },
      geo.scrollW <= geo.innerW && serious.length === 0 && geo.theme === theme ? 'PASS' : 'FAIL', { viewport: `${vp.width}x${vp.height}`, theme, evidence: ev }); await s.ctx.close(); });

  // M16 320px: Find opens explorer, Escape returns to opener, inspector follows editor in reading order
  await guard(b, 'M16 320px Find/Escape/reading order', 'A15-SHELL', 'Find opens explorer; Escape returns focus to Find; inspector after editor', async () => {
    const s = await session(b, { viewport: { width: 320, height: 720 } }); await s.go(AD.route('register-draft', 'stored'));
    const order = await s.p.evaluate(() => { const ed = document.querySelector('article, [aria-label="Case editor"]'); const ins = document.querySelector('[role=complementary][aria-label*="nspector"], aside[aria-label*="nspector"]');
      if (!ed || !ins) return { found: false }; const pos = ed.compareDocumentPosition(ins); const re = ed.getBoundingClientRect(), ri = ins.getBoundingClientRect();
      return { found: true, domAfter: !!(pos & Node.DOCUMENT_POSITION_FOLLOWING), visualAfter: ri.top >= re.bottom - 1, insVisible: ri.width > 0 && ri.height > 0 }; });
    let find = 'n/a';
    const fb = s.p.getByRole('button', { name: 'Find state' });
    if (await fb.count()) { await fb.focus(); await s.p.keyboard.press('Enter'); await sleep(200); const box = s.p.getByRole('searchbox').first(); const vis = await box.isVisible();
      const f1 = await focusDesc(s.p); await s.p.keyboard.press('Escape'); await sleep(200); find = { explorerVisible: vis, focusAfterOpen: f1, focusAfterEsc: await focusDesc(s.p), explorerAfterEsc: await box.isVisible() }; }
    else { const sb = s.p.getByRole('button', { name: 'Search cases' }); if (await sb.count()) { await sb.focus(); await s.p.keyboard.press('Enter'); await sleep(200); const f1 = await focusDesc(s.p); await s.p.keyboard.press('Escape'); await sleep(200); find = { opener: 'Search cases', focusAfterOpen: f1, focusAfterEsc: await focusDesc(s.p) }; } }
    const ev = `${AD.name}-${bn}-320-find.png`; await s.p.screenshot({ path: `${outDir}/${ev}`, fullPage: true });
    const ok = order.found && order.domAfter && (!order.insVisible || order.visualAfter) && typeof find === 'object' && find.explorerVisible && /Find state/.test(find.focusAfterEsc);
    row(b, 'M16 320px Find/Escape/reading order', 'A15-SHELL', 'Find opens explorer; Escape returns focus to Find; inspector after editor', { order, find }, ok ? 'PASS' : 'FAIL', { viewport: '320x720', evidence: ev }); await s.ctx.close(); });

  // M17 nested chooser + remembered child (preview/candidate)
  await guard(b, 'M17 nested rail chooser + remembered child', 'A15-SHELL', 'chooser opens, arrows move, Escape returns to chooser; child view remembered per group', async () => {
    if (!AD.hasNestedRail) { row(b, 'M17 nested rail chooser + remembered child', 'A15-SHELL', 'chooser opens, arrows move, Escape returns to chooser; child view remembered per group', 'no nested rail in this build', 'ABSENT'); return; }
    const s = await session(b); await s.go(AD.route('register-draft', 'stored'));
    const ch = s.p.getByRole('button', { name: /^Choose .* view/ }).first(); await ch.focus(); await s.p.keyboard.press('Enter'); await sleep(200);
    const menu = await s.p.evaluate(() => [...document.querySelectorAll('[role=menu],[role=listbox],[role=dialog],[popover]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (!e.hasAttribute('popover') || e.matches(':popover-open')); }).length); const expanded = await ch.getAttribute('aria-expanded'); const f1 = await focusDesc(s.p); await s.p.keyboard.press('ArrowDown'); await sleep(80); const f2 = await focusDesc(s.p);
    await s.p.keyboard.press('Escape'); await sleep(150); const f3 = await focusDesc(s.p);
    await s.p.getByRole('toolbar', { name: /views$/ }).first().getByRole('button', { name: 'Browse cases' }).click(); await sleep(100);
    const groups = s.p.getByRole('toolbar', { name: 'Primary activities' }); await groups.getByRole('button', { name: 'Review' }).click(); await sleep(150); await groups.getByRole('button', { name: 'Conventions' }).click(); await sleep(150);
    const remembered = await s.p.getByRole('toolbar', { name: /views$/ }).first().getByRole('button', { name: 'Browse cases' }).getAttribute('aria-pressed');
    const o = { menuOpened: menu > 0, expandedOnOpen: expanded, focusOnOpen: f1, afterArrow: f2, afterEsc: f3, expandedAfterEsc: await ch.getAttribute('aria-expanded'), browseRemembered: remembered };
    row(b, 'M17 nested rail chooser + remembered child', 'A15-SHELL', 'chooser opens, arrows move, Escape returns to chooser; child view remembered per group', o, o.menuOpened && o.expandedOnOpen === 'true' && f1 !== f2 && /Choose/.test(f3) && o.expandedAfterEsc === 'false' && remembered === 'true' ? 'PASS' : 'FAIL'); await s.ctx.close(); });

  // M18 glyph provenance
  await guard(b, 'M18 glyph provenance', 'A15-ICONS', 'action glyphs come from a local/embedded icon font that loads offline', async () => {
    const s = await session(b); await s.go(AD.route('register-draft', 'stored')); await sleep(300);
    const g = await s.p.evaluate(async () => { await document.fonts.ready; const svgs = [...document.querySelectorAll('svg[data-gui3-icon]')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ kind: 'inline-svg', slug: e.dataset.gui3Icon, label: (e.closest('button,[role=button],a')?.getAttribute('aria-label') || '').slice(0, 30), local: !e.querySelector('use[href^="http"], image') }));
      const els = [...document.querySelectorAll('[class*="codicon"], [class*="gui3-icon"], [data-icon], [data-glyph]')].filter(e => e.offsetParent && e.tagName !== 'svg');
      const glyphs = els.slice(0, 40).map(e => { const cs = getComputedStyle(e, '::before'); const c = cs.content && cs.content !== 'none' ? cs.content : ''; return { cls: e.className.toString().slice(0, 60), font: cs.fontFamily.slice(0, 60), cp: c ? [...c.replace(/^"|"$/g, '')].map(ch => 'U+' + ch.codePointAt(0).toString(16).toUpperCase()).join(' ') : '', label: (e.closest('button,[role=button],a')?.getAttribute('aria-label') || e.closest('button,a')?.innerText || '').trim().slice(0, 30) }; });
      const faces = []; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch { continue; } for (const r of rules) if (r.constructor.name === 'CSSFontFaceRule') faces.push({ family: r.style.getPropertyValue('font-family'), src: r.style.getPropertyValue('src').slice(0, 48) }); }
      const loaded = [...document.fonts].map(f => ({ family: f.family, status: f.status })); return { count: els.length, glyphs, faces, loaded, svgs }; });
    const iconFaces = g.faces.filter(f => /icon|codicon/i.test(f.family)); const remote = iconFaces.filter(f => /url\(["']?https?:/.test(f.src));
    const loadedIcon = g.loaded.filter(f => /icon|codicon/i.test(f.family) && f.status === 'loaded');
    const svgSlugs = [...new Set(g.svgs.map(x => x.slug))]; const fontOk = g.count === 0 || (remote.length === 0 && loadedIcon.length > 0); const svgOk = g.svgs.every(x => x.local && x.slug);
    row(b, 'M18 glyph provenance', 'A15-ICONS', 'action glyphs come from local/embedded sources that render offline', { fontGlyphElements: g.count, sample: g.glyphs.slice(0, 8), iconFaces, loadedIcon, remoteIconSrc: remote.length, inlineSvgGlyphs: g.svgs.length, svgSlugs },
      g.count + g.svgs.length === 0 ? 'FAIL' : (fontOk && svgOk ? 'PASS' : 'FAIL')); await s.ctx.close(); });

  // M19 casebook: 11 static pages with scripts disabled
  if (casebookDir !== '-') await guard(b, 'M19 casebook 11 pages, scripts disabled', 'A15-OFFLINE', '11 pages + index render with JS off, 0 requests, 0 errors', async () => {
    const s = await session(b, { js: false }); const pages = readdirSync(casebookDir + '/pages').filter(f => f.endsWith('.html')).sort(); const res = [];
    for (const f of pages) { await s.p.goto('file://' + casebookDir + '/pages/' + f); const h = await s.p.content(); const key = f.replace('.html', '').split('--'); const st = A.STATES.find(x => x[0] === key[0] && x[1] === key[1]);
      res.push({ f, title: (h.match(/<title>([^<]*)<\/title>/) || [])[1], hasState: st ? h.includes(st[2]) : false, scripts: (h.match(/<script/g) || []).length }); }
    await s.p.goto('file://' + casebookDir + '/index.html'); const idx = await s.p.content(); const links = pages.filter(f => idx.includes('pages/' + f)).length;
    const bad = res.filter(r => !r.hasState);
    row(b, 'M19 casebook 11 pages, scripts disabled', 'A15-OFFLINE', '11 pages + index render with JS off, 0 requests, 0 errors', { pages: res.length, indexLinks: links, missingStateText: bad, requests: s.net, pageErrors: s.errs, pagesWithScriptTags: res.filter(r => r.scripts).length },
      res.length === 11 && links === 11 && bad.length === 0 && s.net.length === 0 && s.errs.length === 0 ? 'PASS' : 'FAIL'); await s.ctx.close(); });
}

for (const [bt, opts] of [[chromium, {}], [firefox, { executablePath: ffbin, firefoxUserPrefs: { 'dom.events.testing.asyncClipboard': true } }]]) {
  const b = await bt.launch(opts); try { await runBrowser(b); } finally { await b.close(); }
}
writeFileSync(`${outDir}/${AD.name}-matrix.json`, JSON.stringify({ product: AD.name, html, sha256: fileSha, generated: new Date().toISOString(), rows }, null, 2));
const tally = rows.reduce((a, r) => (a[r.result] = (a[r.result] || 0) + 1, a), {}); console.log(JSON.stringify({ product: AD.name, tally }));
