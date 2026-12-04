'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),A=require('../js/black-sun-audio.js');
test('Android defaults on; explicit preferences win independently on every platform',()=>{
 assert.deepEqual(A.defaults({},true),{sound:true,haptics:true});
 assert.deepEqual(A.defaults({},false),{sound:false,haptics:false});
 assert.deepEqual(A.defaults({sound:false},true),{sound:false,haptics:true});
 assert.deepEqual(A.defaults({haptics:false},true),{sound:true,haptics:false});
 assert.deepEqual(A.defaults({sound:true,haptics:true},false),{sound:true,haptics:true});
});
test('background playback is bounded, pauseable, and can retry blocked gestures',async()=>{
 let plays=0,pauses=0,resolve;
 const el={play(){plays++;return new Promise(r=>resolve=r);},pause(){pauses++;}};
 const music=A.background(el);assert.equal(el.volume,.25);
 music.sync(false);assert.equal(plays,0);
 music.sync(true);music.sync(true);assert.equal(plays,1);
 music.sync(false);const stopped=pauses;resolve();await Promise.resolve();assert.ok(pauses>stopped);
 music.sync(true);assert.equal(plays,2);music.sync(true,true);assert.equal(plays,3);
 const blocked=A.background({pause(){},play(){return Promise.reject(Error('blocked'));}});blocked.sync(true);await Promise.resolve();
});
