const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');const base=root;
 const f=path.resolve(base,'.'+decodeURIComponent(u.pathname));
 if(!f.startsWith(base+'/')){res.writeHead(403);res.end();return;}
 fs.readFile(f,(e,b)=>{if(e){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.mp3':'audio/mpeg','.woff2':'font/woff2','.jpg':'image/jpeg'})[path.extname(f)]||'application/octet-stream');res.end(b);});
});
class CDP{
 constructor(ws){this.ws=ws;this.id=0;this.pending=new Map();this.errors=[];ws.addEventListener('message',e=>{const v=JSON.parse(e.data);if(v.method==='Runtime.exceptionThrown')this.errors.push(v.params.exceptionDetails);if(this.pending.has(v.id)){const [r,j,t]=this.pending.get(v.id);clearTimeout(t);this.pending.delete(v.id);v.error?j(Error(JSON.stringify(v.error))):r(v.result||{});}});}
 call(method,params={}){return new Promise((r,j)=>{const id=++this.id;const t=setTimeout(()=>{this.pending.delete(id);j(Error('Timeout '+method));},45000);this.pending.set(id,[r,j,t]);this.ws.send(JSON.stringify({id,method,params}));});}
 async js(expression,userGesture=false){const r=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result?.value;}
 async until(expr){for(let i=0;i<360;i++){try{if(await this.js(expr))return;}catch{}await sleep(80);}throw Error('Not ready: '+expr);}
}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'iqj-black-sun-browser-'));
 const chrome=cp.spawn(process.env.CHROME_BIN || '/usr/bin/google-chrome-stable',['--headless','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--disable-default-apps','--no-default-browser-check','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',detached:true});
 let c;
 try{
  const active=path.join(profile,'DevToolsActivePort');for(let i=0;i<150&&!fs.existsSync(active);i++)await sleep(100);
  const port=fs.readFileSync(active,'utf8').split('\n')[0];
  const target=await(await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})).json();
  const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});c=new CDP(ws);
  await c.call('Page.enable');await c.call('Runtime.enable');await c.call('Network.enable');await c.call('Network.setBlockedURLs',{urls:['https://*']});await c.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  async function nav(p){console.log('OPEN',p);await c.call('Page.navigate',{url:base+p});await c.until(`location.pathname===${JSON.stringify(p.split('?')[0])} && document.readyState==='complete'`);}
  const js=expression=>c.js(expression);
  const rect=selector=>js(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
  async function touch(p,type='touchStart'){await c.call('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:p.x,y:p.y,id:1}]});}
  async function tap(p){await touch(p);await touch(p,'touchEnd');}
  async function drag(a,b){const x=await rect('.bead[data-id="'+a+'"]'),y=await rect('.bead[data-id="'+b+'"]');await touch(x);for(let i=1;i<=5;i++)await touch({x:x.x+(y.x-x.x)*i/5,y:x.y+(y.y-x.y)*i/5},'touchMove');await touch(y,'touchEnd');}
  async function menu(){await js('document.querySelector("#menu-toggle").click()');}
  async function load(cfg){await menu();await js(`document.querySelector('#code').value=SunThreads.encode(${JSON.stringify(cfg)});document.querySelector('#load').click()`);}
  async function configurePlan(plan){
    const edits=await js(`(()=>{const wanted=${JSON.stringify(plan.links)};return [...document.querySelectorAll('#threads g')].filter(el=>!wanted.some(p=>p.join(':')===el.dataset.link)).map(el=>el.dataset.link);})()`);
    for(const pair of edits)await js(`document.querySelector('#threads g[data-link="${pair}"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);
    for(const [a,b]of plan.links){
      if(await js(`!!document.querySelector('#threads g[data-link="${a}:${b}"]')`))continue;
      for(const id of [a,b])await js(`document.querySelector('.bead[data-id="${id}"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',shiftKey:true,bubbles:true}))`);
    }
    await js('[...document.querySelectorAll(".bead.selected")].forEach(el=>el.click())');
    if(plan.support!==null)await js(`document.querySelector('.bead[data-id="${plan.support}"]').click()`);
  }
  async function ending(){await c.until('!document.querySelector("#ending").hidden');await c.until('!document.querySelector("#reward").textContent.includes("Saving")');
    assert.ok(await js('(()=>{const b=document.querySelector("#next"),r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("#next")===b;})()'));
  }
  async function data(){return js('JivaProfile.browserStore().read()');}
  async function complete(){
    if(await js('document.querySelector("#play").textContent==="Begin"'))await js('document.querySelector("#play").click()');
    for(let i=0;i<14;i++){
      await c.until('!document.querySelector("#ending").hidden||!document.querySelector("#play").hidden&&document.querySelector("#play").textContent==="Pulse"');
      if(await js('!document.querySelector("#ending").hidden')){await ending();return;}
      await js('document.querySelector("#play").click()');
    }
    throw Error('circle did not complete');
  }
  async function layout(width,height){
    await c.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000});await sleep(100);
    assert.ok(await js('document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1'));
    assert.ok(await js('(()=>{const r=document.querySelector("#arena").getBoundingClientRect();return Math.abs(r.width-r.height)<1&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight-20;})()'), JSON.stringify({width,height,arena:await js('document.querySelector("#arena").getBoundingClientRect().toJSON()')}));
    await readableNumbers();
  }
  async function readableNumbers(){
    if(!await js('document.querySelector("#arena").classList.contains("playing-circle")'))return;
    const issues=await js(`(()=>{const sun=document.querySelector('#play').getBoundingClientRect(),cx=sun.x+sun.width/2,cy=sun.y+sun.height/2,r=sun.width/2;const rect=el=>{const t=document.createRange();t.selectNodeContents(el);return t.getBoundingClientRect();};return [...document.querySelectorAll('.bead:not(.merged)')].flatMap(b=>{const d=rect(b.querySelector('.demand')),s=rect(b.querySelector('.strength'));const dx=Math.max(d.left-cx,0,cx-d.right),dy=Math.max(d.top-cy,0,cy-d.bottom);return [{id:b.dataset.id,text:b.querySelector('.demand').textContent,sun:Math.hypot(dx,dy)-r,own:Math.min(d.right,s.right)-Math.max(d.left,s.left)>0&&Math.min(d.bottom,s.bottom)-Math.max(d.top,s.top)>0}].filter(x=>x.sun<2||x.own);});})()`);
    assert.deepEqual(issues,[],'number overlap: '+JSON.stringify(issues));
  }
  await c.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await nav('/game.html?lang=en');await c.until('document.querySelectorAll(".bead").length===2');
  assert.equal(await js('document.querySelector("#play").disabled'),true);
  assert.equal(await js('document.querySelector("#support-limit .tool-available").textContent'),'1');
  assert.equal(await js('document.querySelector("#rhythm-option").checked'),false);
  for(const [width,height]of[[1360,1000],[390,844],[320,568],[844,390]])await layout(width,height);
  await layout(390,844);
  await js('document.querySelector("#profile-open").click()');
  assert.equal(await js('document.querySelectorAll("#rank-list li").length'),64);
  assert.equal(await js('document.querySelector("#challenge-detail")'),null);
  assert.ok(await js('document.querySelector("#profile-emblem").getAttribute("src").startsWith("rank/")'));
  await js('document.querySelector("#jiva-name").value="Misha";document.querySelector("#profile-form").requestSubmit()');
  await c.until('document.querySelector("#profile-status").textContent==="Name saved"');
  assert.equal((await data()).name,'Misha');assert.ok(await js('document.cookie.includes("iqj_jiva_profile=")'));
  await js('document.querySelector("#profile-close").click()');
  await tap(await rect('.bead[data-id="0"]'));assert.equal(await js('document.querySelector("#play").disabled'),false);
  assert.ok(await js('document.querySelector("#coach").textContent.includes("holds itself")'));
  // A single-choice lesson behaves as a radio choice rather than trapping a wrong selection.
  await tap(await rect('.bead[data-id="1"]'));assert.equal(await js('document.querySelectorAll(".bead.selected").length'),1);
  await tap(await rect('.bead[data-id="0"]'));await js('document.querySelector("#play").click()');await ending();
  assert.equal((await data()).xp,0);assert.ok(await js('document.querySelector("#ending-text").textContent.includes("red one received no help")'));
  assert.equal(await js('[...document.querySelectorAll("#ending button")].filter(b=>!b.hidden).length'),1);
  await js('document.querySelector("#next").click()');await tap(await rect('.bead[data-id="1"]'));
  await js('document.querySelector("#play").click()');await ending();
  assert.equal(await js('document.querySelector("#ending-title").textContent'),'It worked');
  assert.equal((await data()).xp,1);assert.ok(await js('document.querySelector("#reward").textContent.includes("+1 experience")'));
  await js('document.querySelector("#retry").click()');await tap(await rect('.bead[data-id="1"]'));await js('document.querySelector("#play").click()');await ending();assert.equal((await data()).xp,1);
  console.log('PASS: meaningful first choice, wrong/right consequences, radio selection, one-time tutorial experience, profile naming and cookie storage.');
  await js('document.querySelector("#next").click()');await drag(0,1);
  assert.deepEqual(c.errors,[], 'creating a thread must not interrupt rendering');
  assert.ok(await js(`(()=>{const g=document.querySelector('#threads g');if(!g)return false;const line=g.querySelector('.line'),style=getComputedStyle(line);return g.querySelector('title').textContent.length>0&&g.querySelectorAll('path').length===4&&line.getTotalLength()>0&&style.stroke!=='none'&&Number(style.opacity)>0;})()`), 'lesson 2 thread is complete and visible');
  assert.ok(await js('document.querySelectorAll("#sums .sum").length>0'));await js('document.querySelector("#play").click()');await ending();assert.equal((await data()).xp,2);
  const identity=(await data()).id;
  await nav('/game.html?lang=en');await c.until('document.querySelector("#profile-name").textContent==="Misha"');
  assert.equal((await data()).id,identity);assert.equal((await data()).xp,2);
  await load({version:6,seed:'reward-round',lesson:0,count:8,beats:6});
  for(const [width,height]of[[1360,1000],[390,844],[320,568],[844,390]])await layout(width,height);
  await layout(1920,1000);
  assert.ok(await js('(()=>{const h=document.querySelector("#hud").getBoundingClientRect(),a=document.querySelector("#arena").getBoundingClientRect();return h.bottom<=a.top;})()'));
  const desktopShot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-game-desktop.png',Buffer.from(desktopShot.data,'base64'));
  await layout(390,844);
  assert.equal(await js('document.querySelector("#edge")'),null);
  assert.equal(await js('document.querySelectorAll("#world-sky circle").length'),48);
  assert.equal(await js('document.querySelectorAll("#world-dust circle").length'),28);
  assert.equal(await js('document.querySelectorAll("#world-field circle").length'),2);
  assert.equal(await js('getComputedStyle(document.querySelector(".dust-orbit")).animationName'),'none');
  assert.ok(await js('document.querySelector("#profile-xp i").style.transform.startsWith("scaleX")'));
  assert.ok(await js('[...document.querySelectorAll(".bead")].every(b=>b.getBoundingClientRect().width>=44)'));
  assert.equal(await js('document.querySelector("#survival-value").textContent'),'8');
  assert.equal(await js('document.querySelector("#loss-value").textContent'),'2');
  assert.equal(await js('document.querySelector("#turn-value").textContent'),'Turn 1 of 6');
  assert.equal(await js('document.querySelector("#link-limit .tool-available").textContent'),'4');
  assert.equal(await js('document.querySelector("#support-limit .tool-available").textContent'),'2');
  assert.equal(await js('document.querySelectorAll(".bead.selected").length'),0);
  assert.ok(await js('getComputedStyle(document.querySelector(".lesson-heading")).display==="none"'));
  assert.ok(await js('(()=>{const a=document.querySelector("#arena").getBoundingClientRect(),t=document.querySelector("#limits").getBoundingClientRect();return t.top>=a.bottom;})()'));

  assert.equal(await js('document.querySelector("#play").textContent'),'Begin');
  assert.equal(await js('document.querySelector("#center-label").textContent'),'');
  assert.ok(await js('getComputedStyle(document.querySelector(".bead .meaning")).display==="none"'));
  assert.ok(await js('getComputedStyle(document.querySelector("#decision-clock")).fontSize.replace("px","")>=17'));
  assert.ok(await js('Array.from(document.querySelectorAll(".demand")).every(e=>/^[▲▼•] [+-]?\\d+$/.test(e.textContent))'));
  assert.equal(await js('document.querySelectorAll(".bead .falls i").length'),16);
  const gameShot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-game-layout.png',Buffer.from(gameShot.data,'base64'));
  assert.equal(await js('document.querySelector("#decision-clock").hidden'),true);
  await js('document.querySelector("#play").focus()');
  assert.equal(await js('document.activeElement.id'),'play');
  await c.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await c.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  assert.equal(await js('document.querySelector("#decision-clock").hidden'),false,JSON.stringify(await js('({play:document.querySelector("#play").textContent,errors:window.errors})')));
  assert.equal(await js('document.querySelector("#pulse-ring").getAttribute("r")'),'292');
  await tap(await rect('.bead[data-id="1"]'));await tap(await rect('.bead[data-id="4"]'));
  assert.equal(await js('document.querySelectorAll(".bead.selected").length'),2);
  assert.equal(await js('document.querySelector("#support-limit .tool-available").textContent'),'0');
  await tap(await rect('.bead[data-id="1"]'));await tap(await rect('.bead[data-id="4"]'));
  await drag(0,4);
  assert.equal(await js('document.querySelectorAll("#sums .sum").length'),0);
  assert.ok(await js('(()=>{const b=document.querySelector("#play"),r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b;})()'));
  // A committed link persists without upkeep, but cutting it does not refund stock.
  await tap(await rect('#play'));await c.until('!document.querySelector("#play").hidden');
  assert.equal(await js('document.querySelectorAll("#threads .locked").length'),1);
  const committedStock=await js('document.querySelector("#link-limit .tool-available").textContent');
  await js('document.querySelector("#threads g").dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}))');
  assert.equal(await js('document.querySelector("#link-limit .tool-available").textContent'),committedStock);
  assert.ok(await js('document.querySelector("#feedback").textContent.includes("burned")'));
  await load({version:6,seed:'reward-round',lesson:0,count:8,beats:6});
  // A short test window exercises urgency without waiting through a real round.
  await js('window.originalSeconds=SunThreads.decisionSeconds;SunThreads.decisionSeconds=()=>5');
  const shortConfig={version:6,seed:'forecast-check',lesson:0,count:8,beats:6};
  await load(shortConfig);await js('document.querySelector("#play").click()');
  assert.ok(await js('document.querySelector("#arena").classList.contains("urgent")'));
  assert.ok(await js('document.querySelector("#decision-time").textContent.startsWith("! ")'));
  assert.equal(await js('getComputedStyle(document.querySelector("#pulse-ring")).animationName'),'none');
  await js('document.querySelector("#pause").click()');
  assert.equal(await js('getComputedStyle(document.querySelector(".dust-orbit")).animationPlayState'),'paused');
  const arc=await js('document.querySelector("#pulse-ring").style.strokeDasharray');await sleep(200);
  assert.equal(await js('document.querySelector("#pulse-ring").style.strokeDasharray'),arc);
  assert.equal(await js('document.querySelector("#cue-title").textContent'),'');
  await js('document.querySelector("#play").click()');await sleep(400);
  assert.ok(await js(`parseFloat(document.querySelector('#pulse-ring').style.strokeDasharray)<${parseFloat(arc)}`));
  await c.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  assert.equal(await js('getComputedStyle(document.querySelector("#pulse-ring")).animationName'),'deadline-breathe');
  assert.equal(await js('getComputedStyle(document.querySelector(".dust-orbit")).animationName'),'world-turn');
  const ringShot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-game-ring.png',Buffer.from(ringShot.data,'base64'));
  await c.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await js('document.querySelector("#play").click()');await c.until('document.querySelector("#play").textContent==="Pulse"&&!document.querySelector("#play").hidden');
  assert.ok(await js('document.querySelectorAll(".falls i:not(.filled)").length>0'));
  const alive=Number(await js('document.querySelector("#survival-value").textContent'));
  assert.equal(await js('document.querySelector("#loss-value").textContent'),String(Math.abs(alive-6)));
  await js('SunThreads.decisionSeconds=originalSeconds');
  await load({version:6,seed:'reward-round',lesson:0,count:8,beats:6});
  console.log('PASS: visible loss budget, fall health, draining/paused arc, urgency symbol and reduced motion.');
  const before=(await data()).xp;await complete();const normal=await data();
  assert.ok(normal.xp-before>=5&&normal.xp-before<=8);assert.equal(normal.rounds,1);
  await menu();assert.equal(await js('document.querySelector("#daily").disabled'),false);
  await js('document.querySelector("#daily").click()');await complete();const daily=await data();
  assert.ok([50,70,80].includes(daily.xp-normal.xp));assert.equal(daily.daily,await js('JivaProfile.day()'));assert.equal(daily.rounds,2);
  assert.equal(await js('document.querySelector("#retry").hidden'),true);
  await menu();assert.equal(await js('document.querySelector("#daily").disabled'),true);
  await js('document.querySelector("#menu-close").click();document.querySelector("#next").click()');
  await menu();await js('document.querySelector("#daily").dispatchEvent(new MouseEvent("click",{bubbles:true}))');assert.equal((await data()).xp,daily.xp);
  await js('document.querySelector("#menu-close").click()');
  console.log('PASS: profile reload, experience on completed circles, tenfold daily reward, same-day lock and no replay button bypass.');
  await js('localStorage.setItem("iqj-sun-decisions-v5",JSON.stringify({lesson:6,economyTutorial:1}))');
  await nav('/game.html?lang=en');await c.until('document.querySelector("#play") && !document.querySelector("#play").hidden');
  assert.equal((await data()).xp,daily.xp);await menu();assert.equal(await js('document.querySelector("#daily").disabled'),true);
  await js('document.querySelector("#menu-close").click()');
  console.log('PASS: reload after claimed daily starts a normal playable circle.');
  const tomorrow=await js('(()=>{const d=new Date();d.setDate(d.getDate()+1);return SunThreads.dateSeed(d);})()');
  await js(`JivaProfile.day=()=>${JSON.stringify(tomorrow)};SunThreads.dateSeed=()=>${JSON.stringify(tomorrow)}`);
  await menu();assert.equal(await js('document.querySelector("#daily").disabled'),false);
  await js('document.querySelector("#daily").click()');await complete();const nextDay=await data();
  assert.equal(nextDay.daily,tomorrow);assert.equal(nextDay.streak,2);assert.ok(await js('document.querySelector("#profile-open").getAttribute("aria-label").includes("Daily circle - consecutive days: 2")'));assert.equal(await js('document.querySelector("#daily-run")'),null);assert.ok(nextDay.xp>=100);assert.ok(await js('document.querySelector("#profile-rank").textContent!=="Spark I"'));
  await js('document.querySelector("#next").click();document.querySelector("#play").click();document.querySelector("#profile-open").click()');
  assert.equal(await js('document.querySelector("#decision-time").textContent'),'Paused');assert.equal(await js('document.querySelector("#cue-title").textContent'),'');const xp=(await data()).xp;await sleep(500);assert.equal((await data()).xp,xp);
  assert.ok(await js('document.querySelector("#rank-detail").textContent.includes("Experience")'));
  await js('document.querySelector("#profile-close").click()');
  assert.equal(await js('document.querySelector("#play").textContent'),'Resume');
  await menu();await js('document.querySelector("#language").click();document.querySelector("#menu-close").click();document.querySelector("#profile-open").click()');
  assert.equal(await js('document.querySelector("#profile-title").textContent'),'Твоя Джива');
  assert.equal(await js('document.querySelectorAll("#rank-list li").length'),64);
  const shot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-jiva-profile.png',Buffer.from(shot.data,'base64'));
  await js('document.querySelector("#profile-close").click()');
  // Fixture puts the existing profile one genuine win away from promotion.
  await js('(()=>{const p=JivaProfile.browserStore().read();p.skill={level:1,mastered:0,wins:2,losses:0,played:2};document.cookie="iqj_jiva_profile="+encodeURIComponent(JSON.stringify(p))+"; Path=/; SameSite=Lax";window.originalGenerate=SunChallenge.generate;SunChallenge.generate=(...args)=>(window.ratedConfig=originalGenerate(...args));})()');
  await menu();await js('document.querySelector("#new").click()');await c.until('window.ratedConfig?.version===8');
  const awardConfig=await js('window.ratedConfig');assert.equal(awardConfig.challenge.level,1);
  await js('document.querySelector("#play").click()');
  await js(`window.awardState=SunThreads.create(${JSON.stringify(awardConfig)})`);
  for(let beat=0;beat<6;beat++){
    await c.until('!document.querySelector("#play").hidden||!document.querySelector("#ending").hidden');
    assert.equal(await js('document.querySelector("#ending").hidden'),true);
    // Test-only constructive witness, matching the engine's balance regression.
    const plan=await js('SunThreads.witness(awardState.cfg,awardState.beat)');
    await configurePlan(plan);
    await js(`(()=>{const m=SunThreads,w=${JSON.stringify(plan)};for(const[a,b]of [...awardState.links])if(!w.links.some(([x,y])=>x===a&&y===b))awardState=m.toggle(awardState,a,b).state;for(const[a,b]of w.links)if(!m.connected(awardState,a,b))awardState=m.toggle(awardState,a,b).state;awardState=m.pulse(awardState,{[w.support]:1});})()`);
    await js('document.querySelector("#play").click()');
  }
  await ending();
  assert.equal(await js('document.querySelectorAll("#result-stars .result-star").length'),3);
  assert.equal((await data()).skill.level,2);assert.equal((await data()).skill.mastered,1);
  assert.ok(await js('JSON.parse(localStorage.getItem("iqj-sun-decisions-v5")).badges.includes("goal")'));
  if(await js('!document.querySelector("#lore-open").hidden'))await js('document.querySelector("#lore-open").click()');else await menu();
  assert.ok(await js('document.querySelectorAll("#collection .lore-entry").length>0'));
  await js('document.querySelector("#menu-close").click()');
  console.log('PASS: cosmetic result distinctions, persisted lore journal and visible two-day completion streak.');
  async function failCircle(){
    await js('document.querySelector("#play").click()');
    for(let step=0;step<12;step++){
      await c.until('!document.querySelector("#play").hidden||!document.querySelector("#ending").hidden');
      if(await js('!document.querySelector("#ending").hidden')){await ending();return;}
      await js('[...document.querySelectorAll(".bead.selected")].forEach(el=>el.click());document.querySelector("#play").click()');
    }
    throw Error('loss circle did not end');
  }
  await js('(()=>{const p=JivaProfile.browserStore().read();p.skill.losses=1;document.cookie="iqj_jiva_profile="+encodeURIComponent(JSON.stringify(p))+"; Path=/; SameSite=Lax";window.ratedConfig=null;})()');
  await menu();await js('document.querySelector("#new").click()');await c.until('window.ratedConfig?.challenge.level===2');
  await failCircle();assert.equal((await data()).skill.level,1);assert.equal((await data()).skill.mastered,1);
  const skillBeforePractice=(await data()).skill;
  await js('document.querySelector("#retry").click()');await failCircle();assert.deepEqual((await data()).skill,skillBeforePractice);
  await menu();await js('document.querySelector("#untimed").click();document.querySelector("#new").click()');
  await failCircle();assert.deepEqual((await data()).skill,skillBeforePractice);
  await menu();await js('document.querySelector("#untimed").click();document.querySelector("#menu-close").click()');
  console.log('PASS: real rated promotion/demotion, retained mastery, unrated retries and untimed practice.');
  // Optional rhythm has visual feedback only; the hit target stays stationary.
  await menu();await js('document.querySelector("#training").click()');
  await menu();await js('document.querySelector("#rhythm-option").click();document.querySelector("#menu-close").click()');
  await tap(await rect('.bead[data-id="1"]'));await js('document.querySelector("#play").click()');
  await c.until('document.querySelector("#play").classList.contains("ready")');await tap(await rect('#play'));
  assert.ok(await js('document.querySelector("#arena").classList.contains("perfect")'));
  assert.ok(await js('document.querySelector("#arena").classList.contains("chain")'));
  await ending();
  await menu();await js('document.querySelector("#rhythm-option").click();document.querySelector("#menu-close").click()');
  await js('window.oldWorldSeconds=SunThreads.decisionSeconds;SunThreads.decisionSeconds=()=>5');
  await load({version:6,seed:'world-clearance',lesson:0,count:8,beats:6});
  await js('document.querySelector("#play").click()');
  const supportBefore=await rect('.bead[data-id="0"]');await tap(await rect('.bead[data-id="2"]'));
  assert.deepEqual(await rect('.bead[data-id="0"]'),supportBefore);
  assert.ok(await js('(()=>{const a=document.querySelector("#arena").getBoundingClientRect(),cx=a.x+a.width/2,cy=a.y+a.height/2,r=292*a.width/600-3;return [...document.querySelectorAll(".bead .bonus:not(:empty)")].every(el=>{const b=el.getBoundingClientRect();return [[b.left,b.top],[b.right,b.top],[b.left,b.bottom],[b.right,b.bottom]].every(([x,y])=>Math.hypot(x-cx,y-cy)<r);});})()'));
  await c.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  const beforeOrb=await rect('.bead[data-id="2"]');await sleep(180);assert.deepEqual(await rect('.bead[data-id="2"]'),beforeOrb);
  const worldShot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-world-final.png',Buffer.from(worldShot.data,'base64'));
  await js('SunWorld.rank(63)');assert.equal(await js('document.querySelector("#arena").dataset.sunStyle'),'7');
  await js('SunThreads.decisionSeconds=oldWorldSeconds;document.querySelector("#pause").click()');
  console.log('PASS: Perfect/chain feedback, stationary touch targets, rank cosmetic and complete support-badge clearance.');
  const advanced=await js('SunChallenge.generate("layout-high",32)');advanced.count=12;advanced.challenge.goal=11;
  await load(advanced);for(const [w,h]of[[1360,1000],[390,844],[320,568],[844,390]])await layout(w,h);
  assert.equal(await js('document.querySelectorAll(".bead").length'),12);
  await layout(390,844);const adaptiveShot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-adaptive.png',Buffer.from(adaptiveShot.data,'base64'));
  // Real local MP3 playback, tutorial exclusion and settings persistence.
  await menu();await js('document.querySelector("#training").click()');
  assert.equal(await js('document.querySelector("#game-music").paused'),true);
  await menu();await js('document.querySelector("#sound").click();document.querySelector("#haptics").click();document.querySelector("#menu-close").click()');
  assert.equal(await js('JSON.parse(localStorage.getItem("iqj-sun-decisions-v5")).sound'),true);
  assert.equal(await js('document.querySelector("#game-music").paused'),true);
  await load({version:6,seed:'music',lesson:0,count:8,beats:6});
  assert.equal(await js('document.querySelector("#game-music").paused'),true);
  await tap(await rect('#play'));await c.until('!document.querySelector("#game-music").paused&&document.querySelector("#game-music").readyState>=2');
  assert.equal(await js('document.querySelector("#game-music").loop'),true);
  assert.equal(await js('document.querySelector("#game-music").volume'),.25);
  await menu();assert.equal(await js('document.querySelector("#game-music").paused'),true);
  await js('document.querySelector("#sound").click();document.querySelector("#menu-close").click()');
  await tap(await rect('#play'));assert.equal(await js('document.querySelector("#game-music").paused'),true);
  await js('(()=>{const p=JSON.parse(localStorage.getItem("iqj-sun-decisions-v5"));p.lesson=0;localStorage.setItem("iqj-sun-decisions-v5",JSON.stringify(p));})()');
  await nav('/game.html?lang=en');await c.until('document.querySelectorAll(".bead").length===2');
  assert.equal(await js('document.querySelector("#sound").checked'),false);
  assert.equal(await js('document.querySelector("#haptics").checked'),true);
  await menu();await js('document.querySelector("#sound").click();document.querySelector("#menu-close").click()');
  assert.equal(await js('document.querySelector("#game-music").paused'),true);
  await load({version:6,seed:'music-resume',lesson:0,count:8,beats:6});await tap(await rect('#play'));
  await c.until('!document.querySelector("#game-music").paused');
  await js('window.dispatchEvent(new Event("iqj:save"))');assert.equal(await js('document.querySelector("#game-music").paused'),true);
  await tap(await rect('#play'));await c.until('!document.querySelector("#game-music").paused');
  await menu();await js('document.querySelector("#training").click()');assert.equal(await js('document.querySelector("#game-music").paused'),true);
  console.log('PASS: local lunar MP3 playback, no tutorial/ready music, pause/native lifecycle, and saved mute/vibration after reload.');
  assert.deepEqual(c.errors,[]);
  console.log('PASS: next-day eligibility, slow rank advancement, profile pauses decisions, localized ranks and persistent daily claims.');
  await c.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await nav('/game.html?lang=en');await c.until('document.querySelectorAll(".bead").length>0');
  await menu();await js('document.querySelector("#rhythm-option").checked=false;document.querySelector("#rhythm-option").dispatchEvent(new Event("change"));document.querySelector("#menu-close").click()');
  await load({version:6,seed:'return-new:0',lesson:0,count:8,beats:6});
  assert.equal(await js('document.querySelector("#edge")'),null);
  await layout(320,568);await layout(390,844);
  // Restore an actually reachable five-survivor position with four saved supports.
  await js(`window.realPulse=SunThreads.pulse;window.failed=SunThreads.create(SunThreads.config('return-new:0'));for(const[a,b]of SunThreads.witness(failed.cfg).links)failed=SunThreads.toggle(failed,a,b).state;failed=realPulse(realPulse(failed));failed=SunThreads.toggle(failed,3,5).state;SunThreads.pulse=()=>{SunThreads.pulse=realPulse;return failed;}`);
  await js('document.querySelector("#play").click();document.querySelector("#play").click()');
  await c.until('document.querySelector("#play").textContent==="Pulse"&&!document.querySelector("#play").hidden');
  assert.equal(await js('document.querySelector("#survival-value").textContent'),'5');
  await js('document.querySelector("#rescue-open").click()');
  assert.equal(await js('document.querySelector("#rescue-dialog").open'),true);
  assert.ok(await js('document.querySelector("#rescue-help").textContent.includes("two consecutive")'));
  await js('[...document.querySelectorAll("#rescue-targets button")].find(b=>b.textContent.startsWith("Jiva 5 ")).click()');
  await js('document.querySelector("#play").click()');
  await tap(await rect('.bead[data-id="0"]'));await tap(await rect('.bead[data-id="7"]'));
  await js('document.querySelector("#play").click()');
  await c.until('document.querySelector("#play").textContent==="Pulse"&&!document.querySelector("#play").hidden');
  assert.ok(await js('document.querySelector("#rescue-open").textContent.includes("1 of 2")'));
  assert.equal(await js('document.querySelectorAll(".bead.selected").length'),0);
  await tap(await rect('.bead[data-id="0"]'));await tap(await rect('.bead[data-id="7"]'));
  await js('document.querySelector("#play").click()');
  await c.until('document.querySelector("#play").textContent==="Pulse"&&!document.querySelector("#play").hidden');
  assert.equal(await js('document.querySelector("#survival-value").textContent'),'6');
  assert.equal(await js(`document.querySelector('.bead[data-id="4"]').classList.contains("merged")`),false);
  for(const [w,h] of [[320,568],[390,844],[1360,1000],[844,390]])await layout(w,h);
  assert.deepEqual(c.errors,[]);
  console.log('PASS: mobile return dialog, paused planning, two donations, visible revival and responsive layout.');
  await load({version:8,seed:'lesson:5',lesson:5,count:5,beats:2});
  assert.equal(await js('document.querySelector("#support-limit .tool-available").textContent'),'0');
  await drag(0,1);
  assert.equal(await js('document.querySelectorAll("#threads .draft").length'),1);
  assert.equal(await js('document.querySelector("#support-limit .tool-growth").textContent'),'+2');
  await js('document.querySelector("#play").click()');await c.until('!document.querySelector("#play").hidden');
  assert.equal(await js('document.querySelectorAll("#threads .locked").length'),1);
  assert.equal(await js('document.querySelector("#link-limit .tool-growth").hidden'),false);
  assert.equal(await js('document.querySelector("#support-limit .tool-available").textContent'),'2');
  await layout(320,568);await layout(390,844);
  await js('document.querySelector("#play").click()');await ending();
  assert.equal(await js('document.querySelector("#ending-title").textContent'),'It worked');
  console.log('PASS: generation lesson, draft/committed distinction, ghost income and empty selections after spending.');
  await load({version:8,seed:'lesson:6',lesson:6,count:5,beats:3});
  await js('document.querySelector("#play").click()');
  for(let turn=0;turn<3;turn++){
    await c.until('!document.querySelector("#play").hidden');
    const plan=await js(`SunThreads.witness(SunThreads.config('lesson:6',6),${turn})`);
    await configurePlan(plan);await js('document.querySelector("#play").click()');
  }
  await ending();assert.equal(await js('document.querySelector("#ending-title").textContent'),'It worked');
  assert.deepEqual(c.errors,[]);
  console.log('PASS: final sixth lesson, persistent paid edits and resource-funded progression.');
  for(const lesson of [3,4]){
    const cfg=await js(`SunThreads.config('lesson:'+${lesson},${lesson})`);
    await load(cfg);
    const plan=await js(`SunThreads.teachingPlan(SunThreads.create(${JSON.stringify(cfg)}))`);
    await configurePlan(plan);
    await js('document.querySelector("#play").click()');await ending();
    assert.equal(await js('document.querySelector("#ending-title").textContent'),'It worked');
  }
  assert.deepEqual(c.errors,[]);
  console.log('PASS: lessons 3 and 4, multi-link rendering and committed-thread cutting.');

 } finally {if(c?.errors.length)console.error('Browser exceptions:',JSON.stringify(c.errors));c?.ws.close();try{process.kill(-chrome.pid,'SIGTERM');}catch{}server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
