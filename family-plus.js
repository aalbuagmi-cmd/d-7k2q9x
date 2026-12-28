/* ===== Family Plus Engine v2 (family-plus.js) =====
   Platform-wide deep interactive modes for EVERY family member:
   - FP.progress & FP.mastery (70/30 adaptive) & FP.bedtime (Wind-Down Arc)
   - Talent Lab Multi-Method Discovery:
     * #t-quiz-<who>   : Interactive "Would You Rather" Talent Discovery Quiz + Parent Coaching Report
     * #t-tryout-<who> : In-App Skill Tryouts (Real Drawing Studio Canvas, Swimming Coach & Breath Timer, Logic Puzzle, Story Spark)
   - Wadha (#w-speed)  : 60-Second Multi-Subject Speed Challenge + Combo Multiplier + Focus Timer
   - Noura (#k-stickers, #k-draw) : Collectible Sticker Album + Rainbow Drawing & Swimming Art Canvas
   - Mama (#m-cards, #m-phrases, #m-build) : Smart Flashcards + Daily Phrasebook/Roleplay + Sentence Builder
   - Quran (#q-adhkar, #q-adhkar-sleep, #q-order-<id>) : Interactive Adhkar Counter + Verse Ordering Game */
(function(){
  const LS_PROG = 'daftar-fp-prog';
  const LS_MAST = 'daftar-fp-mast';
  const LS_BED  = 'daftar-fp-bed';
  const LS_TQUIZ = 'daftar-fp-tquiz';

  function dayKey(d){ const dt = d || new Date(); return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0'); }
  function prevDayKey(){ const dt = new Date(); dt.setDate(dt.getDate()-1); return dayKey(dt); }
  function jget(k, def){ try{ const s = (typeof lsGet==='function'?lsGet(k):localStorage.getItem(k)); return s?JSON.parse(s):def; }catch(e){ return def; } }
  function jset(k, v){ try{ const s = JSON.stringify(v); if(typeof lsSet==='function') lsSet(k, s); else localStorage.setItem(k, s); }catch(e){} }

  /* --- 1. Unified Family Progress & Streaks --- */
  const progress = {
    all(){ return jget(LS_PROG, {}); },
    get(who){ const a = this.all(); return a[who] || { stars:0, streak:0, lastDay:'', topics:{}, stickers:[] }; },
    addStars(who, n, topic){
      const a = this.all();
      const cur = a[who] || { stars:0, streak:0, lastDay:'', topics:{}, stickers:[] };
      const td = dayKey();
      if(cur.lastDay !== td){ cur.streak = (cur.lastDay === prevDayKey()) ? (cur.streak||0)+1 : 1; cur.lastDay = td; }
      cur.stars = (cur.stars||0) + (n||1);
      if(topic){ cur.topics = cur.topics||{}; cur.topics[topic] = (cur.topics[topic]||0)+1; }
      a[who] = cur; jset(LS_PROG, a);
      if(typeof OWN!=='undefined' && OWN && typeof put==='function'){ try{ put('learners/fp', a); }catch(e){} }
      return cur;
    },
    totalStars(){ return Object.values(this.all()).reduce((s,x)=>s+(x.stars||0), 0); }
  };

  /* --- 2. 70/30 Adaptive Mastery Engine --- */
  const mastery = {
    all(){ return jget(LS_MAST, {}); },
    record(scope, id, ok){
      const m = this.all(), k = scope+':'+id;
      const cur = m[k] || { seen:0, ok:0, miss:0, last:0 };
      cur.seen++; if(ok) cur.ok++; else cur.miss++; cur.last = Date.now();
      m[k] = cur; jset(LS_MAST, m); return cur;
    },
    select(scope, items, count){
      if(!items||!items.length) return [];
      const n = Math.min(count||4, items.length), m = this.all(), fresh=[], review=[];
      items.forEach(it=>{
        const id = it.id||it.en||it.w||JSON.stringify(it), rec = m[scope+':'+id];
        if(!rec || rec.seen===0 || rec.miss>=rec.ok) fresh.push({it}); else review.push({it});
      });
      const sh = arr => arr.slice().sort(()=>Math.random()-0.5);
      const nf = Math.min(fresh.length, Math.max(1, Math.round(n*0.35)));
      const out = sh(fresh).slice(0, nf).map(x=>x.it).concat(sh(review).slice(0, n-nf).map(x=>x.it));
      if(out.length < n) out.push(...sh(items.filter(x=>!out.includes(x))).slice(0, n-out.length));
      return out;
    }
  };

  /* --- 3. Bedtime Wind-Down Arc --- */
  let windTimer = null;
  const bedtime = {
    state(){ return jget(LS_BED, { on:false, mins:0, startedAt:0 }); },
    isOn(){ return !!this.state().on; },
    apply(){ document.body.classList.toggle('bedtime', this.isOn()); },
    set(on){ const st=this.state(); st.on=!!on; jset(LS_BED, st); this.apply(); },
    toggle(){ this.set(!this.isOn()); return this.isOn(); },
    startSession(mins){ const st=this.state(); st.mins=+mins||0; st.startedAt=st.mins>0?Date.now():0; jset(LS_BED, st); this.checkWindDown(); },
    checkWindDown(){
      clearTimeout(windTimer); const st=this.state(); if(!st.mins||!st.startedAt) return;
      const left = st.mins - (Date.now()-st.startedAt)/60000;
      if(left <= 2){ if(!this.isOn()) this.set(true); this.showWindBanner(); }
      else windTimer = setTimeout(()=>this.checkWindDown(), Math.min(60000, (left-2)*60000));
    },
    showWindBanner(){
      if(document.getElementById('fp-wind-banner')) return;
      const b = document.createElement('div'); b.id='fp-wind-banner'; b.className='fp-wind-banner';
      b.innerHTML = `<span>🌙 البومة نعست… حان وقت الهدوء قبل النوم!</span>
        <div class="fp-wind-acts"><a href="#b-bedtime">⭐ نجوم النوم</a><a href="#q-adhkar-sleep">🤲 أذكار النوم</a><button type="button" id="fp-wind-x">✕</button></div>`;
      document.body.appendChild(b); document.getElementById('fp-wind-x').onclick = ()=>b.remove();
    }
  };
  bedtime.apply();

  /* --- 4. Extra Routes Dispatcher --- */
  function route(h){
    return h==='m-cards' || h==='m-phrases' || h==='m-build' ||
           h==='q-adhkar' || h==='q-adhkar-sleep' || h.startsWith('q-order-') ||
           h==='k-stickers' || h==='k-draw' || h==='w-speed' ||
           h.startsWith('t-quiz-') || h.startsWith('t-tryout-');
  }
  function renderExtra(h){
    if(typeof hush==='function') hush();
    if(typeof micOff==='function') micOff();
    if(h==='m-cards') return renderMamaCards();
    if(h==='m-phrases') return renderMamaPhrases();
    if(h==='m-build') return renderMamaBuilder();
    if(h==='q-adhkar' || h==='q-adhkar-sleep') return renderAdhkar(h==='q-adhkar-sleep'?'sleep':'morning');
    if(h.startsWith('q-order-')) return renderSurahOrder(h.slice(8));
    if(h==='k-stickers') return renderNouraStickers();
    if(h==='k-draw') return renderDrawingStudio('noura', '#noura', 'مرسم نورة السحري 🎨🏊‍♀️');
    if(h==='w-speed') return renderWadhaSpeed();
    if(h.startsWith('t-quiz-')) return renderTalentQuiz(h.slice(7));
    if(h.startsWith('t-tryout-')) return renderTalentTryout(h.slice(9));
  }

  /* =========================================================================
     5. MULTI-METHOD TALENT & PASSION DISCOVERY LAB (Quiz + In-App Tryouts!)
     ========================================================================= */
  const TQUIZ_QS = [
    {q:'لو عندك ساعة حرة اليوم، أي نشاط تختاره أولاً؟', a:{t:'🎨 أرسم لوحة أو أصمّم شخصية', d:'draw'}, b:{t:'🏊 أسبح أو أتحرك وأتدرب رياضياً', d:'swim'}},
    {q:'في الرحلة العائلية، وش أكثر شيء يشد انتباهك؟', a:{t:'🧩 حل الألغاز وتركيب الأشياء', d:'logic'}, b:{t:'📖 تأليف قصة أو حكاية عن المكان', d:'story'}},
    {q:'لو جبت لك صندوق أدوات، وش تسوي فيه؟', a:{t:'🧱 أبني جسراً أو مجسماً قوياً', d:'build'}, b:{t:'🔬 أجرب تجربة علمية ممتعة', d:'science'}},
    {q:'أي تحدٍّ يحمسك أكثر في المسبح أو النادي؟', a:{t:'🏊 أتعلم حركة سباحة جديدة وأحسّن نفَسي', d:'swim'}, b:{t:'🤝 أساعد الفريق وأنظم اللعبة معهم', d:'help'}},
    {q:'أي مشروع عائلي تستمتع فيه أكثر؟', a:{t:'🎨 تصميم بوستر وألوان للمنزل', d:'draw'}, b:{t:'🍳 تحضير طبق فواكه وعصير للعائلة', d:'cook'}},
    {q:'إذا شاهدت شيئاً غريباً في الطبيعة، ماذا تفعل؟', a:{t:'🌿 أتأمله وأبحث عن معلومات عنه', d:'nature'}, b:{t:'🎭 أمثّل مشهداً عنه وأحكيه بصوت معبّر', d:'speak'}},
    {q:'في نهاية الأسبوع، أي مغامرة تختار؟', a:{t:'🏊 يوم سباحة ونشاط رياضي', d:'swim'}, b:{t:'🎨 مرسم ألوان وتصميم إبداعي', d:'draw'}},
    {q:'ما أكثر شعور يفرحك بعد الإنجاز؟', a:{t:'🔬 أنني اكتشفت كيف يعمل الشيء', d:'science'}, b:{t:'🧱 أنني صنعت شيئاً جميلاً بيدي', d:'build'}}
  ];
  const TALENT_TIPS = {
    draw: 'وفّروا له دفتر رسم مفتوحاً وألواناً متنوعة، وعلّقوا رسوماته في البيت وشجّعوه على شرح قصتها.',
    swim: 'شجّعوه على تمرينات النفَس والطفو والانتظام في السباحة؛ فهي تنمّي الثقة واللياقة والهدوء قبل النوم.',
    logic: 'الألغاز والتركيب والألعاب الذهنية والبرمجة البسيطة تفتح له آفاقاً رائعة.',
    story: 'اسألوا «ماذا حدث بعد ذلك؟» وسجّلوا حكاياته بصوته ليسمعها بفخر.',
    build: 'المكعبات والأوراق والكرتون لتحويل أفكاره لمجسمات حقيقية.',
    science: 'تجارب منزلية آمنة (طفو، ظلال، نباتات) تغذي فضوله العلمي.',
    speak: 'أعطوه دقيقة يومياً لتقديم «نشرة أخبار البيت» أو تمثيل قصة قصيرة.',
    nature: 'العناية بنبتة صغيرة ومراقبة الطيور والنجوم تنمي حسّه بالتأمل.',
    cook: 'إشراكه في تزيين الأطباق والعصائر يعزز الاستقلالية والإبداع.',
    help: 'تكليفه بمسؤولية صغيرة (مثل تعليم أخيه الصغير ٥ دقائق) يبني شخصيته القيادية.'
  };

  function renderTalentQuiz(who){
    let i = 0; const scores = {};
    function draw(){
      if(i >= TQUIZ_QS.length){
        const sorted = Object.entries(scores).sort((a,b)=>b[1]-a[1]).slice(0, 3);
        const allQ = jget(LS_TQUIZ, {}); allQ[who] = { date: dayKey(), top: sorted }; jset(LS_TQUIZ, allQ);
        progress.addStars(who, 2, 'talent-quiz');
        if(typeof confetti === 'function') confetti(90);
        const domName = id => (typeof TALENT!=='undefined'&&TALENT&&TALENT.domains.find(x=>x.id===id)) || {em:'⭐', name:id};
        app.innerHTML = `<section class="band top talent"><div class="wrap">
          <a class="back" href="#t-${esc(who)}">→ العودة لمختبر المواهب</a>
          <div class="done-card"><div class="big">🧭</div><h2>ملف الميول والمواهب المكتشفة!</h2>
          <p>بناءً على اختياراتك، هذه أقوى ٣ مجالات تلمع فيها الآن:</p>
          <div class="fp-tresults">${sorted.map(([id, sc], idx)=>{
            const d = domName(id);
            return `<div class="fp-tres"><b>#${arD(idx+1)} ${d.em} ${esc(d.name)}</b><p>${esc(TALENT_TIPS[id]||'')}</p></div>`;
          }).join('')}</div>
          <div class="go" style="justify-content:center;margin-top:16px">
            <a class="btn" href="#t-tryout-${esc(who)}">🎨🏊 جرّب موهبتك الآن داخل التطبيق</a>
            <a class="btn ghost" href="#t-${esc(who)}">التحديات اليومية</a>
          </div></div></div></section>`;
        return;
      }
      const q = TQUIZ_QS[i];
      app.innerHTML = `<section class="band top talent"><div class="wrap">
        <a class="back" href="#t-${esc(who)}">→ رجوع</a>
        <div class="fp-head"><h1>🧭 اختبار اكتشاف الميول</h1><small>سؤال ${arD(i+1)} من ${arD(TQUIZ_QS.length)}</small></div>
        <div class="fp-quiz-card">
          <h2>${esc(q.q)}</h2>
          <div class="fp-qchoices">
            <button class="fp-qbtn" data-d="${esc(q.a.d)}">${esc(q.a.t)}</button>
            <button class="fp-qbtn" data-d="${esc(q.b.d)}">${esc(q.b.t)}</button>
          </div>
        </div></div></section>`;
      app.querySelectorAll('.fp-qbtn').forEach(b=>b.onclick=()=>{
        const d = b.dataset.d; scores[d] = (scores[d]||0) + 1;
        if(typeof sfx==='function') sfx('ok');
        i++; draw();
      });
    }
    draw();
  }

  /* --- In-App Skill Tryouts (Drawing Studio + Swimming Coach + Logic + Story) --- */
  function renderTalentTryout(who){
    let tab = 'draw';
    function draw(){
      app.innerHTML = `<section class="band top talent"><div class="wrap">
        <a class="back" href="#t-${esc(who)}">→ مختبر المواهب</a>
        <div class="fp-head"><h1>✨ مختبر التجربة السريعة</h1><small>جرّب هواياتك ومهاراتك مباشرة الآن!</small></div>
        <div class="stages">
          <button class="chip${tab==='draw'?' on':''}" data-tt="draw">🎨 مرسم حر</button>
          <button class="chip${tab==='swim'?' on':''}" data-tt="swim">🏊 مدرب السباحة والنفَس</button>
          <button class="chip${tab==='logic'?' on':''}" data-tt="logic">🧩 لغز منطقي</button>
          <button class="chip${tab==='story'?' on':''}" data-tt="story">📖 شرارة قصة</button>
        </div>
        <div id="fp-tryout-body"></div>
      </div></section>`;
      app.querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{ tab = b.dataset.tt; draw(); });
      const body = document.getElementById('fp-tryout-body');
      if(tab === 'draw') mountInlineCanvas(body, who);
      else if(tab === 'swim') mountSwimCoach(body, who);
      else if(tab === 'logic') mountLogicTryout(body, who);
      else mountStorySpark(body, who);
    }
    draw();
  }

  function mountInlineCanvas(container, who){
    const colors = ['#1f1c2e','#ff595e','#ff922b','#ffca3a','#51cf66','#22b8cf','#339af0','#7950f2','rainbow'];
    let color = '#339af0', size = 10, hue = 0, bgTheme = 'white';
    container.innerHTML = `<div class="fp-studio">
      <div class="fp-studio-bar">
        <span>اختر خلفية للرسم:</span>
        <button class="chip on" data-bg="white">📄 ورقة بيضاء</button>
        <button class="chip" data-bg="pool">🏊 مسبح وبحر</button>
        <button class="chip" data-bg="sky">🌈 سماء وغيوم</button>
      </div>
      <div class="fp-cv-wrap" id="fp-cv-wrap"><canvas id="fp-draw-cv" width="640" height="380"></canvas></div>
      <div class="td-palette" style="margin-top:10px">
        ${colors.map(c=>`<button class="td-swatch${c===color?' on':''}" data-c="${c}" style="background:${c==='rainbow'?'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)':c}">${c==='rainbow'?'🌈':''}</button>`).join('')}
        <button class="btn ghost small" id="fp-sz">سمك القلم: متوسط</button>
        <button class="btn ghost small" id="fp-clr">🧽 مسح</button>
        <button class="btn ok small" id="fp-save-art">⭐ أعجبتني رسمتي!</button>
      </div>
    </div>`;
    const cv = document.getElementById('fp-draw-cv'), g = cv.getContext('2d');
    function fillBg(){
      g.clearRect(0,0,640,380);
      if(bgTheme==='pool'){
        const gr = g.createLinearGradient(0,0,0,380); gr.addColorStop(0,'#a5d8ff'); gr.addColorStop(0.45,'#4dabf7'); gr.addColorStop(1,'#1864ab');
        g.fillStyle = gr; g.fillRect(0,0,640,380);
        g.font='44px sans-serif'; g.fillText('🐬', 500, 260); g.fillText('☀️', 40, 60);
      } else if(bgTheme==='sky'){
        const gr = g.createLinearGradient(0,0,0,380); gr.addColorStop(0,'#d0ebff'); gr.addColorStop(0.75,'#fff9db'); gr.addColorStop(1,'#8ce99a');
        g.fillStyle = gr; g.fillRect(0,0,640,380);
      } else { g.fillStyle='#ffffff'; g.fillRect(0,0,640,380); }
    }
    fillBg();
    let on = false;
    const pos = e=>{ const r = cv.getBoundingClientRect(); return [(e.clientX-r.left)*640/r.width, (e.clientY-r.top)*380/r.height]; };
    cv.onpointerdown = e=>{ on=true; cv.setPointerCapture(e.pointerId); const [x,y]=pos(e); g.beginPath(); g.moveTo(x,y); };
    cv.onpointermove = e=>{
      if(!on) return; const [x,y]=pos(e); hue=(hue+5)%360;
      g.strokeStyle = color==='rainbow'?`hsl(${hue},92%,52%)`:color;
      g.lineWidth = size; g.lineCap='round'; g.lineJoin='round';
      g.lineTo(x,y); g.stroke(); g.beginPath(); g.moveTo(x,y);
    };
    cv.onpointerup = ()=>{ on=false; };
    container.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{
      bgTheme = b.dataset.bg;
      container.querySelectorAll('[data-bg]').forEach(x=>x.classList.toggle('on', x===b));
      fillBg();
    });
    container.querySelectorAll('.td-swatch').forEach(b=>b.onclick=()=>{
      color = b.dataset.c;
      container.querySelectorAll('.td-swatch').forEach(x=>x.classList.toggle('on', x===b));
    });
    document.getElementById('fp-sz').onclick = (e)=>{ size = size===10?20:size===20?5:10; e.target.textContent = 'سمك القلم: '+(size===5?'رفيع':size===10?'متوسط':'سميك'); };
    document.getElementById('fp-clr').onclick = fillBg;
    document.getElementById('fp-save-art').onclick = ()=>{
      progress.addStars(who, 2, 'draw');
      if(window.SP && SP.saveArt) SP.saveArt(who, cv.toDataURL('image/png'), 'لوحة من المرسم الحر');
      if(window.AE) AE.sfx.chestOpen();
      if(typeof confetti==='function') confetti(80);
      location.hash = 'gallery';
    };
  }

  function mountSwimCoach(container, who){
    const drills = [
      {em:'🫧', t:'تمرين الفقاعات (تنظيم النفَس)', d:'شهيق عميق ٣ ثوانٍ ← زفير بطيء كالفقاعات ٥ ثوانٍ', secs:8},
      {em:'🏊', t:'ذراع السباحة الحرة (Freestyle)', d:'حرّك ذراعيك بالتناوب للأمام بسلاسة مع شدّ الظهر', secs:15},
      {em:'🦵', t:'ركلات الماء السريعة (Flutter Kicks)', d:'اجلس على طرف السرير وحرّك قدميك ركلات سريعة ومنتظمة', secs:15},
      {em:'⭐', t:'وضعية الطفو الهادئ (Starfish Float)', d:'استلقِ على ظهرك وافرد يديك ورجليك كالنجمة وتنفس بهدوء', secs:10}
    ];
    let di = 0, iv = null;
    function draw(){
      const dr = drills[di];
      container.innerHTML = `<div class="fp-swim-box">
        <div class="fp-swim-em">${dr.em}</div>
        <h2>${esc(dr.t)}</h2>
        <p>${esc(dr.d)}</p>
        <div class="fp-swim-timer" id="fp-sw-t">${arD(dr.secs)} ثانية</div>
        <div class="go" style="justify-content:center;margin-top:12px">
          <button class="btn ok" id="fp-sw-go">▶ ابدأ التمرين</button>
          <button class="btn ghost" id="fp-sw-next">التمرين التالي ⏭️</button>
        </div>
      </div>`;
      document.getElementById('fp-sw-go').onclick = ()=>{
        clearInterval(iv); let left = dr.secs;
        const el = document.getElementById('fp-sw-t');
        iv = setInterval(()=>{
          left--;
          if(el) el.textContent = left > 0 ? arD(left) + ' ثانية' : '✓ أحسنت يا بطل السباحة!';
          if(left <= 0){
            clearInterval(iv); progress.addStars(who, 1, 'swim');
            if(typeof sfx==='function') sfx('ok'); if(typeof burst==='function') burst('🏊');
          }
        }, 1000);
      };
      document.getElementById('fp-sw-next').onclick = ()=>{ clearInterval(iv); di = (di+1)%drills.length; draw(); };
    }
    draw();
  }

  function mountLogicTryout(container, who){
    const puzzles = [
      {q:'ما العدد التالي في النمط: ٢ ، ٤ ، ٨ ، ١٦ ، ... ؟', opts:['٢٠','٢٤','٣٢','١٨'], ok:2},
      {q:'سبّاح يقطع حوض المسبح في ٢٠ ثانية، كم ثانية يحتاج ليذهب ويعود مرتين (٤ أشواط)؟', opts:['٤٠ ثانية','٦٠ ثانية','٨٠ ثانية','١٠٠ ثانية'], ok:2},
      {q:'معك ٣ ألوان (أحمر، أصفر، أزرق). إذا مزجنا الأزرق مع الأصفر نحصل على:', opts:['بنفسجي','أخضر','برتقالي','بني'], ok:1}
    ];
    let pi = 0;
    function draw(){
      const p = puzzles[pi];
      container.innerHTML = `<div class="fp-swim-box">
        <h2>🧩 ${esc(p.q)}</h2>
        <div class="fp-ropts" style="margin-top:12px">${p.opts.map((o,j)=>`<button class="fp-ropt" style="text-align:right" data-j="${j}">${esc(o)}</button>`).join('')}</div>
        <p class="min" id="fp-lg-m"></p>
      </div>`;
      container.querySelectorAll('.fp-ropt').forEach(b=>b.onclick=()=>{
        const m = document.getElementById('fp-lg-m');
        if(+b.dataset.j === p.ok){
          b.classList.add('yes'); progress.addStars(who, 1, 'logic');
          if(typeof sfx==='function') sfx('ok');
          m.textContent = 'إجابة عبقرية! 🌟';
          setTimeout(()=>{ pi = (pi+1)%puzzles.length; draw(); }, 1000);
        } else { b.classList.add('no'); m.textContent = 'فكّر مرة ثانية — قريب جداً!'; }
      });
    }
    draw();
  }

  function mountStorySpark(container, who){
    const prompts = [
      '🏊 تخيّل أنك غصت في المسبح فوجدت باباً سرياً يؤدي إلى مدينة تحت الماء… ماذا رأيت هناك؟',
      '🎨 لو أن كل شيء ترسمه بقلمك يتحول إلى حقيقة لمدة يوم واحد، ما أول ٣ أشياء سترسمها؟',
      '🚀 انطلقت العائلة في رحلة إلى كوكب جديد كله ألوان وموسيقى… من كان قائد الرحلة؟'
    ];
    let si = 0;
    function draw(){
      container.innerHTML = `<div class="fp-swim-box">
        <h2>📖 شرارة قصة</h2>
        <p style="font-size:20px;line-height:1.7">${esc(prompts[si])}</p>
        <div class="go" style="justify-content:center;margin-top:12px">
          <button class="btn ghost" id="fp-st-nx">🎲 فكرة قصة أخرى</button>
          <button class="btn ok" id="fp-st-ok">⭐ حكيت القصة للعائلة!</button>
        </div>
      </div>`;
      document.getElementById('fp-st-nx').onclick = ()=>{ si = (si+1)%prompts.length; draw(); };
      document.getElementById('fp-st-ok').onclick = ()=>{ progress.addStars(who, 1, 'story'); if(typeof confetti==='function') confetti(60); };
    }
    draw();
  }

  function renderDrawingStudio(who, backHash, title){
    app.innerHTML = `<section class="band top"><div class="wrap">
      <a class="back" href="${backHash}">→ رجوع</a>
      <h1 style="margin:10px 0">${esc(title)}</h1>
      <div id="fp-solo-canvas"></div>
    </div></section>`;
    mountInlineCanvas(document.getElementById('fp-solo-canvas'), who);
  }

  /* =========================================================================
     6. WADHA 60-SECOND SPEED CHALLENGE (All 7 Subjects + Combo Multiplier!)
     ========================================================================= */
  function renderWadhaSpeed(){
    const pool = [];
    if(typeof ACTS !== 'undefined'){
      ACTS.filter(a=>!a.who).forEach(a=>{
        (a.steps||[]).forEach(s=>{ if(s.kind==='choice' && s.options && s.options.length) pool.push({s, subj:a.subject}); });
      });
    }
    const qs = pool.sort(()=>Math.random()-0.5);
    let idx = 0, score = 0, combo = 0, left = 60, iv = null;
    function finish(){
      clearInterval(iv);
      const stars = Math.max(1, Math.floor(score/20));
      progress.addStars('wadha', stars, 'speed');
      if(typeof confetti==='function') confetti(100);
      app.innerHTML = `<section class="band top"><div class="wrap"><a class="back" href="#wadha">→ دفتر وضحى</a>
        <div class="done-card"><div class="big">⚡</div><h2>انتهى التحدي السريع!</h2>
        <p>جمعتِ <b>${arD(score)}</b> نقطة وكسبتِ <b>${arD(stars)} ⭐</b>!</p>
        <div class="go" style="justify-content:center"><button class="btn" id="ws-again">🔁 تحدٍّ جديد</button><a class="btn ghost" href="#wadha">رجوع</a></div></div></div></section>`;
      document.getElementById('ws-again').onclick = ()=>renderWadhaSpeed();
    }
    function draw(){
      if(left <= 0 || idx >= qs.length) return finish();
      const {s} = qs[idx];
      app.innerHTML = `<section class="band top"><div class="wrap">
        <a class="back" href="#wadha" id="ws-exit">→ إيقاف</a>
        <div class="fp-speed-bar">
          <span>⏱ <b id="ws-t">${arD(left)}</b> ث</span>
          <span>⚡ النقاط: <b>${arD(score)}</b></span>
          <span>🔥 كومبو: <b>x${arD(Math.max(1, combo))}</b></span>
        </div>
        <div class="fp-quiz-card">
          <h2>${esc(s.prompt)}</h2>
          <div class="fp-ropts">${s.options.map((o,j)=>`<button class="fp-ropt" style="text-align:right" data-j="${j}">${esc(o)}</button>`).join('')}</div>
        </div></div></section>`;
      document.getElementById('ws-exit').onclick = ()=>clearInterval(iv);
      app.querySelectorAll('.fp-ropt').forEach(b=>b.onclick=()=>{
        if(+b.dataset.j === s.correct){
          combo++; score += 10 * Math.min(3, combo);
          if(typeof sfx==='function') sfx('ok');
        } else { combo = 0; }
        idx++; draw();
      });
    }
    iv = setInterval(()=>{ left--; const el=document.getElementById('ws-t'); if(el) el.textContent=arD(left); if(left<=0) finish(); }, 1000);
    draw();
  }

  /* =========================================================================
     7. MAMA SMART FLASHCARDS, PHRASEBOOK & SENTENCE BUILDER
     ========================================================================= */
  const MAMA_VOCAB = [
    {id:'v1', en:'Nice to meet you', ar:'سعيدة بلقائك', cat:'التعارف'},
    {id:'v2', en:'How much is this?', ar:'كم سعر هذا؟', cat:'التسوّق'},
    {id:'v3', en:'My kids love drawing and swimming', ar:'أطفالي يحبون الرسم والسباحة', cat:'العائلة'},
    {id:'v4', en:'I would like a cup of coffee, please', ar:'أريد كوب قهوة من فضلك', cat:'المقهى'},
    {id:'v5', en:'We have swimming class today', ar:'لدينا حصة سباحة اليوم', cat:'العائلة'},
    {id:'v6', en:'Excuse me, can you help me?', ar:'عفواً، هل يمكنك مساعدتي؟', cat:'يومي'},
    {id:'v7', en:'Where is the pharmacy?', ar:'أين الصيدلية؟', cat:'العيادة'},
    {id:'v8', en:'Can I pay by card?', ar:'هل أقدر أدفع بالبطاقة؟', cat:'التسوّق'},
    {id:'v9', en:'Could you repeat that slowly?', ar:'هل يمكنك إعادتها ببطء؟', cat:'يومي'},
    {id:'v10', en:'What time is the flight?', ar:'متى موعد الرحلة؟', cat:'المطار'}
  ];

  function renderMamaCards(){
    const deck = mastery.select('mama-fc', MAMA_VOCAB, 6);
    let idx = 0, flipped = false;
    function draw(){
      if(idx >= deck.length){
        progress.addStars('mama', 2, 'flashcards'); if(typeof confetti==='function') confetti(70);
        app.innerHTML = `<section class="band top mama"><div class="wrap"><a class="back" href="#mama">→ ركن ماما</a>
          <div class="done-card"><div class="big">🌟</div><h2>أحسنتِ يا ماما!</h2>
          <p>راجعتِ ${arD(deck.length)} بطاقات ذكية.</p>
          <div class="go" style="justify-content:center"><button class="btn" id="fc-again">جولة جديدة 🔁</button><a class="btn ghost" href="#mama">رجوع</a></div></div></div></section>`;
        document.getElementById('fc-again').onclick = ()=>renderMamaCards(); return;
      }
      const c = deck[idx];
      app.innerHTML = `<section class="band top mama"><div class="wrap">
        <a class="back" href="#mama">→ ركن ماما</a>
        <div class="fp-head"><h1>بطاقات المراجعة الذكية 🃏</h1><small>${arD(idx+1)} من ${arD(deck.length)} · ${esc(c.cat)}</small></div>
        <div class="fp-fc${flipped?' flipped':''}" id="fp-fc"><div class="fp-fc-face">
          <span class="fp-fc-tag">${flipped?'المعنى بالعربي':'اضغطي لقلب البطاقة'}</span>
          <b dir="${flipped?'rtl':'ltr'}">${esc(flipped?c.ar:c.en)}</b>
          ${flipped?`<small dir="ltr" style="opacity:.75">${esc(c.en)}</small>`:''}
        </div></div>
        <div class="go" style="justify-content:center;margin-top:14px">
          <button class="btn ghost" id="fc-hear">🔊 اسمعي النطق</button>
          <button class="btn" id="fc-flip">🔄 اقلبي</button>
        </div>
        <div class="go" style="justify-content:center;margin-top:12px">
          <button class="btn ok" id="fc-ok">عرفتها ✓</button>
          <button class="btn ghost" id="fc-rev">راجعها لاحقاً 🔁</button>
        </div></div></section>`;
      const sp = ()=>typeof say==='function' && say(c.en, true, true);
      document.getElementById('fc-hear').onclick = sp;
      document.getElementById('fc-flip').onclick = ()=>{ flipped=!flipped; draw(); };
      document.getElementById('fp-fc').onclick = ()=>{ flipped=!flipped; draw(); };
      document.getElementById('fc-ok').onclick = ()=>{ mastery.record('mama-fc', c.id, true); idx++; flipped=false; draw(); };
      document.getElementById('fc-rev').onclick = ()=>{ mastery.record('mama-fc', c.id, false); idx++; flipped=false; draw(); };
      if(!flipped) sp();
    }
    draw();
  }

  const MAMA_BUILD = [
    {ar:'أطفالي يحبون الرسم والسباحة', words:['My','kids','love','drawing','and','swimming']},
    {ar:'أريد كوب قهوة من فضلك', words:['I','would','like','a','coffee','please']},
    {ar:'لدينا حصة سباحة اليوم', words:['We','have','swimming','class','today']},
    {ar:'هل يمكنك مساعدتي من فضلك؟', words:['Can','you','help','me','please?']}
  ];
  function renderMamaBuilder(){
    let i = 0, picked = [];
    function draw(){
      if(i >= MAMA_BUILD.length){
        progress.addStars('mama', 2, 'builder'); if(typeof confetti==='function') confetti(80);
        app.innerHTML = `<section class="band top mama"><div class="wrap"><a class="back" href="#mama">→ ركن ماما</a>
          <div class="done-card"><div class="big">🏆</div><h2>ممتازة يا ماما!</h2><p>كوّنتِ كل الجمل الإنجليزية بنجاح!</p>
          <div class="go" style="justify-content:center"><button class="btn" id="mb-re">🔁 جولة جديدة</button><a class="btn ghost" href="#mama">رجوع</a></div></div></div></section>`;
        document.getElementById('mb-re').onclick = ()=>renderMamaBuilder(); return;
      }
      const item = MAMA_BUILD[i];
      const rem = item.words.filter((w, idx)=>{
        const usedCount = picked.filter(x=>x===w).length;
        const beforeCount = item.words.slice(0, idx).filter(x=>x===w).length;
        return beforeCount >= usedCount;
      });
      const shuffled = rem.slice().sort((a,b)=>a.localeCompare(b));
      app.innerHTML = `<section class="band top mama"><div class="wrap">
        <a class="back" href="#mama">→ ركن ماما</a>
        <div class="fp-head"><h1>🧩 تحدّي تركيب الجمل</h1><small>جملة ${arD(i+1)} من ${arD(MAMA_BUILD.length)}</small></div>
        <div class="fp-quiz-card">
          <p class="min">كوّني الجملة الإنجليزية لمعنى:</p>
          <h2>${esc(item.ar)}</h2>
          <div class="fp-built" dir="ltr">${picked.map((w,k)=>`<button class="chip on" data-rm="${k}">${esc(w)}</button>`).join('') || '<span class="min">اضغطي على الكلمات بالترتيب…</span>'}</div>
          <div class="fp-chips" dir="ltr">${shuffled.map(w=>`<button class="chip" data-add="${esc(w)}">${esc(w)}</button>`).join('')}</div>
          <p class="min" id="mb-msg"></p>
        </div></div></section>`;
      app.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{
        picked.push(b.dataset.add);
        if(picked.length === item.words.length){
          if(picked.join(' ') === item.words.join(' ')){
            if(typeof sfx==='function') sfx('ok');
            if(typeof say==='function') say(item.words.join(' '), true, true);
            picked = []; i++; setTimeout(draw, 900); return;
          } else {
            const m = document.getElementById('mb-msg'); if(m) m.textContent = 'قريب جداً! اضغطي على أي كلمة لتعديل الترتيب 🙂';
          }
        }
        draw();
      });
      app.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{ picked.splice(+b.dataset.rm, 1); draw(); });
    }
    draw();
  }

  const MAMA_SCENES = [
    {id:'cafe', em:'☕', title:'في المقهى والمطعم', phrases:[{en:'A table for four, please.', ar:'طاولة لأربعة أشخاص من فضلك.'},{en:'Could we have the bill, please?', ar:'الحساب من فضلك.'}], roleplay:{npc:'Good evening! What would you like to drink?', npcAr:'مساء الخير! ماذا تحبين أن تشربي؟', opts:[{en:'I would like a hot latte, please.', ok:true},{en:'Where is the airport?', ok:false}]}},
    {id:'club', em:'🏊', title:'في النادي والسباحة', phrases:[{en:'My kids love drawing and swimming.', ar:'أطفالي يحبون الرسم والسباحة.'},{en:'What time does swimming class start?', ar:'متى تبدأ حصة السباحة؟'}], roleplay:{npc:'Welcome to the swimming club! How can I help you?', npcAr:'أهلاً بكم في نادي السباحة! كيف أساعدك؟', opts:[{en:'We would like to register for kids swimming.', ok:true},{en:'Without sugar, please.', ok:false}]}},
    {id:'clinic', em:'🏥', title:'عند الطبيب', phrases:[{en:'My child has a cough.', ar:'طفلي يعاني من كحّة.'},{en:'How many times a day should I take this?', ar:'كم مرة في اليوم آخذ هذا الدواء؟'}], roleplay:{npc:'How can I help you today?', npcAr:'كيف أقدر أساعدك اليوم؟', opts:[{en:'My daughter has a sore throat.', ok:true},{en:'Two tickets to London, please.', ok:false}]}}
  ];
  function renderMamaPhrases(){
    let active = MAMA_SCENES[0].id;
    function draw(){
      const sc = MAMA_SCENES.find(x=>x.id===active)||MAMA_SCENES[0];
      app.innerHTML = `<section class="band top mama"><div class="wrap"><a class="back" href="#mama">→ ركن ماما</a>
        <div class="fp-head"><h1>عبارات يومية وحوارات سريعة 💬</h1></div>
        <div class="stages">${MAMA_SCENES.map(s=>`<button class="chip${s.id===active?' on':''}" data-sc="${s.id}">${s.em} ${esc(s.title)}</button>`).join('')}</div>
        <div class="fp-plist">${sc.phrases.map(p=>`<div class="fp-pitem"><div><b dir="ltr">${esc(p.en)}</b><small>${esc(p.ar)}</small></div><button class="btn ghost small" data-psay="${esc(p.en)}">🔊</button></div>`).join('')}</div>
        <div class="fp-roleplay"><h3>🎭 جرّبي الرد في الموقف</h3>
          <div class="fp-npc"><button class="btn ghost small" data-psay="${esc(sc.roleplay.npc)}">🔊</button><div><b dir="ltr">${esc(sc.roleplay.npc)}</b><small>${esc(sc.roleplay.npcAr)}</small></div></div>
          <div class="fp-ropts">${sc.roleplay.opts.map(o=>`<button class="fp-ropt" data-ok="${o.ok?'1':'0'}" dir="ltr">${esc(o.en)}</button>`).join('')}</div>
          <p class="min" id="fp-rp-msg"></p></div></div></section>`;
      app.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{ active=b.dataset.sc; draw(); });
      app.querySelectorAll('[data-psay]').forEach(b=>b.onclick=()=>typeof say==='function'&&say(b.dataset.psay,true,true));
      app.querySelectorAll('.fp-ropt').forEach(b=>b.onclick=()=>{
        const msg = document.getElementById('fp-rp-msg');
        if(b.dataset.ok==='1'){ b.classList.add('yes'); progress.addStars('mama',1,'roleplay'); if(typeof sfx==='function') sfx('ok'); if(typeof say==='function') say(b.textContent,true,true); msg.textContent='ممتازة يا ماما! رد مناسب تماماً 🌟'; }
        else { b.classList.add('no'); msg.textContent='جرّبي رداً آخر 🙂'; }
      });
    }
    draw();
  }

  /* =========================================================================
     8. QURAN: INTERACTIVE ADHKAR COUNTER + VERSE ORDERING GAME
     ========================================================================= */
  function renderAdhkar(defaultTab){
    const Q = (typeof QURAN!=='undefined'&&QURAN&&QURAN.adhkar)?QURAN.adhkar:null;
    if(!Q){ app.innerHTML=`<section class="band top quran"><div class="wrap"><a class="back" href="#quran">→ القرآن والسنة</a><p>جارٍ التحميل…</p></div></section>`; return; }
    let tab = defaultTab||'morning'; const counts={};
    function draw(){
      const list = Q[tab]||Q.morning||[];
      app.innerHTML = `<section class="band top quran"><div class="wrap"><a class="back" href="#quran">→ القرآن والسنة</a>
        <div class="fp-head"><h1>أذكار اليوم والليلة والنوم 🤲</h1><small>اضغط على كل ذكر لاحتساب التكرار</small></div>
        <div class="stages">
          <button class="chip${tab==='morning'?' on':''}" data-at="morning">☀️ الصباح</button>
          <button class="chip${tab==='evening'?' on':''}" data-at="evening">🌅 المساء</button>
          <button class="chip${tab==='sleep'?' on':''}" data-at="sleep">🌙 النوم</button>
        </div>
        <div class="fp-adhkar">${list.map((d,i)=>{
          const k=tab+'-'+i, c=counts[k]||0, done=c>=d.count;
          return `<div class="fp-dhikr${done?' done':''}"><p class="fp-dtext">${esc(d.t)}</p>${d.note?`<small class="min">${esc(d.note)}</small>`:''}
            <div class="fp-dfoot"><button class="fp-bead${done?' done':''}" data-tap="${k}" data-max="${d.count}">${done?'✓ تم':arD(c)+' / '+arD(d.count)}</button>
            <button class="btn ghost small" data-dsay="${esc(d.t)}">🔊 استمع</button></div></div>`;
        }).join('')}</div></div></section>`;
      app.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{ tab=b.dataset.at; draw(); });
      app.querySelectorAll('[data-dsay]').forEach(b=>b.onclick=()=>typeof say==='function'&&say(b.dataset.dsay,false,true));
      app.querySelectorAll('[data-tap]').forEach(b=>b.onclick=()=>{
        const k=b.dataset.tap, max=+b.dataset.max; if((counts[k]||0)>=max) return;
        counts[k]=(counts[k]||0)+1;
        if(counts[k]>=max){ progress.addStars('quran',1,'adhkar'); if(typeof sfx==='function'&&!bedtime.isOn()) sfx('ok'); if(typeof burst==='function') burst(tab==='sleep'?'🌙':'✨'); }
        draw();
      });
    }
    draw();
  }

  function renderSurahOrder(surahId){
    const s = (typeof QURAN!=='undefined'&&QURAN&&QURAN.surahs.find(x=>x.id===surahId));
    if(!s){ location.hash='quran'; return; }
    let nextI = 0;
    const pool = s.ayat.map((a,i)=>({t:a.t, i})).sort(()=>Math.random()-0.5);
    function draw(){
      if(nextI >= s.ayat.length){
        progress.addStars('quran', 2, 'order-'+s.id); if(typeof confetti==='function') confetti(90);
        app.innerHTML = `<section class="band top quran"><div class="wrap"><a class="back" href="#q-${esc(s.id)}">→ ${esc(s.name)}</a>
          <div class="done-card"><div class="big">🌟</div><h2>أحسنت! رتّبت ${esc(s.name)} كاملة!</h2>
          <div class="go" style="justify-content:center"><a class="btn" href="#quran">السور الأخرى</a></div></div></div></section>`;
        return;
      }
      app.innerHTML = `<section class="band top quran"><div class="wrap"><a class="back" href="#q-${esc(s.id)}">→ ${esc(s.name)}</a>
        <div class="fp-head"><h1>🧩 لعبة ترتيب آيات ${esc(s.name)}</h1><small>اختر الآية رقم ${arD(nextI+1)}</small></div>
        <div class="fp-ordered">${s.ayat.slice(0, nextI).map((a,k)=>`<div class="ayah"><p class="at">${esc(a.t)} <span class="an">﴿${arD(k+1)}﴾</span></p></div>`).join('')}</div>
        <div class="fp-ropts" style="margin-top:14px">${pool.filter(x=>x.i>=nextI).map(x=>`<button class="fp-ropt" style="text-align:right;font-family:'Amiri',serif;font-size:20px" data-ai="${x.i}">${esc(x.t)}</button>`).join('')}</div>
      </div></section>`;
      app.querySelectorAll('[data-ai]').forEach(b=>b.onclick=()=>{
        if(+b.dataset.ai === nextI){ if(typeof sfx==='function') sfx('ok'); nextI++; draw(); }
        else { b.classList.add('no'); setTimeout(()=>b.classList.remove('no'), 450); }
      });
    }
    draw();
  }

  /* =========================================================================
     9. NOURA STICKER ALBUM + HOME BAR + PARENT COMMAND CENTER
     ========================================================================= */
  const NOURA_STICKERS = [
    {need:1, em:'🦄', en:'Unicorn', ar:'يونيكورن'},{need:2, em:'🏊‍♀️', en:'Swimmer', ar:'سبّاحة'},
    {need:3, em:'🎨', en:'Artist', ar:'رسّامة'},{need:4, em:'🐬', en:'Dolphin', ar:'دولفين'},
    {need:5, em:'🌈', en:'Rainbow', ar:'قوس قزح'},{need:6, em:'🦋', en:'Butterfly', ar:'فراشة'},
    {need:8, em:'👑', en:'Crown', ar:'تاج'},{need:10, em:'🏰', en:'Castle', ar:'قلعة'}
  ];
  function renderNouraStickers(){
    const base = (typeof KACTS!=='undefined'&&typeof results!=='undefined') ? KACTS.filter(a=>(results[a.id]||{}).done).length : 0;
    const pts = base + (progress.get('noura').stars||0);
    app.innerHTML = `<section class="kidtop"><div class="wrap"><a class="back light" href="#noura">→ عالم نورة</a>
      <div class="khello"><span class="owl bob">${typeof OWL!=='undefined'?OWL:'🦉'}</span>
      <div><h1 dir="ltr">Noura's Stickers! ✨</h1><p>معكِ ${arD(pts)} ⭐ — العبي وارسمي لفتح المزيد!</p></div></div></div><div class="clouds"></div></section>
      <section class="band"><div class="wrap"><div class="fp-stickers">${NOURA_STICKERS.map(s=>{
        const ok = pts >= s.need;
        return `<button class="fp-stk${ok?' on':''}" data-en="${esc(s.en)}" ${ok?'':'disabled'}><span class="em">${ok?s.em:'🔒'}</span><b dir="ltr">${ok?esc(s.en):'⭐ '+s.need}</b><small>${ok?esc(s.ar):'قريباً'}</small></button>`;
      }).join('')}</div></div></section>`;
    app.querySelectorAll('.fp-stk.on').forEach(b=>b.onclick=()=>{ if(typeof sfx==='function') sfx('ok'); if(typeof say==='function') say('Yay! '+b.dataset.en+'!',true,true); });
  }

  function homeStripHtml(){
    const total = progress.totalStars(), on = bedtime.isOn();
    return `<div class="fp-home-bar">
      <div class="fp-hstat"><span>⭐ نجوم العائلة: <b>${arD(total)}</b></span></div>
      <div class="fp-hacts">
        <button class="btn small ${on?'ok':'ghost'}" id="fp-bed-toggle">${on?'☀️ الوضع النهاري':'🌙 وضع ما قبل النوم'}</button>
        <button class="btn small ghost" id="fp-share-btn">📤 شارك الرابط</button>
        ${on?`<a class="btn small" href="#b-bedtime">⭐ نجوم النوم</a><a class="btn small ghost" href="#q-adhkar-sleep">🤲 أذكار النوم</a>`:''}
      </div></div>`;
  }
  function bindHomeStrip(){
    const b = document.getElementById('fp-bed-toggle');
    if(b) b.onclick = ()=>{ bedtime.toggle(); if(typeof render==='function') render(); };
    const sh = document.getElementById('fp-share-btn');
    if(sh) sh.onclick = async ()=>{
      const url = location.origin + location.pathname;
      try{ if(navigator.share){ await navigator.share({title:'دفتر العائلة للتعلّم واللعب', url}); return; } }catch(e){}
      try{ await navigator.clipboard.writeText(url); sh.textContent='✓ تم نسخ الرابط'; setTimeout(()=>{ sh.textContent='📤 شارك الرابط'; }, 2200); }catch(e){}
    };
  }

  function parentPanelHtml(){
    const bn = (typeof learners!=='undefined'&&learners.baby&&learners.baby.name)||lsGet('baby-name')||'الصغير';
    const ba = (typeof learners!=='undefined'&&learners.baby&&learners.baby.age)||lsGet('baby-age')||'2';
    const bl = (typeof learners!=='undefined'&&learners.baby&&learners.baby.langMode)||lsGet('baby-lang')||'en-more';
    const bst = bedtime.state();
    const members = [['wadha','وضحى'],['noura','نورة'],['baby',bn],['mama','ماما'],['quran','القرآن']];
    const tq = jget(LS_TQUIZ, {});
    return `<div class="panel">
      <h3>🌟 لوحة تحكم العائلة وإعدادات الصغير</h3>
      <div class="fp-pgrid">${members.map(([k,n])=>{
        const p = progress.get(k);
        return `<div class="fp-pcard"><b>${esc(n)}</b><span>⭐ ${arD(p.stars||0)}</span><small>🔥 ${arD(p.streak||0)} يوم</small></div>`;
      }).join('')}</div>
      ${Object.keys(tq).length ? `<div style="margin-top:10px"><b>🧭 نتائج اختبار المواهب:</b> ${Object.entries(tq).map(([k,v])=>`<span class="chip">${esc(k)}: ${(v.top||[]).map(x=>x[0]).join(' · ')}</span>`).join(' ')}</div>`:''}
      <form id="fp-baby-cfg" style="display:grid;gap:8px;margin-top:12px">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <label style="flex:1;min-width:130px">اسم الصغير<input class="in" name="bname" value="${esc(bn)}" maxlength="20"></label>
          <label style="width:90px">العمر<input class="in" name="bage" value="${esc(ba)}" maxlength="4"></label>
          <label style="flex:1;min-width:150px">لغة ألعاب الصغير
            <select name="blang"><option value="en-more"${bl==='en-more'?' selected':''}>إنجليزي أساسي + دعم عربي</option><option value="balanced"${bl==='balanced'?' selected':''}>ثنائي متوازن</option></select>
          </label>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <label>🌙 مؤقّت التهدئة قبل النوم:
            <select name="bmins" style="width:auto">
              <option value="0"${!bst.mins?' selected':''}>بدون مؤقّت</option>
              <option value="10"${bst.mins===10?' selected':''}>١٠ دقائق</option>
              <option value="15"${bst.mins===15?' selected':''}>١٥ دقيقة</option>
              <option value="20"${bst.mins===20?' selected':''}>٢٠ دقيقة</option>
            </select>
          </label>
          <button class="btn small ok" type="submit">حفظ الإعدادات</button>
          <span class="min" id="fp-cfg-msg"></span>
        </div>
      </form>
    </div>`;
  }
  function bindParentPanel(){
    const f = document.getElementById('fp-baby-cfg'); if(!f) return;
    f.onsubmit = e=>{
      e.preventDefault(); const fd = new FormData(f);
      const name = String(fd.get('bname')||'').trim()||'الصغير', age = String(fd.get('bage')||'').trim()||'2', langMode = String(fd.get('blang')||'en-more'), mins = +fd.get('bmins')||0;
      lsSet('baby-name',name); lsSet('baby-age',age); lsSet('baby-lang',langMode);
      if(typeof learners!=='undefined'){ learners.baby={...(learners.baby||{}), name, age, langMode}; if(typeof OWN!=='undefined'&&OWN&&typeof put==='function') put('learners/baby', learners.baby); }
      bedtime.startSession(mins);
      const m = document.getElementById('fp-cfg-msg'); if(m) m.textContent='تم الحفظ ✓';
    };
  }

  window.FP = {
    progress, mastery, bedtime, route, renderExtra,
    homeStripHtml, bindHomeStrip, parentPanelHtml, bindParentPanel
  };
  if(typeof render === 'function' && (!location.hash || location.hash === '#')) render();
})();
