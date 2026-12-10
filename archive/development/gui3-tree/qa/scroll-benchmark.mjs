import assert from 'node:assert/strict';
import {open, settle, tree} from './support.mjs';

function timing(samples, limit) {
  const sorted = [...samples].sort((a,b) => a-b);
  const p = fraction => Math.round((sorted[Math.max(0,Math.ceil(fraction*sorted.length)-1)] || 0)*100)/100;
  return {samples:samples.length, p50Ms:p(.50), p95Ms:p(.95), p99Ms:p(.99), maxMs:p(1),
    aboveLimit:samples.filter(value => value > limit).length, limitMs:limit};
}
async function measure(page, trajectory) {
  await open(page, 'scale');
  await tree(page).evaluate(el=>el.scrollTo(0,0));
  await settle(page);
  const sampleCount = 240;
  // One programmatic wheel-sized-or-larger update per animation frame through the entire
  // extent. A DOM MutationObserver samples the commit independently of rAF timestamps.
  // A checked row at the viewport midpoint must cover the correct logical index.
  const run = await tree(page).evaluate(async (el, {sampleCount, trajectory}) => {
    const pitch = el.querySelector('[role="treeitem"]').getBoundingClientRect().height;
    const available = el.scrollHeight - el.clientHeight;
    const distance = trajectory === 'fullExtentSweep' ? available : pitch * 4 * sampleCount;
    const span = el.clientHeight;
    const frameGaps = [], pending = new Map(), samples = [];
    let lastFrame, inputEvents = 0, nextIndex = 0;
    function expectedNodeId(offset) {
      const centerIndex = Math.min(49999, Math.floor((offset + span/2)/pitch));
      const bank = Math.floor((centerIndex-1)/500), position = (centerIndex-1)%500;
      return centerIndex===0 ? 50000 : position===0 ? 51000+bank : bank*499+position-1;
    }
    // A concurrent React commit can occur after the following rAF callback.
    // Keep each delivered target alive until its own visible range is mounted.
    const onScroll = () => {
      const s = pending.get(el.scrollTop);
      if (s && !s.delivered) {s.delivered = performance.now(); inputEvents++;}
    };
    const observe = () => {
      const rows = [...el.querySelectorAll('[role="treeitem"]')];
      if (rows.length >= 140) throw Error('Row window is no longer bounded.');
      const visibleIds = new Set(rows.map(r=>Number(r.dataset.nodeId)));
      for (const [offset,s] of pending) {
        if (!s.delivered || !visibleIds.has(expectedNodeId(offset))) continue;
        // Distinguish a window update from an adjacent target that happens to
        // overlap a previous window; test for the leading overscan row.
        const first = Math.max(0,Math.floor(offset/pitch)-6);
        if (!rows.some(r=>Number(r.style.getPropertyValue('--tree-index'))===first)) continue;
        s.committed = performance.now(); pending.delete(offset);
      }
    };
    el.addEventListener('scroll', onScroll, {capture:true,passive:true});
    const observer = new MutationObserver(observe);
    observer.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['data-node-id','style']});
    await new Promise(resolve => {
      function next(stamp) {
        if (lastFrame!==undefined) frameGaps.push(stamp-lastFrame);
        lastFrame=stamp;
        if (nextIndex===sampleCount) { resolve(); return; }
        const offset=Math.round(distance*(++nextIndex/sampleCount));
        const sample={started:performance.now(),delivered:0,committed:0};
        pending.set(offset,sample); samples.push(sample);
        el.scrollTop=offset; requestAnimationFrame(next);
      }
      requestAnimationFrame(next);
    });
    // Flush the final queued React render outside the cadence measurement.
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    observer.disconnect(); el.removeEventListener('scroll',onScroll,true);
    const confirmed=samples.filter(s=>s.committed>0);
    return {distance,frameGaps,commitTimes:confirmed.map(s=>s.committed-s.delivered),
      pinch:confirmed.map(s=>s.committed-s.started),unresolved:samples.length-confirmed.length,
      inputEvents,mountedAtEnd:el.querySelectorAll('[role="treeitem"]').length,endAt:el.scrollTop};
  },{sampleCount,trajectory});
  assert.ok(run.distance>20_000 && Math.abs(run.endAt-run.distance)<=1);
  assert.ok(run.commitTimes.length>0,'No installed React row commits were observed');
  const frameCadence = timing(run.frameGaps, 25);
  const observedCommit = timing(run.commitTimes, 16);
  const requestToCommit = timing(run.pinch,16);
  const averageFps = Number((1000*run.frameGaps.length / run.frameGaps.reduce((a,b)=>a+b,0)).toFixed(2));
  return {
    rows:50000, scrollExtentPx:run.distance, mountedAtEnd:run.mountedAtEnd, sampleCount, averageFps,
    rAFInterval:frameCadence, scrollEventToObservedDomUpdate:observedCommit,
    scrollRequestToObservedDomUpdate:requestToCommit, inputEvents: run.inputEvents,
    targetsWithoutConfirmedDomUpdate:run.unresolved,
    observedAllIntervalsAt60HzWithinTimerTolerance: run.frameGaps.every(t=>t <= 17.25),
    allObservedDomUpdatesUnder16ms:run.unresolved===0 && run.commitTimes.every(t=>t<16),
    scope:'Headless browser at CSS scale 1. rAF intervals measure scheduling, not GPU presentation. Intervals above 25 ms flag missed 60 Hz refreshes. Mutation timing includes event delivery/React commit observation, not isolated React CPU time; unconfirmed targets are reported separately.'
  };
}

export async function benchmark(page) {
  return {continuousFourRowsPerFrame: await measure(page, 'fourRows'),
    acceleratedFullExtentSweep: await measure(page, 'fullExtentSweep')};
}
