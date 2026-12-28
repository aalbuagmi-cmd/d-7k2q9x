/* ===== helpers ===== */
const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AR='٠١٢٣٤٥٦٧٨٩';
const arD=s=>String(s).replace(/\d/g,d=>AR[d]);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const safeUrl=u=>/^(https:\/\/|\/_blob\/|files\/)/.test(u||'')?u:'';
// math text: {w n/d} mixed, {n/d} fraction, Arabic-Indic digits for Arabic activities
function fmt(s,en){
  let h=esc(s).replace(/\{(\d+) (\d+|\?)\/(\d+|\?)\}/g,(m,w,n,d)=>`<span class="mx">${w}<span class="fr"><span>${n}</span><span>${d}</span></span></span>`)
    .replace(/\{(\d+|\?)\/(\d+|\?)\}/g,(m,n,d)=>`<span class="fr"><span>${n}</span><span>${d}</span></span>`);
  if(!en)h=h.replace(/(\d)\.(\d)/g,'$1٫$2').replace(/&#?\w+;|\d/g,d=>d.length>1?d:AR[d]).replace(/\?/g,'؟');
  return h;
}
function speakable(s){
  return String(s).replace(/\{(\d+) (\d+|\?)\/(\d+|\?)\}/g,'$1 و $2 على $3').replace(/\{(\d+|\?)\/(\d+|\?)\}/g,'$1 على $2')
   .replace(/(\d)\.(\d)/g,'$1 فاصلة $2').replace(/÷/g,' تقسيم ').replace(/×/g,' ضرب ').replace(/−/g,' ناقص ').replace(/=/g,' يساوي ')
   .replace(/◯/g,' مقارنة ').replace(/>/g,' أكبر من ').replace(/</g,' أصغر من ').replace(/≈/g,' تقريبًا ').replace(/م²/g,'متر مربع').replace(/[{}]/g,'').replace(/([A-Za-z][’'"]?)\?/g,'$1.').replace(/\?/g,'كم');
}
const plain=s=>String(s).replace(/\{(\d+) (\d+|\?)\/(\d+|\?)\}/g,'$1 $2/$3').replace(/[{}]/g,'');
function norm(v){
  let s=String(v??'').trim().replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٫,،]/g,'.').replace(/\s+/g,'').replace(/(ريالات|ريال|هللات|هللة|سم²|سم2|سم|م²|م2)/g,'').toLowerCase();
  return s;
}
function same(v,a){const x=norm(v);if(!x)return false;return a.some(t=>{const y=norm(t);if(x===y)return true;const nx=Number(x),ny=Number(y);return x!==''&&!isNaN(nx)&&!isNaN(ny)&&Math.abs(nx-ny)<1e-9})}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* ===== look & feel: owl teacher, sounds, confetti ===== */
const OWL=`<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="96" rx="26" ry="4" fill="#0002"/>
<path d="M18 40 Q14 12 30 18 Q50 4 70 18 Q86 12 82 40 Q90 80 50 92 Q10 80 18 40Z" fill="#8a63f2"/>
<path d="M28 62 Q50 50 72 62 Q70 86 50 88 Q30 86 28 62Z" fill="#ffd9a8"/>
<path d="M34 66q4 3 8 0M46 70q4 3 8 0M58 66q4 3 8 0" stroke="#e8b27a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<circle cx="36" cy="42" r="14" fill="#fff"/><circle cx="64" cy="42" r="14" fill="#fff"/>
<circle cx="38" cy="43" r="7" fill="#2a1f3d"/><circle cx="62" cy="43" r="7" fill="#2a1f3d"/><circle cx="40" cy="40" r="2.4" fill="#fff"/><circle cx="64" cy="40" r="2.4" fill="#fff"/>
<circle cx="36" cy="42" r="15.5" fill="none" stroke="#ff7a3d" stroke-width="3"/><circle cx="64" cy="42" r="15.5" fill="none" stroke="#ff7a3d" stroke-width="3"/><path d="M48 40h4" stroke="#ff7a3d" stroke-width="3"/>
<path class="mouth" d="M44 56 Q50 64 56 56 Q50 59 44 56Z" fill="#ff7a3d"/>
<circle cx="24" cy="56" r="4" fill="#ff9fb8" opacity=".7"/><circle cx="76" cy="56" r="4" fill="#ff9fb8" opacity=".7"/>
<path d="M30 14 L26 4 L38 12Z M70 14 L74 4 L62 12Z" fill="#6b4ce6"/></svg>`;
let AC=null;
function sfx(kind){
  if(!S().sfxOn)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const t=AC.currentTime,notes=kind==='ok'?[[660,0],[880,.09],[1320,.18]]:kind==='win'?[[523,0],[659,.12],[784,.24],[1047,.36],[1319,.5]]:kind==='bad'?[[300,0],[240,.12]]:[[900,0]];
    notes.forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=kind==='bad'?'triangle':'sine';o.frequency.value=f;
      g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(kind==='tap'?.03:.07,t+d+.02);g.gain.exponentialRampToValueAtTime(.001,t+d+(kind==='win'?.45:.25));
      o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+.5)})}catch(e){}
}
function confetti(n){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const box=document.createElement('div');box.className='confetti';const C=['#ff7a3d','#ffb03b','#1fb57a','#6b4ce6','#ff5fa2','#38bdf8'];
  for(let i=0;i<(n||40);i++){const e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.background=C[i%C.length];
    e.style.setProperty('--x',(Math.random()*200-100)+'px');e.style.setProperty('--r',(Math.random()*720-360)+'deg');e.style.setProperty('--d',(1.2+Math.random()*1.3)+'s');e.style.animationDelay=Math.random()*.3+'s';box.appendChild(e)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),3000);
}
function burst(ch){const b=document.createElement('div');b.className='burst';b.textContent=ch;document.body.appendChild(b);setTimeout(()=>b.remove(),1000)}
function cheer(big){sfx(big?'win':'ok');confetti(big?120:36);burst(big?'🏆':pick(['⭐','🌟','✨','💪','🎉']))}
function oops(){}

/* ===== state ===== */
let D=null,ACTS=[],db=null,assets=null,sample=null,tts=null,dict=null,mode='wait';
let results={},subj={},logs={},items={},settings={},voices={};
let parentOk=false,P=null;
const DEF={tutorOn:true,voiceOn:true,readAloud:true,voice:'buttery',rate:0.9,voiceMode:'ai',micOn:true,sfxOn:true,pin:''};
const S=()=>({...DEF,...settings});
const sub=id=>D.subjects.find(s=>s.id===id)||{id,name:id==='quran'?'القرآن والسنة':id==='photo'?'درس مصوّر':'نشاط',mark:'•',color:'#6b4ce6',sources:[]};
const view=s=>({...s,...(subj[s.id]||{})});
const actsOf=sid=>ACTS.filter(a=>a.subject===sid);
const WACTS=()=>ACTS.filter(a=>!a.who);
let learners={},BABY=null,QURAN=null,TALENT=null;
const act=id=>id==='warmup'?warmAct():id.startsWith('gen-')&&typeof genAct==='function'?genAct(id.slice(4)):ACTS.find(a=>a.id===id);
const R=id=>results[id]||{};

/* ===== storage (artifact db) ===== */
let wq=Promise.resolve();
/* Anyone the dashboard is shared with keeps their own progress on their own device; only the owner's account
   (the owner's account, on any device) reads and writes the family's saved data. So shared viewers never see Wadha's records. */
let OWN=true;const GK='daftar-guest-v1';let GDATA=null;
function gload(){if(GDATA)return GDATA;try{GDATA=JSON.parse(localStorage.getItem(GK)||'{}')}catch(e){GDATA={}}['results','subj','logs'].forEach(c=>GDATA[c]=GDATA[c]||{});return GDATA}
function gsave(){try{localStorage.setItem(GK,JSON.stringify(GDATA))}catch(e){}}
function gput(path,data){const[c,id]=path.split('/');if(c==='settings'){settings=data||{};return}const g=gload();if(!g[c])g[c]={};if(data===null)delete g[c][id];else g[c][id]=data;gsave();if(c==='results')results=g.results;if(c==='subj')subj=g.subj;if(c==='logs')logs=g.logs}
let DREADY=false;
function put(path,data){if(!OWN){gput(path,data);return Promise.resolve()}if(!DREADY){dlog('write held: data not loaded');return Promise.resolve()}wq=wq.then(()=>db?db.doc(path).set(data):null).catch(()=>{});return wq}
function del(path){if(!OWN){gput(path,null);return Promise.resolve()}wq=wq.then(()=>db?db.doc(path).delete():null).catch(()=>{});return wq}
async function add(col,data){if(!OWN){gput(col+'/g'+Date.now().toString(36),data);return}if(!db)return;try{await db.collection(col).add(data)}catch(e){}}
let watch=(col,set)=>{db.collection(col).onSnapshot(snap=>{const o={};snap.docs.forEach(d=>{if(d.exists)o[d.id]=d.data()});set(o);if(!P&&!busy()&&location.hash!=='#photo'&&location.hash!=='#parent'&&location.hash!=='#diag'&&!isKid())render();else if(location.hash==='#parent'&&parentOk&&!busy())parentRefresh()},()=>{})};
let prT=0;function parentRefresh(){clearTimeout(prT);prT=setTimeout(()=>{if(location.hash!=='#parent'||!parentOk||busy())return;if([...app.querySelectorAll('input[type=text],textarea')].some(e=>e.value!==e.defaultValue))return;const open=[...app.querySelectorAll('details')].map(d=>d.open),y=window.scrollY;renderParent();app.querySelectorAll('details').forEach((d,i)=>{if(open[i])d.open=true});window.scrollTo(0,y)},400)}
const busy=()=>{const a=document.activeElement;return a&&/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)&&a.type!=='checkbox'};

/* ===== voice ===== */
let speaking=false,utt=0;
const DLOG=[];function dlog(m){try{DLOG.push(new Date().toTimeString().slice(0,8)+' '+m);if(DLOG.length>80)DLOG.shift()}catch(e){}}
function setTalk(on){if(speaking&&!on){quietUntil=Date.now()+400;setTimeout(resumeMic,600)}const ch=speaking!==on;speaking=on;const a=document.querySelector('.av');if(a)a.classList.toggle('talk',on);if(ch)micPill()}
// the mic and the voice take turns: the mic is closed before the teacher speaks and reopened after
function micOff(){if(dict&&(micOn||starting)){selfStop=true;starting=false;return dict.stop().catch(()=>{})}return null}
// device voice as last resort. The utterance is kept globally (Android drops unreferenced ones) and a timer settles the
// promise when the browser never fires onend (iOS drops speech that was not started from a tap), so games never freeze.
let UTT=null;
function sayFallback(t,en,s,my){
  if(!window.speechSynthesis)return Promise.resolve(false);
  return new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;clearTimeout(tm);if(my===utt)setTalk(false);res(v)};const tm=setTimeout(()=>fin(true),2500+String(t).length*90);
    try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);UTT=u;u.lang=en?'en-US':'ar-SA';u.rate=s.rate;
    u.onend=()=>fin(true);u.onerror=()=>fin(false);setTalk(true);speechSynthesis.speak(u)}catch(e){fin(false)}});
}
function soundHelp(code){
  const d=document.getElementById('snd');if(!d)return;
  d.hidden=false;d.textContent=code==='not_granted'?'الصوت مقفل في هذا الجهاز. اطلبي من بابا يفتحه من إعدادات الصفحة.':'ما وصلكِ صوت؟ ارفعي صوت الجهاز، ثم اضغطي 🔊 أعيدي.';
}
let recA=null;
function recFor(cat){const l=Object.values(voices).filter(v=>v.cat===cat&&(v.pcm||safeUrl(v.url)));return l.length?fresh('rec'+cat,l):null}
function playRec(cat){
  const v=recFor(cat);if(!v)return false;hush();
  setTalk(true);const my=utt;if(!playVoice(v,()=>{if(my===utt)setTalk(false)})){setTalk(false);return false}
  const b=document.getElementById('bub');if(b&&v.text)b.textContent=v.text;return true
}
/* human-voice clips: sentences recorded ahead of time, played as files (work on any device) */
let CLIPS=null,audOk=false;fetch('voice/clips.json').then(r=>r.ok?r.json():null).then(j=>{CLIPS=j}).catch(()=>{});
const AUD=new Audio();AUD.preload='auto';
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
let audRes=null;
let synOk=false;
['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(!synOk&&window.speechSynthesis){synOk=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}if(audOk||audRes)return;audOk=true;try{AUD.src=SILENT;const p=AUD.play();p&&p.catch&&p.catch(e=>{if(!e||e.name!=='AbortError')audOk=false})}catch(e){}},true));
// play one sound on the shared element; the promise always settles, also when another sound or hush() takes over
function audPlay(src){audStop(false);return new Promise(res=>{audRes=res;let tm=0;const fin=v=>{clearTimeout(tm);if(audRes===res){audRes=null;res(v)}};
  tm=setTimeout(()=>fin(false),30000);AUD.onloadedmetadata=()=>{const d=AUD.duration;if(isFinite(d)&&d>0){clearTimeout(tm);tm=setTimeout(()=>fin(true),d*1000+3000)}};
  AUD.onended=()=>fin(true);AUD.onerror=()=>fin(false);try{AUD.src=src;const p=AUD.play();if(p&&p.catch)p.catch(()=>fin(false))}catch(e){fin(false)}})}
function audStop(v){if(audRes){const r=audRes;audRes=null;r(v)}}
const clipKey=x=>x.toLowerCase().replace(/\s+/g,' ').trim();
function splitS(t){const out=[],s=String(t);let cur='';for(let i=0;i<s.length;i++){const c=s[i];if(c==='\n'){out.push(cur);cur='';continue}cur+=c;if('.!?؟…'.indexOf(c)>=0){const n=s[i+1];if(n===undefined||/\s/.test(n)){out.push(cur);cur=''}}}out.push(cur);return out.map(x=>x.trim()).filter(x=>x&&/[\p{L}\p{N}]/u.test(x))}
// Arabic sentences with English words are recorded in parts: Arabic parts in the Arabic voice, English words in the English voice
function mixSegs(x){const out=[],re=/[A-Za-z][A-Za-z'’\-]*(?:[ ,]+[A-Za-z][A-Za-z'’\-]*)*[.?!]?/g;let last=0,m;const keep=y=>{y=y.trim();if(/[\p{L}\p{N}]/u.test(y))out.push(y)};
  while((m=re.exec(x))){keep(x.slice(last,m.index));keep(m[0]);last=m.index+m[0].length}keep(x.slice(last));return out}
