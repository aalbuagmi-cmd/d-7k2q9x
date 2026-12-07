/* ===== «صوّر درسك»: a learner photographs a page, the teacher explains it, then builds practice questions from it.
   Route #photo. The image goes only to Claude (sample); it is never uploaded or saved. Only the text explanation is saved
   (owner: db lessons/*, private; guests: this device). Uses app.js globals. */
let PH={who:'wadha',img:null,url:null,text:'',chat:[],busy:false,acts:null},LESSONS={},lessSub=false;
const PH_WHO=()=>{const L=typeof tpeople==='function'?tpeople():FAM;return L.filter(([k])=>k!=='baba')};
const PH_LEVEL={wadha:'طالبة في الصف السادس الابتدائي (١٢ سنة) بالمنهج السعودي. خاطبيها بالمؤنث، بفصحى بسيطة مرحة وجمل قصيرة.',
  noura:'طفلة في الروضة (٥ سنوات) لا تقرأ بعد. وجّهي الشرح لأحد الوالدين: كيف يشرح لها هذا بلعب وبكلمات قليلة.',
  mama:'أمّ سعودية مبتدئة في الإنجليزي. خاطبيها بـ«ماما» وبالمؤنث، بالعربي البسيط، والكلمات الإنجليزية مع نطقها بالعربي.'};
const phLevel=w=>PH_LEVEL[w]||(learners[w]&&learners[w].age?`بنت عمرها ${learners[w].age} سنوات. خاطبيها بالمؤنث بلغة تناسب عمرها.`:'متعلّم من العائلة. خاطبيه بلغة بسيطة.');
const PH_RULES=w=>`أنتِ «المعلّمة» في منصة تعليم عائلية سعودية. أمامكِ صورة صفحة من كتاب أو دفتر.
المتعلّم: ${phLevel(w)}
اشرحي الدرس الذي في الصورة شرحًا حقيقيًا يفهمه:
١) سطر واحد: ما موضوع الصفحة؟ (المادة والدرس)
٢) الفكرة الأساسية بكلمات بسيطة، ومثال من الحياة اليومية في السعودية.
٣) مثال محلول خطوة بخطوة بأرقام أو كلمات غير الموجودة في تمارين الصفحة.
٤) سؤال واحد قصير يجرّبه بنفسه، بدون حلّه.
قواعد:
- لا تحلّي تمارين الصفحة نفسها ولا تكتبي أجوبتها. إن سأل عنها فأعطي تلميحًا يقرّبه فقط، ثم مثالًا مشابهًا محلولًا.
- إذا كانت الصفحة قرآنًا أو حديثًا: لا تعيدي كتابة نص الآيات أو الأحاديث من الصورة ولا من الذاكرة، واشرحي المعنى العام فقط، وقولي إن التلاوة والحفظ مع ماما أو بابا أو المعلمة.
- إن كانت الصورة غير واضحة أو ليست درسًا، فقولي ذلك بلطف واطلبي صورة أوضح.
- امدحي الجهد لا الذكاء. لا تذكري أسماء أشخاص. بدون رموز Markdown مثل ** أو #.
- إن لم تتأكدي من معلومة فقولي «خلينا نتأكد من الكتاب».
- الطول: من ١٢٠ إلى ٢٢٠ كلمة.`;

// shrink the photo before sending (faster, and enough to read a page)
function phShrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const m=1600,k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(u);b?res(b):rej('blob')},'image/jpeg',.85)};im.onerror=()=>{URL.revokeObjectURL(u);rej('img')};im.src=u})}
async function phCanImg(){try{return !!(sample&&sample.limits&&(await sample.limits()).images)}catch(e){return false}}
function phLessons(){if(!OWN)return gload().lessons||{};return LESSONS}
function phSub(){if(lessSub||!OWN||!db)return;lessSub=true;try{db.collection('lessons').onSnapshot(s=>{const o={};s.docs.forEach(d=>{if(d.exists)o[d.id]=d.data()});LESSONS=o;if(location.hash==='#photo'&&!PH.busy)phHistory()},()=>{})}catch(e){}}

