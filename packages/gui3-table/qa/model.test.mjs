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

const query = {search:'', filters:{}, sorting:[], pageIndex:0, pageSize:50};

test('missing values stay last in both directions and secondary sort resolves missing ties', () => {
  const rows = [{x:null,n:4},{x:12,n:3},{x:undefined,n:2},{x:-1,n:1}];
  const columns = ['x','n'].map(id => ({id, label:id, value:row => row[id]}));
  for (const [desc, expected] of [[false,[1,3,2,4]], [true,[3,1,2,4]]]) {
    const result = queryRows(rows, columns, {...query, sorting:[{id:'x',desc},{id:'n',desc:false}]});
    assert.deepEqual(result.rows.map(row => row.n), expected);
  }
});

test('search and exact facet counts handle false, zero, blanks and unlisted values', () => {
  const rows = [{v:false,id:0},{v:0,id:1},{v:null,id:2},{v:'RX',id:3}];
  const columns = [{id:'v',label:'Value',value:row=>row.v,facets:['0','false','Other']}];
  const result = queryRows(rows, columns, {...query, filters:{v:'false',unknown:'ignored'}});
  assert.deepEqual(result.rows, [rows[0]]);
  assert.deepEqual(result.facets.v, [
    {value:'0',count:1},{value:'false',count:1},{value:'Other',count:0},{value:'',count:1},{value:'RX',count:1},
  ]);
  assert.deepEqual(queryRows(rows,columns,{...query,search:'  FaLsE  '}).rows,[rows[0]]);
});

test('paging without columns preserves row identities and input order', () => {
  const rows = [{id:'0'},{id:0},{id:'001'}];
  const result = queryRows(rows, [], {...query, filters:{old:'a'},sorting:[{id:'old',desc:true}],pageIndex:1,pageSize:1});
  assert.equal(result.total, 3);
  assert.equal(result.rows[0],rows[1]);
  assert.deepEqual(queryRows(rows,[],{...query,search:'001'}).rows,[]);
});
