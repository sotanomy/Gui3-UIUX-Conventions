// Exploration only: dump aria snapshots for selector discovery. Not evidence.
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const [file, ...routes] = process.argv.slice(2);
const base = pathToFileURL(file).href;
const browser = await chromium.launch();
const out = [];
try {
  for (const route of routes) {
    const context = await browser.newContext({offline: true, viewport: {width: 1280, height: 900}});
    await context.route(/^(https?|wss?):/, r => r.abort('blockedbyclient'));
    const page = await context.newPage();
    const errors = [], net = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) net.push(r.url()); });
    await page.goto(base + route);
    await page.waitForTimeout(1500);
    const snap = await page.locator('body').ariaSnapshot();
    out.push(`===== ${route}\nurl=${page.url()}\nerrors=${JSON.stringify(errors)}\nnet=${JSON.stringify(net)}\n${snap}\n`);
    await context.close();
  }
} finally { await browser.close(); }
await writeFile(process.env.OUT || '/home/claude/explore-out.txt', out.join('\n'));
console.log('ok', out.length);
