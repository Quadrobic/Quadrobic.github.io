'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context={window:{},matchMedia:()=>({matches:true})};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/black-sun-world.js'),'utf8'),context);
const W=context.window.SunWorld;
const circle=()=>({cfg:{lesson:0,beats:6},beat:6,nodes:[{merged:false},{merged:false}],record:[{paid:1,groups:[{ids:[0,1],safe:true}]}]});
const awards=s=>Array.from(W.distinctions(s,2));
test('cosmetic distinctions use completed evidence and do not mutate it',()=>{
 const s=circle(),before=structuredClone(s);assert.deepEqual(awards(s),['whole','goal','threads']);assert.deepEqual(s,before);
 s.nodes[1].merged=true;assert.deepEqual(awards(s),['threads']);
});
test('failed linked support, unfunded networks and zero threads do not earn thread distinction',()=>{
 for(const change of [s=>s.record[0].groups[0].safe=false,s=>s.record[0].broken=1,s=>s.record[0].paid=0]){
  const s=circle();change(s);assert.equal(awards(s).includes('threads'),false);
 }
 const s=circle();s.record[0].groups.push({ids:[2],safe:false});assert.equal(awards(s).includes('threads'),true);
});
test('tutorials, short circles and unfinished history never unlock lore',()=>{
 for(const change of [s=>s.cfg.lesson=1,s=>s.cfg.beats=1,s=>s.beat=5]){
  const s=circle();change(s);assert.deepEqual(awards(s),[]);
 }
});
test('curved strands retain exact endpoints and bounded sag for geometric touch targets',()=>{
 assert.equal(W.strand({x:0,y:0},{x:100,y:0}),'M0,0 Q50,12 100,0');
 assert.equal(W.strand({x:300,y:65},{x:300,y:535}),'M300,65 Q288,300 300,535');
});

test('a full adaptive four-pulse circle qualifies, while legacy short practice does not',()=>{
 const s=circle();s.cfg.version=8;s.cfg.challenge={};s.cfg.beats=4;s.beat=4;s.record=Array.from({length:4},()=>({paid:1,groups:[{ids:[0,1],safe:true}]}));
 assert.deepEqual(awards(s),['whole','goal','threads']);
 delete s.cfg.challenge;assert.deepEqual(awards(s),[]);
});
