/* ذاكري مع صاحبتك: two or more learners solve the same 8 questions together, each on her own device.
   Live link through Supabase Realtime (broadcast + presence) only; nothing is stored on any server.
   Works only where STUDY_CFG and the supabase library are present (the public site); hidden elsewhere. */
const STUDY_OK=()=>!!(window.STUDY_CFG&&window.supabase&&window.supabase.createClient);
const SY={client:null,ch:null,code:'',me:'',host:false,pool:'math',act:null,peers:{},started:false,tick:null,lastSent:''};
const SY_POOLS=[['math','رياضيات','🔢'],['eng','إنجليزي','🔤'],['mama','إنجليزي مبتدئ','🌱']];
const SY_CHEERS=['برافو 👏','يلا نكمل 💪','أنتِ قدها 🌟','خلّصت! 🎉','انتظريني ⏳'];
const syName=()=>{try{return (localStorage.getItem('study-name')||'').slice(0,14)}catch(e){return ''}};
const sySaveName=n=>{try{localStorage.setItem('study-name',n)}catch(e){}};
const syCode=()=>String(Math.floor(1000+Math.random()*9000));
function syClient(){if(!SY.client)SY.client=window.supabase.createClient(STUDY_CFG.url,STUDY_CFG.key,{auth:{persistSession:false},realtime:{params:{eventsPerSecond:5}}});return SY.client}
function syMyState(){const a=SY.act,i=P&&P.a===a?P.i:0,ok=a&&P&&P.a===a?a.steps.filter(s=>P.rec.first[s.id]).length:0;
  return {name:SY.me,host:SY.host,i,ok,n:a?a.steps.length:8,done:!!SY.done}}
