// The restaurant's customers. When the day's math question fits a bill, a
// customer orders out loud, the kid fills the tray, and the question becomes
// that order: its bill, the change, or the price of one. MathSession still owns
// the question and its answer; this only decides who asks and how it's worded.
const RestaurantGuests=(()=>{
  // Each order line is one clip: sfx/restaurant/<guest>-<order>.mp3. Orders:
  // 0 one item, 1 two different items, 2 two of one, 3 three of one, 4 mixed.
  const guests=[
    {id:'mona',name:'منى',orders:[
      [[0],'صباح الفل! ممكن ساندوتش برجر؟'],
      [[0,3],'ممكن برجر وعصير برتقان، لو سمحت؟'],
      [[0,0],'عايزة اتنين برجر، لو سمحت.'],
      [[3,3,3],'ممكن تلات كوبايات عصير برتقان؟'],
      [[0,0,3],'اتنين برجر وكوباية عصير برتقان، لو سمحت.']
    ],tray:'بُصّ على الطلب تاني، في حاجة مش مظبوطة.',retry:'الحساب مش مظبوط. نجرّب تاني؟',help:'واحدة واحدة، خلّينا نحسبها سوا.',yes:'برافو! كده تمام، تسلم إيدك!'},
    {id:'omar',name:'عمر',orders:[
      [[1],'إزيّك! عايز حتة بيتزا.'],
      [[1,2],'لو سمحت، حتة بيتزا وعلبة بطاطس.'],
      [[1,1],'ممكن حتّتين بيتزا؟'],
      [[2,2,2],'عايز تلات علب بطاطس، لو سمحت.'],
      [[1,1,2],'حتّتين بيتزا وعلبة بطاطس، لو سمحت.']
    ],tray:'مش ده طلبي. نراجع الصينيّة سوا؟',retry:'قرّبت! راجع الحساب كمان مرّة.',help:'ولا يهمّك! تعال نحسبها واحدة واحدة.',yes:'يا سلام! الحساب صح، شُكرًا يا شيف!'},
    {id:'salma',name:'سلمى',orders:[
      [[4],'أهلًا! ممكن آيس كريم واحد؟'],
      [[4,5],'عايزة آيس كريم ودونات، لو سمحت.'],
      [[5,5],'ممكن اتنين دونات؟'],
      [[4,4,4],'عايزة تلاتة آيس كريم.'],
      [[5,5,4],'ممكن اتنين دونات وآيس كريم واحد؟']
    ],tray:'الطلب مختلف شوية. اسمعه تاني!',retry:'لسّه مش صح. طب نجرّب تاني؟',help:'خُد وقتك، ونحسبها مع بعض.',yes:'الله! شُطّار أوي! الحساب مظبوط!'},
    {id:'samy',name:'سامي',orders:[
      [[6],'مساء الفل! عايز تفاحة واحدة.'],
      [[6,7],'تفّاحة وكوباية لبن، لو سمحت.'],
      [[7,7],'ممكن كوبايتين لبن؟'],
      [[6,6,6],'لو سمحت، عايز تلات تفّاحات.'],
      [[7,7,6],'عايز كوبايتين لبن وتفّاحة واحدة.']
    ],tray:'في حاجة مختلفة في الطلب. نراجعه تاني؟',retry:'مش هو ده الرقم. فرصة كمان!',help:'بالراحة خالص، خلّينا نحسب مع بعض.',yes:'عاش يا بطل! كده الحساب صح!'},
    {id:'nour',name:'نور',orders:[
      [[8],'يا هلا! ممكن حتّة كيك؟'],
      [[8,3],'حتّة كيك وكوباية عصير برتقان، لو سمحت.'],
      [[8,8],'عايزة حتّتين كيك، من فضلك.'],
      [[8,8,8],'ممكن تلات حتت كيك؟'],
      [[8,8,3],'عايزة حتّتين كيك وكوباية عصير برتقان.']
    ],tray:'معلش، ده مش نفس الطلب. جرّب تاني.',retry:'الحساب محتاج مراجعة صغيرة. جرّب تاني!',help:'هنحسبها خطوة خطوة، يلا بينا!',yes:'ممتاز! الإجابة صح، شكرًا أوي!'},
    {id:'fady',name:'فادي',orders:[
      [[2],'أهلًا يا شيف! ممكن علبة بطاطس؟'],
      [[0,2],'عايز برجر وعلبة بطاطس، لو سمحت.'],
      [[2,2],'ممكن علبتين بطاطس؟'],
      [[0,0,0],'عايز تلاتة برجر، لو سمحت.'],
      [[2,2,0],'ممكن علبتين بطاطس وواحد برجر؟']
    ],tray:'راجع الصينيّة، الطلب مش كده.',retry:'الحساب ده مش صح. يلا مرّة كمان!',help:'ولا يهمّك، نحسبها سوا من الأول.',yes:'يا سلام على الشطارة! الحساب صح!'}
  ];
  // [emoji, name, name after "the price of", feminine]
  const food=[['🍔','برجر','البرجر',0],['🍕','بيتزا','حتة البيتزا',1],['🍟','بطاطس','علبة البطاطس',1],
    ['🍊','عصير برتقان','كوباية العصير',1],['🍦','آيس كريم','الآيس كريم',0],['🍩','دونات','الدونات',1],
    ['🍎','تفاحة','التفاحة',1],['🥛','لبن','كوباية اللبن',1],['🍰','كيك','حتة الكيك',1]];
  // Walaa's pieces for the money questions, recorded by math-adventure-say.mjs
  // to sfx/say/cafe-<key>.mp3 and joined with her number clips.
  const phrases={
    ...Object.fromEntries(food.map((f,i)=>['price'+i,`تمن ${f[2]}`])),
    pound:'جنيه',bill:'الحساب كام جنيه؟',total:'الحساب',paid:'والزبون دفع',change:'الباقي كام؟',
    short:'ناقص كام جنيه؟',ordered:'الزبون طلب',eachM:'بكام الواحد؟',eachF:'بكام الواحدة؟',tray:'كام حاجة على الصينية؟'
  };
  // Which orders suit a question; none when it isn't about a bill.
  function fits(s){
    switch(s?.t){
      case 'count':return [[],[0],[1,2],[3,4]][s.n]||[];
      case 'add':return s.a>0&&s.b>0?[1]:[];
      case 'sub':return s.b>0?[0,1,2,4]:[];
      case 'missing':return s.known>0&&s.known<s.total?[0,1,2,4]:[];
      case 'mul':return s.groups===2?[2]:s.groups===3?[3]:[];
      case 'div':return s.factor===2?[2]:s.factor===3?[3]:[];
    }
    return [];
  }
  // The same question always brings the same customer, and a stop goes through
  // all six before anyone comes back.
  function visit(k,m){
    const s=m.session,i=s.history.length,options=fits(m.q.parts);
    if(!options.length)return null;
    const seed=[k.id,s.day,s.start,s.extra].join('|'),r=rng(hash(seed+'|guests')),line=guests.slice();
    for(let a=line.length-1;a;a--){const b=Math.floor(r()*(a+1));[line[a],line[b]]=[line[b],line[a]]}
    const guest=line[i%line.length],order=options[hash(seed+'|'+i)%options.length];
    return {guest,order,items:guest.orders[order][0],line:guest.orders[order][1],key:seed+'|'+i};
  }
  const clip=(v,key)=>`sfx/restaurant/${v.guest.id}-${key}.mp3`;
  // Each part is a phrase key or a number, so the text and the voice match.
  function parts(v,s){
    const pound=n=>[n,'pound'];
    switch(s.t){
      case 'count':return [['tray']];
      case 'add':return [['price'+v.items[0],...pound(s.a),'،'],['price'+v.items[1],...pound(s.b),'.'],['bill']];
      case 'sub':return [['total',...pound(s.b),'،'],['paid',...pound(s.a),'.'],['change']];
      case 'missing':return [['total',...pound(s.total),'،'],['paid',...pound(s.known),'.'],['short']];
      case 'mul':return [['ordered',s.groups,'.'],['price'+v.items[0],...pound(s.factor),'.'],['bill']];
      case 'div':return [['ordered',s.factor,'،'],['total',...pound(s.total),'.'],[food[v.items[0]][3]?'eachF':'eachM']];
    }
  }
  const text=(v,s)=>parts(v,s).map(p=>p.map(x=>phrases[x]||String(x)).join(' ').replace(/ ([،.])/g,'$1')).join(' ');
  const talk=(v,s)=>parts(v,s).flat().filter(x=>x!=='،'&&x!=='.').map(x=>typeof x==='number'?`sfx/say/num-${x}.mp3`:`sfx/say/cafe-${x}.mp3`);

  const looks={
    mona:['#d58d63','#3d2031','#ec657b','scarf'],
    omar:['#edaf7e','#422333','#1c9d91','cap'],
    salma:['#a95c3d','#341e32','#f6ab32','puffs'],
    samy:['#d99260','#f2e5cf','#4676be','specs'],
    nour:['#ffbf91','#7b382b','#9158c0','bow'],
    // Visitors elsewhere: the farmer, the engineer and the taxi's riders.
    hasan:['#c08457','#f2e5cf','#5a9e4b','specs'],sara:['#e2a57c','#5b3423','#f39c34','hat'],
    bahia:['#e8b48c','#3d2031','#6d8fd6','scarf'],mido:['#a9714b','#2b1d1a','#2fa84f','curls'],
    hoda:['#f0bd94','#4a2b1c','#f7f9fc','bow'],aziz:['#d99260','#6b6b75','#7a4fa3','curls'],
    fawzia:['#e2a57c','#dcdce4','#ea7e94','puffs'], // the bakery's granny
    fady:['#ac6849','#291e2b','#e65540','curls']
  };
  function person(id,happy=false){
    const [skin,hair,shirt,style]=looks[id];
    const tuft=(x,y,n)=>Array.from({length:n},(_,i)=>`<circle cx="${x+i*13}" cy="${y+(i%2)*4}" r="13" fill="${hair}"/>`).join('');
    return `<svg viewBox="0 0 176 156" class="cafe-person" aria-hidden="true">
      ${style==='scarf'?'<path fill="#b43869" d="M34 132 Q27 -12 92 6 Q144 8 144 133Z"/>':''}
      ${style==='puffs'?`<g fill="${hair}"><circle cx="39" cy="40" r="25"/><circle cx="137" cy="40" r="25"/></g>`:''}
      ${style==='bow'||style==='hat'?`<rect x="35" y="13" width="108" height="128" rx="50" fill="${hair}"/>`:''}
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
      ${style==='hat'?'<path fill="#ffc531" d="M36 46Q38 -8 88 -8Q138 -8 140 46Z"/><rect x="28" y="40" width="120" height="12" rx="6" fill="#f0a91c"/><rect x="80" y="-10" width="16" height="50" rx="8" fill="#ffdc7a"/>':''}
      ${style==='bow'?'<path d="M55 23 L32 6 30 40 55 28 78 41 80 9Z" fill="#ff6a86"/><circle cx="55" cy="24" r="8" fill="#ffd469"/>':''}
      <g fill="#f55a55" opacity=".45"><ellipse cx="58" cy="86" rx="10" ry="5"/><ellipse cx="118" cy="86" rx="10" ry="5"/></g>
      <g class="cafe-eyes" fill="#342033">${[68,108].map(x=>happy?`<path d="M${x-8} 74q8 -13 16 0" stroke="#342033" stroke-width="4" fill="none" stroke-linecap="round"/>`:`<ellipse cx="${x}" cy="73" rx="6" ry="8"/><circle cx="${x+2}" cy="70" r="2" fill="white"/>`).join('')}</g>
      ${style==='specs'?'<g stroke="#374451" stroke-width="4" fill="none"><circle cx="67" cy="73" r="16"/><circle cx="109" cy="73" r="16"/><path d="M83 72H93"/></g><path d="M88 87 Q64 81 63 98 L88 94 113 98 Q112 81 88 87" fill="#fff3d9"/>':''}
      <path class="cafe-mouth" d="M76 95 Q88 100 100 95 Q88 116 76 95" fill="#832e3b" stroke="#682838" stroke-width="2"/>
      </g></svg>`;
  }
  return {guests,food,phrases,fits,visit,clip,text,talk,person};
})();