function renderPhoto(){
  hush();phSub();
  const who=PH_WHO();if(!who.find(([k])=>k===PH.who))PH.who=who[0][0];
  app.innerHTML=`<section class="band top photo"><div class="wrap"><a class="back" href="#">→ البيت</a>
   <div class="hello"><span class="owl">${OWL}</span><div><h1>صوّر درسك 📸</h1><p>صوّر صفحة الدرس الذي تحتاج شرحه، والمعلّمة تشرحه لك، ثم تعطيك أسئلة تتدرّب عليها.</p></div></div>
  </div></section>
  <section class="band"><div class="wrap">
   <h2>مين يتعلّم؟</h2><div class="stages" id="phwho">${who.map(([k,n])=>`<button class="chip${k===PH.who?' on':''}" data-w="${esc(k)}">${esc(n)}</button>`).join('')}</div>
   <div class="phbox">
    <label class="btn big phpick">📷 صوّر الصفحة أو اختر صورة<input type="file" accept="image/*" id="phfile" hidden></label>
    <div id="phprev">${PH.url?`<img src="${PH.url}" alt="صورة الدرس">`:''}</div>
    <input class="phin" id="phq" placeholder="وش الشيء اللي ما فهمته؟ (اختياري)" maxlength="300">
    <button class="btn" id="phgo"${PH.img?'':' disabled'}>اشرحي لي الدرس</button>
    <p class="min" id="phnote">صوّر الصفحة فقط، بدون وجوه. الصورة تُرسل للمعلّمة لتقرأها، ولا تُحفظ في أي مكان.</p>
   </div>
   <div id="phout"></div>
   <div id="phhist"></div>
  </div></section>`;
  document.querySelectorAll('#phwho [data-w]').forEach(b=>b.onclick=()=>{PH.who=b.dataset.w;document.querySelectorAll('#phwho .chip').forEach(x=>x.classList.toggle('on',x===b))});
  document.getElementById('phfile').onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
    try{PH.img=await phShrink(f)}catch(x){PH.img=f}if(PH.url)URL.revokeObjectURL(PH.url);PH.url=URL.createObjectURL(PH.img);PH.text='';PH.chat=[];PH.acts=null;
    document.getElementById('phprev').innerHTML=`<img src="${PH.url}" alt="صورة الدرس">`;document.getElementById('phgo').disabled=false;document.getElementById('phout').innerHTML=''};
  document.getElementById('phgo').onclick=()=>phExplain(document.getElementById('phq').value.trim());
  if(PH.text)phShow();phHistory();
  phCanImg().then(ok=>{if(ok)return;const n=document.getElementById('phnote');if(n)n.textContent='الشرح من الصورة يحتاج فتح المنصة من حساب بابا في Claude. على هذا الجهاز تقدر تصوّر، لكن المعلّمة ما تقدر تقرأ الصورة.';const g=document.getElementById('phgo');if(g)g.disabled=true});
}
async function phAsk(msgs,onText){return (await sample(msgs,{cache:false,images:[PH.img],onText:onText?({text})=>onText(text):undefined})).text}
async function phExplain(q){
  if(!PH.img||PH.busy)return;if(!(await phCanImg())){const n=document.getElementById('phnote');if(n)n.textContent='المعلّمة ما تقدر تقرأ الصور على هذا الجهاز.';return}
  PH.busy=true;const out=document.getElementById('phout');out.innerHTML='<div class="phans"><div class="owl">'+OWL+'</div><p id="phtxt">المعلّمة تقرأ الصفحة…</p></div>';
  const msgs=[{role:'user',content:PH_RULES(PH.who)+(q?`\nسؤاله: ${q}`:'\nاشرحي الدرس كله.')}];
  try{const t=await phAsk(msgs,x=>{const p=document.getElementById('phtxt');if(p)p.textContent=x});
    PH.text=t;PH.chat=[...msgs,{role:'assistant',content:t}];PH.acts=null;
    const id='l'+Date.now(),rec={who:PH.who,date:today(),q:q||'',text:t.slice(0,4000)};
    if(OWN)put('lessons/'+id,rec);else{const g=gload();g.lessons=g.lessons||{};g.lessons[id]=rec;gsave()}
    phShow();if(S().tutorOn&&S().voiceOn)say(t)}
  catch(e){out.innerHTML=`<p class="fb bad">${e&&e.code==='rate_limited'?'المعلّمة تحتاج دقيقة، جرّب بعد قليل.':'ما قدرت المعلّمة تقرأ الصورة. جرّب صورة أوضح.'}</p>`}
  finally{PH.busy=false}
}
function phShow(){const out=document.getElementById('phout');if(!out)return;
  out.innerHTML=`<div class="phans"><div class="owl">${OWL}</div><div><p id="phtxt"></p>
   <div class="go"><button class="btn ghost" id="phsay">🔊 اسمع الشرح</button><button class="btn" id="phpr">🎯 أسئلة أتدرّب عليها</button></div>
   <div id="phchat"></div>
   <form id="phask" class="ask"><input class="phin" id="phfu" placeholder="اسأل المعلّمة عن هذا الدرس…" maxlength="300"><button class="btn">اسأل</button></form></div></div>`;
  document.getElementById('phtxt').textContent=PH.text;
  document.getElementById('phsay').onclick=()=>{hush();say(PH.text,false,true)};
  document.getElementById('phpr').onclick=phPractice;
  document.getElementById('phask').onsubmit=async e=>{e.preventDefault();const i=document.getElementById('phfu'),v=i.value.trim();if(!v||PH.busy)return;i.value='';
    const box=document.getElementById('phchat'),u=document.createElement('p');u.className='me';u.textContent=v;box.appendChild(u);const r=document.createElement('p');r.textContent='…';box.appendChild(r);
    PH.busy=true;PH.chat.push({role:'user',content:v+'\n(تذكّري القواعد: تلميح ومثال مشابه، لا حلّ تمارين الصفحة.)'});
    try{const t=await phAsk([PH.chat[0],...PH.chat.slice(1).slice(-8)],x=>{r.textContent=x});r.textContent=t;PH.chat.push({role:'assistant',content:t});if(S().tutorOn&&S().voiceOn)say(t)}
    catch(x){PH.chat.pop();r.textContent='ما وصلني سؤالك، جرّب مرة ثانية.'}finally{PH.busy=false}};
}
async function phPractice(){
  if(PH.busy)return;const b=document.getElementById('phpr');if(PH.acts){go('a-gen-photo');return}
  PH.busy=true;if(b){b.disabled=true;b.textContent='المعلّمة تجهّز الأسئلة…'}
  const ask=PH_RULES(PH.who)+`\n\nالمطلوب الآن: ٥ أسئلة اختيار من متعدد تدرّب على نفس مهارات الصفحة، بأرقام أو كلمات جديدة (ليست تمارين الصفحة نفسها).
أعيدي JSON فقط بهذا الشكل: {"title":"عنوان قصير للدرس","lang":"ar أو en","steps":[{"prompt":"السؤال","options":["…","…","…"],"correct":0,"hints":["تلميح أول لا يكشف الجواب","تلميح أقرب لا يكشف الجواب"],"example":"مثال مشابه محلول"}]}
- ٣ خيارات لكل سؤال، واحد فقط صحيح، ورقم correct يبدأ من 0.
- لا آيات ولا أحاديث في الأسئلة.`;
  try{let j=await sample.json([{role:'user',content:ask}],{images:[PH.img]});if(typeof j==='string')j=JSON.parse(j);
    const st=(j.steps||[]).filter(s=>s&&s.prompt&&Array.isArray(s.options)&&s.options.length>=2&&s.correct>=0&&s.correct<s.options.length).slice(0,6)
      .map((s,i)=>{const o=s.options.map(String),right=o[s.correct],sh=shuffle(o);return {id:'p'+i,kind:'choice',skill:'photo',prompt:String(s.prompt),options:sh,correct:sh.indexOf(right),hints:(s.hints||[]).map(String).slice(0,2),example:s.example?String(s.example):undefined}});
    if(st.length<2)throw 0;
    PH.acts={id:'gen-photo',gen:'photo',warm:true,subject:PH.who==='mama'?'mama-en':'photo',who:PH.who==='mama'?'mama':undefined,lang:j.lang==='en'?'en':undefined,title:String(j.title||'أسئلة من درسك').slice(0,60),sub:arD(st.length)+' أسئلة',minutes:5,skills:{photo:'درس الصورة'},steps:st};
    go('a-gen-photo')}
  catch(e){if(b){b.disabled=false;b.textContent='🎯 أسئلة أتدرّب عليها'}const o=document.getElementById('phchat');if(o)o.insertAdjacentHTML('beforeend','<p class="fb bad">ما قدرت أجهّز أسئلة الحين، جرّب مرة ثانية.</p>')}
  finally{PH.busy=false}
}
function phHistory(){const h=document.getElementById('phhist');if(!h)return;const L=Object.entries(phLessons()).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,12);
  const nm=Object.fromEntries(PH_WHO());
  h.innerHTML=L.length?`<h2>دروس شُرحت قبل</h2><div class="ideas">${L.map(([id,l])=>`<details class="idea"><summary><b>${esc(nm[l.who]||'')}</b> · ${esc(l.date||'')}${l.q?' · '+esc(l.q.slice(0,50)):''}</summary><p class="phold"></p></details>`).join('')}</div>`:'';
  h.querySelectorAll('.phold').forEach((p,i)=>p.textContent=L[i][1].text||'')}

