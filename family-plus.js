/* ===== Family Plus Engine (family-plus.js) =====
   Modular upgrades across the whole family app without bloating app.js:
   - FP.progress: unified stars, daily streaks, stickers
   - FP.mastery: 70/30 adaptive mastery selector
   - FP.bedtime: Bedtime Wind-Down Arc & night theme
   - Extra routes: #m-cards (Mama Flashcards), #m-phrases (Mama Phrasebook & Roleplay),
     #q-adhkar / #q-adhkar-sleep (Interactive Adhkar Counter), #k-stickers (Noura Sticker Album). */
(function(){
  const LS_PROG = 'daftar-fp-prog';
  const LS_MAST = 'daftar-fp-mast';
  const LS_BED  = 'daftar-fp-bed';

  function dayKey(d){
    const dt = d || new Date();
    return dt.getFullYear() + '-' + String(dt.getMonth()+1).padStart(2,'0') + '-' + String(dt.getDate()).padStart(2,'0');
  }
  function prevDayKey(){
    const dt = new Date(); dt.setDate(dt.getDate() - 1);
    return dayKey(dt);
  }
  function jget(k, def){
    try{ const s = (typeof lsGet === 'function' ? lsGet(k) : localStorage.getItem(k)); return s ? JSON.parse(s) : def; }
    catch(e){ return def; }
  }
  function jset(k, v){
    try{ const s = JSON.stringify(v); if(typeof lsSet === 'function') lsSet(k, s); else localStorage.setItem(k, s); }
    catch(e){}
  }

  /* --- 1. Unified Family Progress & Streaks --- */
  const progress = {
    all(){ return jget(LS_PROG, {}); },
    get(who){
      const a = this.all();
      return a[who] || { stars: 0, streak: 0, lastDay: '', topics: {}, stickers: [] };
    },
    addStars(who, n, topic){
      const a = this.all();
      const cur = a[who] || { stars: 0, streak: 0, lastDay: '', topics: {}, stickers: [] };
      const td = dayKey();
      if(cur.lastDay !== td){
        cur.streak = (cur.lastDay === prevDayKey()) ? (cur.streak || 0) + 1 : 1;
        cur.lastDay = td;
      }
      cur.stars = (cur.stars || 0) + (n || 1);
      if(topic){ cur.topics = cur.topics || {}; cur.topics[topic] = (cur.topics[topic] || 0) + 1; }
      a[who] = cur;
      jset(LS_PROG, a);
      if(typeof OWN !== 'undefined' && OWN && typeof put === 'function'){
        try{ put('learners/fp', a); }catch(e){}
      }
      return cur;
    },
    totalStars(){
      return Object.values(this.all()).reduce((s,x)=>s + (x.stars || 0), 0);
    }
  };

  /* --- 2. 70/30 Adaptive Mastery Engine --- */
  const mastery = {
    all(){ return jget(LS_MAST, {}); },
    record(scope, id, ok){
      const m = this.all(), k = scope + ':' + id;
      const cur = m[k] || { seen: 0, ok: 0, miss: 0, last: 0 };
      cur.seen++;
      if(ok) cur.ok++; else cur.miss++;
      cur.last = Date.now();
      m[k] = cur;
      jset(LS_MAST, m);
      return cur;
    },
    select(scope, items, count){
      if(!items || !items.length) return [];
      const n = Math.min(count || 4, items.length);
      const m = this.all();
      const fresh = [], review = [];
      items.forEach(it=>{
        const id = it.id || it.en || it.w || JSON.stringify(it);
        const rec = m[scope + ':' + id];
        if(!rec || rec.seen === 0 || rec.miss >= rec.ok){
          fresh.push({ it, score: rec ? (rec.miss - rec.ok) : 5 });
        } else {
          review.push({ it, score: rec.last || 0 });
        }
      });
      const sh = arr => arr.slice().sort(()=>Math.random() - 0.5);
      // 30% new/struggling (at least 1 if available) + 70% familiar/confidence
      const needFresh = Math.min(fresh.length, Math.max(1, Math.round(n * 0.35)));
      const pickFresh = sh(fresh).slice(0, needFresh).map(x=>x.it);
      const needRev = n - pickFresh.length;
      const pickRev = sh(review).slice(0, needRev).map(x=>x.it);
      const out = pickFresh.concat(pickRev);
      if(out.length < n){
        const rest = sh(items.filter(x=>!out.includes(x))).slice(0, n - out.length);
        out.push(...rest);
      }
      return out;
    }
  };

  /* --- 3. Bedtime Wind-Down Arc --- */
  let windTimer = null;
  const bedtime = {
    state(){ return jget(LS_BED, { on: false, mins: 0, startedAt: 0 }); },
    isOn(){ return !!this.state().on; },
    apply(){
      document.body.classList.toggle('bedtime', this.isOn());
    },
    set(on){
      const st = this.state();
      st.on = !!on;
      jset(LS_BED, st);
      this.apply();
    },
    toggle(){ this.set(!this.isOn()); return this.isOn(); },
    startSession(mins){
      const st = this.state();
      st.mins = +mins || 0;
      st.startedAt = st.mins > 0 ? Date.now() : 0;
      jset(LS_BED, st);
      this.checkWindDown();
    },
    checkWindDown(){
      clearTimeout(windTimer);
      const st = this.state();
      if(!st.mins || !st.startedAt) return;
      const elapsed = (Date.now() - st.startedAt) / 60000;
      const left = st.mins - elapsed;
      if(left <= 2){
        if(!this.isOn()) this.set(true);
        this.showWindBanner();
      } else {
        windTimer = setTimeout(()=>this.checkWindDown(), Math.min(60000, (left - 2) * 60000));
      }
    },
    showWindBanner(){
      if(document.getElementById('fp-wind-banner')) return;
      const b = document.createElement('div');
      b.id = 'fp-wind-banner';
      b.className = 'fp-wind-banner';
      b.innerHTML = `<span>🌙 البومة نعست… حان وقت الهدوء قبل النوم!</span>
        <div class="fp-wind-acts">
          <a href="#b-bedtime">⭐ نجوم النوم</a>
          <a href="#q-adhkar-sleep">🤲 أذكار النوم</a>
          <button type="button" id="fp-wind-x">✕</button>
        </div>`;
      document.body.appendChild(b);
      document.getElementById('fp-wind-x').onclick = ()=>b.remove();
    }
  };
  bedtime.apply();

  /* --- 4. Extra Routes Handler --- */
  function route(h){
    return h === 'm-cards' || h === 'm-phrases' || h === 'q-adhkar' || h === 'q-adhkar-sleep' || h === 'k-stickers';
  }
  function renderExtra(h){
    if(typeof hush === 'function') hush();
    if(typeof micOff === 'function') micOff();
    if(h === 'm-cards') return renderMamaCards();
    if(h === 'm-phrases') return renderMamaPhrases();
    if(h === 'q-adhkar' || h === 'q-adhkar-sleep') return renderAdhkar(h === 'q-adhkar-sleep' ? 'sleep' : 'morning');
    if(h === 'k-stickers') return renderNouraStickers();
  }

  /* --- 5. Mama Smart Flashcards --- */
  const MAMA_VOCAB = [
    {id:'v1', en:'Nice to meet you', ar:'سعيدة بلقائك', cat:'التعارف'},
    {id:'v2', en:'How much is this?', ar:'كم سعر هذا؟', cat:'التسوّق'},
    {id:'v3', en:'Where is the pharmacy?', ar:'أين الصيدلية؟', cat:'العيادة'},
    {id:'v4', en:'I would like a cup of coffee, please', ar:'أريد كوب قهوة من فضلك', cat:'المقهى'},
    {id:'v5', en:'Excuse me, can you help me?', ar:'عفواً، هل يمكنك مساعدتي؟', cat:'يومي'},
    {id:'v6', en:'My son has a fever', ar:'ابني عنده حرارة', cat:'العيادة'},
    {id:'v7', en:'What time is the flight?', ar:'متى موعد الرحلة؟', cat:'المطار'},
    {id:'v8', en:'Can I pay by card?', ar:'هل أقدر أدفع بالبطاقة؟', cat:'التسوّق'},
    {id:'v9', en:'Take your time', ar:'خذ وقتك', cat:'يومي'},
    {id:'v10', en:'That sounds great!', ar:'هذا يبدو رائعاً!', cat:'يومي'},
    {id:'v11', en:'Could you repeat that slowly?', ar:'هل يمكنك إعادتها ببطء؟', cat:'يومي'},
    {id:'v12', en:'We are looking for the gate', ar:'نحن نبحث عن البوابة', cat:'المطار'},
    {id:'v13', en:'Without sugar, please', ar:'بدون سكر من فضلك', cat:'المقهى'},
    {id:'v14', en:'See you tomorrow!', ar:'أراك غداً!', cat:'التعارف'}
  ];

  function renderMamaCards(){
    const deck = mastery.select('mama-fc', MAMA_VOCAB, 6);
    let idx = 0, flipped = false;
    function draw(){
      if(idx >= deck.length){
        progress.addStars('mama', 2, 'flashcards');
        if(typeof confetti === 'function') confetti(70);
        app.innerHTML = `<section class="band top mama"><div class="wrap"><a class="back" href="#mama">→ ركن ماما</a>
          <div class="done-card"><div class="big">🌟</div><h2>أحسنتِ يا ماما!</h2>
          <p>راجعتِ ${arD(deck.length)} بطاقات ذكية. الكلمات التي تحتاج مراجعة ستظهر لكِ أكثر تلقائياً.</p>
          <div class="go" style="justify-content:center"><button class="btn" id="fc-again">جولة جديدة 🔁</button><a class="btn ghost" href="#mama">رجوع</a></div></div></div></section>`;
        document.getElementById('fc-again').onclick = ()=>renderMamaCards();
        return;
      }
      const c = deck[idx];
      app.innerHTML = `<section class="band top mama"><div class="wrap">
        <a class="back" href="#mama">→ ركن ماما</a>
        <div class="fp-head"><h1>بطاقات المراجعة الذكية 🃏</h1><small>${arD(idx+1)} من ${arD(deck.length)} · ${esc(c.cat)}</small></div>
        <div class="fp-fc${flipped ? ' flipped' : ''}" id="fp-fc">
          <div class="fp-fc-face">
            <span class="fp-fc-tag">${flipped ? 'المعنى بالعربي' : 'اضغطي لقلب البطاقة'}</span>
            <b dir="${flipped ? 'rtl' : 'ltr'}">${esc(flipped ? c.ar : c.en)}</b>
            ${flipped ? `<small dir="ltr" style="opacity:.75">${esc(c.en)}</small>` : ''}
          </div>
        </div>
        <div class="go" style="justify-content:center;margin-top:14px">
          <button class="btn ghost" id="fc-hear">🔊 اسمعي النطق</button>
          <button class="btn" id="fc-flip">🔄 اقلبي البطاقة</button>
        </div>
        <div class="go" style="justify-content:center;margin-top:12px">
          <button class="btn ok" id="fc-ok">عرفتها ✓</button>
          <button class="btn ghost" id="fc-rev">راجعها لاحقاً 🔁</button>
        </div>
      </div></section>`;
      const speakNow = ()=>typeof say === 'function' && say(c.en, true, true);
      document.getElementById('fc-hear').onclick = speakNow;
      document.getElementById('fc-flip').onclick = ()=>{ flipped = !flipped; draw(); };
      document.getElementById('fp-fc').onclick = ()=>{ flipped = !flipped; draw(); };
      document.getElementById('fc-ok').onclick = ()=>{ mastery.record('mama-fc', c.id, true); idx++; flipped = false; draw(); };
      document.getElementById('fc-rev').onclick = ()=>{ mastery.record('mama-fc', c.id, false); idx++; flipped = false; draw(); };
      if(!flipped) speakNow();
    }
    draw();
  }

  /* --- 6. Mama Daily Phrasebook & Mini-Roleplay --- */
  const MAMA_SCENES = [
    {
      id:'cafe', em:'☕', title:'في المقهى والمطعم',
      phrases:[
        {en:'A table for four, please.', ar:'طاولة لأربعة أشخاص من فضلك.'},
        {en:'Can I see the menu?', ar:'هل يمكنني رؤية القائمة؟'},
        {en:'Could we have the bill, please?', ar:'الحساب من فضلك.'}
      ],
      roleplay:{
        npc:'Good evening! What would you like to drink?',
        npcAr:'مساء الخير! ماذا تحبين أن تشربي؟',
        opts:[
          {en:'I would like a hot latte, please.', ok:true},
          {en:'Where is the airport?', ok:false},
          {en:'My bag is blue.', ok:false}
        ]
      }
    },
    {
      id:'clinic', em:'🏥', title:'عند الطبيب والصيدلية',
      phrases:[
        {en:'I have an appointment at 4 PM.', ar:'لديّ موعد الساعة ٤ مساءً.'},
        {en:'My child has a cough.', ar:'طفلي يعاني من كحّة.'},
        {en:'How many times a day should I take this?', ar:'كم مرة في اليوم آخذ هذا الدواء؟'}
      ],
      roleplay:{
        npc:'How can I help you today?',
        npcAr:'كيف أقدر أساعدك اليوم؟',
        opts:[
          {en:'My daughter has a sore throat.', ok:true},
          {en:'Two tickets to London, please.', ok:false},
          {en:'The weather is sunny.', ok:false}
        ]
      }
    },
    {
      id:'school', em:'🏫', title:'في المدرسة ومع المعلّمة',
      phrases:[
        {en:'How is my daughter doing in class?', ar:'كيف مستوى ابنتي في الصف؟'},
        {en:'Thank you so much for your help!', ar:'شكراً جزيلاً لمساعدتك!'},
        {en:'She loves reading stories.', ar:'هي تحب قراءة القصص.'}
      ],
      roleplay:{
        npc:'Hello! Your daughter did great in English today!',
        npcAr:'مرحباً! ابنتك أبدعت في الإنجليزي اليوم!',
        opts:[
          {en:'That makes me so happy! Thank you!', ok:true},
          {en:'I want to buy apples.', ok:false},
          {en:'Turn left at the corner.', ok:false}
        ]
      }
    },
    {
      id:'travel', em:'✈️', title:'في المطار والسفر',
      phrases:[
        {en:'Where is the check-in desk?', ar:'أين مكتب تسجيل الدخول؟'},
        {en:'Window seat, please.', ar:'مقعد بجانب النافذة من فضلك.'},
        {en:'Which gate is our flight?', ar:'من أي بوابة رحلتنا؟'}
      ],
      roleplay:{
        npc:'May I see your passport and boarding pass?',
        npcAr:'هل يمكنني رؤية الجواز وبطاقة الصعود؟',
        opts:[
          {en:'Sure, here you go!', ok:true},
          {en:'No sugar, thank you.', ok:false},
          {en:'Goodnight, sleep well.', ok:false}
        ]
      }
    }
  ];

  function renderMamaPhrases(){
    let active = MAMA_SCENES[0].id;
    function draw(){
      const sc = MAMA_SCENES.find(x=>x.id === active) || MAMA_SCENES[0];
      app.innerHTML = `<section class="band top mama"><div class="wrap">
        <a class="back" href="#mama">→ ركن ماما</a>
        <div class="fp-head"><h1>عبارات يومية وحوارات سريعة 💬</h1><small>اضغطي 🔊 للاستماع وكرّري بصوتك</small></div>
        <div class="stages">${MAMA_SCENES.map(s=>`<button class="chip${s.id===active?' on':''}" data-sc="${s.id}">${s.em} ${esc(s.title)}</button>`).join('')}</div>
        <div class="fp-plist">
          ${sc.phrases.map(p=>`<div class="fp-pitem">
            <div><b dir="ltr">${esc(p.en)}</b><small>${esc(p.ar)}</small></div>
            <button class="btn ghost small" data-psay="${esc(p.en)}">🔊</button>
          </div>`).join('')}
        </div>
        <div class="fp-roleplay">
          <h3>🎭 جرّبي الرد في الموقف</h3>
          <div class="fp-npc">
            <button class="btn ghost small" data-psay="${esc(sc.roleplay.npc)}">🔊</button>
            <div><b dir="ltr">${esc(sc.roleplay.npc)}</b><small>${esc(sc.roleplay.npcAr)}</small></div>
          </div>
          <div class="fp-ropts">
            ${shuffle(sc.roleplay.opts).map((o,i)=>`<button class="fp-ropt" data-ok="${o.ok?'1':'0'}" dir="ltr">${esc(o.en)}</button>`).join('')}
          </div>
          <p class="min" id="fp-rp-msg"></p>
        </div>
      </div></section>`;
      app.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{ active = b.dataset.sc; draw(); });
      app.querySelectorAll('[data-psay]').forEach(b=>b.onclick=()=>typeof say==='function' && say(b.dataset.psay, true, true));
      app.querySelectorAll('.fp-ropt').forEach(b=>b.onclick=()=>{
        const msg = document.getElementById('fp-rp-msg');
        if(b.dataset.ok === '1'){
          b.classList.add('yes');
          progress.addStars('mama', 1, 'roleplay');
          if(typeof sfx === 'function') sfx('ok');
          if(typeof say === 'function') say(b.textContent, true, true);
          msg.textContent = 'ممتازة يا ماما! رد طبيعي ومناسب تماماً 🌟';
        } else {
          b.classList.add('no');
          msg.textContent = 'جرّبي رداً آخر يناسب الموقف 🙂';
        }
      });
    }
    draw();
  }

  /* --- 7. Interactive Adhkar Counter (Morning, Evening & Bedtime) --- */
  function renderAdhkar(defaultTab){
    const Q = (typeof QURAN !== 'undefined' && QURAN && QURAN.adhkar) ? QURAN.adhkar : null;
    if(!Q){
      app.innerHTML = `<section class="band top quran"><div class="wrap"><a class="back" href="#quran">→ القرآن والسنة</a><p>جارٍ تحميل الأذكار…</p></div></section>`;
      return;
    }
    let tab = defaultTab || 'morning';
    const counts = {};
    function draw(){
      const list = Q[tab] || Q.morning || [];
      app.innerHTML = `<section class="band top quran"><div class="wrap">
        <a class="back" href="#quran">→ القرآن والسنة</a>
        <div class="fp-head"><h1>أذكار اليوم والليلة والنوم 🤲</h1><small>اضغط على كل ذكر لاحتساب التكرار بلمسة هادئة</small></div>
        <div class="stages">
          <button class="chip${tab==='morning'?' on':''}" data-at="morning">☀️ أذكار الصباح</button>
          <button class="chip${tab==='evening'?' on':''}" data-at="evening">🌅 أذكار المساء</button>
          <button class="chip${tab==='sleep'?' on':''}" data-at="sleep">🌙 أذكار النوم</button>
        </div>
        <div class="fp-adhkar">
          ${list.map((d,i)=>{
            const k = tab + '-' + i;
            const c = counts[k] || 0;
            const done = c >= d.count;
            return `<div class="fp-dhikr${done ? ' done' : ''}" data-dk="${k}" data-max="${d.count}">
              <p class="fp-dtext">${esc(d.t)}</p>
              ${d.note ? `<small class="min">${esc(d.note)}</small>` : ''}
              <div class="fp-dfoot">
                <button class="fp-bead${done ? ' done' : ''}" data-tap="${k}" data-max="${d.count}">
                  ${done ? '✓ تم' : arD(c) + ' / ' + arD(d.count)}
                </button>
                <button class="btn ghost small" data-dsay="${esc(d.t)}">🔊 استمع</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div></section>`;
      app.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{ tab = b.dataset.at; draw(); });
      app.querySelectorAll('[data-dsay]').forEach(b=>b.onclick=()=>typeof say==='function' && say(b.dataset.dsay, false, true));
      app.querySelectorAll('[data-tap]').forEach(b=>b.onclick=()=>{
        const k = b.dataset.tap, max = +b.dataset.max;
        if((counts[k]||0) >= max) return;
        counts[k] = (counts[k]||0) + 1;
        if(counts[k] >= max){
          progress.addStars('quran', 1, 'adhkar-' + tab);
          if(typeof sfx === 'function' && !bedtime.isOn()) sfx('ok');
          if(typeof burst === 'function') burst(tab === 'sleep' ? '🌙' : '✨');
        }
        draw();
      });
    }
    draw();
  }

  /* --- 8. Noura's Collectible Sticker Album --- */
  const NOURA_STICKERS = [
    {id:'s1', need:1, em:'🦄', en:'Magic Unicorn', ar:'يونيكورن'},
    {id:'s2', need:2, em:'🦋', en:'Butterfly', ar:'فراشة'},
    {id:'s3', need:3, em:'🌈', en:'Rainbow', ar:'قوس قزح'},
    {id:'s4', need:4, em:'👑', en:'Princess Crown', ar:'تاج'},
    {id:'s5', need:5, em:'🍓', en:'Sweet Berry', ar:'فراولة'},
    {id:'s6', need:6, em:'🐬', en:'Dolphin', ar:'دولفين'},
    {id:'s7', need:7, em:'🎨', en:'Artist Palette', ar:'لوحة رسم'},
    {id:'s8', need:8, em:'🚀', en:'Star Rocket', ar:'صاروخ النجوم'},
    {id:'s9', need:10, em:'🧜‍♀️', en:'Mermaid', ar:'حورية البحر'},
    {id:'s10', need:12, em:'🏰', en:'Dream Castle', ar:'قلعة الأحلام'}
  ];
  function nouraDoneCount(){
    if(typeof KACTS === 'undefined' || typeof results === 'undefined') return 0;
    const base = KACTS.filter(a=>(results[a.id]||{}).done).length;
    return base + (progress.get('noura').stars || 0);
  }
  function renderNouraStickers(){
    const pts = nouraDoneCount();
    app.innerHTML = `<section class="kidtop"><div class="wrap">
      <a class="back light" href="#noura">→ عالم نورة</a>
      <div class="khello"><span class="owl bob">${typeof OWL !== 'undefined' ? OWL : '🦉'}</span>
        <div><h1 dir="ltr">Noura's Stickers! ✨</h1><p>كل لعبة تنهينها تفتح لكِ ملصقاً جديداً! (معكِ ${arD(pts)} ⭐)</p></div>
      </div>
    </div><div class="clouds"></div></section>
    <section class="band"><div class="wrap">
      <div class="fp-stickers">
        ${NOURA_STICKERS.map(s=>{
          const ok = pts >= s.need;
          return `<button class="fp-stk${ok ? ' on' : ''}" data-en="${esc(s.en)}" ${ok ? '' : 'disabled'}>
            <span class="em">${ok ? s.em : '🔒'}</span>
            <b dir="ltr">${ok ? esc(s.en) : '⭐ ' + s.need}</b>
            <small>${ok ? esc(s.ar) : 'العبِي لتفتحيه'}</small>
          </button>`;
        }).join('')}
      </div>
    </div></section>`;
    app.querySelectorAll('.fp-stk.on').forEach(b=>b.onclick=()=>{
      if(typeof sfx === 'function') sfx('ok');
      if(typeof burst === 'function') burst('✨');
      if(typeof say === 'function') say('Yay! ' + b.dataset.en + '!', true, true);
    });
  }

  /* --- 9. Talent Lab Visual Interest Map HTML --- */
  function talentMapHtml(who){
    if(typeof TALENT === 'undefined' || !TALENT || !TALENT.domains || typeof tget !== 'function') return '';
    const hist = (tget()[who] || []);
    if(!hist.length) return '';
    const counts = {};
    hist.forEach(x=>{
      const d = x.d || (x.id && x.id.replace(/\d+$/,''));
      if(!d) return;
      counts[d] = (counts[d] || 0) + (x.like === 'love' ? 3 : x.like === 'ok' ? 1 : 0.5);
    });
    const max = Math.max(1, ...Object.values(counts));
    const rows = TALENT.domains.filter(d=>counts[d.id]).sort((a,b)=>(counts[b.id]||0)-(counts[a.id]||0));
    if(!rows.length) return '';
    return `<div class="fp-tmap"><h3>📊 خريطة الميول حتى الآن</h3>${rows.map(d=>{
      const pct = Math.round((counts[d.id] / max) * 100);
      return `<div class="fp-trow"><span>${d.em} ${esc(d.name)}</span><div class="fp-tbar"><i style="width:${pct}%"></i></div></div>`;
    }).join('')}</div>`;
  }

  /* --- 10. Home Screen Progress & Bedtime Strip --- */
  function homeStripHtml(){
    const total = progress.totalStars();
    const on = bedtime.isOn();
    return `<div class="fp-home-bar">
      <div class="fp-hstat"><span>⭐ نجوم العائلة: <b>${arD(total)}</b></span></div>
      <div class="fp-hacts">
        <button class="btn small ${on ? 'ok' : 'ghost'}" id="fp-bed-toggle">${on ? '☀️ الوضع النهاري' : '🌙 وضع ما قبل النوم'}</button>
        <button class="btn small ghost" id="fp-share-btn">📤 شارك الرابط</button>
        ${on ? `<a class="btn small" href="#b-bedtime">⭐ نجوم النوم</a><a class="btn small ghost" href="#q-adhkar-sleep">🤲 أذكار النوم</a>` : ''}
      </div>
    </div>`;
  }
  function bindHomeStrip(){
    const b = document.getElementById('fp-bed-toggle');
    if(b) b.onclick = ()=>{ bedtime.toggle(); if(typeof render === 'function') render(); };
    const sh = document.getElementById('fp-share-btn');
    if(sh) sh.onclick = async ()=>{
      const url = location.origin + location.pathname;
      const data = { title: 'دفتر العائلة للتعلّم واللعب', text: 'جرّبوا تطبيق دفتر العائلة للتعلّم واللعب لجميع الأعمار!', url };
      try{
        if(navigator.share){ await navigator.share(data); return; }
      }catch(e){}
      try{
        await navigator.clipboard.writeText(url);
        sh.textContent = '✓ تم نسخ الرابط';
        setTimeout(()=>{ sh.textContent = '📤 شارك الرابط'; }, 2200);
      }catch(e){
        prompt('انسخ الرابط وشاركه:', url);
      }
    };
  }

  /* --- 11. Parent Dashboard Extra Panel (Baby Name/Age/Lang + Bedtime Timer + Family Stars) --- */
  function parentPanelHtml(){
    const bn = (typeof learners !== 'undefined' && learners.baby && learners.baby.name) || lsGet('baby-name') || 'الصغير';
    const ba = (typeof learners !== 'undefined' && learners.baby && learners.baby.age) || lsGet('baby-age') || '2';
    const bl = (typeof learners !== 'undefined' && learners.baby && learners.baby.langMode) || lsGet('baby-lang') || 'en-more';
    const bst = bedtime.state();
    const members = [['wadha','وضحى'],['noura','نورة'],['baby',bn],['mama','ماما'],['quran','القرآن']];
    return `<div class="panel">
      <h3>🌟 لوحة العائلة وإعدادات الصغير</h3>
      <div class="fp-pgrid">
        ${members.map(([k,n])=>{
          const p = progress.get(k);
          return `<div class="fp-pcard"><b>${esc(n)}</b><span>⭐ ${arD(p.stars||0)}</span><small>🔥 ${arD(p.streak||0)} يوم</small></div>`;
        }).join('')}
      </div>
      <form id="fp-baby-cfg" style="display:grid;gap:8px;margin-top:12px">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <label style="flex:1;min-width:130px">اسم الصغير<input class="in" name="bname" value="${esc(bn)}" maxlength="20"></label>
          <label style="width:90px">العمر<input class="in" name="bage" value="${esc(ba)}" maxlength="4"></label>
          <label style="flex:1;min-width:150px">لغة ألعاب الصغير
            <select name="blang">
              <option value="en-more"${bl==='en-more'?' selected':''}>إنجليزي أساسي + دعم عربي</option>
              <option value="balanced"${bl==='balanced'?' selected':''}>ثنائي متوازن (إنجليزي ثم عربي)</option>
            </select>
          </label>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <label>🌙 مؤقّت التهدئة قبل النوم:
            <select name="bmins" style="width:auto">
              <option value="0"${!bst.mins?' selected':''}>بدون مؤقّت</option>
              <option value="10"${bst.mins===10?' selected':''}>١٠ دقائق</option>
              <option value="15"${bst.mins===15?' selected':''}>١٥ دقيقة</option>
              <option value="20"${bst.mins===20?' selected':''}>٢٠ دقيقة</option>
              <option value="30"${bst.mins===30?' selected':''}>٣٠ دقيقة</option>
            </select>
          </label>
          <button class="btn small ok" type="submit">حفظ الإعدادات</button>
          <span class="min" id="fp-cfg-msg"></span>
        </div>
      </form>
    </div>`;
  }
  function bindParentPanel(){
    const f = document.getElementById('fp-baby-cfg');
    if(!f) return;
    f.onsubmit = e=>{
      e.preventDefault();
      const fd = new FormData(f);
      const name = String(fd.get('bname')||'').trim() || 'الصغير';
      const age = String(fd.get('bage')||'').trim() || '2';
      const langMode = String(fd.get('blang')||'en-more');
      const mins = +fd.get('bmins') || 0;
      lsSet('baby-name', name); lsSet('baby-age', age); lsSet('baby-lang', langMode);
      if(typeof learners !== 'undefined'){
        learners.baby = { ...(learners.baby||{}), name, age, langMode };
        if(typeof OWN !== 'undefined' && OWN && typeof put === 'function') put('learners/baby', learners.baby);
      }
      bedtime.startSession(mins);
      const m = document.getElementById('fp-cfg-msg');
      if(m) m.textContent = 'تم الحفظ ✓';
    };
  }

  window.FP = {
    progress, mastery, bedtime, route, renderExtra,
    talentMapHtml, homeStripHtml, bindHomeStrip, parentPanelHtml, bindParentPanel
  };
  if(typeof render === 'function' && (!location.hash || location.hash === '#')) render();
})();
