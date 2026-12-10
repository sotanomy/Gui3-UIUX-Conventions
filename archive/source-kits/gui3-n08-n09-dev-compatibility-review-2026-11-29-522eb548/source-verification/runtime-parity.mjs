import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as shipped from '@gui3/forms';
import * as source from './.work/source/dist/index.js';

const req = createRequire(import.meta.url);
const manifest = JSON.parse(readFileSync(req.resolve('@gui3/forms/package.json')));
assert.deepEqual(Object.keys(shipped).sort(), Object.keys(source).sort());
let subpaths = 0;
for (const [key, target] of Object.entries(manifest.exports)) {
  if (key === '.' || !target.import) continue;
  const suffix = key.slice(2);
  const installed = await import('@gui3/forms/' + suffix);
  const rebuilt = await import('./.work/source/' + target.import.slice(2));
  assert.deepEqual(Object.keys(installed).sort(), Object.keys(rebuilt).sort(), suffix);
  subpaths += 1;
}

const all = ['0', '12.5', '', '4097', '-1', 'invalid'];
const sample = f => ({
  numeric: all.map(text => f.validateNumericDraft(text, {label:'Threshold', min:0, max:4096, required:true})),
  address: ['0x0', '0x4000_0010', '0x4000_0003', 'zzz'].map(text => f.validateHexAddressDraft(text, {label:'Base address',bitWidth:32,alignBytes:4})),
  rendered: renderToStaticMarkup(createElement(f.PropertyInspector, {title:'Register inspector',entityId:0,subjectId:0}, 'CONTROL')),
  summary: renderToStaticMarkup(createElement(f.ValidationSummary, {issues:[{fieldId:'threshold',controlId:'thr-0',label:'Threshold',message:'Out of range',entityId:0}]}))
});
const reference=sample(shipped);
assert.equal(reference.numeric[0].value, 0);
assert.equal(reference.numeric[3].ok, false);
assert.equal(reference.address[2].ok, false);
assert.match(reference.rendered, /data-subject-id="0"/);
assert.match(reference.summary, /Threshold/);
assert.deepEqual(sample(source), reference);
console.log(JSON.stringify({barrelExports:Object.keys(shipped).length, subpathExports:subpaths, numericExamples:all.length, addressExamples:4, renderedFixtures:2}));
