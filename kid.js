
/* ===== عالم نورة: English through play for a 5-year-old pre-reader =====
   Routes: #noura (playground), #k-<id> (game). Uses app.js helpers: say, hush, sfx, confetti, burst, put, results, OWL, esc, fresh, dict, convStart. */
let KACTS=[],K=null;
fetch('kid.json').then(r=>r.json()).then(j=>{KACTS=j.activities;const h=location.hash.slice(1);if(h==='noura'||h.startsWith('k-'))render()}).catch(()=>{});
let KGEN=null;const kact=id=>id==='gen'&&typeof genKid==='function'?(KGEN||(KGEN=genKid())):KACTS.find(a=>a.id===id);
const kidRoute=h=>h==='noura'||h.startsWith('k-');
const KPRAISE=['Yes! Great listening!','You did it!','Wow, you looked so carefully!','Super! I love how you tried!','Yay! Well done!','Good job, Noura!','You are trying so hard!','Hooray!'];
const KPRAISE_SAY=['Great saying!','I heard you! Lovely!','Yes! You said it!','What a big voice!','Beautiful trying!'];
const KAGAIN=["Let's listen again.","Almost! Listen…","Try one more!","Look again!"];
const kspeak=t=>say(t,true,true);
const kar=t=>say(t,false,true);