(function(){
  const r0=render;render=function(){if(location.hash==='#photo'&&D){try{micOff();micPill()}catch(e){}return renderPhoto()}return r0.apply(this,arguments)};
  const g0=genAct;genAct=function(p){return p==='photo'?PH.acts:g0.apply(this,arguments)};
  const f0=genFinish;genFinish=function(a){if(a.gen!=='photo')return f0.apply(this,arguments);
    const ok=a.steps.filter(s=>P.rec.first[s.id]).length;
    document.querySelector('.stage').innerHTML=`<div class="done-card"><div class="owl">${OWL}</div><h2>أنهيت أسئلة درسك!</h2><p>${ok?'صحيح من أول محاولة: '+arD(ok)+' من '+arD(a.steps.length)+'.':'جرّبت كل الأسئلة، وهذا تدريب حقيقي.'}</p></div>
     <div class="go" style="justify-content:center;margin-top:18px"><a class="btn" href="#photo">رجوع للدرس</a></div>`;
    const g=document.getElementById('go');if(g)g.innerHTML='';cheer(true)};
  const rf=renderFamily;renderFamily=function(){rf.apply(this,arguments);const g=document.querySelector('.famgrid');
    if(g)g.insertAdjacentHTML('beforeend',`<a class="fam" href="#photo" style="--c1:#0b5394;--c2:#3d85c6"><span class="em">📸</span><span><b>صوّر درسك</b><small>صوّر أي صفحة،<br>والمعلّمة تشرحها</small></span><span class="go">▶</span></a>`)};
})();