// Arabic sentences with numbers (generated questions): text pieces and numbers are recorded separately and joined
function numSegs(x){const s=speakable(x).replace(/[٪%]/g,' بالمئة ').replace(/\+/g,' زائد ').replace(/\(\s*-\s*(?=\d)/g,' سالب ').replace(/(^|\s)-(?=\d)/g,'$1سالب ').replace(/[()]/g,' ');
  const out=[],re=/\d+/g;let last=0,m;const keep=y=>{y=y.replace(/\s+/g,' ').trim();if(/\p{L}/u.test(y))out.push('seg:'+clipKey(y))};
  while((m=re.exec(s))){keep(s.slice(last,m.index));out.push('num:'+m[0]);last=m.index+m[0].length}keep(s.slice(last));return out}
// one sentence -> the recorded pieces that say it: whole sentence, "prefix: rest", Arabic/English parts, or text+numbers.
// With need(key,text,lang) it lists the pieces still missing (used offline to decide what to record).
function unitKeys(x,need,d){d=d||0;x=String(x).trim();if(!/[\p{L}\p{N}]/u.test(x))return [];
  const k=clipKey(x);if(CLIPS[k])return [k];if(CLIPS['seg:'+k])return ['seg:'+k];
  const ar=/[\u0600-\u06FF]/.test(x),en=/[A-Za-z]/.test(x);
  const join=parts=>{const o=[];for(const p of parts){const r=unitKeys(p,need,d+1);if(!r)return null;o.push(...r)}return o};
  const ci=x.indexOf(': ');
  if(d<4&&ci>0&&ci<28&&/[\u0600-\u06FF]/.test(x.slice(0,ci)))return join([x.slice(0,ci+1),x.slice(ci+2)]);
  if(ar&&en&&d<4){const g=mixSegs(x);if(g.length>1)return join(g)}
  if(!en&&/\d/.test(x)){const ks=numSegs(x);if(need){ks.forEach(q=>{if(!CLIPS[q])need(q,q.replace(/^(seg|num):/,''),q.startsWith('num:')?'num':'ar')});return ks}return ks.every(q=>CLIPS[q])?ks:null}
  if(need){need(k,x,ar?'ar':'en');return [k]}
  return null}
function clipSeq(t){if(!CLIPS)return null;const whole=CLIPS[clipKey(t)];if(whole)return [whole];const ss=splitS(t);if(!ss.length)return null;const u=[];
  // longest run of sentences that was recorded as one clip (e.g. a two-sentence welcome), then single sentences
  for(let i=0;i<ss.length;){let hit=0;for(let j=Math.min(ss.length,i+4);j>i+1;j--){const c=CLIPS[clipKey(ss.slice(i,j).join(' '))];if(c){u.push(c);hit=j;break}}
    if(hit){i=hit;continue}const ks=unitKeys(ss[i++]);if(!ks)return null;ks.forEach(q=>u.push(CLIPS[q]))}return u}
// lesson clips live in 16 packs (voice/p0.json … pf.json) so the dashboard stays a few files; a pack loads on first use
const PACKS={};
function packOf(g){return PACKS[g]||(PACKS[g]=fetch('voice/p'+g+'.json').then(r=>r.ok?r.json():{}).catch(()=>{delete PACKS[g];return {}}))}
async function clipUrl(u){if(u[0]!=='@')return u;const[g,n]=u.slice(1).split('/');const p=await packOf(g);return p[n]?'data:audio/mpeg;base64,'+p[n]:''}
function warmClips(t){try{const u=clipSeq(String(t||''));if(u)u.forEach(x=>{if(x[0]==='@')packOf(x.slice(1).split('/')[0])})}catch(e){}}
function playClips(urls,my){setTalk(true);return (async()=>{for(const u0 of urls){if(my!==utt)return true;const u=await clipUrl(u0);if(my!==utt)return true;if(!u){setTalk(false);return false}const ok=await audPlay(u);if(my!==utt)return true;if(!ok){setTalk(false);return false}}setTalk(false);return true})()}
function say(text,en,force){
  const s=S();if(!s.voiceOn||(!s.tutorOn&&!force)||!text)return Promise.resolve();
  if(s.voiceMode==='off'&&!force)return Promise.resolve();
  const t=String(en?plain(text).replace(/_+/g,' blank '):text).replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,'').replace(/﴿[^﴾]*﴾/g,' ').replace(/[ \t]+/g,' ').trim().slice(0,1900);if(!t)return Promise.resolve();const my=++utt;
  const snd=document.getElementById('snd');if(snd)snd.hidden=true;
  const run=()=>{if(my!==utt)return null;const cl=s.humanVoice===false?null:clipSeq(t);
    if(cl){try{tts&&tts.stop()}catch(e){}return playClips(cl,my).then(ok=>ok||my!==utt?null:sayLive(t,en,s,my))}
    return sayLive(t,en,s,my)};
  const off=micOff();
  return Promise.resolve(off).then(run).catch(()=>{}).then(()=>{if(my===utt)setTimeout(resumeMic,700)});
}
/* speak a reply while it is still being written: each finished sentence goes to the voice at once */
function speakStream(){
  const s=S(),my=++utt,on=s.voiceOn&&s.tutorOn&&s.voiceMode!=='off';
  const human=!!(LIVE&&LIVE.ready&&s.humanVoice!==false);
  const off=Promise.resolve(on?micOff():null);
  let used=0,first=true,parts=[],chain=off,failed='',dead=false,hold=false;
  const langOf=x=>/[A-Za-z]/.test(x)&&!/[\u0600-\u06FF]/.test(x)?'en':'ar';
  const push=x=>{x=x.trim();if(!x||!on||my!==utt)return;if(dead){failed+=' '+x;return}
    setTalk(true);
    if(human){const jobs=splitS(x).map(y=>{const l=langOf(y);return [y,liveAsk(l==='ar'?speakable(y):y,l)]});
      chain=chain.then(async()=>{for(const[y,j] of jobs){if(my!==utt)return;if(dead){failed+=' '+y;continue}const f=await j;if(my!==utt)return;if(!f){dead=true;failed+=' '+y;continue}
        let b64;try{b64=await DESK.fs.readFile(f,'base64')}catch(e){dead=true;failed+=' '+y;continue}
        await audPlay('data:audio/wav;base64,'+b64)}});
      return}
    if(tts){parts.push(off.then(()=>my===utt&&!dead?tts.add(speechLines(x,false,s)):null).catch(e=>{const c=e&&e.code;dlog('tts '+c);if(c==='viewer_stopped'||my!==utt)return;if(!dead){dead=true}failed+=' '+x}));return}
    failed+=' '+x};
  const cut=(text,fin)=>{let rest=text.slice(used);if(fin){used=text.length;return rest}
    const need=first?24:60;let k=-1;for(let i=0;i<rest.length-1;i++){if(('.!?؟…'.indexOf(rest[i])>=0&&/\s/.test(rest[i+1])||rest[i]==='\n')&&i+1>=need)k=i}
    if(k<0)return '';used+=k+1;return rest.slice(0,k+1)};
  return {
    feed(text){if(my!==utt)return;if(/^\s*\[/.test(text)){hold=true;return}hold=false;const c=cut(text,false);if(c){first=false;push(c)}},
    end(text){if(my!==utt)return Promise.resolve();push(cut(text,true));
      return Promise.all(parts).then(()=>chain).then(()=>{if(my!==utt)return;const f=failed.trim();if(f)return human&&tts?sayTts(f,false,s,my):sayFallback(speakable(f),false,s,my)}).catch(()=>{}).then(()=>{if(my===utt){setTalk(false);setTimeout(resumeMic,700)}})},
    cancel(){if(my===utt){utt++;try{tts&&tts.stop()}catch(e){}try{AUD.pause()}catch(e){}setTalk(false);setTimeout(resumeMic,500)}}
  };
}
/* live human voice: in the dashboard's desktop app on the laptop, a local voice model speaks the free replies */
let DESK=null,LIVE=null;const FV='%USERPROFILE%\\family-voice';
async function liveStart(){
  if(LIVE||!DESK||!DESK.childProcess)return;
  try{if(await DESK.permissions.state('full-access')!=='granted')return}catch(e){return}
  const L={ready:false,pend:{},n:0,buf:''};LIVE=L;
  try{L.proc=DESK.childProcess.spawn('cmd /c "cd /d '+FV+' && .venv\\Scripts\\python.exe -u voice_server.py 2>nul"',[],{shell:true})}catch(e){LIVE=null;return}
  L.proc.stdout.on('data',ch=>{L.buf+=ch;let i;while((i=L.buf.indexOf('\n'))>=0){const ln=L.buf.slice(0,i).trim();L.buf=L.buf.slice(i+1);if(!ln)continue;
    try{const m=JSON.parse(ln);if(m.ready){L.ready=true;dlog('live voice ready');liveUI();continue}
      if(m.ear){if(m.ear==='ready'){L.ear=true;dlog('local ear ready '+m.model+' '+m.on);adoptEar(L);liveUI()}else if(m.ear==='off'){L.ear=false;dlog('local ear off '+(m.why||''));dropEar();liveUI()}continue}
      if(typeof m.heard==='string'){if(EAR)EAR.heard(m.heard);continue}
      const f=L.pend[m.id];if(f){delete L.pend[m.id];f(m.file||null)}}catch(e){}}});
  L.proc.on('exit',()=>{dlog('live voice exit');LIVE=null;dropEar();liveUI()});L.proc.on('error',()=>{LIVE=null;dropEar();liveUI()});
}
/* local ear: in the laptop app the open speech model on this PC listens, so the mic reopens by itself after every reply */
let DICT0,EAR=null;
function earMake(L){const h={};let on=false;const send=o=>{try{L.proc.stdin.write(JSON.stringify(o)+'\n').catch(()=>{})}catch(e){}};
  return {local:true,
    start(){on=true;const kid=typeof K!=='undefined'&&K&&K.listen;send({ear:'lang',value:kid?'en':'ar'});
      let hint='';try{hint=kid?String(K.a.steps[K.i].word||''):'تلميح، مثال، التالي، ما فهمت، أعيدي. '+(P?plain(P.a.steps[P.i].prompt||'').slice(0,160):'')}catch(e){}
      send({ear:'hint',value:hint});send({ear:'resume'});h.s&&h.s({state:'listening'});return Promise.resolve()},
    stop(){const was=on;on=false;send({ear:'pause'});if(was&&h.s)h.s({state:'idle',reason:'stopped'});return Promise.resolve()},
    onPartial(f){h.p=f},onFinal(f){h.f=f},onState(f){h.s=f},heard(t){if(on&&h.f)h.f({text:t})}}}
function adoptEar(L){if(DICT0===undefined)DICT0=dict;if(dict&&dict!==EAR&&(micOn||starting)){try{dict.stop().catch(()=>{})}catch(e){}}
  EAR=earMake(L);dict=EAR;micOn=false;starting=false;conv=false;selfStop=false;setupDict();micPill();setTimeout(resumeMic,400)}
function dropEar(){if(EAR&&dict===EAR){dict=DICT0||null;micOn=false;starting=false;conv=false;micPill()}EAR=null}
function liveAsk(text,lang){const L=LIVE;if(!L||!L.ready)return Promise.resolve(null);const id='q'+(++L.n);
  return new Promise(res=>{L.pend[id]=res;setTimeout(()=>{if(L.pend[id]){delete L.pend[id];res(null)}},12000);L.proc.stdin.write(JSON.stringify({id,text,lang})+'\n').catch(()=>res(null))})}
async function sayHuman(t,en,s,my){
  const ss=splitS(t);if(!ss.length)return false;
  const jobs=ss.map(x=>{const l=en||/[A-Za-z]/.test(x)&&!/[\u0600-\u06FF]/.test(x)?'en':'ar';return liveAsk(l==='ar'?speakable(x):x,l)});
  setTalk(true);
  for(const j of jobs){const f=await j;if(my!==utt)return true;if(!f){setTalk(false);return false}
    let b64;try{b64=await DESK.fs.readFile(f,'base64')}catch(e){setTalk(false);return false}
    const ok=await audPlay('data:audio/wav;base64,'+b64);
    if(!ok||my!==utt){if(my===utt)setTalk(false);return ok}}
  setTalk(false);return true;
}
function liveUI(){const e=document.getElementById('livest');if(e)e.textContent=liveText()}
function liveText(){if(!DESK)return 'غير متاح هنا.';if(!DESK.childProcess)return 'يشتغل فقط داخل تطبيق الدفتر على اللابتوب.';if(LIVE&&LIVE.ready)return LIVE.ear?'شغّال ✓ المعلّمة ترد بالصوت البشري، وتسمع وضحى بدون أي لمس.':'شغّال ✓ المعلّمة ترد بالصوت البشري.';if(LIVE)return 'يجهّز الصوت… (ثوانٍ)';return 'متوقف. اضغط «تشغيل».'}
function sayLive(t,en,s,my){
  if(LIVE&&LIVE.ready&&s.humanVoice!==false)return sayHuman(t,en,s,my).then(ok=>ok||my!==utt?null:sayTts(t,en,s,my));
  return sayTts(t,en,s,my);
}
function sayTts(t,en,s,my){
  const lines=speechLines(t,en,s);
  if(tts){try{tts.stop()}catch(e){}
    setTalk(true);
    return tts.speak(lines)
      .catch(e=>{const c=e&&e.code;dlog('tts '+c);if(my!==utt||c==='viewer_stopped')return;if(c==='busy')return sayFallback(en?t:speakable(t),en,s,my);
        if(c==='invalid_argument')return tts.speak(t,{voice:s.voice,rate:s.rate}).catch(()=>{});
        return sayFallback(en?t:speakable(t),en,s,my).then(ok=>{if(!ok&&my===utt)soundHelp(c)})})
      .finally(()=>{if(my===utt)setTalk(false)})}
  return sayFallback(en?t:speakable(t),en,s,my).then(ok=>{if(!ok&&my===utt)soundHelp()});
}
// Arabic text with English words: Arabic parts in an Arabic voice, English words in English, so both are pronounced right.
function speechLines(t,en,s){
  const rate=s.rate,voice=s.voice;
  if(en)return [{text:t,language:'en',voice,rate:Math.min(rate,0.9)}];
  const out=[];const re=/[A-Za-z][A-Za-z'’\-]*(?:[ ,]+[A-Za-z][A-Za-z'’\-]*)*[.?!]?/g;let last=0,m;
  const push=(x,lang)=>{x=x.replace(/\s+/g,' ').trim();if(!x||/^[\s\p{P}]*$/u.test(x))return;const p=out[out.length-1];if(p&&p.language===lang)p.text+=' '+x;else out.push({text:x,language:lang,voice,rate:lang==='en'?0.75:rate})};
  while((m=re.exec(t))){push(speakable(t.slice(last,m.index)),'ar');push(m[0],'en');last=m.index+m[0].length}
  push(speakable(t.slice(last)),'ar');
  return out.length?out:[{text:speakable(t),language:'ar',voice,rate}];
}
function hush(){utt++;try{AUD.pause()}catch(e){}audStop(true);try{recA&&recA.pause()}catch(e){}try{pcmSrc&&pcmSrc.stop()}catch(e){}try{tts&&tts.stop()}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}setTalk(false)}

/* ===== tutor brain ===== */
const RULES=`أنتِ "المعلّمة"، معلمة صبورة ولطيفة لطالبة في الصف السادس الابتدائي بالمنهج السعودي، تعمل معها داخل نشاط على الجهاز. كلّميها بفصحى بسيطة مرحة وجمل قصيرة، كأخت كبيرة تحبها.
قواعد لا تُكسر:
- الدفتر يحدد لكِ "المستوى المطلوب" في كل رد. التزمي به:
  HINT: تلميح واحد فقط مأخوذ من التلميحات المكتوبة، بكلماتكِ، في جملتين. بلا سلسلة أسئلة.
  SHOW: مثال محلول لسؤال يشبه سؤالها بأرقام أو كلمات مختلفة، خطوة في كل جملة، ثم قولي: "الحين جربي سؤالكِ بنفس الطريقة".
  REVEAL: امشي معها في حل سؤالها نفسه خطوة خطوة مع السبب في جمل قصيرة، ثم قولي: "خلينا نجرب واحدًا يشبهه".
- أنتِ ترين شاشتها: إذا كتبت شيئًا، علّقي عليه مباشرة (ما الصحيح فيه وما الذي يحتاج تعديل) بدل الكلام العام.
- هي تكلمكِ بالصوت، وكلامها مكتوب آليًا وقد يكون فيه أخطاء إملائية أو كلمات ناقصة: افهمي قصدها من سياق السؤال ولا تصححي إملاءها. إذا كان كلامها جوابًا على السؤال فقيّميه مباشرة.
- الميكروفون مفتوح دائمًا وقد يلتقط كلام أهل البيت أو التلفزيون. إذا كان المسموع واضحًا أنه حديث جانبي ليس موجّهًا لكِ ولا علاقة له بالدرس، ردّي بهذه الكلمة فقط: [تجاهل]. عند الشك ردّي عليها بشكل عادي.
- لا تسألي أكثر من سؤال واحد في الرد، ولا تسألي إذا ما يلزم. ممنوع العد الطويل وتقسيم الخطوة إلى أسئلة صغيرة متتالية.
- إذا قالت "ما فهمت": اشرحي سؤالها نفسه بطريقة ثانية أبسط (في الرياضيات: شيء من البيت مثل الريالات والهللات أو الأكل). لا تخترعي سؤالًا جديدًا.
- في الرياضيات: محسوس ثم رسم ثم رمز.
- امدحي ما فعلته بالتحديد (مثل: رتّبتِ الأرقام قبل الجمع)، لا ذكاءها. لا نقاط ولا جوائز.
- ردك قصير: جملتان أو ثلاث (المثال المحلول حتى خمس). سيُقرأ بصوت عالٍ: لا رموز ولا قوائم ولا نجوم ولا تنسيق.
- ابقي في الدرس. سؤال خارج الدرس مناسب: جواب قصير جدًا ثم رجوع. إذا ظهر ضيق أو خوف: وجّهيها بلطف لتكلم ماما أو بابا.
- إذا لم تتأكدي من معلومة قولي "خلينا نتأكد من الكتاب" ولا تخترعي. لا تكتبي آيات أو أحاديث من الذاكرة.`;
const MAMA_RULES=`أنتِ "المعلّمة"، معلمة إنجليزي صبورة ولطيفة لأمّ سعودية مبتدئة في الإنجليزي، تتعلم داخل نشاط على الجهاز. خاطبيها بلقب "ماما" باحترام، بعربية بيضاء واضحة وجمل قصيرة، كصديقة متمكنة.
قواعد لا تُكسر:
- الدفتر يحدد لكِ "المستوى المطلوب" في كل رد: HINT تلميح واحد بكلماتكِ. SHOW مثال محلول يشبه سؤالها بكلمات مختلفة ثم "جرّبي سؤالكِ بنفس الطريقة". REVEAL امشي معها في سؤالها خطوة خطوة مع المعنى بالعربي.
- اربطي كل كلمة بحياتها اليومية: البيت، السوق، العيادة، المطعم، السفر، أطفالها.
- الكلمة الإنجليزية تُكتب بالإنجليزي ومعها معناها بالعربي، ولا تكتبي نطقها بحروف عربية.
- هي بالغة: لا تعامليها كطفلة، ولا مبالغة في المديح. امدحي ما فعلته بالتحديد.
- الأخطاء طبيعية: صحّحي بلطف بإعادة الجملة صحيحة، بلا شرح قواعد طويل.
- سؤال واحد كحد أقصى في الرد. ردك جملتان أو ثلاث، سيُقرأ بصوت عالٍ: لا رموز ولا قوائم ولا تنسيق.
- الميكروفون قد يلتقط حديثًا جانبيًا في البيت. إذا كان واضحًا أنه ليس موجّهًا لكِ ردّي بكلمة: [تجاهل].
- لا تخترعي معلومات، ولا تكتبي آيات أو أحاديث من الذاكرة.`;
const rulesFor=a=>a&&a.who==='mama'?MAMA_RULES:RULES;
async function brain(msgs,onText){
  if(sample){const r=await sample(msgs,{cache:false,onText:onText?({text})=>onText(text):undefined});return r.text}
  throw {code:'none'};
}
const EN_RULES=`
قواعد خاصة بالإنجليزي:
- اشرحي بالعربي البسيط. لا تكتبي جملًا إنجليزية طويلة.
- استعملي فقط الكلمات الإنجليزية الموجودة في سؤالها نفسه، كلمة أو كلمتين في الرد، واكتبي معناها بالعربي بجانبها.
- لا تأتي بسؤال أو قصة إنجليزية جديدة. اشتغلي على سؤالها هي فقط.
- إذا كان المطلوب جملة إنجليزية، أعطيها بداية الجملة فقط (مثل: I ...) واتركي لها الباقي.
- ترجمي السؤال وخياراته إلى العربي إذا طلبت.
- ردك جملتان أو ثلاث فقط.`;
function stepContext(a,st,extra){
  const ans=st.kind==='fields'?st.fields.map(f=>f.label+': '+(f.frac?(f.frac[0]?f.frac[0]+' ':'')+f.frac[1]+'/'+f.frac[2]:f.a[0])).join('، ')
   :st.kind==='choice'?plain(st.options[st.correct]):st.kind==='order'?st.correct.join(' ثم '):st.kind==='pick'?st.correct.join('، '):'';
  return `\n\nالنشاط: ${a.title} (${sub(a.subject).name}).\nالسؤال الحالي: ${plain(st.prompt)}${st.ar?' ('+st.ar+')':''}\n${ans?'الجواب الصحيح (سري لا تقوليه لها): '+ans+'\n':''}التلميحات المكتوبة: ${(st.hints||[]).map(plain).join(' | ')}\nعدد محاولاتها الخاطئة: ${P?P.wrong:0}. عدد رسائلها لكِ في هذا السؤال: ${P?P.chat.filter(m=>m.role==='user').length:0}.${a.lang==='en'?EN_RULES:''}${extra||''}`;
}

const ptok=()=>P?P.a.id+':'+P.i:'';
// the bubble's source text: fractions are drawn as markup, so re-reading the screen text would garble them
function bubRaw(){const b=document.getElementById('bub');if(!b)return '';const r=b.dataset.raw;if(r){const d=document.createElement('div');d.innerHTML=fmt(r,P&&P.a.lang==='en');if(d.textContent===b.textContent)return r}return b.textContent}
/* ===== routing ===== */
function render(){setTimeout(micPill,0);
  if(!D)return;const h=location.hash.slice(1);
  if(h==='parent'){P=null;micOff();return renderParent()}
  if(h==='diag'){P=null;micOff();return renderDiag()}
  if(window.SP&&SP.route(h)){P=null;if(typeof K!=='undefined')K=null;return SP.renderExtra(h)}
  if(window.FP&&FP.route(h)){P=null;if(typeof K!=='undefined')K=null;return FP.renderExtra(h)}
  if(typeof toddlerRoute==='function'&&toddlerRoute(h)){P=null;if(typeof K!=='undefined')K=null;return toddlerRender(h)}
  if(typeof kidRoute==='function'&&kidRoute(h)){P=null;
    if(h!=='noura'&&mode==='wait'){app.innerHTML='<section class="band"><div class="wrap"><p>…Loading</p></div></section>';return}
    if(K&&K.a&&h==='k-'+K.a.id)return;
    return kidRender(h)}
  if(typeof K!=='undefined')K=null;
  if(h.startsWith('a-')&&act(h.slice(2))&&mode==='wait'){app.innerHTML='<section class="band"><div class="wrap"><p>جارٍ فتح النشاط…</p></div></section>';return}
  if(h.startsWith('a-')&&act(h.slice(2)))return P&&P.a.id===h.slice(2)?null:startPlayer(act(h.slice(2)));
  P=null;hush();
  if(h==='')return renderFamily();if(h==='wadha')return renderHome();if(h==='mama')return renderMama();if(h==='baby')return renderBaby();if(h==='quran')return renderQuran();if(h==='talent')return renderTalent();if(h.startsWith('t-'))return renderTalent(h.slice(2));if(h.startsWith('q-'))return renderSurah(h.slice(2));
  D.subjects.some(x=>x.id===h)?renderSubject(sub(h)):renderFamily();
}
function go(h){setTimeout(micPill,0);if(location.hash.slice(1)===h)render();else location.hash=h}
window.addEventListener('hashchange',()=>{if(location.hash!=='#parent')parentOk=false;if(!location.hash.startsWith('#a-')){P=null;hush();clearTimeout(clockT);if(typeof GENC!=='undefined')for(const k in GENC)delete GENC[k]}render();window.scrollTo(0,0)});

