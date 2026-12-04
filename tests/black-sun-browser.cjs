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
  async function ending(){await c.until('!document.querySelector("#ending").hidden');await c.until('!document.querySelector("#reward").textContent.includes("Saving")');
    assert.ok(await js('(()=>{const b=document.querySelector("#next"),r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("#next")===b;})()'));
  }
  async function data(){return js('JivaProfile.browserStore().read()');}
  async function complete(){
    if(await js('document.querySelector("#play").textContent==="Begin"'))await js('document.querySelector("#play").click()');
    for(let i=0;i<14;i++){
      await c.until('!document.querySelector("#ending").hidden||!document.querySelector("#play").hidden&&document.querySelector("#play").textContent==="Apply plan"');
      if(await js('!document.querySelector("#ending").hidden')){await ending();return;}
      await js('document.querySelector("#play").click()');
    }
    throw Error('circle did not complete');
  }
  async function layout(width,height){
    await c.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000});await sleep(100);
    assert.ok(await js('document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1'));
    assert.ok(await js('(()=>{const r=document.querySelector("#arena").getBoundingClientRect();return Math.abs(r.width-r.height)<1&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight-20;})()'), JSON.stringify({width,height,arena:await js('document.querySelector("#arena").getBoundingClientRect().toJSON()')}));
  }
  await c.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await nav('/game.html?lang=en');await c.until('document.querySelectorAll(".bead").length===2');
  assert.equal(await js('document.querySelector("#play").disabled'),true);
  assert.equal(await js('document.querySelector("#support-limit").textContent'),'Boost 0/1');
  assert.equal(await js('document.querySelector("#rhythm-option").checked'),false);
  for(const [width,height]of[[1360,1000],[390,844],[320,568],[844,390]])await layout(width,height);
  await layout(390,844);
  await js('document.querySelector("#profile-open").click()');
  assert.equal(await js('document.querySelectorAll("#rank-list li").length'),64);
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
  await js('document.querySelector("#next").click()');await drag(0,1);await js('document.querySelector("#play").click()');await ending();assert.equal((await data()).xp,2);
  const identity=(await data()).id;
  await nav('/game.html?lang=en');await c.until('document.querySelector("#profile-name").textContent==="Misha"');
  assert.equal((await data()).id,identity);assert.equal((await data()).xp,2);
  await load({version:6,seed:'reward-round',lesson:0,count:8,beats:6});
  for(const [width,height]of[[1360,1000],[390,844],[320,568],[844,390]])await layout(width,height);
  await layout(1920,1000);
  assert.ok(await js('(()=>{const h=document.querySelector("#hud").getBoundingClientRect(),a=document.querySelector("#arena").getBoundingClientRect();return h.left>=a.right;})()'));
  const desktopShot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-game-desktop.png',Buffer.from(desktopShot.data,'base64'));
  await layout(390,844);
  assert.equal(await js('document.querySelectorAll(".stat:not([hidden])").length'),5);
  assert.ok(await js('new Set([...document.querySelectorAll(".stat:not([hidden])")].map(e=>e.clientHeight)).size===1'));
  assert.equal(await js('document.querySelector("#play").textContent'),'Begin');
  assert.equal(await js('document.querySelector("#center-label").textContent'),'');
  assert.ok(await js('getComputedStyle(document.querySelector(".bead .meaning")).display==="none"'));
  assert.ok(await js('getComputedStyle(document.querySelector("#decision-clock")).fontSize.replace("px","")>=17'));
  assert.ok(await js('Array.from(document.querySelectorAll(".demand")).every(e=>/^\\d+$/.test(e.textContent))'));
  const gameShot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-game-layout.png',Buffer.from(gameShot.data,'base64'));
  assert.ok(await js('(()=>{const t=document.querySelector("#decision-clock").getBoundingClientRect(),a=document.querySelector("#arena").getBoundingClientRect();return t.top>=a.bottom&&t.width>innerWidth*.8&&/^\\d+$/.test(document.querySelector("#decision-time").textContent);})()'));
  await js('document.querySelector("#play").click()');await drag(0,4);
  assert.ok(await js('(()=>{const b=document.querySelector("#play"),r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b;})()'));
  // Force reserve exhaustion after this hit, as can happen across real contractions.
  await js('window.originalPulse=SunThreads.pulse;SunThreads.pulse=(...args)=>{const s=originalPulse(...args);s.edge=0;return s;}');
  await tap(await rect('#play'));await c.until('document.querySelector("#play").textContent==="Remove threads"');
  await js('SunThreads.pulse=originalPulse');await tap(await rect('#play'));
  assert.equal(await js('document.querySelector("#link-limit").textContent'),'Threads 0/0');
  await load({version:6,seed:'reward-round',lesson:0,count:8,beats:6});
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
  await js('localStorage.setItem("iqj-sun-decisions-v5",JSON.stringify({lesson:5}))');
  await nav('/game.html?lang=en');await c.until('document.querySelector("#play") && !document.querySelector("#play").hidden');
  assert.equal((await data()).xp,daily.xp);await menu();assert.equal(await js('document.querySelector("#daily").disabled'),true);
  await js('document.querySelector("#menu-close").click()');
  console.log('PASS: reload after claimed daily starts a normal playable circle.');
  const tomorrow=await js('(()=>{const d=new Date();d.setDate(d.getDate()+1);return SunThreads.dateSeed(d);})()');
  await js(`JivaProfile.day=()=>${JSON.stringify(tomorrow)};SunThreads.dateSeed=()=>${JSON.stringify(tomorrow)}`);
  await menu();assert.equal(await js('document.querySelector("#daily").disabled'),false);
  await js('document.querySelector("#daily").click()');await complete();const nextDay=await data();
  assert.equal(nextDay.daily,tomorrow);assert.ok(nextDay.xp>=100);assert.ok(await js('document.querySelector("#profile-rank").textContent!=="Spark I"'));
  await js('document.querySelector("#next").click();document.querySelector("#play").click();document.querySelector("#profile-open").click()');
  assert.equal(await js('document.querySelector("#decision-time").textContent'),'Paused');assert.equal(await js('document.querySelector("#cue-title").textContent'),'');const xp=(await data()).xp;await sleep(500);assert.equal((await data()).xp,xp);
  assert.ok(await js('document.querySelector("#rank-detail").textContent.includes("Experience")'));
  await js('document.querySelector("#profile-close").click()');
  assert.equal(await js('document.querySelector("#play").textContent'),'Resume');
  await menu();await js('document.querySelector("#language").click();document.querySelector("#menu-close").click();document.querySelector("#profile-open").click()');
  assert.equal(await js('document.querySelector("#profile-title").textContent'),'Твоя Джива');
  assert.equal(await js('document.querySelectorAll("#rank-list li").length'),64);
  const shot=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/iqj-jiva-profile.png',Buffer.from(shot.data,'base64'));
  assert.deepEqual(c.errors,[]);
  console.log('PASS: next-day eligibility, slow rank advancement, profile pauses decisions, localized ranks and persistent daily claims.');
 } finally {c?.ws.close();try{process.kill(-chrome.pid,'SIGTERM');}catch{}server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
