import test from 'node:test';import assert from 'node:assert/strict';
import {barGeometry,observedIndex} from '../src/lib/chart-growth.ts';
test('signed bar geometry and label progress share the zero baseline',()=>{
 assert.deepEqual(barGeometry(200,190,390,-8,.5),{x:295,width:95,value:-4});
 assert.deepEqual(barGeometry(390,150,390,6,1),{x:390,width:150,value:6});
 assert.deepEqual(barGeometry(390,0,390,0,0),{x:390,width:0,value:0});
});
test('line labels select existing observations and never interpolate a new historical value',()=>{
 assert.equal(observedIndex(3,.49),0);assert.equal(observedIndex(3,.5),1);assert.equal(observedIndex(3,1),2);
 assert.throws(()=>observedIndex(0,.5));
});
