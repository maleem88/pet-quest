// Hands-on games for space, the bakery and the vet. Like the restaurant's
// customers, someone turns up, the kid does something with their hands, and
// that leads into the day's math question. MathSession still owns the question
// and its answer, and mistakes in the hands-on part never cost a star.
//
// visit() returns what math-adventure.js needs to run one: who is there, what
// they say, the hands-on part (hands, act), and the clips for each moment.
const AdventureVisits=(()=>{
  const SAY='sfx/say/',DIR='sfx/visits/';
  // ---- what's said ----
  // Walaa's instructions: sfx/say/visit-<key>.mp3, joined with number clips.
  const phrases={
    up:'دوس على النجوم بالترتيب، من الصغير للكبير.',down:'دوس على النجوم بالترتيب، من الكبير للصغير.',
    stars:'دوس على كل نجمة عشان تنوّر.',cream:'دوس على كل كب كيك عشان نحط الكريمة.',
    charge:'حط في الصاروخ',tray:'حط على الصينية',boxes:'جهّز',then:'وبعدين دوس خلّصت.',
    pack:'دوس على العلبة عشان تحط فيها عشرة. ولما الباقي يبقى أقل من عشرة، دوس خلّصت.',
    treat:'اسمع الحيوان محتاج إيه، ودوس على العلاج الصح.'
  };
  // Characters' own lines: sfx/visits/<who>-<key>.mp3. Praise, "try again" and
  // hints in space and the bakery reuse those places' clips in sfx/adventures.
  const pilot={id:'zizo',name:'زيزو',voice:'mohamed',lines:{
    seq:'الكود اتلخبط! رتّب النجوم معايا.',build:'الوقود خلص! حط نجوم في الصاروخ.',light:'الدنيا ضلمة! نوّر لنا النجوم.',
    seqNo:'مش دي لسه. بصّ على الأرقام تاني.',buildNo:'العدد مش مظبوط. نعدّ النجوم تاني؟'}};
  const baker={id:'fawzia',name:'تيتة فوزية',voice:'walaa',lines:{
    pack:'خبزنا كتير! ساعدني نعبّي العلب.',build:'أهلًا يا شاطر! يلا نجهّز الصينية.',boxes:'الطلبات كتير! يلا نجهّز العلب.',light:'الكب كيك محتاج كريمة!',
    buildNo:'استنى، نعدّ تاني سوا.',packMore:'لسه فيه عشرة، ينفع نملا علبة كمان.',packLess:'الباقي أقل من عشرة، مش هيملا علبة.'}};
  const cures=[['🩹','لزقة'],['💧','نقط'],['🌡️','ترمومتر'],['🧊','تلج'],['🪥','فرشة سنان'],['🧣','كوفية']];
  const patients=[
    {id:'cat',name:'بسبس',voice:'walaa',needs:[[0,'رجلي اتعوّرت وأنا بنُط. ممكن لزقة؟'],[2,'حاسة إني سخنة أوي. ممكن ترمومتر؟']],
      no:'لأ، مش ده. اسمعني تاني!',retry:'الدوا مش مظبوط. نحسبها تاني؟',help:'واحدة واحدة، بصّ على التلميح.',yes:'الوجع راح! شكرًا يا دكتور!'},
    {id:'bunny',name:'أرنوبة',voice:'walaa',needs:[[4,'سناني بتوجعني من كتر الجزر. ممكن فرشة سنان؟'],[0,'ودني اتخربشت في الشجرة. ممكن لزقة؟']],
      no:'مش ده اللي محتاجاه. اسمعني تاني!',retry:'قرّبت! جرّب رقم تاني.',help:'خد وقتك، ونحسبها سوا.',yes:'هنُط تاني! إنت أشطر دكتور!'},
    {id:'owl',name:'لولي',voice:'walaa',needs:[[1,'عيني بتحرقني من السهر. ممكن نقط؟'],[5,'زوري واجعني من البرد. ممكن كوفية؟']],
      no:'لأ يا دكتور، محتاجة حاجة تانية.',retry:'مش الرقم ده. نراجع الدوا؟',help:'بصّ على التلميح اللي تحت.',yes:'بقيت زي الفل! تسلم إيدك!'},
    {id:'fox',name:'تعلوب',voice:'mohamed',needs:[[3,'راسي اتخبطت وورمت. ممكن تلج؟'],[5,'بردان أوي وبكُحّ. ممكن كوفية؟']],
      no:'لأ، مش ده! اسمعني تاني.',retry:'الحساب مش مظبوط. مرة كمان!',help:'بالراحة، شوف التلميح.',yes:'يا سلام! خفّيت خلاص!'},
    {id:'dragon',name:'شرار',voice:'mohamed',needs:[[2,'بطلّع نار كتير النهارده! ممكن ترمومتر؟'],[3,'بُقّي سخن من النار. ممكن تلج؟']],
      no:'مش ده يا دكتور! جرّب حاجة تانية.',retry:'لسه مش الرقم. جرّب تاني!',help:'ولا يهمّك، التلميح هيساعدك.',yes:'عاش يا دكتور! النار هديت!'},
    {id:'turtle',name:'سلحوف',voice:'mohamed',needs:[[0,'ضهري اتخبط في صخرة. ممكن لزقة؟'],[1,'دخل رمل في عيني. ممكن نقط؟']],
      no:'لأ، محتاج حاجة تانية.',retry:'مش ده الرقم. نجرّب تاني على مهلنا؟',help:'واحدة واحدة زيّي، وشوف التلميح.',yes:'شكرًا يا دكتور! هجري دلوقتي!'}
  ];
  // The vet's questions are about medicine. It's written like a place, so the
  // same wording, voice and pictures code reads it (clips: sfx/say/dose-*.mp3).
  const dose={id:'dose',two:['نقطتين','مرتين'],itemF:1,item:['نقطة','نقط','💧'],holder:['مرة','مرات','🥄',1],
    where:'في المعلقة',has:'فيها',inEach:'كل مرة',each:'كل مرة',seq:'الأرقام',
    add:['الدوا الصبح','وبالليل',' كمان. كلهم كام؟'],
    sub:['في الإزازة','واستخدمنا','. فاضل كام؟'],
    missing:['الدوا المطلوب','وادّينا منهم','. ناقص كام؟']};

  // ---- hands-on parts ----
  // Each has menu (what to do, as text and clips), html(c) and act(op,n,c),
  // which returns 'done', the key of a "not yet" line, or nothing. c is this
  // visit's state, kept in memory by math-adventure.js.
  const btn=(op,n,body,cls='',label='')=>`<button class="${cls}" data-act="adv" data-op="${op}" data-n="${n}"${label?` aria-label="${label}"`:''}>${body}</button>`;
  const go='<button class="cafe-go" data-act="adv" data-op="serve">خلّصت ✓</button>';
  const clip=k=>`${SAY}visit-${k}.mp3`;
  const plain=k=>({text:phrases[k].replace(/عشرة/g,'10'),files:[clip(k)]});
  // "تلات علب", "حداشر علبة": the place's own noun clips around the number.
  function counted(id,noun,n,feminine){
    const w=k=>`${SAY}${id}-${noun}-${k}.mp3`;
    return n===1?[w('one'),`${SAY}any-${feminine?'wahda':'wahed'}.mp3`]:n===2?[w('two')]
      :n<=10?[`${SAY}num-short-${n}.mp3`,w('many')]:[`${SAY}num-${n}.mp3`,w('one')];
  }
  // Put the code's numbers in order. The missing one stays missing: it's the question.
  function sequence(s,r){
    const known=s.seq.map((v,i)=>({v,i})).filter(x=>x.i!==s.gap),stars=known.slice();
    do{for(let a=stars.length-1;a;a--){const b=Math.floor(r()*(a+1));[stars[a],stars[b]]=[stars[b],stars[a]]}}while(stars.every((x,j)=>x===known[j]));
    return {
      menu:plain(s.seq[1]>s.seq[0]?'up':'down'),
      html:c=>{const at=c.at||0,placed=new Set(known.slice(0,at).map(x=>x.i));
        return `<div class="adv-code visit-code" dir="ltr">${s.seq.map((v,i)=>`<span class="${placed.has(i)?'':'missing'}">${placed.has(i)?v:i===s.gap?'؟':''}</span>`).join('')}</div>
          <div class="visit-stars" dir="ltr">${stars.map(x=>placed.has(x.i)?'<i></i>':btn('pick',x.i,`<b>${x.v}</b>`,'visit-star')).join('')}</div>`},
      act(op,n,c){
        if(op!=='pick')return;
        if(known[c.at||0].i!==n)return 'seqNo';
        c.at=(c.at||0)+1;
        if(c.at===known.length)return 'done';
      }
    };
  }
  // Build an amount out of pieces: stars in tens and ones, cakes, or boxes.
  function build(target,units,menu){
    const sum=c=>(c.tray||[]).reduce((t,i)=>t+units[i].v,0);
    return {
      menu,
      html:c=>`<div class="cafe-tray"><strong dir="ltr">${c.wrong?`${sum(c)} / ${target}`:`🎯 ${target}`}</strong>${(c.tray||[]).map((u,i)=>btn('remove',i,units[u].small+'<small>×</small>','','شيل')).join('')}</div>
        <div class="visit-units">${units.map((u,i)=>btn('add',i,u.big,'','زوّد '+u.v)).join('')}</div>${go}`,
      act(op,n,c){
        c.tray=c.tray||[];
        if(op==='add'&&c.tray.length<20)c.tray.push(n);
        else if(op==='remove')c.tray.splice(n,1);
        else if(op==='serve')return sum(c)===target?'done':'buildNo';
      }
    };
  }
  // Pack a pile of cakes into boxes of 10; what's left over stays out.
  function pack(n){
    return {
      menu:plain('pack'),
      html:c=>{const boxes=c.boxes||0,left=n-boxes*10;
        return `<div class="visit-boxes">${'<span>📦<b>10</b></span>'.repeat(boxes)||'<small>العلب هنا</small>'}</div>
          <div class="visit-pile" dir="ltr">${Array.from({length:Math.ceil(left/10)},(_,i)=>`<span>${'🧁'.repeat(Math.min(10,left-i*10))}</span>`).join('')}</div>
          <div class="visit-units">${btn('box',0,'📦 <b>10</b>','','املا علبة')}</div>${go}`},
      act(op,_,c){
        const left=n-(c.boxes||0)*10;
        if(op==='box'){if(left<10)return 'packLess';c.boxes=(c.boxes||0)+1}
        else if(op==='serve')return left>=10?'packMore':'done';
      }
    };
  }
  // Touch every one, so a small kid counts with their finger.
  function light(n,menu,off,on){
    return {
      menu,
      html:c=>`<div class="visit-light">${Array.from({length:n},(_,i)=>c.lit?.[i]?`<span>${on}</span>`:btn('light',i,off,'','رقم '+(i+1))).join('')}</div>`,
      act(op,i,c){
        if(op!=='light')return;
        c.lit={...c.lit,[i]:true};
        if(Object.keys(c.lit).length===n)return 'done';
      }
    };
  }
  function treat(need){
    return {
      menu:plain('treat'),
      html:()=>`<div class="cafe-food">${cures.map((t,i)=>btn('cure',i,`<span>${t[0]}</span><b>${t[1]}</b>`)).join('')}</div>`,
      act:(op,n)=>op!=='cure'?undefined:n===need?'done':'no'
    };
  }

  // ---- who's there ----
  function alien(happy){
    const eye=x=>happy?`<path d="M${x-9} 72q9 -14 18 0" stroke="#17324d" stroke-width="5" fill="none" stroke-linecap="round"/>`
      :`<g class="cafe-eyes"><ellipse cx="${x}" cy="70" rx="9" ry="12" fill="#17324d"/><circle cx="${x+3}" cy="65" r="3" fill="#fff"/></g>`;
    return `<svg viewBox="0 0 176 156" aria-hidden="true">
      <path d="M60 30L48 6M116 30L128 6" stroke="#58b368" stroke-width="6" stroke-linecap="round"/><circle cx="47" cy="7" r="8" fill="#ffd166"/><circle cx="129" cy="7" r="8" fill="#ffd166"/>
      <path fill="#eef3ff" d="M30 159Q30 112 88 108Q146 112 146 159Z"/><path fill="#ff7a59" d="M74 126h28v12H74z"/>
      <ellipse cx="88" cy="70" rx="56" ry="48" fill="#7ed88b"/><circle cx="88" cy="70" r="66" fill="#bfe4ff" opacity=".28" stroke="#fff" stroke-width="4"/>
      <g fill="#ff8a9b" opacity=".5"><ellipse cx="50" cy="86" rx="9" ry="5"/><ellipse cx="126" cy="86" rx="9" ry="5"/></g>
      ${eye(66)}${eye(110)}<path class="cafe-mouth" d="M74 92Q88 98 102 92Q88 114 74 92" fill="#832e3b"/></svg>`;
  }
  const portrait=(w,happy)=>`<div class="cafe-person visit-person">${w===pilot?alien(happy):w===baker?RestaurantGuests.person('fawzia',happy):petSVG(w.id,{stage:1,mood:happy?'happy':'hungry'})}</div>`;

  // The hands-on part that suits a question, or null to leave it as it is.
  function hands(place,s,r){
    if(!s)return null;
    // The amount the story starts with.
    const first={add:s.a,sub:s.a,missing:s.known}[s.t];
    const counting=s.t==='count'&&s.n>0;
    const then=clip('then');
    if(place==='space'){
      if(s.t==='seq')return ['seq',sequence(s,r)];
      if(counting)return ['light',light(s.n,plain('stars'),'☆','⭐')];
      if(first>0){
        const units=[...(first>=10?[{v:10,small:'🌟<b>10</b>',big:'🌟 <b>10</b>'}]:[]),{v:1,small:'⭐',big:'⭐ <b>1</b>'}];
        return ['build',build(first,units,{text:`${phrases.charge} ${first} ${first>=3&&first<=10?'نجوم':'نجمة'}، ${phrases.then}`,files:[clip('charge'),...counted('space','item',first,true),then]})];
      }
    }
    if(place==='bake'){
      if(counting)return ['light',light(s.n,plain('cream'),'🥣','🧁')];
      const pile=s.t==='compose'?s.tens*10+s.ones:s.t==='tens'||s.t==='ones'?s.n:first;
      if(pile>=10)return ['pack',pack(pile)];
      if(first>0)return ['build',build(first,[{v:1,small:'🧁',big:'🧁 +'}],{text:`${phrases.tray} ${first} كب كيك، ${phrases.then}`,files:[clip('tray'),...counted('bake','item',first),then]})];
      if(s.t==='mul'&&s.groups>0&&s.groups<=10)return ['boxes',build(s.groups,[{v:1,small:'📦',big:`📦 <b>${s.factor} 🧁</b>`}],{text:`${phrases.boxes} ${s.groups} ${s.groups>=3?'علب':'علبة'}، ${phrases.then}`,files:[clip('boxes'),...counted('bake','holder',s.groups,true),then]})];
    }
    return null;
  }
  const doses=['add','sub','missing','mul','div','compose','twoStep','shareAdd'];

  function visit(p,k,m){
    const s=m.q.parts,ses=m.session,i=ses.history.length;
    const seed=[k.id,ses.day,ses.start,ses.extra,p.id].join('|'),key=seed+'|'+i,r=rng(hash(key));
    if(p.id==='vet'){
      if(!s||!(doses.includes(s.t)||s.t==='count'&&s.n>0)||s.a===0||s.b===0||s.known===0)return null;
      const o=rng(hash(seed)),line=patients.slice();
      for(let a=line.length-1;a;a--){const b=Math.floor(o()*(a+1));[line[a],line[b]]=[line[b],line[a]]}
      const w=line[i%line.length],n=hash(key)%2,own=x=>`${DIR}${w.id}-${x}.mp3`;
      return {key,name:w.name,portrait:h=>portrait(w,h),line:w.needs[n][1],lineClip:own('need'+n),place:dose,hands:treat(w.needs[n][0]),
        no:()=>w.no,noClip:own,yes:w.yes,yesClip:own('yes'),retryClip:own('retry'),helpClip:own('help'),next:'المريض اللي بعده',prize:'💚 💚 💚'};
    }
    const h=hands(p.id,s,r);
    if(!h)return null;
    const [kind,part]=h,w=p.id==='space'?pilot:baker,own=x=>`${DIR}${w.id}-${x}.mp3`,fb=x=>`sfx/adventures/${p.id}-${x}.mp3`;
    const cheer=hash(key)%2?'yes':'great';
    return {key,name:w.name,portrait:x=>portrait(w,x),line:w.lines[kind].replace(/عشرة/g,'10'),lineClip:own(kind),place:p,hands:part,
      no:x=>w.lines[x].replace(/عشرة/g,'10'),noClip:own,
      yes:{space:{yes:'تمام يا كابتن! انطلقنا!',great:'عاش! الصاروخ طار!'},bake:{yes:'الله على الريحة! برافو!',great:'تمام يا شيف! أحلى كيك!'}}[p.id][cheer],
      yesClip:fb(cheer),retryClip:fb('retry'),helpClip:fb('help'),
      next:p.id==='space'?'الكوكب اللي بعده':'الطلب اللي بعده',prize:p.id==='space'?'<span class="visit-launch">🚀</span>':'🧁 🧁 🧁'};
  }
  // [file, text, voice] for adventure-visits-voices.mjs.
  const lines=()=>[
    ...Object.entries(phrases).map(([k,t])=>[`say/visit-${k}`,t,'walaa']),
    ...[pilot,baker].flatMap(w=>Object.entries(w.lines).map(([k,t])=>[`visits/${w.id}-${k}`,t,w.voice])),
    ...patients.flatMap(w=>[...w.needs.map((n,i)=>['need'+i,n[1]]),...['no','retry','help','yes'].map(k=>[k,w[k]])].map(([k,t])=>[`visits/${w.id}-${k}`,t,w.voice]))
  ];
  return {visit,dose,lines};
})();
