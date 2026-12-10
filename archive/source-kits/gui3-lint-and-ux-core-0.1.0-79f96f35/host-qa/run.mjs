import {build} from 'esbuild';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {firefox, webkit, _electron} from 'playwright-core';
import {checkWindow} from './check-window.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const target = process.argv[2] || 'electron';
const coreDir = resolve(process.env.GUI3_UX_CORE || resolve(here, '../gui3-ux-core'));
const tokensPath = process.env.GUI3_TOKENS_CSS || resolve(here, '../reviewer/vendor/tokens.css');
const fixtureSource = await readFile(resolve(here, 'fixture.js'), 'utf8');
const bundle = await build({
  stdin: {contents: fixtureSource, resolveDir: coreDir, sourcefile: 'fixture.js'},
  bundle: true, format: 'iife', write: false
});
const assets = new Map([
  ['/fixture.js', ['application/javascript', bundle.outputFiles[0].contents]],
  ['/fixture.html', ['text/html', await readFile(resolve(here, 'fixture.html'))]],
  ['/tokens.css', ['text/css', await readFile(tokensPath)]]
]);
const server = createServer((req, res) => {
  const item = assets.get(req.url);
  if (!item) {res.writeHead(404).end(); return;}
  res.writeHead(200, {'content-type':item[0], 'cache-control':'no-store'}).end(item[1]);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/fixture.html`;
let app;
try {
  if (target === 'electron') {
    const headlessArgs = process.env.GUI3_ELECTRON_HEADLESS === '1' ? ['--headless','--ozone-platform=headless','--disable-gpu'] : [];
    app = await _electron.launch({
      executablePath: createRequire(import.meta.url)('electron'),
      args: [...headlessArgs, resolve(here, 'electron-main.cjs')],
      env: {...process.env, GUI3_FIXTURE_URL: url},
      timeout: 30000
    });
    const page = await app.firstWindow();
    console.log(await app.evaluate(() => `Electron ${process.versions.electron}, Chromium ${process.versions.chrome}, ${process.platform} ${process.arch}`));
    await checkWindow(page, () => page.waitForEvent('popup'));
  } else {
    const engine = {firefox, webkit}[target];
    if (!engine) throw new Error('Pass electron, firefox or webkit.');
    app = await engine.launch();
    const page = await app.newPage();
    await page.goto(url);
    console.log(`${target} ${app.version()}, ${process.platform} ${process.arch}`);
    await checkWindow(page, () => page.waitForEvent('popup'));
  }
} finally {
  await app?.close();
  server.closeAllConnections();
  server.close();
}
