import assert from 'node:assert/strict';
export function timing(values) {
  const sorted=[...values].sort((a,b)=>a-b);
  const p=n=>sorted[Math.max(0,Math.ceil(sorted.length*n)-1)]??null;
  return {samples:sorted.length,p50:p(.5),p95:p(.95),p99:p(.99),max:p(1),atOrOver16ms:values.filter(t=>t>=16).length};
}
export const settle = page=>page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
export async function measure(page) {
  await page.waitForFunction(()=>typeof window.qa?.benchQuery==='function');
  const operation=await page.evaluate(()=>window.qa.benchQuery());
  const query={};
  for(const [name,{samples,correct}] of Object.entries(operation))query[name]={timingsMs:timing(samples),correct,
    gate: correct && samples.every(x=>x<16)?'passed':'failed',rawMs:samples};
  await page.evaluate(()=>window.qa.mount('client',100000,100000));
  const view=page.locator('.g3-table-scroll');
  await view.waitFor();await page.waitForFunction(()=>document.querySelector('.g3-table-scroll')?.scrollHeight>3e6,{},{timeout:30000});await settle(page);
  const trajectories={};
  for(const target of ['continuous','fullSweep']){
    await view.evaluate(el=>{el.scrollTop=0;el.scrollLeft=0;});await settle(page);
    const raw=await view.evaluate(async(el,trajectory)=>{
      const sampleCount=180,requested=new Map(),intervals=[], eventLatency=[], domLatency=[], targets=[];
      const firstRow=el.querySelector('[data-row-id]');const pitch=firstRow.getBoundingClientRect().height;
      const maxDistance=Math.min(el.scrollHeight-el.clientHeight,trajectory==='continuous'?sampleCount*4*pitch:Infinity);
      const headerHeight=el.querySelector('thead').getBoundingClientRect().height;
      const findTarget=(s)=>el.querySelector('[data-row-id="'+s.center+'"]');
      const capture=()=>{
        for (const [offset,s] of requested) {
          if(!s.event || !findTarget(s))continue;
          domLatency.push(performance.now()-s.event);requested.delete(offset);
        }
      };
      const scroll=()=>{
        const s=requested.get(el.scrollTop);
        if(!s || s.event)return;
        s.event=performance.now();eventLatency.push(s.event-s.start);capture();
      };
      el.addEventListener('scroll',scroll,{passive:true,capture:true});
      const obs=new MutationObserver(capture);obs.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['data-row-id','style']});
      let last=null,i=0;
      await new Promise(resolve=>{
        function frame(t){
          if(last!==null)intervals.push(t-last);last=t;
          if(i===sampleCount){resolve();return;}
          const offset=Math.round(maxDistance*++i/sampleCount);
          const center=Math.min(99999,Math.max(0,Math.floor((offset+el.clientHeight/2-headerHeight)/pitch)));
          const s={start:performance.now(),event:0,center};requested.set(offset,s);targets.push(center);
          el.scrollTop=offset;requestAnimationFrame(frame);
        }requestAnimationFrame(frame);
      });
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));capture();obs.disconnect();el.removeEventListener('scroll',scroll,true);
      return {pitch,maxDistance,intervals,eventLatency,domLatency,unconfirmed:requested.size,scrollHeight:el.scrollHeight,
        end:el.scrollTop,lastCenter:targets.at(-1),endCenterPresent:!!el.querySelector('[data-row-id="'+targets.at(-1)+'"]'),
        mountedRows:el.querySelectorAll('[data-row-id]').length,mountedHeaders:el.querySelectorAll('th').length};
    },target);
    const fps=1000*raw.intervals.length/raw.intervals.reduce((sum,v)=>sum+v,0);
    const bound=raw.mountedRows>0&&raw.mountedRows<100&&raw.mountedHeaders>0&&raw.mountedHeaders<43;
    assert.ok(raw.end>10000 && raw.endCenterPresent && bound,'Rendered range did not track measured scroll');
    trajectories[target]={...raw,averageFps:fps,intervalMs:timing(raw.intervals),scrollToEventMs:timing(raw.eventLatency),eventToVisibleRowMs:timing(raw.domLatency),
      frameGate:fps>=60&&raw.intervals.every(v=>v<16)&&raw.unconfirmed===0?'passed':'failed'};
  }
  return {rows:100000,columns:43,queryRows:2000,query,trajectories,
    method:'180 rAF-driven scroll requests per trajectory; local sweep moves four rows per frame, accelerated sweep spans the entire extent. Intervals include scheduler, paint and rendering. Event-to-visible-row records when the midpoint ID exists in the DOM; overlapping pre-rendered windows can produce near-zero samples. This is not isolated CPU or GPU presentation time.'};
}
