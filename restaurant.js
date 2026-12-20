// Optional local play. A shift never changes lesson history, stars or mission credit.
const Restaurant=(()=>{
  const food=[['🍔','برجر'],['🍕','بيتزا'],['🍟','بطاطس'],['🍊','عصير برتقان'],['🍦','آيس كريم'],['🍩','دونات'],['🍎','تفاحة'],['🥛','لبن'],['🍰','كيك']];
  const random=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
  const sum=a=>a.reduce((n,v)=>n+v,0);
  // Numbers show as 1, 2, 3 while the words stay Arabic.
  const digits=n=>String(n);
  const money=n=>digits(n)+' ج';
  let shift,audio;
  const current=()=>shift.rounds[shift.index];
  function round(guest,level,i,lap){
    const tier=Math.min(4,lap-1+Math.floor(i/2));
    // The recording determines quantities. Generate prices within this skill's range.
    const order=level<=5?pick(tier===0?[0,2]:tier===1?[1,2]:[1,3,4]):level===19?(tier?3:2):level===20?(i%2?4:pick([2,3])):
      level===7?0:level>=11&&level!==12&&tier>=1?pick(tier>=3?[4]:[1,4]):1;
    const [items,line]=guest.orders[order];
    const change=[7,9,14,16].includes(level)||([10,15,17,18].includes(level)&&i%2===1);
    const kind=level<=5?'count':level===12?'ten':level===20&&order!==4?'divide':change?'change':'bill';
    const prices=food.map(()=>random(1,level<=7?3:level<=12?Math.min(5,3+tier):10));
    const a=items[0],b=items.at(-1);
    if(level<=5)prices.fill(1);
    if(level===7)prices[a]=random(1,Math.min(4,2+tier));
    if(level===6){prices[a]=random(1,Math.min(4,2+tier));prices[b]=random(1,5-prices[a])}
    if(level>=11&&level<=15){
      prices[a]=random(2,order===4?6:9);
      prices[b]=random(1,(level===12?10:level===14?19:20)-(items.length-1)*prices[a]);
    }
    if(level===16){prices[a]=10*random(1,Math.min(3,2+tier));prices[b]=10*random(1,3)}
    if(level===17){
      // No regrouping in either operation.
      prices[a]=10*random(1,2)+random(1,3);
      prices[b]=10*random(1,3)+random(1,3);
    }
    if(level===18){prices[a]=random(16,19);prices[b]=random(16,19)+10*Math.min(tier,3)}
    if(level>=19)prices[a]=random(2,Math.min(10,4+2*tier));
    const total=sum(items.map(id=>prices[id]));
    const paid=level===7?5:level<=12?10:level<=15?20:level===17?89:100;
    const answer=kind==='count'?items.length:kind==='divide'?total/items.length:
      kind==='ten'||change?paid-total:total;
    return {guest,order,items,line,prices,total,paid,kind,answer,tray:[],input:'',tries:0,phase:'menu',feedback:''};
  }
  function start(saved,lap){
    const kid=curKid(),level=kid.levels.math||1;
    if(saved){
      shift={...saved,rounds:saved.rounds.map(r=>({...r,guest:RestaurantOrders.find(g=>g.id===r.guest)}))};
      go('restaurant');arrive();return;
    }
    const pool=RestaurantOrders.slice();
    const guest=pool.splice(random(0,pool.length-1),1)[0];
    shift={rounds:[round(guest,level,0,lap)],index:0,level,lap,earned:0,streak:0};
    checkpoint();
    go('restaurant');arrive();
  }
  function checkpoint(){
    const complete=shift.index===4&&current().phase==='paid';
    Adventures.save({...shift,rounds:shift.rounds.map(r=>({...r,guest:r.guest.id,tray:r.tray.slice()}))},complete);
  }
  function arrive(){
    app.querySelector('.cafe-guest').classList.add('cafe-arrive');
    say(current().feedback||current().order);
  }
  function silence(){
    if(audio){audio.pause();audio=null}
    app.querySelector('.cafe-speaking')?.classList.remove('cafe-speaking');
  }
  function say(key=current().order){
    silence();
    const r=current(),voice=new Audio('sfx/restaurant/'+r.guest.id+'-'+key+'.mp3');
    audio=voice;
    voice.onplaying=()=>{if(audio===voice)app.querySelector('.cafe-person')?.classList.add('cafe-speaking')};
    voice.onended=()=>{if(audio===voice)silence()};
    voice.play().catch(()=>{if(audio===voice){
      silence();
      const note=app.querySelector('.cafe-caption');
      if(note)note.textContent='الصوت مش متاح دلوقتي. الطلب مكتوب فوق.';
    }});
  }
  const looks={
    mona:['#d58d63','#3d2031','#ec657b','scarf'],
    omar:['#edaf7e','#422333','#1c9d91','cap'],
    salma:['#a95c3d','#341e32','#f6ab32','puffs'],
    samy:['#d99260','#f2e5cf','#4676be','specs'],
    nour:['#ffbf91','#7b382b','#9158c0','bow'],
    fady:['#ac6849','#291e2b','#e65540','curls']
  };
  function customer(r){
    const [skin,hair,shirt,style]=looks[r.guest.id],happy=r.phase==='paid';
    const tuft=(x,y,n)=>Array.from({length:n},(_,i)=>`<circle cx="${x+i*13}" cy="${y+(i%2)*4}" r="13" fill="${hair}"/>`).join('');
    return `<svg viewBox="0 0 176 156" class="cafe-person${audio&&!audio.paused?' cafe-speaking':''}" aria-hidden="true">
      ${style==='scarf'?'<path fill="#b43869" d="M34 132 Q27 -12 92 6 Q144 8 144 133Z"/>':''}
      ${style==='puffs'?`<g fill="${hair}"><circle cx="39" cy="40" r="25"/><circle cx="137" cy="40" r="25"/></g>`:''}
      ${style==='bow'?`<rect x="35" y="13" width="108" height="128" rx="50" fill="${hair}"/>`:''}
      <path fill="${shirt}" d="M28 159 Q29 107 87 103 Q144 103 149 159Z"/>
      <path d="M65 112 Q88 148 112 112" fill="none" stroke="#fff8df" stroke-width="9"/>
      <path d="M48 134 H128 M48 149 H128" stroke="white" opacity=".35" stroke-width="6"/>
      <g class="cafe-wave"><path stroke="${shirt}" stroke-linecap="round" stroke-width="23" d="M48 132 L27 144 18 107" fill="none"/>
      <g fill="${skin}"><ellipse cx="17" cy="99" rx="13" ry="16"/><circle cx="29" cy="99" r="6"/></g></g>
      <g class="cafe-head">
      <g fill="${skin}"><circle cx="39" cy="73" r="11"/><circle cx="137" cy="73" r="11"/><rect x="40" y="17" width="96" height="101" rx="44"/></g>
      <path fill="${style==='scarf'?'#f07b99':hair}" d="M39 66 Q24 9 89 8 Q147 7 136 68 Q114 60 103 37 Q81 56 51 51 L44 68Z"/>
      ${style==='curls'||style==='puffs'?tuft(49,30,7)+tuft(62,18,5):''}
      ${style==='cap'?'<path fill="#167c74" d="M37 46 Q40 -6 100 7 Q130 8 139 46Z"/><rect x="34" y="36" width="120" height="14" rx="7" fill="#38bfa9"/><circle cx="88" cy="21" r="10" fill="#ffe08c"/>':''}
      ${style==='bow'?'<path d="M55 23 L32 6 30 40 55 28 78 41 80 9Z" fill="#ff6a86"/><circle cx="55" cy="24" r="8" fill="#ffd469"/>':''}
      <g fill="#f55a55" opacity=".45"><ellipse cx="58" cy="86" rx="10" ry="5"/><ellipse cx="118" cy="86" rx="10" ry="5"/></g>
      <g class="cafe-eyes" fill="#342033">${[68,108].map(x=>happy?`<path d="M${x-8} 74q8 -13 16 0" stroke="#342033" stroke-width="4" fill="none" stroke-linecap="round"/>`:`<ellipse cx="${x}" cy="73" rx="6" ry="8"/><circle cx="${x+2}" cy="70" r="2" fill="white"/>`).join('')}</g>
      ${style==='specs'?'<g stroke="#374451" stroke-width="4" fill="none"><circle cx="67" cy="73" r="16"/><circle cx="109" cy="73" r="16"/><path d="M83 72H93"/></g><path d="M88 87 Q64 81 63 98 L88 94 113 98 Q112 81 88 87" fill="#fff3d9"/>':''}
      <path class="cafe-mouth" d="M76 95 Q88 100 100 95 Q88 116 76 95" fill="#832e3b" stroke="#682838" stroke-width="2"/>
      </g></svg>`;
  }
  const act=(op,value='')=>`data-act="cafe" data-op="${op}" data-value="${value}"`;
  const item=id=>`<span role="img" aria-label="${food[id][1]}">${food[id][0]}</span>`;
  const groups=items=>[...new Set(items)].map(id=>[id,items.filter(v=>v===id).length]);
  const quantity=(id,n)=>`<bdi>${item(id)} × ${digits(n)}</bdi>`;
  // Instructions are read by the instructions voice (sfx/adventures/cafe-*.mp3).
  const sayButton=key=>`<button class="say-btn" ${act('instruct',key)} aria-label="اسمع المطلوب">🔊</button>`;
  function instruct(key){
    silence();
    const voice=new Audio('sfx/adventures/cafe-'+key+'.mp3');
    audio=voice;
    voice.onended=()=>{if(audio===voice)silence()};
    voice.play().catch(()=>{if(audio===voice)silence()});
  }
  function staff(){
    const k=curKid();
    return `<div class="cafe-staff"><div><img alt="" src="${faceUrl(k,'happy')}"><span><svg viewBox="0 0 60 38" width="46" aria-hidden="true"><path d="M13 36L10 22C-4 19 4 1 18 9Q30 -6 42 9C57 1 64 21 50 22L47 36Z" fill="white" stroke="#bc966e" stroke-width="2"/><path d="M13 29H47M23 28L20 17M37 28L40 17" stroke="#e5cfba" stroke-width="3"/></svg></span></div>
      ${petSVG(k.pet.type,{mood:'happy',wear:k.wearing})}
      <strong>الشيف ${esc(k.name)} و${esc(k.pet.name)}</strong></div>`;
  }
  function counter(r){
    const count=r.kind==='count',hidden=count||r.kind==='divide';
    return `<div class="cafe-ask">${sayButton('menu')}<span>دوس على الأكل اللي الزبون طلبه، وبعدين الطلب جاهز</span></div>
    <div class="cafe-tray"><strong>الصينيّة</strong>
      ${r.tray.map((id,i)=>`<button ${act('remove',i)} aria-label="شيل ${food[id][1]}">${item(id)}<small>×</small></button>`).join('')||'<span>دوس على الأكل عشان تضيفه</span>'}
    </div>
    <div class="cafe-food">${food.map(([icon,label],i)=>`<button ${act('add',i)}><span>${icon}</span><b>${label}</b>${hidden?'':`<small>${money(r.prices[i])}</small>`}</button>`).join('')}</div>
    <button class="cafe-go" ${act('serve')}>الطلب جاهز ✓</button>`;
  }
  function problem(r){
    switch(r.kind){
      case 'count':return 'كام حاجة على الصينيّة؟';
      case 'ten':return 'معايا 10 جنيه، هيتبقّى كام؟';
      case 'change':return `دفعت ${money(r.paid)}، الباقي كام؟`;
      case 'divide':return `دفعت ${money(r.total)}، الواحدة بكام؟`;
      default:return 'الحساب كام جنيه؟';
    }
  }
  function hint(r){
    const values=r.items.map(id=>r.prices[id]);
    const dots=n=>`<span class="cafe-dots">${'●'.repeat(n)}</span>`;
    if(r.kind==='count')return r.items.map(id=>item(id)+' ●').join('  ');
    if(r.kind==='divide')return `قسّم ${digits(r.total)} بالتساوي على ${digits(r.items.length)}`;
    if(r.kind==='ten'||r.kind==='change'){
      if(r.paid<=10)return `<s>${dots(r.total)}</s> ${dots(r.answer)}`;
      return `اطرح تمن الطلب من الفلوس <bdi dir="ltr">${digits(r.paid)} − ${digits(r.total)} = ؟</bdi>`;
    }
    if(r.total<=10)return values.map(dots).join(' + ');
    return `اجمع الأسعار <bdi dir="ltr">${values.map(digits).join(' + ')} = ؟</bdi>`;
  }
  function register(r){
    const priced=r.kind!=='count'&&r.kind!=='divide';
    return `<div class="cafe-till">
      <div class="cafe-receipt"><b>طلب ${r.guest.name}</b>
        ${groups(r.items).map(([id,n])=>`<div>${quantity(id,n)} ${priced?`<span>الواحدة بـ ${money(r.prices[id])}</span>`:''}</div>`).join('')}
        ${r.kind==='change'&&r.items.length>1?`<div>المجموع <b>${money(r.total)}</b></div>`:''}
        <strong class="cafe-ask">${sayButton(r.kind==='count'?'count':r.kind==='divide'?'divide':r.kind==='ten'||r.kind==='change'?'change':'sum')}${problem(r)}</strong>
        ${r.tries>=2?`<div class="cafe-hint">💡 ${hint(r)}</div>`:''}
      </div>
      <div class="cafe-machine"><output aria-live="polite" dir="ltr">${digits(r.input)||'؟'}</output>
      <div dir="ltr" class="cafe-keys">${[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(v=>`<button ${act('key',v)} aria-label="${v==='✓'?'تأكيد':v==='⌫'?'امسح':digits(v)}">${digits(v)}</button>`).join('')}</div></div>
    </div>`;
  }
  function screen(){
    const r=current();
    const bar=`<header><button data-act="toHome" aria-label="رجوع">→</button><h1>مطعمي الصغير</h1>
      <span>🛎️ ${digits(Math.min(5,shift.index+1))} من 5</span></header>`;
    if(!r)return `<main class="cafe" dir="rtl" lang="ar">${bar}<section class="cafe-end">
      <div>🏆</div><h2>تسلم إيدك يا شيف ${esc(curKid().name)}!</h2>
      <p>خدمت 5 زباين وجمعت ${money(shift.earned)} في درج المطعم.</p>${staff()}
      ${Adventures.nextButton()}
      <button data-act="toHome">رجوع للبيت</button></section><canvas class="confetti" id="confetti"></canvas></main>`;
    const paid=r.phase==='paid';
    return `<main class="cafe ${paid?'cafe-win':''}" dir="rtl" lang="ar">${bar}
      <section class="cafe-scene">
        <div class="cafe-guest">${customer(r)}<b>${r.guest.name}</b></div>
        <div class="cafe-bubble"><button ${act('replay')} aria-label="اسمع الطلب تاني">🔊</button>
          ${r.line}<div class="cafe-caption" role="status">${r.feedback?r.guest[r.feedback]:''}</div>
          ${r.feedback==='tray'?`<div>${groups(r.items).map(g=>quantity(...g)).join(' + ')}</div>`:''}
        </div>
      </section>
      ${r.phase==='menu'?counter(r):paid?`<section class="cafe-paid">
        <div class="cafe-coins" aria-hidden="true">🪙 🪙 🪙</div>
        <div class="cafe-slip">✓ الحساب صح<br>${r.items.map(item).join(' ')}<br>اتدفع ${money(r.total)}</div>
        <button class="cafe-go" ${act('next')}>${shift.index===4?'شوف حصيلة اليوم':'الزبون اللي بعده'} ←</button>
      </section>`:register(r)}
      ${staff()}</main>`;
  }
  function feedback(key){
    current().feedback=key;
    render();say(key);
  }
  function handle(el){
    update(el);
    if(current())checkpoint();
  }
  function update(el){
    const {op,value}=el.dataset;
    const r=current();
    if(!r)return;
    if(op==='replay'){say();return}
    if(op==='instruct'){if(['menu','count','sum','change','divide'].includes(value))instruct(value);return}
    if(op==='next'&&r.phase==='paid'){
      silence();shift.index++;
      if(shift.index<5){
        const pool=RestaurantOrders.filter(g=>!shift.rounds.some(t=>t.guest.id===g.id));
        shift.streak=r.tries?0:shift.streak+1;
        const adjust=r.tries>=2?-1:shift.streak>=3?1:0;
        shift.rounds.push(round(pick(pool),shift.level,shift.index,Math.max(1,shift.lap+adjust)));
      }
      render();window.scrollTo(0,0);
      if(current())arrive();else{
        sfx('fanfare');confetti();
      }
      return;
    }
    if(r.phase==='menu'){
      if(op==='add'){
        if(r.tray.length>=3){feedback('tray');return}
        r.tray.push(+value);sfx('pop');
      }else if(op==='remove'){r.tray.splice(+value,1);sfx('tap')}
      else if(op==='serve'){
        if(r.tray.slice().sort().join()!==r.items.slice().sort().join()){feedback('tray');return}
        silence();sfx('yay');r.phase='bill';window.scrollTo(0,0);
      }
      r.feedback='';render();return;
    }
    if(r.phase!=='bill'||op!=='key')return;
    if(value==='✓'){
      if(!r.input)return;
      if(+r.input!==r.answer){r.input='';r.tries++;feedback(r.tries===1?'retry':'help');return}
      r.phase='paid';shift.earned+=r.total;
      sfx('yay');feedback('yes');window.scrollTo(0,0);return;
    }
    r.input=value==='⌫'?r.input.slice(0,-1):(r.input+value).replace(/^0(?=\d)/,'').slice(0,3);
    sfx('tap');
    app.querySelector('.cafe-machine output').textContent=digits(r.input)||'؟';
  }
  return {start,screen,handle,silence};
})();