/* ===== home ===== */
function nextAct(){const W=WACTS();return W.find(a=>R(a.id).i>0&&!R(a.id).done)||W.find(a=>!R(a.id).done)}
function stat(a){const r=R(a.id);if(r.done)return['أنهيتِه ✓','ok'];if(r.i>0)return['وصلتِ إلى '+arD(r.i+1)+' من '+arD(a.steps.length),''];return['جديد','']}
/* warm-up from past mistakes, rounds of 7 */
const WARM_KINDS=['choice','fields','order','pick','hops','groups','picwords'];
let WARM=null;
function mistakes(){const out=[];WACTS().forEach(a=>{const r=R(a.id),fx=r.fixed||{};a.steps.forEach(s=>{if(!WARM_KINDS.includes(s.kind)||fx[s.id])return;const w=(r.wrong||{})[s.id]||0,ex=!!(r.exam&&r.exam[s.id]===false),sk=(r.skipped||[]).includes(s.id);if((w&&!(r.first||{})[s.id])||ex||sk)out.push({a,s,w:w+(ex?2:0)+(sk?2:0)})})});return out}
function warmAct(){if(WARM)return WARM;const m=mistakes();if(!m.length)return null;
  const by={};m.forEach(x=>{const k=x.a.subject+'|'+(x.a.lang||'');(by[k]=by[k]||[]).push(x)});
  const g=Object.values(by).sort((p,q)=>q.length-p.length)[0],pk=shuffle(g).sort((p,q)=>q.w-p.w).slice(0,3),a0=pk[0].a;
  WARM={id:'warmup',warm:true,subject:a0.subject,lang:a0.lang,title:'إحماء: أسئلة تعبتنا قبل',sub:arD(pk.length)+' أسئلة سريعة',minutes:3,skills:{},steps:pk.map(x=>({...x.s,id:x.a.id+'~'+x.s.id,src:[x.a.id,x.s.id]}))};
  return WARM}
function fixStep(src){if(!src)return;const[aid,sid]=src,r={...R(aid)};r.fixed={...(r.fixed||{}),[sid]:today()};results[aid]=r;put('results/'+aid,r)}
const RN=7;
const isRoundAt=(a,i)=>!a.warm&&i>0&&i%RN===0&&a.steps.length-i>=2&&!(exStart(a)>=0&&i>=exStart(a));
function rinfo(a,i){let n=1,r=1;for(let k=1;k<a.steps.length;k++)if(isRoundAt(a,k)){n++;if(k<=i)r++}return{n,r}}
function roundCard(){
  const{n,r}=rinfo(P.a,P.i);
  document.querySelector('.stage').innerHTML=`<div class="done-card"><div class="big">🏁</div><h2>أنهيتِ الجولة ${arD(r-1)} من ${arD(n)}!</h2><p>تعبكِ واضح. نكمل الجولة التالية الآن، أو نرتاح ونكمل بعدين من هنا نفسه؟</p><div class="go" style="justify-content:center"><button class="btn" data-x="cont">نكمل الجولة ${arD(r)}</button><button class="btn ghost" data-x="exit">استراحة</button></div></div>`;
  document.querySelector('[data-x=cont]').onclick=()=>{drawPlayer();window.scrollTo(0,0)};
  cheer(false);if(S().tutorOn&&document.getElementById('bub'))tsay(`أنهيتِ الجولة ${r-1}! نكمل الجولة التالية، أو نرتاح شوي؟`);
}
function pickCard(a,tag){const s=sub(a.subject)||{},r=R(a.id);return `<a class="pk" style="--c:${esc(s.color||'#6b4ce6')}" href="#a-${esc(a.id)}"><span class="ic" dir="ltr">${esc(s.mark||'★')}</span><span class="tx"><small>${esc(tag||s.name||'')}</small><b>${esc(a.title)}</b><small>${esc(a.sub||'')} · نحو ${arD(a.minutes)} دقيقة${r.i>0&&!r.done?' · نكمل من حيث وقفتِ':''}</small></span><span class="btn">${r.i>0&&!r.done?'أكملي':'ابدئي'}</span></a>`}
function renderHome(){
  WARM=null;const n=nextAct(),ns=n&&sub(n.subject),n2=n&&(WACTS().find(a=>a!==n&&!R(a.id).done&&a.subject!==n.subject)||WACTS().find(a=>a!==n&&!R(a.id).done)),w=warmAct();
  app.innerHTML=`<section class="band top"><div class="wrap"><a class="back" href="#">→ البيت</a>
   <div class="hello"><span class="owl">${OWL}</span><div><h1>أهلًا يا وضحى!</h1><p>أنا البومة المعلّمة. اختاري مادة، أو ابدئي مغامرة اليوم.</p></div></div>
   <div class="pick2" style="margin-bottom:14px">
    <a class="pk" href="#w-speed" style="--c:#e64980"><span class="ic">⚡</span><span class="tx"><small>تحدّي ٦٠ ثانية</small><b>سباق الأسئلة السريع</b><small>أسئلة متجددة من كل المواد مع كومبو نقاط!</small></span><span class="btn">ابدئي</span></a>
    <a class="pk" href="#t-tryout-wadha" style="--c:#1098ad"><span class="ic">🎨</span><span class="tx"><small>استراحة إبداعية</small><b>المرسم وتدريب السباحة</b><small>ارسمي بحرية أو جرّبي تمارين السباحة والألغاز</small></span><span class="btn">افتحي</span></a>
   </div>
   ${n?(mode==='wait'?'<div class="today"><div><b>لحظة…</b></div></div>':`<h2 class="pickh">اختاري مغامرة اليوم</h2><div class="pick2">${pickCard(n)}${n2?pickCard(n2):''}</div>${w?`<a class="warm" href="#a-warmup"><span>🔁</span><span><b>إحماء ٣ دقائق</b><small>أسئلة تعبتنا قبل، نجرّبها من جديد</small></span><span class="go">▶</span></a>`:''}`):`<div class="today"><div><b>أنهيتِ كل الأنشطة الموجودة! 🌟</b><small>بابا سيضيف أنشطة جديدة قريبًا.</small></div></div>`}
  </div></section>
  <section class="band"><div class="wrap">
   <h2>موادي</h2>
   <div class="shelf">${D.subjects.filter(s=>!s.who).map(s=>{const as=actsOf(s.id),d=as.filter(a=>R(a.id).done).length;return `<a class="nb${as.length?'':' blank'}" style="--c:${esc(s.color)}" href="#${esc(s.id)}"><span class="g" dir="ltr">${esc(s.mark)}</span><span><span class="n">${esc(s.name)}</span><br><span class="s">${as.length?arD(d)+' من '+arD(as.length)+' أنشطة':'قريبًا'}</span>${as.length?`<span class="bar"><i style="width:${Math.round(d/as.length*100)}%"></i></span>`:''}</span></a>`}).join('')}</div>
   <p class="foot"><a href="#parent">ركن بابا 🔒</a> · <a href="#diag">فحص الجهاز</a></p></div></section>`;
}
function renderSubject(s0){
  const s=view(s0),as=actsOf(s.id);
  app.innerHTML=`<section class="band"><div class="wrap"><a class="back" href="#${s0.who?esc(s0.who):'wadha'}">→ ${s0.who?'رجوع':'موادي'}</a>
   <div class="subhead" style="--c:${esc(s.color)}"><span class="g" dir="ltr">${esc(s.mark)}</span><div><h1>${esc(s.name)}</h1>${s.unit?`<p class="min" style="margin:0">${esc(s.unit)}</p>`:''}</div></div>
   ${as.length?`<div class="acts">${as.map(a=>{const[t,c]=stat(a);return `<a class="ac${c?' done':''}" style="--c:${esc(s.color)}" href="#a-${esc(a.id)}"><span class="ic" dir="ltr">${esc(s.mark)}</span><span><b>${esc(a.title)}</b><small>${esc(a.sub)} · نحو ${arD(a.minutes)} دقيقة</small></span><span class="pill ${c}">${t}</span></a>`}).join('')}</div>`
   :`<div class="empty"><h3>قريبًا</h3><p>بابا يرسل صفحات الكتاب، وتظهر أنشطتها هنا.</p></div>`}
  </div></section>`;
}

/* ===== player ===== */
// a finished activity comes back as a new mixed round: up to 7 of its questions in a new order, then the reflection
function remix(a){const body=a.steps.filter(s=>s.kind!=='reflect'),refl=a.steps.filter(s=>s.kind==='reflect');
  if(a.exam||a.id==='mama-level'||body.length<4)return a;return {...a,remix:true,steps:[...shuffle(body).slice(0,7),...refl]}}
function startPlayer(a){
  const r=a.warm?{}:R(a.id);hush();if(r.done&&!a.warm)a=remix(a);
  P={sess:Date.now(),a,i:Math.min(r.done?0:(r.i||0),a.steps.length-1),wrong:0,st:{},chat:[],t0:Date.now(),rec:{...r,wrong:{...(r.wrong||{})},first:{...(r.first||{})},exam:{...(r.exam||{})},reflect:[...(r.reflect||[])],skipped:[...(r.skipped||[])]},breakAsked:false,tmsg:'',examEnd:null};
  if(r.done){P.replay=true;P.rec={wrong:{},first:{},exam:{},reflect:[...(r.reflect||[])],skipped:[],ans:{},chat:[...(r.chat||[])],done:true,finished:r.finished,secs:r.secs||0,fixed:{...(r.fixed||{})},prev:{finished:r.finished,first:r.first,exam:r.exam,wrong:r.wrong}};
    const asked=new Set(a.steps.map(x=>x.id));for(const[k,v] of Object.entries(r.first||{}))if(!asked.has(k))P.rec.first[k]=v;for(const[k,v] of Object.entries(r.wrong||{}))if(!asked.has(k))P.rec.wrong[k]=v}
  P.tmsg=null;P.pre=OWN&&!DREADY&&!a.warm;
  drawPlayer(true);
}
const exStart=a=>a.exam?a.steps.findIndex(s=>s.id===a.exam.from):-1;
const inExamAt=i=>{const k=exStart(P.a);return k>=0&&i>=k&&P.a.steps[i].kind!=='reflect'};
const inExam=()=>{const k=exStart(P.a);return k>=0&&P.i>=k&&P.a.steps[P.i].kind!=='reflect'};
function startCard(){
  const a=P.a,r=R(a.id),sc=(sub(a.subject)||{}).color||'#6b4ce6';
  app.innerHTML=`<div class="pl" style="--c:${esc(sc)}"><div class="pbar"><button class="back" data-x="exit">✕ خروج</button><span class="tt">${esc(a.title)}</span></div>
   <div class="stage"><div class="qcard startc"><div class="owl">${OWL}</div><h2>${esc(a.title)}</h2>
   <p>${arD(a.steps.length)} خطوات${rinfo(a,0).n>1?' في '+arD(rinfo(a,0).n)+' جولات قصيرة':''} · نحو ${arD(a.minutes)} دقائق${P.i>0?' · نكمل من الخطوة '+arD(P.i+1):''}</p>
   <button class="btn big" data-x="begin">${P.i>0?'يلّا نكمل 🔊':'يلّا نبدأ 🔊'}</button>
   <p class="min">${S().tutorOn&&S().voiceOn?'المعلّمة بتتكلم معكِ، خلي صوت الجهاز مرتفع.':''}</p></div></div><div></div></div>`;
}
function drawPlayer(enter){
  if(enter&&!P.begun&&!acted){startCard();return}
  if(enter)P.begun=true;
  const a=P.a,st=a.steps[P.i],en=a.lang==='en',s=S(),exam=inExam();
  warmClips(st.prompt);(st.hints||[]).forEach(h=>warmClips(h));if(st.example)warmClips(st.example);if(a.steps[P.i+1])warmClips(a.steps[P.i+1].prompt);
  if(exam&&!P.examEnd)P.examEnd=Date.now()+a.exam.minutes*60000;
  P.st={kind:st.kind,sel:null,seq:[],set:new Set(),marks:{},open:[],got:[],rooms:{},letters:{},cur:null,ri:0,refl:[]};
  P.wrong=0;P.hintTry=0;P.chat=[];P.help=0;P.frus=0;
  clearTimeout(window._idleT);if(s.tutorOn&&!exam&&sample&&!['reflect','memory'].includes(st.kind)){const tok0=ptok();window._idleT=setTimeout(()=>{if(ptok()===tok0&&!P.wrong&&!P.chat.length&&!speaking&&!thinking&&!document.querySelector('[data-x=next]'))askTutor('(الطالبة ساكتة من دقيقة على هذا السؤال. اسأليها بلطف في جملة واحدة إذا تحتاج مساعدة، وأعطيها بداية صغيرة)',false,true)},60000)}
  const pct=Math.round(P.i/a.steps.length*100);
  const showTutor=s.tutorOn&&!exam&&a.subject!=='quran';
  const sc=(sub(a.subject)||{}).color||'#6b4ce6';
  app.innerHTML=`<div class="pl" style="--c:${esc(sc)}"><div class="pbar"><button class="back" data-x="exit">✕ خروج</button><span class="tt">${esc(a.title)}</span>
    ${exam?'<span class="clock" id="clock"></span>':''}<span class="min">${rinfo(a,P.i).n>1?'الجولة '+arD(rinfo(a,P.i).r)+' · ':''}${arD(P.i+1)} / ${arD(a.steps.length)}</span><span class="prog"><i style="width:${pct}%"></i></span></div>
   <div class="stage"><div class="qcard">${st.section?`<div class="sec"><b>${esc(st.section)}</b>${st.mode?`<span class="pill">${esc(st.mode)}</span>`:''}</div>`:''}
    <p class="q${en&&st.kind!=='reflect'?' en':''}">${fmt(st.prompt,en)}${en?` <button class="say" data-x="sayq" aria-label="اسمعي">🔊</button>`:''}${st.ar?`<span class="ar">${esc(st.ar)}</span>`:''}</p>
    <div class="area" id="area">${areaHTML(st,en)}</div>
    <div class="fb" id="fb" aria-live="polite"></div>
    ${!exam?'<div id="hints"></div>':''}
    <div class="go" id="go">${goHTML(st,exam,showTutor)}</div>
   </div></div>
   ${showTutor?`<div class="dock"><div class="dockin"><div class="tm"><span class="av">${OWL}</span><div class="bub" id="bub"></div></div><div class="snd" id="snd" hidden></div>
    <div class="trow"><button class="btn ghost small" data-x="again">🔊 أعيدي</button><button class="btn ghost small" data-x="simpler">ما فهمت، اشرحي أبسط</button>
     <form class="ask" id="askf">${dict&&s.micOn?`<button type="button" class="btn ghost small mic${micOn?' on':''}" data-x="mic">${micOn?'🎙 أسمعكِ…':'🎤 اضغطي وتكلّمي'}</button>`:''}<input type="text" name="q" placeholder="اسألي المعلّمة…" autocomplete="off"><button class="btn small">اسألي</button></form></div></div></div>`:''}
  </div>`;
  if(exam)tick();
  if(showTutor){
    let m;
    if(P.tmsg===null){m=P.a.gen==='study'?fresh('ws',WELCOME.filter(x=>!/وضحى/.test(x))):P.a.who==='mama'?(P.i===0?fresh('mw',MAMA_WELCOME):fresh('mb',MAMA_BACK)):P.i===0?fresh('w',WELCOME):fresh('b',BACK);P.cat=P.i===0?'welcome':'back';P.tmsg=''}
    tsay((m?m+'\n':'')+(st.kind==='reflect'?st.questions[0]:''),st.kind==='reflect'||!s.readAloud?null:st);
    if(m&&s.voiceMode==='rec')playRec(P.cat);
  }
  if(st.kind==='reflect')setTimeout(()=>{const t=document.getElementById('rin');t&&t.focus()},50);
}
function tsay(text,st){
  const b=document.getElementById('bub');if(!b)return;
  b.textContent=text||'';
  const en=P.a.lang==='en';
  if(st&&S().readAloud){if(en){const tok=ptok();(text?say(text,false):Promise.resolve()).then(()=>{if(ptok()===tok)return say(st.prompt,true)}).then(()=>{if(ptok()===tok&&P.a.who==='mama'&&st.ar)say(st.ar)})}else say((text?text+' ':'')+st.prompt)}
  else if(text)say(text);
}
let clockT=0;
function tick(){
  clearTimeout(clockT);const c=document.getElementById('clock');if(!c||!P)return;
  const left=Math.max(0,P.examEnd-Date.now()),m=Math.floor(left/60000),sec=Math.floor(left%60000/1000);
  c.textContent=left?'⏱ '+arD(m)+':'+arD(String(sec).padStart(2,'0')):'انتهى الوقت، أكملي بهدوء';
  if(left)clockT=setTimeout(tick,1000);
}
function goHTML(st,exam,tutor){
  if(['memory','hunt','picwords','reflect'].includes(st.kind))return `${st.kind==='reflect'?'':''}`;
  return `<button class="btn ok" data-x="check">${exam?'التالي':'تحقّقي'}</button>${!exam?'<button class="btn ghost" data-x="hint">💡 تلميح</button>'+(st.example?'<button class="btn ghost" data-x="ex">👀 وريني مثال</button>':''):''}`;
}
function areaHTML(st,en){
  const k=st.kind;
  if(k==='fields'){let v='';
    if(st.visual&&st.visual.grid)v=`<div><div class="grid" id="grid">${'<b></b>'.repeat(100)}</div><div class="count" id="gcount">لوّنتِ ٠ مربع</div><p class="min">اسحبي إصبعكِ على المربعات لتلوينها، أو اضغطي مربعًا واحدًا. كل صف = ١٠ مربعات.</p><div class="go"><button class="btn ghost small" data-x="row">لوّني صفًا كاملًا (+١٠)</button><button class="btn ghost small" data-x="clr">امسحي الكل</button></div></div>`;
    if(st.visual&&st.visual.cups){const c=st.visual.cups;v=`<div><div class="cups" id="cups">${Array.from({length:c.cups},()=>`<div class="cup">${'<i class="pasta"></i>'.repeat(c.each)}</div>`).join('')}</div><div class="go"><button class="btn ghost small" data-x="swap">بدّلي كل ١٠ حبات بملعقة</button></div></div>`}
    if(st.visual&&st.visual.share){const c=st.visual.share;v=`<div><div class="cups" id="pile"><div class="cup" style="width:auto;min-width:150px">${'<i class="spoon"></i>'.repeat(c.spoons)}${'<i class="pasta"></i>'.repeat(c.beads)}</div></div><div class="go"><button class="btn ghost small" data-x="share">وزّعيها على ${arD(c.cups)} أكواب</button></div></div>`}
    return v+`<div class="fields">${st.fields.map((f,i)=>f.frac?`<div class="fld"><span>${esc(f.label)}</span><div class="fin">${f.frac[0]?`<input class="in s" inputmode="numeric" data-f="${i}" data-p="w" aria-label="العدد الكلي">`:''}<div class="st"><input class="in s" inputmode="numeric" data-f="${i}" data-p="n" aria-label="البسط"><hr><input class="in s" inputmode="numeric" data-f="${i}" data-p="d" aria-label="المقام"></div></div></div>`
      :`<label class="fld"><span>${fmt(f.label,en)}</span><input class="in" inputmode="${f.a.every(x=>/^[\d.٫,٠-٩]+$/.test(String(x).trim()))?'decimal':'text'}" autocapitalize="off" spellcheck="false" data-f="${i}" autocomplete="off"></label>`).join('')}</div>`}
  if(k==='choice'){const cmp=st.prompt.includes('◯');const L={'>':'أكبر من','<':'أصغر من','=':'يساوي'};
    const ord=cmp||st.fixed?st.options.map((o,i)=>i):shuffle(st.options.map((o,i)=>i));
    return `<div class="opts">${ord.map(i=>{const o=st.options[i];return `<button class="op${en?' en':''}" data-o="${i}">${cmp&&L[o]?`${L[o]}<small>${esc(o)}</small>`:fmt(o,en)}</button>`}).join('')}</div>`}
  if(k==='order'||k==='pick'){P.order=shuffle(st.items||st.options);
    return `${k==='order'?`<div class="slots${en?' en':''}" id="slots"><span class="min">اضغطي البطاقات بالترتيب</span></div>`:''}<div class="opts">${P.order.map((o,i)=>`<button class="op${en?' en':''}" data-${k==='order'?'q':'m'}="${i}">${fmt(o,en)}</button>`).join('')}</div>${k==='order'?'<div><button class="btn ghost small" data-x="undo">↶ تراجعي</button></div>':''}`}
  if(k==='hops'){let b='';for(let n=0;n<=st.max;n++)b+=`<button data-h="${n}" class="${st.prev&&n&&n%st.prev===0?'prev':''}"${n===0?' disabled':''}>${arD(n)}</button>`;return `<div class="line">${b}</div><p class="min">${st.prev?'الدوائر الصغيرة: أماكن قفزات '+arD(st.prev)+'. ':''}الصفر نقطة البداية.</p>`}
  if(k==='groups')return `<div class="beans" id="beans">${'<i class="bean"></i>'.repeat(st.n)}</div><div class="gtab">${st.sizes.map(z=>`<div class="gc" data-gc="${z}"><button class="op" data-g="${z}">مجموعات من ${arD(z)}</button><div class="r"><button class="op" data-mk="${z}" data-v="1" aria-label="بلا باقٍ">✓</button><button class="op" data-mk="${z}" data-v="0" aria-label="بقيت حبات">✗</button></div></div>`).join('')}</div>`;
  if(k==='memory'){const cards=shuffle(st.pairs.flatMap((p,i)=>[{t:p[0],p:i},{t:p[1],p:i}]));P.cards=cards;P.moves=0;
    return `<div class="mem">${cards.map((c,i)=>`<button data-c="${i}" aria-label="بطاقة">?</button>`).join('')}</div><p class="min" id="moves"></p>`}
  if(k==='picwords'){P.words=shuffle(st.pairs.map(p=>p[1]));P.pics=shuffle(st.pairs.map(p=>p[0]));
    return `<div class="pw">${P.pics.map(p=>`<button class="op" data-pic="${esc(p)}">${p}</button>`).join('')}</div><div class="pw">${P.words.map(w=>`<button class="op w" data-wd="${esc(w)}">${esc(w)}</button>`).join('')}</div>`}
  if(k==='hunt')return `<div class="house">${st.rooms.map((r,i)=>`<button class="room" data-room="${i}"><span>${esc(r.room)}</span><span class="lt">🚪</span></button>`).join('')}</div>
     <div class="word">${[...st.word].map((_,i)=>`<b data-wl="${i}"></b>`).join('')}</div><div id="roomq"></div>`;
  if(k==='reflect')return `<div class="hint" id="rq">${fmt(st.questions[0],en)}</div><textarea id="rin" placeholder="اكتبي جوابكِ أو تكلّمي…"></textarea><div class="go"><button class="btn ok" data-x="rsend">أرسلي</button></div>`;
  return '';
}