function syLeave(){clearInterval(SY.tick);SY.tick=null;if(SY.ch){try{SY.ch.unsubscribe()}catch(e){}}SY.ch=null;SY.code='';SY.peers={};SY.started=false;SY.act=null;SY.done=false;const b=document.getElementById('sybar');if(b)b.remove()}
function syJoin(code,host){
  syLeave();SY.code=code;SY.host=host;
  const ch=syClient().channel('daftar-study-'+code,{config:{presence:{key:SY.me+'-'+Math.random().toString(36).slice(2,6)},broadcast:{self:false}}});SY.ch=ch;
  ch.on('presence',{event:'sync'},()=>{const st=ch.presenceState();SY.peers={};for(const[k,v] of Object.entries(st))SY.peers[k]=v[v.length-1];syDraw()})
    .on('broadcast',{event:'round'},({payload})=>{if(!payload||!payload.act)return;SY.act=payload.act;SY.pool=payload.pool;syStart()})
    .on('broadcast',{event:'need'},()=>{if(SY.host&&SY.act)ch.send({type:'broadcast',event:'round',payload:{act:SY.act,pool:SY.pool}})})
    .on('broadcast',{event:'cheer'},({payload})=>{if(!payload)return;syToast(esc(payload.from)+': '+esc(payload.msg));try{sfx('ok')}catch(e){}})
    .subscribe(s=>{if(s==='SUBSCRIBED'){ch.track(syMyState());if(!host)ch.send({type:'broadcast',event:'need',payload:{}})}
      else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'){const e=document.getElementById('syerr');if(e)e.textContent='ما قدرنا نوصل للغرفة. تأكدي من الإنترنت وجربي مرة ثانية.'}});
  SY.tick=setInterval(()=>{if(!SY.ch)return;const s=JSON.stringify(syMyState());if(s!==SY.lastSent){SY.lastSent=s;SY.ch.track(JSON.parse(s))}syBar()},1200);
  location.hash='study';render()}
function syStart(){if(!SY.act)return;SY.started=true;SY.done=false;location.hash='a-gen-study'}
function syToast(html){let t=document.getElementById('sytoast');if(!t){t=document.createElement('div');t.id='sytoast';document.body.appendChild(t)}t.innerHTML=html;t.className='show';clearTimeout(t._h);t._h=setTimeout(()=>t.className='',2600)}
function syDraw(){if(location.hash==='#study'&&!(document.activeElement&&document.activeElement.id==='syc'))renderStudy();syBar()}
function syPeersList(){return Object.values(SY.peers).filter(Boolean)}
function syBar(){if(!SY.ch||!SY.started||location.hash!=='#a-gen-study'){const b=document.getElementById('sybar');if(b&&location.hash!=='#a-gen-study')b.remove();return}
  let b=document.getElementById('sybar');if(!b){b=document.createElement('div');b.id='sybar';document.body.appendChild(b);
    b.addEventListener('click',e=>{const c=e.target.closest('[data-cheer]');if(!c||!SY.ch)return;const msg=SY_CHEERS[+c.dataset.cheer];SY.ch.send({type:'broadcast',event:'cheer',payload:{from:SY.me,msg}});syToast('أرسلتِ: '+esc(msg))})}
  const L=syPeersList();
  b.innerHTML=`<div class="syrow">${L.map(p=>`<div class="syp"><b>${esc(p.name)}${p.name===SY.me?' (أنا)':''}</b><span class="sym"><i style="width:${Math.round(100*(p.done?p.n:p.i)/Math.max(1,p.n))}%"></i></span><small>${p.done?'خلّصت ✓':arD((p.i||0)+1)+' من '+arD(p.n||8)}</small></div>`).join('')}</div>
   <div class="sych">${SY_CHEERS.map((c,i)=>`<button data-cheer="${i}">${esc(c)}</button>`).join('')}</div>`}
function renderStudy(){
  const L=syPeersList();
  if(!STUDY_OK()){app.innerHTML=`<section class="band top"><div class="wrap"><a class="crumb" href="#">→ البيت</a><h1>ذاكري مع صاحبتك 👭</h1><p>هذه الميزة تشتغل في النسخة العامة من الدفتر.</p></div></section>`;return}
  if(SY.ch){app.innerHTML=`<section class="band top"><div class="wrap"><a class="crumb" href="#" data-sy="leave">→ خروج من الغرفة</a><h1>غرفة المذاكرة</h1>
     <div class="sycode"><small>رمز الغرفة</small><b dir="ltr">${arD(SY.code)}</b><small>أرسليه لصاحبتك، تفتح الدفتر وتختار «عندي رمز»</small></div>
     <p id="syerr" class="min"></p>
     <h2 class="pickh">في الغرفة الآن (${arD(L.length)})</h2><div class="sylist">${L.map(p=>`<span class="chip">${esc(p.name)}${p.host?' ⭐':''}</span>`).join('')||'<span class="min">ننتظر…</span>'}</div>
     ${SY.host?`<h2 class="pickh">وش نذاكر؟</h2><div class="pick2">${SY_POOLS.map(([k,n,e])=>`<button class="pk sypool${SY.pool===k?' on':''}" data-pool="${k}"><span>${e}</span><b>${n}</b></button>`).join('')}</div>
       <div class="go" style="margin-top:18px"><button class="btn ok" data-sy="go"${L.length<2?' disabled':''}>ابدؤوا الجولة ▶</button></div>${L.length<2?'<p class="min">الزر يشتغل أول ما تدخل صاحبتك.</p>':''}`
      :`<p class="min">${SY.act?'':'ننتظر صاحبة الغرفة تختار المادة وتبدأ.'}</p>${SY.act?'<div class="go"><button class="btn ok" data-sy="rejoin">ادخلي الجولة ▶</button></div>':''}`}
   </div></section>`;}
  else{const n=syName();
    app.innerHTML=`<section class="band top"><div class="wrap"><a class="crumb" href="#">→ البيت</a><h1>ذاكري مع صاحبتك 👭</h1><p>تحلّون نفس الأسئلة مع بعض، كل وحدة من جهازها، وتشوفين تقدّم صاحبتك وتشجعينها.</p>
     <label class="fld syname"><span>اسمك الأول</span><input class="in" id="syn" maxlength="14" autocomplete="off" value="${esc(n)}" placeholder="مثل: سارة"></label>
     <p class="min">اكتبي اسمك الأول فقط. لا شيء يُحفظ عندنا، والغرفة تنتهي لما تطلعون.</p>
     <div class="pick2"><button class="pk" data-sy="new"><span>🏠</span><b>أفتح غرفة جديدة</b><small>وأعطي صاحبتي الرمز</small></button>
      <div class="pk syjoin"><span>🔑</span><b>عندي رمز</b><input class="in" id="syc" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="١٢٣٤"><button class="btn" data-sy="join">دخول</button></div></div>
     <p id="syerr" class="min"></p></div></section>`}
  app.querySelectorAll('[data-pool]').forEach(b=>b.onclick=()=>{SY.pool=b.dataset.pool;renderStudy()});
  app.querySelectorAll('[data-sy]').forEach(b=>b.onclick=e=>{const k=b.dataset.sy;
    if(k==='leave'){e.preventDefault();syLeave();location.hash='';return}
    if(k==='go'){if(syPeersList().length<2)return;GENC[SY.pool]=null;delete GENC[SY.pool];const a=genAct(SY.pool);delete GENC[SY.pool];if(!a)return;
      SY.act={...a,who:undefined,id:'gen-study',gen:'study',studyPool:SY.pool,title:'مذاكرة مع صاحبتي',steps:a.steps.map(s=>({...s}))};SY.ch.send({type:'broadcast',event:'round',payload:{act:SY.act,pool:SY.pool}});syStart();return}
    if(k==='rejoin'){syStart();return}
    const nm=(document.getElementById('syn').value||'').replace(/[<>]/g,'').trim().slice(0,14);const er=document.getElementById('syerr');
    if(nm.length<2){er.textContent='اكتبي اسمك الأول أول.';return}SY.me=nm;sySaveName(nm);
    if(k==='new'){syJoin(syCode(),true);return}
    if(k==='join'){const c=(document.getElementById('syc').value||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');if(c.length!==4){er.textContent='الرمز ٤ أرقام.';return}syJoin(c,false)}})}

(function(){
  const r0=render;render=function(){if(location.hash==='#study'&&D)return renderStudy();return r0.apply(this,arguments)};
  const g0=genAct;genAct=function(p){return p==='study'?SY.act:g0.apply(this,arguments)};
  const f0=genFinish;genFinish=function(a){if(a.gen!=='study')return f0.apply(this,arguments);
    SY.done=true;const ok=a.steps.filter(s=>P.rec.first[s.id]).length;if(SY.ch)SY.ch.track(syMyState());
    document.querySelector('.stage').innerHTML=`<div class="done-card"><div class="owl">${OWL}</div><h2>خلّصتِ الجولة مع صاحبتك!</h2><p>${ok?'صحيح من أول محاولة: '+arD(ok)+' من '+arD(a.steps.length)+'.':'جرّبتِ كل الأسئلة، وهذا تدريب حقيقي.'}</p><p class="min">المذاكرة مع بعض تثبّت الفهم. اشرحي لصاحبتك سؤال واحد بكلماتك.</p></div>
     <div class="go" style="justify-content:center;margin-top:18px"><a class="btn" href="#study">رجوع للغرفة</a></div>`;
    const g=document.getElementById('go');if(g)g.innerHTML='';cheer(true)};
  const rf=renderFamily;renderFamily=function(){rf.apply(this,arguments);if(!STUDY_OK())return;const g=document.querySelector('.famgrid');
    if(g)g.insertAdjacentHTML('beforeend',`<a class="fam" href="#study" style="--c1:#00796b;--c2:#26a69a"><span class="em">👭</span><span><b>ذاكري مع صاحبتك</b><small>نفس الأسئلة مع بعض،<br>كل وحدة من جهازها</small></span><span class="go">▶</span></a>`)};
  window.addEventListener('hashchange',()=>{if(location.hash!=='#a-gen-study'){const b=document.getElementById('sybar');if(b)b.remove()}});
  window.addEventListener('pagehide',()=>{if(SY.ch)syLeave()});
})();
