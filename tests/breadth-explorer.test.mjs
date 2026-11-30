import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {COUNTS,FACTORS,SIGNALS,selectBreadth,finiteValue,exposureValue,axisBound,chartPaths} from '../src/lib/breadth-explorer.ts';
const bytes=fs.readFileSync('public/evidence/style-exposures.json'),data=JSON.parse(bytes);
test('K explorer uses the unchanged reviewed grid and nested-selection dimensions',()=>{
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'2abc50826843d81df36e348f807c331dc5f5b0db2a0f3719c1921daf421ba1a9');
 assert.deepEqual(COUNTS,[10,30,50,100,150,300,400]);assert.equal(data.rows.length,56);
 for(const scope of ['all','smallest_20pct'])for(const signal of SIGNALS){
  const pair=selectBreadth(data,scope,signal);assert.equal(pair.length,2);
  for(const [j,rows] of pair.entries())for(const [i,row] of rows.entries()){
   assert.equal(row.k,COUNTS[i]);assert.equal(row.gamma,j?.5:0);assert.equal(row.formation_dates,134);
   for(const factor of FACTORS)for(const basis of ['all','local']){
    assert.equal(row[`${factor}_vs_${basis}_valid_dates`],134);
    assert.equal(exposureValue(row,factor,basis),row[`${factor}_vs_${basis}`]);
   }
  }
 }
 assert.throws(()=>selectBreadth(data,'not-a-cohort',SIGNALS[0]));
});
test('actual list counts and shortfall frequency are retained, not replaced by requested K',()=>{
 const raw=selectBreadth(data,'smallest_20pct',SIGNALS[0]),residual=selectBreadth(data,'smallest_20pct',SIGNALS[1]);
 assert.equal(raw[0][6].selected_count,399.67164179104475);assert.equal(raw[0][6].shortfall,0.022388059701492536);
 assert.equal(residual[0][6].selected_count,398.089552238806);assert.equal(residual[0][6].shortfall,0.03731343283582089);
 assert.equal(raw[0][6].momentum_126_21d_score_vs_all_valid_dates,107);
 assert.ok(raw[1][2].effective_holdings<raw[0][2].effective_holdings);
 assert.ok(raw[1][2].max_weight>raw[0][2].max_weight);
});
test('missing or unmatched exposure stays unknown and cannot be connected into a trend',()=>{
 const row=selectBreadth(data,'smallest_20pct',SIGNALS[0])[0][0];
 assert.equal(finiteValue({...row,effective_holdings:null},'effective_holdings'),null);
 assert.equal(exposureValue({...row,lowvol_score_vs_all_valid_dates:133},'lowvol_score','all'),null);
 assert.throws(()=>exposureValue(row,'momentum_126_21d_score','all'));
 assert.equal(chartPaths([[1,null,2]],3)[0].match(/M/g).length,2);
 assert.equal(chartPaths([[1,null,2]],3)[0].includes('L'),false);
});
test('axes remain fixed across all exposed cohorts, signals, weights and characteristics',()=>{
 const bound=axisBound(data,'exposure');for(const factor of FACTORS)assert.equal(axisBound(data,'exposure',factor),bound);
 assert.equal(axisBound(data,'max_weight'),.15);assert.equal(axisBound(data,'effective_holdings'),400);
 for(const row of data.rows){assert.ok(row.max_weight<=.15);for(const factor of FACTORS)for(const basis of ['all','local'])assert.ok(Math.abs(exposureValue(row,factor,basis))<=bound);}
});
