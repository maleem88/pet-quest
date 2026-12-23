// Hands-on games for every place but the restaurant, toy shop and supermarket. Like the restaurant's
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
    packBasket:'دوس على السلة عشان تحط فيها عشرة. ولما الباقي يبقى أقل من عشرة، دوس خلّصت.',
    packTruck:'دوس على العربية عشان تحط فيها عشرة. ولما الباقي يبقى أقل من عشرة، دوس خلّصت.',
    pick:'اقطف من الشجرة',lift:'ارفع بالونش',shine:'دوس على كل تفاحة عشان نلمّعها.',fix:'دوس على كل طوبة عشان نثبّتها.',
    share:'دوس على التفاح عشان تحط واحدة في كل سلة، لحد ما التفاح يخلص.',
    house:'وصّل الراكب للبيت رقم',towers:'ابني البرجين. دوس على كل برج لحد ما يكمل.',taller:'أنهي برج أعلى؟',shorter:'أنهي برج أقصر؟',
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
  // عم حسن and his goat take turns. They have their own praise and hints.
  const farmers=[
    {id:'hasan',name:'عم حسن',voice:'mohamed',lines:{
      share:'المحصول كتير السنة دي! ساعدني نوزّعه بالعدل.',build:'صباح الفل! يلا نقطف التفاح.',boxes:'السوق مستني! يلا نجهّز السلال.',light:'التفاح عايز يلمع!',pack:'يلا نعبّي التفاح في السلال.',
      buildNo:'لأ، مش ده العدد. نعدّ تاني؟',packMore:'لسه فيه عشرة، املا سلة كمان.',packLess:'الباقي أقل من عشرة، مش هيملا سلة.'},
      retry:'قرّبت يا بطل! نحسبها تاني؟',help:'على مهلك، وبصّ على التلميح.',yes:'تسلم إيدك! أحلى محصول!'},
    {id:'goat',name:'المعزة سمسمة',voice:'walaa',lines:{
      share:'مااااء! وأنا كمان عايزة تفاح! وزّعه بالعدل.',build:'مااااء! اقطف لي تفاح، أنا جعانة!',boxes:'جهّز السلال قبل ما آكل التفاح كله!',light:'مااااء! لمّع التفاح قبل ما آكله!',pack:'حط التفاح في السلال بسرعة، قبل ما آكله!',
      buildNo:'مااااء! العدد مش مظبوط.',packMore:'لسه فيه عشرة، املا سلة كمان.',packLess:'الباقي أقل من عشرة. ممكن آكلهم؟'},
      retry:'مااااء! مش الرقم ده.',help:'بصّ على التلميح، وأنا مش هاكل حاجة!',yes:'مااااء! برافو! آخد تفاحة بقى؟'}];
  const engineer={id:'sara',name:'المهندسة سارة',voice:'walaa',lines:{
    towers:'عندنا برجين النهارده! يلا نبني.',build:'الونش جاهز! يلا نرفع الطوب.',boxes:'العربيات وصلت! يلا نحمّلها.',light:'الطوب محتاج يتثبّت!',pack:'يلا نحمّل الطوب على العربيات.',
    buildNo:'استنى، عدد الطوب مش مظبوط.',packMore:'لسه فيه عشرة، حمّل عربية كمان.',packLess:'الباقي أقل من عشرة، مش هيملا عربية.',full:'البرج ده كمل! ابني التاني.'}};
  const riders=[
    {id:'bahia',name:'تيتة بهية',voice:'walaa',ride:'وصّلني البيت يا حبيبي، المحشي على النار!',no:'لأ يا حبيبي، مش ده بيتي.',retry:'لأ يا حبيبي، نعدّ تاني.',help:'براحتك خالص، شوف التلميح.',yes:'ربنا يخليك! ليك عندي طبق محشي!'},
    {id:'mido',name:'كابتن ميدو',voice:'mohamed',ride:'بسرعة يا كابتن! الماتش هيبدأ!',no:'مش هنا! بصّ على أرقام البيوت.',retry:'ضاعت! شوطة كمان!',help:'ركّز في التلميح، وهتجيبها!',yes:'جووون! إجابة في المقص!'},
    {id:'hoda',name:'دكتورة هدى',voice:'walaa',ride:'فيه عيّان مستنيني! وصّلني بسرعة لو سمحت.',no:'البيت ده مش هو. ندوّر تاني؟',retry:'مش الرقم ده. جرّب تاني.',help:'خد نفس، وبصّ على التلميح.',yes:'ممتاز! وصلنا في الميعاد!'},
    {id:'aziz',name:'عم عزيز',voice:'mohamed',ride:'عندي حفلة عود الليلة! وصّلني لو سمحت.',no:'لأ، بيتي مش هنا.',retry:'النغمة دي مش مظبوطة. تاني!',help:'واحدة واحدة، على مهلك.',yes:'يا سلام! دي أحلى نغمة!'}
  ];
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
  // Pack a pile into boxes of 10; what's left over stays out.
  function pack(n,item='🧁',box='📦',menu='pack'){
    return {
      menu:plain(menu),
      html:c=>{const boxes=c.boxes||0,left=n-boxes*10;
        return `<div class="visit-boxes">${`<span>${box}<b>10</b></span>`.repeat(boxes)||`<small>${box}</small>`}</div>
          <div class="visit-pile" dir="ltr">${Array.from({length:Math.ceil(left/10)},(_,i)=>`<span>${item.repeat(Math.min(10,left-i*10))}</span>`).join('')}</div>
          <div class="visit-units">${btn('box',0,box+' <b>10</b>','','عبّي 10')}</div>${go}`},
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
  // Deal the apples out, one to every basket at a time, until none are left.
  function share(total,baskets){
    return {
      menu:plain('share'),
      html:c=>{const each=c.each||0,left=total-each*baskets;
        return `<div class="visit-units">${btn('deal',0,`<span class="visit-pile" dir="ltr">${Array.from({length:Math.ceil(left/10)},(_,i)=>`<span>${'🍎'.repeat(Math.min(10,left-i*10))}</span>`).join('')}</span>`,'','واحدة لكل سلة')}</div>
          <div class="visit-baskets">${`<span><i>${'🍎'.repeat(each)}</i>🧺</span>`.repeat(baskets)}</div>`},
      act(op,_,c){
        if(op!=='deal')return;
        c.each=(c.each||0)+1;
        if(c.each*baskets>=total)return 'done';
      }
    };
  }
  // Drive to a house. Some houses have no number, so the kid counts along the
  // street; after two wrong stops every number shows. The question's own
  // missing number stays a question mark.
  function street(houses,target,hidden,gap){
    return {
      menu:{text:`${phrases.house} ${target}.`,files:[clip('house'),`${SAY}num-${target}.mp3`]},
      html:c=>`<div class="visit-street" dir="ltr">${houses.map((v,i)=>{const mark=i===gap?'؟':hidden.has(i)&&!(c.miss>=2)?'':v;
        return btn('house',i,`<span>${['🏠','🏡','🏘️','🏠','🏡'][i%5]}</span><b>${mark}</b>`,'',mark===''?'بيت من غير رقم':'بيت '+mark)}).join('')}</div><div class="visit-road"><span>🚕</span></div>`,
      act(op,i,c){
        if(op!=='house')return;
        if(houses[i]===target&&i!==gap)return 'done';
        c.miss=(c.miss||0)+1;
        return 'no';
      }
    };
  }
  function drive(s,level,r){
    if(s.t==='seq'){
      const known=s.seq.map((_,i)=>i).filter(i=>i!==s.gap);
      return street(s.seq,s.seq[known[Math.floor(r()*known.length)]],new Set(),s.gap);
    }
    const n=level===1?3:5,max=level<=2?5:level<=10?10:level<=15?20:99,base=level===1?1:1+Math.floor(r()*(max-n+1));
    const houses=Array.from({length:n},(_,i)=>base+i),at=Math.floor(r()*n);
    // Past the first levels, the house itself and one more lost their numbers.
    const hidden=new Set(level<=5?[]:[at,(at+1+Math.floor(r()*(n-1)))%n]);
    return street(houses,base+at,hidden,-1);
  }
  const stack=(n,of)=>`<span class="visit-stack">${'<i>🧱</i>'.repeat(n)}${of>n?'<i class="ghost">🧱</i>'.repeat(of-n):''}</span>`;
  function towers(x,y){
    const goal=[x,y];
    return {
      menu:plain('towers'),
      html:c=>`<div class="visit-towers" dir="ltr">${goal.map((g,i)=>btn('brick',i,`${stack(c.up?.[i]||0,g)}<b>${c.up?.[i]||0} / ${g}</b>`,'','برج '+(i+1))).join('')}</div>`,
      act(op,i,c){
        if(op!=='brick')return;
        c.up=c.up||[0,0];
        if(c.up[i]>=goal[i])return 'full';
        c.up[i]++;
        if(c.up[0]===x&&c.up[1]===y)return 'done';
      }
    };
  }
  const higher={
    text:s=>phrases[s.t==='more'?'taller':'shorter'],talk:s=>[clip(s.t==='more'?'taller':'shorter')],
    field:s=>`<div class="visit-towers" dir="ltr">${[s.x,s.y].map(n=>`<div>${stack(n,n)}<b>${n}</b></div>`).join('')}</div>`
  };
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
  function goat(happy){
    const eye=x=>happy?`<path d="M${x-8} 72q8 -12 16 0" stroke="#342033" stroke-width="4" fill="none" stroke-linecap="round"/>`:`<g class="cafe-eyes"><ellipse cx="${x}" cy="70" rx="7" ry="8" fill="#342033"/><circle cx="${x+2}" cy="67" r="2" fill="#fff"/></g>`;
    return `<svg viewBox="0 0 176 156" aria-hidden="true">
      <path d="M66 32Q50 -4 34 8M110 32Q126 -4 142 8" stroke="#b08968" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path fill="#f4ede1" d="M34 159Q34 112 88 108Q142 112 142 159Z"/>
      <ellipse cx="34" cy="62" rx="22" ry="10" fill="#e3d5c0" transform="rotate(18 34 62)"/><ellipse cx="142" cy="62" rx="22" ry="10" fill="#e3d5c0" transform="rotate(-18 142 62)"/>
      <path fill="#fbf6ec" d="M46 58Q46 22 88 22Q130 22 130 58Q128 122 88 124Q48 122 46 58Z"/><path fill="#e3d5c0" d="M70 26q18 26 36 0q-4 -12 -18 -12t-18 12"/>
      ${eye(68)}${eye(108)}<ellipse cx="88" cy="98" rx="24" ry="17" fill="#ffd9cf"/><circle cx="80" cy="92" r="3" fill="#a86b5f"/><circle cx="96" cy="92" r="3" fill="#a86b5f"/>
      <path class="cafe-mouth" d="M78 102Q88 106 98 102Q88 114 78 102" fill="#832e3b"/><path d="M80 121q8 26 16 0" fill="#e3d5c0"/></svg>`;
  }
  const portrait=(w,happy)=>`<div class="cafe-person visit-person">${w===pilot?alien(happy):w===baker||w===engineer||w.id==='hasan'||w.ride?RestaurantGuests.person(w.id,happy):w.id==='goat'?goat(happy):petSVG(w.id,{stage:1,mood:happy?'happy':'hungry'})}</div>`;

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
    // The farm and the builder work the same way with their own things.
    const site={farm:{item:'🍎',ten:'🌳',box:'🧺',nouns:['تفاحة','تفاحات','سلّة','سلال'],verb:'pick',pack:'packBasket',light:['shine','🍏','🍎'],amount:s.t==='sub'?s.b:first},
      build:{item:'🧱',ten:'🏗️',box:'🚚',nouns:['طوبة','طوبات','عربية','عربيات'],verb:'lift',pack:'packTruck',light:['fix','🔨','🧱'],amount:first}}[place];
    if(site){
      const noun=(n,k)=>site.nouns[k+(n>=3&&n<=10?1:0)],n=site.amount;
      if(counting)return ['light',light(s.n,plain(site.light[0]),site.light[1],site.light[2])];
      if(place==='farm'&&(s.t==='div'||s.t==='shareAdd')&&s.factor>0&&s.total>0&&s.total/s.factor<=12)return ['share',share(s.total,s.factor)];
      if(place==='build'&&(s.t==='more'||s.t==='less')&&s.x>0&&s.y>0&&Math.max(s.x,s.y)<=12)return ['towers',towers(s.x,s.y),higher];
      const pile=s.t==='compose'?s.tens*10+s.ones:s.t==='tens'||s.t==='ones'?s.n:0;
      if(pile>=10)return ['pack',pack(pile,site.item,site.box,site.pack)];
      if(n>0){
        const units=[...(n>=10?[{v:10,small:`${site.ten}<b>10</b>`,big:`${site.ten} <b>10</b>`}]:[]),{v:1,small:site.item,big:`${site.item} <b>1</b>`}];
        return ['build',build(n,units,{text:`${phrases[site.verb]} ${n} ${noun(n,0)}، ${phrases.then}`,files:[clip(site.verb),...counted(place,'item',n,true),then]})];
      }
      if((s.t==='mul'||s.t==='twoStep')&&s.groups>0&&s.groups<=10)return ['boxes',build(s.groups,[{v:1,small:site.box,big:`${site.box} <b>${s.factor} ${site.item}</b>`}],{text:`${phrases.boxes} ${s.groups} ${noun(s.groups,2)}، ${phrases.then}`,files:[clip('boxes'),...counted(place,'holder',s.groups,true),then]})];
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
    const own=w=>x=>`${DIR}${w.id}-${x}.mp3`,digits=t=>t.replace(/عشرة/g,'10');
    // Takes turns through a stop, starting somewhere new each day.
    const turn=list=>list[(hash(seed)+i)%list.length];
    if(p.id==='taxi'){
      if(!s)return null;
      const w=turn(riders),o=own(w);
      return {key,name:w.name,portrait:h=>portrait(w,h),line:w.ride,lineClip:o('ride'),place:p,hands:drive(s,ses.level,r),
        no:()=>w.no,noClip:o,yes:w.yes,yesClip:o('yes'),retryClip:o('retry'),helpClip:o('help'),next:'الراكب اللي بعده',prize:'<span class="visit-drive">🚕</span>'};
    }
    const h=hands(p.id,s,r);
    if(!h)return null;
    const [kind,part,ask]=h,w=p.id==='space'?pilot:p.id==='bake'?baker:p.id==='build'?engineer:turn(farmers),o=own(w);
    const base={key,name:w.name,portrait:x=>portrait(w,x),line:digits(w.lines[kind]),lineClip:o(kind),place:p,hands:part,ask,no:x=>digits(w.lines[x]),noClip:o};
    if(w.yes)return {...base,yes:w.yes,yesClip:o('yes'),retryClip:o('retry'),helpClip:o('help'),next:'كمّل الشغل',prize:'🍎 🍎 🍎'};
    // Characters who share the place's voice use its own clips.
    const cheer=hash(key)%2?'yes':'great',fb=x=>`sfx/adventures/${p.id}-${x}.mp3`;
    const [yes,great,next,prize]={
      space:['تمام يا كابتن! انطلقنا!','عاش! الصاروخ طار!','الكوكب اللي بعده','<span class="visit-launch">🚀</span>'],
      bake:['الله على الريحة! برافو!','تمام يا شيف! أحلى كيك!','الطلب اللي بعده','🧁 🧁 🧁'],
      build:['برافو يا باشمهندس!','مظبوط! كده البناء سليم.','الدور اللي بعده','🏢 🏢 🏢']}[p.id];
    return {...base,yes:cheer==='yes'?yes:great,yesClip:fb(cheer),retryClip:fb('retry'),helpClip:fb('help'),next,prize};
  }
  // [file, text, voice] for adventure-visits-voices.mjs.
  const lines=()=>[
    ...Object.entries(phrases).map(([k,t])=>[`say/visit-${k}`,t,'walaa']),
    ...[pilot,baker,engineer,...farmers].flatMap(w=>Object.entries(w.lines).map(([k,t])=>[`visits/${w.id}-${k}`,t,w.voice])),
    ...farmers.flatMap(w=>['retry','help','yes'].map(k=>[`visits/${w.id}-${k}`,w[k],w.voice])),
    ...riders.flatMap(w=>['ride','no','retry','help','yes'].map(k=>[`visits/${w.id}-${k}`,w[k],w.voice])),
    ...patients.flatMap(w=>[...w.needs.map((n,i)=>['need'+i,n[1]]),...['no','retry','help','yes'].map(k=>[k,w[k]])].map(([k,t])=>[`visits/${w.id}-${k}`,t,w.voice]))
  ];
  return {visit,dose,lines};
})();
