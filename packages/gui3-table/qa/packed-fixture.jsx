import React from 'react';
import { createRoot } from 'react-dom/client';
import { DataGrid, queryRows } from '@gui3/table';
import '@gui3/tokens/tokens.css';
import '@gui3/table/styles.css';

const key = row => row.id;
function fixtureRows(count) {
  return Array.from({length: count}, (_, id) => ({
    id, name: 'Register ' + String(id).padStart(6, '0'),
    bank: id % 2 ? 'I/O' : 'Core',
    value: (id * 8191 + 7) % 65537,
    price: (id * 31) % 200,
    enabled: id % 2 === 0
  }));
}
const columns = [
  { id:'id', label:'ID', kind:'number', value:key, width:72, pin:'start' },
  { id:'name', label:'Register', value:r=>r.name, width:155, editable:true },
  { id:'bank', label:'Bank', kind:'status', value:r=>r.bank, width:86, facets:['Core','I/O'] },
  { id:'value', label:'Value', kind:'number', value:r=>r.value, width:91 },
  { id:'price', label:'Cost', kind:'currency', currency:'USD', value:r=>r.price, width:90 },
  { id:'enabled', label:'Enabled', kind:'boolean', value:r=>r.enabled, width:82 },
  ...Array.from({length:36},(_,i)=>({id:'signal'+i,label:'Signal '+i,kind:'number',value:r=>(r.value+i)%256,width:80})),
  { id:'chart', label:'Trend', kind:'chart', value:r=>r.value, width:70, pin:'end' }
];
const simple = queryRows;
const root = createRoot(document.getElementById('fixture'));
const rendered = { rows: {}, toolbar: 0 };
const log = (kind,id) => {
  if(kind==='row') rendered.rows[id]=(rendered.rows[id]??0)+1;
  if(kind==='toolbar') rendered.toolbar++;
};
const queryBase = { pageIndex:0, pageSize:2000, filters:{}, search:'', sorting:[] };
const slots = {
  chartDetail:({row,close})=><section><h2>History of {row.name}</h2><button onClick={close}>Close history</button></section>,
  bulkActions:(_selection,count)=><span>{count} selected in host</span>
};
const inputs = fixtureRows(2000);
let mountCount = 0, calls = [];
window.qa = {
  reset(){ rendered.rows={}; rendered.toolbar=0; },
  counts(){return JSON.parse(JSON.stringify(rendered));},
  calls(){return structuredClone(calls);},
  mount(mode='client', count=64, pageSize=12) {
    const rows = fixtureRows(count);
    calls=[];
    const source = mode==='client' ? {mode,rows} : {mode,load:async (query,signal)=>{
      calls.push({query,aborted:signal.aborted});
      // Deliberately let a slow superseded query resolve even after cancellation.
      await new Promise(r=>setTimeout(r,query.search==='Core'?180:8));
      return simple(rows,columns,query);
    }};
    root.render(<DataGrid key={++mountCount} label="Packed register grid" columns={columns} source={source}
      getRowId={key} initialQuery={{pageSize}} selectionMode="bulk" slots={slots}
      onRender={log} onEdit={(row,column,value)=>{row[column.id]=value;}}/>);
  },
  benchQuery(){
    const out={};
    for(const operation of ['sort','filter','combined','search']){
      const samples=[], checks=[];
      // Alternate direction/facet so input changes on each run; warm up without including it in timings.
      for(let i=-8;i<50;i++){
        const query={...queryBase,
          search:operation==='search'?(i%2===0?'Core':'I/O'):'',
          sorting:['filter','search'].includes(operation)?[]:[{id:'value',desc:i%2===0}],
          filters:['sort','search'].includes(operation)?{}:{bank:i%2===0?'Core':'I/O'}};
        const start=performance.now();
        const result=simple(inputs,columns,query);
        const elapsed=performance.now()-start;
        if(i>=0){
          samples.push(elapsed);
          checks.push(result.total===(operation==='sort'?2000:1000)
            && (!query.search || result.rows.every(r=>r.bank===query.search))
            && (!query.filters.bank || result.rows.every(r=>r.bank===query.filters.bank))
            && (!query.sorting.length || result.rows.every((r,j,a)=> j===0 || (query.sorting[0].desc? a[j-1].value>=r.value:a[j-1].value<=r.value))));
        }
      }
      out[operation]={samples,correct:checks.every(Boolean)};
    }
    return out;
  }
};
window.qa.mount();
