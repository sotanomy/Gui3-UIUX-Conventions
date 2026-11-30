// Executor 03 offline browser harness (Iteration 0004).
// Uniform adapter over Playwright Chromium and puppeteer-core Firefox (WebDriver BiDi).
// Every request whose URL is not file:/data:/blob:/about: is aborted and logged.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIREFOX_BIN = path.resolve(HERE, '../tools/firefox/firefox');
const LOCAL = /^(file|data|blob|about):/i;

export async function openBrowser(name) {
  // Strip the container proxy so nothing can leave the sandbox via env.
  for (const k of ['HTTPS_PROXY', 'HTTP_PROXY', 'https_proxy', 'http_proxy', 'ALL_PROXY', 'all_proxy']) delete process.env[k];
  if (name === 'chromium') {
    const { chromium } = require('playwright');
    const browser = await chromium.launch({ args: ['--proxy-server=127.0.0.1:9', '--proxy-bypass-list=<-loopback>'] });
    return {
      name, version: browser.version(), engine: 'Chromium (Playwright ' + require('playwright/package.json').version + ')',
      async newPage(viewport = { width: 1280, height: 800 }) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
        const page = await ctx.newPage();
        const log = mkLog();
        await ctx.route('**/*', (route) => {
          const u = route.request().url();
          if (LOCAL.test(u)) return route.continue();
          log.blocked.push(u); return route.abort('blockedbyclient');
        });
        page.on('requestfailed', (r) => log.failed.push({ url: r.url(), err: r.failure()?.errorText }));
        page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') log.console.push({ type: m.type(), text: m.text() }); });
        page.on('pageerror', (e) => log.pageErrors.push(String(e && e.stack || e)));
        return wrap(page, log, {
          setViewport: (vp) => page.setViewportSize(vp),
          close: () => ctx.close(),
        });
      },
      close: () => browser.close(),
    };
  }
  if (name === 'firefox') {
    const puppeteer = require('puppeteer-core');
    const browser = await puppeteer.launch({
      browser: 'firefox', executablePath: FIREFOX_BIN, headless: true,
      extraPrefsFirefox: {
        'network.proxy.type': 1, 'network.proxy.http': '127.0.0.1', 'network.proxy.http_port': 9,
        'network.proxy.ssl': '127.0.0.1', 'network.proxy.ssl_port': 9, 'network.proxy.allow_hijacking_localhost': true,
        'network.proxy.no_proxies_on': '', 'browser.safebrowsing.malware.enabled': false,
        'browser.safebrowsing.phishing.enabled': false, 'app.update.enabled': false,
        'datareporting.policy.dataSubmissionEnabled': false, 'toolkit.telemetry.enabled': false,
      },
    });
    const version = await browser.version();
    return {
      name, version, engine: 'Firefox via WebDriver BiDi (puppeteer-core ' + require('puppeteer-core/package.json').version + ')',
      async newPage(viewport = { width: 1280, height: 800 }) {
        const ctx = await browser.createBrowserContext();
        const page = await ctx.newPage();
        await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
        const log = mkLog();
        await page.setRequestInterception(true);
        page.on('request', (r) => {
          const u = r.url();
          if (LOCAL.test(u)) return r.continue();
          log.blocked.push(u); return r.abort('blockedbyclient');
        });
        page.on('requestfailed', (r) => log.failed.push({ url: r.url(), err: r.failure()?.errorText }));
        page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') log.console.push({ type: m.type(), text: m.text() }); });
        page.on('pageerror', (e) => log.pageErrors.push(String(e && e.stack || e)));
        return wrap(page, log, {
          setViewport: (vp) => page.setViewport({ ...vp, deviceScaleFactor: 1 }),
          close: () => ctx.close(),
        });
      },
      close: () => browser.close(),
    };
  }
  throw new Error('unknown browser ' + name);
}

function mkLog() { return { blocked: [], failed: [], console: [], pageErrors: [] }; }

function wrap(page, log, extra) {
  return {
    raw: page, log,
    goto: (url) => page.goto(url, { waitUntil: 'load' }),
    eval: (fn, arg) => page.evaluate(fn, arg),
    press: (key) => page.keyboard.press(key),
    type: (text) => page.keyboard.type(text),
    wait: (ms) => new Promise((r) => setTimeout(r, ms)),
    waitFor: async (fn, arg, timeout = 5000) => {
      const t0 = Date.now();
      for (;;) {
        const v = await page.evaluate(fn, arg);
        if (v) return v;
        if (Date.now() - t0 > timeout) throw new Error('waitFor timeout: ' + fn.toString().slice(0, 120));
        await new Promise((r) => setTimeout(r, 50));
      }
    },
    ...extra,
  };
}
