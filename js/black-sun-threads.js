/* Integer partition puzzle. All constants are game contracts, not treatise theorems.
   A pulse is immutable: pay threads, add bounded rhythm, compare group sums, resolve. */
(function (root) {
  'use strict';
  const RULES = Object.freeze({ edge:7, edgeCap:9, linkCap:3, supportCap:2, falls:2, perfect:.14, good:.32, settle:.36 });
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const clone = s => JSON.parse(JSON.stringify(s));
  function random(seed) {
    let n = 2166136261;
    for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return () => { n += 0x6D2B79F5; let t = Math.imul(n ^ n >>> 15, n | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const dateSeed = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const sizes = [0, 2, 2, 5, 3, 5];
  function config(seed, lesson = 0, count = 8) {
    return { version:6, seed:String(seed), lesson, count:lesson ? sizes[lesson] : count, beats:lesson >= 1 && lesson <= 4 ? 1 : lesson === 5 ? 3 : 6 };
  }
  function validate(c) {
    if(!c||![6,7].includes(c.version)||typeof c.seed!=='string'||c.seed.length>100||!Number.isInteger(c.lesson)||c.lesson<0||c.lesson>5||!Number.isInteger(c.count)||c.count<1||c.count>(c.version===7?12:10)||!Number.isInteger(c.beats)||c.beats<1||c.beats>12||c.lesson&&c.count!==sizes[c.lesson]||!c.lesson&&c.count<4)throw Error('Invalid circle');
    const out={version:c.version,seed:c.seed,lesson:c.lesson,count:c.count,beats:c.beats};
    if(c.version===7){
      const p=c.challenge;
      if(c.lesson||!p||!Number.isInteger(p.level)||p.level<1||p.level>32||!Number.isInteger(p.range)||p.range<3||p.range>9||!Number.isInteger(p.seconds)||p.seconds<10||p.seconds>30||!Number.isInteger(p.links)||p.links<1||p.links>4||!Number.isInteger(p.supports)||p.supports<1||p.supports>3||!Number.isInteger(p.goal)||p.goal<5||p.goal>c.count||c.count<8||c.beats<4||c.beats>10)throw Error('Invalid challenge');
      out.challenge={level:p.level,range:p.range,seconds:p.seconds,links:p.links,supports:p.supports,goal:p.goal};
    }
    return out;
  }
  const baseline = c => c.version===6 || c.count===8&&c.beats===6&&c.challenge.range===3&&c.challenge.seconds===24&&c.challenge.links===3&&c.challenge.supports===2&&c.challenge.goal===6;
  function seededOrder(seed,count) {
    const order=Array.from({length:count},(_,i)=>i),rng=random(seed);
    for(let i=order.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    return order;
  }
  // Construct a fair pressure schedule with a finite, payable witness. This is
  // generation structure, not an auto-player: the UI never applies these moves.
  function adaptiveLoads(s,offset) {
    const c=s.cfg,p=c.challenge,t=s.beat+offset,kept=seededOrder(c.seed+':kept',c.count).slice(0,p.goal);
    const budget=6+c.beats,base=Math.floor(budget/c.beats),extra=budget%c.beats;
    const extraBeats=seededOrder(c.seed+':cost',c.beats).slice(0,extra);
    const k=Math.min(p.links,base+(extraBeats.includes(t%c.beats)?1:0),Math.floor((kept.length-1)/2));
    const high=kept.filter(i=>s.nodes[i].strength>=2),rotation=t%high.length;
    const donors=Array.from({length:k},(_,j)=>high[(rotation+j)%high.length]);
    const rest=seededOrder(c.seed+':receive:'+t,c.count).filter(i=>kept.includes(i)&&!donors.includes(i));
    const support=Math.min(p.supports,Math.max(1,3-k),rest.length-k),rng=random(c.seed+':gaps:'+t);
    const pull=s.nodes.map(n=>n.strength+(kept.includes(n.id)?0:1+Math.floor(rng()*Math.max(1,Math.floor(p.range/3)))));
    for(let j=0;j<k;j++){
      const gap=1+Math.floor(rng()*Math.min(s.nodes[donors[j]].strength-1,Math.max(1,Math.floor(p.range/2))));
      pull[donors[j]]-=gap;pull[rest[j]]+=gap;
    }
    for(const id of rest.slice(k,k+support))pull[id]++;
    return pull;
  }
  function create(input) {
    const cfg = validate(input), rng = random(cfg.seed), high = Math.ceil(cfg.count / 2);
    const strengths = cfg.lesson === 1 ? [3, 1] : cfg.lesson === 2 ? [3, 1] : cfg.lesson === 3 ? [3, 1, 1, 2, 1] : cfg.lesson === 4 ? [3, 1, 2] : Array.from({ length:cfg.count }, (_, i) => i < high ? (i < 2 ? 3 : 2) : 1);
    // Shuffle spatial identities, not just the pressure noise: the top bead is not always a donor.
    if (!cfg.lesson) for (let i = strengths.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [strengths[i], strengths[j]] = [strengths[j], strengths[i]]; }
    if(!baseline(cfg)){
      const kept=seededOrder(cfg.seed+':kept',cfg.count).slice(0,cfg.challenge.goal);
      const r=random(cfg.seed+':strengths'),cap=cfg.challenge.range;
      for(let i=0;i<strengths.length;i++)strengths[i]=1+Math.floor(r()*cap);
      for(const id of kept.slice(0,Math.max(2,Math.ceil(kept.length/2))))strengths[id]=2+Math.floor(r()*(cap-1));
    }
    const nodes = strengths.map((strength, id) => ({ id, strength, angle:-Math.PI / 2 + id * Math.PI * 2 / cfg.count, falls:cfg.lesson === 4 && id < 2 ? 1 : 0, merged:false, role:'voice' }));
    if (!cfg.lesson) {
      const strong = nodes.find(n => n.strength >= 2), weak = nodes.filter(n=>n.strength===1).at(-1)||nodes.filter(n=>n!==strong).at(-1);
      strong.role = 'siddha'; weak.role = 'closer';
    }
    return { cfg, nodes, links:cfg.lesson === 4 ? [[0, 1]] : [], edge:RULES.edge, beat:0, linked:false, cut:false, record:[] };
  }
  function loads(s, offset = 0) {
    if(!baseline(s.cfg))return adaptiveLoads(s,offset);
    if (s.cfg.lesson === 1) return [1, 2];
    if (s.cfg.lesson === 2) return [1, 3];
    if (s.cfg.lesson === 3) return [1, 2, 2, 1, 2];
    if (s.cfg.lesson === 4) return [1, 5, 2];
    const high = s.nodes.filter(n => n.strength >= 2).map(n => n.id);
    const rng = random(s.cfg.seed + ':donors'), rotation = Math.floor(rng() * high.length);
    const a = (rotation + s.beat + offset) % high.length;
    const b = (a + 1 + Math.floor((s.beat + offset) / high.length) % Math.max(1, high.length - 1)) % high.length;
    const donors = [high[a], high[b]], closer = s.nodes.find(n => n.role === 'closer')?.id;
    const pool = s.nodes.map(n => n.id).filter(id => !donors.includes(id) && id !== closer);
    const mix = random(s.cfg.seed + ':pull:' + (s.beat + offset));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(mix() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const deficits = new Set(pool.slice(0, Math.min(3, pool.length)));
    if (closer !== undefined) deficits.add(closer);
    return s.nodes.map(n => n.strength + (deficits.has(n.id) ? 1 : donors.includes(n.id) ? -1 : 0));
  }
  function intervals(c) {
    const base = c.lesson === 1 ? [2.8] : c.lesson < 5 && c.lesson ? [3.2, 2.8] : c.lesson === 5 ? [2.8, 4.2, 1.15] : [3.2, 2.6, 4, 1.15, 3.6, 1.35];
    const rng = random(c.seed + ':rhythm');
    return Array.from({ length:c.beats }, (_, i) => base[i % base.length] + (c.lesson ? 0 : Math.round((rng()-.5)*30)/100));
  }
  const goal = c => c.version===7?c.challenge.goal:c.lesson === 4 ? 2 : c.lesson ? c.count : Math.ceil(c.count * .75);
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
    if (connected(s, a, b)) { next.links = next.links.filter(([x, y]) => !(x === a && y === b || x === b && y === a)); next.cut = true; return { state:next, event:'cut' }; }
    if (s.nodes[a].merged || s.nodes[b].merged) return { state:next, event:'merged' };
    if (s.links.length >= linkLimit(s)) return { state:next, event:'cost' };
    if (components(s).some(ids => ids.includes(a) && ids.includes(b))) return { state:next, event:'cycle' };
    next.links.push([Math.min(a, b), Math.max(a, b)]); next.linked = true;
    return { state:next, event:'linked' };
  }
  // A single tap is the attempt. No warm-up hold, fixed pointer position or tapping farm.
  function tapGrade(offset, firstLesson = false) {
    if (!Number.isFinite(offset)) return 0;
    const perfect = firstLesson ? .28 : RULES.perfect;
    const good = firstLesson ? .55 : RULES.good;
    return Math.abs(offset) <= perfect ? 2 : Math.abs(offset) <= good ? 1 : 0;
  }
  function bonuses(s, input = {}) {
    // At most two selected Jivas can receive support. Reject injected +99 or merged targets.
    const entries = Object.entries(input).filter(([id, v]) => /^\d+$/.test(id) && s.nodes[Number(id)] && !s.nodes[Number(id)].merged && Number.isInteger(v) && v >= 1 && v <= 2).slice(0, supportLimit(s));
    return Object.fromEntries(entries);
  }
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
    return 2 * supportLimit(s) + Math.floor(s.nodes[target].strength / 3) + (s.returned || 0);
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
    const donor = groups.find(g => g.ids.length >= 2 && supported.length === supportLimit(s)
      && supported.every(id => g.ids.includes(id)) && g.strength - g.demand >= cost);
    next.returning.progress = donor ? progress + 1 : 0;
    next.record.at(-1).rescue = { target, cost, donated:!!donor, progress:next.returning.progress };
    if (next.returning.progress >= 2) {
      next.nodes[target].merged = false;
      next.nodes[target].falls = RULES.falls - 1;
      next.returned = (s.returned || 0) + 1;
      next.returning = null;
      next.record.at(-1).rescued = target;
    }
  }
  function pulse(s, input = {}) {
    if (s.edge < s.links.length) throw Error('Insufficient edge');
    const next = clone(s), boost = bonuses(s, input), groups = preview(s, boost);
    next.edge = Math.min(RULES.edgeCap, s.edge - s.links.length + (Object.keys(boost).length ? 1 : 0));
    for (const g of groups) if (!g.safe) for (const id of g.ids) {
      const n = next.nodes[id]; n.falls++; n.merged = n.falls >= (s.cfg.lesson === 1 ? 1 : RULES.falls);
    }
    next.links = next.links.filter(([a, b]) => !next.nodes[a].merged && !next.nodes[b].merged);
    next.record.push({ groups, boost, paid:s.links.length });
    advanceReturn(s, next, boost, groups); next.beat++;
    return next;
  }
  // A deadline never borrows reserve or chooses a favoured thread for the player.
  // If the current network is unaffordable, all its threads fail for this hit.
  function expire(s, input = {}) {
    const prepared = clone(s), broken = s.edge < s.links.length ? s.links.length : 0;
    if (broken) prepared.links = [];
    const next = pulse(prepared, input);
    next.record.at(-1).broken = broken;
    return next;
  }
  const decisionSeconds = c => c.version===7?c.challenge.seconds:c.lesson > 0 && c.lesson < 5 ? 0 : c.lesson === 5 ? 40 : 24;
  const linkLimit = s => s.cfg.lesson === 1 ? 0 : Math.max(0, Math.min(s.cfg.version===7?s.cfg.challenge.links:RULES.linkCap,s.edge,s.nodes.filter(n=>!n.merged).length-1));
  const supportLimit = s => Math.min(s.cfg.version===7?s.cfg.challenge.supports:s.cfg.lesson===1?1:RULES.supportCap,s.nodes.filter(n=>!n.merged).length);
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
    return won(s) && understoodSums && (s.cfg.lesson !== 2 || s.linked) && (s.cfg.lesson !== 4 || s.cut);
  }
  // Small teaching puzzles only. Return a suggestion, never silently change the player's plan.
  // Minimise paid threads, then edits to the current plan. A normal circle has no auto-solver.
  function teachingPlan(s) {
    if (!s.cfg.lesson || s.nodes.length > 5) return null;
    const alive = s.nodes.filter(n => !n.merged).map(n => n.id), pairs = [];
    for (let a = 0; a < alive.length; a++) for (let b = a + 1; b < alive.length; b++) pairs.push([alive[a], alive[b]]);
    const supports = s.cfg.lesson === 1 || s.cfg.lesson === 5 ? [null, ...alive] : [null];
    let best = null, score = Infinity;
    function visit(links, from) {
      const trial = { ...s, links };
      for (const support of supports) {
        const boost = support === null ? {} : { [support]:1 };
        const held = preview(trial, boost).filter(g => g.safe).reduce((n,g) => n + g.ids.length, 0);
        if (held < goal(s.cfg)) continue;
        const edits = links.filter(([a,b]) => !connected(s,a,b)).length + s.links.filter(([a,b]) => !connected(trial,a,b)).length;
        const cost = links.length * 100 + edits * 3 + (support === null ? 0 : 1);
        if (cost < score) { best = { links:clone(links), support }; score = cost; }
      }
      if (links.length >= Math.min(s.cfg.version===7?s.cfg.challenge.links:RULES.linkCap,s.edge)) return;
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
  const api = { RULES, clamp, clone, random, seededOrder, baseline, dateSeed, config, validate, create, loads, intervals, goal, connected, components, toggle, tapGrade, bonuses, preview, rescueCost, requestReturn, pulse, expire, decisionSeconds, linkLimit, supportLimit, survivors, won, canStillReachGoal, outcome, taught, teachingPlan, encode, decode };
  if (typeof module !== 'undefined') module.exports = api; else root.SunThreads = api;
})(globalThis);
