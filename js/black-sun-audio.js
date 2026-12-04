/* Platform defaults and background-media lifecycle; no game or reward rules. */
(function(root){
  'use strict';
  function defaults(saved,native){
    return {sound:typeof saved.sound==='boolean'?saved.sound:!!native,
      haptics:typeof saved.haptics==='boolean'?saved.haptics:!!native};
  }
  function background(element){
    let wanted=false;
    element.volume=.25;
    return {
      sync(allowed,retry=false){
        if(!allowed){wanted=false;element.pause();return;}
        if(wanted&&!retry)return;
        wanted=true;
        try{
          const attempt=element.play();
          if(attempt)void attempt.then(()=>{if(!wanted)element.pause();}).catch(()=>{});
        }catch{ /* A later deliberate gesture may retry browser-blocked playback. */ }
      }
    };
  }
  const api={defaults,background};
  if(typeof module!=='undefined')module.exports=api;else root.SunAudio=api;
})(globalThis);
