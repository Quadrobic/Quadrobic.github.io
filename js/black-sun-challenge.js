/* Adaptive scenario selection. Difficulty is a declared heuristic, not a theorem.
   Generation audits a constructive witness; it never drives the player's moves. */
(function(root){
  'use strict';
  const M=typeof module!=='undefined'?require('./black-sun-threads.js'):root.SunThreads;
  const LEVELS=32;
  const EMBLEMS=['Herald','Guardian','Crusader','Archon','Legend','Ancient','Divine','Immortal','Top100','Top1'];
  function emblem(skill){
    const level=Math.min(LEVELS,Math.max(1,Math.floor(skill?.level)||1));
    const tier=skill?.mastered>0?EMBLEMS[Math.min(EMBLEMS.length-1,Math.floor((level-1)*EMBLEMS.length/LEVELS))]:'Uncalibrated';
    return 'rank/Emoticon_Ranked_'+tier+'.webp';
  }
  function score(c){
    const p=c.challenge||{range:3,seconds:24,links:3,supports:2,goal:M.goal(c)};
    return Math.round(100*(c.count/8)**1.15*(p.range/3)**.6*(24/p.seconds)**.85*(2/p.supports)**.55*(3/p.links)**.3*((p.goal/c.count)/.75)**1.5*(c.beats/6)**.45);
  }
  const target=level=>100*1.075**(Math.min(LEVELS,Math.max(1,level))-1);
  function audit(c){
    let s=M.create(c),minEdge=s.edge;
    const kept=M.baseline(c)?s.nodes.filter(n=>!new Set(s.nodes.filter(n=>n.strength===1).slice(-2).map(n=>n.id)).has(n.id)).map(n=>n.id):M.seededOrder(c.seed+':kept',c.count).slice(0,M.goal(c));
    for(let step=0;step<c.beats;step++){
      const pressure=M.loads(s),donors=kept.filter(i=>pressure[i]<s.nodes[i].strength).sort((a,b)=>(s.nodes[b].strength-pressure[b])-(s.nodes[a].strength-pressure[a]));
      const needs=kept.filter(i=>pressure[i]>s.nodes[i].strength),boost={};
      while(needs.length>donors.length){const at=needs.findIndex(i=>pressure[i]-s.nodes[i].strength===1);if(at<0)return false;boost[needs.splice(at,1)[0]]=1;}
      if(!Object.keys(boost).length)boost[kept[0]]=1;
      if(Object.keys(boost).length>M.supportLimit(s))return false;
      needs.sort((a,b)=>(pressure[b]-s.nodes[b].strength)-(pressure[a]-s.nodes[a].strength));
      s.links=[];
      for(let j=0;j<needs.length;j++){
        const move=M.toggle(s,needs[j],donors[j]);if(move.event!=='linked')return false;s=move.state;
      }
      s=M.pulse(s,boost);minEdge=Math.min(minEdge,s.edge);
      if(kept.some(i=>s.nodes[i].merged))return false;
    }
    return M.won(s)&&minEdge>=0;
  }
  function generate(seed,level=1){
    level=Math.min(LEVELS,Math.max(1,Math.floor(level)||1));
    const make=(count,beats,range,seconds,links,supports,goal)=>({version:7,seed:String(seed),lesson:0,count,beats,challenge:{level,range,seconds,links,supports,goal}});
    if(level===1){const c=make(8,6,3,24,3,2,6);if(!audit(c))throw Error('Invalid baseline witness');return c;}
    const rng=M.random(seed+':parameters:'+level),pick=(a,b)=>a+Math.floor(rng()*(b-a+1)),wanted=target(level),candidates=[];
    const stage=level<4?0:level<8?1:level<16?2:3;
    for(let i=0;i<1024;i++){
      const count=pick(stage===3?9:8,[9,10,11,12][stage]),beats=pick(4,stage===0?7:10);
      const range=pick(stage===3?4:3,[4,5,7,9][stage]),seconds=pick([22,20,16,10][stage],stage===3?24:26);
      const links=pick(stage===0?2:1,4),supports=pick(stage===0?2:1,3);
      const goal=Math.max(5,Math.ceil(count*(.65+rng()*(stage===0?.17:.35))));
      const c=make(count,beats,range,seconds,links,supports,goal);
      candidates.push({c,error:Math.abs(Math.log(score(c)/wanted))});
    }
    candidates.sort((a,b)=>a.error-b.error);
    for(const {c}of candidates.slice(0,24))if(audit(c))return M.validate(c);
    throw Error('No certified challenge configuration');
  }
  const api={LEVELS,EMBLEMS,emblem,score,target,audit,generate};
  if(typeof module!=='undefined')module.exports=api;else root.SunChallenge=api;
})(globalThis);
