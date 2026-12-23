// Chat reading: a friend writes, the kid reads the message aloud, and only then
// sees three replies, picks one and reads it too. One story part is a day's reading.
// kids.read_modes  {"ar":"chat"}            which languages the parent switched on
// kids.chat_state  {"ar":{id,part,mem,done:[ids],day}}  day = when the last story ended
// recordings.chat  {story,part,parts,lines:[[mine,text]],misses}  the transcript
const Chat = (() => {
  const MIN_LEVEL = 7, READ_LIMIT = 45000, CLIP_BYTES = 700000;
  const sessions = new Map();   // unfinished parts stay here while the app is open
  let V = null;                 // the chat on screen
  let uploading = 0;

  /* ---------- which story is next ---------- */
  const byId = id => ChatStories.find(s => s.id === id);
  const modeOn = (kid, t) => kid.readModes?.[t] === 'chat';
  const stateOf = (kid, t) => kid.chatState?.[t] || {};
  const nextStory = (kid, t) => {
    const l = kid.levels[t], done = stateOf(kid, t).done || [];
    return ChatStories.find(s => s.lang === t && l >= s.levels[0] && l <= s.levels[1] && !done.includes(s.id));
  };
  // The part the kid would read on that day, or null when it is a sentence day.
  function current(kid, t, day = todayKey()) {
    if (!reading[t] || !modeOn(kid, t) || kid.levels[t] < MIN_LEVEL) return null;
    const d = kid.days?.[day]?.[t];
    if (d?.again && !d.done) return null;   // a reading the parent asked to repeat comes first
    const st = stateOf(kid, t), open = byId(st.id);
    if (open && open.lang === t && open.parts[st.part]) return {story: open, part: st.part, mem: st.mem || {}};
    if (st.day && st.day >= day) return null;   // one story a day at most
    const story = nextStory(kid, t);
    return story ? {story, part: 0, mem: {}} : null;
  }
  const recOn = (kid, t, day) => S.recordings.find(r => r.kidId === kid.id && r.type === t && r.date === day && r.chat);
  const partName = (story, i) => L(`الجزء ${i + 1} من ${story.parts.length}`, `Part ${i + 1} of ${story.parts.length}`);

  /* ---------- text ---------- */
  function fill(text, v) {
    const kid = S.kids.find(k => k.id === v.kidId);
    return text.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, boy, girl) => kid?.gender === 'girl' ? girl : boy)
      .replace(/\{(\w+)(!?)\}/g, (_, key, icon) => v.mem[key]?.[icon ? 1 : 0] || '');
  }
  // Same order every time a round is shown, but not always the fitting reply first.
  function ordered(v) {
    const r = rng(hash(v.story.id + v.part + ':' + v.n)), list = round(v).replies.map((reply, i) => ({reply, i}));
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }
  const part = v => v.story.parts[v.part];
  const round = v => part(v).rounds[v.n];
  const add = (v, text, photo, mine) => v.log.push({text: fill(text, v), photo: photo && fill(photo, v), mine: !!mine});

  /* ---------- recorder: one recording per part, paused between readings ---------- */
  function newRecorder(v) {
    const chunks = [], clip = {ms: 0, sent: false};
    let mr;
    try { mr = new MediaRecorder(v.stream, {audioBitsPerSecond: 32000}); } catch (e) { mr = new MediaRecorder(v.stream); }
    clip.done = new Promise(res => {
      mr.onstop = () => { clip.blob = new Blob(chunks, {type: mr.mimeType || 'audio/webm'}); res(); };
    });
    mr.ondataavailable = e => { if (e.data.size) { chunks.push(e.data); clip.bytes = (clip.bytes || 0) + e.data.size; } };
    v.clips.push(clip);
    v.mr = mr; v.clip = clip;
    mr.start(1000);
  }
  function closeClip(v) {
    if (v.mr && v.mr.state !== 'inactive') try { v.mr.stop(); } catch (e) {}
    v.mr = v.clip = null;
  }
  function closeMic(v) {
    stopMeter(v);
    closeClip(v);
    v.stream?.getTracks().forEach(t => { t.onended = null; t.stop(); });
    v.stream = null;
  }
  function stopMeter(v) { clearInterval(v.meter); v.meter = null; try { v.source?.disconnect(); } catch (e) {} v.source = null; }
  async function record(v, state) {
    if (v.opening || v.t0) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { v.msg = L('هذا المتصفح لا يسجّل الصوت. جرّب Safari أو Chrome.', "This browser can't record sound. Try Safari or Chrome."); draw(v); return; }
    v.msg = '';
    try { speechSynthesis.cancel(); } catch (e) {}
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {}
    if (!v.stream) {
      v.opening = true;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}});
        v.opening = false;
        if (V !== v || UI.screen !== 'chat') { stream.getTracks().forEach(t => t.stop()); return; }
        v.stream = stream;
        // A phone call or another app can take the microphone away.
        stream.getTracks().forEach(t => { t.onended = () => { if (v.stream === stream) pauseChat(v); }; });
      } catch (e) {
        v.opening = false;
        v.state = state === 'recMsg' ? 'read' : 'reply';
        v.msg = L('الميكروفون مغلق. اطلب من أحد الكبار السماح بالميكروفون لهذه الصفحة، ثم حاول مرة أخرى.', 'The microphone is off. Ask a grown-up to allow the microphone for this page, then try again.');
        draw(v); return;
      }
    }
    try {
      if (v.mr?.state === 'paused') v.mr.resume(); else newRecorder(v);
    } catch (e) { console.warn(e); closeMic(v); v.msg = L('لم يبدأ التسجيل. حاول مرة أخرى.', "Recording didn't start. Try again."); v.state = state === 'recMsg' ? 'read' : 'reply'; draw(v); return; }
    v.state = state; v.t0 = Date.now(); v.voiced = 0; v.heardAny = false;
    meter(v);
    draw(v);
  }
  function meter(v) {
    let an = null, buf;
    try { v.source = actx.createMediaStreamSource(v.stream); an = actx.createAnalyser(); an.fftSize = 1024; v.source.connect(an); buf = new Uint8Array(an.fftSize); } catch (e) {}
    v.meter = setInterval(() => {
      if (an && actx.state === 'running') {
        an.getByteTimeDomainData(buf);
        let m = 0; for (const x of buf) m = Math.max(m, Math.abs(x - 128));
        v.heardAny = true;                // the meter works, so its verdict counts
        if (m > 5) v.voiced += 100;
        document.querySelector('.chat-mic')?.style.setProperty('--lvl', Math.min(1, m / 50).toFixed(2));
      }
      if (Date.now() - v.t0 > READ_LIMIT) stop(v);
    }, 100);
  }
  // Ends one reading. Returns whether it sounded like somebody read the words.
  function endReading(v, text) {
    const ms = Date.now() - v.t0;
    v.t0 = 0; stopMeter(v);
    if (v.clip) v.clip.ms += ms;
    try { if (v.mr?.state === 'recording') { if (v.mr.pause) v.mr.pause(); else closeClip(v); } } catch (e) { closeClip(v); }
    if (v.clip?.bytes > CLIP_BYTES) closeClip(v);   // stay well under the size the database accepts
    const words = text.split(/\s+/).length, ok = ms >= Math.min(3500, 400 + 150 * words) && (!v.heardAny || v.voiced >= 300);
    if (ok || v.unheard >= 2) { v.unheard = 0; return true; }   // never lock a quiet reader out
    v.unheard = (v.unheard || 0) + 1;
    v.msg = L('لم أسمعك جيدًا. اقرأ مرة أخرى بصوت أعلى.', "I couldn't hear you well. Read it again, a bit louder.");
    return false;
  }
  // What the friend has said since the kid's last reply.
  const since = v => { let i = v.log.length; while (i && !v.log[i - 1].mine && !v.log[i - 1].chip && !v.log[i - 1].old) i--; return i; };
  function stop(v) {
    if (!v.t0) return;
    if (v.state === 'recMsg') {
      const text = v.log.slice(since(v)).map(m => m.text).join(' ');
      v.state = endReading(v, text) ? 'pick' : 'read';
      draw(v); return;
    }
    if (!endReading(v, fill(round(v).replies[v.pick].text, v))) { v.state = 'reply'; draw(v); return; }
    send(v);
  }
  // Leaving the screen, a locked phone or a lost microphone: keep what was read so far.
  function pauseChat(v) {
    if (v.t0) { if (v.clip) v.clip.ms += Date.now() - v.t0; v.t0 = 0; }
    if (v.state === 'recMsg') v.state = 'read';
    if (v.state === 'recReply') v.state = 'reply';
    closeMic(v);
    draw(v);
  }

  /* ---------- the conversation ---------- */
  function send(v) {
    const reply = round(v).replies[v.pick], k = v.pick;
    add(v, reply.text, null, true);
    if (reply.memory) v.mem[reply.memory.key] = [reply.memory.value, reply.memory.icon];
    v.pick = null; v.state = 'wait'; sfx('pop'); draw(v);
    setTimeout(() => {
      add(v, reply.answer);
      if (!reply.fits) { v.used.push(k); v.misses++; v.state = 'read'; draw(v); return; }
      v.used = []; v.n++; draw(v);
      setTimeout(() => {
        const end = part(v).end;
        if (v.n < part(v).rounds.length) { add(v, round(v).text, round(v).photo); v.state = 'read'; draw(v); return; }
        add(v, end.text, end.photo);
        upload(v);
      }, 1200);
    }, 1100);
  }
  function begin(kid, t, cur) {
    const key = kid.id + '|' + t, old = sessions.get(key);
    if (old && old.story === cur.story && old.part === cur.part) { V = old; return; }
    if (old) closeMic(old);
    V = {key, kidId: kid.id, t, story: cur.story, part: cur.part, mem: JSON.parse(JSON.stringify(cur.mem)), n: 0, log: [], used: [], clips: [], misses: 0, seen: 0, state: 'read', pick: null, msg: ''};
    sessions.set(key, V);
    // Remind the kid how the last part ended.
    if (cur.part) { const e = cur.story.parts[cur.part - 1].end; V.log.push({text: fill(e.text, V), old: true}); }
    V.log.push({chip: true, text: part(V).title});
    add(V, round(V).text, round(V).photo);
  }

  /* ---------- saving ---------- */
  async function upload(v) {
    if (v.saving) return;
    v.saving = true; v.state = 'sending'; v.msg = ''; uploading++;
    closeMic(v); draw(v);
    const fail = msg => { v.saving = false; uploading--; v.state = 'failed'; v.msg = msg; draw(v); };
    await Promise.all(v.clips.map(c => c.done));
    const clips = v.clips.filter(c => c.blob?.size && c.ms > 300);
    if (!clips.length) { fail(L('لم يُحفظ الصوت. لنقرأ هذا الجزء مرة أخرى.', "The sound wasn't saved. Let's read this part again.")); v.state = 'lost'; draw(v); return; }
    const title = `${v.story.title} · ${v.part + 1}/${v.story.parts.length} · ${part(v).title}`;
    const chat = {story: v.story.id, part: v.part, parts: v.story.parts.length, misses: v.misses,
      lines: v.log.filter(m => !m.chip && !m.old).map(m => [m.mine ? 1 : 0, m.text])};
    for (const [i, c] of clips.entries()) {
      if (c.sent) continue;
      let r;
      try {
        const audio = await blobToDataUrl(c.blob);
        r = await sb.from('recordings').insert({kid_id: v.kidId, day: todayKey(), type: v.t, text: title + (clips.length > 1 ? ` (${i + 1}/${clips.length})` : ''), chat: i === clips.length - 1 ? chat : {story: chat.story, part: chat.part, parts: chat.parts}, secs: Math.max(1, Math.round(c.ms / 1000)), audio})
          .select('id,kid_id,day,type,text,en_level,secs,status,chat,created_at').single();
      } catch (e) { r = {error: e}; }
      if (r.error) { console.warn(r.error); fail(L('لم تُرسل. تأكد من الإنترنت ثم حاول مرة أخرى.', "Couldn't send. Check the internet, then try again.")); return; }
      c.sent = true;
      S.recordings.unshift(recFromRow(r.data));
    }
    // Move the bookmark, touching only this column.
    const kid = S.kids.find(k => k.id === v.kidId);
    if (kid) {
      const last = v.part + 1 >= v.story.parts.length, prior = stateOf(kid, v.t), done = prior.done || [];
      const next = last ? {done: [...new Set([...done, v.story.id])], day: todayKey()}
        : {id: v.story.id, part: v.part + 1, mem: v.mem, done, day: prior.day || null};
      const all = {...kid.chatState, [v.t]: next};
      let r;
      try { r = await sb.from('kids').update({chat_state: all}).eq('id', kid.id).select('id').single(); } catch (e) { r = {error: e}; }
      if (r.error) { console.warn(r.error); fail(L('لم يُحفظ مكانك في القصة. حاول مرة أخرى.', "Couldn't save your place in the story. Try again.")); return; }
      const now = S.kids.find(k => k.id === v.kidId);
      if (now) { now.chatState = all; finishTask(v.t, now); }
      v.state = last ? 'end' : 'break';
    }
    v.saving = false; uploading--;
    sessions.delete(v.key);
    if (UI.screen === 'chat' && V === v) draw(v); else if (UI.screen === 'home') render();
  }

  /* ---------- screens ---------- */
  function face(n, size, mood = 'happy') {
    const hair = ['#3B2A20', '#2B1D18', '#6B4226', '#4A2C1D'][n], skin = ['#F0C09A', '#E3AA80', '#D79A6E', '#EDB98F'][n], shirt = ['#FF8A3D', '#E85D9A', '#3A9BDC', '#8E6BE8'][n];
    const back = n === 1 ? `<path d="M20 86V44a30 30 0 0160 0v42z" fill="${hair}"/>` : n === 3 ? `<circle cx="24" cy="40" r="14" fill="${hair}"/><circle cx="76" cy="40" r="14" fill="${hair}"/>` : '';
    const top = n === 2 ? 'M24 50q-2-30 26-30t26 30q-8-14-26-14t-26 14' : 'M24 48q0-28 28-28 24 0 24 28-8-12-20-14-14 10-32 14';
    const mouth = mood === 'confused' ? '<path d="M42 68q8-6 16 0" fill="none" stroke="#1D2748" stroke-width="3" stroke-linecap="round"/><path d="M36 45l9-3M55 44l9 3" stroke="#1D2748" stroke-width="2.5"/>' : '<path d="M39 63q11 13 22 0z" fill="#A8322E"/>';
    return `<svg class="chat-face" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${back}<path d="M18 104a32 24 0 0164 0z" fill="${shirt}"/><rect x="42" y="70" width="16" height="14" fill="${skin}"/><circle cx="50" cy="52" r="25" fill="${skin}"/><path d="${top}" fill="${hair}"/><circle cx="41" cy="53" r="3.4" fill="#1D2748"/><circle cx="59" cy="53" r="3.4" fill="#1D2748"/>${mouth}</svg>`;
  }
  const waves = `<span class="chat-wave" aria-hidden="true">${[8, 14, 6, 16, 10, 13, 5, 15, 9, 12, 7].map(h => `<i style="height:${h}px"></i>`).join('')}</span>`;
  const dirOf = t => t === 'ar' ? 'dir="rtl" lang="ar"' : 'dir="ltr" lang="en"';
  function thread(v) {
    const from = since(v), hot = v.state === 'read' || v.state === 'recMsg';
    let h = v.log.map((m, i) => {
      const fresh = i >= v.seen ? ' fresh' : '';
      if (m.chip) return `<div class="chat-chip">${esc(m.text)}</div>`;
      return (m.photo ? `<div class="chat-photo${fresh}"><span aria-hidden="true">${esc(m.photo)}</span></div>` : '')
        + `<div class="chat-bubble ${m.mine ? 'mine' : ''}${m.old ? ' old' : ''}${hot && i >= from ? ' hot' : ''}${fresh}">${esc(m.text)}${m.mine ? waves : ''}</div>`;
    }).join('');
    if (v.state === 'reply' || v.state === 'recReply') h += `<div class="chat-bubble mine hot">${esc(fill(round(v).replies[v.pick].text, v))}</div>`;
    if (v.state === 'wait') h += '<div class="chat-bubble chat-typing"><i></i><i></i><i></i></div>';
    return h;
  }
  function tray(v) {
    const mic = (op, on, label) => `<button class="chat-mic ${on ? 'on' : ''}" data-act="chat" data-op="${op}" aria-label="${label}">${ic(on ? 'stop' : 'mic')}</button>`;
    const say = (title, sub = '') => `<div class="chat-say" role="status"><b>${title}</b>${v.msg ? `<span class="chat-msg">${esc(v.msg)}</span>` : sub}</div>`;
    const st = v.state;
    if (st === 'wait') return `<div class="chat-say">${L('يكتب…', 'Typing…')}</div>`;
    if (st === 'read' || st === 'recMsg') return `<div class="chat-hidden" aria-label="${L('الردود مخفية', 'Replies are hidden')}"><i>?</i><i>?</i><i>?</i></div>`
      + (st === 'read' ? say(L('اقرأ الرسالة بصوت عالٍ', 'Read the message aloud'), L('ثم تظهر الردود', 'Then you will see the replies')) + mic('read', false, L('ابدأ القراءة', 'Start reading'))
        : say(L('أسمعك… اضغط عندما تنتهي', 'Listening… tap when you finish')) + mic('stop', true, L('انتهيت', 'I finished')));
    if (st === 'pick') return `<div class="chat-say"><b>${L('بماذا ترد؟', 'What do you say?')}</b></div><div class="chat-replies" ${dirOf(v.t)}>${ordered(v).map(({reply, i}) => `<button class="chat-reply" ${v.used.includes(i) ? 'disabled' : ''} data-act="chat" data-op="pick" data-n="${i}">${esc(fill(reply.text, v))}</button>`).join('')}</div>`;
    const change = `<button class="chat-link" data-act="chat" data-op="change">${L('أغيّر ردّي', 'Change my reply')}</button>`;
    if (st === 'reply') return say(L('اقرأ ردّك بصوت عالٍ', 'Read your reply aloud')) + mic('reply', false, L('ابدأ القراءة', 'Start reading')) + change;
    if (st === 'recReply') return say(L('الآن اقرأ ردّك بصوت عالٍ', 'Now read your reply aloud'), L('ثم اضغط للإرسال', 'Then tap to send it')) + mic('stop', true, L('أرسل', 'Send')) + change;
    if (st === 'sending') return `<div class="chat-say"><b>${L('جارٍ إرسال قراءتك…', 'Sending your reading…')}</b></div>`;
    if (st === 'failed') return say(L('قراءتك محفوظة هنا', 'Your reading is still here')) + `<button class="btn go" data-act="chat" data-op="again">${L('أرسلها مرة أخرى', 'Send it again')}</button>`;
    if (st === 'lost') return say(L('حدث خطأ', 'Something went wrong')) + `<button class="btn go" data-act="chat" data-op="restart">${L('ابدأ هذا الجزء من جديد', 'Start this part again')}</button>`;
    const home = (label, cls) => `<button class="${cls}" data-act="toHome">${label}</button>`;
    if (st === 'break') return say(`${L('انتهى الجزء', 'End of part')} ${v.part + 1}! 🎉`, L('وصلت قراءتك لأهلك', 'Your reading was sent to your grown-up'))
      + `<button class="btn go" data-act="chat" data-op="next">${L('ماذا حدث بعد ذلك؟', 'What happens next?')}</button>${home(L('نكمل لاحقًا', 'Continue later'), 'chat-link')}`;
    return say(L('أكملت القصة كلها! 🎉', 'You finished the whole story! 🎉'), L('وصلت قراءتك لأهلك', 'Your reading was sent to your grown-up')) + home(L('رائع!', 'Great!'), 'btn go');
  }
  function screen() {
    const v = V;
    if (!v) return '';
    const total = v.story.parts.reduce((n, p) => n + p.rounds.length, 0), at = v.story.parts.slice(0, v.part).reduce((n, p) => n + p.rounds.length, 0) + v.n;
    const confused = v.used.length && v.state === 'read';
    return `<div class="chat ${v.t} ${v.story.levels[1] <= 11 ? 'early' : ''}">
      <header class="chat-head"><button class="chat-back" data-act="toHome" aria-label="${L('رجوع', 'Back')}">${ic('back')}</button>${face(v.story.face, 48, confused ? 'confused' : 'happy')}
        <div class="chat-who"><b>${esc(v.story.who)}</b><small aria-label="${partName(v.story, v.part)}"><span dir="ltr">${v.part + 1}/${v.story.parts.length}</span> · <bdi>${esc(part(v).title)}</bdi></small></div>
        <div class="chat-bar" role="img" aria-label="${at} / ${total}"><i style="width:${Math.round(100 * at / total)}%"></i></div></header>
      <main class="chat-thread" ${dirOf(v.t)}>${thread(v)}</main>
      <footer class="chat-tray">${tray(v)}</footer></div>`;
  }
  function draw(v) {
    if (V !== v || UI.screen !== 'chat') return;
    render();
  }
  function mount() {
    if (UI.screen !== 'chat') return;
    const th = document.querySelector('.chat-thread');
    if (th) th.scrollTop = th.scrollHeight;
    if (V) V.seen = V.log.length;
  }

  /* ---------- actions ---------- */
  function handle(el) {
    const v = V, op = el.dataset.op;
    if (!v) return;
    if (op === 'read' && v.state === 'read') { sfx('tap'); record(v, 'recMsg'); }
    else if (op === 'stop') stop(v);
    else if (op === 'pick' && v.state === 'pick') { v.pick = +el.dataset.n; v.state = 'reply'; record(v, 'recReply'); }
    else if (op === 'reply' && v.state === 'reply') record(v, 'recReply');
    else if (op === 'change' && (v.state === 'reply' || v.state === 'recReply')) {
      if (v.t0) endReading(v, '');
      v.pick = null; v.msg = ''; v.unheard = 0; v.state = 'pick'; draw(v);
    }
    else if (op === 'again' && v.state === 'failed') upload(v);
    else if (op === 'restart') { sessions.delete(v.key); V = null; if (!open(v.t)) go('home'); }
    else if (op === 'next') { V = null; if (!open(v.t)) go('home'); }
  }
  // Called from the home card. False means: show the usual sentence screen.
  function open(t) {
    const kid = curKid(), cur = current(kid, t);
    if (!cur) {
      if (getDay(kid)[t].done && recOn(kid, t, todayKey())) { showToast(L('أكملت قصة اليوم. قصة جديدة غدًا!', "You finished today's story. A new one comes tomorrow!")); return true; }
      return false;
    }
    begin(kid, t, cur);
    UI.chatT = t; sfx('tap');
    if (UI.screen === 'chat') { render(); timeStart(); } else go('chat');
    return true;
  }
  function leave() { if (V) { const v = V; pauseChat(v); V = null; } }

  /* ---------- home card, parent area ---------- */
  function card(kid, d, t) {
    const cur = current(kid, t), icon = s => face(s.face, 56);
    if (!cur) {
      const r = d[t].done && recOn(kid, t, todayKey()), s = r && byId(r.chat.story);
      return s ? {title: L(`دردشة مع ${s.who}`, `Chat with ${s.who}`), sub: s.title} : null;
    }
    const {story, part: p} = cur;
    return {title: L(`دردشة مع ${story.who}`, `Chat with ${story.who}`), icon: icon(story),
      sub: p ? fill(story.parts[p - 1].end.text, {kidId: kid.id, mem: cur.mem}) : story.title,
      go: d[t].done ? L('أكمل', 'More') : ''};
  }
  // Parent's Today tab: what was read in the chat that day, or what comes next.
  function dayText(kid, t, day) {
    const r = recOn(kid, t, day);
    if (r) return r.text.replace(/ \(\d\/\d\)$/, '');
    if (day < todayKey()) return null;
    const cur = kid.days?.[day]?.[t]?.done ? null : current(kid, t, day);
    return cur ? `${cur.story.title} · ${cur.part + 1}/${cur.story.parts.length} · ${cur.story.parts[cur.part].title}` : null;
  }
  function transcript(r) {
    if (!r.chat?.lines) return '';
    const s = byId(r.chat.story), n = r.chat.misses || 0;
    return `<details class="chat-log"><summary>${L('المحادثة', 'The conversation')}${n ? ` · ${L(`ردود غير مناسبة: ${n}`, `Replies that didn't fit: ${n}`)}` : ` · ${L('كل الردود مناسبة', 'All replies fit')}`}</summary>
      <div ${dirOf(r.type)}>${r.chat.lines.map(([mine, text]) => `<p class="${mine ? 'mine' : ''}"><b>${mine ? L('الطفل', 'Kid') : esc(s?.who || '')}</b> ${esc(text)}</p>`).join('')}</div></details>`;
  }
  // The story path on the home screen, under that language's reading card.
  function home(kid, t) {
    if (!reading[t] || !modeOn(kid, t) || kid.levels[t] < MIN_LEVEL) return '';
    const l = kid.levels[t], st = stateOf(kid, t), done = st.done || [], cur = current(kid, t);
    const path = ChatStories.filter(s => s.lang === t && (done.includes(s.id) || s.id === st.id || (l >= s.levels[0] && l <= s.levels[1])));
    if (!path.length) return '';
    const stops = path.map(s => {
      const past = done.includes(s.id), here = !past && cur?.story === s, read = past ? s.parts.length : s.id === st.id ? st.part : 0;
      const label = past ? L('اكتملت', 'finished') : here ? L(`${read} من ${s.parts.length}`, `${read} of ${s.parts.length}`) : L('لم تبدأ بعد', 'not started');
      return `<li class="${past ? 'past' : here ? 'here' : ''}" aria-label="${esc(s.title)}: ${label}"><span>${face(s.face, 46)}${past ? '<b>✅</b>' : here ? '' : '<b>🔒</b>'}</span><i>${s.parts.map((_, n) => `<em class="${n < read ? 'on' : ''}"></em>`).join('')}</i></li>`;
    }).join('');
    return `<section class="chat-path ${t}"><div><b>${L('💬 طريق القصص', '💬 Story path')}</b><small>${L(`${done.length} من ${path.length} قصص`, `${done.length} of ${path.length} stories`)}</small></div><ol>${stops}</ol></section>`;
  }
  // Two tracks per language, picked like the math look. k is a kid, or the add-kid form (no id).
  function picker(k) {
    if (k.id ? !k.chatReady : S.kids.length && !S.kids.some(x => x.chatReady)) return '';
    const row = t => {
      const on = modeOn(k, t), low = k.levels[t] < MIN_LEVEL, name = subjName(t);
      const pick = (v, label) => `<button type="button" aria-pressed="${(v === 'chat') === on}" data-act="chatMode" data-id="${k.id || ''}" data-t="${t}" data-k="${v}">${label}</button>`;
      const done = stateOf(k, t).done || [], left = ChatStories.filter(s => s.lang === t && k.levels[t] >= s.levels[0] && k.levels[t] <= s.levels[1] && !done.includes(s.id)).length;
      const note = !on ? '' : low ? L('تبدأ الدردشة من المستوى 7. حتى ذلك الحين يبقى الطفل على المسار العادي.', 'Chats start at level 7. Until then the kid stays on the regular track.')
        : left ? L(`قصص متبقية لهذا المستوى: ${left}`, `Stories left at this level: ${left}`) : L('لا قصص جديدة لهذا المستوى الآن، لذلك يظهر المسار العادي.', 'No new stories at this level right now, so the regular track shows.');
      return `<div class="chat-mode"><span>${name}</span><div class="pillrow" role="group" aria-label="${name}">${pick('regular', L('✏️ عادي', '✏️ Regular'))}${pick('chat', L('💬 دردشة', '💬 Chat'))}</div>${note ? `<small>${note}</small>` : ''}</div>`;
    };
    return `<div class="mathWork"><strong>${L('شكل القراءة', 'How reading looks')}</strong>${row('ar')}${row('en')}
      <small>${L('مساران، ولكل مسار مكانه المحفوظ: العادي نص قصير كل يوم، والدردشة قصة مع صديق يقرأ فيها الطفل الرسالة ثم يختار ردًّا ويقرؤه. بدّل بينهما متى شئت.', 'Two tracks, each keeping its own place. Regular is a short text a day. Chat is a story with a friend: the kid reads the message, then picks a reply and reads it too. Switch any time.')}</small></div>`;
  }
  async function setMode(el) {
    const {id, t, k: value} = el.dataset;
    if (!id) { UI.add.readModes = {...UI.add.readModes, [t]: value}; render(); return; }
    const k = S.kids.find(x => x.id === id);
    if (!k || (k.readModes[t] || 'regular') === value) return;
    const modes = {...k.readModes, [t]: value};
    const r = await sb.from('kids').update({read_modes: modes}).eq('id', id).select('id').single();
    if (failed(r)) return;
    const now = S.kids.find(x => x.id === id);
    if (now) now.readModes = modes;
    sfx('tap'); render();
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && V && UI.screen === 'chat' && (V.stream || V.t0)) pauseChat(V); });

  return {current, open, leave, screen, mount, handle, card, home, dayText, transcript, picker, setMode, busy: () => uploading > 0};
})();
