import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync, writeFileSync, readFileSync, mkdirSync, rmSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {join, resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

const [candidateDir, peerDir, legacyFile, toolRoot, reportFile] = process.argv.slice(2);
if (!reportFile) throw Error('Usage: node run-matrix.mjs <candidate-dir> <peer-dir> <legacy-primitives-file> <installed-qa-dir> <output-json>');
const tools = createRequire(pathToFileURL(resolve(toolRoot, 'package.json')));
const {chromium} = tools('playwright');
const {build} = tools('esbuild');
const candidate = resolve(candidateDir, 'gui3-containers-0.1.0-alpha.3.tgz');
const hash = createHash('sha256').update(readFileSync(candidate)).digest('hex');
const browser = await chromium.launch({ ...(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {}) });
const root = mkdtempSync(join(tmpdir(), 'n07-compat-'));
const results = [];
try {
  for (const react of ['18.3.1', '19.2.0']) {
    for (const alpha of ['1','2']) {
      const cwd = join(root, react + '-' + alpha); mkdirSync(cwd);
      const local = name => 'file:' + resolve(peerDir,name);
      writeFileSync(join(cwd,'package.json'),JSON.stringify({private:true,type:'module',dependencies:{
        react, 'react-dom':react, '@gui3/containers':'file:'+candidate,
        '@gui3/primitives':alpha === '1' ? 'file:'+resolve(legacyFile) : local('gui3-primitives-0.1.0-alpha.2.tgz'),
        '@gui3/tokens':local('gui3-tokens-0.4.0.tgz'), '@gui3/ux-core':local('gui3-ux-core-0.1.0.tgz')
      }}));
      const npmArgs = ['install','--strict-peer-deps','--no-audit','--no-fund','--fetch-retries=1'];
      execFileSync(process.execPath, [process.env.npm_execpath, ...npmArgs], {cwd,stdio:'pipe'});
      writeFileSync(join(cwd,'smoke.mjs'), `import React from 'react';
import {renderToString} from 'react-dom/server';
import {Card, Tabs, Modal, Drawer, CommandPalette, PreviewModal} from '@gui3/containers';
const element=React.createElement, triggerRef={current:null};
const page=element(Card,{title:'Inspector'},element(Tabs,{label:'Sections',items:[{id:'main',label:'Main',content:'Primary details'}]}),
...([Modal,Drawer,CommandPalette,PreviewModal].map((Surface,i)=>element(Surface,{key:i,open:false,title:'Probe',subjectId:'A',triggerRef,renderSubject:()=>null,commands:[],onClose:()=>{}}))));
if (!renderToString(page).includes('Primary details')) throw Error('SSR did not render tab content');`);
      execFileSync(process.execPath,['smoke.mjs'],{cwd});
      writeFileSync(join(cwd,'app.jsx'), `import React, {useState,useRef} from 'react'; import {createRoot} from 'react-dom/client'; import {Modal,CommandPalette} from '@gui3/containers';
function App(){const [on,set]=useState(false),[commands,show]=useState(false),[value,save]=useState('Pending'); const t=useRef(null),p=useRef(null);
return <main className="gui3-root"><button ref={t} onClick={()=>set(true)}>Inspect</button><output>{value}</output><Modal title="Inspector" open={on} triggerRef={t} onClose={()=>set(false)}><button ref={p} onClick={()=>show(true)}>Commands</button><CommandPalette open={commands} triggerRef={p} onClose={()=>show(false)} commands={[{id:'save',label:'Keep capture',run:()=>save('Kept')}]} /></Modal></main>}
createRoot(document.getElementById('app')).render(<App/>);`);
      await build({absWorkingDir:cwd,entryPoints:['app.jsx'],bundle:true,define:{'process.env.NODE_ENV':'"production"'},outfile:join(cwd,'runtime.js')});
      writeFileSync(join(cwd,'page.html'),'<meta charset="utf-8"><div id="app"></div><script src="./runtime.js"></script>');
      const page = await browser.newPage();
      const errors = []; page.on('pageerror', e=>errors.push(String(e)));
      await page.goto(pathToFileURL(join(cwd,'page.html')).href);
      await page.getByRole('button',{name:'Inspect',exact:true}).click();
      await page.getByRole('button',{name:'Commands',exact:true}).click();
      await page.getByRole('combobox').fill('keep');
      await page.keyboard.press('Enter');
      await page.getByRole('dialog',{name:'Command palette'}).waitFor({state:'hidden'});
      await page.keyboard.press('Escape');
      await page.getByRole('dialog',{name:'Inspector'}).waitFor({state:'hidden'});
      assert.equal(await page.locator('output').textContent(),'Kept');
      assert.equal(await page.locator(':focus').textContent(),'Inspect');
      assert.deepEqual(errors,[]);
      await page.close();
      results.push({react,reactDOM:react,n06:'0.1.0-alpha.'+alpha,strictInstall:true,ssr:true,nestedPaletteCommand:true,restoredFocus:true});
      console.log('Passed React '+react+', N06 alpha.'+alpha);
    }
  }
  writeFileSync(resolve(reportFile),JSON.stringify({candidateSha256:hash,chromium:browser.version(),results},null,2)+'\n');
} finally { await browser.close(); rmSync(root,{recursive:true,force:true}); }
