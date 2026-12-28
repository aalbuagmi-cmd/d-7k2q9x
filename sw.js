/* Offline-First PWA Service Worker for دفتر العائلة (v3) */
const CACHE = 'daftar-v3-cache-1';
const CORE = [
  './', './index.html', './app.css', './config.js', './gate.js', './boot.js',
  './audio-engine.js', './family-plus.js', './app.js', './kid.js', './toddler.js', './gen.js',
  './toddler.json', './kid.json', './data.json', './activities.json', './mama.json', './quran.json', './talent.json', './baby.json',
  './manifest.json', './icon.svg',
  './assets/art/panda.webp', './assets/art/puppy.webp', './assets/art/elephant.webp', './assets/art/kitty.webp',
  './assets/art/chest.webp', './assets/art/park.webp', './assets/art/kitchen.webp', './assets/art/pool.webp'
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE).catch(()=>{})).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== location.origin) return;
  // Cache-first for art and audio assets; network-first for HTML/JS/JSON
  if(url.pathname.includes('/assets/')){
    e.respondWith(caches.match(req).then(hit=>hit || fetch(req).then(res=>{
      const cp = res.clone(); caches.open(CACHE).then(c=>c.put(req, cp)); return res;
    })));
  } else {
    e.respondWith(fetch(req).then(res=>{
      const cp = res.clone(); caches.open(CACHE).then(c=>c.put(req, cp)); return res;
    }).catch(()=>caches.match(req)));
  }
});
