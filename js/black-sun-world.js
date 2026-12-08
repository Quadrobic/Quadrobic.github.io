/* Decorative world layer. No clocks, game rules, input targets or saved state. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const make=(tag,attrs={})=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);return el;};
  function init() {
    const defs=make('defs');
    function gradient(id,stops) {
      const el=make('radialGradient',{id});
      for(const [offset,color,opacity=1] of stops)el.append(make('stop',{offset,'stop-color':color,'stop-opacity':opacity}));
      defs.append(el);
    }
    gradient('world-depth', [['0%','#49373d'],['32%','#292333'],['68%','#141723'],['91%','#0a0d16'],['100%','#080a12',0]]);
    gradient('world-solar-light', [['0%','#f4c48a',.2],['40%','#bb8369',.1],['100%','#b385a0',0]]);
    const field=make('g',{id:'world-field','aria-hidden':'true'});
    field.append(make('circle',{cx:300,cy:300,r:279,fill:'url(#world-depth)'}),
      make('circle',{cx:300,cy:300,r:190,fill:'url(#world-solar-light)'}));
    const dust=make('g',{id:'world-dust','aria-hidden':'true'});
    for(let layer=0;layer<2;layer++){
      const group=make('g',{'class':'dust-orbit dust-orbit-'+layer});
      for(let i=0;i<14;i++){
        const angle=(i*137.51+layer*47)*Math.PI/180,r=115+(i*37+layer*53)%145;
        group.append(make('circle',{cx:300+Math.cos(angle)*r,cy:300+Math.sin(angle)*r,
          r:i%5===0?1.1:.65,opacity:.13+(i%4)*.05}));
      }
      dust.append(group);
    }
    const corona=make('g',{id:'world-corona','aria-hidden':'true'});
    for(const [radius,start,length] of [[108,20,108],[118,168,74],[130,275,36]]){
      const point=a=>[300+Math.cos(a*Math.PI/180)*radius,300+Math.sin(a*Math.PI/180)*radius];
      const a=point(start),b=point(start+length);
      corona.append(make('path',{d:`M${a} A${radius},${radius} 0 0 1 ${b}`}));
    }
    const sky=make('g',{id:'world-sky','aria-hidden':'true'}),band=make('g',{id:'world-band','aria-hidden':'true'});
    for(let i=0;i<48;i++)sky.append(make('circle',{cx:(i*137.51)%600,cy:(i*i*43.17)%600,r:i%7===0?1.2:.6,opacity:.15+i%4*.07}));
    for(let i=0;i<72;i++){
      const a=i*Math.PI/36,r=i%6===0?280:284;
      band.append(make('line',{x1:300+Math.cos(a)*r,y1:300+Math.sin(a)*r,x2:300+Math.cos(a)*288,y2:300+Math.sin(a)*288}));
    }
    band.append(make('circle',{cx:300,cy:300,r:279,fill:'none',opacity:'.3'}));
    band.append(make('circle',{cx:300,cy:300,r:271,fill:'none','class':'band-inlay'}));
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      band.append(make('circle',{cx:300+Math.cos(angle)*276,cy:300+Math.sin(angle)*276,r:1.4,fill:'currentColor',stroke:'none'}));
    }
    const beats=make('g',{id:'world-beats','aria-hidden':'true'});
    $('web').prepend(defs,field,sky,dust,corona,band,beats);
  }
  function rank(index) {
    $('arena').style.setProperty('--sun-hue',String(35+index*2.4));
    $('arena').style.setProperty('--rank-glow',String(.2+index/63*.35));
    $('arena').dataset.sunStyle=Math.floor(index/8);
  }
  function progress(beat,total) {
    const el=$('world-beats');
    if(el.children.length!==total){el.replaceChildren();for(let i=0;i<total;i++){
      const a=Math.PI/2+(i+.5)*Math.PI*2/total;
      el.append(make('circle',{cx:300+Math.cos(a)*278,cy:300+Math.sin(a)*278,r:2.4}));
    }}
    for(let i=0;i<total;i++)el.children[i].classList.toggle('passed',i<beat);
  }
  function strand(a,b) {
    const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)||1;
    return `M${a.x},${a.y} Q${(a.x+b.x)/2-dy/length*12},${(a.y+b.y)/2+dx/length*12} ${b.x},${b.y}`;
  }
  function feedback(kind,a,b) {
    const el=$('thread-flare');el.getAnimations().forEach(a=>a.cancel());
    el.style.left=(a.x+b.x)/12+'%';el.style.top=(a.y+b.y)/12+'%';
    el.dataset.kind=kind;
    el.animate(reduce.matches?[{opacity:.8},{opacity:0}]:[
      {opacity:1,transform:'translate(-50%,-50%) scale(.3)'},
      {opacity:0,transform:`translate(-50%,-50%) scale(${kind==='invalid'?1.2:2.8})`}
    ],{duration:reduce.matches?120:480,easing:'ease-out'});
  }
  function pulse(previous,current) {
    if(reduce.matches)return;
    if(current.nodes.filter(n=>n.falls>previous.nodes[n.id].falls).length>=3)
      $('scene').animate([{transform:'translate(0)'},{transform:'translate(-2px,1px)'},{transform:'translate(2px,-1px)'},{transform:'translate(0)'}],{duration:180});
    $('play').animate([{filter:'brightness(2)',boxShadow:'0 0 55px #eed09a66'},{filter:'brightness(1)'}],{duration:550});
    for(const node of current.nodes){
      const el=$('beads').children[node.id],fell=node.falls>previous.nodes[node.id].falls;
      el.animate([{filter:fell?'brightness(.55)':'brightness(1.9)'},{filter:'brightness(1)'}],{duration:550});
    }
  }
  // Cosmetic distinctions inspect completed records; they award no XP or power.
  function distinctions(s,goal) {
    if(s.cfg.lesson||s.cfg.beats<(s.cfg.challenge?4:6)||s.beat<s.cfg.beats&&s.nodes.some(n=>!n.merged))return [];
    const alive=s.nodes.filter(n=>!n.merged).length,out=[];
    if(alive<goal)return out;
    if(alive===s.nodes.length)out.push('whole');
    if(alive>=goal)out.push('goal');
    if(s.record.some(hit=>hit.paid>0)&&s.record.every(hit=>!hit.broken&&hit.groups.filter(g=>g.ids.length>1).every(g=>g.safe)))out.push('threads');
    return out;
  }
  window.SunWorld={init,rank,progress,strand,feedback,pulse,distinctions};
})();
