import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=name=>JSON.parse(fs.readFileSync(new URL(`../src/data/${name}.json`,import.meta.url),'utf8'));
const reading=read('research-reading'),research=read('research');
test('reading metadata covers every current chapter without inventing stage or performance fields',()=>{
 assert.deepEqual(Object.keys(reading.chapters).sort(),research.investigations.map(c=>c.id).sort());
 for(const row of [...Object.values(reading.chapters).map(c=>c.scope),...Object.values(reading.labels),...reading.path.flatMap(p=>[p.title,p.question]),...Object.values(reading.contexts).flatMap(Object.values)]){
  for(const locale of ['en','zh'])assert.ok(typeof row[locale]==='string'&&row[locale].trim().length>0);
 }
 for(const chapter of Object.values(reading.chapters))assert.deepEqual(Object.keys(chapter),['scope']);
 assert.equal(new Set(reading.path.map(p=>p.id)).size,4);
 for(const step of reading.path)assert.ok(research.investigations.some(c=>c.id===step.id));
 for(const context of Object.values(reading.contexts))assert.deepEqual(Object.keys(context),['universe','clock','cost','missing']);
});
