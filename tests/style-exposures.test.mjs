import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {selectStylePair,styleBound} from '../src/lib/style-exposures.ts';
const data=JSON.parse(fs.readFileSync('public/evidence/style-exposures.json','utf8'));
test('explorer selects published paired means without mixing samples or filling missing values',()=>{
 const [raw,residual]=selectStylePair(data,'all',50,0);assert.ok(Math.abs(raw.lowvol_score_vs_all-.9083001294298539)<1e-12);assert.ok(residual.lowvol_score_vs_all < -1.33);assert.equal(raw.formation_dates,134);assert.equal(data.rows.length,56);assert.equal(data.returnsComputed,false);assert.equal(data.pitCertified,false);assert.ok(styleBound(data)>1.3);
 assert.throws(()=>selectStylePair(data,'all',20,0));
});
test('published exposure asset is registered by exact bytes and scope',()=>{
 const r=JSON.parse(fs.readFileSync('src/data/research.json','utf8')),s=r.sources.find(s=>s.id==='SRC-STYLE-EXPOSURES');assert.ok(s);assert.equal(s.sha256,crypto.createHash('sha256').update(fs.readFileSync('public/evidence/style-exposures.json')).digest('hex'));assert.equal(data.upstreamSummarySha256,'bf172ed6743606234af7f9e568756bed7bee8058ba2acc2fc76d6b18a3f23b43');
});
