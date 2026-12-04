'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/black-sun-threads.js');
function setLinks(s, links) { const n=M.clone(s); n.links=links; return n; }

test('same seed and inputs reproduce the exact integer forecast, without mutation',()=>{
 const a=M.create(M.config('same')), original=M.clone(a), b=M.create(M.config('same'));
 assert.deepEqual(a,b);assert.deepEqual(M.pulse(a,{0:2}),M.pulse(b,{0:2}));assert.deepEqual(a,original);
});
test('the five-bead example is solved by 5 ≥ 5 and 3 ≥ 3',()=>{
 let s=M.create(M.config('sums',3));s=setLinks(s,[[0,1],[0,2],[3,4]]);
 assert.deepEqual(M.preview(s).map(g=>[g.strength,g.demand,g.safe]),[[5,5,true],[3,3,true]]);
 s=M.pulse(s);assert.ok(s.nodes.every(n=>n.falls===0));assert.equal(s.edge,4);
});
test('a deficient component falls as a whole, including its strong member',()=>{
 const s=M.create(M.config('fall',4));assert.equal(M.preview(s)[0].safe,false);
 const p=M.pulse(s);assert.ok(p.nodes[0].merged&&p.nodes[1].merged);assert.equal(p.nodes[2].merged,false);
});
test('one cut saves the strong bead from the deficient component',()=>{
 const s=M.create(M.config('cut',4)), c=M.toggle(s,0,1);
 assert.equal(c.event,'cut');assert.equal(M.taught(M.pulse(c.state)),true);assert.equal(c.state.edge,s.edge);
});
test('threads cost real edge on every hit, not just at creation',()=>{
 let s=setLinks(M.create(M.config('cost',3)),[[0,1],[0,2],[3,4]]);
 s=M.pulse(s);assert.equal(s.edge,4);s=M.pulse(s);assert.equal(s.edge,1);
 assert.throws(()=>M.pulse(s),/edge/);
});
test('no unlimited star or redundant cycles can bypass the link budget',()=>{
 let s=M.create(M.config('cap'));for(const [a,b]of[[0,1],[1,2],[2,3]])s=M.toggle(s,a,b).state;
 assert.equal(M.toggle(s,3,4).event,'cost');
 s.links=[[0,1],[1,2]];assert.equal(M.toggle(s,0,2).event,'cycle');
 s.edge=1;s.links=[[0,1]];assert.equal(M.toggle(s,2,3).event,'cost');
});
test('one-tap timing has a bounded window and a forgiving first lesson',()=>{
 assert.equal(M.tapGrade(.1),2);assert.equal(M.tapGrade(.25),1);assert.equal(M.tapGrade(.5),0);
 assert.equal(M.tapGrade(.5,true),1);assert.equal(M.tapGrade(.2,true),2);assert.equal(M.tapGrade(.6,true),0);
 assert.equal(M.tapGrade(Infinity),0);assert.equal(M.tapGrade(NaN),0);
});
test('bonuses affect only this hit; two supported beads refund at most one edge',()=>{
 let s=M.create(M.config('timing',1));s=M.pulse(s,{1:1});assert.equal(s.nodes[1].merged,false);assert.equal(s.nodes[1].strength,1);
 s=M.pulse(s,{});assert.equal(s.nodes[1].merged,true);
 const a=M.create(M.config('bonus'));assert.equal(M.pulse(a,{0:2,1:2}).edge,a.edge+1);
 assert.deepEqual(M.bonuses(a,{0:99,1:-1,2:1.5}),{});assert.equal(Object.keys(M.bonuses(a,{0:2,1:2,2:2})).length,2);
});
test('pressure changes are known before the pulse and are independent of frame time',()=>{
 const s=M.create(M.config('future'));const before=M.loads(s,1);s.beat++;assert.deepEqual(M.loads(s),before);
 assert.ok(M.intervals(s.cfg).some((v,i,a)=>i&&v<a[i-1]/2));
});
test('no fixed single thread and fixed support target solve sampled eight-bead circles',()=>{
 for(let seed=0;seed<24;seed++)for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)for(let h=0;h<8;h++){
  let s=M.toggle(M.create(M.config('balance:'+seed)),a,b).state;
  for(let i=0;i<s.cfg.beats;i++)s=M.pulse(s,s.nodes[h].merged?{}:{[h]:2});
  assert.equal(M.won(s),false,'static win: '+[seed,a,b,h]);
 }
});
test('every sampled circle has an adaptive two-link, single-support solution for its target',()=>{
 for(let seed=0;seed<120;seed++){
  let s=M.create(M.config('balance:'+seed));
  const low=s.nodes.filter(n=>n.strength===1).map(n=>n.id), exclude=new Set(low.slice(-2));
  for(let i=0;i<s.cfg.beats;i++){
   const pull=M.loads(s), donors=s.nodes.filter(n=>!exclude.has(n.id)&&pull[n.id]<n.strength), deficits=s.nodes.filter(n=>!exclude.has(n.id)&&pull[n.id]>n.strength);
   s.links=[];
   const boosted=deficits.length>2?deficits.pop():s.nodes.find(n=>!exclude.has(n.id));
   deficits.forEach((n,j)=>{s=M.toggle(s,n.id,donors[j].id).state;});
   s=M.pulse(s,{[boosted.id]:1});
  }
  assert.ok(M.won(s),'no witnessed solution for seed '+seed);
 }
});
test('a lucky lone survivor does not satisfy the visible circle target',()=>{
 const s=M.create(M.config('target'));s.nodes.forEach((n,i)=>n.merged=i!==0);
 assert.equal(M.outcome(s),'one');assert.equal(M.won(s),false);assert.equal(M.goal(s.cfg),6);
});
test('lessons require their actual gesture and retain the exact arithmetic example',()=>{
 let s=M.create(M.config('learn',2));s=M.pulse(M.pulse(s,{1:2}),{1:2});assert.equal(M.taught(s),false);
 let linked=M.toggle(M.create(M.config('learn',2)),0,1).state;linked=M.pulse(M.pulse(linked));assert.equal(M.taught(linked),true);
 assert.equal(M.taught(M.pulse(M.create(M.config('learn',4)))),false);
});
test('versioned codes preserve rules, reject old ambiguous codes and malformed lessons',()=>{
 const c=M.config('shared ☀');assert.deepEqual(M.decode(M.encode(c)),c);
 assert.throws(()=>M.validate({...c,version:2}));assert.throws(()=>M.validate({...c,version:3}));assert.throws(()=>M.validate({...c,version:4}));assert.throws(()=>M.validate({...c,version:5}));assert.throws(()=>M.validate({...M.config('x',3),count:2}));assert.throws(()=>M.decode('x'.repeat(3001)));assert.throws(()=>M.decode('broken'));
});

