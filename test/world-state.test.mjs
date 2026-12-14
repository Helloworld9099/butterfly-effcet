import {test} from 'node:test';import assert from 'node:assert/strict';
import {worlds,legacyDailyWorld,play} from '../public/engine.mjs';import {EFFECTS,PLACES,visualState} from '../public/world-state.mjs';
for(const w of worlds)test(w.title+' maps every decision to a persistent visual event',()=>{
 const seen=new Set();let count=0;
 function visit(h){const s=play(w,h),v=visualState(w.theme,h,s.stats,s.complete);assert.deepEqual(v,visualState(w.theme,h,s.stats,s.complete));assert.equal(v.ids.length,h.length);assert.ok(v.flood>=.12&&v.flood<=1);if(h.length)assert.ok(PLACES[w.theme].some(p=>p.id===v.focus));for(const id of v.ids)seen.add(id);if(s.complete){count++;return;}assert.equal(s.next[2].length,3);for(let i=0;i<3;i++)visit([...h,i]);}
 visit([]);assert.equal(count,3**w.steps.length);assert.equal(seen.size,EFFECTS[w.theme].flat().length);
});
test('river alternatives depend on earlier choices',()=>{const w=worlds.find(w=>w.id==='delta');const a=play(w,[0,0]),b=play(w,[1,0]),c=play(w,[2,0]);assert.notEqual(a.next[0],b.next[0]);assert.notEqual(b.next[2][0][0],c.next[2][0][0]);assert.notDeepEqual(play(w,[0,0,2]).stats,play(w,[1,0,2]).stats);});
test('historical rules remain unchanged',()=>{const w=legacyDailyWorld('2026-12-14');assert.equal(w.rulesVersion,1);assert.deepEqual(play(w,[1,0]).next,w.steps[2]);assert.equal(legacyDailyWorld('2026-12-15').rulesVersion,2);});
