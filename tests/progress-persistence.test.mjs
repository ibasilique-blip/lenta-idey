import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const { hydrate, browserLocal, STORE_KEY, BACKUP_KEY, DB_NAME, DB_STORE, DB_KEY } = await import(existsSync(new URL('../src/progressPersistence.ts', import.meta.url)) ? '../src/progressPersistence.ts' : './progressPersistence.ts');
const codec = {
  empty: () => ({ xp: 0, seen: {}, own: {} }),
  decode: raw => { try { const x = JSON.parse(raw); return x && Number.isFinite(x.xp) ? x : null; } catch { return null; } },
  merge: (a,b) => ({ xp: Math.max(a.xp,b.xp), seen: {...b.seen,...a.seen}, own:{...b.own,...a.own} }),
};
const enc = JSON.stringify;
const a = {xp: 7, seen:{'test:0:0':1}, own:{'test:0:0':'SYNTHETIC A'}};
const b = {xp: 11, seen:{'test:0:1':1}, own:{'test:0:0':'SYNTHETIC B'}};
function local(raw, failBackup=false) {
  const map = new Map(raw===null?[]:[[STORE_KEY,raw]]);
  return { map, mirror: browserLocal(()=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(failBackup&&k===BACKUP_KEY)throw Error('quota');map.set(k,v);}})) };
}
function db(raw, readError=false, writeError=false) {
  const writes=[]; let current=raw, backup=null;
  return {writes, get current(){return current;},get backup(){return backup;},mirror:{async read(){if(readError)throw Error('offline');return current;},async write(expected,next,preserve=true){if(writeError||expected!==current)throw Error('conflict');if(preserve&&current!==null&&backup===null&&current!==next)backup=current;current=next;writes.push(next);}}};
}
const load=(l,d)=>hydrate(l.mirror,d.mirror,codec);
test('legacy identifiers unchanged',()=>{assert.equal(STORE_KEY,'kniga-lenta-v1');assert.equal(DB_NAME,'kniga-lenta');assert.equal(DB_STORE,'kv');assert.equal(DB_KEY,'s');});
test('clean installation is empty',async()=>{const l=local(null),d=db(null),s=await load(l,d);assert.deepEqual(s.state,codec.empty());assert.equal(l.map.size,0);assert.equal(d.writes.length,0);});
test('local-only existing data survives unchanged',async()=>{const l=local(enc(a)),d=db(null),s=await load(l,d);assert.deepEqual(s.state,a);assert.equal(s.saveLocal(enc(s.state)),true);assert.equal(await s.saveIDB(enc(s.state)),true);assert.equal(d.current,enc(a));});
test('IDB-only recovery waits before any write',async()=>{const l=local(null),d=db(enc(b));let release;d.mirror.read=()=>new Promise(r=>release=r);const p=load(l,d);await Promise.resolve();assert.equal(l.map.size,0);assert.equal(d.writes.length,0);release(enc(b));const s=await p;assert.deepEqual(s.state,b);assert.equal(s.saveLocal(enc(b)),true);});
test('divergent mirrors preserve originals before overwrite',async()=>{const l=local(enc(a)),d=db(enc(b)),s=await load(l,d);assert.equal(s.state.xp,11);assert.deepEqual(Object.keys(s.state.seen).sort(),['test:0:0','test:0:1']);const raw=enc(s.state);assert.equal(s.saveLocal(raw),true);assert.equal(await s.saveIDB(raw),true);assert.equal(l.map.get(BACKUP_KEY),enc(a));assert.equal(d.backup,enc(b));});
test('corrupt local raw is not overwritten',async()=>{const l=local('{bad'),d=db(enc(b)),s=await load(l,d);assert.deepEqual(s.state,b);assert.equal(s.saveLocal(enc(b)),false);assert.equal(l.map.get(STORE_KEY),'{bad');});
test('corrupt IndexedDB raw is not overwritten',async()=>{const l=local(enc(a)),d=db('broken'),s=await load(l,d);assert.deepEqual(s.state,a);assert.equal(await s.saveIDB(enc(a)),false);assert.equal(d.current,'broken');});
test('unreadable IDB not overwritten',async()=>{const l=local(enc(a)),d=db(enc(b),true),s=await load(l,d);assert.equal(await s.saveIDB(enc(a)),false);assert.equal(d.writes.length,0);});
test('quota failure while backing up keeps original',async()=>{const l=local(enc(a),true),d=db(enc(b)),s=await load(l,d);assert.equal(s.saveLocal(enc(s.state)),false);assert.equal(l.map.get(STORE_KEY),enc(a));});
test('concurrent local change refuses stale write',async()=>{const l=local(enc(a)),d=db(null),s=await load(l,d);l.map.set(STORE_KEY,enc(b));assert.equal(s.saveLocal(enc(a)),false);assert.equal(l.map.get(STORE_KEY),enc(b));});
test('IDB writes serialized; last state wins',async()=>{const l=local(null),d=db(null),s=await load(l,d);assert.deepEqual(await Promise.all([s.saveIDB(enc(a)),s.saveIDB(enc(b))]),[true,true]);assert.deepEqual(d.writes,[enc(a),enc(b)]);});
test('IDB write failure disables later writes',async()=>{const l=local(null),d=db(enc(a),false,true),s=await load(l,d);assert.equal(await s.saveIDB(enc(b)),false);assert.equal(await s.saveIDB(enc(a)),false);assert.equal(d.current,enc(a));});
test('reload is idempotent and backup not replaced',async()=>{const l=local(enc(a)),d=db(enc(b));const s=await load(l,d);const merged=enc(s.state);s.saveLocal(merged);await s.saveIDB(merged);const t=await load(l,d);assert.deepEqual(t.state,s.state);t.saveLocal(enc({...t.state,xp:12}));assert.equal(l.map.get(BACKUP_KEY),enc(a));});

test('new installation never creates migration backup during session',async()=>{const l=local(null),d=db(null),s=await load(l,d);s.saveLocal(enc(a));await s.saveIDB(enc(a));s.saveLocal(enc(b));await s.saveIDB(enc(b));assert.equal(l.map.get(BACKUP_KEY),undefined);assert.equal(d.backup,null);});
