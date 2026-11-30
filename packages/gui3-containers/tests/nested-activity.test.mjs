import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {NestedActivityBar} from '../dist/index.js';
import {normalizeActivities, visibleActivities} from '../dist/nested-activity-state.js';

const groups = [
  {id:'a', label:'Workspace', views:[{id:'0',label:'Files'}, {id:'search',label:'Search'}, {id:'tools',label:'Tools',defaultPinned:false}]},
  {id:'b', label:'Analysis', views:[{id:'0',label:'History'}]}
];
test('remembered views and pins resolve independently for each group and preserve all-unpinned', () => {
  const state = normalizeActivities(groups, {activeGroupId:'b',activeViewByGroup:{a:'tools',b:'0'},pinnedViewIdsByGroup:{a:[]}});
  assert.equal(state.activeGroupId,'b');
  assert.equal(state.activeViewByGroup.a,'tools');
  assert.deepEqual(state.pinnedViewIdsByGroup.a,[]);
  assert.deepEqual(state.pinnedViewIdsByGroup.b,['0']);
});
test('stale registrations fall back, unknown pins are removed and default hidden remains reachable', () => {
  const state = normalizeActivities(groups,{activeGroupId:'gone',activeViewByGroup:{a:'old'},pinnedViewIdsByGroup:{a:['0','gone']}});
  assert.equal(state.activeGroupId,'a');
  assert.equal(state.activeViewByGroup.a,'0');
  assert.deepEqual(state.pinnedViewIdsByGroup.a,['0']);
  assert.deepEqual(visibleActivities(groups[0],['0','search'],'tools',2).map(v=>v.id),['0','tools']);
  assert.deepEqual(visibleActivities(groups[0],[],'tools',1).map(v=>v.id),['tools']);
  assert.deepEqual(visibleActivities(groups[0],[],'tools',0),[]);
});
test('registration IDs may repeat across groups but remain unique within a group', () => {
  assert.doesNotThrow(()=>normalizeActivities(groups));
  assert.throws(()=>normalizeActivities([{...groups[0],views:[groups[0].views[0],groups[0].views[0]]}]),/unique/);
  assert.throws(()=>normalizeActivities([...groups,groups[0]]),/unique/);
});
test('host adapter suppresses the emulated outer rail, preserves a separate editor, and accepts empty groups', () => {
  const html=renderToStaticMarkup(createElement(NestedActivityBar,{groups:[{id:'empty',label:'Empty',views:[]}],primaryRail:'host',
    editor:'Stable editor',renderPanel:(g,v)=>v?.label??'No views yet'}));
  assert.ok(html.includes('No views yet')); assert.ok(html.includes('Stable editor'));
  assert.ok(!html.includes('aria-label="Primary activities"')); assert.ok(!html.includes('aria-haspopup="dialog"'));
});
