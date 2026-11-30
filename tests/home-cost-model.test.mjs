import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {selectHomeCosts,homeCostBound} from '../src/lib/home-cost-model.ts';
const data=JSON.parse(fs.readFileSync('public/evidence/minute-execution.json','utf8'));
test('home story compares only reviewed same-capital cases within each independent window',()=>{
 const {window,rows}=selectHomeCosts(data,'2025');assert.equal(window.sessions,243);assert.deepEqual(rows.map(r=>r.scenario),['fees_10m','weekly_10m','buffer_10m']);assert.ok(rows.every(r=>r.capital_cny===10000000));assert.equal(rows[0].transaction_cost_cny/rows[0].capital_cny,0.010766141656752192);assert.equal(rows[2].target_notional_completion,0.9278753654031049);assert.equal(selectHomeCosts(data,'2024h2').window.sessions,125);assert.equal(homeCostBound(data),.0125);assert.throws(()=>selectHomeCosts(data,'2024'));
});
test('homepage source stays exact and independently registered',()=>{
 const bytes=fs.readFileSync('public/evidence/minute-execution.json');assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'e66ae49785ed3edb3ab191651ef6dde3f13d68a24dcef3b60fab4ecf15074f51');const source=JSON.parse(fs.readFileSync('src/data/research.json','utf8')).sources.find(s=>s.id==='SRC-MINUTE-EXECUTION');assert.ok(source);assert.equal(source.sha256,'e66ae49785ed3edb3ab191651ef6dde3f13d68a24dcef3b60fab4ecf15074f51');
});
