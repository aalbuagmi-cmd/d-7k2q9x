/* ===== Studio Plus v3 (studio-plus.js) =====
   - #gallery      : Family Art Gallery (save drawings, view museum wall, download PNG for WhatsApp)
   - #t-stepdraw   : Step-by-Step Drawing Coach (Cat, Dolphin, Rocket, Swimmer in 4 guided steps)
   - #t-swimlog    : Swim Milestone Tracker (Bubbles -> Float -> Kicks -> Freestyle -> Pool Hero)
   - #coplay       : Co-Play Family Mode (Pass & Draw + Family Team Quiz Show)
   - Family Star Jar & Living Day/Night Greeting helpers */
(function(){
  const LS_GAL  = 'daftar-art-gallery';
  const LS_SWIM = 'daftar-swim-milestones';
  const LS_JAR  = 'daftar-family-jar';

  function jget(k, def){ try{ const s = localStorage.getItem(k); return s ? JSON.parse(s) : def; }catch(e){ return def; } }
  function jset(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

  /* --- Living Day/Night Greeting --- */
  function dayGreeting(){
    const hr = new Date().getHours();
    if(hr >= 5 && hr < 12) return { em:'☀️', t:'صباح الخير والنشاط!', sub:'وقت رائع لأذكار الصباح ومغامرة جديدة.' };
    if(hr >= 12 && hr < 17) return { em:'🌤️', t:'مساء الخير والإبداع!', sub:'وقت الرسم والسباحة والتعلّم الممتع.' };
    if(hr >= 17 && hr < 20) return { em:'🌅', t:'مساء هادئ وجميل!', sub:'لا تنسَ أذكار المساء ومراجعة سريعة.' };
    return { em:'🌙', t:'مساء السكينة قبل النوم!', sub:'وقت نجوم النوم وأذكار النوم الهادئة.' };
  }

  /* --- Family Star Jar --- */
  function jarConfig(){ return jget(LS_JAR, { goal: 30, reward: 'رحلة للمسبح أو آيسكريم للعائلة 🏊🍦' }); }
  function saveJarConfig(goal, reward){ jset(LS_JAR, { goal: Math.max(10, +goal || 30), reward: String(reward||'').trim() || 'مكافأة عائلية رائعة 🎁' }); }

  function jarHtml(){
    const g = dayGreeting();
    const jc = jarConfig();
    const total = (window.FP && FP.progress) ? FP.progress.totalStars() : 0;
    const pct = Math.min(100, Math.round((total / jc.goal) * 100));
    return `<div class="sp-jar-card">
      <div class="sp-jar-top">
        <div><b>${g.em} ${esc(g.t)}</b><small>${esc(g.sub)}</small></div>
        <div class="sp-jar-links">
          <a class="btn small ghost" href="#gallery">🖼️ متحف اللوحات</a>
          <a class="btn small ghost" href="#t-stepdraw">✏️ رسم خطوة بخطوة</a>
          <a class="btn small ghost" href="#t-swimlog">🏊 سجل السباحة</a>
          <a class="btn small ok" href="#coplay">🤝 العبوا معاً</a>
        </div>
      </div>
      <div class="sp-jar-row">
        <span class="sp-jar-ic">🏺</span>
        <div class="sp-jar-mid">
          <div class="sp-jar-lbl"><b>جرّة نجوم العائلة: ${arD(total)} / ${arD(jc.goal)} ⭐</b><small>المكافأة: ${esc(jc.reward)}</small></div>
          <div class="sp-jar-bar"><i style="width:${pct}%"></i></div>
        </div>
      </div>
    </div>`;
  }

  /* --- Family Art Gallery --- */
  function saveArt(artist, dataUrl, title){
    const arr = jget(LS_GAL, []);
    arr.unshift({ id: 'art-' + Date.now(), artist: artist || 'فنان العائلة', title: title || 'لوحة جميلة', date: new Date().toLocaleDateString('ar-SA'), img: dataUrl });
    jset(LS_GAL, arr.slice(0, 18));
  }

  function renderGallery(){
    const arr = jget(LS_GAL, []);
    app.innerHTML = `<section class="band top"><div class="wrap">
      <a class="back" href="#">→ البيت</a>
      <div class="fp-head"><h1>🖼️ متحف لوحات العائلة</h1><a class="btn small ok" href="#t-stepdraw">🎨 ارسم لوحة جديدة</a></div>
      ${arr.length ? `<div class="sp-gal-grid">${arr.map(a=>`
        <div class="sp-gal-card">
          <img src="${a.img}" alt="${esc(a.title)}">
          <div class="sp-gal-meta"><b>${esc(a.title)}</b><small>${esc(a.artist)} · ${esc(a.date)}</small></div>
          <div class="sp-gal-acts">
            <a class="btn small ok" href="${a.img}" download="${esc(a.id)}.png">📥 حفظ للواتساب</a>
            <button class="btn small ghost" data-delart="${esc(a.id)}">🗑️</button>
          </div>
        </div>`).join('')}</div>`
      : `<div class="done-card"><div class="big">🎨</div><h2>المتحف ينتظر أول لوحة!</h2><p>ارسم في «مدرّب الرسم خطوة بخطوة» أو «المرسم الحر» واضغط حفظ لتظهر لوحاتكم هنا!</p><div class="go" style="justify-content:center"><a class="btn" href="#t-stepdraw">✏️ ابدأ الرسم الآن</a></div></div>`}
    </div></section>`;
    app.querySelectorAll('[data-delart]').forEach(b=>b.onclick=()=>{
      const next = jget(LS_GAL, []).filter(x=>x.id !== b.dataset.delart);
      jset(LS_GAL, next); renderGallery();
    });
  }

  /* --- Step-by-Step Drawing Coach (Cat, Dolphin, Rocket, Swimmer) --- */
  const LESSONS = [
    {id:'cat', em:'🐱', name:'قطة لطيفة', steps:[
      {t:'١. ارسم دائرة كبيرة للرأس', draw:(g)=>{ g.beginPath(); g.arc(320,200,95,0,Math.PI*2); g.stroke(); }},
      {t:'٢. أضف مثلثين للأذنين فوق الرأس', draw:(g)=>{ g.beginPath(); g.moveTo(240,130); g.lineTo(255,60); g.lineTo(295,112); g.moveTo(400,130); g.lineTo(385,60); g.lineTo(345,112); g.stroke(); }},
      {t:'٣. ارسم العينين والأنف والابتسامة', draw:(g)=>{ g.beginPath(); g.arc(285,185,12,0,Math.PI*2); g.arc(355,185,12,0,Math.PI*2); g.moveTo(310,210); g.lineTo(330,210); g.lineTo(320,224); g.closePath(); g.moveTo(295,235); g.quadraticCurveTo(320,260,345,235); g.stroke(); }},
      {t:'٤. أضف الشوارب ولوّن قطتك!', draw:(g)=>{ g.beginPath(); g.moveTo(205,205); g.lineTo(260,210); g.moveTo(205,225); g.lineTo(260,222); g.moveTo(435,205); g.lineTo(380,210); g.moveTo(435,225); g.lineTo(380,222); g.stroke(); }}
    ]},
    {id:'dolphin', em:'🐬', name:'دولفين المسبح', steps:[
      {t:'١. ارسم قوساً كبيراً لجسم الدولفين', draw:(g)=>{ g.beginPath(); g.moveTo(150,250); g.quadraticCurveTo(300,80,470,220); g.stroke(); }},
      {t:'٢. ارسم البطن المنحني والفم المبتسم', draw:(g)=>{ g.beginPath(); g.moveTo(150,250); g.quadraticCurveTo(310,210,470,220); g.moveTo(470,220); g.lineTo(510,232); g.lineTo(465,244); g.stroke(); }},
      {t:'٣. أضف الزعنفة العلوية والذيل', draw:(g)=>{ g.beginPath(); g.moveTo(290,145); g.quadraticCurveTo(325,85,350,150); g.moveTo(150,250); g.lineTo(105,220); g.moveTo(150,250); g.lineTo(110,290); g.stroke(); }},
      {t:'٤. ارسم العين وأمواج الماء الزرقاء!', draw:(g)=>{ g.beginPath(); g.arc(435,208,9,0,Math.PI*2); g.moveTo(80,320); g.quadraticCurveTo(180,295,280,320); g.quadraticCurveTo(380,345,540,315); g.stroke(); }}
    ]},
    {id:'rocket', em:'🚀', name:'صاروخ الفضاء', steps:[
      {t:'١. ارسم جسم الصاروخ الطويل', draw:(g)=>{ g.beginPath(); g.moveTo(320,65); g.quadraticCurveTo(395,140,375,275); g.lineTo(265,275); g.quadraticCurveTo(245,140,320,65); g.stroke(); }},
      {t:'٢. أضف الجناحين على الجانبين', draw:(g)=>{ g.beginPath(); g.moveTo(265,220); g.lineTo(210,295); g.lineTo(268,275); g.moveTo(375,220); g.lineTo(430,295); g.lineTo(372,275); g.stroke(); }},
      {t:'٣. ارسم نافذة دائرية في الوسط', draw:(g)=>{ g.beginPath(); g.arc(320,175,32,0,Math.PI*2); g.stroke(); }},
      {t:'٤. ارسم نار الانطلاق والنجوم حوله!', draw:(g)=>{ g.beginPath(); g.moveTo(285,278); g.lineTo(320,345); g.lineTo(355,278); g.stroke(); }}
    ]}
  ];

  function renderStepDraw(){
    let activeL = LESSONS[0], step = 0, color = '#4f25b8', hue = 0;
    const colors = ['#1f1c2e','#4f25b8','#ff595e','#ff922b','#ffca3a','#51cf66','#22b8cf','#339af0','rainbow'];
    function drawScreen(){
      app.innerHTML = `<section class="band top"><div class="wrap">
        <a class="back" href="#">→ البيت</a>
        <div class="fp-head"><h1>✏️ مدرّب الرسم خطوة بخطوة</h1><a class="btn small ghost" href="#gallery">🖼️ متحف اللوحات</a></div>
        <div class="stages">${LESSONS.map(l=>`<button class="chip${l===activeL?' on':''}" data-ls="${l.id}">${l.em} ${esc(l.name)}</button>`).join('')}</div>
        <div class="fp-studio" style="margin-top:10px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
            <b>${esc(activeL.steps[step].t)}</b>
            <div style="display:flex;gap:6px">
              <button class="btn small ghost" id="sd-prev" ${step===0?'disabled':''}>← السابق</button>
              <button class="btn small ok" id="sd-next">${step < activeL.steps.length-1 ? 'الخطوة التالية →' : '✨ اكتملت الخطوات!'}</button>
            </div>
          </div>
          <div class="fp-cv-wrap" style="position:relative">
            <canvas id="sd-guide" width="640" height="380" style="position:absolute;inset:0;pointer-events:none;z-index:1"></canvas>
            <canvas id="sd-draw" width="640" height="380" style="position:relative;z-index:2;background:transparent"></canvas>
          </div>
          <div class="td-palette" style="margin-top:10px">
            ${colors.map(c=>`<button class="td-swatch${c===color?' on':''}" data-c="${c}" style="background:${c==='rainbow'?'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)':c}">${c==='rainbow'?'🌈':''}</button>`).join('')}
            <button class="btn ghost small" id="sd-clr">🧽 مسح</button>
            <button class="btn ok small" id="sd-save">🖼️ احفظ في متحف العائلة</button>
          </div>
        </div></div></section>`;

      const gcv = document.getElementById('sd-guide'), gg = gcv.getContext('2d');
      function paintGuides(){
        gg.clearRect(0,0,640,380);
        gg.fillStyle='#fff'; gg.fillRect(0,0,640,380);
        for(let k=0;k<=step;k++){
          gg.save();
          gg.strokeStyle = k===step ? 'rgba(121,80,242,0.55)' : 'rgba(121,80,242,0.2)';
          gg.lineWidth = k===step ? 5 : 3;
          gg.setLineDash(k===step ? [10,10] : []);
          activeL.steps[k].draw(gg);
          gg.restore();
        }
      }
      paintGuides();

      const cv = document.getElementById('sd-draw'), g = cv.getContext('2d');
      let on = false;
      const pos = e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*380/r.height]; };
      cv.onpointerdown = e=>{ on=true; cv.setPointerCapture(e.pointerId); const [x,y]=pos(e); g.beginPath(); g.moveTo(x,y); };
      cv.onpointermove = e=>{ if(!on)return; const [x,y]=pos(e); hue=(hue+5)%360; g.strokeStyle=color==='rainbow'?`hsl(${hue},92%,52%)`:color; g.lineWidth=9; g.lineCap='round'; g.lineJoin='round'; g.lineTo(x,y); g.stroke(); g.beginPath(); g.moveTo(x,y); };
      cv.onpointerup = ()=>{ on=false; };

      app.querySelectorAll('[data-ls]').forEach(b=>b.onclick=()=>{ activeL=LESSONS.find(x=>x.id===b.dataset.ls); step=0; drawScreen(); });
      app.querySelectorAll('.td-swatch').forEach(b=>b.onclick=()=>{ color=b.dataset.c; app.querySelectorAll('.td-swatch').forEach(x=>x.classList.toggle('on',x===b)); });
      document.getElementById('sd-prev').onclick = ()=>{ if(step>0){ step--; paintGuides(); app.querySelector('.fp-studio b').textContent = activeL.steps[step].t; } };
      document.getElementById('sd-next').onclick = ()=>{
        if(step < activeL.steps.length-1){ step++; paintGuides(); app.querySelector('.fp-studio b').textContent = activeL.steps[step].t; if(window.AE) AE.sfx.hop(); }
        else { if(window.AE) AE.sfx.cheer(); if(typeof confetti==='function') confetti(70); }
      };
      document.getElementById('sd-clr').onclick = ()=>g.clearRect(0,0,640,380);
      document.getElementById('sd-save').onclick = ()=>{
        const out = document.createElement('canvas'); out.width=640; out.height=380;
        const og = out.getContext('2d'); og.fillStyle='#fff'; og.fillRect(0,0,640,380); og.drawImage(cv,0,0);
        saveArt('فنان العائلة', out.toDataURL('image/png'), activeL.name);
        if(window.FP && FP.progress) FP.progress.addStars('noura', 2, 'step-draw');
        if(window.AE) AE.sfx.chestOpen();
        if(typeof confetti==='function') confetti(90);
        location.hash = 'gallery';
      };
    }
    drawScreen();
  }

  /* --- Swim Milestone Tracker --- */
  const SWIM_BADGES = [
    {id:'b1', em:'🫧', title:'بطل الفقاعات', desc:'ينفخ فقاعات متواصلة بهدوء تحت الماء'},
    {id:'b2', em:'⭐', title:'طفو النجمة', desc:'يطفو على ظهره بهدوء لمدة ١٠ ثوانٍ'},
    {id:'b3', em:'🦵', title:'ركلات الدولفين', desc:'يركل بالقدمين بنظام مع لوح السباحة'},
    {id:'b4', em:'🏊', title:'السباحة الحرة', desc:'يقطع مسافة المسبح بحركة الذراعين والتنفس'},
    {id:'b5', em:'🐬', title:'السباحة على الظهر', desc:'يسبح على ظهره بثقة وتوازن'},
    {id:'b6', em:'🏆', title:'بطل المسبح العائلي', desc:'يتقن السلامة المائية والسباحة الكاملة!'}
  ];
  function renderSwimLog(){
    const kids = [['wadha','وضحى'],['noura','نورة'],['baby', lsGet('baby-name')||'الصغير']];
    let who = 'wadha';
    function draw(){
      const data = jget(LS_SWIM, {}), mine = data[who] || {};
      const cnt = Object.values(mine).filter(Boolean).length;
      app.innerHTML = `<section class="band top"><div class="wrap">
        <a class="back" href="#">→ البيت</a>
        <div class="fp-head"><h1>🏊 سجل أبطال السباحة</h1><small>أنجز ${arD(cnt)} من ${arD(SWIM_BADGES.length)} شارات</small></div>
        <div class="stages">${kids.map(([k,n])=>`<button class="chip${who===k?' on':''}" data-sw="${k}">🏊 ${esc(n)}</button>`).join('')}</div>
        <div class="sp-pool-banner" style="background:url('assets/art/pool.webp') center/cover no-repeat">
          <div class="sp-pool-ov"><b>تقدّم ${esc(kids.find(x=>x[0]===who)[1])}: ${arD(Math.round(cnt/SWIM_BADGES.length*100))}%</b></div>
        </div>
        <div class="sp-swim-grid">${SWIM_BADGES.map(b=>{
          const ok = !!mine[b.id];
          return `<button class="sp-sw-card${ok?' ok':''}" data-bid="${b.id}">
            <span class="em">${b.em}</span>
            <div><b>${esc(b.title)}</b><small>${esc(b.desc)}</small></div>
            <span class="pill ${ok?'ok':''}">${ok?'✓ متقن':'سجّل'}</span>
          </button>`;
        }).join('')}</div>
      </div></section>`;
      app.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{ who=b.dataset.sw; draw(); });
      app.querySelectorAll('[data-bid]').forEach(b=>b.onclick=()=>{
        const d = jget(LS_SWIM, {}); d[who] = d[who] || {}; d[who][b.dataset.bid] = !d[who][b.dataset.bid];
        jset(LS_SWIM, d);
        if(d[who][b.dataset.bid]){
          if(window.FP && FP.progress) FP.progress.addStars(who, 2, 'swim-badge');
          if(window.AE) AE.sfx.cheer();
          if(typeof confetti==='function') confetti(80);
        }
        draw();
      });
    }
    draw();
  }

  /* --- Co-Play Family Mode (Pass & Draw + Family Quiz Show) --- */
  function renderCoPlay(){
    let tab = 'draw';
    function draw(){
      app.innerHTML = `<section class="band top"><div class="wrap">
        <a class="back" href="#">→ البيت</a>
        <div class="fp-head"><h1>🤝 اللعب العائلي المشترك</h1><small>العبوا معاً على نفس الآيباد!</small></div>
        <div class="stages">
          <button class="chip${tab==='draw'?' on':''}" data-cp="draw">🎨 ارسم ومرّر (لوحة جماعية)</button>
          <button class="chip${tab==='quiz'?' on':''}" data-cp="quiz">🏆 مسابقة العائلة (فريقان)</button>
        </div>
        <div id="sp-cp-body" style="margin-top:12px"></div>
      </div></section>`;
      app.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{ tab=b.dataset.cp; draw(); });
      const body = document.getElementById('sp-cp-body');
      if(tab === 'draw') mountPassDraw(body);
      else mountFamilyQuiz(body);
    }
    draw();
  }

  function mountPassDraw(box){
    const turns = ['الدور ١ (الصغير/نورة): ارسموا الخلفية أو السماء! 🌈','الدور ٢ (وضحى): ارسمي الشخصية أو الحيوان في الوسط! 🐬','الدور ٣ (ماما/بابا): أضيفوا اللمسة النهائية المضحكة! ✨'];
    let t = 0, color = '#ff595e';
    box.innerHTML = `<div class="fp-studio">
      <h2 id="pd-title">${turns[0]}</h2>
      <div class="fp-cv-wrap"><canvas id="pd-cv" width="640" height="360"></canvas></div>
      <div class="td-palette" style="margin-top:10px">
        ${['#ff595e','#ff922b','#ffca3a','#51cf66','#339af0','#7950f2','#1f1c2e'].map(c=>`<button class="td-swatch${c===color?' on':''}" data-c="${c}" style="background:${c}"></button>`).join('')}
        <button class="btn ok small" id="pd-next">مرّر الدور التالي →</button>
      </div></div>`;
    const cv = document.getElementById('pd-cv'), g = cv.getContext('2d');
    g.fillStyle='#fff'; g.fillRect(0,0,640,360);
    let on = false;
    const pos = e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height]; };
    cv.onpointerdown = e=>{ on=true; cv.setPointerCapture(e.pointerId); const [x,y]=pos(e); g.beginPath(); g.moveTo(x,y); };
    cv.onpointermove = e=>{ if(!on)return; const [x,y]=pos(e); g.strokeStyle=color; g.lineWidth=10; g.lineCap='round'; g.lineTo(x,y); g.stroke(); g.beginPath(); g.moveTo(x,y); };
    cv.onpointerup = ()=>{ on=false; };
    box.querySelectorAll('.td-swatch').forEach(b=>b.onclick=()=>{ color=b.dataset.c; box.querySelectorAll('.td-swatch').forEach(x=>x.classList.toggle('on',x===b)); });
    document.getElementById('pd-next').onclick = ()=>{
      t++;
      if(t < turns.length){ document.getElementById('pd-title').textContent = turns[t]; if(window.AE) AE.sfx.hop(); if(t===turns.length-1) document.getElementById('pd-next').textContent='🖼️ احفظ لوحة العائلة!'; }
      else { saveArt('العائلة معاً 🤝', cv.toDataURL('image/png'), 'لوحة عائلية مشتركة'); if(window.AE) AE.sfx.chestOpen(); if(typeof confetti==='function') confetti(100); location.hash='gallery'; }
    };
  }

  function mountFamilyQuiz(box){
    const qs = [
      {q:'ما هي السورة التي تعدل ثلث القرآن؟', opts:['سورة الإخلاص','سورة الفلق','سورة الناس'], ok:0},
      {q:'ما معنى كلمة Dolphin بالعربية؟', opts:['قرش','دولفين','حوت'], ok:1},
      {q:'كم عدد أركان الإيمان؟', opts:['خمسة','ستة','سبعة'], ok:1},
      {q:'عندما نمزج اللون الأزرق والأصفر نحصل على:', opts:['الأخضر','الأحمر','البنفسجي'], ok:0},
      {q:'أي بحر يحد المملكة العربية السعودية من الغرب؟', opts:['الخليج العربي','البحر الأحمر','البحر المتوسط'], ok:1}
    ];
    let i = 0, turn = 0, sc = [0, 0];
    function draw(){
      if(i >= qs.length){
        const win = sc[0]>sc[1]?'فريق الأبطال (الأطفال) 🏆':sc[1]>sc[0]?'فريق الوالدين 🏆':'تعادل رائع للعائلة كلها! 💖';
        if(window.AE) AE.sfx.chestOpen(); if(typeof confetti==='function') confetti(120);
        box.innerHTML = `<div class="fp-quiz-card"><div class="big">🏆</div><h2>${win}</h2><p>الأطفال: ${arD(sc[0])} · الوالدان: ${arD(sc[1])}</p><button class="btn" id="fq-re">🔁 جولة جديدة</button></div>`;
        document.getElementById('fq-re').onclick = ()=>{ i=0; sc=[0,0]; draw(); }; return;
      }
      const q = qs[i];
      box.innerHTML = `<div class="fp-quiz-card">
        <div class="fp-speed-bar"><span>👧👦 فريق الأطفال: <b>${arD(sc[0])}</b></span><span>👨‍👩‍👦 فريق الوالدين: <b>${arD(sc[1])}</b></span></div>
        <p class="min">الدور الآن على: <b>${turn===0?'فريق الأطفال 👧👦':'فريق الوالدين 👨‍👩‍👦'}</b></p>
        <h2>${esc(q.q)}</h2>
        <div class="fp-ropts">${q.opts.map((o,j)=>`<button class="fp-ropt" style="text-align:right" data-j="${j}">${esc(o)}</button>`).join('')}</div>
      </div>`;
      box.querySelectorAll('.fp-ropt').forEach(b=>b.onclick=()=>{
        if(+b.dataset.j === q.ok){ sc[turn]+=10; if(window.AE) AE.sfx.cheer(); }
        else if(window.AE) AE.sfx.hop();
        turn = 1 - turn; i++; draw();
      });
    }
    draw();
  }

  function route(h){ return h==='gallery' || h==='t-stepdraw' || h==='t-swimlog' || h==='coplay'; }
  function renderExtra(h){
    if(typeof hush==='function') hush();
    if(typeof micOff==='function') micOff();
    if(h==='gallery') return renderGallery();
    if(h==='t-stepdraw') return renderStepDraw();
    if(h==='t-swimlog') return renderSwimLog();
    if(h==='coplay') return renderCoPlay();
  }

  window.SP = { route, renderExtra, jarHtml, jarConfig, saveJarConfig, saveArt, dayGreeting };
  if(typeof render === 'function' && (!location.hash || location.hash === '#')) render();
})();
