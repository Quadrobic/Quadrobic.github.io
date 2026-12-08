'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const P=require('../js/black-sun-profile.js');
const base=()=>P.create('0123456789abcdef');
const result=(id='1111111111111111',extra={})=>({id,lesson:0,beats:6,count:8,success:false,all:false,daily:false,...extra});
function environment(native=false){
 const map=new Map();let cookie='',assignment='';
 const document={get cookie(){return cookie;},set cookie(value){assignment=value;cookie=value.split(';')[0];}};
 return {location:{protocol:'https:',hostname:native?'appassets.androidplatform.net':'example.test',pathname:native?'/site/game.html':'/game.html'},document,
 localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)},navigator:{},map,get assignment(){return assignment;}};
}
test('64 ranks have unique names, strictly increasing slow thresholds and no soteriological titles',()=>{
 const ru=[],en=[];for(let i=0;i<64;i++){
  if(i)assert.ok(P.threshold(i)>P.threshold(i-1));
  ru.push(P.rank(P.threshold(i),'ru').title);en.push(P.rank(P.threshold(i),'en').title);
 }
 assert.equal(new Set(ru).size,64);assert.equal(new Set(en).size,64);assert.equal(P.threshold(1),100);assert.equal(P.threshold(63),208110);
 assert.equal(ru.some(n=>/сиддх|император/i.test(n)),false);assert.equal(P.rank(99).number,1);assert.equal(P.rank(100).number,2);assert.equal(P.rank(1000000).number,64);
});
test('only victories earn ordinary experience, with a bonus for keeping everyone',()=>{
 assert.equal(P.reward(base(),result()).xp,0);assert.equal(P.reward(base(),result(undefined,{success:true})).xp,7);
 assert.equal(P.reward(base(),result(undefined,{success:true,all:true})).xp,8);
 assert.equal(P.reward(base(),result(undefined,{beats:1,success:true,all:true})).xp,1);
});
test('daily losses permit retries and affect skill; only victory pays exactly 50 once',()=>{
 let p=base();p.skill.level=4;p.skill.mastered=4;
 const fail=P.reward(p,result(undefined,{daily:true,day:'2026-12-03'}));
 assert.equal(fail.xp,0);assert.equal(P.dailyAvailable(fail.profile,'2026-12-03'),true);assert.equal(fail.profile.skill.losses,1);
 const fail2=P.reward(fail.profile,result('2222222222222222',{daily:true,day:'2026-12-03'}));
 assert.equal(fail2.profile.skill.level,3);assert.equal(fail2.profile.skill.mastered,4);
 const win=P.reward(fail2.profile,result('3333333333333333',{daily:true,day:'2026-12-03',success:true,all:true}));
 assert.equal(win.xp,50);assert.equal(win.profile.streak,1);assert.equal(P.dailyAvailable(win.profile,'2026-12-03'),false);
 const twice=P.reward(win.profile,result('4444444444444444',{daily:true,day:'2026-12-03',success:true}));
 assert.equal(twice.xp,0);assert.equal(twice.reason,'daily-used');
 assert.deepEqual(P.reward(fail.profile,result(undefined,{daily:true,day:'2026-12-03'})).profile,fail.profile);
});
test('daily rewards require a real daily shape and date',()=>{
 for(const extra of [{day:'2026-02-31'},{day:'2026-12-03',beats:1},{day:'2026-12-03',count:4}])assert.throws(()=>P.reward(base(),result(undefined,{daily:true,...extra})));
});
test('completion receipts are idempotent and pure',()=>{
 const p=base(),copy=structuredClone(p),one=P.reward(p,result());assert.deepEqual(p,copy);
 const duplicate=P.reward(one.profile,result());assert.equal(duplicate.xp,0);assert.deepEqual(duplicate.profile,one.profile);
});
test('each lesson grants one point once after a meaningful success',()=>{
 let p=base();const failed=P.reward(p,result(undefined,{lesson:1,success:false}));assert.equal(failed.xp,0);
 const first=P.reward(failed.profile,result('2222222222222222',{lesson:1,success:true}));assert.equal(first.xp,1);
 const again=P.reward(first.profile,result('3333333333333333',{lesson:1,success:true}));assert.equal(again.xp,0);
});
test('browser profiles use a bounded first-party cookie and survive a new store instance',async()=>{
 const env=environment(),a=P.browserStore(env);const id=a.read().id;
 await a.rename('  Своя Джива  ');await a.award(result(undefined,{success:true}));const b=P.browserStore(env);
 assert.equal(b.kind,'cookie');assert.equal(b.read().id,id);assert.equal(b.read().name,'Своя Джива');assert.equal(b.read().xp,7);
 assert.ok(env.assignment.includes('SameSite=Lax'));assert.ok(env.assignment.includes('Secure'));assert.ok(env.assignment.includes('Max-Age=31536000'));assert.equal(env.map.size,0);
 assert.ok(env.document.cookie.length<3500);
});
test('Android uses only private-origin DOM storage and survives reload without cookies',async()=>{
 const env=environment(true),a=P.browserStore(env);await a.rename('Миша');await a.award(result(undefined,{success:true}));
 assert.ok(env.map.has(P.NATIVE_KEY));assert.equal(env.document.cookie,'');assert.equal(a.kind,'android');
 const b=P.browserStore(env);assert.equal(b.read().name,'Миша');assert.equal(b.read().xp,7);assert.equal(b.read().id,a.read().id);
});
test('a public lookalike path is never treated as the Android app',()=>{
 const env=environment();env.location.pathname='/site/game.html';assert.equal(P.browserStore(env).kind,'cookie');
});
test('simultaneous local daily transactions preserve name and one reward',async()=>{
 const env=environment(),a=P.browserStore(env),b=P.browserStore(env);
 await Promise.all([a.rename('Рядом'),a.award(result(undefined,{daily:true,success:true,day:'2026-12-03'})),b.award(result('2222222222222222',{daily:true,success:true,day:'2026-12-03'}))]);
 assert.equal(a.read().xp,50);assert.equal(a.read().name,'Рядом');assert.equal(a.read().rounds,1);
});
test('name sanitization and bounded receipts keep the cookie small',()=>{
 let p=base();p.name=P.cleanName(' x\u0000\u202e'+'я'.repeat(60));assert.equal(Array.from(p.name).length,24);assert.equal(p.name.includes('\u202e'),false);
 for(let i=0;i<100;i++)p=P.reward(p,result(i.toString(16).padStart(16,'0'))).profile;
 assert.equal(p.receipts.length,16);assert.ok(encodeURIComponent(JSON.stringify(p)).length<3500);
});
test('blocked persistence is reported and the session remains playable',async()=>{
 const env=environment();Object.defineProperty(env.document,'cookie',{get(){return '';},set(){throw Error('blocked');}});
 const s=P.browserStore(env);assert.equal(s.persistent(),false);await s.award(result(undefined,{success:true}));assert.equal(s.read().xp,7);
});

