// Playwright traces (view with: npx playwright show-trace <file>) for three representative flows.
import { chromium, corpus, vscOnboard } from './vsc-lib.mjs';
const [,, kit, out] = process.argv; const b = await chromium.launch();
const sleep = ms => new Promise(r => setTimeout(r, ms));
// 1. alpha.1 copy denial -> system copy loses the final newline in Chromium
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, offline: true }); await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await ctx.addInitScript(() => { Object.defineProperty(navigator.clipboard, 'writeText', { value: async () => { throw new DOMException('denied by test', 'NotAllowedError'); }, configurable: true }); });
  await ctx.tracing.start({ screenshots: true, snapshots: true, title: 'alpha.1 M10 copy denial fallback (Chromium)' });
  const p = await ctx.newPage(); await p.goto('file://' + kit + '/reference/released/gui3-atlas-framework.html#case=dialog-return&state=ready'); await sleep(300);
  await p.getByRole('tab', { name: 'React source' }).click(); await p.getByRole('button', { name: 'Copy source' }).click(); await sleep(200); await p.keyboard.press('Control+C'); await sleep(200);
  const got = await p.evaluate(() => navigator.clipboard.readText()); console.log('alpha.1 denial system copy bytes', Buffer.byteLength(got), 'finalNL', got.endsWith('\n'));
  await ctx.tracing.stop({ path: out + '/trace-alpha1-M10-copy-denial-chromium.zip' }); await ctx.close(); }
// 2. preview A1 Find + A2 pin/release (pointer)
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, offline: true });
  await ctx.tracing.start({ screenshots: true, snapshots: true, title: 'preview A1 Find + A2 pin (Chromium, pointer)' });
  const p = await ctx.newPage(); await p.goto('file://' + kit + '/START-HERE.html#case=register-draft&state=stored'); await sleep(300);
  await p.getByRole('button', { name: 'Find state' }).click(); await sleep(50); await p.keyboard.type('Preserved draft'); await p.getByRole('region', { name: 'Find a state' }).getByRole('button', { name: /^Preserved draft/ }).click();
  await p.getByRole('button', { name: 'Pin state' }).click(); const box = p.getByRole('searchbox', { name: /Filter cases and states/ }); await box.click({ clickCount: 3 }); await p.keyboard.type('Queue ready');
  await p.getByRole('region', { name: 'Find a state' }).getByRole('button', { name: /^Queue ready/ }).click(); await sleep(200); await p.getByRole('button', { name: 'Release pin' }).click(); await sleep(200);
  await ctx.tracing.stop({ path: out + '/trace-preview-A1-A2-chromium.zip' }); await ctx.close(); }
// 3. vscode.dev T1 + T2 keyboard (Chromium)
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.tracing.start({ screenshots: true, snapshots: false, title: 'vscode.dev onboarding + T1/T2 keyboard (Chromium)' });
  const { page: p } = await vscOnboard(ctx, corpus(kit + '/demo')); await p.evaluate(() => document.activeElement?.blur());
  await p.keyboard.press('Control+P'); await p.locator('.quick-input-widget input').waitFor(); await p.keyboard.type('RegisterCase'); await p.locator('.quick-input-widget .monaco-list-row', { hasText: 'RegisterCase.tsx' }).first().waitFor(); await p.keyboard.press('Enter'); await sleep(800);
  await p.getByRole('treeitem', { name: 'FocusCase.tsx' }).click(); await sleep(800); await p.evaluate(() => document.activeElement?.blur()); await p.keyboard.press('Control+A'); await p.keyboard.press('Control+C'); await sleep(300);
  console.log('vscode T2 clip bytes', Buffer.byteLength(await p.evaluate(() => navigator.clipboard.readText())));
  await ctx.tracing.stop({ path: out + '/trace-vscode-T1-T2-keyboard-chromium.zip' }); await ctx.close(); }
await b.close();
