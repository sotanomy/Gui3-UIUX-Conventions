import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {BasePressable,Portal} from '@gui3/ux-core';
test('server rendering a portal needs no global document', () => {
  assert.equal(renderToStaticMarkup(createElement(Portal,{trigger:null},'content')),'');
});
test('pressable defaults to a non-submitting native button and expresses pending', () => {
  const html = renderToStaticMarkup(createElement(BasePressable,{pending:true,onCommand() {},'aria-label':'Apply'}));
  assert.match(html, /<button/); assert.match(html,/type="button"/);
  assert.match(html,/aria-disabled="true"/); assert.match(html,/aria-busy="true"/); assert.match(html,/aria-label="Apply"/);
});
