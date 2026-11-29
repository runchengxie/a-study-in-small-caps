import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {validateRoadmap} from '../src/lib/roadmap.ts';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const agenda=()=>read('public/evidence/research-roadmap.json');
test('task map admits the exact source-pinned bilingual agenda and bounded target diagnostic',()=>{
 const r=read('src/data/research.json');assert.equal(validateRoadmap(agenda()),true);assert.equal(agenda().tasks.length,30);
 for(const [file,id] of [['research-roadmap.json','SRC-SMALLCAP-ROADMAP'],['target-support-roadmap.json','SRC-TARGET-SUPPORT-ROADMAP'],['input-readiness.json','SRC-INPUT-READINESS'],['target-liquidity.json','SRC-TARGET-LIQUIDITY'],['entry-accounts.json','SRC-ENTRY-ACCOUNTS']]){
  const hash=crypto.createHash('sha256').update(fs.readFileSync('public/evidence/'+file)).digest('hex');assert.equal(hash,r.sources.find(s=>s.id===id).sha256);
 }
 const p=read('public/evidence/target-support-roadmap.json');assert.equal(p.formations.supported,137);assert.equal(p.formations.unsupported,1);assert.equal(p.verified_target_groups,822);assert.equal(p.verified_transitions,816);
 for(const key of ['pit_certified','returns_computed','execution_simulated'])assert.equal(p[key],false);
 assert.equal(p.rows.length,6);for(const row of p.rows)assert.equal(row.target_change_half_l1_valid_dates,136);
});
test('task map rejects cycles, unsupported completion and missing evidence gates',()=>{
 let r=agenda();r.tasks[0].dependsOn=['SC-002'];assert.throws(()=>validateRoadmap(r),/cycle/);
 r=agenda();r.tasks[1].status='done';r.tasks[1].evidence=[];assert.throws(()=>validateRoadmap(r),/evidence/);
 r=agenda();r.tasks.find(t=>t.status==='waiting').gap=null;assert.throws(()=>validateRoadmap(r),/gate/);
 r=agenda();r.tasks[8].status='ready';assert.throws(()=>validateRoadmap(r),/prerequisite/);
});

test('input admission retains sample denominators and certification boundaries',()=>{
 const r=read('public/evidence/input-readiness.json');assert.equal(r.groups,822);assert.equal(r.intervalGroups,816);assert.equal(r.censoredGroups,6);assert.equal(r.formationWeightDenominator,137);assert.equal(r.intervalWeightDenominator,136);assert.equal(r.historicalEligibilityCertified,false);assert.equal(r.rawShareLedgerAdmitted,false);assert.equal(r.sourceRevisionSafe,false);assert.equal(r.originalCompleteEndpointGroups,69);assert.equal(r.reconstructedCompleteEndpointGroups,115);assert.equal(r.independentReview.missing_future_prices_retained,true);for(const row of r.financial)assert.equal(row.observed_vintage_weight,0);assert.equal(agenda().tasks.filter(t=>t.status==='partial').length,16);
});

test('matched target liquidity retains full grid and disclaims execution',()=>{const r=read('public/evidence/target-liquidity.json');assert.equal(r.rows.length,84);assert.equal(r.formations,134);assert.equal(r.transitionsPerSpec,133);assert.equal(r.returnsComputed,false);assert.equal(r.executionSimulated,false);for(const row of r.rows)assert.equal(row.target_half_l1_valid_dates,133);});

test('entry-day accounts retain independent supplied-fill boundaries',()=>{const r=read('public/evidence/entry-accounts.json');assert.equal(r.accounts,822);assert.equal(r.formations,137);assert.equal(r.continuousStrategyReturnsComputed,false);assert.equal(r.executable,false);assert.equal(r.fractionalShares,true);assert.ok(r.maxNavReconciliationErrorCny<1e-6);assert.equal(r.maxQuantityReconciliationErrorShares,0);assert.ok(r.maxFillFeeReconciliationErrorCny<1e-6);assert.equal(r.rows.length,6);});
