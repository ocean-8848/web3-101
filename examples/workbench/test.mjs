import {test} from 'node:test';
import assert from 'node:assert/strict';
import {risk,replay,order,first,last,position} from './models.mjs';
const run=(...blocks)=>replay(blocks,order);
test('position: long / short / boundary',()=>{
  assert.deepEqual(risk(position),{equity:60,maintenance:48,review:false});
  assert.equal(risk({...position,size:-2}).equity,140);
  assert.equal(risk({...position,cash:88}).review,true);
  assert.equal(risk({...position,mark:481}).maintenance,49);
  assert.throws(()=>risk({...position,bps:1.5}));
});
test('index: reject gaps and conflicting duplicates',()=>{
  assert.throws(()=>run(last),/broken/);
  assert.throws(()=>run({...first,logs:[...first.logs,...last.logs]}),/conflicting/);
});
test('index: rebuild on replacement branch',()=>{
  assert.equal(run(first,last).paid,100);
  assert.deepEqual(run(first,{...last,hash:'z',logs:[]}),{tip:'z',events:1,paid:60,status:'partial'});
});
test('payment: partial, repeated notification, match and excess',()=>{
  assert.equal(run().status,'open');
  assert.equal(run(first).status,'partial');
  assert.deepEqual(run({...first,logs:first.logs.concat(first.logs)},last),run(first,last));
  assert.equal(run(first,last).status,'matched');
  assert.equal(run(first,{...last,logs:first.logs}).status,'excess');
});
test('payment: exclude another asset or order, retain both logs in one block',()=>{
  const [x]=first.logs;
  assert.equal(run({...first,logs:[x,{...x,index:1,asset:'other'},{...x,index:2,id:'B'}]}).paid,60);
  assert.equal(run({...first,logs:[x,{...x,index:1}]}).paid,120);
});
