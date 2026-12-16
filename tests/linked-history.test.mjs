import test from 'node:test';
import assert from 'node:assert/strict';
import {linkedHistory} from '../src/lib/linked-history.ts';
test('equal highs reset duration, recovery includes equality, open episodes stay open',()=>{
 const {points,trough}=linkedHistory([2,2,1,1.8,2,3,2].map((nav,i)=>({nav,date:'2024-01-0'+(i+1)})));
 assert.equal(trough,2);
 assert.deepEqual(points.map(p=>p.high),[0,1,1,1,4,5,5]);
 assert.deepEqual(points.map(p=>p.recovery),[0,1,4,4,4,5,-1]);
 assert.equal(points[2].loss,-.5);
 assert.equal(points[5].multiple,1.5);
});
