import {test} from 'node:test';import assert from 'node:assert/strict';import {worlds,play,validate,legacyDailyWorld} from '../public/engine.mjs';
for(const w of worlds)test(w.title,()=>{const r=validate(w);assert.equal(r.paths,3**w.steps.length);assert.ok(r.endings.length>1);assert.throws(()=>play(w,[3]));assert.deepEqual(play(w,[1,0]),play(w,[1,0]));console.log(r);});
test('daily selection is deterministic',()=>{assert.equal(legacyDailyWorld('2026-12-14').id,legacyDailyWorld('2026-12-14').id);assert.notEqual(legacyDailyWorld('2026-12-14').id,legacyDailyWorld('2026-12-15').id);});
