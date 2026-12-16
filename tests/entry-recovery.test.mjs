import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {selectEntry,entryPath,pathGeometry,entryPage} from '../src/lib/entry-recovery.ts';
const read=name=>JSON.parse(fs.readFileSync('public/evidence/'+name));const data=read('entry-recovery-entries.json'),summary=read('entry-recovery-summary.json'),nav=read('microcap_nav.json');
test('reviewed entry assets retain exact bytes, NAV identity and distinct provider provenance',()=>{
 for(const [file,sha] of [['entry-recovery-summary.json','ab6f0c11b620957e3ae64a2b2f0edff1229ae0922ae7cb1e57719b61dcf774cf'],['entry-recovery-entries.json','bc13acabdfbd15856b0aebb53d3198eb67de3b3a9c73ad954433e2b020be7417']])assert.equal(crypto.createHash('sha256').update(fs.readFileSync('public/evidence/'+file)).digest('hex'),sha);
 const navHash=crypto.createHash('sha256').update(fs.readFileSync('public/evidence/microcap_nav.json')).digest('hex');assert.equal(summary.sourceSha256,navHash);assert.equal(data.sourceSha256,navHash);
 assert.equal(data.entries.length,2838);assert.deepEqual(summary.counts,{completed:2822,censored:16,total:2838});
 const research=JSON.parse(fs.readFileSync('src/data/research.json'));const source=research.sources.find(s=>s.id==='SRC-RECOVERY-PROVIDER-20261130');assert.match(source.url,/208f3a4.*recovery.py$/);assert.match(source.scope.en,/not original portfolio runtime/);assert.equal(research.investigations.find(c=>c.id==='INV-005').stage,'diagnostic');
});
test('deepest loss, longest completed wait and censored lower bound remain separate cases',()=>{
 const worst=selectEntry(data.entries,'2015-06-11');assert.equal(worst.worst_return_before_breakeven,-.5127186139467239);assert.equal(worst.breakeven_date,'2015-11-19');assert.equal(worst.calendar_days,161);assert.equal(worst.trading_sessions,107);
 const long=selectEntry(data.entries,'2017-11-10');assert.equal(long.calendar_days,480);assert.equal(long.trading_sessions,318);assert.equal(long.breakeven_date,'2019-03-05');
 const censored=selectEntry(data.entries,'2026-02-24');assert.equal(censored.breakeven_date,null);assert.equal(censored.calendar_days,192);assert.equal(censored.censored,true);
 for(const row of [worst,long,censored]){
  const path=entryPath(nav,row);assert.equal(path[0].value,0);assert.equal(path.at(-1).date,row.observed_until);assert.equal(path.length,row.trading_sessions+1);
 }
});
test('absent dates are rejected and the last one-point path is still censored',()=>{
 for(const date of ['2015-06-13','2014-12-31','2026-09-05','not-a-date'])assert.throws(()=>selectEntry(data.entries,date),/absent/);
 const last=data.entries.at(-1);assert.equal(last.entry_date,'2026-09-04');assert.equal(last.censored,true);assert.equal(last.breakeven_date,null);assert.equal(last.calendar_days,0);
 const points=entryPath(nav,last);assert.equal(points.length,1);const geometry=pathGeometry(points);assert.ok(geometry.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));assert.ok(!geometry.path.includes('NaN'));
});
test('entry table clamps or resets pages without losing the censored records',()=>{
 assert.equal(entryPage(data.entries,'all',0).rows.length,50);
 const censored=entryPage(data.entries,'censored',56);assert.equal(censored.page,0);assert.equal(censored.total,16);assert.equal(censored.rows.length,16);assert(censored.rows.every(r=>r.censored));
 const completed=entryPage(data.entries,'completed',999);assert.equal(completed.page,completed.pages-1);assert(completed.rows.every(r=>!r.censored));assert.throws(()=>entryPage(data.entries,'unknown',0));
});

test('each recovery record agrees with the first subsequent NAV at or above entry', () => {
  assert.equal(data.entries.length, nav.length);
  for (const [i, start] of nav.entries()) {
    const row = data.entries[i];
    let j = i + 1;
    let low = start.nav;
    while (j < nav.length && nav[j].nav < start.nav) {
      low = Math.min(low, nav[j++].nav);
    }
    const end = Math.min(j, nav.length - 1);
    assert.equal(row.entry_date, start.date);
    assert.equal(row.censored, j === nav.length, start.date);
    assert.equal(row.breakeven_date, nav[j]?.date ?? null, start.date);
    assert.equal(row.observed_until, nav[end].date, start.date);
    assert.equal(row.trading_sessions, end - i, start.date);
    assert.equal(row.calendar_days, (Date.parse(nav[end].date) - Date.parse(start.date)) / 86400000, start.date);
    assert.ok(Math.abs(row.worst_return_before_breakeven - (low / start.nav - 1)) < 1e-9, start.date);
  }
});
