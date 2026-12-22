import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { MOCK_CONFIGS, realItemCount, pickFromPool, loadPartData } from '../src/data';
import { grade, total, rank, fields } from '../src/scoring';
import { secondsLeft, sectionEndTime, displayedSectionLeft } from '../src/timing';
import { loadState, restoreActiveSession, saveActiveSession } from '../src/storage';
import type { RunItem } from '../src/types';
const data = async (f: string) => JSON.parse(await fs.readFile('public/data/'+f,'utf8'));
const storage = new Map<string,string>();
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: (k:string) => storage.get(k) ?? null, setItem:(k:string,v:string)=>storage.set(k,v), removeItem:(k:string)=>storage.delete(k) } });
globalThis.fetch = (async (url: string) => new Response(await fs.readFile(url.replace('./data/','public/data/'),'utf8'))) as typeof fetch;
test('full and short contain all Core, reading and listening parts; durations match labels', async () => {
 for (const m of MOCK_CONFIGS) {
  assert.equal(m.sec.reduce((s,[,min])=>s+min,0), Number.parseInt(m.label));
  if(m.id==='quick')continue;
  const map=Object.assign({},...m.sec.map(([, ,p])=>p));
  let vocab=0;
  for(const t of ['g','v1','v2','v3','v4','r1','r2','r3','r4','l1','l2','l3','l4'] as const){
   assert.ok(map[t]); const {own,real}=await loadPartData(t); const items=pickFromPool(own,real,map[t],100); assert.equal(items.length,map[t]); assert.equal(items.filter(i=>i.source==='real').length,Math.min(real.length,map[t]));
   if(t.startsWith('v'))vocab+=items.reduce((n,i)=>n+grade({t,d:i,a:{}})![1],0);
  }
  assert.equal(vocab,25);
 }
});
test('scoring uses original indices, partial reorder and vocab; AI pending and Core exclusion',async()=>{
 const g=(await data('grammar.json'))[0];assert.deepEqual(grade({t:'g',d:g,a:{0:g.a},ord:[2,1,0]}),[1,1]);
 const r=(await data('reading_p2.json'))[0];assert.deepEqual(grade({t:'r2',d:r,a:{},placed:[0,2,1,3,undefined]}),[2,5]);
 const v=(await data('vocab_v1.json'))[0];assert.deepEqual(grade({t:'v1',d:v,a:Object.fromEntries(v.q.map((q:any,i:number)=>[i,q.a]))}),[5,5]);
 const h={n:'Thi thử',d:'',at:'',sc:{g:50,v:50,r:40,l:40},sum:{},pend:['w','s'] as ('w'|'s')[],items:[]};assert.deepEqual(total(h),{v:80,max:200,wait:true});assert.equal(rank(h),null);
 assert.equal(fields({t:'w4',d:{x:[]} as RunItem['d'],a:{}})[0][1],'40–50 từ');
});
test('clock uses absolute time and preserves configured 2-minute reading/writing grace',()=>{
 const now=100000;const end=sectionEndTime({k:'r',min:35},now);assert.equal(displayedSectionLeft(end,'r',now),2100);assert.equal(displayedSectionLeft(end,'r',now+60000),2040);assert.equal(secondsLeft(end,end+1000),0);
});
test('old state keeps practice ratio and defaults mock preference; restore by stable id',async()=>{
 storage.set('aptis_v2',JSON.stringify({hist:[],done:{},ratio:30}));assert.equal(loadState().ratio,30);assert.equal(loadState().mockMode,'standard');
 const g=(await data('grammar.json'))[0];storage.set('aptis_active_v1',JSON.stringify({name:'Thi thử',secs:[{k:'g',min:25,items:[{t:'g',id:g.id,a:{0:g.a},ord:[2,0,1]}]}],s:0,i:0,end:5000,t0:0,mock:true}));const run=await restoreActiveSession();assert.equal(run?.secs[0].items[0].d.id,g.id);assert.deepEqual(run?.secs[0].items[0].ord,[2,0,1]);assert.equal(run?.end,5000);
});
test('Listening Part 3 keeps original answer indices and restores speaker selection', async () => {
 const items = await data('listening_p3.json');
 for (const d of items) {
  const a = Object.fromEntries(d.q.map((q: { a: number }, i: number) => [i, q.a]));
  assert.deepEqual(grade({ t: 'l3', d, a, audioFlipped: true }), [4, 4]);
 }
 const d = items.find((q: { id: string }) => q.id === 'l3_0013');
 assert.deepEqual(d.q.map((q: { a: number }) => q.a), [0, 1, 2, 2]);
 const a = { 0: 0, 1: 1, 2: 2, 3: 2 };
 storage.set('aptis_active_v1', JSON.stringify({
  name: 'Thi thử', secs: [{ k: 'l', min: 40, items: [{ t: 'l3', id: d.id, a, audioFlipped: true, plays: 1 }] }],
  s: 0, i: 0, end: 5000, t0: 0, mock: true,
 }));
 const run = await restoreActiveSession();
 assert.ok(run);
 assert.equal(run.secs[0].items[0].audioFlipped, true);
 assert.equal(run.secs[0].items[0].plays, 1);
 assert.deepEqual(grade(run.secs[0].items[0]), [4, 4]);
 saveActiveSession(run);
 assert.equal(JSON.parse(storage.get('aptis_active_v1')!).secs[0].items[0].audioFlipped, true);
});
