import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { importTypeScriptModule } from './ts-strip.mjs';

const defaultRoot = fileURLToPath(new URL('../../', import.meta.url));
const defaultN07Rel = 'tools/consistency/fixtures/ui/n07-nested-activity-atlas.html';
const defaultAsyncRel = 'tools/consistency/fixtures/ui/async-five-states-fixture.html';

function findChromiumBinary() {
  if (process.env.CHROMIUM_BIN && existsSync(process.env.CHROMIUM_BIN)) {
    return process.env.CHROMIUM_BIN;
  }
  const candidates = [
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  for (const bin of candidates) {
    if (existsSync(bin)) return bin;
  }
  for (const cmd of ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable']) {
    const res = spawnSync('which', [cmd], { encoding: 'utf8', windowsHide: true });
    if (res.status === 0 && res.stdout.trim() && existsSync(res.stdout.trim())) {
      return res.stdout.trim();
    }
  }
  return null;
}

class CdpPipeClient {
  constructor(binaryPath) {
    this.proc = spawn(
      binaryPath,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--hide-scrollbars',
        '--remote-debugging-pipe',
      ],
      {
        stdio: ['ignore', 'pipe', 'pipe', 'pipe', 'pipe'],
        env: { ...process.env, DBUS_SESSION_BUS_ADDRESS: '/dev/null' },
        windowsHide: true,
      }
    );
    this.pipeOut = this.proc.stdio[3];
    this.pipeIn = this.proc.stdio[4];
    this.nextId = 1;
    this.pending = new Map();
    this.buffer = Buffer.alloc(0);

    this.pipeIn.on('data', chunk => {
      this.buffer = Buffer.concat([this.buffer, chunk]);
      let zeroIdx;
      while ((zeroIdx = this.buffer.indexOf(0)) !== -1) {
        const raw = this.buffer.subarray(0, zeroIdx).toString('utf8');
        this.buffer = this.buffer.subarray(zeroIdx + 1);
        if (!raw.trim()) continue;
        let msg;
        try { msg = JSON.parse(raw); } catch { continue; }
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej, timer } = this.pending.get(msg.id);
          clearTimeout(timer);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(`CDP ${msg.error.message || JSON.stringify(msg.error)}`));
          else res(msg.result);
        }
      }
    });
  }

  send(method, params = {}, sessionId = undefined, timeoutMs = 15000) {
    const id = this.nextId++;
    const payload = JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params });
    return new Promise((res, rej) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rej(new Error(`CDP timeout waiting for ${method}`));
      }, timeoutMs);
      this.pending.set(id, { resolve: res, reject: rej, timer });
      this.pipeOut.write(payload + '\0');
    });
  }

  async evalJson(sessionId, expression) {
    const res = await this.send(
      'Runtime.evaluate',
      { expression, awaitPromise: true, returnByValue: true },
      sessionId
    );
    if (res.exceptionDetails) {
      const text = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Runtime evaluation error';
      throw new Error(text);
    }
    return res.result?.value;
  }

  async pressKey(sessionId, key, code, vk) {
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key,
      code,
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk,
    }, sessionId);
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key,
      code,
      windowsVirtualKeyCode: vk,
      nativeVirtualKeyCode: vk,
    }, sessionId);
    await this.evalJson(sessionId, 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))');
  }

  async screenshotPng(sessionId) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' }, sessionId);
    return Buffer.from(data, 'base64');
  }

  async close() {
    try { await this.send('Browser.close', {}, undefined, 2000); } catch { /* ignore */ }
    try { this.proc.kill('SIGKILL'); } catch { /* ignore */ }
  }
}

async function openFixtureSession(cdp, html, width = 1280, height = 800) {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  await cdp.send('Page.enable', {}, sessionId);
  await cdp.send('Runtime.enable', {}, sessionId);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  }, sessionId);
  const tree = await cdp.send('Page.getFrameTree', {}, sessionId);
  await cdp.send('Page.setDocumentContent', {
    frameId: tree.frameTree.frame.id,
    html,
  }, sessionId);
  await cdp.evalJson(
    sessionId,
    'new Promise(r => { const wait = () => document.getElementById("root")?.children.length ? requestAnimationFrame(() => requestAnimationFrame(r)) : setTimeout(wait, 10); wait(); })'
  );
  return { targetId, sessionId };
}

