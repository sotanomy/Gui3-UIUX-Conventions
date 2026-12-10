// Product adapters for the Executor 03 Atlas matrix. "released" = alpha.1 offline Atlas,
// "preview" = planner Phase 0 START-HERE.html. A candidate built on the preview shell is expected to
// fit the "preview" adapter; any selector drift is itself recorded as a finding.
export const STATES = [ // from the released registry (fixtures/UIUX-Case-Registry.json)
  ['register-draft', 'stored', 'Stored byte', 'Register draft'], ['register-draft', 'pending', 'Preserved draft', 'Register draft'], ['register-draft', 'applied', 'Committed byte', 'Register draft'],
  ['dialog-return', 'ready', 'Queue ready', 'Dialog focus return'], ['dialog-return', 'confirm', 'Confirmation open', 'Dialog focus return'], ['dialog-return', 'cleared', 'Completed runs cleared', 'Dialog focus return'],
  ['track-settings', 'closed', 'Initial scale', 'Track settings'], ['track-settings', 'open', 'Open editor', 'Track settings'], ['track-settings', 'invalid', 'Invalid draft', 'Track settings'],
  ['track-settings', 'committed', 'Applied scale', 'Track settings'], ['track-settings', 'cancelled', 'Cancelled edit', 'Track settings'],
];
export const SOURCES = { 'register-draft': 'RegisterCase.tsx', 'dialog-return': 'FocusCase.tsx', 'track-settings': 'track-settings/TrackSettings.tsx' };
const route = (c, s) => `#case=${c}&state=${s}`;

export const released = {
  name: 'released-alpha.1', route, hasPin: false, hasNestedRail: false,
  async inventory(p, go) { const cases = await p.getByRole('navigation', { name: 'Cases' }).getByRole('link').count(); let states = 0;
    for (const c of Object.keys(SOURCES)) { await go(route(c, '')); states += (await p.getByRole('combobox', { name: 'Specimen state' }).locator('option').allInnerTexts()).filter(t => t !== 'Initial state').length; }
    return { cases, states }; },
  async stateShown(p) { const sel = p.getByRole('combobox', { name: 'Specimen state' }); return { h1: (await p.locator('h1').first().innerText()).trim(), state: (await sel.locator('option:checked').innerText()).trim() }; },
  matches(shown, st) { return shown.h1 === st[3] && shown.state === st[2]; },
  async search(p, q) { const box = p.getByRole('searchbox', { name: 'Filter cases' }); await box.fill(q); await p.waitForTimeout(150);
    const links = p.getByRole('navigation', { name: 'Cases' }).getByRole('link'); const vis = []; for (const l of await links.all()) if (await l.isVisible()) vis.push((await l.innerText()).trim()); return vis; },
  async uiSelectState(p, title) { await p.getByRole('combobox', { name: 'Specimen state' }).selectOption({ label: title }); },
  async setTheme(p, t) { await p.getByRole('combobox', { name: 'Theme' }).selectOption({ label: t === 'dark' ? 'One Dark Pro' : 'GitHub Light Default' }); },
  async showSource(p) { await p.getByRole('tab', { name: 'React source' }).click(); },
  async showLive(p) { await p.getByRole('tab', { name: 'Live preview' }).click(); },
  async sourceText(p) { return p.locator('[role=tabpanel] pre').first().evaluate(e => e.textContent); },
  copyButton: p => p.getByRole('button', { name: 'Copy source' }),
  sourceTarget: { T1: { kind: 'tab', name: 'React source' }, T2copy: 'Copy source' },
};

export const preview = {
  name: 'planner-preview', route, hasPin: true, hasNestedRail: true,
  async inventory(p, go) { await go(route('register-draft', 'stored')); const region = p.getByRole('region', { name: 'Find a state' });
    if (!(await region.isVisible().catch(() => false))) await p.getByRole('button', { name: 'Find state' }).click();
    const btns = await region.getByRole('button').allInnerTexts(); const status = await p.getByText(/\d+ cases · \d+ states/).innerText();
    return { cases: Number(status.match(/(\d+) cases/)[1]), states: btns.length, statusText: status }; },
  async stateShown(p) { return { h1: (await p.locator('article h1').first().innerText()).trim(), inspector: (await p.getByRole('complementary').locator('h3').first().innerText().catch(() => '')).trim() }; },
  matches(shown, st) { return shown.h1 === st[2]; },
  async openFind(p) { const box = p.getByRole('searchbox', { name: /Filter cases and states/ }); if (!(await box.isVisible().catch(() => false))) await p.getByRole('button', { name: 'Find state' }).click(); return box; },
  async search(p, q) { const box = await this.openFind(p); await box.fill(q); await p.waitForTimeout(150);
    return (await p.getByRole('region', { name: 'Find a state' }).getByRole('button').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim()); },
  async uiSelectState(p, title) { await this.search(p, ''); await p.getByRole('region', { name: 'Find a state' }).getByRole('button', { name: new RegExp('^' + title) }).click(); },
  async setTheme(p, t) { await p.getByRole('combobox', { name: 'Color theme' }).selectOption({ label: t === 'dark' ? 'One Dark Pro' : 'GitHub Light' }); },
  async showSource(p) { await p.getByRole('button', { name: 'TSX source' }).click(); },
  async showLive(p) { await p.getByRole('button', { name: 'Live specimen' }).click(); },
  async sourceText(p) { return p.getByRole('textbox', { name: 'Specimen TSX source' }).inputValue(); },
  copyButton: p => p.getByRole('button', { name: 'Copy TSX' }),
  sourceTarget: { T1: { kind: 'button', name: 'TSX source' }, T2copy: 'Copy TSX' },
};
