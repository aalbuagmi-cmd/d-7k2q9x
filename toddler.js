/* ===== عالم الصغير الاحترافي v3 (Lingokids+ Studio Edition) =====
   - Custom Pixar/Lingokids-grade cartoon illustrations (assets/art/*.webp)
   - Natural Neural Studio TTS voices (AE.playClip) + Real Foley SFX + Music toggle
   - Tap-to-Open Treasure Chest / Mystery Prize after EVERY stage
   - Cloud Wipe cinematic transition between stages
   - Zero-Text Ghost Hand (appears after 3.5s inactivity, vanishes on touch)
   - Squash & Stretch + interactive sky elements + Montessori routines (Swim Bag, Calm Breathing) */
(function(){
  let TD = null;
  let T = null;
  let holdTimer = null;
  let bandTimer = null;
  let ghostTimer = null;

  fetch('toddler.json').then(r=>r.json()).then(j=>{
    TD = j;
    const h = location.hash.slice(1);
    if(toddlerRoute(h) && typeof render === 'function') render();
  }).catch(()=>{});

  function toddlerRoute(h){ return h === 'baby' || h.startsWith('b-'); }
  window.toddlerRoute = toddlerRoute;

  function babyName(){ return (typeof learners !== 'undefined' && learners.baby && learners.baby.name) || lsGet('baby-name') || 'الصغير'; }
  function babyAge(){ return (typeof learners !== 'undefined' && learners.baby && learners.baby.age) || lsGet('baby-age') || '2'; }
  function toddlerStars(){ return (window.FP && FP.progress) ? (FP.progress.get('baby').stars || 0) : +(lsGet('baby-stars') || 0); }
  function stageIdx(){ return +(lsGet('baby-stage-idx') || 0); }
  function setStageIdx(i){ lsSet('baby-stage-idx', String(Math.max(0, i))); }
  function prizes(){ try{ return JSON.parse(lsGet('baby-prizes') || '[]'); }catch(e){ return []; } }
  function addPrize(p){
    const arr = prizes();
    if(!arr.some(x=>x.em === p.em)){ arr.push(p); lsSet('baby-prizes', JSON.stringify(arr)); }
  }
  function addStar(n, topic){
    if(window.FP && FP.progress) FP.progress.addStars('baby', n || 1, topic || 'stage');
    else lsSet('baby-stars', String(toddlerStars() + (n || 1)));
  }

  function stopAll(){
    if(bandTimer){ clearInterval(bandTimer); bandTimer = null; }
    if(ghostTimer){ clearTimeout(ghostTimer); ghostTimer = null; }
    if(window.AE) AE.stopVoice();
  }

  function speakClip(clipKey, fallbackEn, fallbackAr){
    if(window.AE && clipKey) return AE.playClip(clipKey, fallbackEn, fallbackAr);
    if(typeof say === 'function' && fallbackEn) return say(fallbackEn, true, true);
    return Promise.resolve();
  }
  function sfxDo(name, arg){
    if(window.AE && AE.sfx && AE.sfx[name]) AE.sfx[name](arg);
  }

  /* --- Cloud Wipe Cinematic Transition --- */
  function cloudWipe(cb){
    const w = document.createElement('div');
    w.className = 'td-wipe';
    w.innerHTML = '<span>☁️</span><span>✨</span><span>☁️</span>';
    document.body.appendChild(w);
    sfxDo('hop');
    setTimeout(()=>{ if(cb) cb(); }, 280);
    setTimeout(()=>{ w.classList.add('out'); setTimeout(()=>w.remove(), 350); }, 520);
  }

  /* --- Zero-Text Ghost Hand (shows after 3.5s if child hasn't touched yet) --- */
  function scheduleGhostHand(container, mode){
    clearTimeout(ghostTimer);
    if(!container) return;
    let touched = false;
    const hide = ()=>{
      touched = true; clearTimeout(ghostTimer);
      const old = container.querySelector('.td-ghost-hand');
      if(old) old.remove();
    };
    container.addEventListener('pointerdown', hide, { once: true });
    ghostTimer = setTimeout(()=>{
      if(touched || !document.body.contains(container)) return;
      const g = document.createElement('div');
      g.className = 'td-ghost-hand ' + (mode || 'rub');
      g.textContent = '👆';
      container.appendChild(g);
    }, 3200);
  }

  function bindKidLock(btn, targetHash){
    if(!btn) return;
    const clear = ()=>{ clearTimeout(holdTimer); btn.classList.remove('holding'); };
    btn.onpointerdown = e=>{
      e.preventDefault(); btn.classList.add('holding'); clearTimeout(holdTimer);
      holdTimer = setTimeout(()=>{ btn.classList.remove('holding'); stopAll(); hush(); T = null; cloudWipe(()=>{ location.hash = targetHash || ''; }); }, 1000);
    };
    btn.onpointerup = clear; btn.onpointerleave = clear; btn.onpointercancel = clear;
  }

  function worldCardVisual(w){
    if(w.img) return `<img src="${esc(w.img)}" alt="${esc(w.en)}" class="td-card-img" loading="lazy">`;
    const svgs = {
      trace:`<svg viewBox="0 0 180 110" class="td-svg"><path d="M40 88 L76 22 L112 88 M54 64 L98 64" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-dasharray="10 12"/><circle cx="76" cy="22" r="12" fill="#ffd43b"/><text x="132" y="72" font-size="42">✏️</text></svg>`,
      color:`<svg viewBox="0 0 180 110" class="td-svg"><circle cx="54" cy="56" r="24" fill="#ffca3a"/><circle cx="96" cy="46" r="24" fill="#ff595e"/><circle cx="130" cy="66" r="22" fill="#4dabf7"/><text x="68" y="86" font-size="40">🎨</text></svg>`,
      instruments:`<svg viewBox="0 0 180 110" class="td-svg"><rect x="24" y="28" width="18" height="62" rx="9" fill="#ff595e"/><rect x="48" y="34" width="18" height="56" rx="9" fill="#ffca3a"/><rect x="72" y="40" width="18" height="50" rx="9" fill="#8ac926"/><rect x="96" y="46" width="18" height="44" rx="9" fill="#1982c4"/><text x="124" y="76" font-size="44">🥁</text></svg>`,
      bedtime:`<svg viewBox="0 0 180 110" class="td-svg"><path d="M84 20 A32 32 0 1 0 118 76 A24 24 0 1 1 84 20 Z" fill="#ffe066"/><circle cx="42" cy="36" r="5" fill="#fff"/><circle cx="136" cy="34" r="6" fill="#ffd43b"/><text x="120" y="86" font-size="32">🫧</text></svg>`
    };
    return svgs[w.id] || '';
  }

  /* --- Router --- */
  function toddlerRender(h){
    stopAll(); hush(); T = null;
    if(typeof micOff === 'function') micOff();
    if(!TD){ app.innerHTML = `<div class="td-shell"><div class="td-wrap"><p class="td-load">Loading PlayWorld… ✨</p></div></div>`; return; }
    if(h === 'baby') return renderHub();
    if(h === 'b-parents') return renderParentsTab();
    if(h === 'b-garden') return renderGarden();
    if(h === 'b-journey' || h === 'b-adventure') return launchStage(stageIdx() % TD.stages.length, true);
    if(h.startsWith('b-st-')){
      const idx = TD.stages.findIndex(s=>s.id === h.slice(5));
      return launchStage(idx >= 0 ? idx : 0, true);
    }
    const wid = h.slice(2);
    const list = TD.stages.filter(s=>s.world === wid);
    if(list.length) return launchStage(TD.stages.indexOf(list[0]), false, wid);
    location.hash = 'baby';
  }
  window.toddlerRender = toddlerRender;

  /* --- Main Studio Hub --- */
  function renderHub(){
    const name = babyName(), age = babyAge(), stars = toddlerStars();
    const cur = stageIdx() % TD.stages.length;
    const curSt = TD.stages[cur];
    const calm = document.body.classList.contains('bedtime');
    const musOn = window.AE && AE.musicOn();
    const myPrizes = prizes();

    app.innerHTML = `<div class="td-shell${calm ? ' calm' : ''}">
      <div class="td-sky-toys">
        <button class="td-sky-toy" id="td-sun-toy" aria-label="الشمس">☀️</button>
        <button class="td-sky-toy" id="td-cloud-toy" aria-label="الغيمة">☁️</button>
      </div>
      <div class="td-wrap">
        <header class="td-bar">
          <button class="td-lock" id="td-home-lock"><span class="td-ring"></span><span>🏠</span><small>اضغط مطولاً</small></button>
          <div class="td-brand" dir="ltr">
            <button class="td-mascot-btn" id="td-mascot-btn" aria-label="باندا">
              <img src="assets/art/panda.webp" alt="Panda" class="td-mascot-img">
            </button>
            <div><b>PlayWorld</b><small>Made with ❤️ for ${esc(name)}, ${esc(age)} yrs</small></div>
          </div>
          <div class="td-actions">
            <a class="td-pill star" href="#b-garden">⭐ <b>${arD(stars)}</b></a>
            <button class="td-pill" id="td-mus-btn" aria-label="الموسيقى">${musOn ? '🎵' : '🔇'}</button>
            <button class="td-pill moon" id="td-calm-btn" aria-label="وضع النوم">${calm ? '☀️' : '🌙'}</button>
            <a class="td-pill parent" href="#b-parents">👨‍👩‍👦 <small>الوالدين</small></a>
          </div>
        </header>

        <section class="td-hero">
          <div class="td-hero-txt">
            <span class="td-stage-pill">🗺️ المرحلة ${arD(cur + 1)} من ${arD(TD.stages.length)}</span>
            <h1 dir="ltr">${esc(curSt.title)}</h1>
            <p>${esc(curSt.ar)} — أكمل المرحلة وافتح صندوق الكنز لتنتقل للمرحلة التالية!</p>
          </div>
          <button class="td-cta" id="td-play-now" dir="ltr"><span>▶</span><b>Play Stage ${cur + 1}!</b></button>
        </section>

        <div class="td-map-strip">
          ${TD.stages.map((s, i)=>{
            const st = i < cur ? 'done' : i === cur ? 'now' : '';
            const em = s.type==='clean'?'🚿':s.type==='trace'?'✏️':s.type==='cook'?'🥗':s.type==='recycle'?'♻️':s.type==='color'?'🎨':s.type==='band'?'🥁':s.type==='pack'?'🏊':s.type==='breathe'?'🫧':'🌙';
            return `<a class="td-node ${st}" href="#b-st-${esc(s.id)}">${i===cur?'<img src="assets/art/panda.webp" class="td-node-panda" alt="">':''}<span>${em}</span><b>${arD(i+1)}</b></a>`;
          }).join('')}
        </div>

        <h2 class="td-sec-title" dir="ltr"><span>✨ Worlds to Play</span><small dir="rtl">أو اختر عالماً مباشرة</small></h2>
        <div class="td-grid">
          ${TD.worlds.map(w=>`
            <a class="td-card" href="#b-${esc(w.id)}" style="--cbg:${w.bg}">
              ${w.badge ? `<span class="td-badge" dir="ltr">${esc(w.badge)}</span>` : ''}
              <div class="td-art">${worldCardVisual(w)}</div>
              <div class="td-card-lbl"><b dir="ltr">${esc(w.en)}</b><small>${esc(w.ar)}</small></div>
            </a>`).join('')}
        </div>

        <section class="td-garden-preview">
          <div class="td-gp-head"><b>🎁 غرفة جوائز وحديقة ${esc(name)} (${arD(myPrizes.length)} هدية · ⭐ ${arD(stars)})</b><a href="#b-garden">افتح الغرفة والحديقة ▶</a></div>
          <div class="td-gp-row">
            ${myPrizes.map(p=>`<button class="td-gp-item on" data-gitem="${esc(p.en)}"><span>${p.em}</span></button>`).join('')}
            ${TD.garden.map(g=>{
              const ok = stars >= g.stars;
              return `<button class="td-gp-item${ok?' on':''}" data-gitem="${esc(g.en)}" ${ok?'':'disabled'}>${ok && g.img ? `<img src="${esc(g.img)}" alt="" class="td-mini-img">` : `<span>${ok?g.em:'🔒'}</span>`}</button>`;
            }).join('')}
          </div>
        </section>
      </div>
    </div>`;

    bindKidLock(document.getElementById('td-home-lock'), '');
    document.getElementById('td-play-now').onclick = ()=>cloudWipe(()=>{ location.hash = 'b-journey'; });
    document.getElementById('td-mascot-btn').onclick = (e)=>{
      e.currentTarget.classList.remove('squash'); void e.currentTarget.offsetWidth; e.currentTarget.classList.add('squash');
      sfxDo('hop'); speakClip('hi_play', "Hi friend! Let's play!");
    };
    document.getElementById('td-sun-toy').onclick = (e)=>{ e.currentTarget.classList.toggle('spin'); sfxDo('cheer'); if(typeof burst==='function') burst('☀️'); };
    document.getElementById('td-cloud-toy').onclick = ()=>{ sfxDo('bubble'); if(typeof burst==='function') burst('💧'); };
    document.getElementById('td-mus-btn').onclick = ()=>{ if(window.AE){ AE.setMusic(!AE.musicOn()); renderHub(); } };
    document.getElementById('td-calm-btn').onclick = ()=>{ if(window.FP && FP.bedtime) FP.bedtime.toggle(); else document.body.classList.toggle('bedtime'); renderHub(); };
    app.querySelectorAll('[data-gitem]').forEach(b=>b.onclick=()=>{ sfxDo('hop'); b.classList.remove('squash'); void b.offsetWidth; b.classList.add('squash'); if(typeof say==='function') say(b.dataset.gitem + '!', true, true); });
  }

  /* --- Living Garden & Toy Prize Room --- */
  function renderGarden(){
    const name = babyName(), stars = toddlerStars(), myPrizes = prizes();
    app.innerHTML = `<div class="td-shell"><div class="td-wrap">
      <header class="td-bar"><a class="td-pill" href="#baby">← رجوع</a><div class="td-brand"><b>🌱 حديقة وجوائز ${esc(name)}</b></div><span class="td-pill star">⭐ <b>${arD(stars)}</b></span></header>
      ${myPrizes.length ? `<div class="td-garden-preview" style="margin-top:0;margin-bottom:16px">
        <div class="td-gp-head"><b>🎁 هدايا صندوق الكنز (${arD(myPrizes.length)})</b></div>
        <div class="td-meadow">${myPrizes.map(p=>`<button class="td-creature live" data-en="${esc(p.en)}"><span class="em">${p.em}</span><b dir="ltr">${esc(p.en)}</b><small>${esc(p.ar)}</small></button>`).join('')}</div>
      </div>`:''}
      <div class="td-garden-stage" style="background:url('assets/art/park.webp') center/cover no-repeat">
        <div class="td-meadow">${TD.garden.map((g,i)=>{
          const ok = stars >= g.stars;
          return `<button class="td-creature${ok?' live':' locked'}" style="--d:${(i%4)*0.35}s" data-en="${esc(g.en)}" ${ok?'':'disabled'}>
            ${ok && g.img ? `<img src="${esc(g.img)}" alt="" class="td-crea-img">` : `<span class="em">${ok?g.em:'🥚'}</span>`}
            <b dir="ltr">${ok?esc(g.en):'⭐ '+g.stars}</b><small>${ok?esc(g.ar):'قريباً'}</small></button>`;
        }).join('')}</div></div>
    </div></div>`;
    app.querySelectorAll('.td-creature.live').forEach(b=>b.onclick=()=>{ sfxDo('hop'); b.classList.remove('squash'); void b.offsetWidth; b.classList.add('squash'); if(typeof burst==='function') burst('✨'); if(typeof say==='function') say(b.dataset.en+'!',true,true); });
  }

  function renderParentsTab(){
    const name = babyName();
    app.innerHTML = `<div class="td-shell parents-mode"><div class="td-wrap">
      <header class="td-bar"><a class="td-pill" href="#baby">← عودة لألعاب ${esc(name)}</a><div class="td-brand"><b>👨‍👩‍👦 PlayTogether وأفكار الوالدين</b></div><a class="td-pill" href="#">🏠 البيت</a></header>
      <div class="td-pbox"><h2>🤝 أفكار لعب مشترك (عمر سنتين فأكثر)</h2>
        <div class="ideas">${TD.coplay.map(c=>`<article class="idea"><div class="ih"><span class="em">${c.em}</span><b>${esc(c.t)}</b></div><p>${esc(c.how)}</p><div class="enlist">${c.en.map(s=>`<button class="say" data-tsay="${esc(s)}" dir="ltr">🔊 ${esc(s)}</button>`).join('')}</div></article>`).join('')}</div></div>
      <div class="td-pbox" id="td-legacy-baby"></div>
    </div></div>`;
    app.querySelectorAll('[data-tsay]').forEach(b=>b.onclick=()=>say(b.dataset.tsay, true, true));
    if(typeof BABY !== 'undefined' && BABY && BABY.stages){
      const box = document.getElementById('td-legacy-baby');
      const stId = (learners.baby && learners.baby.stage) || lsGet('baby-stage') || '0-3';
      const st = BABY.stages.find(s=>s.id === stId) || BABY.stages[0];
      box.innerHTML = `<h2>👶 دليل الوالدين للرضيع (٠–١٨ شهراً)</h2><p class="tip">${esc(BABY.note)}</p>
        <div class="stages">${BABY.stages.map(s=>`<button class="chip${s===st?' on':''}" data-pstage="${s.id}">${esc(s.label)}</button>`).join('')}</div>
        <div class="ideas">${st.ideas.map(it=>`<article class="idea"><div class="ih"><span class="em">${it.em}</span><b>${esc(it.t)}</b></div><p>${esc(it.how)}</p><div class="enlist">${it.en.map(s=>`<button class="say" data-tsay="${esc(s)}" dir="ltr">🔊 ${esc(s)}</button>`).join('')}</div></article>`).join('')}</div>`;
      box.querySelectorAll('[data-tsay]').forEach(b=>b.onclick=()=>say(b.dataset.tsay, true, true));
      box.querySelectorAll('[data-pstage]').forEach(b=>b.onclick=()=>{ lsSet('baby-stage', b.dataset.pstage); renderParentsTab(); });
    }
  }

  /* --- Stage Launcher --- */
  function launchStage(idx, isJourney, filterWorld){
    stopAll();
    const st = TD.stages[idx % TD.stages.length];
    T = { idx: idx % TD.stages.length, st, isJourney: !!isJourney, filterWorld: filterWorld || null, done: false };
    const calm = st.type === 'bedtime' || st.type === 'breathe' || document.body.classList.contains('bedtime');
    const musOn = window.AE && AE.musicOn();
    app.innerHTML = `<div class="td-shell td-game${calm ? ' calm' : ''}">
      <div class="td-wrap">
        <header class="td-bar">
          <button class="td-lock" id="td-back-lock"><span class="td-ring"></span><span>✕</span><small>اضغط مطولاً</small></button>
          <div class="td-stage-hdr"><span class="td-stage-pill">المرحلة ${arD(T.idx + 1)} / ${arD(TD.stages.length)}</span><b dir="ltr">${esc(st.title)}</b></div>
          <div style="display:flex;gap:6px">
            <button class="td-pill" id="td-gm-mus">${musOn ? '🎵' : '🔇'}</button>
            <button class="td-pill hear" id="td-hear-btn">🔊</button>
          </div>
        </header>
        <div class="td-stage" id="td-stage"></div>
      </div>
    </div>`;
    bindKidLock(document.getElementById('td-back-lock'), 'baby');
    document.getElementById('td-gm-mus').onclick = (e)=>{ if(window.AE){ AE.setMusic(!AE.musicOn()); e.currentTarget.textContent = AE.musicOn() ? '🎵' : '🔇'; } };
    const el = document.getElementById('td-stage');
    if(st.type === 'clean') mountCleanGame(el, st);
    else if(st.type === 'trace') mountTraceGame(el, st);
    else if(st.type === 'cook') mountCookGame(el, st);
    else if(st.type === 'recycle') mountRecycleGame(el, st);
    else if(st.type === 'pack') mountPackGame(el, st);
    else if(st.type === 'color') mountColorGame(el, st);
    else if(st.type === 'band') mountBandGame(el, st);
    else if(st.type === 'breathe') mountBreatheGame(el, st);
    else if(st.type === 'bedtime') mountBedtimeGame(el, st);
  }

  function nextStageIdx(){
    if(T.filterWorld){
      const all = TD.stages.map((s,i)=>({s,i})).filter(x=>x.s.world === T.filterWorld);
      const pos = all.findIndex(x=>x.i === T.idx);
      if(pos >= 0 && pos < all.length - 1) return all[pos + 1].i;
    }
    return (T.idx + 1) % TD.stages.length;
  }

  /* =========================================================================
     TAP-TO-OPEN TREASURE CHEST REWARD -> ANIMATED MAP HOP -> NEXT STAGE!
     ========================================================================= */
  function completeStage(clipKey, msgEn, msgAr){
    if(T.done) return;
    T.done = true; stopAll();
    addStar(1, T.st.world);
    const nxt = nextStageIdx();
    if(T.idx >= stageIdx()) setStageIdx(nxt);
    const nextSt = TD.stages[nxt];
    const prize = TD.prizes[(T.idx + toddlerStars()) % TD.prizes.length];
    const el = document.getElementById('td-stage');
    if(!el) return;

    let taps = 0;
    el.innerHTML = `<div class="td-chest-scene">
      <h2 dir="ltr">Tap the Treasure Chest! ✨</h2>
      <p>اضغط على صندوق الكنز ٣ مرات لتفتح هديتك!</p>
      <button class="td-chest-btn" id="td-chest-btn">
        <img src="assets/art/chest.webp" alt="Treasure Chest" class="td-chest-img">
        <span class="td-chest-taps" id="td-ctaps">⭐ ⭐ ⭐</span>
      </button>
    </div>`;
    speakClip('open_chest', 'Tap the treasure chest to open your surprise!');
    scheduleGhostHand(el, 'tap');

    document.getElementById('td-chest-btn').onclick = (e)=>{
      taps++;
      const btn = e.currentTarget;
      btn.classList.remove('chest-shake'); void btn.offsetWidth; btn.classList.add('chest-shake');
      sfxDo('chestTap', taps);
      if(typeof burst === 'function') burst('✨');
      if(taps >= 3){
        addPrize(prize);
        sfxDo('chestOpen');
        if(typeof confetti === 'function') confetti(140);
        speakClip('surprise', 'Ta-da! Look at your new prize!');
        el.innerHTML = `<div class="td-win">
          <div class="td-prize-pop"><span>${prize.em}</span></div>
          <h2 dir="ltr">${esc(prize.en)}! 🎉</h2>
          <p>${esc(msgAr || 'هدية جديدة أُضيفت لغرفتك!')} (${esc(prize.ar)})</p>
          <div class="td-hop-track">
            <span class="td-ht-node done">${arD(T.idx+1)}</span>
            <span class="td-ht-line"><img src="assets/art/panda.webp" class="td-hop-panda" alt=""></span>
            <span class="td-ht-node next">${arD(nxt+1)}</span>
          </div>
          <div class="td-win-row">
            <button class="td-cta" id="td-go-next" dir="ltr">▶ Next: ${esc(nextSt.title)}</button>
            <a class="td-pill big star" href="#b-garden">🎁 هداياي</a>
          </div>
        </div>`;
        document.getElementById('td-go-next').onclick = ()=>cloudWipe(()=>launchStage(nxt, T.isJourney, T.filterWorld));
      }
    };
  }

  /* === ENGINE 1: BATH + SHOWER + FEED REAL CARTOON PETS === */
  function mountCleanGame(el, st){
    const t = st.target;
    el.innerHTML = `
      <div class="td-prompt"><b dir="ltr">Rub to Wash! ${t.tool}</b><small>امسح الطين بإصبعك لتنظيف ${esc(st.ar)}</small></div>
      <div class="td-progbar"><i id="td-clean-bar" style="width:0%"></i></div>
      <div class="td-canvas-box" id="td-clean-wrap" style="background:${t.bg}">
        ${t.img ? `<img src="${esc(t.img)}" alt="" class="td-pet-art" id="td-under-hero">` : `<div class="td-under-hero" id="td-under-hero">${t.em}</div>`}
        <canvas id="td-clean-cv" width="460" height="360"></canvas>
      </div>`;
    document.getElementById('td-hear-btn').onclick = ()=>speakClip(st.clip || 'wash_mud', 'Rub with your finger to clean!');
    speakClip(st.clip || 'wash_mud', 'Rub with your finger to wash it clean!');
    scheduleGhostHand(document.getElementById('td-clean-wrap'), 'rub');

    const cv = document.getElementById('td-clean-cv'), g = cv.getContext('2d');
    const spots = [];
    for(let i=0;i<24;i++){
      const x = 90 + Math.random()*280, y = 65 + Math.random()*230, r = 26 + Math.random()*24;
      spots.push({x, y, r, clean: false});
      g.fillStyle = t.dirt; g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.arc(x+5, y+5, r*0.6, 0, Math.PI*2); g.fill();
    }
    let rubbing = false, cleaned = 0;
    const pos = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX-r.left)*460/r.width, (e.clientY-r.top)*360/r.height]; };
    function scrub(e){
      const [x,y] = pos(e);
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.arc(x, y, 38, 0, Math.PI*2); g.fill();
      g.globalCompositeOperation = 'source-over';
      if(Math.random() < 0.35){
        sfxDo('bubble');
        const b = document.createElement('span'); b.className='td-soap-bub'; b.textContent='🫧';
        b.style.left=(x/460*100)+'%'; b.style.top=(y/360*100)+'%';
        cv.parentElement.appendChild(b); setTimeout(()=>b.remove(), 650);
      }
      spots.forEach(s=>{ if(!s.clean && Math.hypot(s.x-x, s.y-y) < s.r+28){ s.clean=true; cleaned++; } });
      const pct = Math.min(100, Math.round((cleaned/spots.length)*100));
      const bar = document.getElementById('td-clean-bar'); if(bar) bar.style.width = pct + '%';
      if(pct >= 88 && !T.done){
        g.clearRect(0,0,460,360); if(bar) bar.style.width='100%';
        const h = document.getElementById('td-under-hero'); if(h) h.classList.add('sparkle','squash');
        if(t.shower || t.food) setTimeout(()=>mountShowerAndFeed(el, st), 550);
        else setTimeout(()=>completeStage('clean_happy', t.cleanWord, t.cleanAr), 600);
      }
    }
    cv.onpointerdown = e=>{ rubbing=true; cv.setPointerCapture(e.pointerId); scrub(e); };
    cv.onpointermove = e=>{ if(rubbing) scrub(e); };
    cv.onpointerup = ()=>{ rubbing=false; };
  }

  function mountShowerAndFeed(el, st){
    const t = st.target; let rinsed = 0, bites = 0;
    function drawShower(){
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Tap the Shower to Rinse! 🚿</b><small>اضغط الدش لترويش الحيوان بالماء النظيف (${arD(rinsed)}/٣)</small></div>
        <div class="td-canvas-box" id="td-sh-wrap" style="background:${t.bg}">
          ${t.img ? `<img src="${esc(t.img)}" alt="" class="td-pet-art sparkle" id="td-rinse-hero">` : `<div class="td-under-hero sparkle">${t.em}</div>`}
          <button class="td-shower-btn" id="td-shower-btn">🚿</button>
        </div>`;
      speakClip('shower_rinse', 'Splash splash! Tap the shower to rinse!');
      document.getElementById('td-shower-btn').onclick = ()=>{
        rinsed++; sfxDo('shower');
        const pet = document.getElementById('td-rinse-hero');
        if(pet){ pet.classList.remove('squash'); void pet.offsetWidth; pet.classList.add('squash'); }
        for(let i=0;i<6;i++){
          const d = document.createElement('span'); d.className='td-soap-bub'; d.textContent='💧';
          d.style.left=(28+Math.random()*44)+'%'; d.style.top=(18+Math.random()*54)+'%';
          el.querySelector('.td-canvas-box').appendChild(d); setTimeout(()=>d.remove(), 650);
        }
        if(rinsed >= 3){
          sfxDo('cheer');
          if(t.food) setTimeout(drawFeed, 550);
          else completeStage('clean_happy', t.cleanWord, t.cleanAr);
        } else { el.querySelector('.td-prompt small').textContent = `اضغط الدش لترويش الحيوان بالماء النظيف (${arD(rinsed)}/٣)`; }
      };
    }
    function drawFeed(){
      const f = t.food;
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Feed your Clean Friend! ${f.em}</b><small>أطعمه ${esc(f.ar)} (${arD(bites)}/٣)</small></div>
        <div class="td-feed-stage">${t.img ? `<img src="${esc(t.img)}" alt="" class="td-pet-feed" id="td-pet-eat">` : `<span class="td-big-panda" id="td-pet-eat">${t.em}</span>`}</div>
        <div class="td-food-tray">${[0,1,2].map(i=>`<button class="td-food-btn${i<bites?' fed':''}" data-bite="${i}"><span class="em">${f.em}</span><b dir="ltr">${esc(f.en)}</b></button>`).join('')}</div>`;
      speakClip('feed_yummy', 'Now let us feed our clean friend! Yummy!');
      el.querySelectorAll('[data-bite]').forEach(b=>b.onclick=()=>{
        if(b.classList.contains('fed')) return;
        b.classList.add('fed'); bites++; sfxDo('crunch');
        const pet = document.getElementById('td-pet-eat');
        if(pet){ pet.classList.remove('squash'); void pet.offsetWidth; pet.classList.add('squash'); }
        if(typeof burst==='function') burst('💖');
        if(bites >= 3) setTimeout(()=>completeStage('clean_happy', t.cleanWord, 'تروّش وشبع وصار سعيد! 💖'), 550);
        else el.querySelector('.td-prompt small').textContent = `أطعمه ${esc(f.ar)} (${arD(bites)}/٣)`;
      });
    }
    drawShower();
  }

  /* === ENGINE 2: RAINBOW FINGER TRACING === */
  function mountTraceGame(el, st){
    const t = st.target;
    el.innerHTML = `
      <div class="td-prompt"><b dir="ltr">Trace ${esc(t.char)} for ${esc(t.word)}! ${t.em}</b><small>مرّر إصبعك على المسار المضيء</small></div>
      <div class="td-progbar"><i id="td-tr-bar" style="width:0%"></i></div>
      <div class="td-canvas-box trace-bg" id="td-tr-wrap">
        <canvas id="td-tr-cv" width="420" height="360"></canvas>
        <div class="td-tr-side"><span>${t.em}</span><b dir="ltr">${esc(t.word)}</b></div>
      </div>
      <div class="td-music-foot"><button class="td-pill" id="td-tr-clear">🧽 امسح</button></div>`;
    document.getElementById('td-hear-btn').onclick = ()=>speakClip(st.clip, `Trace ${t.char}!`);
    speakClip(st.clip, `Trace ${t.char}! ${t.char} is for ${t.word}!`);
    scheduleGhostHand(document.getElementById('td-tr-wrap'), 'trace');

    const cv = document.getElementById('td-tr-cv'), g = cv.getContext('2d');
    const m = document.createElement('canvas'); m.width=420; m.height=360;
    const mg = m.getContext('2d'), font = '900 265px "Readex Pro","Comic Sans MS",sans-serif';
    mg.font=font; mg.textAlign='center'; mg.textBaseline='middle'; mg.lineWidth=34; mg.lineJoin='round';
    mg.strokeText(t.char,210,192); mg.fillText(t.char,210,192);
    const D0 = mg.getImageData(0,0,420,360).data, pts=[];
    for(let y=0;y<360;y+=16) for(let x=0;x<420;x+=16) if(D0[(y*420+x)*4+3]>100) pts.push({x,y,hit:false});

    function drawGuide(){
      g.clearRect(0,0,420,360); g.font=font; g.textAlign='center'; g.textBaseline='middle';
      g.fillStyle='#ece6ff'; g.fillText(t.char,210,192);
      g.setLineDash([8,12]); g.lineWidth=6; g.strokeStyle='#7950f2'; g.strokeText(t.char,210,192); g.setLineDash([]);
      if(pts[0]){ g.fillStyle='#40c057'; g.beginPath(); g.arc(pts[0].x,pts[0].y,16,0,Math.PI*2); g.fill(); }
    }
    drawGuide();
    let drawing=false, hue=0, hits=0;
    const pos = e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*420/r.width,(e.clientY-r.top)*360/r.height]; };
    function stroke(x,y,start){
      hue=(hue+6)%360; g.strokeStyle=`hsl(${hue},92%,55%)`; g.lineWidth=34; g.lineCap='round'; g.lineJoin='round';
      if(start){ g.beginPath(); g.moveTo(x,y); } else { g.lineTo(x,y); g.stroke(); g.beginPath(); g.moveTo(x,y); }
      pts.forEach(p=>{ if(!p.hit && Math.hypot(p.x-x,p.y-y)<42){ p.hit=true; hits++; } });
      const pct = pts.length ? Math.min(100, Math.round((hits/pts.length)*100)) : 100;
      const bar = document.getElementById('td-tr-bar'); if(bar) bar.style.width = pct+'%';
      if(Math.random()<0.22 && window.AE) AE.tone(360+pct*4, 0.06, 'sine', 0.07, 0);
      if(pct >= 62 && !T.done){ if(bar) bar.style.width='100%'; setTimeout(()=>completeStage('trace_good', t.char+' is for '+t.word, `رائع! رسمت ${t.char}`), 420); }
    }
    cv.onpointerdown = e=>{ drawing=true; cv.setPointerCapture(e.pointerId); const [x,y]=pos(e); stroke(x,y,true); };
    cv.onpointermove = e=>{ if(!drawing)return; const [x,y]=pos(e); stroke(x,y,false); };
    cv.onpointerup = ()=>{ drawing=false; };
    document.getElementById('td-tr-clear').onclick = ()=>{ pts.forEach(p=>p.hit=false); hits=0; document.getElementById('td-tr-bar').style.width='0%'; drawGuide(); };
  }

  /* === ENGINE 3: COOKING KITCHEN (with real cartoon kitchen.webp) === */
  function mountCookGame(el, st){
    const items = st.target.items.slice(); let idx=0, sliced=0;
    function draw(){
      if(idx >= items.length){
        el.innerHTML = `<div class="td-cook-done">
          <img src="assets/art/panda.webp" alt="Panda" class="td-pet-feed squash">
          <div class="td-dish-big">${st.target.dish}</div>
          <button class="td-cta" id="td-feed-now" dir="ltr">🍽️ Feed Panda!</button></div>`;
        speakClip('feed_yummy', 'Yummy! Tap to feed Panda!');
        document.getElementById('td-feed-now').onclick = ()=>{ sfxDo('crunch'); completeStage('yay_amazing', 'Delicious!', 'طبخ رائع يا شيف!'); };
        return;
      }
      const it = items[idx];
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Swipe to Slice ${esc(it.en)}! 🔪</b><small>مرّر إصبعك فوق ${esc(it.en)} (${arD(idx+1)}/${arD(items.length)})</small></div>
        <div class="td-board" id="td-board" style="background:url('${esc(st.target.bgImg||'assets/art/kitchen.webp')}') center/cover no-repeat">
          <div class="td-chop-item" id="td-chop-item">${it.em}</div>
          <div class="td-slice-hint">✂️ مرّر إصبعك هنا ✂️</div>
        </div>
        <div class="td-bowl"><span>${st.target.dish}</span> ${items.slice(0,idx).map(x=>`<span>${x.em}</span>`).join('')}</div>`;
      if(idx===0) speakClip('slice_food', 'Swipe to slice!');
      scheduleGhostHand(document.getElementById('td-board'), 'rub');
      const board = document.getElementById('td-board'); let sx = null;
      const doSlice = ()=>{
        if(sliced > idx) return; sliced = idx+1; sfxDo('slice');
        const ch = document.getElementById('td-chop-item'); if(ch) ch.classList.add('sliced');
        if(typeof burst==='function') burst(it.em);
        if(typeof say==='function') say(it.en+'!',true,true);
        setTimeout(()=>{ idx++; draw(); }, 550);
      };
      board.onpointerdown = e=>{ sx = e.clientX; };
      board.onpointermove = e=>{ if(sx!==null && Math.abs(e.clientX-sx)>30){ sx=null; doSlice(); } };
      board.onclick = ()=>doSlice();
    }
    draw();
  }

  /* === ENGINE 4: PARK CLEANUP (with real park.webp background) === */
  function mountRecycleGame(el, st){
    const bins = st.target.bins, rem = st.target.items.slice(); let blooms=0, picked=null;
    function draw(){
      if(!rem.length) return completeStage('yay_amazing', 'Clean Park!', 'أحسنت! الحديقة نظيفة ومزهرة 🌸');
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Clean the Park! ♻️</b><small>اسحب أو المس القطعة ثم السلة المناسبة</small></div>
        <div class="td-park-grass" id="td-park-wrap" style="background:url('${esc(st.target.bgImg||'assets/art/park.webp')}') center/cover no-repeat">
          ${Array.from({length:blooms},()=>`<span class="td-flower">🌸</span>`).join('')}
          ${rem.map((it,i)=>`<button class="td-trash${picked===i?' picked':''}" data-ti="${i}"><span>${it.em}</span><small dir="ltr">${esc(it.en)}</small></button>`).join('')}
        </div>
        <div class="td-bins">${bins.map(b=>`<button class="td-bin" data-bin="${esc(b.id)}" style="--bc:${b.color}"><span class="em">${b.em}</span><b dir="ltr">${esc(b.en)}</b></button>`).join('')}</div>`;
      function tryDrop(ti, binId){
        const it = rem[ti]; if(!it) return;
        if(it.bin === binId){ rem.splice(ti,1); picked=null; blooms++; sfxDo('cheer'); if(typeof burst==='function') burst('🌸'); draw(); }
        else { const b = app.querySelector(`.td-bin[data-bin="${it.bin}"]`); if(b) b.classList.add('glow'); sfxDo('hop'); }
      }
      app.querySelectorAll('.td-trash').forEach(btn=>{
        const ti = +btn.dataset.ti;
        btn.onclick = ()=>{ picked=ti; draw(); };
        btn.onpointerdown = e=>{
          picked=ti; btn.setPointerCapture(e.pointerId); const sx=e.clientX, sy=e.clientY;
          btn.onpointermove = ev=>{ btn.style.transform=`translate(${ev.clientX-sx}px,${ev.clientY-sy}px) scale(1.18)`; btn.style.zIndex='20'; };
          btn.onpointerup = ev=>{
            btn.onpointermove=null; btn.style.transform=''; btn.style.zIndex='';
            const hit = [...app.querySelectorAll('.td-bin')].find(b=>{ const r=b.getBoundingClientRect(); return ev.clientX>=r.left-20&&ev.clientX<=r.right+20&&ev.clientY>=r.top-20&&ev.clientY<=r.bottom+20; });
            if(hit) tryDrop(ti, hit.dataset.bin);
          };
        };
      });
      app.querySelectorAll('.td-bin').forEach(b=>b.onclick=()=>{ if(picked!==null) tryDrop(picked, b.dataset.bin); });
    }
    speakClip('clean_park', 'Clean the park!');
    draw();
  }

  /* === ENGINE 5: PACK THE SWIM BAG (Montessori Routine + pool.webp) === */
  function mountPackGame(el, st){
    const items = st.target.items, packed = [];
    const need = items.filter(x=>x.ok).length;
    function draw(){
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Pack the Swim Bag! 🏊</b><small>جهّز شنطة المسبح (${arD(packed.length)}/${arD(need)})</small></div>
        <div class="td-park-grass" style="background:url('${esc(st.target.bgImg||'assets/art/pool.webp')}') center/cover no-repeat;min-height:175px">
          <div class="td-swim-bag">🎒 ${packed.map(x=>`<span>${x}</span>`).join('')}</div>
        </div>
        <div class="td-food-tray">${items.map((it,i)=>`<button class="td-food-btn${packed.includes(it.em)?' fed':''}" data-pi="${i}"><span class="em">${it.em}</span><b dir="ltr">${esc(it.en)}</b></button>`).join('')}</div>`;
      app.querySelectorAll('[data-pi]').forEach(b=>b.onclick=()=>{
        const it = items[+b.dataset.pi];
        if(it.ok){
          if(!packed.includes(it.em)) packed.push(it.em);
          sfxDo('cheer'); if(typeof burst==='function') burst('💧');
          if(packed.length >= need) setTimeout(()=>completeStage('yay_amazing', 'Ready for the pool! 🏊', 'أحسنت! شنطة السباحة جاهزة!'), 500);
          else draw();
        } else { b.classList.add('wobble'); sfxDo('hop'); setTimeout(()=>b.classList.remove('wobble'), 450); }
      });
    }
    speakClip('pack_swim', 'Let us pack the swimming bag!');
    draw();
  }

  /* === ENGINE 6: CALM BREATHING BUBBLE (SEL + Swimming Breath Control) === */
  function mountBreatheGame(el, st){
    let done = 0, need = st.target.cycles || 3, running = false;
    el.innerHTML = `
      <div class="td-prompt calm"><b dir="ltr">Calm Breathing Bubble 🫧</b><small>اضغط على الفقاعة وخذ نفساً هادئاً (${arD(done)}/${arD(need)})</small></div>
      <button class="td-breathe-orb" id="td-b-orb"><span id="td-b-txt">اضغط هنا<br>🫧</span></button>`;
    speakClip('breathe_calm', 'Breathe in slowly and blow a big calm bubble!');
    document.getElementById('td-b-orb').onclick = (e)=>{
      if(running) return; running = true;
      const orb = e.currentTarget, txt = document.getElementById('td-b-txt');
      orb.classList.add('inhale'); txt.innerHTML = 'شهيق…<br>Breathe in';
      if(window.AE) AE.tone(330, 2.2, 'sine', 0.08, 0);
      setTimeout(()=>{
        orb.classList.remove('inhale'); orb.classList.add('exhale'); txt.innerHTML = 'زفير 🫧<br>Blow out';
        sfxDo('bubble');
        setTimeout(()=>{
          orb.classList.remove('exhale'); running = false; done++;
          el.querySelector('.td-prompt small').textContent = `اضغط على الفقاعة وخذ نفساً هادئاً (${arD(done)}/${arD(need)})`;
          if(done >= need) completeStage('sweet_dreams', 'So calm and relaxed!', 'ممتاز! نفس هادئ وبطل في السباحة! 🫧');
          else txt.innerHTML = 'مرة أخرى<br>🫧';
        }, 2400);
      }, 2400);
    };
  }

  /* === ENGINE 7: MAGIC COLORING === */
  function mountColorGame(el, st){
    const t = st.target, colors = ['#ff595e','#ff922b','#ffca3a','#51cf66','#339af0','#9b5de5','rainbow'];
    let activeColor = 'rainbow', hue = 0;
    el.innerHTML = `
      <div class="td-prompt"><b dir="ltr">Magic Paint: ${esc(t.en)}! ${t.em}</b><small>لوّن بإصبعك بالفرشاة السحرية</small></div>
      <div class="td-canvas-box trace-bg" id="td-art-wrap"><div class="td-color-bg">${t.em}</div><canvas id="td-art-cv" width="460" height="330"></canvas></div>
      <div class="td-palette">
        ${colors.map(c=>`<button class="td-swatch${c===activeColor?' on':''}" data-c="${c}" style="background:${c==='rainbow'?'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)':c}">${c==='rainbow'?'🌈':''}</button>`).join('')}
        <button class="td-pill" id="td-art-clear">🧽</button>
        <button class="td-cta small" id="td-art-done" dir="ltr">⭐ Finish!</button>
      </div>`;
    speakClip('magic_paint', 'Let us paint with magic colors!');
    scheduleGhostHand(document.getElementById('td-art-wrap'), 'rub');
    const cv = document.getElementById('td-art-cv'), g = cv.getContext('2d'); let on=false;
    const pos = e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*460/r.width,(e.clientY-r.top)*330/r.height]; };
    cv.onpointerdown = e=>{ on=true; cv.setPointerCapture(e.pointerId); const [x,y]=pos(e); g.beginPath(); g.moveTo(x,y); };
    cv.onpointermove = e=>{ if(!on)return; const [x,y]=pos(e); hue=(hue+5)%360; g.strokeStyle=activeColor==='rainbow'?`hsl(${hue},95%,56%)`:activeColor; g.lineWidth=24; g.lineCap='round'; g.lineTo(x,y); g.stroke(); g.beginPath(); g.moveTo(x,y); };
    cv.onpointerup = ()=>{ on=false; };
    app.querySelectorAll('.td-swatch').forEach(b=>b.onclick=()=>{ activeColor=b.dataset.c; app.querySelectorAll('.td-swatch').forEach(x=>x.classList.toggle('on',x===b)); sfxDo('bubble'); });
    document.getElementById('td-art-clear').onclick = ()=>g.clearRect(0,0,460,330);
    document.getElementById('td-art-done').onclick = ()=>completeStage('yay_amazing', 'Beautiful art!', 'رسمة رائعة يا فنان! 🎨');
  }

  /* === ENGINE 8: ANIMAL MUSIC BAND === */
  function mountBandGame(el, st){
    const players = [
      {img:'assets/art/panda.webp', inst:'🥁', en:'Panda Drum', on:true, fn:(s)=>{ if(s%2===0 && window.AE) AE.tone(130,0.12,'triangle',0.28,0); }},
      {img:'assets/art/puppy.webp', inst:'🎹', en:'Puppy Piano', on:false, fn:(s)=>{ if(window.AE) AE.tone([523,659,784,659][s%4],0.16,'sine',0.2,0); }},
      {img:'assets/art/elephant.webp', inst:'🎺', en:'Elephant Horn', on:false, fn:(s)=>{ if(s%2===1 && window.AE) AE.tone(240,0.2,'triangle',0.15,0); }},
      {img:'assets/art/kitty.webp', inst:'🔔', en:'Kitty Bell', on:false, fn:(s)=>{ if(s%4===3 && window.AE) AE.tone(1046,0.25,'sine',0.14,0); }}
    ];
    let step = 0;
    el.innerHTML = `
      <div class="td-prompt"><b dir="ltr">Tap the Animals to Play! 🎵</b><small>اضغط على كل حيوان ليبدأ العزف مع الفرقة!</small></div>
      <div class="td-band-row">${players.map((p,i)=>`<button class="td-musician${p.on?' playing':''}" data-mi="${i}">
        <img src="${esc(p.img)}" alt="" class="td-band-img"><span class="inst">${p.inst}</span><b dir="ltr">${esc(p.en)}</b></button>`).join('')}</div>
      <div class="td-music-foot"><button class="td-cta small" id="td-band-done" dir="ltr">⭐ Open Prize!</button></div>`;
    speakClip('music_band', 'Tap the animals to play music!');
    bandTimer = setInterval(()=>{
      players.forEach((p,i)=>{ if(p.on){ p.fn(step); const btn=app.querySelector(`.td-musician[data-mi="${i}"]`); if(btn){ btn.classList.remove('beat'); void btn.offsetWidth; btn.classList.add('beat'); } } });
      step++;
    }, 420);
    app.querySelectorAll('.td-musician').forEach(b=>b.onclick=()=>{ const p=players[+b.dataset.mi]; p.on=!p.on; b.classList.toggle('playing',p.on); sfxDo('hop'); });
    document.getElementById('td-band-done').onclick = ()=>completeStage('superstar', 'Best band ever!', 'رائع! أجمل فرقة موسيقية! 🎵');
  }

  /* === ENGINE 9: GOODNIGHT STARS === */
  function mountBedtimeGame(el, st){
    if(window.FP && FP.bedtime && !FP.bedtime.isOn()) FP.bedtime.set(true);
    const friends = st.target.friends; let asleep = 0;
    el.innerHTML = `<div class="td-night-sky">
      <div class="td-prompt calm"><b dir="ltr">Tap each friend to say Goodnight 🌙</b><small>المس كل صديق لتقول له: تصبح على خير</small></div>
      <div class="td-night-grid">${friends.map((f,i)=>`<button class="td-sleep-btn" data-fi="${i}"><span class="em">${f.em}</span><b dir="ltr">${esc(f.en)}</b><small>${esc(f.ar)}</small></button>`).join('')}</div>
      <p class="td-dua">🌙 «بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا»</p></div>`;
    speakClip('goodnight', 'Tap each friend to say goodnight.');
    app.querySelectorAll('.td-sleep-btn').forEach(b=>b.onclick=()=>{
      if(b.classList.contains('asleep')) return;
      const f = friends[+b.dataset.fi]; b.classList.add('asleep');
      if(window.AE) AE.tone(392+asleep*40, 0.7, 'sine', 0.12, 0);
      asleep++;
      if(typeof say==='function') say(f.en, true, true);
      if(asleep >= friends.length) setTimeout(()=>completeStage('sweet_dreams', 'Sweet dreams!', 'تصبح على خير، نوم العافية! 🌙'), 1200);
    });
  }
})();
