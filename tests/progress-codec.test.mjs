// Run in the patched repository. Uses actual App.tsx functions and actual sidequest module.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const sq=readFileSync(new URL('../src/sidequest.ts',import.meta.url),'utf8');
const compile = s => ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const data = s => 'data:text/javascript;base64,'+Buffer.from(compile(s)).toString('base64');
const module = await import(data(`import { emptySq,normSq,mergeSq } from ${JSON.stringify(data(sq))};\n`+app.slice(app.indexOf('interface Store {'),app.indexOf('function dayStr(offset: number)'))+app.slice(app.indexOf('function dayStr(offset: number)'),app.indexOf('function bump(s: Store)'))+'\nexport { freshStore, encodeStore, decodeStore, toCode, fromCode, mergeStores };'));
const { freshStore, encodeStore, decodeStore, toCode, fromCode, mergeStores }=module;
const old={xp:42,streak:1,last:'2020-01-01',days:['2020-01-01'],seen:{'test:0:0':1},done:{'test:0':'2020-01-01'},quiz:{'test:0:1':{a:1,ok:true,picks:[1],xp:3}},tried:{'test:0:2':'2020-01-01'},saved:['test:0:0'],want:['test'],pos:{book:'test',ep:0,i:0},own:{'test:0:0':'Синтетический текст 🧪'},seedV:1,revs:['v8']};
const legacyKL1 = 'KL1:'+Buffer.from(JSON.stringify(old),'utf8').toString('base64');
test('floor is absent and fresh store has no personal progress',()=>{assert.doesNotMatch(app,/\bmakeFloor\b/);const s=freshStore();assert.equal(s.xp,0);assert.equal(s.seedV,0);for(const k of ['seen','done','quiz','tried','own','opened','skip'])assert.deepEqual(s[k],{});assert.deepEqual(s.sq.answers,{});assert.deepEqual(s.saved,[]);assert.deepEqual(s.want,[]);});
test('old KL1 imports with missing newer fields and Unicode intact',()=>{const s=fromCode(legacyKL1);assert.ok(s);for(const k of Object.keys(old))assert.deepEqual(s[k],old[k]);assert.deepEqual(s.sq.answers,{});});
test('KL1 round trip retains all fields including sidequest',()=>{const s=fromCode(legacyKL1);s.sq.answers.synthetic={at:'2020-01-01',text:'Тест 🧪',fast:false,xp:1,history:[]};const canonical=decodeStore(encodeStore(s));assert.deepEqual(fromCode(toCode(canonical)),canonical);});
test('KL1 format compatible with older decoder and whitespace',()=>{const code=toCode(fromCode(legacyKL1));assert.deepEqual(JSON.parse(Buffer.from(code.slice(4),'base64').toString('utf8')).own,old.own);assert.equal(fromCode('  '+code.slice(0,20)+'\n'+code.slice(20)).xp,42);});
test('corrupt or wrong schema is rejected without throwing',()=>{for(const raw of ['null','[]','{}','{"xp":"bad"}','{"quiz":[]}','{"quiz":{"a":null}}','{"saved":[1]}'])assert.equal(decodeStore(raw),null);assert.equal(fromCode('KL2:abc'),null);assert.equal(fromCode('KL1:???'),null);});
test('legacy merge keeps identifiers and max XP; no extra progress injected',()=>{const s=fromCode(legacyKL1);const t=freshStore();t.xp=2;t.seen={'test:0:9':1};const m=mergeStores(s,t);assert.equal(m.xp,42);assert.equal(m.seedV,1);assert.deepEqual(m.own,old.own);assert.deepEqual(Object.keys(m.seen).sort(),['test:0:0','test:0:9']);});