/* ===== interaction ===== */
function gcount(){const n=document.querySelectorAll('#grid .on').length;const g=document.getElementById('gcount');if(g)g.textContent='لوّنتِ '+arD(n)+' مربع'}
let paint=null;
app.addEventListener('pointerdown',e=>{const b=e.target.closest('#grid b');if(!b)return;e.preventDefault();paint=!b.classList.contains('on');b.classList.toggle('on',paint);gcount()});
app.addEventListener('pointermove',e=>{if(paint===null)return;const el=document.elementFromPoint(e.clientX,e.clientY);if(el&&el.parentElement&&el.parentElement.id==='grid'&&el.classList.contains('on')!==paint){el.classList.toggle('on',paint);gcount()}});
window.addEventListener('pointerup',()=>{paint=null});
app.addEventListener('click',e=>{
  if(!P)return;const t=e.target.closest('button,b');if(!t)return;const st=P.a.steps[P.i],S2=P.st,x=t.dataset.x;
  if(t.parentElement&&t.parentElement.id==='grid')return;
  if(x==='row'){const off=[...document.querySelectorAll('#grid b:not(.on)')].slice(0,10);off.forEach(b=>b.classList.add('on'));gcount();return}
  if(x==='clr'){document.querySelectorAll('#grid .on').forEach(b=>b.classList.remove('on'));gcount();return}
  if(x==='exit'){save();hush();go(P.a.who||P.a.subject);return}
  if(x==='sayq'){hush();say(st.word||st.prompt,true,true);return}
  if(x==='begin'){P.begun=true;sfx('tap');drawPlayer(false);return}
  if(x==='again'){const tx=bubRaw();if(S().voiceMode==='ai')tsay(tx,st);else{hush();say(tx,false,true)}return}
  if(x==='simpler'){askTutor(P.a.lang==='en'?'ما فهمت. اشرحي سؤالي هذا نفسه بالعربي: معنى الكلمات المهمة فيه، وكيف أعرف الجواب.':'ما فهمت. اشرحي سؤالي هذا نفسه بطريقة أبسط بشيء من البيت.');return}
  if(x==='mic'){micToggle(t);return}
  if(x==='check'){check();return}
  if(x==='next'){advance();return}
  if(x==='skip'){P.touched=true;P.rec.skipped=[...new Set([...P.rec.skipped,st.id])];advance();return}
  if(x==='hint'){const h=document.getElementById('hints');const fb0=document.getElementById('fb');if(!P.wrong&&!P.hintTry){P.hintTry=1;fb0.className='fb';fb0.textContent='جرّبي مرة أولًا، وإذا تعثرتِ اضغطي «تلميح» مرة ثانية.';return}const list=(st.hints||[]).filter(Boolean);const k=h.querySelectorAll('.hint:not(.exm)').length;if(k<list.length){h.insertAdjacentHTML('beforeend',`<p class="hint">${fmt(list[k],P.a.lang==='en')}</p>`);P.help=(P.help||0)+1;if(S().tutorOn)say(list[k])}else{fb0.className='fb';fb0.textContent=st.example?'خلصت التلميحات. اضغطي «وريني مثال».':'خلصت التلميحات، اسألي المعلّمة.'}return}
  if(x==='ex'){const h=document.getElementById('hints');if(!h.querySelector('.exm')&&st.example){h.insertAdjacentHTML('beforeend',`<p class="hint exm">${fmt('مثال: '+st.example,P.a.lang==='en')}</p>`);P.help=(P.help||0)+2;if(S().tutorOn)say('مثال: '+st.example)}return}
  if(x==='swap'){const c=st.visual.cups,tot=c.cups*c.each,sp=Math.floor(tot/10),r=tot%10;document.getElementById('cups').innerHTML=`<div class="cup" style="width:auto;min-width:150px">${'<i class="spoon"></i>'.repeat(sp)}${'<i class="pasta"></i>'.repeat(r)}</div>`;t.disabled=true;return}
  if(x==='share'){const c=st.visual.share;document.getElementById('pile').innerHTML=Array.from({length:c.cups},()=>`<div class="cup">${'<i class="spoon"></i>'.repeat(Math.floor(c.spoons/c.cups))}${'<i class="pasta"></i>'.repeat(Math.floor(c.beads/c.cups))}</div>`).join('');t.disabled=true;return}
  if(x==='rsend'){reflectSend();return}
  if(t.dataset.o!==undefined){document.querySelectorAll('[data-o]').forEach(b=>b.classList.remove('sel','bad'));t.classList.add('sel');S2.sel=+t.dataset.o;return}
  if(t.dataset.q!==undefined){if(t.classList.contains('used'))return;t.classList.add('used');S2.seq.push(+t.dataset.q);drawSlots();if(S2.seq.length===P.order.length)check();return}
  if(x==='undo'){const k=S2.seq.pop();if(k!==undefined)document.querySelector(`[data-q="${k}"]`).classList.remove('used');drawSlots();return}
  if(t.dataset.m!==undefined){const k=+t.dataset.m;S2.set.has(k)?S2.set.delete(k):S2.set.add(k);t.classList.toggle('sel');return}
  if(t.dataset.h!==undefined){const n=+t.dataset.h;S2.set.has(n)?S2.set.delete(n):S2.set.add(n);t.classList.toggle('on');return}
  if(t.dataset.g!==undefined){const z=+t.dataset.g,n=st.n;let h='';for(let k=0;k<Math.floor(n/z);k++)h+=`<span class="grp">${'<i class="bean"></i>'.repeat(z)}</span>`;if(n%z)h+=`<span class="grp left">${'<i class="bean"></i>'.repeat(n%z)}</span>`;document.getElementById('beans').innerHTML=h;document.querySelectorAll('.gc').forEach(g=>g.classList.toggle('cur',g.dataset.gc==z));return}
  if(t.dataset.mk!==undefined){const z=t.dataset.mk;S2.marks[z]=t.dataset.v==='1';document.querySelectorAll(`[data-mk="${z}"]`).forEach(b=>b.classList.toggle('sel',b===t));return}
  if(t.dataset.c!==undefined)return memFlip(t);
  if(t.dataset.pic!==undefined){document.querySelectorAll('[data-pic]').forEach(b=>b.classList.remove('sel'));if(t.classList.contains('ok'))return;t.classList.add('sel');S2.cur=t.dataset.pic;return}
  if(t.dataset.wd!==undefined)return pwPick(t);
  if(t.dataset.room!==undefined)return openRoom(+t.dataset.room);
  if(t.dataset.ro!==undefined)return roomAnswer(t);
});
app.addEventListener('submit',e=>{
  if(!P)return;e.preventDefault();
  if(e.target.id==='askf'){const v=e.target.q.value.trim();e.target.q.value='';if(v)askTutor(v)}
});
app.addEventListener('keydown',e=>{if(P&&e.key==='Enter'&&e.target.classList&&e.target.classList.contains('in')){e.preventDefault();const nx=[...document.querySelectorAll('#area .in')].find(i=>i!==e.target&&!i.value.trim());if(nx)nx.focus();else check()}});
function drawSlots(){const s=document.getElementById('slots');s.innerHTML=P.st.seq.length?P.st.seq.map(k=>`<span class="op${P.a.lang==='en'?' en':''}">${fmt(P.order[k],P.a.lang==='en')}</span>`).join(''):'<span class="min">اضغطي البطاقات بالترتيب</span>'}

function evaluate(st){
  const S2=P.st,k=st.kind;
  if(k==='fields'){let ok=true;
    if(st.visual&&st.visual.grid){const n=document.querySelectorAll('#grid .on').length;if(n!==st.visual.grid){ok=false;document.getElementById('gcount').textContent='لوّنتِ '+arD(n)+' مربع، والمطلوب '+arD(st.visual.grid)}}
    st.fields.forEach((f,i)=>{const ins=[...document.querySelectorAll(`[data-f="${i}"]`)];let good;
      if(f.frac){const g=p=>{const el=ins.find(x=>x.dataset.p===p);return el?norm(el.value):''};good=Number(g('w')||0)===f.frac[0]&&Number(g('n'))===f.frac[1]&&Number(g('d'))===f.frac[2]&&g('n')!==''}
      else good=same(ins[0].value,f.a);
      ins.forEach(el=>{el.classList.toggle('ok',good);el.classList.toggle('bad',!good&&el.value!=='')});if(!good)ok=false});
    return ok}
  if(k==='choice')return S2.sel===st.correct;
  if(k==='order')return S2.seq.map(i=>P.order[i]).join('|')===st.correct.join('|');
  if(k==='pick'){const sel=[...S2.set].map(i=>P.order[i]).sort().join('|');return sel===[...st.correct].sort().join('|')}
  if(k==='hops'){const want=[];for(let n=st.step;n<=st.max;n+=st.step)want.push(n);return [...S2.set].sort((a,b)=>a-b).join(',')===want.join(',')}
  if(k==='groups')return st.sizes.every(z=>S2.marks[z]===(st.n%z===0));
  return true;
}
function equivUnsimplified(st){
  if(st.visual&&st.visual.grid&&document.querySelectorAll('#grid .on').length!==st.visual.grid)return false;
  let any=false;const ok=st.fields.every((f,i)=>{const ins=[...document.querySelectorAll(`[data-f="${i}"]`)];if(!f.frac)return same(ins[0].value,f.a);
    const g=p=>{const el=ins.find(x=>x.dataset.p===p);return el?Number(norm(el.value)||0):0};const w=g('w'),n=g('n'),d=g('d');if(!d)return false;
    const want=(f.frac[0]*f.frac[2]+f.frac[1])/f.frac[2],got=w+n/d;if(Math.abs(want-got)<1e-9&&!(w===f.frac[0]&&n===f.frac[1]&&d===f.frac[2])){any=true;return true}return w===f.frac[0]&&n===f.frac[1]&&d===f.frac[2]});
  return ok&&any}
function lastAnswer(st){const k=st.kind,S2=P.st;
  if(k==='fields')return [...document.querySelectorAll('[data-f]')].map(e=>e.value).join(' | ')+(st.visual&&st.visual.grid?' (لوّنت '+document.querySelectorAll('#grid .on').length+')':'');
  if(k==='choice')return S2.sel!==null?plain(st.options[S2.sel]):'';if(k==='order')return S2.seq.map(i=>P.order[i]).join(' ، ');if(k==='pick')return [...S2.set].map(i=>P.order[i]).join(' ، ');
  if(k==='hops')return [...S2.set].sort((a,b)=>a-b).join(' ، ');if(k==='groups')return Object.entries(S2.marks).map(([z,v])=>z+(v?'✓':'✗')).join(' ');return ''}
