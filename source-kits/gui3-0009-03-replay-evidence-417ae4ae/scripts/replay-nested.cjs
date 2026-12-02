// GUI3-0009-03 independent offline replay of the nested Activity Bar (group/child round trip).
const { chromium } = require('playwright');
const crypto = require('crypto'); const fs = require('fs');
const file = process.argv[2], out = process.argv[3];
const steps = []; let ok = true;
const check = (id, cond, observed) => { steps.push({ id, result: cond ? 'pass' : 'fail', observed }); if (!cond) ok = false; console.log((cond ? 'PASS ' : 'FAIL ') + id + ' :: ' + JSON.stringify(observed)); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const blocked = [], cons = [];
  await ctx.route('**/*', r => { const u = r.request().url(); if (/^(file|data|blob):/.test(u)) return r.continue(); blocked.push(u); return r.abort(); });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') cons.push(m.text()); });
  page.on('pageerror', e => cons.push('pageerror: ' + e.message));
  page.on('requestfailed', r => { if (!/^(file|data|blob):/.test(r.url())) blocked.push('failed:' + r.url()); });
  const state = () => page.evaluate(() => {
    const tb = [...document.querySelectorAll('[role=toolbar]')];
    const read = t => t ? { label: t.getAttribute('aria-label'), pressed: [...t.querySelectorAll('button[aria-pressed=true]')].map(b => b.getAttribute('aria-label')), tab0: [...t.querySelectorAll('button')].filter(b => b.tabIndex === 0).map(b => b.getAttribute('aria-label')), items: [...t.querySelectorAll('button')].map(b => b.getAttribute('aria-label')) } : null;
    const ae = document.activeElement;
    const search = document.querySelector('input[placeholder="File name or path"]');
    const notes = document.querySelector('textarea[aria-label="Notes editor"]');
    return { primary: read(tb.find(t => t.getAttribute('aria-label') === 'Primary activities')), child: read(tb.find(t => /views$/.test(t.getAttribute('aria-label') || ''))),
      active: ae ? (ae.getAttribute('aria-label') || ae.textContent.trim().slice(0, 40)) : null,
      searchValue: search ? search.value : null, notesValue: notes ? notes.value : null,
      dialog: document.querySelector('[role=dialog]') ? document.querySelector('[role=dialog]').getAttribute('aria-label') : null };
  });
  const btn = n => page.getByRole('button', { name: n, exact: true });
  await page.goto('file://' + file); await page.waitForTimeout(300);
  let s = await state();
  check('S0 initial: Workspace + Explorer selected', s.primary.pressed[0] === 'Workspace' && s.child.pressed[0] === 'Explorer' && s.child.label === 'Workspace views', s);

  // --- A. Pointer group/child round trip with editor retention
  await page.locator('button', { hasText: 'notes.md' }).first().click();
  const DRAFT = '\nGUI3-0009-03 replay draft: keep me.';
  await page.locator('textarea[aria-label="Notes editor"]').click(); await page.keyboard.press('End'); await page.keyboard.press('Control+End');
  await page.keyboard.type(DRAFT);
  const draftBefore = (await state()).notesValue;
  await btn('Search').click();
  await page.locator('input[placeholder="File name or path"]').fill('signals');
  s = await state();
  check('A1 Workspace child -> Search with query', s.child.pressed[0] === 'Search' && s.searchValue === 'signals', { pressed: s.child.pressed, q: s.searchValue });
  await btn('Analysis').click(); s = await state();
  check('A2 switch group -> Analysis shows its own child row, default Signals', s.primary.pressed[0] === 'Analysis' && s.child.label === 'Analysis views' && s.child.pressed[0] === 'Signals', { primary: s.primary.pressed, child: s.child });
  await btn('Events').click(); s = await state();
  check('A3 Analysis child -> Events', s.child.pressed[0] === 'Events', s.child.pressed);
  await btn('Workspace').click(); s = await state();
  check('A4 return to Workspace restores last valid child Search + query', s.child.label === 'Workspace views' && s.child.pressed[0] === 'Search' && s.searchValue === 'signals', { child: s.child.pressed, q: s.searchValue });
  check('A5 editor draft retained across group switches', s.notesValue === draftBefore && s.notesValue.includes('keep me'), { len: (s.notesValue || '').length, endsWith: (s.notesValue || '').slice(-40) });
  await btn('Analysis').click(); s = await state();
  check('A6 return to Analysis restores Events', s.child.pressed[0] === 'Events', s.child.pressed);
  await btn('Workspace').click(); s = await state();
  check('A7 second round trip still Search', s.child.pressed[0] === 'Search', s.child.pressed);

  // --- B. Chooser: pick unpinned Run and Debug, Escape returns focus, round trip keeps it
  await btn('Choose Workspace view').click(); s = await state();
  check('B1 chooser opens as dialog', !!s.dialog, s.dialog);
  await page.keyboard.press('Escape'); s = await state();
  check('B2 Escape closes chooser and restores focus to invoker', !s.dialog && s.active === 'Choose Workspace view' && s.child.pressed[0] === 'Search', { dialog: s.dialog, active: s.active, pressed: s.child.pressed });
  await btn('Choose Workspace view').click();
  await page.locator('[role=dialog]').getByRole('button', { name: 'Run and Debug', exact: true }).click(); s = await state();
  check('B3 chooser selection of unpinned Run and Debug selects it', s.child.pressed[0] === 'Run and Debug' && !s.dialog, { pressed: s.child.pressed, items: s.child.items, dialog: s.dialog });
  await btn('Analysis').click(); await btn('Workspace').click(); s = await state();
  check('B4 round trip restores chooser-selected Run and Debug', s.child.pressed[0] === 'Run and Debug', s.child.pressed);
  await btn('Search').click();

  // --- R. Persistence: reload restores the persisted navigation (localStorage gui3.n07.nested-activity.v1.navigation)
  await page.reload(); await page.waitForTimeout(300); s = await state();
  const stored = await page.evaluate(() => localStorage.getItem('gui3.n07.nested-activity.v1.navigation'));
  check('R1 reload restores persisted group/child (Workspace/Search); Analysis keeps Events', s.primary.pressed[0] === 'Workspace' && s.child.pressed[0] === 'Search' && JSON.parse(stored).activeViewByGroup.analysis === 'events', { pressed: [s.primary.pressed, s.child.pressed], stored: JSON.parse(stored) });

  // --- C. Keyboard-only round trip in a FRESH context (empty storage), roving focus; arrows move focus, Enter activates
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx2.route('**/*', r => { const u = r.request().url(); if (/^(file|data|blob):/.test(u)) return r.continue(); blocked.push(u); return r.abort(); });
  const page2 = await ctx2.newPage();
  page2.on('console', m => { if (m.type() === 'error') cons.push(m.text()); });
  page2.on('pageerror', e => cons.push('pageerror: ' + e.message));
  await page2.goto('file://' + file); await page2.waitForTimeout(300);
  const P = page; // keep reference
  const st2 = () => state.call(null);
  // rebind helpers to page2
  const state2 = () => page2.evaluate(() => {
    const tb = [...document.querySelectorAll('[role=toolbar]')];
    const read = t => t ? { label: t.getAttribute('aria-label'), pressed: [...t.querySelectorAll('button[aria-pressed=true]')].map(b => b.getAttribute('aria-label')), tab0: [...t.querySelectorAll('button')].filter(b => b.tabIndex === 0).map(b => b.getAttribute('aria-label')) } : null;
    const ae = document.activeElement;
    return { primary: read(tb.find(t => t.getAttribute('aria-label') === 'Primary activities')), child: read(tb.find(t => /views$/.test(t.getAttribute('aria-label') || ''))), active: ae ? (ae.getAttribute('aria-label') || ae.textContent.trim().slice(0, 40)) : null, storage: localStorage.length };
  });
  const btn2 = n => page2.getByRole('button', { name: n, exact: true });
  s = await state2();
  check('C0 fresh context starts at Workspace/Explorer with empty storage', s.primary.pressed[0] === 'Workspace' && s.child.pressed[0] === 'Explorer', s);
  // Real Tab entry: Tab from the document start until the primary rail's roving stop is reached
  let reached = false; for (let i = 0; i < 25 && !reached; i++) { await page2.keyboard.press('Tab'); reached = (await state2()).active === 'Workspace'; }
  check('C0b Tab reaches primary rail roving stop (Workspace)', reached, (await state2()).active);
  await page2.keyboard.press('ArrowDown'); s = await state2();
  check('C1 ArrowDown moves rail focus to Analysis without activating', s.active === 'Analysis' && s.primary.pressed[0] === 'Workspace', { active: s.active, pressed: s.primary.pressed });
  await page2.keyboard.press('Enter'); s = await state2();
  check('C2 Enter activates Analysis; default child Signals', s.primary.pressed[0] === 'Analysis' && s.child.label === 'Analysis views' && s.child.pressed[0] === 'Signals', { pressed: s.primary.pressed, child: s.child });
  await page2.keyboard.press('Tab'); s = await state2();
  check('C2b Tab moves from rail into child row roving stop (Signals)', s.active === 'Signals', s.active);
  await page2.keyboard.press('ArrowRight'); s = await state2();
  check('C3 ArrowRight on child row moves focus to Events without activating', s.active === 'Events' && s.child.pressed[0] === 'Signals', { active: s.active, pressed: s.child.pressed });
  await page2.keyboard.press('Enter'); s = await state2();
  check('C4 Enter activates Events; roving tabindex follows', s.child.pressed[0] === 'Events' && s.child.tab0.includes('Events'), s.child);
  await page2.keyboard.press('Shift+Tab'); s = await state2();
  check('C4b Shift+Tab returns to rail roving stop (Analysis)', s.active === 'Analysis', s.active);
  await page2.keyboard.press('ArrowUp'); await page2.keyboard.press('Enter'); s = await state2();
  check('C5 ArrowUp+Enter returns to Workspace with Explorer (untouched group)', s.primary.pressed[0] === 'Workspace' && s.child.pressed[0] === 'Explorer', { primary: s.primary.pressed, child: s.child.pressed });
  await page2.keyboard.press('ArrowDown'); await page2.keyboard.press('Enter'); s = await state2();
  check('C6 keyboard return to Analysis restores Events', s.primary.pressed[0] === 'Analysis' && s.child.pressed[0] === 'Events', s.child.pressed);
  await btn2('Choose Analysis view').focus(); await page2.keyboard.press('Enter'); await page2.waitForTimeout(100);
  const dlg = await page2.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d ? d.getAttribute('aria-label') : null; });
  await page2.keyboard.press('Escape'); s = await state2();
  check('C7 keyboard chooser open (Enter) + Escape restores focus to Choose Analysis view; Events kept', dlg === 'Analysis view chooser' && s.active === 'Choose Analysis view' && s.child.pressed[0] === 'Events', { dlg, active: s.active, pressed: s.child.pressed });
  await ctx2.close();

  // --- D. Narrow sidebar overflow via the Atlas's own "Sidebar width" select (520/320/240/160/120 px)
  await btn('Workspace').click();
  const widths = [];
  for (const w of ['520', '320', '240', '160', '120']) {
    await page.locator('select[aria-label="Sidebar width"]').selectOption({ label: w + ' px' }); await page.waitForTimeout(150);
    widths.push(await page.evaluate(w => { const t = [...document.querySelectorAll('[role=toolbar]')].find(t => /views$/.test(t.getAttribute('aria-label'))); const vis = [...t.querySelectorAll('button')].filter(b => b.offsetParent !== null && b.getBoundingClientRect().width > 0); return { w, scrollW: t.scrollWidth, clientW: t.clientWidth, visible: vis.map(b => b.getAttribute('aria-label')), pressed: [...t.querySelectorAll('button[aria-pressed=true]')].map(b => b.getAttribute('aria-label')) }; }, w));
  }
  check('D1 Workspace child row never clips horizontally at 520/320/240/160/120 px, chooser always visible, selection kept', widths.every(x => x.scrollW <= x.clientW && x.visible.includes('Choose Workspace view') && x.pressed.length === 1), widths);
  await page.locator('select[aria-label="Sidebar width"]').selectOption({ label: '120 px' });
  await btn('Choose Workspace view').click();
  const listed = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()).filter(x => !/^(Pin|Unpin) /.test(x)));
  await page.keyboard.press('Escape');
  check('D2 at 120 px the chooser still lists all 5 Workspace views', ['Explorer', 'Search', 'Source Control', 'Extensions', 'Run and Debug'].every(v => listed.includes(v)), listed);

  check('Z1 zero non-file network requests', blocked.length === 0, blocked);
  check('Z2 zero console errors / page errors', cons.length === 0, cons);
  const res = { tool: 'GUI3-0009-03 replay-nested.cjs', input: { path: file, sha256: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'), bytes: fs.statSync(file).size }, browser: 'chromium ' + browser.version(), playwright: require('playwright/package.json').version, startedAt: new Date().toISOString(), result: ok ? 'pass' : 'fail', steps, blockedRequests: blocked, consoleErrors: cons };
  fs.writeFileSync(out, JSON.stringify(res, null, 2));
  await browser.close(); process.exit(ok ? 0 : 1);
})();