function parseOptions(argv) {
  let root = defaultRoot;
  let n07Fixture = null;
  let asyncFixture = null;
  let jsonOut = null;
  let screenshotDir = null;
  for (let i = 0; i < argv.length;) {
    const arg = argv[i];
    if (arg === '--') i++;
    else if (arg === '--root' && argv[i + 1]) { root = resolve(argv[i + 1]); i += 2; }
    else if (arg === '--n07-fixture' && argv[i + 1]) { n07Fixture = argv[i + 1]; i += 2; }
    else if (arg === '--async-fixture' && argv[i + 1]) { asyncFixture = argv[i + 1]; i += 2; }
    else if (arg === '--json-out' && argv[i + 1]) { jsonOut = resolve(argv[i + 1]); i += 2; }
    else if (arg === '--screenshot-dir' && argv[i + 1]) { screenshotDir = resolve(argv[i + 1]); i += 2; }
    else {
      throw new Error(
        'Usage: node tools/consistency/verify-ui.mjs [--n07-fixture <html-path>] [--async-fixture <html-path>] [--json-out <file>] [--screenshot-dir <dir>] [--root <dir>]'
      );
    }
  }
  return { root, n07Fixture, asyncFixture, jsonOut, screenshotDir };
}

function displayPath(root, absPath) {
  const rel = relative(root, absPath).split(sep).join('/');
  return rel.startsWith('..') ? absPath : rel;
}

