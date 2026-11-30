import test from 'node:test';
import assert from 'node:assert/strict';
import {inSafeTriangle} from '@gui3/ux-core/dom';
const box = {left:10, right:30, top:10, bottom:30};
test('each facing edge admits diagonal transit and rejects opposite motion', () => {
  for (const [origin, toward, away] of [
    [[0,5],[5,9],[-1,5]], [[40,20],[35,21],[41,20]],
    [[20,0],[21,5],[20,-1]], [[20,40],[19,35],[20,41]],
  ]) {
    const point = ([x,y]) => ({x,y});
    assert.equal(inSafeTriangle(point(origin),point(toward),box),true);
    assert.equal(inSafeTriangle(point(origin),point(away),box),false);
  }
});
test('degenerate, inside and off-corridor points have no protected gap', () => {
  assert.equal(inSafeTriangle({x:20,y:20},{x:20,y:20},box),false);
  assert.equal(inSafeTriangle({x:0,y:20},{x:5,y:9},box),false);
  assert.equal(inSafeTriangle({x:0,y:20},{x:10,y:10},box),true);
  assert.equal(inSafeTriangle({x:0,y:20},{x:5,y:20},{left:10,right:10,top:20,bottom:20}),false);
});
