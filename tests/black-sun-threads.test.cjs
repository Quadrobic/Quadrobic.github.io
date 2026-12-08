'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../js/black-sun-threads.js');
function link(s,a,b){const move=M.toggle(s,a,b);assert.equal(move.event,'linked');return move.state;}
function network(s,links){
 for(const[a,b]of [...s.links])if(!links.some(([x,y])=>a===x&&b===y))s=M.toggle(s,a,b).state;
 for(const[a,b]of links)if(!M.connected(s,a,b))s=link(s,a,b);
 return s;
}
function follow(s){const plan=M.witness(s.cfg,s.beat);return M.pulse(network(s,plan.links),{[plan.support]:1});}
function nursery(){const s=M.create(M.config('generation',3));[2,3,2,1,2].forEach((v,i)=>s.nodes[i].strength=v);return link(s,0,1);}
function rescue(){
 let s=M.create(M.config('return-new:0')),q=M.structure(s.cfg),w=M.witness(s.cfg);
 s=network(s,w.links);s=M.pulse(M.pulse(s));assert.equal(M.survivors(s),5);
 s=link(s,q.donor,M.witness(s.cfg,2).support);
 return M.requestReturn(s,w.support);
}
test('deterministic configurations and pure transitions preserve the source history',()=>{
 const a=M.create(M.config('same')),b=M.create(M.config('same')),saved=M.clone(a);
 assert.deepEqual(a,b);assert.deepEqual(follow(a),follow(b));assert.deepEqual(a,saved);
});
test('the five-Jiva sums still hold, while a deficient component falls together',()=>{
 let s=M.create(M.config('sums',3));s=network(s,[[0,1],[0,2],[3,4]]);
 assert.ok(M.preview(s).every(g=>g.safe));assert.equal(M.taught(M.pulse(s)),true);
 const bad=M.pulse(M.create(M.config('break',4)));
 assert.ok(bad.nodes[0].merged&&bad.nodes[1].merged);assert.equal(bad.nodes[2].merged,false);
});
test('lesson four burns the old link and explicitly permits one loss instead of two',()=>{
 const s=M.create(M.config('break',4)),stock=s.resources.threads;
 const cut=M.toggle(s,0,1);assert.equal(cut.event,'cutLocked');assert.equal(cut.state.resources.threads,stock);
 const next=M.pulse(cut.state);assert.equal(M.goal(s.cfg),2);assert.equal(M.survivors(next),2);assert.equal(M.taught(next),true);
});
test('new threads reserve stock; mobile mis-taps can undo drafts without loss',()=>{
 const s=M.create(M.config('draft')),stock=s.resources.threads,a=link(s,0,1);
 assert.equal(a.resources.threads,stock-1);assert.equal(M.isLocked(a,0,1),false);
 const undone=M.toggle(a,0,1);assert.equal(undone.event,'cut');assert.equal(undone.state.resources.threads,stock);
 assert.deepEqual(undone.state.links,[]);
});
test('solid links persist without upkeep, burn when cut, and cannot be farmed by rebuilding',()=>{
 const s=nursery(),a=M.pulse(s),stock=a.resources.threads;
 assert.equal(M.isLocked(a,0,1),true);assert.equal(a.resources.supports,4);
 const cut=M.toggle(a,0,1);assert.equal(cut.event,'cutLocked');assert.equal(cut.state.resources.threads,stock);
 const rebuilt=link(cut.state,0,1),next=M.pulse(rebuilt);
 assert.equal(next.record.at(-1).income.threads,0,'a new link does not inherit the burned link’s temper');
 assert.equal(M.pulse(a).record.at(-1).income.threads,1,'the unbroken link does temper');
});
test('support is charged only at the pulse, including a missed optional rhythm attempt',()=>{
 const s=M.create(M.config('support',1)),saved=M.clone(s);
 M.preview(s,{1:1});M.preview(s,{});assert.deepEqual(s,saved);
 const missed=M.pulse(s,{1:0});assert.equal(missed.record[0].usedSupports,1);assert.equal(missed.nodes[1].merged,true);
 assert.equal(missed.resources.supports,s.resources.supports-1+missed.record[0].income.supports);
 const savedJiva=M.pulse(s,{1:1});assert.equal(savedJiva.nodes[1].merged,false);assert.equal(savedJiva.nodes[1].strength,1);
 assert.equal('edge' in savedJiva,false);
});
test('support bonuses cannot produce income, and exact natural balance yields nothing',()=>{
 const s=M.create(M.config('no-inflation',3));
 for(const n of s.nodes)n.strength=M.loads(s)[n.id];
 const boosted=M.pulse(s,{0:2,1:2});assert.equal(boosted.record[0].income.supports,0);
 assert.equal(boosted.resources.supports,0);
 const balanced=network(M.create(M.config('balanced',3)),[[0,1],[0,2],[3,4]]);
 assert.equal(M.pulse(balanced).record[0].income.supports,0);
});
test('unused natural surplus produces support; a stable linked surplus tempers after two pulses',()=>{
 const a=M.pulse(nursery());assert.equal(a.record[0].income.supports,2);assert.equal(a.record[0].income.threads,0);
 const b=M.pulse(a);assert.equal(b.record[1].income.supports,0);assert.equal(b.record[1].income.threads,1);
 assert.equal(M.taught(b),true);
 const solo=nursery();const lone=M.pulse(M.pulse(M.toggle(solo,0,1).state));assert.equal(lone.record.at(-1).income.threads,0);
});
test('a single unit cannot mint both resource types on the same pulse',()=>{
 const s=nursery();s.nodes[1].strength--;
 const next=M.pulse(M.pulse(s));assert.equal(next.record[1].income.threads,1);assert.equal(next.record[1].income.supports,0);
});
test('income is globally capped per pulse, bounded by storage and by lifetime quota',()=>{
 let s=nursery();
 for(let i=0;i<30;i++){
  s=M.pulse(s);const r=s.resources,b=M.economy(s.cfg),income=s.record.at(-1).income;
  assert.ok(income.threads<=1&&income.supports<=2);
  assert.ok(r.threads+s.links.length<=b.threadCap&&r.supports<=b.supportCap);
  assert.ok(r.earnedThreads<=b.threadQuota&&r.earnedSupports<=b.supportQuota);
 }
 assert.equal(s.resources.earnedThreads,1);assert.equal(s.resources.earnedSupports,2);
});
test('merging, exact balance or a changed network interrupts tempering',()=>{
 const a=M.pulse(nursery());a.nodes[0].strength-=2;
 const balanced=M.pulse(a);assert.equal(balanced.record.at(-1).income.threads,0);
 const changed=link(M.pulse(nursery()),1,2);assert.equal(M.pulse(changed).record.at(-1).income.threads,0);
});
test('no redundant cycles, slot bypasses, empty-stock placements or injected bonuses',()=>{
 let s=link(link(M.create(M.config('limits')),0,1),1,2);
 assert.equal(M.toggle(s,0,2).event,'cycle');s=link(s,2,3);
 assert.equal(M.toggle(s,4,5).event,'cost');
 s.resources.threads=0;assert.equal(M.toggle(s,4,5).event,'cost');
 assert.deepEqual(M.bonuses(s,{0:99,1:-1,2:1.5,99:2}),{});
 s.resources.supports=1;assert.equal(Object.keys(M.bonuses(s,{0:2,1:2})).length,1);
 s.resources.supports=0;assert.deepEqual(M.bonuses(s,{0:2}),{});
});
test('deadline and manual resolution agree and neither chooses new links for the player',()=>{
 const s=network(M.create(M.config('deadline')),M.witness(M.config('deadline')).links);
 assert.deepEqual(M.expire(s,{0:1}),M.pulse(s,{0:1}));
});
test('one tap has bounded grading; the first four lessons have no decision deadline',()=>{
 assert.equal(M.tapGrade(0),2);assert.equal(M.tapGrade(.2),1);assert.equal(M.tapGrade(1),0);
 for(let n=1;n<=4;n++)assert.equal(M.decisionSeconds(M.config('lesson',n)),0);
 assert.equal(M.decisionSeconds(M.config('lesson',5)),40);assert.equal(M.decisionSeconds(M.config('normal')),24);
});
test('all five teaching examples have legal solutions with the current stocks',()=>{
 for(let lesson=1;lesson<=5;lesson++){
  let s=M.create(M.config('lesson:'+lesson,lesson));
  for(let t=0;t<s.cfg.beats;t++){
   const plan=M.teachingPlan(s);assert.ok(plan,'missing hint '+lesson);
   s=network(s,plan.links);s=M.pulse(s,plan.support===null?{}:{[plan.support]:1});
  }
  assert.equal(M.taught(s),true,'unsolved lesson '+lesson);
 }
});
test('legacy shared circles normalize to one current ruleset, and codes reject malformed parameters',()=>{
 const c=M.config('code');assert.deepEqual(M.decode(M.encode(c)),c);
 assert.equal(M.validate({...c,version:6}).version,8);
 for(const patch of [{version:5},{count:0},{beats:99},{lesson:7},{seed:'x'.repeat(101)}])assert.throws(()=>M.validate({...c,...patch}));
 assert.throws(()=>M.decode('not a circle'));
});
test('baseline circles retain a legal persistent strategy but blanket resets exhaust stock',()=>{
 for(let seed=0;seed<128;seed++){
  let s=M.create(M.config('balance:'+seed));for(let beat=0;beat<6;beat++)s=follow(s);
  assert.equal(M.won(s),true,'seed '+seed);assert.equal(M.survivors(s),6);
 }
 let s=M.create(M.config('reset'));s=follow(s);s=network(s,[]);s=follow(s);for(const[a,b]of [...s.links])s=M.toggle(s,a,b).state;
 assert.equal(s.resources.threads,0);const alive=s.nodes.filter(n=>!n.merged);assert.equal(M.toggle(s,alive[0].id,alive[1].id).event,'cost');
});
test('returns consume real support stock and donate surplus instead of generating more resources',()=>{
 const s=rescue(),before=M.clone(s),q=M.structure(s.cfg),boost=Object.fromEntries(q.producers.map(id=>[id,1]));
 let a=M.pulse(s,boost);assert.equal(a.returning.progress,1);assert.equal(a.resources.supports,2);
 assert.equal(a.record.at(-1).income.supports,0);
 a=M.pulse(a,boost);assert.equal(a.nodes[4].merged,false);assert.equal(a.nodes[4].falls,1);
 assert.equal(M.survivors(a),6);assert.equal(a.resources.supports,0);assert.deepEqual(s,before);
 const poor=M.clone(s);poor.resources.supports=0;
 assert.equal(M.pulse(poor,boost).returning.progress,0,'an empty stock cannot make rescue free');
});
test('a failed donation resets progress and a provably exhausted return window ends the circle',()=>{
 let s=rescue(),q=M.structure(s.cfg),boost=Object.fromEntries(q.producers.map(id=>[id,1]));
 s=M.pulse(M.pulse(s,boost));assert.equal(s.returning.progress,0);
 const late=rescue();late.beat=5;assert.equal(M.canStillReachGoal(late),false);
 late.returning.progress=1;assert.equal(M.canStillReachGoal(late),true);
 assert.equal(M.requestReturn(late,null).returning,null);
});

test('a temporary draft cannot launder an old temper streak across a committed cut',()=>{
 let s=M.pulse(nursery());s=link(s,1,2);s=M.toggle(s,0,1).state;s=M.toggle(s,1,2).state;s=link(s,0,1);
 assert.equal(M.pulse(s).record.at(-1).income.threads,0);
});

test('small sandbox circles keep meaningful legal stock-funded solutions',()=>{
 for(let count=4;count<=12;count++){
  let s=M.create(M.config('sandbox',0,count));for(let turn=0;turn<s.cfg.beats;turn++)s=follow(s);
  assert.equal(M.won(s),true,'sandbox population '+count);
 }
});