test('later nine- and ten-bead circles retain a witnessed single-support solution',()=>{
 for(const count of [9,10])for(let seed=0;seed<24;seed++){
  let s=M.create(M.config('larger:'+seed,0,count));
  const low=s.nodes.filter(n=>n.strength===1).map(n=>n.id), exclude=new Set(low.slice(-2));
  for(let beat=0;beat<s.cfg.beats;beat++){
   const pull=M.loads(s), donors=s.nodes.filter(n=>!exclude.has(n.id)&&pull[n.id]<n.strength), deficits=s.nodes.filter(n=>!exclude.has(n.id)&&pull[n.id]>n.strength);
   s.links=[];const supported=deficits.length>2?deficits.pop():s.nodes.find(n=>!exclude.has(n.id));
   deficits.forEach((n,j)=>{s=M.toggle(s,n.id,donors[j].id).state;});s=M.pulse(s,{[supported.id]:1});
  }
  assert.ok(M.won(s),[count,seed].join(':'));
 }
});

test('a math lesson cannot pass just because its first failed group has not merged yet',()=>{
 const bad=M.pulse(M.create(M.config('math',3)));
 assert.equal(M.won(bad),true);assert.equal(M.taught(bad),false);
});
test('teaching hints solve the math examples without rhythm and do not mutate the board',()=>{
 for(const lesson of [2,3,4]){
  const s=M.create(M.config('teach:'+lesson,lesson)),before=M.clone(s),plan=M.teachingPlan(s);
  assert.ok(plan);assert.equal(plan.support,null);assert.deepEqual(s,before);
  const solved=M.clone(s);solved.links=plan.links;solved.linked=plan.links.length>0;solved.cut=lesson===4;
  assert.equal(M.taught(M.pulse(solved,{})),true);
 }
});
test('the fifth lesson is solvable one hit at a time with one supported Jiva',()=>{
 let s=M.create(M.config('lesson:5',5));
 for(let i=0;i<s.cfg.beats;i++){
  const plan=M.teachingPlan(s);assert.ok(plan);
  s.links=plan.links;s=M.pulse(s,plan.support===null?{}:{[plan.support]:1});
  assert.ok(s.nodes.every(n=>!n.merged));
 }
 assert.equal(M.taught(s),true);assert.equal(M.teachingPlan(M.create(M.config('normal'))),null);
});

test('decision deadlines are explicit and leave the first four lessons untimed',()=>{
 assert.equal(M.decisionSeconds(M.config('daily')),24);
 assert.equal(M.decisionSeconds(M.config('lesson',5)),40);
 for(let lesson=1;lesson<=4;lesson++)assert.equal(M.decisionSeconds(M.config('lesson',lesson)),0);
});
test('visible capacities include reserve, living participants and the support limit',()=>{
 const s=M.create(M.config('limits'));assert.equal(M.linkLimit(s),3);assert.equal(M.supportLimit(s),2);
 s.edge=1;assert.equal(M.linkLimit(s),1);
 s.nodes.slice(1).forEach(n=>n.merged=true);assert.equal(M.linkLimit(s),0);assert.equal(M.supportLimit(s),1);
});
test('a deadline applies the same affordable plan without a reaction bonus',()=>{
 const s=M.create(M.config('clock'));assert.deepEqual(M.expire(s,{0:1}).nodes,M.pulse(s,{0:1}).nodes);
 assert.equal(M.expire(s,{0:1}).record.at(-1).broken,0);
});
test('an unaffordable network breaks as a whole at the deadline, without borrowing edge',()=>{
 let s=M.create(M.config('funds'));s.links=[[0,1],[2,3]];s.edge=1;
 const original=M.clone(s),after=M.expire(s,{}),unlinked=M.clone(s);unlinked.links=[];
 assert.deepEqual(after.nodes,M.pulse(unlinked,{}).nodes);assert.equal(after.record.at(-1).broken,2);
 assert.equal(after.edge,1);assert.deepEqual(s,original);
});