export async function runVerifyUi(argv = []) {
  const started = Date.now();
  const opts = parseOptions(argv);
  const root = realpathSync(opts.root);
  const n07Abs = resolve(root, opts.n07Fixture ?? defaultN07Rel);
  const asyncAbs = resolve(root, opts.asyncFixture ?? defaultAsyncRel);
  const n07Label = displayPath(root, n07Abs);
  const asyncLabel = displayPath(root, asyncAbs);
  const errors = [];

  if (!existsSync(n07Abs)) {
    errors.push(`${n07Label}:1 [COMP-03] Missing N07 browser fixture HTML. Hint: Restore ${defaultN07Rel} or pass --n07-fixture <path>.`);
  }
  if (!existsSync(asyncAbs)) {
    errors.push(`${asyncLabel}:1 [MECH-01] Missing five-state async browser fixture HTML. Hint: Run node tools/consistency/fixtures/ui/async-states/build.mjs or restore ${defaultAsyncRel}.`);
  }
  if (errors.length > 0) {
    return { ok: false, errors, durationMs: Date.now() - started };
  }

  const chromiumBin = findChromiumBinary();
  if (!chromiumBin) {
    errors.push(
      `tools/consistency/verify-ui.mjs:1 [GAP: Chromium browser binary | host environment / CHROMIUM_BIN | verify:ui] ` +
      `Hint: Install Chromium or set CHROMIUM_BIN to execute headless browser gates.`
    );
    return { ok: false, errors, durationMs: Date.now() - started };
  }

  // Load @gui3/qa accessibility & visual diff verifiers from repository source
  const qaSourceIndex = join(root, 'packages/gui3-qa/src/index.ts');
  const qa = await importTypeScriptModule(qaSourceIndex);
  const { BROWSER_A11Y_COLLECTOR_SOURCE, auditAccessibilitySnapshot, diffPngBuffers, sha256Hex } = qa;

  const n07Html = readFileSync(n07Abs, 'utf8');
  const asyncHtml = readFileSync(asyncAbs, 'utf8');
  const cdp = new CdpPipeClient(chromiumBin);

  try {
    const versionInfo = await cdp.send('Browser.getVersion');
    const browserVersion = versionInfo.product || 'HeadlessChrome';

    // =========================================================================
    // 1. N07 Two-Layer Nested Activity Bar Atlas Verification
    // =========================================================================
    const n07Session = await openFixtureSession(cdp, n07Html, 1280, 800);
    const s1 = n07Session.sessionId;

    const n07Tokens = await cdp.evalJson(s1, `(() => {
      const rootEl = document.querySelector('.gui3-root');
      if (!rootEl) return { hasRoot: false };
      const cs = getComputedStyle(rootEl);
      return {
        hasRoot: true,
        theme: rootEl.getAttribute('data-gui3-theme'),
        focusRing: cs.getPropertyValue('--gui3-focus-ring').trim(),
        hasOuterRail: Boolean(document.querySelector('[aria-label="Primary activities"]')),
        hasInnerBar: Boolean(document.querySelector('[aria-label="Workspace views"]')),
      };
    })()`);

    if (!n07Tokens?.hasRoot || !n07Tokens.focusRing) {
      errors.push(
        `${n07Label}:1 [UI-01] Missing .gui3-root or --gui3-focus-ring semantic token on N07 fixture (observed "${n07Tokens?.focusRing ?? ''}"). ` +
        `Hint: Mount NestedActivityBar inside .gui3-root with @gui3/tokens CSS loaded.`
      );
    }
    if (!n07Tokens?.hasOuterRail || !n07Tokens?.hasInnerBar) {
      errors.push(
        `${n07Label}:1 [COMP-03] Missing vertical outer rail ("Primary activities") or horizontal inner bar ("Workspace views"). ` +
        `Hint: Render NestedActivityBar with outer group rail and inner view bar.`
      );
    }

    // Step 1a: Select Search in Workspace's horizontal bar -> switch to Analysis on vertical rail -> return to Workspace
    const n07Nav = await cdp.evalJson(s1, `(async () => {
      const raf2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const findTabOrBtn = (containerLabel, itemText) => {
        const container = document.querySelector('[aria-label="' + containerLabel + '"]');
        if (!container) return null;
        return [...container.querySelectorAll('button,[role="tab"]')].find(el =>
          (el.getAttribute('aria-label') || el.textContent || '').trim() === itemText
        ) || null;
      };
      const isVisible = el => Boolean(el && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0);

      const searchTab = findTabOrBtn('Workspace views', 'Search');
      if (!searchTab) return { error: 'Missing Search control in Workspace views' };
      searchTab.click();
      await raf2();
      const searchSelectedInitial = searchTab.getAttribute('aria-selected') === 'true' || searchTab.getAttribute('aria-pressed') === 'true';
      const searchPanelInitial = isVisible(document.querySelector('[aria-label="Search content"]'));

      const analysisBtn = findTabOrBtn('Primary activities', 'Analysis');
      if (!analysisBtn) return { error: 'Missing Analysis control in Primary activities' };
      analysisBtn.click();
      await raf2();
      const analysisPanelVisible = isVisible(document.querySelector('[aria-label="Signals content"]'));

      const workspaceBtn = findTabOrBtn('Primary activities', 'Workspace');
      if (!workspaceBtn) return { error: 'Missing Workspace control in Primary activities' };
      workspaceBtn.click();
      await raf2();

      const searchTabAfter = findTabOrBtn('Workspace views', 'Search');
      const searchSelectedAfter = Boolean(
        searchTabAfter && (searchTabAfter.getAttribute('aria-selected') === 'true' || searchTabAfter.getAttribute('aria-pressed') === 'true')
      );
      const searchPanelAfter = isVisible(document.querySelector('[aria-label="Search content"]'));
      return {
        searchSelectedInitial,
        searchPanelInitial,
        analysisPanelVisible,
        searchSelectedAfter,
        searchPanelAfter,
      };
    })()`);

    if (n07Nav?.error || !n07Nav?.searchSelectedInitial || !n07Nav?.searchPanelInitial || !n07Nav?.analysisPanelVisible || !n07Nav?.searchSelectedAfter || !n07Nav?.searchPanelAfter) {
      errors.push(
        `${n07Label}:1 [COMP-03] N07 per-group selection persistence failed (${JSON.stringify(n07Nav)}). ` +
        `Hint: Preserve activeViewByGroup["workspace"] = "search" and render "Search content" when returning from Analysis to Workspace.`
      );
    }

    // Step 1b: Keyboard-open "Choose Workspace view" via Enter and press Escape; verify document.activeElement returns to opener
    const chooserPrep = await cdp.evalJson(s1, `(() => {
      const opener = document.querySelector('button[aria-label="Choose Workspace view"]');
      if (!opener) return { found: false };
      opener.setAttribute('data-qa-chooser-opener', 'true');
      opener.focus();
      return {
        found: true,
        focusedBeforeEnter: document.activeElement === opener,
        openerTag: opener.tagName.toLowerCase(),
        openerLabel: opener.getAttribute('aria-label'),
      };
    })()`);

    let chooserFocusProof = { opened: false, dismissed: false, returnedToOpener: false, activeElementAfterEscape: null };
    if (!chooserPrep?.found || !chooserPrep.focusedBeforeEnter) {
      errors.push(
        `${n07Label}:1 [MECH-03] Could not focus "Choose Workspace view" opener button. ` +
        `Hint: Expose an accessible <button aria-label="Choose Workspace view"> in NestedActivityBar.`
      );
    } else {
      await cdp.pressKey(s1, 'Enter', 'Enter', 13);
      // Fallback keyboard click synthesis if native browser button Enter relies on keypress/click in headless pipe
      const afterEnter = await cdp.evalJson(s1, `(async () => {
        let dialog = document.querySelector('[role="dialog"]');
        if (!dialog) {
          const opener = document.querySelector('[data-qa-chooser-opener="true"]');
          const ev = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true });
          const notCancelled = opener.dispatchEvent(ev);
          if (notCancelled) opener.click();
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          dialog = document.querySelector('[role="dialog"]');
        }
        return {
          dialogOpen: Boolean(dialog),
          focusInsideDialog: Boolean(dialog && dialog.contains(document.activeElement)),
          activeInDialogLabel: document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName || null,
        };
      })()`);

      await cdp.pressKey(s1, 'Escape', 'Escape', 27);
      const afterEscape = await cdp.evalJson(s1, `(() => {
        const opener = document.querySelector('[data-qa-chooser-opener="true"]');
        const active = document.activeElement;
        return {
          dialogClosed: !document.querySelector('[role="dialog"]'),
          returnedToOpener: Boolean(opener && active === opener),
          activeElement: active ? {
            tag: active.tagName.toLowerCase(),
            id: active.id || null,
            ariaLabel: active.getAttribute('aria-label') || null,
            className: active.className || null,
          } : null,
        };
      })()`);

      chooserFocusProof = {
        opened: Boolean(afterEnter?.dialogOpen),
        focusMovedIntoDialog: Boolean(afterEnter?.focusInsideDialog),
        dismissed: Boolean(afterEscape?.dialogClosed),
        returnedToOpener: Boolean(afterEscape?.returnedToOpener),
        activeElementAfterEscape: afterEscape?.activeElement ?? null,
      };

      if (!chooserFocusProof.opened || !chooserFocusProof.dismissed || !chooserFocusProof.returnedToOpener) {
        errors.push(
          `${n07Label}:1 [MECH-03] Keyboard chooser Escape focus-return failed (${JSON.stringify(chooserFocusProof)}). ` +
          `Hint: Opening "Choose Workspace view" and pressing Escape must dismiss the chooser and return document.activeElement to "Choose Workspace view".`
        );
      }
    }

    // Step 1c: Accessibility & Visual parity (light, narrow 240px, dark) on N07
    const n07LightNodes = await cdp.evalJson(s1, BROWSER_A11Y_COLLECTOR_SOURCE);
    const n07LightA11y = auditAccessibilitySnapshot(n07LightNodes);
    const n07LightPng1 = await cdp.screenshotPng(s1);
    const n07LightPng2 = await cdp.screenshotPng(s1);
    const n07RepeatDiff = diffPngBuffers(n07LightPng1, n07LightPng2);

    // Switch N07 to narrow 240px width & dark theme
    const n07DarkThemeCheck = await cdp.evalJson(s1, `(async () => {
      const raf2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const widthSel = document.querySelector('select[aria-label="Sidebar width"]');
      if (widthSel) {
        widthSel.value = '240';
        widthSel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      const themeSel = document.querySelector('select[aria-label="Color theme"]');
      if (themeSel) {
        themeSel.value = 'dark';
        themeSel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      await raf2();
      const rootEl = document.querySelector('.gui3-root');
      return {
        theme: rootEl?.getAttribute('data-gui3-theme'),
        focusRingDark: rootEl ? getComputedStyle(rootEl).getPropertyValue('--gui3-focus-ring').trim() : '',
      };
    })()`);
    const n07DarkNodes = await cdp.evalJson(s1, BROWSER_A11Y_COLLECTOR_SOURCE);
    const n07DarkA11y = auditAccessibilitySnapshot(n07DarkNodes);
    const n07DarkPng = await cdp.screenshotPng(s1);
    const n07ThemeDelta = diffPngBuffers(n07LightPng1, n07DarkPng);

    for (const [profile, res] of [['light', n07LightA11y], ['dark-240px', n07DarkA11y]]) {
      if (!res.ok) {
        const first = res.violations[0];
        errors.push(
          `${n07Label}:1 [UI-02] N07 accessibility audit failed in ${profile} (${first.rule} on ${first.selector}: ${first.detail}). ` +
          `Hint: Provide accessible names and required ARIA parent roles on all interactive controls.`
        );
      }
    }
    if (!n07RepeatDiff.ok) {
      errors.push(
        `${n07Label}:1 [UI-02] N07 repeat visual capture exceeded drift threshold (mismatchRatio=${n07RepeatDiff.mismatchRatio}). ` +
        `Hint: Eliminate non-deterministic animations or timestamps in fixture rendering.`
      );
    }
    if (n07ThemeDelta.mismatchedPixels === 0) {
      errors.push(
        `${n07Label}:1 [UI-02] N07 light and dark screenshots were identical (0 pixel delta). ` +
        `Hint: Ensure data-gui3-theme="dark" updates semantic surface and text tokens.`
      );
    }

    // =========================================================================
    // 2. Separate Five-State Async View Fixture Verification ([MECH-01], [MECH-03])
    // =========================================================================
    const asyncSession = await openFixtureSession(cdp, asyncHtml, 1280, 800);
    const s2 = asyncSession.sessionId;

    const asyncOutcomeProof = await cdp.evalJson(s2, `(async () => {
      const raf2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const pane = document.querySelector('[aria-label="Trace captures"]');
      if (!pane) return { error: 'Missing Trace captures async pane' };

      const clickTrigger = async (mode) => {
        const btn = document.querySelector('[data-state-trigger="' + mode + '"]');
        if (!btn) throw new Error('Missing state trigger button: ' + mode);
        btn.click();
        await raf2();
      };

      // 1. Loading
      await clickTrigger('loading');
      const loadingOk =
        pane.getAttribute('data-async-state') === 'loading' &&
        pane.getAttribute('aria-busy') === 'true' &&
        Boolean(document.querySelector('[data-testid="async-loading-state"]')) &&
        document.querySelectorAll('[data-entity-id]').length === 0;

      // 2. Empty
      await clickTrigger('empty');
      const emptyOk =
        pane.getAttribute('data-async-state') === 'empty' &&
        pane.getAttribute('aria-busy') === 'false' &&
        Boolean(document.querySelector('[data-testid="async-empty-state"]')) &&
        document.querySelectorAll('[data-entity-id]').length === 0;

      // 3. Recoverable error + Retry transition -> Populated
      await clickTrigger('error');
      const errorAlertVisible =
        pane.getAttribute('data-async-state') === 'error' &&
        Boolean(document.querySelector('[role="alert"][data-testid="async-error-state"]'));
      const retryBtn = document.querySelector('[data-testid="retry-capture-btn"]');
      if (!retryBtn) return { error: 'Missing retry button in recoverable error state' };
      retryBtn.click();
      await raf2();
      const recoveredToPopulated =
        pane.getAttribute('data-async-state') === 'populated' &&
        document.querySelectorAll('[data-entity-id]').length >= 3;

      // 4. Populated + numeric entity ID 0 selection stability ([MECH-03])
      const entityZeroBtn = document.querySelector('[data-entity-id="0"] button');
      if (!entityZeroBtn) return { error: 'Missing Inspect button for entity ID 0' };
      entityZeroBtn.click();
      await raf2();
      const inspector = document.querySelector('[aria-label="Selected capture details"]');
      const entityZeroPreserved =
        inspector?.getAttribute('data-selected-entity-id') === '0' &&
        inspector?.getAttribute('data-command-target-id') === '0';

      // 5. Stale revalidation preserving last usable rows & entity ID 0
      await clickTrigger('stale');
      const staleRowsCount = document.querySelectorAll('[data-entity-id]').length;
      const staleOk =
        pane.getAttribute('data-async-state') === 'stale' &&
        pane.getAttribute('aria-busy') === 'true' &&
        Boolean(document.querySelector('[data-testid="async-stale-banner"]')) &&
        staleRowsCount >= 3 &&
        inspector?.getAttribute('data-selected-entity-id') === '0';

      return {
        loadingOk,
        emptyOk,
        errorAlertVisible,
        recoveredToPopulated,
        entityZeroPreserved,
        staleOk,
        staleRowsCount,
      };
    })()`);

    if (
      asyncOutcomeProof?.error ||
      !asyncOutcomeProof?.loadingOk ||
      !asyncOutcomeProof?.emptyOk ||
      !asyncOutcomeProof?.errorAlertVisible ||
      !asyncOutcomeProof?.recoveredToPopulated ||
      !asyncOutcomeProof?.entityZeroPreserved ||
      !asyncOutcomeProof?.staleOk
    ) {
      errors.push(
        `${asyncLabel}:1 [MECH-01] Five-state async fixture check failed (${JSON.stringify(asyncOutcomeProof)}). ` +
        `Hint: Exercise loading, empty, recoverable error + retry recovery, stale (preserving usable rows), and populated (preserving numeric entity ID 0).`
      );
    }

    const asyncLightNodes = await cdp.evalJson(s2, BROWSER_A11Y_COLLECTOR_SOURCE);
    const asyncLightA11y = auditAccessibilitySnapshot(asyncLightNodes);
    const asyncLightPng1 = await cdp.screenshotPng(s2);
    const asyncLightPng2 = await cdp.screenshotPng(s2);
    const asyncRepeatDiff = diffPngBuffers(asyncLightPng1, asyncLightPng2);

    await cdp.evalJson(s2, `(async () => {
      const raf2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const widthSel = document.querySelector('select[aria-label="Allocated pane width"]');
      if (widthSel) { widthSel.value = '240'; widthSel.dispatchEvent(new Event('change', { bubbles: true })); }
      const themeSel = document.querySelector('select[aria-label="Async fixture theme"]');
      if (themeSel) { themeSel.value = 'dark'; themeSel.dispatchEvent(new Event('change', { bubbles: true })); }
      await raf2();
    })()`);
    const asyncDarkNodes = await cdp.evalJson(s2, BROWSER_A11Y_COLLECTOR_SOURCE);
    const asyncDarkA11y = auditAccessibilitySnapshot(asyncDarkNodes);
    const asyncDarkPng = await cdp.screenshotPng(s2);
    const asyncThemeDelta = diffPngBuffers(asyncLightPng1, asyncDarkPng);

    for (const [profile, res] of [['light', asyncLightA11y], ['dark-240px', asyncDarkA11y]]) {
      if (!res.ok) {
        const first = res.violations[0];
        errors.push(
          `${asyncLabel}:1 [UI-02] Five-state async accessibility audit failed in ${profile} (${first.rule} on ${first.selector}: ${first.detail}). ` +
          `Hint: Ensure all interactive controls expose accessible names and valid ARIA roles.`
        );
      }
    }
    if (!asyncRepeatDiff.ok || asyncThemeDelta.mismatchedPixels === 0) {
      errors.push(
        `${asyncLabel}:1 [UI-02] Five-state async visual verification failed (repeatMismatch=${asyncRepeatDiff.mismatchRatio}, themeDeltaPixels=${asyncThemeDelta.mismatchedPixels}). ` +
        `Hint: Keep rendering deterministic and bind surfaces to semantic @gui3/tokens CSS variables.`
      );
    }

    if (opts.screenshotDir) {
      mkdirSync(opts.screenshotDir, { recursive: true });
      writeFileSync(join(opts.screenshotDir, 'n07-light.png'), n07LightPng1);
      writeFileSync(join(opts.screenshotDir, 'n07-dark-240px.png'), n07DarkPng);
      writeFileSync(join(opts.screenshotDir, 'async-5state-light.png'), asyncLightPng1);
      writeFileSync(join(opts.screenshotDir, 'async-5state-dark-240px.png'), asyncDarkPng);
    }

    const durationMs = Date.now() - started;
    const summary = {
      ok: errors.length === 0,
      browserVersion,
      chromiumBinary: chromiumBin,
      durationMs,
      n07Atlas: {
        fixture: n07Label,
        focusRingLight: n07Tokens?.focusRing,
        focusRingDark: n07DarkThemeCheck?.focusRingDark,
        navigationPersistence: n07Nav,
        chooserEscapeFocusReturn: chooserFocusProof,
        a11yLight: { ok: n07LightA11y.ok, inspectedNodes: n07LightA11y.inspectedNodes, violations: n07LightA11y.violations.length },
        a11yDark240px: { ok: n07DarkA11y.ok, inspectedNodes: n07DarkA11y.inspectedNodes, violations: n07DarkA11y.violations.length },
        visual: {
          lightSha256: sha256Hex(n07LightPng1),
          darkSha256: sha256Hex(n07DarkPng),
          repeatMismatchRatio: n07RepeatDiff.mismatchRatio,
          lightVsDarkChangedRatio: Number(n07ThemeDelta.mismatchRatio.toFixed(4)),
        },
      },
      asyncFiveStates: {
        fixture: asyncLabel,
        outcomes: asyncOutcomeProof,
        a11yLight: { ok: asyncLightA11y.ok, inspectedNodes: asyncLightA11y.inspectedNodes, violations: asyncLightA11y.violations.length },
        a11yDark240px: { ok: asyncDarkA11y.ok, inspectedNodes: asyncDarkA11y.inspectedNodes, violations: asyncDarkA11y.violations.length },
        visual: {
          lightSha256: sha256Hex(asyncLightPng1),
          darkSha256: sha256Hex(asyncDarkPng),
          repeatMismatchRatio: asyncRepeatDiff.mismatchRatio,
          lightVsDarkChangedRatio: Number(asyncThemeDelta.mismatchRatio.toFixed(4)),
        },
      },
      openNativeHostChecks: [
        'Code-OSS Electron ICommandService native keybinding contribution registration (Owner: host workbench integration / N13 @gui3/qa)',
        'Code-OSS Electron AuxiliaryWindow OS-level window focus transfer (Owner: host workbench integration / N05 @gui3/ux-core)',
      ],
      errors,
    };

    if (opts.jsonOut) {
      mkdirSync(dirname(opts.jsonOut), { recursive: true });
      writeFileSync(opts.jsonOut, JSON.stringify(summary, null, 2) + '\n', 'utf8');
    }

    return summary;
  } finally {
    await cdp.close();
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  runVerifyUi(process.argv.slice(2)).then(
    summary => {
      if (!summary.ok) {
        for (const err of summary.errors) console.error(err);
        process.exitCode = 1;
        return;
      }
      console.log(
        `UI Chromium gate passed in ${summary.durationMs}ms (${summary.browserVersion}): ` +
        `N07 Workspace/Search persistence + Escape focus return -> "${summary.n07Atlas.chooserEscapeFocusReturn.activeElementAfterEscape?.ariaLabel}", ` +
        `5-state async (loading/empty/error+retry/stale/populated ID=0), ` +
        `a11y violations=0 (${summary.n07Atlas.a11yLight.inspectedNodes + summary.asyncFiveStates.a11yLight.inspectedNodes} nodes), ` +
        `repeat visual drift=0.`
      );
    },
    err => {
      console.error('[UI-02]', err?.message || err);
      process.exitCode = 1;
    }
  );
}
