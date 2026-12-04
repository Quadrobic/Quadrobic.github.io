'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../js/black-sun-threads.js'),C=require('../js/black-sun-challenge.js'),P=require('../js/black-sun-profile.js');
test('starting challenge preserves the existing pressure and strength balance exactly',()=>{
 for(let i=0;i<32;i++){
  const seed='baseline:'+i,a=M.create(M.config(seed)),b=M.create(C.generate(seed,1));
  assert.deepEqual(b.nodes,a.nodes);assert.deepEqual(M.loads(b),M.loads(a));assert.equal(C.score(b.cfg),100);assert.equal(C.audit(b.cfg),true);
 }
});
test('all levels generate deterministic, payable circles close to their target difficulty',()=>{
 let maxError=0;
 for(let level=1;level<=C.LEVELS;level++)for(let seed=0;seed<24;seed++){
  const c=C.generate('audit:'+level+':'+seed,level);
  assert.equal(C.audit(c),true,'unpayable level '+level+' seed '+seed);
  assert.deepEqual(M.decode(M.encode(c)),c);
  maxError=Math.max(maxError,Math.abs(C.score(c)/C.target(level)-1));
  for(let beat=0;beat<c.beats;beat++){const s=M.create(c);s.beat=beat;assert.ok(M.loads(s).every(x=>Number.isInteger(x)&&x>=1));}
 }
 assert.ok(maxError<.025,'difficulty band drift '+maxError);
 assert.deepEqual(C.generate('repeatable',19),C.generate('repeatable',19));
});
test('equal ratings vary scenario parameters rather than repeating a single template',()=>{
 const configs=Array.from({length:40},(_,i)=>C.generate('variety:'+i,18));
 for(const key of ['range','seconds','links','supports','goal','renewal'])assert.ok(new Set(configs.map(c=>c.challenge[key])).size>1,key);
 assert.ok(new Set(configs.map(c=>c.count)).size>1);assert.ok(new Set(configs.map(c=>c.beats)).size>1);
});
test('the declared score responds monotonically to every difficulty axis',()=>{
 const a=C.generate('score',1),score=C.score(a);
 for(const change of [c=>c.count++,c=>c.beats++,c=>c.challenge.range++,c=>c.challenge.seconds--,c=>c.challenge.links--,c=>c.challenge.supports--,c=>c.challenge.goal++,c=>c.challenge.renewal--]){
  const b=M.clone(a);change(b);if(b.count!==a.count)b.challenge.goal=Math.ceil(b.count*.75);
  assert.ok(C.score(b)>score);
 }
});
test('per-circle limits and deadlines are enforced by the engine, not just the HUD',()=>{
 const c=C.generate('limits',12);c.challenge.links=1;c.challenge.supports=3;c.challenge.seconds=13;
 let s=M.create(c);s=M.toggle(s,0,1).state;assert.equal(M.toggle(s,2,3).event,'cost');
 assert.equal(M.supportLimit(s),3);assert.equal(Object.keys(M.bonuses(s,{0:1,1:1,2:1,3:1})).length,3);
 assert.equal(M.decisionSeconds(c),13);assert.equal(M.goal(c),c.challenge.goal);
 for(const patch of [{range:99},{seconds:0},{links:9},{supports:0},{goal:99},{level:33}])assert.throws(()=>M.validate({...c,challenge:{...c.challenge,...patch}}));
});
const initial=()=>P.create('0123456789abcdef');
let serial=1;
const finish=(profile,success,extra={})=>P.reward(profile,{id:(serial++).toString(16).padStart(16,'0'),lesson:0,beats:6,count:8,success,all:false,daily:false,rated:true,level:profile.skill.level,...extra}).profile;
test('rating rises after three wins, falls after two losses, and retains XP and confirmed mastery',()=>{
 let p=initial();p=finish(p,true);p=finish(p,true);assert.equal(p.skill.level,1);
 p=finish(p,true);assert.equal(p.skill.level,2);assert.equal(p.skill.mastered,1);assert.equal(p.skill.wins,0);
 p=finish(p,false);const xp=p.xp;p=finish(p,false);assert.equal(p.skill.level,1);assert.equal(p.skill.mastered,1);assert.ok(p.xp>xp);
 p=finish(p,false);p=finish(p,false);assert.equal(p.skill.level,1);
});
test('opposite outcomes break runs; replays, dailies, old windows and duplicate awards cannot move rating',()=>{
 let p=finish(initial(),true);p=finish(p,false);assert.equal(p.skill.wins,0);assert.equal(p.skill.losses,1);
 const skill=structuredClone(p.skill);
 for(const extra of [{rated:false},{level:2},{lesson:1},{daily:true,day:'2026-12-04'}]){const n=finish(p,true,extra);assert.deepEqual(n.skill,skill);}
 const record={id:'ffffffffffffffff',lesson:0,beats:6,count:8,success:true,rated:true,level:1};
 const one=P.reward(p,record),twice=P.reward(one.profile,record);assert.deepEqual(one.profile,twice.profile);
});
test('legacy profiles migrate conservatively and caps remain bounded',()=>{
 const old=initial();delete old.skill;old.xp=500;const migrated=P.normalize(old);
 assert.equal(migrated.xp,500);assert.deepEqual(migrated.skill,{level:1,mastered:0,wins:0,losses:0,played:0});
 let p=initial();p.skill={level:32,mastered:31,wins:2,losses:0,played:99};p=finish(p,true);
 assert.equal(p.skill.level,32);assert.equal(p.skill.mastered,32);assert.equal(P.CHALLENGE_LEVELS,C.LEVELS);
});

test('skill emblems are available for every tier without changing the XP ladder',()=>{
 const fs=require('node:fs'),path=require('node:path'),seen=new Set();
 assert.match(C.emblem({level:1,mastered:0}),/Uncalibrated/);
 for(let level=1;level<=C.LEVELS;level++){
  const icon=C.emblem({level,mastered:1});seen.add(icon);assert.ok(fs.existsSync(path.join(__dirname,'..',icon)));
 }
 assert.equal(seen.size,10);assert.match(C.emblem({level:32,mastered:31}),/Top1\.webp$/);
 assert.equal(P.rank(0,'ru').title,'Искра I');
});

test('baseline income funds about two thirds of a legal plan; lower renewal does not raise initial stock',()=>{
 const c=C.generate('economy-audit',1),r=C.audit(c,true);assert.ok(r.ratio>=.6&&r.ratio<=.7);
 const low=M.clone(c);low.challenge.renewal=45;
 assert.equal(M.economy(low).threads,M.economy(c).threads);assert.equal(M.economy(low).supports,M.economy(c).supports);
 assert.ok(M.economy(low).supportQuota<=M.economy(c).supportQuota);
 assert.equal(C.audit(low),false,'inadequate income must reject this configuration');
});
