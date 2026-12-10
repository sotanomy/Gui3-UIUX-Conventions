import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as forms from '@gui3/forms';

const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(require.resolve('@gui3/forms/package.json'), 'utf8'));
const reg = JSON.parse(readFileSync(require.resolve('@gui3/forms/registry'), 'utf8'));
assert.equal(pkg.version, '0.1.0-alpha.1');
assert.equal(reg.version, pkg.version);
assert.equal(reg.entries.length, 7);
assert.doesNotThrow(() => require.resolve('@gui3/forms/styles.css'));
const html = renderToStaticMarkup(createElement(forms.PropertyInspector, {title: 'Inspector', subjectId: 'A'}, 'Body'));
assert.match(html, /data-subject-id="A"/);
console.log('Packed @gui3/forms ' + pkg.version + ': ' + reg.entries.map(e => e.name).join(', '));
