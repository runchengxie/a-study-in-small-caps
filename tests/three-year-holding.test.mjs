import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {selectHoldingEntry} from '../src/lib/three-year-holding.ts';
const read=n=>JSON.parse(fs.readFileSync('public/evidence/'+n));const rows=read('three-year-holding-entries.json').entries,summary=read('three-year-holding-summary.json');
test('selected terminal outcome and censored entry remain different states',()=>{
 const worst=selectHoldingEntry(rows,'2019-04-23');assert.equal(worst.anniversary_date,'2022-04-23');assert.equal(worst.endpoint_date,'2022-04-25');assert.equal(worst.offset_calendar_days,2);assert.equal(worst.terminal_return,.22592999186606288);
 const last=selectHoldingEntry(rows,'2026-09-04');assert.equal(last.status,'tail_censored');assert.equal(last.endpoint_date,null);assert.equal(last.terminal_return,null);assert.equal(last.loss,null);assert.throws(()=>selectHoldingEntry(rows,'2015-01-10'),/absent/);
});
test('all reviewed outcomes retain the source hash, denominator and unknowns',()=>{
 const sha=crypto.createHash('sha256').update(fs.readFileSync('public/evidence/microcap_nav.json')).digest('hex');assert.equal(summary.sourceSha256,sha);assert.equal(rows.length,2838);assert.equal(summary.completeEntries,2111);assert.equal(summary.censoredEntries,727);assert.equal(summary.lossCount,0);assert.equal(summary.lossDenominator,2111);
 assert.equal(rows.filter(r=>r.status==='complete').length,2111);assert.equal(rows.filter(r=>r.status==='tail_censored').length,727);assert(rows.filter(r=>r.status==='tail_censored').every(r=>r.endpoint_date===null&&r.terminal_return===null&&r.loss===null));assert.equal(summary.offsets.maximum,10);
 for(const f of ['three-year-holding-summary.json','three-year-holding-entries.json','three-year-holding-protocol.json'])assert.doesNotMatch(fs.readFileSync('public/evidence/'+f,'utf8'),/\/home\/|\/mnt\/|account_ref|source_root/);
});
import {thirdAnniversary,verifyThreeYearHolding} from '../scripts/verify-three-year-holding.mjs';
test('public calculation verifies every endpoint, return and denominator independently',()=>{
 assert.equal(thirdAnniversary('2020-02-29'),'2023-02-28');assert.equal(thirdAnniversary('2017-01-04'),'2020-01-04');assert.deepEqual(verifyThreeYearHolding(),{entries:2838,complete:2111,censored:727,losses:0});
});
