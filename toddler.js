/* ===== عالم الصغير (Lingokids-style Toddler World, ages 2-4, EN-primary + AR support) =====
   Routes: #baby (hub), #b-<worldId> (game), #b-adventure (Today's Adventure), #b-parents (PlayTogether & 0-18m tips).
   Uses app.js helpers: say, hush, sfx, confetti, burst, put, learners, OWL, esc, arD, lsGet, lsSet, BABY, renderBabyLegacy. */
(function(){
  let TD = null;
  let T = null; // active toddler game state
  let lastTapAt = 0;
  let tAudio = null;
  let holdTimer = null;

  fetch('toddler.json').then(r=>r.json()).then(j=>{
    TD = j;
    const h = location.hash.slice(1);
    if(toddlerRoute(h) && typeof render === 'function') render();
  }).catch(()=>{});

  function toddlerRoute(h){
    return h === 'baby' || h.startsWith('b-');
  }
  window.toddlerRoute = toddlerRoute;

  function babyName(){
    return (typeof learners !== 'undefined' && learners.baby && learners.baby.name) || lsGet('baby-name') || 'الصغير';
  }
  function babyAge(){
    return (typeof learners !== 'undefined' && learners.baby && learners.baby.age) || lsGet('baby-age') || '2';
  }
  function langMode(){
    return (typeof learners !== 'undefined' && learners.baby && learners.baby.langMode) || lsGet('baby-lang') || 'en-more';
  }
  function toddlerStars(){
    if(window.FP && FP.progress) return FP.progress.get('baby').stars || 0;
    return +(lsGet('baby-stars') || 0);
  }
  function addToddlerStar(n, topic){
    const add = n || 1;
    if(window.FP && FP.progress){
      FP.progress.addStars('baby', add, topic || 'play');
    } else {
      lsSet('baby-stars', String(toddlerStars() + add));
    }
  }

  /* --- 0ms Web Audio synthesizer for toddler ergonomics --- */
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
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(vol || 0.22, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + (dur || 0.32));
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + (dur || 0.34));
    }catch(e){}
  }
  function playDrum(kind){
    const c = getCtx(); if(!c) return;
    try{
      const now = c.currentTime;
      if(kind === 'drum'){
        const o = c.createOscillator(), g = c.createGain();
        o.frequency.setValueAtTime(150, now);
        o.frequency.exponentialRampToValueAtTime(48, now + 0.18);
        g.gain.setValueAtTime(0.4, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        o.connect(g); g.connect(c.destination); o.start(now); o.stop(now + 0.24);
      } else if(kind === 'bell'){
        tone(1046.5, 0.55, 'sine', 0.22, 0);
        tone(1568, 0.45, 'triangle', 0.12, 0.02);
      } else {
        // soft shaker burst
        const buf = c.createBuffer(1, c.sampleRate * 0.1, c.sampleRate);
        const d = buf.getChannelData(0);
        for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1) * (1 - i/d.length);
        const src = c.createBufferSource(), g = c.createGain();
        src.buffer = buf; g.gain.value = 0.18;
        src.connect(g); g.connect(c.destination); src.start(now);
      }
    }catch(e){}
  }
  function playLullabyNote(i){
    const scale = [392, 440, 523.25, 587.33, 659.25, 523.25];
    const f = scale[i % scale.length];
    tone(f, 0.85, 'sine', 0.14, 0);
    tone(f * 2, 0.45, 'sine', 0.04, 0.04);
  }
  function playCheer(){
    const calm = document.body.classList.contains('bedtime');
    if(calm){ playLullabyNote(2); setTimeout(()=>playLullabyNote(4), 220); return; }
    tone(523.25, 0.14, 'triangle', 0.2, 0);
    tone(659.25, 0.14, 'triangle', 0.2, 0.1);
    tone(783.99, 0.24, 'triangle', 0.22, 0.2);
  }

  function tspeak(en, ar){
    const calm = document.body.classList.contains('bedtime');
    if(typeof say !== 'function') return Promise.resolve();
    if(langMode() === 'balanced' && ar){
      return say(en, true, true).then(()=>new Promise(res=>setTimeout(()=>say(ar, false, true).then(res), calm ? 350 : 180)));
    }
    return say(en, true, true);
  }

  function debounced(){
    const now = Date.now();
    if(now - lastTapAt < 260) return true;
    lastTapAt = now;
    return false;
  }

  /* --- Custom Cute Lingokids-style Card SVG Art --- */
  function cardArt(id){
    const arts = {
      animals: `<svg viewBox="0 0 180 110" class="td-svg" aria-hidden="true">
        <circle cx="54" cy="60" r="34" fill="#ffcf56"/><circle cx="54" cy="60" r="24" fill="#ff9f43"/>
        <circle cx="46" cy="56" r="4" fill="#2d1b69"/><circle cx="62" cy="56" r="4" fill="#2d1b69"/>
        <ellipse cx="54" cy="66" rx="6" ry="4" fill="#ff6b6b"/>
        <circle cx="126" cy="62" r="26" fill="#ff6b81"/>
        <circle cx="110" cy="40" r="10" fill="#ff6b81"/><circle cx="142" cy="40" r="10" fill="#ff6b81"/>
        <circle cx="118" cy="58" r="4.5" fill="#fff"/><circle cx="134" cy="58" r="4.5" fill="#fff"/>
        <circle cx="118" cy="58" r="2.2" fill="#2d1b69"/><circle cx="134" cy="58" r="2.2" fill="#2d1b69"/>
        <path d="M118 72 Q126 80 134 72" stroke="#2d1b69" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>`,
      food: `<svg viewBox="0 0 180 110" class="td-svg" aria-hidden="true">
        <path d="M50 72 Q90 20 130 72 Z" fill="#ffd43b" stroke="#f08c00" stroke-width="4"/>
        <path d="M58 68 Q90 36 122 68" fill="#51cf66"/>
        <path d="M64 68 Q90 44 116 68" fill="#ff595e"/>
        <path d="M18 86 A32 32 0 0 1 66 86 Z" fill="#ff6b81" stroke="#40c057" stroke-width="6"/>
        <circle cx="34" cy="76" r="2.5" fill="#2d1b69"/><circle cx="48" cy="76" r="2.5" fill="#2d1b69"/>
        <circle cx="146" cy="34" r="6" fill="#ffd43b"/><circle cx="36" cy="30" r="5" fill="#fff" opacity=".8"/>
        <circle cx="152" cy="74" r="14" fill="#ff922b"/>
      </svg>`,
      instruments: `<svg viewBox="0 0 180 110" class="td-svg" aria-hidden="true">
        <rect x="26" y="28" width="18" height="62" rx="9" fill="#ff595e"/>
        <rect x="50" y="34" width="18" height="56" rx="9" fill="#ffca3a"/>
        <rect x="74" y="40" width="18" height="50" rx="9" fill="#8ac926"/>
        <rect x="98" y="46" width="18" height="44" rx="9" fill="#1982c4"/>
        <rect x="122" y="52" width="18" height="38" rx="9" fill="#9b5de5"/>
        <circle cx="154" cy="34" r="10" fill="#ffd43b"/><line x1="154" y1="44" x2="132" y2="86" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      </svg>`,
      recycling: `<svg viewBox="0 0 180 110" class="td-svg" aria-hidden="true">
        <rect x="30" y="46" width="44" height="50" rx="10" fill="#339af0"/>
        <rect x="24" y="38" width="56" height="12" rx="6" fill="#74c0fc"/>
        <circle cx="44" cy="68" r="4" fill="#fff"/><circle cx="60" cy="68" r="4" fill="#fff"/>
        <path d="M45 78 Q52 84 59 78" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
        <rect x="104" y="46" width="44" height="50" rx="10" fill="#fcc419"/>
        <rect x="98" y="38" width="56" height="12" rx="6" fill="#ffe066"/>
        <circle cx="118" cy="68" r="4" fill="#2d1b69"/><circle cx="134" cy="68" r="4" fill="#2d1b69"/>
        <path d="M119 78 Q126 84 133 78" stroke="#2d1b69" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>`,
      colors: `<svg viewBox="0 0 180 110" class="td-svg" aria-hidden="true">
        <circle cx="52" cy="56" r="24" fill="#ff595e" opacity=".92"/>
        <circle cx="96" cy="46" r="22" fill="#ffca3a" opacity=".95"/>
        <circle cx="132" cy="66" r="20" fill="#339af0" opacity=".92"/>
        <circle cx="80" cy="76" r="18" fill="#51cf66" opacity=".9"/>
        <circle cx="44" cy="48" r="5" fill="#fff" opacity=".6"/>
        <circle cx="88" cy="38" r="5" fill="#fff" opacity=".6"/>
      </svg>`,
      seasons: `<svg viewBox="0 0 180 110" class="td-svg" aria-hidden="true">
        <circle cx="54" cy="42" r="20" fill="#ffd43b"/>
        <path d="M92 66 Q92 46 112 46 Q120 34 136 42 Q152 44 150 62 Q150 74 134 74 L102 74 Q92 74 92 66 Z" fill="#fff"/>
        <circle cx="106" cy="88" r="4" fill="#e7f5ff"/><circle cx="122" cy="92" r="4" fill="#e7f5ff"/><circle cx="138" cy="86" r="4" fill="#e7f5ff"/>
        <path d="M24 94 Q60 72 96 94" fill="#40c057"/>
      </svg>`,
      vehicles: `<svg viewBox="0 0 180 110" class="td-svg" aria-hidden="true">
        <rect x="44" y="48" width="92" height="34" rx="14" fill="#ff595e"/>
        <path d="M64 48 L76 28 L112 28 L124 48 Z" fill="#74c0fc"/>
        <circle cx="68" cy="84" r="13" fill="#2d1b69"/><circle cx="68" cy="84" r="5" fill="#ffd43b"/>
        <circle cx="116" cy="84" r="13" fill="#2d1b69"/><circle cx="116" cy="84" r="5" fill="#ffd43b"/>
      </svg>`,
      bedtime: `<svg viewBox="0 0 180 110" class="td-svg" aria-hidden="true">
        <path d="M84 22 A32 32 0 1 0 118 76 A24 24 0 1 1 84 22 Z" fill="#ffe066"/>
        <circle cx="42" cy="36" r="5" fill="#fff"/><circle cx="136" cy="34" r="6" fill="#ffd43b"/>
        <circle cx="148" cy="68" r="4" fill="#fff"/><circle cx="48" cy="80" r="4" fill="#ffd43b"/>
      </svg>`
    };
    return arts[id] || '';
  }

  /* --- Hold-to-exit Kid Lock binder --- */
  function bindKidLock(btn, targetHash){
    if(!btn) return;
    const clear = ()=>{
      clearTimeout(holdTimer);
      btn.classList.remove('holding');
    };
    btn.onpointerdown = e=>{
      e.preventDefault();
      btn.classList.add('holding');
      clearTimeout(holdTimer);
      holdTimer = setTimeout(()=>{
        btn.classList.remove('holding');
        hush(); T = null;
        location.hash = targetHash || '';
      }, 1150);
    };
    btn.onpointerup = clear;
    btn.onpointerleave = clear;
    btn.onpointercancel = clear;
  }

  /* --- Router Entrypoint --- */
  function toddlerRender(h){
    hush(); T = null;
    if(typeof micOff === 'function') micOff();
    if(!TD){
      app.innerHTML = `<div class="td-shell"><div class="td-wrap"><p class="td-load">Loading play world… ✨</p></div></div>`;
      return;
    }
    if(h === 'baby') return renderHub();
    if(h === 'b-parents') return renderParentsTab();
    if(h === 'b-garden') return renderGarden();
    if(h === 'b-adventure') return startAdventure();
    const wid = h.slice(2);
    const w = TD.worlds.find(x=>x.id === wid);
    if(!w){ location.hash = 'baby'; return; }
    startWorld(w);
  }
  window.toddlerRender = toddlerRender;

  /* --- Main Lingokids-style Hub --- */
  function renderHub(){
    const name = babyName(), age = babyAge(), stars = toddlerStars();
    const calm = document.body.classList.contains('bedtime');
    const unlocked = TD.garden.filter(g=>stars >= g.stars);
    app.innerHTML = `<div class="td-shell${calm ? ' calm' : ''}">
      <div class="td-stars-bg" aria-hidden="true"><span>✦</span><span>★</span><span>✦</span><span>★</span><span>✦</span><span>★</span></div>
      <div class="td-wrap">
        <header class="td-bar">
          <button class="td-lock" id="td-home-lock" aria-label="اضغط مطولاً للرجوع للبيت">
            <span class="td-ring"></span><span>🏠</span><small>اضغط مطولاً</small>
          </button>
          <div class="td-brand" dir="ltr">
            <span class="td-panda">${calm ? '😴' : '🐼'}</span>
            <div><b>PlayWorld</b><small>Made with ❤️ for ${esc(name)}, ${esc(age)} yrs</small></div>
          </div>
          <div class="td-actions">
            <a class="td-pill star" href="#b-garden">⭐ <b>${arD(stars)}</b></a>
            <button class="td-pill moon" id="td-calm-btn" aria-label="وضع النوم">${calm ? '☀️' : '🌙'}</button>
            <a class="td-pill parent" href="#b-parents">👨‍👩‍👦 <small>الوالدين</small></a>
          </div>
        </header>

        <section class="td-hero">
          <div class="td-hero-txt">
            <h1 dir="ltr">${calm ? 'Sweet dreams, ' + esc(name) + '! 🌙' : 'Hi ' + esc(name) + "! Let's Play! 👋"}</h1>
            <p>${calm ? 'وقت الهدوء: نجوم النوم وتصبح على خير قبل النوم.' : 'عالم ألعاب وتعلّم بالإنجليزي والعربي — المس أي بطاقة لتبدأ!'}</p>
          </div>
          <a class="td-cta" href="#${calm ? 'b-bedtime' : 'b-adventure'}" dir="ltr">
            <span>${calm ? '🌙' : '▶'}</span>
            <b>${calm ? 'Goodnight Stars' : "Today's Adventure!"}</b>
          </a>
        </section>

        <h2 class="td-sec-title" dir="ltr"><span>✨ Activities</span><small dir="rtl">اختر لعبة</small></h2>
        <div class="td-grid">
          ${TD.worlds.map(w=>`
            <a class="td-card" href="#b-${esc(w.id)}" style="--cbg:${w.bg};--cacc:${w.accent}">
              ${w.badge ? `<span class="td-badge" dir="ltr">${esc(w.badge)}</span>` : ''}
              <div class="td-art">${cardArt(w.id)}</div>
              <div class="td-card-lbl">
                <b dir="ltr">${esc(w.en)}</b>
                <small>${esc(w.ar)}</small>
              </div>
            </a>`).join('')}
        </div>

        <section class="td-garden-preview">
          <div class="td-gp-head">
            <b>🌱 حديقة ${esc(name)} الحية (${arD(unlocked.length)} / ${arD(TD.garden.length)})</b>
            <a href="#b-garden">افتح الحديقة ▶</a>
          </div>
          <div class="td-gp-row">
            ${TD.garden.map(g=>{
              const ok = stars >= g.stars;
              return `<button class="td-gp-item${ok ? ' on' : ''}" data-gitem="${esc(g.en)}" data-gar="${esc(g.ar)}" ${ok ? '' : 'disabled'}>
                <span>${ok ? g.em : '🔒'}</span>
              </button>`;
            }).join('')}
          </div>
        </section>
      </div>
    </div>`;

    bindKidLock(document.getElementById('td-home-lock'), '');
    const cb = document.getElementById('td-calm-btn');
    if(cb) cb.onclick = ()=>{
      if(window.FP && FP.bedtime) FP.bedtime.toggle();
      else document.body.classList.toggle('bedtime');
      renderHub();
    };
    app.querySelectorAll('[data-gitem]').forEach(b=>b.onclick=()=>{
      if(debounced()) return;
      playCheer();
      b.classList.remove('td-pop'); void b.offsetWidth; b.classList.add('td-pop');
      tspeak(b.dataset.gitem + '!', b.dataset.gar);
    });
    if(window.FP && FP.bedtime) FP.bedtime.checkWindDown();
  }

  /* --- Living Garden Screen --- */
  function renderGarden(){
    const name = babyName(), stars = toddlerStars();
    app.innerHTML = `<div class="td-shell">
      <div class="td-wrap">
        <header class="td-bar">
          <a class="td-pill" href="#baby">← رجوع</a>
          <div class="td-brand"><b>🌱 حديقة ${esc(name)} الحية</b></div>
          <span class="td-pill star">⭐ <b>${arD(stars)}</b></span>
        </header>
        <div class="td-garden-stage">
          <div class="td-sky-band">☀️ ☁️ ☁️</div>
          <div class="td-meadow">
            ${TD.garden.map((g,i)=>{
              const ok = stars >= g.stars;
              return `<button class="td-creature${ok ? ' live' : ' locked'}" style="--d:${(i%4)*0.35}s" data-en="${esc(g.en)}" data-ar="${esc(g.ar)}" ${ok?'':'disabled'}>
                <span class="em">${ok ? g.em : '🥚'}</span>
                <b dir="ltr">${ok ? esc(g.en) : '⭐ ' + g.stars}</b>
                <small>${ok ? esc(g.ar) : 'قريباً'}</small>
              </button>`;
            }).join('')}
          </div>
        </div>
        <p class="td-hint">كل نجمة يجمعها ${esc(name)} في الألعاب تفتح صديقاً جديداً يتحرك ويتكلم في حديقته! ✨</p>
      </div>
    </div>`;
    app.querySelectorAll('.td-creature.live').forEach(b=>b.onclick=()=>{
      if(debounced()) return;
      playCheer();
      b.classList.remove('td-pop'); void b.offsetWidth; b.classList.add('td-pop');
      if(typeof burst === 'function') burst('✨');
      tspeak('Hello, ' + b.dataset.en + '!', b.dataset.ar);
    });
  }

  /* --- PlayTogether & 0-18m Parent Guide --- */
  function renderParentsTab(){
    const name = babyName();
    app.innerHTML = `<div class="td-shell parents-mode">
      <div class="td-wrap">
        <header class="td-bar">
          <a class="td-pill" href="#baby">← عودة لألعاب ${esc(name)}</a>
          <div class="td-brand"><b>👨‍👩‍👦 PlayTogether وأفكار الوالدين</b></div>
          <a class="td-pill" href="#">🏠 البيت</a>
        </header>
        <div class="td-pbox">
          <h2>🤝 أفكار لعب مشترك (عمر سنتين فأكثر)</h2>
          <div class="ideas">
            ${TD.coplay.map(c=>`<article class="idea">
              <div class="ih"><span class="em">${c.em}</span><b>${esc(c.t)}</b></div>
              <p>${esc(c.how)}</p>
              <div class="enlist">${c.en.map(s=>`<button class="say" data-tsay="${esc(s)}" dir="ltr">🔊 ${esc(s)}</button>`).join('')}</div>
            </article>`).join('')}
          </div>
        </div>
        <div class="td-pbox" id="td-legacy-baby"></div>
      </div>
    </div>`;
    app.querySelectorAll('[data-tsay]').forEach(b=>b.onclick=()=>say(b.dataset.tsay, true, true));
    // Mount original 0-18m guide if BABY is loaded
    if(typeof BABY !== 'undefined' && BABY && BABY.stages){
      const box = document.getElementById('td-legacy-baby');
      const stId = (learners.baby && learners.baby.stage) || lsGet('baby-stage') || '0-3';
      const st = BABY.stages.find(s=>s.id === stId) || BABY.stages[0];
      box.innerHTML = `<h2>👶 دليل الوالدين للرضيع (٠–١٨ شهراً)</h2>
        <p class="tip">${esc(BABY.note)}</p>
        <div class="stages">${BABY.stages.map(s=>`<button class="chip${s===st?' on':''}" data-pstage="${s.id}">${esc(s.label)}</button>`).join('')}</div>
        <div class="ideas">${st.ideas.map(it=>`<article class="idea"><div class="ih"><span class="em">${it.em}</span><b>${esc(it.t)}</b></div><p>${esc(it.how)}</p><div class="enlist">${it.en.map(s=>`<button class="say" data-tsay="${esc(s)}" dir="ltr">🔊 ${esc(s)}</button>`).join('')}</div></article>`).join('')}</div>`;
      box.querySelectorAll('[data-tsay]').forEach(b=>b.onclick=()=>say(b.dataset.tsay, true, true));
      box.querySelectorAll('[data-pstage]').forEach(b=>b.onclick=()=>{
        lsSet('baby-stage', b.dataset.pstage);
        if(typeof OWN !== 'undefined' && OWN){
          learners.baby = {...(learners.baby||{}), stage: b.dataset.pstage};
          put('learners/baby', learners.baby);
        }
        renderParentsTab();
      });
    }
  }

  /* --- Today's Adventure (3 fresh randomized mini-rounds using 70/30 mastery) --- */
  function startAdventure(){
    const playable = TD.worlds.filter(w=>w.id !== 'bedtime');
    const chosen = shuffle(playable).slice(0, 3);
    T = { adventure: chosen, advIdx: 0 };
    startWorld(chosen[0], true);
  }

  /* --- Pick items using 70/30 Adaptive Mastery if available --- */
  function pickItems(worldId, items, count){
    if(window.FP && FP.mastery){
      return FP.mastery.select('baby:' + worldId, items, count);
    }
    return shuffle(items).slice(0, count);
  }
  function markItem(worldId, itemId, ok){
    if(window.FP && FP.mastery){
      FP.mastery.record('baby:' + worldId, itemId, ok);
    }
  }

  /* --- Game Shell --- */
  function gameShell(w, bodyHtml, stepDots){
    const calm = w.id === 'bedtime' || document.body.classList.contains('bedtime');
    app.innerHTML = `<div class="td-shell td-game${calm ? ' calm' : ''}" style="--cbg:${w.bg};--cacc:${w.accent}">
      <div class="td-wrap">
        <header class="td-bar">
          <button class="td-lock" id="td-back-lock" aria-label="اضغط مطولاً للرجوع">
            <span class="td-ring"></span><span>✕</span><small>اضغط مطولاً</small>
          </button>
          <div class="td-dots">${stepDots || ''}</div>
          <button class="td-pill hear" id="td-hear-btn" aria-label="اسمع">🔊</button>
        </header>
        <div class="td-stage" id="td-stage">${bodyHtml}</div>
      </div>
    </div>`;
    bindKidLock(document.getElementById('td-back-lock'), 'baby');
  }

  function startWorld(w, inAdv){
    const prevAdv = inAdv && T ? { adventure: T.adventure, advIdx: T.advIdx } : null;
    T = { w, round: 0, total: 4, miss: 0, selected: null, ...(prevAdv || {}) };
    if(w.mode === 'discover-find') return renderAnimalsRound();
    if(w.mode === 'feed') return renderFeedRound();
    if(w.mode === 'music') return renderMusicGame();
    if(w.mode === 'sort') return renderSortRound();
    if(w.mode === 'bubbles') return renderBubblesRound();
    if(w.mode === 'weather') return renderWeatherGame();
    if(w.mode === 'bedtime') return renderBedtimeGame();
  }

  function dotsHtml(curr, total){
    return Array.from({length: total}, (_,i)=>`<i class="${i<curr?'d':i===curr?'c':''}"></i>`).join('');
  }

  function worldComplete(msgEn, msgAr){
    addToddlerStar(1, T.w.id);
    playCheer();
    if(typeof confetti === 'function' && T.w.id !== 'bedtime') confetti(90);
    if(T.adventure && T.advIdx < T.adventure.length - 1){
      T.advIdx++;
      const nextW = T.adventure[T.advIdx];
      gameShell(T.w, `<div class="td-win">
        <div class="td-win-em">🌟</div>
        <h2 dir="ltr">${esc(msgEn || 'Yay! Amazing!')}</h2>
        <p>${esc(msgAr || 'أحسنت يا بطل! نكمل المغامرة؟')}</p>
        <button class="td-cta" id="td-next-adv" dir="ltr">▶ Next: ${esc(nextW.en)}</button>
      </div>`, dotsHtml(T.total, T.total));
      document.getElementById('td-next-adv').onclick = ()=>startWorld(nextW, true);
      tspeak(msgEn || 'Yay! Amazing!', msgAr);
      return;
    }
    const name = babyName();
    gameShell(T.w, `<div class="td-win">
      <div class="td-win-em">${T.w.id === 'bedtime' ? '🌙' : '🏆'}</div>
      <h2 dir="ltr">${T.w.id === 'bedtime' ? 'Sweet dreams, ' + esc(name) + '!' : 'Superstar, ' + esc(name) + '! ⭐'}</h2>
      <p>${T.w.id === 'bedtime' ? 'تصبح على خير! نجمتك أضيفت للسماء.' : 'أضفت نجمة جديدة لحديقتك الحية!'}</p>
      <div class="td-win-row">
        <button class="td-cta" id="td-again" dir="ltr">🔁 Play Again</button>
        <a class="td-pill big" href="#baby">🏠 الألعاب</a>
        <a class="td-pill big star" href="#b-garden">🌱 الحديقة</a>
      </div>
    </div>`, dotsHtml(T.total, T.total));
    document.getElementById('td-again').onclick = ()=>startWorld(T.w, false);
    tspeak(msgEn || ('Superstar, ' + name + '!'), msgAr);
  }

  /* === GAME 1: ANIMALS (Discover & Find) === */
  function renderAnimalsRound(){
    const choices = pickItems(T.w.id, T.w.items, 4);
    const target = choices[0];
    const shown = shuffle(choices);
    T.miss = 0;
    const promptEn = `Find the ${target.en}! ${target.sound}`;
    const promptAr = `وين الـ ${target.ar}؟`;
    gameShell(T.w, `
      <div class="td-prompt"><b dir="ltr">${esc(target.en)}?</b><small>${esc(promptAr)}</small></div>
      <div class="td-big-grid">
        ${shown.map(it=>`<button class="td-tile" data-id="${esc(it.id)}">
          <span class="em">${it.em}</span>
          <b dir="ltr">${esc(it.en)}</b>
          <small>${esc(it.ar)}</small>
        </button>`).join('')}
      </div>`, dotsHtml(T.round, T.total));

    document.getElementById('td-hear-btn').onclick = ()=>tspeak(promptEn, promptAr);
    tspeak(promptEn, promptAr);

    app.querySelectorAll('.td-tile').forEach(btn=>btn.onclick=()=>{
      if(debounced() || T.lock) return;
      const it = shown.find(x=>x.id === btn.dataset.id);
      if(it.tone){ tone(it.tone[0], 0.18, 'triangle', 0.2, 0); tone(it.tone[1], 0.25, 'triangle', 0.18, 0.14); }
      if(it.id === target.id){
        T.lock = true;
        btn.classList.add('yes');
        markItem(T.w.id, target.id, true);
        playCheer();
        if(typeof burst === 'function') burst(it.em);
        tspeak(`${it.en}! ${it.sound} Yay!`, it.ar).then(()=>{
          T.lock = false; T.round++;
          if(T.round >= T.total) worldComplete('You know the animals!', 'أحسنت! عرفت كل الحيوانات!');
          else renderAnimalsRound();
        });
      } else {
        T.miss++;
        markItem(T.w.id, target.id, false);
        btn.classList.add('wobble');
        setTimeout(()=>btn.classList.remove('wobble'), 500);
        tspeak(`That's a ${it.en}! Find the ${target.en}!`);
        if(T.miss >= 2){
          const right = app.querySelector(`.td-tile[data-id="${target.id}"]`);
          if(right) right.classList.add('glow');
        }
      }
    });
  }

  /* === GAME 2: FEED THE HUNGRY MONSTER (Food) === */
  function renderFeedRound(){
    const choices = pickItems(T.w.id, T.w.items, 4);
    const target = choices[0];
    const shown = shuffle(choices);
    T.miss = 0;
    const promptEn = `Yummy! Give me the ${target.en}!`;
    const promptAr = `أعطني ${target.ar}!`;
    gameShell(T.w, `
      <div class="td-monster-zone">
        <div class="td-monster" id="td-monster">
          <span class="m-face">👾</span>
          <div class="m-bubble" dir="ltr"><span>${target.em}</span> <b>${esc(target.en)}!</b></div>
        </div>
      </div>
      <div class="td-food-tray">
        ${shown.map(it=>`<button class="td-food-btn" data-id="${esc(it.id)}" style="--fc:${it.color}">
          <span class="em">${it.em}</span>
          <b dir="ltr">${esc(it.en)}</b>
        </button>`).join('')}
      </div>`, dotsHtml(T.round, T.total));

    document.getElementById('td-hear-btn').onclick = ()=>tspeak(promptEn, promptAr);
    tspeak(promptEn, promptAr);

    app.querySelectorAll('.td-food-btn').forEach(btn=>btn.onclick=()=>{
      if(debounced() || T.lock) return;
      const it = shown.find(x=>x.id === btn.dataset.id);
      const mon = document.getElementById('td-monster');
      if(it.id === target.id){
        T.lock = true;
        btn.classList.add('fed');
        if(mon){ mon.classList.add('chomp'); mon.querySelector('.m-face').textContent = '😋'; }
        markItem(T.w.id, target.id, true);
        tone(340, 0.1, 'sine', 0.2, 0); tone(520, 0.14, 'sine', 0.22, 0.1);
        if(typeof burst === 'function') burst('💖');
        tspeak(`Nom nom nom! Yummy ${it.en}!`, `لذيذ! ${it.ar}`).then(()=>{
          T.lock = false; T.round++;
          if(T.round >= T.total) worldComplete('Yummy! Monster is happy!', 'أحسنت! الوحش شبع وسعيد!');
          else renderFeedRound();
        });
      } else {
        T.miss++;
        btn.classList.add('wobble');
        setTimeout(()=>btn.classList.remove('wobble'), 450);
        tspeak(`Ooh, ${it.en}! I want the ${target.en}!`);
        if(T.miss >= 2){
          const right = app.querySelector(`.td-food-btn[data-id="${target.id}"]`);
          if(right) right.classList.add('glow');
        }
      }
    });
  }

  /* === GAME 3: MUSIC & INSTRUMENTS (Playable Xylophone + Drums + Echo) === */
  function renderMusicGame(){
    let taps = 0;
    gameShell(T.w, `
      <div class="td-prompt"><b dir="ltr">Tap to Play Music! 🎵</b><small>اضغط على الألوان والطبول واعزف!</small></div>
      <div class="td-xylo">
        ${T.w.notes.map((n,i)=>`<button class="td-bar-key" data-ni="${i}" style="--kc:${n.color};--kh:${100 - i*7}%">
          <span class="em">${n.em}</span>
          <b dir="ltr">${esc(n.label)}</b>
        </button>`).join('')}
      </div>
      <div class="td-drums">
        ${T.w.drums.map(d=>`<button class="td-drum" data-dk="${esc(d.kind)}" data-en="${esc(d.en)}">
          <span>${d.em}</span><b dir="ltr">${esc(d.en)}</b>
        </button>`).join('')}
      </div>
      <div class="td-music-foot">
        <button class="td-cta small" id="td-song-btn" dir="ltr">🎶 Play a Song!</button>
        <button class="td-pill big star" id="td-music-done">⭐ انتهيت!</button>
      </div>`, '');

    document.getElementById('td-hear-btn').onclick = ()=>tspeak("Let's make music! Tap the colors!");
    tspeak("Let's make music! Tap the colors!");

    app.querySelectorAll('.td-bar-key').forEach(btn=>btn.onclick=()=>{
      const n = T.w.notes[+btn.dataset.ni];
      tone(n.freq, 0.5, 'triangle', 0.26, 0);
      tone(n.freq * 2, 0.25, 'sine', 0.08, 0);
      btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
      taps++;
      if(taps === 6){ addToddlerStar(1, 'instruments'); if(typeof burst === 'function') burst('🎵'); }
    });
    app.querySelectorAll('.td-drum').forEach(btn=>btn.onclick=()=>{
      playDrum(btn.dataset.dk);
      btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
      if(Math.random() < 0.45) tspeak(btn.dataset.en + '!');
    });
    document.getElementById('td-song-btn').onclick = ()=>{
      const seq = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0]; // Twinkle Twinkle!
      seq.forEach((ni, step)=>{
        setTimeout(()=>{
          const btn = app.querySelector(`.td-bar-key[data-ni="${ni}"]`);
          if(!btn) return;
          const n = T.w.notes[ni];
          tone(n.freq, 0.4, 'triangle', 0.24, 0);
          btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
        }, step * 320);
      });
    };
    document.getElementById('td-music-done').onclick = ()=>worldComplete('Bravo! Wonderful music!', 'رائع! عزف جميل جداً!');
  }

  /* === GAME 4 & 7: RECYCLING & VEHICLES (Tap-to-Place Sorting — Toddler-Friendly!) === */
  function renderSortRound(){
    const item = pickItems(T.w.id, T.w.items, 1)[0];
    T.miss = 0;
    const binTarget = T.w.bins.find(b=>b.id === item.bin);
    const promptEn = `Where does the ${item.en} go? Tap ${binTarget.en}!`;
    const promptAr = `وين نضع ${item.ar}؟`;

    gameShell(T.w, `
      <div class="td-prompt"><b dir="ltr">${esc(item.en)}</b><small>${esc(promptAr)}</small></div>
      <div class="td-sort-item" id="td-sort-item">
        <span class="em">${item.em}</span>
        ${item.sound ? `<small dir="ltr">${esc(item.sound)}</small>` : ''}
      </div>
      <div class="td-bins">
        ${T.w.bins.map(b=>`<button class="td-bin" data-bin="${esc(b.id)}" style="--bc:${b.color}">
          <span class="em">${b.em}</span>
          <b dir="ltr">${esc(b.en)}</b>
          <small>${esc(b.ar)}</small>
        </button>`).join('')}
      </div>`, dotsHtml(T.round, T.total));

    document.getElementById('td-hear-btn').onclick = ()=>tspeak(promptEn, promptAr);
    document.getElementById('td-sort-item').onclick = ()=>tspeak(item.en + '! ' + (item.sound || ''), item.ar);
    tspeak(promptEn, promptAr);

    app.querySelectorAll('.td-bin').forEach(btn=>btn.onclick=()=>{
      if(debounced() || T.lock) return;
      if(btn.dataset.bin === item.bin){
        T.lock = true;
        btn.classList.add('yes');
        markItem(T.w.id, item.id, true);
        playCheer();
        if(typeof burst === 'function') burst(item.em);
        tspeak(`Yes! ${item.en} goes in ${binTarget.en}!`, `أحسنت! ${binTarget.ar}`).then(()=>{
          T.lock = false; T.round++;
          if(T.round >= T.total) worldComplete('Great sorting!', 'ممتاز! رتّبت كل شيء!');
          else renderSortRound();
        });
      } else {
        T.miss++;
        btn.classList.add('wobble');
        setTimeout(()=>btn.classList.remove('wobble'), 450);
        tspeak(`Try the ${binTarget.en} one!`);
        if(T.miss >= 2){
          const right = app.querySelector(`.td-bin[data-bin="${item.bin}"]`);
          if(right) right.classList.add('glow');
        }
      }
    });
  }

  /* === GAME 5: COLORS & SHAPES BUBBLE POP === */
  function renderBubblesRound(){
    const choices = pickItems(T.w.id, T.w.items, 4);
    const target = choices[0];
    const shown = shuffle(choices);
    T.miss = 0;
    const promptEn = `Pop the ${target.en}!`;
    const promptAr = `فرقع ${target.ar}!`;

    gameShell(T.w, `
      <div class="td-prompt"><b dir="ltr">${esc(promptEn)}</b><small>${esc(promptAr)}</small></div>
      <div class="td-bubbles">
        ${shown.map((it,idx)=>`<button class="td-bubble" data-id="${esc(it.id)}" style="--bc:${it.color};--d:${idx*0.4}s">
          <span>${it.em}</span>
        </button>`).join('')}
      </div>`, dotsHtml(T.round, T.total));

    document.getElementById('td-hear-btn').onclick = ()=>tspeak(promptEn, promptAr);
    tspeak(promptEn, promptAr);

    app.querySelectorAll('.td-bubble').forEach(btn=>btn.onclick=()=>{
      if(debounced() || T.lock) return;
      const it = shown.find(x=>x.id === btn.dataset.id);
      if(it.id === target.id){
        T.lock = true;
        btn.classList.add('popped');
        markItem(T.w.id, target.id, true);
        tone(680, 0.08, 'sine', 0.25, 0); tone(980, 0.12, 'sine', 0.2, 0.06);
        if(typeof burst === 'function') burst('💥');
        tspeak(`Pop! ${it.en}!`, it.ar).then(()=>{
          T.lock = false; T.round++;
          if(T.round >= T.total) worldComplete('Pop pop pop! Amazing!', 'رائع! فرقعت كل الفقاعات!');
          else renderBubblesRound();
        });
      } else {
        T.miss++;
        btn.classList.add('wobble');
        setTimeout(()=>btn.classList.remove('wobble'), 450);
        tspeak(`That's ${it.en}! Pop ${target.en}!`);
        if(T.miss >= 2){
          const right = app.querySelector(`.td-bubble[data-id="${target.id}"]`);
          if(right) right.classList.add('glow');
        }
      }
    });
  }

  /* === GAME 6: SEASONS & WEATHER EXPLORER === */
  function renderWeatherGame(){
    const seen = new Set();
    const cur = T.w.items[0];
    gameShell(T.w, `
      <div class="td-weather-sky" id="td-wsky" style="background:${cur.sky}">
        <div class="td-w-particles" id="td-wpart">${cur.particles.map((p,i)=>`<span style="--d:${i*0.5}s">${p}</span>`).join('')}</div>
        <div class="td-w-hero" id="td-whero">${cur.em}</div>
        <b id="td-wlbl" dir="ltr">${esc(cur.en)}</b>
        <small id="td-war">${esc(cur.ar)}</small>
      </div>
      <div class="td-weather-bar">
        ${T.w.items.map(it=>`<button class="td-wbtn" data-wid="${esc(it.id)}"><span>${it.em}</span><small>${esc(it.ar)}</small></button>`).join('')}
      </div>`, '');

    document.getElementById('td-hear-btn').onclick = ()=>tspeak('Tap a season! Sun, rain, snow, or spring!');
    tspeak('Tap a season! Sun, rain, snow, or spring!');

    app.querySelectorAll('.td-wbtn').forEach(btn=>btn.onclick=()=>{
      if(debounced()) return;
      const it = T.w.items.find(x=>x.id === btn.dataset.wid);
      seen.add(it.id);
      const sky = document.getElementById('td-wsky');
      if(sky) sky.style.background = it.sky;
      document.getElementById('td-whero').textContent = it.em;
      document.getElementById('td-wlbl').textContent = it.en;
      document.getElementById('td-war').textContent = it.ar;
      document.getElementById('td-wpart').innerHTML = it.particles.map((p,i)=>`<span style="--d:${i*0.4}s">${p}</span>`).join('');
      playCheer();
      tspeak(it.say, it.ar);
      if(seen.size >= T.w.items.length){
        setTimeout(()=>worldComplete('You explored all four seasons!', 'رائع! تعرّفت على الفصول الأربعة!'), 1800);
      }
    });
  }

  /* === GAME 8: GOODNIGHT STARS (Bedtime Wind-Down Ritual) === */
  function renderBedtimeGame(){
    if(window.FP && FP.bedtime && !FP.bedtime.isOn()) FP.bedtime.set(true);
    const friends = T.w.friends.slice();
    let asleep = 0;
    gameShell(T.w, `
      <div class="td-night-sky">
        <div class="td-prompt calm"><b dir="ltr">Tap each friend to say Goodnight 🌙</b><small>المس كل صديق لتقول له: تصبح على خير</small></div>
        <div class="td-night-grid">
          ${friends.map((f,i)=>`<button class="td-sleep-btn" data-fi="${i}">
            <span class="em">${f.em}</span>
            <b dir="ltr">${esc(f.en)}</b>
            <small>${esc(f.ar)}</small>
          </button>`).join('')}
        </div>
        <p class="td-dua">🌙 «بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا»</p>
      </div>`, '');

    document.getElementById('td-hear-btn').onclick = ()=>tspeak('Tap each friend to say goodnight.', 'تصبح على خير');
    tspeak('Time to rest. Tap each friend to say goodnight.');

    app.querySelectorAll('.td-sleep-btn').forEach(btn=>btn.onclick=()=>{
      if(btn.classList.contains('asleep') || debounced()) return;
      const f = friends[+btn.dataset.fi];
      btn.classList.add('asleep');
      playLullabyNote(asleep);
      asleep++;
      tspeak(f.en + '. Shhh…', f.ar);
      if(asleep >= friends.length){
        setTimeout(()=>{
          worldComplete('Goodnight! Sweet dreams!', 'تصبح على خير يا بطل، نوم العافية! 🌙');
        }, 1600);
      }
    });
  }
})();
