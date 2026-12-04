'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/reader-controls.js'),'utf8');
function reader(url,blocked=false){
 const button=new EventTarget(),music=new EventTarget(),window=new EventTarget();
 const attrs={};button.title='Sound';button.classList={toggle(){}};
 button.getAttribute=k=>attrs[k];button.setAttribute=(k,v)=>attrs[k]=v;
 music.src='audio/alquadro.mp3';music.paused=true;music.plays=0;
 music.getAttribute=k=>music[k];
 music.play=()=>{music.plays++;if(blocked)return Promise.reject(Object.assign(new Error('Autoplay'),{name:'NotAllowedError'}));music.paused=false;music.dispatchEvent(new Event('play'));return Promise.resolve();};
 music.pause=()=>{music.paused=true;music.dispatchEvent(new Event('pause'));};
 const history={replaceState(state,unused,href){this.href=href;}};
 const document={documentElement:{lang:'en'},getElementById:id=>({'sound-toggle':button,'return-music':music}[id]||null)};
 vm.runInNewContext(source,{document,window,location:new URL(url),history,URL});
 return {button,music,window,history,unblock(){blocked=false;}};
}
test('the explicit arrival starts sap without session storage or a time limit',()=>{
 const r=reader('https://reader.test/index.en.html?music=sap&other=1#chapter');
 assert.equal(r.music.src,'audio/sap.mp3');assert.equal(r.music.plays,1);
 assert.equal(r.history.href,'https://reader.test/index.en.html?other=1#chapter');
 r.button.dispatchEvent(new Event('click'));assert.equal(r.music.paused,true);
 r.button.dispatchEvent(new Event('click'));assert.equal(r.music.paused,false);
 r.window.dispatchEvent(new Event('reading:return'));assert.equal(r.music.src,'audio/alquadro.mp3');
});
test('ordinary visits and non-treatise pages never request sap',()=>{
 for(const path of ['/index.html','/index.en.html','/yard.html?music=sap'])assert.equal(reader('https://reader.test'+path).music.plays,0);
});
test('browser autoplay refusal retains sap for the first interaction and removes retry after play',async()=>{
 const r=reader('https://reader.test/index.html?music=sap',true);
 await Promise.resolve();r.unblock();r.window.dispatchEvent(new Event('pointerdown'));
 assert.equal(r.music.plays,2);assert.equal(r.music.paused,false);
 r.music.pause();r.window.dispatchEvent(new Event('pointerdown'));
 assert.equal(r.music.plays,2,'a later interaction must not undo an intentional pause');
});
