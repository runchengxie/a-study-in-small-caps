import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {selectCostEvidence,costAxisBound} from '../src/lib/execution-cost-evidence.ts';
const data=JSON.parse(fs.readFileSync('public/evidence/execution-costs.json','utf8'));
test('historical costs preserve conditional source values, completion and source identities',()=>{
 assert.equal(data.static.rows.length,8);assert.equal(data.events.rows.length,6);assert.equal(data.static.books,306483);assert.equal(data.upstream.expansion.sha256,'e68777bd001874ed56271a1b2eb3d146a25425eeba742ad2cd2c1452a459604d');
 const buy=selectCostEvidence(data,'buy');assert.equal(buy.static[1].cost.p50,9.26784059314345);assert.equal(buy.static[1].cost.count,305507);assert.equal(buy.static[2].coverage,0.6211992182274384);assert.equal(buy.events.find(r=>r.mode==='twap').costs.total_shortfall_bp.conditional_p50,-7.625128288229892);assert.equal(buy.events.find(r=>r.mode==='limit_wait').full_fill_paths,7);assert.equal(buy.events.find(r=>r.mode==='limit_wait').costs.completion_duration_ms.observed_paths,7);assert.ok(costAxisBound(data)>140);assert.throws(()=>selectCostEvidence(data,'other'));assert.equal(data.static.actualOrderCalibrated,false);assert.equal(data.events.feesIncluded,false);
});
test('public historical cost asset is registered by exact bytes',()=>{
 const source=JSON.parse(fs.readFileSync('src/data/research.json','utf8')).sources.find(s=>s.id==='SRC-EXECUTION-COSTS');assert.ok(source);assert.equal(source.sha256,crypto.createHash('sha256').update(fs.readFileSync('public/evidence/execution-costs.json')).digest('hex'));
});
test('selection retains unknown conditional costs and uses one global quantile axis',()=>{
 const copy=structuredClone(data);copy.static.rows[0].cost.p50=null;assert.equal(selectCostEvidence(copy,'buy').static[0].cost.p50,null);assert.equal(costAxisBound(copy),costAxisBound(data));assert.equal(selectCostEvidence(data,'sell').events.find(r=>r.mode==='limit_wait').costs.opportunity_cost_cny.conditional_p50,99.99999999999787);
});
