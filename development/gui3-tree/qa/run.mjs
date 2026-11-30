import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {chromium, firefox} from 'playwright';
import {atlasHash, sha} from './support.mjs';
import {checkProfiles, visualChecks} from './profile-checks.mjs';
import {workflows} from './workflows.mjs';
import {checkInteractionAccessibility} from './interaction-a11y.mjs';
import {benchmark} from './scroll-benchmark.mjs';

const require = createRequire(import.meta.url);
const engines = {chromium, firefox};
const args = new Set(process.argv.slice(2));
const diagnostic = args.has('--functional') || args.has('--profiles') || args.has('--performance') || args.has('--visual') || args.has('--interaction');
const sections = Object.fromEntries(['functional','profiles','performance','visual','interaction'].map(s=>[s, !diagnostic||args.has('--'+s)]));
const output = process.env.QA_OUTPUT_DIR ? pathToFileURL(path.resolve(process.env.QA_OUTPUT_DIR) + path.sep) : new URL('../evidence/replay/',import.meta.url);
const captured = new URL('captures/',output);
const snapshots = new URL('../evidence/candidate-baselines/',import.meta.url);
await mkdir(captured,{recursive:true});
const packedFile = new URL('../packages/gui3-tree-0.1.0-alpha.1.tgz',import.meta.url);
const report = {
  atlasSha256: atlasHash, packageSha256: sha(await readFile(packedFile)),
  n13: require('@gui3/qa/package.json').version,
  visualThresholdPercent: 0.1, axe:require('axe-core/package.json').version,
  playwright:require('playwright/package.json').version, os:process.platform,
  viewport: {width:1120,height:740}, deviceScaleFactor: 1, sections, engines:{},
  scope: 'Local offline packed-consumer Atlas, Linux unless specified by os. Reference PNGs are developer candidate baselines. Native Code-OSS, manual screen reader, physical-device 60 Hz and UX approval remain separate. The 22 CSS px compact native pitch is less than the 24 CSS px target-size spacing for adjacent custom controls; comfortable and touch modes are provided.'
};
for (const name of (process.env.BROWSERS || 'chromium,firefox').split(',')) {
  assert.ok(engines[name], 'Set BROWSERS to chromium, firefox, or chromium,firefox.');
  const executablePath = process.env[name.toUpperCase()+'_EXECUTABLE'] || undefined;
  const browser = await engines[name].launch({executablePath, headless:true});
  try {
    const context = await browser.newContext({viewport:report.viewport,deviceScaleFactor:1,offline:true,reducedMotion:'reduce',locale:'en-US',timezoneId:'UTC'});
    const result = report.engines[name] = {version:browser.version(), externalRequests:[], pageErrors:[], exceptions:{}};
    context.on('request',req=>{if(/^https?:/.test(req.url()))result.externalRequests.push(req.url());});
    context.on('page',p=>p.on('pageerror',error=>result.pageErrors.push(String(error))));
    for (const [section,check] of Object.entries({functional:workflows,profiles:checkProfiles,performance:benchmark,interaction:checkInteractionAccessibility,
      visual:()=>visualChecks(context,name,snapshots,captured)})) {
      if (!sections[section]) continue;
      const page = await context.newPage();
      page.setDefaultTimeout(6500);
      try {
        result[section] = await check(page);
        console.log(name, section, section === 'profiles' ? result[section].map(x=>[x.theme,x.density,x.audit.ok,x.structure.ok]) :
          section === 'visual' ? Object.fromEntries(Object.entries(result.visual).map(([k,v])=>[k,[v.repeat.mismatchPercent,v.candidateReference?.mismatchPercent]])) :
          result[section]);
      } catch(error) {
        result.exceptions[section] = String(error);
        console.error(name, section, error);
      } finally { await page.close(); }
    }
    await context.close();
    result.functionalAndA11yPassed = (!sections.functional || !!result.functional) && (!sections.profiles || (result.profiles?.length===12 && result.profiles.every(x=>x.audit.ok && x.structure.ok))) && !result.pageErrors.length && !result.externalRequests.length;
    result.visualReplayPassed = !sections.visual || (Object.keys(result.visual||{}).length===4 && Object.values(result.visual).every(r=>r.repeat.ok && r.candidateReference?.ok!==false));
    result.replayPassed = result.functionalAndA11yPassed && result.visualReplayPassed && Object.keys(result.exceptions).length === 0;
    if (!result.replayPassed) process.exitCode=1;
  } finally {
    await browser.close();
    await writeFile(new URL('browser-report.json',output), JSON.stringify(report,null,2)+'\n');
  }
}
