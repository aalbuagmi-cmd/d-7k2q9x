/* ===== عالم الصغير المتطور (Lingokids+ HTML5 Canvas 2D Tactile Engine) =====
   Continuous 20-stage journey ("يطلع من مرحلة يدخل مرحلة") + World Cards.
   ZERO boring quiz buttons! 100% hands-on finger play:
   - Clean & Wash Canvas (real scrub-away mud/dirt with soap bubbles!)
   - Rainbow Finger Tracing Canvas (ABC, 123, Arabic, Shapes with sparkle trail & live reveal!)
   - Swipe-to-Slice & Cook Kitchen (swipe to chop fruit/veggies, stir, feed cheering character!)
   - Real Drag-and-Drop Park/Ocean Cleanup (drag trash into smiling bins -> flowers bloom!)
   - Magic Coloring & Sticker Canvas (crayon/rainbow brush + bouncing talking stickers!)
   - Interactive Animal Music Band (toggle live looping instruments + rainbow xylophone!)
   - Weather Dress-Up & Goodnight Stars Bedtime Ritual. */
(function(){
  let TD = null;
  let T = null;
  let tAudio = null;
  let holdTimer = null;
  let bandTimer = null;

  fetch('toddler.json').then(r=>r.json()).then(j=>{
    TD = j;
    const h = location.hash.slice(1);
    if(toddlerRoute(h) && typeof render === 'function') render();
  }).catch(()=>{});

  function toddlerRoute(h){ return h === 'baby' || h.startsWith('b-'); }
  window.toddlerRoute = toddlerRoute;

  function babyName(){ return (typeof learners !== 'undefined' && learners.baby && learners.baby.name) || lsGet('baby-name') || 'الصغير'; }
  function babyAge(){ return (typeof learners !== 'undefined' && learners.baby && learners.baby.age) || lsGet('baby-age') || '2'; }
  function langMode(){ return (typeof learners !== 'undefined' && learners.baby && learners.baby.langMode) || lsGet('baby-lang') || 'en-more'; }
  function toddlerStars(){ return (window.FP && FP.progress) ? (FP.progress.get('baby').stars || 0) : +(lsGet('baby-stars') || 0); }
  function stageIdx(){ return +(lsGet('baby-stage-idx') || 0); }
  function setStageIdx(i){ lsSet('baby-stage-idx', String(Math.max(0, i))); }
  function addStar(n, topic){
    if(window.FP && FP.progress) FP.progress.addStars('baby', n || 1, topic || 'stage');
    else lsSet('baby-stars', String(toddlerStars() + (n || 1)));
  }

  /* --- 0ms Web Audio Synthesizer --- */
  function getCtx(){
    try{
      if(!tAudio) tAudio = new (window.AudioContext || window.webkitAudioContext)();
      if(tAudio.state === 'suspended') tAudio.resume();
      return tAudio;
    }catch(e){ return null; }
  }
  function tone(freq, dur, type, vol, delay){
    const c = getCtx(); if(!c) return;
    try{
      const now = c.currentTime + (delay || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + (dur || 0.28));
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + (dur || 0.3));
    }catch(e){}
  }
  function playBubble(){ tone(520 + Math.random()*380, 0.09, 'sine', 0.14, 0); }
  function playSlice(){ tone(900, 0.07, 'sawtooth', 0.12, 0); tone(420, 0.09, 'triangle', 0.15, 0.05); }
  function playCheer(){
    if(document.body.classList.contains('bedtime')){ tone(392, 0.6, 'sine', 0.12, 0); tone(523, 0.7, 'sine', 0.12, 0.2); return; }
    [523.25, 659.25, 783.99, 1046.5].forEach((f,i)=>tone(f, 0.18, 'triangle', 0.2, i*0.09));
  }
  function stopBand(){ if(bandTimer){ clearInterval(bandTimer); bandTimer = null; } }

  function tspeak(en, ar){
    if(typeof say !== 'function') return Promise.resolve();
    if(langMode() === 'balanced' && ar){
      return say(en, true, true).then(()=>new Promise(res=>setTimeout(()=>say(ar, false, true).then(res), 180)));
    }
    return say(en, true, true);
  }

  function bindKidLock(btn, targetHash){
    if(!btn) return;
    const clear = ()=>{ clearTimeout(holdTimer); btn.classList.remove('holding'); };
    btn.onpointerdown = e=>{
      e.preventDefault(); btn.classList.add('holding'); clearTimeout(holdTimer);
      holdTimer = setTimeout(()=>{ btn.classList.remove('holding'); stopBand(); hush(); T = null; location.hash = targetHash || ''; }, 1050);
    };
    btn.onpointerup = clear; btn.onpointerleave = clear; btn.onpointercancel = clear;
  }

  function cardArt(id){
    const arts = {
      trace:`<svg viewBox="0 0 180 110" class="td-svg"><path d="M40 88 L76 22 L112 88 M54 64 L98 64" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-dasharray="10 12"/><circle cx="76" cy="22" r="12" fill="#ffd43b"/><text x="132" y="72" font-size="42">✏️</text></svg>`,
      clean:`<svg viewBox="0 0 180 110" class="td-svg"><circle cx="74" cy="60" r="34" fill="#fff" opacity=".92"/><text x="48" y="74" font-size="48">🐶</text><circle cx="122" cy="36" r="14" fill="#e7f5ff" opacity=".85"/><circle cx="142" cy="58" r="10" fill="#e7f5ff" opacity=".8"/><text x="112" y="88" font-size="38">🧽</text></svg>`,
      food:`<svg viewBox="0 0 180 110" class="td-svg"><path d="M46 74 Q90 18 134 74 Z" fill="#ffd43b" stroke="#f08c00" stroke-width="4"/><path d="M56 70 Q90 36 124 70" fill="#51cf66"/><path d="M64 70 Q90 46 116 70" fill="#ff595e"/><text x="20" y="90" font-size="34">🍉</text><text x="128" y="42" font-size="30">✨</text></svg>`,
      recycling:`<svg viewBox="0 0 180 110" class="td-svg"><rect x="28" y="44" width="46" height="52" rx="10" fill="#339af0"/><rect x="104" y="44" width="46" height="52" rx="10" fill="#fcc419"/><circle cx="44" cy="66" r="4" fill="#fff"/><circle cx="58" cy="66" r="4" fill="#fff"/><circle cx="120" cy="66" r="4" fill="#2d1b69"/><circle cx="134" cy="66" r="4" fill="#2d1b69"/><text x="74" y="38" font-size="34">🌸</text></svg>`,
      color:`<svg viewBox="0 0 180 110" class="td-svg"><circle cx="54" cy="56" r="24" fill="#ffca3a"/><circle cx="96" cy="46" r="24" fill="#ff595e"/><circle cx="130" cy="66" r="22" fill="#4dabf7"/><text x="68" y="86" font-size="40">🎨</text></svg>`,
      instruments:`<svg viewBox="0 0 180 110" class="td-svg"><rect x="24" y="28" width="18" height="62" rx="9" fill="#ff595e"/><rect x="48" y="34" width="18" height="56" rx="9" fill="#ffca3a"/><rect x="72" y="40" width="18" height="50" rx="9" fill="#8ac926"/><rect x="96" y="46" width="18" height="44" rx="9" fill="#1982c4"/><text x="124" y="76" font-size="44">🥁</text></svg>`,
      seasons:`<svg viewBox="0 0 180 110" class="td-svg"><circle cx="50" cy="40" r="20" fill="#ffd43b"/><text x="86" y="74" font-size="50">☂️</text><text x="24" y="92" font-size="30">🌧️</text></svg>`,
      bedtime:`<svg viewBox="0 0 180 110" class="td-svg"><path d="M84 20 A32 32 0 1 0 118 76 A24 24 0 1 1 84 20 Z" fill="#ffe066"/><circle cx="42" cy="36" r="5" fill="#fff"/><circle cx="136" cy="34" r="6" fill="#ffd43b"/><text x="120" y="86" font-size="32">⭐</text></svg>`
    };
    return arts[id] || '';
  }

  /* --- Router --- */
  function toddlerRender(h){
    stopBand(); hush(); T = null;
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

  /* --- Hub: Continuous Stage Journey Map + World Cards --- */
  function renderHub(){
    const name = babyName(), age = babyAge(), stars = toddlerStars();
    const cur = stageIdx() % TD.stages.length;
    const curSt = TD.stages[cur];
    const calm = document.body.classList.contains('bedtime');
    const unlocked = TD.garden.filter(g=>stars >= g.stars);

    app.innerHTML = `<div class="td-shell${calm ? ' calm' : ''}">
      <div class="td-stars-bg" aria-hidden="true"><span>✦</span><span>★</span><span>✦</span><span>★</span><span>✦</span><span>★</span></div>
      <div class="td-wrap">
        <header class="td-bar">
          <button class="td-lock" id="td-home-lock" aria-label="اضغط مطولاً للرجوع للبيت"><span class="td-ring"></span><span>🏠</span><small>اضغط مطولاً</small></button>
          <div class="td-brand" dir="ltr"><span class="td-panda">${calm ? '😴' : '🐼'}</span><div><b>PlayWorld</b><small>Made with ❤️ for ${esc(name)}, ${esc(age)} yrs</small></div></div>
          <div class="td-actions">
            <a class="td-pill star" href="#b-garden">⭐ <b>${arD(stars)}</b></a>
            <button class="td-pill moon" id="td-calm-btn">${calm ? '☀️' : '🌙'}</button>
            <a class="td-pill parent" href="#b-parents">👨‍👩‍👦 <small>الوالدين</small></a>
          </div>
        </header>

        <section class="td-hero">
          <div class="td-hero-txt">
            <span class="td-stage-pill">🗺️ المرحلة ${arD(cur + 1)} من ${arD(TD.stages.length)}</span>
            <h1 dir="ltr">${esc(curSt.title)}</h1>
            <p>${esc(curSt.ar)} — يطلع من مرحلة ويدخل اللي بعدها تلقائياً بتنوّع كامل!</p>
          </div>
          <a class="td-cta" href="#b-journey" dir="ltr"><span>▶</span><b>Play Stage ${cur + 1}!</b></a>
        </section>

        <div class="td-map-strip">
          ${TD.stages.map((s, i)=>{
            const st = i < cur ? 'done' : i === cur ? 'now' : '';
            const em = s.type==='clean'?'🧽':s.type==='trace'?'✏️':s.type==='cook'?'🥗':s.type==='recycle'?'♻️':s.type==='color'?'🎨':s.type==='band'?'🥁':s.type==='dress'?'☂️':'🌙';
            return `<a class="td-node ${st}" href="#b-st-${esc(s.id)}"><span>${em}</span><b>${arD(i+1)}</b></a>`;
          }).join('')}
        </div>

        <h2 class="td-sec-title" dir="ltr"><span>✨ Worlds to Play</span><small dir="rtl">أو اختر عالماً مباشرة</small></h2>
        <div class="td-grid">
          ${TD.worlds.map(w=>`
            <a class="td-card" href="#b-${esc(w.id)}" style="--cbg:${w.bg};--cacc:${w.accent}">
              ${w.badge ? `<span class="td-badge" dir="ltr">${esc(w.badge)}</span>` : ''}
              <div class="td-art">${cardArt(w.id)}</div>
              <div class="td-card-lbl"><b dir="ltr">${esc(w.en)}</b><small>${esc(w.ar)}</small></div>
            </a>`).join('')}
        </div>

        <section class="td-garden-preview">
          <div class="td-gp-head"><b>🌱 حديقة ${esc(name)} الحية (${arD(unlocked.length)} / ${arD(TD.garden.length)})</b><a href="#b-garden">افتح الحديقة ▶</a></div>
          <div class="td-gp-row">${TD.garden.map(g=>{
            const ok = stars >= g.stars;
            return `<button class="td-gp-item${ok?' on':''}" data-gitem="${esc(g.en)}" data-gar="${esc(g.ar)}" ${ok?'':'disabled'}><span>${ok?g.em:'🔒'}</span></button>`;
          }).join('')}</div>
        </section>
      </div>
    </div>`;

    bindKidLock(document.getElementById('td-home-lock'), '');
    const cb = document.getElementById('td-calm-btn');
    if(cb) cb.onclick = ()=>{ if(window.FP && FP.bedtime) FP.bedtime.toggle(); else document.body.classList.toggle('bedtime'); renderHub(); };
    app.querySelectorAll('[data-gitem]').forEach(b=>b.onclick=()=>{ playCheer(); b.classList.remove('td-pop'); void b.offsetWidth; b.classList.add('td-pop'); tspeak(b.dataset.gitem + '!', b.dataset.gar); });
  }

  function renderGarden(){
    const name = babyName(), stars = toddlerStars();
    app.innerHTML = `<div class="td-shell"><div class="td-wrap">
      <header class="td-bar"><a class="td-pill" href="#baby">← رجوع</a><div class="td-brand"><b>🌱 حديقة ${esc(name)} الحية</b></div><span class="td-pill star">⭐ <b>${arD(stars)}</b></span></header>
      <div class="td-garden-stage"><div class="td-sky-band">☀️ ☁️ ☁️</div>
        <div class="td-meadow">${TD.garden.map((g,i)=>{
          const ok = stars >= g.stars;
          return `<button class="td-creature${ok?' live':' locked'}" style="--d:${(i%4)*0.35}s" data-en="${esc(g.en)}" data-ar="${esc(g.ar)}" ${ok?'':'disabled'}>
            <span class="em">${ok?g.em:'🥚'}</span><b dir="ltr">${ok?esc(g.en):'⭐ '+g.stars}</b><small>${ok?esc(g.ar):'قريباً'}</small></button>`;
        }).join('')}</div></div>
    </div></div>`;
    app.querySelectorAll('.td-creature.live').forEach(b=>b.onclick=()=>{ playCheer(); if(typeof burst==='function') burst('✨'); tspeak('Hello, ' + b.dataset.en + '!', b.dataset.ar); });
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

  /* --- Stage Runner Shell --- */
  function launchStage(idx, isJourney, filterWorld){
    stopBand();
    const st = TD.stages[idx % TD.stages.length];
    T = { idx: idx % TD.stages.length, st, isJourney: !!isJourney, filterWorld: filterWorld || null, done: false };
    const calm = st.type === 'bedtime' || document.body.classList.contains('bedtime');
    app.innerHTML = `<div class="td-shell td-game${calm ? ' calm' : ''}">
      <div class="td-wrap">
        <header class="td-bar">
          <button class="td-lock" id="td-back-lock"><span class="td-ring"></span><span>✕</span><small>اضغط مطولاً</small></button>
          <div class="td-stage-hdr">
            <span class="td-stage-pill">المرحلة ${arD(T.idx + 1)} / ${arD(TD.stages.length)}</span>
            <b dir="ltr">${esc(st.title)}</b>
          </div>
          <button class="td-pill hear" id="td-hear-btn">🔊</button>
        </header>
        <div class="td-stage" id="td-stage"></div>
      </div>
    </div>`;
    bindKidLock(document.getElementById('td-back-lock'), 'baby');
    const stageEl = document.getElementById('td-stage');
    if(st.type === 'clean') mountCleanGame(stageEl, st);
    else if(st.type === 'trace') mountTraceGame(stageEl, st);
    else if(st.type === 'cook') mountCookGame(stageEl, st);
    else if(st.type === 'recycle') mountRecycleGame(stageEl, st);
    else if(st.type === 'color') mountColorGame(stageEl, st);
    else if(st.type === 'band') mountBandGame(stageEl, st);
    else if(st.type === 'dress') mountDressGame(stageEl, st);
    else if(st.type === 'bedtime') mountBedtimeGame(stageEl, st);
  }

  function nextStageIdx(){
    if(T.filterWorld){
      const all = TD.stages.map((s,i)=>({s,i})).filter(x=>x.s.world === T.filterWorld);
      const pos = all.findIndex(x=>x.i === T.idx);
      if(pos >= 0 && pos < all.length - 1) return all[pos + 1].i;
    }
    return (T.idx + 1) % TD.stages.length;
  }

  /* --- Stage Complete -> Gift Box -> Seamless Next Stage! --- */
  function completeStage(msgEn, msgAr, heroEm){
    if(T.done) return;
    T.done = true; stopBand();
    addStar(1, T.st.world);
    const nxt = nextStageIdx();
    if(T.idx >= stageIdx()) setStageIdx(nxt);
    playCheer();
    if(typeof confetti === 'function' && T.st.type !== 'bedtime') confetti(110);
    const nextSt = TD.stages[nxt];
    const stageEl = document.getElementById('td-stage');
    if(!stageEl) return;
    stageEl.innerHTML = `<div class="td-win">
      <div class="td-win-em">${heroEm || '🎁'}</div>
      <h2 dir="ltr">${esc(msgEn || 'Amazing Job! ⭐')}</h2>
      <p>${esc(msgAr || 'أحسنت يا بطل! فتحت المرحلة التالية!')}</p>
      <div class="td-win-row">
        <button class="td-cta" id="td-go-next" dir="ltr">▶ Next: ${esc(nextSt.title)}</button>
        <button class="td-pill big" id="td-replay">🔁 إعادة</button>
        <a class="td-pill big star" href="#b-garden">🌱 الحديقة</a>
      </div>
    </div>`;
    document.getElementById('td-go-next').onclick = ()=>launchStage(nxt, T.isJourney, T.filterWorld);
    document.getElementById('td-replay').onclick = ()=>launchStage(T.idx, T.isJourney, T.filterWorld);
    tspeak(msgEn || 'Yay! Amazing job! Ready for the next stage?', msgAr);
  }

  /* =========================================================================
     ENGINE 1: REAL SCRUB & CLEAN CANVAS (Wipe away mud/dirt with soap bubbles!)
     ========================================================================= */
  function mountCleanGame(el, st){
    const t = st.target;
    el.innerHTML = `
      <div class="td-prompt"><b dir="ltr">Rub with your finger to Clean! ${t.tool}</b><small>امسح بإصبعك لتنظيف ${esc(st.ar)}</small></div>
      <div class="td-progbar"><i id="td-clean-bar" style="width:0%"></i></div>
      <div class="td-canvas-box" style="background:${t.bg}">
        <div class="td-under-hero" id="td-under-hero">${t.em}</div>
        <canvas id="td-clean-cv" width="460" height="360"></canvas>
      </div>`;
    document.getElementById('td-hear-btn').onclick = ()=>tspeak('Rub with your finger to clean!', st.ar);
    tspeak('Oh no, it is dirty! Rub with your finger to clean it!', st.ar);

    const cv = document.getElementById('td-clean-cv');
    const g = cv.getContext('2d');
    // Paint mud/dirt spots on top layer
    const spots = [];
    for(let i=0;i<26;i++){
      const x = 85 + Math.random()*290, y = 65 + Math.random()*230, r = 26 + Math.random()*26;
      spots.push({x, y, r, clean: false});
      g.fillStyle = t.dirt;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.16)';
      g.beginPath(); g.arc(x+6, y+6, r*0.65, 0, Math.PI*2); g.fill();
    }
    let rubbing = false, cleaned = 0;
    const pos = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*460/r.width, (e.clientY - r.top)*360/r.height]; };
    function scrub(e){
      const [x, y] = pos(e);
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.arc(x, y, 36, 0, Math.PI*2); g.fill();
      g.globalCompositeOperation = 'source-over';
      // Spawn visual soap bubble
      if(Math.random() < 0.35){
        playBubble();
        const b = document.createElement('span');
        b.className = 'td-soap-bub'; b.textContent = t.tool === '🫧' ? '🫧' : '✨';
        b.style.left = (x/460*100) + '%'; b.style.top = (y/360*100) + '%';
        cv.parentElement.appendChild(b);
        setTimeout(()=>b.remove(), 650);
      }
      spots.forEach(s=>{
        if(!s.clean && Math.hypot(s.x - x, s.y - y) < s.r + 28){ s.clean = true; cleaned++; }
      });
      const pct = Math.min(100, Math.round((cleaned / spots.length) * 100));
      const bar = document.getElementById('td-clean-bar');
      if(bar) bar.style.width = pct + '%';
      if(pct >= 88 && !T.done){
        g.clearRect(0, 0, 460, 360);
        if(bar) bar.style.width = '100%';
        const h = document.getElementById('td-under-hero');
        if(h) h.classList.add('sparkle');
        if(t.shower || t.food){
          setTimeout(()=>mountShowerAndFeed(el, st), 550);
        } else {
          setTimeout(()=>completeStage(t.cleanWord + ' Yay!', t.cleanAr, t.em), 650);
        }
      }
    }
    cv.onpointerdown = e=>{ rubbing = true; cv.setPointerCapture(e.pointerId); scrub(e); };
    cv.onpointermove = e=>{ if(rubbing) scrub(e); };
    cv.onpointerup = ()=>{ rubbing = false; };
  }

  function mountShowerAndFeed(el, st){
    const t = st.target;
    let rinsed = 0, bites = 0;
    function drawShower(){
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Tap the Shower to Rinse! 🚿</b><small>اضغط الدش لترويش الحيوان بالماء النظيف (${arD(rinsed)}/٣)</small></div>
        <div class="td-canvas-box" style="background:${t.bg}">
          <div class="td-under-hero sparkle" id="td-rinse-hero">${t.em}</div>
          <button class="td-shower-btn" id="td-shower-btn">🚿</button>
        </div>`;
      tspeak('Splash splash! Tap the shower to rinse!', 'روّشه بالماء!');
      document.getElementById('td-shower-btn').onclick = ()=>{
        rinsed++;
        for(let i=0;i<5;i++){
          const d = document.createElement('span'); d.className='td-soap-bub'; d.textContent='💧';
          d.style.left=(30+Math.random()*40)+'%'; d.style.top=(20+Math.random()*50)+'%';
          el.querySelector('.td-canvas-box').appendChild(d); setTimeout(()=>d.remove(), 650);
        }
        playBubble();
        if(rinsed >= 3){
          playCheer();
          if(t.food) setTimeout(drawFeed, 500);
          else completeStage(t.cleanWord + ' Yay!', t.cleanAr, t.em);
        } else {
          el.querySelector('.td-prompt small').textContent = `اضغط الدش لترويش الحيوان بالماء النظيف (${arD(rinsed)}/٣)`;
        }
      };
    }
    function drawFeed(){
      const f = t.food;
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Now Feed the ${esc(t.cleanWord)}! ${f.em}</b><small>أطعم الحيوان النظيف ${esc(f.ar)} (${arD(bites)}/٣)</small></div>
        <div class="td-dress-stage"><span class="td-big-panda" id="td-pet-eat">${t.em}</span></div>
        <div class="td-food-tray">
          ${[0,1,2].map(i=>`<button class="td-food-btn${i<bites?' fed':''}" data-bite="${i}"><span class="em">${f.em}</span><b dir="ltr">${esc(f.en)}</b></button>`).join('')}
        </div>`;
      tspeak('Yummy! Feed the ' + f.en + '!', 'أطعمه ' + f.ar);
      el.querySelectorAll('[data-bite]').forEach(b=>b.onclick=()=>{
        if(b.classList.contains('fed')) return;
        b.classList.add('fed'); bites++;
        const pet = document.getElementById('td-pet-eat');
        if(pet){ pet.classList.remove('td-pop'); void pet.offsetWidth; pet.classList.add('td-pop'); }
        tone(380, 0.1, 'sine', 0.22, 0); tone(540, 0.14, 'sine', 0.22, 0.09);
        if(typeof burst==='function') burst('💖');
        if(bites >= 3){
          setTimeout(()=>completeStage('Clean and full! Happy animal! 💖', 'تروّش وشبع وصار سعيد! 💖', t.em), 600);
        } else {
          el.querySelector('.td-prompt small').textContent = `أطعم الحيوان النظيف ${esc(f.ar)} (${arD(bites)}/٣)`;
        }
      });
    }
    drawShower();
  }

  /* =========================================================================
     ENGINE 2: RAINBOW FINGER TRACING CANVAS (ABC / 123 / Arabic / Shapes)
     ========================================================================= */
  function mountTraceGame(el, st){
    const t = st.target;
    el.innerHTML = `
      <div class="td-prompt"><b dir="ltr">Trace ${esc(t.char)} for ${esc(t.word)}! ${t.em}</b><small>مرّر إصبعك على المسار المضيء</small></div>
      <div class="td-progbar"><i id="td-tr-bar" style="width:0%"></i></div>
      <div class="td-canvas-box trace-bg">
        <canvas id="td-tr-cv" width="420" height="360"></canvas>
        <div class="td-tr-side"><span>${t.em}</span><b dir="ltr">${esc(t.word)}</b></div>
      </div>
      <div class="td-music-foot">
        <button class="td-pill" id="td-tr-clear">🧽 امسح</button>
      </div>`;
    document.getElementById('td-hear-btn').onclick = ()=>tspeak(`Trace ${t.char}! ${t.char} is for ${t.word}!`, st.ar);
    tspeak(`Let's trace ${t.char}! ${t.char} is for ${t.word}!`, st.ar);

    const cv = document.getElementById('td-tr-cv'), g = cv.getContext('2d');
    const m = document.createElement('canvas'); m.width = 420; m.height = 360;
    const mg = m.getContext('2d');
    const font = '900 265px "Readex Pro","Comic Sans MS",sans-serif';
    mg.font = font; mg.textAlign = 'center'; mg.textBaseline = 'middle';
    mg.lineWidth = 34; mg.lineJoin = 'round';
    mg.strokeText(t.char, 210, 192); mg.fillText(t.char, 210, 192);
    const D0 = mg.getImageData(0, 0, 420, 360).data;
    const pts = [];
    for(let y=0;y<360;y+=16) for(let x=0;x<420;x+=16){ if(D0[(y*420+x)*4+3] > 100) pts.push({x, y, hit:false}); }

    function drawGuide(){
      g.clearRect(0, 0, 420, 360);
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#ece6ff'; g.fillText(t.char, 210, 192);
      g.setLineDash([8, 12]); g.lineWidth = 6; g.strokeStyle = '#7950f2';
      g.strokeText(t.char, 210, 192); g.setLineDash([]);
      if(pts[0]){
        g.fillStyle = '#40c057'; g.beginPath(); g.arc(pts[0].x, pts[0].y, 16, 0, Math.PI*2); g.fill();
        g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.fillText('★', pts[0].x, pts[0].y+1);
      }
    }
    drawGuide();

    let drawing = false, hue = 0, hits = 0;
    const pos = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*420/r.width, (e.clientY - r.top)*360/r.height]; };
    function stroke(x, y, start){
      hue = (hue + 6) % 360;
      g.strokeStyle = `hsl(${hue}, 92%, 55%)`;
      g.lineWidth = 34; g.lineCap = 'round'; g.lineJoin = 'round';
      if(start){ g.beginPath(); g.moveTo(x, y); }
      else { g.lineTo(x, y); g.stroke(); g.beginPath(); g.moveTo(x, y); }
      pts.forEach(p=>{ if(!p.hit && Math.hypot(p.x - x, p.y - y) < 42){ p.hit = true; hits++; } });
      const pct = pts.length ? Math.min(100, Math.round((hits / pts.length) * 100)) : 100;
      const bar = document.getElementById('td-tr-bar');
      if(bar) bar.style.width = pct + '%';
      if(Math.random() < 0.25) tone(360 + pct*4, 0.06, 'sine', 0.08, 0);
      if(pct >= 62 && !T.done){
        if(bar) bar.style.width = '100%';
        setTimeout(()=>completeStage(`${t.char} is for ${t.word}! Amazing drawing!`, `رائع! رسمت ${t.char} — ${t.ar}`, t.em), 450);
      }
    }
    cv.onpointerdown = e=>{ drawing = true; cv.setPointerCapture(e.pointerId); const [x,y] = pos(e); stroke(x,y,true); };
    cv.onpointermove = e=>{ if(!drawing) return; const [x,y] = pos(e); stroke(x,y,false); };
    cv.onpointerup = ()=>{ drawing = false; };
    document.getElementById('td-tr-clear').onclick = ()=>{ pts.forEach(p=>p.hit=false); hits=0; document.getElementById('td-tr-bar').style.width='0%'; drawGuide(); };
  }

  /* =========================================================================
     ENGINE 3: SWIPE-TO-SLICE & COOK KITCHEN (Food)
     ========================================================================= */
  function mountCookGame(el, st){
    const items = st.target.items.slice();
    let idx = 0, sliced = 0;
    function drawKitchen(){
      if(idx >= items.length){
        el.innerHTML = `<div class="td-cook-done">
          <div class="td-monster chomp"><span class="m-face">😋</span></div>
          <div class="td-dish-big">${st.target.dish}</div>
          <button class="td-cta" id="td-feed-now" dir="ltr">🍽️ Feed Panda!</button>
        </div>`;
        tspeak('Yummy! Tap to feed Panda!');
        document.getElementById('td-feed-now').onclick = ()=>completeStage('Nom nom nom! Delicious!', 'لذيذ جداً! طبخ رائع يا شيف!', st.target.dish);
        return;
      }
      const it = items[idx];
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Swipe to Slice the ${esc(it.en)}! 🔪</b><small>مرّر إصبعك فوق ${esc(it.en)} لتقطيعه (${arD(idx+1)}/${arD(items.length)})</small></div>
        <div class="td-board" id="td-board">
          <div class="td-chop-item" id="td-chop-item">${it.em}</div>
          <div class="td-slice-hint">✂️ اسحب إصبعك هنا ✂️</div>
        </div>
        <div class="td-bowl"><span>${st.target.dish}</span> ${items.slice(0, idx).map(x=>`<span>${x.em}</span>`).join('')}</div>`;
      document.getElementById('td-hear-btn').onclick = ()=>tspeak('Swipe to slice the ' + it.en + '!');
      tspeak('Slice the ' + it.en + '!');
      const board = document.getElementById('td-board');
      let startX = null;
      const doSlice = ()=>{
        if(sliced > idx) return;
        sliced = idx + 1;
        playSlice();
        const ch = document.getElementById('td-chop-item');
        if(ch) ch.classList.add('sliced');
        if(typeof burst === 'function') burst(it.em);
        tspeak(it.en + '! Slice!').then(()=>{ idx++; drawKitchen(); });
      };
      board.onpointerdown = e=>{ startX = e.clientX; };
      board.onpointermove = e=>{ if(startX !== null && Math.abs(e.clientX - startX) > 32){ startX = null; doSlice(); } };
      board.onclick = ()=>doSlice(); // also forgiving tap for 2-year-olds!
    }
    drawKitchen();
  }

  /* =========================================================================
     ENGINE 4: REAL DRAG-AND-DROP PARK/OCEAN CLEANUP (Recycling)
     ========================================================================= */
  function mountRecycleGame(el, st){
    const bins = st.target.bins;
    const rem = st.target.items.slice();
    let blooms = 0, picked = null;

    function drawPark(){
      if(!rem.length){
        return completeStage('The park is clean and full of flowers! 🌸', 'أحسنت! الحديقة نظيفة ومليئة بالزهور!', '🌸');
      }
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">Drag trash to the matching bin! ♻️</b><small>اسحب أو المس القطعة ثم المس السلة المناسبة لتنبت الزهور</small></div>
        <div class="td-park-grass">
          ${Array.from({length: blooms}, ()=>`<span class="td-flower">🌸</span>`).join('')}
          ${rem.map((it, i)=>`<button class="td-trash${picked===i?' picked':''}" data-ti="${i}" draggable="true"><span>${it.em}</span><small dir="ltr">${esc(it.en)}</small></button>`).join('')}
        </div>
        <div class="td-bins">
          ${bins.map(b=>`<button class="td-bin" data-bin="${esc(b.id)}" style="--bc:${b.color}">
            <span class="em">${b.em}</span><b dir="ltr">${esc(b.en)}</b>
          </button>`).join('')}
        </div>`;
      document.getElementById('td-hear-btn').onclick = ()=>tspeak('Clean the park! Put each item in the matching bin!');

      function tryDrop(ti, binId){
        const it = rem[ti]; if(!it) return;
        if(it.bin === binId){
          rem.splice(ti, 1); picked = null; blooms++;
          playCheer(); if(typeof burst === 'function') burst('🌸');
          tspeak('Great! ' + it.en + '!');
          drawPark();
        } else {
          const b = app.querySelector(`.td-bin[data-bin="${it.bin}"]`);
          if(b) b.classList.add('glow');
          tspeak('Try the glowing bin!');
        }
      }

      app.querySelectorAll('.td-trash').forEach(btn=>{
        const ti = +btn.dataset.ti;
        btn.onclick = ()=>{ picked = ti; tspeak(rem[ti].en); drawPark(); };
        // Real pointer drag for iPad & mouse!
        btn.onpointerdown = e=>{
          picked = ti;
          btn.setPointerCapture(e.pointerId);
          const sx = e.clientX, sy = e.clientY;
          btn.onpointermove = ev=>{
            btn.style.transform = `translate(${ev.clientX - sx}px, ${ev.clientY - sy}px) scale(1.18)`;
            btn.style.zIndex = '20';
          };
          btn.onpointerup = ev=>{
            btn.onpointermove = null; btn.style.transform = ''; btn.style.zIndex = '';
            const hit = [...app.querySelectorAll('.td-bin')].find(b=>{
              const r = b.getBoundingClientRect();
              return ev.clientX >= r.left - 20 && ev.clientX <= r.right + 20 && ev.clientY >= r.top - 20 && ev.clientY <= r.bottom + 20;
            });
            if(hit) tryDrop(ti, hit.dataset.bin);
          };
        };
      });
      app.querySelectorAll('.td-bin').forEach(b=>b.onclick=()=>{ if(picked !== null) tryDrop(picked, b.dataset.bin); });
    }
    tspeak('Clean the park! Drag trash into the bins!');
    drawPark();
  }

  /* =========================================================================
     ENGINE 5: MAGIC COLORING & STICKERS CANVAS (Art Studio)
     ========================================================================= */
  function mountColorGame(el, st){
    const t = st.target;
    const colors = ['#ff595e','#ff922b','#ffca3a','#51cf66','#339af0','#9b5de5','rainbow'];
    let activeColor = 'rainbow', strokes = 0, hue = 0;
    el.innerHTML = `
      <div class="td-prompt"><b dir="ltr">Magic Paint: ${esc(t.en)}! ${t.em}</b><small>لوّن بإصبعك بالفرشاة السحرية وأضف ملصقات</small></div>
      <div class="td-canvas-box trace-bg">
        <div class="td-color-bg">${t.em}</div>
        <canvas id="td-art-cv" width="460" height="330"></canvas>
      </div>
      <div class="td-palette">
        ${colors.map(c=>`<button class="td-swatch${c===activeColor?' on':''}" data-c="${c}" style="background:${c==='rainbow'?'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)':c}">${c==='rainbow'?'🌈':''}</button>`).join('')}
        <button class="td-pill" id="td-art-clear">🧽</button>
        <button class="td-cta small" id="td-art-done" dir="ltr">⭐ Finish!</button>
      </div>`;
    document.getElementById('td-hear-btn').onclick = ()=>tspeak('Paint the ' + t.en + ' with magic colors!');
    tspeak('Let us paint the ' + t.en + '!', st.ar);

    const cv = document.getElementById('td-art-cv'), g = cv.getContext('2d');
    let on = false;
    const pos = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)*460/r.width, (e.clientY - r.top)*330/r.height]; };
    cv.onpointerdown = e=>{ on = true; cv.setPointerCapture(e.pointerId); const [x,y]=pos(e); g.beginPath(); g.moveTo(x,y); };
    cv.onpointermove = e=>{
      if(!on) return;
      const [x,y] = pos(e);
      hue = (hue + 5) % 360;
      g.strokeStyle = activeColor === 'rainbow' ? `hsl(${hue},95%,56%)` : activeColor;
      g.lineWidth = 24; g.lineCap = 'round';
      g.lineTo(x,y); g.stroke(); g.beginPath(); g.moveTo(x,y);
      strokes++;
      if(strokes % 18 === 0) playBubble();
    };
    cv.onpointerup = ()=>{ on = false; };
    app.querySelectorAll('.td-swatch').forEach(b=>b.onclick=()=>{
      activeColor = b.dataset.c;
      app.querySelectorAll('.td-swatch').forEach(x=>x.classList.toggle('on', x===b));
      playBubble();
    });
    document.getElementById('td-art-clear').onclick = ()=>g.clearRect(0,0,460,330);
    document.getElementById('td-art-done').onclick = ()=>completeStage('What a beautiful ' + t.en + '! 🎨', 'رسمة رائعة يا فنان!', t.em);
  }

  /* =========================================================================
     ENGINE 6: INTERACTIVE ANIMAL MUSIC BAND (Live Looping Beats + Xylophone!)
     ========================================================================= */
  function mountBandGame(el, st){
    const players = [
      {id:'drum', em:'🐼', inst:'🥁', en:'Panda Drum', on:true, fn:(step)=>{ if(step%2===0) tone(130,0.12,'triangle',0.3,0); }},
      {id:'xylo', em:'🐥', inst:'🎹', en:'Chick Piano', on:false, fn:(step)=>{ const n=[523,659,784,659][step%4]; tone(n,0.16,'sine',0.2,0); }},
      {id:'bass', em:'🐮', inst:'🎸', en:'Cowy Guitar', on:false, fn:(step)=>{ if(step%2===1) tone(220,0.2,'sawtooth',0.1,0); }},
      {id:'bell', em:'🐱', inst:'🔔', en:'Kitty Bell', on:false, fn:(step)=>{ if(step%4===3) tone(1046,0.25,'sine',0.15,0); }}
    ];
    let step = 0;
    el.innerHTML = `
      <div class="td-prompt"><b dir="ltr">Tap the Animals to Make a Band! 🎵</b><small>اضغط على كل حيوان ليبدأ العزف مع الفرقة!</small></div>
      <div class="td-band-row">
        ${players.map((p,i)=>`<button class="td-musician${p.on?' playing':''}" data-mi="${i}">
          <span class="em">${p.em}</span><span class="inst">${p.inst}</span><b dir="ltr">${esc(p.en)}</b>
        </button>`).join('')}
      </div>
      <div class="td-music-foot">
        <button class="td-cta small" id="td-band-done" dir="ltr">⭐ Yay! Next Stage</button>
      </div>`;
    document.getElementById('td-hear-btn').onclick = ()=>tspeak('Tap the animals to play music together!');
    tspeak('Tap the animals to play music!');

    bandTimer = setInterval(()=>{
      players.forEach((p,i)=>{
        if(p.on){
          p.fn(step);
          const btn = app.querySelector(`.td-musician[data-mi="${i}"]`);
          if(btn){ btn.classList.remove('beat'); void btn.offsetWidth; btn.classList.add('beat'); }
        }
      });
      step++;
    }, 420);

    app.querySelectorAll('.td-musician').forEach(b=>b.onclick=()=>{
      const p = players[+b.dataset.mi];
      p.on = !p.on;
      b.classList.toggle('playing', p.on);
      if(p.on) tspeak(p.en + '!');
    });
    document.getElementById('td-band-done').onclick = ()=>completeStage('Bravo! Best music band ever! 🎵', 'رائع! أجمل فرقة موسيقية!', '🎵');
  }

  /* =========================================================================
     ENGINE 7: SEASONS DRESS-UP
     ========================================================================= */
  function mountDressGame(el, st){
    const t = st.target;
    const worn = [];
    const needed = t.items.filter(x=>x.ok).length;
    function draw(){
      el.innerHTML = `
        <div class="td-prompt"><b dir="ltr">${esc(t.en)} Dress Panda! ${t.em}</b><small>${esc(t.ar)} — اضغط الملابس المناسبة للطقس</small></div>
        <div class="td-dress-stage"><span class="td-big-panda">🐼</span><div class="td-worn">${worn.map(x=>`<span>${x}</span>`).join('')}</div></div>
        <div class="td-food-tray">${t.items.map((it,i)=>`<button class="td-food-btn${worn.includes(it.em)?' fed':''}" data-di="${i}"><span class="em">${it.em}</span><b dir="ltr">${esc(it.en)}</b></button>`).join('')}</div>`;
      app.querySelectorAll('[data-di]').forEach(b=>b.onclick=()=>{
        const it = t.items[+b.dataset.di];
        if(it.ok){
          if(!worn.includes(it.em)) worn.push(it.em);
          playCheer(); tspeak(it.en + '! Perfect!');
          if(worn.length >= needed) setTimeout(()=>completeStage('Panda is ready for the rain! ☂️', 'أحسنت! الباندا جاهز للمطر!', '🐼'), 700);
          else draw();
        } else {
          b.classList.add('wobble'); setTimeout(()=>b.classList.remove('wobble'), 450);
          tspeak('Oops! It is rainy, not sunny!');
        }
      });
    }
    tspeak(t.en + ' Help Panda get dressed!');
    draw();
  }

  /* =========================================================================
     ENGINE 8: BEDTIME GOODNIGHT STARS
     ========================================================================= */
  function mountBedtimeGame(el, st){
    if(window.FP && FP.bedtime && !FP.bedtime.isOn()) FP.bedtime.set(true);
    const friends = st.target.friends;
    let asleep = 0;
    el.innerHTML = `<div class="td-night-sky">
      <div class="td-prompt calm"><b dir="ltr">Tap each friend to say Goodnight 🌙</b><small>المس كل صديق لتقول له: تصبح على خير</small></div>
      <div class="td-night-grid">${friends.map((f,i)=>`<button class="td-sleep-btn" data-fi="${i}"><span class="em">${f.em}</span><b dir="ltr">${esc(f.en)}</b><small>${esc(f.ar)}</small></button>`).join('')}</div>
      <p class="td-dua">🌙 «بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا»</p>
    </div>`;
    tspeak('Time to rest. Tap each friend to say goodnight.');
    app.querySelectorAll('.td-sleep-btn').forEach(b=>b.onclick=()=>{
      if(b.classList.contains('asleep')) return;
      const f = friends[+b.dataset.fi];
      b.classList.add('asleep');
      tone(392 + asleep*40, 0.7, 'sine', 0.14, 0);
      asleep++;
      tspeak(f.en + '. Shhh…', f.ar);
      if(asleep >= friends.length) setTimeout(()=>completeStage('Goodnight! Sweet dreams! 🌙', 'تصبح على خير، نوم العافية! 🌙', '🌙'), 1400);
    });
  }
})();