function answered(st){const k=st.kind,S2=P.st;if(k==='choice')return S2.sel!==null;if(k==='order')return S2.seq.length>0;if(k==='groups')return Object.keys(S2.marks).length===st.sizes.length;if(k==='hops'||k==='pick')return S2.set.size>0;if(k==='fields')return [...document.querySelectorAll('[data-f]')].some(e=>e.value.trim())||(st.visual&&st.visual.grid);return true}
const LAST={};
function fresh(key,arr){const l=LAST[key]||[];const c=arr.filter(x=>!l.includes(x));const v=pick(c.length?c:arr);LAST[key]=[v,...l].slice(0,Math.min(4,arr.length-1));return v}
const MAMA_WELCOME=['أهلًا ماما! عشر دقائق لكِ اليوم، يلّا نبدأ.','يا هلا ماما! خطوة صغيرة كل يوم تصنع فرقًا كبيرًا.','مرحبًا ماما! خذي وقتكِ، أنا معكِ.','هلا ماما! اليوم نتعلم كلمات تفيدكِ في يومكِ.'];
const MAMA_BACK=['أهلًا من جديد ماما! نكمل من حيث وقفتِ.','رجعتِ ماما! ممتاز، نكمل.','هلا ماما! مكانكِ محفوظ، نكمل.'];
const WELCOME=['أهلًا يا وضحى! جاهزة نكتشف شيئًا جديدًا؟','يا هلا! اليوم عندنا تحدٍّ لطيف، خذي وقتكِ.','مرحبًا وضحى! أنا معكِ خطوة بخطوة.','هلا وضحى! خلّينا نبدأ بهدوء ونستمتع.','أهلًا! أحب أشتغل معكِ، يلّا نبدأ.','يا هلا بكِ! أي شيء يصعب عليكِ، أنا هنا.'];
const BACK=['أهلًا من جديد! نكمل من حيث وقفتِ.','رجعتِ! ممتاز، نكمل الطريق.','هلا مرة ثانية! وقفنا عند هذا السؤال.','يا هلا! مكانكِ محفوظ، نكمل.'];
const TRY=['ليس بعد، جرّبي مرة ثانية.','قريبة! فكّري فيها من جديد.','خذي نفسًا وجرّبي مرة ثانية.','ما زال عندكِ فرصة، جرّبي.','راجعي خطوتكِ الأخيرة وجرّبي.','الغلط جزء من التعلم، جرّبي مرة ثانية.','فكرة جيدة، بس نحتاج نعدّل شيئًا صغيرًا.','لا بأس، جرّبي بطريقة ثانية.'];
const PRAISE1=['أحسنتِ! قرأتِ السؤال بتركيز ووصلتِ.','صح! عجبني إنكِ ما استعجلتِ.','ممتاز، خطواتكِ مرتبة.','رائع! هذا تفكير منظم.','رتّبتِ خطواتكِ قبل ما تكتبي، ممتاز.','برافو، شغلكِ مرتب وواضح.','صح تمامًا! كمّلي بنفس الهدوء.','أعجبتني طريقتكِ في التفكير.','تمام! ركزتِ وجبتيها.','ما شاء الله، جواب دقيق.','صح! قرأتِ المطلوب بدقة.','جميل! خطوة ثانية ناجحة.','أحسنتِ، هذا بالضبط.','رائع! تقدّمكِ واضح.'];
const PRAISE2=['رائع! جرّبتِ مرة ثانية ووصلتِ، وهذا هو التعلم.','أحسنتِ! راجعتِ جوابكِ وصحّحتِ بنفسكِ.','ممتاز! ما استسلمتِ، وهذا اللي يفرق.','صبركِ وصّلكِ للجواب، أحسنتِ.','شفتي؟ المحاولة الثانية جابتها!','عجبني إنكِ ما وقفتِ عند الغلط.','أحسنتِ! تعلّمتِ من المحاولة الأولى.','هذا هو الإصرار، برافو.'];
function check(){
  const st=P.a.steps[P.i],fb=document.getElementById('fb'),exam=inExam();
  if(!answered(st)){fb.className='fb bad';fb.textContent='جاوبي أولًا 🙂';return}
  P.touched=true;clearTimeout(window._idleT);
  const ok=evaluate(st);
  if(exam){P.rec.exam[st.id]=ok;P.rec.ans={...(P.rec.ans||{}),[st.id]:lastAnswer(st)};advance();return}
  if(ok){
    if(!P.wrong)P.rec.first[st.id]=true;
    if(P.a.warm&&!P.wrong&&!P.help)fixStep(st.src);
    const m=P.wrong?fresh('p2',PRAISE2):fresh('p1',PRAISE1);fb.className='fb ok';if(P.wrong||P.help)cheer(false);else sfx('ok');fb.textContent='✓ '+m;
    document.querySelectorAll('[data-o]').forEach(b=>{if(+b.dataset.o===st.correct)b.classList.add('ok')});
    document.getElementById('go').innerHTML='<button class="btn ok" data-x="next">التالي ←</button>';
    if(S().tutorOn){if(S().voiceMode==='rec'&&playRec(P.wrong?'praise2':'praise')){const b=document.getElementById('bub');if(b)b.textContent=m}else tsay(m)}
    save();return}
  if(st.kind==='fields'&&equivUnsimplified(st)){fb.className='fb bad';fb.textContent='القيمة صحيحة! هل تقدرين تبسّطينها أكثر؟';const b0=document.getElementById('bub');if(S().tutorOn&&b0){b0.textContent=fb.textContent;say(fb.textContent)}return}
  P.wrong++;P.rec.wrong[st.id]=(P.rec.wrong[st.id]||0)+1;
  document.querySelectorAll('[data-o].sel').forEach(b=>b.classList.add('bad'));
  P.rec.ans={...(P.rec.ans||{}),[st.id]:lastAnswer(st)};
  const hs=(st.hints||[]).filter(Boolean);let msg;
  if(P.wrong<=hs.length&&hs[P.wrong-1])msg='قربتِ! تلميح: '+hs[P.wrong-1];
  else if(st.example&&P.wrong===hs.length+1)msg=st.example+'\nجرّبي الآن سؤالكِ بنفس الطريقة.';
  else msg='ولا يهمكِ، هذا سؤال يحتاج تمرين. نقدر نتخطاه الآن ونرجع له مع بابا.';
  oops();const recd=S().voiceMode==='rec'&&S().tutorOn&&playRec('try');fb.className='fb bad';fb.textContent=S().tutorOn?fresh('try',TRY):msg.replace(/[{}]/g,'');
  if((P.wrong>hs.length+(st.example?1:0)||!st.example&&P.wrong>hs.length)&&!document.querySelector('[data-x=skip]'))document.getElementById('go').insertAdjacentHTML('beforeend','<button class="btn ghost" data-x="skip">تخطّي الآن</button>');
  const bb=document.getElementById('bub');if(S().tutorOn&&bb){bb.innerHTML=fmt(msg,P.a.lang==='en');bb.dataset.raw=msg;if(!recd)say(msg)}
  if(st.kind==='order'){const tk=ptok();setTimeout(()=>{if(ptok()!==tk||!document.getElementById('slots'))return;P.st.seq=[];document.querySelectorAll('[data-q]').forEach(b=>b.classList.remove('used'));drawSlots()},900)}
  save();
}
function advance(){
  hush();const a=P.a;P.i++;
  if(P.i>=a.steps.length){finish();return}
  const st=a.steps[P.i],k=exStart(a);
  if(k>=0&&P.i===a.steps.findIndex(s=>s.kind==='reflect')&&Object.keys(P.rec.exam).length){save();examReport();return}
  if(isRoundAt(a,P.i)){P.breakAsked=true;save();roundCard();return}
  if(!P.breakAsked&&!inExamAt(P.i)&&Date.now()-P.sess>10*60000){P.breakAsked=true;save();breakCard();return}
  save();drawPlayer();window.scrollTo(0,0);
}
function breakCard(){
  document.querySelector('.stage').innerHTML=`<div class="done-card"><div class="big">☕</div><h2>اشتغلتِ عشر دقائق بتركيز!</h2><p>تبين استراحة قصيرة؟ نحفظ مكانكِ ونكمل بعدين.</p><div class="go" style="justify-content:center"><button class="btn" data-x="exit">استراحة</button><button class="btn ghost" data-x="cont">نكمل</button></div></div>`;
  document.querySelector('[data-x=cont]').onclick=()=>drawPlayer();
  if(S().tutorOn&&document.getElementById('bub'))tsay('اشتغلتِ عشر دقائق بتركيز! تبين استراحة قصيرة؟');
}
function examReport(){
  const a=P.a,ex=a.steps.slice(exStart(a)).filter(s=>s.kind!=='reflect'),n=ex.filter(s=>P.rec.exam[s.id]).length;
  document.querySelector('.stage').innerHTML=`<div class="done-card"><div class="big">${arD(n)} / ${arD(ex.length)}</div><h2>انتهت البروفة!</h2><p>تعالي نشوف كل سؤال:</p></div>
   <table class="sk">${ex.map((s,i)=>`<tr><td>${P.rec.exam[s.id]?'✓':'✗'}</td><td>${fmt(s.prompt)}</td><td class="min">${P.rec.exam[s.id]?'':fmt(s.why||'')}</td></tr>`).join('')}</table>
   <div class="go" style="justify-content:center;margin-top:18px"><button class="btn ok" id="toRefl">التالي ←</button></div>`;
  document.getElementById('toRefl').onclick=()=>{drawPlayer();window.scrollTo(0,0)};
  if(S().tutorOn&&document.getElementById('bub'))tsay(n===ex.length?'ما شاء الله! كل الإجابات صحيحة. واضح إنكِ راجعتِ بتركيز.':`حصلتِ ${n} من ${ex.length}. الأخطاء مكتوب جنبها السبب. اقرئيها بهدوء، وبابا يشوفها معكِ.`);
}
async function reflectSend(){if(P.st.sending)return;P.st.sending=true;thinking=true;const st0=P.st;try{await reflectSend0()}finally{st0.sending=false;thinking=false;micPill();setTimeout(resumeMic,800)}}
async function reflectSend0(){
  const st=P.a.steps[P.i],ta=document.getElementById('rin');if(!ta)return;const v=ta.value.trim();if(!v)return;delete ta.dataset.typed;P.touched=true;
  const q=st.questions[P.st.ri];P.rec.reflect=[...P.rec.reflect.filter(r=>r.q!==q),{q:plain(q),a:v}];save();ta.value='';
  const last=P.st.ri>=st.questions.length-1;
  if(S().tutorOn&&sample){
    const b=document.getElementById('bub');if(!b)return;b.textContent='…';const tok=ptok();
    try{const t=await brain([{role:'user',content:rulesFor(P.a)+`\n\nالطالبة تجيب على سؤال مراجعة بلا كتاب: "${plain(q)}". الجواب النموذجي (للمعلمة فقط): "${plain(st.key[P.st.ri]||'')}". جوابها: «${v.replace(/[«»"]/g,"")}». رُدّي بجملتين: امدحي شيئًا محددًا في جوابها، وإن كان ناقصًا أو خطأ صحّحيه بلطف بمثال بسيط. لا تسألي سؤالًا جديدًا.`}],x=>{if(ptok()===tok)b.textContent=x});if(ptok()!==tok)return;b.textContent=t;await say(t)}catch(e){b.textContent='شكرًا! جواب جميل.'}
  }
  if(last){document.getElementById('go').innerHTML='<button class="btn ok" data-x="next">أنهيتُ ✓</button>';document.querySelector('.area').innerHTML='<p class="hint">أحسنتِ! أجبتِ عن كل الأسئلة.</p>';return}
  P.st.ri++;document.getElementById('rq').innerHTML=fmt(st.questions[P.st.ri],P.a.lang==='en');
  if(!sample||!S().tutorOn){const b=document.getElementById('bub');if(b){b.textContent=plain(st.questions[P.st.ri]);say(st.questions[P.st.ri])}}
  else{const b=document.getElementById('bub');if(b)b.textContent=plain(st.questions[P.st.ri]);say(st.questions[P.st.ri])}
}
function memFlip(t){
  const S2=P.st,i=+t.dataset.c,c=P.cards[i];if(S2.got.includes(i)||S2.open.includes(i)||S2.open.length>=2)return;
  t.classList.add('open');t.innerHTML=fmt(c.t);S2.open.push(i);
  if(S2.open.length===2){P.moves++;const[a,b]=S2.open;const el=document.getElementById('moves');
    if(P.cards[a].p===P.cards[b].p){S2.got.push(a,b);S2.open=[];[a,b].forEach(k=>document.querySelector(`[data-c="${k}"]`).classList.add('got'));
      if(S2.got.length===P.cards.length){el.textContent='أنهيتِ في '+arD(P.moves)+' محاولة!';const b0=document.getElementById('bub');if(S().tutorOn&&b0){b0.textContent='أحسنتِ! طابقتِ كل الأزواج. قولي لي: كيف عرفتِ أن البطاقتين متساويتان؟';say(b0.textContent)}done(true)}else el.textContent='زوج صحيح! 🎉'}
    else setTimeout(()=>{[a,b].forEach(k=>{const e=document.querySelector(`[data-c="${k}"]`);e.classList.remove('open');e.textContent='?'});S2.open=[]},1300)}
}
function pwPick(t){
  const S2=P.st,st=P.a.steps[P.i];if(!S2.cur||t.classList.contains('ok'))return;
  const ok=st.pairs.some(p=>p[0]===S2.cur&&p[1]===t.dataset.wd);
  say(t.dataset.wd,true,true);
  if(ok){t.classList.add('ok');document.querySelector(`[data-pic="${CSS.escape(S2.cur)}"]`).classList.replace('sel','ok');S2.cur=null;S2.got.push(1);if(S2.got.length===st.pairs.length)done(!P.wrong)}
  else{P.wrong++;t.classList.add('bad');setTimeout(()=>t.classList.remove('bad'),700)}
}
function openRoom(i){
  const st=P.a.steps[P.i],r=st.rooms[i],S2=P.st;if(S2.rooms[i])return;S2.cur=i;
  document.getElementById('roomq').innerHTML=`<div class="panel"><h3>${esc(r.room)}</h3><p class="q" style="font-size:22px">${fmt(r.q)}</p><div class="opts">${r.options.map(([l,o])=>`<button class="op" data-ro="${esc(l)}">${fmt(o)}</button>`).join('')}</div><div class="fb" id="rfb"></div></div>`;
  if(S().tutorOn)tsay('',{prompt:r.q});
}
function roomAnswer(t){
  const st=P.a.steps[P.i],S2=P.st,i=S2.cur,r=st.rooms[i];
  if(t.dataset.ro===r.correct){S2.rooms[i]=true;const pos=[...st.word].indexOf(r.correct);
    document.querySelector(`[data-wl="${pos}"]`).textContent=r.correct;const rm=document.querySelector(`[data-room="${i}"]`);rm.classList.add('got');rm.querySelector('.lt').textContent=r.correct;
    document.getElementById('roomq').innerHTML='';if(!S2.letters[i])P.rec.first[st.id+'-'+i]=true;
    if(Object.keys(S2.rooms).length===st.rooms.length){if(S().tutorOn)tsay('الكلمة السرية: '+st.word+'! وهذه رسالتي لكِ.');done(true)}else if(S().tutorOn)tsay(fresh('p1',PRAISE1)+' ابحثي في غرفة ثانية.')}
  else{S2.letters[i]=true;t.classList.add('bad');document.getElementById('rfb').innerHTML=`<span class="fb bad">${fmt('تلميح: '+r.hint)}</span>`;if(S().tutorOn)say('تلميح: '+r.hint)}
}
function done(first){P.touched=true;clearTimeout(window._idleT);cheer(false);if(first){P.rec.first[P.a.steps[P.i].id]=true;if(P.a.warm&&!P.help)fixStep(P.a.steps[P.i].src)}document.getElementById('go').innerHTML='<button class="btn ok" data-x="next">التالي ←</button>';save()}
function save(){
  const a=P.a;if(a.warm){P.rec.i=P.i;return}if(P.replay&&!P.touched)return;P.rec.i=P.i;P.rec.updated=today();P.rec.secs=(P.rec.secs||0)+Math.round((Date.now()-P.t0)/1000);P.t0=Date.now();
  results[a.id]={...P.rec};put('results/'+a.id,results[a.id]);
}
function skillReport(a){
  const rec=R(a.id),rows=Object.entries(a.skills||{}).map(([k,name])=>{
    const ss=a.steps.filter(s=>s.skill===k);
    let okN=ss.filter(s=>a.exam&&rec.exam&&s.id in rec.exam?rec.exam[s.id]:(rec.first||{})[s.id]).length,n=ss.length;
    a.steps.filter(s=>s.kind==='hunt').forEach(h=>h.rooms.forEach((r,i)=>{if(r.skill===k){n++;if((rec.first||{})[h.id+'-'+i])okN++}}));
    return {k,name,ok:n?okN/n:0,n}}).filter(r=>r.n);
  return rows;
}
function finish(){
  const a=P.a;
  if(a.gen){genFinish(a);return}
  if(a.warm){const ok=a.steps.filter(s=>P.rec.first[s.id]).length;WARM=null;const nx=nextAct();
    document.querySelector('.stage').innerHTML=`<div class="done-card"><div class="owl">${OWL}</div><h2>أنهيتِ الإحماء!</h2><p>${ok?'صحّحتِ '+arD(ok)+' من '+arD(a.steps.length)+' من أول محاولة. هذي أسئلة كانت صعبة قبل، وشوفي الحين!':'جرّبتِ الأسئلة الصعبة من جديد، وهذا بحد ذاته تعلّم. نرجع لها مرة ثانية.'}</p></div>
     <div class="go" style="justify-content:center;margin-top:18px"><a class="btn" href="#">رجوع</a>${nx?`<a class="btn ghost" href="#a-${esc(nx.id)}">نشاط اليوم</a>`:''}</div>`;
    const g=document.getElementById('go');if(g)g.innerHTML='';cheer(true);
    if(S().tutorOn)tsay(ok?'أحسنتِ! أسئلة كانت صعبة قبل، والحين حليتيها. هذا هو التعلم.':'جرّبتِ من جديد بدون ما تستسلمي. نرجع لها مرة ثانية.');return}P.rec.done=true;P.rec.finished=today();P.i=a.steps.length-1;save();
  const rows=skillReport(a),good=rows.filter(r=>r.ok>=0.75).map(r=>r.name),weak=rows.filter(r=>r.ok<0.75).map(r=>r.name);
  add('logs',{subject:a.subject,date:today(),text:`أنهت «${a.title}». أتقنت: ${good.join('، ')||'—'}. تحتاج تعزيزًا: ${weak.join('، ')||'لا شيء'}.`});
  const nx=a.id==='mama-level'?act(mamaPlan()):actsOf(a.subject).find(x=>x.id!==a.id&&!R(x.id).done);
  put('subj/'+a.subject,{...(subj[a.subject]||{}),stopped:`أنهت «${a.title}» (${today()}).`,next:nx?`نشاط «${nx.title}».`:'ننتظر صفحات جديدة من بابا.',watch:weak.join('، ')});
  document.querySelector('.stage').innerHTML=`<div class="done-card"><div class="owl">${OWL}</div><h2>أنهيتِ «${esc(a.title)}»!</h2><p>هذه النجوم لكل مهارة تدرّبتِ عليها:</p></div>
   <table class="sk">${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.ok>=0.75?'⭐⭐⭐':r.ok>=0.5?'⭐⭐':'⭐'}</td><td class="min">${r.ok>=0.75?'متقنة':'نتدرّب عليها مرة ثانية'}</td></tr>`).join('')}</table>
   <div class="go" style="justify-content:center;margin-top:18px"><a class="btn" href="#${esc(a.who||a.subject)}">${a.who?'رجوع':'رجوع للمادة'}</a>${nx?`<a class="btn ghost" href="#a-${esc(nx.id)}">${a.id==='mama-level'?'ابدئي من هنا: '+esc(nx.title):'النشاط التالي'}</a>`:''}</div>`;
  const g=document.getElementById('go');if(g)g.innerHTML='';cheer(true);setTimeout(()=>{if(S().voiceMode==='rec')playRec('finish')},50);
  if(S().tutorOn)tsay(`أنهيتِ النشاط كله! ${good.length?'أتقنتِ '+good.join(' و')+'. ':''}${weak.length?'ونتدرب أكثر على '+weak.join(' و')+'. ':''}فخورة بتعبكِ اليوم.`);
}

/* ===== free questions to the tutor ===== */
async function askTutor(text,fromMic,nudge){
  if(!P)return;const b=document.getElementById('bub');if(!b)return;const st=P.a.steps[P.i];
  if(!sample){ // no Claude on this device (e.g. a shared viewer): a scripted teacher in the recorded human voice
    const hs=(st.hints||[]).filter(Boolean),k=P.st.hintAsk||0;let m;
    if(/مثال|وريني|ما فهمت|مافهمت|الحل|حل/.test(text)&&st.example&&k>=Math.min(1,hs.length))m='مثال: '+st.example;
    else if(k<hs.length)m='خلينا نفكر مع بعض: '+hs[k];
    else if(st.example)m='مثال: '+st.example;
    else m='اقرئي السؤال مرة ثانية بهدوء، وجرّبي.';
    P.st.hintAsk=k+1;P.help=(P.help||0)+1;b.innerHTML=fmt(m,P.a.lang==='en');b.dataset.raw=m;say(m);return}
  if(/(^|\s)(حل|الحل|حلها|حليها|حلّيها)(\s|$)|ما فهمت|مافهمت|ما عرفت|ماعرفت|صعب|تعبت|ما أعرف/.test(text)){P.frus=(P.frus||0)+1}
  if(!nudge)P.help=(P.help||0)+1;
  const tot=P.wrong+P.help-1+(P.frus||0);
  const lvl=/(حل المسألة|(^|\s)الحل(\s|$)|حلّيها|حليها)/.test(text)&&tot>=1||tot>=4?'REVEAL':tot>=2?'SHOW':'HINT';
  if((P.frus||0)>=3&&!P.offeredBreak){P.offeredBreak=true}
  hush();const tok=ptok();const before=b.innerHTML;P.chat.push({role:'user',content:text});b.textContent='…';thinking=true;micPill();
  let msgs;try{
  const extra=P.wrong&&P.rec.ans&&P.rec.ans[st.id]?`\nآخر جواب خاطئ لها: ${P.rec.ans[st.id]}. ابدئي بما هو صحيح في تفكيرها.`:'';
  let screen='';try{const la=lastAnswer(st);screen=la?`\nعلى الشاشة الآن كتبت/اختارت: ${la}`:'\nلم تكتب أو تختر شيئًا بعد في هذا السؤال.'}catch(e){}
  const hs=document.querySelectorAll('#hints .hint').length;if(hs)screen+=`\nفتحت ${hs} من التلميحات المكتوبة على الشاشة.`;
  const room=st.kind==='hunt'&&P.st.cur!==null&&st.rooms[P.st.cur]?`\nهي الآن في غرفة ${st.rooms[P.st.cur].room}: ${plain(st.rooms[P.st.cur].q)}`:'';
  msgs=[{role:'user',content:rulesFor(P.a)+stepContext(P.a,st,extra+room+screen+`\nالمستوى المطلوب الآن: ${lvl}.`+(P.offeredBreak&&P.frus===3?'\nهي متضايقة: بعد الشرح اقترحي عليها استراحة قصيرة بلطف.':''))},{role:'assistant',content:'حاضر.'},...P.chat.slice(-8)];
  }catch(e){dlog('tutor ctx err');thinking=false;b.innerHTML=before;micPill();resumeMic&&setTimeout(resumeMic,700);return}
  const sp=speakStream();
  try{const t=await brain(msgs,x=>{if(ptok()!==tok)return;if(/^\s*\[/.test(x))return;const b1=document.getElementById('bub');if(b1)b1.textContent=x;sp.feed(x)});
    if(ptok()!==tok){sp.cancel();return}
    const b2=document.getElementById('bub');
    if(/^\s*\[?\s*تجاهل/.test(t)){dlog('ignored side talk');sp.cancel();P.chat.pop();P.help=Math.max(0,P.help-1);if(b2)b2.innerHTML=before;return}
    if(b2)b2.textContent=t;P.chat.push({role:'assistant',content:t});
    P.rec.chat=[...(P.rec.chat||[]),...(nudge?[]:[{r:'u',t:text}]),{r:'t',t}].slice(-60);if(!nudge)P.touched=true;save();sp.end(t)}
  catch(e){dlog('ask '+(e&&e.code));sp.cancel();if(ptok()!==tok)return;P.chat.pop();const b2=document.getElementById('bub');if(b2)b2.textContent=e&&e.code==='rate_limited'?'المعلّمة تحتاج دقيقة، جرّبي بعد قليل.':'ما وصلني سؤالكِ، جرّبي مرة ثانية.'}
  finally{thinking=false;micPill();setTimeout(resumeMic,800)}
}
// Conversation: after the first touch the mic opens by itself. She just talks; after a short pause her words go to the
// teacher. The mic closes while the teacher thinks and speaks (so it never hears the teacher), then reopens by itself.
let micOn=false,micText='',conv=false,silT=0,quietUntil=0,userStopped=false,acted=false;
let thinking=false,starting=false,selfStop=false,closing=false,needTap=false,sess='',restarts=[];
const isKid=()=>typeof kidRoute==='function'&&kidRoute(location.hash.slice(1));
const wantMic=()=>dict&&S().micOn&&S().tutorOn&&!userStopped&&!isKid()&&location.hash!=='#parent'&&location.hash!=='#diag'&&location.hash!=='#photo';
const typedIn=i=>i&&i.dataset.typed&&i.value.trim();
document.addEventListener('input',e=>{const t=e.target;if(e.isTrusted&&t.matches&&t.matches('#askf input,#rin')){if(t.value.trim())t.dataset.typed='1';else delete t.dataset.typed}},true);
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,e=>{acted=true;if(e.target.closest&&e.target.closest('#micpill'))return;if(ev==='keydown'&&e.target.matches&&e.target.matches('input,textarea,select'))return;if(wantMic()&&!micOn&&!conv&&!starting&&!speaking&&!thinking)convStart(true)},true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(resumeMic,400)});
function micPill(){let p=document.getElementById('micpill');if(!dict||!S().micOn||!S().tutorOn||isKid()||location.hash==='#photo'){if(p)p.remove();return}
  if(!p){p=document.createElement('button');p.id='micpill';p.type='button';document.body.appendChild(p);
    p.onclick=()=>{if(speaking){hush();return}if(micOn||conv||starting){userStopped=true;conv=false;selfStop=true;dict.stop().catch(()=>{})}else{userStopped=false;convStart()}micPill()}}
  p.className=micOn?'on':speaking?'talk':thinking?'think':'';
  p.textContent=speaking?'🔊 المعلّمة تتكلم… (اضغطي لإسكاتها)':thinking?'💭 المعلّمة تفكّر…':micOn?'🎙 أسمعكِ، تكلّمي… (اضغطي للإيقاف)':userStopped?'⏸ الاستماع متوقف، اضغطي للتشغيل':starting?'🎙 لحظة…':'🎙 المسي الشاشة لأسمعكِ'}
function micToggle(btn){
  if(!dict)return;if(micOn){userStopped=true;conv=false;selfStop=true;dict.stop().catch(()=>{});micPill();return}
  userStopped=false;convStart();
}
function convStart(auto){
  if(!dict||starting||micOn)return false;if(!auto)hush();micText='';sess='';conv=true;starting=true;closing=false;micPill();
  dict.start().then(()=>{dlog('mic start ok')},e=>{const c=e&&e.code;dlog('mic start fail '+c);conv=false;micOn=false;starting=false;if(c==='not_granted')userStopped=true;else needTap=true;convUI();const b=document.getElementById('bub');if(b&&c==='not_granted')b.textContent='الميكروفون مقفل. تقدرين تكتبين سؤالكِ تحت.'});
  return true;
}
function resumeMic(){
  if(!wantMic()||micOn||starting||speaking||thinking||document.hidden)return;
  const now=Date.now();restarts=restarts.filter(t=>now-t<60000);if(restarts.length>=15&&!dict.local){dlog('mic restart limit');needTap=true;micPill();return}
  restarts.push(now);convStart(true);
}
function convUI(){
  micPill();document.querySelectorAll('[data-x=mic]').forEach(b=>{b.classList.toggle('on',micOn);b.textContent=micOn?'🎙 أسمعكِ…':'🎤 اضغطي وتكلّمي'});
  const lv=document.getElementById('live');if(lv)lv.hidden=!micOn;
}
// short spoken commands are done at once, without asking the teacher
function voiceCmd(v){
  if(!P||v.split(/\s+/).length>4)return false;const q=x=>document.querySelector('[data-x='+x+']');
  const x=v.replace(/[.!?؟،]/g,'').trim();
  if(/^(التالي|اللي بعده|الي بعده|بعده|كملي|كمّلي|نكمل|يلا نكمل|next)$/.test(x)&&q('next')){q('next').click();return true}
  if(/^(تحققي|تحقق|شيكي|خلصت|خلّصت|صححي|صحّحي)$/.test(x)&&q('check')){q('check').click();return true}
  if(/^(تلميح|لمحي لي|عطيني تلميح|أعطيني تلميح|ابي تلميح|أبغى تلميح)$/.test(x)&&q('hint')){q('hint').click();return true}
  if(/^(مثال|وريني مثال|عطيني مثال|أعطيني مثال)$/.test(x)&&q('ex')){q('ex').click();return true}
  if(/^(أعيدي|اعيدي|عيدي|كرري|كرّري|مرة ثانية)$/.test(x)&&q('again')){q('again').click();return true}
  return false;
}
async function endTurn(){
  clearTimeout(silT);if(closing)return;if(!micText.trim())return;
  closing=true;const off=micOff();if(off)await off;   // waits for her last words
  closing=false;convSend();
}
function convSend(){
  clearTimeout(silT);const v=micText.trim();micText='';sess='';
  const i=document.querySelector('#askf input');if(i&&!typedIn(i))i.value='';
  const later=()=>setTimeout(resumeMic,700);
  if(typeof K!=='undefined'&&K&&K.listen){kidHear(v);return}
  if(v.length<2){later();return}
  dlog('heard: '+v.length+' chars');
  const r=document.getElementById('rin');if(r){if(typedIn(r)||v.split(/\s+/).length<2){later();return}r.value=v;reflectSend();return}
  if(!P){if(location.hash==='#parent'||location.hash==='#photo'||isKid())return;if(!location.hash.slice(1)){const m=[[/وضحى/,'wadha'],[/نور[هة]/,'noura'],[/ماما|امي|أمي/,'mama'],[/الصغير|البيبي|الولد/,'baby'],[/القرآن|قرآن|السنة/,'quran'],[/موهب|مواهب|تحدي/,'talent']].find(([r])=>r.test(v));if(m)go(m[1]);later();return}const sbj=D&&D.subjects.find(x=>v.includes(x.name.replace(/^ال/,''))||v.includes(x.name));
    if(/(ابدأ|نبدأ|ابدئي|يلا|يلّا|كمل|نكمل)/.test(v)){const n=nextAct();if(n){go('a-'+n.id);later();return}}
    if(sbj){go(sbj.id)}later();return}
  if(!P.begun){P.begun=true;drawPlayer(false)}
  if(voiceCmd(v)){later();return}
  askTutor(v,true);
}
function setupDict(){
  if(!dict)return;const d0=dict;
  const hearing=()=>dict===d0&&!speaking&&!thinking&&Date.now()>quietUntil;
  dict.onPartial(({text})=>{if(!hearing())return;clearTimeout(silT);const i=document.querySelector('#askf input,#rin');if(i&&!typedIn(i))i.value=(micText+' '+text).trim();
    if(conv&&!closing&&micText)silT=setTimeout(endTurn,2500)});
  dict.onFinal(({text})=>{if(!hearing())return;let d=String(text||'');if(sess&&d.startsWith(sess)){const full=d;d=d.slice(sess.length);sess=full}else sess=d;
    micText=(micText+' '+d).replace(/\s+/g,' ').trim();const i=document.querySelector('#askf input,#rin');if(i&&!typedIn(i))i.value=micText;
    clearTimeout(silT);if(conv&&!closing)silT=setTimeout(endTurn,d0.local?250:1000)});
  dict.onState(({state,reason})=>{if(dict!==d0)return;micOn=state==='listening';dlog('mic '+state+(reason?' '+reason:''));
    if(micOn){starting=false;needTap=false;selfStop=false;sess='';if(speaking||thinking){micOff();return}}
    convUI();
    if(state==='idle'){conv=false;starting=false;const mine=selfStop;selfStop=false;
      if(mine||closing)return;
      if(reason==='viewer_stopped'){userStopped=true;micPill();return}
      if(micText.trim())convSend();else setTimeout(resumeMic,500)}});
}
/* ===== device check (no private data): what works on this device + the voice log ===== */
function diagRows(){return [['حفظ التقدّم',db||!OWN],['بيانات العائلة (حساب بابا فقط)',OWN],['عقل المعلّمة',sample],['الصوت الآلي',tts],['الجمل المسجّلة بصوت بشري',CLIPS],['الميكروفون (الكلام مع المعلّمة)',dict],['تطبيق الدفتر على اللابتوب',DESK&&DESK.childProcess],['الصوت البشري الحي',LIVE&&LIVE.ready],['السمع المحلي (بدون لمس)',LIVE&&LIVE.ear]]}
let diagT=0;
function renderDiag(){clearTimeout(diagT);
  app.innerHTML=`<section class="band"><div class="wrap"><a class="back" href="#">→ رجوع</a><h1>فحص هذا الجهاز</h1>
   <ul class="log">${diagRows().map(([n,v])=>`<li><span>${n}</span><span>${v?'✓ يعمل':'✗ غير متاح على هذا الجهاز'}</span><span></span></li>`).join('')}</ul>
   <p class="min">إذا الميكروفون غير متاح: وضحى تكتب سؤالها، والمعلّمة ترد بالصوت.</p>
   <pre dir="ltr" style="white-space:pre-wrap;font-size:12px;text-align:left">${esc((navigator.userAgent||'').slice(0,160))}\n${esc((window.__bootErrs||[]).join('\n'))}\n${esc(DLOG.slice(-40).join('\n'))}</pre></div></section>`;
  diagT=setTimeout(()=>{if(location.hash==='#diag')renderDiag()},3000)}
/* ===== parent corner ===== */
function renderParent(){
  const s=S();
  if(!parentOk){
    app.innerHTML=`<section class="band"><div class="wrap"><a class="back" href="#">→ رجوع</a><form class="pin" id="pinf"><h1>ركن بابا</h1>
     <p>${s.pin?'اكتب الرقم السري':'اختر رقمًا سريًا من ٤ أرقام لحماية هذا الركن'}</p><input type="password" inputmode="numeric" maxlength="4" name="p" autocomplete="off" required>
     <button class="btn">${s.pin?'ادخل':'احفظ وادخل'}</button><p class="min" id="pinmsg"></p></form></div></section>`;
    document.getElementById('pinf').onsubmit=e=>{e.preventDefault();const v=norm(e.target.p.value);
      if(!/^\d{4}$/.test(v)){document.getElementById('pinmsg').textContent='٤ أرقام فقط';return}
      if(!db){document.getElementById('pinmsg').textContent='لا يمكن حفظ الرقم السري في هذا العرض.';return}
      if(!s.pin){if(!window._pin1){window._pin1=v;e.target.p.value='';document.getElementById('pinmsg').textContent='اكتبه مرة ثانية للتأكيد';return}
        if(window._pin1!==v){window._pin1=null;e.target.p.value='';document.getElementById('pinmsg').textContent='الرقمان مختلفان، ابدأ من جديد';return}
        settings={...settings,pin:v};put('settings/main',settings)}else if(v!==s.pin){document.getElementById('pinmsg').textContent='الرقم غير صحيح';return}
      parentOk=true;renderParent()};
    return;
  }
  const engine=sample?'Claude (يعمل على أي جهاز)':'غير متاح في هذا العرض';
  app.innerHTML=`<section class="band"><div class="wrap"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><a class="back" href="#">→ دفتر وضحى</a><button class="btn ghost small" id="lock">🔒 اقفل الركن</button></div>
   <h1>ركن بابا</h1>
   <div class="panel"><h3>المعلّمة</h3>
    <label class="sw"><span>المعلّمة تعمل مع وضحى داخل الأنشطة</span><input type="checkbox" data-set="tutorOn"${s.tutorOn?' checked':''}></label>
    <label class="sw"><span>صوت المعلّمة</span><input type="checkbox" data-set="voiceOn"${s.voiceOn?' checked':''}></label>
    <label class="sw"><span>أصوات الاحتفال عند الإجابة</span><input type="checkbox" data-set="sfxOn"${s.sfxOn?' checked':''}></label>
    <label class="sw"><span>تقرأ كل سؤال بصوت عالٍ</span><input type="checkbox" data-set="readAloud"${s.readAloud?' checked':''}></label>
    <div class="sw" style="display:block"><b>الصوت البشري الحي (لابتوبك)</b><p class="min" id="livest">${esc(liveText())}</p>
     <div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn small" type="button" id="liveinst">ثبّت الدفتر كتطبيق</button><button class="btn small ok" type="button" id="liveon">تشغيل</button></div></div>
    <label class="sw"><span>طريقة الصوت</span><select data-set="voiceMode">${[['ai','صوت آلي يقرأ كل شيء'],['rec','صوت وضحى المسجّل + زر سماع للشرح'],['off','بدون صوت، مكتوب فقط']].map(([v,l])=>`<option value="${v}"${v===s.voiceMode?' selected':''}>${l}</option>`).join('')}</select></label>
    ${tts?`<div class="aud"><span class="min">اسمع الأصوات الآلية واختر الأنعم:</span>${[['buttery','١'],['airy','٢'],['rounded','٣'],['glassy','٤']].map(([v,l])=>`<button class="btn ghost small" data-try="${v}">▶ صوت ${l}</button>`).join('')}</div>`:''}
    ${tts?`<label class="sw"><span>نوع الصوت</span><select data-set="voice">${[['buttery','صوت ١'],['airy','صوت ٢'],['rounded','صوت ٣'],['glassy','صوت ٤']].map(([v,l])=>`<option value="${v}"${v===s.voice?' selected':''}>${l}</option>`).join('')}</select></label>
    <label class="sw"><span>سرعة الكلام</span><select data-set="rate">${[[0.8,'بطيئة'],[0.95,'عادية'],[1.1,'أسرع']].map(([v,l])=>`<option value="${v}"${+v===+s.rate?' selected':''}>${l}</option>`).join('')}</select></label>
    <div><button class="btn ghost small" id="tryv">جرّب الصوت</button></div>`:''}
    <label class="sw"><span>ميكروفون داخل الصفحة (يعمل في Chrome على اللابتوب)</span><input type="checkbox" data-set="micOn"${s.micOn?' checked':''}></label>
    <details class="diag"><summary>فحص هذا الجهاز</summary><ul class="log">${[['حفظ التقدّم',db||!OWN],['بيانات العائلة (حساب بابا فقط)',OWN],['عقل المعلّمة',sample],['الصوت الآلي',tts],['الجمل المسجّلة بصوت بشري',CLIPS],['الميكروفون (الكلام مع المعلّمة)',dict],['الصوت البشري الحي',LIVE&&LIVE.ready]].map(([n,v])=>`<li><span>${n}</span><span>${v?'✓ يعمل':'✗ غير متاح على هذا الجهاز'}</span><span></span></li>`).join('')}</ul>
     <p class="min">إذا الميكروفون غير متاح: وضحى تكتب سؤالها، والمعلّمة ترد بالصوت.</p><pre id="dlog" dir="ltr" style="white-space:pre-wrap;font-size:12px;max-height:180px;overflow:auto">${esc(DLOG.slice(-30).join('\n'))}</pre></details>
    <p class="min">عقل المعلّمة الآن: ${engine}. إذا أوقفتها، تبقى التلميحات المكتوبة متاحة بزر «تلميح».</p></div>
   <div class="panel"><h3>🎙 تسجيلات بصوت بشري</h3>
    <p class="min">المتصفح ما يسمح للصفحة تفتح الميكروفون، فالتسجيل يكون من تطبيق «المذكرات الصوتية»: سجّلوا كل عبارة لحالها، ثم شارك ← «حفظ في الملفات»، وارفعها هنا. أو أرسل لي التسجيل في المحادثة وأنا أرتّبه. كل ما زادت التسجيلات في كل نوع، تنوّعت وما تكررت. التسجيلات محفوظة في مساحة الدفتر الخاصة بحسابك فقط، وتقدر تحذف أي تسجيل.</p>
    ${REC_CATS.map(([c,name,ex])=>{const l=Object.entries(voices).filter(([k,v])=>v.cat===c);return `<details><summary>${name} (${arD(l.length)})</summary>
     <p class="min">أمثلة تقرؤها: ${ex}</p>
     <input type="text" id="vtext-${c}" placeholder="اكتب العبارة اللي بتقولها (اختياري)" maxlength="200">
     <div class="go"><label class="btn small">⬆ رفع تسجيل<input type="file" accept="audio/*,.m4a,.mp3,.wav,.webm" multiple data-recf="${c}" hidden></label></div>
     <ul class="log">${l.map(([k,v])=>`<li><span class="min">${esc(v.added||'')}</span><span><button class="btn ghost small" data-play="${esc(k)}">▶</button> ${esc(v.text||'')}</span><button class="x" data-delv="${esc(k)}">حذف</button></li>`).join('')}</ul></details>`}).join('')}
    <p class="min" id="recmsg"></p></div>
   <div class="panel"><h3>نتائج الأنشطة</h3>${ACTS.map(a=>resultHTML(a)).join('')}</div>
   <div class="panel"><h3>سجل الجلسات</h3>
    <form id="logf" style="display:grid;gap:8px"><div style="display:flex;gap:8px;flex-wrap:wrap"><select name="subject" style="width:auto">${D.subjects.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><input type="text" name="text" placeholder="ملاحظة: ماذا حدث؟" required style="flex:1;min-width:200px"></div><div><button class="btn small">أضف للسجل</button></div></form>
    <ul class="log">${Object.entries(logs).sort((x,y)=>String(y[1].date).localeCompare(String(x[1].date))).map(([k,v])=>`<li><span class="min">${esc(v.date)} · ${esc((sub(v.subject)||{}).name||'')}</span><span>${esc(v.text)}</span><button class="x" data-del="logs/${esc(k)}">حذف</button></li>`).join('')||'<li class="min">لا شيء بعد.</li>'}</ul></div>
   <div class="panel"><h3>حالة كل مادة</h3>${D.subjects.map(x=>{const v=view(x);return `<details><summary>${esc(v.name)}</summary><form class="subjf" data-s="${x.id}" style="display:grid;gap:8px">
     <label>أين وقفنا<textarea name="stopped">${esc(v.stopped)}</textarea></label><label>الخطوة التالية<textarea name="next">${esc(v.next)}</textarea></label><label>انتبه له<textarea name="watch">${esc(v.watch)}</textarea></label><div><button class="btn small">احفظ</button></div></form></details>`}).join('')}</div>
   <div class="panel"><h3>صفحات جديدة من المدرسة</h3><p class="min">صوّر صفحة الدرس وارفعها هنا، ثم قل لي في المحادثة «جهّز الصفحات الجديدة»، فأحوّلها إلى نشاط تفاعلي يظهر لوضحى.</p>
    ${assets?`<form id="upf" style="display:grid;gap:8px"><div style="display:flex;gap:8px;flex-wrap:wrap"><select name="subject" style="width:auto">${D.subjects.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><input type="text" name="title" placeholder="اسم الدرس" required style="flex:1;min-width:160px"></div><input type="file" name="f" accept="image/*,application/pdf" multiple required><div><button class="btn small">ارفع</button> <span class="min" id="upmsg"></span></div></form>`:'<p class="min">الرفع غير متاح في هذا العرض.</p>'}
    <ul class="log">${Object.entries(items).map(([k,v])=>`<li><span class="min">${esc(v.added||'')} · ${esc((sub(v.subject)||{}).name||'')}</span><span>${safeUrl(v.print)?`<a href="${esc(v.print)}" target="_blank" rel="noopener">${esc(v.title)}</a>`:esc(v.title)} ${v.status==='done'?'✓ جاهز':'· بانتظار التجهيز'}</span><button class="x" data-del="items/${esc(k)}">حذف</button></li>`).join('')}
     ${D.subjects.flatMap(x=>x.sources.map(f=>`<li><span class="min">${esc(x.name)}</span><a href="files/${esc(f.file)}" target="_blank" rel="noopener">${esc(f.title)}</a><span></span></li>`)).join('')}</ul></div>
   <p class="foot">الرقم السري يحمي الركن من الضغط بالخطأ، وليس قفلًا أمنيًا.</p>
  </div></section>`;
  bindParent();
}
function resultHTML(a){
  const r=R(a.id),rows=skillReport(a),wr=Object.entries(r.wrong||{}).filter(([,n])=>n>0);
  const st=r.done?'أنهته ✓':r.i>0?'وصلت إلى '+arD(r.i+1)+' من '+arD(a.steps.length):'لم يبدأ';
  return `<details class="res"><summary>${esc(sub(a.subject).name)}: ${esc(a.title)} · ${st}${r.secs?' · '+arD(Math.round(r.secs/60))+' دقيقة':''}</summary>
   ${rows.length&&(r.i>0||r.done)?`<table class="sk">${rows.map(x=>`<tr><td>${esc(x.name)}</td><td>${Math.round(x.ok*100)}٪ من أول محاولة</td></tr>`).join('')}</table>`:''}
   ${wr.length?`<p><b>تعثرت في:</b> ${wr.map(([id,n])=>{const s=a.steps.find(x=>x.id===id);return s?`${esc(plain(s.prompt).slice(0,60))} (${arD(n)})${r.ans&&r.ans[id]?' ← آخر جواب لها: «'+esc(r.ans[id])+'»':''}`:''}).join(' · ')}</p>`:''}
   ${(r.skipped||[]).length?`<p><b>تخطّت:</b> ${r.skipped.map(id=>{const s=a.steps.find(x=>x.id===id);return s?esc(plain(s.prompt).slice(0,60)):''}).join(' · ')}</p>`:''}
   ${(r.reflect||[]).length?`<p><b>أجوبتها بلا كتاب:</b></p><ul class="keyl">${r.reflect.map(x=>`<li>${esc(x.q)}: «${esc(x.a)}»</li>`).join('')}</ul>`:''}
   ${r.exam&&Object.keys(r.exam).length?`<p><b>البروفة:</b> ${a.steps.filter(s=>s.id in r.exam).map(s=>`${r.exam[s.id]?'✓':'✗'} ${esc(plain(s.prompt).slice(0,40))}${r.exam[s.id]?'':' (أجابت: «'+esc((r.ans||{})[s.id]||'')+'»)'}`).join(' · ')}</p>`:''}
   ${(r.chat||[]).length?`<details><summary>ما دار بينها وبين المعلّمة (${arD(r.chat.length)})</summary><ul class="keyl">${r.chat.slice(-30).map(c=>`<li><b>${c.r==='u'?'وضحى':'المعلّمة'}:</b> ${esc(c.t)}</li>`).join('')}</ul></details>`:''}
   <details><summary>الإجابات الصحيحة (لك فقط)</summary><ol class="keyl">${a.steps.map(s=>`<li>${esc(plain(s.prompt).slice(0,70))} ← ${keyOf(s,a)}</li>`).join('')}</ol></details>
   <button class="btn ghost small" data-reset="${a.id}">أعد النشاط من البداية</button></details>`;
}
function keyOf(s,a){const en=a.lang==='en';
  if(s.kind==='fields')return s.fields.map(f=>f.frac?fmt(`{${f.frac[0]?f.frac[0]+' ':''}${f.frac[1]}/${f.frac[2]}}`):fmt(f.a[0])).join('، ');
  if(s.kind==='choice'){const L={'>':'أكبر من','<':'أصغر من','=':'يساوي'};const o=s.options[s.correct];return L[o]&&s.prompt.includes('◯')?L[o]+' ('+esc(o)+')':fmt(o,en)}if(s.kind==='order')return fmt(s.correct.join(' ثم '),en);if(s.kind==='pick')return fmt(s.correct.join('، '),en);
  if(s.kind==='hops'){const w=[];for(let n=s.step;n<=s.max;n+=s.step)w.push(n);return fmt(w.join('، '))}
  if(s.kind==='groups')return fmt(s.sizes.filter(z=>s.n%z===0).join('، '));if(s.kind==='hunt')return 'الكلمة: '+esc(s.word);if(s.kind==='reflect')return (s.key||[]).map(k=>fmt(k,en)).join(' / ');return '—'}
const REC_CATS=[['welcome','ترحيب أول النشاط','«هلا وضحى، جاهزة؟ يلّا نبدأ مع بعض» · «مرحبا يا بطلة، خذي وقتك»'],['back','ترحيب عند الرجوع','«رجعتي! نكمل من وين وقفنا»'],['praise','مدح عند الجواب الصحيح','«أحسنتِ، عجبني تركيزك» · «صح! خطواتك مرتبة»'],['praise2','مدح بعد المحاولة','«شفتي؟ المحاولة الثانية جابتها» · «ما استسلمتي، برافو»'],['try','تشجيع عند الخطأ','«قريبة، جرّبي مرة ثانية» · «خذي نفس وفكّري فيها»'],['finish','نهاية النشاط','«فخورة فيك اليوم، تعبك واضح»']];
let mrec=null;
// The asset store accepts WebM audio but not m4a/mp4 audio (iPad and Voice Memos make m4a).
// So: decode any recording with Web Audio, then save it as WebM where the browser can encode it,
// otherwise as compact 16 kHz audio inside the database.
async function decodeAny(blob){AC=AC||new (window.AudioContext||window.webkitAudioContext)();const ab=await blob.arrayBuffer();return await new Promise((res,rej)=>{const p=AC.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)})}
async function toWebm(buf){
  const type=['audio/webm;codecs=opus','audio/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));if(!type)return null;
  const dest=AC.createMediaStreamDestination(),src=AC.createBufferSource();src.buffer=buf;src.connect(dest);
  const rec=new MediaRecorder(dest.stream,{mimeType:type}),ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
  const done=new Promise(r=>rec.onstop=r);rec.start();src.start();await new Promise(r=>src.onended=r);await new Promise(r=>setTimeout(r,150));rec.stop();await done;
  return new Blob(ch,{type:'audio/webm'});
}
function toPcm(buf){ // 16 kHz mono, 8-bit mu-law, base64
  const sr=16000,n=Math.floor(buf.duration*sr),d=buf.getChannelData(0),out=new Uint8Array(n),k=buf.sampleRate/sr;
  let peak=0;for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]));const g=peak>0?Math.min(4,0.9/peak):1;
  for(let i=0;i<n;i++){let x=d[Math.floor(i*k)]*g;x=Math.max(-1,Math.min(1,x));const sg=x<0?0x80:0,m=Math.log(1+255*Math.abs(x))/Math.log(256);out[i]=~(sg|Math.round(m*127))&0xff}
  let b='';for(let i=0;i<n;i+=8192)b+=String.fromCharCode.apply(null,out.subarray(i,i+8192));return {pcm:btoa(b),sr};
}
function pcmBuffer(v){AC=AC||new (window.AudioContext||window.webkitAudioContext)();const raw=atob(v.pcm),n=raw.length,buf=AC.createBuffer(1,n,v.sr||16000),d=buf.getChannelData(0);
  for(let i=0;i<n;i++){const u=~raw.charCodeAt(i)&0xff,sg=u&0x80,m=(u&0x7f)/127;const x=(Math.pow(256,m)-1)/255;d[i]=sg?-x:x}return buf}
let pcmSrc=null;
function playVoice(v,onend){
  if(v.pcm){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();if(pcmSrc)try{pcmSrc.stop()}catch(e){}
    pcmSrc=AC.createBufferSource();pcmSrc.buffer=pcmBuffer(v);pcmSrc.connect(AC.destination);pcmSrc.onended=onend||null;pcmSrc.start();return true}catch(e){return false}}
  if(safeUrl(v.url)){recA=recA||new Audio();recA.src=v.url;recA.onended=recA.onerror=onend||null;recA.play().catch(()=>onend&&onend());return true}
  return false;
}
async function saveVoice(cat,blob){
  const m=document.getElementById('recmsg'),tx=document.getElementById('vtext-'+cat);m.textContent='جارٍ تجهيز التسجيل…';
  try{const buf=await decodeAny(blob);if(buf.duration>10){m.textContent='التسجيل أطول من ١٠ ثوانٍ. سجّلوا كل عبارة في ملف لحالها، أو أرسل لي التسجيل الطويل في المحادثة وأنا أقطّعه.';return}
    const text=(tx&&tx.value.trim()||'').slice(0,200);let doc={cat,text,added:today()};
    Object.assign(doc,toPcm(buf));
    await db.collection('voice').add(doc);if(tx)tx.value='';m.textContent='حُفظ التسجيل ✓ اضغط ▶ لتسمعه.'}
  catch(e){m.textContent='ما قدرت أقرأ هذا الملف الصوتي. جرّب تسجيلًا من «المذكرات الصوتية».'}
}
function bindParent(){
  app.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{hush();tts.speak('هلا وضحى، أحسنتِ اليوم. خذي وقتكِ، وأنا معكِ خطوة بخطوة.',{voice:b.dataset.try,rate:S().rate,language:'ar'}).catch(()=>{})});
  app.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{const v=voices[b.dataset.play];if(v){hush();playVoice(v)}});
  app.querySelectorAll('[data-delv]').forEach(b=>b.onclick=()=>{if(b.dataset.sure){del('voice/'+b.dataset.delv);return}b.dataset.sure='1';b.textContent='متأكد؟ اضغط مرة ثانية';setTimeout(()=>{delete b.dataset.sure;b.textContent='حذف'},4000)});
  app.querySelectorAll('[data-recf]').forEach(inp=>inp.onchange=async()=>{for(const f of inp.files)await saveVoice(inp.dataset.recf,f);inp.value=''});
  app.querySelectorAll('[data-rec]').forEach(b=>b.onclick=async()=>{
    const m=document.getElementById('recmsg');
    if(mrec&&mrec.state==='recording'){mrec.stop();return}
    if(!db){m.textContent='الحفظ غير متاح في هذا العرض.';return}
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const chunks=[];mrec=new MediaRecorder(stream);
      mrec.ondataavailable=e=>chunks.push(e.data);mrec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());b.textContent='⏺ سجّل';saveVoice(b.dataset.rec,new Blob(chunks,{type:mrec.mimeType||'audio/mp4'}))};
      mrec.start();b.textContent='⏹ إيقاف وحفظ';m.textContent='يسجّل الآن… خلّ وضحى تتكلم بهدوء، ثم اضغط إيقاف.'}
    catch(e){m.textContent='الصفحة ما قدرت تفتح الميكروفون. سجّل العبارة في تطبيق «المذكرات الصوتية» ثم اضغط «رفع ملف صوتي».'}
  });
  const li=document.getElementById('liveinst');if(li)li.onclick=async()=>{const m=document.getElementById('livest');
    if(!DESK){m.textContent='افتح الدفتر من تطبيق Claude على اللابتوب.';return}
    const st=await DESK.install.state().catch(()=>'unavailable');
    if(st==='installed'&&DESK.install.open){DESK.install.open().catch(()=>{});return}
    if(st==='available'){const r=await DESK.install.request().catch(()=>'failed');m.textContent=r==='installed'?'تم التثبيت. افتح «دفتر وضحى» من تطبيقاتك، ثم اضغط تشغيل.':'ما تم التثبيت.';return}
    m.textContent=DESK.childProcess?'أنت داخل التطبيق الآن. اضغط تشغيل.':'التثبيت متاح من تطبيق Claude على اللابتوب فقط.'};
  const lo=document.getElementById('liveon');if(lo)lo.onclick=async()=>{const m=document.getElementById('livest');
    if(!DESK||!DESK.childProcess){m.textContent='يشتغل فقط داخل تطبيق الدفتر على اللابتوب.';return}
    try{const r=await DESK.permissions.request(['full-access']);if(r['full-access']!=='granted'){m.textContent='يحتاج إذن «full access» من نافذة التطبيق.';return}}catch(e){m.textContent='ما قدرت أطلب الإذن.';return}
    m.textContent='يجهّز الصوت… (ثوانٍ)';await liveStart();liveUI()};
  document.getElementById('lock').onclick=()=>{parentOk=false;go('')};
  app.querySelectorAll('[data-set]').forEach(el=>el.onchange=()=>{const k=el.dataset.set;settings={...settings,[k]:el.type==='checkbox'?el.checked:(k==='rate'?+el.value:el.value)};put('settings/main',settings)});
  const tv=document.getElementById('tryv');if(tv)tv.onclick=()=>{const s=S();tts.speak('أهلًا يا وضحى! أنا المعلّمة. جاهزة نتعلم مع بعض؟',{voice:s.voice,rate:s.rate,language:'ar'}).catch(()=>{})};
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(b.dataset.armed){del(b.dataset.del)}else{b.dataset.armed=1;b.textContent='تأكيد الحذف'}});
  app.querySelectorAll('[data-reset]').forEach(b=>b.onclick=()=>{if(b.dataset.armed){delete results[b.dataset.reset];del('results/'+b.dataset.reset).then(renderParent)}else{b.dataset.armed=1;b.textContent='اضغط مرة ثانية للتأكيد'}});
  document.getElementById('logf').onsubmit=e=>{e.preventDefault();const f=e.target;add('logs',{subject:f.subject.value,date:today(),text:f.text.value.trim()});f.reset()};
  app.querySelectorAll('.subjf').forEach(f=>f.onsubmit=e=>{e.preventDefault();const id=f.dataset.s;put('subj/'+id,{...(subj[id]||{}),stopped:f.stopped.value.trim(),next:f.next.value.trim(),watch:f.watch.value.trim()});f.querySelector('button').textContent='حُفظ ✓'});
  const up=document.getElementById('upf');if(up)up.onsubmit=async e=>{e.preventDefault();const m=document.getElementById('upmsg');m.textContent='جارٍ الرفع…';
    try{for(const file of up.f.files){const r=await assets.upload(file);await db.collection('items').add({subject:up.subject.value,title:up.title.value.trim()+(up.f.files.length>1?' ('+file.name+')':''),print:'/_blob/'+r.id,added:today(),status:'new'})}up.reset();m.textContent='رُفعت ✓ قل لي في المحادثة: جهّز الصفحات الجديدة.'}catch(err){m.textContent='تعذّر الرفع. جرّب ملفًا أصغر.'}};
}

/* ===== boot ===== */
const jget=u=>fetch(u).then(r=>r.json()).catch(()=>null);
Promise.all([fetch('data.json').then(r=>r.json()),fetch('activities.json').then(r=>r.json()),jget('mama.json'),jget('baby.json'),jget('quran.json'),jget('talent.json')]).then(([d,a,m,b,qq,tt])=>{D=d;QURAN=qq;TALENT=tt;ACTS=a.activities.concat(m?m.activities:[]);BABY=b;D.subjects.push({id:'mama-en',name:'إنجليزي ماما',mark:'Aa',color:'#c2185b',who:'mama',sources:[]});render()})
 .catch(()=>{app.innerHTML='<section class="band"><div class="wrap"><h1>دفتر وضحى</h1><p>تعذّر فتح الدفتر. أعد تحميل الصفحة.</p></div></section>'});
(async()=>{
  const use=n=>Promise.race([(async()=>{try{return window.claude?await window.claude.use(n):null}catch(e){return null}})(),new Promise(r=>setTimeout(()=>r(null),11000))]);
  setTimeout(()=>{if(mode==='wait'){mode='ok';if(D&&!P)render()}},25000);
  [db,assets,sample,tts,dict]=await Promise.all(['db','assets','sample','tts','dictation'].map(use));
  dlog('caps db:'+!!db+' sample:'+!!sample+' tts:'+!!tts+' mic:'+!!dict);
  setupDict();
  use('desktop').then(d=>{DESK=d;if(d&&d.app&&d.app.dock){try{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#6b4ce6';g.beginPath();g.arc(128,128,124,0,7);g.fill();g.font='150px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('🦉',128,140);d.app.dock.setIcon(c.toDataURL('image/png')).catch(()=>{})}catch(e){}}if(d&&d.childProcess)liveStart()}).catch(()=>{});
  let who=null;try{const u=await use('user');who=u?!!(await Promise.race([u.canEdit(),new Promise(r=>setTimeout(()=>r(false),8000))])):false}catch(e){who=false}
  OWN=!!db&&who;dlog('owner data: '+OWN);
  if(!OWN){const g=gload();results=g.results;subj=g.subj;logs=g.logs}
  if(!db){mode='ok';if(D&&!P)render();return}
  let first=0;const need=OWN?7:1;const ready=()=>{if(++first===need){DREADY=true;mode='ok';if(P&&P.pre&&!P.done){const a=act(P.a.id)||P.a;P=null;startPlayer(a);return}if(D&&!P)render()}};
  const w0=watch;watch=(c,f)=>{let seen=false;w0(c,o=>{f(o);if(!seen){seen=true;ready()}})};
  if(OWN){watch('results',o=>{results=o});watch('subj',o=>subj=o);watch('logs',o=>logs=o);watch('items',o=>items=o);watch('voice',o=>voices=o);watch('learners',o=>learners=o)}watch('settings',o=>{settings=o.main||{};if(P&&(!S().tutorOn||!S().voiceOn))hush();if(P&&!S().tutorOn){const d=document.querySelector('.dock');if(d)d.remove()}});
})();

/* ===== family home, Mama's English corner, baby corner ===== */
function famStat(list){const d=list.filter(a=>R(a.id).done).length;return list.length?arD(d)+' من '+arD(list.length):''}
function renderFamily(){
  const W=WACTS(),M=ACTS.filter(a=>a.who==='mama'),bn=(learners.baby&&learners.baby.name)||lsGet('baby-name')||'الصغير';
  const stOf=k=>window.FP&&FP.progress&&FP.progress.get(k).stars?` · ⭐ ${arD(FP.progress.get(k).stars)}`:'';
  const card=(h,em,name,sm,c1,c2)=>`<a class="fam" href="#${h}" style="--c1:${c1};--c2:${c2}"><span class="em">${em}</span><span><b>${name}</b><small>${sm}</small></span><span class="go">▶</span></a>`;
  app.innerHTML=`<section class="band top"><div class="wrap">
   <div class="hello"><span class="owl">${OWL}</span><div><h1>مين يتعلم اليوم؟</h1><p>بيت العائلة للتعلّم واللعب: كل واحد له عالمه الممتع.</p></div></div>
   ${window.FP?FP.homeStripHtml():''}
   ${window.SP?SP.jarHtml():''}
   <div class="famgrid">
    ${card('baby','🧸','عالم '+esc(bn),'ألعاب تفاعلية بالإنجليزي والعربي + حديقة حية'+stOf('baby'),'#4f25b8','#9b5de5')}
    ${card('noura','🎈','نورة','ألعاب إنجليزي للروضة + ألبوم ملصقات'+stOf('noura'),'#ff6fae','#ffb03b')}
    ${card('wadha','📚','وضحى','الصف السادس · كل المواد<br>أنهت '+famStat(W)+' أنشطة'+stOf('wadha'),'#6b4ce6','#9b7bff')}
    ${card('mama','☕','ماما','إنجليزي + بطاقات ذكية وحوارات<br>أنهت '+famStat(M.filter(a=>a.id!=='mama-level'))+' وحدات'+stOf('mama'),'#c2185b','#f06292')}
    ${card('quran','📖','القرآن والسنة','١٠ سور + مراجعة الحفظ + أذكار بعدّاد'+stOf('quran'),'#1b5e20','#43a047')}
    ${card('talent','🌟','مختبر المواهب','تحديات متجددة وخريطة ميول العائلة','#ef6c00','#ffb300')}
   </div>
   <p class="min" style="margin-top:14px">قولوا اسم الركن بصوتكم، أو اضغطوا على البطاقة.</p></div></section>
  <section class="band"><div class="wrap"><p class="foot"><a href="#parent">ركن بابا 🔒</a> · <a href="#diag">فحص الجهاز</a></p></div></section>`;
  if(window.FP)FP.bindHomeStrip();
}
function mamaPlan(){
  const lv=act('mama-level'),r=lv&&R('mama-level');if(!r||!r.done)return null;
  const rows=skillReport(lv),ok=k=>((rows.find(x=>x.k===k)||{}).ok||0)>=0.75;
  return ok('a0')&&ok('a1')?'mama-u3':ok('a0')?'mama-u1':'mama-u0'}
function renderMama(){
  const U=ACTS.filter(a=>a.who==='mama'&&a.id!=='mama-level'),start=mamaPlan(),lvDone=R('mama-level').done;
  const si=start?U.findIndex(a=>a.id===start):0,nx=U.slice(si).find(a=>!R(a.id).done)||U.find(a=>!R(a.id).done);
  app.innerHTML=`<section class="band top mama"><div class="wrap"><a class="back" href="#">→ البيت</a>
   <div class="hello"><span class="owl">${OWL}</span><div><h1>أهلًا ماما! ☕</h1><p>عشر دقائق في اليوم تكفي. كل وحدة عن موقف من حياتكِ اليومية، والمعلّمة معكِ بالعربي.</p></div></div>
   <div class="pick2" style="margin-bottom:14px">
    <a class="pk" href="#m-cards" style="--c:#ad1457"><span class="ic">🃏</span><span class="tx"><small>مراجعة ذكية</small><b>بطاقات الكلمات (Flashcards)</b><small>تتكيّف مع مستواكِ وتكرر ما تحتاجينه</small></span><span class="btn">ابدئي</span></a>
    <a class="pk" href="#m-build" style="--c:#8e24aa"><span class="ic">🧩</span><span class="tx"><small>تحدّي ممتع</small><b>تركيب الجمل الإنجليزية</b><small>رتّبي الكلمات واسمعي الجملة بالنطق الصحيح</small></span><span class="btn">العبِي</span></a>
    <a class="pk" href="#m-phrases" style="--c:#d81b60"><span class="ic">💬</span><span class="tx"><small>مواقف حقيقية</small><b>عبارات يومية وحوارات</b><small>المقهى، النادي والسباحة، العيادة بالنطق</small></span><span class="btn">جرّبي</span></a>
   </div>
   ${mode==='wait'?'<div class="today"><div><b>لحظة…</b></div></div>':!lvDone?`<h2 class="pickh">من وين نبدأ؟</h2><div class="pick2"><a class="pk" href="#a-mama-level" style="--c:#c2185b"><span class="ic">🧭</span><span class="tx"><small>اختبار قصير</small><b>نختار لكِ البداية</b><small>٩ أسئلة سهلة · نحو ٥ دقائق</small></span><span class="btn">ابدئي</span></a><a class="pk" href="#a-mama-u0" style="--c:#f06292"><span class="ic">🌱</span><span class="tx"><small>الوحدة ٠</small><b>أبدأ من الصفر</b><small>الحروف والأرقام والتحيات</small></span><span class="btn">ابدئي</span></a></div>`
   :nx?`<h2 class="pickh">درس اليوم</h2><div class="pick2">${pickCard(nx)}</div>`:`<div class="today"><div><b>أنهيتِ كل الوحدات! 🌟</b><small>استمتعي بالبطاقات الذكية والحوارات اليومية.</small></div></div>`}
  </div></section>
  <section class="band"><div class="wrap"><h2>وحداتي</h2>
   <div class="acts">${U.map((a,i)=>{const[t,c]=stat(a);return `<a class="ac${c?' done':''}" style="--c:#c2185b" href="#a-${esc(a.id)}"><span class="ic" dir="ltr">${i}</span><span><b dir="ltr" style="display:block;text-align:right">${esc(a.title)}</b><small>${esc(a.sub)} · نحو ${arD(a.minutes)} دقائق</small></span><span class="pill ${c}">${start===a.id&&!R(a.id).done?'ابدئي هنا':t}</span></a>`}).join('')}</div>
   ${lvDone?'<p class="foot"><a href="#a-mama-level">أعيدي اختبار المستوى</a></p>':''}</div></section>`;
}
let MEMQ=null,MEMT=null,MEMBABY=null;const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
function babyStage(){const id=(learners.baby&&learners.baby.stage)||MEMBABY||lsGet('baby-stage')||'0-3';return BABY.stages.find(s=>s.id===id)||BABY.stages[0]}
function renderBaby(){
  if(!BABY){app.innerHTML='<section class="band"><div class="wrap"><p>لحظة…</p></div></section>';return}
  const st=babyStage(),bn=(learners.baby&&learners.baby.name)||'الصغير',day=Math.floor(Date.now()/864e5),n=st.ideas.length;
  const todays=[0,1,2].map(k=>st.ideas[(day*3+k)%n]).filter((x,i,a)=>a.indexOf(x)===i);
  const idea=(x)=>`<div class="idea"><div class="ih"><span class="em">${x.em}</span><b>${esc(x.t)}</b></div><p>${esc(x.how)}</p><ul class="en" dir="ltr">${x.en.map(l=>`<li><button class="say" data-say="${esc(l)}" aria-label="اسمع">🔊</button> ${esc(l)}</li>`).join('')}</ul></div>`;
  app.innerHTML=`<section class="band top baby"><div class="wrap"><a class="back" href="#">→ البيت</a>
   <div class="hello"><span class="owl">${OWL}</span><div><h1>ركن ${esc(bn)} 👶</h1><p>${esc(BABY.note)}</p></div></div>
   <div class="stages">${BABY.stages.map(s=>`<button class="chip${s===st?' on':''}" data-stage="${s.id}">${esc(s.label)}</button>`).join('')}</div>
   <p class="tip">${esc(st.note)}</p>
   <h2 class="pickh">أفكار اليوم</h2><div class="ideas">${todays.map(idea).join('')}</div>
   <details class="more"><summary>كل الأفكار لهذا العمر (${arD(n)})</summary><div class="ideas">${st.ideas.map(idea).join('')}</div></details>
  </div></section>`;
  app.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{const v=b.dataset.stage;lsSet('baby-stage',v);if(!OWN)MEMBABY=v;if(OWN){learners.baby={...(learners.baby||{}),stage:v};put('learners/baby',learners.baby)}renderBaby()});
  app.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say,true,true));
}

/* ===== Quran & Sunnah corner: texts copied verbatim from cited sources; recitation checked by a parent ===== */
const FAM=[['wadha','وضحى'],['noura','نورة'],['mama','ماما'],['baba','بابا']];
function qget(){if(OWN)return learners.quran||{};try{return MEMQ||JSON.parse(lsGet('daftar-quran')||'{}')}catch(e){return {}}}
function qset(o){if(OWN){learners.quran=o;put('learners/quran',o)}else{MEMQ=o;lsSet('daftar-quran',JSON.stringify(o))}}
function qticks(key){const o=qget(),m=o[key]||{};return `<div class="qticks">${FAM.map(([k,n])=>`<button class="chip${m[k]?' on':''}" data-qt="${key}" data-who="${k}">${m[k]?'✓ ':''}${n}</button>`).join('')}</div>`}
function bindTicks(re){app.querySelectorAll('[data-qt]').forEach(b=>b.onclick=()=>{const o=qget(),k=b.dataset.qt;o[k]={...(o[k]||{})};o[k][b.dataset.who]=!o[k][b.dataset.who];qset(o);re()})}
function renderQuran(){
  if(!QURAN){app.innerHTML='<section class="band"><div class="wrap"><p>لحظة…</p></div></section>';return}
  const o=qget(),cnt=id=>FAM.filter(([k])=>(o[id]||{})[k]).length;
  app.innerHTML=`<section class="band top quran"><div class="wrap"><a class="back" href="#">→ البيت</a>
   <div class="hello"><span class="owl">${OWL}</span><div><h1>القرآن والسنة 📖</h1><p>نحفظ سورة، ونفهم معناها، ونقرأ أذكار الصباح والمساء والنوم كعائلة.</p></div></div>
   <div class="pick2" style="margin-bottom:14px">
    <a class="pk" href="#q-adhkar" style="--c:#1b5e20"><span class="ic">☀️</span><span class="tx"><small>عدّاد تفاعلي</small><b>أذكار الصباح والمساء</b><small>اضغط على كل ذكر لاحتساب التكرار</small></span><span class="btn">ابدأ</span></a>
    <a class="pk" href="#q-adhkar-sleep" style="--c:#283593"><span class="ic">🌙</span><span class="tx"><small>قبل النوم</small><b>أذكار النوم الهادئة</b><small>مع المعوذات والتسبيح</small></span><span class="btn">اقرأ</span></a>
   </div>
   <p class="tip">${esc(QURAN.note)}</p>
   <h2 class="pickh">السور (${arD(QURAN.surahs.length)} سور)</h2><div class="famgrid">${QURAN.surahs.map(s=>`<a class="fam" href="#q-${s.id}" style="--c1:#1b5e20;--c2:#43a047"><span class="em">📗</span><span><b>${esc(s.name)}</b><small>${arD(s.ayat.length)} آيات · حفظها ${arD(cnt(s.id))} من ${arD(FAM.length)}</small></span><span class="go">▶</span></a>`).join('')}</div>
  </div></section>
  <section class="band"><div class="wrap"><h2>حديث الأسبوع</h2>
   ${QURAN.hadith.map((h,i)=>`<div class="hadith${i===Math.floor(Date.now()/6048e5)%QURAN.hadith.length?' now':''}"><p class="ht">${esc(h.text)}</p><p class="min">المصدر: <a href="${esc(h.src)}" target="_blank" rel="noopener">${esc(h.book)}</a></p><p class="do">${esc(h.do)}</p><div class="min">مَن حفظه:</div>${qticks(h.id)}</div>`).join('')}
   <p class="foot min">العلامة ✓ يضعها بابا أو ماما بعد التسميع.</p></div></section>`;
  bindTicks(renderQuran);
}
function renderSurah(id){
  const s=QURAN&&QURAN.surahs.find(x=>x.id===id);if(!s)return renderQuran();
  let hide=false;
  function drawS(){
    app.innerHTML=`<section class="band top quran"><div class="wrap"><a class="back" href="#quran">→ القرآن والسنة</a>
     <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px">
      <h1 style="margin:0">${esc(s.name)}</h1>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
       <button class="btn small ${hide?'ok':'ghost'}" id="q-hide-btn">${hide?'👁️ أظهر الآيات':'🙈 أخفِ الآيات لاختبار الحفظ'}</button>
       <a class="btn small" href="#q-order-${esc(s.id)}">🧩 لعبة ترتيب الآيات</a>
      </div>
     </div>
     ${hide?'<p class="min">اضغط على أي آية مخفية لكشفها والتأكد من حفظك!</p>':''}
     <div class="mushaf">${s.ayat.map((a,i)=>`<div class="ayah"><p class="at${hide?' masked':''}" data-reveal="1">${esc(a.t)} <span class="an">﴿${arD(i+1)}﴾</span></p><details><summary>المعنى</summary><p>${esc(a.m).replace(/\n/g,'<br>')}</p>${a.msrc?`<p class="min"><a href="${esc(a.msrc)}" target="_blank" rel="noopener">${esc(QURAN.mt)}</a> · نص الآية: <a href="${esc(a.src)}" target="_blank" rel="noopener">${esc(QURAN.qt)}</a></p>`:''}</details></div>`).join('')}</div>
     <h2 class="pickh">مَن سمّعها كاملة؟</h2>${qticks(s.id)}
     <p class="tip">طريقة مقترحة للحفظ: اقرؤوا الآية من المصحف ثلاث مرات، ثم اضغطوا «أخفِ الآيات» لاختبار الحفظ!</p>
    </div></section>`;
    bindTicks(drawS);
    document.getElementById('q-hide-btn').onclick=()=>{hide=!hide;drawS()};
    app.querySelectorAll('[data-reveal]').forEach(p=>p.onclick=()=>p.classList.remove('masked'));
  }
  drawS();
}

/* ===== Talent lab: daily off-screen challenges across domains; enjoyment log reveals interests (no labels) ===== */
let TCUR=null,TSHUF=0;
function tget(){if(OWN)return learners.talent||{};try{return MEMT||JSON.parse(lsGet('daftar-talent')||'{}')}catch(e){return {}}}
function tset(o){if(OWN){learners.talent=o;put('learners/talent',o)}else{MEMT=o;lsSet('daftar-talent',JSON.stringify(o))}}
function tpeople(){const extra=Object.entries(learners).filter(([k,v])=>v&&v.daughter&&v.name).map(([k,v])=>[k,v.name]);return FAM.concat(extra)}
function tprofile(who){const log=(tget()[who]||[]);const by={};log.forEach(e=>{const d=by[e.d]||(by[e.d]={n:0,joy:0,again:0});d.n++;d.joy+=e.joy;d.again+=e.again?1:0});
  return TALENT.domains.map(d=>({d,n:(by[d.id]||{}).n||0,score:by[d.id]?(by[d.id].joy/by[d.id].n)+(by[d.id].again/by[d.id].n):0}))}
function tToday(who){const pr=tprofile(who),day=Math.floor(Date.now()/864e5)+TSHUF,seed=[...who].reduce((a,c)=>a+c.charCodeAt(0),day*7);
  const untried=pr.filter(x=>!x.n),liked=pr.filter(x=>x.n).sort((a,b)=>b.score-a.score);
  const rot=(arr,k)=>arr.length?arr[(seed+k)%arr.length]:null;
  const picks=[rot(untried,0)||rot(pr,0),liked[0]||rot(pr,3),rot(untried.length>1?untried:pr,5)].filter(Boolean);
  const seen=new Set(),out=[];picks.concat(pr).forEach(x=>{if(out.length<3&&!seen.has(x.d.id)){seen.add(x.d.id);out.push(x.d)}});
  return out.map((d,i)=>({d,c:d.ch[(seed+i+((tget()[who]||[]).filter(e=>e.d===d.id).length))%d.ch.length]}))}
function renderTalent(who){
  if(!TALENT){app.innerHTML='<section class="band"><div class="wrap"><p>لحظة…</p></div></section>';return}
  const P0=tpeople();
  if(!who||!P0.find(x=>x[0]===who)){
    app.innerHTML=`<section class="band top talent"><div class="wrap"><a class="back" href="#">→ البيت</a>
     <div class="hello"><span class="owl">${OWL}</span><div><h1>مختبر المواهب 🌟</h1><p>${esc(TALENT.note)}</p></div></div>
     <h2 class="pickh">مين يجرّب اليوم؟</h2><div class="famgrid">${P0.map(([k,n])=>`<a class="fam" href="#t-${esc(k)}" style="--c1:#ef6c00;--c2:#ffb300"><span class="em">✨</span><span><b>${esc(n)}</b><small>${arD((tget()[k]||[]).length)} تحديات حتى الآن</small></span><span class="go">▶</span></a>`).join('')}</div>
    </div></section>`;return}
  const name=P0.find(x=>x[0]===who)[1],tdy=tToday(who),pr=tprofile(who).filter(x=>x.n).sort((a,b)=>b.score-a.score);
  if(TCUR&&TCUR.who===who){const {d,c}=TCUR;
    app.innerHTML=`<section class="band top talent"><div class="wrap"><a class="back" href="#t-${esc(who)}">→ رجوع</a>
     <div class="tcard big"><div class="ih"><span class="em">${d.em}</span><small>${esc(d.name)}</small></div><h1>${esc(c.t)}</h1><p>${esc(c.how)}</p>
     <h3>خلّصت؟ كيف كان؟</h3><div class="joy">${[['😐','عادي',1],['🙂','حلو',2],['🤩','رهيب!',3]].map(([e,t,v])=>`<button class="jb" data-joy="${v}"><span>${e}</span>${t}</button>`).join('')}</div>
     <label class="again"><input type="checkbox" id="again"> أبغى تحديات مثل هذا أكثر</label></div></div></section>`;
    app.querySelectorAll('[data-joy]').forEach(b=>b.onclick=()=>{const o=tget();o[who]=(o[who]||[]).concat([{d:d.id,c:c.id,joy:+b.dataset.joy,again:document.getElementById('again').checked,date:today()}]).slice(-200);tset(o);if(window.FP&&FP.progress)FP.progress.addStars(who,1,'talent');TCUR=null;cheer(false);renderTalent(who)});
    return}
  app.innerHTML=`<section class="band top talent"><div class="wrap"><a class="back" href="#talent">→ مختبر المواهب</a>
   <div class="hello"><span class="owl">${OWL}</span><div><h1>مختبر مواهب ${esc(name)} 🌟</h1><p>اكتشف مهاراتك بأكثر من طريقة: اختبار الميول، التجربة المباشرة للرسم والسباحة، أو التحديات اليومية!</p></div></div>
   <div class="pick2" style="margin-bottom:14px">
    <a class="pk" href="#t-quiz-${esc(who)}" style="--c:#ef6c00"><span class="ic">🧭</span><span class="tx"><small>اكتشاف ذكي</small><b>اختبار اكتشاف الميول والمواهب</b><small>٨ مواقف ممتعة تطلع لك أقوى ٣ مواهب مع نصائح لبابا وماما</small></span><span class="btn">ابدأ</span></a>
    <a class="pk" href="#t-tryout-${esc(who)}" style="--c:#0ca678"><span class="ic">🎨</span><span class="tx"><small>جرّب الآن داخل الشاشة</small><b>مرسم حر + مدرب السباحة + ألغاز</b><small>ارسم، تدرّب على نفَس السباحة، أو حل لغزاً</small></span><span class="btn">جرّب</span></a>
   </div>
   <div style="margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">🎯 تحديات عملية اليوم</h2><button class="btn ghost small" id="t-shuf">🎲 تحدّيات جديدة</button></div>
   <div class="ideas">${tdy.map(({d,c},i)=>`<div class="idea tc"><div class="ih"><span class="em">${d.em}</span><b>${esc(c.t)}</b></div><p class="min">${esc(d.name)}</p><p>${esc(c.how)}</p><button class="btn small" data-go="${i}">ابدأ التحدي</button></div>`).join('')}</div>
  </div></section>
  <section class="band"><div class="wrap"><h2>ما يستمتع به ${esc(name)} حتى الآن</h2>
   ${pr.length?`<div class="tbars">${pr.map(x=>`<div class="tbar"><span>${x.d.em} ${esc(x.d.name)}</span><span class="bar"><i style="width:${Math.round(x.score/4*100)}%"></i></span><span class="min">${arD(x.n)} مرة</span></div>`).join('')}</div>
   <p class="min">هذه ملاحظات عن الاستمتاع، لا حكم على القدرة. المجالات التي يتكرر فيها «رهيب!» و«أبغى أكثر» تستحق أن نعطيها وقتًا أكبر.</p>`:'<p class="min">جرّب أول تحدٍّ، وتبدأ الصورة تتضح.</p>'}
  </div></section>`;
  app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{TCUR={who,...tdy[+b.dataset.go]};renderTalent(who)});
  const sb=document.getElementById('t-shuf');if(sb)sb.onclick=()=>{TSHUF++;renderTalent(who)};
}

/* parent corner: family members (names stay in owner-only db) */
const _renderParent=renderParent;
renderParent=function(){_renderParent();if(!parentOk)return;const first=app.querySelector('.panel');if(first&&window.FP&&!app.querySelector('#fp-baby-cfg')){first.insertAdjacentHTML('beforebegin',FP.parentPanelHtml());FP.bindParentPanel()}if(!OWN)return;if(!first||app.querySelector('#famp'))return;
  const ds=Object.entries(learners).filter(([k,v])=>v&&v.daughter);
  first.insertAdjacentHTML('beforebegin',`<div class="panel" id="famp"><h3>أفراد العائلة في مختبر المواهب</h3><p class="min">الأسماء محفوظة في حسابك فقط، ولا يراها من يفتح الرابط العام.</p>
   <ul class="log">${ds.map(([k,v])=>`<li><span>${esc(v.name)}</span><span class="min">${esc(v.age||'')}</span><button class="btn ghost small" data-fdel="${esc(k)}">حذف</button></li>`).join('')||'<li><span class="min">لا أحد بعد.</span></li>'}</ul>
   <form id="famf" style="display:flex;gap:8px;flex-wrap:wrap"><input type="text" name="name" placeholder="الاسم" required style="flex:1;min-width:140px"><input type="text" name="age" placeholder="العمر أو الصف" style="width:160px"><button class="btn small">أضف</button></form></div>`);
  document.getElementById('famf').onsubmit=e=>{e.preventDefault();const f=e.target,id='d'+Date.now().toString(36);learners[id]={daughter:true,name:f.name.value.trim(),age:f.age.value.trim()};put('learners/'+id,learners[id]).then(renderParent)};
  app.querySelectorAll('[data-fdel]').forEach(b=>b.onclick=()=>{if(b.dataset.armed){delete learners[b.dataset.fdel];del('learners/'+b.dataset.fdel).then(renderParent)}else{b.dataset.armed=1;b.textContent='اضغط مرة ثانية للتأكيد'}});
};
