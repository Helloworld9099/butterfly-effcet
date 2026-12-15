import {legacyDailyWorld} from './public/engine.mjs';
import {DAILY_CATALOG} from './daily-catalog.mjs';
export const FIRST_NEW_DAY='2026-12-15';
const byDate=new Map(DAILY_CATALOG.map(w=>[w.day,w]));
if(byDate.size!==DAILY_CATALOG.length)throw Error('Duplicate daily edition date');
export function dailyWorld(day){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day+'T00:00:00Z')))return null;
 // Never reinterpret a previously released run or silently recycle a world.
 return day<FIRST_NEW_DAY?legacyDailyWorld(day):byDate.get(day)??null;
}
export const LAST_AUTHORED_DAY=DAILY_CATALOG.at(-1)?.day;

// A fixed, separately labeled replayable showcase, not another daily edition.
export const DEMO_WORLD=byDate.get(FIRST_NEW_DAY);
if(!DEMO_WORLD||DEMO_WORLD.rulesVersion!==3)throw Error('Missing strategy demo');