test('daily streak migrates old profiles, counts each date once and restarts after a skipped day',()=>{
 const old={...base(),daily:'2026-12-03'};delete old.streak;
 const migrated=P.normalize(old);assert.equal(migrated.streak,1);
 const next=P.reward(migrated,result('2222222222222222',{daily:true,success:true,day:'2026-12-04'}));
 assert.equal(next.profile.streak,2);assert.equal(next.xp,50);
 assert.equal(P.dailyStreak(next.profile,'2026-12-04'),2);assert.equal(P.dailyStreak(next.profile,'2026-12-05'),2);
 assert.equal(P.dailyStreak(next.profile,'2026-12-06'),0);assert.equal(P.dailyStreak(next.profile,'2026-12-03'),0);
 const twice=P.reward(next.profile,result('3333333333333333',{daily:true,success:true,day:'2026-12-04'}));assert.equal(twice.profile.streak,2);assert.equal(twice.xp,0);
 const gap=P.reward(twice.profile,result('4444444444444444',{daily:true,success:true,day:'2026-12-06'}));assert.equal(gap.profile.streak,1);assert.equal(gap.xp,50);
});

test('the sixth lesson keeps a separate persistent reward bit',()=>{
 let p=base();p.lessons=31;const r=P.reward(p,result('aaaaaaaaaaaaaaaa',{lesson:6,success:true}));
 assert.equal(r.xp,1);assert.equal(P.normalize(r.profile).lessons,63);
 assert.equal(P.reward(r.profile,result('bbbbbbbbbbbbbbbb',{lesson:6,success:true})).xp,0);
});

test('repeated defeats cannot farm XP and still lower current mastery level',()=>{
 let p=base();p.skill.level=4;
 for(let i=1;i<=8;i++)p=P.reward(p,result(i.toString(16).padStart(16,'0'),{rated:true,level:p.skill.level})).profile;
 assert.equal(p.xp,0);assert.equal(p.skill.level,1);assert.equal(p.skill.played,8);
});
