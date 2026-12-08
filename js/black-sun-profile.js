/* Local identity, slow cosmetic ranks and idempotent rewards.
   No account service, network request, gameplay bonus or spiritual certification. */
(function (root) {
  'use strict';
  const COOKIE = 'iqj_jiva_profile', NATIVE_KEY = 'iqj-jiva-profile-v1';
  const FAMILIES = {
    ru:['Искра','Слух','Русло','Край','Встреча','Созвучие','Опора','Открытый круг'],
    en:['Spark','Listening','Channel','Edge','Encounter','Resonance','Support','Open Circle']
  };
  const STEPS = ['I','II','III','IV','V','VI','VII','VIII'];
  const CHALLENGE_LEVELS=32;
  const RANKS = 64, MAX_XP = 1000000000;
  const integer = (n,max) => Number.isSafeInteger(n) && n >= 0 ? Math.min(n,max) : 0;
  const cleanName = value => Array.from(String(value || '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim()).slice(0,24).join('');
  function id() {
    const bytes = new Uint8Array(8);
    root.crypto.getRandomValues(bytes);
    return Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
  }
  const day = (date=new Date()) => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  const validDay = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value ? value : '';
  function skill(value={}) {
    return {level:Math.max(1,integer(value.level,CHALLENGE_LEVELS)),mastered:integer(value.mastered,CHALLENGE_LEVELS),wins:integer(value.wins,2),losses:integer(value.losses,1),played:integer(value.played,10000000)};
  }
  function create(identity=id()) {
    return {v:1,id:identity,name:'',xp:0,rounds:0,wins:0,daily:'',streak:0,skill:skill(),lessons:0,receipts:[]};
  }
  function normalize(value) {
    if (!value || value.v !== 1 || !/^[a-f0-9]{16}$/.test(value.id)) return null;
    return {v:1,id:value.id,name:cleanName(value.name),xp:integer(value.xp,MAX_XP),rounds:integer(value.rounds,10000000),wins:integer(value.wins,10000000),daily:validDay(value.daily),streak:validDay(value.daily)?(integer(value.streak,100000)||1):0,skill:skill(value.skill||{}),lessons:integer(value.lessons,63),receipts:Array.isArray(value.receipts)?value.receipts.filter(s=>typeof s==='string'&&/^[a-f0-9]{16}$/.test(s)).slice(-16):[]};
  }
  function threshold(rank) {
    let xp=0;
    for(let i=0;i<Math.min(RANKS-1,Math.max(0,rank));i++)xp+=100+20*i+2*i*i;
    return xp;
  }
  function rank(xp,lang='ru') {
    xp=integer(xp,MAX_XP);let index=0;
    while(index<RANKS-1&&xp>=threshold(index+1))index++;
    const floor=threshold(index),next=index<RANKS-1?threshold(index+1):null;
    return {index,number:index+1,title:FAMILIES[lang==='en'?'en':'ru'][Math.floor(index/8)]+' '+STEPS[index%8],floor,next,progress:next===null?1:(xp-floor)/(next-floor)};
  }
  const dayGap = (a,b) => (Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000;
  const dailyStreak = (profile,today=day()) => profile.daily&&validDay(today)&&dayGap(profile.daily,today)>=0&&dayGap(profile.daily,today)<=1 ? profile.streak||1 : 0;
  const dailyAvailable = (profile,today=day()) => !!validDay(today) && (!profile.daily || today>profile.daily);
  function reward(profile,result) {
    const p=normalize(profile);
    if(!p || !result || !/^[a-f0-9]{16}$/.test(result.id))throw Error('Invalid reward');
    const out={...p,skill:{...p.skill},receipts:[...p.receipts]},before=rank(p.xp);
    let xp=0,reason='round';
    if(p.receipts.includes(result.id))return {profile:p,xp:0,reason:'duplicate',rankUp:false};
    out.receipts.push(result.id);out.receipts=out.receipts.slice(-16);
    if(Number.isInteger(result.lesson)&&result.lesson>=1&&result.lesson<=6){
      const bit=1<<(result.lesson-1);
      if(result.success&&!(p.lessons&bit)){out.lessons|=bit;xp=1;reason='lesson';}
      else reason='practice';
    }else{
      if(!Number.isInteger(result.beats)||result.beats<1||result.beats>12)throw Error('Invalid round length');
      const base=5+(result.success?2:0)+(result.all?1:0);
      if(result.daily){
        if(!validDay(result.day)||result.beats!==6||result.count!==8)throw Error('Invalid daily circle');
        if(!dailyAvailable(p,result.day))return {profile:out,xp:0,reason:'daily-used',rankUp:false};
        if(result.success){
          out.streak=p.daily&&dayGap(p.daily,result.day)===1?p.streak+1:1;
          out.daily=result.day;xp=50;reason='daily';
        }else reason='daily-failed';
      }else if(result.success)xp=Math.max(1,Math.floor(base*Math.min(1,result.beats/6)));
      else reason='defeat';
      out.rounds++;if(result.success)out.wins++;
    }
    // Each unclaimed daily defeat counts, regardless of the baseline scenario level.
    // Daily wins grant XP without inflating mastery through repeated baseline play.
    if(result.lesson===0&&((result.daily&&!result.success)||(result.rated===true&&!result.daily&&result.level===p.skill.level&&result.count>=8&&result.count<=12&&result.beats>=4&&result.beats<=10))){
      const r=out.skill;r.played++;
      if(result.success){r.wins++;r.losses=0;if(r.wins===3){r.mastered=Math.max(r.mastered,r.level);r.level=Math.min(CHALLENGE_LEVELS,r.level+1);r.wins=0;}}
      else{r.losses++;r.wins=0;if(r.losses===2){r.level=Math.max(1,r.level-1);r.losses=0;}}
    }
    out.xp=Math.min(MAX_XP,p.xp+xp);
    return {profile:out,xp:out.xp-p.xp,reason,rankUp:rank(out.xp).index>before.index,difficultyChange:out.skill.level-p.skill.level};
  }
  function browserStore(env=root) {
    const native=env.location.protocol==='https:'&&env.location.hostname==='appassets.androidplatform.net'&&env.location.pathname.startsWith('/site/');
    let memory=null,persistent=true,queue=Promise.resolve();
    function read() {
      let raw=null;
      try {
        if(native)raw=env.localStorage.getItem(NATIVE_KEY);
        else {const part=env.document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='));if(part)raw=decodeURIComponent(part.slice(COOKIE.length+1));}
        const decoded=raw?normalize(JSON.parse(raw)):null;if(decoded)memory=decoded;
      }catch{persistent=false;}
      if(!memory)memory=create();
      return normalize(memory);
    }
    function write(profile) {
      memory=normalize(profile);if(!memory)throw Error('Invalid profile');
      const raw=JSON.stringify(memory);
      try {
        if(native){env.localStorage.setItem(NATIVE_KEY,raw);persistent=env.localStorage.getItem(NATIVE_KEY)===raw;}
        else {
          const encoded=encodeURIComponent(raw);if(encoded.length>3500)throw Error('Profile too large');
          env.document.cookie=COOKIE+'='+encoded+'; Max-Age=31536000; Path=/; SameSite=Lax'+(env.location.protocol==='https:'?'; Secure':'');
          persistent=env.document.cookie.split(';').some(s=>s.trim()===COOKIE+'='+encoded);
        }
      }catch{persistent=false;}
      return read();
    }
    function transaction(change) {
      const run=()=>{const result=change(read());result.profile=write(result.profile);return result;};
      const execute=()=>env.navigator?.locks?env.navigator.locks.request('iqj-jiva-profile',run):run();
      const next=queue.then(execute,execute);queue=next.catch(()=>{});return next;
    }
    const initial=read();write(initial);
    return {read,persistent:()=>persistent,kind:native?'android':'cookie',
      award:result=>transaction(p=>reward(p,result)),
      rename:name=>transaction(p=>({profile:{...p,name:cleanName(name)}}))};
  }
  const api={COOKIE,NATIVE_KEY,FAMILIES,STEPS,RANKS,CHALLENGE_LEVELS,id,day,create,normalize,cleanName,threshold,rank,dailyAvailable,dailyStreak,reward,browserStore};
  if(typeof module!=='undefined')module.exports=api;else root.JivaProfile=api;
})(globalThis);
