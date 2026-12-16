import test from 'node:test';
import assert from 'node:assert/strict';
import {orbit,readSettings} from '../src/lib/opening-model.ts';

test('opening links restore valid settings, rejecting malformed and oversized values',()=>{
 const input=readSettings(new URLSearchParams('speed=0&height=99&camera=0&density=Infinity&color=237abc&ripple=-9'));
 assert.deepEqual(input,{speed:0,height:99,camera:100,density:90,color:'#237abc',ripple:95});
 assert.equal(readSettings(new URLSearchParams('color=red')).color,'#ae6137');
});
test('calendar spiral accounts for leap days and gaps without inserting observations',()=>{
 const point=date=>orbit(date,2023,2025);
 const radius=p=>Math.hypot(p.x,p.y);
 const jan=point('2024-01-01');
 assert.equal(jan.x,0);assert.ok(jan.y<0);
 const delta=radius(point('2024-03-01'))-radius(point('2024-02-28'));
 assert.ok(Math.abs(delta-2*.77/3/366)<1e-10);
 assert.ok(radius(jan)<radius(point('2025-01-01')));
});

test('orbit observations match the linked public series exactly',async()=>{
 const source=(await import('../public/evidence/microcap_nav.json',{with:{type:'json'}})).default;
 const evidence=(await import('../src/data/evidence.json',{with:{type:'json'}})).default;
 assert.deepEqual(evidence.microcap.series[0].rows,source.map(({date,nav})=>({date,nav})));
});
