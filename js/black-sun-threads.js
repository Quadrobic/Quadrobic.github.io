/* Integer partition puzzle. All constants are game contracts, not treatise theorems.
   A pulse is immutable: consume supports, settle groups, temper links and grant bounded income. */
(function (root) {
  'use strict';
  const RULES = Object.freeze({ linkCap:3, supportCap:2, falls:2, perfect:.14, good:.32, settle:.36 });
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const clone = s => JSON.parse(JSON.stringify(s));
  function random(seed) {
    let n = 2166136261;
    for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return () => { n += 0x6D2B79F5; let t = Math.imul(n ^ n >>> 15, n | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const dateSeed = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const LESSONS=6;
  const sizes = [0, 2, 2, 5, 3, 5, 5];
  function config(seed, lesson = 0, count = 8) {
    return { version:8, seed:String(seed), lesson, count:lesson ? sizes[lesson] : count, beats:lesson >= 1 && lesson <= 4 ? 1 : lesson === 5 ? 2 : lesson === 6 ? 3 : 6 };
  }
  function validate(c) {
    if(!c||![6,7,8].includes(c.version)||typeof c.seed!=='string'||c.seed.length>100||!Number.isInteger(c.lesson)||c.lesson<0||c.lesson>LESSONS||!Number.isInteger(c.count)||c.count<1||c.count>12||!Number.isInteger(c.beats)||c.beats<1||c.beats>12||c.lesson&&c.count!==sizes[c.lesson]||!c.lesson&&c.count<4)throw Error('Invalid circle');
    // Old shared circles retain their parameters, but there is only one current ruleset.
    const out={version:8,seed:c.seed,lesson:c.lesson,count:c.count,beats:c.beats};
    if(c.challenge){
      const p=c.challenge,renewal=p.renewal===undefined?65:p.renewal;
      if(c.lesson||!Number.isInteger(p.level)||p.level<1||p.level>32||!Number.isInteger(p.range)||p.range<3||p.range>9||!Number.isInteger(p.seconds)||p.seconds<10||p.seconds>30||!Number.isInteger(p.links)||p.links<1||p.links>4||!Number.isInteger(p.supports)||p.supports<1||p.supports>3||!Number.isInteger(p.goal)||p.goal<5||p.goal>c.count||c.count<8||c.beats<4||c.beats>10||!Number.isInteger(renewal)||renewal<45||renewal>70)throw Error('Invalid challenge');
      out.challenge={level:p.level,range:p.range,seconds:p.seconds,links:p.links,supports:p.supports,goal:p.goal,renewal};
    }else if(c.version===7)throw Error('Invalid challenge');
    return out;
  }
  const baseline = c => !c.challenge || c.count===8&&c.beats===6&&c.challenge.range===3&&c.challenge.seconds===24&&c.challenge.links===3&&c.challenge.supports===2&&c.challenge.goal===6;
  const parameters = c => c.challenge || {links:RULES.linkCap,supports:RULES.supportCap,range:3,renewal:65};
  function seededOrder(seed,count) {
    const order=Array.from({length:count},(_,i)=>i),rng=random(seed);
    for(let i=order.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    return order;
  }
  // Stable two-pulse regimes permit long-lived networks. The constructive plan
  // is available to offline audits; the UI never chooses these moves for a player.
  function structure(c,beat=0) {
    const kept=seededOrder(c.seed+':kept',c.count).slice(0,Math.max(goal(c),Math.min(4,c.count))),p=parameters(c);
    const count=Math.min(p.links>=2?3:2,kept.length-2),actors=kept.slice(0,count),at=(Math.floor(beat/2)+count-1)%count;
    const donor=actors[at],producers=actors.filter(id=>id!==donor),pool=kept.slice(count);
    const gap=Math.max(1,Math.min(p.range-1,2+Math.floor(random(c.seed+':gap')()*Math.max(1,p.range-2))));
    return {kept,producers,donor,pool,shared:1,gap,actors};
  }
  function witness(c,beat=0) {
    const q=structure(c,beat),phase=Math.floor(beat/2),recipients=Array.from({length:q.shared},(_,j)=>q.pool[(phase+j)%q.pool.length]);
    const links=q.producers.length===2?[[q.producers[0],q.producers[1]]]:[];
    for(const id of recipients)links.push([q.donor,id]);
    return {links:links.map(([a,b])=>[Math.min(a,b),Math.max(a,b)]),support:q.pool[(phase+q.shared)%q.pool.length]};
  }
  function economy(c) {
    const p=parameters(c);
    if(c.lesson){
      const threads=c.lesson===1?0:c.lesson===3||c.lesson===6?3:c.lesson===4?1:2;
      return {threads,supports:c.lesson===1?1:c.lesson===5?0:2,threadCap:4,supportCap:4,threadQuota:c.lesson===5?1:2,supportQuota:c.lesson===5?2:2};
    }
    const phases=Math.ceil(c.beats/2),first=witness(c).links.length;
    let idealThreads=first;
    for(let phase=1;phase<phases;phase++){
      const before=witness(c,(phase-1)*2).links;
      idealThreads+=witness(c,phase*2).links.filter(([a,b])=>!before.some(([x,y])=>x===a&&y===b)).length;
    }
    const idealSupports=c.beats;
    // Only income available before the last move funds the witness. Each resource
    // has a lifetime quota, independent of storage capacity and canceled plans.
    const threadQuota=structure(c).producers.length>=2?Math.min(Math.floor((c.beats-1)/2),Math.round(idealThreads*p.renewal/100)):0;
    const supportQuota=Math.max(0,Math.min(c.beats,Math.round((idealThreads+idealSupports)*p.renewal/100)-threadQuota));
    const baseThreadQuota=structure(c).producers.length>=2?Math.min(Math.floor((c.beats-1)/2),Math.round(idealThreads*.65)):0;
    const baseSupportQuota=Math.max(0,Math.min(c.beats,Math.round((idealThreads+idealSupports)*.65)-baseThreadQuota));
    // Lower renewal does not grant compensating starting tokens. The generator
    // must reject a configuration if this smaller income makes its witness fail.
    const threads=Math.max(p.links,first,idealThreads-baseThreadQuota),supports=Math.max(p.supports,idealSupports-baseSupportQuota);
    return {threads,supports,threadCap:Math.max(threads,p.links+2),supportCap:Math.max(supports,p.supports*2),threadQuota,supportQuota,idealThreads,idealSupports};
  }
  function adaptiveLoads(s,offset) {
    const q=structure(s.cfg,s.beat+offset),p=parameters(s.cfg),plan=witness(s.cfg,s.beat+offset),rng=random(s.cfg.seed+':outside');
    const pull=s.nodes.map(n=>n.strength+(q.kept.includes(n.id)?0:1+Math.floor(rng()*Math.max(1,Math.floor(p.range/3)))));
    for(const id of q.producers)pull[id]--;
    pull[q.donor]-=q.gap;
    for(const [a,b]of plan.links)if(a===q.donor||b===q.donor)pull[a===q.donor?b:a]+=q.gap;
    pull[plan.support]++;
    return pull;
  }
  function create(input) {
    const cfg = validate(input), rng = random(cfg.seed), high = Math.ceil(cfg.count / 2);
    const strengths = cfg.lesson === 1 ? [3, 1] : cfg.lesson === 2 ? [3, 1] : cfg.lesson === 3 ? [3, 1, 1, 2, 1] : cfg.lesson === 4 ? [3, 1, 2] : Array.from({ length:cfg.count }, (_, i) => i < high ? (i < 2 ? 3 : 2) : 1);
    // Seeded actor identities are independent of their spatial position.
    if(cfg.lesson===5)strengths.splice(0,strengths.length,3,2,1,1,1);
    if(!cfg.lesson||cfg.lesson===6){
      const r=random(cfg.seed+':strengths'),cap=parameters(cfg).range,q=structure(cfg);
      for(let i=0;i<strengths.length;i++)strengths[i]=1+Math.floor(r()*cap);
      for(const id of q.actors)strengths[id]=Math.max(q.gap+1,strengths[id]);
    }
    const nodes = strengths.map((strength, id) => ({ id, strength, angle:-Math.PI / 2 + id * Math.PI * 2 / cfg.count, falls:cfg.lesson === 4 && id < 2 ? 1 : 0, merged:false, role:'voice' }));
    if (!cfg.lesson) {
      const strong = nodes.find(n => n.strength >= 2), weak = nodes.filter(n=>n.strength===1).at(-1)||nodes.filter(n=>n!==strong).at(-1);
      strong.role = 'siddha'; weak.role = 'closer';
    }
    const budget=economy(cfg),links=cfg.lesson===4?[[0,1]]:[];
    return {cfg,nodes,links,lockedLinks:clone(links),resources:{threads:budget.threads,supports:budget.supports,earnedThreads:0,earnedSupports:0},temper:{},beat:0,linked:false,cut:false,record:[]};
  }
  function loads(s,offset=0) {
    if(s.cfg.lesson===1)return [1,2];
    if(s.cfg.lesson===2)return [1,3];
    if(s.cfg.lesson===3)return [1,2,2,1,2];
    if(s.cfg.lesson===4)return [1,5,2];
    if(s.cfg.lesson===5)return [2,1,1,1,1];
    return adaptiveLoads(s,offset);
  }
  function intervals(c) {
    const base = c.lesson === 1 ? [2.8] : c.lesson < 6 && c.lesson ? [3.2, 2.8] : c.lesson === 6 ? [2.8, 4.2, 1.15] : [3.2, 2.6, 4, 1.15, 3.6, 1.35];
    const rng = random(c.seed + ':rhythm');
    return Array.from({ length:c.beats }, (_, i) => base[i % base.length] + (c.lesson ? 0 : Math.round((rng()-.5)*30)/100));
  }
  const goal = c => c.challenge?c.challenge.goal:c.lesson === 4 ? 2 : c.lesson ? c.count : Math.ceil(c.count * .75);
  function connected(s, a, b) { return s.links.some(([x, y]) => x === a && y === b || x === b && y === a); }
  function components(s) {
    const groups = [], seen = new Set();
    for (const n of s.nodes) {
      if (n.merged || seen.has(n.id)) continue;
      const todo = [n.id], ids = []; seen.add(n.id);
      while (todo.length) {
        const a = todo.pop(); ids.push(a);
        for (const [x, y] of s.links) { const b = x === a ? y : y === a ? x : -1; if (b >= 0 && !s.nodes[b].merged && !seen.has(b)) { seen.add(b); todo.push(b); } }
      }
      groups.push(ids);
    }
    return groups;
  }
  function toggle(s, a, b) {
    const next = clone(s);
    if (!Number.isInteger(a) || !Number.isInteger(b) || !s.nodes[a] || !s.nodes[b] || a === b) return { state:next, event:'invalid' };
    if (connected(s,a,b)) {
      const locked=isLocked(s,a,b);
      if(locked){const edge=[Math.min(a,b),Math.max(a,b)].join('-');for(const key of Object.keys(next.temper))if(key.split(':')[1].split(',').includes(edge))delete next.temper[key];}
      next.links=next.links.filter(([x,y])=>!(x===a&&y===b||x===b&&y===a));
      next.lockedLinks=next.lockedLinks.filter(([x,y])=>!(x===a&&y===b||x===b&&y===a));
      if(!locked)next.resources.threads++;
      next.cut=true;return {state:next,event:locked?'cutLocked':'cut'};
    }
    if (s.nodes[a].merged || s.nodes[b].merged) return { state:next, event:'merged' };
    if (!s.resources.threads || s.links.length >= linkLimit(s)) return { state:next, event:'cost' };
    if (components(s).some(ids => ids.includes(a) && ids.includes(b))) return { state:next, event:'cycle' };
    next.links.push([Math.min(a,b),Math.max(a,b)]);next.resources.threads--;next.linked=true;
    return { state:next, event:'linked' };
  }
  // A single tap is the attempt. No warm-up hold, fixed pointer position or tapping farm.
  function tapGrade(offset, firstLesson = false) {
    if (!Number.isFinite(offset)) return 0;
    const perfect = firstLesson ? .28 : RULES.perfect;
    const good = firstLesson ? .55 : RULES.good;
    return Math.abs(offset) <= perfect ? 2 : Math.abs(offset) <= good ? 1 : 0;
  }
  function allocations(s,input={}) {
    return Object.fromEntries(Object.entries(input).filter(([id,v])=>/^\d+$/.test(id)&&s.nodes[Number(id)]&&!s.nodes[Number(id)].merged&&Number.isInteger(v)&&v>=0&&v<=2).slice(0,supportLimit(s)));
  }
  function bonuses(s,input={}) {return Object.fromEntries(Object.entries(allocations(s,input)).filter(([,v])=>v>0));}
  function preview(s, input = {}, offset = 0) {
    const boost = bonuses(s, input), pull = loads(s, offset);
    return components(s).map(ids => {
      const strength = ids.reduce((sum, i) => sum + s.nodes[i].strength + (boost[i] || 0), 0);
      const demand = ids.reduce((sum, i) => sum + pull[i], 0);
      return { ids, strength, demand, safe:strength >= demand };
    });
  }
  // A return needs two consecutive surplus donations, not a free reset.
  // Ordinary group resolution still applies to every donor during the attempt.
  function rescueCost(s, target) {
    return 2 * supportSlots(s) + Math.floor(s.nodes[target].strength / 3) + (s.returned || 0);
  }
  function requestReturn(s, target) {
    const next = clone(s);
    if (target === null) { next.returning = null; return next; }
    if (s.cfg.lesson || !Number.isInteger(target) || !s.nodes[target]?.merged
        || survivors(s) < 2 || s.cfg.beats - s.beat < 2) return next;
    if (s.returning?.target !== target) next.returning = { target, progress:0 };
    return next;
  }
  function advanceReturn(s, next, boost, groups) {
    if (!s.returning || s.cfg.lesson) return;
    const { target, progress } = s.returning;
    if (!s.nodes[target]?.merged) { next.returning = null; return; }
    const supported = Object.keys(boost).map(Number);
    const cost = rescueCost(s, target);
    const donor = groups.find(g => g.ids.length >= 2 && supported.length === supportSlots(s)
      && supported.every(id => g.ids.includes(id)) && g.strength - g.demand >= cost);
    next.returning.progress = donor ? progress + 1 : 0;
    next.record.at(-1).rescue = { target, cost, donated:!!donor, donors:donor?.ids||[], progress:next.returning.progress };
    if (next.returning.progress >= 2) {
      next.nodes[target].merged = false;
      next.nodes[target].falls = RULES.falls - 1;
      next.returned = (s.returned || 0) + 1;
      next.returning = null;
      next.record.at(-1).rescued = target;
    }
  }
  function groupKey(s,ids) {
    return [...ids].sort((a,b)=>a-b).join(',')+':'+s.links.filter(([a,b])=>ids.includes(a)&&ids.includes(b)).map(p=>p.join('-')).sort().join(',');
  }
  function generateIncome(s,next,groups) {
    const budget=economy(s.cfg),income={threads:0,supports:0,threadSources:[],supportSources:[]},pull=loads(s);
    next.temper={};
    for(const g of groups){
      if(!g.safe||g.ids.some(i=>next.nodes[i].merged)||next.record.at(-1).rescue?.donors.some(i=>g.ids.includes(i)))continue;
      let surplus=g.ids.reduce((n,i)=>n+s.nodes[i].strength-pull[i],0);
      if(surplus<1)continue;
      const key=groupKey(s,g.ids),streak=(s.temper[key]||0)+1;
      if(g.ids.length>=2){
        next.temper[key]=streak>=2?0:streak;
        if(streak>=2&&income.threads<1&&next.resources.earnedThreads<budget.threadQuota&&next.resources.threads+next.links.length<budget.threadCap){
          income.threads++;income.threadSources.push(...g.ids);next.resources.threads++;next.resources.earnedThreads++;surplus--;
        }
      }
      if(surplus>=1){
        const earned=Math.min(surplus,2-income.supports,budget.supportQuota-next.resources.earnedSupports,budget.supportCap-next.resources.supports);
        if(earned>0){income.supports+=earned;income.supportSources.push(...g.ids);next.resources.supports+=earned;next.resources.earnedSupports+=earned;}
      }
    }
    return income;
  }
  function pulse(s,input={}) {
    const next=clone(s),used=allocations(s,input),boost=bonuses(s,used),groups=preview(s,boost);
    next.resources.supports-=Object.keys(used).length;
    for(const g of groups)if(!g.safe)for(const id of g.ids){
      const n=next.nodes[id];n.falls++;n.merged=n.falls>=(s.cfg.lesson===1?1:RULES.falls);
    }
    next.links=next.links.filter(([a,b])=>!next.nodes[a].merged&&!next.nodes[b].merged);
    const paid=s.links.filter(([a,b])=>!isLocked(s,a,b)).length;
    next.record.push({groups,boost,paid,usedSupports:Object.keys(used).length,broken:0});
    advanceReturn(s,next,boost,groups);
    next.record.at(-1).income=generateIncome(s,next,groups);
    next.lockedLinks=clone(next.links);next.beat++;
    return next;
  }
  const expire=(s,input={})=>pulse(s,input);
  const decisionSeconds=c=>c.challenge?c.challenge.seconds:c.lesson>0&&c.lesson<6?0:c.lesson===6?40:24;
  const linkLimit=s=>s.cfg.lesson===1?0:Math.max(0,Math.min(parameters(s.cfg).links,s.nodes.filter(n=>!n.merged).length-1));
  const supportSlots=s=>Math.min(s.cfg.lesson===1?1:parameters(s.cfg).supports,s.nodes.filter(n=>!n.merged).length);
  const supportLimit=s=>Math.min(supportSlots(s),s.resources.supports);
  const isLocked=(s,a,b)=>s.lockedLinks.some(([x,y])=>x===a&&y===b||x===b&&y===a);
  const survivors = s => s.nodes.filter(n => !n.merged).length;
  const won = s => survivors(s) >= goal(s.cfg);
  // An optimistic bound, not a solver: never cut off a potentially recoverable circle.
  function canStillReachGoal(s) {
    const missing=goal(s.cfg)-survivors(s);
    if (missing<=0) return true;
    if (s.cfg.lesson || survivors(s)<2) return false;
    const progress=s.returning?.progress || 0;
    return s.cfg.beats-s.beat+progress >= 2*missing;
  }
  function outcome(s) { const n = survivors(s); return !n ? 'sealed' : n === s.nodes.length ? 'all' : n === 1 ? 'one' : won(s) ? 'opened' : 'few'; }
  function taught(s) {
    const understoodSums = s.cfg.lesson !== 2 && s.cfg.lesson !== 3 || !!s.record.length && s.record.at(-1).groups.every(g => g.safe);
    return won(s) && understoodSums && (s.cfg.lesson !== 2 || s.linked) && (s.cfg.lesson !== 4 || s.cut)&&(s.cfg.lesson!==5||s.record.some(r=>r.income.threads>0));
  }
  // Small teaching puzzles only. Return a suggestion, never silently change the player's plan.
  // Minimise paid threads, then edits to the current plan. A normal circle has no auto-solver.
  function teachingPlan(s) {
    if(!s.cfg.lesson||s.nodes.length>5)return null;
    if(s.cfg.lesson===5)return {links:[[0,1]],support:null};
    if(s.cfg.lesson===6)return {...witness(s.cfg,s.beat)};
    const alive = s.nodes.filter(n => !n.merged).map(n => n.id), pairs = [];
    for (let a = 0; a < alive.length; a++) for (let b = a + 1; b < alive.length; b++) pairs.push([alive[a], alive[b]]);
    const supports = s.cfg.lesson === 1 || s.cfg.lesson === 6 ? [null, ...alive] : [null];
    let best = null, score = Infinity;
    function visit(links, from) {
      let trial=clone(s);
      for(const [a,b]of [...trial.links])if(!links.some(([x,y])=>a===x&&b===y||a===y&&b===x))trial=toggle(trial,a,b).state;
      for(const [a,b]of links)if(!connected(trial,a,b)){const move=toggle(trial,a,b);if(move.event!=='linked')return;trial=move.state;}
      for (const support of supports) {
        const boost = support === null ? {} : { [support]:1 };
        const held = preview(trial, boost).filter(g => g.safe).reduce((n,g) => n + g.ids.length, 0);
        if (held < goal(s.cfg)) continue;
        const edits = links.filter(([a,b]) => !connected(s,a,b)).length + s.links.filter(([a,b]) => !connected(trial,a,b)).length;
        const cost = links.length * 100 + edits * 3 + (support === null ? 0 : 1);
        if (cost < score) { best = { links:clone(links), support }; score = cost; }
      }
      if (links.length >= linkLimit(s)) return;
      for (let i = from; i < pairs.length; i++) {
        const [a,b] = pairs[i];
        if (components(trial).some(g => g.includes(a) && g.includes(b))) continue;
        visit([...links,pairs[i]], i + 1);
      }
    }
    visit([],0);
    return best;
  }
  function encode(c) { const bytes = new TextEncoder().encode(JSON.stringify(validate(c))); return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function decode(code) {
    if (typeof code !== 'string' || code.length > 3000) throw Error('Invalid circle');
    const part = code.trim().split('#circle=').pop();
    return validate(JSON.parse(new TextDecoder('utf-8', { fatal:true }).decode(Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))));
  }
  const api = { RULES, LESSONS, parameters, structure, witness, economy, supportSlots, isLocked, allocations, clamp, clone, random, seededOrder, baseline, dateSeed, config, validate, create, loads, intervals, goal, connected, components, toggle, tapGrade, bonuses, preview, rescueCost, requestReturn, pulse, expire, decisionSeconds, linkLimit, supportLimit, survivors, won, canStillReachGoal, outcome, taught, teachingPlan, encode, decode };
  if (typeof module !== 'undefined') module.exports = api; else root.SunThreads = api;
})(globalThis);
