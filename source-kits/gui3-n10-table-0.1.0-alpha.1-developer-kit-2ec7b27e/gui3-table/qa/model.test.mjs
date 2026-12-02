import test from 'node:test';
import assert from 'node:assert/strict';
import {createSelectionStore,isRowSelected,selectedCount,setRowsSelected,queryRows} from '@gui3/table';

test('selection mutations preserve older snapshots and distinct numeric and string IDs',()=>{
  const store=createSelectionStore(), initial=store.get();
  setRowsSelected(store,[0,'0'],true);
  const both=store.get();
  setRowsSelected(store,[0],false);
  assert.equal(initial.ids.size,0);
  assert.equal(both.ids.size,2);
  assert.equal(isRowSelected(store.get(),0),false);
  assert.equal(isRowSelected(store.get(),'0'),true);
});
test('matching selection remains a query plus sparse exclusions, including zero',()=>{
  const store=createSelectionStore();
  store.setState(()=>({mode:'matching',query:{search:'rx',filters:{bank:'IO'}},excluded:new Set()}));
  setRowsSelected(store,[0],false);
  assert.equal(selectedCount(store.get(),100000),99999);
  assert.equal(isRowSelected(store.get(),0),false);
  assert.equal(isRowSelected(store.get(),'0'),true);
  assert.deepEqual(store.get().query,{search:'rx',filters:{bank:'IO'}});
  setRowsSelected(store,[0],true);
  assert.equal(selectedCount(store.get(),100000),100000);
});
test('single-row selection replaces prior IDs with the last selected ID',()=>{
  const store=createSelectionStore();
  setRowsSelected(store,[1,0],true,true);
  assert.deepEqual([...store.get().ids],[0]);
  setRowsSelected(store,[2],true,true);
  assert.deepEqual([...store.get().ids],[2]);
  setRowsSelected(store,[2],false,true);
  assert.equal(store.get().ids.size,0);
});
test('multiword search spans columns and sort breaks ties using the secondary column',()=>{
  const rows=[{id:0,name:'Link Control',bank:'RX',value:3},{id:1,name:'LINK Control',bank:'RX',value:2},{id:2,name:'Link Control',bank:'TX',value:1}];
  const columns=['id','name','bank','value'].map(id=>({id,label:id,value:r=>r[id]}));
  const q={search:'rx link',filters:{},sorting:[{id:'bank',desc:false},{id:'value',desc:false}],pageIndex:0,pageSize:50};
  assert.deepEqual(queryRows(rows,columns,q).rows.map(r=>r.id),[1,0]);
});
