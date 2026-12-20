// The sequence selects a skill; the learner and position select its numbers.
// Each persisted question contains both languages so devices can switch freely.
const MathCurriculum=(()=>{
  const stages=[
    [1,5,'فهم الأعداد','Understanding numbers','4–5'],
    [6,10,'بداية الحساب','First arithmetic','5–6'],
    [11,15,'الأعداد حتى ٢٠','Numbers to 20','6–7'],
    [16,18,'العشرات والآحاد','Tens and ones','7–8'],
    [19,20,'الضرب والقسمة','Multiplication and division','8–10+']
  ];
  const tables=[2,5,10,3,4,6,7,8,9];
  const rows=[null,
    ['العدّ من ١ إلى ٣','Count to 3','🍎 🍎','one two one three two three two'],
    ['العدّ حتى ٥','Count to 5','⭐ ⭐ ⭐ ⭐','small four five small five four'],
    ['الصفر والعدّ حتى ١٠','Zero and counting to 10','🐟 🐟 🐟 🐟 🐟 🐟','zero six seven eight nine ten small zero'],
    ['الأكبر والأصغر','Compare quantities','3 ◯ 5','more more less less more less'],
    ['ترتيب الأعداد حتى ١٠','Number sequences to 10','1, 2, ?, 4','next middle first back'],
    ['الجمع بالصور حتى ٥','Picture addition to 5','🍎🍎 + 🍎','add add gain add gain'],
    ['الطرح بالصور حتى ٥','Picture subtraction to 5','4 − 1 = ?','sub sub lose all lose'],
    ['الجمع حتى ١٠','Add to 10','4 + 3 = ?','add gain add ten gain add'],
    ['الطرح حتى ١٠','Subtract to 10','8 − 3 = ?','sub lose sub all sub lose'],
    ['مسائل جمع وطرح حتى ١٠','Mixed stories to 10','7 − 2 = ?','gain lose add lose gain sub'],
    ['ترتيب الأعداد حتى ٢٠','Sequences to 20','14, 15, ?, 17','next middle first back'],
    ['تكوين العشرة والعدد الناقص','Make ten and find the missing part','7 + ? = 10','tenGap tenGap firstGap gap firstGap'],
    ['الجمع حتى ٢٠','Add to 20','8 + 7 = ?','teenAdd gain bridgeAdd bridgeGain'],
    ['الطرح حتى ٢٠','Subtract to 20','15 − 8 = ?','teenSub lose bridgeSub bridgeLose'],
    ['مسائل جمع وطرح حتى ٢٠','Mixed stories to 20','16 − 7 = ?','gain bridgeLose bridgeAdd lose bridgeGain bridgeSub'],
    ['العشرات والآحاد والعدّ بالقفز','Place value and skip counting','20, 30, ?, 50','tens ones compose tensStep fives twos'],
    ['الحساب دون إعادة التجميع','Two digits without regrouping','34 + 25 = ?','add sub gain lose'],
    ['الحساب مع إعادة التجميع','Two digits with regrouping','52 − 28 = ?','add sub gain lose'],
    ['مجموعات متساوية وجداول الضرب','Equal groups and times tables','3 × 4 = ?',tables.flatMap(n=>['groups'+n,'times'+n,'times'+n])],
    ['المشاركة بالتساوي ومسائل من خطوتين','Sharing, division and two-step stories','12 ÷ 3 = ?',[...tables.flatMap(n=>['share'+n,'divide'+n]),'twoStep','shareThenAdd','twoStep','shareThenAdd']]
  ];
  const labels=rows.map(row=>row?.slice(0,2));
  const sequence=rows.map(row=>row&&(typeof row[3]==='string'?row[3].split(' '):row[3]));
  const example=l=>rows[l][2];
  const legacy=l=>l<=6?1:l<=10?2:l<=15?3:l<=18?4:5;
  const ready=(level,state)=>level<20 && state?.n>=sequence[level].length &&
    state.streak>=5 && sequence[level].every(skill=>state.skills?.[skill]===true);
  function advance(progress,q,tries){
    if(q.position==null)return;
    const prior=progress[q.level]||{};
    if((prior.n||0)!==q.position)return;
    progress[q.level]={n:q.position+1,streak:tries?0:(prior.streak||0)+1,skills:{...prior.skills,[q.skill]:!tries}};
  }
  const objects=[
    ['🍎','apples','تفاحة'],['⭐','stars','نجمة'],['🐟','fish','سمكة'],
    ['🌸','flowers','زهرة'],['🍪','cookies','قطعة بسكويت'],['🎈','balloons','بالونة']
  ];
  function generate(kid,position,variant=0,challenge=false,initialCount=null){
    const level=kid.levels.math,course=sequence[level],skill=course[position%course.length];
    const random=rng(hash([kid.id,level,position,variant].join('|')));
    const int=(a,b)=>ri(random,a,b);
    const [em,plural,unit]=!variant&&initialCount?objects[[0,1,5][initialCount-1]]:!variant&&level===1&&position<7?objects[[0,1,2,5,4,3,0][position]]:pickR(random,objects);
    const child=kid.name,pet=kid.pet.name;
    const q={level,position,variant,skill};
    if(initialCount)q.skill=['','one','two','three'][initialCount];
    const visual=(groups,op='')=>({groups,op,em});
    const question=(kind,answer,ar,en,hints,extra={})=>({
      ...q,kind,answer,prompt_ar:ar,prompt:en,hints,...extra
    });
    const equation=(kind,answer,text,hints,extra={})=>question(kind,answer,text,text,hints,extra);
    if(level<=3){
      const stretch=[0,3,position===0?4:5,Math.min(10,6+position)][level];
      const count=initialCount??(challenge?stretch:null)??{zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,small:int(1,level===2?3:5)}[skill];
      return question('count',count,`كم ${unit} هنا؟`,`How many ${plural}?`,count===0?[
        ['انظر داخل الإطار. هل فيه أي شيء؟','Look inside the frame. Is anything there?'],
        ['الإطار فارغ. أي رقم يعني لا شيء؟','The frame is empty. Which number means none?'],
        ['اختر الرقم الذي يأتي قبل ١.','Choose the number just before 1.']
      ]:[
        ['ابدأ من طرف واحد وعدّ ببطء.','Start at one end and count slowly.'],
        ['أشر إلى كل صورة مرة واحدة وأنت تعدّ.','Point to each picture once as you count.'],
        ['عدّ مرة أخرى. آخر عدد تقوله هو العدد المطلوب.','Count again. The last number you say is the total.']
      ],{vis:visual([count]),keys:level===1?3:level===2?5:0,parts:{t:'count',n:count}});
    }
    if(level===4){
      const a=int(1,position<4?4:9),b=int(a+1,position<4?5:10);
      const [x,y]=random()<.5?[a,b]:[b,a],more=skill==='more';
      return question('compare',more?b:a,`أي العددين ${more?'أكبر':'أصغر'}، ${x} أم ${y}؟`,`Which is ${more?'greater':'smaller'}, ${x} or ${y}?`,[
        ['عدّ كل مجموعة على حدة.','Count each group separately.'],
        ['طابق كل صورة مع صورة من المجموعة الأخرى.','Pair one picture from each group.'],
        more?['أي مجموعة تبقى فيها صور إضافية؟','Which group has pictures left over?']:['أي مجموعة تنتهي أولًا؟','Which group runs out first?']
      ],{vis:{...visual([x,y]),labels:[x,y]},parts:{t:more?'more':'less',x,y}});
    }
    if(level===5||level===11||['tensStep','fives','twos'].includes(skill)){
      const step=({back:-1,tensStep:10,fives:5,twos:2})[skill]||1;
      const low=level===11?9:level===5?1:0,high=level===11?20:level===5?10:100;
      const stride=Math.abs(step),base=!variant&&level===11&&position===0?14:!variant&&level===5&&position===0?1:!variant&&level===16&&position===3?20:int(Math.ceil(low/stride),Math.floor(high/stride)-3)*stride;
      const seq=[0,1,2,3].map(i=>base+(step<0?3-i:i)*stride);
      const gap=challenge?1:skill==='first'?0:skill==='next'&&position!==0?3:position%2?1:2;
      const answer=seq[gap],parts={t:'seq',seq:seq.slice(),gap,step};seq[gap]='?';
      const anchor=gap?seq[gap-1]:seq[1],delta=gap?step:-step;
      return equation('sequence',answer,seq.join(', '),[
        [step<0?'الأعداد تتناقص.':'الأعداد تتزايد.',step<0?'The numbers go down.':'The numbers go up.'],
        [`عدّ ${step<0?'للخلف':'للأمام'} بخطوات مقدارها ${stride}.`,`Count ${step<0?'back':'forward'} in steps of ${stride}.`],
        [`ابدأ من ${anchor} ثم ${delta<0?'اطرح':'أضف'} ${stride}.`,`Start at ${anchor} and ${delta<0?'subtract':'add'} ${stride}.`]
      ],{parts});
    }
    if(level===16){
      const tens=int(1,9),ones=int(0,9),n=tens*10+ones;
      if(skill==='compose')return equation('add',n,`${tens*10} + ${ones} = ?`,[
        ['ابدأ بالعشرات.','Start with the tens.'],[`لديك ${tens} في خانة العشرات.`,`The tens digit is ${tens}.`],
        [`ضع ${ones} على يمين رقم العشرات.`,`Write ${ones} to the right of the tens digit.`]
      ],{parts:{t:'compose',tens,ones}});
      const left=skill==='tens';
      return question('place',left?tens:ones,`ما رقم ${left?'العشرات':'الآحاد'} في العدد ${n}؟`,`What is the ${left?'tens':'ones'} digit in ${n}?`,[
        ['في العدد خانتان.','The number has two digits.'],
        ['كل عشرة تتكون من عشر وحدات.','Each ten is a group of ten ones.'],
        left?['انظر إلى الرقم على اليسار.','Look at the digit on the left.']:['انظر إلى الرقم على اليمين.','Look at the digit on the right.']
      ],{parts:{t:left?'tens':'ones',n}});
    }
    if(level===12){
      const total=skill==='gap'?int(5,9):10,known=int(1,total-1),first=skill==='firstGap';
      return equation('missing',total-known,`${first?'?':known} + ${first?known:'?'} = ${total}`,[
        [`ابدأ من ${known} وعدّ حتى ${total}.`,`Count up from ${known} to ${total}.`],
        ['كل خانة فارغة تحتاج إلى نقطة.','Each empty space needs one dot.'],
        [`اطرح ${known} من ${total} لتجد الجزء الناقص.`,`Subtract ${known} from ${total} to find the missing part.`]
      ],{support:{frame:total,filled:known},parts:{t:'missing',known,total}});
    }
    if(level>=19){
      const mult=level===19,second=skill==='twoStep'||skill==='shareThenAdd';
      const factor=second?pickR(random,tables):Number(skill.match(/\d+/)[0]);
      const groups=int(2,position<3?5:10),total=factor*groups;
      if(skill==='shareThenAdd'){
        const extra=int(1,5);
        return question('word',groups+extra,
          `وُزّعت ${starsAr(total)} بالتساوي على ${factor} من الأطفال. ثم زاد نصيب كل طفل بمقدار ${extra}. كم نجمة مع كل طفل الآن؟`,
          `${factor} children share ${total} stars equally. Then each child gets ${extra} more. How many stars does each child have now?`,[
          ['اعرف نصيب كل طفل أولًا.','Find each child’s share first.'],
          [`اقسم ${total} على ${factor}، ثم أضف النجوم الجديدة.`,`Divide ${total} by ${factor}, then add the new stars.`],
          [`نصيب كل طفل في البداية ${starsAr(groups)}. أضف ${extra}.`,`Each child started with ${groups} stars. Add ${extra}.`]
        ],{support:{array:[groups,factor]},parts:{t:'shareAdd',total,factor,extra}});
      }
      if(second){
        const eaten=int(1,Math.min(total-1,9));
        return question('word',total-eaten,
          `عدد العلب مع ${child} هو ${groups}. في كل علبة ${cookiesAr(factor)}. أكل ${pet} منها ${eaten}. كم قطعة بقيت؟`,
          `${child} has ${groups} boxes with ${factor} cookies in each. ${pet} eats ${eaten}. How many cookies are left?`,[
          ['احسب عدد القطع في كل العلب أولًا.','Find the number of cookies in all the boxes first.'],
          [`اضرب ${groups} في ${factor} ثم اطرح ما أكله ${pet}.`,`Multiply ${groups} by ${factor}, then subtract what ${pet} ate.`],
          [`كان هناك ${total} في البداية. اطرح ${eaten}.`,`There were ${total} at first. Subtract ${eaten}.`]
        ],{parts:{t:'twoStep',groups,factor,eaten}});
      }
      const picture={array:[groups,factor]},initial=skill.startsWith('groups')||skill.startsWith('share');
      const hints=mult?[
        [`عندك ${groups} مجموعات متساوية.`,`There are ${groups} equal groups.`],
        [`عدّ بمقدار ${factor} في كل مرة.`,`Count by ${factor}s, one row at a time.`],
        [`أول ${groups-1} من الصفوف فيها ${total-factor}. أضف صفًّا آخر.`,`All but the last row have ${total-factor} dots. Add one more row.`]
      ]:[
        [`وزّع ${total} بالتساوي على ${factor} مجموعات.`,`Share ${total} equally among ${factor} groups.`],
        ['كل عمود مجموعة. عدّ النقاط في عمود واحد.','Each column is one group. Count the dots in one column.'],
        [`أي عدد إذا ضربته في ${factor} كان الناتج ${total}؟`,`What number times ${factor} makes ${total}?`]
      ];
      const parts=mult?{t:'mul',groups,factor}:{t:'div',total,factor};
      const model=challenge?{support:picture,parts}:{vis:picture,parts};
      if(initial||challenge)return mult?question('word',total,`في كل صف ${starsAr(factor)}. عدد الصفوف ${groups}. كم نجمة في المجموع؟`,`There are ${groups} rows of ${factor} stars. How many stars in all?`,hints,model)
        :question('word',groups,`نوزّع ${total} من النجوم بالتساوي على ${factor} من الأصدقاء. كم نجمة لكل صديق؟`,`Share ${total} stars equally among ${factor} friends. How many does each get?`,hints,model);
      return equation(mult?'mul':'div',mult?total:groups,mult?`${groups} × ${factor} = ?`:`${total} ÷ ${factor} = ?`,hints,{support:picture,parts});
    }
    return arithmetic(q,kid,int,em,variant,challenge);
  }
  const starsAr=n=>arCount(n,['نجمة واحدة','نجمتان','نجوم','نجمة']);
  const cookiesAr=n=>arCount(n,['قطعة واحدة','قطعتان','قطع بسكويت','قطعة بسكويت']);
  function arithmetic(q,kid,int,em,variant,challenge){
    const {level,skill,position}=q;
    const sub=/sub|lose|all/i.test(skill),story=challenge||/gain|lose/i.test(skill);
    let a,b;
    if(level<=10){
      const max=level<=7?5:10;
      const total=int(level<=7?2:6,max);
      if(sub){a=total;b=skill==='all'?a:int(1,a-1)}
      else{a=int(1,total-1);b=(skill==='ten'?10:total)-a}
    }else if(level<=15){
      if(skill.startsWith('bridge')){
        if(sub){a=int(11,18);b=int(a-9,9)}
        else{a=int(5,9);b=int(11-a,9)}
      }else{
        a=int(11,19);b=int(1,sub?a-10:20-a);
      }
    }else{
      const regroup=level===18;
      if(sub){
        const at=int(3,9),au=int(regroup?0:1,regroup?8:9);
        a=at*10+au;b=int(1,at-1)*10+(regroup?int(au+1,9):int(0,au));
      }else{
        const at=int(1,regroup?7:8),au=int(regroup?1:0,regroup?9:8);
        a=at*10+au;b=int(1,(regroup?8:9)-at)*10+(regroup?int(10-au,9):int(1,9-au));
      }
    }
    if(level===6&&position===0&&!variant){a=2;b=1;em='🍎'}
    if(level===7&&position===0&&!variant){a=4;b=1}
    const answer=sub?a-b:a+b,op=sub?'−':'+';
    const vis=sub?{take:[a,b],em}:{groups:[a,b],op,em};
    const hints=arithmeticHints(a,b,sub,story);
    const text=`${a} ${op} ${b} = ?`;
    Object.assign(q,{answer,hints,kind:sub?'sub':'add',prompt:text,prompt_ar:text,parts:{t:sub?'sub':'add',a,b}});
    if(story){
      const petDay=position%3===1;
      const who=petDay?kid.pet.name:kid.name;
      const noun=petDay?'cookie':'star',unit=petDay?'قطعة بسكويت':'نجمة';
      vis.em=petDay?'🍪':'⭐';
      const amount=n=>`${n} ${noun}${n===1?'':'s'}`;
      const ar=n=>petDay?cookiesAr(n):starsAr(n);
      q.kind='word';
      q.prompt=sub?`${who} has ${amount(a)}. ${amount(b)} ${b===1?'is':'are'} gone. How many are left?`:
        `${who} has ${amount(a)} and gets ${b} more. How many ${noun}s does ${who} have now?`;
      q.prompt_ar=sub?`مع ${who} ${ar(a)}. ${b===1?'ضاعت واحدة':b===2?'ضاعت اثنتان':'ضاع منها '+b}. كم ${unit} بقيت؟`:
        `مع ${who} ${ar(a)}. ${b===1?'أُضيفت واحدة':b===2?'أُضيفت اثنتان':'أُضيف إليها '+b}. كم ${unit} مع ${who} الآن؟`;
    }
    if(level<=7||(!challenge&&level<=10&&position<3))q.vis=vis;
    else if(!sub&&a<10&&answer>10)q.support={groups:[10,answer-10],op:'+',em:vis.em};
    else if(level<=15)q.support=vis;
    return q;
  }
  function arithmeticHints(a,b,sub,story){
    const action=sub?['اطرح','subtract']:['أضف','add'];
    const first=story?(sub?['العدد يقلّ. فكّر في الطرح.','Some went away. Think about subtraction.']:['العدد يزيد. فكّر في الجمع.','More arrived. Think about addition.']):
      [`ابدأ من ${a} وعدّ ${sub?'للخلف':'للأمام'} بمقدار ${b}.`,`Start at ${a} and count ${sub?'back':'up'} by ${b}.`];
    if(a>=10&&b>=10){
      const tens=b-b%10,mid=sub?a-tens:a+tens;
      return [story?first:['قسّم العدد الثاني إلى عشرات وآحاد.','Split the second number into tens and ones.'],
        [`${action[0]} ${tens} أولًا، ثم انتقل إلى الآحاد.`,`First ${action[1]} ${tens}, then work with the ones.`],
        b%10?[`وصلت إلى ${mid}. الآن ${action[0]} ${b%10}.`,`You reached ${mid}. Now ${action[1]} ${b%10}.`]:
          [`الآحاد لا تتغيّر. رقما العشرات هما ${Math.floor(a/10)} و${b/10}.`,`Keep the ones. Work with the tens digits, ${Math.floor(a/10)} and ${b/10}.`]];
    }
    const toTen=Math.abs(10-a);
    if(b>toTen&&(sub?a>10:a<10)){
      return [first,[`${action[0]} ${toTen} أولًا للوصول إلى عشرة.`,`First ${action[1]} ${toTen} to reach ten.`],
        [`الآن ابدأ من ١٠ ثم ${action[0]} ${b-toTen}.`,`Now start at 10 and ${action[1]} ${b-toTen}.`]];
    }
    const mid=sub?a-b+1:a+b-1;
    return [first,sub?['تجاهل الصور المشطوبة وعدّ الباقي.','Ignore the crossed-out pictures and count what remains.']:
      ['عدّ المجموعتين معًا دون أن تبدأ من جديد.','Count both groups in one go.'],
      [`بقيت خطوة واحدة من ${mid}. ما العدد ${sub?'السابق':'التالي'}؟`,`One step left from ${mid}. Which number comes ${sub?'before':'after'} it?`]];
  }
  function hint(m){
    if(!m.tries)return '';
    const steps=m.q.hints;
    if(steps)return L(...steps[Math.min(steps.length,m.tries)-1]);
    return L('جرّب رسم المسألة ثم عدّ من جديد.','Try drawing the problem, then count again.');
  }
  function speech(m){
    const q=m.q,text=isAr()&&q.prompt_ar?q.prompt_ar:q.prompt;
    if(q.kind==='sequence')return L('أكمل النمط. ','Complete the pattern. ')+text.replace('?',L('فراغ','blank'))+' '+hint(m);
    if(!/^[\d\s+\-−×÷*\/x=?.]+$/.test(text))return text+' '+hint(m);
    const spoken=text.replace('?',L('كم','what')).replace(/-/g,'−').replace(/[x*]/g,'×').replace(/\//g,'÷')
      .replace(/\s*([+−×÷=])\s*/g,(_,op)=>' '+L(...({
        '+':['زائد','plus'],'−':['ناقص','minus'],'×':['ضرب','times'],'÷':['مقسوم على','divided by'],'=':['يساوي','equals']
      })[op])+' ');
    return spoken+' '+hint(m);
  }
  return {stages,labels,example,legacy,ready,advance,generate,hint,speech};
})();