test('the first lesson is a real choice: only the weaker Jiva needs the single support',()=>{
 const s=M.create(M.config('lesson:1',1));assert.equal(s.nodes.length,2);assert.equal(M.supportLimit(s),1);assert.equal(M.linkLimit(s),0);
 assert.equal(M.taught(M.pulse(s,{})),false);assert.equal(M.taught(M.pulse(s,{0:1})),false);
 assert.equal(M.taught(M.pulse(s,{1:1})),true);assert.equal(M.toggle(s,0,1).event,'cost');
 const hint=M.teachingPlan(s);assert.deepEqual(hint.links,[]);assert.equal(hint.support,1);
});

function returnFixture() {
 let s=M.create(M.config('return:297'));
 s=M.pulse(M.pulse(s));
 assert.equal(M.survivors(s),5);
 return M.requestReturn(s,0);
}
function donate(s) {
 const pull=M.loads(s),donors=s.nodes.filter(n=>!n.merged&&n.strength>pull[n.id]);
 assert.equal(donors.length,2);
 const plan=M.clone(s);plan.links=[[donors[0].id,donors[1].id]];
 return M.pulse(plan,Object.fromEntries(donors.map(n=>[n.id,1])));
}
test('a real failed opening can regain the target with two costly consecutive donations',()=>{
 const original=returnFixture(),saved=M.clone(original);
 let s=donate(original);
 assert.equal(s.returning.progress,1);assert.equal(s.nodes[0].merged,true);
 s=donate(s);
 assert.equal(M.survivors(s),6);assert.equal(M.won(s),true);
 assert.equal(s.nodes[0].merged,false);assert.equal(s.nodes[0].falls,1);
 assert.equal(s.record.at(-1).rescued,0);assert.equal(s.returned,1);
 assert.equal(s.returning,null);assert.deepEqual(original,saved);
 assert.ok(M.rescueCost(s,3)>M.rescueCost(original,3));
 s.nodes[0].strength=0;s=M.pulse(s);
 assert.equal(s.nodes[0].merged,true,'returned Jiva is not immune to another fall');
});
test('failed donation resets progress; support alone or a disconnected surplus cannot revive',()=>{
 let s=donate(returnFixture());
 s=M.pulse(s);assert.equal(s.returning.progress,0);assert.equal(s.nodes[0].merged,true);
 const base=returnFixture(),pull=M.loads(base),donors=base.nodes.filter(n=>!n.merged&&n.strength>pull[n.id]);
 const boost=Object.fromEntries(donors.map(n=>[n.id,1]));
 assert.equal(M.pulse(base,boost).returning.progress,0);
 const plan=M.clone(base);plan.links=[[donors[0].id,donors[1].id]];
 assert.equal(M.pulse(plan,{[donors[0].id]:1}).returning.progress,0);
 assert.equal(M.requestReturn(base,null).returning,null);
 assert.equal(M.requestReturn(donate(base),0).returning.progress,1,'reselecting preserves the current attempt');
});
test('returns need a lost target, external donors, time and normal play',()=>{
 const base=returnFixture();
 for(const id of [-1,99,1])assert.deepEqual(M.requestReturn({...base,returning:null},id).returning,null);
 const late=M.clone(base);late.beat=late.cfg.beats-1;late.returning=null;
 assert.equal(M.requestReturn(late,0).returning,null);
 const alone=M.clone(base);alone.returning=null;alone.nodes.slice(2).forEach(n=>n.merged=true);
 assert.equal(M.requestReturn(alone,0).returning,null);
 const lesson=M.create(M.config('lesson:4',4));lesson.nodes[0].merged=true;
 assert.equal(M.requestReturn(lesson,0).returning,undefined);
});

test('only a provably exhausted return window ends a lost circle early',()=>{
 const s=returnFixture();assert.equal(M.canStillReachGoal(s),true);
 const late=M.clone(s);late.beat=5;assert.equal(M.canStillReachGoal(late),false);
 late.returning.progress=1;assert.equal(M.canStillReachGoal(late),true);
 late.nodes[1].merged=true;assert.equal(M.canStillReachGoal(late),false);
 const alone=M.clone(s);alone.nodes.forEach(n=>n.merged=n.id!==1);
 assert.equal(M.canStillReachGoal(alone),false);
});
