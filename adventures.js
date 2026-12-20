// A single completed-stop count identifies both the round and the next game.
// Replay sessions have no write access to the active trail.
const Adventures=(()=>{
  const stops=[
    ['restaurant','🍔','مطعمي الصغير','شيف'],
    ['vet','🐾','مستشفى الحيوانات','دكتور الحيوانات'],
    ['space','🚀','رحلة الفضاء','رائد الفضاء'],
    ['farm','🌻','مزرعتي','مزارع'],
    ['build','🏗️','المهندس الصغير','مهندس'],
    ['bake','🧁','المخبز الصغير','خبّاز'],
    ['toys','🧸','محل الألعاب','خبير الهدايا'],
    ['taxi','🚕','سواق التاكسي','كابتن'],
    ['market','🛒','السوبر ماركت','كاشير']
  ];
  const icon=n=>stops[n%stops.length][1],title=n=>stops[n%stops.length][2];
  const lap=n=>1+Math.floor(n/stops.length);
  // Numbers show as 1, 2, 3 while the words stay Arabic.
  const digits=n=>String(n);
  const act=(op,n='')=>`data-act="trail" data-op="${op}" data-n="${n}"`;
  let session,voice,page=1;
  // Progress lives on the kid's row (kids.adventure_n, kids.adventure_resume),
  // so every device continues the same trail. Saved puzzles contain plain text,
  // never HTML or attribute delimiters: anything else is dropped.
  function clean(value){
    try{
      return JSON.parse(JSON.stringify(value),(_,v)=>{
        if(typeof v==='string'&&/[<>"&]/.test(v))throw Error('Invalid puzzle data');
        return v;
      });
    }catch{return null}
  }
  function fromRow(r){
    const n=Number.isSafeInteger(r.adventure_n)&&r.adventure_n>=0?r.adventure_n:0;
    const resume=r.adventure_resume&&clean(r.adventure_resume);
    return {n,resume:resume&&Number.isInteger(resume.level)&&resume.data&&typeof resume.data==='object'?resume:null};
  }
  const progress=k=>k.adventure||(k.adventure={n:0,resume:null});
  // Writes run one at a time and only apply while the row is still at the stop
  // this device is playing, so a stale device can never move the trail back.
  let chain=Promise.resolve(),writing=0,timer=null,queued=null;
  function write(id,values,guard){
    writing++;
    chain=chain.then(()=>guard(sb.from('kids').update(values).eq('id',id)).select('id').then(r=>{
      if(!failed(r)&&!r.data.length)scheduleReload();
      return r;
    })).catch(e=>{failed({error:e});return null}).finally(()=>writing--);
    return chain;
  }
  function flush(){
    clearTimeout(timer);timer=null;
    if(!queued)return;
    const {id,n,resume}=queued;queued=null;
    write(id,{adventure_resume:resume},q=>q.eq('adventure_n',n));
  }
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
  window.addEventListener('pagehide',flush);
  const busy=()=>writing>0||!!queued;
  function save(data,complete=false){
    if(!session||session.replay||session.id!==curKid()?.id)return;
    const p=progress(curKid());
    if(p.n!==session.n)return;
    if(complete){
      clearTimeout(timer);timer=null;queued=null;
      p.n++;p.resume=null;
      write(session.id,{adventure_n:p.n,adventure_resume:null},q=>q.eq('adventure_n',session.n));
      return;
    }
    // Every tap saves; batch them so a game is one write every second or so.
    p.resume=clean({level:session.level,data});
    queued={id:session.id,n:session.n,resume:p.resume};
    if(!timer)timer=setTimeout(flush,1000);
  }
  // One time per kid: bring up progress kept on this device by version 4.5 and
  // older. The furthest trail wins; a device's saved game fills an empty slot.
  const adopted=new Set();
  function adopt(k){
    if(adopted.has(k.id))return;
    adopted.add(k.id);
    const key='pq-adventures-v1:'+k.id;
    let local=null;
    try{
      local=clean(JSON.parse(localStorage.getItem(key)));
      if(!local&&localStorage.getItem('restaurant-stamp:'+k.id))local={n:1};
    }catch{}
    if(!local||!Number.isSafeInteger(local.n)||local.n<0)return;
    const p=progress(k),resume=local.resume?.data&&Number.isInteger(local.resume.level)?local.resume:null;
    const forget=r=>{if(r&&!r.error)try{localStorage.removeItem(key)}catch{}};
    if(local.n>p.n){
      p.n=local.n;p.resume=resume;
      write(k.id,{adventure_n:local.n,adventure_resume:resume},q=>q.lt('adventure_n',local.n)).then(forget);
    }else if(local.n===p.n&&resume&&!p.resume){
      p.resume=resume;
      write(k.id,{adventure_resume:resume},q=>q.eq('adventure_n',local.n).is('adventure_resume',null)).then(forget);
    }else forget({});
  }
  function entry(k){
    adopt(k);
    const {n,resume}=progress(k);
    const dots=stops.map((s,i)=>`<i class="${i<n%9?'past':i===n%9?'here':''}"></i>`).join('');
    return `<section class="trail-home" dir="rtl" lang="ar">
      <div><b>مغامرات الحساب · الجولة ${digits(lap(n))}</b>
      ${n?`<button ${act('album')}>🏅 مغامراتي</button>`:''}</div>
      <button class="trail-open" ${act('start')}><span>${icon(n)}</span>
      <strong>${title(n)}</strong>
      <b>${resume?.level===k.levels.math?'كمّل':'العب'} ←</b></button>
      <button class="trail-open trail-locked" ${act('locked')}>
        <span aria-hidden="true">${icon(n+1)}</span>
        <strong><small>${lap(n+1)===lap(n)?'المغامرة الجاية':'الجولة '+digits(lap(n+1))}</small>${title(n+1)}</strong>
        <b>${ic('lock')} مقفولة</b>
      </button>
      <div class="trail-dots" aria-label="المحطة ${digits(n%9+1)} من 9">${dots}</div></section>`;
  }
  function album(){
    const {n}=progress(curKid()),first=(page-1)*9;
    return `<main class="adv" dir="rtl" lang="ar"><header><button data-act="toHome">→ رجوع</button><h1>🏅 مغامراتي</h1></header>
      <div class="trail-pages"><button ${act('page',page-1)} ${page===1?'disabled':''}>→</button>
      الجولة ${digits(page)}<button ${act('page',page+1)} ${first+9>=n?'disabled':''}>←</button></div>
      <p>العب أي مغامرة خلّصتها من غير ما تغيّر مكانك في الرحلة.</p>
      <div class="trail-album">${stops.slice(0,n-first).map(([id,emoji,name,badge],i)=>`<button ${act('again',first+i)}>
      <span>${emoji}</span>${name}<small>🏅 ${badge}</small></button>`).join('')}</div></main>`;
  }
  function nextButton(){
    const n=progress(curKid()).n;
    return `<button class="cafe-go" ${act('start')}>${session.replay?'كمّل الرحلة':n%9?'المحطة الجاية':'جولة جديدة'} · ${icon(n)} ${title(n)} ←</button>`;
  }
  function start(replayN){
    silence();
    const k=curKid();adopt(k);flush();
    const p=progress(k),replay=replayN!==undefined;
    if(replay&&(!Number.isInteger(replayN)||replayN<0||replayN>=p.n))return;
    const n=replay?replayN:p.n,level=k.levels.math||1;
    const id=stops[n%9][0],saved=!replay&&p.resume?.level===level?p.resume.data:null;
    session={n,replay,id:k.id,game:id,level};
    if(id==='restaurant'){Restaurant.start(saved,lap(n));return}
    const play=saved||{i:0,streak:0,adjust:0};
    session.play=play;
    if(!play.q)newQuestion();
    go('adventure');speak(play.q.won?play.q.feedback:play.q.line);
  }
  function newQuestion(){
    const {play,game,level,n}=session;
    // Increase the challenge within the parent's ceiling, including after a replay.
    const tier=Math.max(0,Math.min(6,lap(n)-1+Math.floor(play.i/2)+play.adjust));
    play.q=AdventureGames.make(game,level,tier,play.i);
    save(play);
  }
  function silence(){
    if(voice){voice.pause();voice=null}
    app.querySelector('.adv-talking')?.classList.remove('adv-talking');
  }
  function speak(key,game=session.game){
    silence();
    const a=voice=new Audio(`sfx/adventures/${game}-${key}.mp3`);
    a.onplaying=()=>{if(voice===a)app.querySelector('.adv-guide')?.classList.add('adv-talking')};
    a.onended=()=>{if(voice===a)silence()};
    a.play().catch(()=>{if(voice===a){silence();if(game!=='trail')showToast('الصوت مش متاح دلوقتي. التعليمات مكتوبة فوق.')}});
  }
  function screen(){
    const {game,n,play,replay}=session,{q,i}=play,k=curKid(),last=i===4&&q.won;
    const lines=AdventureLines[game];
    return `<main dir="rtl" lang="ar" class="adv adv-${game} ${q.won?'adv-won':''}">
      <header><button data-act="toHome" aria-label="رجوع">→</button>
        <h1>${icon(n)} ${title(n)}</h1><b>${replay?'إعادة':'جولة'} ${digits(lap(n))}</b></header>
      <div class="adv-steps" aria-label="تحدي ${digits(i+1)} من 5">${[0,1,2,3,4].map(j=>`<span class="${j<i||j===i&&q.won?'lit':j===i?'now':''}">${j<i||j===i&&q.won?'★':digits(j+1)}</span>`).join('')}</div>
      <section class="adv-world">
        <div class="adv-guide"><div>${petSVG(k.pet.type,{wear:k.wearing,mood:q.won?'happy':'ok'})}</div>
          <p aria-live="polite">${lines[q.feedback||q.line]}</p>
          <button ${act('voice')} aria-label="اسمع تاني">🔊</button></div>
        ${AdventureGames.scene(game,q)}
      </section>
      ${q.won?`<section class="adv-success"><h2>${last?`🏅 شارة ${stops[n%9][3]} · ${digits(lap(n))}`:'🌟'.repeat(i+1)}</h2>
        ${last?nextButton():`<button class="cafe-go" ${act('next')}>التحدّي اللي بعده ←</button>`}
        ${last?`<button ${act('again',n)}>العب تاني</button><canvas class="confetti" id="confetti"></canvas>`:''}</section>`:
        `<section class="adv-console"><div class="adv-ask"><button class="say-btn" ${act('instruct')} aria-label="اسمع المطلوب">🔊</button><h2>${q.ask}</h2></div>
        ${q.tries>=2?`<div class="adv-hint">💡 ${q.hint}</div>`:''}
        ${AdventureGames.controls(q)}</section>`}
      <footer><img src="${faceUrl(k,q.won?'happy':'neutral')}" alt="">${esc(k.name)} و${esc(k.pet.name)}</footer>
    </main>`;
  }
  function handle(el){
    const {op,n}=el.dataset;
    if(op==='locked'){
      showToast(AdventureLines.trail.locked);
      speak('locked','trail');
      return;
    }
    if(op==='start'){start();return}
    if(op==='album'){page=lap(progress(curKid()).n-1);go('album');return}
    if(op==='page'){page=+n;render();return}
    if(op==='again'){start(+n);return}
    const {play}=session,q=play.q;
    if(op==='voice'){speak(q.won?q.feedback:q.line);return}
    // The instruction, read by the instructions voice, so the kid can hear what to do.
    if(op==='instruct'){speak(q.line);return}
    if(q.won){
      if(op==='next'&&play.i<4){
        play.i++;newQuestion();render();window.scrollTo(0,0);speak(play.q.line);
      }
      return;
    }
    const result=AdventureGames.move(q,op,+n);
    if(result==null){q.feedback='';sfx('tap');save(play);render();return}
    if(result){
      q.won=true;
      play.streak=q.tries?0:play.streak+1;
      play.adjust=q.tries>=2?-1:play.streak>=3?1:0;
      q.feedback=play.i===4?'done':pick(['yes','great']);
      sfx('yay');
    }else{
      q.tries++;q.feedback=q.tries>=2?'help':'retry';
    }
    const complete=q.won&&play.i===4;
    save(play,complete);render();window.scrollTo(0,0);speak(q.feedback);
    if(complete)confetti();
  }
  return {entry,album,screen,handle,save,silence,nextButton,fromRow,busy};
})();
