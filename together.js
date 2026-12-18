// Together scenes are visual only. Mission credit and feeding stay in the app.
const Together=(()=>{
  const moves={
    look:['👀','نظرة','Look',2600,'happy','pop'],
    pat:['🐾','طبطبة','Pet',3300,'happy','purr'],
    hug:['💕','حضن','Hug',3650,'happy','aww'],
    jump:['😆','قفز وضحك','Jump & laugh',3000,'laughing','laugh'],
    five:['✋','كفّك','High five',2350,'proud','yay'],
    share:['🍎','شارك الطعام','Share food',3400,'happy','eat'],
    dance:['🎵','رقص','Dance',4400,'laughing','yay'],
    nap:['💤','قيلولة','Nap',5100,'sleepy','yawn']
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const duration=move=>reduced.matches?950:moves[move][3];
  const menu=()=>`<details class="playPair"><summary>✨ ${L('نلعب معًا','Play together')}</summary>
    <div>${Object.entries(moves).map(([key,[icon,ar,en]])=>`<button data-act="pairPlay" data-k="${key}"><span aria-hidden="true">${icon}</span>${L(ar,en)}</button>`).join('')}</div></details>`;
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function ease(a,b,t){const v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
  const arc=x=>4*clamp(x)*(1-clamp(x));
  const turn=(el,value)=>el.setAttribute('transform',value);
  const tau=2*Math.PI;
  // All joints and contact points use one coordinate space, 200 units tall.
  function rig(root,k,move){
    const costume=Costumes.get(k.wearing.suit);
    const suit=k.wearing.suit==='spider',dress=girl(k)&&!suit&&!costume;
    const sleeve=costume?.sleeve || (suit?'#d21f35':dress?'#cb916b':'#c9ccd3');
    const shoe=costume?.shoe || (suit?'#d21f35':dress?'#e86aa8':'#e24b4a');
    const leg=costume?.leg || (suit?'#2a4aa8':dress?'#cb916b':'#3c4a7a');
    const hand=costume?.hand || (suit?sleeve:'#cb916b');
    const back=root.querySelector('.avatar .costumeBack');
    const tail=root.querySelector('.avatar .costumeTail');
    const species=PETS[k.pet.type],level=petLevel(k),stage=stageOf(level);
    const size=[.74,.88,1][stage]*6/7;
    const torso=root.querySelector('.avatar .outfit');
    const limb=(id,color,width,end)=>`<g class="${id}" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path stroke="white" stroke-width="${width+4}"/><path stroke="${color}" stroke-width="${width}"/>
      ${costume&&id!=='paw'?`<path stroke="${costume.trim}" stroke-width="${width+1}"/>`:''}
      <ellipse rx="${width*.63}" ry="6" fill="${end}" stroke="white" stroke-width="2"/></g>`;
    const pet=petSVG(k.pet.type,{stage,acc:accOf(level),wear:k.wearing,mood:move==='nap'?'sleepy':move==='look'?'ok':'happy'});
    root.insertAdjacentHTML('beforeend',`<svg class="pairScene" viewBox="0 0 357.14 200" aria-hidden="true">
      <ellipse cx="100" cy="194" rx="45" ry="5" fill="#1d274820"/>
      <ellipse class="shade" cy="192" rx="44" ry="6" fill="#1d274820"/>
      <g class="cape"><g transform="translate(35.5 76) scale(.5375)"></g></g>
      ${tail?'':limb('legL',leg,13,shoe)+limb('legR',leg,13,shoe)}
      <g class="upper"><image x="44" width="112" height="114" preserveAspectRatio="xMidYMax meet"/>
      <g class="clothes" transform="translate(35.5 76) scale(.5375)"></g></g>
      ${limb('armL',sleeve,10,hand)}
      <g class="buddy">${pet}</g>
      ${limb('paw',species.dark,12,species.body)}
      ${limb('armR',sleeve,10,hand)}
      <text class="snack" font-size="26" text-anchor="middle" y="8"></text>
      <g class="spark" text-anchor="middle"><text font-size="22"></text><text x="-29" y="13" font-size="14"></text><text x="29" y="7" font-size="16"></text></g>
    </svg>`);
    const scene=root.querySelector('.pairScene'),get=selector=>scene.querySelector(selector);
    // Reuse the worn outfit and its existing SVG paint definitions.
    const cape=get('.cape'),clothes=get('.clothes');
    if(back)cape.firstElementChild.append(back.cloneNode(true));
    clothes.append(torso.cloneNode(true));
    const fin=tail?.cloneNode(true);
    if(fin)clothes.append(fin);
    const head=get('image'),upper=get('.upper'),buddy=get('.buddy'),shadow=get('.shade'),snack=get('.snack'),spark=get('.spark');
    const art=get('.buddy .bodyg').firstElementChild;
    buddy.replaceChildren(art);
    const eyes=get('.petEyes'),mouth=get('.petMouth'),paw=get('.paw');
    const face=faceUrl(k,moves[move][4]),rest=root.querySelector('.face').getAttribute('href');
    let reacting=false;
    head.setAttribute('href',rest);
    // Keep tall ears behind the child's face as the pair leans together.
    if(move==='hug'||move==='nap')buddy.after(upper);
    snack.textContent=foodOf(k);
    const icons=({nap:['Z','z','z'],dance:['♫','♪','♫'],five:['⭐','✨','✨'],jump:['😆','✨','✨'],look:['♥','✦','✦']})[move]||['💕','✨','✨'];
    [...spark.children].forEach((el,i)=>el.textContent=icons[i]);
    const parts={};
    for(const id of ['legL','legR','armL','armR','paw']){
      const limbNode=get('.'+id);
      if(!limbNode)continue;
      const [edge,fill,band]=limbNode.children;
      parts[id]={edge,fill,band:band===limbNode.lastElementChild?null:band,tip:limbNode.lastElementChild};
    }
    // Bend a two-segment limb toward a hand or foot target.
    function joint(id,x,y,u,v,bend,length){
      const dx=u-x,dy=v-y,d=Math.max(1,Math.hypot(dx,dy));
      const h=bend*Math.sqrt(Math.max(0,length*length-d*d/4))/d;
      const midX=(x+u)/2-dy*h,midY=(y+v)/2+dx*h;
      const path=`M${x} ${y} L${midX} ${midY} L${u} ${v}`;
      const {edge,fill,band,tip}=parts[id];
      if(band)band.setAttribute('d',`M${mix(midX,u,.47)} ${mix(midY,v,.47)} L${mix(midX,u,.6)} ${mix(midY,v,.6)}`);
      edge.setAttribute('d',path);fill.setAttribute('d',path);turn(tip,`translate(${u} ${v})`);
    }
    root.classList.add('performing');
    return t=>{
      const react=t>.12&&t<.91;
      if(react!==reacting){reacting=react;head.setAttribute('href',react?face:rest)}
      const approach=ease(0,.28,t),a=approach*(1-ease(.76,1,t));
      const hold=ease(.19,.38,t)*(1-ease(.69,.84,t));
      const wave=Math.sin(t*tau*4),beat=Math.sin(t*tau*6),bounce=wave*wave;
      let x=100,y=158,lean=0,nod=0,step=0,lift=0;
      let px=271.43,py=191,tilt=0,squash=1,gaze=0;
      let rx=147,ry=136,lx=51,ly=136,reach=0,clap=0;
      let ex=181,ey=52,glow=hold,food=0,fx=0,fy=0;
      const hop=arc((t-.03)/.24)+arc((t-.75)/.23);
      switch(move){
        case 'look':
          nod=15*a+4*wave*hold;lean=5*a;tilt=-14*hold;gaze=-6*a;
          px-=27*hold;py-=6*hop;ey=65;break;
        case 'pat':
        case 'hug':
        case 'nap': {
          const nap=move==='nap',hug=move==='hug';
          px-=a*(nap?84:hug?92:91);py-=hop*(nap?4:14);
          x+=a*(nap?5:13);y+=a*(nap?24:hug?12:2);
          lean=a*(nap?20:hug?16:12);nod=a*(nap?16:9);
          squash=1-hold*(nap ? .32+.025*wave : hug ? .09 : .04*bounce);
          tilt=-hold*(nap?24:9);reach=hold;
          rx=px-(hug?10:15)+(hug||nap?0:wave*12);
          ry=hug?py-34:py-size*130*squash-(nap?0:4*bounce);
          if(hug){lx=106;ly=151;ex=165;ey=48}
          if(nap){ex=191;ey=68+wave*4;glow=a}
          break;
        }
        case 'jump': {
          const phase=clamp((t-.08)/.79)*3,flight=arc(phase%1);
          px-=35*a;py-=flight*62;squash=1+a*(flight*.2-.12);
          tilt=wave*12*a;nod=(-9+beat*5)*a;y-=bounce*5*a;
          reach=a;lx=81;ly=121+beat*4;rx=122;ry=119-beat*4;
          ex=172;ey=46;glow=flight*a;break;
        }
        case 'five':
          clap=ease(.15,.43,t)*(1-ease(.56,.79,t));
          x+=10*a;lean=8*a;nod=6*a;px-=53*a;py-=34*clap;
          tilt=-8*clap;reach=a;rx=168;ry=79;lx=48;ly=118;
          ex=168;ey=65;glow=ease(.41,.45,t)*(1-ease(.49,.66,t));break;
        case 'share': {
          px-=76*a;py-=hop*13;lean=11*a;nod=10*a;x+=10*a;reach=a;
          const pass=ease(.28,.54,t),bite=ease(.55,.69,t);
          rx=mix(122,174,pass);ry=mix(112,py-60*size,pass);
          fx=mix(94,rx,ease(0,.26,t))+16*pass;fy=mix(78,ry-4,approach)-12*arc(pass);
          food=1-bite;squash=1-.09*bite*bounce*a;glow=bite*a;ex=205;ey=56;break;
        }
        case 'dance':
          step=wave*a;lift=bounce*12*a;x+=step*12;y-=lift;
          lean=step*10;nod=-step*16;reach=a;
          lx=51;rx=149;ly=92+step*34;ry=92-step*34;
          tilt=-step*18;px-=a*24+step*18;py-=a*(1-bounce)*30;
          squash=1+.09*beat*a;ex=175+step*12;ey=45;glow=a;break;
      }
      turn(upper,`translate(${x} ${y}) rotate(${lean}) translate(-100 -158)`);
      if(back)turn(cape,upper.getAttribute('transform'));
      if(fin)turn(fin,`translate(120 118) rotate(${step*12-lean*.4}) translate(0 -118)`);
      turn(head,`rotate(${nod} 100 103)`);
      const angle=lean*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
      for(const side of [-1,1]){
        const right=side>0;
        const sx=x+side*24*c+52*s,sy=y+side*24*s-52*c;
        joint(right?'armR':'armL',sx,sy,mix(sx+side*24,right?rx:lx,reach),mix(sy+30,right?ry:ly,reach),side,22);
        const stride=Math.max(0,step*side);
        if(!fin)joint(right?'legR':'legL',x+side*12,y,x+side*(15+stride*10)+a*(move==='nap'?17:0),193-lift-stride*13,-side,18.5);
      }
      turn(shadow,`translate(${px} 0) scale(${1-(191-py)*.005} 1)`);
      turn(buddy,`translate(${px} ${py}) rotate(${tilt}) scale(${(6/7)/Math.sqrt(squash)} ${6/7*squash}) translate(-100 -190)`);
      turn(eyes,`translate(${gaze} ${gaze*.56})`);
      if(move==='share')turn(mouth,`translate(100 130) scale(1 ${1+hold*bounce*.5}) translate(-100 -130)`);
      paw.style.opacity=clap;
      if(clap)joint('paw',px-42*size,py-54*size,mix(px-44*size,rx+7,clap),mix(py-49*size,ry,clap),-1,25);
      turn(snack,`translate(${fx} ${fy}) scale(${food})`);
      turn(spark,`translate(${ex} ${ey-12*glow}) scale(${glow*(1+.1*wave)})`);
    };
  }
  let current=null,idle=0,frame=0,last='',place='',root=null;
  function reset(){
    cancelAnimationFrame(frame);
    if(root){
      root.classList.remove('performing');
      root.querySelector('.pairScene')?.remove();
    }
    current=null;
  }
  function schedule(){
    clearTimeout(idle);
    if(!root||UI.screen!=='home'||reduced.matches||document.hidden)return;
    idle=setTimeout(()=>{
      if(!root?.isConnected||UI.feed?.kid===UI.kidId||PT||DRAG||ST_IN&&!ST_IN.paused||document.querySelector('.playPair[open]')){schedule();return}
      const options=moodOf(curKid())==='sleepy'?['look','nap','hug']:['look','pat','jump','hug','five','dance','nap'];
      play(pick(options.filter(m=>m!==last)),{quiet:true});
    },15000+Math.random()*15000);
  }
  function play(move,{quiet=false,feeding=false,start=performance.now()}={}){
    if(!root?.isConnected||!moves[move]||current?.feeding&&!feeding)return;
    clearTimeout(idle);reset();clearTimeout(paperReact.t);
    last=move;
    const k=curKid(),pose=rig(root,k,move),ms=duration(move);
    current={move,start,feeding};
    if(!quiet){
      const sound=feeding&&move==='pat'?'eat':moves[move][5];
      if(CLIPS[sound])clip(sound);else sfx(sound);
    }
    function draw(now){
      const t=clamp((now-start)/ms);
      if(t>=1||!root.isConnected){reset();schedule();return}
      if(!reduced.matches)pose(t);
      frame=requestAnimationFrame(draw);
    }
    if(reduced.matches)pose(.46);
    draw(performance.now());
  }
  function mount(){
    const k=curKid(),screen=UI.screen;
    const next=together(k)&&['home','done','grow'].includes(screen)
      ?document.querySelector(screen==='home'?'#petwrap .duo':'.done-screen .pair .duo'):null;
    const key=next?k.id+'|'+screen:'',same=key===place;
    const active=same&&current;
    reset();clearTimeout(idle);root=next;place=key;
    if(!root)return;
    if(active){play(active.move,{...active,quiet:true});return}
    if(screen==='home'&&UI.feed?.kid===k.id&&!UI.feed.celebrated){
      UI.feed.celebrated=true;
      play(({ar:'five',en:'jump',math:'dance'})[UI.feed.subject]||'five',{quiet:true});
    }else if(!same&&screen==='done')play('dance',{quiet:true});
    else if(!same&&screen==='grow')play('hug',{quiet:true});
    else schedule();
  }
  function tap(child){
    const options=child?['look','hug','five']:['jump','pat','five'];
    play(pick(options.filter(m=>m!==last)));
  }
  function choose(el){
    const panel=el.closest('details');
    panel.open=false;
    panel.querySelector('summary').focus({preventScroll:true});
    play(el.dataset.k);
    root?.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(idle);reset()}else schedule()});
  reduced.addEventListener?.('change',()=>{reset();schedule()});
  return {menu,play,mount,tap,choose,duration,stop:reset};
})();
