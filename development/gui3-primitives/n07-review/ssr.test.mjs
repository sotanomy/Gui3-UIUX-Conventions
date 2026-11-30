import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Review } from './dist/app.mjs';
test('real packages import on Node with no DOM and the composed tree renders',()=>{
 const text=renderToString(createElement(Review));
 assert.match(text,/Capture clock/);
 assert.match(text,/role="separator"/);
 assert.match(text,/role="toolbar"/);
 assert.match(text,/aria-label="Locate inspected signal"/);
});
