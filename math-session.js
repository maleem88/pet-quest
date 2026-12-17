// A session owns its target and level once started. Only practice slots
// consume the ordered course. Review and application revisit known skills.
const MathSession=(()=>{
  const recommended=l=>l<=3?3:l<=5?4:l<=10?5:l<=15?6:l<=18?7:8;
  const size=k=>k.mathSize||recommended(k.levels.math);
  function role(i,n){
    const side=Math.round(n/5);
    return i<side?'review':i>=n-side?'challenge':'practice';
  }
  const steps=(n,from=0)=>Array.from({length:n-from},(_,i)=>role(from+i,n)).filter(x=>x==='practice').length;
  const cursor=s=>s.start+s.history.filter(h=>h.q.position!=null).length;
  function start(k,day,position,extra=false){
    const session={level:k.levels.math,start:position,size:extra?3:size(k),history:[],day,extra};
    return {session,q:question(k,session),attempts:[],tries:0,done:false};
  }
  // Pick a related prerequisite for each level, including skip counting
  // before multiplication and multiplication before sharing.
  const previous=[0,1,1,2,3,3,2,6,6,7,9,5,8,12,13,14,11,16,17,16,19];
  function question(k,s,variant=0){
    const i=s.history.length,part=role(i,s.size),level=s.level,pos=cursor(s);
    const review=part==='review',challenge=part==='challenge';
    const target=review?previous[level]:level;
    const learner={...k,levels:{...k.levels,math:target}};
    const seed=hash([s.day,s.extra,i,variant,k.id].join('|'));
    const prior=k.progress.math[target]?.n||0;
    let at=pos;
    if(review)at=level===19?3+seed%3:seed%Math.max(1,prior||5);
    else if(challenge)at=Math.max(0,pos-1-(s.size-i-1));
    else if(s.extra)at=Math.max(0,pos-1-seed%Math.min(3,pos||1));
    const firstCount=level===1&&!s.extra&&!s.start&&s.size===3?i+1:null;
    let q;
    for(let retry=0;retry<12;retry++){
      const fixed=!variant&&!retry&&!s.extra&&(firstCount||part==='practice');
      const v=fixed?0:1+(seed%100000)+retry;
      q=MathCurriculum.generate(learner,at,v,challenge,firstCount);
      if(!s.history.some(h=>mathIdentity(h.q)===mathIdentity(q)))break;
    }
    if(part!=='practice'||s.extra)delete q.position;
    return {...q,part,swap:variant};
  }
  function submit(k,m,value){
    const attempts=[...m.attempts,value];
    if(value!==m.q.answer)return {...m,attempts,tries:m.tries+1};
    const s=m.session,history=[...s.history,{q:m.q,attempts}];
    const session={...s,history},done=history.length===s.size;
    return {...m,session,done,q:done?m.q:question(k,session),attempts:done?attempts:[],tries:done?m.tries:0};
  }
  const mistakes=s=>s.history.reduce((n,h)=>n+h.attempts.length-1,0);
  return {recommended,size,steps,cursor,start,question,submit,mistakes};
})();
