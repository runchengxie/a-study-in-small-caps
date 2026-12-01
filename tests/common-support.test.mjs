import test from 'node:test';
import assert from 'node:assert/strict';
import {supportGrid} from '../src/lib/common-support.ts';
const fixture = () => ({common_date_count: 10, cells: ['US','A-share'].flatMap(market => Array.from({length:9},(_,i)=>({market,cap_bucket:Math.floor(i/3),adv_bucket:i%3,min_daily_count: i===4 ? (market==='US'?149:150) : 0,median_daily_count:i===4?170:2,empty_days:i===4?0:3})))});
test('threshold compares both market minima inclusively and preserves all nine cells and zero days',()=>{
 const data=fixture();
 assert.equal(supportGrid(data,1).length,9);
 assert.equal(supportGrid(data,50)[4].supported,true);
 assert.equal(supportGrid(data,150)[4].supported,false);
 data.cells.find(c=>c.market==='US'&&c.cap_bucket===1&&c.adv_bucket===1).min_daily_count=150;
 assert.equal(supportGrid(data,150)[4].supported,true);
 assert.equal(supportGrid(data,150)[0].markets.US.empty_days,3);
 data.cells.find(c=>c.market==='US'&&c.cap_bucket===1&&c.adv_bucket===1).min_daily_count=49;
 assert.equal(supportGrid(data,50)[4].supported,false);
});
test('missing, duplicate, negative and non-finite evidence is rejected rather than interpreted as zero',()=>{
 for(const mutate of [d=>d.cells.pop(),d=>d.cells.push({...d.cells[0]}),d=>d.cells[0].min_daily_count=-1,d=>d.cells[0].median_daily_count=NaN,d=>d.common_date_count=0]){
  const data=fixture();mutate(data);assert.throws(()=>supportGrid(data,50));
 }
 assert.throws(()=>supportGrid(fixture(),2));
});

test('contradictory minimum and zero-day counts cannot classify as supported',()=>{
 const data=fixture();data.cells[0].min_daily_count=1;
 assert.throws(()=>supportGrid(data,1));
 const other=fixture();other.cells[0].empty_days=0;
 assert.throws(()=>supportGrid(other,1));
});
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
test('published support projection binds the reviewed provider edition and threshold findings',()=>{
 const raw=readFileSync('public/evidence/common-support.json');
 assert.equal(createHash('sha256').update(raw).digest('hex'),'dd70de565516cff373514f5cb8d17ebbf0cdc070352716f3c685a2f4796a9290');
 const data=JSON.parse(raw);
 assert.equal(data.common_date_count,1170);
 assert.deepEqual([1,50,150].map(n=>supportGrid(data,n).filter(c=>c.supported).length),[4,3,2]);
 assert.equal(supportGrid(data,150)[5].markets.US.min_daily_count,79);
 assert.equal(supportGrid(data,150)[5].supported,false);
 assert.deepEqual(Object.keys(data).sort(),['period','common_date_count','cells','support','semantics','source_code_revision','aggregate_content_sha256'].sort());
});
