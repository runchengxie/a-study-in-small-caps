import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('support strings distinguish zero-observation days from threshold support in both locales',()=>{
 const ui=JSON.parse(readFileSync('src/data/ui.json'));
 for(const key of ['supportTitle','supportThreshold','supportMinimum','supportMedian','supportEmpty','supportBoundary','supportYes','supportNo','supportCommonDates']){
  assert.equal(typeof ui[key]?.en,'string',key);assert.equal(typeof ui[key]?.zh,'string',key);
 }
 assert.match(ui.supportEmpty.en,/zero/i);
 assert.match(ui.supportBoundary.en,/sample|identifier/i);
});
