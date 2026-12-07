/* Loads first: if the page fails to start on a device, say so plainly instead of staying blank. */
(function(){
  try{var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600&family=Readex+Pro:wght@500;700&family=Amiri:wght@400;700&display=swap';document.head.appendChild(l)}catch(e){}
  var errs=[];window.__bootErrs=errs;
  window.addEventListener('error',function(e){errs.push((e.message||'error')+' @'+String(e.filename||'').split('/').pop()+':'+(e.lineno||0))});
  window.addEventListener('unhandledrejection',function(e){var r=e.reason;errs.push('promise: '+(r&&(r.message||r.code)||r))});
  setTimeout(function(){
    var a=document.getElementById('app');if(!a||a.textContent.indexOf('جارٍ فتح الدفتر')<0)return;a.textContent='';
    var d=document.createElement('div');d.id='bootmsg';
    var p=document.createElement('p');p.textContent='ما قدر الدفتر يفتح على هذا الجهاز. جرّب تحديث الصفحة، أو افتحه من متصفح Safari أو Chrome.';
    var s=document.createElement('p');s.dir='ltr';s.style.fontSize='12px';s.style.opacity='.6';s.textContent=errs.slice(0,3).join(' | ')||'no script error; still loading?';
    d.appendChild(p);d.appendChild(s);a.appendChild(d);
  },9000);
})();
