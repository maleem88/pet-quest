// Coordinates match the paper body, with the origin moved to its center line.
// Keep the back, clothing and limbs separate so Together can pose them.
const Costumes=(()=>{
  const white='#fff',gold='#ffcf45',skin='#cb916b';
  function suit(ar,en,price,light,base,dark,trim,leg,shoe,hand=skin){
    return {name:[ar,en],price,light,base,dark,trim,leg,shoe,hand,sleeve:base};
  }
  const catalog={
    royal:suit('الأميرة الملكية','Royal Princess',20,'#ffb8df','#ed478f','#ac205e',gold,'#ffe6ee','#ee477e'),
    ice:suit('ملكة الثلج','Ice Queen',25,'#ceffff','#38c7e5','#2862ae',white,'#ccfaff','#347cc8'),
    fairy:suit('جنية الفراشات','Butterfly Fairy',20,'#efadff','#a957df','#6131a8','#ffda57','#fcd6f1','#9524bc'),
    unicorn:suit('أميرة يونيكورن','Unicorn Princess',25,'#ffeafa','#ff95cb','#9646c3',gold,'#ffebff','#9963de'),
    night:suit('بطل الليل','Night Hero',20,'#555882','#262948','#101028','#83faff','#343452','#161630','#161630'),
    robot:suit('الروبوت الحديدي','Iron Robot',25,'#ff8057','#da343e','#811832',gold,'#9f2037','#df3537','#bc2631'),
    ninja:suit('النينجا','Ninja',18,'#52556d','#282839','#121225','#ff394a','#312e45','#171827','#292839'),
    mermaid:suit('حورية البحر','Mermaid',20,'#da9cff','#a953d4','#612694','#ffde69','#14b7ad','#64fbea'),
    dino:suit('الديناصور','Dinosaur',12,'#b8f760','#55b944','#217852','#ffad34','#62bd45','#399848','#8cda51'),
    bunny:suit('الأرنب','Bunny',10,'#fffafd','#efdeed','#ad89b1','#ff86aa','#f3deef','#fce9fa','#fff3ff'),
    astronaut:suit('رائد الفضاء','Astronaut',20,'#fff','#dce9fb','#42618e','#ff812f','#c3d8ed','#385480','#f5fbff'),
    nova:suit('البطلة الخارقة','Super Girl Hero',20,'#9868eb','#5534b5','#301f79',gold,'#432494','#df2353','#f4395d')
  };
  const get=id=>Object.hasOwn(catalog,id)?catalog[id]:null;
  const path=(d,fill,stroke='none',w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const line=(d,color,w)=>path(d,'none',color,w);
  const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const group=(transform,art)=>`<g transform="${transform}">${art}</g>`;
  const pair=art=>art+group('scale(-1 1)',art);
  const cut=(d,c)=>path(d,c,white,7);
  const star=(x,y,r,c=white)=>group(`translate(${x} ${y}) scale(${r/10})`,path('M0 -11 L3 -3 10 0 3 3 0 11 -3 3 -10 0 -3 -3Z',c));
  const jewel=(y,c)=>group(`translate(0 ${y})`,path('M0 -11 L10 0 0 12 -10 0Z',c,white,2)+path('M0 -9 V6 L-7 0Z',white));
  const snow=(x,y,r)=>group(`translate(${x} ${y}) scale(${r/18})`,[0,60,120,180,240,300].map(a=>group(`rotate(${a})`,line('M0 0 V-18 M-5 -13 L0 -9 5 -13',white,2.7))).join(''));
  const rainbow=['#ff6388','#ffc34e','#72e1ba','#65bcff','#af74f5'];
  function back(id,{dark,base,light,trim}){
    switch(id){
      case 'ice':return pair(cut('M10 46 Q71 18 85 99 L112 190 48 171Z','#87e2fa')+
        line('M48 50 Q76 80 100 181 L66 163',white,3)+snow(85,147,10)+star(69,91,6));
      case 'fairy':return pair(cut('M18 98 C59 7 162 -16 134 47 Q124 88 86 99 C139 120 102 194 59 155 L18 118Z',dark)+
        path('M38 94 Q89 15 127 26 Q126 74 77 90Z','#fd8fd7')+
        path('M47 108 Q121 93 88 149 Q64 157 47 108','#71eadf')+
        line('M43 96 Q96 78 127 26 M81 77 L86 48 M50 106 Q80 117 87 145',dark,4)+
        oval(110,44,9,12,'#ffe98b')+star(80,126,11)+star(99,64,6));
      case 'unicorn':return pair(cut('M27 72 Q69 71 118 14 Q140 36 107 57 Q130 53 104 82 Q118 92 83 105 L37 110Z','#eeeaff')+
        line('M54 87 Q93 75 109 55 M62 97 Q87 94 103 81','#ba9cff',5)+star(94,60,10,gold));
      case 'night':return cut('M-53 44 Q-88 133 -137 188 Q-84 153 -68 202 Q-33 155 0 210 Q33 155 68 202 Q84 153 137 188 Q88 133 53 44Z','#111029')+
        pair(path('M43 56 L69 181 Q80 156 115 176Z','#373761')+line('M48 64 Q82 145 119 176','#6771ae',3));
      case 'nova':return cut('M-50 49 Q-55 141 -103 191 Q-36 169 11 193 Q62 216 113 164 Q79 154 50 49Z','#b11346')+
        path('M34 52 Q52 150 13 181 Q56 198 102 165 Q66 151 49 52Z','#ff3455')+line('M48 187 Q77 184 98 166',gold,4);
      case 'ninja':return path('M-36 72 L-95 15 -85 6 -25 64Z',dark,white,5)+
        line('M-87 17 L-61 43',trim,9)+line('M-81 10 L-94 23 M-49 32 L-70 53',gold,5)+
        cut('M26 52 Q72 10 100 29 L132 10 118 42 134 52 Q90 39 59 61Z',trim)+line('M70 43 Q93 32 116 39','#a81340',4);
      case 'dino':return cut('M-15 126 Q-100 177 -139 112 Q-125 219 -14 181Z',base)+
        path('M-128 128 L-121 107 -104 139 -94 114 -78 141 -62 116 -52 155Z',trim,'#cc6729')+
        path('M-130 137 Q-98 185 -40 164 L-32 181 Q-106 201 -130 137','#eafc93')+oval(-89,155,8,6,dark);
      case 'bunny':return pair(group('rotate(33 52 54)',cut('M37 62 C-1 -101 100 -96 67 60Z',light)+oval(52,-6,14,46,trim)))+
        cut('M-41 144 a26 26 0 1 0 0 38Z',light);
      case 'astronaut':return pair(cut('M28 37 H64 Q76 37 76 51 V146 H32Z',dark)+
        path('M60 50 H71 V127 H60Z',base)+line('M63 63 H71 M63 115 H71',trim,8));
      default:return '';
    }
  }
  function skirt(id,{base,dark,light,trim},paint){
    const waist=path('M-37 103 Q0 114 37 103 L40 118 Q0 130 -40 118Z',trim,dark)+jewel(115,base);
    switch(id){
      case 'royal':return cut('M-34 104 Q-84 136 -98 198 Q-76 218 -52 208 Q0 226 52 208 Q76 218 98 198 Q84 136 34 104Z',paint)+
        pair(path('M18 116 Q50 175 43 206 Q68 214 91 195 Q77 146 33 114Z',dark)+
          path('M12 115 Q29 168 88 180 Q72 136 34 113Z',light,trim,4)+
          line('M8 130 L19 198 M47 190 Q66 203 87 190',trim,4)+star(48,152,9)+star(30,182,6))+
        path('M-33 52 Q0 95 33 52 Q21 97 0 106 Q-21 97 -33 52',light)+
        line('M-36 54 Q0 98 36 54',gold,5)+jewel(79,'#cc1879')+waist;
      case 'ice':return cut('M-28 104 Q-51 148 -67 211 L-34 200 0 218 34 200 67 211 Q51 148 28 104Z',paint)+
        pair(path('M23 117 L57 200 29 184 0 209Z','#88ecfa')+line('M13 134 L30 184 37 164',white,3)+star(39,173,6))+
        path('M-42 50 L0 70 42 50 0 106Z',dark)+snow(0,78,20)+snow(0,164,17)+waist;
      case 'fairy':return pair(cut('M-7 112 Q54 94 81 158 Q40 173 4 150Z','#6cdccd')+
        path('M0 109 Q55 108 60 178 Q19 173 0 135Z',base,dark,3)+star(45,153,8))+
        path('M0 106 Q43 148 0 184 Q-43 148 0 106Z',light,dark,3)+line('M0 125 V166',base,3)+
        pair(path('M0 84 Q-37 49 -31 82 Q-29 94 0 87 Q-26 92 -16 102 Q-8 105 0 84',trim))+jewel(85,'#ff5ea9')+waist;
      case 'unicorn':return cut('M-33 106 Q-81 142 -81 184 Q-69 196 -54 189 Q-36 206 -19 195 Q0 211 19 195 Q36 206 54 189 Q69 196 81 184 Q81 142 33 106Z',light)+
        rainbow.map((c,i)=>line(`M${-47-i*6} ${127+i*12} q${47+i*6} 26 ${94+i*12} 0`,c,13)).join('')+
        pair(star(47,165,10)+star(24,146,6))+star(0,174,12)+
        rainbow.map((c,i)=>line(`M${-31+i*5} 96 a${31-i*5} ${31-i*5} 0 0 1 ${62-i*10} 0`,c,6)).join('')+
        path('M-8 100 L0 61 8 100Z',gold,'#aa6133',2)+line('M-4 88 L5 83 M-2 78 L3 75',white,3)+
        pair(oval(26,95,13,7,white)+oval(32,90,6,6,white))+waist;
      default:return '';
    }
  }
  function detail(id,{base,dark,light,trim},paint){
    const belt=path('M-41 116 Q0 123 41 116 L44 134 Q0 141 -44 134Z',trim,dark,3);
    switch(id){
      case 'night':return pair(path('M0 79 L40 56 32 88 0 110Z',light)+
        path('M0 80 Q18 65 41 69 L31 76 36 81 19 83 0 98Z',trim)+line('M9 111 L28 103',light,4))+
        oval(0,76,10,11,trim)+oval(4,72,9,9,base)+belt+pair(path('M16 117 H33 V134 H16Z',dark))+jewel(127,base);
      case 'robot':return pair(path('M2 66 L41 47 55 72 31 101 5 97Z',trim,dark,3)+
        path('M8 98 L34 92 30 113 9 119Z',dark)+line('M14 104 L28 100 M15 111 L26 108',light,3)+
        line('M31 60 L39 57 45 68',white,3))+
        oval(0,84,24,24,dark)+oval(0,84,19,19,'#276182')+oval(0,84,15,15,'#65ffff')+oval(0,84,9,9,white)+belt+jewel(128,base);
      case 'ninja':return path('M-49 48 L30 113 37 90 -19 44Z',dark)+
        path('M44 47 L-27 120 -39 103 16 45Z',light,dark,3)+line('M27 56 L-30 112',trim,3)+
        star(21,90,14,'#dbe4fa')+oval(21,90,4,4,dark)+belt+
        path('M19 120 Q65 133 84 168 L62 161 60 174 14 132Z',trim,'#a3153a',3)+oval(20,126,12,12,'#bc1535');
      case 'mermaid':return pair(path('M0 91 Q-50 124 -44 77 Q-40 66 -30 69 Q-19 50 -8 72Z',light,dark,3)+
        line('M-3 91 L-33 76 M-4 90 L-17 71',white,3)+oval(27,112,5,5,white)+oval(15,118,5,5,white))+
        jewel(91,trim)+jewel(119,'#12e8ce');
      case 'dino':return oval(0,105,36,57,'#fff3a1')+
        [82,102,122,142].map(y=>line(`M-24 ${y} q24 10 48 0`,'#e7b853',3)).join('')+
        pair(oval(43,69,7,9,dark)+oval(37,84,4,5,dark)+path('M2 53 L14 77 26 51Z',white));
      case 'bunny':return oval(0,112,35,48,white)+pair(path('M0 70 Q-48 39 -32 89Z',trim,'#c95183',3))+
        oval(0,72,10,10,'#f0447d')+group('rotate(25 0 115)',path('M-15 100 Q0 90 15 100 L0 144Z','#ff8d34')+
        line('M-8 107 H2 M0 117 H7','#da5319',3)+line('M0 97 L-7 86 M0 97 L6 84','#60b847',7));
      case 'astronaut':return path('M-38 68 H38 V114 H-38Z',dark,white,4)+
        path('M-30 75 H30 V91 H-30Z','#192d63')+line('M-26 83 H-12 L-7 77 0 88 6 82 H25','#6ffffb',3)+
        [trim,'#60e9ae','#ff5860'].map((c,i)=>oval(i*15-22,103,5,5,c)).join('')+
        line('M19 100 H29 M19 106 H29',white,3)+belt+path('M-15 119 H15 V136 H-15Z',dark)+star(0,127,7);
      case 'nova':return pair(path('M0 81 L45 49 37 79 0 109Z','#eb2558')+
        line('M41 70 L0 100',gold,5))+star(0,82,27,gold)+star(0,82,13)+
        cut('M-37 113 Q-61 132 -68 165 Q0 191 68 165 Q61 132 37 113Z','#e92759')+
        pair(path('M24 127 L50 166 26 170Z','#aa1246'))+line('M-63 160 Q0 184 63 160',gold,5)+belt+jewel(126,'#e32251');
      default:return skirt(id,{base,dark,light,trim},paint);
    }
  }
  function tail(){
    return cut('M-43 113 Q0 129 43 113 Q56 151 3 187 Q28 172 65 202 Q34 220 0 199 Q-12 227 -62 221 Q-53 186 -17 187 Q-59 158 -43 113Z','#16b7b2')+
      path('M-40 121 Q-36 159 -8 183 Q-47 170 -40 121','#85ffdf')+
      path('M39 122 Q44 154 -5 185 Q26 144 19 124','#107b9b')+
      [5,4,3,2].map((n,i)=>group(`translate(${-7*n-i*2} ${128+i*12})`,line('M0 0'+' q7 13 14 0'.repeat(n),'#91ffeb',3))).join('')+
      line('M-7 193 Q-34 193 -53 216 M-7 193 Q-23 212 -45 216 M0 192 Q28 183 55 202 M0 192 Q26 205 47 203','#88ffed',4)+star(23,147,7);
  }
  function legs(id,{leg,shoe,dark,trim}){
    return pair(cut('M4 140 H42 L40 209 H13Z',leg)+path('M6 150 L16 205 H23 L18 155Z',dark)+
      cut('M12 187 H43 V202 Q64 207 57 222 H11Z',shoe)+line('M14 191 H41',trim,6)+
      line('M15 218 H54',dark,4)+line('M33 204 L46 207',white,3)+
      (id==='robot'?path('M8 167 L42 159 V179 L14 183Z',trim,dark):'')+
      (id==='dino'?path('M38 217 L42 207 46 217 51 209 55 217Z',white):''));
  }
  function arms(id,{hand,base,dark,light,trim}){
    const raised=['fairy','unicorn','nova','mermaid'].includes(id);
    const d=raised?'M44 59 Q71 103 100 78':'M44 59 Q71 80 77 122';
    const wrist=raised?'translate(100 78) rotate(-120)':'translate(77 122) rotate(-13)';
    return pair(line(d,white,35)+line(d,dark,28)+line(d,base,22)+
      group(wrist,line('M0 -17 V-12',trim,24)+line('M-11 -13 H11',dark,3)+
        oval(0,5,15,16,white)+oval(0,5,12,13,hand)+oval(-8,2,6,6,hand)+
        (id==='robot'?oval(0,5,7,7,'#89ffff'):line('M-4 11 H4',dark,2)))+
      (id==='robot'||id==='astronaut'?path('M32 49 Q67 31 78 69 L49 82Z',base,dark,3)+line('M43 52 L61 51',trim,6):
      oval(48,62,17,18,base)+line('M41 54 Q51 46 58 58',light,5)));
  }
  let serial=0;
  function draw(id){
    const colors=get(id);
    const {light,base,dark}=colors;
    const key='fabric'+(++serial),paint=`url(#${key})`;
    const body=id==='mermaid'?'M-48 43 Q0 34 48 43 L51 68 34 107 34 127 H-34 L-34 107 -51 68Z':
      ['bunny','dino'].includes(id)?'M-45 44 Q0 32 45 44 C65 84 74 144 43 164 Q0 181 -43 164 C-74 144 -65 84 -45 44Z':
      'M-48 43 Q0 34 48 43 L55 69 36 111 45 153 Q0 169 -45 153 L-36 111 -55 69Z';
    const layer=(name,art)=>art?`<g class="${name}" transform="translate(120 0)">${art}</g>`:'';
    return `<defs><linearGradient id="${key}"><stop stop-color="${dark}"/><stop offset=".28" stop-color="${light}"/><stop offset=".6" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`+
      (id==='mermaid'?'':layer('costumeLegs',legs(id,colors)))+
      layer('outfit',cut(body,paint)+line('M-32 48 Q0 67 32 48',dark,6)+detail(id,colors,paint))+
      (id==='mermaid'?layer('costumeTail',tail()):'')+layer('costumeArms',arms(id,colors));
  }
  function behind(id){
    const art=get(id)&&back(id,get(id));
    return art?`<g transform="translate(35.5 76) scale(.5375)"><g class="costumeBack" transform="translate(120 0)">${art}</g></g>`:'';
  }
  return {catalog,get,draw,behind};
})();
