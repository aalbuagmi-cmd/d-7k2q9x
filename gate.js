/* Light lock for the public copy: the page opens only with the family's code (typed once, or carried in the link as ?k=CODE).
   GATE_HASH in config.js is the SHA-256 of the code. This keeps strangers and search engines out; it is not strong security. */
(function(){
  var FILES=['boot.js','audio-engine.js','family-plus.js','studio-plus.js','app.js','kid.js','toddler.js','gen.js','photo.js','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js','study.js'];
  function load(i){if(i>=FILES.length)return;var s=document.createElement('script');s.src=FILES[i];s.onload=s.onerror=function(){load(i+1)};document.body.appendChild(s)}
  function sha(t){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')})}
  var norm=function(c){return String(c||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/\s+/g,'').toLowerCase()};
  var get=function(){try{return localStorage.getItem('daftar-key')||''}catch(e){return ''}},put=function(v){try{localStorage.setItem('daftar-key',v)}catch(e){}};
  var app=document.getElementById('app');
  function ask(msg){app.innerHTML='<section class="band top"><div class="wrap"><h1>دفتر العائلة 🔒</h1><p>اكتب رمز الدخول اللي وصلك مع الرابط.</p><form id="gf" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><input class="in" id="gk" autocomplete="off" autocapitalize="off" style="max-width:220px;font-size:20px;text-align:center" aria-label="رمز الدخول"><button class="btn ok">دخول</button></form><p id="ge" style="min-height:1.6em">'+(msg||'')+'</p></div></section>';
    document.getElementById('gf').onsubmit=function(e){e.preventDefault();check(document.getElementById('gk').value,true)}}
  function open(){app.innerHTML='<section class="band top"><div class="wrap"><h1>دفتر وضحى</h1><p>جارٍ فتح الدفتر…</p></div></section>';load(0)}
  function check(code,typed){code=norm(code);if(!code){ask();return}
    if(!window.crypto||!crypto.subtle){ask('هذا المتصفح قديم. افتح الرابط من Safari أو Chrome.');return}
    sha(code).then(function(h){if(h===window.GATE_HASH){put(code);open()}else ask(typed?'الرمز غير صحيح. تأكد منه وجرب مرة ثانية.':'')})}
  if(!window.GATE_HASH){open();return}
  var q=new URLSearchParams(location.search).get('k');
  if(q){try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}}
  check(q||get(),false);
})();
