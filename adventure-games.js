// Every challenge is a serializable puzzle plus the child's current moves.
// Only the controller advances the trail.
const AdventureGames=(()=>{
  // Numbers show as 1, 2, 3 while the words stay Arabic.
  const num=n=>String(n);
  const rand=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
  function shuffle(a){
    for(let j=a.length-1;j>0;j--){const i=rand(0,j);[a[j],a[i]]=[a[i],a[j]]}
    return a;
  }
  const sum=a=>a.reduce((s,n)=>s+n,0);
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const symbols=['🔵','🔺','🟨','🟩','🔶'];
  const animals=['🐶','🐰','🐱','🐹','🦊'];
  const products=['🥖','🥛','🍓','🧀','🍌','🥕','🍇','🥦'];
  const toys=['🪁','🧸','🚂','🪀','⚽','🎨'];
  const action=(op,n='')=>`data-act="trail" data-op="${op}" data-n="${n}"`;
  const amount=n=>num(n)+' ج';
  // Pick plausible patients for the scale and keep comparisons visually distinct.
  function patient(kg,other){
    const choices=kg<=3?['🐰','🐱','🐶']:kg<=9?['🐱','🦊','🐶']:kg<=30?['🐕','🐑','🐐']:['🐏','🐖','🐄'];
    return pick(choices.filter(a=>a!==other));
  }
  const range=level=>level===1?3:level===2||level===6||level===7?5:level<=10||level===12?10:level<=15?20:level<=18?99:100;
  function make(game,level,tier,i){
    const max=range(level),size=Math.min(max,3+tier+Math.floor(i/2),9);
    const early=level<=5,multiply=level>=19,divide=level===20;
    const limit=level>=16?Math.min(90,25+tier*10+i*3):Math.min(max,Math.ceil(max*.55)+tier*2+i);
    let high=rand(Math.max(2,limit-3),limit),low=rand(1,high-1);
    if(level===16){high=Math.floor(limit/10)*10;low=10*rand(1,high/10-1)}
    if(level===17){
      // A difference without borrowing also gives a sum without carrying.
      high=Math.floor(limit/10)*10+rand(4,9);
      low=10*rand(1,Math.floor(high/10)-1)+rand(1,high%10);
    }
    if(level===18){
      high=Math.floor(limit/10)*10+rand(0,4);
      low=10*rand(0,Math.floor(high/10)-1)+rand(5,9);
    }
    const count=rand(Math.max(1,size-2),size);
    const rows=rand(2,Math.min(6,2+tier)),cols=rand(2,Math.min(10,4+tier+i));
    const q={game,tier,tries:0,won:false,feedback:'',mode:'choice',selected:[],count:0};
    function ask(line,prompt,answer,hint,solution,options){
      Object.assign(q,{line,ask:prompt,answer,hint,solution:solution||num(answer)});
      if(options){q.options=line==='stops'?options:shuffle(options);return}
      const breadth=early&&tier===0?2:Math.min(max,4,3+Math.floor(tier/3));
      const top=Math.max(answer,max,breadth);
      const pool=Array.from({length:top},(_,j)=>j+1).filter(v=>v!==answer);
      const near=shuffle(pool.filter(v=>Math.abs(answer-v)<=Math.max(2,Math.ceil(answer*.28))));
      const rest=shuffle(pool.filter(v=>!near.includes(v)));
      q.options=shuffle([answer,...near.concat(rest).slice(0,breadth-1)]);
    }
    function gather(line,prompt,emoji,target,unit){
      Object.assign(q,{line,ask:prompt,mode:'gather',emoji,target,unit,
        hint:`محتاجين ${num(target)} بالظبط. دوس على أي واحدة عشان تشيلها.`,
        solution:`${num(target)} ${unit}`});
    }
    function split(line,emoji,box,number,each){
      Object.assign(q,{line,mode:'split',emoji,box,bins:Array(number).fill(0),each,
        ask:`وزّع ${num(number*each)} بالتساوي على ${num(number)}${box}`,
        hint:'حطّ واحدة في كل مكان وكرّر لحد ما يخلصوا.',
        solution:`${num(each)} في كل واحدة`});
    }
    switch(game){
      case 'vet':{
        q.pet=patient(high);
        if(early&&i%2===0){
          q.herd=Array.from({length:count},()=>pick(animals));
          ask('count','فيه كام حيوان في العيادة؟',count,'عدّ كل حيوان مرة واحدة.');
        }else if(early||i===0){
          q.weights=[high,low];q.friend=patient(low,q.pet);
          ask('compare','مين الأتقل؟',q.pet,`${num(high)} أكبر من ${num(low)}`,q.pet,[q.pet,q.friend]);
          if(Math.random()<.5){q.weights.reverse();[q.pet,q.friend]=[q.friend,q.pet]}
        }else if(i===1){
          q.weigh=true;q.kg=high;
          ask('weigh','دوس على الحيوان، وبعدها اختار الوزن بالكيلو.',high,'اقرأ الرقم اللي تحت الحيوان.');
        }else if(multiply){
          q.pet=patient(cols);q.weights=[cols];q.copies=rows;
          ask('total',`كل واحد ${num(cols)} كيلو. وزنهم مع بعض كام؟`,rows*cols,Array(rows).fill(num(cols)).join(' + '));
        }else{
          const diff=level>=7&&(i===3||[7,9,14].includes(level));
          if(diff)low=Math.max(low,high-rand(1,Math.min(high-1,level>=16?10:3)));
          else{q.pet=patient(low);q.friend=patient(high-low,q.pet)}
          q.weights=diff?[low,high]:[low,high-low];q.diff=diff;
          ask(diff?'gain':'total',diff?'زاد كام كيلو عن آخر زيارة؟':'وزن الاتنين مع بعض كام كيلو؟',diff?high-low:high,
            diff?'اطرح الوزن القديم من الجديد.':'اجمع الرقمين اللي على الميزانين.');
        }
        break;
      }
      case 'space':{
        if(level<5&&i<3){
          q.stars=count;ask('count','كام نجمة بتنور؟',count,'ابدأ من اليمين وعدّ النجوم.');
        }else if(level>=7&&(i===3||level===12)){
          q.tank=[low,high];ask('fuel','ناقص كام عشان الخزّان يتملي؟',high-low,`اطرح ${num(low)} من ${num(high)}`);
        }else{
          const n=Math.min(3+Math.min(tier,2),max);
          const step=level>=16?pick(multiply?[2,3,4,5,10]:[2,5,10]):1;
          const first=rand(1,Math.max(1,Math.min(max-step*(n-1),limit)));
          q.code=Array.from({length:n},(_,j)=>first+step*j);
          const back=level>=5&&(i===2||tier>=3&&i===4);
          if(back)q.code.reverse();
          q.blank=tier+i>2?rand(1,n-2):n-1;
          ask(back?'back':q.blank===n-1?'next':'gap','اختار الرقم الناقص عشان نطير.',q.code[q.blank],
            `كل مرة ${back?'بننقص':'بنزوّد'} ${num(step)}`);
        }
        break;
      }
      case 'farm':{
        if(divide&&i%2===0)split('share','🍎','🧺',Math.min(4,rows),Math.min(6,cols));
        else if(multiply){
          q.baskets=Array(rows).fill(cols);
          ask('groups','كام تفاحة في السلال كلها؟',rows*cols,q.baskets.map(num).join(' + '));
        }else if(early||i===0){
          if(i%2){
            q.bins=[0,0];q.targets=[rand(1,Math.max(1,size-1)),1];q.emoji='🍎';q.box='🧺';
            Object.assign(q,{mode:'fill',line:'fill',ask:'حطّ العدد المكتوب على كل سلّة.',hint:'الرقم الأول هو اللي حطّيته، والتاني المطلوب.',solution:'السلال جاهزة!'});
          }else gather('pick',`اقطف ${num(count)} تفاح من الشجرة.`,'🍎',count,'تفاح');
        }else if(level>=7&&(i%2||[7,9,14].includes(level))){
          q.tree=[high,low];ask('left',`كان فيه ${num(high)}، قطفنا ${num(low)}. فاضل كام؟`,high-low,'اطرح اللي قطفناه من العدد الأول.');
        }else{
          const each=Math.max(1,Math.floor(high/2));q.baskets=[each,each];
          ask('groups','كام تفاحة في السلّتين؟',each*2,`${num(each)} + ${num(each)}`);
        }
        break;
      }
      case 'build':{
        if(i===0||early&&i===2){
          const options=shuffle(symbols.slice()).slice(0,Math.min(5,3+tier));
          q.shape=pick(options);ask('shape','أنهي قطعة تركب هنا؟',q.shape,'بصّ على اللون وعدد الجوانب.',q.shape,options);
        }else if(i===1||early&&i===4){
          const seq=shuffle(symbols.slice()).slice(0,2+Math.min(1,tier));
          q.pattern=Array.from({length:seq.length*2},(_,j)=>seq[j%seq.length]);
          ask('pattern','كمّل سور الحديقة.',seq[0],'الصف بيتكرر بنفس الترتيب.',seq[0],seq);
        }else if(multiply){
          q.grid=[rows,cols];ask('area','كام بلاطة في الأرض كلها؟',rows*cols,`${num(rows)} صفوف، كل صف فيه ${num(cols)}`);
        }else if(early||i===3)gather('bricks',`ابني حيطة من ${num(count)} طوب.`,'🧱',count,'طوب');
        else{
          q.ruler=[level>=7?low:0,high];ask('length','طول الحيطة كام متر؟',high-q.ruler[0],'اطرح رقم البداية من رقم النهاية.');
        }
        break;
      }
      case 'bake':{
        if(divide&&i%2)split('split','🍪','📦',Math.min(rows,4),Math.min(cols,6));
        else if(multiply){
          q.cakes=[rows,cols];ask('batches',`كل كيكة محتاجة ${num(cols)} بيضات. هنحتاج كام؟`,rows*cols,Array(rows).fill(num(cols)).join(' + '));
        }else if(early||i===0){
          const [emoji,label]=pick([['🥚','بيض'],['🍓','فراولة'],['🍫','شوكولاتة']]);
          gather('count',`ضيف ${num(count)} من مكوّن الوصفة.`,emoji,count,label);
        }else if(level>=7&&(i%2||[7,9,14].includes(level))){
          q.recipe=[low,high];ask('left',`معانا ${num(low)} بيضات ومحتاجين ${num(high)}. ناقص كام؟`,high-low,'ابدأ من اللي معاك وعدّ لحد المطلوب.');
        }else{
          const each=Math.floor(high/2);
          q.cakes=[2,each];ask('mix',`الكيكة الواحدة محتاجة ${num(each)} بيض. محتاجين كام لكيكتين؟`,each*2,`${num(each)} + ${num(each)}`);
        }
        break;
      }
      case 'toys':{
        q.goods=shuffle(toys.slice()).slice(0,3);
        if(level<=3||i===0){
          q.prices=shuffle([low,high]);
          ask('cheap','أنهي لعبة سعرها أقل؟',q.goods[q.prices.indexOf(low)],'اختار الرقم الأصغر.',amount(low),q.goods.slice(0,2));
        }else if(multiply&&i%2===0){
          q.prices=[cols];q.copies=rows;
          ask('sets',`عايزين ${num(rows)} من نفس اللعبة. هندفع كام؟`,rows*cols,Array(rows).fill(num(cols)).join(' + '));
        }else if(level>=7&&i===3){
          q.prices=[low];q.wallet=high;
          ask('left',`معاك ${amount(high)}. هيفضل معاك كام؟`,high-low,'اطرح السعر من الفلوس اللي معاك.');
        }else{
          const exact=level>=6&&(tier>0||i===4);
          const a=low,b=high-low;
          const extra=exact&&high>3?Math.max(a,b)-1:high;
          q.prices=shuffle([a,b,extra]);q.wallet=high;
          Object.assign(q,{mode:'shop',line:exact?'exact':'buy',required:level<6?1:2,exact,
            ask:`اختار ${level<6?'لعبة سعرها أقل من':'لعبتين في حدود'} ${amount(high)}${exact?' بالظبط':''}.`,
            hint:level<6?'دور على رقم أصغر من اللي معاك.':exact?'جرّب تجمع كل سعرين وقارنهم بالميزانية.':'جرّب تجمع سعر أرخص لعبتين.',solution:'الهدايا جاهزة 🎁'});
        }
        break;
      }
      case 'taxi':{
        if(level<=3||i===0){
          q.stop=count;
          ask('stops',`دوس على المحطّة رقم ${num(count)}.`,count,'ابدأ من أوّل الطريق وعدّ المحطّات.',num(count),Array.from({length:size},(_,j)=>j+1));
        }else if(early||i===1){
          q.routes=shuffle([low,high]);ask('route','أنهي طريق أقصر؟',low,'الطريق الأقصر عدد الكيلومترات بتاعه أقل.',num(low)+' كم',q.routes.slice());
        }else if(multiply){
          q.fare=[cols,rows];ask('fare',`الطريق ${num(rows)} كم، وكل كيلو بـ ${amount(cols)}. الأجرة كام؟`,rows*cols,Array(rows).fill(num(cols)).join(' + '));
        }else if(i===3&&level>=10){
          const start=rand(1,7),hours=rand(1,Math.min(1+tier,12-start,max-start));
          q.clock=start;ask('time',`لو المشوار ${num(hours)} س، هنوصل الساعة كام؟`,start+hours,'حرّك عقرب الساعات لقدّام في خيالك.',num(start+hours),[start,start+hours,start+hours===12?1:start+hours+1]);
        }else{
          q.trip=[low,high-low];ask('distance','المشوارين مع بعض كام كيلو؟',high,'اجمع المسافتين اللي على الطريق.');
        }
        break;
      }
      case 'market':{
        q.goods=shuffle(products.slice()).slice(0,3);
        if(early||i===0){
          q.mode='scan';q.line='scan';q.need=Array.from({length:Math.min(size,2+i+tier)},()=>rand(0,Math.min(2,tier+1)));
          q.ask='دوس على المشتريات اللي في الليستة وبعدين أكّد.';
          q.hint='دوس على أي حاجة في الكيس عشان ترجعها.';q.solution='كل الطلب في الكيس!';
        }else if(divide&&i===3){
          q.unit=[rows,rows*cols];ask('unit','الواحدة بكام؟',cols,'قسّم الإجمالي على عدد القطع.');
        }else if(i===1||i===4&&level===6){
          Object.assign(q,{mode:'pay',line:'pay',wallet:high,coins:[1,5,10,20,50].filter(n=>n<=max),
            ask:`ادفع ${amount(high)} بالظبط.`,hint:'ابدأ بأكبر ورقة تنفع وبعدين كمّل بجنيهات.',solution:amount(high)});
        }else if(i===2&&level>=7){
          q.bill=[low,high];ask('change',`الحساب ${amount(low)}، دفعت ${amount(high)}. الباقي كام؟`,high-low,'اطرح الحساب من المبلغ المدفوع.');
        }else{
          q.prices=multiply?Array(rows).fill(cols):[low,high-low];
          ask('total','الفاتورة بكام؟',sum(q.prices),q.prices.map(num).join(' + '));
        }
        break;
      }
    }
    return q;
  }

  function move(q,op,n){
    switch(op){
      case 'choose':q.chosen=n;return q.options[n]===q.answer;
      case 'weigh':q.onScale=true;return;
      case 'add':q.count=Math.min(q.count+1,10);return;
      case 'minus':q.count=Math.max(0,q.count-1);return;
      case 'fill':
        if(sum(q.bins)<(q.each?q.each*q.bins.length:sum(q.targets)))q.bins[n]++;
        return;
      case 'undo':q.bins[n]=Math.max(0,q.bins[n]-1);return;
      case 'select':
        if(q.mode==='shop'&&q.selected.includes(n))q.selected.splice(q.selected.indexOf(n),1);
        else if(q.selected.length<(q.mode==='pay'?16:q.mode==='shop'?3:q.need.length+1))q.selected.push(n);
        return;
      case 'remove':q.selected.splice(n,1);return;
      case 'check':{
        if(q.mode==='gather')return q.count===q.target;
        if(q.bins)return q.bins.every((v,i)=>v===(q.each||q.targets[i]));
        if(q.mode==='scan')return q.selected.slice().sort().join()===q.need.slice().sort().join();
        if(q.mode==='pay')return sum(q.selected.map(i=>q.coins[i]))===q.wallet;
        if(q.mode==='shop'){
          const spent=sum(q.selected.map(i=>q.prices[i]));
          return q.selected.length===q.required&&(q.exact?spent===q.wallet:q.required===1?spent<q.wallet:spent<=q.wallet);
        }
      }
    }
  }

  const chip=(symbol,label='')=>`<div class="adv-chip"><span>${symbol}</span>${label?`<b>${label}</b>`:''}</div>`;
  const pieces=(emoji,n)=>n>9?`${emoji} × ${num(n)}`:emoji.repeat(n);
  const box=(q,v,i)=>`<div class="adv-bin"><button ${action('fill',i)} aria-label="ضيف في رقم ${num(i+1)}">
    <span>${q.box}</span><b dir="ltr">${num(v)}${q.targets?' / '+num(q.targets[i]):''}</b>
    <small>${pieces(q.emoji,v)||'＋'}</small></button>
    <button ${action('undo',i)} aria-label="شيل واحدة من رقم ${num(i+1)}">−</button></div>`;
  function field(q){
    const {game}=q;
    if(q.bins)return `<div class="adv-board"><b>${q.emoji} باقي ${num((q.each?q.each*q.bins.length:sum(q.targets))-sum(q.bins))}</b>
      <div class="adv-row">${q.bins.map((v,i)=>box(q,v,i)).join('')}</div></div>`;
    if(q.mode==='gather'){
      const source={farm:'🌳',build:'🏗️',bake:'🥣'}[game];
      return `<div class="adv-board"><button class="adv-source" ${action('add')} aria-label="ضيف ${q.unit}">${source}<b>＋${q.emoji}</b></button>
        <div class="adv-pile">${repeat(q.count,()=>`<button ${action('minus')} aria-label="شيل واحدة">${q.emoji}</button>`)||'⋯'}</div></div>`;
    }
    switch(game){
      case 'vet':
        if(q.herd)return `<div class="adv-pets">${q.herd.map(a=>`<span>${a}</span>`).join('')}</div>`;
        if(q.weigh)return `<button class="adv-scale" ${action('weigh')}><span>${q.pet}</span><b>${q.onScale?num(q.kg)+' كجم':'⚖️ اضغط هنا'}</b></button>`;
        if(q.copies)return chip(q.pet.repeat(q.copies),num(q.weights[0])+' كجم لكل حيوان');
        return q.weights.map((v,i)=>`<div class="adv-scale"><span>${q.diff||!i?q.pet:q.friend||'🐕'}</span><b>${q.diff?(i?'دلوقتي ':'قبل كده '):''}${num(v)} كجم</b></div>`).join('');
      case 'space':
        if(q.stars)return `<div class="adv-pets">${repeat(q.stars,()=>'<span>⭐</span>')}</div>`;
        if(q.tank)return `<div class="adv-tank"><div style="width:${100*q.tank[0]/q.tank[1]}%"></div><b dir="ltr">${q.tank.map(num).join(' / ')}</b></div>`;
        return `<div class="adv-code" dir="ltr">${q.code.map((v,j)=>`<span class="${j===q.blank?'missing':''}">${j===q.blank&&!q.won?'؟':num(v)}</span>`).join('')}</div>`;
      case 'farm':
        if(q.tree)return chip('🌳',num(q.tree[0]))+chip('🧺',num(q.tree[1]));
        return `<div class="adv-baskets">${q.baskets.map(n=>chip('🧺',num(n)+' 🍎')).join('')}</div>`;
      case 'build':
        if(q.pattern)return `<div class="adv-pattern" dir="ltr">${q.pattern.join('')}${q.won?q.answer:'❔'}</div>`;
        if(q.shape)return chip(q.shape,'قطعة السقف');
        if(q.grid)return `<div class="adv-grid" style="grid-template-columns:repeat(${q.grid[1]},1fr)">${repeat(q.grid[0]*q.grid[1],()=>'<i></i>')}</div>`;
        return `<div class="adv-rule" dir="ltr"><b>${num(q.ruler[0])}</b><b>${num(q.ruler[1])}</b></div>`;
      case 'bake':
        if(q.recipe)return chip('🥣',num(q.recipe[0])+' 🥚')+chip('📋',num(q.recipe[1])+' 🥚');
        return chip('🎂'.repeat(q.cakes[0]),num(q.cakes[1])+' 🥚 لكل كيكة');
      case 'toys':
        if(q.copies)return chip(q.goods[0].repeat(q.copies),amount(q.prices[0])+' للواحدة');
        return q.prices.map((price,i)=>q.mode==='shop'?`<button class="adv-toy" aria-pressed="${q.selected.includes(i)}" ${action('select',i)}>${chip(q.goods[i],amount(price))}</button>`:chip(q.goods[i],amount(price))).join('');
      case 'taxi':
        if(q.stop)return `<div class="adv-road" dir="ltr">${q.options.map((v,j)=>`<button class="${j===q.chosen?'miss':''}" ${action('choose',j)}>${num(v)}</button>`).join('')}</div>`;
        if(q.routes)return `<div class="adv-paths">${q.routes.map(v=>`<button ${action('choose',q.options.indexOf(v))}><span style="width:${v===q.answer?52:85}%"></span>${num(v)} كم</button>`).join('')}</div>`;
        if(q.clock)return `<div class="adv-clock"><i style="transform:rotate(${30*q.clock}deg)"></i><b dir="ltr">${num(q.clock)}:00</b></div>`;
        if(q.fare)return chip('🚕',amount(q.fare[0])+' / كم')+chip('📍',num(q.fare[1])+' كم');
        return q.trip.map(v=>chip('📍',num(v)+' كم')).join('');
      case 'market':
        if(q.need)return chip(q.need.map(i=>q.goods[i]).join(''),'ليستة المشتريات');
        if(q.unit)return chip(q.goods[0].repeat(q.unit[0]),'الإجمالي '+amount(q.unit[1]));
        if(q.bill)return chip('🧾',amount(q.bill[0]))+chip('💵',amount(q.bill[1]));
        if(q.coins)return chip('🛒',amount(q.wallet));
        return `<div class="adv-baskets">${q.prices.map((v,i)=>chip(q.goods[q.prices.length>2?0:i],amount(v))).join('')}</div>`;
    }
  }
  function controls(q){
    if(q.mode==='choice'){
      if(q.routes||q.stop)return '';
      if(q.weigh&&!q.onScale)return '<b>👆</b>';
      return `<div class="adv-answers">${q.options.map((v,i)=>`<button class="${i===q.chosen?'miss':''}" ${action('choose',i)}>${num(v)}</button>`).join('')}</div>`;
    }
    const confirm=`<button class="cafe-go" ${action('check')}>${({bake:'دخّل الفرن',build:'ثبّت الطوب',farm:'سلّم المحصول',toys:'غلّف الهدية',market:'حاسب'})[q.game]} ✓</button>`;
    if(q.mode==='scan'||q.mode==='pay'){
      const items=q.coins?q.coins.map(amount):q.goods;
      return `<div class="adv-answers">${items.map((item,i)=>`<button ${action('select',i)}>${item}</button>`).join('')}</div>
        <div class="adv-cart">${q.coins?'💰':'🛍️'} ${q.selected.map((v,j)=>`<button ${action('remove',j)}>${items[v]} ×</button>`).join('')}</div>${confirm}`;
    }
    if(q.mode==='shop')return `<div class="adv-cart">🎁 ${q.selected.map(v=>q.goods[v]).join(' ')}</div>${confirm}`;
    return confirm;
  }
  // Shared perspective, different skylines and animated foregrounds.
  const scenery={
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
  const actors={vet:['🩺','💗'],space:['🚀','🪐'],farm:['🚜','🌾'],build:['🚧','🏠'],bake:['🧑‍🍳','🧁'],toys:['🧸','🎁'],taxi:['🚕','🏁'],market:['🛒','🛍️']};
  function scene(game,q){
    const art=`<svg class="adv-art" viewBox="0 0 600 230" preserveAspectRatio="none" aria-hidden="true">
      <path fill="var(--skyline)" d="M0 0H600V230H0Z"/><path fill="var(--ground)" d="M0 145H600V230H0Z"/>${scenery[game]}</svg>`;
    return `<div class="adv-set">${art}<span aria-hidden="true" class="adv-actor">${actors[game][0]}</span>
      <div class="adv-field">${q.won?`<div class="adv-trophy"><span>${actors[game][1]}</span><b>${q.solution}</b></div>`:field(q)}</div></div>`;
  }
  return {make,scene,controls,move};
})();
