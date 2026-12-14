import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sqliteStore} from '../storage.mjs';
test('confirmed decisions cannot be overwritten, skipped, or replayed',async()=>{
 process.env.DB_PATH=':memory:';
 const db=await sqliteStore(),id='test',day='2026-12-14';
 assert.deepEqual(await db.load(id,day),[]);
 assert.equal(await db.commit(id,day,1,0),null);
 assert.deepEqual(await db.commit(id,day,0,2),[2]);
 assert.equal(await db.commit(id,day,0,1),null);
 assert.deepEqual(await db.commit(id,day,1,1),[2,1]);
 assert.deepEqual(await db.load(id,day),[2,1]);
 assert.deepEqual(await db.load(id,'2026-12-15'),[]);
});
