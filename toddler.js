// Toddler mode (ages 2–3): play next to a grown-up, not a quest to pass.
// A day is up to three short games, one per subject: say-after-me Arabic
// letters, say-after-me English letters, and one of three math games. Nothing
// is recorded and no answer is wrong. Each game ends by feeding the pet; after
// the day's games the toddler can keep playing as long as they like: every
// replay brings the next letters, other animals and other pictures, and ends
// with a cheer instead of a snack, so the pet still grows from the day's games.
// Voices (sfx/toddler, recorded by toddler-voices.mjs): Walaa teaches, Nesma
// cheers, Bella says the English letters and words. Counting reuses Walaa's
// number clips in sfx/say.
const Toddler=(()=>{
  const SND='sfx/toddler/';

  // [id, letter, its name after "حرف", its sound, a word, the word's picture]
  const arabic=[
    ['alef','أ','الألف','أَ','أرنب','🐰'],['ba','ب','الباء','بَ','بطة','🦆'],['meem','م','الميم','مَ','موزة','🍌'],
    ['ta','ت','التاء','تَ','تفاحة','🍎'],['sheen','ش','الشين','شَ','شمس','☀️'],['dal','د','الدال','دَ','دبدوب','🧸'],
    ['fa','ف','الفاء','فَ','فيل','🐘'],['kaf','ك','الكاف','كَ','كلب','🐶'],['seen','س','السين','سَ','سمكة','🐟'],
    ['geem','ج','الجيم','جَ','جمل','🐫'],['noon','ن','النون','نَ','نجمة','⭐'],['ha','ح','الحاء','حَ','حصان','🐴']];
  // [id, letter, its sound spelled for the voice, a word, the word's picture]
  const english=[
    ['b','B','buh','ball','⚽'],['m','M','mmm','moon','🌙'],['d','D','duh','dog','🐶'],['s','S','sss','sun','☀️'],
    ['c','C','kuh','cat','🐱'],['p','P','puh','pig','🐷'],['f','F','fff','fish','🐟'],['t','T','tuh','tree','🌳'],
    ['n','N','nnn','nose','👃'],['l','L','lll','lion','🦁'],['g','G','guh','goat','🐐'],['z','Z','zzz','zebra','🦓']];
  // [id, picture, name, feminine, its sound, English]
  const animals=[
    ['dog','🐶','كلب',0,'هو هو','dog'],['cat','🐱','قطة',1,'نياو نياو','cat'],['cow','🐮','بقرة',1,'مووو','cow'],
    ['sheep','🐑','خروف',0,'ماااء','sheep'],['chicken','🐔','فرخة',1,'كاك كاك كاك','chicken'],['duck','🦆','بطة',1,'كواك كواك','duck'],
    ['lion','🦁','أسد',0,'ررررر','lion'],['frog','🐸','ضفدعة',1,'نق نق','frog']];
  // [id, picture, asked as, named as, feminine, English, from step]
  const things=[
    ['apple','🍎','التفاحة','تفاحة',1,'apple',1],['banana','🍌','الموزة','موزة',1,'banana',1],['dog','🐶','الكلب','كلب',0,'dog',1],
    ['cat','🐱','القطة','قطة',1,'cat',1],['cow','🐮','البقرة','بقرة',1,'cow',1],['car','🚗','العربية','عربية',1,'car',1],
    ['milk','🥛','اللبن','لبن',0,'milk',1],['ball','⚽','الكورة','كورة',1,'ball',1],
    ['fish','🐟','السمكة','سمكة',1,'fish',2],['bird','🐦','العصفورة','عصفورة',1,'bird',2],['shoe','👟','الجزمة','جزمة',1,'shoe',2],
    ['spoon','🥄','المعلقة','معلقة',1,'spoon',2],['book','📖','الكتاب','كتاب',0,'book',2],['chair','🪑','الكرسي','كرسي',0,'chair',2],
    ['duck','🦆','البطة','بطة',1,'duck',2],['bread','🍞','العيش','عيش',0,'bread',2],
    ['red','🔴','اللون الأحمر','أحمر',0,'red',3],['blue','🔵','اللون الأزرق','أزرق',0,'blue',3],
    ['green','🟢','اللون الأخضر','أخضر',0,'green',3],['yellow','🟡','اللون الأصفر','أصفر',0,'yellow',3]];
  const MATH=['hear','find','count'];
  const ICON={ar:'<b class="tod-ar">ع</b>',en:'<b class="tod-en">Aa</b>',hear:'🐮',find:'🍎',count:'🎈'};
  const TIP={
    ar:'👪 شجّعه يعيد وراها، ولو سكت قولها إنت معاه',
    en:'👪 قولوها سوا، وشاور على الصورة وإنت بتقول الكلمة',
    hear:'👪 قول اسم الحيوان معاه وقلّد صوته',
    find:'👪 لو احتار، شاور معاه وقول الاسم تاني',
    count:'👪 عدّوا سوا بصوت عالي على الصوابع'};
  const NAME={ar:['قول ورايا · عربي','Say after me · Arabic'],en:['قول ورايا · إنجليزي','Say after me · English'],
    hear:['اسمع وشوف','Tap and hear'],find:['فين…؟','Where is…?'],count:['نعدّ سوا','Count together']};
  const YAY=['yay1','yay2','yay3','yay4'];

  // ---- the voice lines, for the recorder ----
  function lines(){
    const out=[];
    const add=(file,text,voice)=>out.push([file,text,voice]);
    add('say','قول ورايا','walaa');add('hear-go','دوس على أي حيوان','walaa');add('count-go','يلا نعدّ البلالين سوا!','walaa');
    add('hi','يلا نلعب!','nesma');add('feed','أنا جعان! دوس على الأكل','nesma');add('sleep','خلّصنا لعب النهارده. نلعب تاني بكرة!','nesma');
    add('count-done','برافو! عدّينا كلهم!','nesma');
    ['برافو!','هايل!','جميل أوي!','يا سلام عليك!'].forEach((t,i)=>add(YAY[i],t,'nesma'));
    for(const [id,,name,sound,word] of arabic){
      add(`ar-${id}-letter`,`ده حرف ${name}. ${sound}… ${sound}`,'walaa');
      add(`ar-${id}-sound`,sound,'walaa');
      add(`ar-${id}-word`,word,'walaa');
    }
    for(const [id,letter,sound,word] of english){
      add(`en-${id}-letter`,`This is ${letter}. ${letter} says ${sound}… ${sound}.`,'bella');
      add(`en-${id}-sound`,`${sound}.`,'bella');
      add(`en-${id}-word`,`${word}.`,'bella');
    }
    for(const [id,,name,f,sound] of animals)
      add(`hear-${id}`,`${f?'دي':'ده'} ${name}. ال${name} ${f?'بتقول':'بيقول'} ${sound}`,'walaa');
    for(const [id,,asked,named,f] of things){
      add(`find-${id}`,`فين ${asked}؟`,'walaa');
      add(`is-${id}`,`${f?'دي':'ده'} ${named}!`,'walaa');
    }
    const words=new Map([...animals.map(a=>[a[0],a[5]]),...things.map(t=>[t[0],t[5]])]);
    for(const [id,w] of words)add(`enw-${id}`,`${w}.`,'bella');
    return out;
  }

  // ---- progress ----
  const on=k=>k?.ageGroup==='toddler';
  const today=()=>todayKey();
  function prog(k){const t=k.toddler&&typeof k.toddler==='object'?k.toddler:{};return {day:t.day||null,done:Array.isArray(t.done)?t.done:[],days:t.days|0,full:Array.isArray(t.full)?t.full:[],found:t.found&&typeof t.found==='object'?t.found:{}}}
  // How many days were played before today: moves letters and games on.
  const dayNo=k=>{const t=prog(k);return t.day===today()?Math.max(0,t.days-1):t.days};
  const doneToday=k=>{const t=prog(k);return t.day===today()?t.done:[]};
  // 1 → 2 → 3 by days played and words found on the first try.
  function step(k){const t=prog(k),words=Object.keys(t.found).length;return t.days>=25&&words>=16?3:t.days>=10&&words>=8?2:1}
  // Today's games: one per subject, fewer if the parent chose fewer (they rotate).
  function games(k){
    const n=dayNo(k),all=[{id:'ar',kind:'ar'},{id:'en',kind:'en'},{id:'math',kind:MATH[n%3]}];
    const count=Math.min(3,Math.max(1,k.toddlerGames||3));
    return count===3?all:Array.from({length:count},(_,i)=>all[(n+i)%3]);
  }
  const ids=k=>games(k).map(g=>g.id);
  const isDone=(k,id)=>doneToday(k).includes(id);
  const count=k=>{const d=doneToday(k);return games(k).filter(g=>d.includes(g.id)).length};
  const finished=k=>count(k)===games(k).length;
  const mood=k=>count(k)?'happy':'hungry';
  const album=k=>prog(k).full;
  // One new letter a day, plus the one from three days ago.
  function letters(k,list,more=0){const n=dayNo(k)+more,out=[list[n%list.length]];if(n>=3)out.push(list[(n-3)%list.length]);return out}
  // Replays today, per kid: new content each time. Kept on this device only.
  const replays={};
  const replayKey=(k,id)=>k.id+'|'+today()+'|'+id;

  // ---- sound ----
  let voice=null,run=0,talk=0,said='';
  const src=f=>f.includes('/')?f:SND+f+'.mp3';
  function stopVoice(){talk++;if(voice){voice.onended=voice.onerror=null;voice.pause();voice=null}if(funny){try{funny.stop()}catch(e){}funny=null}}
  function silence(){run++;stopVoice();micOff();clearTimeout(holdTimer)}

  // ---- the pet repeats the toddler in a funny voice ----
  // During the toddler's turn the mic listens; once they've said something
  // and gone quiet, the pet plays it back higher and faster. The sound only
  // lives in this page's memory for those seconds: never saved or sent.
  // The mic is opened for each turn and closed right after, so phones don't
  // turn the speaker down while it's on. If the mic is refused, the turn just
  // waits three seconds as before.
  let ctx=null,funny=null,mic=null,micRefused=false;
  function audioReady(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch(e){ctx=null}}
  function micOff(){if(!mic)return;try{mic.rec&&mic.rec.state!=='inactive'&&mic.rec.stop()}catch(e){}mic.stream.getTracks().forEach(t=>t.stop());try{mic.src.disconnect()}catch(e){}mic=null}
  async function hearKid(live){
    if(micRefused||!ctx||!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){await wait(3000);return null}
    let stream;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
    catch(e){micRefused=true;await wait(3000);return null}
    if(!live()){stream.getTracks().forEach(t=>t.stop());return null}
    const src=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=1024;src.connect(an);
    let rec;try{rec=new MediaRecorder(stream)}catch(e){stream.getTracks().forEach(t=>t.stop());await wait(3000);return null}
    mic={stream,src,rec};
    const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    const stopped=new Promise(r=>{rec.onstop=r});
    rec.start();
    const buf=new Float32Array(an.fftSize),t0=Date.now();let spoke=0,last=0;
    // Wait up to 3 s for a voice; once heard, stop after 0.7 s of quiet (6 s at most).
    while(live()&&mic){
      await wait(50);
      an.getFloatTimeDomainData(buf);let sum=0;for(const v of buf)sum+=v*v;
      const now=Date.now()-t0,loud=Math.sqrt(sum/buf.length)>0.03;
      if(loud){if(!spoke)spoke=now;last=now}
      if(!spoke&&now>3000)break;
      if(spoke&&now-last>700&&now-spoke>250)break;
      if(now>6000)break;
    }
    try{rec.state!=='inactive'&&rec.stop()}catch(e){}
    await Promise.race([stopped,wait(800)]);
    micOff();
    if(!live()||!spoke||!chunks.length)return null;
    try{const audio=await ctx.decodeAudioData(await new Blob(chunks,{type:rec.mimeType||'audio/webm'}).arrayBuffer());return {audio,from:Math.max(0,(spoke-200)/1000)}}
    catch(e){return null}
  }
  function playFunny({audio,from}){
    stopVoice();
    return new Promise(done=>{
      try{
        const s=funny=ctx.createBufferSource(),g=ctx.createGain(),rate=1.6;
        s.buffer=audio;s.playbackRate.value=rate;g.gain.value=1.5;
        s.connect(g).connect(ctx.destination);
        s.onended=()=>{if(funny===s)funny=null;done()};
        s.start(0,Math.min(from,audio.duration));
        setTimeout(done,Math.max(0,audio.duration-from)/rate*1000+400);
      }catch(e){done()}
    });
  }
  // Plays clips one after another; resolves true if nothing cut it short.
  function speak(...files){
    stopVoice();const mine=talk;
    const list=files.flat().filter(Boolean).map(f=>{const a=new Audio(src(f));a.preload='auto';return a});
    return new Promise(done=>{
      const next=()=>{
        if(mine!==talk){done(false);return}
        const a=voice=list.shift();if(!a){voice=null;done(true);return}
        a.onended=a.onerror=()=>{if(voice===a)next()};
        a.play().catch(()=>{if(voice===a)next()});
      };
      next();
    });
  }
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const yay=()=>YAY[Math.floor(Math.random()*YAY.length)];
  const englishOn=k=>!!k.toddlerEnglish;

  // ---- home ----
  function dots(k){const d=doneToday(k);return `<div class="tod-dots" aria-label="${L(`لعب ${count(k)} من ${games(k).length}`,`${count(k)} of ${games(k).length} played`)}">${games(k).map(g=>`<b class="${d.includes(g.id)?'on':''}"></b>`).join('')}</div>`}
  function holdBtn(act,label,icon){return `<button class="iconbtn tod-hold" data-hold="${act}" aria-label="${label}"><i></i><span>${icon}</span></button>`}
  function home(k){
    const feedNow=UI.feed&&UI.feed.kid===k.id,food=foodOf(k),pn=esc(petName(k)),done=doneToday(k),rest=finished(k);
    const m=feedNow?'hungry':'happy',lvl=petLevel(k);
    const say=feedNow?L(`دوس على ${food}!`,`Tap the ${food}!`):rest?L('برافو! نلعب تاني؟ 🎈','Well done! Play again? 🎈'):L('يلا نلعب!',"Let's play!");
    return `<div class="wrap tod">
      <div class="topbar">${holdBtn('toProfiles',L('اضغط مطوّلًا لتغيير المتعلّم','Press and hold to switch learner'),ic('back'))}
        <div class="who">${esc(k.name)}</div><div class="spacer"></div>${dots(k)}</div>
      <div class="home">
        <section class="stage ${bgClass(k.wearing.bg)}" aria-label="${L('حيوانك','Your pet')}">
          ${roomHtml(k)}
          <div class="bubble" id="petsay">${say}</div>
          <div class="pet-wrap touch ${feedNow?'':m}" id="petwrap">${petOf(k,m,undefined,undefined,true)}</div>
          ${feedNow&&!UI.feed.sharing?`<button class="feed" data-act="feedTap" aria-label="${L(`أطعم ${pn}`,`Feed ${pn}`)}"><span>${food}</span></button>`:''}
          ${UI.fed?`<div class="toast">${L('+1 وجبة','+1 snack')}${UI.fed.leveled?L(' · مستوى جديد!',' · Level up!'):''}</div>`:''}
          <div class="petinfo"><span class="petname">${pn}</span><span class="lvl">${L('المستوى','Level')} ${lvl} · ${(isAr()?STAGE_AR:STAGE_NAMES)[stageOf(lvl)]}</span></div>
          ${roomNextHtml(k)}
        </section>
        ${feedNow?'':`<section class="tod-games">${games(k).map(g=>`<button class="tod-game ${done.includes(g.id)?'done':''}" data-act="tod" data-op="open" data-g="${g.id}" aria-label="${L(...NAME[g.kind])}">${ICON[g.kind]}</button>`).join('')}</section>`}
      </div>
    </div>`;
  }

  // ---- the game screen ----
  function screen(k){
    const g=UI.tod;if(!g)return home(k);
    const top=`<div class="topbar">${holdBtn('toHome',L('اضغط مطوّلًا للرجوع','Press and hold to go back'),'🏠')}<div class="spacer"></div>${dots(k)}</div>
      <div class="tod-tip">${TIP[g.kind]}</div>`;
    let body='';
    if(g.kind==='ar'||g.kind==='en')body=`<div class="tod-line" id="todline"></div><div class="tod-letter ${g.kind}" id="todcard"></div>
      <div class="tod-listen" id="todlisten"><button class="tod-again" data-act="tod" data-op="again" aria-label="${L('اسمع تاني','Hear it again')}">🔊</button></div>`;
    if(g.kind==='hear')body=`<div class="tod-line">${L('دوس على أي حيوان','Tap any animal')}</div>
      <div class="tod-cards">${g.items.map((a,i)=>`<button class="tod-card" data-act="tod" data-op="hear" data-i="${i}" aria-label="${a[2]}">${a[1]}</button>`).join('')}</div>`;
    if(g.kind==='find')body=`<div class="tod-line" id="todline"></div><div class="tod-picks" id="todpicks"></div>`;
    if(g.kind==='count')body=`<div class="tod-line">${L('يلا نعدّ البلالين سوا!',"Let's count the balloons!")}</div><div class="tod-count" id="todn"></div>
      <div class="tod-sky">${g.spots.map(([x,y],i)=>`<button class="tod-balloon" data-act="tod" data-op="pop" style="right:${x}%;top:${y}px;filter:hue-rotate(${i*72}deg);animation-delay:${i*.3}s" aria-label="${L('بالونة','Balloon')}">🎈</button>`).join('')}</div>`;
    return `<div class="wrap tod tod-play">${top}<main class="tod-main">${body}</main></div>`;
  }

  // Sets up today's game and opens it.
  function open(k,id){
    const g=games(k).find(x=>x.id===id);
    if(!g)return;
    // Played already today: a replay, with the next letters or another math game.
    const more=doneToday(k).includes(id)?(replays[replayKey(k,id)]=(replays[replayKey(k,id)]||0)+1):0;
    const kind=more&&id==='math'?MATH[(dayNo(k)+more)%3]:g.kind;
    const r=rng(hash(k.id+today()+id+more)),st=step(k);
    const t={id,kind,more,found:{},started:false};
    if(kind==='ar'||kind==='en')t.items=letters(k,kind==='ar'?arabic:english,more);
    if(kind==='hear'){const pool=animals.slice().sort(()=>r()-.5);t.items=pool.slice(0,st===1?4:6);t.heard=new Set();t.taps=0}
    if(kind==='find'){const pool=things.filter(x=>x[6]<=st).sort(()=>r()-.5);t.pool=pool;t.round=0;t.choices=st===1?2:3;t.r=r}
    if(kind==='count'){const n=st===1?3:5;t.n=n;t.popped=0;t.spots=(n===3?[[10,30],[40,150],[68,40]]:[[6,20],[30,140],[52,30],[74,150],[40,250]])}
    UI.tod=t;sfx('tap');audioReady();go('toddler');
  }

  // Runs once the game screen is on the page.
  function mount(){
    const k=curKid();
    if(!k||!on(k))return;
    if(UI.screen==='home'){
      const feedNow=UI.feed&&UI.feed.kid===k.id;
      const key=feedNow?'feed':'hi';
      if(said!==key+k.id+today()){said=key+k.id+today();speak(key)}
      return;
    }
    if(UI.screen!=='toddler'||!UI.tod||UI.tod.started)return;
    UI.tod.started=true;said='';
    const mine=++run,live=()=>mine===run&&UI.screen==='toddler';
    const g=UI.tod;
    if(g.kind==='ar'||g.kind==='en')sayAfter(k,g,live);
    if(g.kind==='hear')speak('hear-go');
    if(g.kind==='find')findRound(k,g,live);
    if(g.kind==='count')speak('count-go');
  }

  // ---- say after me: no recording, nothing to judge ----
  async function sayAfter(k,g,live){
    const ar=g.kind==='ar';
    for(const item of g.items)for(const stage of [0,1]){
      if(!live())return;
      const id=item[0],word=ar?item[4]:item[3],pic=ar?item[5]:item[4],letter=item[1];
      const card=document.getElementById('todcard'),line=document.getElementById('todline'),listen=document.getElementById('todlisten');
      if(!card)return;
      card.innerHTML=`<b ${ar?'':'dir="ltr"'}>${letter}</b>${stage?`<span>${pic}</span><small ${ar?'':'dir="ltr" lang="en"'}>${esc(word)}</small>`:''}`;
      line.textContent=stage?word:ar?`حرف ${item[2]}`:letter;
      listen.innerHTML=`<button class="tod-again" data-act="tod" data-op="again" aria-label="${L('اسمع تاني','Hear it again')}">🔊</button>`;
      g.again=stage?[`${g.kind}-${id}-word`,'say',`${g.kind}-${id}-word`]:[`${g.kind}-${id}-letter`,'say',`${g.kind}-${id}-sound`];
      if(!await speak(g.again)&&!live())return;
      if(!live())return;
      // The child's turn: the pet listens, then repeats them in a funny voice.
      line.textContent=L('دورك! 👂','Your turn! 👂');
      listen.innerHTML=`<div class="tod-pet">${petOf(k,'happy')}</div><div class="tod-ear"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/></svg>👂</div>`;
      const heard=await hearKid(live);
      if(!live())return;
      if(heard){
        line.textContent=L('بيقلّدك! 😂','Copying you! 😂');
        listen.querySelector('.tod-ear')?.remove();
        const pet=listen.querySelector('.tod-pet');pet?.classList.add('tod-talk');
        await playFunny(heard);
        pet?.classList.remove('tod-talk');
        if(!live())return;
      }
      line.textContent=L('برافو! 👏','Well done! 👏');
      listen.querySelector('.tod-pet')?.classList.add('tod-jump');
      sfx('yay');
      await speak(yay());
      await wait(400);
    }
    if(live())finish(k,g);
  }

  // ---- where is…? the other picture names itself, then the right one glows ----
  function findRound(k,g,live){
    if(!live())return;
    if(g.round>=4){finish(k,g);return}
    const pool=g.pool,target=pool[g.round%pool.length];
    const others=pool.filter(x=>x!==target).sort(()=>g.r()-.5).slice(0,g.choices-1);
    const picks=[target,...others].sort(()=>g.r()-.5);
    g.target=target;g.picks=picks;g.missed=false;g.busy=false;
    document.getElementById('todline').textContent=`فين ${target[2]}؟`;
    document.getElementById('todpicks').innerHTML=picks.map((x,i)=>`<button class="tod-pick" data-act="tod" data-op="pick" data-i="${i}" aria-label="${x[3]}">${x[1]}</button>`).join('');
    document.getElementById('todpicks').dataset.n=picks.length;
    speak(`find-${target[0]}`);
  }
  async function pick(k,g,el){
    if(g.busy)return;
    const x=g.picks[+el.dataset.i],t=g.target;
    if(x===t){
      g.busy=true;
      if(!g.missed)g.found[t[0]]=(g.found[t[0]]||0)+1;
      el.classList.add('win','tod-jump');sfx('yay');confettiBurst();
      const mine=run;
      await speak(yay(),`is-${t[0]}`,englishOn(k)?`enw-${t[0]}`:null);
      if(mine!==run)return;
      g.round++;findRound(k,g,()=>mine===run&&UI.screen==='toddler');
      return;
    }
    // Not "wrong": it says its own name, then the question comes back with a glow.
    g.missed=true;
    el.classList.remove('tod-wiggle');void el.offsetWidth;el.classList.add('tod-wiggle');
    speak(`is-${x[0]}`,`find-${t[0]}`);
    setTimeout(()=>document.querySelectorAll('.tod-pick')[g.picks.indexOf(t)]?.classList.add('glow'),1200);
  }

  // ---- tap and hear: nothing to get right ----
  function hear(k,g,el){
    const i=+el.dataset.i,a=g.items[i];
    el.classList.remove('tod-jump');void el.offsetWidth;el.classList.add('tod-jump');
    speak(`hear-${a[0]}`,englishOn(k)?`enw-${a[0]}`:null);
    g.heard.add(i);g.taps++;
    if((g.heard.size===g.items.length||g.taps>=12)&&!g.ending){g.ending=true;const mine=run;setTimeout(()=>{if(mine===run&&UI.screen==='toddler')finish(k,g)},3500)}
  }

  // ---- count together: each tap pops a balloon and counts ----
  async function pop(k,g,el){
    if(el.classList.contains('popped'))return;
    el.classList.add('popped');g.popped++;
    document.getElementById('todn').textContent=g.popped;
    sfx('tap');
    if(g.popped<g.n){speak(`sfx/say/num-${g.popped}.mp3`);return}
    const mine=run;
    confettiBurst();
    await speak(`sfx/say/num-${g.popped}.mp3`,'count-done');
    if(mine===run&&UI.screen==='toddler')finish(k,g);
  }

  function confettiBurst(){
    const main=document.querySelector('.tod-main');if(!main||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const box=document.createElement('div');box.className='tod-confetti';
    box.innerHTML=Array.from({length:30},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#FF5A52','#FFC23A','#1E9E63','#6A51EE'][i%4]};animation-delay:${Math.random()*.3}s"></i>`).join('');
    main.appendChild(box);setTimeout(()=>box.remove(),1800);
  }

  // ---- a finished game feeds the pet ----
  function finish(k,g){
    if(UI.tod!==g)return;
    const t=prog(k),day=today();
    if(t.day!==day){t.day=day;t.done=[];t.days++}
    for(const [w,n] of Object.entries(g.found))t.found[w]=Math.min(999,(t.found[w]||0)+n);
    // A replay: the words found still count, but no snack, so the pet grows
    // from the day's games only.
    if(t.done.includes(g.id)){
      k.toddler=t;
      if(Object.keys(g.found).length)sb.from('kids').update({toddler:t}).eq('id',k.id).then(failed);
      UI.tod=null;sfx('yay');go('home');speak(yay());return;
    }
    t.done.push(g.id);
    const before=petLevel(k),st0=stageOf(before);
    k.snacks=(k.snacks||0)+1;
    const after=petLevel(k);
    k.toddler=t;
    if(finished(k)){
      if(k.lastCompleteDay===addDays(day,-1))k.streak=(k.streak||0)+1;
      else if(k.lastCompleteDay!==day)k.streak=1;
      k.lastCompleteDay=day;
      if(!t.full.includes(day)){t.full.push(day);t.full=t.full.slice(-1500)}
    }
    sb.from('kids').update({toddler:t,snacks:k.snacks,streak:k.streak||0,last_complete_day:k.lastCompleteDay||null}).eq('id',k.id).then(failed);
    UI.feed={kid:k.id,subject:'toddler',food:foodOf(k),leveled:after>before,grew:stageOf(after)>st0,fromStage:st0,all:false};
    UI.tod=null;sfx('yay');go('home');
  }

  // ---- leaving needs a grown-up: buttons work only when held for a second ----
  let holdTimer=null;
  document.addEventListener('pointerdown',e=>{
    const b=e.target.closest('.tod-hold');if(!b)return;
    e.preventDefault();b.classList.add('down');
    clearTimeout(holdTimer);
    holdTimer=setTimeout(()=>{b.classList.remove('down');if(b.dataset.hold==='toHome')UI.tod=null;const f=A[b.dataset.hold];if(f)f(b)},1000);
  });
  for(const ev of ['pointerup','pointercancel','pointerleave'])document.addEventListener(ev,e=>{
    const b=e.target.closest?.('.tod-hold');if(!b&&ev==='pointerleave')return;
    clearTimeout(holdTimer);document.querySelectorAll('.tod-hold.down').forEach(x=>x.classList.remove('down'));
  },true);
  document.addEventListener('keydown',e=>{const b=e.target.closest?.('.tod-hold');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const f=A[b.dataset.hold];if(b.dataset.hold==='toHome')UI.tod=null;if(f)f(b)}});

  // ---- parent area ----
  function agePicker(k){
    const id=k.id||'',v=k.ageGroup==='toddler'?'toddler':'kid';
    const b=(value,label)=>`<button type="button" aria-pressed="${v===value}" data-act="tod" data-op="age" data-id="${id}" data-k="${value}">${label}</button>`;
    return `<div class="mathWork"><strong>${L('العمر','Age group')}</strong>
      <div class="pillrow" role="group" aria-label="${L('العمر','Age group')}">${b('toddler',L('🧸 صغير (2–3)','🧸 Toddler (2–3)'))}${b('kid',L('🎒 طفل (4+)','🎒 Kid (4+)'))}</div>
      <small>${L('الصغير يلعب ألعاب قصيرة مع الحروف والأرقام على قد ما يحب، بلا تسجيل ولا إجابات خاطئة. عند التحويل إلى طفل يبدأ من المستوى الذي تختاره ويبقى الحيوان كما هو.','Toddlers play short letter and number games as long as they like: no recording, no wrong answers. Switching to Kid starts at the levels you pick and keeps the pet.')}</small></div>`;
  }
  function settings(k){
    const id=k.id||'',n=k.toddlerGames||3,en=!!k.toddlerEnglish;
    const g=v=>`<button type="button" aria-pressed="${n===v}" data-act="tod" data-op="games" data-id="${id}" data-k="${v}">${v}</button>`;
    const e=(v,label)=>`<button type="button" aria-pressed="${en===v}" data-act="tod" data-op="english" data-id="${id}" data-k="${v?1:0}">${label}</button>`;
    return `<div class="mathWork"><strong>${L('ألعاب تأكّل الحيوان يوميًا','Games that feed the pet each day')}</strong><div class="pillrow" role="group">${g(1)}${g(2)}${g(3)}</div>
        <small>${L('لعبة لكل مادة. بعدها يقدر يكمّل لعب على قد ما يحب بحروف وصور جديدة، من غير وجبات زيادة. لو اخترت أقل من 3 تتبدّل المواد يوميًا.','One per subject. After that they can keep playing as long as they like, with new letters and pictures but no extra snacks. With fewer than 3, the subjects take turns day by day.')}</small></div>
      <div class="mathWork"><strong>${L('الكلمات بالإنجليزي كمان','English words too')}</strong><div class="pillrow" role="group">${e(false,L('لا','Off'))}${e(true,L('نعم','On'))}</div>
        <small>${L('في ألعاب الحيوانات والصور تُقال الكلمة بالإنجليزي بعد العربي (dog، apple).','In the animal and picture games, the English word follows the Arabic (dog, apple).')}</small></div>`;
  }
  function parentToday(k,day){
    const t=prog(k),played=t.day===day?t.done:[],list=games(k);
    return `<div class="formcard"><div class="row"><div class="mini" style="width:44px;height:44px">${petOf(k)}</div><div class="label">${esc(k.name)} · 🧸</div></div>
      <p class="note" style="margin:0">${day===today()?L(`لعب ${list.filter(g=>played.includes(g.id)).length} من ${list.length} النهارده: `,`Played ${list.filter(g=>played.includes(g.id)).length} of ${list.length} today: `):''}${list.map(g=>`${played.includes(g.id)?'✓':'○'} ${L(...NAME[g.kind])}`).join(' · ')}</p></div>`;
  }
  function progress(k){
    const t=prog(k),found=Object.entries(t.found).sort((a,b)=>b[1]-a[1]);
    const name=id=>{const x=things.find(x=>x[0]===id);return x?`${x[1]} ${x[3]}`:id};
    const shown=new Set(found.map(([w])=>w));
    const fresh=things.filter(x=>x[6]<=step(k)&&!shown.has(x[0]));
    const n=dayNo(k)+(t.day===today()?1:0),arDone=arabic.slice(0,Math.min(n,arabic.length)),enDone=english.slice(0,Math.min(n,english.length));
    return `<div class="formcard" style="gap:10px">
      <div class="label">🧸 ${esc(k.name)} · ${L('المرحلة','Step')} ${step(k)} ${L('من 3','of 3')}</div>
      <p class="note" style="margin:0">${L(`لعب ${arCount(t.days,['يوم واحد','يومين','أيام','يوم'])} · أيام كاملة: ${t.full.length} · أيام متتالية: ${liveStreak(k)}`,`Played ${t.days} days · ${t.full.length} full days · ${liveStreak(k)} in a row`)}</p>
      <div><strong>${L(`عرف ${found.length?arCount(found.length,['كلمة واحدة','كلمتين','كلمات','كلمة']):'0 كلمات'} من أول مرة`,`Found ${found.length} words on the first try`)}</strong><div class="tod-words">${found.map(([w])=>`<span>${name(w)}</span>`).join('')||L('لسه','Not yet')}</div></div>
      ${fresh.length?`<div><strong>${L('كلمات لسه جديدة عليه','Words still new')}</strong><div class="tod-words new">${fresh.map(x=>`<span>${x[1]} ${x[3]}</span>`).join('')}</div></div>`:''}
      <div><strong>${L('الحروف اللي اتعلّمها','Letters met so far')}</strong><div class="tod-words"><span>${arDone.map(x=>x[1]).join(' ')||'–'}</span><span dir="ltr">${enDone.map(x=>x[1]).join(' ')||'–'}</span></div></div>
      <p class="note" style="margin:0">${L('المرحلة تكبر لوحدها مع الأيام والكلمات: صور أكتر للاختيار، عدّ لحد 5، ثم الألوان.','The step grows by itself with days and words found: more pictures to choose from, counting to 5, then colours.')}</p>
    </div>`;
  }
  async function setting(el){
    const id=el.dataset.id,op=el.dataset.op,v=el.dataset.k;
    const target=id?S.kids.find(k=>k.id===id):UI.add;if(!target)return;
    const field=op==='age'?['ageGroup','age_group',v==='toddler'?'toddler':'kid']:op==='games'?['toddlerGames','toddler_games',Math.min(3,Math.max(1,+v||3))]:['toddlerEnglish','toddler_english',v==='1'];
    if(target[field[0]]===field[2])return;
    if(id){const r=await sb.from('kids').update({[field[1]]:field[2]}).eq('id',id).select('id').single();if(failed(r))return}
    target[field[0]]=field[2];sfx('tap');render();
  }

  // ---- taps ----
  function handle(el){
    const op=el.dataset.op,k=curKid(),g=UI.tod;
    if(['age','games','english'].includes(op))return setting(el);
    if(op==='open')return open(k,el.dataset.g);
    if(!g)return;
    if(op==='again'&&g.again)return speak(g.again);
    if(op==='hear')return hear(k,g,el);
    if(op==='pick')return pick(k,g,el);
    if(op==='pop')return pop(k,g,el);
  }
  const busy=()=>UI.screen==='toddler';

  return {on,lines,games,ids,isDone,count,finished,mood,album,step,home,screen,mount,silence,handle,busy,agePicker,settings,parentToday,progress,arabic,english,animals,things};
})();
