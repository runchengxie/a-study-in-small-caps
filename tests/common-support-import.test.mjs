import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
test('common-support importer accepts only the exact reviewed aggregate bytes and writes no unreviewed output',()=>{
 const dir=mkdtempSync(join(tmpdir(),'common-support-import-'));
 try{
  const source=join(dir,'source.json'),out=join(dir,'out.json');
  const raw=readFileSync('public/evidence/common-support.json');writeFileSync(source,raw);
  const run=()=>spawnSync('python',['scripts/import-common-support.py','--source',source,'--output',out],{encoding:'utf8'});
  assert.equal(run().status,0);assert.deepEqual(readFileSync(out),raw);rmSync(out);
  const modified=JSON.parse(raw);modified.cells[0].min_daily_count=999;writeFileSync(source,JSON.stringify(modified));
  assert.notEqual(run().status,0);assert.equal(existsSync(out),false);
 }finally{rmSync(dir,{recursive:true});}
});
