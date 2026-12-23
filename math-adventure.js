// Adventures mode: the daily math, dressed up as a place. MathSession still
// picks every question, checks every answer and saves the day, so progress and
// level-ups are the same in both modes. This module draws the question inside
// the place, reads the instruction aloud and pays each finished stop in stars.
const MathAdventure=(()=>{
  // Numbers show as 1, 2, 3 while the words stay Arabic.
  const num=n=>String(n);
  // item and holder: [one, many, emoji]; holder also says whether it is
  // feminine, itemF whether the item is, and two holds the words for 2 of each.
  // add, sub and missing are [before the counted number, before the plain
  // number, after it]. The on-screen text and Walaa's phrase clips both come
  // from these, so what the kid reads is what they hear.
  const places=[
    {id:'restaurant',two:['ساندوتشين','صينيتين'],itemF:0,icon:'🍔',title:'مطعمي الصغير',badge:'شيف',item:['ساندوتش','ساندوتشات','🍔'],holder:['صينية','صواني','🍽️',1],
      where:'على الصينية',has:'عليها',inEach:'على كل صينية',each:'كل صينية عليها',seq:'أرقام الترابيزات',
      add:['الزبون طلب','وبعدين طلب',' كمان. الطلب كله كام؟'],
      sub:['عملنا','واتباع منهم','. فاضل كام؟'],
      missing:['الطلب','وجهّزنا','. ناقص كام؟']},
    {id:'vet',two:['حيوانين','قفصين'],itemF:0,icon:'🐾',title:'مستشفى الحيوانات',badge:'دكتور الحيوانات',item:['حيوان','حيوانات','🐶'],holder:['قفص','أقفاص','🏠',0],
      where:'في العيادة',has:'فيه',inEach:'في كل قفص',each:'كل قفص فيه',seq:'أرقام الأقفاص',
      add:['كان في العيادة','وجه',' كمان. بقوا كام؟'],
      sub:['كان في العيادة','وخفّ منهم',' وروّحوا. فاضل كام؟'],
      missing:['محتاجين نكشف على','وكشفنا على','. فاضل كام؟']},
    {id:'space',two:['نجمتين','صاروخين'],itemF:1,icon:'🚀',title:'رحلة الفضاء',badge:'رائد الفضاء',item:['نجمة','نجوم','⭐'],holder:['صاروخ','صواريخ','🚀',0],
      where:'في السما',has:'فيه',inEach:'في كل صاروخ',each:'كل صاروخ ياخد',seq:'أرقام كود الصاروخ',
      add:['جمعنا','ولقينا',' كمان. بقوا كام؟'],
      sub:['كان معانا','واستخدمنا',' وقود للصاروخ. فاضل كام؟'],
      missing:['الخزّان محتاج','وحطّينا','. ناقص كام؟']},
    {id:'farm',two:['تفاحتين','سلّتين'],itemF:1,icon:'🌻',title:'مزرعتي',badge:'مزارع',item:['تفاحة','تفاحات','🍎'],holder:['سلّة','سلال','🧺',1],
      where:'على الشجرة',has:'فيها',inEach:'في كل سلّة',each:'كل سلّة فيها',seq:'أرقام صفوف الغيط',
      add:['قطفنا','وبعدين قطفنا',' كمان. بقوا كام؟'],
      sub:['كان على الشجرة','وقطفنا','. فاضل كام؟'],
      missing:['السلّة بتاخد','وفيها','. ناقص كام؟']},
    {id:'build',two:['طوبتين','عربيتين'],itemF:1,icon:'🏗️',title:'المهندس الصغير',badge:'مهندس',item:['طوبة','طوبات','🧱'],holder:['عربية','عربيات','🚚',1],
      where:'في الحيطة',has:'شايلة',inEach:'كل عربية شايلة',each:'كل عربية تشيل',seq:'أرقام أدوار العمارة',
      add:['بنينا','وبعدين حطّينا',' كمان. بقوا كام؟'],
      sub:['كان معانا','واستخدمنا',' في الحيطة. فاضل كام؟'],
      missing:['الحيطة محتاجة','وحطّينا','. ناقص كام؟']},
    {id:'bake',two:['اتنين كب كيك','علبتين'],itemF:0,icon:'🧁',title:'المخبز الصغير',badge:'خبّاز',item:['كب كيك','كب كيك','🧁'],holder:['علبة','علب','📦',1],
      where:'في الصينية',has:'فيها',inEach:'في كل علبة',each:'كل علبة فيها',seq:'أرقام الطلبات',
      add:['خبزنا','وبعدين خبزنا',' كمان. بقوا كام؟'],
      sub:['خبزنا','واتباع منهم','. فاضل كام؟'],
      missing:['الطلب','وجهّزنا','. ناقص كام؟']},
    {id:'toys',two:['لعبتين','رفّين'],itemF:1,icon:'🧸',title:'محل الألعاب',badge:'خبير الهدايا',item:['لعبة','لعب','🧸'],holder:['رف','رفوف','🗄️',0],
      where:'على الرف',has:'عليه',inEach:'على كل رف',each:'كل رف عليه',seq:'أرقام الرفوف',
      add:['كان في المحل','ووصل',' كمان. بقوا كام؟'],
      sub:['كان في المحل','واتباع منهم','. فاضل كام؟'],
      missing:['الرف بياخد','وعليه','. ناقص كام؟']},
    {id:'taxi',two:['راكبين','اتنين تاكسي'],itemF:0,icon:'🚕',title:'سواق التاكسي',badge:'كابتن',item:['راكب','ركّاب','🧍'],holder:['تاكسي','تاكسيات','🚕',0],
      where:'على المحطة',has:'فيه',inEach:'في كل تاكسي',each:'كل تاكسي فيه',seq:'أرقام البيوت',
      add:['ركب معانا','وفي المحطة اللي بعدها ركب',' كمان. بقوا كام؟'],
      sub:['كان معانا','ونزل','. فاضل كام؟'],
      missing:['محتاجين نوصّل','ووصّلنا','. فاضل كام؟']},
    {id:'market',two:['برتقانتين','كيسين'],itemF:1,icon:'🛒',title:'السوبر ماركت',badge:'كاشير',item:['برتقانة','برتقانات','🍊'],holder:['كيس','أكياس','🛍️',0],
      where:'في الكيس',has:'فيه',inEach:'في كل كيس',each:'كل كيس فيه',seq:'أرقام الممرات',
      add:['حطّينا في العربية','وبعدين',' كمان. بقوا كام؟'],
      sub:['كان على الرف','واشترينا','. فاضل كام؟'],
      missing:['الليستة فيها','وأخدنا','. ناقص كام؟']}
  ];
  const STOPS=places.length,CHAPTER_BONUS=5;
  const on=k=>k?.mathMode==='adventure';
  const chapter=(k,level)=>k.chapters?.[level]||{n:0,stars:0};
  // The stop a kid is on: the same on every device until it is finished.
  const placeFor=(k,level)=>places[chapter(k,level).n%STOPS];
  const label=level=>(MathCurriculum.labels[level]?.[0]||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const many=([one,pl],n)=>n>=3&&n<=10?pl:one;
  const counter=list=>n=>`${num(n)} ${many(list,n)}`;
  const shared=['compose','tens','ones','twoStep','shareAdd'];
  const story=([x,y,z],counted,n)=>`${x} ${counted}، ${y} ${num(n)}${z}`;
  // The question in the place's words, with its numbers.
  function words(p,q){
    const s=q.parts,N=counter(p.item),H=counter(p.holder),[one,pl]=p.item,f=p.holder[3];
    switch(s.t){
      case 'count':return `كام ${one} ${p.where}؟`;
      case 'more':case 'less':return `أنهي ${p.holder[0]} ${p.has} ${pl} ${s.t==='more'?'أكتر':'أقل'}؟`;
      case 'seq':return `${p.seq} ماشية بالترتيب. أنهي رقم ناقص؟`;
      case 'add':return story(p.add,N(s.a),s.b);
      case 'sub':return story(p.sub,N(s.a),s.b);
      case 'missing':return story(p.missing,N(s.total),s.known);
      case 'mul':return `${H(s.groups)}، ${p.inEach} ${N(s.factor)}. كلهم كام؟`;
      case 'div':return `وزّع ${N(s.total)} على ${H(s.factor)} بالتساوي. ${p.each} كام؟`;
      case 'compose':return `${H(s.tens)}، ${p.inEach} 10، وكمان ${N(s.ones)} لوحدهم. كلهم كام؟`;
      case 'tens':return `في العدد ${num(s.n)}، رقم العشرات كام؟`;
      case 'ones':return `في العدد ${num(s.n)}، رقم الآحاد كام؟`;
      case 'twoStep':return `${H(s.groups)}، ${p.inEach} ${N(s.factor)}. وبعدين راح منهم ${num(s.eaten)}. فاضل كام؟`;
      case 'shareAdd':return `وزّعنا ${N(s.total)} على ${H(s.factor)} بالتساوي، وبعدين زوّدنا ${num(s.extra)} في كل ${f?'واحدة':'واحد'}. ${p.each} كام دلوقتي؟`;
    }
  }
  // Questions saved before 4.7 have no parts: show the curriculum's own words.
  const text=(p,q)=>q.parts?words(p,q):q.prompt_ar||q.prompt;
  const clip=(p,q)=>{
    const t=q.parts?.t;
    if(!t)return null;
    return shared.includes(t)?`sfx/math-adv/any-${t}.mp3`:`sfx/math-adv/${p.id}-${t}.mp3`;
  };

  // ---- the whole question, spoken ----
  // Walaa's phrase clips with number clips between them (numbers and shared
  // pieces in math-adventure-say.js, each place's pieces from phrases()).
  const SAY='sfx/say/';
  // The phrase clips a place needs, by name, as math-adventure-say.mjs records them.
  const bare=t=>t.replace(/^[\s.،]+/,'');
  function phrases(p){
    const ask=t=>words(p,{parts:{t}});
    return {
      count:ask('count'),more:ask('more'),less:ask('less'),seq:`${p.seq} ماشية بالترتيب.`,
      add1:p.add[0],add2:p.add[1],add3:bare(p.add[2]),
      sub1:p.sub[0],sub2:p.sub[1],sub3:bare(p.sub[2]),
      miss1:p.missing[0],miss2:p.missing[1],miss3:bare(p.missing[2]),
      inEach:p.inEach,div2:`بالتساوي. ${p.each} كام؟`,eachNow:`${p.each} كام دلوقتي؟`,
      'item-one':p.item[0],'item-two':p.two[0],'item-many':p.item[1],
      'holder-one':p.holder[0],'holder-two':p.two[1],'holder-many':p.holder[1]
    };
  }
  const said=n=>`${SAY}num-${n}.mp3`;
  function talk(p,q){
    const s=q.parts;
    if(!s)return null;
    const P=k=>`${SAY}${p.id}-${k}.mp3`,A=k=>`${SAY}any-${k}.mp3`;
    // A number with its noun, the way it's said: "ساندوتش واحد", "ساندوتشين",
    // "تلات ساندوتشات", "حداشر ساندوتش".
    const counted=(n,noun,feminine)=>n===1?[P(noun+'-one'),A(feminine?'wahda':'wahed')]
      :n===2?[P(noun+'-two')]
      :n>=3&&n<=10?[`${SAY}num-short-${n}.mp3`,P(noun+'-many')]
      :[said(n),P(noun+'-one')];
    const N=n=>counted(n,'item',p.itemF),H=n=>counted(n,'holder',p.holder[3]);
    switch(s.t){
      case 'count':case 'more':case 'less':return [P(s.t)];
      case 'seq':return [P('seq'),...s.seq.map((v,j)=>j===s.gap?A('blank'):said(v)),A('which')];
      case 'add':return [P('add1'),...N(s.a),P('add2'),said(s.b),P('add3')];
      case 'sub':return [P('sub1'),...N(s.a),P('sub2'),said(s.b),P('sub3')];
      case 'missing':return [P('miss1'),...N(s.total),P('miss2'),said(s.known),P('miss3')];
      case 'mul':return [...H(s.groups),P('inEach'),...N(s.factor),A('all')];
      case 'div':return [A('share'),...N(s.total),A('on'),...H(s.factor),P('div2')];
      case 'compose':return [...H(s.tens),P('inEach'),said(10),A('andAlso'),...N(s.ones),A('alone')];
      case 'tens':case 'ones':return [A('inNumber'),said(s.n),A(s.t+'Ask')];
      case 'twoStep':return [...H(s.groups),P('inEach'),...N(s.factor),A('gone'),said(s.eaten),A('left')];
      case 'shareAdd':return [A('shared'),...N(s.total),A('on'),...H(s.factor),A('thenAdd'),said(s.extra),A(p.holder[3]?'inEachF':'inEachM'),P('eachNow')];
    }
    return null;
  }
  // What 🔊 plays: the whole question; questions saved before 4.7 have no
  // parts, so they get the instruction line.
  const reading=(p,q)=>talk(p,q)||[clip(p,q)];

  // ---- visits: someone turns up, the kid does something, then the question ----
  // The restaurant's customers are in restaurant-guests.js; space, the bakery
  // and the vet in adventure-visits.js. A visit goes hello → hands-on →
  // question → thanks. Only the question counts: the hands-on part can be
  // redone as often as needed without costing a star. Its state lives in
  // memory, so reopening the app halfway just starts that part again.
  function visitOf(k,m,p){
    if(p.id!=='restaurant')return AdventureVisits.visit(p,k,m);
    const v=RestaurantGuests.visit(k,m);
    if(!v)return null;
    const own=x=>RestaurantGuests.clip(v,x),food=RestaurantGuests.food,sorted=a=>a.slice().sort().join();
    return {key:v.key,name:v.guest.name,portrait:h=>RestaurantGuests.person(v.guest.id,h),line:v.line,lineClip:own(v.order),
      hands:{
        menu:{text:'دوس على الأكل اللي الزبون طلبه، وبعدين دوس الطلب جاهز.',files:['sfx/adventures/cafe-menu.mp3']},
        html:c=>`<div class="cafe-tray"><strong>الصينية</strong>${(c.tray||[]).map((id,i)=>`<button data-act="adv" data-op="remove" data-n="${i}" aria-label="شيل ${food[id][1]}">${food[id][0]}<small>×</small></button>`).join('')}</div>
        <div class="cafe-food">${food.map((f,i)=>`<button data-act="adv" data-op="add" data-n="${i}"><span>${f[0]}</span><b>${f[1]}</b></button>`).join('')}</div>
        <button class="cafe-go" data-act="adv" data-op="serve">الطلب جاهز ✓</button>`,
        act(op,n,c){
          c.tray=c.tray||[];
          if(op==='add'&&c.tray.length<5)c.tray.push(n);
          else if(op==='remove')c.tray.splice(n,1);
          else if(op==='serve')return sorted(c.tray)===sorted(v.items)?'done':'tray';
        }
      },
      no:()=>`${v.guest.tray}<br>${foods(v.items)}`,noClip:own,yes:v.guest.yes,yesClip:own('yes'),retryClip:own('retry'),helpClip:own('help'),
      ask:{text:s=>RestaurantGuests.text(v,s),talk:s=>RestaurantGuests.talk(v,s),field:(s,picture)=>bill(v,s,picture)},
      next:'الزبون اللي بعده',prize:'🪙 🪙 🪙'};
  }
  function state(v){
    if(UI.cafe?.key!==v.key)UI.cafe={key:v.key,served:false,wrong:''};
    return UI.cafe;
  }
  const ordering=(v,m)=>!!v&&!m.tries&&!state(v).served;
  // What plays for the question on screen: the visitor and what to do, then
  // the question itself.
  function cue(k,m,p){
    const v=visitOf(k,m,p),q=m.q;
    if(ordering(v,m)){
      // The restaurant's job never changes, so it's explained once a stop.
      const again=p.id==='restaurant'&&m.session.history.length;
      return {id:v.key+'|order',files:[v.lineClip,...again?[]:v.hands.menu.files]};
    }
    return v?{id:v.key+'|ask',files:v.ask?v.ask.talk(q.parts):talk(v.place,q)}:{id:mathIdentity(q),files:reading(p,q)};
  }
  const foods=ids=>[...new Set(ids)].map(i=>`<bdi>${RestaurantGuests.food[i][0]} × ${num(ids.filter(x=>x===i).length)}</bdi>`).join(' + ');
  const person=(v,happy)=>`<div class="cafe-guest">${v.portrait(happy)}<b>${v.name}</b></div>`;
  function bill(v,s,picture){
    const coins=n=>picture&&n<=10?'🪙'.repeat(n):'',of=i=>RestaurantGuests.food[v.items[i]][0],all=v.items.map((_,i)=>of(i)).join('');
    switch(s.t){
      case 'count':return `<div class="adv-pets">${v.items.map((_,i)=>`<span>${of(i)}</span>`).join('')}</div>`;
      case 'add':return chip(of(0)+coins(s.a),num(s.a))+op('+')+chip(of(1)+coins(s.b),num(s.b));
      case 'sub':return chip('💵'+coins(s.a),num(s.a))+op('−')+chip(all,num(s.b));
      case 'missing':return chip(all,num(s.total))+op('−')+chip('💵'+coins(s.known),num(s.known));
      case 'mul':return Array(s.groups).fill(chip(of(0),num(s.factor))).join(op('+'));
      case 'div':return chip('💵',num(s.total))+op('÷')+chip(all,num(s.factor));
    }
  }
  function orderScreen(k,m,p,v){
    const c=state(v);
    return shell(k,m,p,{
      say:v.hands.menu.text,op:'menu',
      set:`<div class="cafe-visit">${person(v)}<div class="cafe-bubble"><button data-act="adv" data-op="order" aria-label="اسمع الطلب أو وقّف الصوت">${voiceIcon}</button>${v.line}
        <div class="cafe-caption" role="status">${c.wrong?v.no(c.wrong):''}</div></div></div>`,
      console:v.hands.html(c)
    });
  }
  function paidScreen(k,m,p,v){
    return shell(k,m,p,{
      say:'',set:`<div class="cafe-visit cafe-win">${person(v,true)}<div class="cafe-bubble">${v.yes}<div>${v.prize}</div></div></div>`,
      console:`<button class="cafe-go" data-act="adv" data-op="next">${visitOf(k,m,p)?v.next:'كمّل'} ←</button>`
    });
  }

  // ---- pictures ----
  const chip=(symbol,caption='')=>`<div class="adv-chip"><span>${symbol}</span>${caption!==''?`<b dir="ltr">${caption}</b>`:''}</div>`;
  const op=s=>`<span class="adv-op" aria-hidden="true">${s}</span>`;
  const herd=['🐶','🐱','🐰','🐹','🦊','🐶','🐱'];
  const list=(p,n)=>Array.from({length:n},(_,i)=>p.id==='vet'?herd[i%herd.length]:p.item[2]);
  const items=(p,n,picture)=>!picture||n>12?p.item[2]:list(p,n).join('');
  function field(p,q,picture){
    const s=q.parts,it=p.item[2],ho=p.holder[2];
    switch(s.t){
      case 'count':return s.n?`<div class="adv-pets">${list(p,s.n).map(e=>`<span>${e}</span>`).join('')}</div>`:chip(ho,'');
      case 'more':case 'less':return chip(items(p,s.x,true),num(s.x))+chip(items(p,s.y,true),num(s.y));
      case 'seq':return `<div class="adv-code" dir="ltr">${s.seq.map((v,j)=>`<span class="${j===s.gap?'missing':''}">${j===s.gap?'؟':num(v)}</span>`).join('')}</div>`;
      case 'add':return chip(items(p,s.a,picture),num(s.a))+op('+')+chip(items(p,s.b,picture),num(s.b));
      case 'sub':return chip(items(p,s.a,picture),num(s.a))+op('−')+chip(`<s>${items(p,s.b,picture)}</s>`,num(s.b));
      case 'missing':return picture&&s.total<=20
        ?`<div class="adv-slots" dir="ltr">${Array.from({length:s.total},(_,i)=>`<i>${i<s.known?it:''}</i>`).join('')}</div>`
        :chip(ho,`${num(s.known)} / ${num(s.total)}`);
      case 'mul':case 'twoStep':{
        const each=Math.min(s.groups,10),shown=chip(items(p,s.factor,picture&&s.groups*s.factor<=40),num(s.factor));
        return `<div class="adv-row">${Array(each).fill(shown).join('')}</div>`+(s.t==='twoStep'?op('−')+chip(`<s>${it}</s>`,num(s.eaten)):'');
      }
      case 'div':case 'shareAdd':return chip(items(p,s.total,picture&&s.total<=20),num(s.total))+op('÷')+chip(ho.repeat(Math.min(s.factor,10)),num(s.factor))
        +(s.t==='shareAdd'?op('+')+chip(it,num(s.extra)):'');
      case 'compose':return `<div class="adv-row">${Array(s.tens).fill(chip(ho,'10')).join('')}</div>`+op('+')+chip(items(p,s.ones,true),num(s.ones));
      case 'tens':case 'ones':{
        const t=Math.floor(s.n/10),o=s.n%10;
        return `<div class="adv-number" dir="ltr">${num(s.n)}</div>`+(picture?chip(ho.repeat(t)+(o?' + '+items(p,o,true):''),''):'');
      }
    }
    return '';
  }
  // Up to 10 the kid picks from a few numbers; past that, a keypad, so a
  // guess can't stand in for working it out.
  function options(q,level){
    const s=q.parts;
    if(s&&(s.t==='more'||s.t==='less'))return [s.x,s.y];
    if(level>10)return null;
    const r=rng(hash(mathIdentity(q)+'|options')),answer=q.answer,count=level<=3?3:4;
    const pool=[];
    for(let d=1;pool.length<12&&d<15;d++)for(const v of [answer-d,answer+d])if(v>=0&&v<=20)pool.push(v);
    const near=pool.slice(0,6).sort(()=>r()-.5);
    const list=[answer,...near.slice(0,count-1)];
    return list.sort(()=>r()-.5);
  }

  // ---- voice ----
  let voice=null,queue=[];
  function silence(){
    queue=[];
    if(voice){voice.pause();voice=null}
    hush();talking(false);
  }
  // While a voice talks every 🔊 shows ⏹ and stops it; the next tap plays that
  // button's line from the start. The class is on <html> so a redraw keeps it.
  const talking=on=>document.documentElement.classList.toggle('adv-playing',on);
  const toggle=files=>voice?silence():play(files);
  const voiceIcon='<span class="v-play">🔊</span><span class="v-stop">⏹</span>';
  // Customers' own clips move the customer; everything else moves the pet.
  const hush=()=>document.querySelectorAll('.adv-talking,.cafe-speaking').forEach(e=>e.classList.remove('adv-talking','cafe-speaking'));
  function play(...files){
    silence();
    // Load every clip first so the joins don't wait on the network.
    queue=files.flat().filter(Boolean).map(f=>{const a=new Audio(f);a.preload='auto';return a});
    next();
  }
  function next(){
    const a=voice=queue.shift();
    talking(!!a);
    if(!a)return;
    a.onplaying=()=>{if(voice!==a)return;const guest=/sfx\/(restaurant|visits)\//.test(a.src)||UI.cafePaid;document.querySelector(guest?'.cafe-person':'.adv-guide')?.classList.add(guest?'cafe-speaking':'adv-talking')};
    a.onended=()=>{if(voice!==a)return;hush();voice=null;next()};
    a.play().catch(()=>{if(voice===a){voice=null;next()}});
  }
  const feedback=(p,key)=>`sfx/adventures/${p.id}-${key}.mp3`;
  // The instruction plays once when a question first shows.
  let heard='';
  function autoplay(k,m,p){
    const {id,files}=cue(k,m,p);
    if(id===heard)return;
    heard=id;
    setTimeout(()=>{if(heard===id&&!voice&&UI.screen==='math')play(files)},250);
  }

  // ---- screens ----
  function steps(s){
    const done=s.history.length;
    return `<div class="adv-steps" aria-label="سؤال ${num(Math.min(done+1,s.size))} من ${num(s.size)}">${Array.from({length:s.size},(_,j)=>
      `<span class="${j<done?'lit':j===done?'now':''}">${j<done?'★':num(j+1)}</span>`).join('')}</div>`;
  }
  // Every question's frame: header, steps, the pet's line, the place, answers.
  function shell(k,m,p,{say,op='instruct',set,console:body}){
    const s=m.session,c=chapter(k,s.level);
    return `<main dir="rtl" lang="ar" class="adv adv-${p.id}" id="mathcard">
      <header><button data-act="toHome" aria-label="رجوع">→</button>
        <h1>${p.icon} ${p.title}</h1><b>${s.extra?'مغامرة كمان':`محطة ${num(c.n%STOPS+1)} من ${num(STOPS)}`}</b></header>
      ${steps(s)}
      <section class="adv-world">
        ${say?`<div class="adv-guide"><div>${petSVG(k.pet.type,{wear:k.wearing,mood:m.tries?'ok':'happy'})}</div>
          <p>${esc(say)}</p>
          ${op?`<button class="say-btn" data-act="adv" data-op="${op}" aria-label="اسمع المطلوب أو وقّف الصوت">${voiceIcon}</button>`:''}</div>`:''}
        <div class="adv-set">${scenery(p.id)}${set}</div>
      </section>
      <section class="adv-console">${body}</section>
      <footer><img src="${faceUrl(k,m.tries?'neutral':'happy')}" alt="">${esc(k.name)} و${esc(k.pet.name)}</footer>
    </main>`;
  }
  function screen(k,m){
    const q=m.q,s=m.session,level=s.level,p=placeFor(k,level),v=visitOf(k,m,p);
    if(UI.cafePaid?.before===s.history.length&&UI.cafePaid.kid===k.id&&UI.cafePaid.day===s.day)return paidScreen(k,m,p,UI.cafePaid);
    autoplay(k,m,p);
    if(ordering(v,m))return orderScreen(k,m,p,v);
    const picture=!!q.vis||m.tries>=2&&!!q.support||q.parts?.t==='count';
    const choices=q.parts?options(q,level):null;
    const wrong=new Set((m.attempts||[]).map(Number));
    const hint=m.tries&&q.hints?q.hints[Math.min(q.hints.length,m.tries)-1][0]:'';
    const answers=choices
      ?`<div class="adv-answers">${choices.map(v=>`<button class="${wrong.has(v)?'miss':''}" data-act="adv" data-op="answer" data-n="${v}">${num(v)}</button>`).join('')}</div>`
      :`<span class="answerbox big" aria-live="polite" dir="ltr">${esc(UI.input)}</span>
        <div class="pad" dir="ltr">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button class="key" data-act="key" data-k="${n}">${n}</button>`).join('')}
        <button class="key del" data-act="keyDel" aria-label="امسح">${ic('del')}</button>
        <button class="key check" data-act="adv" data-op="check">${ic('check')} تأكيد</button></div>`;
    return shell(k,m,p,{
      say:v?.ask?v.ask.text(q.parts):text(v?.place||p,q),op:clip(p,q)?'instruct':'',
      set:`${v?person(v):`<span aria-hidden="true" class="adv-actor">${actors[p.id]}</span>`}
          <div class="adv-field">${v?.ask?v.ask.field(q.parts,picture):q.parts?field(v?.place||p,q,picture):`<div class="adv-chip"><b>${esc(q.prompt)}</b></div>`}</div>`,
      console:`${hint?`<div class="adv-hint">💡 ${esc(hint)}</div>`:''}
        ${s.extra?'':hintBox(k,'math')}
        ${answers}`
    });
  }
  const dots=n=>`<div class="trail-dots" aria-label="المحطة ${num(n%STOPS+1)} من ${num(STOPS)}">${places.map((x,i)=>`<i class="${i<n%STOPS?'past':i===n%STOPS?'here':''}"></i>`).join('')}</div>`;
  // The chapter panel on the home screen, under today's tasks.
  function home(k,d){
    const level=k.levels.math,c=chapter(k,level),p=placeFor(k,level),round=1+Math.floor(c.n/STOPS);
    return `<section class="trail-home" dir="rtl" lang="ar">
      <div><b>🗺️ الفصل ${num(level)} · ${esc(label(level))}</b>
      <button data-act="adv" data-op="album">🏅 مغامراتي</button></div>
      ${dots(c.n)}
      <p class="adv-chapter-note">⭐ ${num(c.stars)} نجمة في الفصل ده${round>1?` · الجولة ${num(round)}`:''}${c.n<STOPS?` · خلّص الـ ${num(STOPS)} محطات وخد 🏆 + ${num(CHAPTER_BONUS)} ⭐`:''}</p>
      ${d.math.done?`<button class="trail-open" data-act="startExtra"><span>${p.icon}</span>
        <strong><small>مغامرة كمان · نجوم للمتجر</small>${p.title}</strong><b>العب ←</b></button>`:''}
    </section>`;
  }
  // What the daily math card on the home screen says.
  function card(k,d){
    const s=d.math.session,level=s?.level||k.levels.math,p=placeFor(k,level);
    return {icon:p.icon,title:'مغامرة الحساب',sub:d.math.done?'تمّت المحطة 🏅':`${p.title} · ${num(s?.history.length||0)} من ${num(s?.size||1)}`};
  }
  function album(k){
    const top=k.levels.math;
    const cards=Array.from({length:top},(_,i)=>i+1).map(l=>{
      const c=chapter(k,l),full=c.n>=STOPS,passed=!c.n&&l<top;
      return `<div class="adv-badge ${full?'full':c.n||l===top?'':'empty'}"><span>${full?'🏆':passed?'✅':'🗺️'}</span>
        <b>الفصل ${num(l)}</b><small>${esc(label(l))}</small>
        <small>${passed?'عدّيت المستوى ده':`${num(Math.min(c.n,STOPS))} / ${num(STOPS)} · ⭐ ${num(c.stars)}`}</small></div>`;
    }).reverse().join('');
    return `<main class="adv" dir="rtl" lang="ar"><header><button data-act="toHome">→ رجوع</button><h1>🏅 مغامراتي</h1><span></span></header>
      <p>كل فصل هو مستوى في الحساب. خلّص المحطات التسعة عشان تاخد الكاس.</p>
      <div class="trail-album">${cards}</div>
      ${k.legacyStops?`<p class="adv-chapter-note">🏅 ${num(k.legacyStops)} شارة من الرحلة الأولى</p>`:''}</main>`;
  }
  function done(k){
    const r=UI.advDone;
    if(!r||r.kid!==k.id){UI.screen='home';return screenHome()}
    const p=places[r.place],full=r.bonus>0;
    setTimeout(()=>typeof confetti==='function'&&confetti(),50);
    return `<main class="adv adv-${p.id} adv-won" dir="rtl" lang="ar">
      <section class="adv-world"><div class="adv-set">${scenery(p.id)}<span aria-hidden="true" class="adv-actor">${actors[p.id]}</span>
        <div class="adv-field"><div class="adv-trophy"><span>${p.icon}</span><b>🏅 ${p.badge}</b></div></div></div></section>
      <section class="adv-success">
        <h2>خلّصت ${p.title}!</h2>
        <div class="adv-earned" aria-label="${num(r.stars)} من 3 نجوم">${[1,2,3].map(i=>`<span class="${i<=r.stars?'on':''}">★</span>`).join('')}</div>
        <p>+${num(r.stars)} ⭐ للمتجر${full?` · +${num(r.bonus)} ⭐ مكافأة الفصل`:''}</p>
        ${full?`<h2>🏆 خلّصت الفصل ${num(r.level)}: ${esc(label(r.level))}!</h2>`:dots(r.n)}
        <button class="cafe-go" data-act="toHome">كمّل ←</button>
      </section><canvas class="confetti" id="confetti"></canvas></main>`;
  }

  // ---- answering ----
  async function answer(value){
    const k=curKid(),extra=UI.extra,get=()=>{const d=getDay(k);return extra?d.extra:d.math};
    const m=get();
    if(!m||m.done||UI.mathSaving||!m.session)return;
    const level=m.session.level,p=placeFor(k,level),answered=m.session.history.length,tries=m.tries;
    const v=visitOf(k,m,p);
    silence();
    UI.input=String(value);
    // A served customer thanks the kid and pays before the next one walks in.
    UI.cafePaid=v&&value===m.q.answer&&answered+1<m.session.size?{...v,kid:k.id,day:m.session.day,before:answered+1}:null;
    await checkMath();
    const after=get();
    if(!after||curKid()!==k)return;
    if(after.session.history.length>answered){
      if(after.done){
        play(feedback(p,'done'));
        const result=await award(k,level,after.session,places.indexOf(p));
        if(result){UI.advDone={...result,kid:k.id};go('advDone')}
      }else if(v)play(v.yesClip);
      else{
        const c=cue(k,after,p);
        play(feedback(p,Math.random()<.5?'yes':'great'),c.files);
        heard=c.id;
      }
    }else if(after.tries>tries){
      const key=after.tries>=2?'help':'retry';
      play(v?v[key+'Clip']:feedback(p,key));
    }
  }
  // A finished stop moves the chapter on and pays stars. The write only lands
  // while the stars total is still what this device read, so two devices
  // paying at once can't lose each other's stars.
  async function award(k,level,session,place){
    const mistakes=MathSession.mistakes(session),stars=mistakes===0?3:mistakes<=2?2:1;
    for(let attempt=0;attempt<3;attempt++){
      const r=await sb.from('kids').select('stars,adventure_chapters').eq('id',k.id).single();
      if(failed(r))return null;
      const chapters={...(r.data.adventure_chapters||{})},c=chapters[level]||{n:0,stars:0};
      const bonus=c.n===STOPS-1?CHAPTER_BONUS:0;
      chapters[level]={n:c.n+1,stars:c.stars+stars};
      const total=(r.data.stars||0)+stars+bonus;
      const u=await sb.from('kids').update({stars:total,adventure_chapters:chapters}).eq('id',k.id).eq('stars',r.data.stars||0).select('id');
      if(failed(u))return null;
      if(u.data.length){
        k.stars=total;k.chapters=chapters;
        return {place,stars,bonus,level,n:c.n+1};
      }
    }
    scheduleReload();
    return null;
  }
  function handle(el){
    const {op,n}=el.dataset,k=curKid();
    if(op==='album'){sfx('tap');go('advAlbum');return}
    const d=getDay(k),m=UI.extra?d.extra:d.math;
    if(!m||m.done)return;
    const p=placeFor(k,m.session.level);
    const v=visitOf(k,m,p);
    if(op==='next'){silence();UI.cafePaid=null;sfx('tap');render();window.scrollTo(0,0);return}
    if(ordering(v,m)){
      if(op==='menu'){toggle(v.hands.menu.files);return}
      if(op==='order'){toggle([v.lineClip]);return}
      if(!['add','remove','serve','pick','box','light','cure','deal','house','brick'].includes(op))return;
      const c=state(v),result=v.hands.act(op,+n,c);
      c.wrong='';
      if(result==='done'){silence();c.served=true;sfx('yay')}
      else if(result){c.wrong=result;play(v.noClip(result))}
      else sfx(op==='remove'?'tap':'pop');
      render();
      if(c.served)window.scrollTo(0,0);
      return;
    }
    if(op==='instruct'){toggle(cue(k,m,p).files);return}
    if(op==='answer'){answer(+n);return}
    if(op==='check'){
      if(!UI.input){showToast('اكتب الرقم الأول.');return}
      answer(+UI.input);
    }
  }

  // ---- scenery ----
  const actors={restaurant:'🧑‍🍳',vet:'🩺',space:'🚀',farm:'🚜',build:'🚧',bake:'🧑‍🍳',toys:'🧸',taxi:'🚕',market:'🛒'};
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const art={
    restaurant:`<path fill="#fff2d6" d="M0 0H600V150H0Z"/><path fill="#e9584b" d="M0 0H600V34H0Z"/>
      ${repeat(12,i=>`<path fill="${i%2?'#fff':'#e9584b'}" d="M${i*50} 34h50v18q-25 14-50 0Z"/>`)}
      ${repeat(3,i=>`<g transform="translate(${70+i*190} 86)"><rect width="90" height="52" rx="10" fill="#8b5a3c"/><rect x="8" y="-10" width="74" height="12" rx="5" fill="#ffd166"/></g>`)}`,
    vet:`<path fill="#fff" d="M0 39H105V192H0ZM495 39H600V192H495Z"/>
      <path stroke="#a9e0d5" stroke-width="7" d="M0 95H105 M0 150H105 M495 95H600 M495 150H600"/>
      <path fill="#f26470" d="M30 48h14v13h13v14H44v13H30V75H17V61h13z"/>
      <g fill="#49b6b1"><rect x="16" y="113" width="26" height="32" rx="6"/><rect x="50" y="120" width="21" height="25" rx="5"/></g>
      <path fill="none" stroke="#da676e" stroke-width="5" d="M505 71h15l6 -17 10 31 9 -18 7 4h38"/>`,
    space:`<g class="adv-stars" fill="white">${repeat(38,i=>`<circle cx="${(i*83)%600}" cy="${(i*47)%190}" r="${1+i%3}"/>`)}</g>
      <g transform="rotate(-21 60 74)"><circle cx="60" cy="74" r="36" fill="#eb819c"/><ellipse cx="60" cy="74" rx="58" ry="10" stroke="#ffdc85" stroke-width="7" fill="none"/></g>
      <path fill="#847bd8" d="M0 196Q180 119 600 189V230H0Z"/>`,
    farm:`<path fill="#75bf62" d="M0 100Q100 59 300 150Q516 55 600 98V240H0Z"/>
      <path fill="#d6563c" d="M16 78L73 32 126 78V177H16Z"/><path d="M3 83L73 26 138 83" stroke="#70423b" stroke-width="12" fill="none"/>
      <path d="M38 170V107H98V170M38 107L98 170M98 107L38 170" stroke="#fff4d4" stroke-width="6" fill="none"/>`,
    build:`<path fill="#719bad" d="M0 63H43V95H83V151H489V102H570V65H600V230H0Z"/>
      <path d="M52 184V24H244M19 40H246M49 26L6 40M52 24L106 41M75 26L130 41M105 26L165 41M143 26L200 41" stroke="#e49124" stroke-width="8" fill="none"/>
      <path d="M169 42V74q-15 16-21 0" stroke="#334262" stroke-width="4" fill="none"/>`,
    bake:`<path fill="#a04d37" d="M0 6H600V132H0Z"/><path fill="#653438" d="M0 18H600V111H0Z"/>
      ${repeat(9,i=>`<g transform="translate(${i*70} 40)"><rect width="45" height="62" rx="10" fill="#fff1ce"/><rect y="-5" width="45" height="12" rx="4" fill="#ea7e94"/><circle cx="22" cy="32" r="13" fill="#e8ae62"/></g>`)}`,
    toys:`<path fill="#9667c3" d="M0 124H600V138H0Z"/><path fill="none" stroke="#885eb5" stroke-width="3" d="M0 8Q300 85 600 8"/>
      ${repeat(12,i=>`<path d="M${i*50} ${8+38*Math.sin(i*Math.PI/12)}l40 0-20 33Z" fill="${['#ff7599','#5ccabf','#ffd265'][i%3]}"/>`)}`,
    taxi:`${repeat(12,i=>`<g transform="translate(${i*52} ${35+(i*29)%78})"><rect width="50" height="160" fill="${['#6788ad','#83aaca','#a7bed4'][i%3]}"/><path stroke="#fff2b1" stroke-width="13" stroke-dasharray="14 8" d="M6 21h40M6 45h40M6 69h40"/></g>`)}
      <path fill="#425271" d="M0 168H600V230H0Z"/><path stroke="#fff" stroke-dasharray="26 14" stroke-width="4" d="M0 200H600"/>`,
    market:`<path fill="#ffd885" d="M0 0H600V160H0Z"/>
      ${repeat(15,i=>`<g transform="translate(${i*42} 30)" fill="${['#eb7369','#62bca6','#789bdd'][i%3]}"><rect width="30" height="43" rx="6"/><rect y="65" width="30" height="43" rx="6"/></g>`)}
      <path stroke="#926850" stroke-width="12" d="M0 79H600M0 143H600"/>`
  };
  const scenery=id=>`<svg class="adv-art" viewBox="0 0 600 230" preserveAspectRatio="none" aria-hidden="true">
      <path fill="var(--skyline)" d="M0 0H600V230H0Z"/><path fill="var(--ground)" d="M0 145H600V230H0Z"/>${art[id]}</svg>`;

  return {on,places,STOPS,chapter,placeFor,label,text,clip,talk,phrases,play,screen,home,card,album,done,handle,silence,answer};
})();
