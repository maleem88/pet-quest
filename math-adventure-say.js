// Spoken questions: Walaa's phrase clips with number clips between them, so 🔊
// reads the whole question, numbers included. math-adventure-say.mjs records
// every line here to sfx/say/<group>-<key>.mp3 and trims the silence around it.
// Each place's own pieces come from MathAdventure.phrases() in math-adventure.js.
const MathAdventureSay=(()=>{
  // Egyptian numbers 0–100, said on their own.
  const ones=['صفر','واحد','اتنين','تلاتة','أربعة','خمسة','ستة','سبعة','تمانية','تسعة','عشرة',
    'حداشر','اتناشر','تلتاشر','أربعتاشر','خمستاشر','ستاشر','سبعتاشر','تمنتاشر','تسعتاشر'];
  const tens=['','','عشرين','تلاتين','أربعين','خمسين','ستين','سبعين','تمانين','تسعين'];
  const word=n=>n<20?ones[n]:n===100?'مية':n%10?`${ones[n%10]} و${tens[Math.floor(n/10)]}`:tens[n/10];
  const num={};
  for(let n=0;n<=100;n++)num[n]=word(n);
  // 3 to 10 before a noun: "تلات ساندوتشات".
  const short={3:'تلات',4:'أربع',5:'خمس',6:'ست',7:'سبع',8:'تمن',9:'تسع',10:'عشر'};
  return {
    num,short,
    // Pieces every place shares.
    any:{
      blank:'ناقص',which:'أنهي رقم ناقص؟',left:'فاضل كام؟',short:'ناقص كام؟',all:'كلهم كام؟',
      share:'وزّع',on:'على',andAlso:'وكمان',alone:'لوحدهم. كلهم كام؟',
      inNumber:'في العدد',tensAsk:'رقم العشرات كام؟',onesAsk:'رقم الآحاد كام؟',
      gone:'وبعدين راح منهم',shared:'وزّعنا',thenAdd:'بالتساوي، وبعدين زوّدنا',
      inEachF:'في كل واحدة.',inEachM:'في كل واحد.',wahed:'واحد',wahda:'واحدة'
    }
  };
})();
