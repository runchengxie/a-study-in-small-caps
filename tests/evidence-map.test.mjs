import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync('src/data/evidence-map-ui.json'));
const research=JSON.parse(readFileSync('src/data/research.json'));
test('evidence maps retain bilingual cells and navigable source identities',()=>{
 const sources=new Set(research.sources.map(source=>source.id));
 for(const table of Object.values(data)){
  const ids=new Set();
  for(const text of [table.caption,...table.columns,...table.rows.flatMap(row=>row.cells)])
   for(const locale of ['en','zh'])assert(text[locale]?.trim());
  for(const row of table.rows){
   assert(!ids.has(row.id));ids.add(row.id);
   assert.equal(row.cells.length,table.columns.length);
   for(const id of row.sourceIds)assert(sources.has(id),`Unreachable source ${id}`);
  }
 }
});
