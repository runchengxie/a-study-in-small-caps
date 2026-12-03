/** Reproduce the reviewed calendar endpoint table from the already-public NAV. No account simulation. */
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
const read=name=>JSON.parse(fs.readFileSync('public/evidence/'+name));
const hash=name=>crypto.createHash('sha256').update(fs.readFileSync('public/evidence/'+name)).digest('hex');
export function thirdAnniversary(iso){const [year,month,day]=iso.split('-').map(Number);const end=new Date(Date.UTC(year+3,month,0)).getUTCDate();return `${year+3}-${String(month).padStart(2,'0')}-${String(Math.min(day,end)).padStart(2,'0')}`;}
export function verifyThreeYearHolding(){
 const nav=read('microcap_nav.json'),protocol=read('three-year-holding-protocol.json'),data=read('three-year-holding-entries.json'),summary=read('three-year-holding-summary.json');
 assert.equal(hash('microcap_nav.json'),protocol.sourceSha256);assert.equal(data.sourceSha256,protocol.sourceSha256);assert.equal(summary.sourceSha256,protocol.sourceSha256);assert.equal(data.protocolSha256,hash('three-year-holding-protocol.json'));assert.equal(summary.protocolSha256,data.protocolSha256);assert.equal(nav.length,2838);assert.equal(data.entries.length,nav.length);
 let last='',complete=0,censored=0,losses=0,worst=null;const offsets={};
 for(let i=0;i<nav.length;i++){
  const point=nav[i];assert(point.date>last&&Number.isFinite(point.nav)&&point.nav>0);last=point.date;const row=data.entries[i],target=thirdAnniversary(point.date);assert.equal(row.entry_date,point.date);assert.equal(row.anniversary_date,target);
  // A separate forward scan makes the endpoint rule easy to audit.
  const j=nav.findIndex(p=>p.date>=target);
  if(j<0){censored++;assert.equal(row.status,'tail_censored');for(const key of ['endpoint_date','offset_calendar_days','terminal_return','loss'])assert.equal(row[key],null);assert.equal(row.observed_until,nav.at(-1).date);}
  else {complete++;const end=nav[j],value=end.nav/point.nav-1,offset=(Date.parse(end.date)-Date.parse(target))/86400000;assert.equal(row.status,'complete');assert.equal(row.endpoint_date,end.date);assert.equal(row.observed_until,end.date);assert.equal(row.offset_calendar_days,offset);assert.equal(row.terminal_return,value);assert.equal(row.loss,value<0);assert(offset>=0);offsets[offset]=(offsets[offset]??0)+1;if(value<0)losses++;if(worst===null||value<worst.terminal_return)worst=row;}
 }
 assert.equal(complete,summary.completeEntries);assert.equal(censored,summary.censoredEntries);assert.equal(complete+censored,summary.totalEntries);assert.equal(summary.otherMissingEntries,0);assert.equal(losses,summary.lossCount);assert.equal(summary.lossDenominator,complete);assert.equal(summary.lossFraction,losses/complete);assert.deepEqual(offsets,summary.offsets.distribution);assert.deepEqual(worst,summary.worst);return {entries:nav.length,complete,censored,losses};
}
if(process.argv[1]?.endsWith('/verify-three-year-holding.mjs')||process.argv[1]==='scripts/verify-three-year-holding.mjs')console.log(JSON.stringify(verifyThreeYearHolding()));
