/* ===== Studio Audio & Foley Engine (audio-engine.js) =====
   - Natural Neural Studio TTS playback (assets/audio/*.mp3) with automatic fallback to say()
   - Layered Web Audio Foley SFX: real shower water spray, soap bubbles, crunchy bites, treasure chest fanfare, cartoon hop
   - Gentle toggleable background music loop (switches to lullaby in Bedtime Mode) */
(function(){
  let ctx = null;
  let curAud = null;
  let bgmTimer = null;
  let bgmStep = 0;
  let manifest = null;

  fetch('assets/audio/manifest.json').then(r=>r.json()).then(j=>{ manifest = j; }).catch(()=>{});

  function getCtx(){
    try{
      if(!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if(ctx.state === 'suspended') ctx.resume();
      return ctx;
    }catch(e){ return null; }
  }

  function lsG(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsS(k,v){ try{ localStorage.setItem(k, v); }catch(e){} }

  function voiceOn(){ return lsG('ae-voice') !== '0'; }
  function musicOn(){ return lsG('ae-music') === '1'; }
  function setVoice(on){ lsS('ae-voice', on ? '1' : '0'); if(!on) stopVoice(); }
  function setMusic(on){ lsS('ae-music', on ? '1' : '0'); if(on) startMusic(); else stopMusic(); }

  function stopVoice(){
    if(curAud){ try{ curAud.pause(); curAud.currentTime = 0; }catch(e){} curAud = null; }
  }

  function playClip(key, fallbackEn, fallbackAr){
    if(!voiceOn()) return Promise.resolve();
    stopVoice();
    const url = (manifest && manifest[key]) || (key ? 'assets/audio/' + key + '.mp3' : null);
    if(url){
      return new Promise(res=>{
        try{
          const a = new Audio(url);
          curAud = a;
          a.onended = ()=>{ if(curAud === a) curAud = null; res(true); };
          a.onerror = ()=>{
            if(curAud === a) curAud = null;
            if(fallbackEn && typeof say === 'function') say(fallbackEn, true, true).then(()=>res(false));
            else res(false);
          };
          const p = a.play();
          if(p && p.catch) p.catch(()=>{
            if(curAud === a) curAud = null;
            if(fallbackEn && typeof say === 'function') say(fallbackEn, true, true).then(()=>res(false));
            else res(false);
          });
        }catch(e){
          if(fallbackEn && typeof say === 'function') say(fallbackEn, true, true).then(()=>res(false));
          else res(false);
        }
      });
    }
    if(fallbackEn && typeof say === 'function') return say(fallbackEn, true, true);
    if(fallbackAr && typeof say === 'function') return say(fallbackAr, false, true);
    return Promise.resolve();
  }

  function tone(freq, dur, type, vol, delay){
    const c = getCtx(); if(!c) return;
    try{
      const now = c.currentTime + (delay || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(vol || 0.18, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + (dur || 0.25));
      o.connect(g); g.connect(c.destination);
      o.start(now); o.stop(now + (dur || 0.28));
    }catch(e){}
  }

  function noiseBurst(dur, filterFreq, vol){
    const c = getCtx(); if(!c) return;
    try{
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for(let i=0;i<len;i++) data[i] = (Math.random()*2 - 1) * (1 - i/len);
      const src = c.createBufferSource(); src.buffer = buf;
      const flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = filterFreq || 1400; flt.Q.value = 1.2;
      const g = c.createGain(); g.gain.value = vol || 0.18;
      src.connect(flt); flt.connect(g); g.connect(c.destination);
      src.start();
    }catch(e){}
  }

  const sfx = {
    bubble(){
      const c = getCtx(); if(!c) return;
      try{
        const now = c.currentTime, o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(380 + Math.random()*220, now);
        o.frequency.exponentialRampToValueAtTime(980, now + 0.09);
        g.gain.setValueAtTime(0.16, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        o.connect(g); g.connect(c.destination); o.start(now); o.stop(now + 0.12);
      }catch(e){}
    },
    shower(){
      noiseBurst(0.55, 2200, 0.2);
      tone(680, 0.09, 'sine', 0.1, 0.06);
      tone(880, 0.09, 'sine', 0.1, 0.16);
      tone(1040, 0.1, 'sine', 0.08, 0.28);
    },
    crunch(){
      noiseBurst(0.14, 950, 0.24);
      noiseBurst(0.12, 1300, 0.2);
      tone(520, 0.1, 'triangle', 0.14, 0.1);
    },
    slice(){
      noiseBurst(0.1, 2800, 0.16);
      tone(760, 0.07, 'triangle', 0.14, 0);
      tone(440, 0.09, 'triangle', 0.12, 0.05);
    },
    hop(){
      const c = getCtx(); if(!c) return;
      try{
        const now = c.currentTime, o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(240, now);
        o.frequency.exponentialRampToValueAtTime(620, now + 0.14);
        g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        o.connect(g); g.connect(c.destination); o.start(now); o.stop(now + 0.18);
      }catch(e){}
    },
    chestTap(n){
      const base = 440 + (n || 1) * 110;
      tone(base, 0.16, 'triangle', 0.2, 0);
      tone(base * 1.25, 0.18, 'sine', 0.16, 0.07);
    },
    chestOpen(){
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
      notes.forEach((f, i)=>tone(f, 0.35, 'triangle', 0.18, i * 0.065));
    },
    cheer(){
      if(document.body.classList.contains('bedtime')){
        [392, 440, 523.25].forEach((f,i)=>tone(f, 0.6, 'sine', 0.1, i*0.22));
        return;
      }
      [523.25, 659.25, 783.99, 1046.5].forEach((f,i)=>tone(f, 0.18, 'triangle', 0.18, i*0.08));
    }
  };

  function startMusic(){
    if(bgmTimer || !musicOn()) return;
    const playScale = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0];
    const lullScale = [392.0, 440.0, 523.25, 440.0, 392.0, 329.63];
    bgmTimer = setInterval(()=>{
      if(!musicOn()){ stopMusic(); return; }
      const calm = document.body.classList.contains('bedtime');
      const sc = calm ? lullScale : playScale;
      const f = sc[bgmStep % sc.length];
      tone(f, calm ? 0.75 : 0.32, 'sine', calm ? 0.045 : 0.055, 0);
      bgmStep++;
    }, 620);
  }
  function stopMusic(){ if(bgmTimer){ clearInterval(bgmTimer); bgmTimer = null; } }

  window.AE = { playClip, stopVoice, sfx, tone, voiceOn, musicOn, setVoice, setMusic, startMusic, stopMusic };
})();
