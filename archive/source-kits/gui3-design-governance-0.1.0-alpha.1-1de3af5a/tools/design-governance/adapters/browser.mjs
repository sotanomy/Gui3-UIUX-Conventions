import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox } from 'playwright';
import { play } from './scenarios.mjs';
import { runAxeAudit } from '@gui3/qa/browser';
import { diffPngBuffers } from '@gui3/qa/visual';
import { local, json, hash, req, Blocked } from '../scripts/shared.mjs';

async function withBrowser(engine, dir, work, override) {
  const implementation = { chromium, firefox }[engine];
  const executablePath =
    override ??
    process.env[
      engine === 'chromium' ? 'GUI3_CHROMIUM_BIN' : 'GUI3_FIREFOX_BIN'
    ];
  let browser;
  try {
    browser = await implementation.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    });
  } catch (e) {
    throw new Blocked(
      'Browser unavailable: ' +
        engine +
        '. Run npm run browsers or supply its executable.',
      { engine, detail: e.message.split('\n')[0] },
    );
  }
  try {
    const context = await browser.newContext({
      viewport: { width: 960, height: 540 },
      deviceScaleFactor: 1,
      offline: true,
      reducedMotion: 'reduce',
      locale: 'en-US',
      timezoneId: 'UTC',
      colorScheme: 'light',
    });
    await context.tracing.start({
      screenshots: true,
      snapshots: true,
      sources: false,
    });
    const page = await context.newPage(),
      requests = [],
      errors = [];
    page.setDefaultTimeout(6000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (/^https?:/i.test(r.url())) requests.push(r.url());
    });
    try {
      return await work({ page, version: browser.version(), requests, errors });
    } finally {
      try {
        await context.tracing.stop({ path: join(dir, 'trace.zip') });
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
}
export async function browser({ dir, control }) {
  return withBrowser(
    control.engine,
    dir,
    async ({ page, version, requests, errors }) => {
      const facts = await play(page, dir);
      await page.goto(
        pathToFileURL(local('assets/starter/preview/index.html')).href,
      );
      const axePath = req.resolve('axe-core/axe.min.js');
      const audit = await runAxeAudit(page, axePath, 'r5-register-inspector');
      await page.screenshot({
        path: join(dir, 'starter.png'),
        animations: 'disabled',
      });
      await page.evaluate(() => {
        const b = document.createElement('button');
        b.id = 'governance-canary';
        document.body.append(b);
      });
      const fault = await runAxeAudit(
        page,
        axePath,
        'deliberately unnamed button',
      );
      const negativeAxeDetected = fault.violations.some(
        (v) =>
          v.id === 'button-name' &&
          JSON.stringify(v.targets).includes('governance-canary'),
      );
      await page.evaluate(() =>
        document.querySelector('#governance-canary').remove(),
      );
      await writeFile(
        join(dir, 'axe.json'),
        JSON.stringify(
          {
            surface: 'released starter',
            audit,
            control: fault,
            externalRequests: requests,
            pageErrors: errors,
          },
          null,
          2,
        ) + '\n',
      );
      return {
        engine: control.engine,
        version,
        ...facts,
        a11yViolations: audit.violations.length,
        negativeAxeDetected,
        requests: requests.length,
        pageErrors: errors.length,
      };
    },
  );
}

export function compareScene(reference, capture, allowedRatio) {
  return diffPngBuffers(reference, capture, { maxMismatchRatio: allowedRatio });
}

export async function visual({ dir }) {
  return withBrowser(
    'chromium',
    dir,
    async ({ page, version }) => {
      const baseline = await json(local('assets/n13/visual-baseline.json'));
      const fixture = pathToFileURL(
        local('assets/n13/n13-offline-visual-fixture.html'),
      );
      const scenes = {};
      for (const [name, theme] of Object.entries({
        'light-plus': 'light',
        'dark-plus': 'dark',
        'hc-light': 'hc-light',
        'hc-dark': 'hc-dark',
      })) {
        fixture.searchParams.set('theme', theme);
        const reference = await readFile(
          local('assets/n13/' + name + '-baseline.png'),
        );
        if (hash(reference) !== baseline.scenes[name]?.baselineSha256)
          throw new Error(
            'Reference differs from recorded ' + name + ' digest',
          );
        await page.goto(fixture.href);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        });
        const actual = await page.screenshot({
          path: join(dir, name + '.png'),
          animations: 'disabled',
        });
        const comparison = compareScene(
          reference,
          actual,
          baseline.thresholdRatio,
        );
        scenes[name] = {
          ratio: comparison.mismatchRatio,
          ok: comparison.ok,
          referenceSha256: hash(reference),
          captureSha256: hash(actual),
        };
      }
      const audit = await runAxeAudit(
        page,
        req.resolve('axe-core/axe.min.js'),
        'archived N13 high-contrast dark',
      );
      await writeFile(
        join(dir, 'archived-fixture-axe.json'),
        JSON.stringify(audit, null, 2) + '\n',
      );
      const before = await page.screenshot({ animations: 'disabled' });
      await page.evaluate(() => {
        document.documentElement.style.filter = 'invert(1)';
      });
      const altered = await page.screenshot({ animations: 'disabled' });
      const delta = diffPngBuffers(before, altered, {
        maxMismatchRatio: baseline.thresholdRatio,
      });
      const ua = await page.evaluate(() => navigator.userAgent);
      const profileMatches = ua === baseline.engine;
      const facts = {
        profileMatches,
        withinBudget: Object.values(scenes).every((s) => s.ok),
        negativeDiffDetected: !delta.ok,
        browser: version,
        referenceUA: baseline.engine,
        observedUA: ua,
        viewport: baseline.viewport,
        threshold: baseline.thresholdRatio,
        sceneCount: Object.keys(scenes).length,
        scenes,
        archivedFixtureAxeIds: audit.violations.map((v) => v.id),
      };
      await writeFile(
        join(dir, 'comparison.json'),
        JSON.stringify(facts, null, 2) + '\n',
      );
      if (!profileMatches)
        throw new Blocked(
          'Recorded engine profile differs. Compare scene ratios with the 0.1% budget and replay on the archived profile or obtain an independent baseline decision.',
          facts,
        );
      return facts;
    },
    process.env.GUI3_VISUAL_CHROMIUM_BIN,
  );
}