function kidRender(h){
  hush();K=null;micText='';conv=false;micOff();
  if(h==='noura'){KGEN=null;return kidHome()}
  const a=kact(h.slice(2));if(!a){if(!KACTS.length)app.innerHTML='<section class="band kid"><div class="wrap"><p>لحظة…</p></div></section>';else location.hash='noura';return}
  kidStart(a);
}
function kidHome(){
  const done=id=>(results[id]||{}).done;
  const nx=KACTS.find(a=>!done(a.id));
  app.innerHTML=`<section class="kidtop"><div class="wrap">
    <a class="back light" href="#">→ البيت</a>
    <div class="khello"><span class="owl bob">${OWL}</span><div><h1 dir="ltr">Hello, Noura! 👋</h1><p>عالم نورة: نلعب ونتعلم إنجليزي</p></div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      ${nx?`<a class="kplay" dir="ltr" href="#k-${esc(nx.id)}"><span>▶</span> Let's play!</a>`:''}
      <a class="kplay" style="background:linear-gradient(135deg,#22b8cf,#339af0)" href="#k-draw">🎨 مرسم نورة</a>
      <a class="kplay" style="background:linear-gradient(135deg,#7950f2,#ae3ec9)" href="#k-stickers">✨ ألبوم الملصقات</a>
    </div>
  </div><div class="clouds"></div></section>
  <section class="band"><div class="wrap"><div class="path">${typeof genKid==='function'?`<a class="stone gen" href="#k-gen"><span class="em">🎲</span><b dir="ltr">New game</b><small>لعبة جديدة كل مرة</small></a>`:''}${KACTS.map((a,i)=>`<a class="stone${done(a.id)?' done':''}${nx&&nx.id===a.id?' next':''}" href="#k-${esc(a.id)}" style="--d:${i*0.08}s"><span class="em">${esc(a.icon||'⭐')}</span><b dir="ltr">${esc(a.en||'')}</b><small>${esc(a.ar||a.title)}</small>${done(a.id)?'<i>✓</i>':''}</a>`).join('')}</div>
  <p class="foot min">لبابا: كل لعبة ٣–٥ دقائق. اجلس معها، وتحت كل لعبة سطر صغير يقول لك وش تسوي.</p></div></section>`;
  if(nx)setTimeout(()=>{if(location.hash==='#noura')kspeak("Hello Noura! Let's play!")},400);
}
// every play is a little different: pictures move around, balloon rounds and picture questions change order
function kidVary(a,fresh){
  const steps=a.steps.map(st=>{
    if(st.kind==='listen-tap'){const o=shuffle(st.options.map((x,i)=>i));return {...st,options:o.map(i=>st.options[i]),words:o.map(i=>st.words[i]),correct:o.indexOf(st.correct)}}
    if(st.kind==='pop')return {...st,rounds:shuffle(st.rounds)};
    return st});
  if(fresh){let i=0;while(i<steps.length){if(steps[i].kind!=='listen-tap'){i++;continue}let j=i;while(j<steps.length&&steps[j].kind==='listen-tap')j++;
    const run=shuffle(steps.slice(i,j));steps.splice(i,j-i,...run);i=j}}
  return {...a,steps}}
function kidStart(a){
  const r=a.gen?{}:results[a.id]||{};a=kidVary(a,r.done||!(r.i>0));
  K={a,i:r.done?0:Math.min(r.i||0,a.steps.length-1),miss:0,tries:0,st:{}};
  kidStep(true);
}
function kidStep(first){
  const a=K.a,st=a.steps[K.i];K.miss=0;K.tries=0;K.st={};K.listen=false;clearTimeout(K.t);clearTimeout(K.t2);
  const dots=a.steps.map((_,j)=>`<i class="${j<K.i?'d':j===K.i?'c':''}"></i>`).join('');
  app.innerHTML=`<div class="kpl"><div class="kbar"><button class="kx" data-k="exit" aria-label="خروج">✕</button><span class="kdots">${dots}</span><button class="kx" data-k="hear" aria-label="اسمعي">🔊</button></div>
   <div class="kstage" id="ks">${kidArea(st)}</div>
   ${st.ar?`<div class="baba"><b>لبابا:</b> ${esc(st.ar)}</div>`:''}</div>`;
  kidBind(st);
  const intro=first&&K.i===0?"Hi Noura! ":"";
  if(st.kind==='chant')return kidChant(st,intro);
  if(st.kind==='pop')return kidPop(st,intro);
  kspeak(intro+(st.say||st.prompt));
  if(st.kind==='do-it')K.t=setTimeout(()=>{if(K&&K.a.steps[K.i]===st)kspeak(st.say||st.prompt)},(st.wait||8)*1000+4000);
}
function kidArea(st){
  const k=st.kind;
  if(k==='listen-tap')return `<div class="kpics n${st.options.length}">${st.options.map((o,j)=>`<button class="kpic" data-k="tap" data-j="${j}"><span>${esc(o)}</span></button>`).join('')}</div>`;
  if(k==='say-it')return `<button class="kbig" data-k="hearword"><span>${esc(st.pic)}</span><b dir="ltr">${esc(st.word)}</b></button>
    <div class="krow"><button class="kmic" data-k="mic">🎤</button><button class="kok" data-k="said">قالتها ✓</button></div><p class="klive" id="klive" dir="ltr"></p>`;
  if(k==='do-it')return `<div class="kbig act"><span>${esc(st.pic)}</span><b dir="ltr">${esc(st.prompt)}</b></div><div class="krow"><button class="kok big" data-k="did" dir="ltr">I did it! 🙌</button></div>`;
  if(k==='chant')return `<div class="kchant" id="kc"><span class="em" id="kcp"></span><b dir="ltr" id="kct"></b><small id="kca"></small></div><div class="krow" id="kcr" hidden><button class="kok" data-k="again" dir="ltr">🔁 Again!</button><button class="kok go" data-k="next">▶</button></div>`;
  if(k==='trace')return `<div class="ktrace"><canvas id="kcv" width="420" height="420"></canvas><span class="tpic">${esc(st.pic)}</span></div><div class="krow"><button class="kok" data-k="clear">🧽</button><button class="kok go" data-k="traced">✓</button></div>`;
  if(k==='memory'){const cards=shuffle(st.pairs.flat());K.cards=cards;return `<div class="kmem">${cards.map((c,j)=>`<button class="kcard" data-k="flip" data-j="${j}"><span>${esc(c)}</span></button>`).join('')}</div>`}
  if(k==='pop')return `<div class="ksky" id="sky"></div>`;
  if(k==='sort'){K.sortItems=shuffle(st.items.slice());K.sortI=0;const it=K.sortItems[0];
    return `<div class="ksort-top"><div class="ksort-item" id="ksort-it"><span>${esc(it.em)}</span><b dir="ltr">${esc(it.en)}</b></div></div>
    <div class="krow">${st.bins.map(b=>`<button class="kok big" data-k="sbin" data-bin="${esc(b.id)}"><span>${esc(b.em)}</span> <span dir="ltr">${esc(b.en)}</span></button>`).join('')}</div>`;}
  if(k==='sequence')return `<div class="kseq-row">${st.seq.map(s=>`<span class="kseq-box">${esc(s)}</span>`).join('')}<span class="kseq-box q">؟</span></div>
    <div class="kpics n${st.options.length}">${st.options.map((o,j)=>`<button class="kpic" data-k="seq" data-j="${j}"><span>${esc(o)}</span></button>`).join('')}</div>`;
  return '';
}
function kidBind(st){
  if(st.kind==='trace')kidTrace(st);
}
function kidWin(msg,big){
  sfx('ok');confetti(big?90:30);burst(pick(['⭐','🌟','🎈','🎉','💖','🌈']));
  const said=msg||fresh('kp',KPRAISE);
  K.lock=true;const k0=K;
  kspeak(said).then(()=>{if(K!==k0)return;K.lock=false;kidNext()});
}
function kidNext(){
  if(!K)return;K.i++;
  if(K.i>=K.a.steps.length){if(!K.a.gen)put('results/'+K.a.id,{done:true,i:0,at:today()});return kidEnd()}
  if(!K.a.gen)put('results/'+K.a.id,{...(results[K.a.id]||{}),i:K.i});
  kidStep(false);
}
function kidEnd(){
  sfx('win');confetti(140);
  if(window.FP&&FP.progress)FP.progress.addStars('noura',1,K&&K.a?K.a.id:'play');
  app.innerHTML=`<div class="kpl"><div class="kstage"><div class="kend"><span class="owl bob">${OWL}</span><h1 dir="ltr">Bye-bye, Noura! 👋</h1><p>لعبتِ وتعلّمتِ! 💖 أُضيفت نجمة لألبوم ملصقاتكِ!</p>
   <div class="krow"><a class="kok" href="#noura">🏠</a><a class="kok" href="#k-stickers">✨</a>${(()=>{const n=KACTS.find(x=>!(results[x.id]||{}).done&&x.id!==K.a.id);return n?`<a class="kok go" href="#k-${esc(n.id)}">▶ ${esc(n.icon||'')}</a>`:''})()}</div></div></div></div>`;
  kspeak('You played so well today! Bye-bye, Noura!');
}
/* --- chant: say each line, pause for her echo --- */
function kidChant(st,intro){
  const lines=st.lines,rounds=st.repeat||1;let li=0,round=0;const my=K;
  const show=l=>{const p=document.getElementById('kcp'),t=document.getElementById('kct'),a=document.getElementById('kca');if(!p)return;p.textContent=l.pic;t.textContent=l.t;a.textContent=l.act?'✋ '+l.act:'';const c=document.getElementById('kc');c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')};
  const step=()=>{if(K!==my||K.a.steps[K.i]!==st)return;
    if(li>=lines.length){round++;li=0;if(round>=rounds){const r=document.getElementById('kcr');if(r)r.hidden=false;kspeak('Great singing! Again?');return}}
    const l=lines[li++];show(l);kspeak(l.t).then(()=>{K.t2=setTimeout(step,st.echo?2600:700)})};
  kspeak(intro+(st.say||'')).then(()=>{K.t2=setTimeout(step,400)});
}
/* --- balloon pop: hear a word, pop the matching balloon --- */
function kidPop(st,intro){
  const rounds=st.rounds;let ri=0;const my=K;
  const draw=()=>{const sky=document.getElementById('sky');if(!sky)return;const r=rounds[ri];
    sky.innerHTML=shuffle(r.balloons.map((b,j)=>({b,j}))).map(({b,j},n)=>`<button class="ball" data-k="pop" data-j="${j}" style="--x:${8+n*(84/r.balloons.length)}%;--t:${(n%3)*0.6}s;--h:${b.c}"><span>${esc(b.e||'')}</span></button>`).join('');
    kspeak(r.say)};
  K.popRound=()=>rounds[ri];
  K.popNext=()=>{ri++;if(ri>=rounds.length)return kidWin("Pop pop pop! You did it!",true);setTimeout(draw,500)};
  kspeak(intro+(st.say||'')).then(()=>{if(K===my)draw()});
}
/* --- tracing --- */
function kidTrace(st){
  const cv=document.getElementById('kcv'),g=cv.getContext('2d');
  const m=document.createElement('canvas');m.width=m.height=420;const mg=m.getContext('2d');
  const font='bold 330px "Comic Sans MS","Readex Pro",sans-serif';
  mg.font=font;mg.textAlign='center';mg.textBaseline='middle';mg.lineWidth=46;mg.lineJoin='round';mg.strokeText(st.letter,210,225);mg.fillText(st.letter,210,225);
  const D0=mg.getImageData(0,0,420,420).data;const pts=[];for(let y=0;y<420;y+=12)for(let x=0;x<420;x+=12){const i=(y*420+x)*4+3;if(D0[i]>100)pts.push([x,y])}
  K.tr={pts,strokes:[]};
  const base=()=>{g.clearRect(0,0,420,420);g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ece6ff';g.fillText(st.letter,210,225);g.setLineDash([6,10]);g.lineWidth=4;g.strokeStyle='#9b6bff';g.strokeText(st.letter,210,225);g.setLineDash([]);
    const s0=pts[0];if(s0){g.fillStyle='#1fb57a';g.beginPath();g.arc(s0[0],s0[1],12,0,7);g.fill()}};
  base();K.trBase=base;
  let on=false;const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*420/r.width,(e.clientY-r.top)*420/r.height]};
  cv.onpointerdown=e=>{on=true;cv.setPointerCapture(e.pointerId);const p=pos(e);K.tr.strokes.push(p);g.strokeStyle='#ff7a3d';g.lineWidth=26;g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1])};
  cv.onpointermove=e=>{if(!on)return;const p=pos(e);K.tr.strokes.push(p);g.lineTo(p[0],p[1]);g.stroke()};
  cv.onpointerup=()=>{on=false};
}
function traceScore(){const{pts,strokes}=K.tr;if(!pts.length)return 1;let hit=0;for(const[px,py]of pts)if(strokes.some(([x,y])=>(x-px)**2+(y-py)**2<38*38))hit++;return hit/pts.length}
/* --- loose match of what she said --- */
function kidMatch(st,heard){
  const h=String(heard||'').toLowerCase().replace(/[^a-z؀-ۿ' ]/g,' ').replace(/\s+/g,' ').trim();if(!h)return false;
  const lev=(a,b)=>{const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]};
  return (st.accept||[st.word]).some(w=>{w=w.toLowerCase();if(h.includes(w))return true;return h.split(' ').some(x=>lev(x,w)<=Math.max(1,Math.floor(w.length/3)))});
}
function kidHear(text){
  if(!K||!K.listen)return false;const st=K.a.steps[K.i];K.listen=false;
  const l=document.getElementById('klive');if(l)l.textContent='“'+text+'”';
  try{dict.stop().catch(()=>{})}catch(e){}
  const mic=document.querySelector('.kmic');if(mic)mic.classList.remove('on');
  if(kidMatch(st,text)){kidWin(st.word.replace(/^i'm /i,"I'm ")+'! '+fresh('ks',KPRAISE_SAY));return true}
  K.tries++;
  if(K.tries>=(st.tries||2)){kidWin(st.word+'! Lovely trying!');return true}
  kspeak(fresh('ka',KAGAIN)+' '+st.word+'!');return true;
}
app.addEventListener('click',e=>{
  if(!K)return;const t=e.target.closest('[data-k]');if(!t)return;const k=t.dataset.k,st=K.a.steps[K.i];
  if(k==='exit'){hush();location.hash='noura';return}
  if(k==='hear'){if(st.kind==='chant')return;const pr=st.kind==='pop'&&K.popRound&&K.popRound();kspeak(pr&&pr.say?pr.say:(st.say||st.prompt));return}
  if(K.lock)return;
  if(k==='tap'){const j=+t.dataset.j;
    if(j===st.correct){t.classList.add('yes');return kidWin(cap(st.words[j])+'! '+fresh('kp',KPRAISE))}
    K.miss++;t.classList.add('no');setTimeout(()=>t.classList.remove('no'),600);
    kspeak("That's "+st.words[j]+'. Find '+st.word+'!');
    if(K.miss>=2){const c=document.querySelector(`.kpic[data-j="${st.correct}"]`);if(c)c.classList.add('glow')}return}
  if(k==='hearword'){kspeak(st.word);return}
  if(k==='mic'){if(!dict||!S().micOn){kspeak('Say: '+st.word);return}K.listen=true;t.classList.add('on');
    try{hush()}catch(e){}convStart();clearTimeout(K.t);K.t=setTimeout(()=>{if(K&&K.listen){K.listen=false;t.classList.remove('on');try{dict.stop().catch(()=>{})}catch(e){}}},7000);return}
  if(k==='said'){K.listen=false;return kidWin(st.word+'! '+fresh('ks',KPRAISE_SAY))}
  if(k==='did'){clearTimeout(K.t);return kidWin('You did it! Great moving!')}
  if(k==='again'){document.getElementById('kcr').hidden=true;return kidChant(st,'')}
  if(k==='next'){return kidWin('Yay!')}
  if(k==='clear'){K.tr.strokes=[];K.trBase();return}
  if(k==='traced'){K.tries++;const sc=traceScore();
    if(sc>=0.55||K.tries>=3)return kidWin('You traced '+st.letter+'! '+st.sound+', '+st.word+'!');
    kspeak('Nice! Trace all of '+st.letter+'. Start at the green dot!');return}
  if(k==='flip'){const j=+t.dataset.j;if(t.classList.contains('up')||t.classList.contains('got'))return;
    t.classList.add('up');const c=K.cards[j];sfx('tap');if(st.words&&st.words[c])kspeak(st.words[c]);
    const up=[...document.querySelectorAll('.kcard.up:not(.got)')];
    if(up.length===2){K.lock=true;const k0=K,[a,b]=up;const same=K.cards[+a.dataset.j]===K.cards[+b.dataset.j];
      setTimeout(()=>{if(K!==k0)return;K.lock=false;if(same){a.classList.add('got');b.classList.add('got');sfx('ok');burst('✨');if(document.querySelectorAll('.kcard:not(.got)').length===0)kidWin('You found them all!',true)}else{a.classList.remove('up');b.classList.remove('up')}},900)}return}
  if(k==='pop'){const r=K.popRound(),j=+t.dataset.j;
    if(j===r.correct){t.classList.add('popped');sfx('ok');burst('💥');kspeak(cap(r.balloons[j].w)+'!');document.querySelectorAll('.ball').forEach(b=>b.disabled=true);K.popNext()}
    else{t.classList.add('no');setTimeout(()=>t.classList.remove('no'),500);kspeak("That's "+r.balloons[j].w+'. '+r.say)}return}
  if(k==='sbin'){const it=K.sortItems[K.sortI];if(!it)return;
    if(t.dataset.bin===it.bin){sfx('ok');burst('⭐');K.sortI++;
      if(K.sortI>=K.sortItems.length)return kidWin('Great sorting, Noura!',true);
      const nx=K.sortItems[K.sortI],box=document.getElementById('ksort-it');
      if(box)box.innerHTML=`<span>${esc(nx.em)}</span><b dir="ltr">${esc(nx.en)}</b>`;
      kspeak(cap(nx.en)+'!');}
    else{t.classList.add('no');setTimeout(()=>t.classList.remove('no'),500);kspeak('Try the other one!')}return}
  if(k==='seq'){const j=+t.dataset.j;
    if(j===st.correct){t.classList.add('yes');return kidWin(cap(st.words[j])+'! '+fresh('kp',KPRAISE))}
    K.miss++;t.classList.add('no');setTimeout(()=>t.classList.remove('no'),600);
    kspeak('Look at the pattern and try again!');
    if(K.miss>=2){const c=document.querySelector(`.kpic[data-j="${st.correct}"]`);if(c)c.classList.add('glow')}return}
});
const cap=s=>String(s||'').charAt(0).toUpperCase()+String(s||'').slice(1);
